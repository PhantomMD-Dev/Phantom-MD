'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const Media = require('../lib/mediaEngine');

test('media providers fall through to the next working provider', async () => {
  const attempts = [];
  const result = await Media.tryProviders([
    ['broken', async () => { attempts.push('broken'); throw new Error('temporary provider failure'); }],
    ['working', async () => { attempts.push('working'); return { download: 'https://cdn.example/audio.mp3', title: 'Test track' }; }]
  ], async (url) => Buffer.from(`downloaded:${url}`));
  assert.deepEqual(attempts, ['broken', 'working']);
  assert.equal(result.title, 'Test track');
  assert.equal(result.buffer.toString(), 'downloaded:https://cdn.example/audio.mp3');
});

test('local yt-dlp fallback returns the downloaded audio buffer', { skip: process.platform === 'win32' }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'phantom-ytdlp-test-'));
  const executable = path.join(dir, 'yt-dlp');
  const old = {
    enabled: process.env.MEDIA_YTDLP_ENABLED,
    path: process.env.MEDIA_YTDLP_PATH,
    remoteUrl: process.env.MEDIA_REMOTE_URL,
    remoteKey: process.env.MEDIA_REMOTE_KEY
  };
  try {
    fs.writeFileSync(executable, '#!/bin/sh\nprintf "ID3\\\\004\\\\000\\\\000FAKE" > source.mp3\n', { mode: 0o755 });
    fs.chmodSync(executable, 0o755);
    process.env.MEDIA_YTDLP_ENABLED = '1';
    process.env.MEDIA_YTDLP_PATH = executable;
    delete process.env.MEDIA_REMOTE_URL;
    delete process.env.MEDIA_REMOTE_KEY;
    const buffer = await Media.localDownload('https://youtu.be/dQw4w9WgXcQ', 'audio');
    assert.ok(Buffer.isBuffer(buffer));
    assert.ok(buffer.length > 0);
    assert.match(buffer.toString('ascii'), /^ID3/);
  } finally {
    if (old.enabled === undefined) delete process.env.MEDIA_YTDLP_ENABLED; else process.env.MEDIA_YTDLP_ENABLED = old.enabled;
    if (old.path === undefined) delete process.env.MEDIA_YTDLP_PATH; else process.env.MEDIA_YTDLP_PATH = old.path;
    if (old.remoteUrl === undefined) delete process.env.MEDIA_REMOTE_URL; else process.env.MEDIA_REMOTE_URL = old.remoteUrl;
    if (old.remoteKey === undefined) delete process.env.MEDIA_REMOTE_KEY; else process.env.MEDIA_REMOTE_KEY = old.remoteKey;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
