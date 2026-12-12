import s01 from './V38_s01.js';
import s02 from './V38_s02.js';
import s03 from './V38_s03.js';
import s04 from './V38_s04.js';
import s05 from './V38_s05.js';
import s06 from './V38_s06.js';
import s07 from './V38_s07.js';
import s08 from './V38_s08.js';
import s09 from './V38_s09.js';
import s10 from './V38_s10.js';
import s11 from './V38_s11.js';
import s12 from './V38_s12.js';
import s13 from './V38_s13.js';
import s14 from './V38_s14.js';
import s15 from './V38_s15.js';
import s16 from './V38_s16.js';
// V38: the steps play one after another; each step numbers its sentences from 0.
const STEPS = [s01, s02, s03, s04, s05, s06, s07, s08, s09, s10, s11, s12, s13, s14, s15, s16], FIRST = [0, 12, 24, 36, 48, 60, 72, 84, 96, 108, 120, 132, 144, 156, 168, 180];
export default async function (L) {
  for (let k = 0; k < STEPS.length; k++) {
    const o = FIRST[k], Lk = Object.assign({}, L, { S: i => L.S(o + i), E: i => L.E(o + i) });
    try { await STEPS[k](Lk); } catch (e) { if (e && (e.name === 'AbortError' || /cancel|abort/i.test(String(e.message || e)))) throw e; console.error('V38 step', k + 1, e); }
  }
}
