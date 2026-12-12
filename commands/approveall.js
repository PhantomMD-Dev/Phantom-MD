const isAdmin = require('../lib/isAdmin');

async function approveAllCommand(sock, chatId, senderId, message, isOwner = false) {
    if (!chatId.endsWith('@g.us')) {
        await sock.sendMessage(chatId, { text: 'This command can only be used in groups.' }, { quoted: message });
        return;
    }
    try {
        const { isSenderAdmin, isBotAdmin } = await isAdmin(sock, chatId, senderId, message);
        if (!isOwner && !isSenderAdmin) {
            await sock.sendMessage(chatId, { text: 'Only group admins or the bot owner can use this command.' }, { quoted: message });
            return;
        }
        if (!isBotAdmin) {
            await sock.sendMessage(chatId, { text: 'Please make the bot an admin first.' }, { quoted: message });
            return;
        }
        if (typeof sock.groupRequestParticipantsList !== 'function' || typeof sock.groupRequestParticipantsUpdate !== 'function') {
            await sock.sendMessage(chatId, { text: 'This WhatsApp connection does not support approving join requests.' }, { quoted: message });
            return;
        }
        const requests = await sock.groupRequestParticipantsList(chatId);
        const jids = (requests || []).map((request) => request.jid || request.id).filter(Boolean);
        if (!jids.length) {
            await sock.sendMessage(chatId, { text: 'There are no pending join requests.' }, { quoted: message });
            return;
        }
        const results = await sock.groupRequestParticipantsUpdate(chatId, jids, 'approve');
        const approved = Array.isArray(results) ? results.filter((item) => item.status === '200' || item.status === 200 || item.status === 'success').length : jids.length;
        await sock.sendMessage(chatId, { text: `Processed ${jids.length} pending request(s).${approved ? ` Approved: ${approved}.` : ''}` }, { quoted: message });
    } catch (error) {
        console.error('[approveall]', error?.message || error);
        await sock.sendMessage(chatId, { text: 'Failed to approve pending join requests.' }, { quoted: message });
    }
}

module.exports = approveAllCommand;
