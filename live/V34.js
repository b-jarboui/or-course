import s01 from './V34_s01.js';
import s02 from './V34_s02.js';
import s03 from './V34_s03.js';
import s04 from './V34_s04.js';
import s05 from './V34_s05.js';
import s06 from './V34_s06.js';
import s07 from './V34_s07.js';
import s08 from './V34_s08.js';
import s09 from './V34_s09.js';
// V34: the steps play one after another; each step numbers its sentences from 0.
const STEPS = [s01, s02, s03, s04, s05, s06, s07, s08, s09], FIRST = [0, 29, 62, 94, 132, 177, 220, 252, 293];
export default async function (L) {
  for (let k = 0; k < STEPS.length; k++) {
    const o = FIRST[k], Lk = Object.assign({}, L, { S: i => L.S(o + i), E: i => L.E(o + i) });
    try { await STEPS[k](Lk); } catch (e) { if (e && (e.name === 'AbortError' || /cancel|abort/i.test(String(e.message || e)))) throw e; console.error('V34 step', k + 1, e); }
  }
}
