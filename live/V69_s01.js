// STEP 01
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const BLUE = C.cyan;
  const AMBER = C.amber;
  const INK = C.ink;
  const MUTED = C.muted;
  const GREEN = C.green;
  const CARD = C.card;

  const pt = (x, y) => [x, y, 0];
  const beat = (i, f) => S(i) + (E(i) - S(i)) * f;
  const F = m => new M.FadeIn(m, { runTime: 0.55 });
  const O = m => new M.FadeOut(m, { runTime: 0.45 });

  let live = [];

  // Keep every visual explicitly registered for clean transitions.
  async function add(...objects) {
    live.push(...objects);
    await play(...objects.map(F));
  }

  async function clear() {
    if (!live.length) return;
    const old = live.slice();
    live = [];
    await play(...old.map(O));
  }

  async function remove(...objects) {
    await play(...objects.map(O));
    live = live.filter(m => !objects.includes(m));
  }

  async function replace(old, next) {
    await remove(old);
    await add(next);
    return next;
  }

  function txt(s, size, color, x, y, maxWidth = FW - 1, bold = true) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxWidth) {
      t.scale(maxWidth / t.getWidth());
    }
    t.moveTo(pt(x, y));
    return t;
  }

  function rr(x, y, w, h, color, fill, opacity = 1, stroke = 1.5) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: Math.min(0.16, h * 0.24),
      color,
      strokeWidth: stroke
    });
    r.setFill(fill, opacity);
    r.moveTo(pt(x, y));
    return r;
  }

  function disc(x, y, radius, color, fill, opacity = 1) {
    const c = new M.Circle({
      radius,
      color,
      strokeWidth: 1.5
    });
    c.setFill(fill, opacity);
    c.moveTo(pt(x, y));
    return c;
  }

  function line(a, b, color = MUTED, width = 2.5) {
    return new M.Line({
      start: a,
      end: b,
      color,
      strokeWidth: width
    });
  }

  function head(a, b, color, size = 0.17) {
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);

    const left = pt(
      b[0] - size * Math.cos(ang - 0.55),
      b[1] - size * Math.sin(ang - 0.55)
    );

    const right = pt(
      b[0] - size * Math.cos(ang + 0.55),
      b[1] - size * Math.sin(ang + 0.55)
    );

    return [
      line(left, b, color, 3),
      line(right, b, color, 3)
    ];
  }

  function arrow(x1, y1, x2, y2, color = MUTED) {
    const a = pt(x1, y1);
    const b = pt(x2, y2);

    return new M.VGroup(
      line(a, b, color, 3),
      ...head(a, b, color)
    );
  }

  // Smooth cubic curve, constructed from supported line primitives.
  function curveArrow(a, b, c, d, color, n = 24) {
    const points = [];

    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const u = 1 - t;

      points.push(pt(
        u ** 3 * a[0] +
          3 * u * u * t * b[0] +
          3 * u * t * t * c[0] +
          t ** 3 * d[0],

        u ** 3 * a[1] +
          3 * u * u * t * b[1] +
          3 * u * t * t * c[1] +
          t ** 3 * d[1]
      ));
    }

    const parts = points.slice(1).map(
      (p, i) => line(points[i], p, color, 3)
    );

    parts.push(...head(points[n - 1], points[n], color));

    return new M.VGroup(...parts);
  }

  // Custom side-view delivery van.
  // Identical silhouette for both conditions; colour and wear distinguish them.
  function van(x, y, scale, worn = false) {
    const color = worn ? AMBER : BLUE;
    const dark = "#172333";
    const glass = "#D9F3FA";

    const cargo = rr(
      -0.43, 0.15,
      1.90, 1.20,
      color, color, 0.94
    );

    const cabin = rr(
      0.91, -0.03,
      0.85, 0.85,
      color, color, 0.94
    );

    const sill = rr(
      0, -0.40,
      2.68, 0.24,
      color, color, 1
    );

    const window = rr(
      0.94, 0.14,
      0.52, 0.35,
      dark, glass, 0.94, 1
    );

    const panel = rr(
      -0.43, 0.18,
      1.56, 0.87,
      INK, color, 0.08, 1
    );

    const handle = rr(
      0.77, -0.13,
      0.18, 0.045,
      dark, dark, 0.8, 0
    );

    const light = rr(
      1.30, -0.20,
      0.12, 0.13,
      INK, INK, 0.95, 0
    );

    const bumper = rr(
      1.29, -0.44,
      0.22, 0.13,
      MUTED, MUTED, 1
    );

    const wheel1 = disc(-0.83, -0.51, 0.28, dark, dark);
    const wheel2 = disc(0.83, -0.51, 0.28, dark, dark);

    const hub1 = disc(-0.83, -0.51, 0.12, MUTED, MUTED);
    const hub2 = disc(0.83, -0.51, 0.12, MUTED, MUTED);

    const details = worn
      ? [
          line(pt(-1.07, 0.45), pt(-0.87, 0.22), dark, 2.4),
          line(pt(-0.87, 0.22), pt(-0.66, 0.35), dark, 2.4),
          line(pt(-0.19, -0.12), pt(0.06, 0.01), dark, 2.4)
        ]
      : [
          line(pt(-1.06, 0.48), pt(0.18, 0.48), INK, 1.3)
        ];

    const g = new M.VGroup(
      cargo, cabin, sill, panel, window,
      handle, light, bumper,
      wheel1, wheel2, hub1, hub2,
      ...details
    );

    g.scale(scale);
    g.moveTo(pt(x, y));
    return g;
  }

  function tag(s, color, x, y, size = 22, maxWidth = FW - 1) {
    const g = pill(s, color, size);
    if (g.getWidth() > maxWidth) {
      g.scale(maxWidth / g.getWidth());
    }
    g.moveTo(pt(x, y));
    return g;
  }

  const side = P ? 1.83 : 3.0;
  const pairY = P ? 1.25 : 0.55;
  const pairScale = P ? 0.89 : 1.24;
  const panelW = P ? 3.34 : 4.65;
  const panelH = P ? 4.15 : 3.48;

  function conditionCard(worn, x, mode = "earnings") {
    const color = worn ? AMBER : BLUE;
    const name = worn ? "WORN" : "SOUND";

    const back = rr(
      x, pairY,
      panelW, panelH,
      color, CARD, 0.94, 1.7
    );

    const title = txt(
      name, 24, color,
      x, pairY + panelH / 2 - 0.40,
      panelW - 0.4
    );

    const vehicle = van(
      x, pairY + 0.22,
      pairScale, worn
    );

    let primary;
    let secondary;

    if (mode === "resale") {
      primary = txt(
        worn ? "Resale: 0 coins" : "Resale: 3 coins",
        23, INK,
        x, pairY - panelH / 2 + 0.87,
        panelW - 0.4
      );

      secondary = txt(
        worn ? "REPLACE" : "KEEP",
        24, GREEN,
        x, pairY - panelH / 2 + 0.31,
        panelW - 0.4
      );
    } else {
      primary = txt(
        worn ? "+2 coins" : "+6 coins",
        35, color,
        x, pairY - panelH / 2 + 0.81,
        panelW - 0.4
      );

      secondary = txt(
        "each week",
        18, MUTED,
        x, pairY - panelH / 2 + 0.28,
        panelW - 0.4,
        false
      );
    }

    return new M.VGroup(
      back, title, vehicle, primary, secondary
    );
  }

  // =========================================================
  // 0–1: Recall the delivery van and introduce Part 3.
  // =========================================================

  await until(S(0));

  const introVan = van(
    0,
    P ? 0.75 : 0.35,
    P ? 1.85 : 2.25,
    false
  );

  const introName = txt(
    "Our delivery van",
    34, INK,
    0, P ? -1.45 : -1.65
  );

  await add(introVan, introName);

  await until(S(1));

  const part = tag(
    "SEQUENTIAL DECISIONS · PART 3",
    BLUE,
    0, P ? 3.15 : 2.35,
    20
  );

  await add(part);

  // =========================================================
  // 2: Sound earns six; worn earns two.
  // =========================================================

  await until(S(2));
  await clear();

  const soundCard = conditionCard(false, -side);
  const wornCard = conditionCard(true, side);

  await add(soundCard);

  await until(beat(2, 0.48));
  await add(wornCard);

  // =========================================================
  // 3: Keep or replace at the beginning of a week.
  // =========================================================

  await until(S(3));

  const costY = P ? -2.25 : -1.92;

  const decisionLabel = txt(
    "KEEP  OR  REPLACE",
    21, MUTED,
    0, costY + 0.35
  );

  const cost = txt(
    "Replacement costs 5 coins",
    29, AMBER,
    0, costY - 0.13
  );

  await add(decisionLabel, cost);

  await until(beat(3, 0.60));

  const replacementEarns = txt(
    "Replacement starts sound: +6 coins",
    23, BLUE,
    0, costY - 0.69
  );

  await add(replacementEarns);

  // =========================================================
  // 4: Transition probabilities.
  // Two equal branches from sound; worn remains worn.
  // =========================================================

  await until(S(4));
  await clear();

  const sx = P ? 1.83 : 3.0;
  const vy = P ? -0.35 : -0.56;
  const vs = P ? 0.82 : 1.10;
  const loopStart = vy + (P ? 0.66 : 0.87);
  const loopTop = P ? 3.2 : 2.0;
  const labelY = P ? 2.40 : 1.63;
  const separation = P ? 0.84 : 1.10;

  const soundNode = new M.VGroup(
    van(-sx, vy, vs, false),
    txt(
      "SOUND", 24, BLUE,
      -sx, vy - (P ? 0.95 : 1.16),
      2.8
    )
  );

  const wornNode = new M.VGroup(
    van(sx, vy, vs, true),
    txt(
      "WORN", 24, AMBER,
      sx, vy - (P ? 0.95 : 1.16),
      2.8
    )
  );

  const nextWeek = txt(
    "NEXT WEEK",
    20, MUTED,
    0, P ? 3.70 : 2.53
  );

  await add(soundNode, wornNode, nextWeek);

  const soundLoop = curveArrow(
    pt(-sx - 0.55, loopStart),
    pt(-sx - 1.40, loopTop),
    pt(-sx + 1.40, loopTop),
    pt(-sx + 0.55, loopStart),
    BLUE
  );

  const soundHalf = txt(
    "1/2", 28, BLUE,
    -sx, labelY,
    1.2
  );

  const wearArrow = arrow(
    -sx + separation + 0.13, vy,
    sx - separation - 0.13, vy,
    AMBER
  );

  const wearHalf = txt(
    "1/2", 28, AMBER,
    0, vy + 0.48,
    1.15
  );

  await play(
    new M.LaggedStart(
      [soundLoop, soundHalf, wearArrow, wearHalf].map(F),
      { lagRatio: 0.23, runTime: 1.8 }
    )
  );

  live.push(soundLoop, soundHalf, wearArrow, wearHalf);

  await until(beat(4, 0.70));

  const wornLoop = curveArrow(
    pt(sx - 0.55, loopStart),
    pt(sx - 1.40, loopTop),
    pt(sx + 1.40, loopTop),
    pt(sx + 0.55, loopStart),
    AMBER
  );

  const wornLabel = txt(
    "Stays worn", 20, AMBER,
    sx, labelY,
    P ? 2.7 : 3.5
  );

  await add(wornLoop, wornLabel);

  // =========================================================
  // 5: Recall the previous two-week problem.
  // =========================================================

  await until(S(5));
  await clear();

  const oldCase = tag(
    "PREVIOUS TWO-WEEK CASE",
    MUTED,
    0, P ? 4.10 : 2.55,
    20
  );

  const oldSound = conditionCard(false, -side, "resale");
  const oldWorn = conditionCard(true, side, "resale");

  await add(oldCase, oldSound, oldWorn);

  // =========================================================
  // 6: Replace the finite horizon with a continuing timeline.
  // =========================================================

  await until(S(6));
  await clear();

  const dx = P ? 2.25 : 4.25;
  const xs = [-dx, 0, dx];

  const axisY = P ? 2.20 : 1.25;
  const labelTop = axisY + 0.49;

  // Separate lanes prevent the two payments from overlapping.
  const laneA = P ? 0.65 : 0.10;
  const laneB = P ? -1.55 : -1.25;

  const formulaY = P ? -3.55 : -2.36;

  const baseline = arrow(
    xs[0] - 0.42, axisY,
    xs[2] + 0.64, axisY,
    MUTED
  );

  const ticks = xs.map(x =>
    line(
      pt(x, axisY - 0.12),
      pt(x, axisY + 0.12),
      MUTED,
      3
    )
  );

  const timelineLabels = [
    txt("Today", 25, INK, xs[0], labelTop, dx - 0.1),
    txt("In 1 week", 22, MUTED, xs[1], labelTop, dx - 0.1),
    txt("In 2 weeks", 22, MUTED, xs[2], labelTop, dx - 0.1)
  ];

  const todayHalo = rr(
    xs[0], (laneA + laneB) / 2,
    P ? 1.99 : 2.75,
    P ? 4.28 : 2.85,
    GREEN, GREEN, 0.045, 1.3
  );

  const timeline = new M.VGroup(
    todayHalo,
    baseline,
    ...ticks,
    ...timelineLabels
  );

  const continuing = txt(
    "No planned sale",
    26, INK,
    0, P ? 3.65 : 2.48
  );

  await add(timeline, continuing);

  await until(beat(6, 0.65));

  const discountIdea = txt(
    "Money farther away is worth less today",
    25, MUTED,
    0, formulaY
  );

  await add(discountIdea);

  // A coin stack with fixed topology for smooth transformations.
  // Partial coins use a proportional height.
  function money(value, x, y, color) {
    const parts = [];
    const pitch = P ? 0.16 : 0.145;
    const coinW = P ? 0.88 : 1.06;
    const baseY = y - 0.13;

    for (let k = 0; k < 6; k++) {
      const fraction = Math.max(0, Math.min(1, value - k));
      const h = pitch * Math.max(0.035, fraction);

      parts.push(rr(
        x,
        baseY + k * pitch + h / 2,
        coinW,
        h,
        color,
        color,
        fraction > 0 ? 0.90 : 0,
        fraction > 0 ? 0.8 : 0
      ));
    }

    const number = Number(value.toFixed(2)).toString();

    parts.push(
      txt(
        `${number} coins`,
        26, color,
        x, y - 0.42,
        dx - 0.15
      )
    );

    return new M.VGroup(...parts);
  }

  function discountArrow(from, to, y, color) {
    const start = from - (P ? 0.57 : 0.72);
    const end = to + (P ? 0.57 : 0.72);

    return new M.VGroup(
      arrow(start, y, end, y, color),
      txt(
        "×0.9",
        23, color,
        (from + to) / 2,
        y + 0.31,
        P ? 1.15 : 2.2
      )
    );
  }

  function equation(s, color = INK) {
    return txt(
      s,
      P ? 30 : 36,
      color,
      0, formulaY,
      FW - 1.0
    );
  }

  // =========================================================
  // 7: Six coins one week ahead become 5.4 today.
  // =========================================================

  await until(S(7));

  await remove(continuing, discountIdea);

  const six = money(6, xs[1], laneA, BLUE);
  await add(six);

  await until(beat(7, 0.43));

  const firstDiscount = discountArrow(
    xs[1], xs[0], laneA + 0.17, BLUE
  );

  await add(firstDiscount);

  await play(
    new M.Transform(
      six,
      money(5.4, xs[0], laneA, BLUE),
      { runTime: 1.35 }
    )
  );

  let eq = equation("6 × 0.9 = 5.4", BLUE);
  await add(eq);

  // =========================================================
  // 8: Two coins two weeks ahead. Introduce the exercise.
  // =========================================================

  await until(S(8));

  await remove(firstDiscount, eq);

  const two = money(2, xs[2], laneB, AMBER);
  await add(two);

  const twoStepA = discountArrow(
    xs[2], xs[1], laneB + 0.12, AMBER
  );

  const twoStepB = discountArrow(
    xs[1], xs[0], laneB + 0.12, AMBER
  );

  await until(beat(8, 0.48));
  await add(twoStepA, twoStepB);

  const questionY = P ? -3.38 : -2.31;

  const question = txt(
    "What are 2 coins worth today?",
    26, INK,
    P ? -0.42 : -0.65,
    questionY,
    P ? 5.45 : 9.2
  );

  await add(question);

  // =========================================================
  // 9: Seven-second Your Turn countdown.
  // Each arc represents one second remaining.
  // =========================================================

  await until(S(9));

  const ringX = P ? 3.04 : 4.70;
  const ringY = questionY;
  const ringRadius = P ? 0.32 : 0.37;

  const ringBase = new M.Circle({
    radius: ringRadius,
    color: MUTED,
    strokeWidth: 2
  });

  ringBase.moveTo(pt(ringX, ringY));

  const segments = [];

  for (let k = 0; k < 7; k++) {
    const a0 = Math.PI / 2 - (k + 1) * 2 * Math.PI / 7 + 0.075;
    const a1 = Math.PI / 2 - k * 2 * Math.PI / 7 - 0.075;
    const pieces = [];

    // Construct arcs from small lines to preserve their exact centre.
    for (let j = 0; j < 12; j++) {
      const a = a0 + (a1 - a0) * j / 12;
      const b = a0 + (a1 - a0) * (j + 1) / 12;

      pieces.push(line(
        pt(
          ringX + ringRadius * Math.cos(a),
          ringY + ringRadius * Math.sin(a)
        ),
        pt(
          ringX + ringRadius * Math.cos(b),
          ringY + ringRadius * Math.sin(b)
        ),
        AMBER,
        5
      ));
    }

    segments.push(new M.VGroup(...pieces));
  }

  let count = txt(
    "7", 20, AMBER,
    ringX, ringY,
    0.48
  );

  live.push(ringBase, ...segments, count);

  await play(
    new M.FadeIn(ringBase, { runTime: 0.2 }),
    ...segments.map(m => new M.FadeIn(m, { runTime: 0.2 })),
    new M.FadeIn(count, { runTime: 0.2 })
  );

  for (let k = 1; k < 7; k++) {
    await until(S(9) + k);

    const nextCount = txt(
      String(7 - k),
      20, AMBER,
      ringX, ringY,
      0.48
    );

    await play(
      new M.FadeOut(segments[k - 1], { runTime: 0.2 }),
      new M.Transform(count, nextCount, { runTime: 0.2 })
    );

    live = live.filter(m => m !== segments[k - 1]);
  }

  await until(S(9) + 6.80);

  await play(
    new M.FadeOut(segments[6], { runTime: 0.2 }),
    new M.FadeOut(count, { runTime: 0.2 }),
    new M.FadeOut(ringBase, { runTime: 0.2 })
  );

  live = live.filter(
    m => m !== segments[6] && m !== count && m !== ringBase
  );

  // =========================================================
  // 10: Reveal the two successive discount calculations.
  // =========================================================

  await until(S(10));
  await remove(question, twoStepA, twoStepB);

  const moveA = discountArrow(
    xs[2], xs[1], laneB + 0.12, AMBER
  );

  await add(moveA);

  await play(
    new M.Transform(
      two,
      money(1.8, xs[1], laneB, AMBER),
      { runTime: 1.20 }
    )
  );

  eq = equation("2 × 0.9 = 1.8", AMBER);
  await add(eq);

  await until(beat(10, 0.51));

  await remove(moveA, eq);

  const moveB = discountArrow(
    xs[1], xs[0], laneB + 0.12, AMBER
  );

  await add(moveB);

  await play(
    new M.Transform(
      two,
      money(1.62, xs[0], laneB, AMBER),
      { runTime: 1.20 }
    )
  );

  eq = equation("1.8 × 0.9 = 1.62", AMBER);
  await add(eq);

  // =========================================================
  // 11: Consolidate both present values and name the discount.
  // =========================================================

  await until(S(11));
  await clear();

  const resultW = P ? 6.15 : 5.25;
  const resultH = P ? 2.30 : 2.65;

  function resultCard(x, y, color, title, calculation, value) {
    return new M.VGroup(
      rr(
        x, y,
        resultW, resultH,
        color, CARD, 0.96, 1.8
      ),

      txt(
        title, 22, MUTED,
        x, y + 0.75,
        resultW - 0.4
      ),

      txt(
        calculation, 24, color,
        x, y + 0.18,
        resultW - 0.4
      ),

      txt(
        value, 40, color,
        x, y - 0.56,
        resultW - 0.4
      )
    );
  }

  const r1 = resultCard(
    P ? 0 : -2.90,
    P ? 1.65 : 0.35,
    BLUE,
    "IN 1 WEEK",
    "6 × 0.9",
    "5.4 coins today"
  );

  const r2 = resultCard(
    P ? 0 : 2.90,
    P ? -1.05 : 0.35,
    AMBER,
    "IN 2 WEEKS",
    "2 × 0.9 × 0.9",
    "1.62 coins today"
  );

  await play(
    new M.LaggedStart(
      [F(r1), F(r2)],
      { lagRatio: 0.35, runTime: 1.4 }
    )
  );

  live.push(r1, r2);

  await until(beat(11, 0.50));

  const discount = tag(
    "DISCOUNT = 0.9",
    GREEN,
    0, P ? -3.05 : -1.65,
    28
  );

  await add(discount);

  // Leave a completely empty stage for Step 02.
  await until(Math.max(S(11), E(11) - 0.60));
  await clear();
}
