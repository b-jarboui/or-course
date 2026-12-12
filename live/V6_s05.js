// STEP 05
export default async function (L) {
  const {
    M, S, E, until, play, show, showA,
    T, pill, P, FW, FH, C
  } = L;

  // Measure Unused Capacity
  // Runtime QA: browser rendering requires the course engine and narration audio.

  const CYAN   = C.cyan   || '#38D9F5';
  const PINK = '#FB923C'; // orange: the narration says orange
  const PURPLE = C.violet || '#A78BFA';
  const GREEN  = C.green  || '#58E6B3';
  const GOLD   = C.amber  || '#FFD166';
  const INK    = C.ink    || '#F1F5F9';
  const MUTED  = C.muted  || '#8190A8';
  const CARD   = C.card   || '#142033';

  const v = (x, y) => [x, y, 0];

  // Responsive composition.
  // Landscape: graph left, mixer right.
  // Portrait: graph above, mixer below.

  const O = P ? v(-2.80, -0.45) : v(-5.75, -2.05);
  const U = P ? 0.88 : 0.78;

  const G = (x, y) => v(
    O[0] + x * U,
    O[1] + y * U
  );

  const MX = P ? 0 : 3.65;
  const MY = P ? -2.45 : 0.85;
  const FY = P ? -4.25 : -1.05;

  function text(s, size, color, pos, maxWidth = Infinity) {
    const t = T(s, size, color, true);

    if (t.getWidth() > maxWidth) {
      t.scale(maxWidth / t.getWidth());
    }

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

  function rect(w, h, pos, color, fill, opacity = 1, sw = 1.5) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.12,
      color,
      strokeWidth: sw
    });

    r.setFill(fill, opacity);
    r.moveTo(pos);
    return r;
  }

  function dot(pos, radius, color, opacity = 1) {
    const d = new M.Dot({
      point: pos,
      radius,
      color
    });

    d.setFill(color, opacity);
    return d;
  }

  function tokenRow(tokens, center, size = 28, maxWidth = 4.45) {
    const parts = tokens.map(item => {
      const [s, color] = Array.isArray(item)
        ? item
        : [item, INK];

      return T(s, size, color, true);
    });

    // Scale and place each part on its own: a VGroup scale/moveTo
    // misplaces text in the browser.
    const gap = 0.13;
    const raw = parts.reduce((a, t) => a + t.getWidth(), 0) + gap * (parts.length - 1);
    const k = Math.min(1, maxWidth / raw);
    if (k < 1) parts.forEach(t => t.scale(k));
    const widths = parts.map(t => t.getWidth());
    const total = widths.reduce((a, b) => a + b, 0) + gap * k * (parts.length - 1);

    let cursor = center[0] - total / 2;

    parts.forEach((t, i) => {
      t.moveTo(v(
        cursor + widths[i] / 2,
        center[1]
      ));

      cursor += widths[i] + gap * k;
    });

    return new M.VGroup(...parts);
  }

  // --------------------------------------------------
  // GRAPH
  // --------------------------------------------------

  function makeGraph() {
    const objects = [];

    // Quiet background grid.
    for (let i = 1; i <= 5; i++) {
      objects.push(
        line(G(i, 0), G(i, 5.20), CARD, 1),
        line(G(0, i), G(5.20, i), CARD, 1)
      );
    }

    // Exact feasible polygon:
    // (0,0), (4,0), (4,1), (2,3), (0,3).
    const region = new M.Polygon({
      vertices: [
        G(0, 0),
        G(4, 0),
        G(4, 1),
        G(2, 3),
        G(0, 3)
      ],
      color: GREEN,
      strokeWidth: 2
    });

    region.setFill(GREEN, 0.20);
    objects.push(region);

    // The three constraints.
    objects.push(
      line(G(0, 5), G(5, 0), PURPLE, 4),
      line(G(4, 0), G(4, 5.20), CYAN, 3.4),
      line(G(0, 3), G(5.20, 3), PINK, 3.4)
    );

    // Positive axes.
    objects.push(
      line(G(0, 0), G(5.30, 0), CYAN, 2.8),
      line(G(0, 0), G(0, 5.30), PINK, 2.8)
    );

    // Axis arrowheads.
    objects.push(
      line(
        G(5.30, 0),
        G(5.15, 0.09),
        CYAN,
        2.8
      ),
      line(
        G(5.30, 0),
        G(5.15, -0.09),
        CYAN,
        2.8
      ),
      line(
        G(0, 5.30),
        G(-0.09, 5.15),
        PINK,
        2.8
      ),
      line(
        G(0, 5.30),
        G(0.09, 5.15),
        PINK,
        2.8
      )
    );

    // One-unit ticks and readable numbers.
    for (let i = 1; i <= 5; i++) {
      objects.push(
        line(
          G(i, -0.065),
          G(i, 0.065),
          CYAN,
          1.8
        ),
        line(
          G(-0.065, i),
          G(0.065, i),
          PINK,
          1.8
        ),
        text(
          String(i),
          17,
          CYAN,
          G(i, -0.28)
        ),
        text(
          String(i),
          17,
          PINK,
          G(-0.28, i)
        )
      );
    }

    objects.push(
      text('0', 16, MUTED, G(-0.22, -0.27)),
      text(
        'x = Standard trays/day',
        18,
        CYAN,
        G(2.65, -0.78),
        4.8
      ),
      // y title beside the y axis (rotated): the title band stays empty
      (() => {
        const t = text('y = Rich trays/day', 18, PINK, G(0, 0), 5.0 * U);
        t.rotate(Math.PI / 2);
        t.moveTo(G(-0.85, 2.6));
        return t;
      })()
    );

    // Equations remain beside their own boundaries.
    objects.push(
      text(
        'x + y = 5',
        19,
        PURPLE,
        G(1.38, 4.48),
        2.0
      ),
      text(
        'x ≤ 4',
        18,
        CYAN,
        G(4, 5.40),
        1.25
      ),
      text(
        'y ≤ 3',
        18,
        PINK,
        G(5.62, 3),
        0.95
      )
    );

    objects.push(
      text(
        'Feasible region',
        16,
        GREEN,
        G(1.30, 2.37),
        2.1
      )
    );

    return new M.VGroup(...objects);
  }

  const graph = makeGraph();

  // Glowing point; its geometry stays identical during moves.
  function makePoint(x, y) {
    const p = G(x, y);

    return new M.VGroup(
      dot(p, 0.27, GOLD, 0.09),
      dot(p, 0.19, GOLD, 0.17),
      dot(p, 0.125, GOLD, 0.40),
      dot(p, 0.075, GOLD, 1)
    );
  }

  function coordinateLabel(x, y, offset) {
    const p = G(x, y);

    return text(
      `(${x},${y})`,
      22,
      GOLD,
      v(p[0] + offset[0], p[1] + offset[1]),
      1.2
    );
  }

  const point = makePoint(2, 1);
  let pointLabel = coordinateLabel(2, 1, [0.51, -0.29]);

  // --------------------------------------------------
  // MIXER
  // A physical five-space capacity model.
  // --------------------------------------------------

  const SLOT_PITCH = 0.95;
  const SX = i => MX + (i - 2) * SLOT_PITCH;

  function makeMixer() {
    const parts = [];

    // Base and subtle inset rim.
    parts.push(
      rect(
        5.14, 1.48,
        v(MX, MY - 0.045),
        CARD, CARD, 0.55
      ),
      rect(
        5.14, 1.34,
        v(MX, MY),
        MUTED, CARD, 0.98, 2
      ),
      rect(
        4.89, 1.02,
        v(MX, MY + 0.025),
        MUTED, CARD, 0.55, 1
      )
    );

    // Exactly five separate tray spaces.
    for (let i = 0; i < 5; i++) {
      parts.push(
        rect(
          0.82, 0.78,
          v(SX(i), MY + 0.025),
          MUTED, CARD, 0.50, 1.3
        )
      );
    }

    // Mixer feet.
    parts.push(
      rect(
        0.52, 0.12,
        v(MX - 1.85, MY - 0.76),
        MUTED, MUTED, 0.75
      ),
      rect(
        0.52, 0.12,
        v(MX + 1.85, MY - 0.76),
        MUTED, MUTED, 0.75
      )
    );

    parts.push(
      text(
        'BAKERY MIXER',
        20,
        INK,
        v(MX, MY + 1.02),
        4.5
      )
    );

    return new M.VGroup(...parts);
  }

  function makeTray(i, color) {
    const x = SX(i);
    const y = MY + 0.025;

    const base = rect(
      0.73, 0.62,
      v(x, y - 0.035),
      color, color, 0.19, 2
    );

    const rim = rect(
      0.64, 0.49,
      v(x, y + 0.015),
      color, color, 0.68, 1.5
    );

    const inset = rect(
      0.50, 0.34,
      v(x, y + 0.025),
      color, color, 0.35, 1
    );

    // Three soft highlights give the tray a tangible surface.
    const highlights = [-0.14, 0, 0.14].map(dx =>
      dot(v(x + dx, y + 0.035), 0.045, INK, 0.40)
    );

    const handleL = line(
      v(x - 0.40, y - 0.025),
      v(x - 0.32, y - 0.025),
      color,
      3
    );

    const handleR = line(
      v(x + 0.32, y - 0.025),
      v(x + 0.40, y - 0.025),
      color,
      3
    );

    return new M.VGroup(
      base,
      rim,
      inset,
      ...highlights,
      handleL,
      handleR
    );
  }

  function makeEmptyGlow(i) {
    const x = SX(i);
    const y = MY + 0.025;

    const outer = rect(
      0.83, 0.79,
      v(x, y),
      GOLD, GOLD, 0.065, 1
    );

    const inner = rect(
      0.67, 0.61,
      v(x, y),
      GOLD, GOLD, 0.08, 2
    );

    return new M.VGroup(outer, inner);
  }

  const mixer = makeMixer();

  const trays = [
    makeTray(0, CYAN),
    makeTray(1, CYAN),
    makeTray(2, PINK),
    makeTray(3, CYAN),
    makeTray(4, PINK)
  ];

  const empty3 = makeEmptyGlow(3);
  const empty4 = makeEmptyGlow(4);

  // --------------------------------------------------
  // SINGLE CALCULATION CARD
  // Replace its content rather than accumulating text.
  // --------------------------------------------------

  let formula = null;

  function makeFormula(heading, tokens, color = GOLD, size = 29) {
    const panel = rect(
      5.12, 1.38,
      v(MX, FY),
      color, CARD, 0.96, 1.7
    );

    const title = text(
      heading,
      17,
      color,
      v(MX, FY + 0.39),
      4.55
    );

    const equation = tokenRow(
      tokens,
      v(MX, FY - 0.17),
      size,
      4.50
    );

    return new M.VGroup(panel, title, equation);
  }

  async function replaceFormula(
    heading,
    tokens,
    color = GOLD,
    size = 29
  ) {
    const next = makeFormula(heading, tokens, color, size);

    if (formula) {
      await play(
        new M.FadeOut(formula, { runTime: 0.20 })
      );
    }

    formula = next;

    await play(
      new M.FadeIn(formula, { runTime: 0.38 })
    );
  }

  // --------------------------------------------------
  // SENTENCE-SYNCHRONIZED BEATS (re-synced to script.v5)
  // --------------------------------------------------

  async function calm(i, targets, color = GOLD, cap = 1.1, k = 1.06) {
    await until(S(i));
    const list = targets.filter(Boolean);
    if (!list.length) return;
    const t = Math.max(0.3, Math.min(cap, (E(i) - S(i)) * 0.6));
    await play(new M.LaggedStart(
      list.map(o => new M.Indicate(o, { color, scaleFactor: k })),
      { lagRatio: 0.2, runTime: t }
    ));
  }

  // YOUR TURN card (as in V1): task written big + a countdown ring of dots.
  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: GOLD, strokeWidth: 2.2 });
    bg.setFill(CARD, 0.96);
    bg.moveTo(v(cx, cy));
    const head = T('YOUR TURN', 30, GOLD);
    head.moveTo(v(cx, cy + h / 2 - 0.42));
    const lineAt = (s, y, color = INK) => text(s, 40, color, v(cx, y), w - 0.5);
    const y2 = cy - 0.32;
    const a = lineAt(line1, cy + 0.38);
    const b = lineAt(line2, y2);
    const r = 0.28, ry = cy - h / 2 + 0.52;
    const track = new M.Circle({ radius: r, color: MUTED, strokeWidth: 1.5 });
    track.moveTo(v(cx, ry));
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.05, color: GOLD, strokeWidth: 0 });
      d.setFill(GOLD, 1);
      d.moveTo(v(cx + r * Math.cos(ang), ry + r * Math.sin(ang)));
      return d;
    });
    return { parts: [bg, head, a, track], b, dots, lineAt, y2 };
  }

  const purpleLine = graph.submobjects[11];
  const regionShape = graph.submobjects[10];

  // 0 — Back to the first plan: (2,1).
  await until(S(0));
  await play(new M.FadeIn(graph, { runTime: 0.75 }));
  await play(
    new M.FadeIn(point, { runTime: 0.45 }),
    new M.FadeIn(pointLabel, { runTime: 0.45 })
  );

  // 1 — The point (2,1), inside the green region.
  await calm(1, [point, pointLabel], GOLD, 0.9, 1.2);

  // 2 — How much mixer space does it leave empty?
  await until(S(2));
  await play(new M.FadeIn(mixer, { runTime: 0.75 }));

  // 3 — Two plus one: three trays.
  await until(S(3));
  await replaceFormula('TRAYS IN USE', [['2', CYAN], '+', ['1', PINK], '=', ['3 trays', GOLD]]);

  // 4 — Three spaces full, some spaces empty.
  await until(S(4));
  await play(new M.LaggedStart(
    trays.slice(0, 3).map(t => new M.FadeIn(t)),
    { lagRatio: 0.17, runTime: 0.85 }
  ));
  await play(
    new M.FadeIn(empty3, { runTime: 0.50 }),
    new M.FadeIn(empty4, { runTime: 0.65 })
  );

  // 5 — Five spaces. Five minus three equals two.
  await until(S(5));
  await replaceFormula('UNUSED SPACES', ['5', '−', '3', '=', ['2', GOLD]]);

  // 6 — Two spaces empty: two more trays possible.
  await until(S(6));
  await play(
    new M.Indicate(empty3, { color: GOLD, runTime: 0.80 }),
    new M.Indicate(empty4, { color: GOLD, runTime: 0.80 })
  );
  await replaceFormula('CAPACITY STILL AVAILABLE', [['2 more trays', GOLD]], GOLD, 30);

  // 7 — The name: slack.
  await until(S(7));
  await replaceFormula('SLACK', [['Unused capacity', GOLD]], GOLD, 27);

  // 8 — Slack: the part of a limit that we do not use.
  await until(S(8));
  await replaceFormula('SLACK', [['Part of a limit not used', GOLD]], GOLD, 24);

  // 9 — Take the number of trays away from five.
  await until(S(9));
  await replaceFormula('MIXER SLACK', ['5', '−', ['trays used', GOLD]], GOLD, 26);

  // 10 — Mixer slack = 5 − x − y.
  await until(S(10));
  await replaceFormula('MIXER SLACK', ['5', '−', ['x', CYAN], '−', ['y', PINK]], GOLD, 32);

  // 11 — At our point: x = 2, y = 1.
  await until(S(11));
  await play(new M.Indicate(pointLabel, { color: GOLD, runTime: 0.55 }));
  await replaceFormula('AT OUR PLAN', [['x = 2', CYAN], '     ', ['y = 1', PINK]], GOLD, 27);

  // 12 — First, five minus two equals three.
  await until(S(12));
  await replaceFormula('FIRST, SUBTRACT x', ['5', '−', ['2', CYAN], '=', ['3', GOLD]]);

  // 13 — Then three minus one equals two.
  await until(S(13));
  await replaceFormula('THEN, SUBTRACT y', ['3', '−', ['1', PINK], '=', ['2', GOLD]]);

  // 14 — Slack = two trays, the same as the two empty spaces.
  await until(S(14));
  await replaceFormula('MIXER SLACK', ['5', '−', ['2', CYAN], '−', ['1', PINK], '=', ['2', GOLD]]);
  await play(
    new M.Indicate(empty3, { color: GOLD, runTime: 0.7 }),
    new M.Indicate(empty4, { color: GOLD, runTime: 0.7 })
  );

  // 15 — Move the point towards the purple boundary, to (3,2).
  const movementGuide = new M.DashedLine({ start: G(2, 1), end: G(3, 2), color: GOLD, strokeWidth: 1.5 });
  await until(S(15));
  await play(
    new M.FadeOut(pointLabel, { runTime: 0.25 }),
    new M.FadeOut(formula, { runTime: 0.25 })
  );
  formula = null;
  await play(
    new M.FadeIn(movementGuide, { runTime: 0.5 }),
    new M.Indicate(purpleLine, { color: PURPLE, scaleFactor: 1.02, runTime: 0.8 })
  );

  // 16 — Add one standard and one rich tray: the empty spaces fill.
  await until(S(16));
  await play(
    new M.Transform(point, makePoint(3, 1), { runTime: 1.0 }),
    new M.FadeOut(empty3, { runTime: 1.0 }),
    new M.FadeIn(trays[3], { runTime: 1.0 })
  );
  await play(
    new M.Transform(point, makePoint(3, 2), { runTime: 1.0 }),
    new M.FadeOut(empty4, { runTime: 1.0 }),
    new M.FadeIn(trays[4], { runTime: 1.0 }),
    new M.FadeOut(movementGuide, { runTime: 1.0 })
  );
  pointLabel = coordinateLabel(3, 2, [0.48, -0.36]);
  await play(new M.FadeIn(pointLabel, { runTime: 0.35 }));

  // 17 — Five minus three minus two equals zero.
  await until(S(17));
  await replaceFormula('ON THE MIXER BOUNDARY', ['5', '−', ['3', CYAN], '−', ['2', PINK], '=', ['0', GREEN]], GREEN, 30);

  // 18 — On the boundary all five spaces are used.
  await until(S(18));
  await replaceFormula('ALL MIXER SPACES USED', [['Slack = 0', GREEN]], GREEN, 33);
  await play(new M.LaggedStart(trays.map(t => new M.Indicate(t, { color: GREEN })), { lagRatio: 0.15, runTime: 1.0 }));

  // 19 — YOUR TURN: plan (3,1). The card takes the mixer's place.
  const card = P
    ? turnCard(MX, -3.45, 6.6, 3.2, 'Plan (3, 1)', 'Slack = 5 − x − y ?')
    : turnCard(MX, -0.10, 5.3, 3.4, 'Plan (3, 1)', 'Slack = 5 − x − y ?');
  // the point moves to the asked plan (3, 1) so the graph matches the question
  const label31 = coordinateLabel(3, 1, [0.48, -0.36]);
  await until(S(19));
  await play(
    new M.FadeOut(formula, { runTime: 0.4 }),
    new M.FadeOut(mixer, { runTime: 0.4 }),
    new M.FadeOut(pointLabel, { runTime: 0.4 }),
    new M.Transform(point, makePoint(3, 1), { runTime: 0.6 }),
    ...trays.map(t => new M.FadeOut(t, { runTime: 0.4 }))
  );
  formula = null;
  pointLabel = label31;
  await play(new M.FadeIn(pointLabel, { runTime: 0.3 }),
    ...[...card.parts, card.b, ...card.dots].map(o => new M.FadeIn(o, { runTime: 0.6 })));

  // 20 — ⏸ silent pause: the ring of dots empties.
  await until(S(20));
  {
    const t = Math.max(0.5, E(20) - S(20) - 0.15);
    await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), { lagRatio: 1, runTime: t }));
  }

  // 21 — Check together: five minus three equals two.
  await until(S(21));
  await play(...[...card.parts, card.b].map(o => new M.FadeOut(o, { runTime: 0.4 })));
  // fresh copies: never fade an object back in after it faded out
  const mixer2 = makeMixer();
  const trays2 = [CYAN, CYAN, PINK, CYAN].map((c, i) => makeTray(i, c));
  const emptyB = makeEmptyGlow(4);
  await play(
    new M.FadeIn(mixer2, { runTime: 0.6 }),
    ...trays2.map(t => new M.FadeIn(t, { runTime: 0.6 }))
  );
  await replaceFormula('FIRST, SUBTRACT x', ['5', '−', ['3', CYAN], '=', ['2', GOLD]]);

  // 22 — Then two minus one equals one: slack = one tray.
  await until(S(22));
  await replaceFormula('THEN, SUBTRACT y', ['2', '−', ['1', PINK], '=', ['1', GOLD]]);

  // 23 — One mixer space is still empty.
  await until(S(23));
  await play(new M.FadeIn(emptyB, { runTime: 0.6 }));
  await play(new M.Indicate(emptyB, { color: GOLD, runTime: 0.8 }));

  // 24 — Remember: slack is unused capacity.
  await until(S(24));
  await replaceFormula('SLACK', [['Unused capacity', GOLD]], GOLD, 27);

  // 25 — On the purple line slack is zero; away from it, above zero.
  await until(S(25));
  await replaceFormula('ON THE PURPLE LINE', [['Slack = 0', GREEN]], PURPLE, 30);
  await play(new M.Indicate(purpleLine, { color: PURPLE, scaleFactor: 1.02, runTime: 0.8 }));

  // 26 — Next: the corners, where two edges meet.
  await calm(26, [regionShape], GREEN, 1.0, 1.02);

  // Empty stage for the next step.
  await until(Math.max(S(26), E(26) - 0.55));
  await play(
    new M.FadeOut(graph, { runTime: 0.50 }),
    new M.FadeOut(mixer2, { runTime: 0.50 }),
    new M.FadeOut(point, { runTime: 0.50 }),
    new M.FadeOut(pointLabel, { runTime: 0.50 }),
    new M.FadeOut(formula, { runTime: 0.50 }),
    new M.FadeOut(emptyB, { runTime: 0.50 }),
    ...trays2.map(t => new M.FadeOut(t, { runTime: 0.50 }))
  );
}
