// STEP 04
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Both modules follow the supplied engine contract.
  // Browser rendering and narration timing have not been
  // tested against the owner's actual engine.js and audio.

  const X = C.cyan || '#45D9F5';
  const Y = '#FB923C'; // orange: the narration says orange
  const V = C.violet || '#AD91FF';
  const G = C.green || '#67E8AE';
  const R = '#FF6D82';
  const INK = C.ink || '#F1F5FF';
  const MUTED = C.muted || '#8997B3';
  const CARD = C.card || '#172338';

  // Match Step 03 exactly so the graph retains its identity.
  const O = P ? [-2.80, -1.65, 0] : [-5.95, -2.05, 0];
  const U = P ? 1.00 : 0.78;
  const N = 5.5;
  const BX = P ? 0 : 3.45;
  const BY = P ? -3.75 : 0.00;
  const BW = P ? 6.65 : 5.55;

  const p = (x, y) => [
    O[0] + x * U,
    O[1] + y * U,
    0
  ];

  const active = new Set();

  async function enter(...objects) {
    objects.forEach(o => active.add(o));

    await play(
      ...objects.map(o =>
        new M.FadeIn(o, { runTime: 0.60 })
      )
    );
  }

  async function leave(...objects) {
    const visible = objects.filter(o => o && active.has(o));
    if (!visible.length) return;

    await play(
      ...visible.map(o =>
        new M.FadeOut(o, { runTime: 0.30 })
      )
    );

    visible.forEach(o => active.delete(o));
  }

  function text(s, size, color, pos, maxWidth = Infinity, bold = false) {
    const t = T(s, size, color, bold);
    const w = t.getWidth();

    if (w > maxWidth) t.scale(maxWidth / w);
    t.moveTo(pos);

    return t;
  }

  function line(a, b, color, width = 2) {
    return new M.Line({
      start: a,
      end: b,
      color,
      strokeWidth: width
    });
  }

  function polygon(points, color, opacity) {
    const shape = new M.Polygon({
      vertices: points.map(([x, y]) => p(x, y)),
      color,
      strokeWidth: 0,
      fillOpacity: opacity
    });

    shape.setFill(color, opacity);
    return shape;
  }

  function circle(pos, radius, color, opacity = 1) {
    const d = new M.Dot({
      point: pos,
      radius,
      color
    });

    d.setFill(color, opacity);
    return d;
  }

  function mathRow(tokens, size, center, maxWidth) {
    const gap = 0.075;

    const parts = tokens.map(token => {
      const [s, c] = Array.isArray(token)
        ? token
        : [token, INK];

      return T(s, size, c, true);
    });

    const rawWidth =
      parts.reduce((sum, t) => sum + t.getWidth(), 0) +
      gap * (parts.length - 1);

    const scale = Math.min(1, maxWidth / rawWidth);
    let left = center[0] - rawWidth * scale / 2;

    parts.forEach(t => {
      t.scale(scale);
      const w = t.getWidth();

      t.moveTo([
        left + w / 2,
        center[1],
        0
      ]);

      left += w + gap * scale;
    });

    return new M.VGroup(...parts);
  }

  function axisTip(pos, direction, color) {
    const [x, y] = pos;
    const a = 0.13;
    const b = 0.075;

    const vertices = direction === 'right'
      ? [
          [x, y, 0],
          [x - a, y + b, 0],
          [x - a, y - b, 0]
        ]
      : [
          [x, y, 0],
          [x - b, y - a, 0],
          [x + b, y - a, 0]
        ];

    const tip = new M.Polygon({
      vertices,
      color,
      strokeWidth: 0
    });

    tip.setFill(color, 1);
    return tip;
  }

  // ─────────────────────────────────────────────
  // GRAPH
  // ─────────────────────────────────────────────

  const gridLines = [];

  for (let i = 1; i <= 5; i++) {
    gridLines.push(
      line(p(i, 0), p(i, N), '#34435B', 0.8),
      line(p(0, i), p(N, i), '#34435B', 0.8)
    );
  }

  const grid = new M.VGroup(...gridLines);

  const axesParts = [
    line(p(0, 0), p(N + 0.10, 0), X, 2.8),
    line(p(0, 0), p(0, N + 0.10), Y, 2.8),
    axisTip(p(N + 0.10, 0), 'right', X),
    axisTip(p(0, N + 0.10), 'up', Y)
  ];

  const xNumbers = {};
  const yNumbers = {};

  for (let i = 1; i <= 5; i++) {
    const a = p(i, 0);
    const b = p(0, i);

    xNumbers[i] = text(
      String(i), 20, X,
      [a[0], a[1] - 0.27, 0]
    );

    yNumbers[i] = text(
      String(i), 20, Y,
      [b[0] - 0.28, b[1], 0]
    );

    axesParts.push(
      line(
        [a[0], a[1] - 0.065, 0],
        [a[0], a[1] + 0.065, 0],
        X, 1.7
      ),
      line(
        [b[0] - 0.065, b[1], 0],
        [b[0] + 0.065, b[1], 0],
        Y, 1.7
      ),
      xNumbers[i],
      yNumbers[i]
    );
  }

  axesParts.push(
    text(
      '0', 20, MUTED,
      [O[0] - 0.22, O[1] - 0.25, 0]
    ),
    text(
      'x = Standard trays / day',
      P ? 21 : 20,
      X,
      [p(N / 2, 0)[0], O[1] - 0.65, 0],
      U * N + 0.3,
      true
    ),
    // y title beside the y axis (rotated): the title band stays empty
    (() => {
      const t = text('y = Rich trays / day', P ? 21 : 20, Y, [0, 0, 0], U * N - 0.2, true);
      t.rotate(Math.PI / 2);
      t.moveTo([O[0] - 0.68, O[1] + U * N / 2, 0]);
      return t;
    })()
  );

  const axes = new M.VGroup(...axesParts);

  const mixerShade = polygon(
    [[0, 0], [5, 0], [0, 5]],
    V,
    0.18
  );

  const mixerGlow = line(p(0, 5), p(5, 0), '#544372', 9);
  const mixerLine = line(p(0, 5), p(5, 0), V, 3.7);

  const mixerEqPos = p(1.92, 4.70);

  const mixerLabel = mathRow(
    [
      ['x', X],
      '+',
      ['y', Y],
      '=',
      ['5', V]
    ],
    23,
    mixerEqPos,
    2.10
  );

  const xBoundary = line(p(4, 0), p(4, N), X, 3.7);
  const yBoundary = line(p(0, 3), p(N, 3), Y, 3.7);

  const xLabelPos = p(4.77, 5.17);
  const yLabelPos = p(4.82, 3.38);

  function xEquation(inequality = false) {
    return mathRow(
      [
        ['x', X],
        [inequality ? '≤' : '=', X],
        ['4', X]
      ],
      22,
      xLabelPos,
      1.25
    );
  }

  function yEquation(inequality = false) {
    return mathRow(
      [
        ['y', Y],
        [inequality ? '≤' : '=', Y],
        ['3', Y]
      ],
      22,
      yLabelPos,
      1.20
    );
  }

  let xLabel = null;
  let yLabel = null;

  // Exact first-quadrant half-plane intersections.
  const xAllowed = polygon(
    [[0, 0], [4, 0], [4, N], [0, N]],
    X,
    0.085
  );

  const yAllowed = polygon(
    [[0, 0], [N, 0], [N, 3], [0, 3]],
    Y,
    0.085
  );

  // ─────────────────────────────────────────────
  // BEAUTIFUL INGREDIENT PORTIONS
  // ─────────────────────────────────────────────

  function doughPortion(pos, color, radius = 0.30) {
    const [x, y] = pos;

    const glow = circle(
      [x, y, 0],
      radius * 1.17,
      color,
      0.055
    );

    const shadow = circle(
      [x, y - radius * 0.12, 0],
      radius,
      '#08111E',
      0.85
    );

    const portion = new M.Circle({
      radius,
      color,
      strokeWidth: 1.6
    });

    portion.setFill(color, 0.62);
    portion.moveTo([x, y, 0]);

    const highlight = new M.Arc({
      radius: radius * 0.76,
      startAngle: Math.PI * 0.24,
      angle: Math.PI * 0.56,
      color: '#FFFFFF',
      strokeWidth: 1.6
    });

    highlight.moveTo([
      x,
      y + radius * 0.17,
      0
    ]);

    return new M.VGroup(
      glow,
      shadow,
      portion,
      highlight
    );
  }

  function doughRow(count, color, centerY) {
    const pitch = P ? 0.94 : 0.88;

    return Array.from({ length: count }, (_, i) =>
      doughPortion(
        [
          BX + (i - (count - 1) / 2) * pitch,
          centerY,
          0
        ],
        color
      )
    );
  }

  // ─────────────────────────────────────────────
  // EXPLANATION PANEL
  // ─────────────────────────────────────────────

  let panelNow = null;

  function panelBackground(height, color) {
    const bg = new M.RoundedRectangle({
      width: BW,
      height,
      cornerRadius: 0.22,
      color,
      strokeWidth: 1.5
    });

    bg.setFill(CARD, 0.97);
    bg.moveTo([BX, BY, 0]);

    return bg;
  }

  function standardPanel() {
    const bg = panelBackground(2.40, X);

    const heading = text(
      'STANDARD DOUGH',
      20, X,
      [BX, BY + 0.86, 0],
      BW - 0.65,
      true
    );

    const portions = doughRow(4, X, BY + 0.04);

    const detail = text(
      'At most 4 standard trays',
      21, INK,
      [BX, BY - 0.78, 0],
      BW - 0.65,
      true
    );

    return new M.VGroup(
      bg,
      heading,
      ...portions,
      detail
    );
  }

  function richPanel() {
    const bg = panelBackground(2.40, Y);

    const heading = text(
      'RICH DOUGH',
      20, Y,
      [BX, BY + 0.86, 0],
      BW - 0.65,
      true
    );

    const portions = doughRow(3, Y, BY + 0.04);

    const detail = text(
      'At most 3 rich trays',
      21, INK,
      [BX, BY - 0.78, 0],
      BW - 0.65,
      true
    );

    return new M.VGroup(
      bg,
      heading,
      ...portions,
      detail
    );
  }

  function separateLimitsPanel() {
    const bg = panelBackground(2.70, V);

    const heading = text(
      'SEPARATE INGREDIENT LIMITS',
      18,
      INK,
      [BX, BY + 1.02, 0],
      BW - 0.65,
      true
    );

    const standardName = text(
      'Standard',
      17,
      X,
      [BX - BW * 0.29, BY + 0.29, 0],
      BW * 0.25,
      true
    );

    const richName = text(
      'Rich',
      17,
      Y,
      [BX - BW * 0.29, BY - 0.65, 0],
      BW * 0.25,
      true
    );

    const pitch = 0.67;
    const rowCenter = BX + BW * 0.14;

    const standard = Array.from({ length: 4 }, (_, i) =>
      doughPortion(
        [
          rowCenter + (i - 1.5) * pitch,
          BY + 0.29,
          0
        ],
        X,
        0.24
      )
    );

    const rich = Array.from({ length: 3 }, (_, i) =>
      doughPortion(
        [
          rowCenter + (i - 1) * pitch,
          BY - 0.65,
          0
        ],
        Y,
        0.24
      )
    );

    const separator = line(
      [BX - BW / 2 + 0.40, BY - 0.18, 0],
      [BX + BW / 2 - 0.40, BY - 0.18, 0],
      '#35445B',
      1
    );

    return new M.VGroup(
      bg,
      heading,
      standardName,
      richName,
      separator,
      ...standard,
      ...rich
    );
  }

  function rulePanel(title, equation, detail, color) {
    const H = 2.12;
    const bg = panelBackground(H, color);

    const accent = new M.RoundedRectangle({
      width: 0.055,
      height: H - 0.46,
      cornerRadius: 0.025,
      color,
      strokeWidth: 0
    });

    accent.setFill(color, 1);
    accent.moveTo([BX - BW / 2 + 0.18, BY, 0]);

    const heading = text(
      title,
      19,
      color,
      [BX, BY + 0.70, 0],
      BW - 0.70,
      true
    );

    const formula = mathRow(
      equation,
      P ? 36 : 34,
      [BX, BY + 0.02, 0],
      BW - 0.70
    );

    const description = text(
      detail,
      19,
      MUTED,
      [BX, BY - 0.68, 0],
      BW - 0.70
    );

    return new M.VGroup(
      bg,
      accent,
      heading,
      formula,
      description
    );
  }

  async function present(nextPanel) {
    if (panelNow) await leave(panelNow);

    panelNow = nextPanel;
    await enter(panelNow);
  }

  function tickHighlight(pos, color) {
    const outer = new M.Circle({
      radius: 0.23,
      color,
      strokeWidth: 1.5
    });

    outer.setFill(color, 0.09);
    outer.moveTo(pos);

    const inner = new M.Circle({
      radius: 0.15,
      color,
      strokeWidth: 2.1
    });

    inner.setFill(color, 0.12);
    inner.moveTo(pos);

    return new M.VGroup(outer, inner);
  }

  function directionArrow(start, end, color) {
    const [sx, sy] = start;
    const [ex, ey] = end;

    const dx = ex - sx;
    const dy = ey - sy;
    const len = Math.hypot(dx, dy);

    const ux = dx / len;
    const uy = dy / len;
    const size = 0.15;
    const half = 0.085;

    const shaft = line(
      start,
      [ex - ux * size * 0.65, ey - uy * size * 0.65, 0],
      color,
      2.6
    );

    const tip = new M.Polygon({
      vertices: [
        [ex, ey, 0],
        [
          ex - ux * size - uy * half,
          ey - uy * size + ux * half,
          0
        ],
        [
          ex - ux * size + uy * half,
          ey - uy * size - ux * half,
          0
        ]
      ],
      color,
      strokeWidth: 0
    });

    tip.setFill(color, 1);

    return new M.VGroup(shaft, tip);
  }

  // ─────────────────────────────────────────────
  // SENTENCE-SYNCHRONISED ANIMATION (re-synced to script.v5)
  // ─────────────────────────────────────────────

  async function calm(i, targets, color = V, cap = 1.1, k = 1.05) {
    await until(S(i));
    const list = targets.filter(Boolean);
    if (!list.length) return;
    const t = Math.max(0.3, Math.min(cap, (E(i) - S(i)) * 0.6));
    await play(new M.LaggedStart(
      list.map(o => new M.Indicate(o, { color, scaleFactor: k })),
      { lagRatio: 0.2, runTime: t }
    ));
  }

  // 00 — Why is the mixer not enough? Each product needs its own dough.
  await until(S(0));
  [grid, mixerShade, axes, mixerGlow, mixerLine, mixerLabel].forEach(o => active.add(o));
  await play(
    new M.FadeIn(grid, { runTime: 0.65 }),
    new M.FadeIn(mixerShade, { runTime: 0.85 }),
    new M.FadeIn(axes, { runTime: 0.65 }),
    new M.FadeIn(mixerGlow, { runTime: 0.85 }),
    new M.FadeIn(mixerLine, { runTime: 0.85 }),
    new M.FadeIn(mixerLabel, { runTime: 0.85 })
  );

  // 01 — Blue dough: at most four standard trays.
  await until(S(1));
  await present(standardPanel());

  // 02 — Orange dough: at most three rich trays.
  await until(S(2));
  await present(richPanel());

  // 03 — Two separate limits.
  await until(S(3));
  await present(separateLimitsPanel());

  // 04 — Draw the blue one first.
  await calm(4, [panelNow], X, 0.9, 1.03);

  // 05 — The number four on the bottom line.
  await until(S(5));
  const xFour = tickHighlight([p(4, 0)[0], O[1] - 0.27, 0], X);
  await enter(xFour);
  await present(rulePanel('STANDARD DOUGH', [['4', X]], 'Standard trays per day', X));

  // 06 — A vertical line through four.
  await until(S(6));
  active.add(xBoundary);
  await play(new M.Create(xBoundary, { runTime: 1.20 }));

  // 07 — Every point on this line has x = 4.
  await until(S(7));
  xLabel = xEquation(false);
  await enter(xLabel);
  await present(rulePanel('STANDARD DOUGH BOUNDARY', [['x', X], '=', ['4', X]], 'Exactly four standard trays', X));

  // 08 — Four standard trays or fewer.
  await until(S(8));
  await present(rulePanel('STANDARD DOUGH', [['4', X], 'or fewer'], 'Standard trays per day', X));

  // 09 — Keep the area to the left: x ≤ 4.
  await until(S(9));
  await leave(xLabel, xFour);
  xLabel = xEquation(true);
  const leftArrow = directionArrow(p(3.85, 4.10), p(2.75, 4.10), X);
  await enter(xAllowed, xLabel, leftArrow);
  await present(rulePanel('STANDARD DOUGH CONSTRAINT', [['x', X], ['≤', X], ['4', X]], 'Keep the area to the left', X));

  // 10 — The number three on the side line.
  await until(S(10));
  await leave(leftArrow);
  const yThree = tickHighlight([O[0] - 0.28, p(0, 3)[1], 0], Y);
  await enter(yThree);
  await present(rulePanel('RICH DOUGH', [['3', Y]], 'Rich trays per day', Y));

  // 11 — A horizontal line through three.
  await until(S(11));
  active.add(yBoundary);
  await play(new M.Create(yBoundary, { runTime: 1.20 }));

  // 12 — Every point on this line has y = 3.
  await until(S(12));
  yLabel = yEquation(false);
  await enter(yLabel);
  await present(rulePanel('RICH DOUGH BOUNDARY', [['y', Y], '=', ['3', Y]], 'Exactly three rich trays', Y));

  // 13 — Three rich trays or fewer.
  await until(S(13));
  await present(rulePanel('RICH DOUGH', [['3', Y], 'or fewer'], 'Rich trays per day', Y));

  // 14 — Keep the area below: y ≤ 3.
  await until(S(14));
  await leave(yLabel, yThree);
  yLabel = yEquation(true);
  const downArrow = directionArrow(p(4.85, 2.88), p(4.85, 1.75), Y);
  await enter(yAllowed, yLabel, downArrow);
  await present(rulePanel('RICH DOUGH CONSTRAINT', [['y', Y], ['≤', Y], ['3', Y]], 'Keep the area below', Y));

  // 15 — One more rule: can we make minus two trays?
  await until(S(15));
  await leave(downArrow);
  await present(rulePanel('ONE MORE RULE', [['−2', R], 'trays ?'], 'Can we make minus two trays?', R));

  // 16 — No: a negative number of trays makes no sense.
  await until(S(16));
  const strike = line([BX - 1.25, BY + 0.02, 0], [BX + 1.25, BY + 0.02, 0], R, 4);
  await enter(strike);
  await present(rulePanel('NO NEGATIVE TRAYS', [['−2', R], 'trays'], 'A negative number makes no sense', R));

  // 17 — x ≥ 0 and y ≥ 0.
  await until(S(17));
  await leave(strike);
  const positiveX = line(p(0, 0), p(N, 0), X, 4.1);
  const positiveY = line(p(0, 0), p(0, N), Y, 4.1);
  active.add(positiveX);
  active.add(positiveY);
  await play(
    new M.Create(positiveX, { runTime: 0.75 }),
    new M.Create(positiveY, { runTime: 0.75 })
  );
  const nonNegativeX = mathRow([['x', X], ['≥', X], ['0', X]], 17, p(1.60, 0.40), 1.18);
  const nonNegativeY = mathRow([['y', Y], ['≥', Y], ['0', Y]], 17, p(0.70, 2.13), 1.12);
  await enter(nonNegativeX, nonNegativeY);
  await present(rulePanel('NON-NEGATIVITY CONSTRAINTS',
    [['x', X], ['≥', X], ['0', X], ',', ['y', Y], ['≥', Y], ['0', Y]], 'Zero or more', V));

  // 18 — Right of the side line, above the bottom line.
  await until(S(18));
  await play(
    new M.Indicate(positiveY, { color: Y, scaleFactor: 1.02, runTime: 0.7 }),
    new M.Indicate(nonNegativeX, { color: X, scaleFactor: 1.1, runTime: 0.7 })
  );
  await play(
    new M.Indicate(positiveX, { color: X, scaleFactor: 1.02, runTime: 0.7 }),
    new M.Indicate(nonNegativeY, { color: Y, scaleFactor: 1.1, runTime: 0.7 })
  );

  // 19 — Five constraints. Keep only what obeys all of them.
  await until(S(19));
  await present(rulePanel('FIVE CONSTRAINTS', [['Obey all 5', G]], 'Keep only that area', G));
  await play(new M.LaggedStart(
    [mixerLabel, xLabel, yLabel, nonNegativeX, nonNegativeY].map(o =>
      new M.Indicate(o, { color: G, scaleFactor: 1.12 })),
    { lagRatio: 0.25, runTime: 1.2 }
  ));

  // Exact feasible region: (0,0), (4,0), (4,1), (2,3), (0,3).
  const vertices = [[0, 0], [4, 0], [4, 1], [2, 3], [0, 3]];
  const feasible = polygon(vertices, G, 0.32);
  const outside = polygon(
    [[0, 3], [2, 3], [4, 1], [4, 0], [N, 0], [N, N], [0, N]],
    CARD, 0.30
  );
  const edgeParts = [
    line(p(0, 0), p(4, 0), X, 4.1),
    line(p(4, 0), p(4, 1), X, 4.1),
    line(p(4, 1), p(2, 3), V, 4.1),
    line(p(2, 3), p(0, 3), Y, 4.1),
    line(p(0, 3), p(0, 0), Y, 4.1)
  ];
  const feasibleEdges = new M.VGroup(...edgeParts);

  // 20 — Watch the parts that break a rule fade away.
  await until(S(20));
  if (panelNow) {
    await leave(panelNow);
    panelNow = null;
  }
  active.add(outside);
  active.add(feasible);
  await play(
    new M.FadeOut(mixerShade, { runTime: 1.25 }),
    new M.FadeOut(xAllowed, { runTime: 1.25 }),
    new M.FadeOut(yAllowed, { runTime: 1.25 }),
    new M.FadeIn(outside, { runTime: 1.25 }),
    new M.FadeIn(feasible, { runTime: 1.25 })
  );
  active.delete(mixerShade);
  active.delete(xAllowed);
  active.delete(yAllowed);
  active.add(feasibleEdges);
  await play(new M.Create(feasibleEdges, { runTime: 0.90 }));
  await leave(mixerLabel, xLabel, yLabel);
  const mixerInequality = mathRow([['x', X], '+', ['y', Y], ['≤', V], ['5', V]], 23, mixerEqPos, 2.10);
  xLabel = xEquation(true);
  yLabel = yEquation(true);
  await enter(mixerInequality, xLabel, yLabel);

  // 21 — The green region: the feasible region.
  function regionPanel(detailText = 'All rules followed') {
    const H = 2.12;
    const bg = panelBackground(H, G);
    const accent = new M.RoundedRectangle({
      width: 0.055, height: H - 0.46, cornerRadius: 0.025, color: G, strokeWidth: 0
    });
    accent.setFill(G, 1);
    accent.moveTo([BX - BW / 2 + 0.18, BY, 0]);
    const title = text('Feasible region', P ? 34 : 32, G, [BX, BY + 0.37, 0], BW - 0.80, true);
    const detail = text(detailText, 23, INK, [BX, BY - 0.40, 0], BW - 0.80);
    return new M.VGroup(bg, accent, title, detail);
  }

  await until(S(21));
  await present(regionPanel());

  // 22 — Feasible means: allowed by all the rules.
  await until(S(22));
  const regionPulse = polygon(vertices, G, 0.13);
  active.add(regionPulse);
  await play(new M.FadeIn(regionPulse, { runTime: 0.55 }));
  await play(new M.FadeOut(regionPulse, { runTime: 0.70 }));
  active.delete(regionPulse);

  // 23 — Every point inside, or on its edge, is allowed.
  function planMarker(x, y, color) {
    const pos = p(x, y);
    return new M.VGroup(
      circle(pos, 0.27, color, 0.08),
      circle(pos, 0.16, color, 0.20),
      circle(pos, 0.085, color, 1),
      circle(pos, 0.03, '#FFFFFF', 1)
    );
  }
  const insidePoint = planMarker(2.45, 1.45, G);
  const edgePoint = planMarker(3, 2, G);
  await until(S(23));
  active.add(insidePoint);
  active.add(edgePoint);
  await play(new M.LaggedStart(
    [new M.FadeIn(insidePoint, { runTime: 0.60 }), new M.FadeIn(edgePoint, { runTime: 0.60 })],
    { lagRatio: 0.55, runTime: 1.35 }
  ));

  // 24 — A point outside breaks at least one rule.
  await until(S(24));
  await leave(insidePoint, edgePoint);
  const outsidePoint = planMarker(4.45, 4.05, R);
  const outPos = p(4.45, 4.05);
  const crossPos = [outPos[0] + 0.31, outPos[1] + 0.29, 0];
  const cross = new M.VGroup(
    line([crossPos[0] - 0.085, crossPos[1] - 0.085, 0], [crossPos[0] + 0.085, crossPos[1] + 0.085, 0], R, 3.1),
    line([crossPos[0] - 0.085, crossPos[1] + 0.085, 0], [crossPos[0] + 0.085, crossPos[1] - 0.085, 0], R, 3.1)
  );
  await enter(outsidePoint, cross);

  // 25 — Five straight edges and five corners.
  const cornerMarkers = vertices.map(([x, y]) => {
    const pos = p(x, y);
    return new M.VGroup(
      circle(pos, 0.17, G, 0.10),
      circle(pos, 0.105, G, 0.22),
      circle(pos, 0.058, G, 1)
    );
  });
  await until(S(25));
  await leave(outsidePoint, cross);
  await play(new M.LaggedStart(
    edgeParts.map(o => new M.Indicate(o, { color: G, scaleFactor: 1.04 })),
    { lagRatio: 0.3, runTime: 1.2 }
  ));
  cornerMarkers.forEach(o => active.add(o));
  await play(new M.LaggedStart(
    cornerMarkers.map(o => new M.FadeIn(o, { runTime: 0.4 })),
    { lagRatio: 0.25, runTime: 1.2 }
  ));

  // 26 — Ask yourself: is (2, 2) inside?
  const testGrey = planMarker(2, 2, '#A6BBCB');
  const testGood = planMarker(2, 2, G);
  const testLabel = text('(2, 2) ?', 20, INK, p(2, 2.48), 1.5, true);
  await until(S(26));
  await enter(testGrey, testLabel);

  // 27 — Yes: 2 + 2 = 4 ≤ 5, 2 ≤ 4, 2 ≤ 3.
  await until(S(27));
  await play(new M.Transform(testGrey, testGood, { runTime: 0.6 }));
  await present(rulePanel('CHECK (2, 2)', [['2 + 2 = 4', V], '≤', ['5', V]], '2 ≤ 4   and   2 ≤ 3', G));

  // 28 — Remember: the feasible region obeys every rule together.
  await until(S(28));
  await leave(testGrey, testLabel);
  await present(regionPanel('Every rule, together'));
  await play(new M.Indicate(feasible, { color: G, scaleFactor: 1.0, runTime: 0.8 }));

  // 29 — Next: a plan that does not use the whole mixer.
  await calm(29, [mixerInequality], V, 0.9, 1.1);

  await until(Math.max(S(29), E(29) - 0.65));
  if (active.size) {
    await play(...Array.from(active).map(o => new M.FadeOut(o, { runTime: 0.60 })));
    active.clear();
  }
}
