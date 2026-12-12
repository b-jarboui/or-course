// STEP 02
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // ─────────────────────────────────────────────────────────
  // PALETTE & RESPONSIVE STAGE
  // ─────────────────────────────────────────────────────────

  const BLUE = C.cyan || '#38CFFF';
  const AMBER = C.amber || '#F6BA55';
  const GREEN = C.green || '#61E6AB';
  const PINK = '#FF779D';
  const INK = C.ink || '#F3F6FC';
  const MUTED = C.muted || '#8493AC';
  const CARD = C.card || '#142034';

  const TOP = P ? 4.75 : 2.35;
  const BOTTOM = P ? -4.65 : -2.35;
  const K = P ? 0.76 : 1.04;

  const p = (x, y) => [x, y, 0];
  const group = (...items) => new M.VGroup(...items);

  function txt(s, size, color, x, y, bold = false, maxW = FW - 0.8) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxW) t.scale(maxW / t.getWidth());
    t.moveTo(p(x, y));
    return t;
  }

  function rect(x, y, w, h, color, opacity = 0.12, radius = 0.14) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth: 2
    });
    r.setFill(color, opacity);
    r.moveTo(p(x, y));
    return r;
  }

  function line(x1, y1, x2, y2, color = MUTED, width = 2) {
    return new M.Line({
      start: p(x1, y1),
      end: p(x2, y2),
      color,
      strokeWidth: width
    });
  }

  function circle(x, y, r, color, opacity = 1) {
    const c = new M.Circle({ radius: r, color, strokeWidth: 1.5 });
    c.setFill(color, opacity);
    c.moveTo(p(x, y));
    return c;
  }

  function arrow(x1, y1, x2, y2, color, head = 0.14) {
    const a = Math.atan2(y2 - y1, x2 - x1);

    return group(
      line(x1, y1, x2, y2, color, 2.6),
      line(
        x2, y2,
        x2 - head * Math.cos(a - Math.PI / 5),
        y2 - head * Math.sin(a - Math.PI / 5),
        color, 2.6
      ),
      line(
        x2, y2,
        x2 - head * Math.cos(a + Math.PI / 5),
        y2 - head * Math.sin(a + Math.PI / 5),
        color, 2.6
      )
    );
  }

  function tag(s, color, x, y, size = 20) {
    const g = pill(s, color, size);
    if (g.getWidth() > FW - 0.9) g.scale((FW - 0.9) / g.getWidth());
    g.moveTo(p(x, y));
    return g;
  }

  function lag(anims, runTime = 1.2, lagRatio = 0.12) {
    return new M.LaggedStart(anims, { lagRatio, runTime });
  }

  const live = new Set();

  async function enter(...items) {
    if (!items.length) return;
    await play(...items.map(o => new M.FadeIn(o)));
    items.forEach(o => live.add(o));
  }

  async function leave(...items) {
    const visible = items.filter(o => o && live.has(o));
    if (!visible.length) return;
    await play(...visible.map(o => new M.FadeOut(o)));
    visible.forEach(o => live.delete(o));
  }

  async function replace(oldObject, newObject) {
    await leave(oldObject);
    await enter(newObject);
    return newObject;
  }

  async function clearStage() {
    await leave(...Array.from(live));
  }

  // A clean calculation panel with automatically fitted lines.
  function equation(rows, x = 0, y = 0, accent = BLUE) {
    const lh = P ? 0.80 : 0.68;

    const labels = rows.map((r, i) =>
      txt(
        r[0],
        r[2] || 32,
        r[1] || INK,
        x,
        y + ((rows.length - 1) / 2 - i) * lh,
        true,
        FW - 1.8
      )
    );

    const width = Math.min(
      FW - 1.0,
      Math.max(...labels.map(t => t.getWidth())) + 0.90
    );

    const bg = rect(
      x, y, width, rows.length * lh + 0.52,
      accent, 0.06, 0.20
    );
    bg.setFill(CARD, 0.86);

    return group(bg, ...labels);
  }

  // Fractions drawn with independent text and a true fraction bar.
  function fraction(num, den, x, y, size = 31, color = INK) {
    const numerator = txt(num, size, color, x, y + 0.37, true);
    const denominator = txt(den, size, color, x, y - 0.37, true);

    const w = Math.max(
      numerator.getWidth(),
      denominator.getWidth()
    ) + 0.28;

    return group(
      numerator,
      line(x - w / 2, y, x + w / 2, y, color, 2.5),
      denominator
    );
  }

  // ─────────────────────────────────────────────────────────
  // VECTOR REPAIR HALL
  // ─────────────────────────────────────────────────────────

  function job(x, y, color = BLUE, k = K) {
    return group(
      rect(x, y, 0.62 * k, 0.48 * k,
           color, 0.25, 0.07 * k),
      line(x - 0.17 * k, y + 0.08 * k,
           x + 0.17 * k, y + 0.08 * k, color, 2),
      line(x - 0.17 * k, y - 0.08 * k,
           x + 0.07 * k, y - 0.08 * k, color, 1.7),
      circle(x + 0.19 * k, y - 0.08 * k, 0.035 * k, color)
    );
  }

  function hall(cx, cy, k = K) {
    const X = x => cx + x * k;
    const Y = y => cy + y * k;

    const floor = rect(X(0), Y(0), 6.2 * k, 2.35 * k,
                       MUTED, 0.08, 0.19 * k);
    floor.setFill(CARD, 0.86);

    const waiting = rect(
      X(-1.12), Y(-0.12), 1.82 * k, 1.35 * k,
      AMBER, 0.14
    );

    const repair = rect(
      X(1.38), Y(-0.12), 2.02 * k, 1.35 * k,
      BLUE, 0.14
    );

    const bench = rect(
      X(1.38), Y(0.02), 1.55 * k, 0.38 * k,
      BLUE, 0.22, 0.07
    );

    const clerk = group(
      circle(X(1.38), Y(0.94), 0.19 * k, INK),
      rect(X(1.38), Y(0.65), 0.44 * k, 0.30 * k,
           INK, 0.65, 0.08 * k)
    );

    const door = group(
      line(X(-3.12), Y(-0.64), X(-3.12), Y(-0.42), GREEN, 4),
      line(X(-3.12), Y(0.42), X(-3.12), Y(0.64), GREEN, 4)
    );

    const labels = group(
      txt('WAITING', 16, AMBER,
          X(-1.12), Y(-0.55), true, 1.65 * k),
      txt('REPAIR BENCH', 15, BLUE,
          X(1.38), Y(-0.55), true, 1.90 * k),
      txt('One clerk', 17, INK,
          X(1.38), Y(1.45), true, 2.0 * k),
      txt('Door', 15, MUTED,
          X(-3.12), Y(-1.44), false, 1.05 * k)
    );

    return {
      visual: group(floor, waiting, repair, bench, clerk, door, labels),
      X,
      Y,
      wait: p(X(-1.12), Y(0.10)),
      repair: p(X(1.38), Y(0.10))
    };
  }

  function closedGate(h) {
    return group(
      line(
        h.X(-3.12), h.Y(-0.43),
        h.X(-3.12), h.Y(0.43), PINK, 5
      ),
      circle(h.X(-3.12), h.Y(0), 0.34 * K, PINK, 0.10)
    );
  }

  let heading = null;
  let detail = null;
  let panel = null;

  // ─────────────────────────────────────────────────────────
  // 0 — Follow attempted arrivals through the door
  // ─────────────────────────────────────────────────────────

  await until(S(0));

  const H = hall(P ? 0.42 : 0.68, P ? 0.8 : -0.10);

  heading = txt('Attempted arrivals', 32, INK, 0, TOP, true);

  const busy = job(H.repair[0], H.repair[1], BLUE);

  const incoming = arrow(
    H.X(-4.38), H.Y(0.40),
    H.X(-3.38), H.Y(0.40), GREEN
  );

  const returning = arrow(
    H.X(-3.38), H.Y(-0.40),
    H.X(-4.38), H.Y(-0.40), PINK
  );

  const flowLabels = group(
    txt('Admitted', 18, GREEN,
        H.X(-3.76), H.Y(1.03), true, 2.15),
    txt('Turned away', 17, PINK,
        H.X(-3.76), H.Y(-1.03), true, 2.15)
  );

  await enter(H.visual, heading, busy);
  await enter(incoming, returning, flowLabels);

  const admittedJob = job(
    H.X(-4.10), H.Y(0.40), GREEN, K * 0.75
  );

  await enter(admittedJob);

  await play(
    new M.Transform(
      admittedJob,
      job(H.wait[0], H.wait[1], AMBER, K),
      { pathArc: -0.22 }
    )
  );

  const gate = closedGate(H);

  await enter(gate);

  const rejectedJob = job(
    H.X(-4.10), H.Y(0.40), PINK, K * 0.75
  );

  await enter(rejectedJob);

  await play(
    new M.Transform(
      rejectedJob,
      job(H.X(-3.60), H.Y(0.24), PINK, K * 0.75)
    )
  );

  await play(
    new M.Transform(
      rejectedJob,
      job(H.X(-4.10), H.Y(-0.36), PINK, K * 0.75),
      { pathArc: 0.90 }
    )
  );

  await leave(rejectedJob);

  detail = tag('COUNT ONLY THE JOBS THAT GET IN',
               GREEN, 0, BOTTOM, 19);

  await enter(detail);

  // ─────────────────────────────────────────────────────────
  // 1 — Visualize the 37 attempted arrivals
  // ─────────────────────────────────────────────────────────

  await until(S(1));

  await clearStage();

  heading = txt('How many get in?', 36, INK, 0, TOP, true);

  const cols = P ? 8 : 13;
  const spacing = P ? 0.68 : 0.60;
  const gridTop = P ? 2.70 : 1.04;

  function attemptCell(i, color, opacity) {
    const row = Math.floor(i / cols);
    const col = i % cols;
    const rowCount = Math.min(cols, 37 - row * cols);

    return rect(
      (col - (rowCount - 1) / 2) * spacing,
      gridTop - row * spacing,
      spacing * 0.79,
      spacing * 0.79,
      color,
      opacity,
      0.08
    );
  }

  const attempts = Array.from({ length: 37 }, (_, i) =>
    attemptCell(i, i < 28 ? MUTED : PINK, i < 28 ? 0.18 : 0.80)
  );

  const attemptLegend = group(
    txt('37 attempts', 22, INK, 0, P ? 3.65 : 1.82, true),
    txt('9 turned away', 21, PINK,
        0, P ? -0.65 : -0.76, true)
  );

  await enter(heading, attemptLegend);

  await play(
    lag(attempts.map(a => new M.FadeIn(a)), 1.8, 0.035)
  );

  attempts.forEach(a => live.add(a));

  detail = txt('37 − 9 = ?', 40, AMBER,
               0, P ? -2.25 : -1.79, true);

  await enter(detail);

  // ─────────────────────────────────────────────────────────
  // 2 — Amber countdown ring, synchronized to the pause
  // ─────────────────────────────────────────────────────────

  await until(S(2));

  await leave(heading);

  heading = txt('Your turn', 34, AMBER, 0, TOP, true);

  await enter(heading);

  const rx = P ? 0 : 5.12;
  const ry = P ? -3.80 : -1.60;
  const rr = P ? 0.48 : 0.42;

  const ringTrack = circle(rx, ry, rr, MUTED, 0.03);
  ringTrack.setFill(CARD, 0.12);

  // Each group is one eighth of the ring.
  // The angles use actual stage coordinates, so all pieces
  // share the same centre without repositioning Arc objects.
  const ringPieces = Array.from({ length: 8 }, (_, sector) =>
    group(
      ...Array.from({ length: 4 }, (_, j) => {
        const i = sector * 4 + j;
        const a = Math.PI / 2 - i * 2 * Math.PI / 32;
        const b = a - 0.88 * 2 * Math.PI / 32;

        return line(
          rx + rr * Math.cos(a),
          ry + rr * Math.sin(a),
          rx + rr * Math.cos(b),
          ry + rr * Math.sin(b),
          AMBER, 3.5
        );
      })
    )
  );

  const timerHand = group(
    circle(rx, ry, 0.045, AMBER),
    line(rx, ry, rx, ry + rr * 0.55, AMBER, 2.5),
    line(rx, ry, rx + rr * 0.30, ry, AMBER, 2.5)
  );

  await enter(ringTrack, timerHand, ...ringPieces);

  const pauseDuration = Math.max(0, E(2) - S(2));

  const countdownStart = S(2) + Math.min(0.85, pauseDuration * 0.12);
  const countdownEnd = E(2) - Math.min(0.20, pauseDuration * 0.05);

  // Use fewer animation calls when the narration pause is short.
  const slices = Math.max(
    1,
    Math.min(8, Math.floor((countdownEnd - countdownStart) / 0.85))
  );

  let removed = 0;

  for (let i = 0; i < slices; i++) {
    const targetTime =
      countdownStart +
      (countdownEnd - countdownStart) * i / slices;

    await until(targetTime);

    const endIndex = Math.round((i + 1) * 8 / slices);

    await leave(...ringPieces.slice(removed, endIndex));

    removed = endIndex;
  }

  // ─────────────────────────────────────────────────────────
  // 3 — Admitted share and admitted rate
  // ─────────────────────────────────────────────────────────

  await until(S(3));

  await leave(ringTrack, timerHand, ...ringPieces);
  await leave(heading, detail, attemptLegend);

  heading = txt('37 − 9 = 28', 42, GREEN, 0, TOP, true);

  await enter(heading);

  // Reveal the admitted group only after the learner's pause.
  await play(
    lag(
      attempts.slice(0, 28).map((a, i) =>
        new M.Transform(a, attemptCell(i, GREEN, 0.78))
      ),
      1.25,
      0.025
    )
  );

  detail = txt('28/37 of attempts get in',
               28, GREEN, 0, P ? -1.05 : -1.15, true);

  await enter(detail);

  await until(S(3) + 0.43 * (E(3) - S(3)));

  await clearStage();

  heading = txt('Rate of admitted jobs', 32, INK, 0, TOP, true);

  const rateEquation = group(
    txt('6', 44, BLUE, -1.75, 0.35, true),
    txt('×', 31, MUTED, -0.65, 0.35, true),
    fraction('28', '37', 0.55, 0.35, 33, GREEN),
    txt('attempts/hour', 17, BLUE, -1.75, -0.40),
    txt('admitted share', 17, GREEN, 0.55, -0.68)
  );

  await enter(heading, rateEquation);

  await until(S(3) + 0.72 * (E(3) - S(3)));

  const exactRate = group(
    fraction('168', '37', 0, P ? -2.0 : -1.52, 34, GREEN),
    txt('jobs/hour', 19, GREEN,
        0, P ? -3.00 : -2.27, true)
  );

  await enter(exactRate);

  // ─────────────────────────────────────────────────────────
  // 4 — Throughput = average completion rate
  // ─────────────────────────────────────────────────────────

  await until(S(4));

  await clearStage();

  const throughputHall = hall(P ? 0.1 : 0.0, P ? 0.35 : -0.12);

  const throughputTitle = group(
    txt('Throughput', 24, MUTED, 0, TOP, true),
    txt('≈ 4.54 jobs/hour', 40, GREEN,
        0, TOP - 0.67, true)
  );

  // Lower the hall in landscape to reserve the result's space.
  if (!P) {
    throughputHall.visual.moveTo(p(0, -0.45));
  }

  const completionY = P ? 0.35 : -0.45;
  const exitStart = P ? 2.46 : 3.24;
  const exitEnd = P ? 3.45 : 5.05;

  const outputArrow = arrow(
    exitStart, completionY, exitEnd, completionY, GREEN, 0.16
  );

  const outputLabel = txt(
    'Repaired',
    17, GREEN,
    (exitStart + exitEnd) / 2,
    completionY - 0.48,
    true,
    P ? 1.35 : 2.10
  );

  await enter(throughputTitle, throughputHall.visual);
  await enter(outputArrow, outputLabel);

  const completed = job(
    P ? 1.05 : 1.43,
    completionY + 0.15,
    BLUE
  );

  await enter(completed);

  await play(
    new M.Transform(
      completed,
      job(exitEnd - 0.25, completionY, GREEN, K * 0.85),
      { pathArc: -0.15 }
    )
  );

  await leave(completed);

  detail = tag('ADMITTED RATE = COMPLETION RATE',
               GREEN, 0, BOTTOM, 19);

  await enter(detail);

  // ─────────────────────────────────────────────────────────
  // 5 — Occupancy contributions from the three states
  // ─────────────────────────────────────────────────────────

  await until(S(5));

  await clearStage();

  heading = txt('Average number inside', 32, INK, 0, TOP, true);

  await enter(heading);

  const stateCenters = P
    ? [p(-1.80, 2.50), p(-1.80, 0), p(-1.80, -2.50)]
    : [p(-3.95, 0.48), p(0, 0.48), p(3.95, 0.48)];

  function occupancyState(n, cx, cy) {
    const w = P ? 2.92 : 2.75;
    const h = P ? 1.63 : 1.55;
    const color = n === 2 ? AMBER : BLUE;

    const bg = rect(cx, cy, w, h, color, 0.06, 0.17);
    bg.setFill(CARD, 0.88);

    const sy = cy + 0.20;
    const sx = 0.62;

    const elements = [
      bg,
      rect(cx - sx, sy, 1.0, 0.73, AMBER, 0.08, 0.09),
      rect(cx + sx, sy, 1.0, 0.73, BLUE, 0.08, 0.09),
      txt(n === 1 ? '1 job' : `${n} jobs`,
          20, color, cx, cy - h / 2 + 0.30, true)
    ];

    if (n >= 1) elements.push(job(cx + sx, sy, BLUE, 0.74));
    if (n === 2) elements.push(job(cx - sx, sy, AMBER, 0.74));

    return group(...elements);
  }

  const occupancyCards = stateCenters.map((c, i) =>
    occupancyState(i, c[0], c[1])
  );

  await play(
    lag(occupancyCards.map(c => new M.FadeIn(c)), 1.4, 0.18)
  );

  occupancyCards.forEach(c => live.add(c));

  function contribution(i, first, result, color) {
    const c = stateCenters[i];
    const x = P ? 1.75 : c[0];
    const y = P ? c[1] : -1.0;

    return group(
      txt(first, 23, INK, x, y + 0.25, true,
          P ? 3.2 : 3.4),
      txt(result, 28, color, x, y - 0.28, true,
          P ? 3.2 : 3.4)
    );
  }

  const contributions = [
    contribution(0, '0 jobs', '= 0', MUTED),
    contribution(1, '1 × 12/37', '= 12/37', BLUE),
    contribution(2, '2 × 9/37', '= 18/37', AMBER)
  ];

  await enter(contributions[0]);

  await until(S(5) + 0.45 * (E(5) - S(5)));

  await play(new M.Indicate(occupancyCards[1], { color: BLUE }));

  await enter(contributions[1]);

  await until(S(5) + 0.73 * (E(5) - S(5)));

  await play(new M.Indicate(occupancyCards[2], { color: AMBER }));

  await enter(contributions[2]);

  // ─────────────────────────────────────────────────────────
  // 6 — Average occupancy = 30/37 ≈ 0.81 jobs
  // ─────────────────────────────────────────────────────────

  await until(S(6));

  const sumLabel = tag(
    '12 + 18 = 30',
    BLUE, 0, P ? -4.25 : -2.10, 22
  );

  await enter(sumLabel);

  await until(S(6) + 0.30 * (E(6) - S(6)));

  heading = await replace(
    heading,
    txt('L = 30/37 ≈ 0.81 jobs', 34, BLUE, 0, TOP, true)
  );

  await leave(sumLabel);

  detail = txt(
    'An average, not a fraction of a real job',
    20, MUTED, 0, BOTTOM, true
  );

  await enter(detail);

  await until(S(6) + 0.67 * (E(6) - S(6)));

  await play(
    lag(
      occupancyCards.map(c => new M.Indicate(c, { color: BLUE })),
      1.8, 0.22
    )
  );

  // ─────────────────────────────────────────────────────────
  // 7 — Little's law: divide occupancy by throughput
  // ─────────────────────────────────────────────────────────

  await until(S(7));

  await clearStage();

  heading = txt("Little's law", 34, INK, 0, TOP, true);

  const law = group(
    txt('Average visit', 27, GREEN, 0, 1.06, true),
    fraction(
      'Average number inside',
      'Throughput',
      0, 0, P ? 24 : 30, INK
    )
  );

  detail = tag('W = L ÷ λ admitted',
               GREEN, 0, BOTTOM, 20);

  await enter(heading, law, detail);

  await until(S(7) + 0.24 * (E(7) - S(7)));

  await leave(law, detail);

  const quotient = group(
    txt('W =', 30, GREEN, -2.12, 0, true),
    fraction('30/37', '168/37', 0, 0, 39, INK),
    txt('hours', 22, MUTED, 2.10, 0, true)
  );

  await enter(quotient);

  const cancelText = txt(
    'The common denominator cancels',
    20, AMBER, 0, P ? -2.0 : -1.35, true
  );

  await enter(cancelText);

  await until(S(7) + 0.55 * (E(7) - S(7)));

  await leave(quotient, cancelText);

  const simplified = group(
    fraction('30', '168', -1.50, 0, 36, BLUE),
    txt('=', 29, MUTED, 0, 0, true),
    fraction('5', '28', 1.50, 0, 36, GREEN),
    txt('hours', 19, MUTED, 1.50, -0.87)
  );

  await enter(simplified);

  detail = tag('DIVIDE BOTH BY 6', BLUE, 0, BOTTOM, 18);

  await enter(detail);

  // ─────────────────────────────────────────────────────────
  // 8 — Convert hours into minutes
  // ─────────────────────────────────────────────────────────

  await until(S(8));

  await clearStage();

  heading = txt('Convert to minutes', 32, INK, 0, TOP, true);

  panel = equation([
    ['5/28 × 60', INK, 38],
    ['= 300/28 minutes', BLUE, 31]
  ], 0, P ? 0.8 : 0.2, BLUE);

  await enter(heading, panel);

  await until(S(8) + 0.45 * (E(8) - S(8)));

  await leave(panel);

  const visitResult = group(
    txt('≈ 10.71', P ? 58 : 52, GREEN, 0, P ? 2.1 : 0.90, true),
    txt('minutes', 24, INK, 0, P ? 1.30 : 0.18, true)
  );

  const tw = P ? FW - 1.25 : 9.80;
  const ty = P ? -1.0 : -0.97;
  const left = -tw / 2;
  const right = tw / 2;

  const wholeVisit = group(
    rect(0, ty, tw, 0.56, GREEN, 0.35, 0.16),
    line(left, ty - 0.49, left, ty + 0.49, GREEN, 2.5),
    line(right, ty - 0.49, right, ty + 0.49, GREEN, 2.5),
    circle(left, ty, 0.13, GREEN),
    circle(right, ty, 0.13, GREEN),
    txt('Entry', 18, INK, left + 0.20, ty - 0.77, true),
    txt('Repair ends', 18, INK, right - 0.55, ty - 0.77, true)
  );

  await enter(visitResult, wholeVisit);

  if (P) {
    detail = tag('THE WHOLE VISIT', GREEN, 0, BOTTOM, 19);
    await enter(detail);
  }

  // ─────────────────────────────────────────────────────────
  // 9 — Common mistake: using all attempted arrivals
  // ─────────────────────────────────────────────────────────

  await until(S(9));

  await clearStage();

  heading = txt('Which rate belongs in Little’s law?',
                30, INK, 0, TOP, true);

  function rateCard(cx, cy, w, h, color, label, value, note) {
    const bg = rect(cx, cy, w, h, color, 0.08, 0.18);
    bg.setFill(CARD, 0.88);

    const top = cy + h / 2;

    return group(
      bg,
      txt(label, 19, color, cx, top - 0.38, true, w - 0.35),
      txt(value, 34, color, cx, cy + 0.04, true, w - 0.40),
      txt(note, 17, INK, cx, cy - 0.63, false, w - 0.40)
    );
  }

  const cardW = P ? 5.8 : 5.25;
  const cardH = P ? 2.0 : 2.15;

  const badX = P ? 0 : -3.0;
  const badY = P ? 2.0 : 0.05;
  const goodX = P ? 0 : 3.0;
  const goodY = P ? -1.0 : 0.05;

  const attemptedRate = rateCard(
    badX, badY, cardW, cardH, PINK,
    'ALL ATTEMPTS',
    '6 jobs/hour',
    'Includes turned-away jobs'
  );

  const admittedRate = rateCard(
    goodX, goodY, cardW, cardH, GREEN,
    'ADMITTED JOBS',
    '168/37 jobs/hour',
    'Only jobs counted inside'
  );

  const cross = group(
    line(
      badX + cardW / 2 - 0.48, badY + cardH / 2 - 0.25,
      badX + cardW / 2 - 0.25, badY + cardH / 2 - 0.48,
      PINK, 3.5
    ),
    line(
      badX + cardW / 2 - 0.48, badY + cardH / 2 - 0.48,
      badX + cardW / 2 - 0.25, badY + cardH / 2 - 0.25,
      PINK, 3.5
    )
  );

  const check = group(
    line(
      goodX + cardW / 2 - 0.57, goodY + cardH / 2 - 0.39,
      goodX + cardW / 2 - 0.46, goodY + cardH / 2 - 0.52,
      GREEN, 3.5
    ),
    line(
      goodX + cardW / 2 - 0.46, goodY + cardH / 2 - 0.52,
      goodX + cardW / 2 - 0.22, goodY + cardH / 2 - 0.22,
      GREEN, 3.5
    )
  );

  await enter(heading, attemptedRate, cross);

  await until(S(9) + 0.28 * (E(9) - S(9)));

  await enter(admittedRate, check);

  await until(S(9) + 0.58 * (E(9) - S(9)));

  detail = tag(
    'COUNT AND TIME THE SAME GROUP',
    GREEN, 0, BOTTOM, 21
  );

  await enter(detail);

  // ─────────────────────────────────────────────────────────
  // 10 — Separate the waiting and repair portions
  // ─────────────────────────────────────────────────────────

  await until(S(10));

  await clearStage();

  heading = txt('How much of the visit is waiting?',
                30, INK, 0, TOP, true);

  await enter(heading);

  panel = equation([
    ['Average repair', MUTED, 20],
    ['60 ÷ 8 = 7.5 minutes', BLUE, 34]
  ], 0, P ? 1.80 : 0.45, BLUE);

  await enter(panel);

  await until(S(10) + 0.35 * (E(10) - S(10)));

  panel = await replace(
    panel,
    equation([
      ['10.71 − 7.5', INK, 38],
      ['≈ 3.21 minutes waiting', AMBER, 28]
    ], 0, P ? 1.80 : 0.90, AMBER)
  );

  // Use the exact underlying proportions:
  // visit = 5/28 hour; repair = 1/8 hour.
  // Waiting is 30% of the visit; repair is 70%.
  const timelineW = P ? FW - 1.2 : 10.5;
  const timelineY = P ? -1.30 : -1.03;
  const timelineH = P ? 0.82 : 0.64;

  const startX = -timelineW / 2;
  const splitX = startX + timelineW * 0.30;
  const endX = timelineW / 2;

  const waitW = timelineW * 0.30;
  const repairW = timelineW * 0.70;

  const waitCenter = startX + waitW / 2;
  const repairCenter = splitX + repairW / 2;

  const waitSegment = rect(
    waitCenter, timelineY,
    waitW - 0.035, timelineH,
    AMBER, 0.64, 0.10
  );

  const repairSegment = rect(
    repairCenter, timelineY,
    repairW - 0.035, timelineH,
    BLUE, 0.55, 0.10
  );

  const waitTime = txt(
    '3.21 min', P ? 20 : 25, INK,
    waitCenter, timelineY, true, waitW - 0.20
  );

  const repairTime = txt(
    '7.5 min', P ? 23 : 27, INK,
    repairCenter, timelineY, true, repairW - 0.22
  );

  const segmentNames = group(
    txt('Waiting', 19, AMBER,
        waitCenter, timelineY + 0.67, true),
    txt('Repair', 19, BLUE,
        repairCenter, timelineY + 0.67, true)
  );

  const markers = group(
    line(
      startX, timelineY - timelineH / 2 - 0.16,
      startX, timelineY + timelineH / 2 + 0.10,
      MUTED, 2
    ),
    line(
      splitX, timelineY - timelineH / 2 - 0.16,
      splitX, timelineY + timelineH / 2 + 0.10,
      INK, 2
    ),
    line(
      endX, timelineY - timelineH / 2 - 0.16,
      endX, timelineY + timelineH / 2 + 0.10,
      MUTED, 2
    )
  );

  const markerLabels = group(
    txt('Entry', 15, MUTED,
        startX + 0.15, timelineY - 0.75, true),
    txt('Repair starts', P ? 14 : 16, INK,
        splitX, timelineY - 0.75, true,
        P ? 1.85 : 2.70),
    txt('Repair ends', P ? 14 : 16, MUTED,
        endX - 0.48, timelineY - 0.75, true,
        P ? 1.55 : 2.40)
  );

  await until(S(10) + 0.65 * (E(10) - S(10)));

  // Remove the calculation before revealing the full timeline.
  await leave(panel);

  const totalVisit = group(
    txt('≈ 10.71 minutes', 36, GREEN,
        0, P ? 2.40 : 0.85, true),
    txt('Total visit', 19, MUTED,
        0, P ? 1.77 : 0.26)
  );

  await enter(totalVisit, markers);

  await play(
    new M.FadeIn(waitSegment),
    new M.FadeIn(waitTime)
  );
  live.add(waitSegment);
  live.add(waitTime);

  await play(
    new M.FadeIn(repairSegment),
    new M.FadeIn(repairTime)
  );
  live.add(repairSegment);
  live.add(repairTime);

  // Position the names lower in landscape to avoid the total label.
  if (!P) {
    segmentNames.moveTo(p(0, timelineY - 1.17));
    markerLabels.moveTo(p(0, timelineY - 0.73));
  }

  await enter(segmentNames, markerLabels);

  // ─────────────────────────────────────────────────────────
  // 11 — Final results, with the visit timeline retained
  // ─────────────────────────────────────────────────────────

  await until(S(11));

  await leave(heading, totalVisit);

  const summary = P
    ? group(
        txt('≈ 4.54 jobs/hour', 38, GREEN,
            0, 4.35, true),
        txt('Throughput', 20, MUTED,
            0, 3.65),
        txt('≈ 10.71 minutes', 38, INK,
            0, 2.35, true),
        txt('Average admitted visit', 20, MUTED,
            0, 1.65)
      )
    : group(
        txt('≈ 4.54 jobs/hour', 34, GREEN,
            -3.15, 1.67, true, 5.85),
        txt('Throughput', 18, MUTED,
            -3.15, 1.08),
        txt('≈ 10.71 minutes', 34, INK,
            3.15, 1.67, true, 5.85),
        txt('Average admitted visit', 18, MUTED,
            3.15, 1.08),
        line(0, 0.88, 0, 2.05, MUTED, 1.5)
      );

  await enter(summary);

  await play(
    new M.Indicate(waitTime, { color: AMBER }),
    new M.Indicate(repairTime, { color: BLUE })
  );

  if (P) {
    detail = tag(
      'WAITING + REPAIR = THE WHOLE VISIT',
      GREEN, 0, BOTTOM, 18
    );

    await enter(detail);
  }

  // All scene-owned objects are removed before step 03.
  // Runtime rendering requires the course's manim-web engine.
  await until(Math.max(S(11), E(11) - 1.0));
  await clearStage();
}
