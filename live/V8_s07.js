// STEP 07
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const { cyan, pink, amber, violet, ink, muted, grid, card } = C;
  const orange = '#ff9e64';
  const teal = '#46e2be';
  const coral = '#ff827f';

  const pt = (x, y, z = 0) => [x, y, z];
  const group = (...objects) => new M.VGroup(...objects);
  const fadeIn = (m, runTime) => new M.FadeIn(m, { runTime });
  const fadeOut = (m, runTime) => new M.FadeOut(m, { runTime });
  const move = (m, target, runTime) => new M.Transform(m, target, { runTime });
  const time = (i, cap = 0.8) =>
    Math.max(0.08, Math.min(cap, (E(i) - S(i)) * 0.7));

  const visible = new Set();

  async function enter(objects, duration = 0.45) {
    const fresh = objects.filter(m => !visible.has(m));
    if (!fresh.length) return;
    await play(...fresh.map(m => fadeIn(m, duration)));
    fresh.forEach(m => visible.add(m));
  }

  async function leave(objects, duration = 0.28) {
    const shown = objects.filter(m => visible.has(m));
    if (!shown.length) return;
    await play(...shown.map(m => fadeOut(m, duration)));
    shown.forEach(m => visible.delete(m));
  }

  const clear = duration => leave([...visible], duration);

  async function pulse(objects, duration = 0.75) {
    await enter(objects, duration * 0.40);
    await leave(objects, duration * 0.60);
  }

  function label(s, size, color, center, width, height = 0.62, mono = false) {
    const m = T(s, size, color, mono, true);
    m.scale(Math.min(1, width / m.getWidth(), height / m.getHeight()));
    return m.moveTo(center);
  }

  function formula(tokens, center, width, size = 32) {
    const parts = tokens.map(([s, color = ink]) =>
      T(s, size, color, true, true));
    const gap = 0.065;
    const total = parts.reduce((w, m) => w + m.getWidth(), 0)
      + (parts.length - 1) * gap;

    let left = -total / 2;
    for (const m of parts) {
      m.moveTo(pt(left + m.getWidth() / 2, 0));
      left += m.getWidth() + gap;
    }

    const m = group(...parts);
    m.scale(Math.min(1, width / m.getWidth(), 0.60 / m.getHeight()));
    return m.moveTo(center);
  }

  function panel(width, height, center, color = grid) {
    const m = new M.RoundedRectangle({
      width,
      height,
      cornerRadius: 0.15,
      color,
      strokeWidth: 1.6
    });
    m.setFill(card, 0.96);
    return m.moveTo(center);
  }

  function line(start, end, color, strokeWidth = 2, opacity = 1) {
    const m = new M.Line({ start, end, color, strokeWidth });
    m.setStrokeOpacity(opacity);
    return m;
  }

  function dashed(start, end, color, strokeWidth = 2.6) {
    return new M.DashedLine({
      start,
      end,
      color,
      strokeWidth,
      dashLength: 0.13
    });
  }

  function arrow(start, end, color, strokeWidth = 2.6, tip = 0.14) {
    const angle = Math.atan2(
      end[1] - start[1],
      end[0] - start[0]
    );

    const wing = offset => pt(
      end[0] - tip * Math.cos(angle + offset),
      end[1] - tip * Math.sin(angle + offset),
      end[2]
    );

    return group(
      line(start, end, color, strokeWidth),
      line(end, wing(0.47), color, strokeWidth),
      line(end, wing(-0.47), color, strokeWidth)
    );
  }

  function glow(point, color = teal, radius = 0.105) {
    const halo = new M.Dot({
      point,
      radius: radius * 2.3,
      color
    });
    halo.setFill(color, 0.18);
    halo.setStrokeOpacity(0);

    const core = new M.Dot({
      point,
      radius,
      color
    });
    core.setFill(color, 1);

    return group(halo, core);
  }

  function softHalo(point, color = teal, radius = 0.25) {
    const m = new M.Dot({ point, radius, color });
    m.setFill(color, 0.20);
    m.setStrokeOpacity(0);
    return m;
  }

  function cross(point, color = coral, size = 0.13) {
    const [x, y, z] = point;

    return group(
      line(
        pt(x - size, y - size, z),
        pt(x + size, y + size, z),
        color, 4
      ),
      line(
        pt(x - size, y + size, z),
        pt(x + size, y - size, z),
        color, 4
      )
    );
  }

  // Large graph on the left in landscape and above the
  // calculation card in portrait.
  const left = P ? -2.82 : -5.94;
  const bottom = P ? -2.27 : -2.03;
  const plotW = P ? 6.35 : 8.31;
  const plotH = P ? 6.30 : 4.06;
  const xMax = 5.35;
  const yMax = 4.48;

  const p = (x, y, z = 0) => pt(
    left + plotW * x / xMax,
    bottom + plotH * y / yMax,
    z
  );

  const noteW = P ? FW - 1.05 : 3.94;
  const noteCenter = P ? pt(0, -4.60) : pt(4.84, -0.05);
  const [nx, ny] = noteCenter;

  function graph(xName, yName) {
    const gridLines = [];
    const ticks = [];

    for (let n = 1; n <= Math.floor(xMax); n++) {
      gridLines.push(
        line(
          p(n, 0, -0.008),
          p(n, yMax, -0.008),
          grid, 1.35
        )
      );

      ticks.push(
        line(p(n, -0.055), p(n, 0.055), cyan)
      );

      ticks.push(
        label(
          String(n), 23, cyan,
          pt(p(n, 0)[0], bottom - 0.27),
          0.42, 0.41, true
        )
      );
    }

    for (let n = 1; n <= Math.floor(yMax); n++) {
      gridLines.push(
        line(
          p(0, n, -0.008),
          p(xMax, n, -0.008),
          grid, 1.35
        )
      );

      ticks.push(
        line(p(-0.045, n), p(0.045, n), pink)
      );

      ticks.push(
        label(
          String(n), 23, pink,
          pt(left - 0.25, p(0, n)[1]),
          0.39, 0.41, true
        )
      );
    }

    const yLabel = label(
      yName, 27, pink, pt(0, 0),
      plotH - 0.20, 0.53
    );
    yLabel.rotate(Math.PI / 2);
    yLabel.moveTo(pt(left - 0.72, bottom + plotH / 2));

    return group(
      ...gridLines,
      arrow(p(0, 0), p(xMax, 0), cyan),
      arrow(p(0, 0), p(0, yMax), pink),
      ...ticks,
      label(
        '0', 22, muted,
        pt(left - 0.23, bottom - 0.27),
        0.40, 0.40, true
      ),
      label(
        xName, 27, cyan,
        pt(left + plotW / 2, bottom - 0.71),
        plotW, 0.52
      ),
      yLabel
    );
  }

  function limits(total, maxX) {
    const diagonalStart = p(
      Math.max(0, total - yMax),
      Math.min(yMax, total),
      0.008
    );
    const diagonalEnd = p(total, 0, 0.008);

    const order = line(
      diagonalStart, diagonalEnd, violet, 3.4
    );

    const stockX = line(
      p(maxX, 0, 0.010),
      p(maxX, yMax, 0.010),
      cyan, 3.1
    );

    const xTag = formula(
      [
        ['x', cyan],
        ['≤', cyan],
        [String(maxX), cyan]
      ],
      p(maxX + 0.62, 3.85),
      1.25, 23
    );

    const orderTag = formula(
      [
        ['x', cyan],
        ['+', violet],
        ['y', pink],
        ['=', violet],
        [String(total), violet]
      ],
      p(maxX - 1.27, 3.90),
      P ? 1.95 : 2.25,
      23
    );

    return {
      diagonalStart,
      diagonalEnd,
      order,
      stockX,
      xTag,
      orderTag
    };
  }

  function richBoundary(y) {
    return line(
      p(0, y, 0.012),
      p(xMax, y, 0.012),
      orange, 3.5
    );
  }

  function richTag(y) {
    return formula(
      [
        ['y', pink],
        ['≤', orange],
        [String(y), orange]
      ],
      p(0.67, y + 0.35),
      1.15, 23
    );
  }

  function coordinate(x, y, offsetX, offsetY, color = teal) {
    return label(
      `(${x}, ${y})`,
      25, color,
      p(x + offsetX, y + offsetY),
      1.12, 0.45, true
    );
  }

  function segment(y, color = teal, weight = 7.4, opacity = 1) {
    // Keep a non-zero line length during the final transform.
    // The line is removed when both endpoints meet.
    const endX = Math.min(5 - y, 3.999);

    return line(
      p(endX, 5 - endX, 0.020),
      p(4, 1, 0.020),
      color, weight, opacity
    );
  }

  const bakery = limits(5, 4);

  const blueprints = [
    graph('Standard trays, x (trays)', 'Rich trays, y (trays)'),
    bakery.order,
    bakery.stockX,
    bakery.xTag,
    bakery.orderTag
  ];

  const stockY = richBoundary(3);
  let yTag = richTag(3);

  const allowed = segment(3);
  let movingEnd = glow(p(2, 3, 0.035));
  const fixedEnd = glow(p(4, 1, 0.035));

  let movingLabel = coordinate(2, 3, 0.43, 0.37);
  const fixedLabel = coordinate(4, 1, -0.54, -0.43);

  let note = [];

  async function clearNote(duration = 0.25) {
    await leave(note, duration);
    note = [];
  }

  async function readout(title, rows, color, duration = 0.65) {
    await clearNote(duration * 0.24);

    const height = 0.80 + rows.length * 0.55;
    const top = ny + height / 2;

    note = [
      panel(noteW, height, noteCenter, color),
      label(
        title, 29, color,
        pt(nx, top - 0.34),
        noteW - 0.40, 0.53
      )
    ];

    rows.forEach((row, i) => {
      const center = pt(nx, top - 0.88 - i * 0.55);

      note.push(
        typeof row === 'string'
          ? label(
              row, 28, ink, center,
              noteW - 0.38, 0.48
            )
          : formula(
              row, center,
              noteW - 0.38, 30
            )
      );
    });

    await enter(note, duration * 0.76);
  }

  async function changeRichLimit(oldY, newY, duration) {
    await leave(
      [yTag, movingLabel, movingEnd],
      duration * 0.18
    );

    await play(
      move(stockY, richBoundary(newY), duration * 0.65),

      // The previous segment becomes a faint reference.
      // It must not look like the current feasible region.
      move(
        allowed,
        segment(oldY, muted, 2.8, 0.35),
        duration * 0.65
      )
    );

    yTag = richTag(newY);
    await enter([yTag], duration * 0.17);
  }

  async function pulsePoint(duration = 0.7) {
    await pulse(
      [softHalo(p(4, 1, 0.030), teal, 0.31)],
      duration
    );
  }

  async function pulseOrder(duration = 0.7) {
    await pulse(
      [
        line(
          p(0.52, 4.48, 0.016),
          p(5, 0, 0.016),
          violet, 5.2, 0.65
        )
      ],
      duration
    );
  }

  async function pulseRich(y, duration = 0.7) {
    await pulse(
      [
        line(
          p(0, y, 0.016),
          p(xMax, y, 0.016),
          orange, 5.8, 0.72
        )
      ],
      duration
    );
  }

  // 0: Restore the five-tray segment from (2, 3) to (4, 1).
  await until(S(0));
  await enter(
    [
      ...blueprints,
      stockY,
      yTag,
      allowed,
      movingEnd,
      fixedEnd,
      movingLabel,
      fixedLabel
    ],
    time(0, 0.85)
  );

  await readout(
    'Exactly five trays',
    [
      [['x', cyan], ['+', ink], ['y', pink], ['= 5', violet]],
      [['(2, 3)', teal], [' to ', muted], ['(4, 1)', teal]]
    ],
    violet,
    time(0, 0.65)
  );

  // 1: How small can a feasible region become?
  await until(S(1));
  await pulse(
    [
      line(
        p(2, 3, 0.025),
        p(4, 1, 0.025),
        teal, 10.0, 0.70
      ),
      softHalo(p(2, 3, 0.030)),
      softHalo(p(4, 1, 0.030))
    ],
    time(1, 1.10)
  );

  // 2: The rich dough limit drops from three to two.
  // Do not reveal the new endpoint yet.
  await until(S(2));
  await clearNote(0.20);
  await changeRichLimit(3, 2, time(2, 1.65));

  await readout(
    'New rich dough limit',
    [
      [['3', muted], [' → ', orange], ['2', pink]],
      [['x', cyan], ['+', ink], ['y', pink], ['= 5', violet]]
    ],
    orange,
    time(2, 0.65)
  );

  // 3: Set the student's task without showing the answer.
  await until(S(3));
  await readout(
    'Find the new endpoint',
    [
      'Exactly 5 trays',
      'At most 2 rich trays',
      [['5', ink], ['−', ink], ['2', pink], ['= ?', cyan]]
    ],
    amber,
    time(3, 0.85)
  );

  // 4: Seven seconds of silence.
  // The graph remains visible and the answer remains hidden.
  await until(S(4));
  await clearNote(0.18);

  const turnHeight = 2.50;

  const turnCard = [
    panel(noteW, turnHeight, noteCenter, amber),

    label(
      'YOUR TURN', 34, amber,
      pt(nx, ny + 0.94),
      noteW - 0.42, 0.48
    ),

    label(
      'Exactly 5 trays', 28, ink,
      pt(nx, ny + 0.52),
      noteW - 0.42, 0.37
    ),

    label(
      'At most 2 rich trays', 28, pink,
      pt(nx, ny + 0.15),
      noteW - 0.42, 0.37
    ),

    formula(
      [
        ['5', ink],
        ['−', ink],
        ['2', pink],
        ['= ?', cyan]
      ],
      pt(nx, ny - 0.27),
      noteW - 0.55, 40
    )
  ];

  const countdown = [];
  const ringCenter = pt(nx, ny - 0.83, 0.04);
  const ringRadius = 0.29;
  const dotCount = 7;

  for (let k = 0; k < dotCount; k++) {
    const angle = Math.PI / 2 - k * 2 * Math.PI / dotCount;

    const dot = new M.Dot({
      point: pt(
        ringCenter[0] + ringRadius * Math.cos(angle),
        ringCenter[1] + ringRadius * Math.sin(angle),
        ringCenter[2]
      ),
      radius: 0.054,
      color: amber
    });

    dot.setFill(amber, 1);
    dot.setStrokeOpacity(0);
    countdown.push(dot);
  }

  note = [...turnCard, ...countdown];
  await enter(note, 0.28);

  const pauseStart = S(4);
  const pauseEnd = E(4);
  const pauseDuration = pauseEnd - pauseStart;
  const dotFade = Math.min(0.22, pauseDuration / 14);

  for (let k = 0; k < dotCount; k++) {
    const finishAt =
      pauseStart + pauseDuration * (k + 1) / dotCount;

    await until(finishAt - dotFade);
    await leave([countdown[k]], dotFade);
  }

  // 5: Reveal the calculation, but not yet the new endpoint.
  await until(S(5));
  await readout(
    'Let us check',
    [
      [['5', ink], ['−', ink], ['2', pink], ['=', ink], ['3', cyan]]
    ],
    teal,
    time(5, 0.90)
  );

  // 6: Move the endpoint to (3, 2).
  await until(S(6));

  movingEnd = glow(p(2, 3, 0.035));
  await enter([movingEnd], 0.20);

  const shortenTime = time(6, 1.65);

  await play(
    move(allowed, segment(2), shortenTime),
    move(
      movingEnd,
      glow(p(3, 2, 0.035)),
      shortenTime
    )
  );

  movingLabel = coordinate(3, 2, 0.38, 0.42);
  await enter([movingLabel], 0.28);

  await readout(
    'New endpoint',
    [
      [['3 standard trays', cyan]],
      [['2 rich trays', pink]],
      [['(3, 2)', teal]]
    ],
    teal,
    time(6, 0.72)
  );

  // 7: The segment is shorter.
  await until(S(7));
  await readout(
    'A shorter segment',
    [
      [['(3, 2)', teal], [' to ', muted], ['(4, 1)', teal]]
    ],
    teal,
    time(7, 0.65)
  );

  await pulse(
    [
      line(
        p(3, 2, 0.025),
        p(4, 1, 0.025),
        teal, 10.0, 0.75
      )
    ],
    time(7, 0.95)
  );

  // 8: Rich dough drops to one tray.
  // The standard dough boundary does not move.
  await until(S(8));
  await clearNote(0.20);
  await changeRichLimit(2, 1, time(8, 1.65));

  await readout(
    'The two stock limits',
    [
      [['x', cyan], ['≤ 4', cyan]],
      [['y', pink], ['≤', orange], ['1', orange]]
    ],
    orange,
    time(8, 0.70)
  );

  await pulse(
    [
      line(
        p(4, 0, 0.016),
        p(4, yMax, 0.016),
        cyan, 5.0, 0.65
      )
    ],
    time(8, 0.70)
  );

  // 9: Five minus one equals four.
  await until(S(9));
  await readout(
    'Standard trays needed',
    [
      [
        ['5', ink],
        ['−', ink],
        ['1', pink],
        ['=', ink],
        ['4', cyan]
      ],
      [['4 standard trays', cyan]]
    ],
    cyan,
    time(9, 0.85)
  );

  // 10: Both endpoints meet at the standard limit.
  await until(S(10));

  movingEnd = glow(p(3, 2, 0.035));
  await enter([movingEnd], 0.18);

  const meetTime = time(10, 1.65);

  await play(
    move(allowed, segment(1), meetTime),
    move(
      movingEnd,
      glow(p(4, 1, 0.035)),
      meetTime
    )
  );

  // Remove the tiny remaining line and duplicate point.
  // The fixed endpoint remains in exactly the same position.
  await leave([allowed, movingEnd], 0.22);

  await readout(
    'The endpoints meet',
    [
      [['x', cyan], ['= 4', cyan]],
      [['y', pink], ['= 1', pink]],
      [['(4, 1)', teal]]
    ],
    teal,
    time(10, 0.70)
  );

  // 11: A single feasible point.
  await until(S(11));
  await readout(
    'SINGLE POINT',
    [
      [['(4, 1)', teal]],
      'One feasible plan'
    ],
    teal,
    time(11, 0.75)
  );

  await pulsePoint(time(11, 1.10));

  // 12: Test an even smaller amount of rich dough.
  // Keep the actual y = 1 solution as a reference.
  await until(S(12));

  const testBoundary = dashed(
    p(0, 0.5, 0.018),
    p(xMax, 0.5, 0.018),
    coral, 3.2
  );

  const testTag = formula(
    [
      ['y', pink],
      ['≤', coral],
      ['0.5', coral]
    ],
    p(1.90, 0.80),
    1.65, 23
  );

  await enter(
    [testBoundary, testTag],
    time(12, 0.75)
  );

  await readout(
    'What if?',
    [
      [['Rich limit: ', ink], ['0.5', pink]],
      [['x', cyan], ['≤ 4', cyan]]
    ],
    coral,
    time(12, 0.70)
  );

  // 13: The required 4.5 standard trays exceed the limit.
  await until(S(13));

  const rejectedSide = new M.Polygon({
    vertices: [
      p(4, 1, -0.012),
      p(5, 0, -0.012),
      p(4, 0, -0.012)
    ],
    color: coral,
    strokeWidth: 0
  });
  rejectedSide.setFill(coral, 0.12);

  const rejectedPart = dashed(
    p(4, 1, 0.022),
    p(5, 0, 0.022),
    coral, 4.0
  );

  const testCross = cross(
    p(4.5, 0.5, 0.045),
    coral, 0.135
  );

  await readout(
    'Too many standard trays',
    [
      [
        ['5', ink],
        ['−', ink],
        ['0.5', pink],
        ['=', ink],
        ['4.5', cyan]
      ],
      [['4.5', coral], ['>', coral], ['4', cyan]],
      'Not enough standard dough'
    ],
    coral,
    time(13, 1.0)
  );

  await enter(
    [rejectedSide, rejectedPart, testCross],
    time(13, 0.75)
  );

  // 14: Any rich dough limit below one is infeasible.
  await until(S(14));

  await readout(
    'INFEASIBLE',
    [
      [['y', pink], ['< 1', coral]],
      [['x', cyan], ['> 4', coral]],
      'No feasible plan'
    ],
    coral,
    time(14, 0.80)
  );

  await pulse(
    [
      softHalo(
        p(4.5, 0.5, 0.030),
        coral, 0.25
      )
    ],
    time(14, 0.90)
  );

  // 15: Return to the actual limits.
  // The real feasible region contains exactly one point.
  await until(S(15));

  await leave(
    [
      testBoundary,
      testTag,
      rejectedSide,
      rejectedPart,
      testCross
    ],
    time(15, 0.65)
  );

  await readout(
    'One feasible plan',
    [
      [['4 standard trays', cyan]],
      [['1 rich tray', pink]],
      [['(4, 1)', teal]]
    ],
    teal,
    time(15, 0.80)
  );

  await pulsePoint(time(15, 0.80));

  // 16: Each type of tray earns two coins.
  await until(S(16));

  await readout(
    'Profit per tray',
    [
      [['Standard', cyan], [' 2 coins', amber]],
      [['Rich', pink], [' 2 coins', amber]],
      [
        ['2', amber],
        ['x', cyan],
        ['+', amber],
        ['2', amber],
        ['y', pink]
      ]
    ],
    amber,
    time(16, 0.90)
  );

  // Prepare a stable calculation card so the arithmetic
  // can be revealed one line at a time.
  const profitHeight = 2.40;
  const profitTop = ny + profitHeight / 2;

  const profitPanel = panel(
    noteW, profitHeight, noteCenter, amber
  );

  const profitTitle = label(
    'Profit at (4, 1)',
    29, amber,
    pt(nx, profitTop - 0.34),
    noteW - 0.42, 0.49
  );

  const standardProfit = formula(
    [
      ['4', cyan],
      ['×', ink],
      ['2', amber],
      ['=', ink],
      ['8', amber]
    ],
    pt(nx, profitTop - 0.87),
    noteW - 0.46, 35
  );

  const richProfit = formula(
    [
      ['1', pink],
      ['×', ink],
      ['2', amber],
      ['=', ink],
      ['2', amber]
    ],
    pt(nx, profitTop - 1.39),
    noteW - 0.46, 35
  );

  const profitRule = line(
    pt(nx - noteW / 2 + 0.38, profitTop - 1.70),
    pt(nx + noteW / 2 - 0.38, profitTop - 1.70),
    grid, 1.6
  );

  const totalProfit = formula(
    [
      ['8', amber],
      ['+', ink],
      ['2', amber],
      ['=', ink],
      ['10 coins', amber]
    ],
    pt(nx, profitTop - 2.03),
    noteW - 0.44, 35
  );

  // 17: Calculate the standard and rich tray profits separately.
  await until(S(17));

  await clearNote(0.22);
  note = [profitPanel, profitTitle];
  await enter(note, 0.30);

  note.push(standardProfit);
  await enter([standardProfit], 0.42);

  await until(
    S(17) + (E(17) - S(17)) * 0.49
  );

  note.push(richProfit);
  await enter([richProfit], 0.42);

  // 18: Add the two amounts.
  await until(S(18));

  note.push(profitRule, totalProfit);

  await enter([profitRule], 0.20);
  await enter(
    [totalProfit],
    time(18, 0.75)
  );

  // 19: Unlike an infeasible problem, this point is a solution.
  await until(S(19));
  await pulsePoint(time(19, 1.15));

  // 20: The only feasible plan must also be the best plan.
  await until(S(20));

  await readout(
    'Only plan = best plan',
    [
      [['(4, 1)', teal]],
      [['10 coins', amber]]
    ],
    teal,
    time(20, 0.85)
  );

  // Draw small tray pictures using the existing shape primitives.
  function trayIcon(center, width, height, color) {
    const [x, y] = center;

    const base = new M.RoundedRectangle({
      width,
      height,
      cornerRadius: 0.065,
      color,
      strokeWidth: 2.0
    });

    base.setFill(color, 0.16);
    base.moveTo(pt(x, y));

    const bread = [];

    for (let j = 0; j < 2; j++) {
      const loaf = new M.RoundedRectangle({
        width: width * 0.27,
        height: height * 0.57,
        cornerRadius: 0.07,
        color,
        strokeWidth: 1.1
      });

      loaf.setFill(color, 0.55);
      loaf.moveTo(
        pt(x + (j - 0.5) * width * 0.35, y)
      );

      bread.push(loaf);
    }

    return group(base, ...bread);
  }

  // 21: Translate the mathematical answer back into bakery work.
  await until(S(21));
  await clearNote(0.25);

  const trayWidth = Math.min(
    0.60,
    (noteW - 0.62) / 5 - 0.09
  );

  const trayHeight = 0.39;
  const trayGap = 0.09;

  const dailyPlan = [
    panel(noteW, 2.45, noteCenter, teal),

    label(
      'The baker’s daily plan',
      28, teal,
      pt(nx, ny + 0.92),
      noteW - 0.42, 0.48
    )
  ];

  for (let j = 0; j < 5; j++) {
    dailyPlan.push(
      trayIcon(
        pt(
          nx + (j - 2) * (trayWidth + trayGap),
          ny + 0.30
        ),
        trayWidth,
        trayHeight,
        j < 4 ? cyan : pink
      )
    );
  }

  dailyPlan.push(
    formula(
      [
        ['4 standard', cyan],
        ['+', ink],
        ['1 rich', pink]
      ],
      pt(nx, ny - 0.20),
      noteW - 0.42, 28
    ),

    line(
      pt(nx - noteW / 2 + 0.38, ny - 0.52),
      pt(nx + noteW / 2 - 0.38, ny - 0.52),
      grid, 1.5
    ),

    label(
      '10 coins', 38, amber,
      pt(nx, ny - 0.86),
      noteW - 0.42, 0.48,
      true
    )
  );

  note = dailyPlan;

  await enter(
    dailyPlan.slice(0, 2),
    time(21, 0.40)
  );

  await enter(
    dailyPlan.slice(2, 6),
    time(21, 0.65)
  );

  await enter(
    dailyPlan.slice(6, 7),
    time(21, 0.40)
  );

  await enter(
    dailyPlan.slice(7),
    time(21, 0.70)
  );

  // 22: Recap the key rule using the same graph.
  await until(S(22));

  await readout(
    'SINGLE POINT',
    [
      [['(4, 1)', teal]],
      'Only feasible plan',
      'Only plan = best plan'
    ],
    teal,
    time(22, 0.90)
  );

  await pulsePoint(time(22, 1.20));

  // A small visual bridge into the next setting.
  // The workshop's numbers and mathematical model belong
  // to the next step and are deliberately not introduced here.
  function chairIcon(center, scale = 1) {
    const [x, y] = center;
    const q = (a, b) => pt(
      x + a * scale,
      y + b * scale,
      0.025
    );

    const seat = new M.Polygon({
      vertices: [
        q(-0.34, 0),
        q(0.22, 0),
        q(0.34, 0.12),
        q(-0.22, 0.12)
      ],
      color: cyan,
      strokeWidth: 2.0
    });

    seat.setFill(cyan, 0.24);

    return group(
      seat,
      line(q(-0.32, 0), q(-0.32, -0.45), cyan, 3.0),
      line(q(0.22, 0), q(0.22, -0.45), cyan, 3.0),
      line(q(0.34, 0.12), q(0.34, -0.33), cyan, 2.5),
      line(q(-0.32, 0), q(-0.32, 0.53), cyan, 3.0),
      line(q(-0.20, 0.12), q(-0.20, 0.65), cyan, 2.5),
      line(q(-0.32, 0.53), q(-0.20, 0.65), cyan, 3.0),
      line(q(-0.32, 0.34), q(-0.20, 0.46), cyan, 3.0)
    );
  }

  function tableIcon(center, scale = 1) {
    const [x, y] = center;
    const q = (a, b) => pt(
      x + a * scale,
      y + b * scale,
      0.025
    );

    const top = new M.Polygon({
      vertices: [
        q(-0.49, 0.18),
        q(0.32, 0.18),
        q(0.49, 0.37),
        q(-0.32, 0.37)
      ],
      color: pink,
      strokeWidth: 2.0
    });

    top.setFill(pink, 0.24);

    return group(
      top,
      line(q(-0.47, 0.18), q(-0.47, -0.43), pink, 3.0),
      line(q(0.30, 0.18), q(0.30, -0.43), pink, 3.0),
      line(q(0.47, 0.36), q(0.47, -0.25), pink, 2.5),
      line(q(-0.30, 0.36), q(-0.30, -0.25), pink, 2.0)
    );
  }

  // 23: Lead into the furniture workshop.
  await until(S(23));
  await clearNote(0.25);

  note = [
    panel(noteW, 2.45, noteCenter, violet),

    label(
      'NEXT', 24, violet,
      pt(nx, ny + 0.94),
      noteW - 0.42, 0.35
    ),

    label(
      'A furniture workshop',
      29, ink,
      pt(nx, ny + 0.56),
      noteW - 0.42, 0.43
    ),

    chairIcon(pt(nx - 0.83, ny - 0.12), 0.78),
    tableIcon(pt(nx + 0.83, ny - 0.12), 0.78),

    label(
      'Chairs', 22, cyan,
      pt(nx - 0.83, ny - 0.72),
      1.25, 0.33
    ),

    label(
      'Tables', 22, pink,
      pt(nx + 0.83, ny - 0.72),
      1.25, 0.33
    ),

    label(
      'The same seven cases',
      22, muted,
      pt(nx, ny - 1.03),
      noteW - 0.42, 0.30
    )
  ];

  await enter(note, time(23, 1.0));

  // Fade every visible object before the next step.
  const endFade = Math.min(
    0.58,
    Math.max(0.12, (E(23) - S(23)) * 0.14)
  );

  await until(Math.max(S(23), E(23) - endFade));
  await clear(endFade);
}
