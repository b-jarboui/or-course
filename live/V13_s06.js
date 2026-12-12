// STEP 06
// V13 — Reach the Cheapest Mix
// Synchronized with all 49 narration sentences.
// Browser rendering and actual audio timing require integration testing.

export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const X = C.cyan;
  const Y = '#F472B6';
  const BLUE = '#60A5FA';
  const GREEN = '#4ADE80';
  const TEAL = '#2DD4BF';
  const ORANGE = '#FB923C';
  const GOLD = '#FBBF24';
  const RED = '#FB7185';

  const O = P ? [-2.75, -4.85, 0] : [-5.90, -2.28, 0];
  const U = P ? 0.92 : 0.91;
  const SIDE = P ? [0, 2.50, 0] : [3.65, 0.05, 0];
  const CENTER = P ? [0, 0.10, 0] : [0, -0.10, 0];

  const sideWidth = P ? 6.45 : 5.20;
  const fullWidth = P ? 6.65 : 10.80;

  const pt = (x, y) => [
    O[0] + x * U,
    O[1] + y * U,
    0
  ];

  const fi = (...objects) => objects.filter(Boolean).map(
    m => new M.FadeIn(m, { runTime: 0.55 })
  );

  const fo = (...objects) => objects.filter(Boolean).map(
    m => new M.FadeOut(m, { runTime: 0.40 })
  );

  async function pulse(m, color = GOLD) {
    await play(new M.Indicate(m, {
      color,
      runTime: 0.75
    }));
  }

  function text(s, size, color, pos, bold = true) {
    const t = T(s, size, color, bold);
    t.moveTo(pos);
    return t;
  }

  function eq(parts, size, pos, maxw = FW - 1.5) {
    const items = parts.map(part => {
      const [s, c] = Array.isArray(part)
        ? part
        : [part, C.ink];

      return T(s, size, c, true);
    });

    const gap = 0.075;
    const widths = items.map(t => t.getWidth());

    const width = widths.reduce((a, b) => a + b, 0)
      + gap * (items.length - 1);

    const scale = Math.min(1, maxw / width);
    let left = pos[0] - width * scale / 2;
    items.forEach((t, i) => {
      if (scale < 1) t.scale(scale);
      t.moveTo([left + widths[i] * scale / 2, pos[1], pos[2]]);
      left += (widths[i] + gap) * scale;
    });

    return new M.VGroup(...items);
  }

  function line(a, b, color, width = 3) {
    return new M.Line({
      start: pt(...a),
      end: pt(...b),
      color,
      strokeWidth: width
    });
  }

  function rectangle(pos, w, h, color) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.22,
      color,
      strokeWidth: 1.8
    });

    r.setFill(C.card, 0.97);
    r.moveTo(pos);

    return r;
  }

  function card(
    title,
    rows,
    color = GOLD,
    pos = CENTER,
    width = fullWidth,
    compact = false
  ) {
    const w = width;

    const h = compact
      ? Math.max(2.65, 1.30 + rows.length * 0.82)
      : (P ? 7.70 : 4.65);

    const background = rectangle(pos, w, h, color);

    const heading = text(
      title,
      compact ? 19 : 23,
      color,
      [pos[0], pos[1] + h / 2 - 0.42, 0]
    );

    if (heading.getWidth() > w - 0.65) {
      heading.scale((w - 0.65) / heading.getWidth());
    }

    const pitch = compact
      ? 0.82
      : (P ? 1.30 : 0.83);

    const bodyCenter = pos[1] - (compact ? 0.25 : 0.20);

    const body = rows.map((row, i) => eq(
      row,
      compact ? 30 : (P ? 42 : 43),
      [
        pos[0],
        bodyCenter + (rows.length - 1) * pitch / 2 - i * pitch,
        0
      ],
      w - 0.72
    ));

    return new M.VGroup(background, heading, ...body);
  }

  function sideCard(title, rows, color = GOLD) {
    return card(title, rows, color, SIDE, sideWidth, true);
  }

  function graph() {
    const shading = new M.Polygon({
      vertices: [
        pt(0, 3),
        pt(3, 0),
        pt(5.15, 0),
        pt(5.15, 5.15),
        pt(0, 5.15)
      ],
      color: TEAL,
      strokeWidth: 0
    });

    shading.setFill(TEAL, 0.18);

    const grid = [];

    for (let i = 1; i <= 5; i++) {
      grid.push(
        line([i, 0], [i, 5.15], '#263649', 1),
        line([0, i], [5.15, i], '#263649', 1)
      );
    }

    const axes = [
      new M.Arrow({
        start: pt(0, 0),
        end: pt(5.35, 0),
        color: X,
        strokeWidth: 3
      }),

      new M.Arrow({
        start: pt(0, 0),
        end: pt(0, 5.35),
        color: Y,
        strokeWidth: 3
      }),

      text('0', 17, C.muted, [
        O[0] - 0.18,
        O[1] - 0.23,
        0
      ])
    ];

    for (let i = 1; i <= 5; i++) {
      const px = pt(i, 0);
      const py = pt(0, i);

      axes.push(
        text(String(i), 17, X, [
          px[0],
          px[1] - 0.24,
          0
        ]),

        text(String(i), 17, Y, [
          py[0] - 0.27,
          py[1],
          0
        ]),

        line([i, -0.05], [i, 0.05], X, 2),
        line([-0.05, i], [0.05, i], Y, 2)
      );
    }

    axes.push(
      text('Blue flour, x (kg)', 20, X, [
        pt(2.65, 0)[0],
        O[1] - 0.62,
        0
      ]),

      text('Green flour, y (kg)', 20, Y, [
        O[0] + 1.82,
        pt(0, 5.35)[1] - 0.04,
        0
      ])
    );

    const minBoundary = line(
      [0, 3],
      [3, 0],
      ORANGE,
      3.5
    );

    const exactBoundary = line(
      [0, 2.5],
      [5, 0],
      BLUE,
      4
    );

    const minLabel = text(
      'x + y = 3',
      18,
      ORANGE,
      pt(1.12, 3.05)
    );

    const orderLabel = text(
      'x + 2y = 5',
      18,
      BLUE,
      pt(3.65, 1.35)
    );

    const sideLabel = text(
      'x + y ≥ 3',
      18,
      TEAL,
      pt(3.15, 4.10)
    );

    return new M.VGroup(
      shading,
      ...grid,
      ...axes,
      minBoundary,
      exactBoundary,
      minLabel,
      orderLabel,
      sideLabel
    );
  }

  function glow(x, y, color = GREEN) {
    const point = pt(x, y);

    const outer = new M.Dot({
      point,
      radius: 0.25,
      color
    });

    outer.setFill(color, 0.12);

    const inner = new M.Dot({
      point,
      radius: 0.15,
      color
    });

    inner.setFill(color, 0.28);

    const core = new M.Dot({
      point,
      radius: 0.084,
      color
    });

    return new M.VGroup(outer, inner, core);
  }

  function coord(x, y, dx, dy, color = GREEN) {
    const p = pt(x, y);

    return text(
      `(${x}, ${y})`,
      20,
      color,
      [p[0] + dx, p[1] + dy, 0]
    );
  }

  function guide(x, y) {
    return new M.VGroup(
      new M.DashedLine({
        start: pt(x, 0),
        end: pt(x, y),
        color: X,
        strokeWidth: 2
      }),

      new M.DashedLine({
        start: pt(0, y),
        end: pt(x, y),
        color: Y,
        strokeWidth: 2
      })
    );
  }

  function feasibleSegment() {
    const halo = line([1, 2], [5, 0], TEAL, 15);
    halo.setStrokeOpacity(0.18);

    const middle = line([1, 2], [5, 0], TEAL, 8);
    middle.setStrokeOpacity(0.45);

    const core = line([1, 2], [5, 0], TEAL, 4.5);

    return new M.VGroup(halo, middle, core);
  }

  function flourBin(label, amount, color, pos, fraction) {
    const w = P ? 2.15 : 2.65;
    const h = P ? 2.80 : 2.65;

    const shell = rectangle(pos, w, h, color);
    shell.setFill(C.card, 0.98);

    const fillH = fraction * (h - 0.65);

    const grain = new M.Rectangle({
      width: w - 0.38,
      height: fillH,
      color,
      strokeWidth: 0
    });

    grain.setFill(color, 0.32);

    grain.moveTo([
      pos[0],
      pos[1] - h / 2 + 0.18 + fillH / 2,
      0
    ]);

    const labelObj = text(
      label,
      22,
      color,
      [pos[0], pos[1] + h / 2 + 0.36, 0]
    );

    const amountObj = text(
      amount,
      33,
      color,
      pos
    );

    return new M.VGroup(
      shell,
      grain,
      labelObj,
      amountObj
    );
  }

  let main = null;

  async function replace(next, ...extraOut) {
    const previous = main;
    main = next;

    await play(
      ...fo(previous, ...extraOut),
      ...fi(next)
    );
  }

  async function clearMain(...extraOut) {
    const previous = main;
    main = null;

    const animations = fo(previous, ...extraOut);

    if (animations.length) {
      await play(...animations);
    }
  }

  // --------------------------------------------------
  // 0 — Resume at the first pivot's stopping point.
  // --------------------------------------------------

  await until(S(0));

  let g = graph();
  let moving = glow(0, 2.5, GREEN);
  let marker = coord(0, 2.5, 0.68, -0.47, GREEN);

  main = sideCard(
    'CURRENT PLAN',
    [
      [['x = 0', X]],
      [['y = 2.5', Y]],
      [['Outside the shaded side', ORANGE]]
    ],
    ORANGE
  );

  await play(...fi(g, moving, marker, main));

  // 1 — Identify the remaining artificial amount.

  await until(S(1));

  await replace(sideCard(
    'ONE ARTIFICIAL AMOUNT LEFT',
    [
      [['(0, 2.5)', GREEN]],
      [['a = 0.5', ORANGE]],
      [['0.5 kg short', ORANGE]]
    ],
    ORANGE
  ));

  // 2 — The exact order must remain satisfied.

  await until(S(2));

  const orderHighlight = line(
    [0, 2.5],
    [5, 0],
    BLUE,
    9
  );

  orderHighlight.setStrokeOpacity(0.28);

  await play(...fi(orderHighlight));

  await replace(sideCard(
    'KEEP THE EXACT ORDER',
    [
      [['x', X], '+', ['2y', Y], '= 5'],
      [['Stay on the blue line', BLUE]]
    ],
    BLUE
  ));

  // 3 — Show the direction of the next movement.
  // The actual pivot is performed after the ratio test.

  await until(S(3));

  const direction = new M.Arrow({
    start: pt(0.16, 2.42),
    end: pt(0.91, 2.045),
    color: GOLD,
    strokeWidth: 4.5
  });

  await play(new M.Create(direction, {
    runTime: 0.8
  }));

  await replace(sideCard(
    'MOVE ALONG THE ORDER LINE',
    [
      [['x increases', X]],
      [['b = 0', GREEN]],
      [['s = 0', C.muted]]
    ],
    BLUE
  ));

  // --------------------------------------------------
  // 4 — Express y as a function of x.
  // --------------------------------------------------

  await until(S(4));

  await replace(card(
    'FOLLOW THE ORDER LINE',
    [
      [['y', Y], '= 2.5 −', ['0.5x', X]]
    ],
    BLUE
  ), g, moving, marker, direction, orderHighlight);

  // 5 — Rearrange the exact-order equation.

  await until(S(5));

  await replace(card(
    'REARRANGE THE ORDER EQUATION',
    [
      [['x', X], '+', ['2y', Y], '= 5'],
      [['2y', Y], '= 5 −', ['x', X]]
    ],
    BLUE
  ));

  // 6 — Divide both sides by two.

  await until(S(6));

  await replace(card(
    'HALVE BOTH SIDES',
    [
      [['2y', Y], '= 5 −', ['x', X]],
      [['y', Y], '= (5 −', ['x', X], ') ÷ 2'],
      [['y', Y], '= 2.5 −', ['0.5x', X]]
    ],
    BLUE
  ));

  // 7 — Substitute y into the first row.

  await until(S(7));

  await replace(card(
    'SUBSTITUTE INTO THE FIRST ROW',
    [
      [['a', ORANGE], '= 3 −', ['x', X], '−', ['y', Y]],
      [
        ['a', ORANGE], '= 3 −', ['x', X], '−',
        ['(2.5 − 0.5x)', Y]
      ]
    ],
    ORANGE
  ));

  // 8 — Simplify the constant part.

  await until(S(8));

  await replace(card(
    'COLLECT THE CONSTANTS',
    [
      [
        ['a', ORANGE], '= 3 − 2.5 −',
        ['x', X], '+', ['0.5x', X]
      ],
      ['3 − 2.5 =', ['0.5', GOLD]],
      [['a', ORANGE], '= 0.5 −', ['x', X], '+', ['0.5x', X]]
    ],
    GOLD
  ));

  // 9 — Simplify the x terms.

  await until(S(9));

  await replace(card(
    'COLLECT THE x TERMS',
    [
      [['−x', X], '+', ['0.5x', X]],
      [['−1 + 0.5', X], '=', ['−0.5', GOLD]],
      [['−x + 0.5x', X], '=', ['−0.5x', X]]
    ],
    X
  ));

  // 10 — The remaining artificial amount.

  await until(S(10));

  await replace(card(
    'REMAINING ARTIFICIAL AMOUNT',
    [
      [['y', Y], '= 2.5 −', ['0.5x', X]],
      [['a', ORANGE], '= 0.5 −', ['0.5x', X]]
    ],
    ORANGE
  ));

  // --------------------------------------------------
  // 11 — Introduce the cost question.
  // --------------------------------------------------

  await until(S(11));

  await replace(card(
    'DOES ADDING x LOWER THE COST?',
    [
      [['Real flour bill', GOLD]],
      [['Artificial fine', ORANGE]]
    ],
    GOLD
  ));

  // 12 — One additional kilogram of blue flour.

  await until(S(12));

  const bluePos = P ? [-1.78, 1.10, 0] : [-2.45, 0.70, 0];
  const greenPos = P ? [1.78, 1.10, 0] : [2.45, 0.70, 0];

  const blueBin = flourBin(
    'Blue flour',
    '+1 kg',
    X,
    bluePos,
    0.82
  );

  const greenBin = flourBin(
    'Green flour',
    '−0.5 kg',
    Y,
    greenPos,
    0.41
  );

  const bluePrice = eq(
    [['+3 coins', GOLD]],
    33,
    [bluePos[0], bluePos[1] - 1.88, 0],
    P ? 3.05 : 3.50
  );

  const greenPrice = eq(
    [['−1 coin', GREEN]],
    33,
    [greenPos[0], greenPos[1] - 1.88, 0],
    P ? 3.05 : 3.50
  );

  await clearMain();

  await play(...fi(blueBin, bluePrice));

  // 13 — Half a green kilogram is removed.

  await until(S(13));

  const exchange = new M.Arrow({
    start: [
      bluePos[0] + (P ? 1.20 : 1.48),
      bluePos[1],
      0
    ],
    end: [
      greenPos[0] - (P ? 1.20 : 1.48),
      greenPos[1],
      0
    ],
    color: GOLD,
    strokeWidth: 3
  });

  const saving = eq(
    [['2 × 0.5', Y], '=', ['1 coin saved', GREEN]],
    32,
    P ? [0, -2.25, 0] : [0, -2.15, 0],
    FW - 1.4
  );

  await play(
    ...fi(greenBin, greenPrice, saving),
    new M.Create(exchange)
  );

  // 14 — Compute the real increase in the bill.

  await until(S(14));

  await replace(card(
    'CHANGE IN THE REAL BILL',
    [
      [['+3', X], '−', ['1', Y], '=', ['+2', GOLD]],
      [['2 extra coins per kg of x', GOLD]]
    ],
    GOLD
  ), blueBin, greenBin, bluePrice, greenPrice, exchange, saving);

  // 15 — Compute the artificial fine saved.

  await until(S(15));

  await replace(card(
    'CHANGE IN THE ARTIFICIAL FINE',
    [
      [['a', ORANGE], '= 0.5 −', ['0.5x', X]],
      [['0.5 artificial unit removed', ORANGE]],
      [['0.5 × M = 0.5M saved', GREEN]]
    ],
    ORANGE
  ));

  // 16 — Combine the real bill and fine.

  await until(S(16));

  await replace(card(
    'CHANGE IN THE FULL COST',
    [
      [['+2 coins', GOLD]],
      [['−0.5M', ORANGE]],
      [['2 − 0.5M', GOLD]]
    ],
    GOLD
  ));

  // 17 — The large artificial saving dominates.

  await until(S(17));

  await replace(card(
    'M IS HUGE',
    [
      [['2', GOLD], '−', ['0.5M', ORANGE], '< 0'],
      [['NEGATIVE COST CHANGE', GREEN]]
    ],
    GREEN
  ));

  // 18 — Choose x as the entering variable.

  await until(S(18));

  await replace(card(
    'ENTERING VARIABLE',
    [
      [['2 − 0.5M', ORANGE], '< 0'],
      [['x enters', X]],
      [['The full cost falls', GREEN]]
    ],
    X
  ));

  // --------------------------------------------------
  // 19 — Introduce the second ratio test.
  // --------------------------------------------------

  await until(S(19));

  await replace(card(
    'HOW FAR CAN x GROW?',
    [
      [['a', ORANGE], '= 0.5 −', ['0.5x', X]],
      [['y', Y], '= 2.5 −', ['0.5x', X]],
      [['Stop at the smallest ratio', GOLD]]
    ],
    GOLD
  ));

  const PA = P ? [0, 2.00, 0] : [-3.20, 0.10, 0];
  const PB = P ? [0, -1.65, 0] : [3.20, 0.10, 0];

  const RW = P ? 6.25 : 5.60;
  const RH = P ? 3.10 : 3.00;

  function ratio(title, expression, value, pos, color) {
    return new M.VGroup(
      rectangle(pos, RW, RH, color),

      text(
        title,
        20,
        color,
        [pos[0], pos[1] + RH / 2 - 0.48, 0]
      ),

      eq(
        expression,
        35,
        [pos[0], pos[1] + 0.12, 0],
        RW - 0.60
      ),

      text(
        value,
        48,
        color,
        [pos[0], pos[1] - 0.88, 0]
      )
    );
  }

  // 20 — Ratio for the remaining artificial variable.

  await until(S(20));

  const rA = ratio(
    'WHEN a REACHES ZERO',
    [['0.5', ORANGE], '÷', ['0.5', X]],
    '1',
    PA,
    ORANGE
  );

  await clearMain();

  await play(...fi(rA));

  // 21 — Ratio for green flour.

  await until(S(21));

  const rY = ratio(
    'WHEN y REACHES ZERO',
    [['2.5', Y], '÷', ['0.5', X]],
    '5',
    PB,
    Y
  );

  await play(...fi(rY));

  // 22 — Select the smaller ratio.

  await until(S(22));

  const selection = new M.RoundedRectangle({
    width: RW + 0.16,
    height: RH + 0.16,
    cornerRadius: 0.25,
    color: GOLD,
    strokeWidth: 3.5
  });

  selection.moveTo(PA);

  const compare = eq(
    [['1', GOLD], '<', ['5', C.muted]],
    39,
    P ? [0, -4.00, 0] : [0, -2.00, 0]
  );

  await play(
    new M.Create(selection),
    ...fi(compare),
    new M.Indicate(rA, {
      color: GOLD,
      runTime: 0.75
    })
  );

  // 23 — Perform the second pivot.

  await until(S(23));

  await replace(card(
    'SECOND PIVOT',
    [
      [['a leaves', ORANGE]],
      [['a', ORANGE], '→', ['x', X]],
      [['x = 1', X]]
    ],
    GOLD
  ), rA, rY, selection, compare);

  // --------------------------------------------------
  // 24 — Calculate the new green flour amount.
  // --------------------------------------------------

  await until(S(24));

  await clearMain();

  g = graph();
  moving = glow(0, 2.5, GREEN);
  marker = coord(0, 2.5, 0.68, -0.47, GREEN);

  main = sideCard(
    'FIND THE GREEN AMOUNT',
    [
      [['x = 1', X]],
      [['y', Y], '= 2.5 − 0.5 × 1'],
      [['y = 2', Y]]
    ],
    Y
  );

  await play(...fi(g, moving, marker, main));

  // 25 — Move the dot to the new plan.

  await until(S(25));

  const travelled = line(
    [0, 2.5],
    [1, 2],
    GOLD,
    5.5
  );

  const projections = guide(1, 2);
  const optimalMarker = coord(1, 2, 0.66, 0.35, GOLD);

  await play(
    ...fo(marker),

    new M.Create(travelled, {
      runTime: 1.20
    }),

    new M.Transform(
      moving,
      glow(1, 2, GOLD),
      { runTime: 1.20 }
    )
  );

  marker = optimalMarker;

  await play(...fi(projections, marker));

  await replace(sideCard(
    'NEW FLOUR MIX',
    [
      [['x = 1 kg', X]],
      [['y = 2 kg', Y]]
    ],
    GOLD
  ));

  // 26 — Both artificial variables have disappeared.

  await until(S(26));

  await replace(sideCard(
    'REAL FLOUR ONLY',
    [
      [['x = 1 kg', X]],
      [['y = 2 kg', Y]],
      [['a = 0', ORANGE], '    ', ['b = 0', ORANGE]],
      [['No artificial amount', GREEN]]
    ],
    GREEN
  ));

  // --------------------------------------------------
  // 27 — Set the student's calculation.
  // No answer is displayed before the pause.
  // --------------------------------------------------

  await until(S(27));

  await replace(sideCard(
    'YOUR TURN: FIND THE BILL',
    [
      [['x = 1', X], '    ', ['y = 2', Y]],
      [['Blue: 3 coins/kg', X]],
      [['Green: 2 coins/kg', Y]]
    ],
    GOLD
  ));

  // 28 — Seven-second silent student exercise.
  // Keep the graph visible throughout.
  // Countdown dots are individual Mobjects.

  await until(S(28));

  const pauseH = 4.40;
  const pauseBg = rectangle(
    SIDE,
    sideWidth,
    pauseH,
    GOLD
  );

  const pauseTitle = text(
    'YOUR TURN',
    24,
    GOLD,
    [SIDE[0], SIDE[1] + 1.67, 0]
  );

  const pauseTask = eq(
    [['3x', X], '+', ['2y', Y], '= ?'],
    42,
    [SIDE[0], SIDE[1] + 0.88, 0],
    sideWidth - 0.70
  );

  const pauseValues = eq(
    [['x = 1', X], '    ', ['y = 2', Y]],
    30,
    [SIDE[0], SIDE[1] + 0.20, 0],
    sideWidth - 0.70
  );

  const pauseInstruction = text(
    'Work it out on paper',
    18,
    C.muted,
    [SIDE[0], SIDE[1] - 1.83, 0],
    false
  );

  const pauseCard = new M.VGroup(
    pauseBg,
    pauseTitle,
    pauseTask,
    pauseValues,
    pauseInstruction
  );

  const dotCount = 12;
  const ringRadius = 0.63;
  const ringCenter = [
    SIDE[0],
    SIDE[1] - 0.88,
    0
  ];

  const countdown = [];

  for (let k = 0; k < dotCount; k++) {
    const angle = Math.PI / 2 - 2 * Math.PI * k / dotCount;

    countdown.push(new M.Dot({
      point: [
        ringCenter[0] + ringRadius * Math.cos(angle),
        ringCenter[1] + ringRadius * Math.sin(angle),
        0
      ],
      radius: 0.072,
      color: GOLD
    }));
  }

  const previous = main;
  main = pauseCard;

  await play(
    ...fo(previous),
    ...fi(pauseCard, ...countdown)
  );

  const pauseDuration = Math.max(0, E(28) - S(28));

  for (let k = 0; k < dotCount; k++) {
    const fraction = (k + 1) / (dotCount + 1);

    await until(S(28) + pauseDuration * fraction);

    await play(new M.FadeOut(countdown[k], {
      runTime: Math.min(0.18, pauseDuration / 26)
    }));
  }

  // --------------------------------------------------
  // 29 — Reveal the first receipt calculation.
  // --------------------------------------------------

  await until(S(29));

  const receiptPos = SIDE;
  const receiptW = sideWidth;
  const receiptH = 3.65;

  const receiptBg = rectangle(
    receiptPos,
    receiptW,
    receiptH,
    GOLD
  );

  const receiptTitle = text(
    'FLOUR RECEIPT',
    21,
    GOLD,
    [receiptPos[0], receiptPos[1] + 1.39, 0]
  );

  const receipt = new M.VGroup(
    receiptBg,
    receiptTitle
  );

  const blueCost = eq(
    [['1 × 3', X], '=', ['3 coins', GOLD]],
    32,
    [receiptPos[0], receiptPos[1] + 0.65, 0],
    receiptW - 0.70
  );

  const greenCost = eq(
    [['2 × 2', Y], '=', ['4 coins', GOLD]],
    32,
    [receiptPos[0], receiptPos[1] - 0.05, 0],
    receiptW - 0.70
  );

  const divider = new M.Line({
    start: [
      receiptPos[0] - receiptW / 2 + 0.40,
      receiptPos[1] - 0.56,
      0
    ],
    end: [
      receiptPos[0] + receiptW / 2 - 0.40,
      receiptPos[1] - 0.56,
      0
    ],
    color: GOLD,
    strokeWidth: 1.5
  });

  const receiptTotal = eq(
    ['3 + 4 =', ['7 coins', GOLD]],
    37,
    [receiptPos[0], receiptPos[1] - 1.14, 0],
    receiptW - 0.70
  );

  await replace(receipt);

  await play(...fi(blueCost));

  // 30 — Reveal the green flour cost.

  await until(S(30));

  await play(...fi(greenCost));

  // 31 — Add the two costs.

  await until(S(31));

  await play(
    new M.Create(divider),
    ...fi(receiptTotal)
  );

  // --------------------------------------------------
  // 32 — Check the minimum weight.
  // --------------------------------------------------

  await until(S(32));

  await replace(sideCard(
    'CHECK THE MINIMUM WEIGHT',
    [
      [['x', X], '+', ['y', Y], '≥ 3'],
      [['1', X], '+', ['2', Y], '= 3'],
      [['✓ At least 3 kg', GREEN]]
    ],
    GREEN
  ), blueCost, greenCost, divider, receiptTotal);

  // 33 — Check the exact strength order.

  await until(S(33));

  await replace(sideCard(
    'BOTH ORDER RULES ARE MET',
    [
      [['1', X], '+', ['2', Y], '= 3', ['✓', GREEN]],
      [
        ['1', X], '+ 2 ×', ['2', Y],
        '= 5', ['✓', GREEN]
      ],
      [['Feasible mix', GREEN]]
    ],
    GREEN
  ));

  // --------------------------------------------------
  // 34 — Examine the entire feasible order segment.
  // --------------------------------------------------

  await until(S(34));

  const feasible = feasibleSegment();

  const endpoint = glow(5, 0, TEAL);

  const endpointLabel = coord(
    5, 0, -0.25, 0.40, TEAL
  );

  await replace(sideCard(
    'IS SEVEN THE CHEAPEST?',
    [
      [['3x', X], '+', ['2y', Y]],
      [['Look along the order line', BLUE]]
    ],
    GOLD
  ), travelled, projections);

  await play(
    ...fi(feasible, endpoint, endpointLabel)
  );

  // 35 — Moving towards smaller x breaks the weight rule.

  await until(S(35));

  const infeasiblePart = new M.DashedLine({
    start: pt(0, 2.5),
    end: pt(1, 2),
    color: RED,
    strokeWidth: 4.5
  });

  const leftArrow = new M.Arrow({
    start: pt(0.84, 2.08),
    end: pt(0.15, 2.425),
    color: RED,
    strokeWidth: 3.5
  });

  await play(
    ...fi(infeasiblePart),
    new M.Create(leftArrow)
  );

  await replace(sideCard(
    'LESS x IS NOT ALLOWED',
    [
      [['x < 1', X]],
      [['x + y < 3', RED]],
      [['Minimum weight fails', RED]]
    ],
    RED
  ));

  // 36 — Moving towards larger x raises the real bill.

  await until(S(36));

  const rightArrow = new M.Arrow({
    start: pt(1.45, 1.775),
    end: pt(3.00, 1.00),
    color: GOLD,
    strokeWidth: 4.0
  });

  await play(
    ...fo(leftArrow),
    new M.Create(rightArrow)
  );

  await replace(sideCard(
    'MORE x COSTS MORE',
    [
      [['x increases', X]],
      [['+2 coins per kg of x', GOLD]]
    ],
    GOLD
  ));

  // 37 — Identify the optimal point.

  await until(S(37));

  await replace(sideCard(
    'CHEAPEST FEASIBLE POINT',
    [
      [['Less x: not feasible', RED]],
      [['More x: higher cost', GOLD]],
      [['(1, 2) is optimal', GREEN]]
    ],
    GREEN
  ), rightArrow);

  await pulse(moving, GOLD);

  // --------------------------------------------------
  // 38 — Begin the independent algebraic check.
  // --------------------------------------------------

  await until(S(38));

  await replace(card(
    'CHECK ANOTHER WAY',
    [
      [['x', X], '+', ['2y', Y], '= 5'],
      [['Minimize', C.muted], ['3x', X], '+', ['2y', Y]]
    ],
    BLUE
  ), g, moving, marker, feasible, endpoint,
     endpointLabel, infeasiblePart);

  // 39 — Isolate x on the order line.

  await until(S(39));

  await replace(card(
    'EXPRESS x USING y',
    [
      [['x', X], '+', ['2y', Y], '= 5'],
      [['x', X], '= 5 −', ['2y', Y]]
    ],
    BLUE
  ));

  // 40 — Substitute into the real cost.

  await until(S(40));

  await replace(card(
    'SUBSTITUTE INTO THE REAL COST',
    [
      [['3x', X], '+', ['2y', Y]],
      [
        '= 3(5 −', ['2y', Y], ') +',
        ['2y', Y]
      ]
    ],
    GOLD
  ));

  // 41 — Expand and collect the y terms.

  await until(S(41));

  await replace(card(
    'SIMPLIFY THE REAL COST',
    [
      [
        '3(5 −', ['2y', Y], ') +',
        ['2y', Y]
      ],
      ['= 15 −', ['6y', Y], '+', ['2y', Y]],
      ['=', ['15 − 4y', GOLD]]
    ],
    GOLD
  ));

  // 42 — Explain the meaning of the negative coefficient.

  await until(S(42));

  await replace(card(
    'MORE GREEN FLOUR LOWERS THE BILL',
    [
      ['Cost = 15 −', ['4y', Y]],
      [['y increases', Y], '   →   ', ['Cost falls', GREEN]]
    ],
    GREEN
  ));

  // 43 — Use the minimum weight to bound y.

  await until(S(43));

  await replace(card(
    'HOW MUCH GREEN FLOUR IS ALLOWED?',
    [
      [['x', X], '+', ['y', Y], '≥ 3'],
      ['5 −', ['2y', Y], '+', ['y', Y], '≥ 3'],
      ['5 −', ['y', Y], '≥ 3'],
      [['y ≤ 2', Y]]
    ],
    Y
  ));

  // 44 — Evaluate the lowest possible cost.

  await until(S(44));

  await replace(card(
    'LOWEST POSSIBLE COST',
    [
      [['y = 2', Y]],
      ['15 − 4 ×', ['2', Y]],
      ['= 15 − 8'],
      ['=', ['7 coins', GOLD]]
    ],
    GREEN
  ));

  // --------------------------------------------------
  // 45 — Both methods agree.
  // --------------------------------------------------

  await until(S(45));

  const finalMix = card(
    'BOTH METHODS GIVE THE SAME ANSWER',
    [
      [['x = 1 kg blue flour', X]],
      [['y = 2 kg green flour', Y]],
      [['Minimum bill = 7 coins', GOLD]]
    ],
    GOLD
  );

  await replace(finalMix);

  // 46 — Calm confirmation of the final answer.

  await until(S(46));

  await replace(card(
    'OPTIMAL SOLUTION',
    [
      [['(1, 2)', GREEN]],
      [['1 kg blue', X], '+', ['2 kg green', Y]],
      [['7 coins', GOLD]]
    ],
    GOLD
  ));

  // 47 — Recap the role of artificial variables.
  // The real optimum has also been verified in this case.

  await until(S(47));

  await replace(card(
    'REMEMBER THE BIG M METHOD',
    [
      [['Remove the artificial amounts', ORANGE]],
      [['a = 0', ORANGE], '    ', ['b = 0', ORANGE]],
      [['Read the real optimal plan', GREEN]],
      [['(1, 2)', GREEN], '→', ['7 coins', GOLD]]
    ],
    GREEN
  ));

  // 48 — Lead into the next step without revealing its answer.

  await until(S(48));

  await replace(card(
    'NEXT: WHAT IF ARTIFICIAL UNITS REMAIN?',
    [
      [['Artificial amounts', ORANGE]],
      [['Can every amount reach zero?', GOLD]]
    ],
    ORANGE
  ));

  await until(E(48));

  await clearMain();
}
