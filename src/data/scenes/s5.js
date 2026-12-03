(function (root) { var TM = root.TM = root.TM || {};
  TM.scenes = TM.scenes || [];

  // The same person twice. Anastasia stands on a high ledge in A that only a
  // bounce off the pink balls reaches; Keroppi waits on the floor of B in
  // the same column, her mirror across the divider. The hat and the cursor
  // are on the upper right walkway, up the stairs at the right wall. B has a
  // drop cap three tiles tall on the floor just past Keroppi: B is held there
  // while A runs on, and B's way over is a footnote ledge and the top of the
  // letter; the right wall re-aligns the two. Coming back, A hops onto the
  // balls and bounces up to Anastasia while B hops from the footnote where
  // the balls are over the drop cap to Keroppi, underneath her.
  TM.scenes.push({
    id: 5,
    time: [14, 26],
    a: {
      set: 'a5',
      caption: 'IMG_20180812_184100_818.jpg',
      rows: [
        '........................................',
        '........................................',
        '........................................',
        '............1........................h..',
        '.........=======............==========..',
        '........................................',
        '..........................====..........',
        '........................................',
        '.........==.....oo............===.......',
        '.M......................................',
        '########################################'
      ],
      people: [
        { id: 'anastasia', greet: 'Hold still. The light is perfect.', thanks: 'Got it. Filing this under Harlowe-quin Romance.' }
      ]
    },
    b: {
      set: 'b5',
      look: 'corp',
      rows: [
        '........................................',
        '........................................',
        '........................................',
        '.....................................h..',
        '.........=======............==========..',
        '........................................',
        '................===.......====..........',
        '..............#.........................',
        '.........==...#.==............===.......',
        '.M..........1.#.........................',
        '########################################'
      ],
      people: [
        { id: 'keroppi', greet: 'AI assistant on behalf of Anastasia Salter.', thanks: 'Ribbit. Forwarding this to her inbox.' }
      ]
    },
    solution: 'R106 R40 L30 _J1 _40 RJ1 R30 R40 R190 L60 LJ1 L20 _10 LJ1 L20 _10 _J1 _40 R82 L90 L30 L48 L10 _J1 _35 LJ1 L40'
  });
  TM.scenes.sort(function (x, y) { return x.id - y.id; });

  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);
