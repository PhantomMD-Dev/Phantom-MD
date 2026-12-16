const fs = require('fs');
const path = require('path');

const STATE_PATH = path.join(process.cwd(), 'data', 'antiSpam.json');
const OUTGOING_INTERVAL_MS = 1200;
const INCOMING_WINDOW_MS = 10000;
const INCOMING_MAX_MESSAGES = 7;
const incomingBuckets = new Map();
const outgoingNextAt = new Map();
const outgoingQueues = new Map();

function readState() {
    try {
        const data = JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'));
        return { enabled: data.enabled === true };
    } catch {
        return { enabled: false };
    }
}

function writeState(enabled) {
    fs.mkdirSync(path.dirname(STATE_PATH), { recursive: true });
    fs.writeFileSync(STATE_PATH, JSON.stringify({ enabled: !!enabled, updatedAt: new Date().toISOString() }, null, 2));
    return readState();
}

function isEnabled() {
    return readState().enabled;
}

// Returns true when an incoming group sender exceeds the local flood threshold.
function isIncomingFlood(chatId, senderId, now = Date.now()) {
    if (!isEnabled() || !chatId?.endsWith('@g.us') || !senderId) return false;
    const key = `${chatId}:${senderId}`;
    const recent = (incomingBuckets.get(key) || []).filter(timestamp => now - timestamp < INCOMING_WINDOW_MS);
    recent.push(now);
    incomingBuckets.set(key, recent);
    if (incomingBuckets.size > 5000) {
        for (const [bucketKey, timestamps] of incomingBuckets) {
            if (!timestamps.length || now - timestamps[timestamps.length - 1] >= INCOMING_WINDOW_MS) incomingBuckets.delete(bucketKey);
        }
    }
    return recent.length > INCOMING_MAX_MESSAGES;
}

// Serialize outgoing sends per chat and maintain a conservative minimum interval.
function wrapSendMessage(sock) {
    if (!sock || sock.__antiSpamWrapped) return;
    const originalSendMessage = sock.sendMessage.bind(sock);
    sock.sendMessage = async (jid, content, options) => {
        if (!isEnabled()) return originalSendMessage(jid, content, options);
        const send = async () => {
            const now = Date.now();
            const nextAt = outgoingNextAt.get(jid) || 0;
            const wait = Math.max(0, nextAt - now);
            if (wait) await new Promise(resolve => setTimeout(resolve, wait));
            outgoingNextAt.set(jid, Date.now() + OUTGOING_INTERVAL_MS);
            return originalSendMessage(jid, content, options);
        };
        const previous = outgoingQueues.get(jid) || Promise.resolve();
        const result = previous.then(send, send);
        outgoingQueues.set(jid, result.catch(() => {}));
        return result;
    };
    sock.__antiSpamWrapped = true;
}

module.exports = {
    readState,
    writeState,
    isEnabled,
    isIncomingFlood,
    wrapSendMessage,
    OUTGOING_INTERVAL_MS,
    INCOMING_WINDOW_MS,
    INCOMING_MAX_MESSAGES
};
