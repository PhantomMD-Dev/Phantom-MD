'use strict';

const BRAND = '꧁༺ 𝙋𝙃𝘼𝙉𝙏𝙊𝙈-𝙈𝘿 ༻꧂';
const HEADER = `${BRAND}\n━━━━━━━━━━━━━━━━━━━━`;
const FOOTER = `━━━━━━━━━━━━━━━━━━━━\n✦ 𝙋𝙃𝘼𝙉𝙏𝙊𝙈-𝙈𝘿`;
const NEWSLETTER_JID = '120363432540825616@newsletter';
const NEWSLETTER_NAME = 'Harley-MD';
const CONTEXT_INFO_MESSAGE_KEYS = [
    'text', 'caption', 'image', 'video', 'document', 'audio', 'sticker',
    'buttons', 'templateButtons', 'sections', 'location', 'contact',
    'poll', 'product', 'ptv', 'interactiveMessage'
];

function stylePhantomMessage(content) {
    if (!content || typeof content !== 'object' || Array.isArray(content)) return content;

    const styled = { ...content };
    const decorate = (value) => {
        if (typeof value !== 'string' || !value.trim() || value.includes(BRAND)) return value;
        return `${HEADER}\n\n${value}\n\n${FOOTER}`;
    };

    if (typeof styled.text === 'string') styled.text = decorate(styled.text);
    if (typeof styled.caption === 'string') styled.caption = decorate(styled.caption);

    const supportsContextInfo = CONTEXT_INFO_MESSAGE_KEYS.some((key) => styled[key] !== undefined);
    if (supportsContextInfo) {
        styled.contextInfo = {
            ...(styled.contextInfo || {}),
            forwardingScore: styled.contextInfo?.forwardingScore ?? 999,
            isForwarded: styled.contextInfo?.isForwarded ?? true,
            forwardedNewsletterMessageInfo: {
                newsletterJid: NEWSLETTER_JID,
                newsletterName: NEWSLETTER_NAME,
                serverMessageId: -1
            }
        };
    }

    return styled;
}

module.exports = { stylePhantomMessage };
