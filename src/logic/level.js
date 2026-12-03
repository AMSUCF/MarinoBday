(function (root) { var TM = root.TM = root.TM || {};
  var C = TM.C;
  var KNOWN = '#=o.Mh12';

  function parse(rows) {
    if (!Array.isArray(rows) || rows.length !== C.ROWS) {
      throw new Error('level must have ' + C.ROWS + ' rows, got ' + (rows ? rows.length : 0));
    }
    var tiles = [], start = null, pickups = [], people = [];
    for (var r = 0; r < rows.length; r++) {
      var row = rows[r];
      if (row.length !== C.COLS) {
        throw new Error('row ' + r + ' must have ' + C.COLS + ' characters, got ' + row.length);
      }
      var out = [];
      for (var c = 0; c < row.length; c++) {
        var ch = row.charAt(c);
        if (KNOWN.indexOf(ch) < 0) {
          throw new Error('unknown character "' + ch + '" at row ' + r + ' column ' + c);
        }
        var pos = { x: c * C.TILE + C.TILE / 2, y: (r + 1) * C.TILE };
        if (ch === 'M') { start = pos; ch = '.'; }
        else if (ch === 'h') { pickups.push(pos); ch = '.'; }
        else if (ch === '1' || ch === '2') {
          people.push({ slot: ch === '1' ? 1 : 2, x: pos.x, y: pos.y });
          ch = '.';
        }
        out.push(ch);
      }
      tiles.push(out);
    }
    if (!start) throw new Error('level has no M start marker');
    if (pickups.length !== people.length) {
      throw new Error('level has ' + pickups.length + ' pickups (h) but ' + people.length + ' people');
    }
    var seen = {};
    for (var i = 0; i < people.length; i++) {
      if (seen[people[i].slot]) throw new Error('level has more than one person with slot ' + people[i].slot);
      seen[people[i].slot] = true;
    }
    if (seen[2] && !seen[1]) throw new Error('level has person slot 2 without slot 1');
    people.sort(function (a, b) { return a.slot - b.slot; });
    return { tiles: tiles, start: start, pickups: pickups, people: people };
  }

  function tileAt(level, px, py) {
    var c = Math.floor(px / C.TILE), r = Math.floor(py / C.TILE);
    if (c < 0 || c >= C.COLS) return '#';
    if (r < 0 || r >= C.ROWS) return '.';
    return level.tiles[r][c];
  }

  TM.level = { parse: parse, tileAt: tileAt };
  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);
