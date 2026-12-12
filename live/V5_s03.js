// STEP 03
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const X = C.cyan;
  const Y = C.pink || '#F472C8';
  const GREEN = C.green || '#4ADE80';
  const GOLD = C.amber || '#FBBF24';
  const RED = C.red || '#FB7185';
  const INK = C.ink;
  const MUTED = C.muted;
  const CARD = C.card;

  const p = (x, y) => [x, y, 0];
  const fi = (m, t = 0.38) => new M.FadeIn(m, { runTime: t });
  const fo = (m, t = 0.30) => new M.FadeOut(m, { runTime: t });
  const cr = (m, t = 0.65) => new M.Create(m, { runTime: t });

  function text(s, size, color, at, maxW = FW - 1.2, bold = true) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxW) t.scale(maxW / t.getWidth());
    t.moveTo(at);
    return t;
  }

  function rect(w, h, at, color, fill, opacity = 0.9, radius = 0.18) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth: 1.6
    });
    r.setFill(fill, opacity);
    r.moveTo(at);
    return r;
  }

  function line(a, b, color, width = 2) {
    return new M.Line({
      start: a,
      end: b,
      color,
      strokeWidth: width
    });
  }

  function disc(at, radius, color, opacity = 1) {
    const d = new M.Circle({
      radius,
      color,
      strokeWidth: 1
    });
    d.setFill(color, opacity);
    d.moveTo(at);
    return d;
  }

  function checkIcon(at, s, color = GREEN) {
    return new M.VGroup(
      line(p(at[0] - s, at[1]), p(at[0] - 0.3 * s, at[1] - 0.7 * s), color, 3.4),
      line(p(at[0] - 0.3 * s, at[1] - 0.7 * s), p(at[0] + s, at[1] + 0.8 * s), color, 3.4)
    );
  }

  function crossIcon(at, s, color = RED) {
    return new M.VGroup(
      line(p(at[0] - s, at[1] - s), p(at[0] + s, at[1] + s), color, 3.6),
      line(p(at[0] - s, at[1] + s), p(at[0] + s, at[1] - s), color, 3.6)
    );
  }

  // ============================================================
  // PART A — THE EXPOSURE LIMIT (sentences 0–20)
  // ============================================================

  const BX = P ? 0 : -3.25;
  const BASE = P ? -0.5 : -2.75;
  const PITCH = P ? 0.6 : 0.66;
  const COL = P ? 0.6 : 0.5;
  const R = P ? 0.22 : 0.21;
  const BW = 10 * COL + 0.48;
  const BH = 5 * PITCH + 0.34;
  const LIMIT_Y = BASE + 4 * PITCH;

  const boxCenter = p(BX, BASE + 2.5 * PITCH);

  const INFO = P ? p(0, -3.10) : p(3.15, -0.6);
  const IW = P ? 6.65 : 5.75;

  const shadow = rect(
    BW + 0.18, BH + 0.10,
    p(BX + 0.07, boxCenter[1] - 0.09),
    CARD, CARD, 0.38
  );

  const glass = rect(BW, BH, boxCenter, Y, Y, 0.065);

  const glassRim = line(
    p(BX - BW / 2 + 0.20, BASE + 5 * PITCH + 0.08),
    p(BX + BW / 2 - 0.20, BASE + 5 * PITCH + 0.08),
    Y, 2.6
  );

  const reflection = line(
    p(BX - BW / 2 + 0.11, BASE + 0.10),
    p(BX - BW / 2 + 0.11, BASE + 5 * PITCH - 0.10),
    '#F5D0FE', 1.8
  );

  const boxTitle = text(
    'PROJECT TWO', P ? 27 : 25, Y,
    p(BX, BASE + 5 * PITCH + 0.66),
    BW + 0.25
  );

  const holdingLabel = text(
    'y = Project Two holding',
    17, MUTED,
    p(BX, BASE - 0.48),
    BW + 0.40, false
  );

  const box = new M.VGroup(shadow, glass, glassRim, reflection, boxTitle, holdingLabel);

  function slot(i) {
    const row = Math.floor(i / 10);
    const col = i % 10;
    return p(BX + (col - 4.5) * COL, BASE + (row + 0.5) * PITCH);
  }

  function token(i, over = false) {
    const q = slot(i);
    const edgeColor = over ? RED : '#DB82CD';
    const faceColor = over ? RED : Y;
    const edge = disc(p(q[0], q[1] - R * 0.07), R, edgeColor, 0.95);
    const face = disc(p(q[0], q[1] + R * 0.035), R * 0.84, faceColor, 0.95);
    const inner = disc(
      p(q[0] - R * 0.05, q[1] + R * 0.09),
      R * 0.57, over ? '#FDA4AF' : '#F9A8D4', 0.62
    );
    const glint = disc(p(q[0] - R * 0.27, q[1] + R * 0.35), R * 0.18, '#FFFFFF', 0.65);
    return new M.VGroup(edge, face, inner, glint);
  }

  function tokenRow(row) {
    return new M.VGroup(...Array.from({ length: 10 }, (_, k) => token(row * 10 + k)));
  }

  const lowerRows = [0, 1, 2].map(tokenRow);
  let fourthRow = tokenRow(3);
  let extraToken = null;

  const limitGlow = line(
    p(BX - BW / 2 - 0.07, LIMIT_Y),
    p(BX + BW / 2 + 0.07, LIMIT_Y),
    GOLD, 7
  );
  limitGlow.setFill(GOLD, 0.12);

  const limitLine = line(
    p(BX - BW / 2 - 0.07, LIMIT_Y),
    p(BX + BW / 2 + 0.07, LIMIT_Y),
    GOLD, 2.8
  );

  const limitTag = pill('Maximum: 40 tokens', GOLD, 17);
  limitTag.moveTo(p(BX + (P ? 0.55 : 0.5), LIMIT_Y + PITCH * 0.5));

  const sideX = BX + BW / 2 + 0.31;

  let infoNow = null;

  function infoCard(kicker, main, note, accent = Y) {
    const h = note ? 2.10 : 1.72;
    const bg = rect(IW, h, INFO, accent, CARD, 0.96);
    const accentBar = rect(
      0.08, h - 0.46,
      p(INFO[0] - IW / 2 + 0.17, INFO[1]),
      accent, accent, 0.9, 0.035
    );
    const eyebrow = text(
      kicker, P ? 17 : 18, accent,
      p(INFO[0], INFO[1] + (note ? 0.67 : 0.45)),
      IW - 0.65
    );
    const equation = text(
      main, P ? 35 : 37, INK,
      p(INFO[0], INFO[1] + (note ? 0.04 : -0.18)),
      IW - 0.60
    );
    const parts = [bg, accentBar, eyebrow, equation];
    if (note) {
      parts.push(text(
        note, P ? 17 : 18, MUTED,
        p(INFO[0], INFO[1] - 0.68),
        IW - 0.58, false
      ));
    }
    return new M.VGroup(...parts);
  }

  async function setInfo(kicker, main, note, accent = Y) {
    if (infoNow) await play(fo(infoNow, 0.22));
    infoNow = infoCard(kicker, main, note, accent);
    await play(fi(infoNow, 0.32));
  }

  // 0 — The violet box with four full rows, then the bright line.
  await until(S(0));
  await play(
    fi(box, 0.65),
    ...lowerRows.map(r => fi(r, 0.65)),
    fi(fourthRow, 0.65)
  );
  await play(cr(limitLine, 0.55), fi(limitGlow, 0.45));

  // 1 — Ten per row, four rows: forty.
  await until(S(1));
  await play(fi(limitTag));
  await setInfo('TEN TOKENS PER ROW', '4 × 10 = 40', 'Four complete rows', GOLD);

  // 2 — The most we may put into Project Two.
  await until(S(2));
  await setInfo('PROJECT TWO', 'Maximum: 40 tokens', 'The most we may place here', GOLD);
  await play(new M.Indicate(limitLine, { color: GOLD, runTime: 0.75 }));

  // 3 — Why: Project Two is less certain.
  await until(S(3));
  await setInfo('WHY A LIMIT?', 'Less certain', 'Project Two may do badly', GOLD);

  // 4 — Name: exposure limit, with the shield.
  await until(S(4));
  const shieldAt = P ? p(2.75, BASE + 5 * PITCH + 0.66) : p(3.15, 1.4);
  const shieldShape = [
    p(shieldAt[0], shieldAt[1] + 0.40),
    p(shieldAt[0] + 0.36, shieldAt[1] + 0.26),
    p(shieldAt[0] + 0.29, shieldAt[1] - 0.15),
    p(shieldAt[0], shieldAt[1] - 0.43),
    p(shieldAt[0] - 0.29, shieldAt[1] - 0.15),
    p(shieldAt[0] - 0.36, shieldAt[1] + 0.26)
  ];
  const shield = new M.VGroup(
    ...shieldShape.map((q, i) => line(q, shieldShape[(i + 1) % shieldShape.length], GREEN, 2.5)),
    line(p(shieldAt[0] - 0.15, shieldAt[1]), p(shieldAt[0] - 0.03, shieldAt[1] - 0.12), GREEN, 3),
    line(p(shieldAt[0] - 0.03, shieldAt[1] - 0.12), p(shieldAt[0] + 0.17, shieldAt[1] + 0.14), GREEN, 3)
  );
  await play(fi(shield));
  await setInfo('THIS LINE IS THE', 'Exposure limit', 'Most allowed in Project Two', Y);
  await play(new M.Indicate(limitLine, { color: GOLD, runTime: 0.65 }));

  // 5 — What exposure means.
  await until(S(5));
  await setInfo('EXPOSURE', 'Fund in one project', 'How much we place in one project', Y);

  // 6 — Purpose: not too much in one place.
  await until(S(6));
  await setInfo('PROTECT THE FUND', 'Limit exposure', 'Not too much in one place', GREEN);
  await play(new M.Indicate(shield, { color: GREEN, runTime: 0.70 }));

  // 7 — The fund's rule: at most 40% of the whole fund.
  await until(S(7));
  await play(fo(shield));
  await setInfo('THE FUND\'S RULE', 'At most 40%', 'Of the whole fund', Y);

  // 8 — A part of the fund, not a gain rate.
  await until(S(8));
  await setInfo('40% IS A PART OF', 'The whole fund', 'It is not a gain rate', GOLD);

  // 9 — Turn the percent into tokens.
  await until(S(9));
  await setInfo('PERCENT → TOKENS', '40% = ? tokens', 'Two small steps', Y);

  // 10 — 40 ÷ 100 = 0.4
  await until(S(10));
  await setInfo('FIRST: DIVIDE BY 100', '40 ÷ 100 = 0.4', null, Y);

  // 11 — Multiply by the whole fund.
  await until(S(11));
  await setInfo('WHOLE FUND: 100 TOKENS', '0.4 × 100', null, GOLD);

  // 12 — 0.4 × 100 = 40
  await until(S(12));
  await setInfo('MULTIPLY', '0.4 × 100 = 40', null, GOLD);

  // 13 — At most forty tokens: matches the line.
  await until(S(13));
  await setInfo('EXPOSURE LIMIT IN TOKENS', 'At most 40 tokens', 'It matches the bright line', GOLD);
  await play(
    new M.Indicate(limitLine, { color: GOLD, runTime: 0.70 }),
    new M.Indicate(limitTag, { color: GOLD, runTime: 0.70 })
  );

  // 14 — Test some holdings.
  await until(S(14));
  await setInfo('TEST SOME HOLDINGS', '30?   40?   41?', 'Compare each one with the line', Y);

  // 15 — Thirty: allowed.
  await until(S(15));
  let markNow = checkIcon(p(sideX, LIMIT_Y - PITCH * 1.5), 0.16, GREEN);
  await play(fo(fourthRow, 0.55), fi(markNow, 0.45));
  fourthRow = null;
  await setInfo('ALLOWED', '30 < 40', 'Thirty tokens stay below the line', GREEN);

  // 16 — Exactly forty: allowed.
  await until(S(16));
  fourthRow = tokenRow(3);
  const check40 = checkIcon(p(sideX, LIMIT_Y - PITCH * 0.5), 0.16, GREEN);
  await play(fo(markNow, 0.30), fi(fourthRow, 0.60), fi(check40, 0.45));
  markNow = check40;
  await setInfo('ALLOWED', '40 ≤ 40', 'At most means forty or less', GREEN);

  // 17 — Forty-one: one token above the line.
  await until(S(17));
  extraToken = token(40, true);
  const overCross = crossIcon(p(sideX, LIMIT_Y + PITCH / 2), 0.12, RED);
  await play(fo(markNow, 0.30), fi(extraToken, 0.45), fi(overCross, 0.45));
  markNow = overCross;
  await setInfo('NOT ALLOWED', '41 > 40', 'One token sits above the line', RED);

  // 18 — Write it: y ≤ 40.
  await until(S(18));
  await play(fo(extraToken), fo(markNow));
  extraToken = null;
  markNow = null;
  await setInfo('WRITE THE LIMIT', 'y ≤ 40', 'y is less than or equal to 40', Y);

  // 19 — Not a target.
  await until(S(19));
  await setInfo('LIMIT, NOT TARGET', 'y ≤ 40', 'y does not have to be exactly 40', GOLD);

  // 20 — Any holding from 0 to 40.
  await until(S(20));
  await setInfo('PASSES THE CHECK', '0 ≤ y ≤ 40', 'Any holding from 0 to 40', GREEN);

  // ============================================================
  // PART B — THE FEASIBLE BUDGET SEGMENT (sentences 21–46)
  // ============================================================

  const GX = P ? -2.82 : -4.6;
  const GY = P ? -3.45 : -2.75;
  const GS = P ? 5.62 : 4.7;

  const xy = (x, y) => p(GX + GS * x / 100, GY + GS * y / 100);

  const graphObjects = [];
  const tickSize = 14;

  const graphHeading = text(
    'Every point is a split',
    P ? 26 : 27, INK,
    P ? p(0, 4.2) : p(3.9, 1.35),
    P ? 6.8 : 5.35
  );

  const xAxis = line(xy(0, 0), xy(100, 0), X, 3);
  const yAxis = line(xy(0, 0), xy(0, 100), Y, 3);

  const xTicks = [];
  const yTicks = [];
  const gridLines = [];

  for (let v = 0; v <= 100; v += 10) {
    const a = xy(v, 0);
    const b = xy(0, v);
    xTicks.push(
      line(p(a[0], a[1] - 0.065), p(a[0], a[1] + 0.065), X, 1.3),
      text(String(v), tickSize, X, p(a[0], a[1] - 0.25), 0.48, false)
    );
    if (v > 0) {
      yTicks.push(
        line(p(b[0] - 0.065, b[1]), p(b[0] + 0.065, b[1]), Y, 1.3),
        text(String(v), tickSize, Y, p(b[0] - 0.29, b[1]), 0.48, false)
      );
      gridLines.push(
        line(xy(v, 0), xy(v, 100), '#263447', 0.75),
        line(xy(0, v), xy(100, v), '#263447', 0.75)
      );
    }
  }

  const grid = new M.VGroup(...gridLines);
  const xt = new M.VGroup(...xTicks);
  const yt = new M.VGroup(...yTicks);

  const xLabel = text(
    'x = Project One (tokens)',
    P ? 21 : 19, X,
    p(GX + GS / 2, GY - 0.70),
    P ? 6.7 : GS + 0.30
  );

  const yLabel = text(
    'y = Project Two (tokens)',
    P ? 21 : 19, Y,
    P ? p(GX + GS / 2, GY + GS + 0.56) : p(0, 0),
    P ? 6.7 : GS + 0.30
  );
  if (!P) { yLabel.rotate(Math.PI / 2); yLabel.moveTo(p(GX - 0.85, GY + GS / 2)); }

  const graphInfoAt = P ? p(0, -4.95) : p(3.90, -0.15);
  const graphInfoW = P ? 6.75 : 5.35;
  let graphInfo = null;

  async function graphNote(kicker, main, color = GREEN, icon = null) {
    if (graphInfo) await play(fo(graphInfo, 0.20));
    const r = rect(graphInfoW, 1.08, graphInfoAt, color, CARD, 0.94);
    const a = text(
      kicker, 15, color,
      p(graphInfoAt[0], graphInfoAt[1] + 0.30),
      graphInfoW - 0.45
    );
    const b = text(
      main, P ? 23 : 24, INK,
      p(graphInfoAt[0] - (icon ? 0.25 : 0), graphInfoAt[1] - 0.18),
      graphInfoW - (icon ? 1.20 : 0.40)
    );
    const parts = [r, a, b];
    if (icon) {
      const iAt = p(graphInfoAt[0] + graphInfoW / 2 - 0.45, graphInfoAt[1] - 0.16);
      parts.push(icon === 'check' ? checkIcon(iAt, 0.15, GREEN) : crossIcon(iAt, 0.12, RED));
    }
    graphInfo = new M.VGroup(...parts);
    await play(fi(graphInfo, 0.30));
  }

  function pointMarker(x, y, color, label, offset, cross = false) {
    const q = xy(x, y);
    const center = disc(q, 0.073, color, 1);
    const halo1 = disc(q, 0.145, color, 0.12);
    const halo2 = disc(q, 0.105, color, 0.26);
    const labelAt = p(q[0] + offset[0], q[1] + offset[1]);
    const labelText = text(label, P ? 17 : 16, color, labelAt, 1.25);
    const labelBG = rect(labelText.getWidth() + 0.19, 0.34, labelAt, color, CARD, 0.97, 0.085);
    const labelGroup = new M.VGroup(labelBG, labelText);
    if (cross) {
      return new M.VGroup(
        halo1,
        line(p(q[0] - 0.105, q[1] - 0.105), p(q[0] + 0.105, q[1] + 0.105), color, 3.5),
        line(p(q[0] - 0.105, q[1] + 0.105), p(q[0] + 0.105, q[1] - 0.105), color, 3.5),
        labelGroup
      );
    }
    return new M.VGroup(halo1, halo2, center, labelGroup);
  }

  function drop(obj) {
    const k = graphObjects.indexOf(obj);
    if (k >= 0) graphObjects.splice(k, 1);
  }

  // 21 — Clear the box; three kinds of rules on one graph.
  await until(S(21));
  await play(
    fo(new M.VGroup(box, ...lowerRows, fourthRow, limitGlow, limitLine, limitTag, infoNow), 0.55)
  );
  infoNow = null;
  await graphNote('THREE KINDS OF RULES', 'x + y = 100 · x, y ≥ 0 · y ≤ 40', X);

  // 22 — The horizontal axis: x.
  await until(S(22));
  await play(cr(xAxis), fi(xt));
  await play(fi(xLabel));
  graphObjects.push(xAxis, xt, xLabel);

  // 23 — The vertical axis: y.
  await until(S(23));
  await play(cr(yAxis), fi(yt), fi(yLabel));
  await play(fi(grid, 0.35));
  graphObjects.push(yAxis, yt, yLabel, grid);

  // 24 — Each point is one split.
  await until(S(24));
  await play(fi(graphHeading));
  graphObjects.push(graphHeading);
  await graphNote('ONE POINT = ONE SPLIT', '(x, y) = a pair of holdings', INK);

  // 25 — Find (70, 30): 70 across, 30 up.
  await until(S(25));
  const example = pointMarker(70, 30, X, '(70,30)', [-0.64, -0.43]);
  const ex = xy(70, 30);
  const guideX = new M.DashedLine({ start: xy(70, 0), end: ex, color: X, strokeWidth: 1.4 });
  const guideY = new M.DashedLine({ start: xy(0, 30), end: ex, color: Y, strokeWidth: 1.4 });
  await play(cr(guideX, 0.55));
  await play(cr(guideY, 0.55), fi(example));
  await graphNote('FIND THE POINT', '70 across, then 30 up', X);

  // 26 — Its meaning.
  await until(S(26));
  await graphNote('THIS SPLIT MEANS', 'x = 70     y = 30', X);
  await play(new M.Indicate(example, { color: X, runTime: 0.70 }));

  // 27 — The diagonal from (0,100) to (100,0).
  await until(S(27));
  await play(fo(example), fo(guideX), fo(guideY));
  const budget = line(xy(0, 100), xy(100, 0), X, 3.5);
  const budgetLabelAt = P ? xy(42, 87) : xy(41, 86);
  const budgetLabel = text('x + y = 100', P ? 22 : 21, X, budgetLabelAt, 2.85);
  const budgetLeader = line(
    xy(26, 74),
    p(budgetLabelAt[0] - 0.25, budgetLabelAt[1] - 0.27),
    X, 1.2
  );
  await play(cr(budget, 0.90));
  graphObjects.push(budget);
  await graphNote('THE DIAGONAL', 'From (0,100) to (100,0)', X);

  // 28 — Every point on it uses the whole fund.
  await until(S(28));
  await play(fi(budgetLabel), cr(budgetLeader, 0.55));
  graphObjects.push(budgetLabel, budgetLeader);
  await graphNote('BUDGET RULE', 'x + y = 100: the whole fund', X);

  // 29 — Points off the line are left out.
  await until(S(29));
  await graphNote('OFF THE LINE: LEFT OUT', 'Too few or too many tokens', X);
  await play(new M.Indicate(budget, { color: X, runTime: 0.75 }));

  // 30 — The dashed guide at forty.
  await until(S(30));
  const exposure = new M.DashedLine({
    start: xy(0, 40), end: xy(100, 40), color: Y, strokeWidth: 2.7
  });
  // left end, above the guide: away from the (60,40) label and the green end point
  const exposureLabel = text('y = 40', P ? 20 : 19, Y, xy(12, 46), 1.5);
  await play(cr(exposure, 0.85), fi(exposureLabel));
  graphObjects.push(exposure, exposureLabel);
  await graphNote('EXPOSURE LIMIT', 'The guide at y = 40', Y);

  // 31 — Keep y ≤ 40: on or below the guide.
  await until(S(31));
  await graphNote('KEEP ONLY', 'y ≤ 40: on or below', Y);
  await play(new M.Indicate(exposure, { color: Y, runTime: 0.75 }));

  // 32 — Colour green the part of the diagonal at or below forty.
  await until(S(32));
  const feasibleGlow = line(xy(100, 0), xy(60, 40), '#145C3C', 11);
  const feasible = line(xy(100, 0), xy(60, 40), GREEN, 5.5);
  await play(cr(feasibleGlow, 0.85), cr(feasible, 0.85));
  graphObjects.push(feasibleGlow, feasible);
  await graphNote('BOTH RULES TOGETHER', 'On the diagonal, at or below 40', GREEN);

  // 33 — From (100,0) up to (60,40).
  await until(S(33));
  const endpoint100 = pointMarker(100, 0, GREEN, '(100,0)', [-0.05, 0.48]);
  const endpoint60 = pointMarker(60, 40, GREEN, '(60,40)', [0.72, 0.48]);
  await play(fi(endpoint100), fi(endpoint60));
  graphObjects.push(endpoint100, endpoint60);
  await graphNote('THE GREEN LINE', '(100,0) to (60,40)', GREEN);

  // 34 — Both ends included; (60,40) is on the limit.
  await until(S(34));
  await graphNote('BOTH ENDS INCLUDED', '(60,40): 40 ≤ 40', GREEN, 'check');
  await play(new M.Indicate(endpoint60, { color: GREEN, runTime: 0.70 }));

  // 35 — The word: feasible.
  await until(S(35));
  const feasibleLabel = pill('Feasible', GREEN, 18);
  feasibleLabel.moveTo(xy(85, 24));
  await play(fi(feasibleLabel));
  graphObjects.push(feasibleLabel);
  await graphNote('FEASIBLE', 'Follows every rule', GREEN);

  // 36 — In other words.
  await until(S(36));
  await graphNote('IN OTHER WORDS', 'A split we are allowed to make', GREEN);
  await play(new M.Indicate(feasibleLabel, { color: GREEN, runTime: 0.65 }));

  // 37 — Only the green line.
  await until(S(37));
  await graphNote('FEASIBLE SPLITS', 'Only the green line', GREEN);
  await play(new M.Indicate(feasible, { color: GREEN, runTime: 0.75 }));

  // 38 — YOUR TURN: the task card (graph stays visible).
  await until(S(38));
  await play(fo(graphHeading, 0.25), fo(graphInfo, 0.25));
  drop(graphHeading);
  graphInfo = null;

  const YT = P ? p(0, 3.9) : p(3.9, 0.15);
  const YW = P ? 6.75 : 5.35;
  const YH = P ? 1.8 : 2.3;
  const tx = P ? YT[0] - 0.6 : YT[0] - 0.55;
  const tW = P ? 4.8 : 3.6;
  const rx = YT[0] + YW / 2 - (P ? 0.75 : 0.80);
  const ry = YT[1] - (P ? 0.05 : 0.10);
  const ringR = P ? 0.38 : 0.42;

  const ytCard = new M.VGroup(
    rect(YW, YH, YT, GOLD, CARD, 0.96),
    text('YOUR TURN', P ? 20 : 22, GOLD, p(tx, YT[1] + (P ? 0.60 : 0.80)), tW),
    text('55 + 45 = ?', P ? 32 : 34, INK, p(tx, YT[1] + (P ? 0.05 : 0.15)), tW),
    text('45 ≤ 40 ?', P ? 32 : 34, INK, p(tx, YT[1] - (P ? 0.55 : 0.55)), tW)
  );
  await play(fi(ytCard, 0.45));

  // 39 — ⏸ countdown ring empties over the silence.
  await until(S(39));
  const dots = Array.from({ length: 12 }, (_, k) => {
    const a = Math.PI / 2 - k * 2 * Math.PI / 12;
    return disc(p(rx + ringR * Math.cos(a), ry + ringR * Math.sin(a)), 0.055, GOLD, 0.95);
  });
  await play(...dots.map(d => fi(d, 0.30)));
  const dur = Math.max(1.2, E(39) - S(39) - 0.9);
  for (let k = 0; k < 12; k++) {
    await until(S(39) + 0.4 + k * dur / 11);
    await play(fo(dots[k], 0.25));
  }

  // 40 — Check together: the total.
  await until(S(40));
  await play(fo(ytCard, 0.30));
  await graphNote('BUDGET RULE PASSES', '55 + 45 = 100', GREEN, 'check');

  // 41 — The limit fails.
  await until(S(41));
  await graphNote('EXPOSURE LIMIT FAILS', '45 > 40', RED, 'cross');

  // 42 — Not feasible: above the green line.
  await until(S(42));
  const marker55 = pointMarker(55, 45, RED, '(55,45)', [-0.75, 0.32], true);
  await play(fi(marker55, 0.45));
  graphObjects.push(marker55);
  await graphNote('NOT FEASIBLE', '(55,45): above the green line', RED);

  // 43 — In the same way, (50,50).
  await until(S(43));
  await play(fo(marker55, 0.30));
  drop(marker55);
  const forbidden50 = pointMarker(50, 50, RED, '(50,50)', [-0.72, 0.38], true);
  await play(fi(forbidden50, 0.45));
  graphObjects.push(forbidden50);
  await graphNote('NOT FEASIBLE', '(50,50): 50 > 40', RED, 'cross');

  // 44 — Two green dots: (70,30) and (60,40).
  await until(S(44));
  const allowed70 = pointMarker(70, 30, GREEN, '(70,30)', [-0.76, -0.48]);
  await play(fi(allowed70, 0.40));
  graphObjects.push(allowed70);
  await play(new M.Indicate(endpoint60, { color: GREEN, runTime: 0.60 }));
  await graphNote('FEASIBLE', '(70,30) and (60,40)', GREEN, 'check');

  // 45 — Recap: the green line and its two ends.
  await until(S(45));
  await play(fo(forbidden50, 0.30));
  drop(forbidden50);
  await graphNote('FEASIBLE SPLITS', '(100,0) to (60,40)', GREEN);
  await play(
    new M.Indicate(feasible, { color: GREEN, runTime: 0.80 }),
    new M.Indicate(endpoint100, { color: GREEN, runTime: 0.80 }),
    new M.Indicate(endpoint60, { color: GREEN, runTime: 0.80 })
  );

  // 46 — Lead to the next step.
  await until(S(46));
  await graphNote('NEXT', 'How much could each split earn?', GOLD);

  // Complete cleanup before the next lesson scene.
  await until(Math.max(S(46) + 1.2, E(46) - 0.55));
  await play(fo(new M.VGroup(...graphObjects, graphInfo), 0.50));
}
