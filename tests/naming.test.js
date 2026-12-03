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

test('no media file is tracked outside promo/, and nothing from docs/ or .superpowers/', (t) => {
  const { execFileSync } = require('child_process');
  let listed;
  try {
    listed = execFileSync('git', ['ls-files'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch (e) {
    t.diagnostic('git is unavailable here, so the tracked-file check was skipped');
    return;
  }
  const media = /\.(png|jpe?g|gif|webp|bmp|wav|mp3|ogg|mp4|mov)$/i;
  const bad = listed.split(/\r?\n/).filter(Boolean).filter((f) =>
    f.startsWith('docs/') || f.startsWith('.superpowers/') || (media.test(f) && !f.startsWith('promo/')));
  assert.deepStrictEqual(bad, [], 'tracked paths that must stay out of the repository');
});
