// STEP 04
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const { cyan, pink, violet, amber, ink, card } = C;

  const orange = "#f6a354";
  const teal = "#54e4c1";
  const red = "#ff7085";
  const muted = "#aeb9d4";
  const PANEL = "#111a30";

  const point = (x, y) => [x, y, 0];
  const group = (...parts) => new M.VGroup(...parts);
  const live = new Set();

  const enter = (m, runTime = 0.5) => {
    live.add(m);
    return new M.FadeIn(m, { runTime });
  };

  const leave = (m, runTime = 0.4) => {
    live.delete(m);
    return new M.FadeOut(m, { runTime });
  };

  const pulse = (m, color, runTime = 0.8) =>
    new M.Indicate(m, {
      color,
      scaleFactor: 1.06,
      runTime
    });

  async function clear(...objects) {
    const visible = objects.filter(m => m && live.has(m));
    if (visible.length) {
      await play(...visible.map(m => leave(m)));
    }
  }

  function text(value, at, size, color, maxWidth, mono = false) {
    const label = T(value, size, color, mono, true);
    if (label.getWidth() > maxWidth) {
      label.scale(maxWidth / label.getWidth());
    }
    return label.moveTo(at);
  }

  function tag(value, at, color, maxWidth = 1.6, size = 20) {
    const label = pill(value, color, size);
    if (label.getWidth() > maxWidth) {
      label.scale(maxWidth / label.getWidth());
    }
    return label.moveTo(at);
  }

  function box(w, h, at, color, fillOpacity = 0.97, strokeWidth = 2.5) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.16,
      color,
      strokeWidth
    });

    r.setFill(PANEL, fillOpacity);
    return r.moveTo(at);
  }

  function ring(w, h, at, color) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.18,
      color,
      strokeWidth: 4
    });

    r.setFill(PANEL, 0);
    return r.moveTo(at);
  }

  function glow(at, color = amber, radius = 0.11) {
    const dot = (r, opacity) => {
      const d = new M.Dot({
        point: at,
        radius: r,
        color
      });
      d.setStrokeWidth(0);
      d.setFill(color, opacity);
      return d;
    };

    return group(
      dot(radius * 2.5, 0.13),
      dot(radius * 1.65, 0.28),
      dot(radius, 1)
    );
  }

  function arrow(a, b, color, tipLength = 0.18, strokeWidth = 3) {
    return new M.Arrow({
      start: a,
      end: b,
      color,
      strokeWidth,
      buff: 0,
      tipLength
    });
  }

  let note = null;
  let noteX = P ? 0 : 4.38;
  let noteY = P ? -4.55 : -1.72;
  let noteW = P ? 6.55 : 4.12;

  async function explain(value, color, detail = null, extra = []) {
    const animations = [];

    if (note) {
      animations.push(leave(note));
      note = null;
    }

    if (value) {
      const h = detail ? 1.32 : 0.86;

      const frame = new M.RoundedRectangle({
        width: noteW,
        height: h,
        cornerRadius: 0.17,
        color,
        strokeWidth: 2
      });

      frame.setFill(card, 0.97);
      frame.moveTo(point(noteX, noteY));

      const headline = text(
        value,
        point(noteX, noteY + (detail ? 0.24 : 0)),
        32,
        color,
        noteW - 0.44
      );

      note = detail
        ? group(
            frame,
            headline,
            text(
              detail,
              point(noteX, noteY - 0.28),
              23,
              ink,
              noteW - 0.48
            )
          )
        : group(frame, headline);

      animations.push(enter(note));
    }

    animations.push(...extra);

    if (animations.length) {
      await play(...animations);
    }
  }

  async function finish(last) {
    await until(Math.max(S(last), E(last) - 0.65));

    const all = [...live];

    live.clear();
    note = null;

    if (all.length) {
      await play(
        ...all.map(m => new M.FadeOut(m, { runTime: 0.55 }))
      );
    }
  }

  // ------------------------------------------------------------
  // 0-8: Cycling -- a changing tableau, an unchanged plan.
  // The three tableau cards are schematic, not an actual cycle
  // of the bakery's simplex problem.
  // ------------------------------------------------------------

  const CX = P ? 0 : -2.27;
  const CY = P ? 1.9 : 0.1;

  const tri = P
    ? [
        [0, 3.75],
        [2.05, 0.55],
        [-2.05, 0.55]
      ]
    : [
        [CX, 1.62],
        [CX + 2.38, -1.35],
        [CX - 2.38, -1.35]
      ];

  const tableW = P ? 2.65 : 2.65;
  const tableH = 1.42;

  function miniTable(k) {
    const [x, y] = tri[k];
    const name = "ABC"[k];

    const frame = box(
      tableW,
      tableH,
      point(x, y),
      cyan
    );

    const heading = text(
      `Tableau ${name}`,
      point(x, y + 0.43),
      28,
      cyan,
      tableW - 0.25
    );

    const basis = text(
      `Basis ${name}`,
      point(x, y + 0.01),
      21,
      ink,
      tableW - 0.3
    );

    const cells = [];

    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 4; col++) {
        const highlighted = col === (k + row) % 4;

        const cell = new M.RoundedRectangle({
          width: 0.41,
          height: 0.115,
          cornerRadius: 0.035,
          color: highlighted ? violet : muted,
          strokeWidth: 0
        });

        cell.setFill(
          highlighted ? violet : muted,
          highlighted ? 0.9 : 0.2
        );

        cell.moveTo(
          point(
            x - 0.76 + col * 0.51,
            y - 0.32 - row * 0.19
          )
        );

        cells.push(cell);
      }
    }

    return group(frame, heading, basis, ...cells);
  }

  const tables = [0, 1, 2].map(miniTable);

  function edgeArrow(a, b) {
    const [x0, y0] = tri[a];
    const [x1, y1] = tri[b];

    const dx = x1 - x0;
    const dy = y1 - y0;
    const distance = Math.hypot(dx, dy);

    const ux = dx / distance;
    const uy = dy / distance;

    const clearance = Math.min(
      (tableW / 2 + 0.16) / Math.max(Math.abs(ux), 1e-6),
      (tableH / 2 + 0.16) / Math.max(Math.abs(uy), 1e-6)
    );

    return arrow(
      point(x0 + ux * clearance, y0 + uy * clearance),
      point(x1 - ux * clearance, y1 - uy * clearance),
      red,
      0.23,
      3.5
    );
  }

  const arrows = [
    edgeArrow(0, 1),
    edgeArrow(1, 2),
    edgeArrow(2, 0)
  ];

  const markerAt = k =>
    glow(
      point(tri[k][0], tri[k][1] - 0.97),
      amber,
      0.105
    );

  const marker = markerAt(0);

  const loopLabel = text(
    "CYCLING",
    point(CX, CY),
    31,
    red,
    P ? 2.15 : 2.2
  );

  // Small bakery graph.
  // The point stays at (4, 0) throughout the schematic loop.

  const GX = P ? 0 : 4.38;
  const GY = P ? -2.1 : 0.88;
  const GW = P ? 5.5 : 4.12;
  const GH = 2.65;

  const graphScaleX = P ? 0.76 : 0.53;
  const graphScaleY = 0.38;

  const OX = GX - (P ? 1.83 : 1.42);
  const OY = GY - 0.67;

  const gp = (x, y) =>
    point(
      OX + x * graphScaleX,
      OY + y * graphScaleY
    );

  const graphFrame = box(
    GW,
    GH,
    point(GX, GY),
    violet,
    0.97,
    2
  );

  const graphTitle = text(
    "Bakery plan",
    point(GX, GY + 1.02),
    26,
    ink,
    GW - 0.4
  );

  const xAxis = arrow(
    gp(0, 0),
    gp(4.8, 0),
    cyan,
    0.14,
    2.2
  );

  const yAxis = arrow(
    gp(0, 0),
    gp(0, 3.7),
    pink,
    0.14,
    2.2
  );

  const xAxisLabel = text(
    "x",
    point(OX + 4.8 * graphScaleX + 0.14, OY + 0.2),
    21,
    cyan,
    0.3
  );

  const yAxisLabel = text(
    "y",
    point(OX - 0.2, OY + 3.7 * graphScaleY),
    21,
    pink,
    0.3
  );

  const topBoundary = arrow(
    gp(0, 3),
    gp(1, 3),
    teal,
    0.015,
    2.8
  );

  const mixerBoundary = arrow(
    gp(1, 3),
    gp(4, 0),
    teal,
    0.015,
    2.8
  );

  const standardBoundary = arrow(
    gp(4, 0),
    gp(4, 3),
    cyan,
    0.015,
    1.4
  );

  const originLabel = text(
    "0",
    point(OX - 0.12, OY - 0.25),
    16,
    muted,
    0.25
  );

  const pointLabel = text(
    "(4, 0)",
    point(
      OX + 4 * graphScaleX,
      OY - 0.31
    ),
    22,
    amber,
    1.2
  );

  const bakeryGraph = group(
    graphFrame,
    graphTitle,
    xAxis,
    yAxis,
    xAxisLabel,
    yAxisLabel,
    topBoundary,
    mixerBoundary,
    standardBoundary,
    originLabel,
    pointLabel
  );

  const bakeryPoint = glow(gp(4, 0), cyan, 0.085);

  // 0: Why worry about repeated pivots?

  await until(S(0));
  await play(
    enter(tables[0]),
    enter(marker)
  );

  await explain(
    "Repeated pivots",
    amber,
    "Can the method get stuck?"
  );

  // 1: The same basic variables return.

  await until(S(1));
  await play(
    enter(tables[1]),
    enter(tables[2]),
    enter(arrows[0]),
    enter(arrows[1]),
    enter(arrows[2])
  );

  await explain(
    "The same choices",
    red,
    "The same basis returns"
  );

  // 2: Name cycling.

  await until(S(2));
  await explain(
    "Cycling",
    red,
    "A repeating sequence",
    [enter(loopLabel)]
  );

  // 3: Follow the glowing marker around the cards.

  await until(S(3));
  await play(
    enter(bakeryGraph),
    enter(bakeryPoint)
  );

  await play(
    new M.Transform(marker, markerAt(1), {
      runTime: 0.85
    }),
    pulse(tables[1], amber)
  );

  await play(
    new M.Transform(marker, markerAt(2), {
      runTime: 0.85
    }),
    pulse(tables[2], amber)
  );

  // 4: Return to the first tableau.

  await until(S(4));
  await play(
    new M.Transform(marker, markerAt(0), {
      runTime: 0.95
    }),
    pulse(tables[0], amber)
  );

  await explain(
    "Back to Tableau A",
    red,
    "The sequence repeats"
  );

  // 5: Different tableau, same bakery point.

  await until(S(5));
  await play(
    new M.Transform(marker, markerAt(1), {
      runTime: 0.7
    })
  );

  await play(
    new M.Transform(marker, markerAt(2), {
      runTime: 0.7
    })
  );

  await play(
    pulse(bakeryPoint, cyan)
  );

  await explain(
    "Tableau changes",
    cyan,
    "Production point stays fixed"
  );

  // 6: A cycle could continue without progress.

  await until(S(6));
  await play(
    new M.Transform(marker, markerAt(0), {
      runTime: 0.65
    })
  );

  await play(
    new M.LaggedStart(
      arrows.map(a => pulse(a, red)),
      {
        lagRatio: 0.3,
        runTime: 1.7
      }
    )
  );

  await explain(
    "No new plan",
    red,
    "The loop could continue"
  );

  // 7: Cycling is rare, but must be prevented.

  await until(S(7));
  await explain(
    "Rare, but possible",
    amber,
    "A computer needs protection",
    [pulse(loopLabel, red)]
  );

  // 8: Introduce the need for a preventive rule.

  await until(S(8));
  await explain(
    "We need a rule",
    teal,
    "Prevent the repeated cycle"
  );

  // ------------------------------------------------------------
  // 9-14: Bland's rule and permanent variable numbers.
  // ------------------------------------------------------------

  const names = [
    ["x", "Standard", "trays", cyan],
    ["y", "Rich", "trays", pink],
    ["s1", "Standard", "slack", violet],
    ["s2", "Rich", "slack", violet],
    ["s3", "Mixer", "slack", violet]
  ];

  const colX = k =>
    P ? -2.0 + k : -4.15 + k * 1.2;

  const basicX = P ? -3.12 : -5.57;
  const rhsX = P ? 3.02 : 1.77;

  const headerY = P ? 3.0 : 1.44;
  const cw = P ? 0.91 : 1.08;
  const ch = P ? 1.17 : 1.02;
  const badgeY = headerY + ch / 2 + 0.36;

  const cards = names.map(
    ([sym, label1, label2, color], k) => {
      const x = colX(k);

      return group(
        box(cw, ch, point(x, headerY), color),
        text(
          sym,
          point(x, headerY + 0.25),
          35,
          color,
          cw - 0.16
        ),
        text(
          label1,
          point(x, headerY - 0.12),
          16,
          muted,
          cw - 0.12
        ),
        text(
          label2,
          point(x, headerY - 0.34),
          16,
          muted,
          cw - 0.12
        )
      );
    }
  );

  const badges = names.map((_, k) =>
    tag(
      String(k + 1),
      point(colX(k), badgeY),
      amber,
      0.7,
      23
    )
  );

  // 9: Introduce Bland's rule.

  await until(S(9));
  await clear(
    ...tables,
    ...arrows,
    marker,
    loopLabel,
    bakeryGraph,
    bakeryPoint
  );

  noteX = P ? 0 : 4.38;
  noteY = P ? -4.55 : 0.05;

  await explain(
    "Bland's rule",
    teal,
    "Robert Bland"
  );

  // 10: Give each variable a permanent number.

  await until(S(10));
  await explain(
    "A fixed number",
    amber,
    "For every variable"
  );

  // 11: x is 1, y is 2.

  await until(S(11));
  await play(
    enter(cards[0]),
    enter(badges[0])
  );

  await play(
    enter(cards[1]),
    enter(badges[1])
  );

  await explain(
    "Production variables",
    cyan,
    "x = 1,   y = 2"
  );

  // 12: Number the three slack variables.

  await until(S(12));
  await play(
    enter(cards[2], 0.35),
    enter(badges[2], 0.35)
  );

  await play(
    enter(cards[3], 0.35),
    enter(badges[3], 0.35)
  );

  await play(
    enter(cards[4], 0.35),
    enter(badges[4], 0.35)
  );

  await explain(
    "Slack variables",
    violet,
    "s1 = 3,   s2 = 4,   s3 = 5"
  );

  // 13: Read the five permanent badges.

  await until(S(13));
  await play(
    new M.LaggedStart(
      badges.map(b => pulse(b, amber, 0.65)),
      {
        lagRatio: 0.3,
        runTime: 2
      }
    )
  );

  // 14: The numbers remain attached to their variables.

  await until(S(14));
  await explain(
    "Numbers never change",
    amber,
    "Even when tableau rows change",
    [pulse(badges[2], amber)]
  );

  // ------------------------------------------------------------
  // 15-20: Starting tableau and the entering variable.
  //
  // x  + s1           = 4
  // y       + s2      = 3
  // x + y        + s3 = 4
  //
  // Gain convention: +3 for x, +2 for y.
  // ------------------------------------------------------------

  const rowY = P
    ? [1.85, 0.83, -0.19, -1.28]
    : [0.53, -0.08, -0.69, -1.36];

  const tableX = P ? 0 : -2.23;
  const fullW = P ? 7.22 : 8.36;
  const rowH = P ? 0.79 : 0.53;

  const initialRows = [
    {
      name: "s1",
      values: [1, 0, 1, 0, 0],
      rhs: 4
    },
    {
      name: "s2",
      values: [0, 1, 0, 1, 0],
      rhs: 3
    },
    {
      name: "s3",
      values: [1, 1, 0, 0, 1],
      rhs: 4
    }
  ];

  const basicHeader = text(
    "Basic",
    point(basicX, headerY),
    23,
    muted,
    P ? 0.77 : 1.0
  );

  const rhsHeader = text(
    "Value",
    point(rhsX, headerY),
    23,
    muted,
    0.92
  );

  const rowFrames = initialRows.map((row, j) =>
    box(
      fullW,
      rowH,
      point(tableX, rowY[j]),
      "#34435e",
      0.83,
      1.2
    )
  );

  const basicLabels = initialRows.map((row, j) =>
    text(
      row.name,
      point(basicX, rowY[j]),
      29,
      violet,
      0.77
    )
  );

  const matrixCells = initialRows.map((row, j) =>
    row.values.map((value, k) =>
      text(
        String(value),
        point(colX(k), rowY[j]),
        27,
        value === 0 ? muted : ink,
        0.67,
        true
      )
    )
  );

  const rhsCells = initialRows.map((row, j) =>
    text(
      String(row.rhs),
      point(rhsX, rowY[j]),
      29,
      ink,
      0.74,
      true
    )
  );

  const tableauRows = initialRows.map((row, j) =>
    group(
      rowFrames[j],
      basicLabels[j],
      ...matrixCells[j],
      rhsCells[j]
    )
  );

  const gainFrame = box(
    fullW,
    rowH,
    point(tableX, rowY[3]),
    teal,
    0.93,
    1.8
  );

  const gainLabel = text(
    "Gain",
    point(basicX, rowY[3]),
    24,
    teal,
    0.82
  );

  const zeroGains = [2, 3, 4].map(k =>
    text(
      "0",
      point(colX(k), rowY[3]),
      26,
      muted,
      0.6,
      true
    )
  );

  const profitZero = text(
    "0",
    point(rhsX, rowY[3]),
    27,
    ink,
    0.65,
    true
  );

  const profitRow = group(
    gainFrame,
    gainLabel,
    ...zeroGains,
    profitZero
  );

  const gains = [
    tag(
      "+3",
      point(colX(0), rowY[3]),
      cyan,
      P ? 0.85 : 0.94,
      24
    ),
    tag(
      "+2",
      point(colX(1), rowY[3]),
      pink,
      P ? 0.85 : 0.94,
      24
    )
  ];

  const enterRing = ring(
    cw + 0.11,
    ch + 0.13,
    point(colX(0), headerY),
    teal
  );

  const numberRing = ring(
    0.86,
    0.63,
    point(colX(0), badgeY),
    amber
  );

  // 15: Restore the starting tableau with mixer capacity 4.

  await until(S(15));
  await play(
    enter(basicHeader),
    enter(rhsHeader),
    ...tableauRows.map(r => enter(r)),
    enter(profitRow)
  );

  await explain(
    "Starting tableau",
    cyan,
    "Mixer capacity = 4"
  );

  // 16: Reveal the two positive gains.

  await until(S(16));
  await play(
    enter(gains[0]),
    enter(gains[1])
  );

  await explain(
    "Positive gains",
    teal,
    "x: +3     y: +2"
  );

  // 17: Both variables are eligible to enter.

  await until(S(17));
  await play(
    pulse(gains[0], cyan),
    pulse(gains[1], pink)
  );

  await explain(
    "Both can enter",
    teal,
    "Both gains are positive"
  );

  // 18: Compare permanent numbers, not gains.

  await until(S(18));
  await explain(
    "Smallest number first",
    amber,
    "Compare eligible variables",
    [
      pulse(badges[0], amber),
      pulse(badges[1], amber)
    ]
  );

  // 19: Badge 1 is smaller. x enters.

  await until(S(19));
  await play(
    enter(numberRing),
    enter(enterRing),
    pulse(badges[0], amber)
  );

  await explain(
    "x enters",
    cyan,
    "1 < 2"
  );

  // 20: The gain's magnitude is not the selection rule.

  await until(S(20));
  await explain(
    "Not the larger gain",
    amber,
    "Only its fixed number counts",
    [pulse(numberRing, amber)]
  );

  // ------------------------------------------------------------
  // 21-26: Ratio test and Bland's leaving-variable rule.
  // ------------------------------------------------------------

  const xColumnTop = rowY[0] + rowH / 2 + 0.055;
  const xColumnBottom = rowY[2] - rowH / 2 - 0.055;

  const xColumnRing = ring(
    P ? 0.77 : 0.9,
    xColumnTop - xColumnBottom,
    point(
      colX(0),
      (xColumnTop + xColumnBottom) / 2
    ),
    cyan
  );

  const ratioW = P ? 3.36 : 3.89;
  const ratioH = P ? 1.42 : 1.02;

  const ratioY = P ? -2.77 : -2.36;
  const ratioX = P ? [-1.83, 1.83] : [-4.42, -0.04];

  function ratioCard(label, equation, x, y) {
    return group(
      box(
        ratioW,
        ratioH,
        point(x, y),
        violet
      ),
      text(
        label,
        point(x, y + (P ? 0.36 : 0.23)),
        22,
        violet,
        ratioW - 0.3
      ),
      text(
        equation,
        point(x, y - (P ? 0.22 : 0.2)),
        31,
        ink,
        ratioW - 0.3,
        true
      )
    );
  }

  const ratios = [
    ratioCard(
      "Standard dough",
      "4 ÷ 1 = 4",
      ratioX[0],
      ratioY
    ),
    ratioCard(
      "Mixer",
      "4 ÷ 1 = 4",
      ratioX[1],
      ratioY
    )
  ];

  const ratioWinner = ring(
    ratioW + 0.13,
    ratioH + 0.12,
    point(ratioX[0], ratioY),
    orange
  );

  const leavingRowRing = ring(
    fullW + 0.1,
    rowH + 0.1,
    point(tableX, rowY[0]),
    orange
  );

  const slackNumberRing = ring(
    0.86,
    0.63,
    point(colX(2), badgeY),
    amber
  );

  // 21: Apply the usual ratio test to the entering column.

  await until(S(21));
  await play(
    leave(numberRing),
    enter(xColumnRing)
  );

  await explain(
    "Ratio test",
    violet,
    "Value ÷ positive x entry"
  );

  // 22: Both valid ratios equal 4.

  await until(S(22));
  await play(
    enter(ratios[0]),
    pulse(tableauRows[0], violet)
  );

  await play(
    enter(ratios[1]),
    pulse(tableauRows[2], violet)
  );

  await explain(
    "A tie at 4",
    orange,
    "Two equal smallest ratios"
  );

  // 23: Compare the fixed numbers of the tied basic variables.

  await until(S(23));
  await play(
    leave(xColumnRing),
    pulse(badges[2], amber),
    pulse(badges[4], amber)
  );

  await explain(
    "Compare basic variables",
    amber,
    "s1 and s3"
  );

  // 24: Standard dough slack is 3, mixer slack is 5.

  await until(S(24));
  await play(
    pulse(badges[2], amber),
    pulse(tableauRows[0], violet)
  );

  await play(
    pulse(badges[4], amber),
    pulse(tableauRows[2], violet)
  );

  await explain(
    "Compare 3 and 5",
    amber,
    "Standard slack and mixer slack"
  );

  // 25: The lower-numbered basic variable leaves.

  await until(S(25));
  await play(
    enter(slackNumberRing),
    enter(leavingRowRing),
    enter(ratioWinner)
  );

  await explain(
    "3 < 5",
    orange,
    "Standard dough slack leaves"
  );

  // 26: Confirm the same pivot choice as earlier.

  await until(S(26));
  await explain(
    "Our earlier choice",
    teal,
    "x enters, s1 leaves",
    [
      pulse(enterRing, teal),
      pulse(leavingRowRing, orange)
    ]
  );

  // ------------------------------------------------------------
  // 27-33: Summarize Bland's rule in two clear parts.
  // The print-shop example belongs to the following step.
  // ------------------------------------------------------------

  const ruleX = P ? 0 : -2.22;
  const ruleW = P ? 6.95 : 8.35;
  const ruleH = P ? 2.05 : 1.57;

  const ruleEnterY = P ? 2.4 : 1.13;
  const ruleLeaveY = P ? -0.32 : -0.88;

  const ruleTitle = text(
    "BLAND'S RULE",
    point(ruleX, P ? 4.17 : 2.51),
    37,
    amber,
    ruleW - 0.3
  );

  function ruleCard(y, heading, line1, line2, color) {
    return group(
      box(
        ruleW,
        ruleH,
        point(ruleX, y),
        color
      ),
      text(
        heading,
        point(ruleX, y + ruleH * 0.29),
        34,
        color,
        ruleW - 0.5
      ),
      text(
        line1,
        point(ruleX, y - 0.02),
        28,
        ink,
        ruleW - 0.55
      ),
      text(
        line2,
        point(ruleX, y - ruleH * 0.29),
        26,
        muted,
        ruleW - 0.55
      )
    );
  }

  const enterRule = ruleCard(
    ruleEnterY,
    "1. ENTER",
    "Lowest-numbered variable",
    "with a positive gain",
    teal
  );

  const leaveRule = ruleCard(
    ruleLeaveY,
    "2. LEAVE",
    "Lowest-numbered basic variable",
    "among tied smallest ratios",
    orange
  );

  const orderY = P ? -2.35 : -2.29;

  const orderSpacing = P ? 0.92 : 0.88;

  const orderBadges = [1, 2, 3, 4, 5].map((number, k) =>
    tag(
      String(number),
      point(
        ruleX + (k - 2) * orderSpacing,
        orderY
      ),
      amber,
      0.68,
      23
    )
  );

  // 27: Introduce the two-part summary.

  await until(S(27));
  await clear(
    ...cards,
    ...badges,
    basicHeader,
    rhsHeader,
    ...tableauRows,
    profitRow,
    ...gains,
    ...ratios,
    enterRing,
    slackNumberRing,
    leavingRowRing,
    ratioWinner,
    xColumnRing
  );

  await explain(
    "Two simple choices",
    amber,
    "Entering and leaving",
    [enter(ruleTitle)]
  );

  // 28: Entering-variable rule.

  await until(S(28));
  await play(
    enter(enterRule)
  );

  await explain(
    "To enter",
    teal,
    "Positive gain, smallest number"
  );

  // 29: Leaving-variable rule.

  await until(S(29));
  await play(
    enter(leaveRule)
  );

  await explain(
    "To leave",
    orange,
    "Smallest number among tied rows"
  );

  // 30: Repeat the rule in plain words.

  await until(S(30));
  await play(
    ...orderBadges.map(b => enter(b, 0.4))
  );

  await explain(
    "Smallest eligible number",
    amber,
    "The same rule every time"
  );

  // 31: Explain the purpose of the fixed order.

  await until(S(31));
  await play(
    new M.LaggedStart(
      orderBadges.map(b => pulse(b, amber, 0.6)),
      {
        lagRatio: 0.24,
        runTime: 1.7
      }
    )
  );

  await explain(
    "Cycling prevented",
    teal,
    "A consistent pivot rule"
  );

  // 32: Reinforce the key distinction.

  await until(S(32));
  await explain(
    "Fixed number first",
    amber,
    "Not the size of the gain",
    [
      pulse(enterRule, teal),
      pulse(leaveRule, orange)
    ]
  );

  // 33: Lead into the next bakery case without revealing it.

  await until(S(33));
  await explain(
    "Next: another bakery case",
    cyan,
    "Then we visit a print shop"
  );

  await finish(33);
}
