// STEP 08
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // V13: Solve a Paint Order (same card style and colours as steps 06-07)
  const X = C.cyan;
  const Y = '#F472B6';
  const BLUE = '#60A5FA';
  const GREEN = '#4ADE80';
  const TEAL = '#2DD4BF';
  const ORANGE = '#FB923C';
  const GOLD = '#FBBF24';
  const RED = '#FB7185';

  const live = new Set();

  const enter = (o, runTime = 0.6) => {
    live.add(o);
    return new M.FadeIn(o, { runTime });
  };

  const exit = (o, runTime = 0.4) => {
    live.delete(o);
    return new M.FadeOut(o, { runTime });
  };

  const pulse = (o, color, runTime = 0.8) =>
    new M.Indicate(o, {
      color,
      scaleFactor: 1.05,
      runTime
    });

  let main = null;

  const clearAll = async (rt = 0.5) => {
    const objects = [...live];
    main = null;
    if (objects.length) {
      await play(...objects.map(o => exit(o, rt)));
    }
  };

  function text(s, size, color, pos, maxw = FW - 1.2) {
    const t = T(s, size, color, true);
    if (t.getWidth() > maxw) {
      t.scale(maxw / t.getWidth());
    }
    t.moveTo(pos);
    return t;
  }

  // Each piece is scaled and placed on its own (no move of a text-only group).
  function eq(parts, size, pos, maxw = FW - 1.5) {
    const items = parts.map(part => {
      const [s, c] = Array.isArray(part)
        ? part
        : [part, C.ink];
      return T(s, size, c, true);
    });

    const gap = 0.075;
    const raw = items.map(t => t.getWidth());
    const total = raw.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
    const k = total > maxw ? maxw / total : 1;

    if (k < 1) items.forEach(t => t.scale(k));

    const widths = raw.map(w => w * k);
    let left = pos[0] - (total * k) / 2;

    items.forEach((t, i) => {
      t.moveTo([left + widths[i] / 2, pos[1], 0]);
      left += widths[i] + gap * k;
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
    return new M.Line({ start, end, color, strokeWidth });
  }

  function polygon(vertices, color, fill, opacity = 1) {
    const shape = new M.Polygon({ vertices, color, strokeWidth: 2 });
    shape.setFill(fill, opacity);
    return shape;
  }

  function card(title, rows, color = GOLD, pos = [0, P ? 0.25 : 0.0, 0], width, pitchOverride) {
    const w = width || (P ? 6.65 : 10.2);
    const pitch = pitchOverride || (P ? 0.96 : 0.82);
    const h = 1.14 + rows.length * pitch;

    const background = rectangle(pos, w, h, color);
    const heading = text(title, 19, color, [pos[0], pos[1] + h / 2 - 0.38, 0], w - 0.65);
    const body = rows.map((r, i) =>
      eq(r, P ? 32 : 35, [pos[0], pos[1] + h / 2 - 1.16 - pitch * i, 0], w - 0.72)
    );

    return new M.VGroup(background, heading, ...body);
  }

  async function replace(next, ...extra) {
    const animations = [...extra];
    if (main && live.has(main)) animations.push(exit(main, 0.35));
    main = next;
    animations.push(enter(main, 0.55));
    await play(...animations);
  }

  // ------------------------------------------------------------
  // The paint-shop picture.
  // ------------------------------------------------------------

  const shopW = P ? 2.90 : 2.70;
  const shopH = 2.0;
  const shopAPos = P ? [-1.65, 3.05, 0] : [-4.70, 0.75, 0];
  const shopBPos = P ? [1.65, 3.05, 0] : [-1.50, 0.75, 0];
  const wallPos = P ? [0, -0.85, 0] : [3.60, 1.10, 0];
  const wallW = P ? 6.30 : 4.40;
  const wallH = 2.0;

  function paintCan(x, y, color) {
    const body = rectangle([x, y, 0], 0.46, 0.52, color, color, 0.45);
    const lid = segment([x - 0.26, y + 0.30, 0], [x + 0.26, y + 0.30, 0], color, 4);
    const drip = segment([x - 0.08, y + 0.26, 0], [x - 0.08, y + 0.05, 0], color, 3);
    return new M.VGroup(body, lid, drip);
  }

  function shopFront(pos, name, color) {
    const [cx, cy] = pos;
    const body = rectangle([cx, cy - 0.12, 0], shopW, shopH - 0.24, color);
    const stripes = [];
    const n = 6;
    const sw = shopW / n;
    for (let i = 0; i < n; i++) {
      const sx = cx - shopW / 2 + sw * (i + 0.5);
      stripes.push(polygon(
        [
          [sx - sw / 2, cy + shopH / 2, 0],
          [sx + sw / 2, cy + shopH / 2, 0],
          [sx + sw / 2 - 0.04, cy + shopH / 2 - 0.30, 0],
          [sx - sw / 2 + 0.04, cy + shopH / 2 - 0.30, 0]
        ],
        color,
        i % 2 === 0 ? color : C.card,
        i % 2 === 0 ? 0.65 : 1
      ));
    }
    const label = text(name, 21, color, [cx, cy + 0.28, 0], shopW - 0.35);
    const cans = [-0.62, 0, 0.62].map(dx => paintCan(cx + dx, cy - 0.42, color));
    return new M.VGroup(body, ...stripes, label, ...cans);
  }

  function priceTag(pos, parts, color) {
    const p = [pos[0], pos[1] - 1.35, 0];
    return new M.VGroup(
      rectangle(p, shopW + 0.05, 0.52, color),
      eq(parts, 23, p, shopW - 0.25)
    );
  }

  function amountTag(pos, parts) {
    const p = [pos[0], pos[1] - (P ? 1.95 : 1.97), 0];
    return new M.VGroup(
      rectangle(p, shopW - 0.60, 0.46, C.muted, C.card, 0.6),
      eq(parts, 25, p, shopW - 0.80)
    );
  }

  function bucket(pos, label = '4 L') {
    const [cx, cy] = pos;
    const body = polygon(
      [
        [cx - 0.85, cy + 0.60, 0],
        [cx + 0.85, cy + 0.60, 0],
        [cx + 0.62, cy - 0.60, 0],
        [cx - 0.62, cy - 0.60, 0]
      ],
      TEAL,
      TEAL,
      0.22
    );
    const rim = rectangle([cx, cy + 0.60, 0], 1.86, 0.16, TEAL, C.card, 1);
    const handleL = segment([cx - 0.80, cy + 0.68, 0], [cx - 0.45, cy + 0.98, 0], C.muted, 2.5);
    const handleT = segment([cx - 0.45, cy + 0.98, 0], [cx + 0.45, cy + 0.98, 0], C.muted, 2.5);
    const handleR = segment([cx + 0.45, cy + 0.98, 0], [cx + 0.80, cy + 0.68, 0], C.muted, 2.5);
    const amount = text(label, 30, C.ink, [cx, cy - 0.02, 0], 1.20);
    return new M.VGroup(body, rim, handleL, handleT, handleR, amount);
  }

  const heading = text(
    'THE PAINT SHOP',
    21,
    TEAL,
    P ? [0, 4.62, 0] : [-3.10, 2.40, 0]
  );

  const shopA = shopFront(shopAPos, 'FIRST SHOP', X);
  const shopB = shopFront(shopBPos, 'SECOND SHOP', Y);

  const priceA = priceTag(shopAPos, [['5', GOLD], ' coins/litre'], X);
  const priceB = priceTag(shopBPos, [['3', GOLD], ' coins/litre'], Y);
  const priceBCheap = priceTag(shopBPos, [['3', GOLD], ' coins/litre'], GREEN);

  const askA = amountTag(shopAPos, [['?', X], ' litres']);
  const askB = amountTag(shopBPos, [['?', Y], ' litres']);
  const amountA = amountTag(shopAPos, [['x', X], ' litres']);
  const amountB = amountTag(shopBPos, [['y', Y], ' litres']);

  const bucketPos = P ? [0, -3.15, 0] : [3.60, -1.05, 0];
  const paintBucket = bucket(bucketPos);
  const needText = eq(
    ['At least', ['4 litres', ORANGE]],
    28,
    [bucketPos[0], bucketPos[1] - (P ? 1.12 : 1.08), 0],
    P ? 6.0 : 4.2
  );

  const wallBg = rectangle(wallPos, wallW, wallH, TEAL, '#1b2a3d', 0.97);
  const wallStrokes = [-0.55, 0, 0.55].map(dy =>
    segment(
      [wallPos[0] - wallW / 2 + 0.35, wallPos[1] + dy - 0.05, 0],
      [wallPos[0] + wallW / 2 - 0.35, wallPos[1] + dy - 0.05, 0],
      TEAL,
      1.2
    )
  );
  const wallTitle = text('ROOM WALLS', 19, TEAL, [wallPos[0], wallPos[1] + wallH / 2 - 0.30, 0], wallW - 0.5);
  const wallFact = eq(
    [['4 litres', ORANGE], ' cover all walls'],
    26,
    [wallPos[0], wallPos[1] + 0.05, 0],
    wallW - 0.5
  );
  const wall = new M.VGroup(wallBg, ...wallStrokes, wallTitle);
  const wallRule = eq(
    [['More: fine', GREEN], [' / ', C.muted], ['Less: too little', RED]],
    23,
    [wallPos[0], wallPos[1] - 0.62, 0],
    wallW - 0.5
  );

  // ------------------------------------------------------------
  // 0–1. A new place.
  // ------------------------------------------------------------

  await until(S(0));
  await replace(card(
    'A NEW PLACE',
    [
      [['The paint shop', TEAL]],
      [['Big M', ORANGE], ' once more']
    ],
    TEAL,
    [0, 0, 0],
    P ? 6.65 : 10.2,
    P ? 1.55 : 1.35
  ));

  await until(S(1));
  await replace(card(
    'FIRST, THE STORY',
    [['Before any table']],
    TEAL,
    [0, 0, 0],
    P ? 6.65 : 10.2,
    P ? 1.4 : 1.2
  ));

  // ------------------------------------------------------------
  // 2–10. Draw the case: bucket, walls, two shops, price tags.
  // ------------------------------------------------------------

  // 2. A painter needs at least four litres.
  await until(S(2));
  await play(
    exit(main, 0.35),
    enter(heading),
    enter(paintBucket, 0.7),
    enter(needText, 0.7)
  );
  main = null;

  // 3. One room; four litres cover the walls.
  await until(S(3));
  await play(enter(wall, 0.7), enter(wallFact, 0.7));
  await play(pulse(paintBucket, TEAL));

  // 4. More is fine, less is not enough.
  await until(S(4));
  await play(enter(wallRule, 0.6), pulse(needText, ORANGE));

  // 5. Two shops sell the paint.
  await until(S(5));
  await play(enter(shopA, 0.7), enter(shopB, 0.7));

  // 6. How many litres from each shop?
  await until(S(6));
  await play(enter(askA), enter(askB));

  // 7. The price tags.
  await until(S(7));
  await play(enter(priceA), pulse(shopA, X));
  await play(enter(priceB), pulse(shopB, Y));

  // 8. The second shop is cheaper by two coins.
  await until(S(8));
  await play(exit(priceB));
  await play(enter(priceBCheap), pulse(shopB, GREEN));

  // 9. Point at the two price tags and the bucket.
  await until(S(9));
  await play(pulse(priceA, GOLD), pulse(priceBCheap, GOLD));
  await play(pulse(paintBucket, TEAL), pulse(needText, ORANGE));

  // 10. One goal (the bill) and one limit (four litres).
  await until(S(10));
  await play(pulse(priceA, GOLD), pulse(priceBCheap, GOLD));
  await play(pulse(needText, ORANGE));

  // ------------------------------------------------------------
  // 11–18. Build the model, step by step.
  // ------------------------------------------------------------

  const modelW = P ? 6.65 : 10.40;
  const modelH = P ? 7.50 : 5.15;
  const modelFrame = new M.VGroup(
    rectangle([0, 0, 0], modelW, modelH, TEAL),
    text('THE PAINT MODEL', 22, TEAL, [0, modelH / 2 - 0.44, 0], modelW - 0.65)
  );

  const rowY = P
    ? { v1: 2.55, v2: 1.95, goal: 0.80, lim: -0.55, non: -1.85 }
    : { v1: 1.48, v2: 0.98, goal: 0.10, lim: -0.82, non: -1.72 };

  const varX = eq([['x', X], ' = litres from the first shop'], 30, [0, rowY.v1, 0], modelW - 0.8);
  const varY = eq([['y', Y], ' = litres from the second shop'], 30, [0, rowY.v2, 0], modelW - 0.8);
  const goalBare = eq([['5x', X], '+', ['3y', Y]], 42, [0, rowY.goal, 0], modelW - 0.8);
  const goalFull = eq(['Minimize', ['5x', X], '+', ['3y', Y]], 42, [0, rowY.goal, 0], modelW - 0.8);
  const limBare = eq([['x', X], '+', ['y', Y]], 43, [0, rowY.lim, 0], modelW - 0.8);
  const limFull = eq([['x', X], '+', ['y', Y], '≥', ['4', ORANGE]], 43, [0, rowY.lim, 0], modelW - 0.8);
  const nonNeg = eq([['x', X], '≥ 0,', ['y', Y], '≥ 0'], 36, [0, rowY.non, 0], modelW - 0.8);

  // 11. Start the model: the decision variables first.
  await until(S(11));
  await clearAll(0.45);
  await play(enter(modelFrame, 0.6));

  // 12. x and y.
  await until(S(12));
  await play(enter(varX, 0.55));
  await play(enter(varY, 0.55));

  // 13. Both count litres; neither negative.
  await until(S(13));
  await play(pulse(varX, X), pulse(varY, Y));

  // 14. Five x and three y.
  await until(S(14));
  await play(enter(goalBare, 0.6));

  // 15. The lowest bill.
  await until(S(15));
  await play(exit(goalBare));
  await play(enter(goalFull));

  // 16. Litres from both shops add up.
  await until(S(16));
  await play(enter(limBare, 0.6));

  // 17. x + y ≥ 4.
  await until(S(17));
  await play(exit(limBare));
  await play(enter(limFull));
  await play(pulse(limFull, ORANGE));

  // 18. Both amounts zero or more.
  await until(S(18));
  await play(enter(nonNeg, 0.6));

  // ------------------------------------------------------------
  // 19–26. Surplus, artificial variable, the rewritten cost.
  // ------------------------------------------------------------

  // 19. s counts the litres above four.
  await until(S(19));
  await clearAll(0.45);
  await replace(card(
    'THE SURPLUS',
    [
      [['s', C.muted], ' = litres above 4'],
      [['x', X], '+', ['y', Y], '−', ['s', C.muted], '= 4']
    ],
    TEAL
  ));

  // 20. The empty start fails; add a.
  await until(S(20));
  await replace(card(
    'THE EMPTY START FAILS',
    [
      [['x = y = 0', C.ink], '→', ['s = −4', RED]],
      ['Add an artificial', ['a', ORANGE]]
    ],
    RED
  ));

  // 21. The row with a.
  await until(S(21));
  await replace(card(
    'THE ROW',
    [[['x', X], '+', ['y', Y], '−', ['s', C.muted], '+', ['a', ORANGE], '= 4']],
    ORANGE
  ));

  // 22. No paint, no surplus: a = 4.
  await until(S(22));
  await replace(card(
    'START WITH NOTHING',
    [
      [['x = y = s = 0', C.ink]],
      [['a = 4', ORANGE]]
    ],
    ORANGE
  ));

  // 23. Each artificial unit costs M.
  await until(S(23));
  await replace(card(
    'EACH UNIT COSTS M',
    [
      [['a = 4', ORANGE]],
      ['4 × M =', ['4M', ORANGE]]
    ],
    ORANGE
  ));

  // 24. Rewrite a.
  await until(S(24));
  await replace(card(
    'REWRITE a',
    [[['a', ORANGE], '= 4 −', ['x', X], '−', ['y', Y], '+', ['s', C.muted]]],
    GOLD
  ));

  // 25. Put it into the cost.
  await until(S(25));
  await replace(card(
    'PUT a INTO THE COST',
    [
      ['cost =', ['5x', X], '+', ['3y', Y], '+', ['M', ORANGE], '×', ['a', ORANGE]],
      ['a = 4 −', ['x', X], '−', ['y', Y], '+', ['s', C.muted]]
    ],
    GOLD
  ));

  // 26. The coefficient of x.
  await until(S(26));
  await replace(card(
    'COEFFICIENT OF x',
    [
      [['5', X], 'from the price,', ['−M', ORANGE], 'from the fine'],
      [['x', X], ':', ['5 − M', GOLD]]
    ],
    GOLD
  ));

  // ------------------------------------------------------------
  // 27–28. YOUR TURN: the coefficient of y.
  // ------------------------------------------------------------

  await until(S(27));
  await replace(card(
    'NOW y',
    [
      [['x', X], ':', ['5 − M', GOLD]],
      [['y', Y], ':', ['?', GOLD]]
    ],
    TEAL
  ));

  // 28. Seven seconds of silence with a countdown ring.
  await until(S(28));

  const turnW = P ? 6.65 : 10.2;
  const turnH = P ? 5.20 : 3.70;
  const turnPos = [0, P ? 0.25 : 0.0, 0];
  const tx = P ? 0 : -1.25;

  const turnCard = new M.VGroup(
    rectangle(turnPos, turnW, turnH, TEAL),
    text('YOUR TURN', 24, TEAL, [tx, turnPos[1] + turnH / 2 - 0.50, 0]),
    eq([['y', Y], ':  price of', ['y', Y], '−', ['M', ORANGE], '= ?'], P ? 34 : 40,
      [tx, turnPos[1] + (P ? 1.15 : 0.45), 0], P ? 6.0 : 6.6),
    text('Work it out on paper', 20, C.muted,
      [tx, turnPos[1] + (P ? 0.40 : -0.40), 0], P ? 5.6 : 6.4)
  );

  const ringCenter = P
    ? [0, turnPos[1] - 1.30, 0]
    : [3.55, turnPos[1] - 0.10, 0];
  const ringRadius = P ? 0.72 : 0.80;
  const dotCount = 14;
  const dots = [];

  for (let k = 0; k < dotCount; k++) {
    const angle = Math.PI / 2 - 2 * Math.PI * k / dotCount;
    const d = new M.Dot({
      point: [
        ringCenter[0] + ringRadius * Math.cos(angle),
        ringCenter[1] + ringRadius * Math.sin(angle),
        0
      ],
      radius: 0.072,
      color: TEAL
    });
    d.setFill(TEAL, 1);
    dots.push(d);
  }

  const think = text('Think', 20, C.muted, ringCenter, 1.0);

  await replace(turnCard, ...dots.map(d => enter(d, 0.3)), enter(think, 0.3));

  {
    const start = S(28);
    const span = Math.max(0.5, E(28) - start);
    const fade = Math.min(0.16, span / 40);
    for (let k = 0; k < dotCount; k++) {
      await until(start + span * (k + 1) / dotCount - fade);
      await play(exit(dots[k], fade));
    }
  }

  // ------------------------------------------------------------
  // 29–34. Check, compare, choose y.
  // ------------------------------------------------------------

  await until(S(29));
  await replace(card(
    'CHECK TOGETHER',
    [
      [['y', Y], 'costs', ['3', GOLD]],
      ['The fine gives', ['−M', ORANGE]]
    ],
    GREEN
  ), exit(think, 0.3));

  await until(S(30));
  await replace(card(
    'COEFFICIENT OF y',
    [[['y', Y], ':', ['3 − M', GOLD]]],
    GREEN
  ));

  await until(S(31));
  await replace(card(
    'COEFFICIENT OF s',
    [
      [['s', C.muted], ':', ['+M', ORANGE]],
      ['More surplus raises the cost']
    ],
    ORANGE
  ));

  const compareRows = [
    [['x', X], ':', ['5', X], ['− M', ORANGE]],
    [['y', Y], ':', ['3', Y], ['− M', ORANGE]]
  ];

  await until(S(32));
  const cmp = card('COMPARE x AND y', [...compareRows, [['−M = −M', ORANGE], ' · equal']], GOLD);
  await replace(cmp);

  await until(S(33));
  await replace(card('COMPARE THE NUMBERS', [...compareRows, [['3', Y], '<', ['5', X]]], GOLD));

  await until(S(34));
  await replace(card(
    'ENTERING VARIABLE',
    [
      [['3 − M', GOLD], 'is more negative'],
      [['y', Y], 'enters']
    ],
    GREEN
  ));

  // 35. How far can y grow?
  await until(S(35));
  await replace(card(
    'HOW FAR CAN y GROW?',
    [['4 ÷ 1 =', ['4', GOLD]]],
    GOLD
  ));

  // ------------------------------------------------------------
  // 36–41. Back to the paint shop: four litres from shop two.
  // ------------------------------------------------------------

  const bucket2Pos = P ? [0, -0.45, 0] : [3.60, -1.05, 0];
  const bucket2 = bucket(bucket2Pos, '4 L');
  const need2 = eq(
    ['At least', ['4 litres', ORANGE]],
    26,
    [bucket2Pos[0], bucket2Pos[1] - (P ? 1.05 : 1.08), 0],
    P ? 6.0 : 4.2
  );
  const pour = new M.Arrow({
    start: P ? [1.75, 0.75, 0] : [-0.05, 0.25, 0],
    end: P ? [0.95, 0.25, 0] : [2.55, -0.80, 0],
    color: Y,
    strokeWidth: 4,
    buff: 0,
    tipLength: 0.2
  });
  const SIDE = P ? [0, -3.05, 0] : [3.60, 1.20, 0];
  const sideW = P ? 6.60 : 4.60;
  const chosenB = amountTag(shopBPos, [['y = 4', Y], ' litres']);
  const chosenA = amountTag(shopAPos, [['x = 0', X], ' litres']);

  await until(S(36));
  await clearAll(0.45);
  await play(
    enter(heading),
    enter(shopA),
    enter(shopB),
    enter(priceA),
    enter(priceB),
    enter(bucket2),
    enter(need2)
  );
  await replace(
    card('PIVOT', [[['y = 4', Y], ',', ['a', ORANGE], 'leaves']], GOLD, SIDE, sideW),
    new M.Create(pour, { runTime: 0.8 }),
    enter(chosenB),
    enter(chosenA)
  );
  live.add(pour);

  await until(S(37));
  await replace(card('ARTIFICIAL UNITS', [[['a', ORANGE], '= 4 − 4 =', ['0', GREEN]]], GREEN, SIDE, sideW));

  await until(S(38));
  await replace(card('THE BILL', [['4 × 3 =', ['12 coins', GOLD]]], GOLD, SIDE, sideW), pulse(priceB, GOLD));

  await until(S(39));
  await replace(card('THE CHEAPEST?', [['No litre below', ['3', Y]]], TEAL, SIDE, sideW), pulse(priceB, Y));

  await until(S(40));
  await replace(card('AT LEAST 4 LITRES', [[['12 coins', GOLD], 'is lowest']], GREEN, SIDE, sideW), pulse(need2, ORANGE));

  await until(S(41));
  await replace(card('THE PLAN', [[['4 L', Y], 'from shop 2:', ['12', GOLD]]], GREEN, SIDE, sideW),
    pulse(shopB, Y), pulse(bucket2, TEAL));

  // ------------------------------------------------------------
  // 42–50. Recap, one step at a time; practice link.
  // ------------------------------------------------------------

  const bigW = P ? 6.65 : 10.4;
  const bigPitch = P ? 1.45 : 1.2;
  const big = (title, rows, color) => card(title, rows, color, [0, 0.05, 0], bigW, bigPitch);

  await until(S(42));
  await clearAll(0.45);
  await replace(big('RECAP', [[['The Big M method', TEAL]]], TEAL));

  await until(S(43));
  await replace(big('STEP 1 · EQUATIONS', [['Every rule → equation'], [['+ surplus', C.muted], ' where needed']], TEAL));

  await until(S(44));
  await replace(big('STEP 2 · ARTIFICIAL', [['Add', ['a', ORANGE]], ['where there is no easy start']], ORANGE));

  await until(S(45));
  await replace(big('STEP 3 · THE FINE', [['Each unit costs', ['M', ORANGE]], ['Rewrite the cost row']], ORANGE));

  await until(S(46));
  await replace(big('STEP 4 · PIVOT', [['Compare', ['M', ORANGE], 'parts first'], ['Until', ['a = 0', GREEN]]], GOLD));

  await until(S(47));
  await replace(big('AT THE END', [[['a > 0', ORANGE]], [['Order impossible', RED]]], RED));

  await until(S(48));
  await replace(big('AT THE END', [[['All a = 0', GREEN]], [['Read the cheapest real plan', GREEN]]], GREEN));

  await until(S(49));
  await replace(big('TRY IT', [['Change the order amounts'], [['Watch a disappear', ORANGE]]], TEAL));

  await until(S(50));
  await replace(big('PRACTISE IT YOURSELF', [[['Open the application', GREEN]], ['Link in the description']], GREEN));
}
