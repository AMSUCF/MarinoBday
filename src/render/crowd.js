(function (root) { var TM = root.TM = root.TM || {};

  // The background table, after the long pub table photo: a row of anonymous
  // figures seated behind a long table, chatting, turning their heads, now and
  // then lifting a glass, and every few seconds all raising them together.
  // A few more sit on the near side with their backs to us.

  var SKIN = ['#f1c7a5', '#d9a07a', '#a8714f', '#e8b48e', '#7a4b35'];
  var HAIR = ['#3a2a22', '#8a5a30', '#d8c08a', '#9a9a98', '#1f1a1a', '#b0442e', '#5a3a28'];
  var SHIRT = ['#c0504d', '#4f7fb8', '#e8e0d0', '#6a8f4e', '#8a5aa0', '#d89a3a', '#3f4a5a', '#d06a8a'];
  var INK = '#1a1416', GLASS = '#e8a83a', FOAM = '#fff4d8', GLASS_W = '#cfe3ea';
  var SEAT = 15, TOAST = 7.3, TOAST_LEN = 1.3;   // a toast every 7.3 s, glasses up for the last 1.3 s
  // The sets that show the table (scenes 1 A, 6 A, 7 B).
  var TABLE_SETS = { a1: true, a6: true, b7: true };
  // How many toasts have begun by time t: the count rises as the glasses go up.
  function toastsBegun(t) { return t > 0 ? Math.floor((t + TOAST_LEN) / TOAST + 1e-9) : 0; }

  function pick(list, i, k) { return list[(i * k + 3) % list.length]; }

  function seated(ctx, cx, y, i, t) {
    var R = TM.draw.rect, skin = pick(SKIN, i, 3), hair = pick(HAIR, i, 5), shirt = pick(SHIRT, i, 3);
    var style = (i * 7 + 1) % 4;
    var toast = (t % TOAST) > TOAST - TOAST_LEN;
    var sip = !toast && Math.floor(t / 2.9 + i * 0.83) % 4 === 0;
    var talk = !toast && Math.floor(t / 1.7 + i * 1.31) % 3 === 0 && Math.sin(t * 9 + i) > 0;
    var look = toast ? 0 : (Math.sin(t * 0.7 + i * 1.9) > 0.35 ? 1 : Math.sin(t * 0.7 + i * 1.9) < -0.35 ? -1 : 0);
    var hy = y - 20 + (toast ? -1 : 0);
    // torso and shoulders
    R(ctx, cx - 5, y - 12, 11, 12, shirt);
    R(ctx, cx - 1, y - 12, 3, 2, skin);
    // head
    R(ctx, cx - 3, hy, 7, 8, skin);
    R(ctx, cx - 1, hy + 8, 3, 1, skin);
    // hair
    if (style === 0) { R(ctx, cx - 3, hy - 1, 7, 3, hair); R(ctx, cx - 4, hy, 1, 3, hair); }
    else if (style === 1) { R(ctx, cx - 4, hy - 1, 9, 3, hair); R(ctx, cx - 4, hy + 2, 2, 7, hair); R(ctx, cx + 3, hy + 2, 2, 7, hair); }
    else if (style === 2) { R(ctx, cx - 4, hy + 2, 1, 3, hair); R(ctx, cx + 4, hy + 2, 1, 3, hair); }
    else { R(ctx, cx - 3, hy - 1, 7, 2, hair); R(ctx, cx - 1, hy - 3, 3, 2, hair); }
    // eyes look left, right or out at us; blink now and then
    var blink = ((t * 1.3 + i * 0.77) % 3.7) < 0.12;
    if (!blink) { R(ctx, cx - 2 + look, hy + 3, 1, 2, INK); R(ctx, cx + 2 + look, hy + 3, 1, 2, INK); }
    else { R(ctx, cx - 2 + look, hy + 4, 1, 1, INK); R(ctx, cx + 2 + look, hy + 4, 1, 1, INK); }
    if (i % 3 === 1) R(ctx, cx - 3 + look, hy + 3, 7, 1, INK); // glasses frame
    R(ctx, cx + look, hy + 6, 2, talk ? 2 : 1, talk ? INK : '#9a5a4a');
    // the glass: on the table, lifted to sip, or raised high for the toast
    var side = i % 2 === 0 ? 1 : -1;
    if (toast) {
      var lean = (t % TOAST) > TOAST - 0.6 ? -side : 0;
      R(ctx, cx + side * 5, hy - 2, 2, 12, shirt);
      R(ctx, cx + side * 5 + lean, hy - 7, 3, 5, GLASS);
      R(ctx, cx + side * 5 + lean, hy - 8, 3, 1, FOAM);
    } else if (sip) {
      R(ctx, cx + side * 4, y - 9, 2, 6, shirt);
      R(ctx, cx + side * 2, hy + 5, 3, 4, GLASS);
      R(ctx, cx + side * 2, hy + 4, 3, 1, FOAM);
    } else {
      R(ctx, cx + side * 5, y - 5, 3, 5, GLASS);
      R(ctx, cx + side * 5, y - 6, 3, 1, FOAM);
    }
  }

  function backOf(ctx, cx, y, i) {
    var R = TM.draw.rect, hair = pick(HAIR, i, 2), shirt = pick(SHIRT, i, 5);
    R(ctx, cx - 6, y + 2, 13, 10, shirt);
    R(ctx, cx - 3, y - 6, 7, 8, hair);
    R(ctx, cx - 4, y - 4, 1, 4, hair);
    R(ctx, cx + 4, y - 4, 1, 4, hair);
  }

  // (x, y): left end of the table at its top surface. opt may give the table's
  // colours { top, edge, leg, cloth }.
  function draw(ctx, x, y, n, env, opt) {
    var R = TM.draw.rect, t = (env && env.t) || 0, o = opt || {};
    var len = n * SEAT + 8, i;
    for (i = 0; i < n; i++) seated(ctx, Math.round(x + 8 + i * SEAT), Math.round(y), i, t);
    // table top, front edge, legs, things on the table
    R(ctx, x, y, len, 2, o.top || '#c98a4a');
    R(ctx, x, y + 2, len, 3, o.edge || '#8a5530');
    if (o.cloth) { R(ctx, x, y + 2, len, 6, o.cloth); R(ctx, x + 3, y + 8, len - 6, 1, o.edge || '#8a5530'); }
    R(ctx, x + 2, y + 5, 2, 9, o.leg || '#5a3a22');
    R(ctx, x + len - 4, y + 5, 2, 9, o.leg || '#5a3a22');
    for (i = 0; i < n; i += 2) {
      var bx = Math.round(x + 15 + i * SEAT);
      R(ctx, bx, y - 6, 2, 6, i % 4 === 0 ? '#3a6a3a' : GLASS_W);
      R(ctx, bx, y - 8, 1, 2, i % 4 === 0 ? '#3a6a3a' : GLASS_W);
    }
    // near side, backs to us
    for (i = 0; i + 1 < n; i += 2) backOf(ctx, Math.round(x + 15 + i * SEAT), Math.round(y + 4), i + 11);
  }

  TM.crowd = { draw: draw, toastsBegun: toastsBegun, TOAST: TOAST, TOAST_LEN: TOAST_LEN, tableSets: TABLE_SETS };
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);
