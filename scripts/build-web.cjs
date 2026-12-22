'use strict';
// Builds the public website (PWA) into dist-web/ for Cloudflare Workers.
// Only public files are published; repo metadata and native sources are never included.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { root, assertMediaPresent } = require('./lib/assets.cjs');

const out = path.join(root, 'dist-web');
const files = [
  'index.html',
  'privacy.html',
  'support.html',
  'style.css',
  'app.js',
  'quests.js',
  'maptrail.js',
  'worldclock.js',
  'stopwatch.js',
  'i18n.js',
  'audio.js',
  'instruction-assets.js',
  'native-storage.js',
  'grownup-gate.js',
  'purchase.js',
  'sw.js',
  'version.json',
  'manifest.webmanifest',
  'apple-touch-icon.png',
  'favicon.png',
  'clock-icon-192.png',
  'clock-icon-512.png',
  'clock-icon.svg',
  'quest-art/manifest.js',
];
function addMedia(dir, extension) {
  for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const file = path.posix.join(dir, entry.name);
    if (entry.isDirectory()) addMedia(file, extension);
    else if (entry.isFile() && file.endsWith(extension)) files.push(file);
  }
}
addMedia('audio', '.mp3');
addMedia('quest-art', '.webp');

assertMediaPresent();

// Workers Free limits: 20,000 static files, 25 MiB per file.
assert.ok(files.length + 1 <= 20000, 'Exceeds Workers Free asset count');
let bytes = 0;
for (const file of files) {
  const info = fs.statSync(path.join(root, file));
  assert.ok(
    info.isFile() && info.size > 0 && info.size <= 25 * 1024 * 1024,
    'Invalid or oversized asset: ' + file,
  );
  bytes += info.size;
}

fs.rmSync(out, { recursive: true, force: true });
for (const file of files) {
  const dest = path.join(out, file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(path.join(root, file), dest);
}
// Always revalidate the entry page, version check and service-worker script.
fs.writeFileSync(
  path.join(out, '_headers'),
  '/\n  Cache-Control: no-cache\n/index.html\n  Cache-Control: no-cache\n/version.json\n  Cache-Control: no-store\n/sw.js\n  Cache-Control: no-cache\n',
);
console.log(
  'Kailuna Academy web build: ' +
    files.length +
    ' public files, ' +
    (bytes / 1024 / 1024).toFixed(1) +
    ' MiB; iOS build untouched.',
);
