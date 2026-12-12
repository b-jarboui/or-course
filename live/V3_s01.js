// STEP 01
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;
  const LAST = 37;

  // ---------- layout (landscape 14.22 x 8, portrait 8 x 14.22) ----------
  const MSG = P ? [0, -4.6, 0] : [0, -2.62, 0], MSGW = P ? FW - 0.6 : 6.3;
  const cX = P ? 2.3 : 4.75, cY = P ? 1.55 : -0.45, cW = P ? 1.8 : 1.9, cH = 2.2;
  const shelfY = cY - cH / 2;
  const nameY = cY + cH / 2 + 0.45;
  const priceY = shelfY - (P ? 0.42 : 0.5);
  const sB = P ? -3.0 : -1.05, SW = 1.8, SH = 2.1;
  const orderY = P ? 3.78 : 2.0;
  // "= 18% OR MORE": above the order card on the phone, under it (above the sack) on the laptop
  const atLeastY = P ? orderY + 0.58 : orderY - 0.62;
  const letX = P ? 2.55 : 2.5, letY = P ? sB + 1.35 : 0.2;

  // ---------- helpers ----------
  const pos = (x, y) => [x, y, 0];
  const group = (...o) => new M.VGroup(...o);
  const live = new Set();
  const BLUE = '#60a5fa', ORANGE = '#fb923c', GOLD = '#fcd34d', PANEL = '#111a30', EDGE = '#415173';
  const WOOD = '#b7793e', SACK = '#e7d8b8', RED = '#f87171';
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
  // a red cross made of two thick diagonal bars
  function cross(x, y, a = 0.62, t = 0.14) {
    const bar = s => {
      const p = new M.Polygon({
        vertices: [[-a, -a + t], [-a + t, -a], [a, a - t], [a - t, a]].map(([u, v]) => pos(x + s * u, y + v)),
        color: RED, strokeWidth: 0
      });
      p.setFill(RED, 0.9);
      return p;
    };
    return group(bar(1), bar(-1));
  }
  // equation in monospace: x is always cyan, y is always pink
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
  async function finish() {
    const fade = Math.min(0.8, Math.max(0.2, (E(LAST) - S(LAST)) * 0.25));
    await until(Math.max(S(LAST), E(LAST) - fade));
    const all = [...live];
    live.clear();
    if (all.length) await play(...all.map(o => new M.FadeOut(o, { runTime: fade })));
  }

  // ---------- the bakery ----------
  const counterTop = sB - 0.5;
  const counter = group(
    rect(FW - 0.6, 0.2, 0, counterTop - 0.1, WOOD, 0.85),
    ...(P ? [rect(FW - 0.6, 0.14, 0, shelfY - 0.07, WOOD, 0.85)] : [])
  );
  const scaleBody = box(SW + 1.0, 0.5, 0, sB - 0.25, PANEL, { color: EDGE, strokeWidth: 2, radius: 0.1 });
  const sackVerts = [[-SW / 2, sB], [SW / 2, sB], [SW / 2 * 0.86, sB + SH * 0.88], [SW / 2 * 0.42, sB + SH],
    [-SW / 2 * 0.42, sB + SH], [-SW / 2 * 0.86, sB + SH * 0.88]];
  const sack = new M.Polygon({ vertices: sackVerts.map(([x, y]) => pos(x, y)), color: SACK, strokeWidth: 2.5 });
  sack.setFill(SACK, 0.08);
  const stripH = SH * 0.84 / 10;
  const strip = (k, color) => rect(SW * 0.8, stripH * 0.9, 0, sB + 0.05 + stripH * (k + 0.5), color, 0.85);
  const disp = (s, color = C.green) => text(s, 24, color, 0, sB - 0.25, SW + 0.7, true);
  const orderPill = s => fit(pill(s, GOLD, P ? 20 : 21), FW - 0.8).moveTo(pos(0, orderY));

  function jar(x, color) {
    return group(
      box(cW, cH, x, cY, color, { color, strokeWidth: 2.5, opacity: 0.1, radius: 0.22 }),
      box(cW - 0.3, cH * 0.64, x, cY - cH * 0.15, color, { opacity: 0.5, radius: 0.14 }),
      box(cW + 0.18, 0.24, x, cY + cH / 2 + 0.04, color, { opacity: 0.95, radius: 0.08 })
    );
  }
  const jarA = jar(-cX, BLUE), jarB = jar(cX, ORANGE);
  const nameA = text('Flour A', 30, BLUE, -cX, nameY, cW + 0.6);
  const nameB = text('Flour B', 30, ORANGE, cX, nameY, cW + 0.6);
  const pctA = group(text('10%', 40, C.ink, -cX, cY - 0.2, cW - 0.4, true), text('protein', 18, C.ink, -cX, cY - 0.72, cW - 0.4));
  const pctB = group(text('30%', 40, C.ink, cX, cY - 0.2, cW - 0.4, true), text('protein', 18, C.ink, cX, cY - 0.72, cW - 0.4));
  const priceA = fit(pill('2 coins/kg', BLUE, 19), P ? 3.3 : cW + 0.5).moveTo(pos(-cX, priceY));
  const priceB = fit(pill('4 coins/kg', ORANGE, 19), P ? 3.3 : cW + 0.5).moveTo(pos(cX, priceY));
  const qA = text('? kg', 40, BLUE, -letX, letY, 1.6, true);
  const qB = text('? kg', 40, ORANGE, letX, letY, 1.6, true);
  const xLet = group(text('x', 72, C.cyan, -letX, letY + 0.1, 1, true), text('kg of Flour A', 20, C.ink, -letX, letY - 0.68, P ? 2.2 : 1.75));
  const yLet = group(text('y', 72, C.pink, letX, letY + 0.1, 1, true), text('kg of Flour B', 20, C.ink, letX, letY - 0.68, P ? 2.2 : 1.75));
  const geA = eq('x ≥ 0', 30, C.ink, -letX, letY - 1.2, 1.6);
  const geB = eq('y ≥ 0', 30, C.ink, letX, letY - 1.2, 1.6);

  // 0 the bakery and the order
  await until(S(0));
  let order = orderPill('ORDER: A 10 kg SACK OF FLOUR');
  let display = disp('0 kg');
  await play(...appear(counter, scaleBody, sack, display, order));

  // 1 series
  await until(S(1));
  await play(...say('PART 3 · FROM A DECISION TO A LINEAR PROGRAM', C.muted));

  // 2 today's job
  await until(S(2));
  await play(new M.Indicate(sack, { color: GOLD, scaleFactor: 1.05 }), ...say('FILL THE SACK, AS CHEAPLY AS POSSIBLE', GOLD));

  // 3 the plan
  await until(S(3));
  await play(...say('1 FLOURS  →  2 RULES  →  3 BEST BLEND', C.violet));

  // 4 two flours
  await until(S(4));
  await play(...appear(jarA, jarB), ...say('TWO FLOURS: PROTEIN AND PRICE'));

  // 5 what protein is
  await until(S(5));
  await play(new M.Indicate(jarA, { color: C.green, scaleFactor: 1.04 }), new M.Indicate(jarB, { color: C.green, scaleFactor: 1.04 }),
    ...say('PROTEIN: PART OF THE FLOUR, FOR STRONG BREAD', C.green));

  // 6 Flour A
  await until(S(6));
  await play(...appear(nameA, pctA), new M.Indicate(jarA, { color: BLUE, scaleFactor: 1.05 }));

  // 7 Flour B
  await until(S(7));
  await play(...appear(nameB, pctB), new M.Indicate(jarB, { color: ORANGE, scaleFactor: 1.05 }));

  // 8 price of A
  await until(S(8));
  await play(...appear(priceA), ...say('PRICE FOR EACH KILOGRAM', GOLD));
  await until(mid(8, 0.6));
  await play(new M.Indicate(priceA, { color: BLUE, scaleFactor: 1.1 }));

  // 9 price of B
  await until(S(9));
  await play(...appear(priceB));
  await until(mid(9, 0.5));
  await play(new M.Indicate(priceB, { color: ORANGE, scaleFactor: 1.1 }), ...say('4 = 2 × 2: B IS TWICE AS EXPENSIVE', ORANGE));

  // 10 more protein, more cost
  await until(S(10));
  await play(new M.Indicate(pctB, { color: ORANGE, scaleFactor: 1.1 }), ...say('30% = 3 × 10%  ·  BUT B COSTS MORE', ORANGE));

  // 11 the order card
  await until(S(11));
  await play(new M.Indicate(order, { color: GOLD, scaleFactor: 1.06 }));

  // 12 at least 18% protein
  await until(S(12));
  const order2 = orderPill('ORDER: 10 kg, AT LEAST 18% PROTEIN');
  await play(...remove(order), ...appear(order2));
  order = order2;

  // 13 at least = 18% or more
  await until(S(13));
  const atLeast = text('= 18% OR MORE', 22, GOLD, 0, atLeastY, 3.2);
  await play(...appear(atLeast), ...say('LESS THAN 18%: NOT ALLOWED', RED));

  // 14 the owner's wish
  await until(S(14));
  await play(new M.Indicate(priceA, { color: GOLD, scaleFactor: 1.08 }), new M.Indicate(priceB, { color: GOLD, scaleFactor: 1.08 }),
    ...say('OWNER: SPEND AS LITTLE AS POSSIBLE', GOLD));

  // 15 goal and rules
  await until(S(15));
  await play(...say('ONE GOAL: LOWEST COST  ·  PLUS RULES', C.violet));

  // 16 the decision
  await until(S(16));
  await play(...appear(qA, qB), ...say('HOW MANY kg OF EACH FLOUR?'));

  // 17-19 linear programming
  await until(S(17));
  await play(...say('LINEAR PROGRAMMING', C.violet));
  await until(S(18));
  await play(...say('BEST CHOICE  +  FOLLOW THE RULES', C.violet));
  await until(S(19));
  await play(...say('BEST CHOICE = LOWEST COST', GOLD));
  await until(mid(19, 0.5));
  await play(new M.Indicate(order, { color: C.green, scaleFactor: 1.05 }), ...say('RULES: WEIGHT AND PROTEIN', C.green));

  // 20 why names
  await until(S(20));
  await play(new M.Indicate(qA, { color: BLUE, scaleFactor: 1.15 }), new M.Indicate(qB, { color: ORANGE, scaleFactor: 1.15 }),
    ...say('TWO UNKNOWN AMOUNTS: GIVE THEM NAMES', C.ink));

  // 21-22 the letters
  await until(S(21));
  await play(...remove(qA), ...appear(xLet), ...say('x = kg OF FLOUR A', C.cyan));
  await until(S(22));
  await play(...remove(qB), ...appear(yLet), ...say('y = kg OF FLOUR B', C.pink));

  // 23 point at them
  await until(S(23));
  await play(new M.Indicate(xLet, { color: C.cyan, scaleFactor: 1.1 }), new M.Indicate(jarA, { color: BLUE, scaleFactor: 1.04 }));
  await until(mid(23, 0.55));
  await play(new M.Indicate(yLet, { color: C.pink, scaleFactor: 1.1 }), new M.Indicate(jarB, { color: ORANGE, scaleFactor: 1.04 }));

  // 24 our job
  await until(S(24));
  await play(...say('OUR JOB: FIND GOOD NUMBERS FOR x AND y', C.ink));

  // 25 a negative weight?
  await until(S(25));
  const minus = text('−2 kg', 44, RED, 0, sB + SH * 0.45, SW - 0.3, true);
  await play(...appear(minus), ...say('CAN x BE −2 kg?', C.ink));
  await until(mid(25, 0.4));
  const xMark = cross(0, sB + SH * 0.45);
  await play(...appear(xMark), ...say('NO: A NEGATIVE WEIGHT MAKES NO SENSE', RED));

  // 26 x >= 0, y >= 0
  await until(S(26));
  await play(...remove(minus, xMark), ...appear(geA, geB), ...say('NO NEGATIVE WEIGHTS', C.violet));

  // 27 the weight
  await until(S(27));
  await play(new M.Indicate(display, { color: C.violet, scaleFactor: 1.15 }), ...say('THE SACK: EXACTLY 10 kg', C.violet));

  // 28 x + y = 10
  await until(S(28));
  await play(new M.Indicate(order, { color: C.violet, scaleFactor: 1.05 }), ...say('TOGETHER: x + y = 10', C.violet));

  // 29 try two blends
  await until(S(29));
  await play(new M.Indicate(scaleBody, { color: C.green, scaleFactor: 1.06 }), ...say('LET US TRY TWO BLENDS', C.ink));

  // 30 seven and three
  await until(S(30));
  const strips = Array.from({ length: 10 }, (_, k) => strip(k, k < 7 ? BLUE : ORANGE));
  strips.forEach(s => live.add(s));
  const d73 = disp('7 + 3 = 10 kg');
  await play(new M.LaggedStart(strips.map(s => new M.FadeIn(s, { shift: [0, -0.25, 0] })), { lagRatio: 0.3, runTime: 1.6 }),
    ...remove(display), ...appear(d73));
  display = d73;
  await until(mid(30, 0.7));
  await play(new M.Indicate(display, { color: C.green, scaleFactor: 1.15 }), ...say('7 kg A + 3 kg B: THE SACK IS FULL', C.green));

  // 31 five and five
  await until(S(31));
  const d55 = disp('5 + 5 = 10 kg');
  await play(new M.Transform(strips[5], strip(5, ORANGE)), new M.Transform(strips[6], strip(6, ORANGE)),
    ...remove(display), ...appear(d55), ...say('5 kg A + 5 kg B: ALSO 10 kg', C.green));
  display = d55;

  // 32-33 good enough?
  await until(S(32));
  await play(new M.Indicate(sack, { color: GOLD, scaleFactor: 1.04 }), ...say('BOTH FILL THE SACK · GOOD ENOUGH?', C.muted));
  await until(S(33));
  await play(new M.Indicate(pctA, { color: C.green, scaleFactor: 1.08 }), new M.Indicate(pctB, { color: C.green, scaleFactor: 1.08 }),
    new M.Indicate(priceA, { color: GOLD, scaleFactor: 1.08 }), new M.Indicate(priceB, { color: GOLD, scaleFactor: 1.08 }),
    ...say('STILL TO CHECK: PROTEIN AND COST', C.muted));

  // 34 self-check question
  await until(S(34));
  await play(...say('ASK YOURSELF: 8 kg A + 3 kg B, A FULL SACK?', GOLD));

  // 35 the answer: 11 kg
  await until(S(35));
  const extra = strip(10, ORANGE);
  live.add(extra);
  const d83 = disp('8 + 3 = 11 kg', RED);
  await play(new M.Transform(strips[5], strip(5, BLUE)), new M.Transform(strips[6], strip(6, BLUE)), new M.Transform(strips[7], strip(7, BLUE)),
    new M.FadeIn(extra, { shift: [0, -0.25, 0] }), ...remove(display), ...appear(d83));
  display = d83;
  await until(mid(35, 0.5));
  await play(new M.Indicate(display, { color: RED, scaleFactor: 1.2 }), ...say('NO: 1 kg TOO MUCH', RED));

  // 36 recap on one clean card
  await until(S(36));
  await play(...remove(...[...live].filter(o => o !== note)));
  const cy = P ? 0.3 : 0.05;
  const card = box(P ? FW - 0.8 : 9, P ? 5 : 4, 0, cy, PANEL, { color: C.violet, strokeWidth: 2.5, opacity: 0.96, radius: 0.25 });
  const rule1 = eq('x + y = 10', P ? 64 : 80, C.ink, 0, cy + (P ? 0.8 : 0.65), P ? FW - 1.4 : 7.6);
  const rule0 = eq('x ≥ 0      y ≥ 0', P ? 42 : 50, C.muted, 0, cy - (P ? 1.0 : 0.9), P ? FW - 1.4 : 7.6);
  await play(...appear(card, rule1, rule0), ...say('REMEMBER: THE SACK WEIGHS 10 kg', C.violet));
  await until(mid(36, 0.6));
  await play(new M.Indicate(rule0, { color: C.violet, scaleFactor: 1.06 }));

  // 37 next
  await until(S(37));
  await play(new M.Indicate(rule1, { color: C.violet, scaleFactor: 1.05 }), ...say('NEXT: PROTEIN IN EACH FLOUR', C.green));
  await finish();
}
