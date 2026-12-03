(function (root) {
  var TM = root.TM = root.TM || {};

  TM.text = {
    title: 'TWO MEMORIES OF MARK MARINO',
    labelA: 'MEMORY A',
    labelB: 'MEMORY B',
    gapCard: ['MIND THE GAP', 'ATTENTION À LA MARCHE'],
    birthday: 'HAPPY BIRTHDAY, MARK',
    replay: 'Is a "Long Playthrough" Still a Replay?',
    pressSpace: 'press space',
    // The title menu (src/render/ui.js draws it): the three items, the hint
    // under them, the legends on the drawn key caps (the arrow keys carry
    // drawn arrows instead), what each line of keys does, and how it works.
    menu: {
      start: 'Start',
      soundOn: 'Sound: on',
      soundOff: 'Sound: off',
      fullOn: 'Full screen: on',
      fullOff: 'Full screen: off',
      hint: { move: 'move the selection', choose: 'choose' },
      or: 'or',
      plus: '+',
      keys: {
        a: 'A', d: 'D', w: 'W', f: 'F', m: 'M', n: 'N', r: 'R',
        space: 'Space', shift: 'Shift', enter: 'Enter'
      },
      does: {
        move: 'move', jump: 'jump', fullscreen: 'full screen', mute: 'mute',
        skip: 'skip a scene', restart: 'restart a scene'
      },
      how: [
        'One keyboard moves Mark in both memories at once.',
        'In each scene, pick something up and bring it to whoever is waiting.',
        'You cannot lose. Fall in a gap and you pop back. Help arrives if a scene runs long.'
      ]
    },
    // The scene endings and the finale: the word on B's reload button (its
    // arrow is drawn by TM.ui.reloadIcon) and the filename under A's group photo.
    reload: 'Reload',
    finaleCaption: 'IMG_20180816_143112.jpg',

    // Crossings (src/render/bleed.js): the three who are in both programs,
    // as B's boards list them, and lines B's agents say, borrowed by a
    // bystander in A (one per scene, by scene index).
    crossings: {
      names: ['Hartmut', 'Alex', 'John'],
      lines: ['Who sent you?', 'How does that make you feel?', 'Open to minor revisions.', 'Findings are barely findings.']
    },

    // Memory B's news ticker on the divider: the Journal's running jokes mixed
    // with the program. It is set in capitals inside 8 px, so no line may
    // use a letter that hangs below the baseline (no commas or semicolons).
    ticker: [
      'Conferring Nothing Since Forever',
      'ARDIN General Assembly 13:50',
      'Education with a point. The point is now billable.',
      'Can LLMs Generate Horror Atmosphere? Ask Advising Unit 42',
      'Colleagues and Digressors: the Wait List thanks you for waiting',
      'Tuk-Tuk at Night (sign-up required)',
      'Zero em dashes remain',
      'NextPage',
      'Each paragraph costs the energy output of a small medieval village',
      'Late-Breaking Works (6 minutes each)',
      'Creative Drift detected in both memories',
      'Dining services: the Limerick Diet',
      'When the Loop Closes',
      'Em dashes remain banned. Semicolons report feeling watched.',
      'Adapt | abilities · Sri Sattha Building · 2nd floor',
      'Reviewer 2 automated. Morale unchanged.',
      'Forecast: cloudy with a chance of tuition',
      'Closing and Awards',
      'The pig looks blurrier today',
      'Each reload is peer review',
      'Unaccredited since 2011',
      'Commencement is continuous. Please remain seated.',
      'Proceed to coaches 17:30 · Dinner cruise boards 19:30',
      'Citations marked to market',
      'Free University of the Wait List: now enrolling'
    ],

    // Signage and posters, keyed by short name. Titles are quoted from the
    // two conference programs.
    posters: {
      congress: 'Congress of Fakery',
      congressSub: 'a roundtable conversation on frauds, hoaxes, and other forms of informational flimflam',
      deseve: 'Pavillon J.-A. DeSève · DS-R510',
      // Scenes 2 and 3: the gallery screen's readout, the Roomba's notice,
      // a lost badge under the couch, the Journal and the plinth numbers.
      faceDetected: 'Face Detected',
      joy: 'Joy 99.9',
      readout: ['Valence', 'Engagement'],
      floorStudies: 'Floor Studies',
      badge: 'ICIDS 2026',
      journal: 'The Journal of Untrained Models',
      plinthNumbers: ['25', '26', '27'],
      heartbeats: 'HeartBeats',
      youreOn: "You're On",
      nanowatt: 'Nanowatt',
      andromeda: 'Andromeda and Eliza',
      schedule: ['Seduced by the Gap', 'An Atlas of Hypertext: Gaps in the Maps', 'Spark Gap', 'Do Games Really Ever End?'],
      quilt: 'Blocked Connections',
      karaokeSong: "Towards E-Lit's #1 Hit",
      wobbles: 'Mrs. Wobbles and the Tangerine House',
      background: [
        'Janky Materiality', 'Hey Siri, Tell Me a Story', 'Welcome to the Antique', 'Nothing to See Here',
        'Où est la marche / Where is the step ?', 'Mod Cyberspace, Mod the World!', 'Humor & Constraint in Electronic Literature'
      ],
      theme: 'Adapt | abilities',
      building: 'Sri Sattha Building',
      rooms: ['SB301', 'SB315', 'SB316'],
      floor: '2nd floor',
      taxi: 'Tell the taxi: Faculty of Political Science RU',
      tuktuk: 'Tuk-Tuk at Night (sign-up required)',
      plinths: ['Ted is Dead', 'The Grand Hotel Galactic Center', 'Hermeneutic Machine Variation VIII'],
      lateBreaking: 'Late-Breaking Works (6 minutes each)',
      closing: 'Closing and Awards',
      coaches: 'Proceed to coaches 17:30 · Dinner cruise boards 19:30',
      // Street and room signs drawn in the sets.
      placeJC: 'Place Jacques-Cartier',
      rueSaintPaul: 'Rue Saint-Paul',
      arret: 'ARRÊT',
      roomsHeader: 'ROOMS',
      // Scene 4: the conference room's schedule board; the emerita office.
      scheduleHead: 'HORAIRE · SCHEDULE',
      sortie: 'SORTIE',
      mit: 'MIT, 1966',
      freemium: 'FREEMIUM',
      citations: 'CITATIONS',
      diploma: 'Confers Nothing',
      uptime: 'Uptime: 60 years',
      // Scene 5: Sainte-Catherine's street sign and shops; the journal page.
      saintAndre: 'Saint-André',
      cafe: 'Café Rebond',
      disquaire: 'Disquaire 45',
      headline: ['ON BEHALF', 'OF A HUMAN'],
      footnotes: ['1 Ibid.', '2 Citation pending.', '3 Ribbit.', '4 Op. cit.', '5 See above.'],
      marginNotes: ['cite?', 'see me', 'says who?'],
      folio: 'Vol. 5 · p. 5',
      fig: 'Fig. 1',
      // Scene 6: the karaoke bar's neon; the commencement stage's bunting,
      // the terminal's corner and its prompt.
      microOuvert: 'Micro Ouvert',
      gradaition: 'PhuD GradAItion',
      pipeline: 'UNDERACADEMY // PIPELINE',
      prompt: '> confer --nothing'
    }
  };

  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);
