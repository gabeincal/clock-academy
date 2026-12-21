'use strict';
// Loads selected top-level functions/constants from a browser script into a sandbox,
// without running the rest of the file (which needs a full DOM).
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const acorn = require('acorn');

const root = path.resolve(__dirname, '..', '..');

function topLevelSources(file) {
  const source = fs.readFileSync(path.join(root, file), 'utf8');
  const ast = acorn.parse(source, { ecmaVersion: 'latest', sourceType: 'script' });
  const map = new Map();
  for (const node of ast.body) {
    if (node.type === 'FunctionDeclaration')
      map.set(node.id.name, source.slice(node.start, node.end));
    if (node.type === 'VariableDeclaration')
      for (const d of node.declarations)
        if (d.id.type === 'Identifier')
          map.set(d.id.name, node.kind + ' ' + source.slice(d.start, d.end) + ';');
  }
  return map;
}

/**
 * load('app.js', ['fmt', 'mod'], { tr: (s) => s }) → { fmt, mod }
 * Names are taken in the order given, so list dependencies first.
 */
function load(file, names, globals = {}) {
  const sources = topLevelSources(file);
  const code = names
    .map((name) => {
      if (!sources.has(name)) throw new Error(name + ' is not a top-level declaration in ' + file);
      return sources.get(name);
    })
    .join('\n');
  const context = vm.createContext({ ...globals });
  return vm.runInContext(code + '\n;({' + names.join(',') + '})', context);
}

module.exports = { load, root };
