'use strict';
const fs = require('fs');
const path = require('path');

function decodeBundle(value) {
  if (typeof value !== 'string' || !value.trim()) throw new Error('SESSION_ID is empty.');
  const raw = value.trim();
  const encoded = raw.startsWith('PHANTOM-MD:~') ? raw.slice('PHANTOM-MD:~'.length) : raw;
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) throw new Error('SESSION_ID is not valid Base64.');
  let parsed;
  try { parsed = JSON.parse(Buffer.from(encoded, 'base64').toString('utf8')); }
  catch { throw new Error('SESSION_ID does not contain valid session JSON.'); }
  if (!parsed || parsed.format !== 'baileys-multi-file' || !parsed.files || typeof parsed.files !== 'object' || Array.isArray(parsed.files)) throw new Error('SESSION_ID is not a complete Baileys session.');
  return parsed.files;
}
function decodeCredsDocument(document) {
  const parsed = typeof document === 'string' ? JSON.parse(document) : document;
  if (!parsed || parsed.format !== 'phantom-baileys-session' || parsed.version !== 1 || !parsed.files || typeof parsed.files !== 'object') throw new Error('creds.json must contain a complete Phantom-MD authentication bundle.');
  return parsed.files;
}
function restoreFiles(files, directory) {
  const safe = {};
  for (const [name, encoded] of Object.entries(files)) {
    if (!/^[A-Za-z0-9._@+-]+\.json$/.test(name) || name === '.' || name === '..' || typeof encoded !== 'string') throw new Error('Invalid authentication file in session bundle.');
    const data = Buffer.from(encoded, 'base64');
    const parsed = JSON.parse(data.toString('utf8'));
    safe[name] = data;
  }
  if (!safe['creds.json']) throw new Error('Session bundle is missing creds.json.');
  const creds = JSON.parse(safe['creds.json'].toString('utf8'));
  if (creds.registered !== true) throw new Error('WhatsApp credentials are not registered.');
  fs.mkdirSync(directory, { recursive: true });
  for (const [name, data] of Object.entries(safe)) fs.writeFileSync(path.join(directory, name), data, { mode: 0o600 });
  return Object.keys(safe);
}
function bootstrapSession({ directory = './session', sessionId = process.env.SESSION_ID } = {}) {
  const sessionFile = path.join(directory, 'SESSION_ID');
  if (!sessionId && fs.existsSync(sessionFile)) {
    const fileValue = fs.readFileSync(sessionFile, 'utf8').trim();
    sessionId = fileValue.startsWith('SESSION_ID=') ? fileValue.slice('SESSION_ID='.length).trim() : fileValue;
  }
  const credsPath = path.join(directory, 'creds.json');
  if (sessionId && sessionId.trim()) {
    const files = decodeBundle(sessionId);
    return { source: 'SESSION_ID', files: restoreFiles(files, directory) };
  }
  if (fs.existsSync(credsPath)) {
    const raw = JSON.parse(fs.readFileSync(credsPath, 'utf8'));
    if (raw && raw.format === 'phantom-baileys-session') {
      return { source: 'creds.json', files: restoreFiles(decodeCredsDocument(raw), directory) };
    }
  }
  return { source: 'existing-session', files: [] };
}
module.exports = { decodeBundle, decodeCredsDocument, restoreFiles, bootstrapSession };
