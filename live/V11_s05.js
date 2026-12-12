// STEP 05
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const CYAN  = C.cyan;
  const PINK  = C.pink || "#F472B6";
  const GOLD  = C.amber;
  const GREEN = C.green;
  const SLACK = C.violet;
  const INK   = C.ink;
  const MUTED = C.muted;

  // Responsive layout: leave the title and caption bands free.
  const W = Math.min(FW - (P ? 0.85 : 2.0), P ? 7.15 : 11.9);
  const CW = W / 7;
  const X = i => (i - 3) * CW;

  const HEAD_Y = P ? 2.65 : 1.30;
  const ROW_Y  = P ? 1.20 : 0.25;
  const DIV_Y  = P ? -0.05 : -0.68;
  const NOTE_Y = P ? 4.25 : 2.28;
  const CALC_Y = P ? -2.35 : -1.85;

  const HEAD_SIZE = P ? 24 : 27;
  const NUM_SIZE  = P ? 38 : 44;
  const DIV_SIZE  = P ? 26 : 29;

  const cols = ["Basic", "x", "y", "s₁", "s₂", "s₃", "RHS"];
  const vals = [1, 0, 1, 0, 0, 4];

  const colColors = [
    MUTED, CYAN, PINK, SLACK, SLACK, SLACK, GOLD
  ];

  const live = new Set();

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

  function line(x1, y1, x2, y2, color = MUTED, stroke = 1.5) {
    return new M.Line({
      start: [x1, y1, 0],
      end: [x2, y2, 0],
      color,
      strokeWidth: stroke
    });
  }

  // Independent scene roots prevent accidental VGroup re-parenting.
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

  // Individually coloured mathematical symbols, aligned as one expression.
  function expression(parts, size, y, maxW = W - 0.5) {
    const items = parts.map(([s, color]) => T(s, size, color, true));
    const gap = P ? 0.09 : 0.13;

    const total =
      items.reduce((sum, t) => sum + t.getWidth(), 0) +
      gap * (items.length - 1);

    const factor = Math.min(1, maxW / total);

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

  async function calculation(parts, subtitle, accent = CYAN) {
    const cy = CALC_Y;
    const height = P ? 1.75 : 1.13;
    const width = Math.min(W - 0.55, P ? 6.5 : 8.2);

    const back = rect(
      0, cy, width, height,
      accent, 0.055, 1.5
    );

    const formula = expression(
      parts,
      P ? 34 : 35,
      cy + (P ? 0.24 : 0.15),
      width - 0.5
    );

    const sub = txt(
      subtitle,
      P ? 19 : 17,
      MUTED,
      0,
      cy - (P ? 0.46 : 0.32),
      width - 0.5
    );

    const next = new M.VGroup(back, formula, sub);

    await remove(calcNow);
    calcNow = next;
    await add(calcNow);
  }

  async function focus(i, color = GOLD, both = false) {
    const height = both
      ? HEAD_Y - ROW_Y + (P ? 0.88 : 0.72)
      : (P ? 1.05 : 0.78);

    const y = both ? (HEAD_Y + ROW_Y) / 2 : ROW_Y;

    const next = rect(
      X(i), y, CW * 0.82, height,
      color, 0, 3
    );

    await remove(focusNow);
    focusNow = next;
    await add(focusNow);
  }

  // --------------------------------------------------------
  // Fixed tableau geometry
  // --------------------------------------------------------

  const panelTop = HEAD_Y + (P ? 0.57 : 0.46);
  const panelBottom = ROW_Y - (P ? 0.65 : 0.49);

  const panel = new M.RoundedRectangle({
    width: W,
    height: panelTop - panelBottom,
    cornerRadius: 0.18,
    color: MUTED,
    strokeWidth: 1.4
  });

  panel.setFill(C.card, 0.94);
  panel.moveTo([0, (panelTop + panelBottom) / 2, 0]);

  const header = cols.map((name, i) =>
    txt(
      name, HEAD_SIZE, colColors[i],
      X(i), HEAD_Y, CW * 0.85
    )
  );

  const headerRule = line(
    -W / 2 + 0.15,
    (HEAD_Y + ROW_Y) / 2,
    W / 2 - 0.15,
    (HEAD_Y + ROW_Y) / 2
  );

  const basicRule = line(
    X(0) + CW / 2, panelBottom + 0.08,
    X(0) + CW / 2, panelTop - 0.08
  );

  const rhsRule = line(
    X(6) - CW / 2, panelBottom + 0.08,
    X(6) - CW / 2, panelTop - 0.08,
    GOLD, 1.8
  );

  const frame = new M.VGroup(
    panel, ...header, headerRule, basicRule, rhsRule
  );

  const cells = vals.map((v, j) =>
    txt(
      v,
      NUM_SIZE,
      j === 0 ? CYAN : j === 5 ? GOLD : INK,
      X(j + 1),
      ROW_Y,
      CW * 0.72
    )
  );

  const numbers = new M.VGroup(...cells);

  let basicLabel = txt(
    "s₁", NUM_SIZE, GOLD,
    X(0), ROW_Y, CW * 0.82
  );

  const equation = [
    ["x", CYAN],
    ["+", MUTED],
    ["s₁", SLACK],
    ["=", MUTED],
    ["4", GOLD]
  ];

  // --------------------------------------------------------
  // We have reached a new corner.
  // --------------------------------------------------------

  await until(S(0));

  await add(frame, numbers, basicLabel);
  await note("UPDATE THE TABLEAU", CYAN);

  // s₁ was a basic variable.
  await until(S(2));

  await focus(0, GOLD);
  await note("PREVIOUS BASIC VARIABLE", GOLD);

  // It represented unused standard dough.
  await until(S(3));

  await calculation(
    [["s₁", SLACK], ["=", MUTED], ["4", GOLD]],
    "Unused standard dough before the move",
    SLACK
  );

  // All standard dough is used.
  await until(S(4));

  await note("LEAVING VARIABLE", GOLD);

  await calculation(
    [["s₁", SLACK], ["=", MUTED], ["0", GOLD]],
    "No standard dough remains",
    GOLD
  );

  // x enters, representing four standard trays.
  await until(S(5));

  await note("ENTERING VARIABLE", CYAN);

  await calculation(
    [["x", CYAN], ["=", MUTED], ["4", CYAN]],
    "Standard trays",
    CYAN
  );

  await focus(1, CYAN, true);

  // Introduce the pivot row.
  await until(S(6));

  await remove(calcNow, focusNow);
  calcNow = null;
  focusNow = null;

  const rowOutline = rect(
    0, ROW_Y, W - 0.16,
    P ? 1.08 : 0.83,
    GOLD, 0, 2.5
  );

  await add(rowOutline);
  await note("PIVOT ROW", GOLD);

  // x + s₁ = 4.
  await until(S(8));

  await calculation(
    equation,
    "The pivot-row equation",
    CYAN
  );

  // The pivot number is one.
  await until(S(9));

  await remove(rowOutline);
  await focus(1, GOLD);

  await note("PIVOT = 1", GOLD);

  await play(
    new M.Indicate(cells[0], { color: GOLD, runTime: 0.85 })
  );

  // Divide every number by the pivot.
  await until(S(10));

  await remove(calcNow);
  calcNow = null;

  const divisionMarks = vals.map((_, j) =>
    txt(
      "÷ 1", DIV_SIZE, GOLD,
      X(j + 1), DIV_Y, CW * 0.84
    )
  );

  await note("DIVIDE THE ENTIRE ROW", GOLD);

  divisionMarks.forEach(d => live.add(d));

  await play(
    new M.LaggedStart(
      divisionMarks.map(d =>
        new M.FadeIn(d, { runTime: 0.45 })
      ),
      { lagRatio: 0.12, runTime: 1.1 }
    )
  );

  // Include the right-hand side.
  await until(S(13));

  await focus(6, GOLD);
  await note("INCLUDING THE RHS", GOLD);

  await play(
    new M.Indicate(divisionMarks[5], {
      color: GOLD,
      runTime: 0.7
    })
  );

  // 1 ÷ 1 = 1.
  await until(S(14));

  await focus(1, CYAN);
  await note("DIVIDE BY 1", MUTED);

  await calculation(
    [
      ["1", INK],
      ["÷", GOLD],
      ["1", GOLD],
      ["=", MUTED],
      ["1", GREEN]
    ],
    "The pivot entry stays one",
    GREEN
  );

  // 0 ÷ 1 = 0.
  await until(S(15));

  await focus(2, PINK);

  await calculation(
    [
      ["0", INK],
      ["÷", GOLD],
      ["1", GOLD],
      ["=", MUTED],
      ["0", GREEN]
    ],
    "Zero stays zero",
    GREEN
  );

  await until(S(16));
  await focus(3, SLACK);
  await calculation(
    [["1", INK], ["÷", GOLD], ["1", GOLD], ["=", MUTED], ["1", GREEN]],
    "The s₁ entry stays one",
    GREEN
  );

  // 4 ÷ 1 = 4.
  await until(S(17));

  await focus(6, GOLD);

  await calculation(
    [
      ["4", INK],
      ["÷", GOLD],
      ["1", GOLD],
      ["=", MUTED],
      ["4", GREEN]
    ],
    "The right-hand side stays four",
    GREEN
  );

  // Every row value is unchanged.
  await until(S(18));

  await remove(focusNow, calcNow, ...divisionMarks);

  focusNow = null;
  calcNow = null;

  const unchangedOutline = rect(
    0, ROW_Y, W - 0.16,
    P ? 1.08 : 0.83,
    GREEN, 0, 2.5
  );

  await add(unchangedOutline);
  await note("ALL VALUES UNCHANGED", GREEN);

  await calculation(
    [["÷ 1", GOLD], ["→", MUTED], ["Same values", GREEN]],
    "Division by one preserves every entry",
    GREEN
  );

  // The basic label changes from s₁ to x.
  await until(S(20));

  await remove(unchangedOutline);
  await focus(0, CYAN);
  await note("CHANGE THE BASIC VARIABLE", CYAN);

  await calculation(
    [["s₁", GOLD], ["→", MUTED], ["x", CYAN]],
    "Leaving variable becomes nonbasic",
    CYAN
  );

  await remove(basicLabel);

  basicLabel = txt(
    "x", NUM_SIZE, CYAN,
    X(0), ROW_Y, CW * 0.82
  );

  await add(basicLabel);

  await until(S(21));
  await calculation(
    [["s₁", SLACK], ["= 0", INK], ["→", MUTED], ["x", CYAN], ["= 4", GOLD]],
    "Read the value of the new basic variable",
    CYAN
  );

  await until(S(22));
  await note("WHAT IF THE PIVOT WERE 2?", GOLD);
  await calculation(
    [["4", INK], ["÷", GOLD], ["2", GOLD], ["=", MUTED], ["?", INK]],
    "Divide each entry by the hypothetical pivot",
    GOLD
  );

  await until(S(23));
  await calculation(
    [["4", INK], ["÷", GOLD], ["2", GOLD], ["=", MUTED], ["2", GREEN]],
    "Example with a pivot of two",
    GOLD
  );

  // General rule: divide the whole row by the pivot.
  await until(S(24));

  await remove(focusNow, calcNow);
  focusNow = null;
  calcNow = null;

  await note("THE GENERAL RULE", CYAN);

  const ruleWidth = Math.min(W - 0.6, P ? 6.55 : 8.6);
  const ruleHeight = P ? 2.45 : 1.65;
  const ruleY = P ? -2.30 : -1.73;

  const ruleBack = rect(
    0, ruleY, ruleWidth, ruleHeight,
    CYAN, 0.045, 1.6
  );

  const fractionY = ruleY + (P ? 0.12 : 0.04);

  const numerator = txt(
    "Entire pivot row",
    P ? 26 : 27,
    INK,
    0,
    fractionY + (P ? 0.57 : 0.38),
    ruleWidth - 0.5
  );

  const fractionBar = line(
    -ruleWidth * 0.34, fractionY,
    ruleWidth * 0.34, fractionY,
    MUTED, 2
  );

  const denominator = txt(
    "Pivot",
    P ? 26 : 27,
    GOLD,
    0,
    fractionY - (P ? 0.54 : 0.37),
    ruleWidth - 0.5
  );

  const ruleGroup = new M.VGroup(
    ruleBack, numerator, fractionBar, denominator
  );

  await add(ruleGroup);

  // The pivot is now one.
  await until(S(25));

  await focus(1, GREEN);
  await note("NORMALISED PIVOT = 1", GREEN);

  await play(
    new M.Indicate(cells[0], {
      color: GREEN,
      runTime: 0.85
    })
  );

  // Next, clear x from the other rows.
  await until(S(26));

  await remove(ruleGroup, focusNow);
  focusNow = null;

  const finalOutline = rect(
    0, ROW_Y, W - 0.16,
    P ? 1.08 : 0.83,
    GREEN, 0, 2.5
  );

  await add(finalOutline);
  await note("PIVOT ROW READY", GREEN);

  await calculation(
    [["Clear", INK], ["x", CYAN], ["from other rows", INK]],
    "Next: eliminate the remaining x entries",
    CYAN
  );

  // Clean exit before the next step begins.
  await until(E(26));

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
