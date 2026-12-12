// STEP 03
// V13 — Rewrite the Cost
// Teacher pass: all 37 narration sentences, including YOUR TURN.
// Browser integration and visual rendering remain untested.

export default async function (L) {
  const {
    M, S, E, until, play, show, showA,
    T, pill, P, FW, FH, C
  } = L;

  const X = C.cyan || '#40D9F5';
  const Y = C.pink || '#F58BC8';
  const ART = '#FFAA66';
  const GOLD = C.amber || '#FFD166';
  const V = C.violet || '#AE9AFF';
  const GREEN = C.green || '#50DBA0';
  const INK = C.ink;
  const MUTED = C.muted;

  const W = P ? 6.85 : 11.70;
  const H = P ? 8.90 : 5.18;
  const CY = P ? 0.40 : -0.15;
  const TOP = CY + H / 2;
  const GAP = P ? 1.43 : 0.82;
  const FIRST = TOP - (P ? 1.85 : 1.30);

  const fi = (m, t = 0.36) =>
    new M.FadeIn(m, { runTime: t });

  const fo = (m, t = 0.24) =>
    new M.FadeOut(m, { runTime: t });

  const indicate = (m, color = GOLD, t = 0.65) =>
    new M.Indicate(m, {
      color,
      scaleFactor: 1.04,
      runTime: t
    });

  const variableColors = {
    x: X,
    y: Y,
    a: ART,
    b: ART,
    s: V,
    M: GOLD
  };

  function rowY(i) {
    return FIRST - i * GAP;
  }

  function txt(s, size, color, pos, max = W - 0.80) {
    const t = T(s, size, color, true);

    if (t.getWidth() > max) {
      t.scale(max / t.getWidth());
    }

    t.moveTo(pos);

    return t;
  }

  function mathTokens(s, base = INK) {
    const parts = s.match(/[xyabsM]|[^xyabsM]+/g) || [];

    return parts.map(q => [
      q,
      variableColors[q] || base
    ]);
  }

  function formula(
    tokens,
    pos,
    size,
    max = W - 0.90,
    dim = false
  ) {
    const ts = tokens.map(([s, c]) =>
      T(s, size, dim ? MUTED : c, true)
    );

    const space = 0.025;

    const width = ts.reduce(
      (sum, t) => sum + t.getWidth(),
      0
    ) + space * Math.max(0, ts.length - 1);

    const scale = Math.min(1, max / width);
    let left = pos[0] - width * scale / 2;
    ts.forEach(t => {
      const w = t.getWidth() * scale;
      if (scale < 1) t.scale(scale);
      t.moveTo([left + w / 2, pos[1], pos[2]]);
      left += w + space * scale;
    });

    const anchor = new M.Line({
      start: [pos[0] - width * scale / 2, pos[1], pos[2]],
      end: [pos[0] + width * scale / 2, pos[1], pos[2]],
      strokeWidth: 1
    });
    anchor.setStrokeOpacity(0);
    const group = new M.VGroup(anchor, ...ts);
    return {
      group,
      parts: ts,
      tokens
    };
  }

  const eq = (s, size = 38, dim = false) => ({
    tokens: mathTokens(s),
    size,
    dim
  });

  const plain = (
    s,
    color = INK,
    size = 27,
    dim = false
  ) => ({
    tokens: [[s, color]],
    size,
    dim
  });

  const colored = (
    tokens,
    size = 38,
    dim = false
  ) => ({
    tokens,
    size,
    dim
  });

  // Fixed equation stage.
  // Rows remain in place whenever their content has not changed.

  const border = new M.RoundedRectangle({
    width: W,
    height: H,
    cornerRadius: 0.22,
    color: GOLD,
    strokeWidth: 1.7
  });

  border.setFill(C.card, 0.96);
  border.moveTo([0, CY, 0]);

  const dividerY = TOP - (P ? 1.15 : 0.82);

  const divider = new M.Line({
    start: [-W / 2 + 0.45, dividerY, 0],
    end: [W / 2 - 0.45, dividerY, 0],
    color: GOLD,
    strokeWidth: 1
  });

  divider.setStrokeOpacity(0.32);

  const frame = new M.VGroup(border, divider);

  let frameVisible = false;
  let heading = null;
  let headingKey = '';

  const slots = [
    null,
    null,
    null,
    null,
    null
  ];

  const keys = ['', '', '', '', ''];

  async function board(title, rows, color = GOLD) {
    const incoming = Array.from(
      { length: 5 },
      (_, i) => rows[i] || null
    );

    const nextHeadingKey = title + '|' + color;
    const headingChanged = headingKey !== nextHeadingKey;

    const outgoing = [];
    const appearing = [];

    if (headingChanged && heading) {
      outgoing.push(fo(heading, 0.20));
    }

    for (let i = 0; i < 5; i++) {
      const nextKey = incoming[i]
        ? JSON.stringify(incoming[i])
        : '';

      if (nextKey !== keys[i] && slots[i]) {
        outgoing.push(
          fo(slots[i].group, 0.20)
        );
      }
    }

    if (outgoing.length) {
      await play(...outgoing);
    }

    if (!frameVisible) {
      appearing.push(fi(frame, 0.40));
      frameVisible = true;
    }

    if (headingChanged) {
      heading = txt(
        title,
        P ? 30 : 27,
        color,
        [0, TOP - (P ? 0.58 : 0.40), 0]
      );

      headingKey = nextHeadingKey;
      appearing.push(fi(heading, 0.30));
    }

    for (let i = 0; i < 5; i++) {
      const r = incoming[i];

      const nextKey = r
        ? JSON.stringify(r)
        : '';

      if (nextKey === keys[i]) {
        continue;
      }

      keys[i] = nextKey;

      if (!r) {
        slots[i] = null;
        continue;
      }

      slots[i] = formula(
        r.tokens,
        [0, rowY(i), 0],
        r.size,
        W - 0.90,
        r.dim
      );

      appearing.push(
        fi(slots[i].group, 0.34)
      );
    }

    if (appearing.length) {
      await play(...appearing);
    }
  }

  async function pulseRows(indices, color = GOLD) {
    const animations = indices
      .filter(i => slots[i])
      .map(i => indicate(slots[i].group, color));

    if (animations.length) {
      await play(...animations);
    }
  }

  async function pulseTerms(indices, matcher, color) {
    const marks = [];
    indices.forEach(i => {
      const slot = slots[i];
      if (!slot) return;
      slot.tokens.forEach(([s], j) => {
        if (!matcher(s)) return;
        const text = slot.parts[j];
        const [x, y, z] = text.getCenter();
        const halfWidth = text.getWidth() * 0.32;
        const underlineY = y - text.getHeight() * 0.42;
        marks.push(new M.Line({
          start: [x - halfWidth, underlineY, z],
          end: [x + halfWidth, underlineY, z],
          color,
          strokeWidth: 3
        }));
      });
    });

    if (marks.length) {
      await play(...marks.map(mark => fi(mark, 0.32)));
      await play(...marks.map(mark => fo(mark, 0.32)));
    }
  }

  const startingRowA = eq(
    'x + y − s + a = 3',
    P ? 40 : 46
  );

  const startingRowB = eq(
    'x + 2y + b = 5',
    P ? 40 : 46
  );

  const isolatedA = eq(
    'a = 3 − x − y + s',
    P ? 42 : 49
  );

  const isolatedB = eq(
    'b = 5 − x − 2y',
    P ? 42 : 49
  );

  const originalCost = eq(
    'C = 3x + 2y + Ma + Mb',
    P ? 39 : 47
  );

  const flourCost = colored([
    ['C = ', INK],
    ['3x', X],
    [' + ', INK],
    ['2y', Y]
  ], P ? 43 : 49);

  const expandedA = colored([
    ['+ ', INK],
    ['3M', GOLD],
    [' − Mx', X],
    [' − My', Y],
    [' + Ms', V]
  ], P ? 39 : 47);

  const expandedB = colored([
    ['+ ', INK],
    ['5M', GOLD],
    [' − Mx', X],
    [' − 2My', Y]
  ], P ? 39 : 47);

  function expandedRows(extra1 = null, extra2 = null) {
    return [
      flourCost,
      expandedA,
      expandedB,
      extra1,
      extra2
    ];
  }

  const xTerms = colored([
    ['3x', X],
    [' − Mx', X],
    [' − Mx', X]
  ], P ? 44 : 53);

  const yTerms = colored([
    ['2y', Y],
    [' − My', Y],
    [' − 2My', Y]
  ], P ? 44 : 53);

  // 0 — Present both rows and their current basic values.

  await until(S(0));

  await board('Our starting equations', [
    startingRowA,
    colored([
      ['Current value:   ', MUTED],
      ['a = 3', ART]
    ], P ? 35 : 37),

    startingRowB,
    colored([
      ['Current value:   ', MUTED],
      ['b = 5', ART]
    ], P ? 35 : 37),

    eq('x = y = s = 0', P ? 31 : 34)
  ], ART);

  // 1 — Point to a = 3, then b = 5.

  await until(S(1));

  await pulseRows([1], ART);
  await pulseRows([3], ART);

  // 2 — Name the basic variables without changing the equations.

  await until(S(2));

  await board('Basic variables', [
    startingRowA,
    colored([
      ['Basic variable:   ', MUTED],
      ['a = 3', ART]
    ], P ? 35 : 37),

    startingRowB,
    colored([
      ['Basic variable:   ', MUTED],
      ['b = 5', ART]
    ], P ? 35 : 37),

    plain(
      'Each row gives its current value',
      MUTED,
      P ? 28 : 30
    )
  ], ART);

  await pulseRows([1, 3], ART);

  // 3 — Why rewrite the cost?

  await until(S(3));

  await board('Why rewrite the cost?', [
    null,
    originalCost,
    null,
    colored([
      ['a', ART],
      [' and ', INK],
      ['b', ART],
      [' are inside the cost', MUTED]
    ], P ? 30 : 34),
    null
  ]);

  await pulseTerms(
    [1],
    s => s === 'a' || s === 'b',
    ART
  );

  // 4 — Buying flour changes the artificial amounts.

  await until(S(4));

  await board('Why rewrite the cost?', [
    startingRowA,
    originalCost,
    startingRowB,
    colored([
      ['x', X],
      [', ', INK],
      ['y', Y],
      [' change  →  ', MUTED],
      ['a', ART],
      [', ', INK],
      ['b', ART],
      [' change', MUTED]
    ], P ? 31 : 37),
    null
  ]);

  await pulseRows([3], ART);

  // 5 — The full effect of the flour variables is hidden.

  await until(S(5));

  await board('Why rewrite the cost?', [
    startingRowA,
    originalCost,
    startingRowB,
    colored([
      ['x', X],
      [', ', INK],
      ['y', Y],
      [' change  →  ', MUTED],
      ['a', ART],
      [', ', INK],
      ['b', ART],
      [' change', MUTED]
    ], P ? 31 : 37),

    plain(
      'The full cost change is hidden',
      GOLD,
      P ? 29 : 32
    )
  ]);

  await pulseRows([1], GOLD);

  // 6 — Explain the substitution plan.

  await until(S(6));

  await board('Our plan', [
    plain('1. Isolate the artificial variables', ART, 30),

    colored([
      ['a', ART],
      [', ', INK],
      ['b', ART],
      ['   in terms of   ', MUTED],
      ['x', X],
      [', ', INK],
      ['y', Y],
      [', ', INK],
      ['s', V]
    ], P ? 40 : 47),

    plain('↓', GOLD, 40),

    plain('2. Substitute into the cost', GOLD, 31),

    originalCost
  ]);

  // 7 — Start with the first equation.

  await until(S(7));

  await board('Isolate a in the first row', [
    null,
    startingRowA,
    null,
    null,
    null
  ], ART);

  await pulseTerms(
    [1],
    s => s === 'a',
    ART
  );

  // 8 — Subtract x and y from both sides.

  await until(S(8));

  await board('Isolate a in the first row', [
    eq('x + y − s + a = 3', P ? 38 : 43, true),

    colored([
      ['Subtract ', MUTED],
      ['x', X],
      [' and ', MUTED],
      ['y', Y]
    ], P ? 34 : 37),

    plain('From both sides', MUTED, 27),

    eq('−s + a = 3 − x − y', P ? 40 : 47),

    null
  ], ART);

  // 9 — Add s to both sides.

  await until(S(9));

  await board('Isolate a in the first row', [
    eq('x + y − s + a = 3', P ? 38 : 43, true),

    colored([
      ['Add ', MUTED],
      ['s', V],
      [' to both sides', MUTED]
    ], P ? 34 : 37),

    null,

    eq('−s + a = 3 − x − y', P ? 40 : 47),

    eq('−s + a + s = 3 − x − y + s',
      P ? 35 : 42)
  ], ART);

  // 10 — Reveal the isolated first artificial variable.

  await until(S(10));

  await board('First artificial variable', [
    eq('x + y − s + a = 3', P ? 35 : 39, true),

    eq('−s + a = 3 − x − y', P ? 35 : 39, true),

    plain('↓', ART, 37),

    isolatedA,

    plain('a is now alone', ART, 29)
  ], ART);

  await pulseRows([3], ART);

  // 11 — Begin the second equation.

  await until(S(11));

  await board('Isolate b in the second row', [
    eq('a = 3 − x − y + s', P ? 35 : 40, true),

    null,

    startingRowB,

    null,

    null
  ], ART);

  await pulseTerms(
    [2],
    s => s === 'b',
    ART
  );

  // 12 — Subtract x and 2y from both sides.

  await until(S(12));

  await board('Isolate b in the second row', [
    eq('a = 3 − x − y + s', P ? 35 : 40, true),

    null,

    startingRowB,

    colored([
      ['Subtract ', MUTED],
      ['x', X],
      [' and ', MUTED],
      ['2y', Y]
    ], P ? 34 : 39),

    plain('From both sides', MUTED, 27)
  ], ART);

  // 13 — Reveal the isolated second artificial variable.

  await until(S(13));

  await board('Second artificial variable', [
    eq('a = 3 − x − y + s', P ? 35 : 40, true),

    null,

    eq('x + 2y + b = 5', P ? 38 : 44, true),

    plain('↓', ART, 37),

    isolatedB
  ], ART);

  await pulseRows([4], ART);

  // 14 — Substitute both results into the full cost.

  await until(S(14));

  await board('Substitute into the cost', [
    eq('C = 3x + 2y + Ma + Mb', P ? 34 : 40, true),

    flourCost,

    eq('+ M(3 − x − y + s)', P ? 39 : 47),

    eq('+ M(5 − x − 2y)', P ? 39 : 47),

    plain(
      'Replace a and b by their expressions',
      MUTED,
      P ? 27 : 30
    )
  ]);

  // 15 — Distribute M through the first expression.

  await until(S(15));

  await board('Expand the first product', [
    flourCost,

    eq('M(3 − x − y + s)', P ? 38 : 45),

    expandedA,

    eq('+ M(5 − x − 2y)', P ? 35 : 42, true),

    plain('Multiply every term by M', GOLD, 28)
  ]);

  await pulseRows([2], GOLD);

  // 16 — Distribute M through the second expression.

  await until(S(16));

  await board('Expand the second product', [
    flourCost,

    expandedA,

    eq('M(5 − x − 2y)', P ? 38 : 45),

    expandedB,

    plain('Multiply every term by M', GOLD, 28)
  ]);

  await pulseRows([3], GOLD);

  // 17 — Collect the two constant terms.

  await until(S(17));

  await board(
    'Collect the starting terms',
    expandedRows(
      null,
      eq('3M + 5M = 8M', P ? 47 : 58)
    )
  );

  await pulseTerms(
    [1, 2],
    s => s === '3M' || s === '5M',
    GOLD
  );

  // 18 — Confirm that the original starting cost is preserved.

  await until(S(18));

  await board(
    'Collect the starting terms',
    expandedRows(
      plain('The starting cost is unchanged', MUTED, 28),
      eq('3M + 5M = 8M', P ? 47 : 58)
    )
  );

  await pulseRows([4], GOLD);

  // 19 — Introduce collecting terms by variable.

  await until(S(19));

  await board(
    'Collect terms by variable',
    expandedRows(
      colored([
        ['x', X],
        ['       ', INK],
        ['y', Y],
        ['       ', INK],
        ['s', V]
      ], P ? 49 : 57),

      plain(
        'Group terms with the same variable',
        MUTED,
        P ? 27 : 30
      )
    )
  );

  // 20 — Explain what a coefficient is.

  await until(S(20));

  await board(
    'What is a coefficient?',
    expandedRows(
      colored([
        ['3', GOLD],
        ['x', X]
      ], P ? 53 : 63),

      colored([
        ['3', GOLD],
        [' is the coefficient in this term', INK]
      ], P ? 29 : 33)
    )
  );

  await pulseTerms(
    [3],
    s => s === '3',
    GOLD
  );

  // 21 — Explain the meaning of a collected cost coefficient.

  await until(S(21));

  await board(
    'Meaning of a coefficient',
    expandedRows(
      plain(
        'One more unit of a variable',
        INK,
        P ? 30 : 34
      ),

      plain(
        'Cost changes by its collected coefficient',
        GOLD,
        P ? 27 : 31
      )
    )
  );

  await pulseRows([4], GOLD);

  // 22 — Find all terms containing x.

  await until(S(22));

  await board(
    'Collect the x terms',
    expandedRows(
      colored([
        ['Find every term containing ', INK],
        ['x', X]
      ], P ? 34 : 39),

      null
    ),
    X
  );

  await pulseTerms(
    [0, 1, 2],
    s => s.includes('x'),
    X
  );

  // 23 — Gather the three x terms.

  await until(S(23));

  await board(
    'Collect the x terms',
    expandedRows(
      xTerms,
      null
    ),
    X
  );

  await pulseRows([3], X);

  // 24 — Collect their numerical coefficients.

  await until(S(24));

  await board(
    'Collect the x terms',
    expandedRows(
      xTerms,

      eq('3 − M − M = 3 − 2M', P ? 39 : 49)
    ),
    X
  );

  // 25 — Confirm the coefficient of x.

  await until(S(25));

  await board(
    'Coefficient of x',
    expandedRows(
      xTerms,

      colored([
        ['3 − 2M', GOLD],
        ['   ← coefficient of ', MUTED],
        ['x', X]
      ], P ? 35 : 43)
    ),
    X
  );

  await pulseTerms(
    [4],
    s => s === '3 − 2M',
    GOLD
  );

  // 26 — Set the student task.
  // Keep the expanded cost visible without highlighting the answer.

  await until(S(26));

  await board(
    'Now try y yourself',
    expandedRows(
      colored([
        ['Coefficient of ', INK],
        ['y', Y],
        [' = ?', GOLD]
      ], P ? 39 : 46),

      plain('Take a pen and work it out', MUTED, 29)
    ),
    Y
  );

  // 27 — Seven seconds of silent independent practice.
  // The expanded expression remains visible.
  // Seven countdown dots disappear over the pause.

  await until(S(27));

  await board(
    'Now try y yourself',
    expandedRows(),
    Y
  );

  const pauseY = (rowY(3) + rowY(4)) / 2;
  const pauseW = W - 0.80;
  const pauseH = P ? 2.55 : 1.48;

  const pauseBackground = new M.RoundedRectangle({
    width: pauseW,
    height: pauseH,
    cornerRadius: 0.20,
    color: Y,
    strokeWidth: 1.5
  });

  pauseBackground.setFill(C.card, 0.98);
  pauseBackground.moveTo([0, pauseY, 0]);

  const ringX = pauseW / 2 - (P ? 0.85 : 1.00);
  const textX = P ? -0.65 : -0.75;
  const textMax = pauseW - (P ? 2.10 : 2.45);

  const pauseTitle = txt(
    'YOUR TURN',
    P ? 30 : 28,
    Y,
    [
      textX,
      pauseY + (P ? 0.72 : 0.40),
      0
    ],
    textMax
  );

  const pauseTask = txt(
    'Coefficient of y = ?',
    P ? 40 : 43,
    INK,
    [textX, pauseY, 0],
    textMax
  );

  const pauseHint = txt(
    'Collect the y terms',
    P ? 26 : 25,
    MUTED,
    [
      textX,
      pauseY - (P ? 0.72 : 0.40),
      0
    ],
    textMax
  );

  const pauseCard = new M.VGroup(
    pauseBackground,
    pauseTitle,
    pauseTask,
    pauseHint
  );

  const dotCount = 7;
  const ringRadius = P ? 0.53 : 0.45;
  const dotSize = P ? 0.14 : 0.115;

  const dots = [];

  for (let j = 0; j < dotCount; j++) {
    const angle =
      Math.PI / 2 -
      j * 2 * Math.PI / dotCount;

    const dot = new M.RoundedRectangle({
      width: dotSize,
      height: dotSize,
      cornerRadius: dotSize / 2,
      color: Y,
      strokeWidth: 0.5
    });

    dot.setFill(Y, 1);

    dot.moveTo([
      ringX + ringRadius * Math.cos(angle),
      pauseY + ringRadius * Math.sin(angle),
      0
    ]);

    dots.push(dot);
  }

  const timerLabel = txt(
    '7 s',
    P ? 21 : 19,
    MUTED,
    [ringX, pauseY, 0],
    ringRadius * 1.45
  );

  await play(
    fi(pauseCard, 0.25),
    fi(timerLabel, 0.25),
    ...dots.map(d => fi(d, 0.25))
  );

  const pauseStart = S(27);
  const pauseEnd = E(27);
  const pauseDuration = Math.max(
    0.1,
    pauseEnd - pauseStart
  );

  for (let j = 0; j < dotCount; j++) {
    const tick =
      pauseStart +
      pauseDuration * (j + 1) / dotCount;

    await until(
      Math.max(pauseStart, tick - 0.18)
    );

    if (j === dotCount - 1) {
      await play(
        fo(dots[j], 0.16),
        fo(timerLabel, 0.16)
      );
    } else {
      await play(fo(dots[j], 0.16));
    }
  }

  await until(E(27));

  // 28 — Begin checking the answer with the real flour cost.

  await until(S(28));

  await play(fo(pauseCard, 0.25));

  await board(
    'Collect the y terms',
    expandedRows(
      colored([
        ['2y', Y]
      ], P ? 48 : 57),

      plain('From the flour cost', MUTED, 29)
    ),
    Y
  );

  await pulseTerms(
    [0],
    s => s === '2y',
    Y
  );

  // 29 — Add the two contributions from artificial costs.

  await until(S(29));

  await board(
    'Collect the y terms',
    expandedRows(
      yTerms,

      plain(
        'Flour cost and both artificial costs',
        MUTED,
        P ? 27 : 30
      )
    ),
    Y
  );

  await pulseTerms(
    [1, 2],
    s => s.includes('y'),
    Y
  );

  // 30 — Perform the coefficient calculation.

  await until(S(30));

  await board(
    'Collect the y terms',
    expandedRows(
      yTerms,

      eq('2 − M − 2M = 2 − 3M', P ? 39 : 49)
    ),
    Y
  );

  // 31 — Reveal the collected coefficient of y.

  await until(S(31));

  await board(
    'Coefficient of y',
    expandedRows(
      yTerms,

      colored([
        ['2 − 3M', GOLD],
        ['   ← coefficient of ', MUTED],
        ['y', Y]
      ], P ? 35 : 43)
    ),
    Y
  );

  await pulseTerms(
    [4],
    s => s === '2 − 3M',
    GOLD
  );

  // 32 — Collect the surplus variable.
  // It occurs only once in the expanded cost.

  await until(S(32));

  await board(
    'Collect the surplus term',
    expandedRows(
      eq('Ms', P ? 52 : 65),

      colored([
        ['M', GOLD],
        [' is the coefficient of ', INK],
        ['s', V]
      ], P ? 31 : 38)
    ),
    V
  );

  await pulseTerms(
    [1],
    s => s.includes('Ms'),
    V
  );

  await pulseRows([4], V);

  // Prepare the completed objective.
  // Portrait uses stacked terms to preserve readable sizes.

  const finalPortraitRows = [
    eq('C = 8M', 48),

    colored([
      ['+ ', INK],
      ['(3 − 2M)', GOLD],
      ['x', X]
    ], 46),

    colored([
      ['+ ', INK],
      ['(2 − 3M)', GOLD],
      ['y', Y]
    ], 46),

    colored([
      ['+ ', INK],
      ['M', GOLD],
      ['s', V]
    ], 46),

    plain(
      'Starting cost + variable terms',
      MUTED,
      28
    )
  ];

  const finalLandscapeRows = [
    plain('Starting cost', MUTED, 29),

    eq('8M', 53),

    colored([
      ['C = ', INK],
      ['8M', GOLD],
      [' + ', INK],
      ['(3 − 2M)x', X],
      [' + ', INK],
      ['(2 − 3M)y', Y],
      [' + ', INK],
      ['Ms', V]
    ], 48),

    null,

    plain(
      'Starting cost + variable terms',
      MUTED,
      29
    )
  ];

  // 33 — Assemble the rewritten cost.

  await until(S(33));

  await board(
    'The rewritten cost',
    P ? finalPortraitRows : finalLandscapeRows,
    GREEN
  );

  if (P) {
    await pulseRows([0], GOLD);
  } else {
    await pulseRows([1], GOLD);
  }

  // 34 — Read the three coefficients individually.

  await until(S(34));

  if (P) {
    await pulseRows([1], X);
    await pulseRows([2], Y);
    await pulseRows([3], V);
  } else {
    await pulseTerms(
      [2],
      s => s === '(3 − 2M)x',
      X
    );

    await pulseTerms(
      [2],
      s => s === '(2 − 3M)y',
      Y
    );

    await pulseTerms(
      [2],
      s => s === 'Ms',
      V
    );
  }

  // 35 — Recap the two mathematical operations.
  // Keep the completed cost visible throughout.

  await until(S(35));

  const recap = colored([
    ['Substitute', ART],
    ['   →   ', MUTED],
    ['Collect coefficients', GOLD]
  ], P ? 29 : 34);

  if (P) {
    await board(
      'Remember the two moves',
      [
        ...finalPortraitRows.slice(0, 4),
        recap
      ],
      GREEN
    );
  } else {
    await board(
      'Remember the two moves',
      [
        finalLandscapeRows[0],
        finalLandscapeRows[1],
        finalLandscapeRows[2],
        null,
        recap
      ],
      GREEN
    );
  }

  await pulseRows([4], GOLD);

  // 36 — Lead into the next step without revealing the choice.

  await until(S(36));

  const nextPrompt = colored([
    ['Which flour lowers the cost more?', INK]
  ], P ? 30 : 35);

  if (P) {
    await board(
      'Next: compare the coefficients',
      [
        ...finalPortraitRows.slice(0, 4),
        nextPrompt
      ],
      GREEN
    );

    await play(
      indicate(slots[1].group, X, 0.85),
      indicate(slots[2].group, Y, 0.85)
    );
  } else {
    await board(
      'Next: compare the coefficients',
      [
        finalLandscapeRows[0],
        finalLandscapeRows[1],
        finalLandscapeRows[2],
        null,
        nextPrompt
      ],
      GREEN
    );

    await pulseTerms(
      [2],
      s =>
        s === '(3 − 2M)x' ||
        s === '(2 − 3M)y',
      GOLD
    );
  }

  // Hold the completed equation until the narration finishes.

  await until(E(36) - 0.07);

  // Clear every remaining object.

  const remaining = [];

  if (frameVisible) {
    remaining.push(fo(frame, 0.50));
  }

  if (heading) {
    remaining.push(fo(heading, 0.50));
  }

  slots.forEach(slot => {
    if (slot) {
      remaining.push(
        fo(slot.group, 0.50)
      );
    }
  });

  if (remaining.length) {
    await play(...remaining);
  }
}
