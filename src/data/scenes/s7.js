(function (root) { var TM = root.TM = root.TM || {};
  TM.scenes = TM.scenes || [];

  // The last two. A has a three tile gap where B has a two tile wall; the
  // second pickup sits on the raised platform on A and a little higher on B.
  TM.scenes.push({
    id: 7,
    a: {
      set: 'a7',
      rows: [
        '........................................',
        '........................................',
        '........................................',
        '........................................',
        '........................................',
        '........................................',
        '........................................',
        '....................h...................',
        '..................=====.................',
        '.M...h...1.................###.....2....',
        '###########...##########################'
      ],
      people: [
        { id: 'alex', greet: 'Is this the hat stall?', thanks: 'It is a good hat. Statistically.' },
        { id: 'hartmut', greet: 'I was told there would be trams.', thanks: 'Two dimensions. That is all you need.' }
      ]
    },
    b: {
      set: 'b7',
      rows: [
        '........................................',
        '........................................',
        '........................................',
        '........................................',
        '........................................',
        '........................................',
        '....................h...................',
        '........................................',
        '............#.....=====.................',
        '.M...h...1..#..............###.....2....',
        '########################################'
      ],
      people: [
        { id: 'underacadomatic', greet: 'I have edited this journal. Mostly.', thanks: 'The human editor is in a folder, and he says it is cozy.' },
        { id: 'unit42', greet: 'I am fine. Everything is fine.', thanks: 'Nobody reads the advising notes.' }
      ]
    },
    solution: 'R78 RJ1 R50 RJ1 R88 RJ1 R120'
  });
  TM.scenes.sort(function (x, y) { return x.id - y.id; });

  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);
