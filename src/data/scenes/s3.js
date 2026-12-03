(function (root) { var TM = root.TM = root.TM || {};
  TM.scenes = TM.scenes || [];

  // Machines that judge you. Plinths are low blocks to hop; a shelf runs
  // over the middle of the room. A has a gallery partition three tiles tall
  // under the shelf's end, so A is held there while B hops plinth 26 and runs
  // on to the cursor; A's way over is the shelf, up to the hat on the high
  // walkway. Dene waits on the left ledge by the LED box, Reviewer 2.1 on the
  // upper left walkway.
  TM.scenes.push({
    id: 3,
    time: [14, 26],
    a: {
      set: 'a3',
      caption: 'MVIMG_20180813_181305.jpg',
      rows: [
        '........................................',
        '........................................',
        '........................................',
        '.................................h......',
        '.........=======...........=========....',
        '..1.....................................',
        '======.......============..........====.',
        '........................#...............',
        '...........##...........#.......===.....',
        '.M.....#...##...........#...............',
        '########################################'
      ],
      people: [
        { id: 'dene', greet: 'See? It closes the gap.', thanks: 'Making PIE. Now with a hat.' }
      ]
    },
    b: {
      set: 'b3',
      look: 'paper',
      rows: [
        '........................................',
        '........................................',
        '........................................',
        '............1...........................',
        '.........=======...........=========....',
        '........................................',
        '.............============..........====.',
        '........................................',
        '...........##...........##......===.....',
        '.M.....#...##...........##..........h...',
        '########################################'
      ],
      people: [
        { id: 'reviewer', greet: 'Open to minor revisions.', thanks: 'Accepted with major reservations.' }
      ]
    },
    solution: 'R38 RJ1 R45 RJ1 R50 R62 RJ1 R30 R90 LJ1 L20 _15 RJ1 R12 _20 _J1 _35 L75 LJ1 L20 _10 L80 _J1 _35 L30 R10 RJ1 R30 _5 _J1 _35 R100 RJ1 R25 R53 L68 L20 L80 _J1 _35 L42 LJ1 L30 L20 L12'
  });
  TM.scenes.sort(function (x, y) { return x.id - y.id; });

  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);
