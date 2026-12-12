// STEP 07
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // V13: Check an Impossible Order
  const X = C.cyan;
  const Y = '#F472B6';
  const BLUE = '#60A5FA';
  const GREEN = '#4ADE80';
  const TEAL = '#2DD4BF';
  const ORANGE = '#FB923C';
  const GOLD = '#FBBF24';
  const RED = '#FB7185';
  const LAST = 27;

  const live = new Set();

  const enter = (o, runTime = 0.6) => {
    live.add(o);
    return new M.FadeIn(o, { runTime });
  };

  const exit = (o, runTime = 0.4) => {
    live.delete(o);
    return new M.FadeOut(o, { runTime });
  };

  const morph = (o, target, runTime = 0.9) =>
    new M.Transform(o, target, { runTime });

  const pulse = (o, color, runTime = 0.8) =>
    new M.Indicate(o, {
      color,
      scaleFactor: 1.05,
      runTime
    });

  const clearAll = async (rt = 0.5) => {
    const objects = [...live];
    if (objects.length) {
      await play(...objects.map(o => exit(o, rt)));
    }
  };

  let main = null;

  function text(s, size, color, pos, maxw = FW - 1.2) {
    const t = T(s, size, color, true);
    if (t.getWidth() > maxw) {
      t.scale(maxw / t.getWidth());
    }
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
    const width =
      widths.reduce((a, b) => a + b, 0) +
      gap * (items.length - 1);

    const scale = Math.min(1, maxw / width);
    let left = pos[0] - width * scale / 2;
    items.forEach((t, i) => {
      if (scale < 1) t.scale(scale);
      t.moveTo([left + widths[i] * scale / 2, pos[1], 0]);
      left += (widths[i] + gap) * scale;
    });

    return new M.VGroup(...items);
  }

  function rectangle(pos, w, h, color, fill = C.card, opacity = 0.97) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.20,
      color,
      strokeWidth: 1.8
    });

    r.setFill(fill, opacity);
    r.moveTo(pos);
    return r;
  }

  function segment(start, end, color, strokeWidth = 3) {
    return new M.Line({
      start,
      end,
      color,
      strokeWidth
    });
  }

  function polygon(vertices, color, fill, opacity = 1) {
    const shape = new M.Polygon({
      vertices,
      color,
      strokeWidth: 2
    });

    shape.setFill(fill, opacity);
    return shape;
  }

  function card(
    title,
    rows,
    color = GOLD,
    pos = [0, P ? 0.25 : 0.0, 0],
    width,
    pitchOverride
  ) {
    const w = width || (P ? 6.65 : 10.2);
    const pitch = pitchOverride || (P ? 0.96 : 0.82);
    const h = 1.14 + rows.length * pitch;

    const background = rectangle(pos, w, h, color);

    const heading = text(
      title,
      19,
      color,
      [pos[0], pos[1] + h / 2 - 0.38, 0],
      w - 0.65
    );

    const body = rows.map((r, i) =>
      eq(
        r,
        P ? 32 : 35,
        [
          pos[0],
          pos[1] + h / 2 - 1.16 - pitch * i,
          0
        ],
        w - 0.72
      )
    );

    return new M.VGroup(background, heading, ...body);
  }

  async function replace(next, ...extra) {
    const animations = [...extra];

    if (main && live.has(main)) {
      animations.push(exit(main, 0.35));
    }

    main = next;
    animations.push(enter(main, 0.55));

    await play(...animations);
  }

  // ------------------------------------------------------------
  // 0–1. Introduce the new question.
  // ------------------------------------------------------------

  const intro = card(
    'A NEW QUESTION',
    [
      ['Can both rules be met?'],
      [['Big M', ORANGE], ' can tell us']
    ],
    TEAL,
    [0, 0, 0],
    P ? 6.65 : 10.2,
    P ? 1.65 : 1.45
  );

  await until(S(0));
  await replace(intro);

  await until(S(1));
  await play(pulse(intro, ORANGE));

  // ------------------------------------------------------------
  // 2–9. Present the new mill order as a physical case.
  // ------------------------------------------------------------

  const binW = P ? 2.18 : 2.20;
  const binH = P ? 1.85 : 1.85;

  const bluePos = P
    ? [-1.65, 3.10, 0]
    : [-4.95, 1.00, 0];

  const greenPos = P
    ? [1.65, 3.10, 0]
    : [-1.85, 1.00, 0];

  const bowlPos = P
    ? [0, 0.85, 0]
    : [-3.40, -1.48, 0];

  const slipPos = P
    ? [0, -2.65, 0]
    : [3.15, 0.15, 0];

  const slipW = P ? 6.45 : 5.30;
  const slipH = P ? 3.75 : 3.95;

  function flourBin(pos, name, color) {
    const [cx, cy] = pos;
    const w = binW;
    const h = binH;

    const body = polygon(
      [
        [cx - w / 2, cy + h / 2 - 0.25, 0],
        [cx + w / 2, cy + h / 2 - 0.25, 0],
        [cx + w / 2 - 0.20, cy - h / 2, 0],
        [cx - w / 2 + 0.20, cy - h / 2, 0]
      ],
      color,
      color,
      0.25
    );

    const lid = rectangle(
      [cx, cy + h / 2 - 0.12, 0],
      w + 0.10,
      0.27,
      color,
      color,
      0.38
    );

    const label = text(
      name,
      22,
      color,
      [cx, cy + 0.30, 0],
      w - 0.30
    );

    const flour = polygon(
      [
        [cx - w * 0.36, cy - 0.49, 0],
        [cx - w * 0.16, cy - 0.12, 0],
        [cx + w * 0.03, cy + 0.02, 0],
        [cx + w * 0.22, cy - 0.19, 0],
        [cx + w * 0.36, cy - 0.49, 0]
      ],
      color,
      color,
      0.40
    );

    return new M.VGroup(body, lid, flour, label);
  }

  function priceTag(pos, price, color) {
    const p = [pos[0], pos[1] - 1.20, 0];

    return new M.VGroup(
      rectangle(p, binW + 0.15, 0.51, color),
      eq(
        [[price, GOLD], ' coins/kg'],
        23,
        p,
        binW - 0.05
      )
    );
  }

  function flourAmount(pos, letter, color) {
    return eq(
      [[letter, color], ' kg'],
      26,
      [pos[0], pos[1] - 1.80, 0],
      binW
    );
  }

  function emptyBowl(pos) {
    const [cx, cy] = pos;
    const w = P ? 2.65 : 2.50;
    const h = 0.90;

    const body = polygon(
      [
        [cx - w / 2, cy + h / 2, 0],
        [cx + w / 2, cy + h / 2, 0],
        [cx + w * 0.38, cy - 0.07, 0],
        [cx + w * 0.22, cy - h / 2, 0],
        [cx - w * 0.22, cy - h / 2, 0],
        [cx - w * 0.38, cy - 0.07, 0]
      ],
      TEAL,
      TEAL,
      0.19
    );

    const rim = rectangle(
      [cx, cy + h / 2, 0],
      w + 0.12,
      0.17,
      TEAL,
      C.card,
      1
    );

    const label = text(
      'Mixing bowl',
      21,
      C.ink,
      [cx, cy - 0.69, 0],
      w + 0.5
    );

    return new M.VGroup(body, rim, label);
  }

  function loaf(pos) {
    const [cx, cy] = pos;

    const body = rectangle(
      pos,
      1.34,
      0.63,
      GOLD,
      '#B77936',
      0.92
    );

    const cuts = [-0.30, 0, 0.30].map(dx =>
      segment(
        [cx + dx - 0.07, cy + 0.15, 0],
        [cx + dx + 0.07, cy - 0.09, 0],
        '#FDE68A',
        3
      )
    );

    return new M.VGroup(body, ...cuts);
  }

  const millHeading = text(
    'THE FLOUR MILL',
    21,
    TEAL,
    P ? [0, 4.65, 0] : [-3.40, 2.40, 0]
  );

  const blueBin = flourBin(bluePos, 'BLUE FLOUR', BLUE);
  const greenBin = flourBin(greenPos, 'GREEN FLOUR', GREEN);

  const bluePrice = priceTag(bluePos, '3', BLUE);
  const greenPrice = priceTag(greenPos, '2', GREEN);

  const blueAmount = flourAmount(bluePos, 'x', X);
  const greenAmount = flourAmount(greenPos, 'y', Y);

  const bowl = emptyBowl(bowlPos);

  const benchY = P ? 0.16 : -2.38;

  const bench = new M.VGroup(
    segment(
      P ? [-3.18, benchY, 0] : [-6.35, benchY, 0],
      P ? [3.18, benchY, 0] : [-0.45, benchY, 0],
      '#92734E',
      5
    ),
    segment(
      P ? [-3.18, benchY - 0.12, 0] : [-6.35, benchY - 0.12, 0],
      P ? [3.18, benchY - 0.12, 0] : [-0.45, benchY - 0.12, 0],
      '#604B35',
      3
    )
  );

  const slipBackground = rectangle(
    slipPos,
    slipW,
    slipH,
    GOLD
  );

  const slipHeading = text(
    'NEW CUSTOMER ORDER',
    20,
    GOLD,
    [slipPos[0], slipPos[1] + slipH / 2 - 0.36, 0],
    slipW - 0.5
  );

  const slipDivider = segment(
    [
      slipPos[0] - slipW / 2 + 0.35,
      slipPos[1] + slipH / 2 - 0.72,
      0
    ],
    [
      slipPos[0] + slipW / 2 - 0.35,
      slipPos[1] + slipH / 2 - 0.72,
      0
    ],
    '#92734E',
    1.5
  );

  const slip = new M.VGroup(
    slipBackground,
    slipHeading,
    slipDivider
  );

  const minimumWeight = eq(
    ['At least', ['6 kg', ORANGE]],
    39,
    [slipPos[0], slipPos[1] + 0.65, 0],
    slipW - 0.65
  );

  const tooLittle = text(
    'Less than 6 kg is not enough',
    22,
    RED,
    [slipPos[0], slipPos[1] - 0.02, 0],
    slipW - 0.60
  );

  const breadPos = P
    ? [-1.85, -5.02, 0]
    : [1.55, -2.43, 0];

  const bread = loaf(breadPos);

  const breadCaption = text(
    'More bread to bake',
    21,
    GOLD,
    [breadPos[0] + 2.02, breadPos[1], 0],
    P ? 3.40 : 3.30
  );

  const weightChangePos = [
    slipPos[0],
    slipPos[1] - 0.67,
    0
  ];

  const oldWeight = eq(
    ['Previous minimum:', ['3 kg', C.muted]],
    25,
    weightChangePos,
    slipW - 0.60
  );

  const newWeight = eq(
    [
      ['3 kg', C.muted],
      ['→', GOLD],
      ['6 kg', ORANGE]
    ],
    34,
    weightChangePos,
    slipW - 0.60
  );

  const exactOrder = eq(
    [
      ['x', X],
      '+',
      ['2y', Y],
      ['= 5', BLUE]
    ],
    38,
    [slipPos[0], slipPos[1] - 0.70, 0],
    slipW - 0.65
  );

  function strengthDot(pos, color) {
    const outer = new M.Dot({
      point: pos,
      radius: 0.085,
      color
    });
    outer.setFill(color, 1);
    return outer;
  }

  function strengthBag(pos, color, count) {
    const [cx, cy] = pos;

    const bag = polygon(
      [
        [cx - 0.29, cy + 0.24, 0],
        [cx + 0.29, cy + 0.24, 0],
        [cx + 0.36, cy - 0.25, 0],
        [cx - 0.36, cy - 0.25, 0]
      ],
      color,
      color,
      0.30
    );

    const seam = segment(
      [cx - 0.29, cy + 0.15, 0],
      [cx + 0.29, cy + 0.15, 0],
      color,
      2
    );

    const dots = [];

    for (let i = 0; i < count; i++) {
      dots.push(
        strengthDot(
          [
            cx + (i - (count - 1) / 2) * 0.22,
            cy - 0.04,
            0
          ],
          GOLD
        )
      );
    }

    return new M.VGroup(bag, seam, ...dots);
  }

  const strengthY = slipPos[1] - 1.38;

  const blueStrength = new M.VGroup(
    strengthBag([slipPos[0] - 1.65, strengthY, 0], BLUE, 1),
    text(
      '1 unit',
      18,
      BLUE,
      [slipPos[0] - 0.92, strengthY, 0],
      0.76
    )
  );

  const greenStrength = new M.VGroup(
    strengthBag([slipPos[0] + 0.58, strengthY, 0], GREEN, 2),
    text(
      '2 units',
      18,
      GREEN,
      [slipPos[0] + 1.43, strengthY, 0],
      0.90
    )
  );

  const strengthRequirement = text(
    'Exactly 5 strength units',
    22,
    BLUE,
    [slipPos[0], slipPos[1] - 0.04, 0],
    slipW - 0.60
  );

  // 2. New customer and a bigger order.
  await until(S(2));

  await play(
    exit(main, 0.4),
    enter(millHeading),
    enter(bench),
    enter(blueBin),
    enter(greenBin),
    enter(bowl),
    enter(slip, 0.85)
  );

  main = null;

  // 3. The prices of the two flours.
  await until(S(3));

  await play(
    enter(bluePrice),
    pulse(blueBin, BLUE)
  );

  await play(
    enter(greenPrice),
    pulse(greenBin, GREEN)
  );

  // 4. Define x and y.
  await until(S(4));

  await play(
    enter(blueAmount),
    enter(greenAmount)
  );

  // 5. Introduce the new minimum weight.
  await until(S(5));

  await play(
    enter(minimumWeight, 0.7),
    pulse(bowl, TEAL)
  );

  // 6. Explain why the larger weight is needed.
  await until(S(6));

  await play(
    enter(bread),
    enter(breadCaption),
    enter(tooLittle),
    pulse(minimumWeight, ORANGE)
  );

  // 7. Compare the previous and new minimum weights.
  await until(S(7));

  await play(enter(oldWeight, 0.45));

  await play(
    exit(oldWeight),
    enter(newWeight, 0.55)
  );

  // 8. The exact strength rule stays unchanged.
  await until(S(8));

  await play(
    exit(newWeight),
    enter(exactOrder, 0.7)
  );

  // 9. Explain the strength of the two flours.
  await until(S(9));

  await play(
    exit(tooLittle),
    enter(strengthRequirement),
    enter(blueStrength),
    enter(greenStrength),
    pulse(exactOrder, BLUE)
  );

  // ------------------------------------------------------------
  // 10–11. Build the mathematical model.
  // ------------------------------------------------------------

  const modelW = P ? 6.65 : 10.40;
  const modelH = P ? 7.50 : 5.15;

  const modelBackground = rectangle(
    [0, 0, 0],
    modelW,
    modelH,
    TEAL
  );

  const modelHeading = text(
    'THE NEW MODEL',
    22,
    TEAL,
    [0, modelH / 2 - 0.44, 0],
    modelW - 0.65
  );

  const modelFrame = new M.VGroup(
    modelBackground,
    modelHeading
  );

  const modelGoal = eq(
    [
      'Minimize',
      ['3x', X],
      '+',
      ['2y', Y]
    ],
    42,
    [0, P ? 2.00 : 1.10, 0],
    modelW - 0.75
  );

  const modelMinimum = eq(
    [
      ['x', X],
      '+',
      ['y', Y],
      '≥',
      ['6', ORANGE]
    ],
    43,
    [0, P ? 0.65 : 0.10, 0],
    modelW - 0.75
  );

  const modelExact = eq(
    [
      ['x', X],
      '+',
      ['2y', Y],
      ['= 5', BLUE]
    ],
    43,
    [0, P ? -0.72 : -0.90, 0],
    modelW - 0.75
  );

  const modelNonnegative = eq(
    [
      ['x', X],
      '≥ 0,',
      ['y', Y],
      '≥ 0'
    ],
    36,
    [0, P ? -2.08 : -1.84, 0],
    modelW - 0.75
  );

  // 10. Keep the same cost objective.
  await until(S(10));

  await clearAll(0.45);

  await play(
    enter(modelFrame),
    enter(modelGoal)
  );

  // 11. Reveal the two constraints and nonnegativity.
  await until(S(11));

  await play(enter(modelMinimum, 0.55));
  await play(enter(modelExact, 0.55));
  await play(enter(modelNonnegative, 0.55));

  // ------------------------------------------------------------
  // Graph helpers.
  // ------------------------------------------------------------

  const O = P
    ? [-2.2, 0.17, 0]
    : [-5.85, -2.35, 0];

  const U = P ? 0.67 : 0.70;
  const LIM = 6.5;

  const pt = (x, y) => [
    O[0] + x * U,
    O[1] + y * U,
    0
  ];

  const SIDE = P
    ? [0, -3.25, 0]
    : [3.40, 0.10, 0];

  const sideWidth = P ? 6.60 : 5.10;

  function line(a, b, color, width = 3) {
    return new M.Line({
      start: pt(...a),
      end: pt(...b),
      color,
      strokeWidth: width
    });
  }

  function glow(x, y, color = GOLD) {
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

    const center = new M.Dot({
      point,
      radius: 0.085,
      color
    });

    return new M.VGroup(outer, inner, center);
  }

  const grid = [];

  for (let i = 1; i <= 6; i++) {
    grid.push(
      line([i, 0], [i, LIM], '#263649', 1),
      line([0, i], [LIM, i], '#263649', 1)
    );
  }

  const axes = [
    new M.Arrow({
      start: pt(0, 0),
      end: pt(LIM + 0.20, 0),
      color: X,
      strokeWidth: 3
    }),

    new M.Arrow({
      start: pt(0, 0),
      end: pt(0, LIM + 0.20),
      color: Y,
      strokeWidth: 3
    }),

    text(
      '0',
      17,
      C.muted,
      [O[0] - 0.18, O[1] - 0.23, 0]
    )
  ];

  for (let i = 1; i <= 6; i++) {
    const px = pt(i, 0);
    const py = pt(0, i);

    axes.push(
      text(
        String(i),
        17,
        X,
        [px[0], px[1] - 0.24, 0]
      ),

      text(
        String(i),
        17,
        Y,
        [py[0] - 0.27, py[1], 0]
      ),

      line([i, -0.05], [i, 0.05], X, 2),
      line([-0.05, i], [0.05, i], Y, 2)
    );
  }

  axes.push(
    text(
      'Blue flour, x (kg)',
      20,
      X,
      [pt(LIM / 2, 0)[0], O[1] - 0.61, 0],
      4.80
    ),

    text(
      'Green flour, y (kg)',
      20,
      Y,
      [
        pt(2.0, LIM)[0],
        pt(0, LIM)[1] + (P ? 0.38 : 0.30),
        0
      ],
      4.50
    )
  );

  const frame = new M.VGroup(...grid, ...axes);

  function shade(m) {
    const r = new M.Polygon({
      vertices: [
        pt(0, m),
        pt(m, 0),
        pt(LIM, 0),
        pt(LIM, LIM),
        pt(0, LIM)
      ],
      color: TEAL,
      strokeWidth: 0
    });

    r.setFill(TEAL, 0.18);
    return r;
  }

  const minLine = m =>
    line([0, m], [m, 0], ORANGE, 3.5);

  const minLabel = m =>
    text(
      `x + y ≥ ${m}`,
      20,
      ORANGE,
      pt(m / 2 + 0.95, m / 2 + 0.95),
      2.50
    );

  const region = shade(3);
  const boundary = minLine(3);
  const mLabel = minLabel(3);
  const newMinimumLabel = minLabel(6);

  const order = line(
    [0, 2.5],
    [5, 0],
    BLUE,
    4
  );

  const orderLabel = text(
    'x + 2y = 5',
    19,
    BLUE,
    pt(1.40, 0.83),
    2.35
  );

  const best = glow(5, 0, GOLD);

  const bestLabel = text(
    '(5, 0)',
    20,
    GOLD,
    pt(4.48, 0.85),
    1.25
  );

  const gap = new M.DashedLine({
    start: pt(5, 0.20),
    end: pt(6, 0.20),
    color: RED,
    strokeWidth: 4
  });

  const gapLeft = line(
    [5, 0.07],
    [5, 0.34],
    RED,
    2
  );

  const gapRight = line(
    [6, 0.07],
    [6, 0.34],
    RED,
    2
  );

  const gapLabel = text(
    '1 kg',
    20,
    RED,
    pt(5.55, 0.82),
    1.20
  );

  const minimumGap = new M.VGroup(
    gap,
    gapLeft,
    gapRight,
    gapLabel
  );

  // ------------------------------------------------------------
  // 12–13. Show that the two rules no longer intersect.
  // ------------------------------------------------------------

  // 12. Raise the minimum boundary from 3 to 6.
  await until(S(12));

  await clearAll(0.45);

  await play(
    enter(region, 0.55),
    enter(frame, 0.55),
    enter(boundary, 0.55),
    enter(mLabel, 0.55),
    enter(order, 0.55),
    enter(orderLabel, 0.55)
  );

  await play(
    morph(region, shade(6), 1.45),
    morph(boundary, minLine(6), 1.45),
    exit(mLabel),
    enter(newMinimumLabel, 0.55)
  );

  await replace(
    card(
      'MINIMUM WEIGHT RISES',
      [
        [['3 kg', C.muted], '→', ['6 kg', ORANGE]],
        [['x + y ≥ 6', ORANGE]],
        [['x + 2y = 5', BLUE]]
      ],
      ORANGE,
      SIDE,
      sideWidth
    )
  );

  // 13. Ask whether any point satisfies both rules.
  await until(S(13));

  await replace(
    card(
      'CAN BOTH RULES BE MET?',
      [
        [['Blue line', BLUE]],
        [['Shaded side', TEAL]],
        [['Any common point?', GOLD]]
      ],
      TEAL,
      SIDE,
      sideWidth
    ),
    pulse(order, BLUE),
    pulse(boundary, ORANGE)
  );

  // ------------------------------------------------------------
  // 14–16. Calculate the total weight on the exact order line.
  // ------------------------------------------------------------

  // 14. Isolate x.
  await until(S(14));

  await replace(
    card(
      'ON THE ORDER LINE',
      [
        [['x', X], '+', ['2y', Y], '= 5'],
        [['x', X], '= 5 −', ['2y', Y]]
      ],
      BLUE,
      SIDE,
      sideWidth
    ),
    pulse(order, BLUE)
  );

  // 15. Add y and simplify.
  await until(S(15));

  await replace(
    card(
      'TOTAL WEIGHT',
      [
        [['x', X], '+', ['y', Y]],
        ['= 5 −', ['2y', Y], '+', ['y', Y]],
        ['=', ['5 − y', GOLD]]
      ],
      GOLD,
      SIDE,
      sideWidth
    )
  );

  // 16. Hold the simplified expression.
  await until(S(16));

  await replace(
    card(
      'TOTAL WEIGHT',
      [
        [['x', X], '+', ['y', Y]],
        [['= 5 − y', GOLD]]
      ],
      GOLD,
      SIDE,
      sideWidth
    )
  );

  // ------------------------------------------------------------
  // 17–19. Find the greatest possible weight and the shortage.
  // ------------------------------------------------------------

  // 17. Maximum weight occurs when y = 0.
  await until(S(17));

  await replace(
    card(
      'MOST WEIGHT ON THE LINE',
      [
        [['y ≥ 0', Y]],
        [['y = 0', Y]],
        [['5 − 0 = 5 kg', GOLD]]
      ],
      GOLD,
      SIDE,
      sideWidth
    ),
    enter(best, 0.65)
  );

  // 18. Identify the point (5, 0).
  await until(S(18));

  await replace(
    card(
      'ONLY BLUE FLOUR',
      [
        [['(5, 0)', GOLD]],
        [['x = 5 kg', X]],
        [['y = 0 kg', Y]]
      ],
      BLUE,
      SIDE,
      sideWidth
    ),
    enter(bestLabel),
    pulse(best, GOLD)
  );

  // 19. Even the greatest weight leaves one kilogram missing.
  await until(S(19));

  await replace(
    card(
      'STILL SHORT',
      [
        ['Required:', ['6 kg', ORANGE]],
        ['Possible:', ['5 kg', GOLD]],
        ['6 − 5 =', ['1 kg', RED]],
        [['1 kg missing', RED]]
      ],
      RED,
      SIDE,
      sideWidth
    ),
    exit(bestLabel, 0.35),
    enter(minimumGap, 0.7)
  );

  // ------------------------------------------------------------
  // 20–21. Connect the shortage with the artificial variable.
  // ------------------------------------------------------------

  // 20. The first artificial variable cannot reach zero.
  await until(S(20));

  await replace(
    card(
      'FIRST ARTIFICIAL VARIABLE',
      [
        [
          ['x', X],
          '+',
          ['y', Y],
          '−',
          ['s', C.muted],
          '+',
          ['a', ORANGE],
          '= 6'
        ],
        [
          ['5', X],
          '+',
          ['0', Y],
          '− 0 +',
          ['a', ORANGE],
          '= 6'
        ],
        [['a = 1', ORANGE]]
      ],
      ORANGE,
      SIDE,
      sideWidth
    ),
    pulse(minimumGap, RED)
  );

  // 21. One artificial unit remains, with a fine of 1M.
  await until(S(21));

  await replace(
    card(
      'THE METHOD FINISHES',
      [
        [['a = 1', ORANGE]],
        [['b = 0', C.muted]],
        [['1 × M = 1M', RED]],
        [['Artificial unit remains', ORANGE]]
      ],
      RED,
      SIDE,
      sideWidth
    ),
    pulse(best, GOLD)
  );

  // ------------------------------------------------------------
  // 22–24. State and repeat the second key rule.
  // ------------------------------------------------------------

  const ruleCard = card(
    'BIG M · SECOND KEY RULE',
    [
      [['At the end of the method', C.muted]],
      [['Artificial amount > 0', ORANGE]],
      [['↓', GOLD]],
      [['Original order impossible', RED]]
    ],
    RED,
    [0, 0.05, 0],
    P ? 6.65 : 10.70,
    P ? 1.40 : 0.98
  );

  // 22. Introduce the second key rule.
  await until(S(22));

  await clearAll(0.45);
  main = null;

  const ruleIntro = card(
    'BIG M',
    [
      [['SECOND KEY RULE', GOLD]],
      ['Check the artificial variables'],
      ['at the end of the method']
    ],
    ORANGE,
    [0, 0.05, 0],
    P ? 6.65 : 10.40,
    P ? 1.45 : 1.15
  );

  await replace(ruleIntro);

  // 23. Reveal the rule.
  await until(S(23));

  await replace(ruleCard);

  // 24. Restate the same rule in plain words.
  await until(S(24));

  await replace(
    card(
      'IN PLAIN WORDS',
      [
        [['A fine remains', ORANGE]],
        [['↓', GOLD]],
        [['No real plan exists', RED]]
      ],
      RED,
      [0, 0.05, 0],
      P ? 6.65 : 10.40,
      P ? 1.60 : 1.35
    )
  );

  // ------------------------------------------------------------
  // 25. Return to the mill and explain the practical meaning.
  // ------------------------------------------------------------

  const practicalSlipPos = P
    ? [0, -2.85, 0]
    : [3.10, 0.0, 0];

  const practicalSlip = card(
    'CUSTOMER ORDER',
    [
      ['Required weight:', ['6 kg', ORANGE]],
      ['Possible weight:', ['5 kg', GOLD]],
      [['Order impossible', RED]],
      [['Review the order', TEAL]]
    ],
    GOLD,
    practicalSlipPos,
    P ? 6.55 : 5.55,
    P ? 0.85 : 0.88
  );

  await until(S(25));

  await play(
    exit(main, 0.4),
    enter(millHeading),
    enter(bench),
    enter(blueBin),
    enter(greenBin),
    enter(bowl),
    enter(practicalSlip, 0.7)
  );

  main = null;

  // ------------------------------------------------------------
  // 26. Recap both possible outcomes.
  // ------------------------------------------------------------

  const goodPos = P
    ? [0, 2.10, 0]
    : [-3.15, 0.0, 0];

  const badPos = P
    ? [0, -2.10, 0]
    : [3.15, 0.0, 0];

  const recapW = P ? 6.55 : 5.75;

  const goodCard = card(
    'ALL ARTIFICIAL UNITS GONE',
    [
      [['a = 0, b = 0', GREEN]],
      [['No fine', GREEN]],
      [['Real plan exists', GREEN]]
    ],
    GREEN,
    goodPos,
    recapW,
    P ? 1.0 : 0.96
  );

  const badCard = card(
    'AN ARTIFICIAL UNIT REMAINS',
    [
      [['a > 0 or b > 0', ORANGE]],
      [['Fine remains', ORANGE]],
      [['Order impossible', RED]]
    ],
    RED,
    badPos,
    recapW,
    P ? 1.0 : 0.96
  );

  await until(S(26));

  await clearAll(0.45);

  await play(
    enter(goodCard, 0.65),
    enter(badCard, 0.65)
  );

  // ------------------------------------------------------------
  // 27. Lead into the next worked example.
  // ------------------------------------------------------------

  const nextCard = card(
    'NEXT: ONE MORE RUN',
    [
      ['A smaller problem'],
      [['The whole Big M method', TEAL]],
      [['Step by step', GOLD]]
    ],
    TEAL,
    [0, 0.05, 0],
    P ? 6.65 : 10.40,
    P ? 1.45 : 1.25
  );

  await until(S(27));

  await play(
    exit(goodCard, 0.4),
    exit(badCard, 0.4),
    enter(nextCard, 0.65)
  );

  await until(E(LAST));
  await clearAll(0.42);
}
