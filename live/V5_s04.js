// STEP 04
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const X = C.cyan;
  const Y = C.pink || '#F472C8';
  const GOLD = C.amber || '#FBBF24';
  const GREEN = C.green || '#4ADE80';
  const RED = C.red || '#FB7185';
  const INK = C.ink;
  const MUTED = C.muted;
  const CARD = C.card;

  const p = (x, y) => [x, y, 0];
  const fi = (m, t = 0.38) => new M.FadeIn(m, { runTime: t });
  const fo = (m, t = 0.30) => new M.FadeOut(m, { runTime: t });
  const cr = (m, t = 0.65) => new M.Create(m, { runTime: t });
  const ind = (m, color, t = 0.65) => new M.Indicate(m, { color, runTime: t });

  function text(s, size, color, at, maxW = FW - 1.2, bold = true) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxW) t.scale(maxW / t.getWidth());
    t.moveTo(at);
    return t;
  }

  function rect(w, h, at, color, fill, opacity = 0.95, radius = 0.18) {
    const r = new M.RoundedRectangle({ width: w, height: h, cornerRadius: radius, color, strokeWidth: 1.6 });
    r.setFill(fill, opacity);
    r.moveTo(at);
    return r;
  }

  function line(a, b, color, width = 2) {
    return new M.Line({ start: a, end: b, color, strokeWidth: width });
  }

  function disc(at, radius, color, opacity = 1) {
    const d = new M.Circle({ radius, color, strokeWidth: 1 });
    d.setFill(color, opacity);
    d.moveTo(at);
    return d;
  }

  // A VGroup made only of texts has no points, so moveTo()/scale() on it used the origin as its centre and
  // every row landed at twice its position (off the card / off the frame). Place each piece directly and
  // add an invisible anchor box so the group has the right centre for Indicate.
  function colouredRow(parts, size, at, maxW, gap = 0.065) {
    const { items } = layoutRow(parts, size, at, maxW, gap);
    const w = items.reduce((sum, t) => sum + t.getWidth(), 0) + gap * (items.length - 1);
    const h = Math.max(...items.map(t => t.getHeight()));
    const anchor = new M.Rectangle({ width: Math.min(w, maxW), height: h, color: CARD, strokeWidth: 0 });
    anchor.setFill(CARD, 0);
    anchor.moveTo(at);
    return new M.VGroup(anchor, ...items);
  }

  // Same as colouredRow but keeps the pieces separate, so they can appear one by one.
  function layoutRow(parts, size, at, maxW, gap = 0.065) {
    const items = parts.map(([s, color]) => T(s, size, color, true));
    let widths = items.map(t => t.getWidth());
    let total = widths.reduce((sum, w) => sum + w, 0) + gap * (items.length - 1);
    if (total > maxW) {
      const f = maxW / total;
      items.forEach(t => t.scale(f));
      widths = widths.map(w => w * f);
      gap *= f;
      total = maxW;
    }
    const xs = [];
    let left = at[0] - total / 2;
    items.forEach((t, i) => {
      const cx = left + widths[i] / 2;
      xs.push(cx);
      t.moveTo(p(cx, at[1]));
      left += widths[i] + gap;
    });
    return { items, xs };
  }

  // ============================================================
  // BOXES AND TOKENS (8 rows of capacity so 80 tokens fit)
  // ============================================================

  const ROWS = 8;
  const CX = P ? -1.72 : -5.00;
  const CY = P ?  1.72 : -1.55;

  const BASE = P ? -0.25 : -1.95;
  const COL = P ? 0.265 : 0.282;
  const ROW = P ? 0.33 : 0.36;
  const R = P ? 0.100 : 0.112;

  const BW = 10 * COL + 0.38;
  const BH = ROWS * ROW + 0.32;

  const INFO = P ? p(0, -3.25) : p(3.45, -0.50);
  const IW = P ? 6.75 : 5.92;

  const HOLD_Y = BASE - 0.43;
  const RATE_Y = BASE + ROWS * ROW + 1.00;
  const TITLE_Y = BASE + ROWS * ROW + 0.58;
  const COUNTER_Y = BASE - 1.06;

  const slot = (cx, index) => p(
    cx + (index % 10 - 4.5) * COL,
    BASE + (Math.floor(index / 10) + 0.5) * ROW
  );

  function token(cx, index, color) {
    const q = slot(cx, index);
    const rimColor = color === X ? '#0891B2' : '#C65AAF';
    const shineColor = color === X ? '#A5F3FC' : '#FBCFE8';
    const rim = disc(p(q[0], q[1] - R * 0.07), R, rimColor, 0.96);
    const face = disc(p(q[0], q[1] + R * 0.035), R * 0.85, color, 0.95);
    const inner = disc(p(q[0] - R * 0.035, q[1] + R * 0.06), R * 0.53, shineColor, 0.45);
    const glint = disc(p(q[0] - R * 0.28, q[1] + R * 0.33), R * 0.17, '#FFFFFF', 0.65);
    return new M.VGroup(rim, face, inner, glint);
  }

  function container(cx, color, title) {
    const midY = BASE + (ROWS / 2) * ROW;
    const shadow = rect(BW + 0.12, BH + 0.08, p(cx + 0.06, midY - 0.07), CARD, CARD, 0.40);
    const body = rect(BW, BH, p(cx, midY), color, color, 0.075);
    const rim = line(
      p(cx - BW / 2 + 0.14, BASE + ROWS * ROW + 0.08),
      p(cx + BW / 2 - 0.14, BASE + ROWS * ROW + 0.08),
      color, 2.3
    );
    const reflection = line(
      p(cx - BW / 2 + 0.10, BASE + 0.05),
      p(cx - BW / 2 + 0.10, BASE + ROWS * ROW - 0.04),
      '#E2E8F0', 1.6
    );
    const titleText = text(title, P ? 21 : 20, color, p(cx, TITLE_Y), BW + 0.12);
    return new M.VGroup(shadow, body, rim, reflection, titleText);
  }

  function holding(cx, variable, amount, color) {
    return colouredRow(
      [[variable, color], ['=', MUTED], [String(amount), color], ['tokens', MUTED]],
      P ? 21 : 20, p(cx, HOLD_Y), BW + 0.05
    );
  }

  function rateTag(cx, value, color) {
    const r = pill(value + '% gain rate', color, 15);
    if (r.getWidth() > BW + 0.04) r.scale((BW + 0.04) / r.getWidth());
    r.moveTo(p(cx, RATE_Y));
    return r;
  }

  function gainCounter(cx, amount, color) {
    const at = p(cx, COUNTER_Y);
    const bg = rect(BW - 0.06, 0.70, at, color, CARD, 0.98, 0.13);
    const value = colouredRow(
      [['+' + amount, color], ['projected tokens', MUTED]],
      P ? 19 : 18, at, BW - 0.28
    );
    return new M.VGroup(bg, value);
  }

  const boxX = container(CX, X, 'PROJECT ONE');
  const boxY = container(CY, Y, 'PROJECT TWO');
  const tokensX = Array.from({ length: 60 }, (_, i) => token(CX, i, X));
  const tokensY = Array.from({ length: 40 }, (_, i) => token(CY, i, Y));

  let holdingX = holding(CX, 'x', 60, X);
  let holdingY = holding(CY, 'y', 40, Y);
  const rateX = rateTag(CX, '4', X);
  const rateY = rateTag(CY, '7', Y);

  let gainX = null;
  let gainY = null;
  let infoNow = null;

  function calculationCard(kicker, parts, note, accent = GOLD, large = false) {
    const h = note ? 2.12 : 1.77;
    const bg = rect(IW, h, INFO, accent, CARD, 0.97);
    const accentBar = rect(0.075, h - 0.48, p(INFO[0] - IW / 2 + 0.17, INFO[1]), accent, accent, 0.95, 0.035);
    const title = text(kicker, P ? 17 : 18, accent, p(INFO[0], INFO[1] + (note ? 0.69 : 0.46)), IW - 0.65);
    const equation = colouredRow(parts, large ? 41 : 34, p(INFO[0], INFO[1] + (note ? 0.03 : -0.18)), IW - 0.60);
    const children = [bg, accentBar, title, equation];
    if (note) {
      children.push(text(note, P ? 17 : 18, MUTED, p(INFO[0], INFO[1] - 0.70), IW - 0.58, false));
    }
    return new M.VGroup(...children);
  }

  async function setCalc(kicker, parts, note, accent = GOLD, large = false) {
    if (infoNow) await play(fo(infoNow, 0.22));
    infoNow = calculationCard(kicker, parts, note, accent, large);
    await play(fi(infoNow, 0.36));
  }

  // ============================================================
  // PART A — SPLIT 60 / 40
  // ============================================================

  // 0 — The two boxes again: 60 and 40.
  await until(S(0));
  await play(
    fi(boxX, 0.55), fi(boxY, 0.55),
    fi(holdingX, 0.55), fi(holdingY, 0.55),
    ...tokensX.map(t => fi(t, 0.65)),
    ...tokensY.map(t => fi(t, 0.65))
  );

  // 1 — The new question.
  await until(S(1));
  await setCalc(
    'A NEW QUESTION',
    [['Which split earns', INK], ['the most?', GOLD]],
    'Among the feasible splits',
    GOLD
  );

  // 2 — Start with one split.
  await until(S(2));
  await setCalc(
    'START WITH ONE SPLIT',
    [['60', X], ['/', MUTED], ['40', Y], [':', MUTED], ['gain = ?', GOLD]],
    'Compute its projected gain',
    GREEN
  );

  // 3 — Teal rate card: 4%.
  await until(S(3));
  await play(fi(rateX, 0.45));
  await play(ind(rateX, X, 0.70));

  // 4 — Divide a percent by 100.
  await until(S(4));
  await setCalc(
    'PERCENT TO DECIMAL',
    [['4', X], ['÷ 100', INK]],
    'Divide a percent by one hundred',
    X
  );

  // 5 — 4 ÷ 100 = 0.04.
  await until(S(5));
  await setCalc('PROJECT ONE RATE', [['4 ÷ 100 =', INK], ['0.04', X]], null, X);

  // 6 — Violet rate card: 7% → 0.07.
  await until(S(6));
  await play(fi(rateY, 0.45));
  await setCalc('PROJECT TWO RATE', [['7 ÷ 100 =', INK], ['0.07', Y]], null, Y);

  // 7 — What one token earns in each project.
  await until(S(7));
  await setCalc(
    'ONE TOKEN EARNS',
    [['0.04', X], ['   and   ', MUTED], ['0.07', Y]],
    'Project One   ·   Project Two',
    GOLD
  );
  await play(ind(rateX, X, 0.65), ind(rateY, Y, 0.65));

  // 8 — Method: holding × its own rate.
  await until(S(8));
  await setCalc(
    'CALCULATE EACH GAIN',
    [['Holding', X], ['×', MUTED], ['its own rate', GOLD]],
    'Start with Project One',
    GOLD
  );
  await play(ind(holdingX, X, 0.60));

  // 9 — 60 × 0.04 = 2.4.
  await until(S(9));
  await setCalc(
    'PROJECT ONE',
    [['60', X], ['×', MUTED], ['0.04', X], ['=', INK], ['2.4', X]],
    'Projected extra tokens',
    X
  );

  // 10 — Store the gain in the teal counter.
  await until(S(10));
  gainX = gainCounter(CX, '2.4', X);
  await play(fi(gainX, 0.45));

  // 11 — The counter can show a fraction.
  await until(S(11));
  await play(ind(gainX, X, 0.75));

  // 12 — Project Two holds 40.
  await until(S(12));
  await setCalc(
    'PROJECT TWO',
    [['y', Y], ['=', MUTED], ['40', Y], ['tokens', MUTED]],
    null,
    Y
  );
  await play(ind(holdingY, Y, 0.60));

  // 13 — 40 × 0.07 = 2.8.
  await until(S(13));
  await setCalc(
    'PROJECT TWO',
    [['40', Y], ['×', MUTED], ['0.07', Y], ['=', INK], ['2.8', Y]],
    'Projected extra tokens',
    Y
  );

  // 14 — Store the second gain.
  await until(S(14));
  gainY = gainCounter(CY, '2.8', Y);
  await play(fi(gainY, 0.45));
  await play(ind(gainY, Y, 0.65));

  // 15 — Add the gains.
  await until(S(15));
  await setCalc(
    'TOTAL PROJECTED GAIN',
    [['2.4', X], ['+', MUTED], ['2.8', Y], ['=', INK], ['5.2', GOLD]],
    'Projected extra tokens',
    GOLD, true
  );

  // 16 — 60/40 gives 5.2.
  await until(S(16));
  await setCalc('60 / 40 SPLIT', [['5.2', GOLD], ['tokens', INK]], 'Total projected gain', GOLD, true);
  await play(ind(infoNow, GOLD, 0.65));

  // 17 — Estimate, not a promise.
  await until(S(17));
  await setCalc('PROJECTED GAIN', [['5.2', GOLD], ['tokens', INK]], 'Expected, not guaranteed', GOLD, true);

  // ============================================================
  // PART B — SPLIT 70 / 30
  // ============================================================

  // 18 — Another feasible split.
  await until(S(18));
  await play(fo(gainX), fo(gainY), fo(infoNow), fo(holdingX), fo(holdingY));
  gainX = null;
  gainY = null;
  infoNow = null;
  await setCalc(
    'ANOTHER FEASIBLE SPLIT',
    [['70', X], ['/', MUTED], ['30', Y]],
    'Also feasible: 30 is at most 40',
    GREEN
  );

  // 19 — Move ten tokens; rates stay, holdings change.
  await until(S(19));
  const transferred = tokensY.splice(30, 10);
  const moves = transferred.map((t, i) =>
    new M.Transform(t, token(CX, 60 + i, X), { pathArc: -0.65 })
  );
  const moveTime = Math.max(0.80, Math.min(2.40, (E(19) - S(19)) * 0.40));
  await play(new M.LaggedStart(moves, { lagRatio: 0.16, runTime: moveTime }));
  tokensX.push(...transferred);
  holdingX = holding(CX, 'x', 70, X);
  holdingY = holding(CY, 'y', 30, Y);
  await play(fi(holdingX), fi(holdingY));
  await setCalc(
    'SAME RATES',
    [['4%', X], ['     ', MUTED], ['7%', Y]],
    'Only the holdings change',
    GOLD
  );
  await play(ind(rateX, X, 0.70), ind(rateY, Y, 0.70));

  // 20 — 70 × 0.04 = 2.8.
  await until(S(20));
  await setCalc(
    'PROJECT ONE',
    [['70', X], ['×', MUTED], ['0.04', X], ['=', INK], ['2.8', X]],
    'Projected extra tokens',
    X
  );
  gainX = gainCounter(CX, '2.8', X);
  await play(fi(gainX, 0.40));

  // 21 — 30 × 0.07 = 2.1.
  await until(S(21));
  await setCalc(
    'PROJECT TWO',
    [['30', Y], ['×', MUTED], ['0.07', Y], ['=', INK], ['2.1', Y]],
    'Projected extra tokens',
    Y
  );
  gainY = gainCounter(CY, '2.1', Y);
  await play(fi(gainY, 0.40));

  // 22 — 2.8 + 2.1 = 4.9.
  await until(S(22));
  await setCalc(
    'TOTAL PROJECTED GAIN',
    [['2.8', X], ['+', MUTED], ['2.1', Y], ['=', INK], ['4.9', GOLD]],
    'Projected extra tokens',
    GOLD, true
  );

  // 23 — 70/30 gives 4.9.
  await until(S(23));
  await setCalc('70 / 30 SPLIT', [['4.9', GOLD], ['tokens', INK]], 'Total projected gain', GOLD, true);
  await play(ind(infoNow, GOLD, 0.65));

  // ============================================================
  // PART C — COMPARE
  // ============================================================

  const COMP_W = P ? 3.30 : 5.12;
  const COMP_H = P ? 3.24 : 3.10;
  const COMP_Y = P ? 0.65 : 0.35;
  const COMP_X1 = P ? -1.80 : -2.78;
  const COMP_X2 = P ?  1.80 :  2.78;

  function comparisonCard(cx, a, b, result) {
    const at = p(cx, COMP_Y);
    const bg = rect(COMP_W, COMP_H, at, '#42536A', CARD, 0.98, 0.23);
    const split = colouredRow(
      [[String(a), X], ['/', MUTED], [String(b), Y]],
      P ? 32 : 39, p(cx, COMP_Y + 1.13), COMP_W - 0.42
    );
    const units = text('Token split', P ? 15 : 17, MUTED, p(cx, COMP_Y + 0.63), COMP_W - 0.42, false);
    const barW = COMP_W - 0.70;
    const barH = 0.14;
    const barY = COMP_Y + 0.23;
    const left = cx - barW / 2;
    const wX = barW * a / 100;
    const wY = barW * b / 100;
    const barX = new M.Rectangle({ width: wX, height: barH, color: X, strokeWidth: 0 });
    barX.setFill(X, 0.95);
    barX.moveTo(p(left + wX / 2, barY));
    const barYPart = new M.Rectangle({ width: wY, height: barH, color: Y, strokeWidth: 0 });
    barYPart.setFill(Y, 0.95);
    barYPart.moveTo(p(left + wX + wY / 2, barY));
    const number = text(result, P ? 53 : 64, INK, p(cx, COMP_Y - 0.47), COMP_W - 0.45);
    const caption = text('Projected tokens', P ? 16 : 19, MUTED, p(cx, COMP_Y - 1.14), COMP_W - 0.36, false);
    return { group: new M.VGroup(bg, split, units, barX, barYPart, number, caption), number };
  }

  // 24 — Two cards side by side.
  await until(S(24));
  await play(
    fo(new M.VGroup(
      boxX, boxY, ...tokensX, ...tokensY,
      holdingX, holdingY, rateX, rateY, gainX, gainY, infoNow
    ), 0.55)
  );
  gainX = null;
  gainY = null;
  infoNow = null;

  const compareHeading = text(
    'Compare projected gains',
    P ? 30 : 26, INK,
    P ? p(0, 3.36) : p(0, 2.12),
    FW - 1.40
  );
  const first = comparisonCard(COMP_X1, 60, 40, '5.2');
  const second = comparisonCard(COMP_X2, 70, 30, '4.9');
  await play(
    fi(compareHeading),
    new M.LaggedStart([fi(first.group), fi(second.group)], { lagRatio: 0.30, runTime: 0.85 })
  );

  // 25 — 5.2 is larger; difference 0.3.
  await until(S(25));
  const winnerOutline = new M.RoundedRectangle({
    width: COMP_W + 0.035, height: COMP_H + 0.035, cornerRadius: 0.23, color: GOLD, strokeWidth: 3
  });
  winnerOutline.setFill(GOLD, 0);
  winnerOutline.moveTo(p(COMP_X1, COMP_Y));

  const goldNumber = text('5.2', P ? 53 : 64, GOLD, p(COMP_X1, COMP_Y - 0.47), COMP_W - 0.45);

  const winnerTag = pill('Higher projected gain', GOLD, P ? 14 : 17);
  if (winnerTag.getWidth() > COMP_W) winnerTag.scale(COMP_W / winnerTag.getWidth());
  winnerTag.moveTo(p(COMP_X1, COMP_Y + COMP_H / 2 + (P ? 0.35 : 0.16)));

  const differenceAt = P ? p(0, -2.60) : p(0, -1.98);
  const differenceW = P ? 6.65 : 8.45;
  const differenceBG = rect(differenceW, P ? 1.72 : 1.05, differenceAt, GOLD, CARD, 0.98);
  const differenceEq = colouredRow(
    [['5.2', GOLD], ['−', MUTED], ['4.9', INK], ['=', INK], ['0.3', GOLD]],
    P ? 37 : 35,
    p(differenceAt[0], differenceAt[1] + (P ? 0.19 : 0.17)),
    differenceW - 0.60
  );
  const differenceNote = text(
    'Extra projected tokens',
    P ? 18 : 17, MUTED,
    p(differenceAt[0], differenceAt[1] - (P ? 0.44 : 0.28)),
    differenceW - 0.55, false
  );
  const difference = new M.VGroup(differenceBG, differenceEq, differenceNote);

  await play(
    new M.Transform(first.number, goldNumber, { runTime: 0.45 }),
    cr(winnerOutline, 0.65),
    fi(winnerTag),
    ...(P ? [] : [fo(compareHeading, 0.3)])
  );
  await play(fi(difference, 0.55));

  // 26 — 60/40 earns 0.3 more.
  await until(S(26));
  await play(ind(differenceEq, GOLD, 0.75));
  await play(ind(winnerTag, GOLD, 0.60));

  // ============================================================
  // PART D — YOUR TURN: SPLIT 80 / 20
  // ============================================================

  // 27 — Set up the split 80 / 20 with the boxes.
  await until(S(27));
  await play(
    ...(P ? [fo(compareHeading)] : []),
    fo(first.group), fo(second.group),
    fo(winnerOutline), fo(winnerTag), fo(difference)
  );

  const boxX2 = container(CX, X, 'PROJECT ONE');
  const boxY2 = container(CY, Y, 'PROJECT TWO');
  const tokensX2 = Array.from({ length: 80 }, (_, i) => token(CX, i, X));
  const tokensY2 = Array.from({ length: 20 }, (_, i) => token(CY, i, Y));
  const holdX2 = holding(CX, 'x', 80, X);
  const holdY2 = holding(CY, 'y', 20, Y);
  const rateX2 = rateTag(CX, '4', X);
  const rateY2 = rateTag(CY, '7', Y);

  await play(
    fi(boxX2, 0.55), fi(boxY2, 0.55),
    fi(holdX2, 0.55), fi(holdY2, 0.55),
    fi(rateX2, 0.55), fi(rateY2, 0.55),
    ...tokensX2.map(t => fi(t, 0.65)),
    ...tokensY2.map(t => fi(t, 0.65))
  );

  // 28 — ⏸ YOUR TURN card with countdown ring.
  await until(S(28));
  const YT_H = 3.0;
  const ytBG = rect(IW, YT_H, INFO, GOLD, CARD, 0.97, 0.22);
  const ytKicker = text('YOUR TURN', P ? 26 : 28, GOLD, p(INFO[0], INFO[1] + 1.05), IW - 0.6);
  const ytTask = colouredRow(
    [['80', X], ['× 0.04', INK], ['+', MUTED], ['20', Y], ['× 0.07', INK], ['= ?', GOLD]],
    P ? 34 : 36, p(INFO[0], INFO[1] + 0.25), IW - 0.6
  );
  const ringC = p(INFO[0], INFO[1] - 0.80);
  const ringR = 0.36;
  const ringBase = new M.Circle({ radius: ringR, color: '#35465C', strokeWidth: 1.2 });
  ringBase.setFill(CARD, 0);
  ringBase.moveTo(ringC);
  const yourTurn = new M.VGroup(ytBG, ytKicker, ytTask, ringBase);

  const NDOTS = 12;
  const dots = Array.from({ length: NDOTS }, (_, k) => {
    const a = Math.PI / 2 - (2 * Math.PI * k) / NDOTS;
    return disc(p(ringC[0] + ringR * Math.cos(a), ringC[1] + ringR * Math.sin(a)), 0.055, GOLD, 0.95);
  });

  await play(fi(yourTurn, 0.45), ...dots.map(d => fi(d, 0.45)));

  const ytStart = S(28) + 0.5;
  const ytSpan = Math.max(1.0, E(28) - ytStart - 0.35);
  for (let k = 0; k < NDOTS; k++) {
    await until(ytStart + ((k + 1) * ytSpan) / NDOTS);
    await play(fo(dots[k], 0.22));
  }

  // 29 — 80 × 0.04 = 3.2.
  await until(S(29));
  await play(fo(yourTurn, 0.30));

  const AN_H = 3.0;
  const anBG = rect(IW, AN_H, INFO, GREEN, CARD, 0.97, 0.20);
  let anKicker = text('LET US CHECK: 80 / 20', P ? 17 : 18, GREEN, p(INFO[0], INFO[1] + 1.08), IW - 0.65);
  const rowA = colouredRow(
    [['80', X], ['×', MUTED], ['0.04', X], ['=', INK], ['3.2', X]],
    P ? 30 : 30, p(INFO[0], INFO[1] + 0.42), IW - 0.7
  );
  const rowB = colouredRow(
    [['20', Y], ['×', MUTED], ['0.07', Y], ['=', INK], ['1.4', Y]],
    P ? 30 : 30, p(INFO[0], INFO[1] - 0.22), IW - 0.7
  );
  const rowC = colouredRow(
    [['3.2', X], ['+', MUTED], ['1.4', Y], ['=', INK], ['4.6', GOLD]],
    P ? 34 : 34, p(INFO[0], INFO[1] - 0.90), IW - 0.7
  );
  const gainX2 = gainCounter(CX, '3.2', X);
  const gainY2 = gainCounter(CY, '1.4', Y);

  await play(fi(anBG, 0.35), fi(anKicker, 0.35), fi(rowA, 0.45), fi(gainX2, 0.45));

  // 30 — 20 × 0.07 = 1.4.
  await until(S(30));
  await play(fi(rowB, 0.45), fi(gainY2, 0.45));

  // 31 — 3.2 + 1.4 = 4.6.
  await until(S(31));
  await play(fi(rowC, 0.50));

  // 32 — Even less than 70/30.
  await until(S(32));
  const anKicker2 = text('4.6 is less than 4.9 (70 / 30)', P ? 17 : 18, GOLD, p(INFO[0], INFO[1] + 1.08), IW - 0.65);
  await play(fo(anKicker, 0.25), fi(anKicker2, 0.35));
  anKicker = anKicker2;
  await play(ind(rowC, GOLD, 0.70));

  // ============================================================
  // PART E — THE COMMON MISTAKE, THEN THE RULE
  // ============================================================

  // 33 — Do not add the percents.
  await until(S(33));
  await play(
    fo(new M.VGroup(
      boxX2, boxY2, ...tokensX2, ...tokensY2,
      holdX2, holdY2, rateX2, rateY2, gainX2, gainY2,
      anBG, anKicker, rowA, rowB, rowC
    ), 0.50)
  );

  const wrongAt = P ? p(0, 0.45) : p(0, 0.10);
  const wrongW = P ? 6.65 : 8.80;
  const wrongBG = rect(wrongW, 2.85, wrongAt, RED, CARD, 0.97);
  const wrongTitle = text('DO NOT ADD THE RATES', P ? 19 : 22, RED, p(wrongAt[0], wrongAt[1] + 0.99), wrongW - 0.60);
  const wrongEquation = colouredRow(
    [['4%', X], ['+', MUTED], ['7%', Y]],
    P ? 47 : 56, p(wrongAt[0] - 0.20, wrongAt[1] + 0.02), wrongW - 1.75
  );
  const crossCenter = p(wrongAt[0] + wrongW / 2 - 0.58, wrongAt[1] + 0.03);
  const wrongCross = new M.VGroup(
    line(p(crossCenter[0] - 0.18, crossCenter[1] - 0.18), p(crossCenter[0] + 0.18, crossCenter[1] + 0.18), RED, 4),
    line(p(crossCenter[0] - 0.18, crossCenter[1] + 0.18), p(crossCenter[0] + 0.18, crossCenter[1] - 0.18), RED, 4)
  );
  const wrongNote = text('It tells us nothing', P ? 23 : 27, MUTED, p(wrongAt[0], wrongAt[1] - 0.91), wrongW - 0.60);
  const wrongCard = new M.VGroup(wrongBG, wrongTitle, wrongEquation, wrongCross, wrongNote);
  await play(fi(wrongCard, 0.60));

  // 34 — Each rate times its own holding.
  await until(S(34));
  await play(fo(wrongCard, 0.32));

  const methodAt = P ? p(0, 0.40) : p(0, 0.20);
  const methodW = P ? 6.65 : 9.30;
  const methodBG = rect(methodW, 3.50, methodAt, GREEN, CARD, 0.97);
  const methodTitle = text('MULTIPLY EACH HOLDING BY ITS OWN RATE', P ? 19 : 23, GREEN, p(methodAt[0], methodAt[1] + 1.30), methodW - 0.65);
  const methodX = colouredRow(
    [['Project One holding', X], ['×', MUTED], ['0.04', X]],
    P ? 25 : 31, p(methodAt[0], methodAt[1] + 0.42), methodW - 0.70
  );
  const plusSign = text('+', P ? 29 : 32, MUTED, p(methodAt[0], methodAt[1] - 0.13), 0.65);
  const methodY = colouredRow(
    [['Project Two holding', Y], ['×', MUTED], ['0.07', Y]],
    P ? 25 : 31, p(methodAt[0], methodAt[1] - 0.70), methodW - 0.70
  );
  const methodNote = text('Then add the two gains', P ? 17 : 20, MUTED, p(methodAt[0], methodAt[1] - 1.36), methodW - 0.65, false);
  const methodCard = new M.VGroup(methodBG, methodTitle, methodX, plusSign, methodY, methodNote);
  await play(fi(methodCard, 0.55));

  // ============================================================
  // PART F — THE OBJECTIVE FUNCTION
  // ============================================================

  // 35 — One rule for every split.
  await until(S(35));
  await play(fo(methodCard, 0.35));

  const F_AT = P ? p(0, 1.10) : p(0, 0.35);
  const F_W = P ? 6.80 : 10.65;
  const F_H = P ? 3.30 : 3.25;
  const formulaBG = rect(F_W, F_H, F_AT, GOLD, CARD, 0.98, 0.24);
  const formulaTitle = text('Projected gain', P ? 28 : 35, INK, p(F_AT[0], F_AT[1] + 1.04), F_W - 0.65);
  const formulaDivider = line(
    p(F_AT[0] - F_W / 2 + 0.40, F_AT[1] + 0.52),
    p(F_AT[0] + F_W / 2 - 0.40, F_AT[1] + 0.52),
    '#35465C', 1.15
  );
  const formulaBase = new M.VGroup(formulaBG, formulaTitle, formulaDivider);
  await play(fi(formulaBase, 0.60));

  const fRow = layoutRow(
    [['=', MUTED], ['0.04', X], ['x', X], ['+', MUTED], ['0.07', Y], ['y', Y]],
    P ? 47 : 65, p(F_AT[0], F_AT[1] - 0.14), F_W - 0.85, 0.055
  );
  const fItems = fRow.items;
  const LEG_Y = F_AT[1] - 1.08;
  const makeXLegend = () => colouredRow(
    [['x', X], ['= Project One', MUTED]],
    P ? 16 : 20, p(F_AT[0] - F_W * 0.24, LEG_Y), F_W * 0.44
  );
  const makeYLegend = () => colouredRow(
    [['y', Y], ['= Project Two', MUTED]],
    P ? 16 : 20, p(F_AT[0] + F_W * 0.24, LEG_Y), F_W * 0.44
  );
  let xLegend = makeXLegend();
  let yLegend = makeYLegend();

  // 36 — 0.04 times x.
  await until(S(36));
  await play(fi(fItems[1], 0.55), fi(fItems[2], 0.55), fi(xLegend, 0.50));

  // 37 — 0.07 times y.
  await until(S(37));
  await play(fi(fItems[3], 0.50), fi(fItems[4], 0.55), fi(fItems[5], 0.55), fi(yLegend, 0.50));

  // 38 — The whole formula.
  await until(S(38));
  await play(fi(fItems[0], 0.40));
  await play(...fItems.map(t => ind(t, GOLD, 0.75)));

  // 39 — Objective function: objective means goal.
  await until(S(39));
  const objectiveAt = P ? p(0, -1.52) : p(0, -1.98);
  const objectiveW = P ? 6.80 : 10.65;
  const objectiveH = P ? 1.55 : 1.08;
  const objectiveBG = rect(objectiveW, objectiveH, objectiveAt, GOLD, CARD, 0.97, 0.18);
  const objectiveName = text('OBJECTIVE FUNCTION', 18, GOLD,
    p(objectiveAt[0], objectiveAt[1] + (P ? 0.38 : 0.26)), objectiveW - 0.50);
  const TXT_Y = objectiveAt[1] - (P ? 0.27 : 0.19);
  let objectiveText = text('Objective means goal', P ? 23 : 27, INK, p(objectiveAt[0], TXT_Y), objectiveW - 0.58);
  await play(fi(objectiveBG, 0.45), fi(objectiveName, 0.45), fi(objectiveText, 0.45));

  // 40 — Make it as large as possible.
  await until(S(40));
  const objectiveText2 = text('Make the projected gain as large as possible', P ? 23 : 27, INK,
    p(objectiveAt[0], TXT_Y), objectiveW - 0.58);
  await play(fo(objectiveText, 0.25), fi(objectiveText2, 0.40));
  objectiveText = objectiveText2;
  await play(ind(objectiveText, GOLD, 0.70));

  // 41 — Test on 60 / 40.
  await until(S(41));
  const num60 = text('60', P ? 30 : 36, X, p(fRow.xs[2], F_AT[1] - 0.98), 1.2);
  const num40 = text('40', P ? 30 : 36, Y, p(fRow.xs[5], F_AT[1] - 0.98), 1.2);
  const testBG = rect(objectiveW, objectiveH, objectiveAt, GREEN, CARD, 0.97, 0.18);
  let testLabel = text('TEST: 60 / 40', 18, GREEN,
    p(objectiveAt[0], objectiveAt[1] + (P ? 0.38 : 0.26)), objectiveW - 0.50);
  let testEq = colouredRow(
    [['0.04 ×', INK], ['60', X], ['+', MUTED], ['0.07 ×', INK], ['40', Y]],
    P ? 26 : 28, p(objectiveAt[0], TXT_Y), objectiveW - 0.60
  );
  await play(
    fo(xLegend, 0.30), fo(yLegend, 0.30),
    fo(objectiveBG, 0.30), fo(objectiveName, 0.30), fo(objectiveText, 0.30),
    fi(num60, 0.45), fi(num40, 0.45),
    fi(testBG, 0.45), fi(testLabel, 0.45), fi(testEq, 0.45)
  );

  // 42 — 2.4 + 2.8 = 5.2, same as before.
  await until(S(42));
  const testLabel2 = text('SAME AS BEFORE', 18, GOLD,
    p(objectiveAt[0], objectiveAt[1] + (P ? 0.38 : 0.26)), objectiveW - 0.50);
  const testEq2 = colouredRow(
    [['2.4', X], ['+', MUTED], ['2.8', Y], ['=', INK], ['5.2', GOLD]],
    P ? 28 : 30, p(objectiveAt[0], TXT_Y), objectiveW - 0.60
  );
  await play(fo(testLabel, 0.25), fo(testEq, 0.25), fi(testLabel2, 0.40), fi(testEq2, 0.40));
  testLabel = testLabel2;
  testEq = testEq2;
  await play(ind(testEq, GOLD, 0.70));

  // 43 — Recap: the formula.
  await until(S(43));
  xLegend = makeXLegend();
  yLegend = makeYLegend();
  await play(
    fo(num60, 0.30), fo(num40, 0.30),
    fo(testBG, 0.30), fo(testLabel, 0.30), fo(testEq, 0.30),
    fi(xLegend, 0.45), fi(yLegend, 0.45)
  );
  await play(...fItems.map(t => ind(t, GOLD, 0.80)));

  // 44 — Still follow the budget rule and the exposure limit.
  await until(S(44));
  const rulesW = P ? 6.80 : 10.65;
  const rulesH = P ? 1.22 : 0.78;
  const rulesBG = rect(rulesW, rulesH, objectiveAt, GREEN, CARD, 0.96, 0.15);
  const rulesLabel = text('SUBJECT TO', P ? 15 : 14, GREEN,
    p(objectiveAt[0], objectiveAt[1] + (P ? 0.34 : 0.19)), rulesW - 0.40);
  const rulesFormula = colouredRow(
    [
      ['x', X], ['+', MUTED], ['y', Y], ['= 100', INK],
      ['     ·     ', MUTED],
      ['y', Y], ['≤ 40', INK],
      ['     ·     ', MUTED],
      ['x', X], [',', MUTED], ['y', Y], ['≥ 0', INK]
    ],
    P ? 21 : 20,
    p(objectiveAt[0], objectiveAt[1] - (P ? 0.20 : 0.15)),
    rulesW - 0.55, 0.035
  );
  const rules = new M.VGroup(rulesBG, rulesLabel, rulesFormula);
  await play(fi(rules, 0.50));
  await play(ind(rulesFormula, GREEN, 0.70));

  // 45 — Next: find the best split.
  await until(S(45));
  await play(...fItems.map(t => ind(t, GOLD, 0.75)));
  await play(ind(rules, GREEN, 0.65));

  await until(Math.max(S(45), E(45) - 0.55));
  await play(
    fo(new M.VGroup(formulaBase, ...fItems, xLegend, yLegend, rules), 0.50)
  );
}
