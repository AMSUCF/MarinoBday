const test = require('node:test');
const assert = require('node:assert');
const { loadAll } = require('./helpers');
const TM = loadAll();
const I = TM.input;

test('ArrowLeft, KeyA map to left; ArrowRight, KeyD to right', () => {
  for (const [code, key] of [['ArrowLeft', 'left'], ['KeyA', 'left'], ['ArrowRight', 'right'], ['KeyD', 'right']]) {
    const s = I.create();
    assert.strictEqual(I.sample(s)[key], false);
    I.keydown(s, code);
    assert.strictEqual(I.sample(s)[key], true);
    assert.strictEqual(I.sample(s)[key], true, 'held stays true');
    I.keyup(s, code);
    assert.strictEqual(I.sample(s)[key], false);
  }
});

test('Space, ArrowUp and KeyW give jumpPressed for one sample only', () => {
  for (const code of ['Space', 'ArrowUp', 'KeyW']) {
    const s = I.create();
    I.keydown(s, code);
    assert.strictEqual(I.sample(s).jumpPressed, true, code);
    assert.strictEqual(I.sample(s).jumpPressed, false, code);
  }
});

test('key repeat (keydown twice without keyup) does not re-fire jumpPressed', () => {
  const s = I.create();
  I.keydown(s, 'Space');
  I.sample(s);
  I.keydown(s, 'Space');
  assert.strictEqual(I.sample(s).jumpPressed, false);
  I.keyup(s, 'Space');
  I.keydown(s, 'Space');
  assert.strictEqual(I.sample(s).jumpPressed, true);
});

test('blur releases held keys', () => {
  const s = I.create();
  I.keydown(s, 'ArrowRight');
  I.keydown(s, 'KeyA');
  I.keydown(s, 'Space');
  I.blur(s);
  const r = I.sample(s);
  assert.strictEqual(r.left, false);
  assert.strictEqual(r.right, false);
  assert.strictEqual(r.jumpPressed, false);
});

test('blur clears pending one-shots (skip, restart)', () => {
  const s = I.create();
  I.keydown(s, 'KeyN', true);
  I.keydown(s, 'KeyR', true);
  I.blur(s);
  const r = I.sample(s);
  assert.strictEqual(r.skip, false);
  assert.strictEqual(r.restart, false);
});

test('isModified is true when ctrl, meta or alt is held, and false otherwise', () => {
  assert.strictEqual(I.isModified({ ctrlKey: true }), true);
  assert.strictEqual(I.isModified({ metaKey: true }), true);
  assert.strictEqual(I.isModified({ altKey: true }), true);
  assert.strictEqual(I.isModified({ shiftKey: true }), false);
  assert.strictEqual(I.isModified({}), false);
  assert.strictEqual(I.isModified(undefined), false);
});

test('KeyN, KeyR, KeyM, KeyF are one-shot', () => {
  for (const [code, key] of [['KeyN', 'skip'], ['KeyR', 'restart'], ['KeyM', 'mute'], ['KeyF', 'fullscreen']]) {
    const s = I.create();
    I.keydown(s, code, true);
    I.keydown(s, code, true);
    assert.strictEqual(I.sample(s)[key], true, code);
    assert.strictEqual(I.sample(s)[key], false, code);
  }
});

test('menu keys: Up/W give up, Down/S give down, Space/Enter/NumpadEnter give confirm, once per press', () => {
  for (const [code, key] of [['ArrowUp', 'up'], ['KeyW', 'up'], ['ArrowDown', 'down'], ['KeyS', 'down'],
    ['Space', 'confirm'], ['Enter', 'confirm'], ['NumpadEnter', 'confirm']]) {
    const s = I.create();
    assert.strictEqual(I.sample(s)[key], false, code + ' before');
    I.keydown(s, code);
    I.keydown(s, code);   // key repeat
    assert.strictEqual(I.sample(s)[key], true, code);
    assert.strictEqual(I.sample(s)[key], false, code + ' once');
    I.keydown(s, code);
    assert.strictEqual(I.sample(s)[key], false, code + ' held, repeating');
    I.keyup(s, code);
    I.keydown(s, code);
    assert.strictEqual(I.sample(s)[key], true, code + ' pressed again');
  }
});

test('the menu keys keep the play keys as they were: Up jumps, Enter and Down do not', () => {
  const press = code => { const s = I.create(); I.keydown(s, code); return I.sample(s); };
  assert.strictEqual(press('ArrowUp').jumpPressed, true);
  assert.strictEqual(press('KeyW').jumpPressed, true);
  assert.strictEqual(press('Space').jumpPressed, true);
  assert.strictEqual(press('Space').up, false);
  assert.strictEqual(press('Enter').jumpPressed, false);
  assert.strictEqual(press('ArrowDown').jumpPressed, false);
  assert.strictEqual(press('ArrowUp').confirm, false);
  for (const code of ['Enter', 'NumpadEnter', 'ArrowDown', 'KeyS']) assert.strictEqual(I.handles(code), true, code);
});

test('isConfirm names the keys that choose a menu item (main opens full screen on them)', () => {
  for (const code of ['Space', 'Enter', 'NumpadEnter']) assert.strictEqual(I.isConfirm(code), true, code);
  for (const code of ['ArrowUp', 'KeyW', 'KeyF', 'KeyM', 'ArrowDown']) assert.strictEqual(I.isConfirm(code), false, code);
});

test('blur clears pending menu presses', () => {
  const s = I.create();
  I.keydown(s, 'ArrowUp');
  I.keydown(s, 'ArrowDown');
  I.keydown(s, 'Enter');
  I.blur(s);
  const r = I.sample(s);
  assert.strictEqual(r.up, false);
  assert.strictEqual(r.down, false);
  assert.strictEqual(r.confirm, false);
});

test('N and R act only with Shift held; M and F act plain', () => {
  for (const [code, key] of [['KeyN', 'skip'], ['KeyR', 'restart']]) {
    const s = I.create();
    I.keydown(s, code);
    assert.strictEqual(I.sample(s)[key], false, 'plain ' + code);
    const t = I.create();
    I.keydown(t, code, true);
    assert.strictEqual(I.sample(t)[key], true, 'shift ' + code);
  }
  for (const [code, key] of [['KeyM', 'mute'], ['KeyF', 'fullscreen']]) {
    const s = I.create();
    I.keydown(s, code);
    assert.strictEqual(I.sample(s)[key], true, code);
  }
});
