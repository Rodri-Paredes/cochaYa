const assert = require('node:assert/strict');
const {readFileSync, readdirSync} = require('node:fs');
const {join} = require('node:path');
const test = require('node:test');
const {parse} = require('@babel/parser');
const {react} = require('@babel/types');

function findRawText(fileName, shouldCheck) {
  const source = readFileSync(join(__dirname, '..', fileName), 'utf8');
  const tree = parse(source, {sourceType: 'module', plugins: ['typescript', 'jsx']});
  const invalid = [];
  function visit(node) {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'JSXElement') {
      const name = node.openingElement.name.name;
      if (shouldCheck(name)) {
        for (const child of react.buildChildren(node)) {
          if (child.type === 'StringLiteral') invalid.push(`${name}: línea ${child.loc?.start.line}`);
        }
      }
    }
    for (const value of Object.values(node)) {
      if (Array.isArray(value)) value.forEach(visit);
      else if (value && typeof value === 'object') visit(value);
    }
  }
  visit(tree);
  return invalid;
}

test('la vista cercana no incluye texto literal directamente en contenedores nativos', () => {
  const invalid = findRawText('NearbyReports.tsx', name => name !== 'Text');
  assert.deepEqual(invalid, [], `Texto fuera de Text: ${invalid.join(', ')}`);
});

test('los contenedores nativos de la aplicación no reciben texto literal', () => {
  const nativeContainers = new Set(['View', 'Pressable', 'ScrollView', 'SafeAreaView', 'Modal']);
  const invalid = readdirSync(join(__dirname, '..')).filter(name => name.endsWith('.tsx'))
    .flatMap(file => findRawText(file, name => nativeContainers.has(name)).map(issue => `${file}: ${issue}`));
  assert.deepEqual(invalid, [], `Texto fuera de Text: ${invalid.join(', ')}`);
});
