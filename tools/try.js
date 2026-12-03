// Usage: node tools/try.js <sceneId> "<script>"
// Plays one scene with a script such as "R40 RJ1 R30 _10 L20" and reports the result.
const fs = require('fs');
const path = require('path');
const { loadAll, parseScript } = require('../tests/helpers');

const TM = loadAll();
const dir = path.join(__dirname, '..', 'src', 'data', 'scenes');
if (fs.existsSync(dir)) {
  for (const f of fs.readdirSync(dir).filter(n => n.endsWith('.js')).sort()) require(path.join(dir, f));
}

const id = Number(process.argv[2]);
const script = process.argv[3] || '';
const scene = (TM.scenes || []).find(s => s.id === id);
if (!scene) {
  console.error('Scene ' + process.argv[2] + ' not found. ' +
    (TM.scenes ? 'Known ids: ' + TM.scenes.map(s => s.id).join(', ') : 'TM.scenes does not exist yet (no scene files in src/data/scenes/).'));
  process.exit(1);
}

const game = TM.game.create([scene]);
TM.game.step(game, { left: false, right: false, jumpPressed: true, confirm: true, skip: false, restart: false }, TM.C.DT);
const finished = { a: null, b: null };
parseScript(script).forEach((input, i) => {
  if (game.phase !== 'scene') return;
  for (const e of TM.game.step(game, input, TM.C.DT)) {
    if (e.type === 'done') finished[e.side] = i + 1;
  }
});

for (const s of [game.a, game.b]) {
  const m = s.mark;
  console.log('Strip ' + s.side.toUpperCase() + ': Mark at x=' + (m.x + m.w / 2).toFixed(1) +
    ' y=' + (m.y + m.h).toFixed(1) + ', carrying=' + s.carrying);
  s.people.forEach((p, i) => console.log('  person ' + (i + 1) + ' (' + p.id + '): done=' + p.done));
  console.log('  finished on frame: ' + (finished[s.side] === null ? 'not finished' : finished[s.side]));
}
