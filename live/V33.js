import s01 from './V33_s01.js';
import s02 from './V33_s02.js';
import s03 from './V33_s03.js';
import s04 from './V33_s04.js';
import s05 from './V33_s05.js';
import s06 from './V33_s06.js';
import s07 from './V33_s07.js';
import s08 from './V33_s08.js';
import s09 from './V33_s09.js';
import s10 from './V33_s10.js';
import s11 from './V33_s11.js';
// V33: the steps play one after another; each step numbers its sentences from 0.
const STEPS = [s01, s02, s03, s04, s05, s06, s07, s08, s09, s10, s11], FIRST = [0, 24, 54, 85, 115, 144, 180, 217, 257, 297, 374];
export default async function (L) {
  for (let k = 0; k < STEPS.length; k++) {
    const o = FIRST[k], Lk = Object.assign({}, L, { S: i => L.S(o + i), E: i => L.E(o + i) });
    try { await STEPS[k](Lk); } catch (e) { if (e && (e.name === 'AbortError' || /cancel|abort/i.test(String(e.message || e)))) throw e; console.error('V33 step', k + 1, e); }
  }
}
