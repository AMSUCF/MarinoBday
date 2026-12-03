const test = require('node:test'); const assert = require('node:assert');
const fs = require('fs'); const path = require('path');
const root = path.join(__dirname, '..');
const banned = new RegExp('\\b(' + ['fa' + 'ke', 're' + 'al'].join('|') + ')\\b', 'i');
test('the banned-word pattern matches whole words only', () => {
  assert.ok(banned.test('a ' + 're' + 'al' + ' b'));
  assert.ok(banned.test('The Fa' + 'ke one'));
  assert.ok(!banned.test('re' + 'ally'));
  assert.ok(!banned.test('Fa' + 'kery'));
});
const skip = new Set(['node_modules', 'docs', 're' + 'al', '.superpowers', '.git']);
function walk(p, out) {
  if (!fs.existsSync(p)) return out;
  const st = fs.statSync(p);
  if (st.isDirectory()) {
    if (skip.has(path.basename(p))) return out;
    for (const n of fs.readdirSync(p)) walk(path.join(p, n), out);
  } else out.push(p);
  return out;
}
test('side names never use the banned words', () => {
  const files = [];
  for (const d of ['src', 'tests', 'tools']) walk(path.join(root, d), files);
  for (const f of ['index.html', 'style.css', 'README.md']) walk(path.join(root, f), files);
  for (const f of files) {
    const m = banned.exec(fs.readFileSync(f, 'utf8'));
    assert.ok(!m, path.relative(root, f) + ' contains banned word "' + (m && m[0]) + '"');
  }
});
