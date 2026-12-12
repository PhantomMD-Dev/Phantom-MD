const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', 'data', 'reminders.json');
const timers = new Map();
let activeSock = null;

function readReminders() {
    try {
        const value = JSON.parse(fs.readFileSync(file, 'utf8'));
        return Array.isArray(value) ? value : [];
    } catch (error) {
        return [];
    }
}

function writeReminders(items) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(items, null, 2));
}

function parseDuration(value) {
    const match = String(value || '').match(/^(\d+)(s|m|h|d)$/i);
    if (!match) return null;
    const amount = Number(match[1]);
    const unit = match[2].toLowerCase();
    const multiplier = { s: 1000, m: 60000, h: 3600000, d: 86400000 }[unit];
    const ms = amount * multiplier;
    return ms > 0 && ms <= 365 * 86400000 ? ms : null;
}

// WhatsApp stores tagged users in message context metadata, not in the text itself.
function getMentionedJids(message) {
    const found = new Set();
    const pending = [message?.message];

    while (pending.length) {
        const current = pending.shift();
        if (!current || typeof current !== 'object') continue;

        const contextInfo = current.contextInfo;
        if (Array.isArray(contextInfo?.mentionedJid)) {
            for (const jid of contextInfo.mentionedJid) {
                if (typeof jid === 'string' && jid.includes('@')) found.add(jid);
            }
        }

        for (const value of Object.values(current)) {
            if (value && typeof value === 'object') pending.push(value);
        }
    }

    return [...found];
}


// Accept local Kenyan numbers and international numbers, then verify each with WhatsApp.
function normalizePhoneNumber(value) {
    let number = String(value || '').trim().replace(/[()\s.-]/g, '');
    if (number.startsWith('+')) number = number.slice(1);
    if (number.startsWith('00')) number = number.slice(2);

    // Convert common Kenyan local mobile format to the international country code.
    if (/^0[17]\d{8}$/.test(number)) number = `254${number.slice(1)}`;

    if (!/^\d{7,15}$/.test(number)) return null;
    return number;
}

async function resolvePhoneNumbers(sock, numbers) {
    const resolved = [];
    const invalid = [];

    for (const rawNumber of numbers) {
        const number = normalizePhoneNumber(rawNumber);
        if (!number) {
            invalid.push(rawNumber);
            continue;
        }

        try {
            if (typeof sock.onWhatsApp !== 'function') {
                throw new Error('This WhatsApp connection does not support number lookup.');
            }

            const result = await sock.onWhatsApp(number);
            const matches = Array.isArray(result) ? result : (result ? [result] : []);
            const account = matches.find((entry) => entry?.exists && entry?.jid);

            if (account) resolved.push(account.jid);
            else invalid.push(rawNumber);
        } catch (error) {
            console.error(`[reminder] Could not verify ${rawNumber}:`, error?.message || error);
            invalid.push(rawNumber);
        }
    }

    return {
        jids: [...new Set(resolved)],
        invalid
    };
}

function scheduleReminder(reminder) {
    if (!activeSock || timers.has(reminder.id)) return;

    const delay = Math.max(0, reminder.at - Date.now());
    const timer = setTimeout(async () => {
        timers.delete(reminder.id);

        const items = readReminders();
        const current = items.find((item) => item.id === reminder.id);
        if (!current) return;

        if (current.at > Date.now()) {
            scheduleReminder(current);
            return;
        }

        writeReminders(items.filter((item) => item.id !== reminder.id));

        try {
            const recipients = Array.isArray(current.recipientJids)
                ? current.recipientJids
                : [];

            if (recipients.length) {
                // Send an individual private message to every tagged recipient.
                for (const jid of recipients) {
                    try {
                        await activeSock.sendMessage(jid, {
                            text: `⏰ *REMINDER*\n\n${current.text}`
                        });
                    } catch (error) {
                        console.error(`[reminder] Could not send to ${jid}:`, error?.message || error);
                    }
                }
            } else if (current.chatId) {
                // Keep older reminders created before recipientJids was introduced working.
                await activeSock.sendMessage(current.chatId, {
                    text: `⏰ Reminder: ${current.text}`
                });
            }
        } catch (error) {
            console.error('[reminder]', error?.message || error);
        }
    }, Math.min(delay, 2147483647));

    timers.set(reminder.id, timer);
}

function startScheduler(sock) {
    activeSock = sock;
    for (const reminder of readReminders()) scheduleReminder(reminder);
}

async function reminderCommand(sock, chatId, senderId, message, commandText) {
    startScheduler(sock);
    const text = String(commandText || '').trim();

    if (text === '.reminder') {
        await sock.sendMessage(chatId, {
            text: '*SMART REMINDERS*\n' +
                '.remind <time> <number(s) or @person(s)> <message> — send a private reminder\n' +
                '.reminders — view your reminders\n' +
                '.delreminder <id> — delete a reminder\n\n' +
                '*Examples:*\n' +
                '.remind 10m @Elvis to go to the shop\n' +
                '.remind 10m @Elvis, @Tony to go to the shop\n' +
                '.remind 2h @Elvis call home\n' +
                '.remind 10m 0702526084, 255712345678 to go to the shop\n\n' +
                'Time formats: 30s, 10m, 2h, 1d (maximum 365 days).'
        }, { quoted: message });
        return;
    }

    if (text.startsWith('.remind ')) {
        const match = text.match(/^\.remind\s+(\S+)\s+([\s\S]+)$/i);
        if (!match) {
            await sock.sendMessage(chatId, {
                text: 'Usage: .remind <time> @person(s) <message>\n' +
                    'Example: .remind 10m @Elvis to go to the shop'
            }, { quoted: message });
            return;
        }

        const duration = parseDuration(match[1]);
        if (!duration) {
            await sock.sendMessage(chatId, {
                text: 'Use a time such as 30s, 10m, 2h, or 1d (maximum 365 days).'
            }, { quoted: message });
            return;
        }

        // Phone numbers are accepted at the beginning of the recipient section:
        // .remind 10m 0702526084, +255712345678 to go to the shop
        const numberMatch = match[2].match(/^((?:\+?\d{7,15})(?:\s*,\s*\+?\d{7,15})*)\s+([\s\S]+)$/);
        const phoneNumbers = numberMatch
            ? numberMatch[1].split(',').map((number) => number.trim())
            : [];
        const messagePart = numberMatch ? numberMatch[2] : match[2];

        const mentionedJids = getMentionedJids(message);
        const phoneResult = phoneNumbers.length
            ? await resolvePhoneNumbers(sock, phoneNumbers)
            : { jids: [], invalid: [] };
        const recipientJids = [...new Set([...mentionedJids, ...phoneResult.jids])];

        if (!recipientJids.length) {
            const detail = phoneResult.invalid.length
                ? `\\nCould not find these numbers on WhatsApp: ${phoneResult.invalid.join(', ')}`
                : '';
            await sock.sendMessage(chatId, {
                text: 'Please provide a WhatsApp phone number or tag at least one person.\\n' +
                    'Examples:\\n' +
                    '.remind 10m 0702526084 to go to the shop\\n' +
                    '.remind 10m +255712345678 to attend the meeting\\n' +
                    '.remind 10m @Elvis to go to the shop' + detail
            }, { quoted: message });
            return;
        }

        // Remove visible mentions from the reminder body; recipients come from
        // WhatsApp mention metadata and verified phone-number lookups.
        const reminderText = messagePart
            .replace(/@[^\s,]+,?/g, '')
            .replace(/^[\s,]+/, '')
            .trim();

        if (!reminderText) {
            await sock.sendMessage(chatId, {
                text: 'Add the reminder message after the recipient number(s) or mention(s).\\n' +
                    'Example: .remind 10m 0702526084 to go to the shop'
            }, { quoted: message });
            return;
        }

        if (phoneResult.invalid.length) {
            await sock.sendMessage(chatId, {
                text: `These numbers could not be verified as WhatsApp accounts and were skipped: ${phoneResult.invalid.join(', ')}`
            }, { quoted: message });
        }

        const items = readReminders();
        let id;
        do {
            id = String(Date.now()).slice(-7);
        } while (items.some((item) => item.id === id));

        const reminder = {
            id,
            chatId,
            senderId,
            recipientJids,
            text: reminderText,
            at: Date.now() + duration
        };

        items.push(reminder);
        writeReminders(items);
        scheduleReminder(reminder);

        await sock.sendMessage(chatId, {
            text: `✅ Private reminder set for ${recipientJids.length} ${recipientJids.length === 1 ? 'person' : 'people'}.\nID: ${id}\nMessage: ${reminderText}`
        }, { quoted: message });
        return;
    }

    if (text === '.reminders') {
        const items = readReminders().filter((item) => item.senderId === senderId);
        if (!items.length) {
            await sock.sendMessage(chatId, {
                text: 'You have no active reminders here.'
            }, { quoted: message });
            return;
        }

        const lines = items.map((item) => {
            const count = Array.isArray(item.recipientJids) ? item.recipientJids.length : 0;
            const target = count ? `${count} recipient(s)` : 'legacy destination';
            return `${item.id} • ${item.text} • ${target} • ${new Date(item.at).toLocaleString()}`;
        });

        await sock.sendMessage(chatId, {
            text: `*YOUR REMINDERS*\n${lines.join('\n')}`
        }, { quoted: message });
        return;
    }

    if (text.startsWith('.delreminder')) {
        const id = text.split(/\s+/)[1];
        if (!id) {
            await sock.sendMessage(chatId, {
                text: 'Usage: .delreminder <id>\nExample: .delreminder 1234567'
            }, { quoted: message });
            return;
        }

        const items = readReminders();
        const target = items.find((item) => item.id === id && item.senderId === senderId);
        if (!target) {
            await sock.sendMessage(chatId, {
                text: 'Reminder not found.'
            }, { quoted: message });
            return;
        }

        writeReminders(items.filter((item) => item.id !== id));
        if (timers.has(id)) clearTimeout(timers.get(id));
        timers.delete(id);

        await sock.sendMessage(chatId, {
            text: `Reminder ${id} deleted.`
        }, { quoted: message });
    }
}

reminderCommand.startScheduler = startScheduler;
module.exports = reminderCommand;
