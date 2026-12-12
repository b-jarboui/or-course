// STEP 07
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const { cyan, pink, amber, violet, green, ink, muted, grid, card } = C;

  const X = cyan;
  const Y = pink;
  const KG = '#ff9e64';
  const SC = green;
  const SL = green;
  const BAD = '#ff827f';
  const GOLD = '#e8bc62';

  const pt = (x, y, z = 0) => [x, y, z];
  const group = (...o) => new M.VGroup(...o);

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
    Math.max(0.12, Math.min(cap, (E(i) - S(i)) * 0.6));

  const visible = new Set();

  async function swap(outs, ins, d = 0.5, extra = []) {
    const o = outs.filter(m => visible.has(m));

    if (o.length) {
      await play(...o.map(m => fadeOut(m, d * 0.35)));
    }

    if (ins.length || extra.length) {
      await play(
        ...ins.map(m => fadeIn(m, d * 0.65)),
        ...extra
      );
    }

    o.forEach(m => visible.delete(m));
    ins.forEach(m => visible.add(m));
  }

  const enter = (ins, d, extra = []) =>
    swap([], ins, d, extra);

  const leave = (outs, d) =>
    swap(outs, [], d);

  const clear = d =>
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

  const tok = s =>
    /^[0-9.]*x$/.test(s) ? X :
    /^[0-9.]*y$/.test(s) ? Y :
    /^[0-9.]*s$/.test(s) ? SL :
    ink;

  const Q = (str, over = {}) =>
    str.split(/ +/).map((s, i) => [s, over[i] || tok(s)]);

  function parts(tokens, center, width, size = 32, height = 0.66) {
    const ms = tokens.map(([s, color]) =>
      T(s, size, color, true, true)
    );

    const gap = 0.035;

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

  const formula = (...a) => group(...parts(...a));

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

    halo.setFill(color, 0.19);
    halo.setStrokeOpacity(0);

    const core = new M.Dot({
      point,
      radius,
      color
    });

    core.setFill(color, 1);

    return group(halo, core);
  }

  // ---------- Large flour graph ----------

  const left = P ? -2.82 : -5.94;
  const bottom = P ? -2.66 : -2.03;
  const plotW = P ? 6.35 : 8.31;
  const plotH = P ? 6.67 : 4.06;
  const xMax = 6.6;
  const yMax = 3.6;

  const p = (x, y, z = 0) =>
    pt(
      left + plotW * x / xMax,
      bottom + plotH * y / yMax,
      z
    );

  function graph() {
    const items = [];

    for (let n = 1; n <= 6; n++) {
      items.push(
        line(
          p(n, 0, -0.008),
          p(n, yMax, -0.008),
          grid,
          1.3
        )
      );

      items.push(
        label(
          String(n),
          23,
          X,
          pt(p(n, 0)[0], bottom - 0.27),
          0.42,
          0.41,
          true
        )
      );
    }

    for (let n = 1; n <= 3; n++) {
      items.push(
        line(
          p(0, n, -0.008),
          p(xMax, n, -0.008),
          grid,
          1.3
        )
      );

      items.push(
        label(
          String(n),
          23,
          Y,
          pt(left - 0.25, p(0, n)[1]),
          0.39,
          0.41,
          true
        )
      );
    }

    const yName = label(
      'Gold flour, y (kg)',
      26,
      Y,
      pt(0, 0),
      plotH - 0.2,
      0.5
    );

    yName.rotate(Math.PI / 2);
    yName.moveTo(pt(left - 0.72, bottom + plotH / 2));

    return group(
      ...items,
      arrow(p(0, 0), p(xMax, 0), X),
      arrow(p(0, 0), p(0, yMax), Y),

      label(
        '0',
        22,
        muted,
        pt(left - 0.23, bottom - 0.27),
        0.4,
        0.4,
        true
      ),

      label(
        'Blue flour, x (kg)',
        26,
        X,
        pt(left + plotW / 2, bottom - 0.71),
        plotW,
        0.5
      ),

      yName
    );
  }

  const axes = graph();

  const weight = line(
    p(0, 3, 0.01),
    p(3, 0, 0.01),
    BAD,
    3.6
  );

  const weightTag = formula(
    Q('x + y = 3', { 3: BAD, 4: BAD }),
    p(1.25, 0.58),
    P ? 1.75 : 2.0,
    24,
    0.42
  );

  const score = line(
    p(0, 2.5, 0.015),
    p(5, 0, 0.015),
    SC,
    3.6,
    0.75
  );

  const scoreTag = formula(
    Q('x + 2y = 5', { 3: SC, 4: SC }),
    p(3.7, 3.26),
    P ? 2.7 : 3.1,
    27,
    0.46
  );

  const scoreEnds = [
    glow(p(0, 2.5, 0.02), SC, 0.07),
    glow(p(5, 0, 0.02), SC, 0.07)
  ];

  const allowed = line(
    p(1, 2, 0.024),
    p(5, 0, 0.024),
    green,
    7
  );

  const marker = glow(p(1, 2, 0.04), amber, 0.12);

  const startLabel = formula(
    [
      ['(', muted],
      ['1', X],
      [',', muted],
      ['2', Y],
      [')', muted]
    ],
    p(1.65, 2.42),
    1.2,
    25,
    0.39
  );

  const endLabel = formula(
    [
      ['(', muted],
      ['5', X],
      [',', muted],
      ['0', Y],
      [')', muted]
    ],
    p(5.48, 0.42),
    1.2,
    25,
    0.39
  );

  const badPart = new M.DashedLine({
    start: p(0, 2.5, 0.028),
    end: p(1, 2, 0.028),
    color: BAD,
    strokeWidth: 5,
    dashLength: 0.12
  });

  // ---------- Calm readout card ----------

  const noteW = P ? FW - 1.0 : 4.1;
  const noteC = P ? pt(0, -4.78) : pt(4.8, -0.1);

  let note = [];

  async function readout(title, rows, color, d = 0.6, extra = []) {
    const [x, y] = noteC;

    const h = 0.86 + rows.length * 0.61;
    const top = y + h / 2;

    const nn = [
      panel(noteW, h, noteC, color),

      label(
        title,
        29,
        color,
        pt(x, top - 0.37),
        noteW - 0.4,
        0.49
      )
    ];

    rows.forEach((r, i) => {
      const c = pt(x, top - 0.96 - i * 0.61);

      nn.push(
        typeof r === 'string'
          ? label(r, 27, ink, c, noteW - 0.4, 0.49)
          : formula(r, c, noteW - 0.4, 32, 0.54)
      );
    });

    await swap(note, nn, d, extra);
    note = nn;
  }

  // ---------- 0: Look at the green score line ----------

  await until(S(0));

  await enter(
    [axes, weight, weightTag, score, scoreTag, ...scoreEnds],
    time(0, 0.9)
  );

  await readout(
    'Exact score',
    [Q('x + 2y = 5', { 3: SC, 4: SC })],
    SC,
    time(0, 0.6),
    [pulse(score, SC, time(0, 0.7))]
  );

  // ---------- 1: Many mixes, not all allowed ----------

  await until(S(1));

  await readout(
    'Many possible mixes',
    [
      'Not all are allowed',
      Q('Weight ≥ 3 kg', { 2: KG, 3: KG })
    ],
    amber,
    time(1),
    [pulse(weight, BAD, time(1, 0.8))]
  );

  // ---------- 2: Highlight the feasible segment ----------

  await until(S(2));

  await enter(
    [allowed, marker, startLabel, endLabel],
    time(2, 0.8)
  );

  await readout(
    'Allowed mixes',
    [
      Q('x = 1 , y = 2', { 2: X, 6: Y }),
      Q('x = 5 , y = 0', { 2: X, 6: Y })
    ],
    green,
    time(2, 0.7)
  );

  // ---------- 3: Check the minimum weight ----------

  await until(S(3));

  await readout(
    'Minimum weight',
    [
      Q('1 + 2 = 3 kg', {
        0: X,
        2: Y,
        4: KG,
        5: KG
      }),
      'Minimum met'
    ],
    green,
    time(3),
    [pulse(marker, amber, time(3, 0.8))]
  );

  // ---------- 4: Explore the left-hand side ----------

  await until(S(4));

  await enter([badPart], time(4, 0.4));

  await play(
    move(
      marker,
      glow(p(0.35, 2.325, 0.04), BAD, 0.12),
      time(4, 1.25)
    )
  );

  await readout(
    'Moving left',
    ['The bowl becomes lighter'],
    BAD,
    time(4, 0.5)
  );

  // ---------- 5: The lighter mix is not allowed ----------

  await until(S(5));

  await readout(
    'Not allowed',
    [
      Q('Weight < 3 kg', {
        0: BAD,
        1: BAD,
        2: BAD
      }),
      'Below the minimum'
    ],
    BAD,
    time(5, 0.7),
    [pulse(badPart, BAD, time(5, 0.8))]
  );

  await play(
    move(
      marker,
      glow(p(1, 2, 0.04), amber, 0.12),
      time(5, 0.95)
    )
  );

  // ---------- 6: Move right, preserving the score ----------

  await until(S(6));

  await readout(
    'Moving right',
    [
      Q('Weight = 4 kg', { 2: KG, 3: KG }),
      Q('Score = 5', { 2: green })
    ],
    green,
    time(6, 0.7),
    [
      move(
        marker,
        glow(p(3, 1, 0.04), amber, 0.12),
        time(6, 1.25)
      )
    ]
  );

  // ---------- 7: Restore the cost formula ----------

  await until(S(7));

  await readout(
    'Cost formula',
    [
      Q('Cost = 7 + 4s', {
        0: amber,
        2: amber,
        4: green
      })
    ],
    amber,
    time(7, 0.8)
  );

  // ---------- 8: Extra weight starts at zero ----------

  await until(S(8));

  await readout(
    'Extra weight',
    [
      Q('s ≥ 0', { 2: green }),
      'Kilograms above the minimum'
    ],
    green,
    time(8, 0.7),
    [
      move(
        marker,
        glow(p(1, 2, 0.04), amber, 0.12),
        time(8, 1.05)
      )
    ]
  );

  // ---------- 9: Introduce a live cost counter ----------

  const [nx, ny] = noteC;

  const counterH = 2.65;

  const counterPanel = panel(
    noteW,
    counterH,
    noteC,
    amber
  );

  const counterTitle = label(
    'Cost counter',
    28,
    amber,
    pt(nx, ny + 0.99),
    noteW - 0.4,
    0.42
  );

  const counterFormula = formula(
    Q('Cost = 7 + 4s', {
      0: amber,
      2: amber,
      4: green
    }),
    pt(nx, ny + 0.45),
    noteW - 0.45,
    30,
    0.45
  );

  const counterRule = line(
    pt(nx - noteW / 2 + 0.3, ny + 0.11),
    pt(nx + noteW / 2 - 0.3, ny + 0.11),
    grid,
    1.5
  );

  const sValue = n => formula(
    Q(`s = ${n}`, { 2: green }),
    pt(nx, ny - 0.22),
    noteW - 0.45,
    33,
    0.48
  );

  const coinValue = n => label(
    `${n} coins`,
    44,
    amber,
    pt(nx, ny - 0.76),
    noteW - 0.45,
    0.63,
    true
  );

  const counterS = sValue(0);
  const counterCost = coinValue(7);

  const counterItems = [
    counterPanel,
    counterTitle,
    counterFormula,
    counterRule,
    counterS,
    counterCost
  ];

  await until(S(9));

  await swap(
    note,
    counterItems,
    time(9, 0.75)
  );

  note = counterItems;

  await play(
    pulse(counterCost, amber, time(9, 0.65))
  );

  // ---------- 10: Compare s = 0, 1, 2 ----------

  const costTag = (text, at) => {
    const c = p(...at);
    const w = P ? 1.45 : 1.65;
    const h = P ? 0.37 : 0.4;

    return group(
      panel(w, h, c, amber, 0.98),
      label(text, 22, amber, c, w - 0.12, h - 0.08, true)
    );
  };

  const cost0 = costTag('7 coins', [1.88, 2.96]);
  const cost1 = costTag('11 coins', [3.65, 1.58]);
  const cost2 = costTag('15 coins', [5.65, 0.98]);

  const span10 = E(10) - S(10);

  const changeTime = Math.max(
    0.12,
    Math.min(0.85, span10 * 0.13)
  );

  await until(S(10));

  await enter(
    [cost0],
    changeTime,
    [pulse(counterCost, amber, changeTime)]
  );

  await until(S(10) + span10 * 0.34);

  await enter(
    [cost1],
    changeTime,
    [
      move(
        marker,
        glow(p(3, 1, 0.04), amber, 0.12),
        changeTime
      ),
      move(counterS, sValue(1), changeTime),
      move(counterCost, coinValue(11), changeTime)
    ]
  );

  await until(S(10) + span10 * 0.67);

  await enter(
    [cost2],
    changeTime,
    [
      move(
        marker,
        glow(p(5, 0, 0.04), amber, 0.12),
        changeTime
      ),
      move(counterS, sValue(2), changeTime),
      move(counterCost, coinValue(15), changeTime)
    ]
  );

  // ---------- 11: Each extra kilogram costs four coins ----------

  const delta1 = label(
    '+4',
    26,
    amber,
    p(2.76, 2.31),
    0.75,
    0.42,
    true
  );

  const delta2 = label(
    '+4',
    26,
    amber,
    p(4.65, 1.47),
    0.75,
    0.42,
    true
  );

  await until(S(11));

  await enter(
    [delta1, delta2],
    time(11, 0.55)
  );

  await readout(
    'Each extra kilogram',
    [
      Q('+4 coins', { 0: amber, 1: amber }),
      'Cost increases'
    ],
    amber,
    time(11, 0.7)
  );

  // ---------- 12: Return to the cheapest choice ----------

  await until(S(12));

  await leave([delta1, delta2], time(12, 0.3));

  await readout(
    'Cheapest choice',
    [
      Q('s = 0', { 2: green }),
      'Smallest allowed value'
    ],
    green,
    time(12, 0.7),
    [
      move(
        marker,
        glow(p(1, 2, 0.04), amber, 0.14),
        time(12, 1.25)
      )
    ]
  );

  // ---------- 13: Read x and y ----------

  await until(S(13));

  await readout(
    'The cheapest mix',
    [
      Q('x = 1 kg', { 2: X, 3: X }),
      Q('y = 2 kg', { 2: Y, 3: Y })
    ],
    green,
    time(13, 0.8),
    [pulse(startLabel, amber, time(13, 0.75))]
  );

  // ---------- 14: Read the minimum cost ----------

  await until(S(14));

  await readout(
    'Minimum cost',
    [
      Q('7 coins', { 0: amber, 1: amber })
    ],
    amber,
    time(14, 0.8),
    [
      pulse(cost0, amber, time(14, 0.8)),
      pulse(marker, amber, time(14, 0.8))
    ]
  );

  // ---------- 15: No improving move ----------

  await until(S(15));

  await leave(
    [cost1, cost2],
    time(15, 0.45)
  );

  await readout(
    'Simplex stops here',
    [
      'Left: not allowed',
      'Right: costs more',
      Q('Minimum = 7 coins', {
        2: amber,
        3: amber
      })
    ],
    green,
    time(15, 0.8)
  );

  await play(
    pulse(marker, amber, time(15, 0.9))
  );

  // ---------- Flour mill: the answer in real life ----------

  const millX = P ? 0 : -2.05;
  const millY = P ? 0.4 : -0.05;
  const millScale = P ? 1.15 : 1;

  const mp = (x, y, z = 0) =>
    pt(
      millX + x * millScale,
      millY + y * millScale,
      z
    );

  function millRect(w, h, center, color, fill, opacity, radius = 0.12) {
    const m = new M.RoundedRectangle({
      width: w * millScale,
      height: h * millScale,
      cornerRadius: radius,
      color,
      strokeWidth: 2.2
    });

    m.setFill(fill, opacity);
    return m.moveTo(center);
  }

  function flourBin(x, name, accent, fill) {
    const body = millRect(
      1.58,
      1.36,
      mp(x, 1.23),
      accent,
      card,
      0.94
    );

    const flour = millRect(
      1.35,
      0.65,
      mp(x, 0.96),
      accent,
      fill,
      0.37,
      0.08
    );

    const lid = millRect(
      1.72,
      0.17,
      mp(x, 1.99),
      accent,
      card,
      1,
      0.05
    );

    const nameTag = label(
      name,
      26,
      accent,
      mp(x, 1.63),
      1.48 * millScale,
      0.33 * millScale
    );

    const texture = [];

    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 5; col++) {
        const dot = new M.Dot({
          point: mp(
            x - 0.48 + col * 0.24 + (row ? 0.04 : 0),
            0.79 + row * 0.27
          ),
          radius: 0.038 * millScale,
          color: fill
        });

        dot.setFill(fill, 0.75);
        dot.setStrokeOpacity(0);
        texture.push(dot);
      }
    }

    return group(body, flour, lid, nameTag, ...texture);
  }

  const millBackdrop = millRect(
    7.5,
    5.15,
    mp(0, -0.03),
    grid,
    card,
    0.42,
    0.18
  );

  const millName = label(
    'The flour mill',
    32,
    ink,
    mp(0, 2.3),
    5.5 * millScale,
    0.45 * millScale
  );

  const blueBin = flourBin(-2.22, 'Blue flour', X, X);
  const goldBin = flourBin(2.22, 'Gold flour', Y, GOLD);

  const worktop = line(
    mp(-3.48, -1.7),
    mp(3.48, -1.7),
    muted,
    3
  );

  // A transparent mixing bowl with a broad rim.

  const bowlLeft = [
    mp(-1.66, 0.38),
    mp(-1.49, -0.21),
    mp(-1.22, -0.73),
    mp(-0.89, -0.96)
  ];

  const bowlRight = [
    mp(1.66, 0.38),
    mp(1.49, -0.21),
    mp(1.22, -0.73),
    mp(0.89, -0.96)
  ];

  const bowlLines = [
    line(mp(-1.76, 0.38), mp(1.76, 0.38), muted, 3.4),
    line(mp(-0.89, -0.96), mp(0.89, -0.96), muted, 3.4)
  ];

  for (let i = 0; i < bowlLeft.length - 1; i++) {
    bowlLines.push(
      line(bowlLeft[i], bowlLeft[i + 1], muted, 3.4)
    );

    bowlLines.push(
      line(bowlRight[i], bowlRight[i + 1], muted, 3.4)
    );
  }

  const bowl = group(...bowlLines);

  const scaleBody = millRect(
    2.6,
    0.65,
    mp(0, -1.35),
    muted,
    card,
    1,
    0.1
  );

  const scaleDisplay = millRect(
    1.68,
    0.42,
    mp(0, -1.35),
    grid,
    '#142a2a',
    0.95,
    0.06
  );

  const scaleWeight = label(
    '3.0 kg',
    29,
    green,
    mp(0, -1.35),
    1.5 * millScale,
    0.34 * millScale,
    true
  );

  const blueArrow = arrow(
    mp(-1.62, 0.65),
    mp(-0.9, 0.43),
    X,
    2.7,
    0.15
  );

  const goldArrow = arrow(
    mp(1.62, 0.65),
    mp(0.9, 0.43),
    Y,
    2.7,
    0.15
  );

  function kilogramBlock(x, accent, fill) {
    const c = mp(x, -0.3);

    const body = millRect(
      0.83,
      0.79,
      c,
      accent,
      fill,
      0.35,
      0.1
    );

    const top = line(
      mp(x - 0.32, -0.01),
      mp(x + 0.32, -0.01),
      accent,
      1.9,
      0.8
    );

    const text = label(
      '1 kg',
      24,
      accent,
      mp(x, -0.33),
      0.72 * millScale,
      0.38 * millScale,
      true
    );

    return group(body, top, text);
  }

  const blueKg = kilogramBlock(-0.94, X, X);
  const goldKg1 = kilogramBlock(0, Y, GOLD);
  const goldKg2 = kilogramBlock(0.94, Y, GOLD);

  const blueAmount = label(
    '1 kg',
    32,
    X,
    mp(-2.22, -0.04),
    1.45 * millScale,
    0.45 * millScale,
    true
  );

  const goldAmount = label(
    '2 kg',
    32,
    Y,
    mp(2.22, -0.04),
    1.45 * millScale,
    0.45 * millScale,
    true
  );

  const blueSmallPrice = label(
    '3 coins/kg',
    22,
    muted,
    mp(-2.22, -0.54),
    1.65 * millScale,
    0.32 * millScale
  );

  const goldSmallPrice = label(
    '2 coins/kg',
    22,
    muted,
    mp(2.22, -0.54),
    1.65 * millScale,
    0.32 * millScale
  );

  // ---------- 16: Return from the graph to the mill ----------

  await until(S(16));

  await clear(time(16, 0.65));
  note = [];

  await enter(
    [
      millBackdrop,
      millName,
      blueBin,
      goldBin,
      worktop,
      bowl,
      scaleBody,
      scaleDisplay
    ],
    time(16, 1.1)
  );

  // ---------- 17: Mix one blue and two gold kilograms ----------

  await until(S(17));

  await enter(
    [
      blueArrow,
      blueKg,
      blueAmount,
      blueSmallPrice
    ],
    time(17, 0.75)
  );

  await until(S(17) + (E(17) - S(17)) * 0.48);

  await enter(
    [
      goldArrow,
      goldKg1,
      goldKg2,
      goldAmount,
      goldSmallPrice
    ],
    time(17, 0.85)
  );

  await readout(
    'The flour mix',
    [
      Q('1 kg blue', { 0: X, 1: X, 2: X }),
      Q('2 kg gold', { 0: Y, 1: Y, 2: Y })
    ],
    green,
    time(17, 0.5)
  );

  // ---------- 18: Verify weight, score and cost ----------

  const resultH = 2.65;

  const resultPanel = panel(
    noteW,
    resultH,
    noteC,
    green
  );

  const resultTitle = label(
    'The finished order',
    28,
    green,
    pt(nx, ny + 1.0),
    noteW - 0.4,
    0.46
  );

  function resultRow(name, value, color, y) {
    const rowX = nx - noteW * 0.2;
    const valueX = nx + noteW * 0.22;

    return group(
      label(
        name,
        27,
        muted,
        pt(rowX, y),
        noteW * 0.42,
        0.44
      ),
      label(
        value,
        34,
        color,
        pt(valueX, y),
        noteW * 0.42,
        0.5,
        true
      )
    );
  }

  const weightRow = resultRow(
    'Weight',
    '3 kg',
    green,
    ny + 0.35
  );

  const scoreRow = resultRow(
    'Score',
    '5',
    green,
    ny - 0.25
  );

  const costRow = resultRow(
    'Cost',
    '7 coins',
    amber,
    ny - 0.85
  );

  const span18 = E(18) - S(18);

  await until(S(18));

  await swap(
    note,
    [resultPanel, resultTitle, weightRow, scaleWeight],
    time(18, 0.65)
  );

  note = [resultPanel, resultTitle, weightRow];

  await until(S(18) + span18 * 0.34);

  await enter(
    [scoreRow],
    time(18, 0.55)
  );

  note.push(scoreRow);

  await until(S(18) + span18 * 0.68);

  await enter(
    [costRow],
    time(18, 0.55)
  );

  note.push(costRow);

  // ---------- 19: Repeat the answer on a large card ----------

  const recapC = P ? pt(0, 0) : pt(0, -0.12);
  const recapW = P ? FW - 0.85 : 10.6;
  const recapH = P ? 8.1 : 5.0;

  const recapTop = recapC[1] + recapH / 2;
  const recapBottom = recapC[1] - recapH / 2;

  const answerPanel = panel(
    recapW,
    recapH,
    recapC,
    green
  );

  const answerTitle = label(
    'The cheapest allowed mix',
    40,
    green,
    pt(0, recapTop - 0.62),
    recapW - 0.7,
    0.65
  );

  const answerBlue = label(
    '1 kg blue flour',
    P ? 48 : 47,
    X,
    pt(0, P ? 1.85 : 0.69),
    recapW - 0.8,
    P ? 0.9 : 0.75
  );

  const answerPlus = label(
    '+',
    32,
    muted,
    pt(0, P ? 0.93 : 0.08),
    1.0,
    0.4
  );

  const answerGold = label(
    '2 kg gold flour',
    P ? 48 : 47,
    Y,
    pt(0, P ? 0 : -0.57),
    recapW - 0.8,
    P ? 0.9 : 0.75
  );

  const answerDivider = line(
    pt(-recapW / 2 + 0.6, P ? -0.95 : -1.15),
    pt(recapW / 2 - 0.6, P ? -0.95 : -1.15),
    grid,
    1.8
  );

  const answerCost = label(
    '7 coins',
    P ? 72 : 60,
    amber,
    pt(0, P ? -1.99 : -1.65),
    recapW - 1.0,
    P ? 1.3 : 0.75,
    true
  );

  const answerChecks = label(
    'Weight 3 kg   ·   Score 5',
    25,
    green,
    pt(0, recapBottom + 0.38),
    recapW - 0.8,
    0.36
  );

  await until(S(19));

  await clear(time(19, 0.6));
  note = [];

  await enter(
    [
      answerPanel,
      answerTitle,
      answerBlue,
      answerPlus,
      answerGold,
      answerDivider,
      answerCost,
      answerChecks
    ],
    time(19, 1.0)
  );

  // ---------- 20: The Phase Two rule ----------

  const ruleTitle = label(
    'Phase Two',
    42,
    green,
    pt(0, recapTop - 0.65),
    recapW - 0.7,
    0.75
  );

  const ruleLine1 = label(
    'Move only if',
    P ? 48 : 46,
    ink,
    pt(0, P ? 1.75 : 0.75),
    recapW - 0.7,
    0.8
  );

  const ruleLine2 = label(
    'the cost goes down',
    P ? 48 : 46,
    green,
    pt(0, P ? 0.65 : -0.08),
    recapW - 0.7,
    0.8
  );

  const ruleDivider = line(
    pt(-recapW / 2 + 0.65, P ? -0.35 : -0.78),
    pt(recapW / 2 - 0.65, P ? -0.35 : -0.78),
    grid,
    1.8
  );

  const stopTitle = label(
    'No cheaper allowed move?',
    31,
    muted,
    pt(0, P ? -1.28 : -1.19),
    recapW - 0.7,
    0.55
  );

  const stopBadge = label(
    'STOP',
    48,
    amber,
    pt(0, P ? -2.38 : -1.92),
    recapW - 0.8,
    0.77
  );

  await until(S(20));

  await swap(
    [
      answerTitle,
      answerBlue,
      answerPlus,
      answerGold,
      answerDivider,
      answerCost,
      answerChecks
    ],
    [
      ruleTitle,
      ruleLine1,
      ruleLine2,
      ruleDivider,
      stopTitle,
      stopBadge
    ],
    time(20, 0.95)
  );

  // ---------- 21: Lead into the next case ----------

  const nextTitle = label(
    'Next case',
    34,
    amber,
    pt(0, P ? 2.65 : 1.4),
    recapW - 0.8,
    0.65
  );

  const shopCY = P ? 0.8 : 0.16;
  const shopK = P ? 1.12 : 0.82;

  const sp = (x, y) =>
    pt(x * shopK, shopCY + y * shopK);

  const shopBody = new M.RoundedRectangle({
    width: 3.4 * shopK,
    height: 1.65 * shopK,
    cornerRadius: 0.1,
    color: muted,
    strokeWidth: 2.6
  });

  shopBody.setFill(card, 1);
  shopBody.moveTo(sp(0, -0.28));

  const awning = new M.RoundedRectangle({
    width: 3.85 * shopK,
    height: 0.55 * shopK,
    cornerRadius: 0.08,
    color: amber,
    strokeWidth: 2.4
  });

  awning.setFill(amber, 0.12);
  awning.moveTo(sp(0, 0.84));

  const stripes = [];

  for (let i = 1; i < 6; i++) {
    const x = -1.92 + i * 0.64;

    stripes.push(
      line(
        sp(x, 0.59),
        sp(x, 1.09),
        amber,
        1.7
      )
    );
  }

  const shopDoor = new M.RoundedRectangle({
    width: 0.72 * shopK,
    height: 1.13 * shopK,
    cornerRadius: 0.06,
    color: cyan,
    strokeWidth: 2
  });

  shopDoor.setFill(cyan, 0.09);
  shopDoor.moveTo(sp(0.92, -0.54));

  const shopWindow = new M.RoundedRectangle({
    width: 1.35 * shopK,
    height: 0.8 * shopK,
    cornerRadius: 0.06,
    color: cyan,
    strokeWidth: 2
  });

  shopWindow.setFill(cyan, 0.09);
  shopWindow.moveTo(sp(-0.62, -0.15));

  const shopIcon = group(
    shopBody,
    awning,
    ...stripes,
    shopDoor,
    shopWindow,

    line(
      sp(-1.29, -0.15),
      sp(0.05, -0.15),
      cyan,
      1.5
    ),

    line(
      sp(-0.62, -0.55),
      sp(-0.62, 0.25),
      cyan,
      1.5
    ),

    line(
      sp(-2.08, -1.13),
      sp(2.08, -1.13),
      muted,
      2.5
    )
  );

  const shopCaption = label(
    'A shop',
    40,
    ink,
    pt(0, P ? -1.28 : -1.07),
    recapW - 0.8,
    0.65
  );

  const shopSub = label(
    'Same method. New order.',
    28,
    muted,
    pt(0, P ? -2.2 : -1.83),
    recapW - 0.8,
    0.48
  );

  await until(S(21));

  await swap(
    [
      ruleTitle,
      ruleLine1,
      ruleLine2,
      ruleDivider,
      stopTitle,
      stopBadge
    ],
    [
      nextTitle,
      shopIcon,
      shopCaption,
      shopSub
    ],
    time(21, 0.85)
  );

  const endFade = Math.min(
    0.6,
    Math.max(0.15, (E(21) - S(21)) * 0.15)
  );

  await until(Math.max(S(21), E(21) - endFade));

  await clear(endFade);
}
