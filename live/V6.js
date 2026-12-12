import s01 from './V6_s01.js';
import s02 from './V6_s02.js';
import s03 from './V6_s03.js';
import s04 from './V6_s04.js';
import s05 from './V6_s05.js';
import s06 from './V6_s06.js';
import s07 from './V6_s07.js';
import s08 from './V6_s08.js';
import s09 from './V6_s09.js';
import s10 from './V6_s10.js';
import s11 from './V6_s11.js';
import s12 from './V6_s12.js';
import s13 from './V6_s13.js';
// V6: the steps play one after another; each step numbers its sentences from 0.
const STEPS = [s01, s02, s03, s04, s05, s06, s07, s08, s09, s10, s11, s12, s13], FIRST = [0, 28, 52, 78, 108, 135, 163, 183, 208, 232, 261, 292, 315];
export default async function (L) {
  for (let k = 0; k < STEPS.length; k++) {
    const o = FIRST[k], Lk = Object.assign({}, L, { S: i => L.S(o + i), E: i => L.E(o + i) });
    try { await STEPS[k](Lk); } catch (e) { if (e && (e.name === 'AbortError' || /cancel|abort/i.test(String(e.message || e)))) throw e; console.error('V6 step', k + 1, e); }
  }
}
