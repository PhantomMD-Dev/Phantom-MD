'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { bootstrapSession } = require('../lib/session-bootstrap');
function fixture() {
  const files = {
    'creds.json': Buffer.from(JSON.stringify({ registered: true, me: { id: '1@s.whatsapp.net' } })).toString('base64'),
    'session-key.json': Buffer.from(JSON.stringify({ key: 'signal' })).toString('base64')
  };
  return { files, bundle: 'PHANTOM-MD:~' + Buffer.from(JSON.stringify({ version: 1, format: 'baileys-multi-file', files })).toString('base64') };
}
test('SESSION_ID independently restores all auth files', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'phantom-id-'));
  try {
    const { bundle } = fixture();
    const result = bootstrapSession({ directory: dir, sessionId: bundle });
    assert.equal(result.source, 'SESSION_ID');
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir, 'session-key.json'))), { key: 'signal' });
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
test('creds.json independently restores all auth files', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'phantom-file-'));
  try {
    const { files } = fixture();
    fs.writeFileSync(path.join(dir, 'creds.json'), JSON.stringify({ format: 'phantom-baileys-session', version: 1, files }));
    const result = bootstrapSession({ directory: dir, sessionId: '' });
    assert.equal(result.source, 'creds.json');
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir, 'session-key.json'))), { key: 'signal' });
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
