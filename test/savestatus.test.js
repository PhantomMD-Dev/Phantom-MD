'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const savestatusCommand = require('../commands/savestatus');

test('savestatus saves a replied-to text status to the connected account', async () => {
  const sent = [];
  const sock = {
    user: { id: '254700000000@s.whatsapp.net' },
    readMessages: async () => {},
    sendMessage: async (...args) => sent.push(args)
  };
  const chatId = sock.user.id;
  const message = {
    key: { fromMe: true, remoteJid: chatId },
    message: {
      extendedTextMessage: {
        text: '.savestatus',
        contextInfo: {
          stanzaId: 'status-text-test',
          participant: '254700000001@s.whatsapp.net',
          quotedMessage: { conversation: 'A saved status text' }
        }
      }
    }
  };
  await savestatusCommand(sock, chatId, message, chatId);
  assert.ok(sent.some(call => call[1]?.text?.includes('A saved status text')));
  assert.ok(sent.some(call => call[1]?.text?.includes('Status saved')));
});
