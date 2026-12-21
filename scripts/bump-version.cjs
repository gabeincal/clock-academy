'use strict';
// Usage: node scripts/bump-version.cjs 1.169
// Updates every place the app version appears: index.html (label and cache-busting query
// strings), sw.js (shell cache and query strings), version.json, package.json and
// package-lock.json. The audio cache name is deliberately left alone.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const write = (f, s) => fs.writeFileSync(path.join(root, f), s);

const next = process.argv[2];
if (!/^\d+\.\d+$/.test(next || '')) {
  console.error('Usage: node scripts/bump-version.cjs <major.minor>, e.g. 1.169');
  process.exit(1);
}
const current = JSON.parse(read('version.json')).version;
if (current === next) {
  console.error('Already at ' + next);
  process.exit(1);
}
const esc = current.replace(/\./g, '\\.');
const replaceAll = (file, pairs) => {
  let s = read(file);
  for (const [pattern, value] of pairs) s = s.replace(pattern, value);
  write(file, s);
};
replaceAll('index.html', [
  [new RegExp('\\?v=' + esc + '(?![\\d.])', 'g'), '?v=' + next],
  [new RegExp('>v' + esc + '<', 'g'), '>v' + next + '<'],
  [new RegExp('Version ' + esc + '(?![\\d.])', 'g'), 'Version ' + next],
]);
replaceAll('sw.js', [
  [new RegExp('\\?v=' + esc + '(?![\\d.])', 'g'), '?v=' + next],
  [new RegExp('clock-academy-v' + esc + '(?![\\d.])', 'g'), 'clock-academy-v' + next],
]);
write('version.json', '{ "version": "' + next + '" }\n'); // Prettier style
for (const file of ['package.json', 'package-lock.json']) {
  const data = JSON.parse(read(file));
  data.version = next + '.0';
  if (data.packages?.['']) data.packages[''].version = next + '.0';
  write(file, JSON.stringify(data, null, 2) + '\n');
}
console.log('Version ' + current + ' → ' + next + '. Run npm test before committing.');
