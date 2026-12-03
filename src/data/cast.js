(function (root) { var TM = root.TM = root.TM || {};

  TM.cast = {
    mark: { name: 'Mark', kind: 'person', side: 'a' },

    john: { name: 'John', kind: 'person', side: 'a' },
    nick: { name: 'Nick', kind: 'person', side: 'a' },
    dene: { name: 'Dene', kind: 'person', side: 'a' },
    deena: { name: 'Deena', kind: 'person', side: 'a' },
    anastasia: { name: 'Anastasia', kind: 'person', side: 'a' },
    lyle: { name: 'Lyle', kind: 'person', side: 'a' },
    astrid: { name: 'Astrid', kind: 'person', side: 'a' },
    alex: { name: 'Alex', kind: 'person', side: 'a' },
    hartmut: { name: 'Hartmut', kind: 'person', side: 'a' },

    captcha: { name: 'A CAPTCHA', kind: 'agent', side: 'b' },
    roomba: { name: 'A Roomba', kind: 'agent', side: 'b' },
    reviewer: { name: 'Reviewer 2.1', kind: 'agent', side: 'b' },
    eliza: { name: 'ELIZA, Emerita', kind: 'agent', side: 'b' },
    parry: { name: 'PARRY', kind: 'agent', side: 'b' },
    keroppi: { name: 'Keroppi', kind: 'agent', side: 'b' },
    autocomplete: { name: 'The Autocomplete', kind: 'agent', side: 'b' },
    spellchecker: { name: 'A Spell Checker', kind: 'agent', side: 'b' },
    underacadomatic: { name: 'The UnderAcad-O-Matic 6000', kind: 'agent', side: 'b' },
    unit42: { name: 'Advising Unit 42', kind: 'agent', side: 'b' }
  };

  if (typeof module !== 'undefined') module.exports = TM;
})(typeof globalThis !== 'undefined' ? globalThis : this);
