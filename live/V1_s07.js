// STEP 07
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Test the Complete Model
  // Responsive composition: model left / graph right in landscape;
  // model above graph in portrait.
  // Based on the supplied Python scene. Browser render QA is still required.

  const X = C.cyan;
  const Y = C.pink || '#f472b6';
  const MIX = C.amber;
  const GREEN = C.green;
  const VIOLET = C.violet;
  const INK = C.ink;
  const MUTED = C.muted;
  const GRID = C.grid || '#34425d';
  const CARD = C.card || '#10182e';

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

  function row(items, center, gap = 0.08, maxWidth = Infinity) {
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

  // Separate text objects preserve x = cyan and y = pink.
  function expr(s, size = 25, color = INK) {
    const tokens = s.match(/[xy]|[^xy\s]+|\s+/g) || [];
    const parts = [];
    let cursor = 0;

    for (const token of tokens) {
      if (/^\s+$/.test(token)) {
        cursor += 0.085 * token.length * size / 25;
        continue;
      }

      const c = token === 'x' ? X : token === 'y' ? Y : color;
      const m = T(token, size, c, true);
      const w = m.getWidth();

      parts.push({ leaf: m, dx: cursor + w / 2, dy: 0 });
      cursor += w + 0.012;
    }

    const width = Math.max(0, cursor - 0.012);
    parts.forEach(q => { q.dx -= width / 2; });
    return placeItem(flatGroup(parts, width), 0, 0);
  }

  function line(a, b, color = GRID, strokeWidth = 2) {
    return new M.Line({ start: a, end: b, color, strokeWidth });
  }

  function dashed(a, b, color, strokeWidth = 2) {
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
      line(b, add(base, -uy * h * 0.46, ux * h * 0.46), color, strokeWidth),
      line(b, add(base, uy * h * 0.46, -ux * h * 0.46), color, strokeWidth)
    );
  }

  function rect(w, h, center, color = GRID, fill = CARD, opacity = 0.97) {
    const m = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.18,
      color,
      strokeWidth: 1.8
    });

    m.setFill(fill, opacity);
    m.moveTo(center);
    return m;
  }

  function tag(s, color, center, size = 17, maxWidth = Infinity) {
    const m = fit(pill(s, color, size), maxWidth);
    m.moveTo(center);
    return m;
  }

  function glow(point, color, radius = 0.075) {
    const outer = new M.Dot({
      point,
      radius: radius * 2.6,
      color
    });
    outer.setFill(color, 0.07);

    const inner = new M.Dot({
      point,
      radius: radius * 1.65,
      color
    });
    inner.setFill(color, 0.20);

    const core = new M.Dot({ point, radius, color });
    core.setFill(color, 1);

    return G(outer, inner, core);
  }

  // Track only top-level visible objects. Never regroup a live object.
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
  async function calm(i, targets, color = MIX, cap = 1.1) {
    await until(S(i));
    const list = targets.filter(Boolean);
    if (!list.length) return;
    const t = Math.max(0.3, Math.min(cap, (E(i) - S(i)) * 0.6));
    await play(new M.LaggedStart(
      list.map(o => new M.Indicate(o, { color, scaleFactor: 1.06 })),
      { lagRatio: 0.2, runTime: t }
    ));
  }

  // YOUR TURN card: the task written big + a countdown ring of dots
  // that empties over the silent pause sentence.
  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: MIX, strokeWidth: 2.2 });
    bg.setFill(CARD, 0.96);
    bg.moveTo(pos(cx, cy));
    const head = T('YOUR TURN', 30, MIX);
    head.moveTo(pos(cx, cy + h / 2 - 0.42));
    const lineAt = (s, y, color = INK) => text(s, 44, color, pos(cx, y), w - 0.5, true);
    const y2 = cy - 0.34;
    const a = lineAt(line1, cy + 0.38);
    const b = lineAt(line2, y2);
    const r = 0.30, ry = cy - h / 2 + 0.55;
    const track = new M.Circle({ radius: r, color: GRID, strokeWidth: 1.5 });
    track.moveTo(pos(cx, ry));
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.055, color: MIX, strokeWidth: 0 });
      d.setFill(MIX, 1);
      d.moveTo(pos(cx + r * Math.cos(ang), ry + r * Math.sin(ang)));
      return d;
    });
    return { parts: [bg, head, a, track], b, dots, lineAt, y2 };
  }

  async function countdown(card, i) {
    await until(S(i));
    const t = Math.max(0.5, E(i) - S(i) - 0.15);
    await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), { lagRatio: 1, runTime: t }));
    card.dots.forEach(d => live.delete(d));
  }

  // ------------------------------------------------------------
  // MODEL PANEL
  // ------------------------------------------------------------

  const MC = P ? pos(0, 2.95) : pos(-3.87, -0.20);
  const MW = P ? 6.85 : 5.68;
  const MH = P ? 4.55 : 4.78;

  function makeModel(name, a, b, capacity, xmax, ymax) {
    const cx = MC[0];
    const cy = MC[1];
    const l = cx - MW / 2 + 0.32;
    const r = cx + MW / 2 - 0.32;
    const top = cy + MH / 2;

    const bg = rect(MW, MH, MC);

    const heading = left(
      T(`${name.toUpperCase()}  /  MODEL`, 19, MUTED),
      l,
      top - 0.37
    );

    const objective = row([
      T('Maximize', 24, MIX),
      expr(`${a}x + ${b}y`, 32)
    ], pos(cx, top - 0.91), 0.24, MW - 0.7);

    const separator = line(
      pos(l, top - 1.25),
      pos(r, top - 1.25),
      GRID,
      1.5
    );

    const equations = [
      [`x + y ≤ ${capacity}`, MIX],
      [`x ≤ ${xmax}`, X],
      [`y ≤ ${ymax}`, Y],
      ['x ≥ 0', X],
      ['y ≥ 0', Y]
    ];

    const rowY = j => top - 1.59 - j * 0.49;

    const rows = equations.map(([equation, color], j) => {
      const yy = rowY(j);

      const stripe = rect(
        0.06, 0.30, pos(l + 0.025, yy),
        color, color, 1
      );

      const formula = left(
        fit(expr(equation, P ? 27 : 25), MW * 0.38),
        l + 0.19,
        yy
      );

      return G(stripe, formula);
    });

    const footerY = cy - MH / 2 + 0.41;

    const footerLine = line(
      pos(l, footerY + 0.35),
      pos(r, footerY + 0.35),
      GRID,
      1.5
    );

    const shell = G(
      bg, heading, objective, separator,
      ...rows, footerLine
    );

    function footer(s, color = INK, size = 27) {
      return text(
        s, size, color,
        pos(cx, footerY),
        MW - 0.68,
        true
      );
    }

    function check(j, calculation) {
      const yy = rowY(j);

      const calc = right(
        fit(T(calculation, P ? 23 : 21, GREEN, true), MW * 0.36),
        r - 0.39,
        yy
      );

      const center = pos(r - 0.10, yy);

      const circle = new M.Circle({
        radius: 0.135,
        color: GREEN,
        strokeWidth: 1.6
      });
      circle.setFill(GREEN, 0.12);
      circle.moveTo(center);

      const tick = G(
        line(add(center, -0.065, 0), add(center, -0.016, -0.051), GREEN, 3),
        line(add(center, -0.016, -0.051), add(center, 0.075, 0.064), GREEN, 3)
      );

      return G(calc, circle, tick);
    }

    function highlight(j, color) {
      const outline = rect(
        MW - 0.40,
        0.46,
        pos(cx, rowY(j)),
        color,
        color,
        0
      );
      return outline;
    }

    return {
      shell,
      rows,
      footer,
      check,
      highlight,
      initialFooter: footer('Margin measured in coins per day', MUTED, 19)
    };
  }

  // ------------------------------------------------------------
  // COORDINATE GRAPH
  // ------------------------------------------------------------

  function makeGraph(maximum, capacity, xmax, ymax, xlabel, ylabel) {
    const origin = P ? pos(-2.88, -4.72) : pos(0.10, -1.98);
    const plotW = P ? 5.87 : 5.83;
    const plotH = P ? 4.40 : 3.50;

    const p = (x, y) =>
      add(origin, plotW * x / maximum, plotH * y / maximum);

    const grid = [];

    for (let n = 1; n <= maximum; n++) {
      grid.push(
        line(p(n, 0), p(n, maximum), GRID, 0.85),
        line(p(0, n), p(maximum, n), GRID, 0.85)
      );
    }

    const axisX = arrow(
      origin,
      add(p(maximum, 0), 0.16, 0),
      X, 3
    );

    const axisY = arrow(
      origin,
      add(p(0, maximum), 0, 0.15),
      Y, 3
    );

    const tickSize = maximum > 6 ? 15 : 18;
    const ticks = [];

    for (let n = 1; n <= maximum; n++) {
      ticks.push(
        line(add(p(n, 0), 0, -0.055), add(p(n, 0), 0, 0.055), X, 1.8),

        text(
          String(n), tickSize, X,
          add(p(n, 0), 0, -0.24),
          0.38, true
        ),

        line(add(p(0, n), -0.055, 0), add(p(0, n), 0.055, 0), Y, 1.8),

        text(
          String(n), tickSize, Y,
          add(p(0, n), -0.24, 0),
          0.32, true
        )
      );
    }

    const zero = text('0', 17, MUTED, add(origin, -0.20, -0.22), 0.3, true);

    const xLabel = text(
      xlabel, P ? 22 : 21, X,
      add(origin, plotW / 2, -0.65),
      plotW + 0.40
    );

    const yLabel = text(
      ylabel, P ? 22 : 21, Y,
      add(origin, plotW / 2, plotH + 0.41),
      plotW + 0.40
    );

    const axes = G(...grid, axisX, axisY, ...ticks, zero, xLabel, yLabel);

    const corners = [
      [0, 0],
      [xmax, 0],
      [xmax, capacity - xmax],
      [capacity - ymax, ymax],
      [0, ymax]
    ];

    const region = new M.Polygon({
      vertices: corners.map(([x, y]) => p(x, y)),
      color: GREEN,
      strokeWidth: 0
    });
    region.setFill(GREEN, 0.16);

    const mixer = line(p(0, capacity), p(capacity, 0), MIX, 3.6);
    const stockX = line(p(xmax, 0), p(xmax, maximum), X, 3.4);
    const stockY = line(p(0, ymax), p(maximum, ymax), Y, 3.4);

    const mixerTag = tag(
      `x + y ≤ ${capacity}`,
      MIX,
      add(p(capacity * 0.25, capacity * 0.75), -0.04, 0.31),
      16,
      2.0
    );

    const xTag = tag(
      `x ≤ ${xmax}`,
      X,
      add(p(xmax, maximum), 0.30, -0.15),
      16,
      1.35
    );

    const yTag = tag(
      `y ≤ ${ymax}`,
      Y,
      add(p(maximum, ymax), -0.61, 0.30),
      16,
      1.35
    );

    const lines = [mixer, stockX, stockY];
    const tags = [mixerTag, xTag, yTag];

    // Labels are placed individually to keep them clear of the axes,
    // the constraint tags and the selected decision.
    const offsets = [
      [0.36, 0.22],
      [0.42, 0.21],
      [0.46, 0.21],
      [0.42, 0.25],
      [0.40, 0.24]
    ];

    const vertices = corners.map(([x, y], j) => {
      const point = p(x, y);
      const [dx, dy] = offsets[j];

      return G(
        glow(point, GREEN, 0.062),
        text(
          `(${x}, ${y})`,
          15, GREEN,
          add(point, dx, dy),
          0.90, true
        )
      );
    });

    // Independent copies of each boundary for brief constraint pulses.
    // The fourth constraint is x ≥ 0: its boundary is the vertical axis.
    // The fifth is y ≥ 0: its boundary is the horizontal axis.
    const flashEnds = [
      [p(0, capacity), p(capacity, 0)],
      [p(xmax, 0), p(xmax, maximum)],
      [p(0, ymax), p(maximum, ymax)],
      [p(0, 0), p(0, maximum)],
      [p(0, 0), p(maximum, 0)]
    ];

    function flashBoundary(j, color) {
      return line(flashEnds[j][0], flashEnds[j][1], color, 7);
    }

    return {
      axes, p, region, lines, tags,
      vertices, flashBoundary,
      maximum, plotW, plotH
    };
  }

  async function revealGraph(graph, duration) {
    await enter([graph.axes], duration * 0.35);

    await play(
      new M.LaggedStart(
        graph.lines.map(m => cr(m, duration * 0.40)),
        { lagRatio: 0.12, runTime: duration * 0.40 }
      )
    );

    graph.lines.forEach(m => live.add(m));

    await enter(graph.tags, duration * 0.25);
  }

  // ------------------------------------------------------------
  // DECISION POINT AND GUIDE LINES
  // ------------------------------------------------------------

  function makeDecision(graph, x, y) {
    const p = graph.p;

    const walk = line(p(0, 0), p(x, 0), X, 7);

    const vertical = dashed(p(x, 0), p(x, y), X, 2.5);
    const horizontal = dashed(p(0, y), p(x, y), Y, 2.5);

    const dot = glow(p(x, y), INK, 0.105);

    const label = tag(
      `(${x}, ${y})`,
      INK,
      add(p(x, y), 0.47, -0.33),
      20,
      1.25
    );

    return { walk, vertical, horizontal, dot, label };
  }

  async function revealDecision(d, duration) {
    await play(cr(d.walk, duration * 0.24));
    live.add(d.walk);

    await play(cr(d.vertical, duration * 0.27));
    live.add(d.vertical);

    await play(
      cr(d.horizontal, duration * 0.31),
      fi(d.dot, duration * 0.31),
      fi(d.label, duration * 0.31)
    );

    [d.horizontal, d.dot, d.label].forEach(m => live.add(m));

    await leave([d.walk], duration * 0.18);
  }

  function objectiveVisual(graph, a, b, margin, x1, x2) {
    const p = graph.p;
    const yy = x => (margin - a * x) / b;

    const start = p(x1, yy(x1));
    const end = p(x2, yy(x2));

    const objective = dashed(start, end, VIOLET, 3.5);

    const dx = end[0] - start[0];
    const dy = end[1] - start[1];
    const length = Math.hypot(dx, dy);

    // Normal to the objective line, pointing toward increasing margin.
    const nx = -dy / length;
    const ny = dx / length;

    const anchor = pos(
      start[0] + dx * 0.36,
      start[1] + dy * 0.36
    );

    const improvement = arrow(
      anchor,
      add(anchor, nx * 0.59, ny * 0.59),
      VIOLET, 3.6, 0.15
    );

    return { objective, improvement };
  }

  async function revealObjective(o, duration) {
    await play(
      cr(o.objective, duration),
      fi(o.improvement, duration)
    );
    live.add(o.objective);
    live.add(o.improvement);
  }

  // ------------------------------------------------------------
  // 0. Complete bakery model.
  // ------------------------------------------------------------

  const model = makeModel('Bakery', 3, 2, 5, 4, 3);
  let footer = model.initialFooter;

  await until(S(0));
  await enter([model.shell, footer], rt(0, 1.35), 0.1);

  // "Why test it?"
  await calm(1, model.rows, MIX);

  // ------------------------------------------------------------
  // 1. Coordinate graph and the three resource boundaries.
  // ------------------------------------------------------------

  const bakery = makeGraph(
    6, 5, 4, 3,
    'x — standard trays per day',
    'y — rich trays per day'
  );

  await until(S(2));
  await revealGraph(bakery, rt(2, 1.75));

  // ------------------------------------------------------------
  // 2. Walk to (2, 2).
  // ------------------------------------------------------------

  const decision = makeDecision(bakery, 2, 2);

  await until(S(3));
  await revealDecision(decision, rt(3, 1.9));

  // "See the point at two across and two up." / "one by one"
  await calm(4, [decision.dot, decision.label], INK);
  await calm(5, model.rows, GREEN);

  // ------------------------------------------------------------
  // 3–7. Test all five constraints separately.
  // ------------------------------------------------------------

  const calculations = [
    '2 + 2 = 4 < 5',
    '2 < 4',
    '2 < 3',
    '2 > 0',
    '2 > 0'
  ];

  const colors = [MIX, X, Y, X, Y];
  const checks = calculations.map((s, j) => model.check(j, s));

  let active = null;

  for (let j = 0; j < 5; j++) {
    const i = 6 + j;

    await until(S(i));

    const duration = rt(i, 1.25);
    const next = model.highlight(j, colors[j]);
    const pulse = bakery.flashBoundary(j, colors[j]);

    if (active) await leave([active], duration * 0.19);

    await play(
      fi(next, duration * 0.38),
      fi(checks[j], duration * 0.38),
      fi(pulse, duration * 0.38)
    );

    [next, checks[j], pulse].forEach(m => live.add(m));

    await leave([pulse], duration * 0.30);
    active = next;
  }

  // ------------------------------------------------------------
  // 8. All five checks pass. Reveal the feasible polygon.
  // ------------------------------------------------------------

  await until(S(11));

  {
    const duration = rt(11, 1.65);

    await leave(
      [active, decision.vertical, decision.horizontal, footer],
      duration * 0.25
    );

    footer = model.footer('FEASIBLE SOLUTION', GREEN, 27);

    await enter([bakery.region, footer], duration * 0.38);

    await enter(
      bakery.vertices,
      duration * 0.37,
      0.10
    );
  }

  // "In other words, a feasible plan is one the bakery can really make."
  await calm(12, [bakery.region], GREEN);

  // ------------------------------------------------------------
  // 9. Evaluate the objective at the chosen feasible decision.
  // Do not move the objective line to an optimal corner.
  // ------------------------------------------------------------

  const objective = objectiveVisual(bakery, 3, 2, 10, 0.28, 3.15);

  await until(S(13));

  {
    const duration = rt(13, 1.35);

    await leave([...bakery.vertices, footer], duration * 0.30);

    footer = model.footer('3 × 2 + 2 × 2', INK, 29);

    await enter([footer], duration * 0.25);
    await revealObjective(objective, duration * 0.45);
  }

  // ------------------------------------------------------------
  // 10. Bakery margin = 10 coins.
  // ------------------------------------------------------------

  await until(S(14));

  footer = await replace(
    footer,
    model.footer('6 + 4 = 10 coins', MIX, 30),
    rt(14, 0.85)
  );

  await play(
    new M.Indicate(decision.dot, {
      color: GREEN,
      runTime: rt(14, 0.35, 0.25)
    })
  );

  // Read the answer back: two and two, ten coins a day.
  await calm(15, [footer, decision.dot], MIX);

  // YOUR TURN: plan (4, 2). The card takes the model panel's place;
  // the graph stays visible.
  const card = P
    ? turnCard(MC[0], MC[1], 6.4, 3.4, 'x = 4,  y = 2', 'x + y ≤ 5 ?')
    : turnCard(MC[0], MC[1], 5.2, 3.4, 'x = 4,  y = 2', 'x + y ≤ 5 ?');

  await until(S(16));
  await leave([model.shell, footer, active], 0.45);
  await enter([...card.parts, card.b, ...card.dots], 0.6);

  await countdown(card, 17);

  // Solve together: mark (4, 2) on the graph, then compare with five.
  const wrong = makeDecision(bakery, 4, 2);

  await until(S(18));
  {
    const sum = card.lineAt('4 + 2 = 6', card.y2, INK);
    await leave([card.b], 0.3);
    await enter([sum], 0.5);
    card.b = sum;
    await revealDecision(wrong, rt(18, 1.6, 0.6));
  }

  await until(S(19));
  {
    const verdict = card.lineAt('6 > 5  not feasible', card.y2, '#fb7185');
    await leave([card.b], 0.3);
    await enter([verdict], 0.5);
    card.b = verdict;
    await play(new M.Indicate(wrong.dot, { color: '#fb7185', scaleFactor: 1.3, runTime: 0.8 }));
  }

  // "Now let us use the same idea in a new place: a juice shop."
  await until(S(20));
  await clear(0.6);

  // ------------------------------------------------------------
  // 10b. THE JUICE-SHOP CASE as a picture, before any maths.
  // Every part is placed on its own (no group is moved afterwards).
  // ------------------------------------------------------------

  const APPLE = C.green || '#86efac';
  const ORANGE = '#fb923c';
  const WOOD = '#94603e';

  // Landscape: one counter. Portrait: bottles on an upper shelf,
  // tank and fruit boxes on the lower counter.
  const shelfY = P ? 1.90 : -2.20;
  const counterY = P ? -2.60 : -2.20;
  const bottleBase = shelfY + 0.21;
  const base = counterY + 0.21;

  function counterAt(y, w) {
    return [
      rect(w, 0.42, pos(0, y), '#c69262', WOOD, 1),
      line(pos(-w / 2 + 0.25, y + 0.07), pos(w / 2 - 0.25, y + 0.07), '#b4825e', 1)
    ];
  }

  function bottle(x, color) {
    const body = rect(0.58, 1.20, pos(x, bottleBase + 0.60), color, color, 0.80);
    const shine = line(pos(x - 0.16, bottleBase + 0.25), pos(x - 0.16, bottleBase + 0.98), '#f8fafc', 2);
    const neck = rect(0.24, 0.30, pos(x, bottleBase + 1.34), color, color, 0.80);
    const cap = rect(0.32, 0.12, pos(x, bottleBase + 1.54), INK, INK, 1);
    return [body, shine, neck, cap];
  }

  const appleXs = P ? [-3.05, -2.35, -1.65] : [-5.55, -4.80, -4.05];
  const orangeXs = P ? [1.65, 2.35, 3.05] : [4.05, 4.80, 5.55];
  const appleCX = appleXs[1];
  const orangeCX = orangeXs[1];

  const shop = [
    ...(P ? counterAt(shelfY, FW - 0.6) : []),
    ...counterAt(counterY, P ? FW - 0.6 : 12.6)
  ];
  const appleBottles = appleXs.flatMap(x => bottle(x, APPLE));
  const orangeBottles = orangeXs.flatMap(x => bottle(x, ORANGE));

  const nameY = bottleBase + 1.95;
  const appleName = text('Apple juice', 26, APPLE, pos(appleCX, nameY), 2.6);
  const orangeName = text('Orange juice', 26, ORANGE, pos(orangeCX, nameY), 2.6);

  const priceY = nameY + 0.62;
  const applePrice = tag('4 coins / litre', MIX, pos(appleCX, priceY), 20, 2.7);
  const orangePrice = tag('3 coins / litre', MIX, pos(orangeCX, priceY), 20, 2.7);

  // Shared tank: eight equal marks, standing on the counter.
  const tankW = 2.40;
  const tankH = P ? 2.30 : 2.35;
  const tankCY = base + tankH / 2;
  const tank = rect(tankW, tankH, pos(0, tankCY), INK, X, 0.06);
  const tankMarks = Array.from({ length: 8 }, (_, k) => {
    const yy = base + 0.18 + (k + 1) * (tankH - 0.36) / 8;
    return line(pos(-tankW / 2 + 0.18, yy), pos(-tankW / 2 + 0.48, yy), MUTED, 1.6);
  });
  const tankName = text('Shared tank', 24, INK, pos(0, base + tankH + 0.30), 2.6);
  const tankLimit = tag('8 litres / day', MIX, pos(0, base + tankH + 0.88), 21, 3.0);

  // Fruit boxes beside the tank.
  const boxX = P ? 2.55 : 2.45;
  function fruitBox(x, color) {
    const box = rect(1.30, 0.80, pos(x, base + 0.40), '#c69262', '#6b4a2a', 1);
    const fruit = [-0.36, 0, 0.36].map(dx => {
      const c = new M.Circle({ radius: 0.17, color, strokeWidth: 1.5 });
      c.setFill(color, 0.9);
      c.moveTo(pos(x + dx, base + 0.97));
      return c;
    });
    return [box, ...fruit];
  }
  const appleBox = fruitBox(-boxX, APPLE);
  const orangeBox = fruitBox(boxX, ORANGE);
  const appleLimit = tag('6 litres', APPLE, pos(-boxX, base + 1.62), 21, 1.9);
  const orangeLimit = tag('4 litres', ORANGE, pos(boxX, base + 1.62), 21, 1.9);

  // 21-24: the shop and its two drinks.
  await until(S(21));
  await enter(shop, rt(21, 0.9));

  await until(S(22));
  await enter([...appleBottles, ...orangeBottles], rt(22, 1.2), 0.04);

  await until(S(23));
  await enter([appleName, orangeName], rt(23, 0.8));

  await calm(24, [appleBottles[0], orangeBottles[0]], INK);

  // 25-28: coin tags.
  await until(S(25));
  await enter([applePrice, orangePrice], rt(25, 0.8));
  await calm(26, [applePrice], MIX);
  await calm(27, [orangePrice], MIX);
  await calm(28, [applePrice], APPLE);

  // 29-31: the shared tank and its limit.
  await until(S(29));
  await enter([tank, ...tankMarks, tankName], rt(29, 1.0), 0.03);

  await until(S(30));
  await enter([tankLimit], rt(30, 0.7));
  await calm(31, tankMarks, MIX);

  // 32-34: fruit boxes, one limit card at a time.
  await until(S(32));
  await enter([...appleBox, ...orangeBox], rt(32, 1.0), 0.05);

  await until(S(33));
  await enter([appleLimit], rt(33, 0.7));

  await until(S(34));
  await enter([orangeLimit], rt(34, 0.7));

  // 35-37: three limits; self-check on seven litres of apple juice.
  await calm(35, [tankLimit, appleLimit, orangeLimit], MIX);
  await calm(36, [appleLimit], APPLE);
  await calm(37, [appleBox[0]], '#fb7185');

  // ------------------------------------------------------------
  // 11. Switch to the juice-shop example.
  // ------------------------------------------------------------

  const juiceModel = makeModel('Juice shop', 4, 3, 8, 6, 4);

  const juice = makeGraph(
    9, 8, 6, 4,
    'x — apple juice (litres per day)',
    'y — orange juice (litres per day)'
  );

  const juiceDecision = makeDecision(juice, 3, 2);

  const juiceChecks = [
    '3 + 2 = 5 < 8',
    '3 < 6',
    '2 < 4',
    '3 > 0',
    '2 > 0'
  ].map((s, j) => juiceModel.check(j, s));

  let juiceFooter = juiceModel.initialFooter;

  await until(S(38));

  {
    const duration = rt(38, 3.4);

    await clear(duration * 0.16);

    await enter(
      [juiceModel.shell, juiceFooter, juice.axes],
      duration * 0.21,
      0.05
    );

    await play(
      ...juice.lines.map(m => cr(m, duration * 0.15)),
      ...juice.tags.map(m => fi(m, duration * 0.15))
    );

    [...juice.lines, ...juice.tags].forEach(m => live.add(m));

  }

  // Decision variables: x = apple litres, y = orange litres.
  await calm(39, [juice.axes], X);
  await calm(40, [juice.axes], Y);

  // The juice model, read row by row.
  await calm(41, [juiceModel.shell.submobjects[2]], MIX);
  await calm(42, [juiceModel.rows[0], juice.lines[0]], MIX);
  await calm(43, [juice.lines[1], juice.lines[2]], INK);
  await calm(44, juiceModel.rows.slice(1), INK);

  // "So the juice shop model has one objective and five constraints."
  await calm(45, juiceModel.rows, GREEN);

  // "Let us test the plan three litres of apple and two of orange."
  await until(S(46));
  await revealDecision(juiceDecision, rt(46, 1.9));

  // "Three plus two is five litres, and five is below eight."
  await until(S(47));
  await enter([juiceChecks[0]], rt(47, 0.7));

  // ------------------------------------------------------------
  // 12. Remaining juice constraints and feasible region.
  // ------------------------------------------------------------

  await until(S(48));

  {
    const duration = rt(48, 2.8);

    await enter(juiceChecks.slice(1), duration * 0.40, 0.27);

    await leave(
      [
        juiceDecision.vertical,
        juiceDecision.horizontal,
        juiceFooter
      ],
      duration * 0.18
    );

    juiceFooter = juiceModel.footer('FEASIBLE SOLUTION', GREEN, 27);

    await enter(
      [juice.region, juiceFooter],
      duration * 0.22
    );

    await enter(juice.vertices, duration * 0.20, 0.08);
  }

  // ------------------------------------------------------------
  // 13. Juice-shop margin = 18 coins.
  // ------------------------------------------------------------

  const juiceObjective = objectiveVisual(juice, 4, 3, 18, 0.40, 4.25);

  await until(S(49));

  {
    const duration = rt(49, 1.45);

    await leave([...juice.vertices, juiceFooter], duration * 0.30);

    juiceFooter = juiceModel.footer('12 + 6 = 18 coins', MIX, 29);

    await enter([juiceFooter], duration * 0.25);
    await revealObjective(juiceObjective, duration * 0.45);
  }

  // ------------------------------------------------------------
  // 14. Compare the two tested decisions.
  // Feasible does not mean proven optimal.
  // ------------------------------------------------------------

  function resultCard(name, x, y, units, margin, center) {
    const w = P ? 6.20 : 5.30;
    const h = P ? 3.18 : 2.85;

    const bg = rect(w, h, center);

    const heading = text(
      name, 31, INK,
      add(center, 0, 1.00),
      w - 0.55
    );

    const values = row(
      [expr(`x = ${x}`, 38), expr(`y = ${y}`, 38)],
      add(center, 0, 0.38),
      0.65,
      w - 0.65
    );

    const unit = text(
      units, 20, MUTED,
      add(center, 0, -0.06),
      w - 0.55
    );

    const result = text(
      `${margin} coins`, 37, MIX,
      add(center, 0, -0.53),
      w - 0.55, true
    );

    const status = tag(
      'FEASIBLE', GREEN,
      add(center, 0, -1.10),
      16,
      w - 0.60
    );

    return G(bg, heading, values, unit, result, status);
  }

  const bakeryCard = resultCard(
    'Bakery', 2, 2, 'trays per day', 10,
    P ? pos(0, 2.05) : pos(-2.92, 0.37)
  );

  const juiceCard = resultCard(
    'Juice shop', 3, 2, 'litres per day', 18,
    P ? pos(0, -1.40) : pos(2.92, 0.37)
  );

  const conclusion = tag(
    'FEASIBLE, NOT YET PROVEN BEST',
    VIOLET,
    P ? pos(0, -3.78) : pos(0, -1.82),
    P ? 21 : 23,
    FW - 1.05
  );

  await until(S(50));

  {
    const duration = rt(50, 2.3);

    await clear(duration * 0.25);

    await enter(
      [bakeryCard, juiceCard],
      duration * 0.48,
      0.15
    );

    await enter([conclusion], duration * 0.27);
  }

  // Recap: check every constraint, then compute the margin.
  await calm(51, [bakeryCard, juiceCard], GREEN);
  await calm(52, [conclusion], VIOLET);

  // Clear the complete stage before the next lesson step.
  const endFade = Math.min(0.55, Math.max(0.10, (E(52) - S(52)) * 0.12));

  await until(Math.max(S(52), E(52) - endFade));
  await clear(endFade);
}
