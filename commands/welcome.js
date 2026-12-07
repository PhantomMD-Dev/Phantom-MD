const { handleWelcome } = require('../lib/welcome');
const { isWelcomeOn, getWelcome } = require('../lib/index');
const { channelInfo } = require('../lib/messageConfig');

const fetch = require('node-fetch');
const sharp = require('sharp');

const CARD_WIDTH = 1200;
const CARD_HEIGHT = 630;

function escapeXml(value = '') {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

function shortText(value, maxLength = 30) {
    const text = String(value || '').replace(/\s+/g, ' ').trim();
    return text.length > maxLength ? `${text.slice(0, maxLength - 1)}…` : text;
}

function makeCardSvg({ theme, displayName, groupName, memberCount, subtitle }) {
    const isWelcome = theme === 'welcome';
    const accent = isWelcome ? '#28A8FF' : '#FF405D';
    const accent2 = isWelcome ? '#075BFF' : '#A80F38';
    const title = isWelcome ? 'WELCOME TO THE PACK' : 'MEMBER DEPARTED';
    const eyebrow = isWelcome ? 'NEW MEMBER DETECTED' : 'COMMUNITY UPDATE';
    const name = escapeXml(shortText(displayName, 25));
    const group = escapeXml(shortText(groupName, 34));
    const countLabel = isWelcome ? 'MEMBERS IN THE GROUP' : 'GROUP MEMBERS';
    const safeSubtitle = escapeXml(shortText(subtitle, 46));

    return `
    <svg width="${CARD_WIDTH}" height="${CARD_HEIGHT}" viewBox="0 0 ${CARD_WIDTH} ${CARD_HEIGHT}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#070A12"/>
          <stop offset="55%" stop-color="#101827"/>
          <stop offset="100%" stop-color="#05070D"/>
        </linearGradient>
        <linearGradient id="accent" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${accent}"/>
          <stop offset="100%" stop-color="${accent2}"/>
        </linearGradient>
        <radialGradient id="glow">
          <stop offset="0%" stop-color="${accent}" stop-opacity=".28"/>
          <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
        </radialGradient>
        <pattern id="grid" width="42" height="42" patternUnits="userSpaceOnUse">
          <path d="M42 0H0V42" fill="none" stroke="${accent}" stroke-opacity=".09" stroke-width="1"/>
        </pattern>
        <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="9"/>
        </filter>
      </defs>

      <rect width="1200" height="630" rx="34" fill="url(#bg)"/>
      <rect width="1200" height="630" rx="34" fill="url(#grid)"/>
      <circle cx="1030" cy="110" r="360" fill="url(#glow)"/>
      <circle cx="90" cy="600" r="300" fill="url(#glow)"/>
      <path d="M0 150H1200M0 500H1200" stroke="${accent}" stroke-opacity=".18" stroke-width="2"/>
      <path d="M35 35H1165V595H35Z" fill="none" stroke="${accent}" stroke-opacity=".42" stroke-width="2" rx="25"/>
      <path d="M60 105H1140" stroke="${accent}" stroke-opacity=".3" stroke-width="1"/>

      <!-- Abstract Phantom mark -->
      <g transform="translate(76 53)">
        <path d="M0 30L12 0L37 18L61 0L74 30L66 65L37 84L8 65Z" fill="none" stroke="url(#accent)" stroke-width="4" stroke-linejoin="round"/>
        <path d="M17 37L31 43L37 34L43 43L57 37M25 57L37 64L49 57" fill="none" stroke="${accent}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <text x="172" y="82" fill="#F5F8FF" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="800" letter-spacing="5">PHANTOM-MD</text>
      <text x="174" y="108" fill="${accent}" font-family="Arial, Helvetica, sans-serif" font-size="13" font-weight="700" letter-spacing="4">THE NEXT GENERATION</text>

      <rect x="765" y="57" width="355" height="43" rx="21" fill="${accent}" fill-opacity=".12" stroke="${accent}" stroke-opacity=".6"/>
      <circle cx="793" cy="78" r="5" fill="${accent}"/>
      <text x="813" y="84" fill="#DCE8F8" font-family="Arial, Helvetica, sans-serif" font-size="15" font-weight="700" letter-spacing="2">${eyebrow}</text>

      <circle cx="192" cy="313" r="126" fill="${accent}" fill-opacity=".13" filter="url(#softGlow)"/>
      <circle cx="192" cy="313" r="119" fill="#0A111D" stroke="${accent}" stroke-width="5"/>
      <circle cx="192" cy="313" r="111" fill="none" stroke="#FFFFFF" stroke-opacity=".22" stroke-width="2"/>

      <text x="370" y="205" fill="${accent}" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="700" letter-spacing="5">${isWelcome ? 'YOU ARE NOW PART OF US' : 'THANK YOU FOR THE MEMORIES'}</text>
      <text x="366" y="270" fill="#FFFFFF" font-family="Arial, Helvetica, sans-serif" font-size="48" font-weight="900" letter-spacing="1">${title}</text>
      <rect x="370" y="296" width="110" height="6" rx="3" fill="url(#accent)"/>

      <text x="370" y="365" fill="#8FA3BD" font-family="Arial, Helvetica, sans-serif" font-size="15" font-weight="700" letter-spacing="3">MEMBER</text>
      <text x="370" y="410" fill="#FFFFFF" font-family="Arial, Helvetica, sans-serif" font-size="36" font-weight="800">${name}</text>
      <text x="370" y="463" fill="#8FA3BD" font-family="Arial, Helvetica, sans-serif" font-size="15" font-weight="700" letter-spacing="3">GROUP</text>
      <text x="370" y="496" fill="#DCE8F8" font-family="Arial, Helvetica, sans-serif" font-size="23" font-weight="700">${group}</text>
      <text x="370" y="542" fill="#8193AA" font-family="Arial, Helvetica, sans-serif" font-size="15">${safeSubtitle}</text>

      <g transform="translate(905 390)">
        <rect width="205" height="105" rx="16" fill="#0A111D" stroke="${accent}" stroke-opacity=".5"/>
        <text x="22" y="35" fill="#8FA3BD" font-family="Arial, Helvetica, sans-serif" font-size="12" font-weight="700" letter-spacing="2">${countLabel}</text>
        <text x="22" y="80" fill="${accent}" font-family="Arial, Helvetica, sans-serif" font-size="38" font-weight="900">${escapeXml(memberCount)}</text>
      </g>

      <text x="76" y="570" fill="#60738C" font-family="Arial, Helvetica, sans-serif" font-size="13" font-weight="700" letter-spacing="3">PHANTOM NEON • ${isWelcome ? 'WELCOME' : 'GOODBYE'} EDITION</text>
      <text x="1122" y="570" text-anchor="end" fill="#60738C" font-family="Arial, Helvetica, sans-serif" font-size="13">POWERED BY PHANTOM-MD</text>
    </svg>`;
}

async function buildPhantomCard({ sock, participant, theme, displayName, groupName, memberCount, subtitle }) {
    const accent = theme === 'welcome' ? '#28A8FF' : '#FF405D';
    let avatarBuffer;

    try {
        const avatarUrl = await sock.profilePictureUrl(participant, 'image');
        if (avatarUrl) {
            const response = await fetch(avatarUrl, { timeout: 10000 });
            if (response.ok) avatarBuffer = await response.buffer();
        }
    } catch (error) {
        console.log(`[Phantom ${theme}] Profile picture unavailable; using fallback avatar.`);
    }

    const svg = makeCardSvg({ theme, displayName, groupName, memberCount, subtitle });
    const composites = [{ input: Buffer.from(svg), left: 0, top: 0 }];

    try {
        let avatar;
        if (avatarBuffer) {
            avatar = await sharp(avatarBuffer)
                .resize(220, 220, { fit: 'cover', position: 'attention' })
                .png()
                .toBuffer();
        } else {
            const initials = escapeXml(
                String(displayName || '?').trim().split(/\s+/).slice(0, 2).map(part => part[0] || '').join('').toUpperCase() || '?'
            );
            const fallbackSvg = `<svg width="220" height="220" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${accent}"/><stop offset="1" stop-color="#111827"/></linearGradient></defs><rect width="220" height="220" fill="url(#a)"/><text x="110" y="137" text-anchor="middle" font-family="Arial" font-size="76" font-weight="800" fill="#fff">${initials}</text></svg>`;
            avatar = await sharp(Buffer.from(fallbackSvg)).png().toBuffer();
        }

        const circleMask = Buffer.from('<svg width="220" height="220" xmlns="http://www.w3.org/2000/svg"><circle cx="110" cy="110" r="109" fill="white"/></svg>');
        const circularAvatar = await sharp(avatar)
            .composite([{ input: circleMask, blend: 'dest-in' }])
            .png()
            .toBuffer();

        composites.push({ input: circularAvatar, left: 82, top: 203 });
        return await sharp({
            create: {
                width: CARD_WIDTH,
                height: CARD_HEIGHT,
                channels: 4,
                background: '#070A12'
            }
        }).composite(composites).png().toBuffer();
    } catch (error) {
        console.error(`[Phantom ${theme}] Card rendering failed:`, error.message);
        return null;
    }
}


async function welcomeCommand(sock, chatId, message, match) {
    if (!chatId.endsWith('@g.us')) {
        await sock.sendMessage(chatId, { text: 'This command can only be used in groups.' });
        return;
    }

    const text = message.message?.conversation ||
        message.message?.extendedTextMessage?.text || '';
    const matchText = text.split(' ').slice(1).join(' ');

    await handleWelcome(sock, chatId, message, matchText);
}

async function handleJoinEvent(sock, id, participants) {
    const isWelcomeEnabled = await isWelcomeOn(id);
    if (!isWelcomeEnabled) return;

    const customMessage = await getWelcome(id);
    const groupMetadata = await sock.groupMetadata(id);
    const groupName = groupMetadata.subject || 'Our Group';
    const groupDesc = groupMetadata.desc || 'No description available';
    const memberCount = groupMetadata.participants?.length || 0;

    for (const participant of participants) {
        const participantString = typeof participant === 'string'
            ? participant
            : (participant.id || participant.toString());
        const user = participantString.split('@')[0];

        try {
            let displayName = user;
            try {
                const contact = await sock.getBusinessProfile(participantString);
                if (contact?.name) {
                    displayName = contact.name;
                } else {
                    const userParticipant = groupMetadata.participants?.find(p => p.id === participantString);
                    if (userParticipant?.name) displayName = userParticipant.name;
                }
            } catch (nameError) {
                console.log('[Phantom welcome] Could not fetch display name; using WhatsApp ID.');
            }

            const finalMessage = customMessage
                ? customMessage
                    .replace(/{user}/g, `@${displayName}`)
                    .replace(/{group}/g, groupName)
                    .replace(/{description}/g, groupDesc)
                : `╭━━〔 PHANTOM-MD • WELCOME 〕━━╮\n\n` +
                  `👋 Welcome to the pack, @${displayName}!\n` +
                  `🏠 Group: *${groupName}*\n` +
                  `👥 Members: *${memberCount}*\n\n` +
                  `We're glad to have you here. Make yourself at home! 💙\n\n` +
                  `> *POWERED BY PHANTOM-MD*`;

            const imageBuffer = await buildPhantomCard({
                sock,
                participant: participantString,
                theme: 'welcome',
                displayName,
                groupName,
                memberCount,
                subtitle: 'A new chapter starts here. Welcome aboard!'
            });

            if (imageBuffer) {
                await sock.sendMessage(id, {
                    image: imageBuffer,
                    caption: finalMessage,
                    mentions: [participantString],
                    ...channelInfo
                });
            } else {
                await sock.sendMessage(id, {
                    text: finalMessage,
                    mentions: [participantString],
                    ...channelInfo
                });
            }
        } catch (error) {
            console.error('[Phantom welcome] Error sending welcome message:', error);
            const fallbackMessage = customMessage
                ? customMessage
                    .replace(/{user}/g, `@${user}`)
                    .replace(/{group}/g, groupName)
                    .replace(/{description}/g, groupDesc)
                : `👋 Welcome @${user} to *${groupName}*! We're glad to have you here. 💙`;

            try {
                await sock.sendMessage(id, {
                    text: fallbackMessage,
                    mentions: [participantString],
                    ...channelInfo
                });
            } catch (sendError) {
                console.error('[Phantom welcome] Text fallback failed:', sendError);
            }
        }
    }
}

module.exports = { welcomeCommand, handleJoinEvent };
