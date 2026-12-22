'use strict';
// Builds the bundled web app for the iOS (Capacitor) build into www/.
// The website's update checker and service worker are removed, because the App Store
// delivers native updates. They are marked with web-only:start / web-only:end comments
// in app.js and index.html.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {
  root,
  read,
  assertMediaPresent,
  storybookAssetIds,
  instructionCatalog,
} = require('./lib/assets.cjs');

const out = path.join(root, 'www');
const version = JSON.parse(read('version.json')).version;
const scripts = [
  'index.html',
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
  'privacy.html',
];

/** Removes every block between start/end markers and returns the result. */
function stripWebOnly(source, start, end, replacement = '') {
  const pattern = new RegExp(escape(start) + '[\\s\\S]*?' + escape(end) + '\\n?', 'g');
  const matches = source.match(pattern) || [];
  assert.ok(matches.length > 0, 'No ' + start + ' block found; review build-native.cjs.');
  const result = source.replace(pattern, replacement);
  assert.ok(!result.includes(start) && !result.includes(end), 'Unbalanced web-only markers.');
  return result;
}
function escape(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

assertMediaPresent();

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'quest-art'), { recursive: true });
for (const file of scripts) fs.copyFileSync(path.join(root, file), path.join(out, file));
fs.cpSync(path.join(root, 'audio'), path.join(out, 'audio'), { recursive: true });
for (const file of ['manifest.js', ...storybookAssetIds().map((id) => id + '.webp')])
  fs.copyFileSync(path.join(root, 'quest-art', file), path.join(out, 'quest-art', file));

let app = stripWebOnly(
  read('app.js'),
  '// web-only:start',
  '// web-only:end',
  "$('versionCheck').disabled = true;\n$('versionCheck').setAttribute('aria-label', 'v' + APP_VERSION);\n",
);
assert.ok(
  !/serviceWorker\.register|function checkUpdate/.test(app),
  'Web updater left in native app.js',
);
new Function(app); // syntax check
fs.writeFileSync(path.join(out, 'app.js'), app);

let html = stripWebOnly(
  read('index.html'),
  '<!-- web-only:start -->',
  '<!-- web-only:end -->',
).replace(/<link\s+rel="(?:manifest|apple-touch-icon|icon)"[^>]*>\s*/g, '');
assert.ok(!html.includes('id="updateNotice"'), 'Update notice left in native index.html');
assert.ok(html.includes('</head>'), 'Native touch style insertion anchor missing');
html = html.replace('</head>', '<style>html,body{touch-action:manipulation}</style>\n</head>');
fs.writeFileSync(path.join(out, 'index.html'), html);

console.log(
  'Native bundle ' +
    version +
    ': ' +
    instructionCatalog().ids.length * 2 +
    ' instruction recordings plus clock, feedback and welcome audio; website updater and service worker removed.',
);
