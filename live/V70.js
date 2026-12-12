import s01 from './V70_s01.js';
import s02 from './V70_s02.js';
import s03 from './V70_s03.js';
import s04 from './V70_s04.js';
// V70: the steps play one after another; each step numbers its sentences from 0.
const STEPS = [s01, s02, s03, s04], FIRST = [0, 12, 24, 36];
export default async function (L) {
  for (let k = 0; k < STEPS.length; k++) {
    const o = FIRST[k], Lk = Object.assign({}, L, { S: i => L.S(o + i), E: i => L.E(o + i) });
    try { await STEPS[k](Lk); } catch (e) { if (e && (e.name === 'AbortError' || /cancel|abort/i.test(String(e.message || e)))) throw e; console.error('V70 step', k + 1, e); }
  }
}
