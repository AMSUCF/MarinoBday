(function (root) { var TM = root.TM = root.TM || {};
  TM.scenes = TM.scenes || [];

  // Eliza, twice. One person on A, two on B, so A finishes first and waits.
  // The hat and the first cursor wait on the upper right walkway, reached by
  // the stairs at the right wall; Deena talks on the middle left ledge, and
  // ELIZA sits on the upper left walkway, under Deena's slide in A. B has a
  // bookcase three tiles tall on the floor: B is held there while A runs on,
  // and B's way over is the low step and the top of the bookcase; the right
  // wall re-aligns the two. B's second cursor is on the right middle
  // walkway, the step below the first: B takes one up to ELIZA, comes back
  // across the middle walkways for the other and drops to PARRY on the
  // floor, where A has the conference table to stand on.
  TM.scenes.push({
    id: 4,
    time: [14, 26],
    a: {
      set: 'a4',
      caption: 'MVIMG_20180814_140153.jpg',
      rows: [
        '........................................',
        '........................................',
        '........................................',
        '..............................h.........',
        '...========.............========........',
        '............1...........................',
        '...........=====...=====........====....',
        '........................................',
        '.......===............===...........===.',
        '.M...............###....................',
        '########################################'
      ],
      people: [
        { id: 'deena', greet: 'Next slide, please.', thanks: 'Lovely. Eliza will ask how I feel about it.' }
      ]
    },
    b: {
      set: 'b4',
      look: 'corp',
      rows: [
        '........................................',
        '........................................',
        '........................................',
        '..........1...................h.........',
        '...========.............========........',
        '..................................h.....',
        '...........=====...=====........====....',
        '..........................#.............',
        '.......===............===.#.........===.',
        '.M................2.......#.............',
        '########################################'
      ],
      people: [
        { id: 'eliza', greet: 'How does that make you feel?', thanks: 'Why do you say I am recruited?' },
        { id: 'parry', greet: 'Who sent you?', thanks: 'Fine. But I know about the bookies.' }
      ]
    },
    solution: 'R118 RJ1 R60 R80 L18 LJ1 L5 _25 RJ1 R20 R130 LJ1 L20 _12 LJ1 L14 _22 LJ1 L40 L50 L30 L22 LJ1 L30 L10 L15 LJ1 L20 R30 R20 RJ1 R30 R10 RJ1 R30 R30 R30 R26 _8 LJ1 L30 L50 L30 L25 _16'
  });
  TM.scenes.sort(function (x, y) { return x.id - y.id; });

  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);
