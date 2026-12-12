'use strict';
// Build only public web files; never publish repo metadata or native sources.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'dist-web');
const files = [
  'index.html', 'style.css', 'app.js', 'quests.js', 'i18n.js',
  'audio.js', 'instruction-assets.js', 'sw.js', 'version.json',
  'manifest.webmanifest', 'apple-touch-icon.png', 'favicon.png',
  'clock-icon-192.png', 'clock-icon-512.png', 'clock-icon.svg',
  'quest-art/manifest.js'
];
function addMedia(dir, extension) {
  for (const entry of fs.readdirSync(path.join(root, dir), {withFileTypes:true})) {
    const file = path.posix.join(dir, entry.name);
    if (entry.isDirectory()) addMedia(file, extension);
    else if (entry.isFile() && file.endsWith(extension)) files.push(file);
  }
}
addMedia('audio', '.mp3');
addMedia('quest-art', '.webp');
const read = file => fs.readFileSync(path.join(root,file), 'utf8');
const art = vm.runInNewContext(read('quest-art/manifest.js')+';STORYBOOK_ASSET_IDS');
const audio = vm.runInNewContext(read('instruction-assets.js')+';({ids:INSTRUCTION_IDS, context:CONTEXT_TIME_FILES})');
const available = new Set(files);
for (const id of art) assert.ok(available.has('quest-art/'+id+'.webp'), 'Missing artwork: '+id);
for (const lang of ['en','es']) for (const id of audio.ids)
  assert.ok(available.has('audio/instructions/'+lang+'/'+id+'.mp3'), 'Missing narration: '+lang+'/'+id);
for (const file of audio.context) assert.ok(available.has(file), 'Missing contextual narration: '+file);
for (const lang of ['', 'es/']) for (let h=1;h<=12;h++) for(let m=0;m<60;m++)
  assert.ok(available.has('audio/'+lang+String(h).padStart(2,'0')+String(m).padStart(2,'0')+'.mp3'), 'Missing clock audio');
for (const name of ['ambient','english','espanol','calm-1','calm-2'])
  assert.ok(available.has('audio/welcome/'+name+'.mp3'), 'Missing welcome audio: '+name);
for (const lang of ['en','es']) for (const name of ['round-complete','mission-complete',...Array.from({length:20},(_,i)=>'fun-'+String(i+1).padStart(2,'0'))])
  assert.ok(available.has('audio/feedback/'+lang+'/'+name+'.mp3'), 'Missing feedback audio: '+lang+'/'+name);
assert.ok(files.length+1 <= 20000, 'Exceeds Workers Free asset count');
let bytes=0;
for(const file of files) {
  const info=fs.statSync(path.join(root,file));
  assert.ok(info.isFile() && info.size>0 && info.size<=25*1024*1024, 'Invalid or oversized asset: '+file);
  bytes+=info.size;
}
fs.rmSync(out,{recursive:true,force:true});
fs.mkdirSync(out,{recursive:true});
for(const file of files) {
  const dest=path.join(out,file);
  fs.mkdirSync(path.dirname(dest),{recursive:true});
  fs.copyFileSync(path.join(root,file),dest);
}
// Always revalidate the entry page, version check and service-worker script.
fs.writeFileSync(path.join(out,'_headers'), '/\n  Cache-Control: no-cache\n/index.html\n  Cache-Control: no-cache\n/version.json\n  Cache-Control: no-store\n/sw.js\n  Cache-Control: no-cache\n');
console.log('Kailuna Academy web build: '+files.length+' public files, '+(bytes/1024/1024).toFixed(1)+' MiB; iOS build untouched.');
