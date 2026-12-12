// STEP 03
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const X = C.cyan || '#38D9F5';
  const Y = C.pink || '#F472B6';
  const ORANGE = '#F4A64E';
  const PURPLE = C.violet || '#AD91FF';
  const GOLD = C.amber || '#F5CD76';
  const GREEN = C.green || '#58D99B';
  const RED = '#F87171';
  const INK = C.ink || '#F1F5F9';
  const MUTED = C.muted || '#8495AB';
  const CARD = C.card || '#172334';
  const DARK = '#101B2B';

  const at = (x, y) => [x, y, 0];
  const group = (...items) => new M.VGroup(...items);

  function txt(s, x, y, size = 24, color = INK, maxWidth = FW - 1.2) {
    const t = T(s, size, color, true);
    if (t.getWidth() > maxWidth) {
      t.scale(maxWidth / t.getWidth());
    }
    t.moveTo(at(x, y));
    return t;
  }

  function rect(x, y, w, h, color, fill = CARD, opacity = 0.92, radius = 0.16) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth: 1.8
    });
    r.setFill(fill, opacity);
    r.moveTo(at(x, y));
    return r;
  }

  function line(x1, y1, x2, y2, color, width = 2) {
    return new M.Line({
      start: at(x1, y1),
      end: at(x2, y2),
      color,
      strokeWidth: width
    });
  }

  function dot(x, y, radius, color, opacity = 1) {
    const d = new M.Circle({
      radius,
      color,
      strokeWidth: 1
    });
    d.setFill(color, opacity);
    d.moveTo(at(x, y));
    return d;
  }

  function arrow(x1, y1, x2, y2, color, head = 0.15) {
    const a = Math.atan2(y2 - y1, x2 - x1);

    return group(
      line(x1, y1, x2, y2, color, 2.5),
      line(
        x2, y2,
        x2 - head * Math.cos(a - 0.48),
        y2 - head * Math.sin(a - 0.48),
        color, 2.5
      ),
      line(
        x2, y2,
        x2 - head * Math.cos(a + 0.48),
        y2 - head * Math.sin(a + 0.48),
        color, 2.5
      )
    );
  }

  const fadeIn = (o, duration = 0.45) =>
    new M.FadeIn(o, { runTime: duration });

  const fadeOut = (o, duration = 0.35) =>
    new M.FadeOut(o, { runTime: duration });

  const pulse = (o, color = GOLD, duration = 0.85) =>
    new M.Indicate(o, {
      color,
      runTime: duration
    });

  async function replace(oldObject, newObject) {
    if (oldObject) await play(fadeOut(oldObject));
    if (newObject) await play(fadeIn(newObject));
    return newObject;
  }

  // ------------------------------------------------------------
  // PART A — FOLLOW ONE RICH TRAY
  // ------------------------------------------------------------

  const trayY = P ? 3.85 : 1.65;
  const resourceY = P ? 0.45 : -0.48;

  const stockX = P ? -2.37 : -3.95;
  const richX = 0;
  const mixerX = P ? 2.37 : 3.95;

  const resourceW = P ? 2.15 : 3.35;
  const resourceH = P ? 2.20 : 1.52;

  const priceY = P ? -1.32 : -1.58;
  const formulaY = P ? -2.95 : -2.28;
  const noteY = P ? -4.15 : -2.87;

  function formula(s, color = INK, size = 40) {
    return txt(s, 0, formulaY, size, color);
  }

  function richTray(x, y) {
    const parts = [
      rect(x, y - 0.09, 3.45, 1.25, DARK, DARK, 0.8, 0.24),
      rect(x, y, 3.45, 1.25, ORANGE, '#8D4D22', 1, 0.24),
      rect(x, y + 0.04, 3.12, 0.96, '#FFCA84', '#D18B43', 1, 0.17)
    ];

    for (let j = 0; j < 3; j++) {
      const px = x + (j - 1) * 0.91;

      parts.push(
        dot(px, y + 0.03, 0.35, '#9D572A'),
        dot(px, y + 0.08, 0.30, '#EDAD58'),
        dot(px - 0.07, y + 0.16, 0.19, '#FFD18A'),
        dot(px + 0.11, y + 0.09, 0.044, '#79472E'),
        dot(px - 0.09, y - 0.05, 0.047, '#79472E'),
        dot(px + 0.06, y - 0.12, 0.040, '#79472E')
      );
    }

    parts.push(
      line(
        x - 1.40, y + 0.49,
        x + 1.40, y + 0.49,
        '#FFD39D', 1.7
      )
    );

    return group(...parts);
  }

  function resourceCard(x, color, name, amount, mixer = false, dim = false) {
    const y = resourceY;
    const iconY = y + (P ? 0.49 : 0.36);
    const nameY = y - (P ? 0.18 : 0.19);
    const amountY = y - (P ? 0.69 : 0.52);

    const parts = [
      rect(
        x, y, resourceW, resourceH,
        color, dim ? DARK : CARD, 0.96
      ),
      txt(
        name,
        x, nameY,
        P ? 19 : 21,
        color,
        resourceW - 0.23
      ),
      txt(
        amount,
        x, amountY,
        P ? 20 : 18,
        dim ? MUTED : INK,
        resourceW - 0.25
      )
    ];

    if (mixer) {
      parts.push(
        rect(
          x, iconY + 0.12,
          0.94, 0.27,
          color, color, 0.85, 0.08
        ),
        rect(
          x, iconY - 0.09,
          0.70, 0.37,
          color, DARK, 0.95, 0.08
        ),
        line(
          x - 0.25, iconY + 0.06,
          x - 0.25, iconY - 0.16,
          color, 2
        ),
        line(
          x + 0.25, iconY + 0.06,
          x + 0.25, iconY - 0.16,
          color, 2
        )
      );
    } else {
      parts.push(
        rect(
          x, iconY,
          0.74, 0.60,
          color, color,
          dim ? 0.10 : 0.28,
          0.10
        ),
        line(
          x - 0.37, iconY + 0.10,
          x + 0.37, iconY + 0.10,
          color, 1.6
        ),
        line(
          x, iconY + 0.10,
          x, iconY + 0.30,
          color, 1.6
        )
      );
    }

    return group(...parts);
  }

  function priceTag(s, x, color) {
    const w = P ? 1.98 : 2.75;
    const h = P ? 0.72 : 0.52;

    return group(
      rect(x, priceY, w, h, color, CARD, 0.97),
      txt(s, x, priceY, 25, color, w - 0.24)
    );
  }

  const tray = richTray(0, trayY);

  const trayLabel = txt(
    'Rich tray',
    0,
    trayY - 0.91,
    24,
    ORANGE
  );

  const standardStock = resourceCard(
    stockX,
    '#526F85',
    'Standard stock',
    'Not used',
    false,
    true
  );

  const richStock = resourceCard(
    richX,
    ORANGE,
    'Rich stock',
    '1 unit'
  );

  const mixerSlot = resourceCard(
    mixerX,
    PURPLE,
    'Mixer slot',
    '1 slot',
    true
  );

  const connectorTop = P ? 2.53 : 0.46;
  const connectorBottom = resourceY + resourceH / 2 + 0.08;

  const richConnector = arrow(
    -0.35, connectorTop,
    richX, connectorBottom,
    ORANGE
  );

  const mixerConnector = arrow(
    0.68, connectorTop,
    mixerX, connectorBottom,
    PURPLE
  );

  let currentFormula = null;
  let vTag = null;
  let wTag = null;
  let note = null;

  // 0 — Follow one orange rich tray.

  await until(S(0));
  await play(
    fadeIn(tray, 0.65),
    fadeIn(trayLabel, 0.65)
  );

  // 1 — One unit of rich stock and one mixer slot.

  await until(S(1));
  await play(
    new M.LaggedStart(
      [
        fadeIn(richStock),
        fadeIn(richConnector),
        fadeIn(mixerSlot),
        fadeIn(mixerConnector)
      ],
      { lagRatio: 0.24, runTime: 1.25 }
    )
  );

  // 2 — No standard stock is used.

  await until(S(2));

  note = txt(
    'No standard stock used',
    0, formulaY,
    25, MUTED
  );

  await play(
    fadeIn(standardStock),
    fadeIn(note)
  );

  // 3 — The resource prices are v and w.

  await until(S(3));

  await play(fadeOut(note));
  note = null;

  vTag = priceTag('v', richX, ORANGE);
  wTag = priceTag('w', mixerX, PURPLE);

  await play(
    fadeIn(vTag),
    fadeIn(wTag)
  );

  // 4 — Combine the two resource prices.

  await until(S(4));

  currentFormula = formula('v + w', GOLD, 42);

  await play(fadeIn(currentFormula));

  // 5 — Test the offer v = 0 and w = 2.

  await until(S(5));

  await play(
    fadeOut(vTag),
    fadeOut(wTag)
  );

  vTag = priceTag('v = 0', richX, ORANGE);
  wTag = priceTag('w = 2', mixerX, PURPLE);

  await play(
    fadeIn(vTag),
    fadeIn(wTag)
  );

  // 6 — Zero plus two equals two coins.

  await until(S(6));

  currentFormula = await replace(
    currentFormula,
    formula('0 + 2 = 2', GOLD, 42)
  );

  // 7 — The offer covers the tray's earnings.

  await until(S(7));

  note = txt(
    '✓ Covers 2 coins of earnings',
    0,
    noteY,
    P ? 25 : 21,
    GREEN
  );

  await play(
    fadeIn(note),
    pulse(currentFormula, GREEN)
  );

  // 8 — Generalize to the second dual constraint.

  await until(S(8));

  await play(
    fadeOut(note),
    fadeOut(currentFormula),
    fadeOut(vTag),
    fadeOut(wTag)
  );

  note = null;

  vTag = priceTag('v', richX, ORANGE);
  wTag = priceTag('w', mixerX, PURPLE);

  currentFormula = formula('v + w ≥ 2', Y, 43);

  await play(
    fadeIn(vTag),
    fadeIn(wTag),
    fadeIn(currentFormula)
  );

  // 9 — Introduce the need for a faster method.

  await until(S(9));

  await play(
    pulse(currentFormula, GOLD, 0.90)
  );

  // ------------------------------------------------------------
  // PART B — THE COEFFICIENT TABLE
  // ------------------------------------------------------------

  const tableW = P ? 6.94 : 11.45;
  const tableH = P ? 6.40 : 3.55;
  const tableY = P ? 2.08 : 0.72;

  const left = -tableW / 2;
  const right = tableW / 2;
  const top = tableY + tableH / 2;
  const bottom = tableY - tableH / 2;

  const labelW = tableW * (P ? 0.48 : 0.45);
  const priceW = P ? 0.68 : 0.95;
  const nameW = labelW - priceW;

  const colW = (tableW - labelW) / 2;

  const colX = left + labelW + colW / 2;
  const colY = left + labelW + colW * 1.5;

  const labelX = left + nameW / 2;
  const rowPriceX = left + nameW + priceW / 2;

  const headH = P ? 1.38 : 0.91;
  const rowH = (tableH - headH) / 3;
  const headerY = top - headH / 2;

  const rowY = j =>
    top - headH - (j + 0.5) * rowH;

  const tableBackground = rect(
    0, tableY,
    tableW, tableH,
    MUTED, CARD, 0.96, 0.20
  );

  const gridLines = [
    line(
      left + labelW, bottom + 0.08,
      left + labelW, top - 0.08,
      MUTED, 1.25
    ),
    line(
      left + labelW + colW, bottom + 0.08,
      left + labelW + colW, top - 0.08,
      MUTED, 1.25
    ),
    line(
      left + nameW,
      bottom + 0.08,
      left + nameW,
      top - 0.08,
      MUTED, 1
    )
  ];

  for (let j = 0; j < 3; j++) {
    const yy = top - headH - j * rowH;

    gridLines.push(
      line(
        left + 0.09, yy,
        right - 0.09, yy,
        MUTED, 1.15
      )
    );
  }

  const grid = group(...gridLines);

  const resourceHeader = group(
    txt(
      'Resource',
      labelX, headerY,
      P ? 20 : 23,
      MUTED,
      nameW - 0.20
    ),
    txt(
      'Price',
      rowPriceX, headerY,
      P ? 15 : 18,
      MUTED,
      priceW - 0.10
    )
  );

  const xHeader = group(
    txt(
      'x',
      colX,
      headerY + (P ? 0.29 : 0.20),
      33,
      X
    ),
    txt(
      'Standard tray',
      colX,
      headerY - (P ? 0.30 : 0.23),
      P ? 17 : 21,
      X,
      colW - 0.20
    )
  );

  const yHeader = group(
    txt(
      'y',
      colY,
      headerY + (P ? 0.29 : 0.20),
      33,
      Y
    ),
    txt(
      'Rich tray',
      colY,
      headerY - (P ? 0.30 : 0.23),
      P ? 17 : 21,
      Y,
      colW - 0.20
    )
  );

  const rowNames = [
    ['Standard stock', X],
    ['Rich stock', ORANGE],
    ['Mixer', PURPLE]
  ];

  const priceNames = ['u', 'v', 'w'];

  const rowLabels = group(
    ...rowNames.map(([name, color], j) =>
      txt(
        name,
        labelX, rowY(j),
        P ? 22 : 25,
        color,
        nameW - 0.25
      )
    )
  );

  const rowPrices = group(
    ...priceNames.map((name, j) =>
      txt(
        name,
        rowPriceX, rowY(j),
        P ? 25 : 29,
        rowNames[j][1],
        priceW - 0.14
      )
    )
  );

  const xCoefficients = [1, 0, 1];
  const yCoefficients = [0, 1, 1];

  const xCells = group(
    ...xCoefficients.map((n, j) =>
      txt(String(n), colX, rowY(j), 39, X)
    )
  );

  const yCells = group(
    ...yCoefficients.map((n, j) =>
      txt(String(n), colY, rowY(j), 39, Y)
    )
  );

  // Separate screen objects are retained throughout.
  // No regrouping of objects already visible on screen.

  const tableParts = [
    tableBackground,
    grid,
    resourceHeader,
    xHeader,
    yHeader,
    rowLabels,
    rowPrices,
    xCells,
    yCells
  ];

  function columnSelection(cx, color) {
    const outline = rect(
      cx,
      tableY,
      colW - 0.13,
      tableH - 0.14,
      color,
      color,
      0.045,
      0.13
    );

    const ax = cx + colW / 2 - 0.23;

    const direction = arrow(
      ax,
      top - headH - 0.19,
      ax,
      bottom + 0.23,
      color,
      0.13
    );

    return group(outline, direction);
  }

  function rowSelection(j, color) {
    return rect(
      0,
      rowY(j),
      tableW - 0.16,
      rowH - 0.10,
      color,
      color,
      0.025,
      0.10
    );
  }

  const calcY = P ? -2.56 : -1.89;
  const calcNoteY = P ? -3.76 : -2.67;

  function columnFormula(s, color, size = 37) {
    return txt(
      s,
      0, calcY,
      size,
      color,
      FW - 1.05
    );
  }

  let selection = null;
  let tableGlow = null;

  // 10 — Reveal the bakery coefficient table.

  await until(S(10));

  await play(
    fadeOut(tray),
    fadeOut(trayLabel),
    fadeOut(standardStock),
    fadeOut(richStock),
    fadeOut(mixerSlot),
    fadeOut(richConnector),
    fadeOut(mixerConnector),
    fadeOut(vTag),
    fadeOut(wTag),
    fadeOut(currentFormula)
  );

  currentFormula = null;

  await play(
    ...tableParts.map(o => fadeIn(o, 0.65))
  );

  // 11 — Identify the resource rows.

  await until(S(11));

  const resourceOutline = rect(
    left + labelW / 2,
    (top - headH + bottom) / 2,
    labelW - 0.12,
    tableH - headH - 0.12,
    GOLD,
    GOLD,
    0.035,
    0.12
  );

  await play(fadeIn(resourceOutline));

  // 12 — Identify the two product columns.

  await until(S(12));

  await play(fadeOut(resourceOutline));

  await play(
    pulse(xHeader, X),
    pulse(yHeader, Y)
  );

  // 13 — Give the learner time to focus on the table.

  await until(S(13));

  tableGlow = rect(
    0,
    tableY,
    tableW + 0.12,
    tableH + 0.12,
    GOLD,
    GOLD,
    0,
    0.22
  );

  await play(fadeIn(tableGlow, 0.55));

  // 14 — Read down the standard-tray column.

  await until(S(14));

  await play(fadeOut(tableGlow));
  tableGlow = null;

  selection = columnSelection(colX, X);

  await play(fadeIn(selection));

  // 15 — Read the coefficients 1, 0, 1.

  await until(S(15));

  currentFormula = columnFormula(
    '1     0     1',
    X,
    39
  );

  await play(
    fadeIn(currentFormula),
    pulse(xCells, X, 0.80)
  );

  // 16 — Relate these coefficients to the resources used.

  await until(S(16));

  note = txt(
    'Resources used by one standard tray',
    0,
    calcNoteY,
    P ? 23 : 21,
    MUTED,
    FW - 1.15
  );

  await play(
    fadeIn(note),
    pulse(selection, X, 0.80)
  );

  // 17 — Match every coefficient with its row price.

  await until(S(17));

  await play(fadeOut(note));
  note = null;

  const priceOutline = rect(
    rowPriceX,
    (top - headH + bottom) / 2,
    priceW - 0.12,
    tableH - headH - 0.14,
    GOLD,
    GOLD,
    0.045,
    0.10
  );

  await play(
    fadeIn(priceOutline),
    pulse(rowPrices, GOLD, 0.90)
  );

  function termLayout(strings, colors) {
    const terms = strings.map((s, j) =>
      T(s, P ? 32 : 36, colors[j], true)
    );

    let gap = P ? 0.16 : 0.22;
    let widths = terms.map(t => t.getWidth());

    let total =
      widths.reduce((a, b) => a + b, 0) +
      gap * (terms.length - 1);

    const max = FW - 1.20;

    if (total > max) {
      const scale = max / total;

      terms.forEach(t => t.scale(scale));

      gap *= scale;
      widths = terms.map(t => t.getWidth());

      total =
        widths.reduce((a, b) => a + b, 0) +
        gap * (terms.length - 1);
    }

    let cursor = -total / 2;

    terms.forEach((t, j) => {
      t.moveTo(at(cursor + widths[j] / 2, calcY));
      cursor += widths[j] + gap;
    });

    return terms;
  }

  async function animateColumn(cx, coefficients, productColor) {
    const terms = termLayout(
      [
        `${coefficients[0]} × u`,
        '+',
        `${coefficients[1]} × v`,
        '+',
        `${coefficients[2]} × w`
      ],
      [X, MUTED, ORANGE, MUTED, PURPLE]
    );

    const moving = coefficients.map((n, j) =>
      txt(
        String(n),
        cx, rowY(j),
        39, productColor
      )
    );

    await play(
      ...moving.map(t => fadeIn(t, 0.20))
    );

    await play(
      new M.Transform(moving[0], terms[0], {
        pathArc: -0.25,
        runTime: 0.85
      }),
      new M.Transform(moving[1], terms[2], {
        pathArc: -0.15,
        runTime: 0.85
      }),
      new M.Transform(moving[2], terms[4], {
        pathArc: 0.18,
        runTime: 0.85
      }),
      fadeIn(terms[1], 0.65),
      fadeIn(terms[3], 0.65)
    );

    return [
      moving[0],
      terms[1],
      moving[1],
      terms[3],
      moving[2]
    ];
  }

  // 18 — Expand the standard-column calculation.

  await until(S(18));

  await play(fadeOut(currentFormula));
  currentFormula = null;

  let expanded = await animateColumn(
    colX,
    xCoefficients,
    X
  );

  // 19 — Simplify and attach the standard tray's earnings.

  await until(S(19));

  await play(
    ...expanded.map(t => fadeOut(t)),
    fadeOut(priceOutline)
  );

  expanded = [];

  currentFormula = columnFormula(
    'u + w',
    X,
    42
  );

  await play(fadeIn(currentFormula));

  await until(
    S(19) + (E(19) - S(19)) * 0.44
  );

  currentFormula = await replace(
    currentFormula,
    columnFormula('u + w ≥ 3', X, 43)
  );

  // 20 — Connect the result with the earlier scale example.

  await until(S(20));

  note = txt(
    '✓ Same rule as the balance scale',
    0,
    calcNoteY,
    P ? 23 : 21,
    GREEN
  );

  await play(
    fadeIn(note),
    pulse(currentFormula, X, 0.85)
  );

  // ------------------------------------------------------------
  // PART C — YOUR TURN
  // ------------------------------------------------------------

  // 21 — Ask the learner to build the rich-column rule.
  // The answer is not displayed during the exercise.

  await until(S(21));

  await play(
    fadeOut(selection),
    fadeOut(currentFormula),
    fadeOut(note)
  );

  currentFormula = null;
  note = null;

  selection = columnSelection(colY, Y);

  await play(fadeIn(selection));

  // 22 — Seven seconds of quiet independent work.
  // The table remains visible above the task card.

  await until(S(22));

  const turnW = P ? 6.86 : 11.32;
  const turnH = P ? 3.16 : 1.58;
  const turnY = P ? -3.28 : -2.00;

  const ringX = P ? 2.47 : 4.70;
  const ringY = turnY;
  const ringR = P ? 0.57 : 0.48;

  const textLeft = -turnW / 2 + 0.24;
  const textRight = ringX - ringR - 0.25;

  const turnTextX = (textLeft + textRight) / 2;
  const turnTextW = textRight - textLeft;

  const turnCard = group(
    rect(
      0,
      turnY,
      turnW,
      turnH,
      GOLD,
      DARK,
      0.98,
      0.21
    ),
    txt(
      'YOUR TURN',
      turnTextX,
      turnY + (P ? 0.99 : 0.48),
      P ? 31 : 26,
      GOLD,
      turnTextW
    ),
    txt(
      'Read the y column',
      turnTextX,
      turnY + (P ? 0.26 : 0.06),
      P ? 29 : 25,
      Y,
      turnTextW
    ),
    txt(
      'Multiply each number by its price.',
      turnTextX,
      turnY - (P ? 0.39 : 0.31),
      P ? 23 : 20,
      INK,
      turnTextW
    ),
    txt(
      'Then add.',
      turnTextX,
      turnY - (P ? 0.97 : 0.59),
      P ? 23 : 17,
      INK,
      turnTextW
    )
  );

  const ringBackground = new M.Circle({
    radius: ringR + 0.11,
    color: MUTED,
    strokeWidth: 1
  });

  ringBackground.setFill(DARK, 0);
  ringBackground.moveTo(at(ringX, ringY));

  const ringLabel = txt(
    'Think',
    ringX,
    ringY,
    P ? 16 : 15,
    MUTED,
    ringR * 1.45
  );

  const countdown = [];

  for (let j = 0; j < 12; j++) {
    const a = Math.PI / 2 - j * Math.PI * 2 / 12;

    countdown.push(
      dot(
        ringX + ringR * Math.cos(a),
        ringY + ringR * Math.sin(a),
        P ? 0.067 : 0.058,
        GOLD
      )
    );
  }

  await play(
    fadeIn(turnCard, 0.38),
    fadeIn(ringBackground, 0.38),
    fadeIn(ringLabel, 0.38),
    ...countdown.map(d => fadeIn(d, 0.38))
  );

  const pauseDuration = Math.max(0, E(22) - S(22));

  const tickDuration = Math.min(
    0.20,
    pauseDuration / 24
  );

  for (let j = 0; j < countdown.length; j++) {
    const tickEnd =
      S(22) +
      pauseDuration * (j + 1) / countdown.length;

    await until(tickEnd - tickDuration);

    await play(
      fadeOut(countdown[j], tickDuration)
    );
  }

  // ------------------------------------------------------------
  // PART D — CHECK THE RICH COLUMN TOGETHER
  // ------------------------------------------------------------

  // 23 — Reveal the rich-column coefficients.

  await until(S(23));

  await play(
    fadeOut(turnCard),
    fadeOut(ringBackground),
    fadeOut(ringLabel)
  );

  currentFormula = columnFormula(
    '0     1     1',
    Y,
    39
  );

  await play(
    fadeIn(currentFormula),
    pulse(yCells, Y, 0.90)
  );

  // 24 — Work through the multiplication, term by term.

  await until(S(24));

  await play(fadeOut(currentFormula));
  currentFormula = null;

  const richTerms = termLayout(
    [
      '0 × u',
      '+',
      '1 × v',
      '+',
      '1 × w'
    ],
    [X, MUTED, ORANGE, MUTED, PURPLE]
  );

  const richMoving = yCoefficients.map((n, j) =>
    txt(
      String(n),
      colY,
      rowY(j),
      39,
      Y
    )
  );

  const richTermNotes = [
    txt(
      '0 × u = 0',
      0,
      calcNoteY,
      P ? 28 : 23,
      X
    ),
    txt(
      '1 × v = v',
      0,
      calcNoteY,
      P ? 28 : 23,
      ORANGE
    ),
    txt(
      '1 × w = w',
      0,
      calcNoteY,
      P ? 28 : 23,
      PURPLE
    )
  ];

  await play(fadeIn(richMoving[0], 0.15));

  await play(
    new M.Transform(richMoving[0], richTerms[0], {
      pathArc: -0.22,
      runTime: 0.55
    }),
    fadeIn(richTermNotes[0], 0.45)
  );

  await until(
    S(24) + (E(24) - S(24)) * 0.34
  );

  await play(
    fadeOut(richTermNotes[0]),
    fadeIn(richMoving[1], 0.15)
  );

  await play(
    new M.Transform(richMoving[1], richTerms[2], {
      pathArc: -0.12,
      runTime: 0.55
    }),
    fadeIn(richTerms[1], 0.45),
    fadeIn(richTermNotes[1], 0.45)
  );

  await until(
    S(24) + (E(24) - S(24)) * 0.68
  );

  await play(
    fadeOut(richTermNotes[1]),
    fadeIn(richMoving[2], 0.15)
  );

  await play(
    new M.Transform(richMoving[2], richTerms[4], {
      pathArc: 0.15,
      runTime: 0.55
    }),
    fadeIn(richTerms[3], 0.45),
    fadeIn(richTermNotes[2], 0.45)
  );

  expanded = [
    richMoving[0],
    richTerms[1],
    richMoving[1],
    richTerms[3],
    richMoving[2]
  ];

  // 25 — Simplify to v + w and recall the earnings.

  await until(S(25));

  await play(
    ...expanded.map(t => fadeOut(t)),
    fadeOut(richTermNotes[2])
  );

  expanded = [];

  currentFormula = columnFormula(
    'v + w',
    Y,
    43
  );

  await play(fadeIn(currentFormula));

  await until(
    S(25) + (E(25) - S(25)) * 0.48
  );

  note = txt(
    'Rich tray earns 2 coins',
    0,
    calcNoteY,
    P ? 25 : 23,
    GOLD
  );

  await play(fadeIn(note));

  // 26 — Complete the second dual constraint.

  await until(S(26));

  await play(
    fadeOut(currentFormula),
    fadeOut(note)
  );

  currentFormula = columnFormula(
    'v + w ≥ 2',
    Y,
    43
  );

  note = txt(
    '✓ Same rule as before',
    0,
    calcNoteY,
    P ? 25 : 22,
    GREEN
  );

  await play(
    fadeIn(currentFormula),
    fadeIn(note)
  );

  // ------------------------------------------------------------
  // PART E — THE KEY RULE
  // ------------------------------------------------------------

  // 27 — Read down a product column to build a dual constraint.

  await until(S(27));

  await play(
    fadeOut(selection),
    fadeOut(currentFormula),
    fadeOut(note)
  );

  selection = null;
  currentFormula = null;
  note = null;

  const selectX = columnSelection(colX, X);
  const selectY = columnSelection(colY, Y);

  let directionNote = columnFormula(
    'Read DOWN each product column',
    GREEN,
    P ? 30 : 31
  );

  await play(
    fadeIn(selectX),
    fadeIn(selectY),
    fadeIn(directionNote)
  );

  // 28 — One product column gives one rule.

  await until(S(28));

  directionNote = await replace(
    directionNote,
    columnFormula(
      'One column → one rule',
      GREEN,
      35
    )
  );

  await play(
    pulse(selectX, X, 0.80),
    pulse(selectY, Y, 0.80)
  );

  // 29 — Warn against reading horizontally across a resource row.

  await until(S(29));

  await play(
    fadeOut(selectX),
    fadeOut(selectY),
    fadeOut(directionNote)
  );

  directionNote = null;

  const warningRow = rowSelection(1, RED);

  const warningArrowY =
    rowY(1) - rowH * 0.29;

  const warningArrow = arrow(
    colX - colW * 0.34,
    warningArrowY,
    colY + colW * 0.17,
    warningArrowY,
    RED,
    0.14
  );

  const crossX = right - 0.30;
  const crossY = rowY(1) + rowH * 0.27;

  const warningCross = group(
    line(
      crossX - 0.11, crossY - 0.11,
      crossX + 0.11, crossY + 0.11,
      RED, 3
    ),
    line(
      crossX - 0.11, crossY + 0.11,
      crossX + 0.11, crossY - 0.11,
      RED, 3
    )
  );

  const warningNote = columnFormula(
    'A row belongs to a resource',
    RED,
    P ? 28 : 30
  );

  await play(
    fadeIn(warningRow),
    fadeIn(warningArrow),
    fadeIn(warningCross),
    fadeIn(warningNote)
  );

  // 30 — Recap the two completed dual constraints.
  // The coefficient table is removed before the final cards appear.

  await until(S(30));

  await play(
    fadeOut(warningRow),
    fadeOut(warningArrow),
    fadeOut(warningCross),
    fadeOut(warningNote),
    ...tableParts.map(o => fadeOut(o))
  );

  function ruleCard(cx, cy, color, name, equation) {
    const w = P ? 6.55 : 5.50;
    const h = P ? 3.10 : 3.45;

    return group(
      rect(
        cx, cy,
        w, h,
        color, CARD, 0.97,
        0.24
      ),
      rect(
        cx,
        cy + h / 2 - 0.15,
        w - 0.42,
        0.055,
        color,
        color,
        0.90,
        0.02
      ),
      txt(
        name,
        cx,
        cy + h * 0.27,
        P ? 27 : 25,
        color,
        w - 0.50
      ),
      txt(
        equation,
        cx,
        cy - 0.04,
        P ? 46 : 44,
        color,
        w - 0.65
      ),
      txt(
        'Dual constraint',
        cx,
        cy - h * 0.32,
        20,
        MUTED,
        w - 0.50
      )
    );
  }

  const ruleX = ruleCard(
    P ? 0 : -2.93,
    P ? 2.75 : 0.34,
    X,
    'x · Standard tray',
    'u + w ≥ 3'
  );

  const ruleY = ruleCard(
    P ? 0 : 2.93,
    P ? -0.76 : 0.34,
    Y,
    'y · Rich tray',
    'v + w ≥ 2'
  );

  const finalNoteY = P ? -3.30 : -2.15;

  let finalNote = txt(
    'One product column → one dual constraint',
    0,
    finalNoteY,
    P ? 28 : 26,
    GREEN,
    FW - 1.15
  );

  await play(
    new M.LaggedStart(
      [
        fadeIn(ruleX),
        fadeIn(ruleY),
        fadeIn(finalNote)
      ],
      { lagRatio: 0.15, runTime: 1.0 }
    )
  );

  // 31 — Lead into the buyer's minimization objective.

  await until(S(31));

  await play(fadeOut(finalNote));

  finalNote = group(
    txt(
      'Next: the cheapest offer',
      0,
      finalNoteY + (P ? 0.20 : 0.12),
      P ? 31 : 28,
      GOLD,
      FW - 1.10
    ),
    txt(
      'Obey both rules',
      0,
      finalNoteY - (P ? 0.52 : 0.48),
      P ? 24 : 21,
      INK
    )
  );

  await play(fadeIn(finalNote));

  await until(
    S(31) + (E(31) - S(31)) * 0.45
  );

  await play(
    pulse(ruleX, X, 0.80),
    pulse(ruleY, Y, 0.80)
  );

  // Leave the stage empty for Step 04.

  await until(
    Math.max(S(31), E(31) - 0.45)
  );

  await play(
    fadeOut(ruleX, 0.40),
    fadeOut(ruleY, 0.40),
    fadeOut(finalNote, 0.40)
  );
}
