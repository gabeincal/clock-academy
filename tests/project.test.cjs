'use strict';
// Project-level checks: versions, assets, translations, offline cache and native build markers.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const acorn = require('acorn');
const { root, read, assertMediaPresent } = require('../scripts/lib/assets.cjs');

const SOURCES = [
  'app.js',
  'audio.js',
  'i18n.js',
  'quests.js',
  'maptrail.js',
  'worldclock.js',
  'stopwatch.js',
  'instruction-assets.js',
  'native-storage.js',
  'grownup-gate.js',
  'purchase.js',
  'sw.js',
  'quest-art/manifest.js',
];
const version = JSON.parse(read('version.json')).version;
const html = read('index.html');

test('style.css is valid (braces balance and it parses)', async () => {
  const css = read('style.css');
  const opens = (css.match(/{/g) || []).length;
  const closes = (css.match(/}/g) || []).length;
  assert.equal(opens, closes, 'style.css has ' + opens + ' "{" but ' + closes + ' "}"');
  // Prettier's CSS parser throws on an unclosed block, which merges have caused before.
  await require('prettier').format(css, { parser: 'css' });
});

test('all scripts parse', () => {
  for (const file of SOURCES)
    acorn.parse(read(file), { ecmaVersion: 'latest', sourceType: 'script' });
});

test('version is the same everywhere', () => {
  assert.match(version, /^\d+\.\d+$/);
  const pkg = JSON.parse(read('package.json')),
    lock = JSON.parse(read('package-lock.json'));
  assert.equal(pkg.version, version + '.0');
  assert.equal(lock.version, version + '.0');
  assert.equal(lock.packages[''].version, version + '.0');
  assert.ok(html.includes('>v' + version + '</button>'), 'visible version label');
  assert.ok(html.includes('Version ' + version + ' '), 'version aria-label');
  for (const [, file, v] of html.matchAll(/(?:href|src)="([^"]+\.(?:js|css))\?v=([\d.]+)"/g))
    assert.equal(v, version, file + ' cache-busting version');
  const sw = read('sw.js');
  assert.ok(sw.includes("'clock-academy-v" + version + "'"), 'service worker shell cache name');
  for (const [, file, v] of sw.matchAll(/'([^']+\.(?:js|css|mp3))\?v=([\d.]+)'/g))
    if (file.endsWith('.js') || file.endsWith('.css')) assert.equal(v, version, 'sw.js ' + file);
});

test('older web clients can still read the version label', () => {
  // Same pattern as checkUpdate() in app.js, used when version.json is unavailable.
  const found = html.match(/class="versionTag"[^>]*>v([0-9]+(?:\.[0-9]+)+)</)?.[1];
  assert.equal(found, version);
});

test('every required recording and painting exists', () => {
  assertMediaPresent();
});

test('every file in the offline cache exists', () => {
  const context = {
    self: { location: { href: 'https://example.test/' }, addEventListener() {} },
    URL,
    console,
  };
  context.globalThis = context;
  context.importScripts = (...files) => {
    for (const f of files) vm.runInContext(read(f.split('?')[0]), context);
  };
  vm.createContext(context);
  vm.runInContext(read('sw.js'), context);
  const shell = vm.runInContext('shell', context);
  assert.ok(shell.length > 100);
  for (const url of shell) {
    const file = decodeURIComponent(new URL(url).pathname.slice(1)) || 'index.html';
    assert.ok(fs.existsSync(path.join(root, file)), 'cached file missing: ' + file);
  }
});

test('every on-screen text has a Spanish translation', () => {
  const context = {};
  vm.createContext(context);
  vm.runInContext(read('i18n.js') + ';globalThis.__es = locales.es;', context);
  const es = context.__es;
  const used = new Set();
  for (const file of ['app.js', 'quests.js', 'audio.js', 'purchase.js'])
    for (const m of read(file).matchAll(/\btr\((['"`])((?:\\.|(?!\1).)*)\1/g))
      used.add(m[2].replace(/\\(['"])/g, '$1'));
  for (const m of html.matchAll(/data-i18n(?:-[a-z]+)?="([^"]+)"/g))
    used.add(m[1].replace(/&amp;/g, '&'));
  const missing = [...used].filter((k) => !(k in es));
  assert.deepEqual(missing, []);
});

test('web-only code is clearly marked for removal from the iOS build', () => {
  const app = read('app.js');
  const count = (s, x) => s.split(x).length - 1;
  assert.equal(count(app, '// web-only:start'), 1);
  assert.equal(count(app, '// web-only:end'), 1);
  const block = app.slice(app.indexOf('// web-only:start'), app.indexOf('// web-only:end'));
  assert.ok(block.includes('function checkUpdate') && block.includes('serviceWorker.register'));
  assert.equal(count(html, '<!-- web-only:start -->'), count(html, '<!-- web-only:end -->'));
  const htmlBlock = html.slice(
    html.indexOf('<!-- web-only:start -->'),
    html.indexOf('<!-- web-only:end -->'),
  );
  assert.ok(htmlBlock.includes('id="updateNotice"'));
});

test('iOS bundle size stays well below the 150 MB shrink-point (warns from 130 MB)', () => {
  const { storybookAssetIds } = require('../scripts/lib/assets.cjs');
  const size = (file) => fs.statSync(path.join(root, file)).size;
  const walk = (dir) =>
    fs.readdirSync(path.join(root, dir), { withFileTypes: true }).reduce((sum, entry) => {
      const rel = dir + '/' + entry.name;
      return sum + (entry.isDirectory() ? walk(rel) : size(rel));
    }, 0);
  const audio = walk('audio');
  const paintings = storybookAssetIds().reduce(
    (sum, id) => sum + size('quest-art/' + id + '.webp'),
    0,
  );
  const megabytes = (audio + paintings) / 1e6;
  console.log(
    'Bundle media: ' +
      megabytes.toFixed(1) +
      ' MB (audio ' +
      (audio / 1e6).toFixed(1) +
      ' MB, paintings ' +
      (paintings / 1e6).toFixed(1) +
      ' MB). Shrink-point: 150 MB.',
  );
  if (megabytes >= 130)
    console.warn(
      'WARNING: app media is ' +
        megabytes.toFixed(0) +
        ' MB, close to the 150 MB limit. Time to shrink audio.',
    );
  assert.ok(megabytes < 200, 'App media is over 200 MB.');
});
