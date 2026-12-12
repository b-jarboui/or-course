// STEP 01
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
  const K = P ? 0.78 : 1.08;

  const p = (x, y) => [x, y, 0];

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
    return new M.VGroup(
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
    const maxW = FW - 0.9;
    if (g.getWidth() > maxW) g.scale(maxW / g.getWidth());
    g.moveTo(p(x, y));
    return g;
  }

  function lag(anims, runTime = 1.2, lagRatio = 0.12) {
    return new M.LaggedStart(anims, { lagRatio, runTime });
  }

  const group = (...items) => new M.VGroup(...items);

  // Track root objects so the next step receives an empty stage.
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

  // ─────────────────────────────────────────────────────────
  // REPAIR HALL: CUSTOM VECTOR CUTAWAY
  // ─────────────────────────────────────────────────────────

  function job(x, y, color = BLUE, k = K) {
    const w = 0.62 * k;
    const h = 0.48 * k;

    return group(
      rect(x, y, w, h, color, 0.25, 0.07 * k),
      line(x - 0.17 * k, y + 0.08 * k,
           x + 0.17 * k, y + 0.08 * k, color, 2.1),
      line(x - 0.17 * k, y - 0.08 * k,
           x + 0.07 * k, y - 0.08 * k, color, 1.7),
      circle(x + 0.19 * k, y - 0.08 * k,
             0.035 * k, color)
    );
  }

  function hall(cx, cy, k = K, limited = true) {
    const X = x => cx + x * k;
    const Y = y => cy + y * k;

    const floor = rect(X(0), Y(0), 6.2 * k, 2.35 * k,
                       MUTED, 0.07, 0.19 * k);
    floor.setFill(CARD, 0.86);

    const waiting = rect(X(-1.12), Y(-0.12),
                         1.82 * k, 1.35 * k,
                         AMBER, limited ? 0.14 : 0.045);

    const benchSpace = rect(X(1.38), Y(-0.12),
                            2.02 * k, 1.35 * k, BLUE, 0.14);

    const bench = rect(X(1.38), Y(0.02),
                       1.55 * k, 0.38 * k, BLUE, 0.22, 0.07);

    const clerk = group(
      circle(X(1.38), Y(0.94), 0.19 * k, INK),
      rect(X(1.38), Y(0.65), 0.44 * k, 0.30 * k,
           INK, 0.65, 0.08 * k)
    );

    const doorPosts = group(
      line(X(-3.12), Y(-0.64), X(-3.12), Y(-0.42), BLUE, 4),
      line(X(-3.12), Y(0.42), X(-3.12), Y(0.64), BLUE, 4)
    );

    const labels = group(
      txt('WAITING', P ? 15 : 17, AMBER,
          X(-1.12), Y(-0.55), true, 1.65 * k),
      txt('REPAIR BENCH', P ? 14 : 16, BLUE,
          X(1.38), Y(-0.55), true, 1.9 * k),
      txt('Door', 16, MUTED, X(-3.12), Y(-1.44), false, 1.15 * k),
      txt('One clerk', P ? 16 : 18, INK,
          X(1.38), Y(1.45), true, 2.0 * k)
    );

    const entrance = arrow(
      X(-4.35), Y(0), X(-3.38), Y(0), BLUE, 0.15 * k
    );

    return {
      visual: group(
        floor, waiting, benchSpace, bench,
        clerk, doorPosts, entrance, labels
      ),
      wait: p(X(-1.12), Y(0.10)),
      repair: p(X(1.38), Y(0.10)),
      outside: p(X(-4.12), Y(0.36)),
      gate: p(X(-3.12), Y(0)),
      X,
      Y
    };
  }

  function closedGate(h) {
    return group(
      line(
        h.X(-3.12), h.Y(-0.43),
        h.X(-3.12), h.Y(0.43), PINK, 5
      ),
      circle(h.X(-3.12), h.Y(0), 0.36 * K, PINK, 0.12)
    );
  }

  const hallY = P ? 0.55 : -0.15;
  let H = hall(P ? 0.32 : 0.48, hallY, K, false);
  let heading = null;
  let detail = null;
  let repairJob = null;
  let waitingJob = null;
  let outsideJob = null;
  let gate = null;

  // ─────────────────────────────────────────────────────────
  // 0 — Recall the repair hall
  // ─────────────────────────────────────────────────────────

  await until(S(0));

  heading = txt('The repair hall', 32, INK, 0, TOP, true);

  await enter(H.visual, heading);

  // ─────────────────────────────────────────────────────────
  // 1 — Context from the previous parts
  // ─────────────────────────────────────────────────────────

  await until(S(1));

  detail = tag('QUEUEING THEORY · PART 4', BLUE, 0, BOTTOM, 18);

  await enter(detail);

  // ─────────────────────────────────────────────────────────
  // 2 — Poisson arrivals: six per hour
  // ─────────────────────────────────────────────────────────

  await until(S(2));

  await leave(detail);

  heading = await replace(
    heading,
    txt('λ = 6 jobs per hour', 34, BLUE, 0, TOP, true)
  );

  outsideJob = job(
    H.outside[0], H.outside[1] + 0.20, BLUE, K * 0.85
  );

  await enter(outsideJob);

  await play(
    new M.Transform(
      outsideJob,
      job(H.wait[0], H.wait[1], BLUE, K),
      { pathArc: -0.25 }
    )
  );

  detail = tag('POISSON ARRIVALS', BLUE, 0, BOTTOM, 20);

  await enter(detail);

  // Illustrate another arrival after an unequal gap.
  await until(S(2) + 0.62 * (E(2) - S(2)));

  const nextJob = job(
    H.outside[0], H.outside[1] + 0.20, BLUE, K * 0.85
  );

  await enter(nextJob);

  await play(
    new M.Transform(
      outsideJob,
      job(H.repair[0], H.repair[1], BLUE, K),
      { pathArc: -0.18 }
    ),
    new M.Transform(
      nextJob,
      job(H.wait[0], H.wait[1], AMBER, K),
      { pathArc: -0.24 }
    )
  );

  repairJob = outsideJob;
  waitingJob = nextJob;

  // ─────────────────────────────────────────────────────────
  // 3 — Exponential repair times and unlimited-room wait
  // ─────────────────────────────────────────────────────────

  await until(S(3));

  heading = await replace(
    heading,
    txt('μ = 8 jobs per busy hour', 32, BLUE, 0, TOP, true)
  );

  detail = await replace(
    detail,
    tag('EXPONENTIAL REPAIR TIMES', BLUE, 0, BOTTOM, 19)
  );

  await play(new M.Indicate(repairJob, { color: BLUE }));

  await until(S(3) + 0.66 * (E(3) - S(3)));

  detail = await replace(
    detail,
    group(
      txt('With room for everyone', 18, MUTED,
          0, BOTTOM + 0.48),
      txt('22.5 minutes waiting', 30, AMBER,
          0, BOTTOM - 0.05, true)
    )
  );

  // ─────────────────────────────────────────────────────────
  // 4 — Introduce the space limit
  // ─────────────────────────────────────────────────────────

  await until(S(4));

  await clearStage();

  H = hall(P ? 0.32 : 0.48, hallY, K, true);

  heading = txt('Now limit the hall', 32, INK, 0, TOP, true);

  await enter(H.visual, heading);

  // ─────────────────────────────────────────────────────────
  // 5 — Two total spaces: M/M/1/2
  // ─────────────────────────────────────────────────────────

  await until(S(5));

  repairJob = job(H.repair[0], H.repair[1], BLUE, K);
  waitingJob = job(H.wait[0], H.wait[1], AMBER, K);

  await enter(repairJob);
  await enter(waitingJob);

  gate = closedGate(H);

  outsideJob = job(
    H.X(-4.12), H.Y(0.38), PINK, K * 0.80
  );

  await enter(gate, outsideJob);

  await play(
    new M.Transform(
      outsideJob,
      job(H.X(-3.62), H.Y(0.38), PINK, K * 0.80)
    )
  );

  await play(
    new M.Transform(
      outsideJob,
      job(H.X(-4.14), H.Y(-0.20), PINK, K * 0.80),
      { pathArc: 0.85 }
    )
  );

  await leave(outsideJob);

  heading = await replace(
    heading,
    txt('M / M / 1 / 2', 40, INK, 0, TOP, true)
  );

  const modelY = P ? -2.95 : -2.12;
  const modelGap = P ? 1.72 : 2.30;

  const modelLabels = group(
    ...[
      ['M', 'Arrivals', BLUE],
      ['M', 'Repair times', BLUE],
      ['1', 'Clerk', GREEN],
      ['2', 'All spaces', AMBER]
    ].map(([symbol, label, color], i) => {
      const x = (i - 1.5) * modelGap;
      return group(
        txt(symbol, 27, color, x, modelY + 0.35, true),
        txt(label, P ? 15 : 17, MUTED, x, modelY - 0.18,
            false, modelGap - 0.12)
      );
    })
  );

  await enter(modelLabels);

  // ─────────────────────────────────────────────────────────
  // 6 — Three-state flow diagram
  // ─────────────────────────────────────────────────────────

  await until(S(6));

  await clearStage();

  const centers = P
    ? [p(0, 2.75), p(0, 0), p(0, -2.75)]
    : [p(-4.25, 0.15), p(0, 0.15), p(4.25, 0.15)];

  const sw = P ? 3.55 : 2.58;
  const sh = P ? 1.55 : 1.82;

  function state(n, cx, cy) {
    const color = n === 2 ? AMBER : BLUE;

    const bg = rect(cx, cy, sw, sh, color,
                    n === 2 ? 0.14 : 0.06, 0.18);
    bg.setFill(CARD, 0.92);

    const slotY = cy + 0.18;
    const slotW = P ? 1.30 : 0.92;
    const separation = P ? 0.79 : 0.60;
    const slotH = P ? 0.72 : 0.80;

    const waitX = cx - separation;
    const repairX = cx + separation;

    const parts = [
      bg,
      rect(waitX, slotY, slotW, slotH, AMBER, 0.08, 0.09),
      rect(repairX, slotY, slotW, slotH, BLUE, 0.08, 0.09),
      line(
        repairX - slotW * 0.32, slotY - 0.25,
        repairX + slotW * 0.32, slotY - 0.25,
        BLUE, 2
      ),
      txt(n === 1 ? '1 job' : `${n} jobs`,
          20, color, cx, cy - sh / 2 + 0.29, true, sw - 0.20)
    ];

    if (n >= 1) parts.push(job(repairX, slotY + 0.05, BLUE, 0.78));
    if (n === 2) parts.push(job(waitX, slotY + 0.05, AMBER, 0.78));

    return group(...parts);
  }

  const states = centers.map((c, n) => state(n, c[0], c[1]));

  heading = txt('Jobs inside the hall', 32, INK, 0, TOP, true);

  await enter(heading);

  await play(lag(states.map(s => new M.FadeIn(s)), 1.6, 0.20));
  states.forEach(s => live.add(s));

  const flowPairs = [];

  for (let i = 0; i < 2; i++) {
    const a = centers[i];
    const b = centers[i + 1];

    if (P) {
      const startY = a[1] - sh / 2 - 0.12;
      const endY = b[1] + sh / 2 + 0.12;
      const midY = (startY + endY) / 2;

      flowPairs.push(group(
        arrow(-0.72, startY, -0.72, endY, BLUE, 0.12),
        txt('6', 22, BLUE, -1.18, midY, true),
        arrow(0.72, endY, 0.72, startY, GREEN, 0.12),
        txt('8', 22, GREEN, 1.18, midY, true)
      ));
    } else {
      const left = a[0] + sw / 2 + 0.12;
      const right = b[0] - sw / 2 - 0.12;
      const midX = (left + right) / 2;

      flowPairs.push(group(
        arrow(left, 0.47, right, 0.47, BLUE),
        txt('6', 22, BLUE, midX, 0.85, true),
        arrow(right, -0.20, left, -0.20, GREEN),
        txt('8', 22, GREEN, midX, -0.59, true)
      ));
    }
  }

  await play(lag(flowPairs.map(g => new M.FadeIn(g)), 1.4, 0.20));
  flowPairs.forEach(g => live.add(g));

  const rateLegend = group(
    txt('Arrivals: 6 jobs/hour', 18, BLUE,
        P ? 0 : -2.65, P ? -4.05 : -1.40, true),
    txt('Repairs: 8 jobs/busy hour', 18, GREEN,
        P ? 0 : 2.65, P ? -4.60 : -1.40, true)
  );

  await enter(rateLegend);

  // ─────────────────────────────────────────────────────────
  // 7 — Relative weights: 1 and 3/4
  // ─────────────────────────────────────────────────────────

  await until(S(7));

  await leave(rateLegend);

  heading = await replace(
    heading,
    txt('6 ÷ 8 = 3/4', 36, BLUE, 0, TOP, true)
  );

  function weightLabel(i, value, color = INK) {
    const c = centers[i];

    return P
      ? tag(value, color, 2.66, c[1], 20)
      : tag(value, color, c[0], -1.24, 23);
  }

  const weights = [
    weightLabel(0, '1', INK),
    weightLabel(1, '3/4', BLUE),
    weightLabel(2, '9/16', AMBER)
  ];

  await enter(weights[0]);

  await play(new M.Indicate(flowPairs[0], { color: BLUE }));

  detail = txt('1 × 3/4 = 3/4', 27, BLUE, 0, BOTTOM, true);

  await enter(weights[1], detail);

  // ─────────────────────────────────────────────────────────
  // 8 — Relative weight of the full hall
  // ─────────────────────────────────────────────────────────

  await until(S(8));

  await play(new M.Indicate(flowPairs[1], { color: AMBER }));

  detail = await replace(
    detail,
    txt('3/4 × 3/4 = 9/16', 28, AMBER, 0, BOTTOM, true)
  );

  await enter(weights[2]);

  // ─────────────────────────────────────────────────────────
  // 9 — Normalize the weights using 37 equal pieces
  // ─────────────────────────────────────────────────────────

  await until(S(9));

  await clearStage();

  heading = txt('Put the weights on the same scale',
                29, INK, 0, TOP, true);

  const counts = [16, 12, 9];
  const colors = [MUTED, BLUE, AMBER];
  const barX = P ? [-2.10, 0, 2.10] : [-3.65, 0, 3.65];
  const base = P ? -2.55 : -1.63;
  const pitch = P ? 0.285 : 0.165;
  const bw = P ? 1.36 : 2.10;

  const bars = counts.map((n, i) =>
    Array.from({ length: n }, (_, j) =>
      rect(
        barX[i],
        base + (j + 0.5) * pitch,
        bw,
        pitch * 0.82,
        colors[i],
        0.77,
        Math.min(0.04, pitch * 0.18)
      )
    )
  );

  const baseline = line(
    barX[0] - bw * 0.78, base - 0.05,
    barX[2] + bw * 0.78, base - 0.05,
    MUTED, 2
  );

  const stateNames = group(
    ...counts.map((_, i) =>
      txt(i === 1 ? '1 job' : `${i} jobs`,
          18, INK, barX[i], base - 0.38, true)
    )
  );

  const fractionLabels = counts.map((n, i) =>
    txt(`${n}/16`, 26, colors[i],
        barX[i], base + n * pitch + 0.34, true)
  );

  const pieceLegend = txt('Each piece = 1/16',
                          17, MUTED, 0, TOP - 0.60);

  await enter(heading, pieceLegend, baseline, stateNames);

  for (let i = 0; i < 3; i++) {
    await play(
      lag(bars[i].map(b => new M.FadeIn(b)), 0.95, 0.055),
      new M.FadeIn(fractionLabels[i])
    );

    bars[i].forEach(b => live.add(b));
    live.add(fractionLabels[i]);
  }

  const total = tag(
    '16 + 12 + 9 = 37',
    BLUE, 0, P ? -3.75 : -2.32, 23
  );

  await enter(total);

  await until(S(9) + 0.73 * (E(9) - S(9)));

  heading = await replace(
    heading,
    txt('Total weight = 37/16', 32, INK, 0, TOP, true)
  );

  const outline = rect(
    barX[2],
    base + 9 * pitch / 2,
    bw + 0.22,
    9 * pitch + 0.22,
    AMBER, 0.025, 0.10
  );

  await enter(outline);

  // ─────────────────────────────────────────────────────────
  // 10 — Probability that the hall is full
  // ─────────────────────────────────────────────────────────

  await until(S(10));

  await clearStage();

  H = hall(P ? 0.32 : 0.48, hallY, K, true);

  repairJob = job(H.repair[0], H.repair[1], BLUE, K);
  waitingJob = job(H.wait[0], H.wait[1], AMBER, K);
  gate = closedGate(H);

  const probability = group(
    txt('9/37', P ? 54 : 46, AMBER, 0, TOP, true),
    txt('Share of time the hall is full',
        20, INK, 0, TOP - 0.66, true)
  );

  await enter(H.visual, repairJob, waitingJob, probability);
  await enter(gate);

  outsideJob = job(H.X(-4.12), H.Y(0.36), PINK, K * 0.80);

  await enter(outsideJob);

  await play(
    new M.Transform(
      outsideJob,
      job(H.X(-3.62), H.Y(0.36), PINK, K * 0.80)
    )
  );

  await play(
    new M.Transform(
      outsideJob,
      job(H.X(-4.14), H.Y(-0.22), PINK, K * 0.80),
      { pathArc: 0.85 }
    )
  );

  await leave(outsideJob);

  detail = tag('9/37 OF ATTEMPTS TURNED AWAY',
               PINK, 0, BOTTOM, 19);

  await enter(detail);

  // ─────────────────────────────────────────────────────────
  // 11 — Both spaces count, including the repair bench
  // ─────────────────────────────────────────────────────────

  await until(S(11));

  const countY = H.Y(-1.82);

  const spaceCount = group(
    txt('Waiting space', 16, AMBER,
        H.wait[0], countY, true, 2.10),
    txt('Repair space', 16, BLUE,
        H.repair[0], countY, true, 2.10)
  );

  await leave(detail);

  await play(
    new M.Indicate(waitingJob, { color: AMBER }),
    new M.Indicate(repairJob, { color: BLUE })
  );

  if (P) {
    await enter(spaceCount);
  }

  detail = group(
    txt('9 out of 37 attempts', 30, PINK,
        0, BOTTOM + (P ? 0.48 : 0.20), true),
    txt('turned away on average', 18, MUTED,
        0, BOTTOM - 0.25)
  );

  await enter(detail);

  // Leave enough time to complete the fade before the next step.
  await until(Math.max(S(11), E(11) - 1.0));
  await clearStage();
}
