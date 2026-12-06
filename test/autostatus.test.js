'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'phantom-autostatus-test-'));
process.env.PHANTOM_AUTOSTATUS_CONFIG_PATH = path.join(dir, 'autoStatus.json');
const { autoStatusCommand, handleStatusUpdate } = require('../commands/autostatus');

test('autostatus react on seeds default emojis when the list is empty', async () => {
  const sent = [];
  const sock = { sendMessage: async (...args) => sent.push(args) };
  const message = {
    key: { fromMe: true, remoteJid: '254700000000@s.whatsapp.net' },
    message: { conversation: '.autostatus react on' }
  };
  await autoStatusCommand(sock, message.key.remoteJid, message, ['react', 'on']);
  const config = JSON.parse(fs.readFileSync(process.env.PHANTOM_AUTOSTATUS_CONFIG_PATH, 'utf8'));
  assert.equal(config.reactOn, true);
  assert.ok(config.emojis.length > 0);
  assert.ok(sent.length > 0);

  const reactions = [];
  const statusSock = {
    relayMessage: async (...args) => reactions.push(args),
    readMessages: async () => {}
  };
  await handleStatusUpdate(statusSock, {
    messages: [{
      key: {
        remoteJid: 'status@broadcast',
        id: 'phantom-status-test',
        participant: '254700000001@s.whatsapp.net',
        fromMe: false
      },
      message: { conversation: 'Hello from a status' }
    }]
  });
  assert.equal(reactions.length, 1);
  assert.equal(reactions[0][0], 'status@broadcast');
  assert.equal(reactions[0][1].reactionMessage.key.id, 'phantom-status-test');
  assert.ok(config.emojis.includes(reactions[0][1].reactionMessage.text));
});

test.after(() => {
  fs.rmSync(dir, { recursive: true, force: true });
});
