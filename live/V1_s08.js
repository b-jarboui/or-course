// STEP 08
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Understand the Linear Rule
  // Responsive conversion of the supplied Python visual design.
  // The closing planner is an animated UI preview, not an actual app.
  // Final browser render and narration timing QA require the project engine.

  const X = C.cyan;
  const Y = C.pink || '#f472b6';
  const AMBER = C.amber;
  const GREEN = C.green;
  const VIOLET = C.violet;
  const INK = C.ink;
  const MUTED = C.muted;
  const GRID = C.grid || '#34425d';
  const CARD = C.card || '#10182e';
  const BG = C.bg || '#0b1020';
  const CORAL = '#fb7185';

  const pos = (x, y) => [x, y, 0];
  const add = (p, x, y) => pos(p[0] + x, p[1] + y);
  const G = (...objects) => new M.VGroup(...objects);

  const rt = (i, cap = 1.1, share = 1) =>
    Math.max(0.05, Math.min(cap, (E(i) - S(i) - 0.15) * share));

  const fi = (m, t = 0.65) => new M.FadeIn(m, { runTime: t });
  const fo = (m, t = 0.45) => new M.FadeOut(m, { runTime: t });
  const cr = (m, t = 0.8) => new M.Create(m, { runTime: t });

  // Text layout is done leaf by leaf. A VGroup of fresh text reports a stale
  // centre in the browser, so VGroup.moveTo / scale moved rows twice
  // (browser check 2026-12-09: objective over the title, margin below captions).
  const partsOf = m => m.__parts || [{ leaf: m, dx: 0, dy: 0 }];
  const widthOf = m => (m.__parts ? m.__w : m.getWidth());

  function scaleItem(m, k) {
    partsOf(m).forEach(q => { q.leaf.scale(k); q.dx *= k; q.dy *= k; });
    if (m.__parts) m.__w *= k;
    return m;
  }

  function placeItem(m, x, y) {
    partsOf(m).forEach(q => q.leaf.moveTo(pos(x + q.dx, y + q.dy)));
    return m;
  }

  function flatGroup(parts, width) {
    const g = G(...parts.map(q => q.leaf));
    g.__parts = parts;
    g.__w = width;
    return g;
  }

  function fit(m, width) {
    const w = widthOf(m);
    if (w > width && w > 0) scaleItem(m, width / w);
    return m;
  }

  function text(s, size, color, center, width = Infinity, mono = false) {
    const m = fit(T(s, size, color, mono), width);
    m.moveTo(center);
    return m;
  }

  function left(m, x, y) {
    return placeItem(m, x + widthOf(m) / 2, y);
  }

  function right(m, x, y) {
    return placeItem(m, x - widthOf(m) / 2, y);
  }

  function row(items, center, gap = 0.09, maxWidth = Infinity) {
    let width =
      items.reduce((sum, m) => sum + widthOf(m), 0) +
      gap * Math.max(0, items.length - 1);

    if (width > maxWidth && width > 0) {
      const k = maxWidth / width;
      items.forEach(m => scaleItem(m, k));
      gap *= k;
      width = maxWidth;
    }

    let cursor = -width / 2;
    const parts = [];

    items.forEach(m => {
      const w = widthOf(m);
      partsOf(m).forEach(q =>
        parts.push({ leaf: q.leaf, dx: cursor + w / 2 + q.dx, dy: q.dy })
      );
      cursor += w + gap;
    });

    return placeItem(flatGroup(parts, width), center[0], center[1]);
  }

  function expr(s, size = 30, color = INK, coefficientColor = null) {
    const tokens = s.match(/[xy]|\d+|[^xy\d\s]+|\s+/g) || [];
    const parts = [];
    let cursor = 0;

    for (const token of tokens) {
      if (/^\s+$/.test(token)) {
        cursor += 0.09 * token.length * size / 30;
        continue;
      }

      let c = color;

      if (token === 'x') c = X;
      else if (token === 'y') c = Y;
      else if (coefficientColor && /^\d+$/.test(token)) {
        c = coefficientColor;
      }

      const m = T(token, size, c, true);
      const w = m.getWidth();

      parts.push({ leaf: m, dx: cursor + w / 2, dy: 0 });
      cursor += w + 0.016;
    }

    const width = Math.max(0, cursor - 0.016);
    parts.forEach(q => { q.dx -= width / 2; });
    return placeItem(flatGroup(parts, width), 0, 0);
  }

  function line(a, b, color = GRID, strokeWidth = 2) {
    return new M.Line({
      start: a,
      end: b,
      color,
      strokeWidth
    });
  }

  function dashed(a, b, color = MUTED, strokeWidth = 2) {
    return new M.DashedLine({
      start: a,
      end: b,
      color,
      strokeWidth,
      dashLength: 0.09
    });
  }

  function arrow(a, b, color, strokeWidth = 3, tip = 0.12) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const length = Math.hypot(dx, dy) || 1;

    const ux = dx / length;
    const uy = dy / length;
    const h = Math.min(tip, length * 0.35);
    const base = pos(b[0] - ux * h, b[1] - uy * h);

    return G(
      line(a, b, color, strokeWidth),
      line(
        b,
        add(base, -uy * h * 0.46, ux * h * 0.46),
        color, strokeWidth
      ),
      line(
        b,
        add(base, uy * h * 0.46, -ux * h * 0.46),
        color, strokeWidth
      )
    );
  }

  function panel(w, h, center, color = GRID, opacity = 0.97) {
    const m = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.20,
      color,
      strokeWidth: 1.8
    });

    m.setFill(CARD, opacity);
    m.moveTo(center);
    return m;
  }

  function tag(s, color, center, size = 17, maxWidth = Infinity) {
    const m = fit(pill(s, color, size), maxWidth);
    m.moveTo(center);
    return m;
  }

  function glowParts(point, color, radius = 0.09) {
    const outer = new M.Dot({
      point,
      radius: radius * 2.65,
      color
    });
    outer.setFill(color, 0.07);

    const inner = new M.Dot({
      point,
      radius: radius * 1.65,
      color
    });
    inner.setFill(color, 0.19);

    const core = new M.Dot({
      point,
      radius,
      color
    });
    core.setFill(color, 1);

    return [outer, inner, core];
  }

  function glow(point, color, radius = 0.09) {
    return G(...glowParts(point, color, radius));
  }

  // Manage only objects that are independently added to the stage.
  const live = new Set();

  async function enter(objects, duration = 0.7, lag = 0) {
    if (!objects.length) return;

    const animations = objects.map(m => fi(m, duration));

    if (lag > 0 && objects.length > 1) {
      await play(
        new M.LaggedStart(animations, {
          lagRatio: lag,
          runTime: duration
        })
      );
    } else {
      await play(...animations);
    }

    objects.forEach(m => live.add(m));
  }

  async function leave(objects, duration = 0.45) {
    const visible = objects.filter(m => live.has(m));
    if (!visible.length) return;

    await play(...visible.map(m => fo(m, duration)));
    visible.forEach(m => live.delete(m));
  }

  async function replace(oldObject, newObject, duration = 0.65) {
    await leave([oldObject], duration * 0.35);
    await enter([newObject], duration * 0.65);
    return newObject;
  }

  async function clear(duration = 0.55) {
    await leave([...live], duration);
  }

  // Teacher beat: a calm pulse on items that are already on screen.
  async function calm(i, targets, color = GREEN, cap = 1.1) {
    await until(S(i));
    const list = targets.filter(Boolean);
    if (!list.length) return;
    const t = Math.max(0.3, Math.min(cap, (E(i) - S(i)) * 0.6));
    await play(new M.LaggedStart(
      list.map(o => new M.Indicate(o, { color, scaleFactor: 1.06 })),
      { lagRatio: 0.2, runTime: t }
    ));
  }

  // ============================================================
  // PART 1 — CONSTANT MARGIN PER ADDITIONAL TRAY
  // ============================================================

  const ORIGIN = P ? pos(-2.83, -0.75) : pos(-5.87, -1.98);

  const SX = P ? 1.62 : 1.91;
  const SY = P ? 0.53 : 0.365;

  const p = (x, y) => add(ORIGIN, SX * x, SY * y);

  const FC = P ? pos(0, -3.33) : pos(4.13, 0.03);
  const FCW = P ? 6.65 : 4.75;
  const FCH = P ? 2.48 : 2.48;

  function formulaCard(heading, formula, subtitle, color = X, size = 32) {
    const background = panel(FCW, FCH, FC, color);

    const title = text(
      heading, 20, color,
      add(FC, 0, 0.86),
      FCW - 0.55
    );

    const equation = fit(expr(formula, size), FCW - 0.62);
    placeItem(equation, ...add(FC, 0, 0.12));

    const sub = text(
      subtitle, 20, MUTED,
      add(FC, 0, -0.66),
      FCW - 0.60
    );

    return G(background, title, equation, sub);
  }

  // ------------------------------------------------------------
  // Graph, axes, tick marks and units.
  // ------------------------------------------------------------

  const grid = [];

  for (let x = 1; x <= 3; x++) {
    grid.push(line(p(x, 0), p(x, 9.5), GRID, 1.1));
  }

  for (let y = 1; y <= 9; y++) {
    grid.push(
      line(
        p(0, y),
        p(3.62, y),
        GRID,
        y % 3 === 0 ? 1.5 : 0.65
      )
    );
  }

  const axisX = arrow(
    ORIGIN, p(3.65, 0),
    X, 3.2, 0.14
  );

  // This vertical axis measures margin, not the decision variable y.
  // It remains neutral rather than pink.
  const axisY = arrow(
    ORIGIN, p(0, 9.65),
    MUTED, 3.2, 0.14
  );

  const ticks = [];

  for (let x = 1; x <= 3; x++) {
    ticks.push(
      line(add(p(x, 0), 0, -0.055), add(p(x, 0), 0, 0.055), X, 2),

      text(
        String(x), 21, X,
        add(p(x, 0), 0, -0.25),
        0.4, true
      )
    );
  }

  for (const y of [3, 6, 9]) {
    ticks.push(
      line(add(p(0, y), -0.055, 0), add(p(0, y), 0.055, 0), MUTED, 2),

      text(
        String(y), 21, INK,
        add(p(0, y), -0.26, 0),
        0.35, true
      )
    );
  }

  const zero = text('0', 19, MUTED, add(ORIGIN, -0.22, -0.24), 0.3, true);

  const xLabel = text(
    'Standard trays per day (x)',
    23, X,
    add(ORIGIN, SX * 1.72, -0.65),
    SX * 3.55
  );

  const yLabel = text(
    'Margin (coins per day)',
    23, INK,
    add(ORIGIN, SX * 1.72, SY * 9.65 + 0.43),
    SX * 3.55
  );

  const axes = G(...grid, axisX, axisY, ...ticks, zero, xLabel, yLabel);

  function point(x, y, color = X, offset = [-0.34, 0.29]) {
    const center = p(x, y);

    return {
      dots: glowParts(center, color, 0.092),

      label: text(
        `(${x}, ${y})`,
        20, color,
        add(center, offset[0], offset[1]),
        1.05, true
      )
    };
  }

  function segment(x1, y1, x2, y2, color = X) {
    return line(p(x1, y1), p(x2, y2), color, 4.5);
  }

  function increase(x, low, high, amount, color = GREEN) {
    const measureX = x + 0.14;

    const guide = dashed(
      p(x - 1, low),
      p(measureX, low),
      MUTED, 1.15
    );

    const vertical = arrow(
      add(p(measureX, low), 0, 0.04),
      add(p(measureX, high), 0, -0.04),
      color, 2.5, 0.12
    );

    const topTick = line(
      p(x, high),
      p(measureX, high),
      color, 1.5
    );

    const middle = p(measureX, (low + high) / 2);
    const lx = middle[0] + (P ? 0.28 : 0.32);

    const label = G(
      text(`+${amount}`, 23, color, pos(lx, middle[1] + 0.11), 0.55, true),
      text('coins', 15, color, pos(lx, middle[1] - 0.13), 0.60)
    );

    return {
      group: G(guide, vertical, topTick, label),
      label
    };
  }

  const points = [
    point(0, 0, X, [0.37, 0.25]),
    point(1, 3),
    point(2, 6),
    point(3, 9)
  ];

  const segments = [
    segment(0, 0, 1, 3),
    segment(1, 3, 2, 6),
    segment(2, 6, 3, 9)
  ];

  const rises = [
    increase(1, 0, 3, 3),
    increase(2, 3, 6, 3),
    increase(3, 6, 9, 3)
  ];

  async function revealPoint(k, duration) {
    const objects = [
      ...points[k].dots,
      points[k].label,
      rises[k - 1].group
    ];

    await play(
      cr(segments[k - 1], duration),
      ...objects.map(m => fi(m, duration))
    );

    [segments[k - 1], ...objects].forEach(m => live.add(m));
  }

  // ------------------------------------------------------------
  // 0. Introduce the margin graph.
  // ------------------------------------------------------------

  let card = formulaCard(
    'STANDARD TRAYS',
    'Margin = 3x',
    'Coins per day',
    X, 32
  );

  await until(S(0));

  await enter(
    [axes, ...points[0].dots, points[0].label, card],
    rt(0, 1.6),
    0.06
  );

  // ------------------------------------------------------------
  // 1. Each additional standard tray contributes three coins.
  // ------------------------------------------------------------

  await until(S(1));

  card = await replace(
    card,
    formulaCard(
      'CONSTANT MARGIN',
      '+3 coins',
      'For every extra standard tray',
      X, 39
    ),
    rt(1, 0.95)
  );

  // ------------------------------------------------------------
  // 2. One tray gives 3 coins; two trays give 6 coins.
  // ------------------------------------------------------------

  await until(S(2));

  {
    const duration = rt(2, 2.9);

    const oneCard = formulaCard(
      'ONE STANDARD TRAY',
      '3 coins',
      'Daily margin',
      X, 38
    );

    await leave([card], duration * 0.08);

    await enter([oneCard], duration * 0.14);
    await revealPoint(1, duration * 0.22);

    await until(S(2) + (E(2) - S(2)) * 0.50);

    const twoCard = formulaCard(
      'TWO STANDARD TRAYS',
      '3 + 3 = 6',
      'Coins per day',
      X, 34
    );

    await leave([oneCard], duration * 0.08);
    await enter([twoCard], duration * 0.14);
    await revealPoint(2, duration * 0.24);

    card = twoCard;
  }

  // ------------------------------------------------------------
  // 3. Three standard trays give 9 coins.
  // ------------------------------------------------------------

  await until(S(3));

  {
    const duration = rt(3, 1.5);

    card = await replace(
      card,
      formulaCard(
        'THREE STANDARD TRAYS',
        '3 + 3 + 3 = 9',
        'Coins per day',
        X, 32
      ),
      duration * 0.44
    );

    await revealPoint(3, duration * 0.56);
  }

  // ------------------------------------------------------------
  // 4. Emphasise the straight line.
  // ------------------------------------------------------------

  await until(S(4));

  {
    const duration = rt(4, 1.4);

    card = await replace(
      card,
      formulaCard(
        'LINEAR RELATIONSHIP',
        'Same increase',
        'A straight line',
        GREEN, 31
      ),
      duration * 0.42
    );

    const sweep = line(p(0, 0), p(3, 9), X, 7.5);

    await play(cr(sweep, duration * 0.38));
    live.add(sweep);

    await leave([sweep], duration * 0.20);
  }

  // "Each step to the right adds the same three coins."
  await calm(5, [points[1].label, points[2].label, points[3].label], X);
  // "That straight line is where the word linear comes from."
  await calm(6, [card], GREEN);

  // ============================================================
  // PART 2 — A DISCOUNT CHANGES THE THIRD TRAY'S MARGIN
  // ============================================================

  const discountTag = tag(
    'DISCOUNT',
    AMBER,
    add(FC, 0, P ? -1.68 : 1.76),
    18,
    FCW - 0.5
  );

  // ------------------------------------------------------------
  // 5. Introduce the discount.
  // ------------------------------------------------------------

  await until(S(7));

  {
    const duration = rt(7, 1.1);

    card = await replace(
      card,
      formulaCard(
        'DISCOUNT ON THIRD TRAY',
        '+2 coins',
        'Instead of +3 coins',
        AMBER, 38
      ),
      duration * 0.70
    );

    await enter([discountTag], duration * 0.30);
  }

  // ------------------------------------------------------------
  // 6. Smoothly move the third point from (3, 9) to (3, 8).
  // Retain the old prediction as a dashed violet reference.
  // ------------------------------------------------------------

  const actualSegment = segment(2, 6, 3, 8, X);

  const predictedSegment = dashed(
    p(2, 6), p(3, 9),
    VIOLET, 3
  );

  const predictedDot = new M.Circle({
    radius: 0.077,
    color: VIOLET,
    strokeWidth: 2
  });
  predictedDot.setFill(BG, 1);
  predictedDot.moveTo(p(3, 9));

  const actualPoint = point(3, 8, X, [-0.12, -0.32]);
  const actualRise = increase(3, 6, 8, 2, AMBER);

  await until(S(8));

  {
    const duration = rt(8, 1.85);

    await leave(
      [rises[2].group, points[3].label, card, discountTag],
      duration * 0.23
    );

    await play(
      new M.Transform(
        segments[2],
        actualSegment,
        { runTime: duration * 0.48 }
      ),

      ...points[3].dots.map(
        (dot, j) => new M.Transform(
          dot,
          actualPoint.dots[j],
          { runTime: duration * 0.48 }
        )
      ),

      fi(predictedSegment, duration * 0.48),
      fi(predictedDot, duration * 0.48)
    );

    live.add(predictedSegment);
    live.add(predictedDot);

    card = formulaCard(
      'ACTUAL MARGIN',
      '3 + 3 + 2 = 8',
      'Coins per day',
      AMBER, 32
    );

    await enter(
      [actualPoint.label, actualRise.group, card],
      duration * 0.29
    );
  }

  // ------------------------------------------------------------
  // 7. Compare the actual margin with the old prediction.
  // ------------------------------------------------------------

  const comparisonCenter = P ? pos(0, -3.55) : pos(4.13, -0.02);

  const comparisonBg = panel(
    FCW, 3.16,
    comparisonCenter,
    VIOLET
  );

  const comparison = G(
    comparisonBg,

    text(
      'ACTUAL', 19, AMBER,
      add(comparisonCenter, 0, 1.13),
      FCW - 0.50
    ),

    text(
      '3 + 3 + 2 = 8', 32, AMBER,
      add(comparisonCenter, 0, 0.65),
      FCW - 0.60, true
    ),

    line(
      add(comparisonCenter, -FCW / 2 + 0.36, 0.20),
      add(comparisonCenter, FCW / 2 - 0.36, 0.20),
      GRID, 1.5
    ),

    text(
      'OLD LINEAR RULE', 19, VIOLET,
      add(comparisonCenter, 0, -0.16),
      FCW - 0.50
    ),

    text(
      '3 × 3 = 9', 34, VIOLET,
      add(comparisonCenter, 0, -0.66),
      FCW - 0.60, true
    ),

    text(
      'The prediction is no longer correct',
      18, MUTED,
      add(comparisonCenter, 0, -1.18),
      FCW - 0.50
    )
  );

  const predictedLabel = text(
    '(3, 9)', 19, VIOLET,
    add(p(3, 9), -0.30, 0.28),
    1.0, true
  );

  const gapX = p(3, 9)[0] + 0.21;
  const gapBottom = pos(gapX, p(3, 8)[1] + 0.025);
  const gapTop = pos(gapX, p(3, 9)[1] - 0.025);
  const gapMiddle = pos(gapX, (gapBottom[1] + gapTop[1]) / 2);

  const difference = G(
    arrow(gapMiddle, gapTop, VIOLET, 2.2, 0.07),
    arrow(gapMiddle, gapBottom, VIOLET, 2.2, 0.07)
  );

  await until(S(9));

  {
    const duration = rt(9, 1.25);

    card = await replace(card, comparison, duration * 0.65);

    await enter(
      [predictedLabel, difference],
      duration * 0.35
    );
  }

  // "See the gap at three trays."
  await calm(10, [difference, predictedLabel], VIOLET);

  // ------------------------------------------------------------
  // 8. The increase is no longer constant.
  // ------------------------------------------------------------

  const conclusion = tag(
    'THE INCREASE IS NO LONGER CONSTANT',
    AMBER,
    P ? pos(0, -5.58) : pos(4.13, -2.17),
    P ? 19 : 17,
    P ? FW - 0.95 : 5.05
  );

  await until(S(11));

  {
    const duration = rt(11, 1.15);

    await play(
      fi(conclusion, duration),
      new M.Indicate(actualRise.group, {
        color: AMBER,
        runTime: duration
      })
    );

    live.add(conclusion);
  }

  // ============================================================
  // PART 3 — WHAT MAKES AN EXPRESSION LINEAR?
  // ============================================================

  const RC = P ? pos(0, 0.25) : pos(0, -0.20);
  const RW = P ? 6.90 : 10.80;
  const RH = P ? 7.20 : 4.24;

  const ruleBg = panel(RW, RH, RC, X);

  const ruleHeading = text(
    'A LINEAR EXPRESSION',
    24, MUTED,
    add(RC, 0, P ? 2.96 : 1.67),
    RW - 0.60
  );

  function bigEquation(size, center, maxWidth) {
    return row([
      row([
        T('3', size, AMBER, true),
        T('x', size, X, true)
      ], pos(0, 0), 0.035),

      T('+', size * 0.70, INK, true),

      row([
        T('2', size, AMBER, true),
        T('y', size, Y, true)
      ], pos(0, 0), 0.035)
    ], center, P ? 0.32 : 0.55, maxWidth);
  }

  let equation = bigEquation(
    P ? 76 : 88,
    add(RC, 0, P ? 1.83 : 0.69),
    RW - 0.85
  );

  const fixedCenter = P
    ? add(RC, 0, 0.16)
    : add(RC, -2.63, -0.48);

  const variableCenter = P
    ? add(RC, 0, -1.42)
    : add(RC, 2.63, -0.48);

  const fixedTag = tag(
    'FIXED COEFFICIENTS',
    AMBER,
    fixedCenter,
    19,
    P ? 5.65 : 4.60
  );

  const variableTag = tag(
    'DECISION VARIABLES',
    X,
    variableCenter,
    19,
    P ? 5.65 : 4.60
  );

  const coefficientSamples = row(
    [T('3', 34, AMBER, true), T('2', 34, AMBER, true)],
    add(fixedCenter, 0, -0.59),
    0.42
  );

  const variableSamples = row(
    [T('x', 34, X, true), T('y', 34, Y, true)],
    add(variableCenter, 0, -0.59),
    0.42
  );

  const ruleCaption = text(
    'Multiply by fixed numbers, then add',
    P ? 23 : 25,
    INK,
    add(RC, 0, P ? -2.91 : -1.69),
    RW - 0.65
  );

  // ------------------------------------------------------------
  // 9. Fixed coefficients multiplied by decision variables.
  // ------------------------------------------------------------

  await until(S(12));

  {
    const duration = rt(12, 2.25);

    await clear(duration * 0.26);

    await enter(
      [ruleBg, ruleHeading, equation],
      duration * 0.30,
      0.11
    );

    await enter(
      [
        fixedTag, coefficientSamples,
        variableTag, variableSamples,
        ruleCaption
      ],
      duration * 0.44,
      0.12
    );
  }

  // ------------------------------------------------------------
  // 10. Nonlinear expressions: x × y and x².
  // ------------------------------------------------------------

  function forbidden(expression, caption, center) {
    const w = P ? 5.85 : 3.95;
    const h = 1.52;

    const bg = panel(w, h, center, CORAL);

    const formula = fit(expr(expression, 40), w - 0.75);
    placeItem(formula, ...add(center, 0, 0.20));

    const label = text(
      caption, 19, MUTED,
      add(center, 0, -0.40),
      w - 0.45
    );

    const crossCenter = add(center, w / 2 - 0.29, 0.46);

    const cross = G(
      line(
        add(crossCenter, -0.075, 0.075),
        add(crossCenter, 0.075, -0.075),
        CORAL, 3.5
      ),

      line(
        add(crossCenter, 0.075, 0.075),
        add(crossCenter, -0.075, -0.075),
        CORAL, 3.5
      )
    );

    return G(bg, formula, label, cross);
  }

  const badProduct = forbidden(
    'x × y',
    'Variables multiplied together',
    P ? add(RC, 0, 0.12) : add(RC, -2.24, -0.62)
  );

  const badSquare = forbidden(
    'x²',
    'A squared variable',
    P ? add(RC, 0, -1.64) : add(RC, 2.24, -0.62)
  );

  const badHeading = tag(
    'NOT LINEAR',
    CORAL,
    add(RC, 0, P ? -2.91 : -1.79),
    18,
    RW - 0.60
  );

  await until(S(13));

  {
    const duration = rt(13, 1.9);

    await leave(
      [
        fixedTag, coefficientSamples,
        variableTag, variableSamples,
        ruleCaption
      ],
      duration * 0.22
    );

    const compactEquation = bigEquation(
      P ? 54 : 51,
      add(RC, 0, P ? 1.91 : 1.02),
      RW - 0.90
    );

    equation = await replace(
      equation,
      compactEquation,
      duration * 0.28
    );

    await enter(
      [badProduct, badSquare, badHeading],
      duration * 0.50,
      0.15
    );
  }

  // Self-check: is 3x + 2y linear? Yes.
  await calm(14, [equation], AMBER);
  await calm(15, [equation], GREEN);

  // ============================================================
  // PART 4 — RETURN TO THE COMPLETE BAKERY LINEAR PROGRAM
  // ============================================================

  function makeCompleteModel() {
    const center = P ? pos(0, 0.85) : pos(0, -0.17);
    const w = P ? 6.90 : 12.00;
    const h = P ? 8.10 : 4.48;

    const l = center[0] - w / 2 + 0.37;
    const r = center[0] + w / 2 - 0.37;
    const top = center[1] + h / 2;

    const background = panel(w, h, center);

    const header = text(
      'BAKERY  /  LINEAR PROGRAM',
      23, MUTED,
      pos(center[0], top - 0.38),
      w - 0.68
    );

    const constraintData = [
      ['x + y ≤ 5', 'Mixer', AMBER],
      ['x ≤ 4', 'Standard stock', X],
      ['y ≤ 3', 'Rich stock', Y],
      ['x ≥ 0', 'Nonnegative', X],
      ['y ≥ 0', 'Nonnegative', Y]
    ];

    let variableTitleY;
    let xDefinitionY;
    let yDefinitionY;
    let objectiveTitleY;
    let objectiveY;
    let unitsY;
    let constraintsLeft;
    let constraintsTitleY;
    let firstRowY;
    let separator;

    if (P) {
      variableTitleY = top - 1.05;
      xDefinitionY = top - 1.62;
      yDefinitionY = top - 2.19;

      objectiveTitleY = top - 2.87;
      objectiveY = top - 3.43;
      unitsY = top - 3.88;

      separator = line(
        pos(l, top - 4.22),
        pos(r, top - 4.22),
        GRID, 1.6
      );

      constraintsLeft = l;
      constraintsTitleY = top - 4.65;
      firstRowY = top - 5.28;
    } else {
      variableTitleY = 0.99;
      xDefinitionY = 0.37;
      yDefinitionY = -0.20;

      objectiveTitleY = -0.83;
      objectiveY = -1.39;
      unitsY = -1.80;

      separator = line(
        pos(0.27, 1.32),
        pos(0.27, -1.77),
        GRID, 1.6
      );

      constraintsLeft = 0.79;
      constraintsTitleY = 1.05;
      firstRowY = 0.44;
    }

    const leftWidth = P ? w - 0.8 : 5.20;

    const variablesHeader = left(
      fit(T('Decision variables', 26, INK), leftWidth),
      l, variableTitleY
    );

    const xDefinition = left(
      row(
        [
          T('x', 33, X, true),
          T('Standard trays per day', 23, X)
        ],
        pos(0, 0), 0.23, leftWidth
      ),
      l, xDefinitionY
    );

    const yDefinition = left(
      row(
        [
          T('y', 33, Y, true),
          T('Rich trays per day', 23, Y)
        ],
        pos(0, 0), 0.23, leftWidth
      ),
      l, yDefinitionY
    );

    const objectiveHeader = left(
      fit(T('Linear objective', 26, INK), leftWidth),
      l, objectiveTitleY
    );

    const objective = left(
      row(
        [
          T('Maximize', 25, AMBER),
          expr('3x + 2y', 35)
        ],
        pos(0, 0), 0.25, leftWidth
      ),
      l, objectiveY
    );

    const units = left(
      T('Coins per day', 18, MUTED),
      l, unitsY
    );

    const constraintsHeader = left(
      fit(T('Linear constraints', 26, INK), r - constraintsLeft),
      constraintsLeft, constraintsTitleY
    );

    const rows = constraintData.map(([formula, description, color], j) => {
      const yy = firstRowY - j * (P ? 0.53 : 0.54);

      const mark = new M.RoundedRectangle({
        width: 0.06,
        height: 0.30,
        cornerRadius: 0.025,
        color,
        strokeWidth: 0
      });
      mark.setFill(color, 1);
      mark.moveTo(pos(constraintsLeft + 0.03, yy));

      const equation = left(
        fit(expr(formula, 26), (r - constraintsLeft) * 0.48),
        constraintsLeft + 0.20,
        yy
      );

      const descriptionText = right(
        fit(T(description, 21, MUTED), (r - constraintsLeft) * 0.42),
        r,
        yy
      );

      return G(mark, equation, descriptionText);
    });

    return G(
      background, header, separator,
      variablesHeader, xDefinition, yDefinition,
      objectiveHeader, objective, units,
      constraintsHeader, ...rows
    );
  }

  const model = makeCompleteModel();

  // ------------------------------------------------------------
  // 11. Linear objective and linear constraints.
  // ------------------------------------------------------------

  await until(S(16));

  {
    const duration = rt(16, 2.1);

    await clear(duration * 0.32);
    await enter([model], duration * 0.68);
  }

  // Recap of the whole lesson, on the complete model.
  await calm(17, [model.submobjects[1]], INK);
  await calm(18, [model.submobjects[4], model.submobjects[5]], X);
  await calm(19, [model.submobjects[7]], AMBER);
  await calm(20, model.submobjects.slice(10), GREEN);

  // ------------------------------------------------------------
  // 12. Building the model versus solving the model.
  // ------------------------------------------------------------

  let building;
  let solving;
  let connector;

  if (P) {
    building = tag(
      'BUILD: DESCRIBE THE PROBLEM',
      X, pos(0, -3.85),
      19, FW - 0.80
    );

    connector = arrow(
      pos(0, -4.18),
      pos(0, -4.60),
      MUTED, 2.7, 0.12
    );

    solving = tag(
      'SOLVE: FIND THE BEST FEASIBLE DECISION',
      GREEN, pos(0, -5.02),
      18, FW - 0.80
    );
  } else {
    building = tag(
      'BUILD: DESCRIBE THE PROBLEM',
      X, pos(-3.25, -2.75),
      17, 5.10
    );

    connector = arrow(
      pos(-0.37, -2.75),
      pos(0.37, -2.75),
      MUTED, 2.7, 0.13
    );

    solving = tag(
      'SOLVE: FIND THE BEST FEASIBLE DECISION',
      GREEN, pos(3.46, -2.75),
      17, 5.80
    );
  }

  await until(S(21));

  await enter(
    [building, connector, solving],
    rt(21, 1.4),
    0.25
  );

  // ============================================================
  // PART 5 — ANIMATED BAKERY APPLICATION PREVIEW
  // ============================================================

  const APP = P ? pos(0, 0.15) : pos(0, -0.18);
  const AW = P ? 6.90 : 12.55;
  const AH = P ? 9.70 : 4.49;

  const AL = APP[0] - AW / 2 + 0.36;
  const AR = APP[0] + AW / 2 - 0.36;
  const AT = APP[1] + AH / 2;

  const appBg = panel(AW, AH, APP);

  const appTitle = left(
    fit(T('Bakery planner', P ? 32 : 30, INK), P ? 3.75 : 6),
    AL,
    AT - 0.43
  );

  const appTag = tag(
    'APPLICATION PREVIEW',
    MUTED,
    P ? pos(APP[0], AT - 0.98) : pos(4.70, AT - 0.43),
    14,
    P ? 4.0 : 3.0
  );

  const appSeparator = line(
    pos(AL, AT - (P ? 1.32 : 0.81)),
    pos(AR, AT - (P ? 1.32 : 0.81)),
    GRID, 1.5
  );

  const SL = P ? AL + 0.16 : -5.65;
  const SR = P ? AR - 0.22 : -1.16;

  const sliderXY = P ? AT - 2.00 : 0.46;
  const sliderYY = P ? AT - 3.25 : -0.71;

  function makeSlider(symbol, name, yy, maximum, color) {
    const heading = left(
      row(
        [T(symbol, 29, color, true), T(name, 23, INK)],
        pos(0, 0),
        0.20,
        SR - SL - 0.55
      ),
      SL - 0.09,
      yy + 0.32
    );

    const start = pos(SL, yy - 0.13);
    const end = pos(SR, yy - 0.13);

    const interpolate = v =>
      pos(SL + (SR - SL) * v / maximum, yy - 0.13);

    const track = line(start, end, GRID, 8.5);

    const marks = [];

    for (let k = 0; k <= maximum; k++) {
      const pt = interpolate(k);

      marks.push(
        line(
          add(pt, 0, -0.075),
          add(pt, 0, -0.145),
          MUTED, 1.5
        )
      );
    }

    const minLabel = text(
      '0', 17, MUTED,
      add(start, 0, -0.31),
      0.40, true
    );

    const maxLabel = text(
      String(maximum), 17, MUTED,
      add(end, 0, -0.31),
      0.40, true
    );

    const shell = G(heading, track, ...marks, minLabel, maxLabel);

    function state(value) {
      const endpoint = interpolate(value);

      const fill = line(
        start,
        value === 0 ? add(start, 0.001, 0) : endpoint,
        color,
        8.5
      );

      const handles = glowParts(endpoint, color, 0.10);

      const number = tag(
        String(value),
        color,
        pos(P ? SR - 0.06 : -0.95, yy + 0.32),
        22,
        0.75
      );

      return { fill, handles, number };
    }

    return { shell, state };
  }

  const xSlider = makeSlider('x', 'Standard trays', sliderXY, 4, X);
  const ySlider = makeSlider('y', 'Rich trays', sliderYY, 3, Y);

  const checkL = P ? AL + 0.10 : 0.18;
  const checkR = P ? AR - 0.60 : 5.27;
  const statusX = P ? AR - 0.13 : 5.68;

  const checkHeadingY = P ? AT - 4.42 : 0.97;
  const firstCheckY = P ? AT - 5.02 : 0.53;
  const checkSpacing = P ? 0.52 : 0.39;

  const checkFormulas = [
    'x + y ≤ 5',
    'x ≤ 4',
    'y ≤ 3',
    'x ≥ 0',
    'y ≥ 0'
  ];

  const split = P
    ? line(
        pos(AL, AT - 4.05),
        pos(AR, AT - 4.05),
        GRID, 1.5
      )
    : line(
        pos(-0.32, 1.06),
        pos(-0.32, -1.23),
        GRID, 1.5
      );

  const checksHeading = left(
    T('Constraint checks', 24, INK),
    checkL,
    checkHeadingY
  );

  const appConstraints = checkFormulas.map((formula, j) =>
    left(
      fit(expr(formula, P ? 25 : 22), 2.30),
      checkL,
      firstCheckY - j * checkSpacing
    )
  );

  function statusMark(center, passed) {
    const color = passed ? GREEN : CORAL;

    const circle = new M.Circle({
      radius: P ? 0.125 : 0.105,
      color,
      strokeWidth: 1.5
    });

    circle.setFill(color, 0.13);
    circle.moveTo(center);

    let strokes;

    if (passed) {
      strokes = [
        line(
          add(center, -0.055, 0),
          add(center, -0.015, -0.043),
          color, 2.7
        ),

        line(
          add(center, -0.015, -0.043),
          add(center, 0.065, 0.057),
          color, 2.7
        )
      ];
    } else {
      strokes = [
        line(
          add(center, -0.052, 0.052),
          add(center, 0.052, -0.052),
          color, 2.7
        ),

        line(
          add(center, 0.052, 0.052),
          add(center, -0.052, -0.052),
          color, 2.7
        )
      ];
    }

    return G(circle, ...strokes);
  }

  function makeLiveChecks(x, y) {
    const tests = [
      [x + y <= 5, `${x + y} ${x + y <= 5 ? '≤' : '>'} 5`],
      [x <= 4, `${x} ${x <= 4 ? '≤' : '>'} 4`],
      [y <= 3, `${y} ${y <= 3 ? '≤' : '>'} 3`],
      [x >= 0, `${x} ${x >= 0 ? '≥' : '<'} 0`],
      [y >= 0, `${y} ${y >= 0 ? '≥' : '<'} 0`]
    ];

    return G(...tests.map(([passed, calculation], j) => {
      const yy = firstCheckY - j * checkSpacing;

      const calc = right(
        fit(
          T(calculation, P ? 23 : 21, passed ? GREEN : CORAL, true),
          2.10
        ),
        checkR,
        yy
      );

      return G(calc, statusMark(pos(statusX, yy), passed));
    }));
  }

  const bottomSeparatorY = P ? AT - 7.57 : -1.38;

  const bottomSeparator = line(
    pos(AL, bottomSeparatorY),
    pos(AR, bottomSeparatorY),
    GRID, 1.5
  );

  const marginHeading = P
    ? text('Daily margin', 24, MUTED, pos(0, AT - 7.99), AW - 0.7)
    : left(T('Daily margin', 24, MUTED), AL + 0.10, -1.83);

  function makeMargin(x, y) {
    const margin = 3 * x + 2 * y;

    const feasible =
      x + y <= 5 &&
      x <= 4 &&
      y <= 3 &&
      x >= 0 &&
      y >= 0;

    const calculation = row([
      T('3 ×', 26, INK, true),
      T(String(x), 26, X, true),
      T('+ 2 ×', 26, INK, true),
      T(String(y), 26, Y, true),
      T('=', 26, INK, true)
    ], P ? pos(-1.30, AT - 8.58) : pos(-0.85, -1.83), 0.075, P ? 3.5 : 3.55);

    const result = text(
      `${margin} coins`,
      P ? 34 : 36,
      AMBER,
      P ? pos(1.96, AT - 8.58) : pos(2.38, -1.83),
      P ? 2.50 : 2.90,
      true
    );

    const status = tag(
      feasible ? 'FEASIBLE' : 'INFEASIBLE',
      feasible ? GREEN : CORAL,
      P ? pos(0, AT - 9.17) : pos(5.00, -1.83),
      16,
      P ? 3.1 : 1.95
    );

    return G(calculation, result, status);
  }

  const appShell = G(
    appBg, appTitle, appTag, appSeparator, split,
    xSlider.shell, ySlider.shell,
    checksHeading, ...appConstraints,
    bottomSeparator, marginHeading
  );

  // Initial state reproduces the decision tested in STEP 07.
  const xControl = xSlider.state(2);
  const yControl = ySlider.state(2);

  let liveChecks = makeLiveChecks(2, 2);
  let margin = makeMargin(2, 2);

  function stateObjects(state) {
    return [state.fill, ...state.handles, state.number];
  }

  // ------------------------------------------------------------
  // 13. Preview the planner and change (2, 2) to (3, 0).
  // Margin changes from 10 coins to 9 coins.
  // Both decisions satisfy all five constraints.
  // ------------------------------------------------------------

  await until(S(22));

  {
    const duration = rt(22, 1.65, 0.42);

    await clear(duration * 0.32);

    await enter(
      [
        appShell,
        ...stateObjects(xControl),
        ...stateObjects(yControl),
        liveChecks,
        margin
      ],
      duration * 0.68
    );
  }

  const nextX = xSlider.state(3);
  const nextY = ySlider.state(0);

  const nextChecks = makeLiveChecks(3, 0);
  const nextMargin = makeMargin(3, 0);

  const available = Math.max(0.25, S(23) - S(22));

  await until(S(22) + available * 0.46);

  {
    const duration = Math.max(0.10, Math.min(1.45, available * 0.42));

    // Remove stale numeric checks before the production controls move.
    await leave(
      [xControl.number, yControl.number, liveChecks, margin],
      duration * 0.22
    );

    // Transform the individual primitives rather than regrouping
    // already-visible slider components.
    await play(
      new M.Transform(
        xControl.fill, nextX.fill,
        { runTime: duration * 0.52 }
      ),

      new M.Transform(
        yControl.fill, nextY.fill,
        { runTime: duration * 0.52 }
      ),

      ...xControl.handles.map(
        (handle, j) => new M.Transform(
          handle, nextX.handles[j],
          { runTime: duration * 0.52 }
        )
      ),

      ...yControl.handles.map(
        (handle, j) => new M.Transform(
          handle, nextY.handles[j],
          { runTime: duration * 0.52 }
        )
      )
    );

    // The rich-tray slider has returned to zero.
    // Remove the tiny positive-length fill used for safe interpolation.
    await leave([yControl.fill], duration * 0.06);

    await enter(
      [nextX.number, nextY.number, nextChecks, nextMargin],
      duration * 0.20
    );

    liveChecks = nextChecks;
    margin = nextMargin;
  }

  // ------------------------------------------------------------
  // 14. Invite the viewer to practise in the actual application.
  // No invented website address, logo, QR code or external screenshot.
  // ------------------------------------------------------------

  const cta = tag(
    'TRY IT YOURSELF — LINK IN THE DESCRIPTION',
    X,
    P ? pos(0, -5.30) : pos(0, -2.76),
    P ? 19 : 21,
    FW - 0.90
  );

  await until(S(23));

  await enter([cta], rt(23, 1.05));

  // Fade out every remaining object, including transformed primitives.
  const endFade = Math.min(
    0.65,
    Math.max(0.10, (E(23) - S(23)) * 0.12)
  );

  await until(Math.max(S(23), E(23) - endFade));
  await clear(endFade);
}
