// STEP 06
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const { cyan, pink, amber, violet, green, ink, muted, grid, card } = C;

  const X = cyan;
  const Y = pink;
  const GOLD = '#f5c451';
  const KG = '#ff9e64';
  const SC = violet;
  const ART = '#9aa6c8';
  const SL = green;

  const pt = (x, y, z = 0) => [x, y, z];
  const group = (...objects) => new M.VGroup(...objects);

  const fadeIn = (m, d = 0.5) =>
    new M.FadeIn(m, { runTime: d });

  const fadeOut = (m, d = 0.35) =>
    new M.FadeOut(m, { runTime: d });

  const move = (m, target, d = 0.8) =>
    new M.Transform(m, target, { runTime: d });

  const pulse = (m, color = amber, d = 0.8) =>
    new M.Indicate(m, {
      color,
      scaleFactor: 1.06,
      runTime: d
    });

  const time = (i, cap = 0.8) =>
    Math.max(0.12, Math.min(cap, (E(i) - S(i)) * 0.55));

  const visible = new Set();

  async function swap(outs, ins, d = 0.6, extra = []) {
    const old = outs.filter(m => visible.has(m));

    if (old.length) {
      await play(...old.map(m => fadeOut(m, d * 0.35)));
      old.forEach(m => visible.delete(m));
    }

    if (ins.length || extra.length) {
      await play(
        ...ins.map(m => fadeIn(m, d * 0.65)),
        ...extra
      );
      ins.forEach(m => visible.add(m));
    }
  }

  const enter = (ins, d = 0.6, extra = []) =>
    swap([], ins, d, extra);

  const leave = (outs, d = 0.5) =>
    swap(outs, [], d);

  const clear = (d = 0.5) =>
    leave([...visible], d);

  function label(s, size, color, center, width, height = 0.6, mono = false) {
    const m = T(s, size, color, mono, true);

    m.scale(Math.min(
      1,
      width / m.getWidth(),
      height / m.getHeight()
    ));

    return m.moveTo(center);
  }

  function tokenColor(s) {
    if (/^[0-9.]*x$/.test(s)) return X;
    if (/^[0-9.]*y$/.test(s)) return Y;
    if (/^[0-9.]*s$/.test(s)) return SL;
    if (/^[abc]$/.test(s)) return ART;
    return ink;
  }

  const Q = (str, over = {}) =>
    str.split(/ +/).map((s, i) => [
      s,
      over[i] || tokenColor(s)
    ]);

  function parts(tokens, center, width, size = 32, height = 0.66) {
    const ms = tokens.map(([s, color]) =>
      T(s, size, color, true, true)
    );

    const gap = 0.045;

    const total =
      ms.reduce((w, m) => w + m.getWidth(), 0) +
      (ms.length - 1) * gap;

    const k = Math.min(
      1,
      width / total,
      height / Math.max(...ms.map(m => m.getHeight()))
    );

    let left = center[0] - total * k / 2;

    for (const m of ms) {
      const w = m.getWidth() * k;

      if (k < 1) m.scale(k);

      m.moveTo(pt(left + w / 2, center[1]));
      left += w + gap * k;
    }

    return ms;
  }

  const formula = (...args) => group(...parts(...args));

  function panel(width, height, center, color = grid, opacity = 0.96) {
    const m = new M.RoundedRectangle({
      width,
      height,
      cornerRadius: 0.15,
      color,
      strokeWidth: 1.8
    });

    m.setFill(card, opacity);
    return m.moveTo(center);
  }

  function line(start, end, color, strokeWidth = 2, opacity = 1) {
    const m = new M.Line({
      start,
      end,
      color,
      strokeWidth
    });

    m.setStrokeOpacity(opacity);
    return m;
  }

  function arrow(start, end, color, strokeWidth = 2.6, tip = 0.16) {
    const angle = Math.atan2(
      end[1] - start[1],
      end[0] - start[0]
    );

    const wing = o => pt(
      end[0] - tip * Math.cos(angle + o),
      end[1] - tip * Math.sin(angle + o),
      end[2]
    );

    return group(
      line(start, end, color, strokeWidth),
      line(end, wing(0.47), color, strokeWidth),
      line(end, wing(-0.47), color, strokeWidth)
    );
  }

  function glow(point, color = amber, radius = 0.12) {
    const halo = new M.Dot({
      point,
      radius: radius * 2.3,
      color
    });

    halo.setFill(color, 0.20);
    halo.setStrokeOpacity(0);

    const core = new M.Dot({
      point,
      radius,
      color
    });

    core.setFill(color, 1);

    return group(halo, core);
  }

  // ------------------------------------------------------------
  // READOUT CARDS
  // ------------------------------------------------------------

  const noteW = P ? FW - 1.0 : 4.15;

  let noteC = P
    ? pt(0, -3.45)
    : pt(4.75, 0.15);

  let note = [];

  async function readout(title, rows, color, d = 0.6, extra = []) {
    const [x, y] = noteC;

    const h = Math.max(1.55, 0.8 + rows.length * 0.60);
    const top = y + h / 2;

    const nn = [
      panel(noteW, h, noteC, color),
      label(
        title,
        29,
        color,
        pt(x, top - 0.35),
        noteW - 0.42,
        0.48
      )
    ];

    rows.forEach((r, i) => {
      const c = pt(x, top - 0.91 - i * 0.60);

      nn.push(
        typeof r === 'string'
          ? label(r, 28, ink, c, noteW - 0.42, 0.49)
          : formula(r, c, noteW - 0.42, 35, 0.53)
      );
    });

    await swap(note, nn, d, extra);
    note = nn;
  }

  // ------------------------------------------------------------
  // A. PHASE ONE: CLEAN THE TABLE
  // ------------------------------------------------------------

  const tableW = P ? 7.0 : 11.8;
  const tableH = P ? 4.3 : 3.55;
  const tableY = P ? 1.20 : 0.25;

  const oldTablePanel = panel(
    tableW,
    tableH,
    pt(0, tableY),
    grid
  );

  const tableTitle = label(
    'Phase One: feasible basis',
    34,
    green,
    pt(0, P ? 4.12 : 2.46),
    tableW,
    0.66
  );

  const headers = ['Basis', 'x', 'y', 's', 'a', 'b', 'c', 'RHS'];

  const tableRows = [
    ['x', '1', '0', '−2', '2', '−1', '0', '1'],
    ['y', '0', '1', '1', '−1', '1', '0', '2']
  ];

  const colColors = [
    muted, X, Y, SL, ART, ART, ART, ink
  ];

  const columnWidth = tableW / 8;

  const colX = k =>
    -tableW / 2 + columnWidth * (k + 0.5);

  const headY = tableY + tableH * 0.31;
  const row1Y = tableY + 0.04;
  const row2Y = tableY - tableH * 0.30;

  const oldHeaders = headers.map((s, k) =>
    label(
      s,
      P ? 28 : 34,
      colColors[k],
      pt(colX(k), headY),
      columnWidth * 0.85,
      0.55,
      true
    )
  );

  const oldRows = tableRows.map((r, j) =>
    r.map((s, k) => label(
      s,
      P ? 33 : 40,
      k === 0
        ? (j === 0 ? X : Y)
        : colColors[k],
      pt(colX(k), j === 0 ? row1Y : row2Y),
      columnWidth * 0.82,
      0.63,
      true
    ))
  );

  const oldDividers = [
    line(
      pt(-tableW / 2 + 0.16, headY - 0.48),
      pt(tableW / 2 - 0.16, headY - 0.48),
      grid,
      1.5
    ),
    line(
      pt(-tableW / 2 + columnWidth, tableY - tableH / 2 + 0.18),
      pt(-tableW / 2 + columnWidth, tableY + tableH / 2 - 0.18),
      grid,
      1.5
    )
  ];

  const tableFootY = P ? -1.75 : -2.12;

  let tableNote = label(
    'Artificial total = 0',
    35,
    green,
    pt(0, tableFootY),
    tableW,
    0.62
  );

  async function changeTableNote(s, color, d, extra = []) {
    const nn = label(
      s,
      31,
      color,
      pt(0, tableFootY),
      tableW,
      0.60
    );

    await swap([tableNote], [nn], d, extra);
    tableNote = nn;
  }

  // 0: Phase One has found a mix that follows every rule.
  await until(S(0));

  await enter([
    tableTitle,
    oldTablePanel,
    ...oldDividers,
    ...oldHeaders,
    ...oldRows.flat(),
    tableNote
  ], time(0));

  // 1: All artificial variables have left the basis.
  await until(S(1));

  await changeTableNote(
    'Only x and y are basic',
    green,
    time(1),
    [
      pulse(oldRows[0][0], X, time(1)),
      pulse(oldRows[1][0], Y, time(1))
    ]
  );

  // 2: Remove the artificial columns.
  await until(S(2));

  const artificialColumns = [4, 5, 6].flatMap(k => [
    oldHeaders[k],
    oldRows[0][k],
    oldRows[1][k]
  ]);

  await play(
    ...artificialColumns.map(m =>
      new M.FadeOut(m, {
        runTime: time(2, 0.65),
        shift: pt(0, -0.30)
      })
    )
  );

  artificialColumns.forEach(m => visible.delete(m));

  await changeTableNote(
    'Remove the artificial columns',
    ART,
    time(2, 0.5)
  );

  // 3: Keep the cleaned rows.
  await until(S(3));

  const cleanW = P ? 6.9 : 9.8;
  const cleanH = P ? 3.9 : 3.35;

  const cleanPanel = panel(
    cleanW,
    cleanH,
    pt(0, tableY),
    green
  );

  const cleanHeaders = ['Basis', 'x', 'y', 's', 'RHS'];
  const cleanColors = [muted, X, Y, SL, ink];

  const cleanRows = [
    ['x', '1', '0', '−2', '1'],
    ['y', '0', '1', '1', '2']
  ];

  const cleanX = k =>
    -cleanW / 2 + cleanW / 5 * (k + 0.5);

  const cleanHeadY = tableY + cleanH * 0.31;

  const cleanHeadObjects = cleanHeaders.map((s, k) =>
    label(
      s,
      35,
      cleanColors[k],
      pt(cleanX(k), cleanHeadY),
      cleanW / 5 - 0.17,
      0.55,
      true
    )
  );

  const cleanRowObjects = cleanRows.flatMap((r, j) =>
    r.map((s, k) =>
      label(
        s,
        P ? 39 : 43,
        k === 0 ? (j === 0 ? X : Y) : cleanColors[k],
        pt(
          cleanX(k),
          j === 0 ? tableY + 0.02 : tableY - cleanH * 0.30
        ),
        cleanW / 5 - 0.17,
        0.65,
        true
      )
    )
  );

  const cleanDivider = line(
    pt(-cleanW / 2 + 0.18, cleanHeadY - 0.48),
    pt(cleanW / 2 - 0.18, cleanHeadY - 0.48),
    grid,
    1.5
  );

  const cleanNote = label(
    'Only real variables remain',
    green,
    green,
    pt(0, tableFootY),
    cleanW,
    0.62
  );

  // Use the approved numeric text-size API.
  const cleanFooter = label(
    'Only real variables remain',
    33,
    green,
    pt(0, tableFootY),
    cleanW,
    0.62
  );

  await swap(
    [...visible].filter(m => m !== tableTitle),
    [
      cleanPanel,
      cleanDivider,
      ...cleanHeadObjects,
      ...cleanRowObjects,
      cleanFooter
    ],
    time(3)
  );

  // ------------------------------------------------------------
  // B. THE MIXING BOWL AND THE REAL PRICES
  // ------------------------------------------------------------

  const bowlX = P ? 0 : -2.65;
  const rimY = P ? 1.10 : -0.35;
  const bowlHalfW = P ? 3.02 : 2.72;
  const bowlDepth = P ? 1.65 : 1.53;
  const bk = P ? 1.40 : 1.25;

  const bowlShape = new M.Polygon({
    vertices: [
      pt(bowlX - bowlHalfW, rimY),
      pt(bowlX + bowlHalfW, rimY),
      pt(bowlX + bowlHalfW * 0.66, rimY - bowlDepth),
      pt(bowlX - bowlHalfW * 0.66, rimY - bowlDepth)
    ],
    color: ink,
    strokeWidth: 2.7
  });

  bowlShape.setFill(card, 0.55);

  const bowlRim = line(
    pt(bowlX - bowlHalfW, rimY),
    pt(bowlX + bowlHalfW, rimY),
    muted,
    3
  );

  function flourBlock(x, color) {
    const c = pt(x, rimY + bk / 2 + 0.07);

    const r = new M.RoundedRectangle({
      width: bk,
      height: bk,
      cornerRadius: 0.10,
      color,
      strokeWidth: 2
    });

    r.setFill(color, 0.84);
    r.moveTo(c);

    const t = label(
      '1 kg',
      27,
      C.bg,
      c,
      bk - 0.15,
      0.48,
      true
    );

    return group(r, t);
  }

  const bX = [
    bowlX - bk * 1.23,
    bowlX,
    bowlX + bk * 1.23
  ];

  const blocks = [
    flourBlock(bX[0], X),
    flourBlock(bX[1], GOLD),
    flourBlock(bX[2], GOLD)
  ];

  const bowlName = label(
    '1 blue kg + 2 gold kg',
    30,
    ink,
    pt(bowlX, rimY - bowlDepth - 0.40),
    bowlHalfW * 2,
    0.55
  );

  const tagY = rimY + bk + 0.61;

  function priceTag(title, price, x, width, color) {
    const c = pt(x, tagY);

    return group(
      panel(width, 0.91, c, color),
      label(
        title,
        22,
        color,
        pt(x, tagY + 0.20),
        width - 0.15,
        0.29
      ),
      label(
        price,
        25,
        ink,
        pt(x, tagY - 0.19),
        width - 0.15,
        0.32,
        true
      )
    );
  }

  const blueTag = priceTag(
    'Blue flour',
    '3 coins/kg',
    bX[0],
    P ? 1.9 : 1.7,
    X
  );

  const goldTag = priceTag(
    'Gold flour',
    '2 coins/kg',
    (bX[1] + bX[2]) / 2,
    P ? 2.65 : 2.5,
    GOLD
  );

  const blueLink = line(
    pt(bX[0], tagY - 0.46),
    pt(bX[0], rimY + bk + 0.09),
    X,
    1.8
  );

  const goldLink = line(
    pt((bX[1] + bX[2]) / 2, tagY - 0.46),
    pt((bX[1] + bX[2]) / 2, rimY + bk + 0.09),
    GOLD,
    1.8
  );

  // 4: Read the current mix.
  await until(S(4));

  await clear(time(4, 0.45));
  note = [];

  await enter([
    bowlShape,
    bowlRim,
    ...blocks,
    bowlName
  ], time(4));

  await readout(
    'Our allowed mix',
    [
      Q('x = 1', { 2: X }),
      Q('y = 2', { 2: Y })
    ],
    green,
    time(4, 0.55)
  );

  // 5: Weight is three kilograms, with s equal to zero.
  await until(S(5));

  await readout(
    'Minimum weight met',
    [
      Q('1 + 2 = 3 kg', {
        0: X,
        2: Y,
        4: KG,
        5: KG
      }),
      Q('s = 0', { 2: SL })
    ],
    KG,
    time(5)
  );

  // 6: Phase Two begins.
  await until(S(6));

  await readout(
    'Phase Two',
    ['Begins now'],
    amber,
    time(6)
  );

  // 7: Find the cheapest allowed mix.
  await until(S(7));

  await readout(
    'Two phases',
    [
      'One: find an allowed mix',
      'Two: find the cheapest mix'
    ],
    amber,
    time(7)
  );

  // 8: Blue costs three coins per kilogram.
  await until(S(8));

  await enter([blueTag, blueLink], time(8, 0.5));

  await readout(
    'Blue flour',
    [Q('3 coins per kg', { 0: X })],
    X,
    time(8, 0.55),
    [pulse(blocks[0], X, time(8))]
  );

  // 9: Gold costs two coins per kilogram.
  await until(S(9));

  await enter([goldTag, goldLink], time(9, 0.5));

  await readout(
    'Gold flour',
    [Q('2 coins per kg', { 0: Y })],
    GOLD,
    time(9, 0.55),
    [
      pulse(blocks[1], GOLD, time(9)),
      pulse(blocks[2], GOLD, time(9))
    ]
  );

  // 10: One blue kilogram costs three coins.
  await until(S(10));

  await readout(
    'Blue cost',
    [Q('1 × 3 = 3 coins', {
      0: X,
      4: amber,
      5: amber
    })],
    X,
    time(10),
    [pulse(blocks[0], X, time(10))]
  );

  // 11: Two gold kilograms cost four coins.
  await until(S(11));

  await readout(
    'Gold cost',
    [Q('2 × 2 = 4 coins', {
      0: Y,
      4: amber,
      5: amber
    })],
    GOLD,
    time(11),
    [
      pulse(blocks[1], GOLD, time(11)),
      pulse(blocks[2], GOLD, time(11))
    ]
  );

  // 12: Total starting cost is seven coins.
  await until(S(12));

  await readout(
    'Starting cost',
    [Q('3 + 4 = 7 coins', {
      0: X,
      2: Y,
      4: amber,
      5: amber
    })],
    amber,
    time(12)
  );

  // 13: Is seven the cheapest?
  await until(S(13));

  await readout(
    'Is this the cheapest?',
    [
      Q('Current cost = 7', { 3: amber }),
      'We must examine allowed moves'
    ],
    amber,
    time(13)
  );

  // ------------------------------------------------------------
  // C. THE ALLOWED MOVE ON THE GRAPH
  // ------------------------------------------------------------

  const left = P ? -2.80 : -5.94;
  const bottom = P ? -1.92 : -2.03;

  const plotW = P ? 6.25 : 8.30;
  const plotH = P ? 6.72 : 4.06;

  const xMax = 6.6;
  const yMax = 3.6;

  const p = (x, y, z = 0) => pt(
    left + plotW * x / xMax,
    bottom + plotH * y / yMax,
    z
  );

  function graph() {
    const objects = [];

    for (let n = 1; n <= 6; n++) {
      objects.push(
        line(
          p(n, 0, -0.008),
          p(n, yMax, -0.008),
          grid,
          1.2
        ),
        label(
          String(n),
          23,
          X,
          pt(p(n, 0)[0], bottom - 0.26),
          0.42,
          0.40,
          true
        )
      );
    }

    for (let n = 1; n <= 3; n++) {
      objects.push(
        line(
          p(0, n, -0.008),
          p(xMax, n, -0.008),
          grid,
          1.2
        ),
        label(
          String(n),
          23,
          Y,
          pt(left - 0.25, p(0, n)[1]),
          0.39,
          0.40,
          true
        )
      );
    }

    const yName = label(
      'Gold flour, y (kg)',
      27,
      Y,
      pt(0, 0),
      plotH - 0.25,
      0.45
    );

    yName.rotate(Math.PI / 2);
    yName.moveTo(pt(left - 0.73, bottom + plotH / 2));

    return group(
      ...objects,
      arrow(p(0, 0), p(xMax, 0), X),
      arrow(p(0, 0), p(0, yMax), Y),
      label(
        '0',
        22,
        muted,
        pt(left - 0.23, bottom - 0.27),
        0.38,
        0.38,
        true
      ),
      label(
        'Blue flour, x (kg)',
        27,
        X,
        pt(left + plotW / 2, bottom - 0.70),
        plotW,
        0.45
      ),
      yName
    );
  }

  const axes = graph();

  const weight = line(
    p(0, 3, 0.01),
    p(3, 0, 0.01),
    KG,
    3.6
  );

  const weightTag = formula(
    Q('x + y ≥ 3', { 3: KG, 4: KG }),
    p(1.18, 0.55),
    P ? 1.75 : 2.05,
    25,
    0.42
  );

  const score = line(
    p(0, 2.5, 0.01),
    p(5, 0, 0.01),
    SC,
    3.6
  );

  const scoreTag = formula(
    Q('x + 2y = 5', { 3: SC, 4: SC }),
    p(2.0, 3.25),
    P ? 2.05 : 2.45,
    26,
    0.45
  );

  const allowed = line(
    p(1, 2, 0.02),
    p(5, 0, 0.02),
    green,
    7
  );

  const marker = glow(
    p(1, 2, 0.04),
    amber,
    0.12
  );

  const startTag = label(
    '(1, 2)',
    24,
    amber,
    p(0.77, 1.60),
    1.08,
    0.42,
    true
  );

  // 14: Blue and gold cannot move independently.
  await until(S(14));

  await clear(time(14, 0.45));
  note = [];

  noteC = P
    ? pt(0, -4.02)
    : pt(4.75, 0.42);

  await enter([
    axes,
    weight,
    weightTag,
    score,
    scoreTag,
    allowed,
    marker,
    startTag
  ], time(14));

  await readout(
    'Flours are linked',
    [
      'Blue and gold',
      'must change together'
    ],
    SC,
    time(14, 0.5)
  );

  // 15: The score must stay at five.
  await until(S(15));

  await readout(
    'Fixed order score',
    [
      Q('x + 2y = 5', { 4: SC }),
      'Always five units'
    ],
    SC,
    time(15),
    [pulse(scoreTag, SC, time(15))]
  );

  // 16: Write the cost using the current table.
  await until(S(16));

  await readout(
    'Use the cleaned table',
    [
      Q('x − 2s = 1'),
      Q('y + s = 2')
    ],
    amber,
    time(16)
  );

  // 17: s is the weight above three kilograms.
  await until(S(17));

  await readout(
    'Extra weight',
    [
      Q('s = x + y − 3', { 0: SL, 6: KG }),
      'Kilograms above the minimum'
    ],
    SL,
    time(17),
    [pulse(weightTag, KG, time(17))]
  );

  // 18: Add two blue kilograms and remove one gold kilogram.
  await until(S(18));

  const step = arrow(
    p(1.15, 2.27, 0.03),
    p(2.95, 1.37, 0.03),
    green,
    3.5,
    0.20
  );

  const moveBlueTag = label(
    '+2 blue kg',
    24,
    X,
    p(2.20, 2.42),
    P ? 1.80 : 2.10,
    0.40
  );

  const moveGoldTag = label(
    '−1 gold kg',
    24,
    Y,
    p(3.65, 1.82),
    P ? 1.80 : 2.10,
    0.40
  );

  await enter([
    step,
    moveBlueTag,
    moveGoldTag
  ], time(18, 0.55));

  await readout(
    'For each extra kilogram',
    [
      Q('+2 blue kg', { 0: X, 1: X }),
      Q('−1 gold kg', { 0: Y, 1: Y })
    ],
    green,
    time(18, 0.55)
  );

  // 19: Weight increases by one kilogram.
  await until(S(19));

  await readout(
    'Weight change',
    [
      Q('2 − 1 = 1 kg', {
        0: X,
        2: Y,
        4: KG,
        5: KG
      }),
      'One kilogram more'
    ],
    KG,
    time(19),
    [pulse(step, green, time(19))]
  );

  // 20: Adding blue contributes two score units.
  await until(S(20));

  await readout(
    'Blue score change',
    [
      Q('2 × 1 = 2 units', {
        0: X,
        4: SC,
        5: SC
      }),
      'Two units added'
    ],
    X,
    time(20),
    [pulse(moveBlueTag, X, time(20))]
  );

  // 21: Removing gold subtracts two score units.
  await until(S(21));

  await readout(
    'Gold score change',
    [
      Q('1 × 2 = 2 units', {
        0: Y,
        4: SC,
        5: SC
      }),
      'Two units removed'
    ],
    Y,
    time(21),
    [pulse(moveGoldTag, Y, time(21))]
  );

  // 22: Net score change is zero.
  await until(S(22));

  await readout(
    'Score stays unchanged',
    [
      Q('2 − 2 = 0', {
        0: X,
        2: Y,
        4: green
      }),
      Q('Score = 5', { 2: SC })
    ],
    SC,
    time(22),
    [pulse(scoreTag, SC, time(22))]
  );

  // ------------------------------------------------------------
  // D. REWRITE THE AMOUNTS AND REPRICE THE MOVE
  // ------------------------------------------------------------

  // 23: x = 1 + 2s.
  await until(S(23));

  await leave([
    step,
    moveBlueTag,
    moveGoldTag
  ], time(23, 0.35));

  await readout(
    'Blue amount',
    [
      Q('x = 1 + 2s', {
        0: X,
        2: X,
        4: SL
      }),
      'Starts at 1; gains 2 per move'
    ],
    X,
    time(23)
  );

  // 24: y = 2 − s.
  await until(S(24));

  await readout(
    'Gold amount',
    [
      Q('y = 2 − s', {
        0: Y,
        2: Y,
        4: SL
      }),
      'Starts at 2; loses 1 per move'
    ],
    Y,
    time(24)
  );

  // 25: Calculate the cost of the allowed move.
  await until(S(25));

  await readout(
    'Cost of one move',
    [
      Q('s increases by 1', { 0: SL }),
      'What changes in our cost?'
    ],
    amber,
    time(25),
    [pulse(allowed, green, time(25))]
  );

  // 26: Two extra blue kilograms cost six coins.
  await until(S(26));

  await readout(
    'Two more blue kilograms',
    [
      Q('2 × 3 = 6 coins', {
        0: X,
        4: amber,
        5: amber
      }),
      'Six coins added'
    ],
    X,
    time(26)
  );

  // 27: Removing one gold kilogram saves two coins.
  await until(S(27));

  await readout(
    'One less gold kilogram',
    [
      Q('1 × 2 = 2 coins', {
        0: Y,
        4: green,
        5: green
      }),
      'Two coins saved'
    ],
    Y,
    time(27)
  );

  // 28: Net cost rises by four coins.
  await until(S(28));

  await readout(
    'Net cost change',
    [
      Q('6 − 2 = 4 coins', {
        0: X,
        2: Y,
        4: amber,
        5: amber
      }),
      'Four coins more per extra kg'
    ],
    amber,
    time(28)
  );

  // 29: Total cost = 7 + 4s.
  await until(S(29));

  await readout(
    'Total cost',
    [
      Q('Cost = 7 + 4s', {
        0: amber,
        2: amber,
        4: SL
      }),
      'Starting cost + cost of moves'
    ],
    amber,
    time(29)
  );

  // 30: Introduce repricing the basis.
  await until(S(30));

  await readout(
    'Repricing the basis',
    [
      Q('Cost = 7 + 4s', {
        0: amber,
        2: amber,
        4: SL
      })
    ],
    amber,
    time(30)
  );

  // 31: Same prices, true cost of every allowed move.
  await until(S(31));

  await readout(
    'What repricing means',
    [
      'The flour prices stay the same',
      Q('Allowed move: +4 coins', {
        2: amber,
        3: amber
      })
    ],
    amber,
    time(31)
  );

  // 32: Price the move, not one flour alone.
  await until(S(32));

  await readout(
    'Price the whole move',
    [
      Q('+2 blue , −1 gold', {
        0: X,
        1: X,
        3: Y,
        4: Y
      }),
      Q('Net cost = +4', { 3: amber })
    ],
    amber,
    time(32),
    [pulse(allowed, green, time(32))]
  );

  // ------------------------------------------------------------
  // E. THE ALLOWED RANGE OF s
  // ------------------------------------------------------------

  const endDot = glow(
    p(5, 0, 0.03),
    green,
    0.075
  );

  const endTag = label(
    'y = 0',
    23,
    Y,
    p(5.58, 0.43),
    1.20,
    0.40,
    true
  );

  // 33: Gold cannot become negative.
  await until(S(33));

  await enter([endDot, endTag], time(33, 0.45));

  await readout(
    'Gold cannot be negative',
    [
      Q('2 − s ≥ 0', {
        0: Y,
        2: SL
      }),
      Q('s ≤ 2', { 2: green })
    ],
    Y,
    time(33),
    [pulse(endDot, Y, time(33))]
  );

  const sliderY = P ? -5.57 : -1.82;
  const sliderHalf = P ? 2.45 : 1.53;
  const sliderX = P ? 0 : 4.75;

  const sp = s => pt(
    sliderX - sliderHalf + sliderHalf * s,
    sliderY,
    0.03
  );

  const sliderPanel = panel(
    P ? 6.70 : 4.15,
    0.96,
    pt(sliderX, sliderY - 0.02),
    grid,
    0.94
  );

  const sliderTrack = line(
    sp(0),
    sp(2),
    green,
    4.5
  );

  const sliderTicks = [0, 1, 2].map(s =>
    line(
      pt(sp(s)[0], sliderY - 0.12),
      pt(sp(s)[0], sliderY + 0.12),
      SL,
      2
    )
  );

  const sliderLabels = [0, 1, 2].map(s =>
    label(
      `s = ${s}`,
      22,
      SL,
      pt(sp(s)[0], sliderY - 0.30),
      P ? 1.45 : 1.10,
      0.30,
      true
    )
  );

  const sliderKnob = glow(
    sp(0),
    amber,
    0.085
  );

  const s0Tag = label(
    's = 0',
    23,
    SL,
    p(1.55, 2.42),
    1.13,
    0.40,
    true
  );

  const s2Tag = label(
    's = 2',
    23,
    SL,
    p(5.60, 0.91),
    1.13,
    0.40,
    true
  );

  // 34: s ranges from zero to two.
  await until(S(34));

  await enter([
    sliderPanel,
    sliderTrack,
    ...sliderTicks,
    ...sliderLabels,
    sliderKnob,
    s0Tag,
    s2Tag
  ], time(34, 0.65));

  await readout(
    'Allowed range',
    [
      Q('0 ≤ s ≤ 2', {
        0: green,
        2: SL,
        4: green
      }),
      'Only moves on the green segment'
    ],
    green,
    time(34),
    [pulse(allowed, green, time(34))]
  );

  // ------------------------------------------------------------
  // F. YOUR TURN — NO ANSWERS BEFORE SENTENCE 37
  // ------------------------------------------------------------

  const [qx, qy] = noteC;
  const exerciseH = 2.40;

  const exercisePanel = panel(
    noteW,
    exerciseH,
    noteC,
    amber
  );

  const exerciseTitle = label(
    'YOUR TURN',
    31,
    amber,
    pt(qx, qy + 0.83),
    noteW - 0.40,
    0.44
  );

  const exerciseS = formula(
    Q('Take s = 1', { 1: SL, 3: SL }),
    pt(qx, qy + 0.32),
    noteW - 0.40,
    35,
    0.48
  );

  const exerciseQuestion = formula(
    Q('x ?   y ?   Cost ?', {
      0: X,
      2: Y,
      4: amber
    }),
    pt(qx, qy - 0.15),
    noteW - 0.40,
    31,
    0.43
  );

  const exerciseHint = label(
    'Work it out on paper',
    22,
    muted,
    pt(qx, qy - 0.82),
    noteW - 0.40,
    0.32
  );

  const exerciseObjects = [
    exercisePanel,
    exerciseTitle,
    exerciseS,
    exerciseQuestion,
    exerciseHint
  ];

  // 35: Present the student's task.
  await until(S(35));

  await swap(
    note,
    exerciseObjects,
    time(35)
  );

  note = exerciseObjects;

  // 36: Seven seconds of silence, with a countdown ring.
  await until(S(36));

  const ringCenter = pt(qx, qy - 0.76);
  const ringRadius = 0.31;
  const ringCount = 12;

  const countdownDots = Array.from(
    { length: ringCount },
    (_, i) => {
      const a = Math.PI / 2 - i * 2 * Math.PI / ringCount;

      const dot = new M.Dot({
        point: pt(
          ringCenter[0] + ringRadius * Math.cos(a),
          ringCenter[1] + ringRadius * Math.sin(a)
        ),
        radius: 0.037,
        color: amber
      });

      dot.setFill(amber, 0.90);
      dot.setStrokeOpacity(0);

      return dot;
    }
  );

  await swap(
    [exerciseHint],
    countdownDots,
    0.32
  );

  note = note.filter(m => m !== exerciseHint);

  const pauseDuration = E(36) - S(36);

  for (let j = 0; j < ringCount; j++) {
    const tickTime =
      S(36) + pauseDuration * (j + 0.75) / ringCount;

    await until(tickTime);

    await play(
      fadeOut(
        countdownDots[j],
        Math.min(0.18, pauseDuration / ringCount * 0.35)
      )
    );

    visible.delete(countdownDots[j]);
  }

  // ------------------------------------------------------------
  // G. SOLVE THE EXERCISE STEP BY STEP
  // ------------------------------------------------------------

  // 37: x = 1 + 2 × 1 = 3 kilograms.
  await until(S(37));

  await readout(
    'Check the blue amount',
    [
      Q('x = 1 + 2 × 1', {
        0: X,
        6: SL
      }),
      Q('x = 3 kg', {
        0: X,
        2: X,
        3: X
      })
    ],
    X,
    time(37)
  );

  // 38: y = 2 − 1 = 1 kilogram.
  await until(S(38));

  const middleTag = label(
    '(3, 1)',
    25,
    amber,
    p(3.15, 1.48),
    1.16,
    0.43,
    true
  );

  await leave([startTag], time(38, 0.3));

  await readout(
    'Check the gold amount',
    [
      Q('y = 2 − 1', {
        0: Y,
        4: SL
      }),
      Q('y = 1 kg', {
        0: Y,
        2: Y,
        3: Y
      })
    ],
    Y,
    time(38),
    [
      move(
        marker,
        glow(p(3, 1, 0.04), amber, 0.12),
        time(38, 0.9)
      ),
      move(
        sliderKnob,
        glow(sp(1), amber, 0.085),
        time(38, 0.9)
      ),
      fadeIn(middleTag, time(38, 0.65))
    ]
  );

  visible.add(middleTag);

  // 39: Cost = 7 + 4 × 1 = 11 coins.
  await until(S(39));

  await readout(
    'Check the total cost',
    [
      Q('7 + 4 × 1 = 11', {
        4: SL,
        6: amber
      }),
      Q('11 coins', {
        0: amber,
        1: amber
      })
    ],
    amber,
    time(39),
    [pulse(middleTag, amber, time(39))]
  );

  // 40: Verify directly with the original prices.
  await until(S(40));

  await readout(
    'Check with real prices',
    [
      Q('3 × 3 = 9', {
        0: X,
        4: X
      }),
      Q('1 × 2 = 2', {
        0: Y,
        4: Y
      }),
      Q('9 + 2 = 11 coins', {
        0: X,
        2: Y,
        4: amber,
        5: amber
      })
    ],
    amber,
    time(40)
  );

  // 41: Both calculations agree.
  await until(S(41));

  await readout(
    'Both methods agree',
    [
      Q('Repriced cost = 11', {
        3: amber
      }),
      Q('Original cost = 11', {
        3: amber
      }),
      'Correct'
    ],
    green,
    time(41)
  );

  // 42: At s = 2, x = 5, y = 0 and cost = 15.
  await until(S(42));

  await leave([middleTag], time(42, 0.3));

  const finalPointTag = label(
    '(5, 0)',
    25,
    amber,
    p(4.50, 0.50),
    1.10,
    0.40,
    true
  );

  await readout(
    'At s = 2',
    [
      Q('5 blue kg , 0 gold kg', {
        0: X,
        1: X,
        4: Y,
        5: Y
      }),
      Q('7 + 8 = 15 coins', {
        4: amber,
        5: amber
      })
    ],
    amber,
    time(42),
    [
      move(
        marker,
        glow(p(5, 0, 0.04), amber, 0.12),
        time(42, 0.9)
      ),
      move(
        sliderKnob,
        glow(sp(2), amber, 0.085),
        time(42, 0.9)
      ),
      fadeIn(finalPointTag, time(42, 0.65))
    ]
  );

  visible.add(finalPointTag);

  // ------------------------------------------------------------
  // H. RECAP AND TRANSITION
  // ------------------------------------------------------------

  // 43: Rewrite the cost, then read the best move.
  await until(S(43));

  await readout(
    'Phase Two: remember',
    [
      'Rewrite the cost',
      Q('Cost = 7 + 4s', {
        0: amber,
        2: amber,
        4: SL
      }),
      'Then examine allowed moves'
    ],
    amber,
    time(43)
  );

  // 44: Find the cheapest point on the allowed range.
  await until(S(44));

  await readout(
    'Next: the cheapest point',
    [
      Q('0 ≤ s ≤ 2', {
        0: green,
        2: SL,
        4: green
      }),
      'Which allowed move is best?'
    ],
    amber,
    time(44),
    [pulse(allowed, green, time(44))]
  );

  const endFade = Math.min(
    0.65,
    Math.max(0.15, (E(44) - S(44)) * 0.18)
  );

  await until(
    Math.max(S(44), E(44) - endFade)
  );

  await clear(endFade);
}
