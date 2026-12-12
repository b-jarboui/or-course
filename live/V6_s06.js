// STEP 06
export default async function (L) {
  const {
    M, S, E, until, play, show, showA,
    T, pill, P, FW, FH, C
  } = L;

  // Calculate a Corner Point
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

  // Match the previous step's graph geometry and colours.

  const O = P ? v(-2.80, -0.45) : v(-5.75, -2.05);
  const U = P ? 0.88 : 0.78;

  const G = (x, y) => v(
    O[0] + x * U,
    O[1] + y * U
  );

  const CORNER = G(4, 1);

  // The graph gently enlarges around the intersection,
  // without cropping either axis or entering the title band.
  const zoomMap = scale => (x, y) => v(
    CORNER[0] + (x - 4) * U * scale,
    CORNER[1] + (y - 1) * U * scale
  );

  const MX = P ? 0 : 3.65;
  const MY = P ? -2.55 : 1.00;

  const EQ1_Y = P ? -2.42 : 1.02;
  const EQ2_Y = P ? -3.85 : -0.65;

  const CHECK_Y = P ? -3.57 : 0.08;
  const CHECK_GAP = P ? 0.58 : 0.62;
  // phone: the slack card sits under the three check rows (it covered them before)
  const SLACK_Y = P ? -5.65 : -2.08;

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

  function makeGraph(scale = 1) {
    const Q = zoomMap(scale);
    const objects = [];

    // The surrounding grid remains deliberately quiet.
    for (let i = 1; i <= 5; i++) {
      objects.push(
        line(Q(i, 0), Q(i, 5.20), CARD, 1),
        line(Q(0, i), Q(5.20, i), CARD, 1)
      );
    }

    const region = new M.Polygon({
      vertices: [
        Q(0, 0),
        Q(4, 0),
        Q(4, 1),
        Q(2, 3),
        Q(0, 3)
      ],
      color: GREEN,
      strokeWidth: 2
    });

    region.setFill(GREEN, 0.20);

    objects.push(region);

    // All three constraints remain visible.
    objects.push(
      line(Q(0, 5), Q(5, 0), PURPLE, 3.5),
      line(Q(4, 0), Q(4, 5.20), CYAN, 3.2),
      line(Q(0, 3), Q(5.20, 3), PINK, 2.8)
    );

    // Positive axes.
    objects.push(
      line(Q(0, 0), Q(5.30, 0), CYAN, 2.8),
      line(Q(0, 0), Q(0, 5.30), PINK, 2.8)
    );

    // Arrowheads.
    objects.push(
      line(
        Q(5.30, 0),
        Q(5.15, 0.09),
        CYAN,
        2.8
      ),
      line(
        Q(5.30, 0),
        Q(5.15, -0.09),
        CYAN,
        2.8
      ),
      line(
        Q(0, 5.30),
        Q(-0.09, 5.15),
        PINK,
        2.8
      ),
      line(
        Q(0, 5.30),
        Q(0.09, 5.15),
        PINK,
        2.8
      )
    );

    // One-unit ticks and numbers.
    for (let i = 1; i <= 5; i++) {
      objects.push(
        line(
          Q(i, -0.065),
          Q(i, 0.065),
          CYAN,
          1.8
        ),
        line(
          Q(-0.065, i),
          Q(0.065, i),
          PINK,
          1.8
        ),
        text(
          String(i),
          17,
          CYAN,
          Q(i, -0.28)
        ),
        text(
          String(i),
          17,
          PINK,
          Q(-0.28, i)
        )
      );
    }

    objects.push(
      text('0', 16, MUTED, Q(-0.22, -0.27)),
      text(
        'x = Standard trays/day',
        18,
        CYAN,
        Q(2.65, -0.78),
        4.8
      ),
      // y title beside the y axis (rotated): the title band stays empty
      (() => {
        const t = text('y = Rich trays/day', 18, PINK, Q(0, 0), 5.0 * U * scale);
        t.rotate(Math.PI / 2);
        t.moveTo(Q(-0.85, 2.6));
        return t;
      })(),
      text(
        'x + y = 5',
        19,
        PURPLE,
        Q(1.38, 4.48),
        2.0
      ),
      text(
        'x = 4',
        18,
        CYAN,
        Q(4, 5.40),
        1.25
      ),
      text(
        'y ≤ 3',
        18,
        PINK,
        Q(5.62, 3),
        0.95
      ),
      text(
        'Feasible region',
        16,
        GREEN,
        Q(1.30, 2.37),
        2.1
      )
    );

    return new M.VGroup(...objects);
  }

  // Start slightly wider, then enlarge the graph smoothly.
  const graph = makeGraph(0.91);

  // Emphasize only the boundaries involved in this intersection.
  const focusX = line(
    G(4, 0.06),
    G(4, 2.45),
    CYAN,
    6
  );

  const focusMixer = line(
    G(2.55, 2.45),
    G(4.94, 0.06),
    PURPLE,
    6
  );

  function makeCornerMarker() {
    return new M.VGroup(
      dot(CORNER, 0.32, GOLD, 0.075),
      dot(CORNER, 0.24, GOLD, 0.13),
      dot(CORNER, 0.16, GOLD, 0.30),
      dot(CORNER, 0.105, GOLD, 1)
    );
  }

  const marker = makeCornerMarker();

  const intersectionTag = text(
    'Intersection',
    18,
    GOLD,
    v(CORNER[0] + 1.04, CORNER[1] + 0.45),
    1.85
  );

  // Reveal the coordinates only after solving the equations.
  const cornerLabel = text(
    '(4,1)',
    25,
    GOLD,
    v(CORNER[0] + 0.60, CORNER[1] + 0.38),
    1.20
  );

  const cornerConnector = line(
    v(CORNER[0] + 0.13, CORNER[1] + 0.11),
    v(CORNER[0] + 0.31, CORNER[1] + 0.24),
    GOLD,
    1.5
  );

  // --------------------------------------------------
  // COLOUR-CODED EQUATION CARDS
  // --------------------------------------------------

  function makeEquation(
    heading,
    tokens,
    y,
    color,
    size = 30
  ) {
    const panel = rect(
      5.10, 1.38,
      v(MX, y),
      color, CARD, 0.96, 2
    );

    const title = text(
      heading,
      17,
      color,
      v(MX, y + 0.39),
      4.50
    );

    const equation = tokenRow(
      tokens,
      v(MX, y - 0.17),
      size,
      4.50
    );

    return new M.VGroup(panel, title, equation);
  }

  let eqX = null;
  let eqWork = null;

  async function replaceWork(
    heading,
    tokens,
    color = PURPLE,
    size = 30
  ) {
    const next = makeEquation(
      heading,
      tokens,
      EQ2_Y,
      color,
      size
    );

    if (eqWork) {
      await play(
        new M.FadeOut(eqWork, {
          runTime: 0.20
        })
      );
    }

    eqWork = next;

    await play(
      new M.FadeIn(eqWork, {
        runTime: 0.40
      })
    );
  }

  // --------------------------------------------------
  // PHYSICAL MIXER
  // Identical visual language to STEP 05.
  // --------------------------------------------------

  const SLOT_PITCH = 0.95;
  const SX = i => MX + (i - 2) * SLOT_PITCH;

  function makeMixer() {
    const parts = [];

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

    for (let i = 0; i < 5; i++) {
      parts.push(
        rect(
          0.82, 0.78,
          v(SX(i), MY + 0.025),
          MUTED, CARD, 0.50, 1.3
        )
      );
    }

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
      ),
      text(
        'BAKERY MIXER',
        20,
        INK,
        v(MX, MY + 1.02),
        4.50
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

    const highlights = [-0.14, 0, 0.14].map(dx =>
      dot(
        v(x + dx, y + 0.035),
        0.045,
        INK,
        0.40
      )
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

  const mixer = makeMixer();

  // Exactly four standard trays and one rich tray.
  const trays = [
    makeTray(0, CYAN),
    makeTray(1, CYAN),
    makeTray(2, CYAN),
    makeTray(3, CYAN),
    makeTray(4, PINK)
  ];

  // --------------------------------------------------
  // COMPACT CONSTRAINT VALIDATION
  // --------------------------------------------------

  function makeCheck(heading, tokens, color, y) {
    const panel = rect(
      5.10, 0.53,
      v(MX, y),
      color, CARD, 0.92, 1.3
    );

    const checkCircle = dot(
      v(MX - 2.18, y),
      0.14,
      GREEN,
      0.17
    );

    // A drawn check avoids dependence on a font's check glyph.
    const tickA = line(
      v(MX - 2.25, y),
      v(MX - 2.19, y - 0.06),
      GREEN,
      2.8
    );

    const tickB = line(
      v(MX - 2.19, y - 0.06),
      v(MX - 2.08, y + 0.08),
      GREEN,
      2.8
    );

    const title = text(
      heading,
      17,
      color,
      v(MX - 1.04, y),
      1.80
    );

    const equation = tokenRow(
      tokens,
      v(MX + 1.12, y),
      23,
      2.25
    );

    return new M.VGroup(
      panel,
      checkCircle,
      tickA,
      tickB,
      title,
      equation
    );
  }

  const checkMixer = makeCheck(
    'Mixer',
    [
      ['4', CYAN],
      '+',
      ['1', PINK],
      '=',
      ['5', GREEN]
    ],
    PURPLE,
    CHECK_Y
  );

  const checkStandard = makeCheck(
    'Standard dough',
    [
      ['4', CYAN],
      '≤',
      ['4', GREEN]
    ],
    CYAN,
    CHECK_Y - CHECK_GAP
  );

  const checkRich = makeCheck(
    'Rich dough',
    [
      ['1', PINK],
      '≤',
      ['3', GREEN]
    ],
    PINK,
    CHECK_Y - 2 * CHECK_GAP
  );

  function makeSlackCard() {
    const panel = rect(
      5.10, 1.06,
      v(MX, SLACK_Y),
      GREEN, CARD, 0.98, 2
    );

    const title = text(
      'MIXER SLACK',
      16,
      GREEN,
      v(MX, SLACK_Y + 0.29),
      4.50
    );

    const equation = tokenRow(
      [
        '5',
        '−',
        ['4', CYAN],
        '−',
        ['1', PINK],
        '=',
        ['0', GREEN]
      ],
      v(MX, SLACK_Y - 0.15),
      29,
      4.40
    );

    return new M.VGroup(panel, title, equation);
  }

  const slackCard = makeSlackCard();

  // --------------------------------------------------
  // SENTENCE-SYNCHRONIZED BEATS (re-synced to script.v5)
  // --------------------------------------------------

  const fi = (o, t = 0.5) => new M.FadeIn(o, { runTime: t });
  const fo = (o, t = 0.4) => new M.FadeOut(o, { runTime: t });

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

  function glowAt(pos, color) {
    return new M.VGroup(
      dot(pos, 0.32, color, 0.075),
      dot(pos, 0.24, color, 0.13),
      dot(pos, 0.16, color, 0.30),
      dot(pos, 0.105, color, 1)
    );
  }

  // 0 — Why corners? The best plan sits at one.
  await until(S(0));
  await play(fi(graph, 0.75));
  await play(new M.Transform(graph, makeGraph(1), { runTime: 1.00 }));

  // 1 — We must learn to find a corner exactly.
  await until(S(1));
  await play(new M.Indicate(graph.submobjects[10], { color: GREEN, scaleFactor: 1.02, runTime: 0.9 }));

  // 2 — Where the blue line meets the purple line.
  await until(S(2));
  await play(
    new M.Create(focusX, { runTime: 0.75 }),
    new M.Create(focusMixer, { runTime: 0.75 })
  );

  // 3 — Their meeting point: an intersection.
  await until(S(3));
  await play(fi(marker, 0.55), fi(intersectionTag, 0.55));

  // 4 — It is also a corner of the green region.
  await until(S(4));
  await play(new M.Indicate(marker, { color: GOLD, runTime: 0.80 }));

  // 5 — The blue line says x = 4.
  await until(S(5));
  eqX = makeEquation('STANDARD DOUGH BOUNDARY', [['x', CYAN], '=', ['4', CYAN]], EQ1_Y, CYAN, 34);
  await play(fi(eqX, 0.45), new M.Indicate(focusX, { color: CYAN, runTime: 0.65 }));

  // 6 — The purple line says x + y = 5.
  await until(S(6));
  await replaceWork('MIXER BOUNDARY', [['x', CYAN], '+', ['y', PINK], '=', '5'], PURPLE, 32);
  await play(new M.Indicate(focusMixer, { color: PURPLE, runTime: 0.70 }));

  // 7 — Both facts are true at the corner: use them together to find y.
  await until(S(7));
  await play(new M.Indicate(eqX, { color: CYAN, runTime: 0.60 }));
  await replaceWork('FIND y', [['x', CYAN], '+', ['y', PINK], '=', '5'], PURPLE, 32);

  // 8 — In the purple rule, replace x with four.
  await until(S(8));
  await replaceWork('REPLACE x WITH 4', [['x', CYAN], '→', ['4', CYAN]], PURPLE, 34);

  // 9 — We get 4 + y = 5.
  await until(S(9));
  await replaceWork('SUBSTITUTE x = 4', [['4', CYAN], '+', ['y', PINK], '=', '5'], PURPLE, 33);

  // 10 — Subtract four from both sides.
  await until(S(10));
  await replaceWork('SUBTRACT 4 FROM BOTH SIDES',
    [['4', CYAN], '+', ['y', PINK], ['− 4', CYAN], '=', '5', ['− 4', CYAN]], PURPLE, 26);

  // 11 — 5 − 4 = 1, so y = 1.
  await until(S(11));
  await replaceWork('SOLVE FOR y', [['y', PINK], '=', '5', '−', ['4', CYAN], '=', ['1', PINK]], PINK, 31);

  // 12 — The corner (4,1): four standard, one rich.
  await until(S(12));
  await play(fo(intersectionTag, 0.25));
  await play(
    new M.Create(cornerConnector, { runTime: 0.35 }),
    fi(cornerLabel, 0.45),
    new M.Flash(marker.submobjects[3], { color: GOLD, runTime: 0.65 })
  );
  await replaceWork('CORNER (4,1)', [['x = 4', CYAN], '     ', ['y = 1', PINK]], GOLD, 29);

  // 13 — Check it against every rule.
  await until(S(13));
  await play(fo(eqX, 0.30), fo(eqWork, 0.30), fo(focusX, 0.30), fo(focusMixer, 0.30));
  eqX = null;
  eqWork = null;
  await play(
    fi(mixer, 0.50),
    new M.LaggedStart(trays.map(tray => new M.FadeIn(tray)), { lagRatio: 0.11, runTime: 1.05 })
  );

  // 14 — The mixer: 4 + 1 = 5.
  await until(S(14));
  await play(fi(checkMixer, 0.40));

  // 15 — Standard dough: four trays use all four portions.
  await until(S(15));
  await play(
    fi(checkStandard, 0.40),
    ...trays.slice(0, 4).map(tray => new M.Indicate(tray, { color: CYAN, runTime: 0.70 }))
  );

  // 16 — Rich dough: one tray, below three.
  await until(S(16));
  await play(fi(checkRich, 0.40), new M.Indicate(trays[4], { color: PINK, runTime: 0.70 }));

  // 17 — So (4,1) is a plan we can really make.
  await until(S(17));
  await play(new M.Indicate(marker, { color: GREEN, runTime: 0.80 }));

  // 18 — Mixer slack: 5 − 4 − 1 = 0.
  await until(S(18));
  await play(fi(slackCard, 0.55));

  // 19 — All the standard dough and all the mixer space.
  await until(S(19));
  await play(
    new M.Indicate(checkMixer, { color: PURPLE, runTime: 0.85 }),
    new M.Indicate(checkStandard, { color: CYAN, runTime: 0.85 })
  );

  // 20 — A second corner on the purple line, at the top of the region.
  const TOP = G(2, 3);
  const marker2q = glowAt(TOP, MUTED);
  const focusY = line(G(0.6, 3), G(3.4, 3), PINK, 6);
  const focusMixer2 = line(G(0.9, 4.1), G(3.1, 1.9), PURPLE, 6);
  await until(S(20));
  await play(
    fo(mixer), fo(checkMixer), fo(checkStandard), fo(checkRich), fo(slackCard),
    ...trays.map(t => fo(t))
  );
  await play(fi(marker2q, 0.6));

  // 21 — YOUR TURN: the orange line y = 3 meets the purple line.
  const card = P
    ? turnCard(MX, -3.45, 6.6, 3.2, 'y = 3,  x + y = 5', 'x = ?')
    : turnCard(MX, 0.20, 5.3, 3.4, 'y = 3,  x + y = 5', 'x = ?');
  await until(S(21));
  await play(
    new M.Create(focusY, { runTime: 0.7 }),
    new M.Create(focusMixer2, { runTime: 0.7 })
  );
  await play(...[...card.parts, card.b, ...card.dots].map(o => fi(o, 0.6)));

  // 22 — ⏸ silent pause: the ring of dots empties.
  await until(S(22));
  {
    const t = Math.max(0.5, E(22) - S(22) - 0.15);
    await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), { lagRatio: 1, runTime: t }));
  }

  // 23 — Together: three takes the place of y: x + 3 = 5.
  await until(S(23));
  {
    const next = card.lineAt('x + 3 = 5', card.y2, INK);
    await play(fo(card.b, 0.3));
    await play(fi(next, 0.5));
    card.b = next;
  }

  // 24 — Subtract three: 5 − 3 = 2, so x = 2.
  await until(S(24));
  {
    const next = card.lineAt('x = 5 − 3 = 2', card.y2, CYAN);
    await play(fo(card.b, 0.3));
    await play(fi(next, 0.5));
    card.b = next;
  }

  // 25 — The second corner is (2,3).
  const marker2 = glowAt(TOP, GOLD);
  const label2 = text('(2,3)', 25, GOLD, v(TOP[0] - 0.62, TOP[1] + 0.40), 1.2);
  await until(S(25));
  await play(...[...card.parts, card.b].map(o => fo(o, 0.4)));
  await play(new M.Transform(marker2q, marker2, { runTime: 0.6 }), fi(label2, 0.6));
  await replaceWork('SECOND CORNER (2,3)', [['x = 2', CYAN], '     ', ['y = 3', PINK]], GOLD, 29);

  // 26 — Remember: take the two lines that meet there, and solve them together.
  await until(S(26));
  await play(
    new M.Indicate(focusY, { color: PINK, scaleFactor: 1.03, runTime: 0.8 }),
    new M.Indicate(focusMixer2, { color: PURPLE, scaleFactor: 1.03, runTime: 0.8 })
  );
  await replaceWork('TO FIND A CORNER', [['Solve its 2 lines together', GOLD]], GOLD, 24);

  // 27 — Careful: not every meeting point is an allowed plan.
  const tease = glowAt(G(4, 3), MUTED);
  const teaseLabel = text('(4,3) ?', 22, MUTED, v(G(4, 3)[0] + 0.62, G(4, 3)[1] + 0.42), 1.3);
  await until(S(27));
  await play(fi(tease, 0.6), fi(teaseLabel, 0.6));

  // Fade absolutely everything before the next step.
  await until(Math.max(S(27), E(27) - 0.55));
  await play(
    fo(graph, 0.5), fo(marker, 0.5), fo(cornerLabel, 0.5), fo(cornerConnector, 0.5),
    fo(marker2q, 0.5), fo(label2, 0.5), fo(focusY, 0.5), fo(focusMixer2, 0.5),
    fo(eqWork, 0.5), fo(tease, 0.5), fo(teaseLabel, 0.5)
  );
}
