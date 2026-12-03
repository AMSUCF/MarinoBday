(function (root) { var TM = root.TM = root.TM || {};
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var C = TM.C;

  function resize() {
    var r = TM.scale.compute(window.innerWidth, window.innerHeight);
    canvas.style.width = r.cssW + 'px';
    canvas.style.height = r.cssH + 'px';
  }

  function paint() {
    ctx.fillStyle = '#14204a'; ctx.fillRect(0, 0, C.W, C.STRIP_H);
    ctx.fillStyle = '#000'; ctx.fillRect(0, C.STRIP_H, C.W, C.DIV);
    ctx.fillStyle = '#3a1a3e'; ctx.fillRect(0, C.B_TOP, C.W, C.STRIP_H);
  }

  window.addEventListener('resize', resize);
  document.addEventListener('fullscreenchange', resize);
  resize();
  paint();
})(typeof globalThis !== 'undefined' ? globalThis : this);
