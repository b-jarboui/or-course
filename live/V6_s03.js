// STEP 03
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const X = C.cyan || '#45D9F5';
  const Y = '#FB923C'; // orange: the narration says orange
  const V = C.violet || '#AD91FF';
  const G = C.green || '#67E8AE';
  const R = '#FF6D82';
  const INK = C.ink || '#F1F5FF';
  const MUTED = C.muted || '#8997B3';
  const CARD = C.card || '#172338';

  // Responsive composition: graph left / explanation right.
  // In portrait, the explanation sits beneath the graph.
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

  // All animations are awaited serially.
  async function enter(...objects) {
    objects.forEach(o => active.add(o));
    await play(...objects.map(o =>
      new M.FadeIn(o, { runTime: 0.65 })
    ));
  }

  async function leave(...objects) {
    const visible = objects.filter(o => o && active.has(o));
    if (!visible.length) return;

    await play(...visible.map(o =>
      new M.FadeOut(o, { runTime: 0.28 })
    ));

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

  // Typeset individual mathematical tokens so x and y retain
  // their respective cyan and pink identities.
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
    const totalWidth = rawWidth * scale;
    let left = center[0] - totalWidth / 2;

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

  for (let i = 1; i <= 5; i++) {
    const a = p(i, 0);
    const b = p(0, i);

    axesParts.push(
      line(
        [a[0], a[1] - 0.065, 0],
        [a[0], a[1] + 0.065, 0],
        X,
        1.7
      ),
      line(
        [b[0] - 0.065, b[1], 0],
        [b[0] + 0.065, b[1], 0],
        Y,
        1.7
      ),
      text(String(i), 20, X, [a[0], a[1] - 0.27, 0]),
      text(String(i), 20, Y, [b[0] - 0.28, b[1], 0])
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

  const mixerGlow = line(p(0, 5), p(5, 0), '#544372', 9);
  const mixerLine = line(p(0, 5), p(5, 0), V, 3.7);

  const eqPos = p(3.38, 4.88);

  const mixerEquation = mathRow(
    [
      ['x', X],
      '+',
      ['y', Y],
      '=',
      ['5', V]
    ],
    25,
    eqPos,
    2.75
  );

  const mixerName = text(
    'Mixer boundary',
    15,
    V,
    [eqPos[0], eqPos[1] - 0.34, 0],
    2.8
  );

  const boundaryLabel = new M.VGroup(
    mixerEquation,
    mixerName
  );

  // ─────────────────────────────────────────────
  // GRAPH MARKERS
  // ─────────────────────────────────────────────

  function marker(x, y, color, labelPos) {
    const pos = p(x, y);

    const haloOuter = circle(pos, 0.24, color, 0.09);
    const haloInner = circle(pos, 0.15, color, 0.23);
    const core = circle(pos, 0.083, color, 1);
    const white = circle(pos, 0.032, '#FFFFFF', 1);

    const coordinate = text(
      `(${x},${y})`,
      23,
      color,
      labelPos,
      1.7,
      true
    );

    return new M.VGroup(
      haloOuter,
      haloInner,
      core,
      white,
      coordinate
    );
  }

  const originMarker = marker(
    0, 0, G,
    p(0.68, 0.52)
  );

  const badMarker = marker(
    4, 3, R,
    p(4.0, 3.55)
  );

  const badGuides = new M.VGroup(
    new M.DashedLine({
      start: p(4, 0),
      end: p(4, 3),
      color: X,
      strokeWidth: 1.8
    }),
    new M.DashedLine({
      start: p(0, 3),
      end: p(4, 3),
      color: Y,
      strokeWidth: 1.8
    })
  );

  // ─────────────────────────────────────────────
  // EXPLANATION CARD
  // ─────────────────────────────────────────────

  let cardNow = null;

  function statusIcon(pos, color, good) {
    const disk = circle(pos, 0.24, color, 0.16);
    const [x, y] = pos;

    const strokes = good
      ? [
          line(
            [x - 0.10, y, 0],
            [x - 0.025, y - 0.085, 0],
            color, 3.5
          ),
          line(
            [x - 0.025, y - 0.085, 0],
            [x + 0.13, y + 0.105, 0],
            color, 3.5
          )
        ]
      : [
          line(
            [x - 0.085, y - 0.085, 0],
            [x + 0.085, y + 0.085, 0],
            color, 3.5
          ),
          line(
            [x - 0.085, y + 0.085, 0],
            [x + 0.085, y - 0.085, 0],
            color, 3.5
          )
        ];

    return new M.VGroup(disk, ...strokes);
  }

  function makeCard({
    title,
    equation,
    detail,
    color = V,
    status = null
  }) {
    const H = 2.12;

    const bg = new M.RoundedRectangle({
      width: BW,
      height: H,
      cornerRadius: 0.22,
      color,
      strokeWidth: 1.5
    });

    bg.setFill(CARD, 0.97);
    bg.moveTo([BX, BY, 0]);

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
      BW - 0.75,
      true
    );

    const formula = mathRow(
      equation,
      P ? 36 : 34,
      [BX, BY + 0.02, 0],
      BW - 0.70
    );

    const parts = [bg, accent, heading, formula];

    if (detail) {
      const dx = status === null ? BX : BX + 0.22;

      const description = text(
        detail,
        19,
        status === null ? MUTED : color,
        [dx, BY - 0.68, 0],
        BW - (status === null ? 0.75 : 1.25),
        status !== null
      );

      if (status !== null) {
        const ix =
          dx - description.getWidth() / 2 - 0.30;

        parts.push(
          statusIcon(
            [ix, BY - 0.68, 0],
            color,
            status
          )
        );
      }

      parts.push(description);
    }

    return new M.VGroup(...parts);
  }

  async function present(spec) {
    if (cardNow) await leave(cardNow);

    cardNow = makeCard(spec);
    await enter(cardNow);
  }

  // ─────────────────────────────────────────────
  // SENTENCE-SYNCHRONISED ANIMATION (re-synced to script.v5)
  // ─────────────────────────────────────────────

  const AMBER = C.amber || '#F8CC79';
  const GRIDC = '#34435B';

  async function calm(i, targets, color = V, cap = 1.1, k = 1.06) {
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
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: AMBER, strokeWidth: 2.2 });
    bg.setFill(CARD, 0.96);
    bg.moveTo([cx, cy, 0]);
    const head = T('YOUR TURN', 30, AMBER);
    head.moveTo([cx, cy + h / 2 - 0.40, 0]);
    const lineAt = (s, y, color = INK) => text(s, 40, color, [cx, y, 0], w - 0.5, true);
    const y2 = cy - 0.30;
    const a = lineAt(line1, cy + 0.36);
    const b = lineAt(line2, y2);
    const r = 0.27, ry = cy - h / 2 + 0.50;
    const track = new M.Circle({ radius: r, color: GRIDC, strokeWidth: 1.5 });
    track.moveTo([cx, ry, 0]);
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.05, color: AMBER, strokeWidth: 0 });
      d.setFill(AMBER, 1);
      d.moveTo([cx + r * Math.cos(ang), ry + r * Math.sin(ang), 0]);
      return d;
    });
    return { parts: [bg, head, a, track], b, dots, lineAt, y2 };
  }

  // 00 — The purple line cuts the graph into two sides.
  await until(S(0));
  active.add(grid);
  active.add(axes);
  active.add(mixerGlow);
  active.add(mixerLine);
  active.add(boundaryLabel);
  await play(
    new M.FadeIn(grid, { runTime: 0.7 }),
    new M.FadeIn(axes, { runTime: 0.7 }),
    new M.Create(mixerGlow, { runTime: 0.9 }),
    new M.Create(mixerLine, { runTime: 0.9 }),
    new M.FadeIn(boundaryLabel, { runTime: 0.9 })
  );

  // 01 — One side: fewer than five trays. The other: more than five.
  const sideLow = polygon([[0, 0], [5, 0], [0, 5]], V, 0.10);
  const sideHigh = polygon([[5, 0], [N, 0], [N, N], [0, N], [0, 5]], R, 0.07);
  const fewer = text('fewer than 5', 18, INK, p(1.25, 1.25), 2.2, true);
  const more = text('more than 5', 18, INK, p(4.25, 3.25), 2.2, true);
  await until(S(1));
  await enter(sideLow, fewer);
  await enter(sideHigh, more);

  // 02 — Which side holds the allowed plans? Test a point.
  await until(S(2));
  await leave(sideLow, sideHigh, fewer, more);
  await present({
    title: 'THE MIXER BOUNDARY',
    equation: [['Which side?', INK]],
    detail: 'Test a point',
    color: V
  });

  // 03 — The easiest point: (0,0).
  await until(S(3));
  await enter(originMarker);

  // 04 — No standard trays and no rich trays.
  await until(S(4));
  await present({
    title: 'TEST THE ORIGIN',
    equation: [['0', X], ',', ['0', Y]],
    detail: 'No trays',
    color: G
  });

  // 05 — Zero plus zero is zero.
  await until(S(5));
  await present({
    title: 'TOTAL TRAYS',
    equation: [['0', X], '+', ['0', Y], '=', '0'],
    detail: 'Standard + rich',
    color: G
  });

  // 06 — Is zero five or less? Yes.
  await until(S(6));
  await present({
    title: 'CHECK THE MIXER',
    equation: [['0', G], '≤', ['5', V]],
    detail: 'Fits in the mixer',
    color: G,
    status: true
  });

  // 07 — The green dot at (0,0) with its green check.
  const goodIcon = statusIcon(p(1.62, 0.52), G, true);
  await until(S(7));
  await enter(goodIcon);
  await play(new M.Indicate(originMarker, { color: G, scaleFactor: 1.15, runTime: 0.8 }));

  // 08 — Test (4,3) on the other side.
  await until(S(8));
  await leave(cardNow);
  cardNow = null;
  await enter(badGuides, badMarker);

  // 09 — Four plus three equals seven.
  await until(S(9));
  await present({
    title: 'TOTAL TRAYS',
    equation: [['4', X], '+', ['3', Y], '=', ['7', R]],
    detail: 'Standard + rich',
    color: R
  });

  // 10 — Is seven five or less? No.
  await until(S(10));
  await present({
    title: 'CHECK THE MIXER',
    equation: [['7', R], '>', ['5', V]],
    detail: 'More than five',
    color: R
  });

  // 11 — The mixer cannot handle it: red dot, red cross.
  const badIcon = statusIcon(p(4.95, 3.55), R, false);
  await until(S(11));
  await present({
    title: 'CHECK THE MIXER',
    equation: [['7', R], '>', ['5', V]],
    detail: 'Not allowed',
    color: R,
    status: false
  });
  await enter(badIcon);

  // 12 — The allowed side contains (0,0), not (4,3).
  await until(S(12));
  await leave(badGuides);
  await present({
    title: 'THE ALLOWED SIDE',
    equation: [['(0,0)', G]],
    detail: 'Not the side of (4,3)',
    color: G,
    status: true
  });

  // 13 — Shade the side that contains (0,0).
  await until(S(13));
  const shadeBands = [];
  for (let i = 0; i < 5; i++) {
    const a = i;
    const b = i + 1;
    const vertices = i === 0
      ? [[0, 0], [b, 0], [0, b]]
      : [[a, 0], [b, 0], [0, b], [0, a]];
    shadeBands.push(polygon(vertices, V, 0.20));
  }
  shadeBands.forEach(o => active.add(o));
  await play(new M.LaggedStart(
    shadeBands.map(o => new M.FadeIn(o, { runTime: 0.48 })),
    { lagRatio: 0.32, runTime: 1.65 }
  ));
  const mixerShade = polygon([[0, 0], [5, 0], [0, 5]], V, 0.20);
  active.add(mixerShade);
  await play(
    ...shadeBands.map(o => new M.FadeOut(o, { runTime: 0.35 })),
    new M.FadeIn(mixerShade, { runTime: 0.35 })
  );
  shadeBands.forEach(o => active.delete(o));

  // 14 — And the line itself? Exactly five trays.
  await until(S(14));
  await leave(badMarker, badIcon, boundaryLabel, goodIcon);
  const edgeHighlight = line(p(0, 5), p(5, 0), V, 4.8);
  active.add(edgeHighlight);
  await play(new M.Create(edgeHighlight, { runTime: 0.8 }));
  await present({
    title: 'ON THE LINE',
    equation: [['x', X], '+', ['y', Y], '=', ['5', V]],
    detail: 'Exactly five trays',
    color: V
  });

  // 15 — Five trays fit: the line is allowed too.
  await until(S(15));
  await present({
    title: 'THE BOUNDARY IS INCLUDED',
    equation: [['x', X], '+', ['y', Y], '=', ['5', V]],
    detail: 'Five trays fit',
    color: V,
    status: true
  });
  await play(new M.Indicate(edgeHighlight, { color: V, scaleFactor: 1.02, runTime: 0.7 }));

  // 16 — The full rule: x + y ≤ 5.
  await until(S(16));
  const inequalityLabel = mathRow(
    [['x', X], '+', ['y', Y], ['≤', V], ['5', V]],
    27, eqPos, 2.75
  );
  const allowedLabel = text('Allowed side', 18, V, p(1.45, 1.95), 2.0, true);
  await enter(inequalityLabel, allowedLabel);
  await present({
    title: 'OUR MIXER RULE',
    equation: [['x', X], '+', ['y', Y], ['≤', V], ['5', V]],
    detail: 'At most five trays',
    color: V
  });

  // 17 — The symbol means: five, or any smaller amount.
  await until(S(17));
  await present({
    title: 'THE SYMBOL',
    equation: [['≤', V]],
    detail: 'Five, or any smaller amount',
    color: V
  });

  // 18 — YOUR TURN: plan (1, 3).
  const TC = P ? [0, BY - 0.30] : [BX, BY];
  const turn = turnCard(TC[0], TC[1], BW, P ? 2.90 : 3.30, 'Plan (1, 3)', 'x + y ≤ 5 ?');
  await until(S(18));
  await leave(cardNow);
  cardNow = null;
  await enter(...turn.parts, turn.b, ...turn.dots);

  // 19 — ⏸ silent pause: the ring empties.
  await until(S(19));
  {
    const t = Math.max(0.5, E(19) - S(19) - 0.15);
    await play(new M.LaggedStart(turn.dots.map(d => new M.FadeOut(d)), { lagRatio: 1, runTime: t }));
    turn.dots.forEach(d => active.delete(d));
  }

  // 20 — Check together: one plus three equals four.
  const testGrey = marker(1, 3, '#A6BBCB', p(0.72, 3.62));
  const testGood = marker(1, 3, G, p(0.72, 3.62));
  await until(S(20));
  {
    const sum = turn.lineAt('1 + 3 = 4', turn.y2, INK);
    await leave(turn.b);
    await enter(sum, testGrey);
    turn.b = sum;
  }

  // 21 — Four is less than five: it fits, inside the purple area.
  await until(S(21));
  {
    const verdict = turn.lineAt('4 ≤ 5  fits', turn.y2, G);
    await leave(turn.b);
    await enter(verdict);
    turn.b = verdict;
    await play(new M.Transform(testGrey, testGood, { runTime: 0.6 }));
    await play(new M.Indicate(mixerShade, { color: V, scaleFactor: 1.0, runTime: 0.6 }));
  }

  // 22 — A rule like this is called a constraint.
  await until(S(22));
  await leave(...turn.parts, turn.b);
  await present({
    title: 'CONSTRAINT',
    equation: [['x', X], '+', ['y', Y], ['≤', V], ['5', V]],
    detail: 'A rule that limits our choices',
    color: V
  });

  // 23 — A rule that every plan must obey.
  await until(S(23));
  await present({
    title: 'CONSTRAINT',
    equation: [['x', X], '+', ['y', Y], ['≤', V], ['5', V]],
    detail: 'Every plan must obey it',
    color: V
  });

  // 24 — Remember: test one easy point, like (0,0).
  await until(S(24));
  await leave(testGrey);
  await present({
    title: 'FIND THE ALLOWED SIDE',
    equation: [['Test (0,0)', G]],
    detail: 'One easy point',
    color: G
  });
  await play(new M.Indicate(originMarker, { color: G, scaleFactor: 1.15, runTime: 0.7 }));

  // 25 — The mixer is one constraint. Next: ingredient constraints.
  await until(S(25));
  await present({
    title: 'MIXER CONSTRAINT',
    equation: [['x', X], '+', ['y', Y], ['≤', V], ['5', V]],
    detail: 'Next: ingredient limits',
    color: V
  });

  // Leave a clean stage for the next module.
  await until(Math.max(S(25), E(25) - 0.65));
  if (active.size) {
    await play(...Array.from(active).map(o => new M.FadeOut(o, { runTime: 0.60 })));
    active.clear();
  }
}
