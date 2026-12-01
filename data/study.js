import { CITIES } from './hse.js';

// Facts about the curriculum itself — they live here, not in data/hse.js,
// which only knows about the people. A bachelor's or a specialist's degree
// takes four years, a master's two.
export const PROGRAMS = {
  msk: { bachelor: 80, master: 154 },
  spb: { bachelor: 21, master: 27 },
  nn: { bachelor: 17, master: 14 },
  perm: { bachelor: 9, master: 7 }
};

// The two levels the checkboxes switch on and off. `shade` is the colour a
// city lends to this level — the main one for the longer degree, the lighter
// one for the shorter, same as on the stadium.
export const LEVELS = [
  { key: 'bachelor', label: 'Бакалавриат и специалитет', short: 'бакалавриат', of: 'бакалавриата и специалитета', years: 4, shade: (c) => c.color },
  { key: 'master', label: 'Магистратура', short: 'магистратура', of: 'магистратуры', years: 2, shade: (c) => c.colorLight }
];

// Специалитет lives in Moscow only, so only its card spells the level out
// in full — the other three would just wrap the line for nothing.
export const SPECIALIST = ['msk'];

export const countOf = (city, level) => PROGRAMS[city.key][level.key];
export const PROGRAMS_TOTAL = CITIES.reduce(
  (n, c) => n + LEVELS.reduce((m, l) => m + countOf(c, l), 0), 0
);
export const YEARS_TOTAL = CITIES.reduce(
  (n, c) => n + LEVELS.reduce((m, l) => m + countOf(c, l) * l.years, 0), 0
);

// The year the answer is counted back from — today's, off the clock. The
// section says «so many years back from now», and the reader's «now» is the
// day they are reading on: the scale ends with this year and every year it
// names moves with it, in the page and in a copy opened years later.
//
// It is deliberately not the legacy YEAR export in data/hse.js: counting
// back is from today, and the two are different statements. The
// events in data/history.js were written against a start of 1114, so as the
// years go by the card says how far off the closest of them is — see
// eventOf() and toldAs() below.
export const NOW = new Date().getFullYear();


export const START = NOW - YEARS_TOTAL;
export const GUESS_MAX = 1000;
