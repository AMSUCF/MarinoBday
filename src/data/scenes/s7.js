(function (root) { var TM = root.TM = root.TM || {};
  TM.scenes = TM.scenes || [];

  // The last two. Three tiers joined by stairs; the hats are at opposite ends
  // of the room from the people they are for. A has a pit where B has a block.
  TM.scenes.push({
    id: 7,
    time: [14, 26],
    a: {
      set: 'a7',
      rows: [
        '........................................',
        '........................................',
        '........................................',
        '......................1.................',
        '........h......==========...............',
        '........................................',
        '.......=======............=======.......',
        '........................................',
        '...===............................===...',
        '.M.............................2......h.',
        '####################...#################'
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
        '..................1.....................',
        '.........h.....==========...............',
        '........................................',
        '.......=======............=======.......',
        '........................................',
        '...===...##.......................===...',
        '.M.......##...................2.....h...',
        '########################################'
      ],
      people: [
        { id: 'underacadomatic', greet: 'I have edited this journal. Mostly.', thanks: 'The human editor is in a folder, and he says it is cozy.' },
        { id: 'unit42', greet: 'I am fine. Everything is fine.', thanks: 'Nobody reads the advising notes.' }
      ]
    },
    solution: 'R56 RJ1 R96 RJ1 R163 L11 _J1 _30 LJ1 L87 LJ1 L222 R61 RJ1 R96 RJ1 R103'
  });
  TM.scenes.sort(function (x, y) { return x.id - y.id; });

  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);
