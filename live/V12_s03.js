// STEP 03
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const { cyan, pink, violet, amber, ink, muted, grid, green } = C;

  const teal = '#46e2be';
  const coral = '#ff827f';
  const RED = '#f87171';
  const SOFT = '#b4c2db';
  const EDGE = '#415173';
  const PANEL = '#111a30';

  const pos = (x, y, z = 0) => [x, y, z];
  const group = (...o) => new M.VGroup(...o);
  const live = new Set();

  function line(a, b, color, w = 2, op = 1) {
    const l = new M.Line({
      start: a,
      end: b,
      color,
      strokeWidth: w
    });
    if (op < 1) l.setStrokeOpacity(op);
    return l;
  }

  function lab(s, x, y, size, color, w, h = 0.5, mono = false) {
    const t = T(s, size, color, mono, true);
    t.scale(Math.min(1, w / t.getWidth(), h / t.getHeight()));
    return t.moveTo(pos(x, y));
  }

  function tag(s, position, color, w) {
    const o = pill(s, color, P ? 23 : 21);
    o.scale(Math.min(1, w / o.getWidth(), 0.54 / o.getHeight()));
    return o.moveTo(position);
  }

  function rect(x, y, w, h, color = EDGE, fill = PANEL, op = 0.96) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.13,
      color,
      strokeWidth: 2
    });
    r.setFill(fill, op);
    r.moveTo(pos(x, y, -0.025));
    return r;
  }

  function glow(position, color = amber) {
    const halo = new M.Dot({
      point: position,
      radius: 0.23,
      color
    });
    halo.setFill(color, 0.22);
    halo.setStrokeOpacity(0);

    return group(
      halo,
      new M.Dot({ point: position, radius: 0.11, color })
    );
  }

  const span = i => Math.max(0.3, E(i) - S(i));
  const dur = (i, s) => Math.min(s, span(i) * 0.78);

  function appear(...objs) {
    return objs.filter(Boolean).map(o => {
      live.add(o);
      return new M.FadeIn(o);
    });
  }

  function remove(...objs) {
    return objs.filter(Boolean).flatMap(o =>
      live.delete(o) ? [new M.FadeOut(o)] : []
    );
  }

  function pulse(o, color = amber, scaleFactor = 1.15) {
    return new M.Indicate(o, { color, scaleFactor });
  }

  async function run(anims, t = 0.8, lag = 0) {
    if (!anims.length) return;

    await play(new M.LaggedStart(anims, {
      runTime: t,
      lagRatio: lag
    }));
  }

  async function clear(i, fraction = 0.18) {
    note = null;
    await run(remove(...live), Math.min(0.55, span(i) * fraction));
  }

  async function finish(last) {
    const fade = Math.min(0.75, span(last) * 0.22);
    await until(Math.max(S(last), E(last) - fade));
    await run(remove(...live), fade);
  }

  // ------------------------------------------------------------
  // Readout: one calm message beside or below the main visual.
  // ------------------------------------------------------------

  const RX = P ? 0 : 4.87;
  const RW = P ? 7.0 : 3.72;

  let note = null;
  let mode = 'graph';

  function say(head, detail = null, color = amber) {
    const details = Array.isArray(detail)
      ? detail
      : detail ? [detail] : [];

    const ry = P
      ? (mode === 'graph' ? -5.08 : -3.22)
      : 0.06;

    const gap = P && mode === 'graph' ? 0.39 : 0.57;
    const height = P && mode === 'graph' ? 0.36 : 0.48;
    const total = details.length * gap;

    const parts = [
      lab(
        head,
        RX,
        ry + total / 2,
        37,
        color,
        RW,
        P && mode === 'graph' ? 0.43 : 0.68,
        true
      )
    ];

    details.forEach((s, j) => {
      parts.push(lab(
        s,
        RX,
        ry + total / 2 - gap * (j + 1),
        25,
        ink,
        RW,
        height
      ));
    });

    const g = group(...parts);
    const anims = [...remove(note), ...appear(g)];
    note = g;
    return anims;
  }

  // ------------------------------------------------------------
  // Bakery graph: the same feasible region as the previous step.
  // ------------------------------------------------------------

  const GL = P ? -2.78 : -5.85;
  const GB = P ? -3.72 : -2.04;
  const GW = P ? 6.10 : 8.55;
  const GH = P ? 7.85 : 4.20;

  function makeGraph(maxX, maxY, xTicks, yTicks) {
    const p = (x, y, z = 0) => pos(
      GL + x * GW / maxX,
      GB + y * GH / maxY,
      z
    );

    const parts = [];

    for (const n of xTicks) {
      parts.push(
        line(p(n, 0, -0.006), p(n, maxY, -0.006), grid, 2, 0.78),
        line(p(n, -0.07), p(n, 0.07), cyan),
        lab(String(n), p(n, 0)[0], GB - 0.25, 22,
          cyan, 0.47, 0.37, true)
      );
    }

    for (const n of yTicks) {
      parts.push(
        line(p(0, n, -0.006), p(maxX, n, -0.006), grid, 2, 0.78),
        lab(String(n), GL - 0.25, p(0, n)[1], 22,
          pink, 0.40, 0.37, true)
      );
    }

    const yName = lab(
      'Rich trays, y',
      0, 0, 28, pink, GH - 0.35, 0.55
    );

    yName.rotate(Math.PI / 2);
    yName.moveTo(pos(GL - 0.81, GB + GH / 2));

    parts.push(
      yName,
      line(p(0, 0), p(maxX, 0), cyan, 3.2),
      line(p(0, 0), p(0, maxY), pink, 3.2),
      lab('0', GL - 0.23, GB - 0.25, 22,
        muted, 0.4, 0.37, true),
      lab('Standard trays, x', GL + GW / 2, GB - 0.70,
        28, cyan, GW, 0.55)
    );

    return {
      p,
      axes: group(...parts)
    };
  }

  function shade(G, verts, color = teal, op = 0.29) {
    const r = new M.Polygon({
      vertices: verts.map(([x, y]) => G.p(x, y, -0.012)),
      color,
      strokeWidth: 0
    });

    r.setFill(color, op);
    return r;
  }

  function limit(G, a, b, color, s, at, w) {
    return group(
      line(G.p(...a), G.p(...b), color, 3.6),
      tag(s, G.p(...at), color, w)
    );
  }

  const G = makeGraph(5.6, 4.2, [1, 2, 3, 4, 5], [1, 2, 3, 4]);
  const { p } = G;

  const region = shade(G, [
    [0, 0], [4, 0], [1, 3], [0, 3]
  ]);

  const stockX = limit(
    G, [4, 0], [4, 4.2], cyan,
    'x = 4', [4, 3.95], 1.35
  );

  const stockY = limit(
    G, [0, 3], [5.6, 3], pink,
    'y = 3', [5.0, 3.35], 1.3
  );

  const mixer = limit(
    G, [0, 4], [4, 0], violet,
    'x + y = 4', [2.95, 1.65], P ? 1.4 : 1.86
  );

  function pinAt() {
    const ring = new M.Circle({
      radius: 0.32,
      color: amber,
      strokeWidth: 3
    });

    ring.setFill(amber, 0.06);
    ring.moveTo(p(4, 0));

    const lockX = p(4, 0)[0] + 0.60;
    const lockY = GB + 0.48;

    const lock = group(
      new M.Circle({
        radius: 0.10,
        color: amber,
        strokeWidth: 2.5
      }).moveTo(pos(lockX, lockY + 0.09)),

      rect(lockX, lockY - 0.04, 0.28, 0.22,
        amber, PANEL, 1),

      new M.Dot({
        point: pos(lockX, lockY - 0.04),
        radius: 0.028,
        color: amber
      })
    );

    return group(ring, glow(p(4, 0)), lock);
  }

  let pin = pinAt();

  function graphParts() {
    return [region, G.axes, stockX, stockY, mixer, pin];
  }

  function tray(x, y, w, h, color) {
    const base = rect(x, y, w, h, color, color, 0.18);
    const parts = [base];

    for (let j = 0; j < 3; j++) {
      const bun = new M.Circle({
        radius: Math.min(w * 0.105, h * 0.25),
        color: amber,
        strokeWidth: 1.5
      });

      bun.setFill(amber, 0.64);
      bun.moveTo(pos(x + (j - 1) * w * 0.25, y));
      parts.push(bun);
    }

    return group(...parts);
  }

  function fullMixer(compact = false) {
    const x = RX;
    const y = P ? (compact ? -5.08 : -3.05) : 0.05;

    if (compact && P) {
      const parts = [
        lab('4 standard trays · 0 rich trays',
          x, y - 0.31, 25, ink, 6.9, 0.34)
      ];

      for (let j = 0; j < 4; j++) {
        parts.push(tray(
          x - 1.62 + j * 1.08,
          y + 0.17,
          0.92,
          0.43,
          cyan
        ));
      }

      return group(...parts);
    }

    const w = P ? 6.4 : 3.68;
    const parts = [
      rect(x, y, w, 2.52, violet),
      lab('MIXER', x, y + 0.94, 26, violet, w - 0.4, 0.40),
      lab('4 / 4 places used', x, y + 0.42,
        32, ink, w - 0.4, 0.48, true),
      lab('0 free places', x, y - 0.89,
        28, amber, w - 0.4, 0.42, true)
    ];

    const tw = (w - 0.55) / 4;

    for (let j = 0; j < 4; j++) {
      parts.push(tray(
        x + (j - 1.5) * tw,
        y - 0.20,
        tw - 0.09,
        0.58,
        cyan
      ));
    }

    return group(...parts);
  }

  let bakery = null;

  // ------------------------------------------------------------
  // Tableau with all slack columns retained.
  // Before pivot:
  // x + s₁ = 4
  // y + s₂ = 3
  // y - s₁ + s₃ = 0
  // z = 12 + 2y - 3s₁
  // ------------------------------------------------------------

  const TX = P ? 0 : -1.94;
  const TY = P ? 1.95 : -0.16;
  const TRH = P ? 1.14 : 1.02;

  const COLS = ['basic', 'x', 'y', 's₁', 's₂', 's₃', 'RHS', 'ratio'];

  const COLC = [
    SOFT, cyan, pink, cyan, pink, violet, ink, amber
  ];

  const widths = P
    ? [1.14, 0.79, 0.79, 0.79, 0.79, 0.79, 1.00, 1.10]
    : [1.30, 0.97, 0.97, 0.97, 0.97, 0.97, 1.12, 1.20];

  const TW = widths.reduce((a, b) => a + b, 0);

  function makeTab(rows) {
    const H = (rows.length + 1) * TRH;

    const colX = j =>
      TX - TW / 2 +
      widths.slice(0, j).reduce((a, b) => a + b, 0) +
      widths[j] / 2;

    const rowY = i =>
      TY + H / 2 - (i + 0.5) * TRH;

    const frame = rect(
      TX, TY, TW + 0.13, H + 0.16,
      EDGE, PANEL, 0.96
    );

    const rules = [];

    for (let i = 1; i < rows.length + 1; i++) {
      const y = TY + H / 2 - i * TRH;

      rules.push(line(
        pos(TX - TW / 2, y),
        pos(TX + TW / 2, y),
        EDGE,
        i === 1 || i === rows.length ? 2.5 : 1.2,
        i === 1 || i === rows.length ? 1 : 0.55
      ));
    }

    for (const j of [1, 6, 7]) {
      const x = TX - TW / 2 +
        widths.slice(0, j).reduce((a, b) => a + b, 0);

      rules.push(line(
        pos(x, TY + H / 2),
        pos(x, TY - H / 2),
        EDGE,
        1.8
      ));
    }

    const head = COLS.map((s, j) => lab(
      s, colX(j), rowY(0), 29,
      COLC[j], widths[j] - 0.12, 0.53
    ));

    const tb = {
      frame, rules, head, colX, rowY,
      W: TW, H, cells: []
    };

    tb.cells = rows.map((rw, i) => [
      lab(
        rw.name,
        colX(0), rowY(i + 1),
        34, rw.color,
        widths[0] - 0.15, 0.59
      ),
      ...rw.vals.map((v, j) =>
        v === '' ? null : num(tb, v, i, j + 1)
      )
    ]);

    return tb;
  }

  function num(tb, v, r, j, color = ink) {
    return lab(
      String(v),
      tb.colX(j),
      tb.rowY(r + 1),
      37,
      color,
      widths[j] - 0.14,
      0.60,
      true
    );
  }

  function setCell(tb, r, j, v, color = ink) {
    const old = tb.cells[r][j];

    const next = v === ''
      ? null
      : j === 0
        ? lab(
          String(v),
          tb.colX(0), tb.rowY(r + 1),
          34, color,
          widths[0] - 0.15, 0.59
        )
        : num(tb, v, r, j, color);

    tb.cells[r][j] = next;

    return [...remove(old), ...appear(next)];
  }

  function rowBox(tb, r, color, op = 0.08) {
    const k = new M.RoundedRectangle({
      width: tb.W - 0.05,
      height: TRH - 0.08,
      cornerRadius: 0.09,
      color,
      strokeWidth: 3.2
    });

    k.setFill(color, op);
    k.moveTo(pos(TX, tb.rowY(r + 1), -0.018));
    return k;
  }

  function colBox(tb, j, color) {
    const k = new M.RoundedRectangle({
      width: widths[j] - 0.05,
      height: tb.H - 0.04,
      cornerRadius: 0.09,
      color,
      strokeWidth: 3.0
    });

    k.setFill(color, 0.07);
    k.moveTo(pos(tb.colX(j), TY, -0.018));
    return k;
  }

  function cellRing(tb, r, j, color) {
    const k = new M.RoundedRectangle({
      width: widths[j] - 0.14,
      height: TRH - 0.15,
      cornerRadius: 0.09,
      color,
      strokeWidth: 3.5
    });

    k.setFill(color, 0.08);
    k.moveTo(pos(tb.colX(j), tb.rowY(r + 1), -0.014));
    return k;
  }

  const tabParts = tb => [
    tb.frame,
    ...tb.rules,
    ...tb.head,
    ...tb.cells.flat().filter(Boolean)
  ];

  const tb = makeTab([
    { name: 'x', color: cyan, vals: [1, 0, 1, 0, 0, 4, ''] },
    { name: 's₂', color: pink, vals: [0, 1, 0, 1, 0, 3, ''] },
    { name: 's₃', color: violet, vals: [0, 1, -1, 0, 1, 0, ''] },
    { name: 'gain', color: amber, vals: [0, '+2', '−3', 0, 0, '', ''] }
  ]);

  let activeRow = null;
  let activeCol = null;
  let zeroRHS = null;
  let bestRatio = null;

  // ------------------------------------------------------------
  // STEP 03 — synchronized teacher beats.
  // ------------------------------------------------------------

  // 0: Look at the graph. Our point is at (4, 0).
  await until(S(0));

  mode = 'graph';
  bakery = fullMixer(true);

  await run([
    ...appear(...graphParts()),
    ...appear(bakery)
  ], dur(0, 1.6), 0.06);

  // 1: The first pivot is done. x replaces s₁.
  await until(S(1));

  await clear(1);

  mode = 'table';

  activeRow = rowBox(tb, 0, cyan);

  await run([
    ...appear(...tabParts(tb), activeRow),
    ...say('s₁ → x', [
      'Standard dough slack leaves',
      'x becomes basic'
    ], cyan)
  ], Math.min(1.15, span(1) * 0.56), 0.025);

  // 2: The new mixer row: y − s₁ + s₃ = 0.
  await until(S(2));

  const mixerRow = rowBox(tb, 2, violet);

  await run([
    ...remove(activeRow),
    ...appear(mixerRow),
    ...say('Mixer row', 'y − s₁ + s₃ = 0', violet)
  ], dur(2, 0.95));

  activeRow = mixerRow;

  // 3: Subtract the standard dough row from the mixer row.
  await until(S(3));

  const subtraction = group(
    rect(
      RX,
      P ? -3.27 : 0.04,
      RW,
      P ? 3.55 : 3.76,
      EDGE
    ),

    lab('Mixer row', RX,
      P ? -1.99 : 1.42,
      25, violet, RW - 0.35, 0.37),

    lab('x + y + s₃ = 4', RX,
      P ? -2.49 : 0.89,
      32, ink, RW - 0.35, 0.47, true),

    lab('− (x + s₁ = 4)', RX,
      P ? -3.12 : 0.26,
      32, cyan, RW - 0.35, 0.47, true),

    line(
      pos(RX - RW * 0.41, P ? -3.56 : -0.18),
      pos(RX + RW * 0.41, P ? -3.56 : -0.18),
      EDGE, 2.2
    ),

    lab('y − s₁ + s₃ = 0', RX,
      P ? -4.04 : -0.70,
      34, amber, RW - 0.35, 0.53, true),

    lab('x cancels · 4 − 4 = 0', RX,
      P ? -4.66 : -1.30,
      24, SOFT, RW - 0.32, 0.40)
  );

  await run([
    ...remove(note),
    ...appear(subtraction)
  ], dur(3, 1.05));

  note = subtraction;

  // 4: The zero on the right side is the degenerate row.
  await until(S(4));

  zeroRHS = cellRing(tb, 2, 6, amber);

  await run([
    ...appear(zeroRHS),
    pulse(tb.cells[2][6], amber, 1.23),
    ...say('s₃ = 0', [
      'A basic variable',
      'with value zero'
    ], amber)
  ], dur(4, 1.05));

  // 5: Is this the best plan? Look at the profit row.
  await until(S(5));

  const gainRow = rowBox(tb, 3, amber);

  await run([
    ...remove(activeRow, zeroRHS),
    ...appear(gainRow),
    ...say('Can profit rise?', [
      'Look at the gain row',
      'Is any gain positive?'
    ], amber)
  ], dur(5, 0.9));

  activeRow = gainRow;

  // 6: y has a positive gain of +2.
  await until(S(6));

  activeCol = colBox(tb, 2, pink);

  await run([
    ...appear(activeCol),
    pulse(tb.cells[3][2], amber, 1.22),
    ...say('Gain = +2', 'y can enter', pink)
  ], dur(6, 1.05));

  // 7: Each extra rich tray adds two coins.
  await until(S(7));

  const richCoin = group(
    tray(RX, P ? -2.72 : 0.53, P ? 2.0 : 1.72, 0.84, pink),
    tag('+2 coins', pos(RX, P ? -3.60 : -0.42), amber, 2.4),
    lab('Per extra rich tray', RX,
      P ? -4.23 : -1.02,
      26, ink, RW, 0.42)
  );

  await run([
    ...remove(note),
    ...appear(richCoin),
    pulse(tb.cells[3][2], pink, 1.15)
  ], dur(7, 0.9));

  note = richCoin;

  // 8: Keep s₁ at zero. x stays at four.
  await until(S(8));

  await run([
    ...remove(activeRow),
    pulse(tb.cells[0][6], cyan, 1.20),
    ...say('s₁ = 0', [
      'x + s₁ = 4',
      'Therefore x = 4'
    ], cyan)
  ], dur(8, 1.0));

  activeRow = null;

  // 9: One rich dough portion and one mixer place per rich tray.
  await until(S(9));

  const ingredients = group(
    tray(RX, P ? -2.10 : 1.17,
      1.65, 0.72, pink),

    lab('1 rich dough portion', RX,
      P ? -2.88 : 0.39,
      26, pink, RW - 0.1, 0.44),

    lab('+', RX,
      P ? -3.40 : -0.13,
      32, ink, RW, 0.39, true),

    lab('1 mixer place', RX,
      P ? -3.97 : -0.70,
      28, violet, RW - 0.1, 0.46),

    lab('For each rich tray', RX,
      P ? -4.63 : -1.36,
      25, SOFT, RW, 0.40)
  );

  await run([
    ...remove(note),
    ...appear(ingredients),
    pulse(tb.cells[1][2], pink, 1.18),
    pulse(tb.cells[2][2], violet, 1.18)
  ], dur(9, 1.15), 0.05);

  note = ingredients;

  // 10: The standard dough row has a zero under y. Skip it.
  await until(S(10));

  const skipRow = rowBox(tb, 0, muted, 0.04);
  const skipCell = cellRing(tb, 0, 2, muted);

  await run([
    ...appear(skipRow, skipCell),
    ...setCell(tb, 0, 7, '—', muted),
    pulse(tb.cells[0][2], muted, 1.17),
    ...say('Skip this row', [
      'The y entry is 0',
      'Never divide by zero'
    ], SOFT)
  ], dur(10, 1.0));

  // 11: Set the two ratio questions.
  await until(S(11));

  await run([
    ...remove(skipRow, skipCell),
    pulse(tb.cells[1][6], pink, 1.16),
    pulse(tb.cells[2][6], violet, 1.16),
    ...say('Find both ratios', [
      'Rich dough: 3 ÷ 1',
      'Mixer: 0 ÷ 1'
    ], amber)
  ], dur(11, 1.05), 0.06);

  // 12: Seven seconds of silence. No answers yet.
  await until(S(12));

  const QX = RX;
  const QY = P ? -3.27 : 0.02;
  const QW = P ? 6.85 : 3.76;
  const QH = P ? 4.08 : 4.70;

  const ringY = QY - (P ? 1.19 : 1.39);
  const radius = P ? 0.59 : 0.70;
  const dotCount = 14;

  const quiz = group(
    rect(QX, QY, QW, QH, amber, PANEL, 0.98),

    lab('YOUR TURN', QX,
      QY + (P ? 1.55 : 1.77),
      39, amber, QW - 0.34, 0.55, true),

    lab('Rich dough', QX, QY + 0.94,
      25, pink, QW - 0.35, 0.39),

    lab('3 ÷ 1 = ?', QX, QY + 0.45,
      39, ink, QW - 0.38, 0.57, true),

    lab('Mixer', QX, QY - 0.10,
      25, violet, QW - 0.35, 0.39),

    lab('0 ÷ 1 = ?', QX, QY - 0.55,
      39, ink, QW - 0.38, 0.56, true),

    lab('Think', QX, ringY,
      21, SOFT, 0.91, 0.31)
  );

  const dots = [];

  for (let j = 0; j < dotCount; j++) {
    const a = Math.PI / 2 - 2 * Math.PI * j / dotCount;

    const d = new M.Dot({
      point: pos(
        QX + radius * Math.cos(a),
        ringY + radius * Math.sin(a)
      ),
      radius: P ? 0.047 : 0.055,
      color: amber
    });

    d.setFill(amber, 1);
    d.setStrokeOpacity(0);
    dots.push(d);
  }

  await run([
    ...remove(note),
    ...appear(quiz, ...dots)
  ], 0.20);

  note = quiz;

  const countdownStart = S(12) + 0.24;
  const countdownEnd = E(12) - 0.06;
  const tick = (countdownEnd - countdownStart) / dotCount;

  for (let j = 0; j < dotCount; j++) {
    await until(countdownStart + tick * j);
    await run(remove(dots[j]), Math.min(0.32, tick * 0.85));
  }

  // 13: Rich dough ratio: 3 ÷ 1 = 3.
  await until(S(13));

  const ratioY = P ? -2.30 : 1.10;
  const ratioH = P ? 1.45 : 1.70;
  const ratioW = P ? 6.75 : 3.68;

  function ratioCard(y, title, calculation, color) {
    return group(
      rect(RX, y, ratioW, ratioH, color),
      lab(title, RX, y + 0.36,
        26, color, ratioW - 0.32, 0.40),
      lab(calculation, RX, y - 0.27,
        40, ink, ratioW - 0.34, 0.61, true)
    );
  }

  const richRatio = ratioCard(
    ratioY, 'Rich dough', '3 ÷ 1 = 3', pink
  );

  await run([
    ...remove(note, ...dots),
    ...appear(richRatio),
    ...setCell(tb, 1, 7, 3, amber),
    pulse(tb.cells[1][6], pink, 1.15)
  ], dur(13, 1.0));

  note = null;

  // 14: Mixer ratio: 0 ÷ 1 = 0.
  await until(S(14));

  const mixerRatioY = ratioY - (P ? 1.69 : 2.02);

  const mixerRatio = ratioCard(
    mixerRatioY, 'Mixer', '0 ÷ 1 = 0', violet
  );

  await run([
    ...appear(mixerRatio),
    ...setCell(tb, 2, 7, 0, amber),
    pulse(tb.cells[2][6], violet, 1.16)
  ], dur(14, 1.0));

  // 15: Do not skip a zero ratio.
  await until(S(15));

  bestRatio = cellRing(tb, 2, 7, amber);

  const validY = P ? -5.02 : -2.17;

  const valid = lab(
    'Do not skip the zero ratio',
    RX, validY,
    27, amber, RW, 0.43
  );

  await run([
    ...appear(bestRatio, valid),
    pulse(tb.cells[2][7], amber, 1.23)
  ], dur(15, 1.1));

  // 16: We divide by one, not by zero.
  await until(S(16));

  const valid2 = lab(
    '0 ÷ 1 is valid',
    RX, validY,
    29, green, RW, 0.43, true
  );

  await run([
    ...remove(valid),
    ...appear(valid2),
    pulse(tb.cells[2][2], green, 1.18)
  ], dur(16, 0.95));

  // 17: Zero is the smallest ratio.
  await until(S(17));

  const smallest = lab(
    '0 < 3',
    RX, validY,
    36, amber, RW, 0.48, true
  );

  await run([
    ...remove(valid2),
    ...appear(smallest),
    pulse(mixerRatio, amber, 1.035),
    pulse(tb.cells[2][7], amber, 1.18)
  ], dur(17, 1.05));

  // 18: y enters, s₃ leaves. The permitted increase is zero.
  await until(S(18));

  const leaveRow = rowBox(tb, 2, amber);

  await run([
    ...remove(richRatio, mixerRatio, smallest, bestRatio),
    ...appear(leaveRow),
    ...say('y enters · s₃ leaves', [
      'Smallest ratio = 0',
      'Increase in y = 0'
    ], amber)
  ], dur(18, 1.05));

  activeRow = leaveRow;

  // 19: The mixer is full. Not even one rich tray fits.
  await until(S(19));

  bakery = fullMixer(false);

  await run([
    ...remove(note),
    ...appear(bakery),
    pulse(tb.cells[2][6], amber, 1.18)
  ], dur(19, 1.0));

  note = bakery;

  // 20: Complete the pivot. The new basic row is y.
  // The entire tableau is updated, including the reduced gains.
  //
  // x + s₁ = 4
  // s₂ + s₁ − s₃ = 3
  // y − s₁ + s₃ = 0
  // z = 12 − s₁ − 2s₃
  await until(S(20));

  await run([
    ...remove(note, activeCol, activeRow),

    ...setCell(tb, 2, 0, 'y', pink),

    ...setCell(tb, 1, 2, 0),
    ...setCell(tb, 1, 3, 1),
    ...setCell(tb, 1, 5, -1),

    ...setCell(tb, 3, 2, 0),
    ...setCell(tb, 3, 3, '−1'),
    ...setCell(tb, 3, 5, '−2'),

    ...setCell(tb, 0, 7, ''),
    ...setCell(tb, 1, 7, ''),
    ...setCell(tb, 2, 7, ''),

    pulse(tb.cells[2][6], pink, 1.20),

    ...say('s₃ → y', [
      'New basic variable',
      'Its value is still 0'
    ], pink)
  ], Math.min(1.35, span(20) * 0.33));

  await clear(20, 0.12);

  mode = 'graph';
  pin = pinAt();

  await run([
    ...appear(...graphParts()),
    ...say('(4, 0)', 'Exactly the same point', amber)
  ], Math.min(1.05, span(20) * 0.30), 0.035);

  // 21: Check the profit.
  await until(S(21));

  await run([
    ...say('Check the profit', '3x + 2y', amber)
  ], dur(21, 0.85));

  // 22: Four standard trays earn twelve coins.
  await until(S(22));

  await run([
    ...say('4 × 3 = 12', 'Standard trays', cyan)
  ], dur(22, 0.9));

  // 23: Zero rich trays earn zero coins.
  await until(S(23));

  await run([
    ...say('0 × 2 = 0', 'Rich trays', pink)
  ], dur(23, 0.9));

  // 24: The total is twelve coins.
  await until(S(24));

  await run([
    ...say('12 + 0 = 12', 'Total profit in coins', amber)
  ], dur(24, 0.95));

  // 25: Profit remains twelve coins.
  await until(S(25));

  await run([
    ...say('12 coins', 'Before = After', green)
  ], dur(25, 0.95));

  // 26: The important observation.
  await until(S(26));

  await run([
    pulse(pin, amber, 1.13)
  ], dur(26, 1.15));

  // ------------------------------------------------------------
  // Comparison card: the mathematical state changes, the bakery
  // and profit remain unchanged.
  // ------------------------------------------------------------

  const CW = P ? 7.15 : 11.80;
  const CH = P ? 8.72 : 5.35;
  const CY = P ? 0.05 : -0.04;

  const compareBackground = rect(
    0, CY, CW, CH, EDGE, PANEL, 0.97
  );

  const compareTitle = lab(
    'BEFORE AND AFTER THE PIVOT',
    0, CY + CH / 2 - 0.49,
    34, SOFT, CW - 0.55, 0.45, true
  );

  const CX1 = P ? -1.65 : -2.15;
  const CX2 = P ? 1.65 : 2.85;

  const headingY = P ? 2.86 : 1.62;

  const comparisonHeads = group(
    lab('Before', CX1, headingY,
      30, SOFT, P ? 2.9 : 3.8, 0.45),
    lab('After', CX2, headingY,
      30, SOFT, P ? 2.9 : 3.8, 0.45)
  );

  function basicCard(x, y, names, color) {
    const w = P ? 2.85 : 4.10;

    return group(
      rect(x, y, w, P ? 1.32 : 0.89, color),
      lab('Basic variables', x, y + (P ? 0.32 : 0.20),
        23, SOFT, w - 0.26, 0.33),
      lab(names, x, y - (P ? 0.26 : 0.20),
        32, color, w - 0.27, 0.48, true)
    );
  }

  function planCard(x, y, color) {
    const w = P ? 2.85 : 4.10;
    const h = P ? 1.32 : 0.90;

    return group(
      rect(x, y, w, h, color),

      lab('(4, 0)', x, y + (P ? 0.30 : 0.20),
        30, amber, w - 0.20, 0.44, true),

      ...Array.from({ length: 4 }, (_, j) =>
        tray(
          x + (j - 1.5) * (P ? 0.60 : 0.77),
          y - (P ? 0.28 : 0.21),
          P ? 0.51 : 0.65,
          P ? 0.38 : 0.32,
          cyan
        )
      )
    );
  }

  function profitCard(x, y) {
    return group(
      rect(x, y, P ? 2.85 : 4.10,
        P ? 0.98 : 0.77, green),
      lab('12 coins', x, y,
        32, green, P ? 2.55 : 3.80, 0.52, true)
    );
  }

  const basisY = P ? 1.68 : 0.79;
  const planY = P ? -0.40 : -0.37;
  const profitY = P ? -2.18 : -1.48;

  const basisBefore = basicCard(CX1, basisY, 'x, s₂, s₃', violet);
  const basisAfter = basicCard(CX2, basisY, 'x, s₂, y', pink);

  const planBefore = planCard(CX1, planY, cyan);
  const planAfter = planCard(CX2, planY, cyan);

  const profitBefore = profitCard(CX1, profitY);
  const profitAfter = profitCard(CX2, profitY);

  const basisLabel = lab(
    'Tableau changed',
    P ? 0 : -4.55,
    P ? 0.77 : basisY,
    25, coral,
    P ? 6.6 : 1.55,
    P ? 0.37 : 0.64
  );

  const planLabel = lab(
    'Production point unchanged',
    P ? 0 : -4.55,
    P ? -1.33 : planY,
    25, cyan,
    P ? 6.6 : 1.55,
    P ? 0.39 : 0.65
  );

  const profitLabel = lab(
    'Profit unchanged',
    P ? 0 : -4.55,
    P ? -2.93 : profitY,
    25, green,
    P ? 6.6 : 1.55,
    P ? 0.38 : 0.65
  );

  const comparisonBottomY = P ? -3.69 : -2.23;

  // 27: Tableau changed, production and profit did not.
  await until(S(27));

  await clear(27);

  mode = 'comparison';

  await run([
    ...appear(
      compareBackground,
      compareTitle,
      comparisonHeads,
      basisBefore,
      basisAfter,
      basisLabel,
      planBefore,
      planAfter,
      planLabel,
      profitBefore,
      profitAfter,
      profitLabel
    )
  ], Math.min(1.45, span(27) * 0.57), 0.025);

  // 28: Name the concept.
  await until(S(28));

  const degenerateTitle = lab(
    'DEGENERATE PIVOT',
    0, comparisonBottomY,
    37, amber, CW - 0.55, 0.54, true
  );

  await run([
    ...appear(degenerateTitle)
  ], dur(28, 0.9));

  // 29: Basic variables change, the production point does not.
  await until(S(29));

  await run([
    pulse(basisAfter, coral, 1.035),
    pulse(planAfter, cyan, 1.035)
  ], dur(29, 1.25), 0.22);

  // 30: The bakery makes the same trays.
  await until(S(30));

  await run([
    pulse(planBefore, cyan, 1.035),
    pulse(planAfter, cyan, 1.035)
  ], dur(30, 1.1), 0.12);

  // 31: Read the comparison card.
  await until(S(31));

  await run([
    pulse(basisLabel, coral, 1.08),
    pulse(planLabel, green, 1.06)
  ], dur(31, 1.25), 0.20);

  // ------------------------------------------------------------
  // Final tableau and optimality check.
  // ------------------------------------------------------------

  // 32: There is no positive gain after the second pivot.
  await until(S(32));

  await clear(32);

  mode = 'table';

  const finalGain = rowBox(tb, 3, green);

  await run([
    ...appear(...tabParts(tb), finalGain),
    ...say('No positive gain', [
      's₁: −1',
      's₃: −2'
    ], green)
  ], Math.min(1.25, span(32) * 0.40), 0.025);

  await run([
    pulse(tb.cells[3][3], green, 1.15),
    pulse(tb.cells[3][5], green, 1.15)
  ], Math.min(0.85, span(32) * 0.23), 0.08);

  // 33: Best profit is twelve coins at (4, 0).
  await until(S(33));

  await clear(33);

  mode = 'graph';
  pin = pinAt();

  await run([
    ...appear(...graphParts()),
    ...say('BEST: 12 coins', '(4, 0)', green)
  ], Math.min(1.25, span(33) * 0.58), 0.035);

  // 34: Check the other corner (1, 3).
  await until(S(34));

  const otherRing = new M.Circle({
    radius: 0.24,
    color: SOFT,
    strokeWidth: 2.7
  });

  otherRing.setFill(SOFT, 0.05);
  otherRing.moveTo(p(1, 3));

  const otherCorner = group(
    otherRing,
    glow(p(1, 3), SOFT),

    tag(
      '(1, 3)',
      pos(p(1, 3)[0] + 0.16, p(1, 3)[1] + 0.48),
      SOFT,
      1.16
    )
  );

  // This is a separate comparison marker, not a moving simplex point.
  await run([
    ...appear(otherCorner),
    ...say('1 × 3 + 3 × 2', 'Check the corner (1, 3)', SOFT)
  ], dur(34, 1.05));

  // 35: Nine coins is worse than twelve.
  await until(S(35));

  await run([
    ...say('3 + 6 = 9', '9 coins < 12 coins', amber)
  ], dur(35, 1.05));

  // 36: A single degenerate pivot need not be a problem.
  await until(S(36));

  await run([
    ...remove(otherCorner),
    pulse(pin, green, 1.10),
    ...say('One zero-length pivot', 'Not a problem by itself', green)
  ], dur(36, 1.1));

  // 37: Repeated pivots may lead to no progress.
  await until(S(37));

  await run([
    ...say('Danger: repetition', 'More pivots · no progress', RED)
  ], dur(37, 1.0));

  // 38: Recap the essential rule.
  await until(S(38));

  await clear(38);

  const recapW = P ? 7.05 : 11.55;
  const recapH = P ? 8.65 : 5.42;
  const recapY = P ? 0.0 : -0.04;

  const recap = group(
    rect(0, recapY, recapW, recapH, EDGE),

    lab('DEGENERATE PIVOT', 0,
      recapY + recapH / 2 - 0.65,
      44, amber, recapW - 0.55, 0.72, true),

    line(
      pos(-recapW * 0.42, P ? 2.89 : 1.17),
      pos(recapW * 0.42, P ? 2.89 : 1.17),
      EDGE, 2
    ),

    lab('Tableau', P ? -1.65 : -3.25,
      P ? 1.89 : 0.57,
      33, violet, P ? 3.0 : 4.5, 0.55),

    lab('CHANGED', P ? 1.67 : 2.65,
      P ? 1.89 : 0.57,
      36, coral, P ? 3.05 : 4.4, 0.56, true),

    lab('Production plan', P ? -1.65 : -3.25,
      P ? 0.24 : -0.35,
      33, cyan, P ? 3.0 : 4.5, 0.55),

    lab('UNCHANGED', P ? 1.67 : 2.65,
      P ? 0.24 : -0.35,
      34, green, P ? 3.05 : 4.4, 0.56, true),

    lab('Profit', P ? -1.65 : -3.25,
      P ? -1.41 : -1.27,
      33, amber, P ? 3.0 : 4.5, 0.55),

    lab('UNCHANGED', P ? 1.67 : 2.65,
      P ? -1.41 : -1.27,
      34, green, P ? 3.05 : 4.4, 0.56, true),

    line(
      pos(-recapW * 0.42, P ? -2.40 : -1.79),
      pos(recapW * 0.42, P ? -2.40 : -1.79),
      EDGE, 2
    ),

    lab('(4, 0)   ·   12 coins', 0,
      P ? -3.18 : -2.19,
      35, amber, recapW - 0.55, 0.58, true)
  );

  await run([
    ...appear(recap)
  ], Math.min(1.15, span(38) * 0.53));

  // 39: Lead into cycling in the next step.
  await until(S(39));

  await clear(39);

  const nextW = P ? 7.05 : 10.60;
  const nextH = P ? 7.75 : 5.25;

  const transition = group(
    rect(0, 0, nextW, nextH, EDGE),

    lab('What if pivots keep repeating?', 0,
      P ? 2.65 : 1.75,
      40, ink, nextW - 0.55, 0.76),

    lab('The tableau changes', 0,
      P ? 0.89 : 0.53,
      34, violet, nextW - 0.60, 0.58),

    lab('The point stays still', 0,
      P ? -0.38 : -0.38,
      34, cyan, nextW - 0.60, 0.58),

    lab('But the method keeps going...', 0,
      P ? -1.62 : -1.23,
      31, coral, nextW - 0.60, 0.56),

    lab('NEXT: Repeated pivots', 0,
      P ? -2.91 : -2.04,
      29, amber, nextW - 0.60, 0.46, true)
  );

  await run([
    ...appear(transition)
  ], Math.min(0.95, span(39) * 0.39));

  await finish(39);
}
