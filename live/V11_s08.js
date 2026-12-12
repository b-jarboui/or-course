// STEP 08
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // V11 — Pivot and Test Optimality
  // 48 narration beats.
  // Normalize the pivot row, clear the entering column,
  // calculate reduced costs, and explain the stopping rule.

  const CYAN = C.cyan || '#38D9FF';
  const PINK = '#F472B6';
  const GOLD = C.amber || '#FBBF24';
  const GREEN = C.green || '#50DCA0';
  const VIOLET = C.violet || '#A78BFA';
  const INK = C.ink;
  const MUTED = C.muted;
  const RED = '#FB7185';

  const active = new Set();

  let formulaNow = null;
  let focusNow = null;
  let badgeNow = null;

  const fmt = v => String(v).replace(/-/g, '−');

  function text(s, size, color, x, y, maxWidth = FW - 1, bold = true) {
    const t = T(fmt(s), size, color, bold);

    if (t.getWidth() > maxWidth) {
      t.scale(maxWidth / t.getWidth());
    }

    t.moveTo([x, y, 0]);
    return t;
  }

  function rect(x, y, w, h, color, opacity = 0, sw = 1.5) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.13,
      color,
      strokeWidth: sw
    });

    r.setFill(color, opacity);
    r.moveTo([x, y, 0]);

    return r;
  }

  function line(a, b, color, width = 1.5) {
    return new M.Line({
      start: a,
      end: b,
      color,
      strokeWidth: width
    });
  }

  function fadeIn(o, duration = 0.30) {
    active.add(o);
    return new M.FadeIn(o, { runTime: duration });
  }

  function fadeOut(o, duration = 0.24) {
    active.delete(o);
    return new M.FadeOut(o, { runTime: duration });
  }

  function indicate(o, color = GOLD, duration = 0.70) {
    return new M.Indicate(o, {
      color,
      runTime: duration
    });
  }

  function remove(o) {
    return o && active.has(o) ? [fadeOut(o)] : [];
  }

  function clearAnimations() {
    const animations = [...active].map(o => fadeOut(o));

    formulaNow = null;
    focusNow = null;
    badgeNow = null;

    return animations;
  }

  async function clearStage() {
    const animations = clearAnimations();

    if (animations.length) {
      await play(...animations);
    }
  }

  // ----------------------------------------------------------
  // SHARED TABLEAU COMPONENT
  // ----------------------------------------------------------

  const BASE_COLORS = {
    'Basis': MUTED,
    'cᴮ': GOLD,
    'x': CYAN,
    'y': PINK,
    's₁': VIOLET,
    's₂': VIOLET,
    's₃': VIOLET,
    'RHS': INK
  };

  function basisColor(s) {
    if (s === 'x') return CYAN;
    if (s === 'y' || s === '− y') return PINK;
    return VIOLET;
  }

  function makeTable(data, options = {}) {
    const cb = options.cb || false;
    const gain = options.gain || false;
    const compact = options.compact || false;

    const cx = options.cx ?? 0;
    const width = options.width ?? (P ? FW - 0.65 : 11.6);
    const headerY = options.headerY ?? (P ? 3.95 : 1.90);
    const rh = options.rh ?? (P ? 1.03 : 0.66);

    const columns = cb
      ? ['Basis', 'cᴮ', 'x', 'y', 's₁', 's₂', 's₃', 'RHS']
      : ['Basis', 'x', 'y', 's₁', 's₂', 's₃', 'RHS'];

    const weights = columns.map(label => {
      if (label === 'Basis') return cb ? 1.20 : 1.25;
      if (label === 'cᴮ') return 0.82;
      if (label === 'RHS') return cb ? 1.13 : 1.15;
      return 1;
    });

    const weightSum = weights.reduce((a, b) => a + b, 0);
    const widths = weights.map(w => width * w / weightSum);

    const left = cx - width / 2;

    const X = widths.map((w, j) =>
      left + widths.slice(0, j).reduce((a, b) => a + b, 0) + w / 2
    );

    const Y = data.map((_, r) =>
      headerY - (r + 1) * rh
    );

    const gainY = headerY - (data.length + 1) * rh;

    const top = headerY + rh * 0.48;

    const bottom = gain
      ? gainY - rh * 0.48
      : Y[Y.length - 1] - rh * 0.48;

    const size = options.size ?? (
      compact ? (P ? 23 : 20) : (P ? 29 : 32)
    );

    const headSize = compact ? 17 : (P ? 21 : 22);

    const panel = rect(
      cx,
      (top + bottom) / 2,
      width,
      top - bottom,
      MUTED,
      0.055,
      1.2
    );

    panel.setFill(C.card, 0.88);

    const headerBand = rect(
      cx,
      headerY,
      width - 0.06,
      rh * 0.89,
      VIOLET,
      0.05,
      0.5
    );

    const rules = [];

    for (let r = 0; r < data.length + Number(gain); r++) {
      const ry = headerY - (r + 0.5) * rh;
      const resultRule = options.subtraction && r === 2;

      rules.push(
        line(
          [left, ry, 0],
          [left + width, ry, 0],
          resultRule ? GOLD : MUTED,
          resultRule ? 2.5 : 0.8
        )
      );
    }

    const rhsIndex = columns.length - 1;
    const rhsLeft = X[rhsIndex] - widths[rhsIndex] / 2;

    rules.push(
      line(
        [rhsLeft, top, 0],
        [rhsLeft, bottom, 0],
        MUTED,
        1.4
      )
    );

    if (gain) {
      rules.push(
        rect(
          cx,
          gainY,
          width - 0.06,
          rh * 0.89,
          GREEN,
          0.065,
          0.5
        )
      );
    }

    const grid = new M.VGroup(
      panel,
      headerBand,
      ...rules
    );

    const header = columns.map((label, j) =>
      text(
        label,
        headSize,
        BASE_COLORS[label],
        X[j],
        headerY,
        widths[j] - 0.10
      )
    );

    function makeCell(value, r, j, color = null) {
      return text(
        value,
        size,
        color || (
          j === 0
            ? basisColor(fmt(value))
            : BASE_COLORS[columns[j]]
        ),
        X[j],
        Y[r],
        widths[j] - 0.13
      );
    }

    const cells = data.map((row, r) =>
      row.map((v, j) =>
        v === null || v === ''
          ? null
          : makeCell(v, r, j)
      )
    );

    const gainCells = {};

    function makeGain(value, j, color = GREEN) {
      return text(
        value,
        size,
        color,
        X[j],
        gainY,
        widths[j] - 0.12
      );
    }

    const gainLabel = gain
      ? text(
          'cⱼ − zⱼ',
          compact ? 16 : (P ? 18 : 20),
          GREEN,
          cb ? (X[0] + X[1]) / 2 : X[0],
          gainY,
          cb
            ? widths[0] + widths[1] - 0.12
            : widths[0] - 0.10
        )
      : null;

    function columnOutline(name, color, includeGain = false) {
      const j = columns.indexOf(name);

      const high = headerY + rh * 0.44;

      const low = includeGain && gain
        ? gainY - rh * 0.44
        : Y[Y.length - 1] - rh * 0.44;

      return rect(
        X[j],
        (high + low) / 2,
        widths[j] - 0.07,
        high - low,
        color,
        0.035,
        2.3
      );
    }

    function cellOutline(r, j, color) {
      return rect(
        X[j],
        Y[r],
        widths[j] - 0.11,
        rh * 0.80,
        color,
        0.065,
        2.4
      );
    }

    function rowOutline(r, color) {
      return rect(
        cx,
        Y[r],
        width - 0.12,
        rh * 0.83,
        color,
        0.035,
        2.0
      );
    }

    function gainOutline(color = GREEN) {
      const first = columns.indexOf('x');
      const last = columns.indexOf('s₃');

      const a = X[first] - widths[first] / 2;
      const b = X[last] + widths[last] / 2;

      return rect(
        (a + b) / 2,
        gainY,
        b - a - 0.08,
        rh * 0.85,
        color,
        0.045,
        2.5
      );
    }

    return {
      columns,
      X,
      Y,
      widths,
      cx,
      width,
      rh,
      headerY,
      gainY,
      grid,
      header,
      cells,
      gainLabel,
      gainCells,
      makeCell,
      makeGain,
      columnOutline,
      cellOutline,
      rowOutline,
      gainOutline
    };
  }

  function revealTable(tab, options = {}) {
    const hideCB = options.hideCB || false;

    return [
      fadeIn(tab.grid),
      ...tab.header
        .filter((_, j) => !hideCB || tab.columns[j] !== 'cᴮ')
        .map(o => fadeIn(o)),
      ...tab.cells.flat().filter(Boolean).map(o => fadeIn(o))
    ];
  }

  // ----------------------------------------------------------
  // CALCULATION CARDS AND FOCUS HELPERS
  // ----------------------------------------------------------

  const FORM_Y = P ? -2.55 : -1.98;
  const FORM_W = P ? FW - 0.70 : 11.0;
  const FORM_H = P ? 2.15 : 1.30;

  function formula(label, calculation, color = INK, secondLine = null) {
    const card = rect(
      0,
      FORM_Y,
      FORM_W,
      FORM_H,
      color,
      0.045,
      1.8
    );

    card.setFill(C.card, 0.96);

    const labelText = text(
      label,
      P ? 23 : 20,
      color,
      0,
      FORM_Y + FORM_H * 0.29,
      FORM_W - 0.45
    );

    const main = text(
      calculation,
      secondLine ? (P ? 30 : 29) : (P ? 37 : 36),
      color,
      0,
      FORM_Y + (secondLine ? 0 : -FORM_H * 0.13),
      FORM_W - 0.55
    );

    const objects = [card, labelText, main];

    if (secondLine) {
      objects.push(
        text(
          secondLine,
          P ? 26 : 25,
          color,
          0,
          FORM_Y - FORM_H * 0.29,
          FORM_W - 0.55
        )
      );
    }

    return new M.VGroup(...objects);
  }

  function formulaAnimations(label, calculation, color, secondLine = null) {
    const animations = remove(formulaNow);

    formulaNow = formula(
      label,
      calculation,
      color,
      secondLine
    );

    animations.push(fadeIn(formulaNow));

    return animations;
  }

  function focusAnimations(next = null) {
    const animations = remove(focusNow);

    focusNow = next;

    if (next) {
      animations.push(fadeIn(next));
    }

    return animations;
  }

  async function calc(
    label,
    calculation,
    color = INK,
    extra = [],
    secondLine = null
  ) {
    await play(
      ...formulaAnimations(label, calculation, color, secondLine),
      ...extra
    );
  }

  function badgeAnimations(
    s,
    color,
    x,
    y,
    maxWidth = FW - 0.65
  ) {
    const animations = remove(badgeNow);

    badgeNow = pill(s, color, P ? 22 : 20);

    if (badgeNow.getWidth() > maxWidth) {
      badgeNow.scale(maxWidth / badgeNow.getWidth());
    }

    badgeNow.moveTo([x, y, 0]);

    animations.push(fadeIn(badgeNow));

    return animations;
  }

  // ----------------------------------------------------------
  // 00–05: NORMALIZE THE SECOND PIVOT ROW
  // ----------------------------------------------------------

  const pivot = makeTable(
    [
      ['s₃', 0, 1, -1, 0, 1, 1]
    ],
    {
      headerY: P ? 3.10 : 1.75,
      rh: P ? 1.45 : 1.05,
      size: P ? 37 : 40
    }
  );

  const pivotJ = pivot.columns.indexOf('y');

  const pivotBox = pivot.cellOutline(
    0,
    pivotJ,
    GOLD
  );

  // 00: Identify the second pivot.

  await until(S(0));

  await play(
    ...revealTable(pivot),
    fadeIn(pivotBox),
    ...formulaAnimations(
      'The second pivot · s₃ row',
      'Pivot = 1',
      GOLD
    )
  );

  // 01: Divide every entry, including the right-hand side.

  await until(S(1));

  const divisionMarks = pivot.columns.slice(1).map((_, k) => {
    const j = k + 1;

    return text(
      '÷ 1',
      P ? 30 : 27,
      GOLD,
      pivot.X[j],
      pivot.Y[0] - pivot.rh * 0.86,
      pivot.widths[j] - 0.10
    );
  });

  await calc(
    'First rule of pivoting',
    'Divide the whole pivot row by 1',
    GOLD,
    [
      new M.LaggedStart(
        divisionMarks.map(o => fadeIn(o, 0.22)),
        {
          lagRatio: 0.15,
          runTime: 1.10
        }
      )
    ]
  );

  // 02: All six entries remain unchanged.

  await until(S(2));

  await calc(
    'Dividing by one changes nothing',
    '0     1     −1     0     1     |     1',
    INK,
    [
      ...divisionMarks.map(o => fadeOut(o)),
      fadeOut(pivotBox),
      ...focusAnimations(pivot.rowOutline(0, GREEN))
    ]
  );

  // 03: Change the basis label only.

  await until(S(3));

  const oldPivotLabel = pivot.cells[0][0];

  pivot.cells[0][0] = pivot.makeCell('y', 0, 0, PINK);

  await calc(
    'The entering variable replaces the leaving variable',
    's₃  →  y',
    PINK,
    [
      ...focusAnimations(pivot.cellOutline(0, 0, PINK)),
      fadeOut(oldPivotLabel),
      fadeIn(pivot.cells[0][0])
    ]
  );

  // 04: Read the equation represented by the row.

  await until(S(4));

  await calc(
    'Read the new pivot row as an equation',
    'y − s₁ + s₃ = 1',
    PINK,
    focusAnimations(pivot.rowOutline(0, PINK))
  );

  // 05: Interpret the new basic value.

  await until(S(5));

  await calc(
    'With s₁ = 0 and s₃ = 0',
    'y = 1',
    PINK,
    [
      ...focusAnimations(pivot.cellOutline(0, 6, PINK)),
      indicate(pivot.cells[0][0], PINK)
    ],
    'One rich tray'
  );

  // ----------------------------------------------------------
  // 06–07: CLEAR THE ENTERING COLUMN
  // ----------------------------------------------------------

  const BEFORE_ROWS = [
    ['x',  1, 0,  1, 0, 0, 4],
    ['s₂', 0, 1,  0, 1, 0, 3],
    ['y',  0, 1, -1, 0, 1, 1]
  ];

  let tab = makeTable(
    BEFORE_ROWS,
    {
      headerY: P ? 3.65 : 1.85,
      rh: P ? 1.10 : 0.78
    }
  );

  // 06: Introduce the second pivoting rule.

  await until(S(6));

  await play(
    ...clearAnimations(),
    ...revealTable(tab),
    ...focusAnimations(tab.columnOutline('y', PINK)),
    ...formulaAnimations(
      'Second rule of pivoting',
      'Clear y from the other rows',
      PINK,
      'Keep the 1 in the y row'
    )
  );

  // 07: The x row already has a zero in the y column.

  await until(S(7));

  const beforeYJ = tab.columns.indexOf('y');

  await calc(
    'The x row already has a zero',
    'Unchanged',
    CYAN,
    [
      ...focusAnimations(tab.rowOutline(0, CYAN)),
      indicate(tab.cells[0][beforeYJ], GREEN)
    ]
  );

  // ----------------------------------------------------------
  // 08–17: SUBTRACT THE NEW y ROW FROM THE s₂ ROW
  // ----------------------------------------------------------

  const sub = makeTable(
    [
      ['s₂',  0, 1,  0, 1, 0, 3],
      ['− y', 0, 1, -1, 0, 1, 1],
      ['s₂', null, null, null, null, null, null]
    ],
    {
      subtraction: true,
      headerY: P ? 3.65 : 1.85,
      rh: P ? 1.10 : 0.78
    }
  );

  // 08: Show the rich-dough equation.

  await until(S(8));

  await play(
    ...clearAnimations(),
    fadeIn(sub.grid),
    ...sub.header.map(o => fadeIn(o)),
    ...sub.cells[0].filter(Boolean).map(o => fadeIn(o)),
    ...formulaAnimations(
      'The rich-dough row',
      'y + s₂ = 3',
      VIOLET
    )
  );

  // 09: Stack the new y row below it.

  await until(S(9));

  await calc(
    'The rich-dough row has a 1 in the y column',
    'Row s₂ − Row y',
    GOLD,
    [
      ...sub.cells[1].filter(Boolean).map(o => fadeIn(o)),
      fadeIn(sub.cells[2][0]),
      ...focusAnimations(sub.columnOutline('y', PINK))
    ]
  );

  async function subtractColumn(
    column,
    result,
    calculation,
    color
  ) {
    const j = sub.columns.indexOf(column);

    sub.cells[2][j] = sub.makeCell(
      result,
      2,
      j,
      GREEN
    );

    await calc(
      column === 'RHS'
        ? 'Subtract the right-hand sides'
        : `Subtract the ${column} entries`,
      calculation,
      color,
      [
        ...focusAnimations(sub.columnOutline(column, color)),
        fadeIn(sub.cells[2][j]),
        indicate(sub.cells[0][j], color),
        indicate(sub.cells[1][j], color)
      ]
    );
  }

  // 10: x column.

  await until(S(10));

  await subtractColumn(
    'x',
    0,
    '0 − 0 = 0',
    CYAN
  );

  // 11: y column.

  await until(S(11));

  await subtractColumn(
    'y',
    0,
    '1 − 1 = 0',
    PINK
  );

  // 12: Introduce the negative-sign calculation.
  // Do not reveal its answer yet.

  await until(S(12));

  const subS1J = sub.columns.indexOf('s₁');

  await calc(
    'Careful: subtracting a negative number',
    '0 − (−1)',
    GOLD,
    [
      ...focusAnimations(sub.columnOutline('s₁', GOLD)),
      indicate(sub.cells[1][subS1J], GOLD)
    ]
  );

  // 13: Resolve the double negative.

  await until(S(13));

  sub.cells[2][subS1J] = sub.makeCell(
    1,
    2,
    subS1J,
    GREEN
  );

  await calc(
    'Minus a negative becomes plus',
    '0 − (−1) = 0 + 1',
    GOLD,
    [
      fadeIn(sub.cells[2][subS1J]),
      indicate(sub.cells[1][subS1J], GOLD)
    ],
    '= 1'
  );

  // 14: s₂ column.

  await until(S(14));

  await subtractColumn(
    's₂',
    1,
    '1 − 0 = 1',
    VIOLET
  );

  // 15: s₃ column.

  await until(S(15));

  await subtractColumn(
    's₃',
    -1,
    '0 − 1 = −1',
    VIOLET
  );

  // 16: Right-hand side.

  await until(S(16));

  await subtractColumn(
    'RHS',
    2,
    '3 − 1 = 2',
    GOLD
  );

  // 17: Read the resulting equation.

  await until(S(17));

  await calc(
    'The updated rich-dough equation',
    's₁ + s₂ − s₃ = 2',
    GREEN,
    focusAnimations(sub.rowOutline(2, GREEN))
  );

  // ----------------------------------------------------------
  // 18–24: FINAL TABLEAU AND THE STOPPING QUESTION
  // ----------------------------------------------------------

  const FINAL_ROWS = [
    ['x',  3, 1, 0,  1, 0,  0, 4],
    ['y',  2, 0, 1, -1, 0,  1, 1],
    ['s₂', 0, 0, 0,  1, 1, -1, 2]
  ];

  const finalTab = makeTable(
    FINAL_ROWS.map(row =>
      row.map((v, j) => j === 1 ? null : v)
    ),
    {
      cb: true,
      gain: true
    }
  );

  // 18: Reveal the final basis.

  await until(S(18));

  tab = finalTab;

  await play(
    ...clearAnimations(),
    ...revealTable(tab, { hideCB: true }),
    ...focusAnimations(tab.columnOutline('Basis', GREEN)),
    ...formulaAnimations(
      'Our new basic variables',
      'x     ·     y     ·     s₂',
      GREEN
    )
  );

  // 19: Read the three basic values.

  await until(S(19));

  await calc(
    'Read the right-hand side',
    'x = 4     ·     y = 1     ·     s₂ = 2',
    INK,
    focusAnimations(tab.columnOutline('RHS', GREEN))
  );

  // 20: Give the student time to consider the stopping question.

  await until(S(20));

  await calc(
    'The important question',
    'When should we stop?',
    GOLD,
    focusAnimations(null)
  );

  // 21: Introduce the final reduced-cost test.

  await until(S(21));

  await calc(
    'Calculate the reduced costs one last time',
    'cⱼ − zⱼ',
    GREEN,
    [
      fadeIn(tab.gainLabel),
      ...focusAnimations(tab.gainOutline(GREEN))
    ],
    'If no gain is positive, stop'
  );

  // 22: The basic columns have zero reduced cost.

  await until(S(22));

  const basicColumns = ['x', 'y', 's₂'];

  const basicBoxes = basicColumns.map(name =>
    tab.columnOutline(name, GREEN, true)
  );

  basicColumns.forEach(name => {
    const j = tab.columns.indexOf(name);

    tab.gainCells[name] = tab.makeGain(
      0,
      j,
      MUTED
    );
  });

  await calc(
    'The basic columns always have zero reduced cost',
    'x: 0     ·     y: 0     ·     s₂: 0',
    GREEN,
    [
      ...focusAnimations(null),
      ...basicBoxes.map(o => fadeIn(o)),
      ...basicColumns.map(name =>
        fadeIn(tab.gainCells[name])
      )
    ]
  );

  // 23: Only the two nonbasic columns remain to be tested.

  await until(S(23));

  const nonbasicBoxes = ['s₁', 's₃'].map(name =>
    tab.columnOutline(name, VIOLET, true)
  );

  await calc(
    'Only two columns still need calculating',
    's₁     and     s₃',
    VIOLET,
    [
      ...basicBoxes.map(o => fadeOut(o)),
      ...nonbasicBoxes.map(o => fadeIn(o))
    ]
  );

  // 24: Show the basic profits.

  await until(S(24));

  tab.cells[0][1] = tab.makeCell(3, 0, 1, GOLD);
  tab.cells[1][1] = tab.makeCell(2, 1, 1, GOLD);
  tab.cells[2][1] = tab.makeCell(0, 2, 1, GOLD);

  await calc(
    'Profit per basic variable',
    'x: 3     ·     y: 2     ·     s₂: 0',
    GOLD,
    [
      ...nonbasicBoxes.map(o => fadeOut(o)),
      fadeIn(tab.header[1]),
      fadeIn(tab.cells[0][1]),
      fadeIn(tab.cells[1][1]),
      fadeIn(tab.cells[2][1]),
      ...focusAnimations(tab.columnOutline('cᴮ', GOLD))
    ]
  );

  // ----------------------------------------------------------
  // 25–30: CALCULATE THE REDUCED COST OF s₁
  // ----------------------------------------------------------

  const s1J = tab.columns.indexOf('s₁');
  const s3J = tab.columns.indexOf('s₃');

  async function contribution(row, columnJ, calculation, color) {
    const variable = FINAL_ROWS[row][0];

    await calc(
      `Contribution from the ${variable} row`,
      calculation,
      color,
      [
        indicate(tab.cells[row][1], GOLD),
        indicate(tab.cells[row][columnJ], color)
      ]
    );
  }

  // 25: Identify the s₁ column.

  await until(S(25));

  await calc(
    'Read the s₁ column from top to bottom',
    '1     ·     −1     ·     1',
    VIOLET,
    focusAnimations(tab.columnOutline('s₁', VIOLET, true))
  );

  // 26: First contribution.

  await until(S(26));

  await contribution(
    0,
    s1J,
    '3 × 1 = 3',
    CYAN
  );

  // 27: Second contribution.

  await until(S(27));

  await contribution(
    1,
    s1J,
    '2 × (−1) = −2',
    PINK
  );

  // 28: Third contribution.

  await until(S(28));

  await contribution(
    2,
    s1J,
    '0 × 1 = 0',
    VIOLET
  );

  // 29: Sum the contributions.

  await until(S(29));

  await calc(
    'Add the three contributions for s₁',
    '3 − 2 + 0 = 1',
    INK,
    [],
    'zⱼ = 1'
  );

  // 30: Calculate and reveal the reduced cost.

  await until(S(30));

  tab.gainCells.s1 = tab.makeGain(
    -1,
    s1J,
    RED
  );

  await calc(
    'Direct profit of s₁ = 0',
    '0 − 1 = −1',
    RED,
    [
      fadeIn(tab.gainCells.s1)
    ],
    'Reduced cost = −1'
  );

  // ----------------------------------------------------------
  // 31–35: CALCULATE THE REDUCED COST OF s₃
  // ----------------------------------------------------------

  // 31: Identify the s₃ column.

  await until(S(31));

  await calc(
    'Now read the s₃ column',
    '0     ·     1     ·     −1',
    VIOLET,
    focusAnimations(tab.columnOutline('s₃', VIOLET, true))
  );

  // 32: First contribution.

  await until(S(32));

  await contribution(
    0,
    s3J,
    '3 × 0 = 0',
    CYAN
  );

  // 33: Second contribution.

  await until(S(33));

  await contribution(
    1,
    s3J,
    '2 × 1 = 2',
    PINK
  );

  // 34: Third contribution.

  await until(S(34));

  await contribution(
    2,
    s3J,
    '0 × (−1) = 0',
    VIOLET
  );

  // 35: Sum the contributions, then reveal the reduced cost.

  await until(S(35));

  await calc(
    'Add the three contributions for s₃',
    '0 + 2 + 0 = 2',
    INK
  );

  tab.gainCells.s3 = tab.makeGain(
    -2,
    s3J,
    RED
  );

  await calc(
    'Direct profit of s₃ = 0',
    '0 − 2 = −2',
    RED,
    [
      fadeIn(tab.gainCells.s3)
    ],
    'Reduced cost = −2'
  );

  // ----------------------------------------------------------
  // 36–43: TEST AND EXPLAIN OPTIMALITY
  // ----------------------------------------------------------

  // 36: Read the complete final gain row.

  await until(S(36));

  const finalGainOutline = tab.gainOutline(GREEN);

  await calc(
    'Read the full bottom row',
    '0     ·     0     ·     −1     ·     0     ·     −2',
    INK,
    focusAnimations(finalGainOutline)
  );

  // 37: Is any gain positive?

  await until(S(37));

  await calc(
    'Is any gain above zero?',
    'No',
    GREEN,
    [
      indicate(finalGainOutline, GREEN, 0.85)
    ]
  );

  // 38: Explain what the result means for the bakery.

  await until(S(38));

  await calc(
    'No column offers a positive gain',
    'This is the best plan',
    GREEN,
    [
      indicate(tab.cells[0][7], CYAN),
      indicate(tab.cells[1][7], PINK)
    ]
  );

  // 39: Introduce the term optimal.

  await until(S(39));

  await calc(
    'A new word',
    'OPTIMAL',
    GREEN,
    [],
    'The best possible plan'
  );

  // 40: State the mathematical stopping rule.

  await until(S(40));

  await calc(
    'The stopping rule for maximization',
    'cⱼ − zⱼ ≤ 0',
    GREEN,
    [
      indicate(finalGainOutline, GREEN)
    ],
    'Every gain is zero or negative'
  );

  // 41: Repeat the same rule in plain words.

  await until(S(41));

  await calc(
    'What the rule means',
    'No column can add coins',
    GREEN,
    [],
    'Nothing left to improve'
  );

  // 42: Contrast the previous gain row with the current one.
  // The current tableau remains visible.

  await until(S(42));

  const contrastCard = rect(
    0,
    FORM_Y,
    FORM_W,
    FORM_H,
    PINK,
    0.05,
    1.8
  );

  contrastCard.setFill(C.card, 0.96);

  const contrastTitle = text(
    'Before the second pivot',
    P ? 23 : 20,
    PINK,
    0,
    FORM_Y + FORM_H * 0.34,
    FORM_W - 0.4
  );

  const comparisonNames = ['x', 'y', 's₁', 's₂', 's₃'];
  const comparisonValues = [0, '+2', -3, 0, 0];

  const comparisonItems = [];

  const comparisonW = FORM_W - 1.0;
  const comparisonStep = comparisonW / 5;

  let oldPositiveGain = null;

  comparisonNames.forEach((name, j) => {
    const x = -comparisonW / 2 + (j + 0.5) * comparisonStep;

    const columnName = text(
      name,
      P ? 19 : 17,
      BASE_COLORS[name],
      x,
      FORM_Y + FORM_H * 0.06,
      comparisonStep - 0.12
    );

    const value = text(
      comparisonValues[j],
      P ? 29 : 28,
      j === 1 ? GREEN : (j === 2 ? RED : MUTED),
      x,
      FORM_Y - FORM_H * 0.24,
      comparisonStep - 0.15
    );

    if (j === 1) {
      oldPositiveGain = rect(
        x,
        FORM_Y - FORM_H * 0.24,
        comparisonStep - 0.22,
        FORM_H * 0.37,
        GREEN,
        0.07,
        2.2
      );

      comparisonItems.push(oldPositiveGain);
    }

    comparisonItems.push(columnName, value);
  });

  const comparisonGroup = new M.VGroup(
    contrastCard,
    contrastTitle,
    ...comparisonItems
  );

  await play(
    ...remove(formulaNow),
    fadeIn(comparisonGroup)
  );

  formulaNow = comparisonGroup;

  // 43: Return to the current, nonpositive gain row.

  await until(S(43));

  await calc(
    'Now every gain is zero or below',
    'NO POSITIVE GAIN → STOP',
    GREEN,
    [
      indicate(finalGainOutline, GREEN, 0.85)
    ]
  );

  // ----------------------------------------------------------
  // GRAPH COMPONENT
  //
  // Landscape: graph on the left, tableau on the right.
  // Portrait: tableau above, graph below.
  // ----------------------------------------------------------

  const U = P ? 0.91 : 0.76;
  const GX = P ? -2.90 : -6.04;
  const GY = P ? -4.37 : -1.71;

  const g = (x, y) => [
    GX + U * x,
    GY + U * y,
    0
  ];

  function graphText(s, size, color, x, y, maxW = 2) {
    const p = g(x, y);

    return text(
      s,
      size,
      color,
      p[0],
      p[1],
      maxW
    );
  }

  function dotAt(x, y, color, radius = 0.075) {
    const d = new M.Dot({
      point: g(x, y),
      radius,
      color
    });

    d.setFill(color, 1);

    return d;
  }

  function glowAt(x, y, color) {
    const outer = dotAt(x, y, color, P ? 0.25 : 0.23);
    const inner = dotAt(x, y, color, P ? 0.16 : 0.15);
    const core = dotAt(x, y, color, P ? 0.095 : 0.085);

    outer.setFill(color, 0.10);
    inner.setFill(color, 0.28);

    return new M.VGroup(outer, inner, core);
  }

  function arrow(a, b, color, width = 2.5) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];

    const len = Math.hypot(dx, dy);

    const ux = dx / len;
    const uy = dy / len;

    const h = P ? 0.17 : 0.14;
    const w = P ? 0.075 : 0.065;

    const base = [
      b[0] - ux * h,
      b[1] - uy * h,
      0
    ];

    const tip = new M.Polygon({
      vertices: [
        b,
        [base[0] - uy * w, base[1] + ux * w, 0],
        [base[0] + uy * w, base[1] - ux * w, 0]
      ],
      color,
      strokeWidth: 1
    });

    tip.setFill(color, 1);

    return new M.VGroup(
      line(a, base, color, width),
      tip
    );
  }

  const vertices = [
    [0, 0],
    [4, 0],
    [4, 1],
    [2, 3],
    [0, 3]
  ];

  const graphGrid = [];

  for (let x = 1; x <= 5; x++) {
    graphGrid.push(
      line(
        g(x, 0),
        g(x, 3.82),
        MUTED,
        0.45
      )
    );
  }

  for (let y = 1; y <= 3; y++) {
    graphGrid.push(
      line(
        g(0, y),
        g(5.2, y),
        MUTED,
        0.45
      )
    );
  }

  const feasible = new M.Polygon({
    vertices: vertices.map(([x, y]) => g(x, y)),
    color: GREEN,
    strokeWidth: 1.8
  });

  feasible.setFill(GREEN, 0.20);

  const xAxis = arrow(
    g(0, 0),
    g(5.35, 0),
    CYAN
  );

  const yAxis = arrow(
    g(0, 0),
    g(0, 3.98),
    PINK
  );

  const ticks = [];
  const tickSize = P ? 18 : 15;

  for (let x = 0; x <= 5; x++) {
    ticks.push(
      line(
        g(x, -0.055),
        g(x, 0.055),
        CYAN,
        1.3
      ),
      graphText(
        String(x),
        tickSize,
        CYAN,
        x,
        -0.26,
        0.35
      )
    );
  }

  for (let y = 1; y <= 3; y++) {
    ticks.push(
      line(
        g(-0.055, y),
        g(0.055, y),
        PINK,
        1.3
      ),
      graphText(
        String(y),
        tickSize,
        PINK,
        -0.25,
        y,
        0.35
      )
    );
  }

  const xLabel = graphText(
    'x · Standard trays',
    P ? 20 : 18,
    CYAN,
    2.65,
    -0.76,
    P ? 3.6 : 3.5
  );

  const yLabel = graphText(
    'y · Rich trays',
    P ? 20 : 18,
    PINK,
    1.0,
    4.22,
    P ? 2.7 : 2.3
  );

  const constraintSize = P ? 18 : 16;

  const boundaries = new M.VGroup(
    line(
      g(4, 0),
      g(4, 3.82),
      CYAN,
      2.5
    ),
    line(
      g(0, 3),
      g(5.25, 3),
      PINK,
      2.5
    ),
    line(
      g(1.18, 3.82),
      g(5, 0),
      VIOLET,
      2.8
    ),
    graphText(
      'x ≤ 4',
      constraintSize,
      CYAN,
      4.0,
      4.13,
      1.2
    ),
    graphText(
      'y ≤ 3',
      constraintSize,
      PINK,
      5.77,
      3.0,
      1.1
    ),
    graphText(
      'x + y ≤ 5',
      constraintSize,
      VIOLET,
      5.73,
      0.64,
      1.55
    )
  );

  const cornerDots = [];

  vertices.forEach(([x, y]) => {
    const halo = dotAt(
      x,
      y,
      GREEN,
      P ? 0.13 : 0.11
    );

    halo.setFill(GREEN, 0.22);

    cornerDots.push(
      halo,
      dotAt(x, y, GREEN, P ? 0.060 : 0.052)
    );
  });

  const cornerLabels = [
    [0, 0, 0.51, 0.28],
    [4, 0, 3.48, 0.30],
    [2, 3, 2.38, 3.30],
    [0, 3, 0.48, 2.72]
  ];

  const labels = cornerLabels.map(([x, y, lx, ly]) =>
    graphText(
      `(${x},${y})`,
      P ? 16 : 14,
      INK,
      lx,
      ly,
      0.85
    )
  );

  // The objective line passes exactly through (4,1).
  // Its numerical profit is intentionally not displayed here:
  // the next step asks the student to calculate that profit.

  const objectiveLine = new M.DashedLine({
    start: g((14 - 2 * 3.80) / 3, 3.80),
    end: g(14 / 3, 0),
    color: GOLD,
    strokeWidth: 2.0
  });

  const graph = new M.VGroup(
    ...graphGrid,
    feasible,
    xAxis,
    yAxis,
    ...ticks,
    boundaries,
    ...cornerDots,
    ...labels,
    xLabel,
    yLabel,
    objectiveLine
  );

  const optimumDot = glowAt(
    4,
    1,
    GOLD
  );

  const optimumLabel = graphText(
    '(4,1)',
    P ? 23 : 20,
    GOLD,
    4.73,
    1.28,
    1.10
  );

  // ----------------------------------------------------------
  // COMPACT FINAL TABLEAU
  // ----------------------------------------------------------

  const SMALL_CX = P ? 0 : 3.45;
  const SMALL_W = P ? FW - 0.65 : 6.45;
  const SMALL_HEADER = P ? 3.96 : 1.40;
  const SMALL_RH = P ? 0.72 : 0.57;

  const compactTable = makeTable(
    FINAL_ROWS.map(([basis, cb, ...entries]) =>
      [basis, ...entries]
    ),
    {
      gain: true,
      compact: true,
      cx: SMALL_CX,
      width: SMALL_W,
      headerY: SMALL_HEADER,
      rh: SMALL_RH
    }
  );

  const finalGainValues = [0, 0, -1, 0, -2];

  const finalGainTexts = finalGainValues.map((v, k) =>
    compactTable.makeGain(
      v,
      k + 1,
      v < 0 ? RED : MUTED
    )
  );

  const smallGainOutline = compactTable.gainOutline(GREEN);

  // These objects have not appeared before.
  // Grouping them here does not detach any live objects.

  const compactGroup = new M.VGroup(
    compactTable.grid,
    ...compactTable.header,
    ...compactTable.cells.flat().filter(Boolean),
    compactTable.gainLabel,
    ...finalGainTexts
  );

  const compactTitle = text(
    'Optimal tableau',
    P ? 25 : 24,
    GREEN,
    SMALL_CX,
    P ? 4.66 : 2.10,
    SMALL_W - 0.3
  );

  const graphTitle = text(
    'Optimal corner',
    24,
    GOLD,
    -3.75,
    2.10,
    4.6
  );

  const FINAL_BADGE_Y = P ? 0.29 : -1.91;

  // ----------------------------------------------------------
  // 44: SHOW THE OPTIMAL CORNER
  // ----------------------------------------------------------

  await until(S(44));

  await play(
    ...clearAnimations(),
    fadeIn(graph, 0.45),
    fadeIn(compactGroup, 0.45),
    fadeIn(compactTitle),
    ...(P ? [] : [fadeIn(graphTitle)]),
    fadeIn(smallGainOutline),
    fadeIn(optimumDot),
    fadeIn(optimumLabel),
    ...badgeAnimations(
      P ? 'OPTIMAL CORNER · (4,1)' : 'OPTIMAL',
      GREEN,
      SMALL_CX,
      FINAL_BADGE_Y,
      SMALL_W - 0.2
    )
  );

  // ----------------------------------------------------------
  // 45: RECAP THE TWO SIMPLEX PIVOTS
  // ----------------------------------------------------------

  await until(S(45));

  // Draw the exact path through the feasible-region corners:
  // (0,0) → (4,0) → (4,1).

  const firstMove = arrow(
    g(0, 0),
    g(4, 0),
    GOLD,
    3.6
  );

  const secondMove = arrow(
    g(4, 0),
    g(4, 1),
    GOLD,
    3.6
  );

  const startDot = dotAt(
    0,
    0,
    GOLD,
    P ? 0.075 : 0.065
  );

  const firstCornerDot = dotAt(
    4,
    0,
    GOLD,
    P ? 0.075 : 0.065
  );

  await play(
    ...badgeAnimations(
      '(0,0) → (4,0) → (4,1)',
      GOLD,
      SMALL_CX,
      FINAL_BADGE_Y,
      SMALL_W - 0.2
    ),
    fadeIn(startDot),
    fadeIn(firstMove, 0.65),
    fadeIn(firstCornerDot, 0.40)
  );

  await play(
    fadeIn(secondMove, 0.65),
    indicate(optimumDot, GOLD, 0.85)
  );

  // ----------------------------------------------------------
  // 46: THE STOPPING TEST CONFIRMS THE RESULT
  // ----------------------------------------------------------

  await until(S(46));

  await play(
    ...badgeAnimations(
      'NO POSITIVE GAIN · STOP',
      GREEN,
      SMALL_CX,
      FINAL_BADGE_Y,
      SMALL_W - 0.2
    ),
    indicate(smallGainOutline, GREEN, 0.85)
  );

  // ----------------------------------------------------------
  // 47: LEAD INTO READING AND VERIFYING THE SOLUTION
  // ----------------------------------------------------------

  await until(S(47));

  const compactRhsJ = compactTable.columns.indexOf('RHS');

  const finalRhsOutline = compactTable.columnOutline(
    'RHS',
    GOLD
  );

  await play(
    fadeOut(smallGainOutline),
    fadeIn(finalRhsOutline),
    ...badgeAnimations(
      'NEXT · READ AND CHECK THE ANSWER',
      GOLD,
      SMALL_CX,
      FINAL_BADGE_Y,
      SMALL_W - 0.2
    ),
    indicate(compactTable.cells[0][compactRhsJ], CYAN),
    indicate(compactTable.cells[1][compactRhsJ], PINK)
  );

  // All 48 sentence indices have a synchronized beat.
  // Arithmetic and graph coordinates match the supplied narration.
  // No profit answer is revealed before the next step.
  // Engine rendering, font metrics and audio synchronization
  // have not been runtime-tested against the actual lesson engine.

  await until(Math.max(S(47), E(47) - 0.35));

  await clearStage();
}
