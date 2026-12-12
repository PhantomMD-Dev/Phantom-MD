'use strict';

const BRAND = '꧁༺ 𝙋𝙃𝘼𝙉𝙏𝙊𝙈-𝙈𝘿 ༻꧂';
const HEADER = BRAND;
const FOOTER = '✦ Phantom-MD';

function stylePhantomMessage(content) {
    if (!content || typeof content !== 'object' || Array.isArray(content)) return content;

    const styled = { ...content };
    const decorate = (value) => {
        if (typeof value !== 'string' || !value.trim() || value.includes(BRAND)) return value;
        return `${HEADER}\n${value}\n${FOOTER}`;
    };

    if (typeof styled.text === 'string') styled.text = decorate(styled.text);
    if (typeof styled.caption === 'string') styled.caption = decorate(styled.caption);

    // Do not add forwarding metadata or newsletter-forwarding information.
    return styled;
}

module.exports = { stylePhantomMessage };
