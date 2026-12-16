const { readState, writeState, OUTGOING_INTERVAL_MS, INCOMING_WINDOW_MS, INCOMING_MAX_MESSAGES } = require('../lib/antiSpam');

async function antiSpamCommand(sock, chatId, message, args = '') {
    const action = String(args).trim().toLowerCase();
    const state = readState();

    if (!action || action === 'status') {
        await sock.sendMessage(chatId, {
            text: `🛡️ *PHANTOM-MD ANTI-SPAM*\n\nStatus: *${state.enabled ? 'ON' : 'OFF'}*\nOutgoing cooldown: ${OUTGOING_INTERVAL_MS / 1000}s per chat\nIncoming flood threshold: more than ${INCOMING_MAX_MESSAGES} messages in ${INCOMING_WINDOW_MS / 1000}s per group member\n\nCommands:\n.antispam on\n.antispam off\n.antispam status`
        }, { quoted: message });
        return;
    }

    if (action === 'on' || action === 'off') {
        const enabled = action === 'on';
        writeState(enabled);
        await sock.sendMessage(chatId, {
            text: `🛡️ Anti-spam protection is now *${enabled ? 'ENABLED' : 'DISABLED'}*.\n${enabled ? 'Outgoing messages will be paced and group message floods will be ignored by the bot.' : 'Normal message handling has been restored.'}`
        }, { quoted: message });
        return;
    }

    await sock.sendMessage(chatId, { text: 'Usage: .antispam on | off | status' }, { quoted: message });
}

module.exports = antiSpamCommand;
