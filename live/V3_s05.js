// STEP 05
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const LAST = 69;

  // ---------- layout ----------
  // part 1: the flour sack and one check badge at a time
  // landscape: nothing above y = 2.1 (title band), nothing below y = -2.75 (caption band)
  const SX = P ? 0 : -3.4, sB = P ? 0.6 : -1.6, SW = P ? 2.0 : 2.6, SH = P ? 2.4 : 3.2;
  const BADGE = P ? [0, -1.9] : [3.0, 0.2], BW = P ? FW - 0.8 : 6.2;
  // part 2: the snack shop
  const JY = P ? 2.2 : -0.15, JW = 1.5, JH = P ? 1.8 : 2.0;
  const jAX = P ? -2.65 : -5.7, tubX = P ? 0 : -3.05, jBX = P ? 2.65 : -0.4, TW = P ? 1.6 : 1.8;
  const MSG = P ? [0, -4.4, 0] : [3.2, -2.5, 0], MSGW = P ? FW - 0.6 : 6.2;
  const CALC = P ? [0, -2.6] : [3.9, -0.45], CW = P ? FW - 0.8 : 5.4, CS = P ? 32 : 36, LH = P ? 0.62 : 0.7;
  // model card (right side in landscape, below the counter in portrait)
  const MCX = P ? 0 : 3.65, MCY = P ? -1.65 : 0.35, MCW = P ? FW - 0.6 : 6.0, MCH = P ? 3.3 : 3.5;
  const RH = P ? 0.5 : 0.55, RS = P ? 28 : 32;
  const rowY = k => MCY + MCH / 2 - 0.95 - k * RH;
  const SLOT = P ? [0, -3.8] : [3.65, -1.85];
  // nut meter (solving part)
  const MX0 = P ? -2.4 : 1.5, MX1 = P ? 3.4 : 6.5, MY = P ? -0.7 : 1.35, PK = (MX1 - MX0) / 2;
  const kx = v => MX0 + v * PK;
  // shop pieces
  const SIGN = P ? [0, -0.2] : [3.4, 1.75];
  const ORD = P ? [0, 4.1] : [tubX, 1.8], ORD2Y = P ? 3.55 : 1.2;
  const CUST = P ? [-1.4, -2.1] : [3.0, -0.2], BAGP = P ? [1.4, -2.3] : [4.7, -0.55];

  // ---------- helpers ----------
  const pos = (x, y) => [x, y, 0];
  const group = (...o) => new M.VGroup(...o);
  const live = new Set();
  const BLUE = '#60a5fa', ORANGE = '#fb923c', GOLD = '#fcd34d', PANEL = '#111a30', EDGE = '#415173';
  const SACK = '#e7d8b8', NUT = '#d6a46b', WOOD = '#a0703f', SKIN = '#f2c9a0';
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
  function nutAt(x, y, w = 0.24, h = 0.16) {
    const n = new M.Ellipse({ width: w, height: h, color: NUT, strokeWidth: 0 });
    n.setFill(NUT, 0.95);
    return n.moveTo(pos(x, y));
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
    const items = parts.map(([k, t, c]) =>
      T(t, size, c, true, true).moveTo(pos(-total / 2 + adv(s.slice(0, k), size) + adv(t, size) / 2, 0)));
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
  let calcNow = null;
  function calc(lines, color = C.ink) {
    const rows = lines.map(l => Array.isArray(l) ? l : [l, color]);
    const items = rows.map(([s, c], i) => eq(s, CS, c, CALC[0], CALC[1] + ((rows.length - 1) / 2 - i) * LH, CW));
    const g = group(...items);
    const a = appear(g);
    if (calcNow) a.push(...remove(calcNow));
    calcNow = g;
    return a;
  }
  // a small elegant receipt in the calc place
  function receipt(lines) {
    const rows = lines.map(l => Array.isArray(l) ? l : [l, C.ink]);
    const rw = P ? FW - 1.6 : 4.6, rh = 0.85 + rows.length * 0.5, cy = P ? -2.6 : -0.6, top = cy + rh / 2;
    const items = rows.map(([s, c], i) => eq(s, P ? 28 : 30, c, CALC[0], top - 0.85 - i * 0.5, rw - 0.6));
    const g = group(
      box(rw, rh, CALC[0], cy, PANEL, { color: GOLD, strokeWidth: 2, opacity: 0.96, radius: 0.18 }),
      text('RECEIPT', 18, C.muted, CALC[0], top - 0.35, rw - 0.6, true),
      ...items
    );
    const a = appear(g);
    if (calcNow) a.push(...remove(calcNow));
    calcNow = g;
    return a;
  }
  // one check badge at a time: a small heading and one or two big lines
  let badgeNow = null;
  function badge(head, lines, color) {
    const BH = 0.95 + lines.length * 0.72, [bx, by] = BADGE;
    const card = box(BW, BH, bx, by, PANEL, { color, strokeWidth: 2.5, opacity: 0.96, radius: 0.22 });
    const h = text(head, 20, C.muted, bx, by + BH / 2 - 0.38, BW - 0.6, true);
    const items = lines.map((s, i) => eq(s, P ? 34 : 38, color, bx, by + BH / 2 - 0.95 - i * 0.72, BW - 0.6));
    const g = group(card, h, ...items);
    const a = appear(g);
    if (badgeNow) a.push(...remove(badgeNow));
    badgeNow = g;
    return a;
  }
  // one big centred card (recap)
  let cardNow = null;
  function bigCard(head, sub, color) {
    const w = P ? FW - 0.8 : 9.0, h = 2.6, cy = P ? 0.4 : 0.05;
    const g = group(
      box(w, h, 0, cy, PANEL, { color, strokeWidth: 2.5, opacity: 0.96, radius: 0.25 }),
      text(head, P ? 36 : 44, color, 0, cy + 0.45, w - 0.6, true),
      text(sub, P ? 22 : 26, C.ink, 0, cy - 0.5, w - 0.6)
    );
    const a = appear(g);
    if (cardNow) a.push(...remove(cardNow));
    cardNow = g;
    return a;
  }
  // the model card: frame + heading + five rows
  let mFrame = null, mHead = null, hiNow = null;
  const mrows = [null, null, null, null, null], mstr = [null, null, null, null, null];
  const mcol = [C.ink, C.ink, C.ink, C.ink, C.ink];
  function rowObj(k) { return eq(mstr[k], RS, mcol[k], MCX, rowY(k), MCW - 0.6); }
  function setRow(k, s, color = C.ink) {
    mstr[k] = s; mcol[k] = color;
    const o = rowObj(k);
    const a = appear(o);
    if (mrows[k]) a.push(...remove(mrows[k]));
    mrows[k] = o;
    return a;
  }
  function modelIn() {
    mFrame = box(MCW, MCH, MCX, MCY, PANEL, { color: C.violet, strokeWidth: 2.5, opacity: 0.96, radius: 0.22 });
    mHead = text('THE MODEL', 20, C.muted, MCX, MCY + MCH / 2 - 0.38, MCW - 0.6, true);
    const a = appear(mFrame, mHead);
    for (let k = 0; k < 5; k++) if (mstr[k]) { mrows[k] = rowObj(k); a.push(...appear(mrows[k])); }
    return a;
  }
  function modelOut() {
    const a = remove(mFrame, mHead, hiNow, ...mrows);
    mFrame = null; mHead = null; hiNow = null;
    for (let k = 0; k < 5; k++) mrows[k] = null;
    return a;
  }
  function hi(k) {
    const b = box(MCW - 0.3, RH * 0.92, MCX, rowY(k), PANEL, { color: GOLD, strokeWidth: 2.5, opacity: 0, radius: 0.1 });
    const a = appear(b);
    if (hiNow) a.push(...remove(hiNow));
    hiNow = b;
    return a;
  }
  let slotNow = null;
  function slot(s, color = C.ink) {
    const o = eq(s, P ? 28 : 30, color, SLOT[0], SLOT[1], P ? FW - 1 : 5.6);
    const a = appear(o);
    if (slotNow) a.push(...remove(slotNow));
    slotNow = o;
    return a;
  }
  async function finish() {
    const fade = Math.min(0.8, Math.max(0.2, (E(LAST) - S(LAST)) * 0.25));
    await until(Math.max(S(LAST), E(LAST) - fade));
    const all = [...live];
    live.clear();
    if (all.length) await play(...all.map(o => new M.FadeOut(o, { runTime: fade })));
  }

  // ---------- part 1: check the flour answer ----------
  const sackVerts = [[-SW / 2, sB], [SW / 2, sB], [SW / 2 * 0.86, sB + SH * 0.88], [SW / 2 * 0.42, sB + SH],
    [-SW / 2 * 0.42, sB + SH], [-SW / 2 * 0.86, sB + SH * 0.88]].map(([x, y]) => pos(SX + x, y));
  const sack = new M.Polygon({ vertices: sackVerts, color: SACK, strokeWidth: 2.5 });
  sack.setFill(SACK, 0.08);
  const sH = SH * 0.84 / 10;
  const strips = Array.from({ length: 10 }, (_, k) => rect(SW * 0.8, sH * 0.9, SX, sB + 0.05 + sH * (k + 0.5), k < 6 ? BLUE : ORANGE, 0.85));
  const sackGroup = group(sack, ...strips);
  const sackLab = text('6 kg A + 4 kg B', 26, C.ink, SX, sB - 0.4, P ? FW - 1 : 4.2, true);

  await until(S(0));
  await play(...appear(sackGroup), ...say('ALWAYS CHECK THE ANSWER', C.violet));
  await until(S(1));
  await play(...say('CHECK: WEIGHT, PROTEIN, PRICE', C.violet), new M.Indicate(sackGroup, { color: GOLD, scaleFactor: 1.04 }));
  await until(S(2));
  await play(...appear(sackLab));
  await until(S(3));
  await play(...badge('TOTAL WEIGHT', ['6 + 4 = 10 kg ✓'], C.green));
  await until(S(4));
  await play(...badge('PROTEIN WEIGHT', ['6 × 0.1 = 0.6 kg'], BLUE));
  await until(S(5));
  await play(...badge('PROTEIN WEIGHT', ['6 × 0.1 = 0.6 kg', '4 × 0.3 = 1.2 kg'], ORANGE));
  await until(S(6));
  await play(...badge('PROTEIN WEIGHT', ['0.6 + 1.2 = 1.8 kg ✓'], C.green));
  await until(S(7));
  await play(...badge('PROTEIN PERCENTAGE', ['1.8 ÷ 10 = 0.18'], C.violet));
  await until(S(8));
  await play(...badge('PROTEIN PERCENTAGE', ['0.18 × 100 = 18% ✓'], C.green));
  await until(S(9));
  await play(...badge('PROTEIN PERCENTAGE', ['18% ≥ 18% ✓'], C.green), ...say('AT LEAST 18% ALLOWS EXACTLY 18%', C.green));
  await until(S(10));
  await play(...badge('TOTAL COST', ['6 × 2 = 12 coins', '4 × 4 = 16 coins'], GOLD));
  await until(S(11));
  await play(...badge('TOTAL COST', ['12 + 16 = 28 coins ✓'], GOLD), ...say('EVERY CHECK PASSES', C.green));
  await until(S(12));
  await play(...badge('THE ANSWER', ['6 kg A + 4 kg B', '28 coins'], GOLD), new M.Indicate(sackGroup, { color: GOLD, scaleFactor: 1.04 }));

  // ---------- part 2: the snack shop ----------
  await until(S(13));
  await play(...remove(sackGroup, sackLab, badgeNow), ...say('NEW PRODUCT: SNACK MIX', C.violet));
  badgeNow = null;

  function jar(x, color) {
    const nuts = [[-0.4, -0.45], [0.05, -0.6], [0.4, -0.35], [-0.2, -0.15], [0.3, 0.05], [-0.45, 0.1], [0.05, 0.2]]
      .map(([dx, dy]) => nutAt(x + dx * JW / 1.5, JY + dy * JH / 2));
    return group(
      box(JW, JH, x, JY, color, { color, strokeWidth: 2.5, opacity: 0.1, radius: 0.2 }),
      box(JW - 0.24, JH * 0.66, x, JY - JH * 0.14, color, { opacity: 0.4, radius: 0.12 }),
      box(JW + 0.16, 0.22, x, JY + JH / 2 + 0.04, color, { opacity: 0.95, radius: 0.08 }),
      ...nuts
    );
  }
  const nameY = JY + JH / 2 + 0.45, infoY = JY - JH / 2 - (P ? 0.3 : 0.4), infoW = P ? 2.1 : 1.95;
  // counter, sign, scale with the empty container
  const counter = P ? rect(FW - 0.4, 0.95, 0, 0.82, WOOD, 0.28) : rect(7.3, 1.1, -3.05, -1.7, WOOD, 0.28);
  const counterTop = P ? line(-FW / 2 + 0.2, 1.3, FW / 2 - 0.2, 1.3, WOOD, 4) : line(-6.7, -1.16, 0.6, -1.16, WOOD, 4);
  const sign = group(
    box(2.6, 0.5, SIGN[0], SIGN[1], PANEL, { color: GOLD, strokeWidth: 2, opacity: 0.96, radius: 0.12 }),
    text('SNACK SHOP', 22, GOLD, SIGN[0], SIGN[1], 2.3, true)
  );
  const tub = box(TW, JH, tubX, JY, C.ink, { color: C.ink, strokeWidth: 2, opacity: 0.05, radius: 0.12 });
  const scaleBody = box(TW + 0.5, 0.48, tubX, JY - JH / 2 - 0.26, PANEL, { color: EDGE, strokeWidth: 2, radius: 0.1 });
  const disp = s => text(s, 20, C.green, tubX, JY - JH / 2 - 0.26, TW + 0.3, true);
  let display = disp('0 kg');
  // the customer and her party bag
  const [cx, cy] = CUST;
  const head = new M.Circle({ radius: 0.3, color: SKIN, strokeWidth: 0 });
  head.setFill(SKIN, 1);
  head.moveTo(pos(cx, cy + 1.05));
  const customer = group(
    box(1.0, 1.3, cx, cy, C.violet, { opacity: 0.85, radius: 0.35 }),
    line(cx - 0.45, cy + 0.35, cx - 0.75, cy - 0.35, C.violet, 6),
    line(cx + 0.45, cy + 0.35, cx + 0.8, cy - 0.2, C.violet, 6),
    head
  );
  const [bx0, by0] = BAGP;
  const bag = group(
    box(0.95, 1.0, bx0, by0, GOLD, { color: GOLD, strokeWidth: 2.5, opacity: 0.2, radius: 0.12 }),
    line(bx0 - 0.25, by0 + 0.5, bx0 - 0.15, by0 + 0.8, GOLD, 3),
    line(bx0 - 0.15, by0 + 0.8, bx0 + 0.15, by0 + 0.8, GOLD, 3),
    line(bx0 + 0.15, by0 + 0.8, bx0 + 0.25, by0 + 0.5, GOLD, 3),
    text('party', 16, GOLD, bx0, by0 - 0.3, 0.85, true)
  );
  const bagNuts = [[-0.2, 0.1], [0.17, 0.16], [0.0, 0.28]].map(([dx, dy]) => nutAt(bx0 + dx, by0 + dy, 0.26, 0.18));
  // the order card
  const orderBox = box(P ? 3.5 : 3.5, 0.55, ORD[0], ORD[1], PANEL, { color: GOLD, strokeWidth: 2, opacity: 0.96, radius: 0.12 });
  const orderTxt = text('5 kg, at least 28% nuts', 22, GOLD, ORD[0], ORD[1], 3.2, true);
  const ord2 = text('28% or more', 20, C.ink, tubX, ORD2Y, 2.4, true);
  // the two containers
  const jarA = jarA_ = null;
  var jarA_;
  const jA = jar(jAX, BLUE), jB = jar(jBX, ORANGE);
  const nameA = text('Mix A', 28, BLUE, jAX, nameY, infoW), nameB = text('Mix B', 28, ORANGE, jBX, nameY, infoW);
  const nutsA = text('20% nuts', 20, C.ink, jAX, infoY, infoW, true), nutsB = text('40% nuts', 20, C.ink, jBX, infoY, infoW, true);
  const priceA = text('1 coin/kg', 20, GOLD, jAX, infoY - 0.42, infoW, true), priceB = text('3 coins/kg', 20, GOLD, jBX, infoY - 0.42, infoW, true);

  await until(S(14));
  await play(...appear(counter, counterTop, sign, tub, scaleBody, display));
  await until(S(15));
  await play(...appear(customer, bag, ...bagNuts), ...say('ONE BAG FOR A FAMILY PARTY', C.violet));
  await until(S(16));
  await play(...appear(orderBox, orderTxt));
  await until(S(17));
  await play(...appear(ord2), ...say('LESS THAN 28% IS NOT ALLOWED', C.amber));
  await until(S(18));
  await play(...bagNuts.map(n => new M.Indicate(n, { color: GOLD, scaleFactor: 1.6 })), ...say('NUTS: THE FAVOURITE PART', NUT));
  await until(S(19));
  await play(...appear(jA, nameA, nutsA, priceA));
  await until(S(20));
  await play(...appear(jB, nameB, nutsB, priceB));
  await until(S(21));
  await play(new M.Indicate(priceA, { color: GOLD, scaleFactor: 1.2 }), new M.Indicate(nutsB, { color: ORANGE, scaleFactor: 1.2 }),
    ...say('A IS CHEAPER · B HAS MORE NUTS', C.ink));
  await until(S(22));
  await play(...say('HOW MUCH OF EACH, FOR THE LOWEST COST?', GOLD));
  await until(S(23));
  await play(...say('ONE GOAL · TWO LIMITS', GOLD),
    new M.Indicate(priceA, { color: GOLD, scaleFactor: 1.2 }), new M.Indicate(priceB, { color: GOLD, scaleFactor: 1.2 }));
  await until(mid(23, 0.45));
  await play(new M.Indicate(tub, { color: C.green, scaleFactor: 1.05 }), new M.Indicate(scaleBody, { color: C.green, scaleFactor: 1.05 }));
  await until(mid(23, 0.75));
  await play(new M.Indicate(orderTxt, { color: NUT, scaleFactor: 1.1 }));

  // ---------- part 3: build the model ----------
  await until(S(24));
  await play(...remove(customer, bag, ...bagNuts, sign), ...modelIn(), ...say('BUILD THE MODEL', C.violet));
  await until(S(25));
  await play(new M.Indicate(jA, { color: BLUE, scaleFactor: 1.05 }), new M.Indicate(jB, { color: ORANGE, scaleFactor: 1.05 }),
    ...say('WE DECIDE: kg OF EACH MIX', C.ink));
  await until(S(26));
  await play(...say('UNKNOWN AMOUNTS GET A LETTER', C.violet));
  const LETY = nameY + 0.5;
  const letX = eq('x kg', 36, C.ink, jAX, LETY, 1.4), letY = eq('y kg', 36, C.ink, jBX, LETY, 1.4);
  await until(S(27));
  await play(...appear(letX, letY), ...setRow(0, 'x = Mix A (kg),  y = Mix B (kg)'));
  await until(S(28));
  await play(new M.Indicate(letX, { color: C.cyan, scaleFactor: 1.3 }), new M.Indicate(letY, { color: C.pink, scaleFactor: 1.3 }));
  await until(S(29));
  await play(...setRow(1, 'x ≥ 0,  y ≥ 0'), ...say('NO NEGATIVE WEIGHTS', C.ink));
  await until(S(30));
  await play(new M.Indicate(priceA, { color: GOLD, scaleFactor: 1.25 }), new M.Indicate(priceB, { color: GOLD, scaleFactor: 1.25 }),
    ...say('THE GOAL: THE COST', GOLD));
  await until(S(31));
  await play(...setRow(2, 'C = 1 × x + 3 × y'));
  await until(S(32));
  await play(...setRow(2, 'Minimize C = x + 3y', GOLD), ...say('AS SMALL AS POSSIBLE', GOLD));
  await until(S(33));
  await play(new M.Indicate(tub, { color: C.green, scaleFactor: 1.05 }), new M.Indicate(scaleBody, { color: C.green, scaleFactor: 1.05 }),
    ...say('WEIGHT: EXACTLY 5 kg', C.green));
  await until(S(34));
  await play(...setRow(3, 'x + y = 5'));
  await until(S(35));
  await play(...say('NUT RULE: LIKE THE PROTEIN RULE', ORANGE));
  await until(S(36));
  await play(...setRow(4, '0.2x'), new M.Indicate(nutsA, { color: BLUE, scaleFactor: 1.2 }));
  await until(S(37));
  await play(...setRow(4, '0.2x + 0.4y'), new M.Indicate(nutsB, { color: ORANGE, scaleFactor: 1.2 }));
  await until(S(38));
  await play(...setRow(4, '0.2x + 0.4y ≥ ?'), new M.Indicate(orderTxt, { color: NUT, scaleFactor: 1.1 }));
  await until(S(39));
  await play(...slot('28 ÷ 100 = 0.28'));

  // YOUR TURN: 5 × 0.28
  const YH = MCY + MCH / 2 - 0.45, YT = MCY + MCH / 2 - (P ? 1.25 : 1.45), YR = MCY - MCH / 2 + (P ? 0.8 : 0.95);
  const ytCard = box(MCW, MCH, MCX, MCY, PANEL, { color: GOLD, strokeWidth: 2.5, opacity: 0.97, radius: 0.22 });
  const ytHead = text('YOUR TURN', P ? 28 : 30, GOLD, MCX, YH, MCW - 0.6, true);
  let ytTask = eq('5 × 0.28 = ?', P ? 42 : 48, C.ink, MCX, YT, MCW - 0.6);
  const NDOT = 12, RR = P ? 0.45 : 0.55;
  const dots = Array.from({ length: NDOT }, (_, k) => {
    const a = Math.PI / 2 - 2 * Math.PI * k / NDOT;
    const d = new M.Circle({ radius: 0.08, color: GOLD, strokeWidth: 0 });
    d.setFill(GOLD, 1);
    return d.moveTo(pos(MCX + RR * Math.cos(a), YR + RR * Math.sin(a)));
  });
  await until(S(40));
  await play(...modelOut(), ...appear(ytCard, ytHead, ytTask, ...dots), ...say('YOUR TURN', GOLD));
  await until(S(41));
  for (let k = 0; k < NDOT; k++) {
    await until(S(41) + (E(41) - S(41)) * (k + 1) / (NDOT + 1));
    live.delete(dots[k]);
    await play(new M.FadeOut(dots[k], { runTime: 0.3 }));
  }
  await until(S(42));
  const ytAns = eq('5 × 0.28 = 1.4', P ? 42 : 48, C.green, MCX, YT, MCW - 0.6);
  const ytSub = text('kg of nuts', P ? 24 : 26, C.ink, MCX, YR, MCW - 0.6);
  await play(...remove(ytTask), ...appear(ytAns, ytSub));
  await until(S(43));
  await play(...remove(ytCard, ytHead, ytAns, ytSub, ...dots), ...modelIn(), ...slot('5 × 0.28 = 1.4 kg', C.green),
    ...say('AT LEAST 1.4 kg OF NUTS', C.green));
  await until(S(44));
  await play(...setRow(4, '0.2x + 0.4y ≥ 1.4', C.green));
  await until(S(45));
  await play(...hi(2), ...say('THE WHOLE MODEL', C.violet));
  await until(S(46));
  await play(...hi(3));
  await until(mid(46, 0.4));
  await play(...hi(4));
  await until(mid(46, 0.72));
  await play(...hi(1));

  // ---------- part 4: solve the snack mix ----------
  const mFrameBar = box(MX1 - MX0 + 0.1, 0.36, (MX0 + MX1) / 2, MY, PANEL, { color: EDGE, strokeWidth: 2, radius: 0.08 });
  const mLab = text('NUTS', 20, NUT, P ? -3.15 : 0.95, MY, 1.0, true);
  const mark = line(kx(1.4), MY - 0.3, kx(1.4), MY + 0.3, C.green, 4);
  const markLab = text('1.4 kg', 20, C.green, kx(1.4), MY + 0.48, 1.4, true);
  const fillR = v => rect(v * PK, 0.24, MX0 + v * PK / 2, MY, NUT, 0.95);
  const gapR = v => rect((1.4 - v) * PK, 0.24, MX0 + (v + 1.4) / 2 * PK, MY, C.amber, 0.45);
  const valLab = (s, v) => text(s, 20, C.ink, kx(v), MY - 0.45, 1.6, true);

  await until(S(47));
  const s47 = slotNow;
  slotNow = null;
  await play(...modelOut(), ...remove(s47), ...appear(mFrameBar, mLab, mark, markLab), ...say('NOW WE SOLVE IT', C.violet));

  await until(S(48));
  const tH = (JH - 0.2) / 5;
  const part = (k, color) => rect(TW - 0.3, tH * 0.88, tubX, JY - JH / 2 + 0.1 + tH * (k + 0.5), color, 0.85);
  const parts = Array.from({ length: 5 }, (_, k) => part(k, BLUE));
  parts.forEach(q => live.add(q));
  let d = disp('5 kg A');
  await play(new M.LaggedStart(parts.map(q => new M.FadeIn(q, { shift: [0, -0.2, 0] })), { lagRatio: 0.3, runTime: 1.3 }),
    ...remove(display), ...appear(d), ...say('START WITH THE CHEAPER MIX A', BLUE));
  display = d;

  await until(S(49));
  const fill = fillR(1.0);
  let val = valLab('1.0 kg', 1.0);
  await play(...calc(['20 ÷ 100 = 0.2', '5 × 0.2 = 1.0 kg nuts']), ...appear(fill, val));
  await until(S(50));
  const gap = gapR(1.0);
  await play(...calc(['1.4 − 1.0 = 0.4 kg', ['missing', C.amber]]), ...appear(gap));

  await until(S(51));
  d = disp('4 kg A + 1 kg B');
  await play(new M.Transform(parts[4], part(4, ORANGE)), ...remove(display), ...appear(d),
    ...calc(['each kg moved:', '0.2 → 0.4 kg nuts']), ...say('SWAP 1 kg OF A FOR 1 kg OF B', ORANGE));
  display = d;
  await until(S(52));
  const tag = text('+0.2 kg', 20, C.green, kx(0.9), MY + 0.48, 1.2, true);
  let v2 = valLab('1.2 kg', 1.2);
  await play(...calc(['0.4 − 0.2 = 0.2 kg', ['extra nuts per swap', C.green]]),
    new M.Transform(fill, fillR(1.2)), new M.Transform(gap, gapR(1.2)), ...remove(val), ...appear(v2, tag));
  val = v2;
  await until(S(53));
  await play(...calc(['0.4 ÷ 0.2 = 2', ['swaps', C.muted]]));
  await until(S(54));
  d = disp('3 kg A + 2 kg B');
  v2 = valLab('1.4 kg ✓', 1.4);
  await play(new M.Transform(parts[3], part(3, ORANGE)), ...remove(display, gap, tag, val), ...appear(d, v2),
    new M.Transform(fill, fillR(1.4)), ...calc(['2 swaps = 2 kg of B']), ...say('THE GREEN MARK IS REACHED', C.green));
  display = d;
  val = v2;
  await until(S(55));
  await play(...calc(['B: 2 kg', 'A: 5 − 2 = 3 kg']), ...say('3 kg OF MIX A + 2 kg OF MIX B', C.ink));

  // check nuts and cost
  await until(S(56));
  await play(...calc([['3 × 0.2 = 0.6 kg', BLUE]]));
  await until(S(57));
  await play(...calc([['3 × 0.2 = 0.6 kg', BLUE], ['2 × 0.4 = 0.8 kg', ORANGE]]));
  await until(S(58));
  await play(...calc([['0.6 + 0.8 = 1.4 kg ✓', C.green]]), ...say('THE NUT RULE IS MET', C.green),
    new M.Indicate(mark, { color: C.green, scaleFactor: 1.3 }));
  await until(S(59));
  await play(...receipt([['3 × 1 = 3 coins', BLUE], ['2 × 3 = 6 coins', ORANGE]]));
  await until(S(60));
  await play(...receipt([['3 × 1 = 3 coins', BLUE], ['2 × 3 = 6 coins', ORANGE], ['3 + 6 = 9 coins', GOLD]]));
  await until(S(61));
  await play(...say('CHEAPEST: 3 kg A + 2 kg B = 9 coins', GOLD), new M.Indicate(calcNow, { color: GOLD, scaleFactor: 1.04 }));

  // ---------- part 5: recap and the app ----------
  await until(S(62));
  await play(...remove(...[...live].filter(o => o !== note)));
  calcNow = null;
  await play(...bigCard('RECAP', 'the whole lesson, in a few lines', C.violet), ...say('RECAP', C.violet));
  await until(S(63));
  await play(...bigCard('SAME IDEA', 'flour: 6 kg A + 4 kg B = 28 coins · snack: 3 kg A + 2 kg B = 9 coins', GOLD),
    ...say('BOTH EXAMPLES', C.violet));
  await until(S(64));
  await play(...bigCard('CHEAPER ONE FIRST', 'then just enough of the richer one', BLUE));
  await until(S(65));
  await play(...bigCard('EXPENSIVE ONE: ONLY WHAT THE RULE NEEDS', 'not one kilogram more', ORANGE));

  const steps = [['1  NAME THE AMOUNTS', 'x and y', C.cyan], ['2  WRITE THE RULES', 'weight and protein, weight and nuts', C.violet],
    ['3  FIND WHAT IS MISSING', 'need minus what we have', C.amber], ['4  FIND THE LOWEST COST', 'as little of the expensive one as possible', GOLD],
    ['5  CHECK EVERY RULE', 'weight, protein or nuts, price', C.green]];
  await until(S(66));
  await play(...bigCard(...steps[0]), ...say('THE METHOD', C.ink));
  for (let j = 1; j < 3; j++) {
    await until(S(66) + (E(66) - S(66)) * j / 3);
    await play(...bigCard(...steps[j]));
  }
  await until(S(67));
  await play(...bigCard(...steps[3]));
  await until(mid(67, 0.5));
  await play(...bigCard(...steps[4]));
  await until(S(68));
  await play(...bigCard('LINEAR PROGRAMMING', 'the best choice that respects every rule', C.violet));

  // 69 the practice application
  await until(S(69));
  const AW = P ? FW - 0.8 : 8.4, AH = P ? 6.0 : 4.0, AY = P ? 0.2 : 0.0;
  const top = AY + AH / 2;
  const win = box(AW, AH, 0, AY, PANEL, { color: C.cyan, strokeWidth: 2.5, opacity: 0.97, radius: 0.25 });
  const bar = line(-AW / 2 + 0.1, top - 0.6, AW / 2 - 0.1, top - 0.6, EDGE, 2);
  const appHead = text('Practice application', 24, C.cyan, 0, top - 0.32, AW - 1);
  const rY = P ? [AY + 1.6, AY + 0.5, AY - 0.6, AY - 1.8] : [AY + 0.9, AY + 0.15, AY - 0.6, AY - 1.4];
  const lx = -AW / 2 + (P ? 0.85 : 1.1), t0 = P ? -1.75 : -1.9, t1 = P ? 1.9 : 2.3, vx = AW / 2 - (P ? 0.65 : 0.9);
  function slider(y, name, color, frac, value) {
    const kxs = t0 + (t1 - t0) * frac;
    const knob = new M.Circle({ radius: 0.15, color, strokeWidth: 2 });
    knob.setFill(color, 1);
    return group(
      text(name, 20, color, lx, y, P ? 1.4 : 1.8),
      line(t0, y, t1, y, EDGE, 6), line(t0, y, kxs, y, color, 6), knob.moveTo(pos(kxs, y)),
      text(value, 20, C.ink, vx, y, P ? 1.1 : 1.4, true)
    );
  }
  const sA = slider(rY[0], 'Flour A', BLUE, 0.6, '6 kg');
  const sB2 = slider(rY[1], 'Flour B', ORANGE, 0.4, '4 kg');
  const pr = slider(rY[2], 'Protein', C.violet, 0.9, '1.8 kg');
  const pmark = line(t0 + (t1 - t0) * 0.9, rY[2] - 0.22, t0 + (t1 - t0) * 0.9, rY[2] + 0.22, C.green, 3);
  const cost = group(text('Cost', 22, GOLD, lx, rY[3], P ? 1.4 : 1.8), text('28 coins', 34, GOLD, 0.2, rY[3], 3, true));
  await play(...remove(cardNow));
  cardNow = null;
  await play(...appear(win, bar, appHead, sA, sB2, pr, pmark, cost), ...say('LINK IN THE DESCRIPTION', C.green));
  await play(new M.Indicate(sA, { color: BLUE, scaleFactor: 1.03 }));
  await finish();
}
