'use strict';
// Single source of truth for the media the app needs. Used by both builds and the tests.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..', '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const pad = (n) => String(n).padStart(2, '0');

const WELCOME_TRACKS = ['ambient', 'english', 'espanol', 'calm-1', 'calm-2'];
const FEEDBACK_CLIPS = [
  'round-complete',
  'mission-complete',
  ...Array.from({ length: 20 }, (_, i) => 'fun-' + pad(i + 1)),
];

function storybookAssetIds() {
  return vm.runInNewContext(read('quest-art/manifest.js') + ';STORYBOOK_ASSET_IDS');
}

function instructionCatalog() {
  return vm.runInNewContext(
    read('instruction-assets.js') + ';({ ids: INSTRUCTION_IDS, context: CONTEXT_TIME_FILES })',
  );
}

/** Every MP3 the app can request, relative to the repository root. */
function requiredAudio() {
  const files = [];
  for (const lang of ['', 'es/'])
    for (let h = 1; h <= 12; h++)
      for (let m = 0; m < 60; m++) files.push('audio/' + lang + pad(h) + pad(m) + '.mp3');
  const { ids, context } = instructionCatalog();
  for (const lang of ['en', 'es']) {
    for (const id of ids) files.push('audio/instructions/' + lang + '/' + id + '.mp3');
    for (const name of FEEDBACK_CLIPS) files.push('audio/feedback/' + lang + '/' + name + '.mp3');
  }
  files.push(...context);
  for (const name of WELCOME_TRACKS) files.push('audio/welcome/' + name + '.mp3');
  return files;
}

/** Every story/mini-game painting the app can request. */
function requiredArt() {
  return storybookAssetIds().map((id) => 'quest-art/' + id + '.webp');
}

/** Throws with a list of every required media file that is missing or empty. */
function assertMediaPresent() {
  const missing = [...requiredAudio(), ...requiredArt()].filter((file) => {
    try {
      return fs.statSync(path.join(root, file)).size === 0;
    } catch {
      return true;
    }
  });
  if (missing.length)
    throw new Error(
      missing.length +
        ' required media files missing or empty:\n  ' +
        missing.slice(0, 20).join('\n  '),
    );
}

module.exports = {
  root,
  read,
  requiredAudio,
  requiredArt,
  assertMediaPresent,
  storybookAssetIds,
  instructionCatalog,
};
