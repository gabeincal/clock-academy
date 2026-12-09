const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),out=path.join(root,'www');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const version=JSON.parse(read('version.json')).version;
const assets=['index.html','style.css','app.js','quests.js','i18n.js','audio.js','favicon.png','apple-touch-icon.png','clock-icon-192.png','clock-icon-512.png','manifest.webmanifest'];
for(const lang of ['','es/'])for(let h=1;h<=12;h++)for(let m=0;m<60;m++){const p='audio/'+lang+String(h).padStart(2,'0')+String(m).padStart(2,'0')+'.mp3';assert.ok(fs.statSync(path.join(root,p)).size>0,p)}
for(const lang of ['en','es'])for(const name of ['great-job','well-done','you-got-it','fantastic','round-complete','mission-complete','level-complete'])assert.ok(fs.statSync(path.join(root,'audio/feedback',lang,name+'.mp3')).size>0);
for(const lang of ['en','es'])for(let i=1;i<=20;i++)assert.ok(fs.statSync(path.join(root,'audio/feedback',lang,'fun-'+String(i).padStart(2,'0')+'.mp3')).size>0);
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out);
for(const p of assets)fs.copyFileSync(path.join(root,p),path.join(out,p));
fs.cpSync(path.join(root,'audio'),path.join(out,'audio'),{recursive:true});
let app=read('app.js');const start=app.indexOf('let checkingUpdate=false'),end=app.indexOf("document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAdvance()});",start);
assert.ok(start>=0&&end>start,'Native update stripping anchors changed; review build script.');
app=app.slice(0,start)+"$('versionCheck').disabled=true;$('versionCheck').setAttribute('aria-label','v'+APP_VERSION);\n"+app.slice(end);
new Function(app);fs.writeFileSync(path.join(out,'app.js'),app);
let html=read('index.html').replace(/<link rel="manifest"[^>]*>/,'').replace(/<div id="updateNotice"[\s\S]*?<\/div>/,'');assert.ok(!html.includes('id="updateNotice"'));assert.ok(html.includes('</head>'),'Native touch style insertion anchor missing');
html=html.replace('</head>','<style>html,body{touch-action:manipulation}</style>\n</head>');
fs.writeFileSync(path.join(out,'index.html'),html);
console.log('Native bundle '+version+': 1440 local audio files; website updater and service worker removed.');
