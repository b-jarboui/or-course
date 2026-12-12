// STEP 05
// V13 — Make the First Pivot
// All 32 narration beats are synchronized to their sentence indices.
// Browser rendering and narration timing require verification in the owner's engine.

export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const X = C.cyan;
  const Y = '#F472B6';
  const GREEN = '#4ADE80';
  const BLUE = '#60A5FA';
  const TEAL = '#2DD4BF';
  const ORANGE = '#FB923C';
  const GOLD = '#FBBF24';
  const RED = '#F87171';
  const GRID = '#263649';

  const O = P ? [-2.75, -4.95, 0] : [-5.95, -2.15, 0];
  const U = P ? 1.04 : 0.85;

  const SIDE = P ? [0, 3.00, 0] : [3.65, 0.05, 0];
  const SIDE_W = P ? 6.60 : 5.35;

  const pt = (x, y) => [
    O[0] + x * U,
    O[1] + y * U,
    0
  ];

  const fi = (...objects) => objects
    .filter(Boolean)
    .map(m => new M.FadeIn(m, { runTime: 0.45 }));

  const fo = (...objects) => objects
    .filter(Boolean)
    .map(m => new M.FadeOut(m, { runTime: 0.35 }));

  const pulse = (m, color = GOLD) =>
    new M.Indicate(m, { color, runTime: 0.85 });

  function text(s, size, color, pos, bold = true) {
    const t = T(s, size, color, bold);
    t.moveTo(pos);
    return t;
  }

  function fitText(s, size, color, pos, maxw, bold = true) {
    const t = text(s, size, color, pos, bold);

    if (t.getWidth() > maxw) {
      t.scale(maxw / t.getWidth());
      t.moveTo(pos);
    }

    return t;
  }

  function equation(parts, size, pos, maxw = FW - 1.5) {
    const objects = parts.map(part => {
      const [s, color] = Array.isArray(part)
        ? part
        : [part, C.ink];

      return T(s, size, color, true);
    });

    const gap = 0.095;
    const widths = objects.map(t => t.getWidth());

    const width =
      widths.reduce((a, b) => a + b, 0) +
      (objects.length - 1) * gap;

    const scale = Math.min(1, maxw / width);
    let left = pos[0] - width * scale / 2;
    objects.forEach((t, i) => {
      if (scale < 1) t.scale(scale);
      t.moveTo([left + widths[i] * scale / 2, pos[1], pos[2]]);
      left += (widths[i] + gap) * scale;
    });

    return new M.VGroup(...objects);
  }

  function boxAt(pos, width, height, color, opacity = 0.97) {
    const box = new M.RoundedRectangle({
      width,
      height,
      cornerRadius: 0.22,
      color,
      strokeWidth: 1.8
    });

    box.setFill(C.card, opacity);
    box.moveTo(pos);

    return box;
  }

  function outlineAt(pos, width, height, color) {
    const box = new M.RoundedRectangle({
      width,
      height,
      cornerRadius: 0.25,
      color,
      strokeWidth: 3
    });

    box.moveTo(pos);

    return box;
  }

  function card(
    heading,
    rows,
    color = GOLD,
    pos = [0, 0, 0],
    width = null,
    height = null
  ) {
    const w = width || (P ? 6.65 : 10.8);
    const h = height || (P ? 8.0 : 4.7);

    const bg = boxAt(pos, w, h, color);

    const title = fitText(
      heading,
      P ? 22 : 23,
      color,
      [pos[0], pos[1] + h / 2 - 0.52, 0],
      w - 0.65
    );

    const top = pos[1] + h / 2 - 1.45;
    const bottom = pos[1] - h / 2 + 0.75;

    const spacing = rows.length > 1
      ? Math.min(
          P ? 1.32 : 0.92,
          (top - bottom) / (rows.length - 1)
        )
      : 0;

    const start = rows.length === 1
      ? pos[1] - 0.15
      : (top + bottom) / 2 +
        (rows.length - 1) * spacing / 2;

    const body = rows.map((row, i) =>
      equation(
        row,
        P ? 33 : 36,
        [pos[0], start - i * spacing, 0],
        w - 0.65
      )
    );

    return new M.VGroup(bg, title, ...body);
  }

  function sideCard(heading, rows, color = GOLD) {
    return card(
      heading,
      rows,
      color,
      SIDE,
      SIDE_W,
      P ? 3.65 : 3.85
    );
  }

  function line(a, b, color, width = 3) {
    return new M.Line({
      start: pt(...a),
      end: pt(...b),
      color,
      strokeWidth: width
    });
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
        line([i, 0], [i, 5.15], GRID, 1),
        line([0, i], [5.15, i], GRID, 1)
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
        ])
      );
    }

    axes.push(
      text('Blue flour, x (kg)', 20, X, [
        pt(2.65, 0)[0],
        O[1] - 0.60,
        0
      ]),

      fitText(
        'Green flour, y (kg)',
        20,
        Y,
        [
          pt(2.65, 5.35)[0],
          pt(0, 5.35)[1] + 0.13,
          0
        ],
        P ? 4.5 : 4.3
      )
    );

    const minimum = line(
      [0, 3],
      [3, 0],
      ORANGE,
      3.5
    );

    const order = line(
      [0, 2.5],
      [5, 0],
      BLUE,
      4
    );

    const minLabel = text(
      'x + y = 3',
      18,
      ORANGE,
      pt(1.7, 2.05)
    );

    const orderLabel = text(
      'x + 2y = 5',
      18,
      BLUE,
      pt(3.45, 1.40)
    );

    const shadedLabel = text(
      'x + y ≥ 3',
      19,
      TEAL,
      pt(3.1, 4.0)
    );

    return {
      group: new M.VGroup(
        shading,
        ...grid,
        ...axes,
        minimum,
        order,
        minLabel,
        orderLabel,
        shadedLabel
      ),
      shading,
      minimum,
      order
    };
  }

  function glow(x, y, color = GREEN) {
    const point = pt(x, y);

    const h1 = new M.Dot({
      point,
      radius: 0.25,
      color
    });

    h1.setFill(color, 0.12);

    const h2 = new M.Dot({
      point,
      radius: 0.16,
      color
    });

    h2.setFill(color, 0.28);

    const core = new M.Dot({
      point,
      radius: 0.085,
      color
    });

    return new M.VGroup(h1, h2, core);
  }

  function pointLocation() {
    return text(
      '(0, 2.5)',
      20,
      GREEN,
      pt(0.90, 2.63)
    );
  }

  function missingWeight() {
    const a = pt(0, 2.5);
    const b = pt(0, 3);
    const dx = 0.23;

    return new M.VGroup(
      new M.Line({
        start: [a[0] + dx, a[1], 0],
        end: [b[0] + dx, b[1], 0],
        color: ORANGE,
        strokeWidth: 4
      }),

      new M.Line({
        start: [a[0] + dx - 0.08, a[1], 0],
        end: [a[0] + dx + 0.08, a[1], 0],
        color: ORANGE,
        strokeWidth: 2.5
      }),

      new M.Line({
        start: [b[0] + dx - 0.08, b[1], 0],
        end: [b[0] + dx + 0.08, b[1], 0],
        color: ORANGE,
        strokeWidth: 2.5
      })
    );
  }

  function barFill(value, maximum, cy) {
    const trackWidth = SIDE_W - 0.9;
    const fraction = Math.max(
      0,
      Math.min(1, value / maximum)
    );

    const width = Math.max(
      0.015,
      trackWidth * fraction
    );

    const left = SIDE[0] - trackWidth / 2;

    const fill = new M.RoundedRectangle({
      width,
      height: 0.30,
      cornerRadius: Math.min(0.12, width / 2),
      color: ORANGE,
      strokeWidth: 0
    });

    fill.setFill(
      ORANGE,
      value > 0 ? 0.9 : 0
    );

    fill.moveTo([
      left + width / 2,
      cy,
      0
    ]);

    return fill;
  }

  function barTrack(cy) {
    const track = new M.RoundedRectangle({
      width: SIDE_W - 0.9,
      height: 0.30,
      cornerRadius: 0.12,
      color: GRID,
      strokeWidth: 1.4
    });

    track.setFill(GRID, 0.8);
    track.moveTo([SIDE[0], cy, 0]);

    return track;
  }

  function counters(a, b, revealValues = false) {
    const cx = SIDE[0];
    const cy = SIDE[1];

    const bg = boxAt(
      SIDE,
      SIDE_W,
      3.95,
      ORANGE
    );

    const heading = fitText(
      'ARTIFICIAL AMOUNTS',
      20,
      ORANGE,
      [cx, cy + 1.55, 0],
      SIDE_W - 0.6
    );

    const aLabel = equation(
      revealValues
        ? [['a', ORANGE], '=', String(a)]
        : [['a', ORANGE], '= 3 −', ['y', Y]],
      29,
      [cx, cy + 0.87, 0],
      SIDE_W - 0.7
    );

    const bLabel = equation(
      revealValues
        ? [['b', ORANGE], '=', String(b)]
        : [['b', ORANGE], '= 5 −', ['2y', Y]],
      29,
      [cx, cy - 0.30, 0],
      SIDE_W - 0.7
    );

    const footer = equation(
      [['a ≥ 0', ORANGE], '    ', ['b ≥ 0', ORANGE]],
      25,
      [cx, cy - 1.48, 0],
      SIDE_W - 0.7
    );

    return new M.VGroup(
      bg,
      heading,
      aLabel,
      barTrack(cy + 0.35),
      barFill(a, 3, cy + 0.35),
      bLabel,
      barTrack(cy - 0.82),
      barFill(b, 5, cy - 0.82),
      footer
    );
  }

  const RATIO_A = P
    ? [0, 3.25, 0]
    : [-3.15, 0.60, 0];

  const RATIO_B = P
    ? [0, -0.05, 0]
    : [3.15, 0.60, 0];

  const RATIO_W = P ? 6.50 : 5.65;
  const RATIO_H = P ? 2.95 : 3.60;

  const COMPARE_POS = P
    ? [0, -3.35, 0]
    : [0, -1.95, 0];

  function ratioCard(which, formula, calculation, result, pos, color) {
    const x = pos[0];
    const y = pos[1];

    return new M.VGroup(
      boxAt(pos, RATIO_W, RATIO_H, color),

      fitText(
        which,
        20,
        color,
        [x, y + RATIO_H / 2 - 0.40, 0],
        RATIO_W - 0.6
      ),

      equation(
        formula,
        P ? 29 : 33,
        [x, y + 0.40, 0],
        RATIO_W - 0.6
      ),

      equation(
        calculation,
        P ? 30 : 34,
        [x, y - 0.26, 0],
        RATIO_W - 0.6
      ),

      text(
        result,
        P ? 39 : 46,
        result === '?' ? C.muted : color,
        [x, y - RATIO_H / 2 + 0.48, 0]
      )
    );
  }

  function firstRatio(result = '3') {
    return ratioCard(
      'FIRST ROW · a',
      [['a', ORANGE], '= 3 −', ['y', Y]],
      ['3 ÷ 1'],
      result,
      RATIO_A,
      ORANGE
    );
  }

  function secondRatio(result = '?') {
    return ratioCard(
      'SECOND ROW · b',
      [['b', ORANGE], '= 5 −', ['2y', Y]],
      ['5 ÷ 2'],
      result,
      RATIO_B,
      BLUE
    );
  }

  const TURN_POS = P
    ? [0, -3.85, 0]
    : [0, -1.98, 0];

  const TURN_W = P ? 6.5 : 10.8;
  const TURN_H = P ? 2.65 : 1.42;

  function turnCard() {
    const cx = TURN_POS[0];
    const cy = TURN_POS[1];

    const tx = P ? cx - 0.63 : cx - 0.55;

    return new M.VGroup(
      boxAt(
        TURN_POS,
        TURN_W,
        TURN_H,
        TEAL
      ),

      text(
        'YOUR TURN',
        P ? 21 : 18,
        TEAL,
        [tx, cy + (P ? 0.89 : 0.42), 0]
      ),

      fitText(
        '5 ÷ 2 = ?',
        P ? 39 : 34,
        C.ink,
        [tx, cy + (P ? 0.12 : -0.03), 0],
        P ? 4.15 : 7.0
      ),

      fitText(
        'Compare your answer with 3.',
        P ? 23 : 20,
        C.muted,
        [tx, cy - (P ? 0.72 : 0.44), 0],
        P ? 4.15 : 7.0
      )
    );
  }

  function countdownDots() {
    const center = P
      ? [2.28, TURN_POS[1], 0]
      : [4.45, TURN_POS[1], 0];

    const radius = P ? 0.50 : 0.43;

    return Array.from({ length: 7 }, (_, i) => {
      const angle =
        Math.PI / 2 -
        i * 2 * Math.PI / 7;

      const dot = new M.Dot({
        point: [
          center[0] + radius * Math.cos(angle),
          center[1] + radius * Math.sin(angle),
          0
        ],
        radius: P ? 0.070 : 0.064,
        color: TEAL
      });

      dot.setFill(TEAL, 1);

      return dot;
    });
  }

  let main = null;

  async function replace(next) {
    const previous = main;
    main = next;

    await play(
      ...fo(previous),
      ...fi(main)
    );
  }

  let g = null;
  let moving = null;
  let path = null;
  let pointLabel = null;
  let counterPanel = null;

  let r1 = null;
  let r2 = null;
  let comparison = null;
  let selected = null;
  let task = null;
  let gap = null;

  // 0 — Ask how far y can grow.
  await until(S(0));

  g = graph();
  moving = glow(0, 0);

  main = sideCard(
    'HOW FAR CAN y GROW?',
    [
      [['y', Y], ' increases'],
      [['x = 0', X], '    s = 0']
    ],
    GREEN
  );

  await play(
    ...fi(g.group, moving, main)
  );

  // 1 — Move along the y axis without revealing the final answer.
  await until(S(1));

  path = line(
    [0, 0],
    [0, 1],
    GREEN,
    5
  );

  await play(
    new M.Create(path, {
      runTime: 1.8
    }),

    new M.Transform(
      moving,
      glow(0, 1),
      { runTime: 1.8 }
    )
  );

  // 2 — x and s remain zero.
  await until(S(2));

  await replace(
    sideCard(
      'ONLY y CHANGES',
      [
        [['x = 0', X]],
        ['s = 0'],
        [['y', Y], ' increases']
      ],
      Y
    )
  );

  // 3 — Show the artificial amounts shrinking.
  await until(S(3));

  counterPanel = counters(3, 5, true);

  await play(
    ...fo(main),
    ...fi(counterPanel)
  );

  main = null;

  const reducedCounters = counters(2, 3, false);

  await play(
    new M.Transform(
      counterPanel,
      reducedCounters,
      { runTime: 1.35 }
    )
  );

  // 4 — Stop as soon as an artificial amount reaches zero.
  await until(S(4));

  await play(
    pulse(counterPanel, ORANGE)
  );

  // 5 — Isolate a in the first row.
  await until(S(5));

  await play(
    ...fo(
      g.group,
      moving,
      path,
      counterPanel
    )
  );

  g = null;
  moving = null;
  path = null;
  counterPanel = null;

  r1 = ratioCard(
    'FIRST ROW · a',
    [['a', ORANGE], '= 3 −', ['y', Y]],
    [['a', ORANGE], '= 0'],
    '?',
    RATIO_A,
    ORANGE
  );

  await play(
    ...fi(r1)
  );

  // 6 — First ratio: 3 divided by 1 equals 3.
  await until(S(6));

  const solvedFirst = firstRatio();

  await play(
    ...fo(r1),
    ...fi(solvedFirst)
  );

  r1 = solvedFirst;

  // 7 — Isolate b in the second row.
  await until(S(7));

  r2 = ratioCard(
    'SECOND ROW · b',
    [['b', ORANGE], '= 5 −', ['2y', Y]],
    [['b', ORANGE], '= 0'],
    '?',
    RATIO_B,
    BLUE
  );

  await play(
    ...fi(r2)
  );

  // 8 — Present the student's task.
  await until(S(8));

  const unsolvedSecond = secondRatio();

  task = turnCard();

  await play(
    ...fo(r2),
    ...fi(unsolvedSecond, task)
  );

  r2 = unsolvedSecond;

  // 9 — Seven seconds for independent calculation.
  // The ratio cards remain visible throughout the pause.
  await until(S(9));

  const dots = countdownDots();
  const pauseStart = S(9);
  const pauseEnd = E(9);
  const pauseDuration = pauseEnd - pauseStart;

  await play(
    ...dots.map(dot =>
      new M.FadeIn(dot, { runTime: 0.18 })
    )
  );

  for (let i = 0; i < dots.length; i++) {
    const target =
      pauseStart +
      pauseDuration * (i + 1) / dots.length -
      0.16;

    await until(
      Math.max(pauseStart, target)
    );

    await play(
      new M.FadeOut(dots[i], {
        runTime: 0.16
      })
    );
  }

  // 10 — Reveal the answer only after the student's pause.
  await until(S(10));

  const solvedSecond = secondRatio('2.5');

  await play(
    ...fo(task, r2),
    ...fi(solvedSecond)
  );

  task = null;
  r2 = solvedSecond;

  // 11 — Compare the two ratios.
  await until(S(11));

  comparison = equation(
    [
      ['2.5', GOLD],
      '<',
      ['3', C.muted]
    ],
    P ? 43 : 46,
    COMPARE_POS,
    P ? 6.0 : 9.0
  );

  await play(
    ...fi(comparison),
    pulse(r2, GOLD)
  );

  // 12 — The second row stops us first.
  await until(S(12));

  selected = outlineAt(
    RATIO_B,
    RATIO_W + 0.14,
    RATIO_H + 0.14,
    GOLD
  );

  const limit = equation(
    [
      ['y', Y],
      '≤',
      ['2.5', GOLD]
    ],
    P ? 41 : 44,
    COMPARE_POS,
    P ? 6.0 : 9.0
  );

  await play(
    ...fo(comparison),
    ...fi(limit),
    new M.Create(selected, {
      runTime: 0.65
    })
  );

  comparison = limit;

  // 13 — Examine the wrong choice, y = 3.
  await until(S(13));

  await play(
    ...fo(
      r1,
      r2,
      comparison,
      selected
    )
  );

  r1 = null;
  r2 = null;
  comparison = null;
  selected = null;

  await replace(
    card(
      'WHAT IF WE CHOOSE 3?',
      [
        [['y = 3', Y]],
        [['b', ORANGE], '= 5 −', ['2y', Y]],
        [['b', ORANGE], '= 5 − 2 × 3']
      ],
      ORANGE
    )
  );

  // 14 — The wrong choice makes b negative.
  await until(S(14));

  await replace(
    card(
      'NEGATIVE IS NOT ALLOWED',
      [
        [['y = 3', Y]],
        [['b', ORANGE], '= 5 − 2 × 3'],
        [['b', ORANGE], '= 5 − 6'],
        [['b = −1', RED]]
      ],
      RED
    )
  );

  // 15 — State the minimum-ratio rule.
  await until(S(15));

  await replace(
    card(
      'THE SMALLEST RATIO WINS',
      [
        ['Row 1:', ['3', ORANGE]],
        ['Row 2:', ['2.5', GOLD]],
        [['2.5', GOLD], '<', '3'],
        [['a ≥ 0', GREEN], '    ', ['b ≥ 0', GREEN]]
      ],
      GOLD
    )
  );

  // 16 — Rewrite the second row with y as its basic variable.
  await until(S(16));

  await replace(
    card(
      'CHANGE THE SECOND ROW',
      [
        [
          ['x', X],
          '+',
          ['2y', Y],
          '+',
          ['b', ORANGE],
          '= 5'
        ],
        [
          ['2y', Y],
          '= 5 −',
          ['x', X],
          '−',
          ['b', ORANGE]
        ],
        [
          ['y', Y],
          '= 2.5 −',
          ['0.5x', X],
          '−',
          ['0.5b', ORANGE]
        ],
        [
          ['b leaves', ORANGE],
          '   →   ',
          ['y enters', Y]
        ]
      ],
      GREEN
    )
  );

  // 17 — Name the swap: pivot.
  await until(S(17));

  await replace(
    card(
      'PIVOT',
      [
        [['b', ORANGE], '→', ['y', Y]],
        [['Leaving variable', ORANGE]],
        [['Entering variable: y', Y]]
      ],
      GOLD
    )
  );

  // 18 — Read the new flour quantities.
  await until(S(18));

  await replace(
    card(
      'THE NEW PLAN',
      [
        [['x = 0', X]],
        [['y = 2.5', Y]],
        ['s = 0']
      ],
      GREEN
    )
  );

  // 19 — Calculate the remaining first artificial amount.
  await until(S(19));

  await replace(
    card(
      'FIRST ARTIFICIAL AMOUNT',
      [
        [['y = 2.5', Y]],
        [['a', ORANGE], '= 3 −', ['y', Y]],
        [['a', ORANGE], '= 3 −', ['2.5', Y]],
        [['a = 0.5', ORANGE]]
      ],
      ORANGE
    )
  );

  // 20 — Calculate the second artificial amount.
  await until(S(20));

  await replace(
    card(
      'SECOND ARTIFICIAL AMOUNT',
      [
        [['y = 2.5', Y]],
        [['2', Y], '×', ['2.5', Y], '= 5'],
        [['b', ORANGE], '= 5 − 5'],
        [['b = 0', GREEN]]
      ],
      GREEN
    )
  );

  // 21 — Show both artificial amounts together.
  await until(S(21));

  await replace(
    card(
      'ONLY HALF A UNIT REMAINS',
      [
        [['a = 0.5', ORANGE]],
        [['b = 0', GREEN]],
        [['0.5', ORANGE], 'artificial units left']
      ],
      ORANGE
    )
  );

  // 22 — Compute the real flour bill.
  await until(S(22));

  await replace(
    card(
      'REAL FLOUR BILL',
      [
        [['2 coins/kg', GOLD]],
        [['2', GOLD], '×', ['2.5', Y]],
        [['5 coins', GOLD]]
      ],
      GOLD
    )
  );

  // 23 — Compute the remaining Big M fine.
  await until(S(23));

  await replace(
    card(
      'FLOUR BILL AND FINE',
      [
        ['Flour:', ['5 coins', GOLD]],
        ['Fine:', 'M ×', ['0.5', ORANGE]],
        ['Fine:', ['0.5M', ORANGE]]
      ],
      ORANGE
    )
  );

  // 24 — Compare the full costs.
  await until(S(24));

  await replace(
    card(
      'COST AFTER THE FIRST PIVOT',
      [
        ['Before:', ['8M', ORANGE]],
        ['Flour:', ['5', GOLD]],
        ['Fine:', ['0.5M', ORANGE]],
        ['After:', ['5', GOLD], '+', ['0.5M', ORANGE]]
      ],
      GREEN
    )
  );

  // 25 — Explain the reduction in artificial units.
  await until(S(25));

  await replace(
    card(
      'A BIG DROP',
      [
        ['Before:', ['3 + 5 = 8', ORANGE]],
        ['After:', ['0.5 + 0 = 0.5', ORANGE]],
        ['Removed:', '8 − 0.5'],
        [['7.5 artificial units', GREEN]]
      ],
      GREEN
    )
  );

  // 26 — Return to the graph and complete the movement.
  // The stopping value has now been calculated and revealed.
  await until(S(26));

  await play(
    ...fo(main)
  );

  main = null;

  g = graph();
  moving = glow(0, 1);

  path = line(
    [0, 0],
    [0, 1],
    GREEN,
    5
  );

  counterPanel = counters(2, 3, false);

  await play(
    ...fi(
      g.group,
      moving,
      path,
      counterPanel
    )
  );

  await play(
    new M.Transform(
      moving,
      glow(0, 2.5),
      { runTime: 1.25 }
    ),

    new M.Transform(
      path,
      line([0, 0], [0, 2.5], GREEN, 5),
      { runTime: 1.25 }
    ),

    new M.Transform(
      counterPanel,
      counters(0.5, 0, true),
      { runTime: 1.25 }
    )
  );

  pointLabel = pointLocation();

  await play(
    ...fi(pointLabel)
  );

  // 27 — The exact order is met, but the minimum weight is not.
  await until(S(27));

  main = sideCard(
    'OUTSIDE THE SHADED SIDE',
    [
      [['0', X], '+', ['2.5', Y]],
      [['2.5', Y], '<', ['3', ORANGE]],
      [['Minimum not met', ORANGE]]
    ],
    ORANGE
  );

  await play(
    ...fo(counterPanel),
    ...fi(main)
  );

  counterPanel = null;

  // 28 — Connect the remaining artificial amount to the weight gap.
  await until(S(28));

  gap = missingWeight();

  const shortCard = sideCard(
    'HALF A KILOGRAM SHORT',
    [
      ['3 −', ['2.5', Y], '= 0.5'],
      [['a = 0.5', ORANGE]],
      [['0.5 kg missing', ORANGE]]
    ],
    ORANGE
  );

  await play(
    new M.Create(gap, {
      runTime: 0.7
    }),
    ...fo(main),
    ...fi(shortCard)
  );

  main = shortCard;

  // 29 — Recap the minimum-ratio rule.
  await until(S(29));

  await replace(
    sideCard(
      'SMALLEST RATIO',
      [
        ['Row 1:', ['3', ORANGE]],
        ['Row 2:', ['2.5', GOLD]],
        [['Second row wins', GOLD]]
      ],
      GOLD
    )
  );

  // 30 — Recap the improvement in cost.
  await until(S(30));

  await replace(
    sideCard(
      'THE COST FELL',
      [
        ['Before:', ['8M', ORANGE]],
        ['↓'],
        [['5', GOLD], '+', ['0.5M', ORANGE]]
      ],
      GREEN
    )
  );

  // 31 — Prepare the next pivot.
  await until(S(31));

  await replace(
    sideCard(
      'NEXT: REMOVE THE LAST HALF',
      [
        [['a = 0.5', ORANGE]],
        [['b = 0', GREEN]],
        [['Target: a = 0', GOLD]]
      ],
      ORANGE
    )
  );

  await play(
    pulse(gap, ORANGE)
  );

  // Clear the complete stage before the next step.
  await until(E(31));

  await play(
    ...fo(
      g.group,
      moving,
      path,
      pointLabel,
      gap,
      main
    )
  );
}
