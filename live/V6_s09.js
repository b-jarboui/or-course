// STEP 09
// V6 — Find the Improvement Direction (07:20)
// Steps are numbered from 01; sentence indices are zero-based.
// Engine integration and final rendering require verification in the course player.

export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const X = C.cyan || '#38D9F5';
  const Y = '#FB923C'; // orange: the narration says orange
  const GOLD = '#FFD166';
  const MINT = '#62E8AC';
  const PURPLE = '#AA94FF';
  const RED = '#FF707D';
  const INK = C.ink || '#F3F6FC';
  const MUTED = C.muted || '#8391A8';
  const CARD = C.card || '#152033';

  const OX = P ? -2.70 : -5.80;
  const OY = P ? -1.05 : -2.05;
  const UX = P ? 0.98 : 1.02;
  const UY = P ? 0.78 : 0.62;
  const XM = 5.65;
  const YM = 6.65;

  const BX = P ? 0 : 3.65;
  const BY = P ? -3.60 : 0;
  const BW = P ? 6.75 : 5.45;
  const BH = P ? 3.30 : 3.85;

  const pt = (x, y) => [x === 0 ? OX : OX + x * UX, OY + y * UY, 0];

  const offset = (p, dx, dy) => [
    p[0] + dx,
    p[1] + dy,
    0
  ];

  const text = (s, size, color, p, bold = false, maxWidth = null) => {
    const t = T(s, size, color, bold);
    if (maxWidth && t.getWidth() > maxWidth) {
      t.scale(maxWidth / t.getWidth());
    }
    t.moveTo(p);
    return t;
  };

  const line = (a, b, color, width = 2) =>
    new M.Line({
      start: a,
      end: b,
      color,
      strokeWidth: width
    });

  const rect = (w, h, p, color, fill, opacity = 1, radius = 0.15) => {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth: 1.6
    });
    r.setFill(fill, opacity);
    r.moveTo(p);
    return r;
  };

  const circle = (p, r, color, opacity = 1) => {
    const d = new M.Dot({
      point: p,
      radius: r,
      color
    });
    d.setFill(color, opacity);
    return d;
  };

  const glow = (p, color, radius = 0.095) =>
    new M.VGroup(
      circle(p, radius * 2.6, color, 0.08),
      circle(p, radius * 1.7, color, 0.20),
      circle(p, radius, color, 1)
    );

  const arrow = (a, b, color, width = 3, tip = 0.18) => {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);
    const ux = dx / len;
    const uy = dy / len;

    const base = [
      b[0] - ux * tip,
      b[1] - uy * tip,
      0
    ];

    const head = new M.Polygon({
      vertices: [
        b,
        [base[0] - uy * tip * 0.50, base[1] + ux * tip * 0.50, 0],
        [base[0] + uy * tip * 0.50, base[1] - ux * tip * 0.50, 0]
      ],
      color,
      strokeWidth: 1
    });

    head.setFill(color, 1);

    return new M.VGroup(
      line(a, base, color, width),
      head
    );
  };

  const fadeIn = (m, time = 0.65) =>
    new M.FadeIn(m, { runTime: time });

  const fadeOut = (m, time = 0.40) =>
    new M.FadeOut(m, { runTime: time });

  const create = (m, time = 0.80) =>
    new M.Create(m, { runTime: time });

  // Track only top-level objects actually shown.
  // No visible object is reparented during the scene.
  const visible = new Set();

  async function enter(...objects) {
    objects.forEach(o => visible.add(o));
    await play(...objects.map(o => fadeIn(o)));
  }

  async function leave(...objects) {
    const active = objects.filter(o => visible.has(o));
    if (!active.length) return;

    await play(...active.map(o => fadeOut(o)));
    active.forEach(o => visible.delete(o));
  }

  // ------------------------------------------------------------
  // GRAPH: grid, feasible region, axes and constraints
  // ------------------------------------------------------------

  const gridParts = [];

  for (let x = 1; x <= 5; x++) {
    gridParts.push(
      line(pt(x, 0), pt(x, YM), '#29384C', 1)
    );
  }

  for (let y = 1; y <= 6; y++) {
    gridParts.push(
      line(pt(0, y), pt(XM, y), '#29384C', 1)
    );
  }

  const grid = new M.VGroup(...gridParts);

  const region = new M.Polygon({
    vertices: [
      pt(0, 0),
      pt(4, 0),
      pt(4, 1),
      pt(2, 3),
      pt(0, 3)
    ],
    color: MINT,
    strokeWidth: 2
  });

  region.setFill(MINT, 0.23);

  const axisParts = [
    arrow(pt(0, 0), pt(XM + 0.10, 0), X, 3, 0.16),
    arrow(pt(0, 0), pt(0, YM + 0.08), Y, 3, 0.16)
  ];

  for (let x = 1; x <= 5; x++) {
    const p = pt(x, 0);

    axisParts.push(
      line(offset(p, 0, -0.055), offset(p, 0, 0.055), X, 2),
      text(String(x), 17, X, offset(p, 0, -0.25), true)
    );
  }

  for (let y = 1; y <= 6; y++) {
    const p = pt(0, y);

    axisParts.push(
      line(offset(p, -0.055, 0), offset(p, 0.055, 0), Y, 2),
      text(String(y), 17, Y, offset(p, -0.26, 0), true)
    );
  }

  axisParts.push(
    text('0', 17, MUTED, offset(pt(0, 0), -0.20, -0.24)),
    text(
      'x = Standard trays / day',
      18,
      X,
      offset(pt(XM / 2, 0), 0, -0.63),
      true,
      5.65
    ),
    // y title beside the y axis (rotated): the title band stays empty
    (() => {
      const t = text('y = Rich trays / day', 18, Y, pt(0, 0), true, YM * UY - 0.3);
      t.rotate(Math.PI / 2);
      t.moveTo([OX - 0.68, OY + YM * UY / 2, 0]);
      return t;
    })()
  );

  const axes = new M.VGroup(...axisParts);

  const mixer = new M.VGroup(
    line(pt(0, 5), pt(5, 0), PURPLE, 3.8),
    // just above the line, clear of the 12-coin line
    text('x + y = 5', 16, PURPLE, pt(3.30, 2.55), true)
  );

  const standard = new M.VGroup(
    line(pt(4, 0), pt(4, YM), X, 3.2),
    text('x = 4', 17, X, pt(4.70, 6.40), true)
  );

  const rich = new M.VGroup(
    line(pt(0, 3), pt(XM, 3), Y, 3.2),
    text('y = 3', 17, Y, pt(5.08, 3.34), true)
  );

  const corners = [
    { xy: [0, 0], dx: 0.35, dy: 0.20 },
    { xy: [4, 0], dx: 0.47, dy: 0.19 },
    { xy: [4, 1], dx: 0.51, dy: 0.18 },
    { xy: [2, 3], dx: 0.44, dy: 0.24 },
    { xy: [0, 3], dx: 0.34, dy: 0.25 }
  ];

  const cornerMarks = new M.VGroup(
    ...corners.map(({ xy, dx, dy }) => {
      const p = pt(...xy);

      return new M.VGroup(
        glow(p, MINT, 0.075),
        text(
          `(${xy[0]},${xy[1]})`,
          15,
          INK,
          offset(p, dx, dy),
          true
        )
      );
    })
  );

  // A low-contrast label within the allowed area.
  const feasibleLabel = text(
    'FEASIBLE REGION',
    15,
    MINT,
    pt(2.28, 1.04),
    true,
    2.35
  );

  // ------------------------------------------------------------
  // OBJECTIVE LINES
  // ------------------------------------------------------------

  function profitLine(k, color = GOLD, width = 4) {
    return new M.DashedLine({
      start: pt(0, k / 2),
      end: pt(k / 3, 0),
      color,
      strokeWidth: width,
      dashLength: 0.15
    });
  }

  const sixLine = profitLine(6, '#C6A96B', 3.4);

  const sixLabel = text(
    '3x + 2y = 6',
    18,
    '#E2C27F',
    pt(1.40, 2.30), // above the 6-coin line, clear of the arrow
    true
  );

  const sixPoint = new M.VGroup(
    glow(pt(2, 0), GOLD, 0.095),
    text('(2,0)', 15, GOLD, offset(pt(2, 0), 0.36, 0.22), true)
  );

  const twelveLine = profitLine(12);

  const twelveLabel = text(
    '3x + 2y = 12',
    18,
    GOLD,
    pt(0.92, 6.31),
    true
  );

  const twelveX = glow(pt(4, 0), GOLD, 0.115);

  const twelveY = new M.VGroup(
    glow(pt(0, 6), GOLD, 0.11),
    text('(0,6)', 17, GOLD, offset(pt(0, 6), 0.45, -0.25), true)
  );

  // Calculate the normal in SCREEN coordinates.
  // This remains perpendicular even if x/y unit scales differ.
  function improvementVector(deltaProfit) {
    const gx = 3 / UX;
    const gy = 2 / UY;
    const q = deltaProfit / (gx * gx + gy * gy);

    return [gx * q, gy * q, 0];
  }

  const arrowStart = pt(1.70, (6 - 3 * 1.70) / 2);
  const dv = improvementVector(6);

  const arrowEnd = [
    arrowStart[0] + dv[0],
    arrowStart[1] + dv[1],
    0
  ];

  const higherArrow = arrow(
    offset(arrowStart, dv[0] * 0.08, dv[1] * 0.08),
    offset(arrowEnd, -dv[0] * 0.08, -dv[1] * 0.08),
    GOLD,
    4,
    0.20
  );

  const lowerArrow = arrow(
    offset(arrowEnd, -dv[0] * 0.08, -dv[1] * 0.08),
    offset(arrowStart, dv[0] * 0.08, dv[1] * 0.08),
    '#A5B2C7',
    3.5,
    0.18
  );

  // ------------------------------------------------------------
  // SIDE / LOWER PANEL
  // ------------------------------------------------------------

  const panel = rect(
    BW,
    BH,
    [BX, BY, 0],
    '#34455E',
    CARD,
    0.96,
    0.23
  );

  let content = null;

  function centered(s, size, color, dy, bold = false) {
    return text(
      s,
      size,
      color,
      [BX, BY + dy, 0],
      bold,
      BW - 0.55
    );
  }

  function coin(p, radius = 0.075) {
    const rim = circle(p, radius, '#F5B842', 1);
    const face = circle(
      offset(p, -radius * 0.10, radius * 0.10),
      radius * 0.72,
      '#FFE19A',
      1
    );

    return new M.VGroup(rim, face);
  }

  function tray(p, color, earnings, scale = 1) {
    const w = 0.59 * scale;
    const h = 0.37 * scale;

    const outer = rect(w, h, p, color, color, 0.28, 0.075 * scale);

    const inner = rect(
      w * 0.76,
      h * 0.66,
      p,
      color,
      color,
      0.62,
      0.045 * scale
    );

    const highlight = line(
      offset(p, -w * 0.27, h * 0.15),
      offset(p, w * 0.27, h * 0.15),
      '#E6F5FF',
      1
    );

    const coins = Array.from({ length: earnings }, (_, i) => {
      const cx = p[0] + (i - (earnings - 1) / 2) * 0.155 * scale;

      return coin(
        [cx, p[1] + h * 0.5 + 0.18 * scale, 0],
        0.067 * scale
      );
    });

    return new M.VGroup(outer, inner, highlight, ...coins);
  }

  function trayPicture(n, earnings, color, kind, equation) {
    const pitch = n > 4 ? 0.73 : 0.94;
    const trayY = BY + 0.10;

    const trays = Array.from({ length: n }, (_, i) =>
      tray(
        [BX + (i - (n - 1) / 2) * pitch, trayY, 0],
        color,
        earnings
      )
    );

    return new M.VGroup(
      centered(kind, 21, color, 1.15, true),
      centered(`${earnings} coins per tray`, 18, MUTED, 0.70),
      ...trays,
      centered(equation, 34, GOLD, -0.68, true),
      centered('coins', 19, GOLD, -1.15)
    );
  }

  function profitCard(k, heading = 'PROFIT LINE') {
    return new M.VGroup(
      centered(heading, 16, MUTED, 1.10, true),
      centered(String(k), 64, GOLD, 0.13, true),
      centered('coins', 21, GOLD, -0.68),
      centered(`3x + 2y = ${k}`, 24, INK, -1.22, true)
    );
  }

  function questionCard() {
    return new M.VGroup(
      centered('What about', 24, INK, 0.90),
      centered('12', 66, GOLD, -0.03, true),
      centered('coins?', 25, GOLD, -0.92, true)
    );
  }

  function parallelCard() {
    const a = [BX - 1.55, BY + 0.50, 0];
    const b = [BX - 0.05, BY - 0.70, 0];
    const c = offset(a, 1.15, 0.55);
    const d = offset(b, 1.15, 0.55);

    return new M.VGroup(
      centered('PARALLEL PROFIT LINES', 20, INK, 1.27, true),
      new M.DashedLine({
        start: a,
        end: b,
        color: '#C6A96B',
        strokeWidth: 4
      }),
      new M.DashedLine({
        start: c,
        end: d,
        color: GOLD,
        strokeWidth: 4
      }),
      text('6', 21, '#E2C27F', offset(a, -0.25, 0.10), true),
      text('12', 21, GOLD, offset(c, 0.10, 0.28), true),
      centered('Same earnings per tray', 20, MUTED, -1.22)
    );
  }

  function directionCard(higher) {
    const color = higher ? GOLD : MUTED;

    const a = higher
      ? [BX - 0.72, BY - 0.30, 0]
      : [BX + 0.72, BY + 0.45, 0];

    const b = higher
      ? [BX + 0.72, BY + 0.45, 0]
      : [BX - 0.72, BY - 0.30, 0];

    return new M.VGroup(
      centered(
        higher ? 'HIGHER PROFIT' : 'LOWER PROFIT',
        27,
        color,
        1.12,
        true
      ),
      arrow(a, b, color, 6, 0.32),
      centered(
        higher ? 'Slide this way' : 'Slide the other way',
        22,
        INK,
        -1.02
      )
    );
  }

  async function replaceContent(next) {
    if (content) await leave(content);
    content = next;
    await enter(content);
  }


  // ------------------------------------------------------------
  // SENTENCE BEATS (re-synced to script.v5)
  // ------------------------------------------------------------

  function stack(lines) {
    // lines: [text, size, color, dy, bold]
    return new M.VGroup(...lines.map(([s, size, color, dy, bold]) => centered(s, size, color, dy, bold)));
  }

  // 0 — The six-coin line. Six coins is not very much.
  await until(S(0));
  await enter(grid, region);
  visible.add(axes);
  visible.add(mixer);
  visible.add(standard);
  visible.add(rich);
  await play(fadeIn(axes, 0.65), fadeIn(mixer, 0.70), fadeIn(standard, 0.70), fadeIn(rich, 0.70));
  await enter(cornerMarks, feasibleLabel, panel);
  visible.add(sixLine);
  await play(create(sixLine, 0.75));
  await enter(sixLabel, sixPoint);
  content = profitCard(6);
  await enter(content);

  // 1 — What would a line worth twelve coins look like?
  await until(S(1));
  await replaceContent(questionCard());

  // 2 — Same method: first, only standard trays.
  await until(S(2));
  await replaceContent(stack([
    ['SAME METHOD', 18, MUTED, 0.80, true],
    ['Only standard trays', 28, X, 0, true],
    ['first', 22, INK, -0.70, false]
  ]));

  // 3 — Four standard trays: 4 × 3 = 12.
  await until(S(3));
  await replaceContent(trayPicture(4, 3, X, 'STANDARD TRAYS', '4 × 3 = 12'));

  // 4 — The point (4,0) lies on the twelve-coin line.
  await until(S(4));
  await enter(twelveX);
  await play(new M.Indicate(twelveX, { color: GOLD, runTime: 0.85 }));

  // 5 — Only rich trays: 6 × 2 = 12.
  await until(S(5));
  await replaceContent(trayPicture(6, 2, Y, 'RICH TRAYS', '6 × 2 = 12'));

  // 6 — The point (0,6) lies on it too.
  await until(S(6));
  await enter(twelveY);
  await play(new M.Indicate(twelveY, { color: GOLD, runTime: 0.85 }));

  // 7 — The graph is a little taller, so that six fits on the side.
  await until(S(7));
  await play(new M.Indicate(twelveY, { color: Y, scaleFactor: 1.25, runTime: 0.9 }));

  // 8 — Connect (4,0) and (0,6): the second gold dashed line.
  await until(S(8));
  await leave(feasibleLabel);
  visible.add(twelveLine);
  await play(create(twelveLine, 1.15));
  await enter(twelveLabel);
  await replaceContent(profitCard(12));

  // 9 — The two gold lines together: what do you notice?
  await until(S(9));
  await play(
    new M.Indicate(sixLine, { color: GOLD, runTime: 1.0 }),
    new M.Indicate(twelveLine, { color: GOLD, runTime: 1.0 })
  );

  // 10 — They never meet: parallel.
  await until(S(10));
  await replaceContent(parallelCard());

  // 11 — The earnings per tray did not change, only the total.
  await until(S(11));
  await replaceContent(new M.VGroup(
    centered('EARNINGS STAY THE SAME', 20, INK, 1.25, true),
    tray([BX - 1.18, BY + 0.30, 0], X, 3, 1.35),
    tray([BX + 1.18, BY + 0.30, 0], Y, 2, 1.35),
    text('3 coins', 23, X, [BX - 1.18, BY - 0.42, 0], true),
    text('2 coins', 23, Y, [BX + 1.18, BY - 0.42, 0], true),
    centered('Only the total changed', 24, GOLD, -1.22, true)
  ));

  // 12 — The arrow: from the six-coin line towards the twelve-coin line.
  await until(S(12));
  visible.add(higherArrow);
  await play(create(higherArrow, 1.0));
  await replaceContent(stack([
    ['THE ARROW', 18, MUTED, 0.80, true],
    ['6  →  12', 44, GOLD, 0, true],
    ['coins', 22, GOLD, -0.72, false]
  ]));

  // 13 — In the direction of the arrow: more coins.
  await until(S(13));
  await replaceContent(directionCard(true));

  // 14 — The other way, towards (0,0): fewer coins.
  await until(S(14));
  await leave(higherArrow);
  await replaceContent(directionCard(false));
  visible.add(lowerArrow);
  await play(create(lowerArrow, 0.85));

  // 15 — Careful: more coins does not always mean an allowed plan.
  await until(S(15));
  await leave(lowerArrow);
  await replaceContent(stack([
    ['More coins', 29, GOLD, 0.79, true],
    ['≠', 44, MUTED, 0, true],
    ['An allowed plan', 29, MINT, -0.79, true]
  ]));

  // 16 — (0,6) needs six rich trays.
  await until(S(16));
  await replaceContent(stack([
    ['THE POINT (0,6)', 19, Y, 0.80, true],
    ['6 rich trays', 34, Y, 0, true]
  ]));
  await play(new M.Indicate(twelveY, { color: Y, scaleFactor: 1.2, runTime: 0.8 }));

  // 17 — The orange dough is enough for only three: a broken rule.
  const badPoint = pt(0, 6);
  const cross = new M.VGroup(
    line(offset(badPoint, -0.15, -0.15), offset(badPoint, 0.15, 0.15), RED, 5),
    line(offset(badPoint, -0.15, 0.15), offset(badPoint, 0.15, -0.15), RED, 5)
  );
  const excessGuide = new M.DashedLine({ start: pt(0, 3.18), end: pt(0, 5.80), color: RED, strokeWidth: 2.5, dashLength: 0.12 });
  const rejected = new M.VGroup(
    glow(badPoint, RED, 0.10),
    cross,
    text('(0,6)', 17, RED, offset(badPoint, 0.45, -0.25), true)
  );
  await until(S(17));
  await leave(twelveY);
  await enter(excessGuide, rejected);
  await replaceContent(stack([
    ['RICH DOUGH LIMIT', 19, Y, 1.20, true],
    ['6 > 3', 46, RED, 0.32, true],
    ['6 trays needed', 22, INK, -0.40, false],
    ['Only 3 allowed', 22, Y, -0.98, true]
  ]));

  // 18 — The red cross: (0,6) lies outside the green region.
  await until(S(18));
  await replaceContent(stack([
    ['INFEASIBLE', 31, RED, 0.84, true],
    ['(0,6)', 32, INK, 0, true],
    ['Outside the green region', 20, MUTED, -0.87, false]
  ]));
  await play(new M.Indicate(rejected, { color: RED, runTime: 0.85 }));

  // 19 — Ask yourself: is (4,0) allowed? It is on the twelve-coin line too.
  await until(S(19));
  await leave(rejected, excessGuide);
  await replaceContent(stack([
    ['ASK YOURSELF', 18, MUTED, 0.80, true],
    ['Is (4,0) allowed?', 32, GOLD, 0, true],
    ['It is on the 12-coin line', 20, INK, -0.72, false]
  ]));
  await play(new M.Indicate(twelveX, { color: GOLD, scaleFactor: 1.3, runTime: 0.8 }));

  // 20 — Yes: 4 + 0 = 4 ≤ 5, 4 ≤ 4, 0 ≤ 3.
  const tickAt = offset(pt(4, 0), 0.36, 0.58);
  const okTick = new M.VGroup(
    circle(tickAt, 0.2, MINT, 0.18),
    line(offset(tickAt, -0.09, 0), offset(tickAt, -0.02, -0.08), MINT, 3.5),
    line(offset(tickAt, -0.02, -0.08), offset(tickAt, 0.11, 0.10), MINT, 3.5)
  );
  await until(S(20));
  await replaceContent(stack([
    ['YES: ALLOWED', 22, MINT, 1.10, true],
    ['4 + 0 = 4 ≤ 5', 28, PURPLE, 0.40, true],
    ['4 ≤ 4', 28, X, -0.25, true],
    ['0 ≤ 3', 28, Y, -0.90, true]
  ]));
  await enter(okTick);

  // 21 — Some twelve-coin plans are allowed, some are not.
  await until(S(21));
  await replaceContent(stack([
    ['12-COIN PLANS', 19, GOLD, 0.80, true],
    ['Some allowed', 28, MINT, 0.05, true],
    ['some not', 28, RED, -0.70, true]
  ]));
  await play(new M.Indicate(twelveLine, { color: GOLD, runTime: 0.9 }));

  // 22 — Remember: profit grows along the arrow, but stay in the green region.
  await until(S(22));
  await leave(okTick);
  await enter(higherArrow);
  await replaceContent(stack([
    ['REMEMBER', 18, MUTED, 0.85, true],
    ['Follow the arrow', 29, GOLD, 0.15, true],
    ['stay in the green region', 23, MINT, -0.62, true]
  ]));

  // 23 — Next: push the profit line as far as it can go.
  await until(S(23));
  await replaceContent(stack([
    ['THE GOAL', 18, MUTED, 1.16, true],
    ['Highest profit', 30, GOLD, 0.46, true],
    ['that still touches', 23, INK, -0.20, false],
    ['the green region', 26, MINT, -0.88, true]
  ]));

  await until(Math.max(S(23), E(23) - 0.55));
  // Leave an empty stage for the next module.
  await play(...Array.from(visible).map(o => fadeOut(o, 0.50)));
  visible.clear();
}
