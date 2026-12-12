// STEP 02
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const { cyan, pink, amber, violet, green, ink, muted, grid, card } = C;

  const X = cyan;
  const Y = pink;
  const KG = '#ff9e64';
  const SC = green;
  const ART = '#9aa6c8';
  const BAD = '#ff827f';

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
      scaleFactor: 1.045,
      runTime: d
    });

  const time = (i, cap = 0.8) =>
    Math.max(0.12, Math.min(cap, (E(i) - S(i)) * 0.55));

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

  const enter = (ins, d = 0.5, extra = []) =>
    swap([], ins, d, extra);

  const leave = (outs, d = 0.35) =>
    swap(outs, [], d);

  const clear = d => leave([...visible], d);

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
    /^[ab]$/.test(s) ? ART :
    s === 's' ? green : ink;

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

  // --------------------------------------------------
  // Graph: large stage, responsive landscape / portrait
  // --------------------------------------------------

  const left = P ? -2.82 : -5.94;
  const bottom = P ? -2.66 : -2.03;

  const plotW = P ? 6.35 : 8.31;
  const plotH = P ? 6.67 : 4.06;

  const xMax = 6.6;
  const yMax = 3.6;

  const p = (x, y, z = 0) => pt(
    left + plotW * x / xMax,
    bottom + plotH * y / yMax,
    z
  );

  function graphGrid() {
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

    items.push(
      label(
        '0',
        22,
        muted,
        pt(left - 0.23, bottom - 0.27),
        0.4,
        0.4,
        true
      )
    );

    return group(...items);
  }

  const axes = graphGrid();

  const xAxis = arrow(
    p(0, 0),
    p(xMax, 0),
    X,
    2.8
  );

  const yAxis = arrow(
    p(0, 0),
    p(0, yMax),
    Y,
    2.8
  );

  const xName = label(
    'Blue flour, x (kg)',
    26,
    X,
    pt(left + plotW / 2, bottom - 0.71),
    plotW,
    0.48
  );

  const yName = label(
    'Gold flour, y (kg)',
    26,
    Y,
    pt(0, 0),
    plotH - 0.2,
    0.48
  );

  yName.rotate(Math.PI / 2);

  yName.moveTo(
    pt(left - 0.72, bottom + plotH / 2)
  );

  const wLine = t => line(
    p(
      Math.max(0, t - yMax),
      Math.min(yMax, t),
      0.01
    ),
    p(
      Math.min(t, xMax),
      t - Math.min(t, xMax),
      0.01
    ),
    BAD,
    3.8
  );

  const wTagAt = {
    3: [1.25, 0.65],
    6: [5.20, 2.20]
  };

  const wTag = t => formula(
    Q(`x + y = ${t}`, {
      3: BAD,
      4: BAD
    }),
    p(...wTagAt[t]),
    P ? 1.80 : 2.05,
    24,
    0.42
  );

  const sLine = () => line(
    p(0, 2.5, 0.01),
    p(5, 0, 0.01),
    SC,
    3.9
  );

  const sTag = () => formula(
    Q('x + 2y = 5', {
      3: SC,
      4: SC
    }),
    p(1.72, 3.31),
    P ? 1.90 : 2.25,
    25,
    0.44
  );

  const coord = (s, at, color = ink) =>
    label(
      s,
      22,
      color,
      p(...at),
      1.12,
      0.36,
      true
    );

  let weight = wLine(3);
  let wt = wTag(3);

  const score = sLine();
  const st = sTag();

  const end1 = glow(
    p(5, 0, 0.025),
    SC,
    0.085
  );

  const end2 = glow(
    p(0, 2.5, 0.025),
    SC,
    0.085
  );

  const c1 = coord(
    '(5, 0)',
    [4.28, 0.90],
    SC
  );

  const c2 = coord(
    '(0, 2.5)',
    [0.79, 2.79],
    SC
  );

  // --------------------------------------------------
  // Readout panel: only one teaching card at a time
  // --------------------------------------------------

  const noteW = P ? FW - 1.0 : 4.1;
  const noteC = P ? pt(0, -4.91) : pt(4.8, -0.1);

  let note = [];

  async function replaceNote(nn, d = 0.6, extra = []) {
    await swap(note, nn, d, extra);
    note = nn;
  }

  async function readout(title, rows, color, d = 0.6, extra = []) {
    const [x, y] = noteC;
    const pitch = 0.49;
    const h = 0.78 + rows.length * pitch;
    const top = y + h / 2;

    const nn = [
      panel(noteW, h, noteC, color),
      label(
        title,
        27,
        color,
        pt(x, top - 0.34),
        noteW - 0.42,
        0.46
      )
    ];

    rows.forEach((r, i) => {
      const center = pt(
        x,
        top - 0.85 - i * pitch
      );

      nn.push(
        typeof r === 'string'
          ? label(
              r,
              27,
              ink,
              center,
              noteW - 0.42,
              0.43
            )
          : formula(
              r,
              center,
              noteW - 0.42,
              32,
              0.44
            )
      );
    });

    await replaceNote(nn, d, extra);
  }

  const lastNote = () => note[note.length - 1];

  // --------------------------------------------------
  // Small flour icons and score-unit dots
  // --------------------------------------------------

  function flourIcon(color, center) {
    const bag = new M.RoundedRectangle({
      width: 0.72,
      height: 0.44,
      cornerRadius: 0.10,
      color,
      strokeWidth: 1.7
    });

    bag.setFill(color, 0.24);
    bag.moveTo(center);

    const txt = label(
      '1 kg',
      21,
      color,
      center,
      0.61,
      0.29,
      true
    );

    return group(bag, txt);
  }

  function rateRow(name, color, units, yy) {
    const x = noteC[0];
    const items = [];

    items.push(
      label(
        name,
        23,
        color,
        pt(x - 1.26, yy + 0.30),
        1.10,
        0.27
      )
    );

    items.push(
      flourIcon(color, pt(x - 1.26, yy - 0.03))
    );

    items.push(
      arrow(
        pt(x - 0.70, yy - 0.03),
        pt(x - 0.19, yy - 0.03),
        muted,
        2.0,
        0.12
      )
    );

    for (let n = 0; n < units; n++) {
      const dot = new M.Dot({
        point: pt(x + 0.14 + n * 0.29, yy - 0.03),
        radius: 0.095,
        color: SC
      });

      dot.setFill(SC, 1);
      items.push(dot);
    }

    items.push(
      label(
        units === 1 ? '1 unit' : '2 units',
        25,
        SC,
        pt(x + 1.20, yy - 0.03),
        1.12,
        0.36,
        true
      )
    );

    return group(...items);
  }

  async function showRates(both, d) {
    const [x, y] = noteC;
    const h = both ? 2.02 : 1.43;

    const nn = [
      panel(noteW, h, noteC, SC),
      label(
        'Score per kilogram',
        27,
        SC,
        pt(x, y + h / 2 - 0.32),
        noteW - 0.42,
        0.43
      )
    ];

    if (both) {
      nn.push(rateRow('Blue flour', X, 1, y + 0.12));

      nn.push(
        line(
          pt(x - 1.67, y - 0.23),
          pt(x + 1.67, y - 0.23),
          grid,
          1.2
        )
      );

      nn.push(rateRow('Gold flour', Y, 2, y - 0.65));
    } else {
      nn.push(rateRow('Blue flour', X, 1, y - 0.25));
    }

    await replaceNote(nn, d);
  }

  // --------------------------------------------------
  // Artificial-gap readout
  // --------------------------------------------------

  async function showGaps(d, extra = []) {
    const [x, y] = noteC;
    const barW = Math.min(noteW - 0.80, 3.25);
    const bx = x - barW / 2;

    const nn = [
      panel(noteW, 2.08, noteC, amber),

      label(
        'At (5, 0)',
        27,
        amber,
        pt(x, y + 0.73),
        noteW - 0.42,
        0.44
      ),

      formula(
        Q('Weight gap: a = 1', {
          0: KG,
          1: KG,
          4: BAD
        }),
        pt(x, y + 0.20),
        noteW - 0.42,
        27,
        0.40
      ),

      line(
        pt(bx, y - 0.09),
        pt(bx + barW, y - 0.09),
        grid,
        7
      ),

      line(
        pt(bx, y - 0.09),
        pt(bx + barW / 6, y - 0.09),
        BAD,
        7
      ),

      formula(
        Q('Score gap: b = 0', {
          0: SC,
          1: SC,
          4: green
        }),
        pt(x, y - 0.46),
        noteW - 0.42,
        27,
        0.40
      ),

      line(
        pt(bx, y - 0.76),
        pt(bx + barW, y - 0.76),
        grid,
        7
      )
    ];

    const zeroDot = new M.Dot({
      point: pt(bx, y - 0.76),
      radius: 0.068,
      color: green
    });

    zeroDot.setFill(green, 1);
    nn.push(zeroDot);

    await replaceNote(nn, d, extra);
  }

  // --------------------------------------------------
  // 00 — Why examine a bad case?
  // --------------------------------------------------

  await until(S(0));

  await enter(
    [axes, xAxis, yAxis, xName, yName, weight, wt],
    time(0, 1.0)
  );

  await readout(
    'Phase One',
    ['Can it always succeed?'],
    amber,
    time(0, 0.65)
  );

  // --------------------------------------------------
  // 01 — Temporarily change the order
  // --------------------------------------------------

  await until(S(1));

  await readout(
    'A test order',
    ['Change one requirement'],
    amber,
    time(1),
    [pulse(wt, BAD, time(1))]
  );

  // --------------------------------------------------
  // 02 — Raise minimum weight from 3 to 6
  // --------------------------------------------------

  await until(S(2));

  await leave([wt], 0.28);

  await play(
    move(weight, wLine(6), time(2, 1.25))
  );

  wt = wTag(6);

  await enter([wt], 0.35);

  await readout(
    'Minimum weight',
    [
      Q('3 kg → 6 kg', {
        0: KG,
        1: KG,
        3: BAD,
        4: BAD
      })
    ],
    BAD,
    time(2, 0.65)
  );

  // --------------------------------------------------
  // 03 — Keep the exact score at five
  // --------------------------------------------------

  await until(S(3));

  await readout(
    'Exact score',
    [
      Q('5 units', {
        0: SC,
        1: SC
      }),
      'Unchanged'
    ],
    SC,
    time(3)
  );

  // --------------------------------------------------
  // 04 — State both new rules
  // --------------------------------------------------

  await until(S(4));

  await readout(
    'Test order',
    [
      Q('x + y ≥ 6', {
        3: BAD,
        4: BAD
      }),
      Q('x + 2y = 5', {
        3: SC,
        4: SC
      })
    ],
    amber,
    time(4)
  );

  // --------------------------------------------------
  // 05 — Can both rules be met?
  // --------------------------------------------------

  await until(S(5));

  await readout(
    'Our question',
    [
      'Can one mix meet',
      'both rules?'
    ],
    amber,
    time(5)
  );

  // --------------------------------------------------
  // 06 — Blue across, gold upwards
  // --------------------------------------------------

  await until(S(6));

  await play(
    pulse(xAxis, X, time(6, 0.70)),
    pulse(xName, X, time(6, 0.70))
  );

  await play(
    pulse(yAxis, Y, time(6, 0.70)),
    pulse(yName, Y, time(6, 0.70))
  );

  // --------------------------------------------------
  // 07 — Green exact-score line
  // --------------------------------------------------

  await until(S(7));

  await enter(
    [score, st],
    time(7, 0.85)
  );

  await readout(
    'Green line',
    [
      Q('x + 2y = 5', {
        3: SC,
        4: SC
      }),
      'Every mix with score 5'
    ],
    SC,
    time(7, 0.65)
  );

  // --------------------------------------------------
  // 08 — Name both endpoints
  // --------------------------------------------------

  await until(S(8));

  await enter(
    [end1, c1],
    time(8, 0.65)
  );

  await enter(
    [end2, c2],
    time(8, 0.65)
  );

  await readout(
    'Exact-score endpoints',
    [
      Q('5 blue, 0 gold', {
        0: X,
        1: X,
        2: Y,
        3: Y
      }),
      Q('0 blue, 2.5 gold', {
        0: X,
        1: X,
        2: Y,
        3: Y
      })
    ],
    SC,
    time(8, 0.65)
  );

  // --------------------------------------------------
  // 09 — Red weight boundary
  // --------------------------------------------------

  await until(S(9));

  await readout(
    'Red boundary',
    [
      Q('x + y = 6', {
        3: BAD,
        4: BAD
      }),
      'Exactly 6 kg'
    ],
    BAD,
    time(9),
    [
      pulse(weight, BAD, time(9)),
      pulse(wt, BAD, time(9))
    ]
  );

  // --------------------------------------------------
  // 10 — Shade the allowed weight side
  // --------------------------------------------------

  await until(S(10));

  const zone = new M.Polygon({
    vertices: [
      p(2.4, 3.6, -0.01),
      p(6, 0, -0.01),
      p(xMax, 0, -0.01),
      p(xMax, yMax, -0.01)
    ],
    color: BAD,
    strokeWidth: 0
  });

  zone.setFill(BAD, 0.14);
  zone.setStrokeOpacity(0);

  const zoneArrow = arrow(
    p(4.10, 2.02, 0.03),
    p(4.72, 2.64, 0.03),
    BAD,
    2.7,
    0.15
  );

  await enter(
    [zone, zoneArrow],
    time(10, 0.75)
  );

  await readout(
    'Allowed by weight',
    [
      Q('x + y ≥ 6', {
        3: BAD,
        4: BAD
      }),
      'Above the red boundary'
    ],
    BAD,
    time(10, 0.6)
  );

  // --------------------------------------------------
  // 11 — No meeting in the nonnegative quadrant
  // --------------------------------------------------

  await until(S(11));

  const gapArrow = arrow(
    p(3.08, 1, 0.035),
    p(4.93, 1, 0.035),
    amber,
    3.0,
    0.15
  );

  const gapLabel = label(
    'Gap',
    24,
    amber,
    p(4.03, 1.23),
    0.95,
    0.36
  );

  await swap(
    [zoneArrow],
    [gapArrow, gapLabel],
    time(11, 0.70)
  );

  await readout(
    'No overlap',
    [
      'The green line never',
      'enters the red region'
    ],
    BAD,
    time(11, 0.6)
  );

  // --------------------------------------------------
  // 12 — Test five blue and no gold
  // --------------------------------------------------

  await until(S(12));

  let marker = glow(
    p(5, 0, 0.045),
    amber,
    0.13
  );

  await swap(
    [gapArrow, gapLabel, end1],
    [marker],
    time(12, 0.8)
  );

  await readout(
    'Test our bowl',
    [
      Q('x = 5 kg', {
        0: X,
        2: X,
        3: X
      }),
      Q('y = 0 kg', {
        0: Y,
        2: Y,
        3: Y
      })
    ],
    amber,
    time(12, 0.65)
  );

  // --------------------------------------------------
  // 13 — Verify the score
  // --------------------------------------------------

  await until(S(13));

  await readout(
    'Score rule',
    [
      Q('5 + 2 × 0 = 5', {
        0: X,
        4: Y,
        6: SC
      }),
      Q('✓ Exactly 5 units', {
        0: green,
        2: SC,
        3: SC
      })
    ],
    SC,
    time(13, 1.0)
  );

  // --------------------------------------------------
  // 14 — Actual weight is only five
  // --------------------------------------------------

  await until(S(14));

  await readout(
    'Actual weight',
    [
      Q('5 + 0 = 5 kg', {
        0: X,
        2: Y,
        4: KG,
        5: KG
      })
    ],
    KG,
    time(14)
  );

  // --------------------------------------------------
  // 15 — One kilogram is missing
  // --------------------------------------------------

  await until(S(15));

  const short = arrow(
    p(5.03, 0.19, 0.04),
    p(5.97, 0.19, 0.04),
    BAD,
    3.2,
    0.14
  );

  const shortN = label(
    '1 kg',
    23,
    BAD,
    p(5.57, 0.49),
    0.83,
    0.34,
    true
  );

  await enter(
    [short, shortN],
    time(15, 0.65)
  );

  await readout(
    'Weight missing',
    [
      Q('6 − 5 = 1 kg', {
        0: BAD,
        2: KG,
        4: BAD,
        5: BAD
      }),
      'One kilogram short'
    ],
    BAD,
    time(15, 0.7)
  );

  // --------------------------------------------------
  // 16 — Could replacing blue with gold help?
  // --------------------------------------------------

  await until(S(16));

  await leave([short, shortN], 0.30);

  await play(
    move(
      marker,
      glow(p(3, 1, 0.045), amber, 0.13),
      time(16, 1.2)
    )
  );

  await readout(
    'Could gold help?',
    [
      'Keep the score at 5',
      'Can the bowl get heavier?'
    ],
    amber,
    time(16, 0.65)
  );

  // --------------------------------------------------
  // 17 — One blue kilogram gives one score unit
  // --------------------------------------------------

  await until(S(17));

  await showRates(
    false,
    time(17, 0.85)
  );

  // --------------------------------------------------
  // 18 — One gold kilogram gives two score units
  // --------------------------------------------------

  await until(S(18));

  await showRates(
    true,
    time(18, 0.85)
  );

  // --------------------------------------------------
  // 19 — At least one score unit per kilogram
  // --------------------------------------------------

  await until(S(19));

  await readout(
    'Every kilogram',
    [
      Q('1 kg → ≥ 1 score unit', {
        0: KG,
        1: KG,
        3: SC,
        4: SC,
        5: SC,
        6: SC
      }),
      'Score is at least weight'
    ],
    SC,
    time(19)
  );

  // --------------------------------------------------
  // 20 — Maximum possible weight is five kilograms
  // --------------------------------------------------

  await until(S(20));

  await play(
    move(
      marker,
      glow(p(5, 0, 0.045), amber, 0.13),
      time(20, 1.15)
    )
  );

  await readout(
    'Maximum weight',
    [
      Q('Score = 5', {
        0: SC,
        2: SC
      }),
      Q('Weight ≤ 5 kg', {
        0: KG,
        1: KG,
        2: KG,
        3: KG
      })
    ],
    KG,
    time(20, 0.75)
  );

  // --------------------------------------------------
  // 21 — Compare maximum and required weight
  // --------------------------------------------------

  await until(S(21));

  await readout(
    'Compare the weights',
    [
      Q('Maximum: 5 kg', {
        1: KG,
        2: KG
      }),
      Q('Required: 6 kg', {
        1: BAD,
        2: BAD
      }),
      Q('5 < 6', {
        0: KG,
        1: BAD,
        2: BAD
      })
    ],
    BAD,
    time(21, 0.9)
  );

  // --------------------------------------------------
  // 22 — Every exact-score mix is short
  // --------------------------------------------------

  await until(S(22));

  await readout(
    'Every exact-score mix',
    [
      Q('At least 1 kg missing', {
        2: BAD,
        3: BAD,
        4: BAD
      })
    ],
    BAD,
    time(22),
    [
      pulse(score, SC, time(22, 0.95))
    ]
  );

  // --------------------------------------------------
  // 23 — Artificial variables are nonnegative
  // --------------------------------------------------

  await until(S(23));

  await readout(
    'Phase One rule',
    [
      Q('a ≥ 0', {
        0: ART,
        1: ART
      }),
      Q('b ≥ 0', {
        0: ART,
        1: ART
      }),
      'No negative artificial values'
    ],
    ART,
    time(23, 0.9)
  );

  // --------------------------------------------------
  // 24 — A negative amount cannot hide the gap
  // --------------------------------------------------

  await until(S(24));

  await readout(
    'No cancellation',
    [
      'Artificial gaps',
      'cannot be negative'
    ],
    BAD,
    time(24)
  );

  // --------------------------------------------------
  // 25 — At (5, 0), weight gap 1 and score gap 0
  // --------------------------------------------------

  await until(S(25));

  await showGaps(
    time(25, 0.95),
    [
      pulse(marker, amber, time(25, 0.85))
    ]
  );

  // --------------------------------------------------
  // 26 — Add the artificial amounts
  // --------------------------------------------------

  await until(S(26));

  await readout(
    'Phase One total',
    [
      Q('a + b = 1 + 0', {
        4: BAD,
        6: green
      }),
      Q('= 1', {
        1: amber
      })
    ],
    amber,
    time(26, 0.95)
  );

  // --------------------------------------------------
  // 27 — Establish the minimum, including b > 0
  // --------------------------------------------------

  await until(S(27));

  await readout(
    'Why 1 is the minimum',
    [
      Q('b ≥ 0', {
        0: ART
      }),
      Q('Score ≤ 5', {
        0: SC,
        1: SC,
        2: SC
      }),
      Q('Weight ≤ 5 kg', {
        0: KG,
        1: KG,
        2: KG,
        3: KG
      })
    ],
    amber,
    time(27, 0.9)
  );

  // --------------------------------------------------
  // 28 — Minimum artificial total is one
  // --------------------------------------------------

  await until(S(28));

  await readout(
    'Smallest Phase One total',
    [
      Q('a + b ≥ 1', {
        3: BAD,
        4: BAD
      }),
      Q('Minimum = 1', {
        0: amber,
        2: amber
      }),
      'Not zero'
    ],
    BAD,
    time(28, 0.95)
  );

  // --------------------------------------------------
  // 29 — Calm self-check
  // No silence marker: keep the current picture.
  // --------------------------------------------------

  await until(S(29));

  await play(
    pulse(note[3], amber, time(29, 1.1))
  );

  // --------------------------------------------------
  // 30 — Answer the self-check
  // --------------------------------------------------

  await until(S(30));

  await readout(
    'Can we reach zero?',
    [
      Q('NO', {
        0: BAD
      }),
      Q('5 kg < 6 kg', {
        0: KG,
        1: KG,
        2: BAD,
        3: BAD,
        4: BAD
      })
    ],
    BAD,
    time(30, 0.85)
  );

  // --------------------------------------------------
  // 31 — Name the outcome: infeasible
  // --------------------------------------------------

  await until(S(31));

  const badBadge = pill(
    'INFEASIBLE',
    BAD,
    30
  );

  badBadge.scale(
    Math.min(
      1,
      (P ? 2.55 : 2.9) / badBadge.getWidth()
    )
  );

  badBadge.moveTo(
    p(4.84, 3.18, 0.05)
  );

  await enter(
    [badBadge],
    time(31, 0.75)
  );

  await readout(
    'Phase One result',
    [
      Q('Minimum = 1', {
        0: BAD,
        2: BAD
      }),
      'Positive artificial total'
    ],
    BAD,
    time(31, 0.6)
  );

  // --------------------------------------------------
  // 32 — Define infeasible
  // --------------------------------------------------

  await until(S(32));

  await readout(
    'Infeasible means',
    [
      'No mix follows',
      'both original rules'
    ],
    BAD,
    time(32)
  );

  // --------------------------------------------------
  // 33 — Explain the meaning in the real case
  // --------------------------------------------------

  await until(S(33));

  await readout(
    'The customer order',
    [
      Q('At least 6 kg', {
        2: BAD,
        3: BAD
      }),
      Q('Exactly 5 units', {
        1: SC,
        2: SC
      }),
      'The mill cannot make it'
    ],
    BAD,
    time(33)
  );

  // --------------------------------------------------
  // 34 — There is no mix to optimise
  // --------------------------------------------------

  await until(S(34));

  await readout(
    'No feasible mix',
    [
      'No allowed starting point',
      'No cheapest mix'
    ],
    BAD,
    time(34)
  );

  // --------------------------------------------------
  // 35 — Key Phase One stopping rule
  // --------------------------------------------------

  await until(S(35));

  await readout(
    'Remember this rule',
    [
      'At the Phase One minimum:',
      Q('a + b > 0', {
        3: BAD,
        4: BAD
      }),
      Q('→ INFEASIBLE', {
        0: BAD,
        1: BAD
      })
    ],
    BAD,
    time(35, 1.0)
  );

  // --------------------------------------------------
  // 36 — Repeat the rule in simple words
  // --------------------------------------------------

  await until(S(36));

  await play(
    pulse(lastNote(), BAD, time(36, 1.0)),
    pulse(badBadge, BAD, time(36, 1.0))
  );

  // --------------------------------------------------
  // 37 — Real-life decision
  // --------------------------------------------------

  await until(S(37));

  const [nx, ny] = noteC;

  const orderCard = panel(
    noteW,
    1.98,
    noteC,
    amber
  );

  const orderTitle = label(
    'Talk to the customer',
    27,
    amber,
    pt(nx, ny + 0.66),
    noteW - 0.42,
    0.43
  );

  const slip = new M.RoundedRectangle({
    width: Math.min(2.85, noteW - 0.75),
    height: 0.91,
    cornerRadius: 0.10,
    color: muted,
    strokeWidth: 1.5
  });

  slip.setFill(card, 1);
  slip.moveTo(pt(nx, ny - 0.02));

  const slipWeight = formula(
    Q('Weight ≥ 6 kg', {
      1: BAD,
      2: BAD,
      3: BAD
    }),
    pt(nx, ny + 0.15),
    2.45,
    24,
    0.30
  );

  const slipScore = formula(
    Q('Score = 5', {
      0: SC,
      2: SC
    }),
    pt(nx, ny - 0.18),
    2.45,
    24,
    0.30
  );

  const changeOrder = label(
    'Ask to change the order',
    25,
    amber,
    pt(nx, ny - 0.70),
    noteW - 0.42,
    0.39
  );

  await replaceNote(
    [
      orderCard,
      orderTitle,
      slip,
      slipWeight,
      slipScore,
      changeOrder
    ],
    time(37, 0.95)
  );

  // --------------------------------------------------
  // 38 — Restore the original minimum
  // --------------------------------------------------

  await until(S(38));

  await leave(
    [badBadge, zone, marker],
    0.40
  );

  await readout(
    'Restore our first order',
    [
      Q('6 kg → 3 kg', {
        0: BAD,
        1: BAD,
        3: KG,
        4: KG
      }),
      Q('Score = 5', {
        0: SC,
        2: SC
      })
    ],
    KG,
    time(38, 0.85)
  );

  // --------------------------------------------------
  // 39 — Red line moves down and crosses green
  // --------------------------------------------------

  await until(S(39));

  await leave([wt], 0.28);

  await play(
    move(
      weight,
      wLine(3),
      time(39, 1.4)
    )
  );

  wt = wTag(3);

  const allowed = line(
    p(1, 2, 0.035),
    p(5, 0, 0.035),
    green,
    7.5
  );

  const corner = glow(
    p(1, 2, 0.05),
    amber,
    0.11
  );

  const cc = coord(
    '(1, 2)',
    [1.67, 2.47],
    amber
  );

  const rightEnd = glow(
    p(5, 0, 0.05),
    green,
    0.085
  );

  await enter(
    [wt, allowed, corner, cc, rightEnd],
    time(39, 0.75)
  );

  await readout(
    'Now the lines cross',
    [
      Q('x + y ≥ 3', {
        3: BAD,
        4: BAD
      }),
      Q('x + 2y = 5', {
        3: SC,
        4: SC
      }),
      'An allowed segment appears'
    ],
    green,
    time(39, 0.60)
  );

  // --------------------------------------------------
  // 40 — Lead into the successful Phase One example
  // --------------------------------------------------

  await until(S(40));

  await readout(
    'Next: Phase One',
    [
      'Can both gaps close?',
      Q('a = 0', {
        0: ART,
        2: green
      }),
      Q('b = 0', {
        0: ART,
        2: green
      })
    ],
    amber,
    time(40, 0.8),
    [
      pulse(corner, amber, time(40, 0.9))
    ]
  );

  // --------------------------------------------------
  // End: remove every visible Mobject
  // --------------------------------------------------

  const endFade = Math.max(
    0.20,
    Math.min(0.65, (E(40) - S(40)) * 0.18)
  );

  await until(
    Math.max(S(40), E(40) - endFade)
  );

  await clear(endFade);
}
