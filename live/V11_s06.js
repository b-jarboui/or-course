// STEP 06
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const CYAN  = C.cyan;
  const PINK  = C.pink || "#F472B6";
  const GOLD  = C.amber;
  const GREEN = C.green;
  const SLACK = C.violet;
  const INK   = C.ink;
  const MUTED = C.muted;

  const W = Math.min(FW - (P ? 0.85 : 2.0), P ? 7.15 : 11.9);
  const CW = W / 7;
  const X = i => (i - 3) * CW;

  const NOTE_Y = P ? 4.55 : 2.38;
  const HEAD_Y = P ? 3.25 : 1.53;
  const ROW1_Y = P ? 2.00 : 0.64;
  const ROW2_Y = P ? 0.70 : -0.25;
  const ROW3_Y = P ? -0.60 : -1.14;

  const MIX_Y = P ? 2.00 : 0.70;
  const PIV_Y = P ? 0.65 : -0.12;
  const SEP_Y = P ? -0.12 : -0.60;
  const RES_Y = P ? -1.04 : -1.20;
  const CALC_Y = P ? -3.05 : -2.20;

  const HEAD_SIZE = P ? 24 : 26;
  const NUM_SIZE = P ? 36 : 39;

  const cols = ["Basic", "x", "y", "s₁", "s₂", "s₃", "RHS"];

  const colColors = [
    MUTED, CYAN, PINK, SLACK, SLACK, SLACK, GOLD
  ];

  const before = [
    { name: "x",  color: CYAN,  values: [1, 0, 1, 0, 0, 4] },
    { name: "s₂", color: SLACK, values: [0, 1, 0, 1, 0, 3] },
    { name: "s₃", color: SLACK, values: [1, 1, 0, 0, 1, 5] }
  ];

  const after = [
    { name: "x",  color: CYAN,  values: [1, 0, 1, 0, 0, 4] },
    { name: "s₂", color: SLACK, values: [0, 1, 0, 1, 0, 3] },
    { name: "s₃", color: SLACK, values: [0, 1, -1, 0, 1, 1] }
  ];

  const mixer = [1, 1, 0, 0, 1, 5];
  const pivot = [1, 0, 1, 0, 0, 4];
  const result = [0, 1, -1, 0, 1, 1];

  const format = v => String(v).replace("-", "−");

  const live = new Set();

  // --------------------------------------------------------
  // Drawing helpers
  // --------------------------------------------------------

  function txt(s, size, color, x, y, maxW = W - 0.4) {
    const t = T(String(s), size, color, true);

    if (t.getWidth() > maxW) {
      t.scale(maxW / t.getWidth());
    }

    t.moveTo([x, y, 0]);
    return t;
  }

  function rect(x, y, w, h, color, opacity = 0, stroke = 2) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.13,
      color,
      strokeWidth: stroke
    });

    r.setFill(color, opacity);
    r.moveTo([x, y, 0]);

    return r;
  }

  function line(x1, y1, x2, y2, color = MUTED, stroke = 1.4) {
    return new M.Line({
      start: [x1, y1, 0],
      end: [x2, y2, 0],
      color,
      strokeWidth: stroke
    });
  }

  async function add(...objects) {
    const fresh = objects.filter(Boolean).filter(o => !live.has(o));

    if (!fresh.length) return;

    fresh.forEach(o => live.add(o));

    await play(
      ...fresh.map(o => new M.FadeIn(o, { runTime: 0.5 }))
    );
  }

  async function remove(...objects) {
    const visible = objects.filter(Boolean).filter(o => live.has(o));

    if (!visible.length) return;

    await play(
      ...visible.map(o => new M.FadeOut(o, { runTime: 0.28 }))
    );

    visible.forEach(o => live.delete(o));
  }

  let noteNow = null;
  let calcNow = null;
  let focusNow = null;

  async function note(s, color = MUTED) {
    const next = pill(s, color, P ? 20 : 23);

    if (next.getWidth() > W - 0.2) {
      next.scale((W - 0.2) / next.getWidth());
    }

    next.moveTo([0, NOTE_Y, 0]);

    await remove(noteNow);
    noteNow = next;
    await add(noteNow);
  }

  // Build expressions from separate coloured symbols.
  function expression(parts, size, y, maxW = W - 0.5) {
    const items = parts.map(([s, color]) =>
      T(String(s), size, color, true)
    );

    const gap = P ? 0.09 : 0.13;

    const natural =
      items.reduce((sum, t) => sum + t.getWidth(), 0) +
      gap * (items.length - 1);

    const factor = Math.min(1, maxW / natural);

    items.forEach(t => {
      if (factor < 1) t.scale(factor);
    });

    const spacing = gap * factor;

    const actual =
      items.reduce((sum, t) => sum + t.getWidth(), 0) +
      spacing * (items.length - 1);

    let left = -actual / 2;

    items.forEach(t => {
      t.moveTo([left + t.getWidth() / 2, y, 0]);
      left += t.getWidth() + spacing;
    });

    return new M.VGroup(...items);
  }

  async function calculation(parts, subtitle, accent = CYAN, y = CALC_Y) {
    const width = Math.min(W - 0.45, P ? 6.65 : 8.5);
    const height = P ? 1.85 : 1.12;

    const back = rect(
      0, y, width, height,
      accent, 0.055, 1.5
    );

    const formula = expression(
      parts,
      P ? 34 : 35,
      y + (P ? 0.26 : 0.15),
      width - 0.48
    );

    const caption = txt(
      subtitle,
      P ? 19 : 17,
      MUTED,
      0,
      y - (P ? 0.49 : 0.32),
      width - 0.5
    );

    const next = new M.VGroup(back, formula, caption);

    await remove(calcNow);
    calcNow = next;
    await add(calcNow);
  }

  async function setFocus(next) {
    await remove(focusNow);
    focusNow = next;
    await add(focusNow);
  }

  function cellOutline(i, y, color = GOLD) {
    return rect(
      X(i), y,
      CW * 0.81,
      P ? 0.92 : 0.68,
      color, 0, 2.6
    );
  }

  function rowOutline(y, color = GOLD) {
    return rect(
      0, y,
      W - 0.16,
      P ? 1.02 : 0.72,
      color, 0, 2.5
    );
  }

  function columnOutline(i, top, bottom, color = CYAN) {
    return rect(
      X(i), (top + bottom) / 2,
      CW * 0.84,
      top - bottom,
      color, 0, 2.7
    );
  }

  // --------------------------------------------------------
  // Full constraint tableau
  // --------------------------------------------------------

  function makeTable(data, completed = false) {
    const ys = [ROW1_Y, ROW2_Y, ROW3_Y];

    const top = HEAD_Y + (P ? 0.53 : 0.42);
    const bottom = ROW3_Y - (P ? 0.57 : 0.40);

    const back = new M.RoundedRectangle({
      width: W,
      height: top - bottom,
      cornerRadius: 0.18,
      color: MUTED,
      strokeWidth: 1.4
    });

    back.setFill(C.card, 0.95);
    back.moveTo([0, (top + bottom) / 2, 0]);

    const headers = cols.map((s, i) =>
      txt(
        s, HEAD_SIZE, colColors[i],
        X(i), HEAD_Y, CW * 0.87
      )
    );

    const rules = [
      line(
        -W / 2 + 0.13, (HEAD_Y + ROW1_Y) / 2,
        W / 2 - 0.13, (HEAD_Y + ROW1_Y) / 2
      ),

      line(
        -W / 2 + 0.13, (ROW1_Y + ROW2_Y) / 2,
        W / 2 - 0.13, (ROW1_Y + ROW2_Y) / 2
      ),

      line(
        -W / 2 + 0.13, (ROW2_Y + ROW3_Y) / 2,
        W / 2 - 0.13, (ROW2_Y + ROW3_Y) / 2
      ),

      line(
        X(0) + CW / 2, bottom + 0.08,
        X(0) + CW / 2, top - 0.08
      ),

      line(
        X(6) - CW / 2, bottom + 0.08,
        X(6) - CW / 2, top - 0.08,
        GOLD, 1.8
      )
    ];

    const cells = data.map((row, r) =>
      row.values.map((v, j) => {
        let color = INK;

        if (j === 0) color = completed ? GREEN : CYAN;
        if (j === 5) color = GOLD;

        return txt(
          format(v), NUM_SIZE, color,
          X(j + 1), ys[r], CW * 0.78
        );
      })
    );

    const labels = data.map((row, r) =>
      txt(
        row.name, NUM_SIZE, row.color,
        X(0), ys[r], CW * 0.83
      )
    );

    const group = new M.VGroup(
      back,
      ...headers,
      ...rules,
      ...labels,
      ...cells.flat()
    );

    return { group, cells, labels, top, bottom };
  }

  let table = makeTable(before);

  // --------------------------------------------------------
  // x is basic; every other x entry must become zero.
  // --------------------------------------------------------

  await until(S(0));

  await add(table.group);
  await note("CLEAR THE x COLUMN", CYAN);

  await setFocus(
    columnOutline(1, table.top - 0.06, table.bottom + 0.06)
  );

  await until(S(1));
  await calculation(
    [["1", CYAN], ["in its own row", INK], ["·", MUTED], ["0", GREEN], ["elsewhere", INK]],
    "The pattern for a basic column", CYAN
  );

  await until(S(2));
  await note("READ ONE BASIC VALUE PER ROW", CYAN);

  // Equivalent equations preserve the same plans.
  await until(S(3));

  await calculation(
    [["Equivalent equations", CYAN]],
    "Different form, same feasible plans",
    CYAN
  );

  // The rich-dough row already has zero in x.
  await until(S(4));

  await remove(calcNow);
  calcNow = null;

  await setFocus(cellOutline(1, ROW2_Y, GREEN));
  await note("THE RICH-DOUGH ROW", SLACK);

  await calculation(
    [["x", CYAN], [":", MUTED], ["0", GREEN]],
    "No elimination is needed",
    GREEN
  );

  // Leave the rich-dough row unchanged.
  await until(S(5));

  await setFocus(rowOutline(ROW2_Y, GREEN));
  await note("ROW UNCHANGED", GREEN);

  await play(
    new M.Indicate(table.cells[1][0], {
      color: GREEN,
      runTime: 0.75
    })
  );

  // --------------------------------------------------------
  // Prepare the expanded subtraction layout.
  // --------------------------------------------------------

  const stackTop = HEAD_Y + (P ? 0.53 : 0.42);
  const stackBottom = RES_Y - (P ? 0.59 : 0.37);

  const stackBack = new M.RoundedRectangle({
    width: W,
    height: stackTop - stackBottom,
    cornerRadius: 0.18,
    color: MUTED,
    strokeWidth: 1.4
  });

  stackBack.setFill(C.card, 0.95);
  stackBack.moveTo([0, (stackTop + stackBottom) / 2, 0]);

  const stackHeaders = cols.map((name, i) =>
    txt(
      i === 0 ? "Row" : name,
      HEAD_SIZE,
      colColors[i],
      X(i),
      HEAD_Y,
      CW * 0.86
    )
  );

  const stackRules = [
    line(
      -W / 2 + 0.14,
      (HEAD_Y + MIX_Y) / 2,
      W / 2 - 0.14,
      (HEAD_Y + MIX_Y) / 2
    ),

    line(
      X(0) + CW / 2, stackBottom + 0.08,
      X(0) + CW / 2, stackTop - 0.08
    ),

    line(
      X(6) - CW / 2, stackBottom + 0.08,
      X(6) - CW / 2, stackTop - 0.08,
      GOLD, 1.8
    )
  ];

  const stackFrame = new M.VGroup(
    stackBack, ...stackHeaders, ...stackRules
  );

  const mixerCells = mixer.map((v, j) =>
    txt(
      format(v), NUM_SIZE,
      j === 0 ? CYAN : j === 1 ? PINK : j === 5 ? GOLD : INK,
      X(j + 1), MIX_Y, CW * 0.76
    )
  );

  const mixerLabel = txt(
    "s₃", NUM_SIZE, SLACK,
    X(0), MIX_Y, CW * 0.80
  );

  const mixerGroup = new M.VGroup(mixerLabel, ...mixerCells);

  const pivotCells = pivot.map((v, j) =>
    txt(
      format(v), NUM_SIZE,
      j === 0 ? CYAN : j === 5 ? GOLD : INK,
      X(j + 1), PIV_Y, CW * 0.76
    )
  );

  const pivotLabel = txt(
    "x", NUM_SIZE, CYAN,
    X(0), PIV_Y, CW * 0.80
  );

  const pivotGroup = new M.VGroup(pivotLabel, ...pivotCells);

  const minusSign = txt(
    "−",
    P ? 33 : 28,
    GOLD,
    X(0),
    (MIX_Y + PIV_Y) / 2,
    CW * 0.66
  );

  const subtractionLine = line(
    -W / 2 + 0.15, SEP_Y,
    W / 2 - 0.15, SEP_Y,
    GOLD, 2.5
  );

  const resultLabel = txt(
    "s₃", NUM_SIZE, GREEN,
    X(0), RES_Y, CW * 0.80
  );

  const resultCells = [];

  // Mixer equation: x + y + s₃ = 5.
  await until(S(6));

  await remove(table.group, focusNow, calcNow, noteNow);

  focusNow = null;
  calcNow = null;
  noteNow = null;

  await add(stackFrame, mixerGroup);
  await note("THE MIXER ROW", SLACK);

  await calculation(
    [
      ["x", CYAN],
      ["+", MUTED],
      ["y", PINK],
      ["+", MUTED],
      ["s₃", SLACK],
      ["=", MUTED],
      ["5", GOLD]
    ],
    "Original mixer equation",
    SLACK
  );

  await until(S(7));
  await setFocus(cellOutline(1, MIX_Y, CYAN));
  await note("THE MIXER ROW NEEDS A ZERO IN x", CYAN);

  // Subtract the new pivot row.
  await until(S(8));

  await remove(calcNow);
  calcNow = null;

  await add(pivotGroup, minusSign, subtractionLine);
  await note("MIXER ROW MINUS PIVOT ROW", GOLD);

  // Pivot equation: x + s₁ = 4.
  await until(S(9));

  await setFocus(rowOutline(PIV_Y, CYAN));

  await calculation(
    [
      ["x", CYAN],
      ["+", MUTED],
      ["s₁", SLACK],
      ["=", MUTED],
      ["4", GOLD]
    ],
    "Subtract this entire row",
    CYAN
  );

  // --------------------------------------------------------
  // Column-by-column subtraction.
  // Each result settles into its own cell below the gold rule.
  // --------------------------------------------------------

  async function subtractColumn(j, variable, color, subtitle) {
    const i = j + 1;
    const a = mixer[j];
    const b = pivot[j];
    const r = result[j];

    await setFocus(
      columnOutline(
        i,
        MIX_Y + (P ? 0.49 : 0.33),
        RES_Y - (P ? 0.48 : 0.31),
        color
      )
    );

    const operand = b < 0 ? `(${format(b)})` : format(b);

    await calculation(
      [
        [variable, color],
        [":", MUTED],
        [format(a), INK],
        ["−", GOLD],
        [operand, INK],
        ["=", MUTED],
        [format(r), GREEN]
      ],
      subtitle,
      color
    );

    const value = txt(
      format(r), NUM_SIZE, GREEN,
      X(i),
      RES_Y + (P ? 0.24 : 0.13),
      CW * 0.76
    );

    const target = txt(
      format(r), NUM_SIZE, GREEN,
      X(i), RES_Y,
      CW * 0.76
    );

    resultCells.push(value);
    live.add(value);

    await play(
      new M.FadeIn(value, { runTime: 0.3 })
    );

    await play(
      new M.Transform(value, target, { runTime: 0.45 })
    );
  }

  await until(S(10));
  await note("SUBTRACT COLUMN BY COLUMN", GOLD);

  // x: 1 − 1 = 0.
  await until(S(11));

  await note("SUBTRACT COLUMN BY COLUMN", GOLD);
  await add(resultLabel);

  await subtractColumn(
    0,
    "x",
    CYAN,
    "The x entry becomes zero"
  );

  // y: 1 − 0 = 1.
  await until(S(12));

  await subtractColumn(
    1,
    "y",
    PINK,
    "The y coefficient stays one"
  );

  await until(S(13));
  await setFocus(null);
  await note("YOUR TURN", GOLD);
  await calculation(
    [["s₁", SLACK], ["and", INK], ["RHS", GOLD]],
    "Subtract the pivot entries from the mixer entries", GOLD
  );

  await until(S(14));
  await calculation(
    [["0 − 1 = ?", SLACK], ["·", MUTED], ["5 − 4 = ?", GOLD]],
    "Compute these two entries", GOLD
  );

  await until(S(15));
  await until(E(15));

  // s₁: 0 − 1 = −1.
  await until(S(16));
  await note("CHECK YOUR ANSWERS", GREEN);

  await subtractColumn(
    2,
    "s₁",
    SLACK,
    "The coefficient becomes negative one"
  );

  // RHS: 5 − 4 = 1.
  await until(S(17));

  await subtractColumn(
    5,
    "RHS",
    GOLD,
    "One mixer slot remains"
  );

  // s₂: 0 − 0 = 0.
  await until(S(18));

  await subtractColumn(
    3,
    "s₂",
    SLACK,
    "The s₂ entry stays zero"
  );

  // s₃: 1 − 0 = 1.
  await until(S(19));

  await subtractColumn(
    4,
    "s₃",
    SLACK,
    "The mixer slack coefficient stays one"
  );

  await until(S(20));
  await setFocus(null);
  await remove(calcNow);
  calcNow = null;
  await note("THE UPDATED MIXER ROW", GREEN);

  // The new mixer equation.
  await until(S(21));

  await remove(focusNow, calcNow);

  focusNow = null;
  calcNow = null;

  const newRowOutline = rowOutline(RES_Y, GREEN);

  await add(newRowOutline);

  await calculation(
    [
      ["y", PINK],
      ["−", MUTED],
      ["s₁", SLACK],
      ["+", MUTED],
      ["s₃", SLACK],
      ["=", MUTED],
      ["1", GREEN]
    ],
    "The x term has disappeared",
    GREEN
  );

  await until(S(22));
  await calculation(
    [["y = 0", PINK], [",", MUTED], ["s₁ = 0", SLACK], ["→", MUTED], ["s₃ = 1", GREEN]],
    "One mixer slot is still free", GREEN
  );

  await until(S(23));
  await calculation(
    [["(4, 0)", GOLD], ["→", MUTED], ["1 free mixer slot", GREEN]],
    "The same plan we saw on the graph", GREEN
  );

  // --------------------------------------------------------
  // Return to the complete constraint tableau.
  // Reduced costs are intentionally deferred to the next step.
  // --------------------------------------------------------

  // The basic variables are x, s₂ and s₃.
  await until(S(24));

  await remove(
    stackFrame,
    mixerGroup,
    pivotGroup,
    minusSign,
    subtractionLine,
    resultLabel,
    newRowOutline,
    ...resultCells,
    calcNow,
    noteNow
  );

  calcNow = null;
  noteNow = null;

  table = makeTable(after, true);

  await add(table.group);
  await note("THE NEW BASIC VARIABLES", CYAN);

  const basicOutline = columnOutline(
    0,
    ROW1_Y + (P ? 0.49 : 0.32),
    ROW3_Y - (P ? 0.49 : 0.32),
    CYAN
  );

  await setFocus(basicOutline);

  await calculation(
    [
      ["x", CYAN],
      [",", MUTED],
      ["s₂", SLACK],
      [",", MUTED],
      ["s₃", SLACK]
    ],
    "Current basic variables",
    CYAN
  );

  // Their values are four, three and one.
  await until(S(25));

  await setFocus(
    columnOutline(
      6,
      ROW1_Y + (P ? 0.49 : 0.32),
      ROW3_Y - (P ? 0.49 : 0.32),
      GOLD
    )
  );

  await note("READ THE RIGHT-HAND SIDE", GOLD);

  await calculation(
    [
      ["x", CYAN],
      ["= 4", GOLD],
      [",", MUTED],
      ["s₂", SLACK],
      ["= 3", GOLD],
      [",", MUTED],
      ["s₃", SLACK],
      ["= 1", GOLD]
    ],
    "Values of the current basic variables",
    GOLD
  );

  // The x column is now 1, 0, 0.
  await until(S(26));

  await remove(calcNow);
  calcNow = null;

  await setFocus(
    columnOutline(
      1,
      table.top - 0.06,
      table.bottom + 0.06,
      GREEN
    )
  );

  await note("THE x COLUMN IS CLEARED", GREEN);

  await play(
    new M.LaggedStart(
      table.cells.map(row =>
        new M.Indicate(row[0], {
          color: GREEN,
          runTime: 0.5
        })
      ),
      { lagRatio: 0.25, runTime: 1.25 }
    )
  );

  // This is the pattern required after every pivot.
  await until(S(27));

  await note("THE BASIC-COLUMN PATTERN", GREEN);

  const patternY = P ? -3.05 : -2.20;
  const patternW = Math.min(W - 0.45, P ? 6.65 : 8.5);

  const patternBack = rect(
    0, patternY,
    patternW,
    P ? 1.85 : 1.12,
    GREEN, 0.055, 1.5
  );

  const patternTop = expression(
    [
      ["1", GREEN],
      ["in its own row", INK]
    ],
    P ? 25 : 26,
    patternY + (P ? 0.42 : 0.24),
    patternW - 0.4
  );

  const patternBottom = expression(
    [
      ["0", GREEN],
      ["in every other row", INK]
    ],
    P ? 25 : 26,
    patternY - (P ? 0.42 : 0.25),
    patternW - 0.4
  );

  const patternGroup = new M.VGroup(
    patternBack, patternTop, patternBottom
  );

  await add(patternGroup);

  await until(S(28));
  await note("SUBTRACT THE PIVOT ROW TO CLEAR x", GREEN);

  await until(S(29));
  await remove(patternGroup);
  await calculation(
    [["2", INK], ["−", GOLD], ["2 × 1", CYAN], ["=", MUTED], ["0", GREEN]],
    "If the entry were two, subtract twice the pivot row", CYAN
  );

  await until(S(30));
  await calculation(
    [["4 standard trays", CYAN], ["→", MUTED], ["12 coins", GOLD]],
    "The updated tableau describes the current plan", GREEN
  );

  // Can another product improve the profit?
  await until(S(31));

  await remove(focusNow);
  focusNow = null;

  await setFocus(
    columnOutline(
      2,
      table.top - 0.06,
      table.bottom + 0.06,
      PINK
    )
  );

  await note("CAN WE IMPROVE THE PROFIT?", PINK);

  await calculation(
    [
      ["y", PINK],
      ["→", MUTED],
      ["Check its reduced cost", INK]
    ],
    "Next: look for another positive gain",
    PINK
  );

  // Fade all scene-owned objects before Step 07.
  await until(E(31));

  if (live.size) {
    await play(
      ...Array.from(live).map(o =>
        new M.FadeOut(o, { runTime: 0.35 })
      )
    );

    live.clear();
  }

  // Uses the supplied engine API; browser rendering has not been tested.
}
