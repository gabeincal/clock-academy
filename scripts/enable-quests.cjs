'use strict';
// Usage: node scripts/enable-quests.cjs
// Switches on every extra story quest (MORE_QUESTS / NEW_SCENE_QUESTS in quests.js) whose files
// are all present: narration in English and Spanish and, for new scenes, quest-art/<id>.webp.
// Adds ready ids to MORE_QUESTS_READY (instruction-assets.js), registers new paintings in
// quest-art/manifest.js and bumps the version. Quests with missing files are skipped and listed.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const exists = (f) => {
  try {
    return fs.statSync(path.join(root, f)).size > 500;
  } catch {
    return false;
  }
};

const data = vm.runInNewContext(
  read('quests.js') +
    ';({ more: MORE_QUESTS.map((q) => q[0]), scenes: NEW_SCENE_QUESTS.map((q) => q[0]) })',
);
const readyMatch = read('instruction-assets.js').match(/const MORE_QUESTS_READY = \[([^\]]*)\];/);
const ready = new Set([...readyMatch[1].matchAll(/'([^']+)'/g)].map((m) => m[1]));
const skipped = [];
const added = [];
const newArt = [];
for (const id of [...data.more, ...data.scenes]) {
  if (ready.has(id)) continue;
  const isScene = data.scenes.includes(id);
  const need = ['en', 'es'].flatMap((l) =>
    ['at', 'read'].map((k) => `audio/instructions/${l}/${id}-${k}.mp3`),
  );
  if (isScene) need.push(`quest-art/${id}.webp`);
  const missing = need.filter((f) => !exists(f));
  if (missing.length) {
    skipped.push(
      id + ' (missing ' + missing.length + ' file' + (missing.length > 1 ? 's' : '') + ')',
    );
    continue;
  }
  added.push(id);
  if (isScene) newArt.push(id);
}
if (!added.length) {
  console.log(
    'Nothing new to enable.' + (skipped.length ? ' Still waiting: ' + skipped.join(', ') : ''),
  );
  process.exit(0);
}
let ia = read('instruction-assets.js');
const all = [...ready, ...added].map((id) => `'${id}'`).join(', ');
ia = ia.replace(/const MORE_QUESTS_READY = \[[^\]]*\];/, `const MORE_QUESTS_READY = [${all}];`);
fs.writeFileSync(path.join(root, 'instruction-assets.js'), ia);
if (newArt.length) {
  let m = read('quest-art/manifest.js');
  const extra = newArt.filter((id) => !m.includes(`'${id}'`));
  if (extra.length)
    m = m.replace(/\n\];\s*$/, '\n' + extra.map((id) => `  '${id}',`).join('\n') + '\n];\n');
  fs.writeFileSync(path.join(root, 'quest-art/manifest.js'), m);
}
const cur = JSON.parse(read('version.json')).version.split('.');
const next = cur[0] + '.' + (Number(cur[1]) + 1);
execFileSync('node', [path.join(root, 'scripts/bump-version.cjs'), next], { stdio: 'inherit' });
console.log('Enabled ' + added.length + ' quests: ' + added.join(', '));
if (skipped.length) console.log('Still waiting: ' + skipped.join(', '));
