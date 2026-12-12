// STEP 12
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // CHECK EVERY CORNER
  // Large, persistent graph with one calculation at a time.
  // Portrait: graph above, calculation card below.
  // Landscape: graph left, calculation card right.
  // Runtime rendering should be checked against the installed engine.

  const CYAN = C.cyan;
  const PINK = '#FB923C'; // orange: the narration says orange
  const GOLD = C.amber || '#FBBF24';
  const MINT = '#6EE7B7';
  const PURPLE = C.violet || '#A78BFA';
  const GRID = '#26374B';
  const CARD = C.card || '#101D2E';
  const INK = C.ink;
  const MUTED = C.muted;

  const U = P ? 0.91 : 0.78;
  const OX = P ? -2.65 : -5.55;
  const OY = P ? -0.85 : -2.0;
  const PANEL = P ? [0, -3.65, 0] : [3.65, 0.05, 0];
  const PW = P ? 6.45 : 5.10;

  const q = (x, y) => [OX + x * U, OY + y * U, 0];

  const live = new Set();

  async function enter(...objects) {
    if (!objects.length) return;
    await play(...objects.map(o => new M.FadeIn(o, {
      runTime: 0.48
    })));
    objects.forEach(o => live.add(o));
  }

  async function leave(...objects) {
    const visible = objects.filter(o => o && live.has(o));
    if (!visible.length) return;
    await play(...visible.map(o => new M.FadeOut(o, {
      runTime: 0.32
    })));
    visible.forEach(o => live.delete(o));
  }

  function text(s, size, color, pos, bold = true, maxw = Infinity) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxw) {
      t.scale(maxw / t.getWidth());
    }
    t.moveTo(pos);
    return t;
  }

  function line(a, b, color, strokeWidth = 2) {
    return new M.Line({
      start: a,
      end: b,
      color,
      strokeWidth
    });
  }

  function rect(w, h, pos, color, opacity = 0.96) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.17,
      color,
      strokeWidth: 1.5
    });
    r.setFill(CARD, opacity);
    r.moveTo(pos);
    return r;
  }

  function polygon(points, color, opacity, strokeWidth = 0) {
    const p = new M.Polygon({
      vertices: points,
      color,
      strokeWidth
    });
    p.setFill(color, opacity);
    return p;
  }

  // Colour individual variables without relying on MathTex.
  function coloredRow(parts, size, center, maxw) {
    const ts = parts.map(([s, c]) => T(s, size, c, true));
    const gap = 0.065;
    // scale and place each part on its own: a VGroup scale/moveTo misplaces text in the browser
    const raw = ts.reduce((a, t) => a + t.getWidth(), 0) + gap * (ts.length - 1);
    const k = Math.min(1, (maxw || Infinity) / raw);
    if (k < 1) ts.forEach(t => t.scale(k));
    const total = ts.reduce((a, t) => a + t.getWidth(), 0) + gap * k * (ts.length - 1);

    let left = center[0] - total / 2;

    ts.forEach(t => {
      const w = t.getWidth();
      t.moveTo([left + w / 2, center[1], 0]);
      left += w + gap * k;
    });

    return new M.VGroup(...ts);
  }

  function glow(pos, color, big = false) {
    const r = big ? 0.125 : 0.067;

    const outer = new M.Dot({
      point: pos,
      radius: r * 2.9,
      color
    });
    outer.setFill(color, 0.055);

    const inner = new M.Dot({
      point: pos,
      radius: r * 1.8,
      color
    });
    inner.setFill(color, 0.18);

    const core = new M.Dot({
      point: pos,
      radius: r,
      color
    });
    core.setFill(color, 1);

    return new M.VGroup(outer, inner, core);
  }

  // ------------------------------------------------------------
  // GRAPH
  // ------------------------------------------------------------

  const gridParts = [];

  for (let n = 1; n <= 5; n++) {
    gridParts.push(
      line(q(n, 0), q(n, 5.45), GRID, 0.9),
      line(q(0, n), q(5.45, n), GRID, 0.9)
    );
  }

  const grid = new M.VGroup(...gridParts);

  const feasible = polygon(
    [
      q(0, 0),
      q(4, 0),
      q(4, 1),
      q(2, 3),
      q(0, 3)
    ],
    MINT,
    0.20,
    0
  );

  const axesParts = [
    line(q(0, 0), q(5.65, 0), CYAN, 2.8),
    line(q(0, 0), q(0, 5.65), PINK, 2.8),

    polygon([
      q(5.78, 0),
      q(5.53, 0.10),
      q(5.53, -0.10)
    ], CYAN, 1),

    polygon([
      q(0, 5.78),
      q(-0.10, 5.53),
      q(0.10, 5.53)
    ], PINK, 1),

    text('0', 16, MUTED, [OX - 0.24, OY - 0.25, 0])
  ];

  for (let n = 1; n <= 5; n++) {
    axesParts.push(
      line(q(n, -0.055), q(n, 0.055), CYAN, 1.5),
      line(q(-0.055, n), q(0.055, n), PINK, 1.5),

      text(
        String(n), 16, CYAN,
        [OX + n * U, OY - 0.27, 0]
      ),

      text(
        String(n), 16, PINK,
        [OX - 0.27, OY + n * U, 0]
      )
    );
  }

  axesParts.push(
    text(
      'x = Standard trays / day',
      P ? 20 : 18,
      CYAN,
      q(2.75, -0.92),
      true,
      5.4 * U
    ),

    (() => {
      // y title beside the y axis (rotated): the title band stays empty
      const t = text('y = Rich trays / day', P ? 20 : 18, PINK, q(0, 0), true, 5.0 * U);
      t.rotate(Math.PI / 2);
      t.moveTo(q(-0.9, 2.7));
      return t;
    })()
  );

  const axes = new M.VGroup(...axesParts);

  const mixer = new M.VGroup(
    line(q(0, 5), q(5, 0), PURPLE, 3.1),

    coloredRow(
      [['x', CYAN], ['+', INK], ['y', PINK], ['= 5', PURPLE]],
      P ? 19 : 18,
      q(1.15, 5.35),
      1.9 * U
    )
  );

  const standard = new M.VGroup(
    line(q(4, 0), q(4, 5.40), CYAN, 2.5),
    text('x = 4', 18, CYAN, q(4.25, 5.4))
  );

  const rich = new M.VGroup(
    line(q(0, 3), q(5.45, 3), PINK, 2.5),
    text('y = 3', 18, PINK, q(4.87, 3.28))
  );

  const vertices = [
    [0, 0],
    [4, 0],
    [4, 1],
    [2, 3],
    [0, 3]
  ];

  const profits = [0, 12, 14, 12, 6];

  // Offsets keep badges clear of the axes, tick numbers and lines.
  const offsets = [
    [0.78, 0.42],
    [0.80, -0.08],
    [0.80, 0.28],
    [-0.30, 0.56],
    [0.76, -0.43]
  ];

  const cornerDots = vertices.map(([x, y]) =>
    glow(q(x, y), MINT)
  );

  const badges = [];

  function cornerBadge(index, totalVisible = true, winner = false) {
    const [x, y] = vertices[index];
    const [dx, dy] = offsets[index];

    const p = q(x, y);
    const center = q(x + dx, y + dy);

    const color = winner ? GOLD : MINT;
    const w = P ? 1.16 : 1.04;
    const h = totalVisible ? 0.62 : 0.32;

    const background = rect(w, h, center, color);

    const coord = text(
      `(${x}, ${y})`,
      16,
      INK,
      [center[0], center[1] + (totalVisible ? 0.13 : 0), 0],
      true,
      w - 0.12
    );

    const parts = [
      line(p, center, color, 1.0),
      background,
      coord
    ];

    if (totalVisible) {
      parts.push(
        text(
          `${profits[index]} coins`,
          18,
          color,
          [center[0], center[1] - 0.13, 0],
          true,
          w - 0.12
        )
      );
    }

    return new M.VGroup(...parts);
  }

  // ------------------------------------------------------------
  // CALCULATION CARD
  // ------------------------------------------------------------

  let panel = null;
  let active = null;

  function calculationCard(title, rows, accent = MINT) {
    const h = 2.72;
    const [cx, cy] = PANEL;

    const bg = rect(PW, h, PANEL, accent);

    const heading = text(
      title,
      P ? 25 : 24,
      accent,
      [cx, cy + 0.91, 0],
      true,
      PW - 0.45
    );

    const rule = line(
      [cx - PW / 2 + 0.34, cy + 0.56, 0],
      [cx + PW / 2 - 0.34, cy + 0.56, 0],
      GRID,
      1.2
    );

    const step = rows.length === 1 ? 0 : 0.53;
    const startY = cy + 0.02 + (rows.length - 1) * step / 2;

    const content = rows.map((r, i) => {
      const pos = [cx, startY - i * step, 0];

      if (Array.isArray(r[0])) {
        return coloredRow(
          r,
          P ? 27 : 25,
          pos,
          PW - 0.5
        );
      }

      return text(
        r[0],
        i === rows.length - 1 ? 34 : 27,
        r[1] || INK,
        pos,
        true,
        PW - 0.5
      );
    });

    return new M.VGroup(bg, heading, rule, ...content);
  }

  async function setPanel(next) {
    await leave(panel);
    panel = next;
    await enter(panel);
  }

  function objectiveRow() {
    return [
      ['Profit =', INK],
      ['3', INK],
      ['x', CYAN],
      ['+', INK],
      ['2', INK],
      ['y', PINK]
    ];
  }

  function work(index, finished) {
    const [x, y] = vertices[index];
    const a = 3 * x;
    const b = 2 * y;

    const substitution = [
      ['3 ×', INK],
      [String(x), CYAN],
      ['+ 2 ×', INK],
      [String(y), PINK]
    ];

    const rows = finished
      ? [
          substitution,
          [`${a} + ${b}`, INK],
          [`= ${a + b} coins`, GOLD]
        ]
      : [
          substitution,
          [`${a} + ${b}`, INK]
        ];

    return calculationCard(
      `Corner (${x}, ${y})`,
      rows,
      GOLD
    );
  }

  async function beginCorner(index, finished = false) {
    await leave(active, panel);

    const [x, y] = vertices[index];
    active = glow(q(x, y), GOLD, true);
    panel = work(index, finished);

    await enter(active, panel);
  }

  async function finishCorner(index) {
    await setPanel(work(index, true));

    const tag = cornerBadge(index, true);
    badges[index] = tag;

    await enter(tag);
  }

  async function clearActive() {
    await leave(active, panel);
    active = null;
    panel = null;
  }

  // ------------------------------------------------------------
  // SENTENCE BEATS (re-synced to script.v5)
  // ------------------------------------------------------------

  function comparisonCard(highlight = false) {
    const [cx, cy] = PANEL;
    const bg = rect(PW, 2.72, PANEL, highlight ? GOLD : MINT);

    const heading = text(
      'Corner profits',
      26,
      INK,
      [cx, cy + 0.87, 0],
      true,
      PW - 0.5
    );

    const cells = [];
    const spacing = (PW - 0.58) / 5;

    profits.forEach((value, i) => {
      const px = cx + (i - 2) * spacing;
      const color = highlight && i === 2 ? GOLD : MINT;

      const cell = new M.RoundedRectangle({
        width: spacing * 0.85,
        height: 0.76,
        cornerRadius: 0.12,
        color,
        strokeWidth: highlight && i === 2 ? 2.5 : 1.1
      });

      cell.setFill(color, highlight && i === 2 ? 0.21 : 0.06);
      cell.moveTo([px, cy - 0.02, 0]);

      cells.push(
        cell,
        text(
          String(value),
          29,
          color,
          [px, cy - 0.02, 0],
          true,
          spacing * 0.68
        )
      );
    });

    const caption = text(
      highlight ? '14 coins is the largest' : 'coins',
      21,
      highlight ? GOLD : MUTED,
      [cx, cy - 0.83, 0],
      true,
      PW - 0.5
    );

    return new M.VGroup(bg, heading, ...cells, caption);
  }

  // 0 — Good news: we do not need to test every point.
  await until(S(0));
  await enter(grid, feasible, axes, mixer, standard, rich);
  await setPanel(calculationCard('Good news', [['No need to test', INK], ['every point', MINT]], MINT));

  // 1 — The region is closed on all sides: one corner gives the largest profit.
  await until(S(1));
  await setPanel(calculationCard('Feasible region', [['Closed on all sides', INK], ['A corner is best', MINT]], MINT));
  await play(new M.Indicate(feasible, { color: MINT, scaleFactor: 1.02, runTime: 0.8 }));

  // 2 — Test only the corners, never the points inside.
  await until(S(2));
  await setPanel(calculationCard('Only the corners', [['Never the points inside', MUTED], ['Test the corners', MINT]], MINT));

  // 3 — Five corners: the profit at each one.
  await until(S(3));
  await play(new M.LaggedStart(
    cornerDots.map(d => new M.FadeIn(d, { runTime: 0.32 })),
    { lagRatio: 0.15, runTime: 1.05 }
  ));
  cornerDots.forEach(d => live.add(d));
  await setPanel(calculationCard('Five corners', [['One at a time', MINT]], MINT));

  // 4 — The same formula each time: 3x + 2y.
  await until(S(4));
  await setPanel(calculationCard('Same formula each time', [objectiveRow()], CYAN));

  // 5-14 — Corner by corner: substitute, then the total and a small badge.
  for (let k = 0; k < 5; k++) {
    await until(S(5 + 2 * k));
    await beginCorner(k);
    await until(S(6 + 2 * k));
    await finishCorner(k);
  }

  // 15 — The five small badges: 0, 12, 14, 12 and 6.
  await until(S(15));
  await clearActive();
  await setPanel(comparisonCard());
  await play(new M.LaggedStart(
    badges.map(b => new M.Indicate(b, { color: GOLD, scaleFactor: 1.12 })),
    { lagRatio: 0.3, runTime: 1.6 }
  ));

  // 16 — The largest: fourteen.
  await until(S(16));
  await setPanel(comparisonCard(true));

  // 17 — Fourteen belongs to the corner (4,1).
  await until(S(17));
  await leave(badges[2], cornerDots[2]);
  const winningDot = glow(q(4, 1), GOLD, true);
  const winningBadge = cornerBadge(2, true, true);
  badges[2] = winningBadge;
  await enter(winningDot, winningBadge);
  await play(new M.Indicate(winningDot, { color: GOLD, runTime: 0.75 }));

  // 18 — The corner method gives the same answer as the sliding line.
  await until(S(18));
  const yMax = 5.45;
  const profitLine = new M.DashedLine({
    start: q((14 - 2 * yMax) / 3, yMax),
    end: q(14 / 3, 0),
    color: GOLD,
    strokeWidth: 3.0
  });
  const arrowStart = q(2.9, 4.0);
  const arrowEnd = q(3.8, 4.6);
  const arrow = new M.VGroup(
    line(arrowStart, arrowEnd, GOLD, 2.8),
    polygon([arrowEnd, q(3.51, 4.53), q(3.66, 4.31)], GOLD, 1),
    text('Higher profit', 17, GOLD, q(3.42, 4.92), true, 2.0 * U)
  );
  await enter(profitLine, arrow);
  await setPanel(calculationCard('Same answer',
    [[['3', INK], ['x', CYAN], ['+ 2', INK], ['y', PINK], ['= 14', GOLD]], ['(4, 1)', INK], ['14 coins', GOLD]], GOLD));

  // 19 — Two different methods, one answer.
  await until(S(19));
  await setPanel(calculationCard('Two methods', [['Corners  +  sliding line', INK], ['One answer', GOLD]], GOLD));

  // 20 — Careful: always check every corner.
  await until(S(20));
  await setPanel(calculationCard('Careful', [['Skip one corner', INK], ['Miss the best plan?', '#ff827f']], '#ff827f'));
  await play(new M.LaggedStart(
    badges.map(b => new M.Indicate(b, { color: MINT, scaleFactor: 1.1 })),
    { lagRatio: 0.25, runTime: 1.3 }
  ));

  // 21 — Remember: list the corners, compute each profit, take the largest.
  await until(S(21));
  await setPanel(calculationCard('Corner method', [['List the corners', INK], ['Compute each profit', INK], ['Take the largest', GOLD]], MINT));

  // 22 — Next: the final decision, and a new shop.
  await until(S(22));
  await setPanel(calculationCard('Optimal solution',
    [[['x = 4', CYAN], ['     ', INK], ['y = 1', PINK]], ['Maximum profit', MUTED], ['14 coins', GOLD]], GOLD));

  await until(Math.max(S(22), E(22) - 0.48));
  await leave(...Array.from(live));
}
