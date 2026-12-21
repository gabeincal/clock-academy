const fs = require('node:fs'),
  path = require('node:path'),
  { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
process.chdir(root);
const run = (cmd, args) => execFileSync(cmd, args, { stdio: 'inherit' });
const cap = path.join(root, 'node_modules', '.bin', 'cap');
run(process.execPath, ['scripts/build-native.cjs']);
if (!fs.existsSync('ios/App/App.xcodeproj')) run(cap, ['add', 'ios', '--packagemanager', 'SPM']);
run(cap, ['sync', 'ios']);
const iconDir = 'ios/App/App/Assets.xcassets/AppIcon.appiconset';
fs.mkdirSync(iconDir, { recursive: true });
run('swift', [
  'scripts/install-icon.swift',
  'assets/app-icon.png',
  path.join(iconDir, 'AppIcon-1024.png'),
]);
fs.writeFileSync(
  path.join(iconDir, 'Contents.json'),
  JSON.stringify(
    {
      images: [
        { filename: 'AppIcon-1024.png', idiom: 'universal', platform: 'ios', size: '1024x1024' },
      ],
      info: { author: 'xcode', version: 1 },
    },
    null,
    2,
  ) + '\n',
);
const version = JSON.parse(fs.readFileSync('version.json', 'utf8')).version;
const project = 'ios/App/App.xcodeproj/project.pbxproj';
let p = fs.readFileSync(project, 'utf8');
p = p.replace(/MARKETING_VERSION = [^;]+;/g, 'MARKETING_VERSION = ' + version + ';');
fs.writeFileSync(project, p);
run(cap, ['open', 'ios']);
