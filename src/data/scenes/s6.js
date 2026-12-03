(function (root) { var TM = root.TM = root.TM || {};
  TM.scenes = TM.scenes || [];

  // A duet. Both pairs stand at the same two microphones on a raised stage
  // in the middle tier, nine tiles apart. The first hat or cursor waits at
  // the right end of the upper right walkway, up the stairs at the right
  // wall; the second at the left end of the upper left walkway, up the step
  // off the stage's left end. A has a speaker stack three tiles tall on the
  // floor right of the stage: A is held there while B runs on to the right
  // wall, and A's way over is the low step, then the top of the stack or
  // the stairs just past it; the right wall re-aligns the two. Coming back, both drop from the walkway to
  // the stage, where B has a lectern to hop between the two singers. B's
  // stage also has front steps that A's does not.
  TM.scenes.push({
    id: 6,
    time: [14, 26],
    a: {
      set: 'a6',
      caption: 'IMG_20180814_220659.jpg',
      rows: [
        '........................................',
        '........................................',
        '........................................',
        '.h...................................h..',
        '.=======....................==========..',
        '........................................',
        '......====...1........2.====...===......',
        '..........==============.....##.........',
        '...........................==##...===...',
        '.M...........................##.........',
        '########################################'
      ],
      people: [
        { id: 'lyle', greet: 'This one goes out to e-lit.', thanks: 'Straight to number one.' },
        { id: 'astrid', greet: 'Gestural semiotics!', thanks: 'A hat is a gesture. I accept.' }
      ]
    },
    b: {
      set: 'b6',
      look: 'term',
      rows: [
        '........................................',
        '........................................',
        '........................................',
        '.h...................................h..',
        '.=======....................==========..',
        '........................................',
        '......====...1...#....2.====...===......',
        '..........==============................',
        '.......==.........................===...',
        '.M......................................',
        '########################################'
      ],
      people: [
        { id: 'autocomplete', greet: 'Is that a problem?', thanks: 'Thanks for the cursor. Saw it coming.' },
        { id: 'spellchecker', greet: 'I think you are ducking wonderful.', thanks: 'Recruited. I checked the spelling twice.' }
      ]
    },
    solution: 'R240 R95 _J1 _40 RJ1 R30 R70 L12 LJ1 L10 _20 LJ1 L28 _12 _J1 _40 R28 L60 L30 L30 L30 L5 LJ1 L30 L30 L20 LJ1 L18 _22 _J1 _40 L50 R60 R60'
  });
  TM.scenes.sort(function (x, y) { return x.id - y.id; });

  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);
