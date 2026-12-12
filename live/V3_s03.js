// STEP 03
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;
  const LAST = 48;

  // ---------- layout ----------
  const MSG = P ? [0, 1.95, 0] : [-3.95, -2.2, 0], MSGW = P ? FW - 0.6 : 5.2;
  const CALC = P ? [0, -4.65] : [4.6, -0.9], CW = P ? FW - 0.8 : 4.3, CS = P ? 32 : 36, LH = P ? 0.56 : 0.62;
  const BS = P ? 0.58 : 0.42, BP = P ? 0.68 : 0.48, RX = P ? 0 : -3.95, RY = P ? 3.15 : -0.2;
  const gx = P ? -0.3 : 1.0, y0 = P ? -3.3 : -2.2, k = P ? 2.3 : 2.0, GWd = P ? 0.9 : 0.8;
  const gy = v => y0 + v * k;

  // ---------- helpers ----------
  const pos = (x, y) => [x, y, 0];
  const group = (...o) => new M.VGroup(...o);
  const live = new Set();
  const BLUE = '#60a5fa', ORANGE = '#fb923c', GOLD = '#fcd34d', RED = '#f87171', PANEL = '#111a30', EDGE = '#415173';
  const mid = (i, f = 0.5) => S(i) + (E(i) - S(i)) * f;
  function fit(o, w, h) {
    let f = 1;
    if (w && o.getWidth() > w) f = Math.min(f, w / o.getWidth());
    if (h && o.getHeight() > h) f = Math.min(f, h / o.getHeight());
    if (f < 1) o.scale(f);
    return o;
  }
  function text(s, size, color, x, y, maxW = FW - 1, mono = false) {
    return fit(T(s, size, color, mono, true), maxW).moveTo(pos(x, y));
  }
  function box(w, h, x, y, fill, { color = fill, strokeWidth = 0, opacity = 1, radius = 0.12 } = {}) {
    const b = new M.RoundedRectangle({ width: w, height: h, cornerRadius: radius, color, strokeWidth });
    b.setFill(fill, opacity);
    return b.moveTo(pos(x, y));
  }
  function rect(w, h, x, y, fill, opacity = 1) {
    const r = new M.Rectangle({ width: w, height: h, color: fill, strokeWidth: 0 });
    r.setFill(fill, opacity);
    return r.moveTo(pos(x, y));
  }
  function line(x1, y1, x2, y2, color, sw = 2, op = 1) {
    const l = new M.Line({ start: pos(x1, y1), end: pos(x2, y2), color, strokeWidth: sw });
    if (op < 1) l.setStrokeOpacity(op);
    return l;
  }
  function cross(x, y, color, s = 0.18) {
    return group(line(x - s, y - s, x + s, y + s, color, 5), line(x - s, y + s, x + s, y - s, color, 5));
  }
  const W0 = {};
  function adv(s, size) {
    if (!s) return 0;
    if (W0[size] == null) W0[size] = T('0', size, C.ink, true, true).getWidth();
    return T(s + '0', size, C.ink, true, true).getWidth() - W0[size];
  }
  const isVar = (s, i) => (s[i] === 'x' || s[i] === 'y') && !/[A-Za-z]/.test(s[i - 1] || '') && !/[A-Za-z]/.test(s[i + 1] || '');
  function eq(s, size, color, x, y, maxW = FW - 1) {
    const parts = [];
    let i = 0;
    while (i < s.length) {
      if (s[i] === ' ') { i++; continue; }
      if (isVar(s, i)) { parts.push([i, s[i], s[i] === 'x' ? C.cyan : C.pink]); i++; continue; }
      let j = i;
      while (j < s.length && s[j] !== ' ' && !isVar(s, j)) j++;
      parts.push([i, s.slice(i, j), color]);
      i = j;
    }
    const total = adv(s, size);
    const items = parts.map(([k2, t, c]) =>
      T(t, size, c, true, true).moveTo(pos(-total / 2 + adv(s.slice(0, k2), size) + adv(t, size) / 2, 0)));
    const g = group(...items);
    fit(g, maxW);
    return g.moveTo(pos(x, y));
  }
  function appear(...objs) {
    return objs.filter(Boolean).map(o => { live.add(o); return new M.FadeIn(o, { runTime: 0.7 }); });
  }
  function remove(...objs) {
    return objs.filter(o => o && live.delete(o)).map(o => new M.FadeOut(o, { runTime: 0.5 }));
  }
  let note = null;
  function say(s, color = C.cyan) {
    const p = fit(pill(s, color, P ? 21 : 20), MSGW).moveTo(MSG);
    const a = appear(p);
    if (note) a.push(...remove(note));
    note = p;
    return a;
  }
  let calcNow = null, calcItems = [];
  // big = centred, large (the only visual on screen before the gauge appears)
  function calc(lines, color = C.ink, big = false) {
    const rows = lines.map(l => Array.isArray(l) ? l : [l, color]);
    const at = big ? (P ? [0, 0.4] : [0, 0.1]) : CALC, sz = big ? (P ? 46 : 60) : CS, lh = big ? 1.0 : LH, w = big ? FW - 1.2 : CW;
    const items = rows.map(([s, c], i) => eq(s, sz, c, at[0], at[1] + ((rows.length - 1) / 2 - i) * lh, w));
    const g = group(...items);
    const a = appear(g);
    if (calcNow) a.push(...remove(calcNow));
    calcNow = g;
    calcItems = items;
    return a;
  }
  function clearCalc() { const a = remove(calcNow); calcNow = null; calcItems = []; return a; }
  async function finish() {
    const fade = Math.min(0.8, Math.max(0.2, (E(LAST) - S(LAST)) * 0.25));
    await until(Math.max(S(LAST), E(LAST) - fade));
    const all = [...live];
    live.clear();
    if (all.length) await play(...all.map(o => new M.FadeOut(o, { runTime: fade })));
  }

  // ---------- the protein scale (a tall gauge, 0 to 2 kg) ----------
  const tube = box(GWd, k * 2 + 0.16, gx, gy(1), PANEL, { color: EDGE, strokeWidth: 2, opacity: 0.9, radius: 0.12 });
  const ticks = [];
  for (const v of [0, 0.5, 1, 1.5, 2]) ticks.push(line(gx - GWd / 2 - 0.14, gy(v), gx - GWd / 2, gy(v), C.muted, 2));
  for (const v of [0, 1, 2]) ticks.push(text(v === 0 ? '0' : v.toFixed(1), 18, C.muted, gx - GWd / 2 - 0.42, gy(v), 0.6, true));
  ticks.push(text('protein in the sack', 17, C.muted, gx, y0 - 0.42, 3));
  const gauge = group(tube, ...ticks);
  const thr = line(gx - GWd / 2 - 0.25, gy(1.8), gx + GWd / 2 + 0.25, gy(1.8), C.green, 4);
  const need = text('need 1.8', 20, C.green, gx - GWd / 2 - 1.25, gy(1.8), 1.3, true);
  const FILL = C.violet;
  function fillAt(v, color = FILL, lbl = null) {
    const h = Math.max(0.03, v * k);
    return group(
      rect(GWd - 0.18, h, gx, y0 + h / 2, color, 0.85),
      text(lbl || (v.toFixed(1) + ' kg'), 20, color, gx + GWd / 2 + 0.85, y0 + h, 1.3, true)
    );
  }
  let fill = fillAt(0);
  const bx = gx + GWd / 2 + 0.15;
  const missing = group(
    line(bx, gy(1.0), bx, gy(1.8), C.amber, 3),
    line(bx - 0.12, gy(1.0), bx, gy(1.0), C.amber, 3),
    line(bx - 0.12, gy(1.8), bx, gy(1.8), C.amber, 3),
    text('0.8 kg missing', 20, C.amber, bx + 1.2, gy(1.4), 1.9, true)
  );

  // ---------- the sack as ten 1 kg blocks ----------
  const bxk = i => RX + (i - 4.5) * BP;
  const blk = (i, color) => box(BS, BS, bxk(i), RY, color, { color, strokeWidth: 1.5, opacity: 0.85, radius: 0.07 });
  const above = text('1 block = 1 kg', 18, C.muted, RX, RY + BS / 2 + 0.3, 3);
  const under = s => text(s, 24, C.ink, RX, RY - BS / 2 - 0.35, P ? FW - 1 : 4.6, true);

  // ---------- 0-4 from percent to kilograms ----------
  await until(S(0));
  await play(...say('ORDER: 10 kg, AT LEAST 18% PROTEIN', GOLD));
  await until(S(1));
  await play(...calc(['18% of 10 kg = ? kg'], C.ink, true));
  await until(S(2));
  await play(...calc(['18% of 10 kg = ? kg', '18 ÷ 100 = 0.18'], C.ink, true));
  await until(S(3));
  await play(...calc(['18 ÷ 100 = 0.18', '10 × 0.18 = 1.8 kg'], C.ink, true));
  await until(S(4));
  await play(...calc(['10 × 0.18 = 1.8 kg', ['protein ≥ 1.8 kg', C.green]], C.ink, true));

  // ---------- 5-6 the green mark ----------
  await until(S(5));
  await play(...appear(gauge, fill, thr, need), ...calc([['protein ≥ 1.8 kg', C.green]]), ...say('GREEN MARK AT 1.8 kg', C.green));
  await until(S(6));
  await play(new M.Indicate(thr, { color: C.green, scaleFactor: 1.1 }), ...say('GREEN MARK = SMALLEST ALLOWED', C.green));

  // ---------- 7-8 the rule in letters ----------
  await until(S(7));
  await play(...calc(['total protein =', '0.1x + 0.3y']));
  await until(S(8));
  await play(...calc(['0.1x + 0.3y ≥ 1.8']));

  // ---------- 9-14 the second form ----------
  await until(S(9));
  await play(...calc(['0.1x + 0.3y', '≥ 0.18(x + y)']), ...say('SAME RULE, WITH THE SACK WEIGHT', C.violet));
  await until(S(10));
  await play(new M.Indicate(calcItems[0], { color: GOLD, scaleFactor: 1.08 }), ...say('LEFT: 0.1x + 0.3y', C.ink));
  await until(S(11));
  await play(new M.Indicate(calcItems[1], { color: GOLD, scaleFactor: 1.08 }), ...say('RIGHT: 0.18 × (x + y)', C.ink));
  await until(S(12));
  await play(new M.Indicate(calcNow, { color: C.green, scaleFactor: 1.05 }), ...say('LEFT ≥ RIGHT', C.green));
  await until(S(13));
  await play(...calc(['0.18(x + y)', ['x + y = 10 kg', C.violet]]), ...say('x + y = THE WHOLE SACK', C.violet));
  await until(S(14));
  await play(...calc(['0.18 × 10 = 1.8', ['both forms: same rule', C.green]]));

  // ---------- 15-23 the averaging trap ----------
  await until(S(15));
  await play(...clearCalc(), ...say('CAREFUL WITH PERCENTAGES', C.amber));
  await until(S(16));
  await play(...calc(['(10% + 30%) ÷ 2 = ?']));
  await until(S(17));
  await play(...calc(['10 + 30 = 40', '40 ÷ 2 = 20%']));
  await until(S(18));
  await play(...calc(['(10 + 30) ÷ 2 = 20%', ['only for equal weights', C.amber]]));

  await until(S(19));
  const blocks = Array.from({ length: 10 }, (_, i) => blk(i, i < 8 ? BLUE : ORANGE));
  blocks.forEach(b => live.add(b));
  let lab = under('8 kg A + 2 kg B');
  await play(new M.LaggedStart(blocks.map(b => new M.FadeIn(b, { shift: [0, -0.2, 0] })), { lagRatio: 0.2, runTime: 1.4 }),
    ...appear(above, lab), ...say('TEST: 8 kg A + 2 kg B', C.ink));
  await until(S(20));
  await play(...calc(['8 × 0.1 = 0.8 kg', '2 × 0.3 = 0.6 kg']));
  await until(S(21));
  await play(new M.Transform(fill, fillAt(1.4)), ...calc(['0.8 + 0.6 = 1.4 kg', '1.4 ÷ 10 = 0.14 = 14%']));
  await until(S(22));
  await play(...calc([['14%, not 20%', RED], ['the average is wrong', RED]]), ...say('SIMPLE AVERAGE: WRONG', RED));
  await until(S(23));
  await play(...calc(['protein = 0.1x + 0.3y']), ...say('ALWAYS WORK WITH kg OF PROTEIN', C.violet));

  // ---------- 24-29 start with ten blocks of Flour A ----------
  await until(S(24));
  await play(...clearCalc(), ...say('SMALLEST AMOUNT OF FLOUR B?', ORANGE));
  await until(S(25));
  await play(new M.Indicate(thr, { color: C.green, scaleFactor: 1.1 }), ...say('THE KEY PART: LET US GO SLOWLY', GOLD));
  await until(S(26));
  const lab10 = under('10 kg A + 0 kg B');
  await play(new M.Transform(blocks[8], blk(8, BLUE)), new M.Transform(blocks[9], blk(9, BLUE)),
    new M.Transform(fill, fillAt(0)), ...remove(lab), ...appear(lab10), ...say('CHEAPEST SACK: ONLY FLOUR A', BLUE));
  lab = lab10;
  await until(S(27));
  await play(new M.Transform(fill, fillAt(1.0)), ...calc(['10 × 0.1 = 1.0 kg']));
  await until(S(28));
  await play(...appear(missing), ...calc(['1.8 − 1.0 = 0.8 kg', ['missing', C.amber]]));
  await until(S(29));
  await play(new M.Indicate(lab, { color: GOLD, scaleFactor: 1.08 }), ...say('ADD PROTEIN, KEEP 10 kg', C.green));

  // swap helper: block i changes flour, the label and the gauge follow
  async function swap(i, color, v, label, extra = []) {
    const next = under(label);
    await play(new M.Transform(blocks[i], blk(i, color)), new M.Transform(fill, fillAt(v)), ...remove(lab), ...appear(next), ...extra);
    lab = next;
  }

  // ---------- 30-36 swap one kilogram at a time ----------
  await until(S(30));
  await play(...remove(missing), new M.Transform(blocks[9], blk(9, ORANGE)), ...say('SWAP 1 kg OF A FOR 1 kg OF B', ORANGE));
  await until(S(31));
  const lab91 = under('9 kg A + 1 kg B');
  await play(new M.Transform(fill, fillAt(1.2)), ...remove(lab), ...appear(lab91), ...say('STILL 10 kg, MORE PROTEIN', C.green));
  lab = lab91;
  await until(S(32));
  await play(...calc(['lose 0.1, gain 0.3']));
  await until(S(33));
  await play(...calc(['0.3 − 0.1 = 0.2 kg', ['more protein per swap', C.violet]]));
  await until(S(34));
  await play(new M.Indicate(fill, { color: C.violet, scaleFactor: 1.04 }), ...calc(['1 swap: 1.2 kg']));
  await until(mid(34, 0.5));
  await swap(8, ORANGE, 1.4, '8 kg A + 2 kg B', calc(['2 swaps: 1.4 kg']));
  await until(S(35));
  await swap(7, ORANGE, 1.6, '7 kg A + 3 kg B', calc(['3 swaps: 1.6 kg']));
  await until(mid(35, 0.5));
  await swap(6, ORANGE, 1.8, '6 kg A + 4 kg B', calc([['4 swaps: 1.8 kg ✓', C.green]]));
  await until(S(36));
  await play(new M.Indicate(thr, { color: C.green, scaleFactor: 1.1 }), ...say('4th ORANGE BLOCK: GREEN MARK', C.green));

  // ---------- 37-38 the direct calculation ----------
  await until(S(37));
  await play(...calc(['0.8 ÷ 0.2 = 4']));
  await until(S(38));
  await play(...calc([['y ≥ 4 kg', C.pink]]), ...say('AT LEAST 4 kg OF FLOUR B', ORANGE));

  // ---------- 39-40 your turn: 7 kg A + 3 kg B ----------
  await until(S(39));
  {
    const next = under('7 kg A + 3 kg B');
    await play(new M.Transform(blocks[6], blk(6, BLUE)), new M.Transform(fill, fillAt(0, FILL, '? kg')),
      ...remove(lab), ...appear(next), ...clearCalc(), ...say('CHECK: 7 kg A + 3 kg B', C.ink));
    lab = next;
  }

  await until(S(40));
  const cw = P ? FW - 0.8 : 3.6, ch = P ? 1.7 : 3.2, cx = P ? 0 : 4.85, cy = P ? -4.95 : -0.6;
  const card = box(cw, ch, cx, cy, PANEL, { color: GOLD, strokeWidth: 2, opacity: 0.95, radius: 0.18 });
  const tX = P ? cx + 0.6 : cx, tW = P ? 5.0 : cw - 0.3;
  const cTitle = text('YOUR TURN', 26, GOLD, tX, P ? cy + 0.45 : cy + 1.15, tW);
  const cTask = eq('0.1 × 7 + 0.3 × 3 = ?', P ? 30 : 30, C.ink, tX, P ? cy - 0.25 : cy + 0.45, tW);
  const rcx = P ? cx - cw / 2 + 0.85 : cx, rcy = P ? cy : cy - 0.7, rr = P ? 0.5 : 0.55, ND = 12;
  const dots = Array.from({ length: ND }, (_, i) => {
    const a = Math.PI / 2 - (2 * Math.PI * i) / ND;
    return box(0.16, 0.16, rcx + rr * Math.cos(a), rcy + rr * Math.sin(a), GOLD, { radius: 0.08, opacity: 0.9 });
  });
  await play(...appear(card, cTitle, cTask, ...dots), ...say('TAKE A PEN', GOLD));
  const t0 = S(40) + 0.7, span = Math.max(0.5, E(40) - 0.3 - t0);
  for (let i = 0; i < ND; i++) {
    await until(t0 + ((i + 1) * span) / ND);
    live.delete(dots[i]);
    await play(new M.FadeOut(dots[i], { runTime: 0.25 }));
  }

  // ---------- 41-45 check together ----------
  await until(S(41));
  await play(...remove(card, cTitle, cTask), ...calc(['7 × 0.1 = 0.7 kg']), ...say('LET US CHECK TOGETHER', C.ink));
  await until(S(42));
  await play(...calc(['7 × 0.1 = 0.7 kg', '3 × 0.3 = 0.9 kg']));
  await until(S(43));
  await play(new M.Transform(fill, fillAt(1.6)), ...calc(['0.7 + 0.9 = 1.6 kg']));
  await until(S(44));
  const no = cross(gx - GWd / 2 - 0.45, gy(1.6), RED);
  await play(...appear(no), ...calc([['1.6 < 1.8', RED], ['too low', RED]]));
  await until(S(45));
  await play(new M.Indicate(lab, { color: RED, scaleFactor: 1.08 }), ...say('7 kg A + 3 kg B FAILS', RED));

  // ---------- 46-48 recap and lead to the cost ----------
  await until(S(46));
  await swap(6, ORANGE, 1.8, '6 kg A + 4 kg B',
    [...remove(no), ...calc([['y ≥ 4 kg', C.pink]]), ...say('AT LEAST 4 kg OF B', C.green)]);
  await until(S(47));
  await play(...calc([['3 kg of B: not enough', RED], ['4 kg of B: enough ✓', C.green]]));
  await until(S(48));
  await play(new M.Indicate(thr, { color: C.green, scaleFactor: 1.1 }), ...say('NEXT: COMPARE THE COST', GOLD));
  await finish();
}
