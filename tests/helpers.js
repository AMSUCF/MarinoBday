const path = require('path');

// Every file under src/ except main.js, in the order listed in index.html.
// Later tasks append to this list.
const SRC_FILES = [
  'src/const.js',
  'src/logic/scale.js',
  'src/logic/level.js',
  'src/logic/physics.js',
  'src/logic/strip.js',
];

function loadAll() {
  let TM;
  for (const f of SRC_FILES) TM = require(path.join(__dirname, '..', f));
  return TM;
}

function fakeCtx() {
  const fn = function () {};
  return new Proxy({}, {
    get(target, prop) {
      if (prop === 'measureText') return () => ({ width: 0 });
      if (prop in target) return target[prop];
      return fn;
    },
    set(target, prop, value) { target[prop] = value; return true; },
  });
}

module.exports = { loadAll, fakeCtx };
