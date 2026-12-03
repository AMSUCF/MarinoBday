(function (root) { var TM = root.TM = root.TM || {};
  TM.scenes = TM.scenes || [];

  // A moving target, hauling hardware. The hat waits on the pavement at the
  // far right; Nick hurries back and forth on the upper ledge. A has the first
  // two pits. B, under the couch, has no pits but a couch leg three tiles tall
  // in the floor: B is held there while A runs on to the hat, and the way
  // over is the middle stairs to the cursor on top of the leg.
  TM.scenes.push({
    id: 2,
    time: [14, 26],
    a: {
      set: 'a2',
      caption: 'IMG_20180813_120754.jpg',
      rows: [
        '........................................',
        '........................................',
        '........................................',
        '..............1.........................',
        '..........==========........========....',
        '........................................',
        '.....=====..........======.....===......',
        '........................................',
        '..===.............===.............===...',
        '.M...................................h..',
        '########...##########...################'
      ],
      people: [
        { id: 'nick', greet: "It's for the gallery.", thanks: 'Three and a half kilobytes. The printer weighs more.', patrol: { dx: 40, speed: 34 } }
      ]
    },
    b: {
      set: 'b2',
      look: 'paper',
      rows: [
        '........................................',
        '........................................',
        '........................................',
        '........................................',
        '..........==========........========....',
        '........................................',
        '.....=====..........======..h..===......',
        '............................##..........',
        '..===.............===.......##....===...',
        '.M.....1....................##..........',
        '########################################'
      ],
      people: [
        { id: 'roomba', greet: 'Findings are barely findings.', thanks: 'Funding secured. It is one crumb.', patrol: { dx: 56, speed: 26 } }
      ]
    },
    solution: 'R47 RJ1 R112 RJ1 R150 LJ1 L10 _25 LJ1 L20 _15 _J1 _35 L45 LJ1 L30 _15 L28 LJ1 L25 _8 L40 R110 RJ1 R12 _20 RJ1 R25 R15 RJ1 R42 L110 LJ1 L79'
  });
  TM.scenes.sort(function (x, y) { return x.id - y.id; });

  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);
