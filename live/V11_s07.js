// STEP 07
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // V11 — Choose the Second Pivot
  // Teacher pass: all 39 sentences, including the seven-second exercise.
  // Keep the approved tableau style, with calm, sequential calculations.
  // Landscape and portrait layouts are handled independently.

  const CYAN = C.cyan || '#38D9FF';
  const PINK = '#F472B6';
  const GOLD = C.amber || '#FBBF24';
  const GREEN = C.green || '#50DCA0';
  const VIOLET = C.violet || '#A78BFA';
  const INK = C.ink;
  const MUTED = C.muted;
  const RED = '#FB7185';

  const active = new Set();

  // ----------------------------------------------------------
  // SHARED HELPERS
  // ----------------------------------------------------------

  function text(s, size, color, x, y, maxWidth = FW - 1, bold = true) {
    const t = T(String(s), size, color, bold);
    const w = t.getWidth();

    if (w > maxWidth) t.scale(maxWidth / w);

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

  function dot(x, y, radius, color, opacity = 1) {
    const d = new M.Dot({
      point: [x, y, 0],
      radius,
      color
    });

    d.setFill(color, opacity);
    return d;
  }

  function fadeIn(o, duration = 0.35) {
    active.add(o);
    return new M.FadeIn(o, { runTime: duration });
  }

  function fadeOut(o, duration = 0.25) {
    active.delete(o);
    return new M.FadeOut(o, { runTime: duration });
  }

  function pulse(o, color = GOLD, duration = 0.7) {
    return new M.Indicate(o, {
      color,
      runTime: duration
    });
  }

  async function clearStage() {
    const objects = [...active];

    if (objects.length) {
      await play(...objects.map(o => fadeOut(o)));
    }
  }

  const fmt = value => String(value).replace(/-/g, '−');

  // ----------------------------------------------------------
  // TABLEAU GEOMETRY
  // ----------------------------------------------------------

  const W = P ? FW - 0.55 : 11.8;
  const LEFT = -W / 2;

  const WEIGHTS = [
    1.00, 0.85,
    0.85, 0.85, 0.85, 0.85, 0.85,
    1.00, 1.30
  ];

  const totalWeight = WEIGHTS.reduce((a, b) => a + b, 0);
  const widths = WEIGHTS.map(w => W * w / totalWeight);

  const X = widths.map((w, j) =>
    LEFT + widths.slice(0, j).reduce((a, b) => a + b, 0) + w / 2
  );

  const HEADER = P ? 4.15 : 1.90;
  const RH = P ? 1.13 : 0.67;

  const Y = [
    HEADER - RH,
    HEADER - 2 * RH,
    HEADER - 3 * RH
  ];

  const GAIN_Y = HEADER - 4 * RH - 0.06;
  const TOP = HEADER + RH * 0.48;
  const BOTTOM = GAIN_Y - RH * 0.48;

  const FORM_Y = P ? -2.55 : -1.96;
  const FORM_W = P ? FW - 0.70 : 10.7;
  const FORM_H = P ? 2.55 : 1.36;

  const NUM_SIZE = P ? 25 : 29;
  const HEADER_SIZE = P ? 19 : 21;

  const headers = [
    'Basis', 'cᴮ', 'x', 'y', 's₁', 's₂', 's₃', 'RHS', 'Ratio'
  ];

  const columnColors = [
    MUTED, GOLD, CYAN, PINK,
    VIOLET, VIOLET, VIOLET,
    INK, GOLD
  ];

  const rows = [
    ['x',  '', 1, 0,  1, 0, 0, 4, ''],
    ['s₂', '', 0, 1,  0, 1, 0, 3, ''],
    ['s₃', '', 0, 1, -1, 0, 1, 1, '']
  ];

  function cell(value, r, j, color = columnColors[j]) {
    return text(
      fmt(value),
      NUM_SIZE,
      color,
      X[j],
      Y[r],
      widths[j] - 0.12
    );
  }

  const background = rect(
    0, (TOP + BOTTOM) / 2,
    W, TOP - BOTTOM,
    MUTED, 0.06, 1
  );

  background.setFill(C.card, 0.78);

  const headerBand = rect(
    0, HEADER,
    W - 0.05, RH * 0.91,
    VIOLET, 0.055, 0.5
  );

  const gainBand = rect(
    0, GAIN_Y,
    W - 0.05, RH * 0.91,
    GREEN, 0.045, 0.5
  );

  const separators = [];

  for (let r = 0; r < 4; r++) {
    const yy = HEADER - (r + 0.5) * RH;

    separators.push(
      line([LEFT, yy, 0], [-LEFT, yy, 0], MUTED, 0.8)
    );
  }

  [1, 6, 7].forEach(j => {
    const xx = X[j] + widths[j] / 2;

    separators.push(
      line([xx, TOP, 0], [xx, BOTTOM, 0], MUTED, 1.2)
    );
  });

  const grid = new M.VGroup(
    background,
    headerBand,
    gainBand,
    ...separators
  );

  const head = headers.map((s, j) =>
    text(
      s,
      HEADER_SIZE,
      columnColors[j],
      X[j],
      HEADER,
      widths[j] - 0.12
    )
  );

  const cells = rows.map((row, r) =>
    row.map((v, j) => {
      if (v === '') return null;

      const color = j === 0
        ? (r === 0 ? CYAN : VIOLET)
        : columnColors[j];

      return cell(v, r, j, color);
    })
  );

  const gainLabel = text(
    'cⱼ − zⱼ',
    P ? 17 : 20,
    GREEN,
    (X[0] + X[1]) / 2,
    GAIN_Y,
    widths[0] + widths[1] - 0.15
  );

  const gains = {};

  function gain(value, j, color) {
    return text(
      value,
      NUM_SIZE + 2,
      color,
      X[j],
      GAIN_Y,
      widths[j] - 0.12
    );
  }

  // ----------------------------------------------------------
  // INDEPENDENT HIGHLIGHTS
  // ----------------------------------------------------------

  let focus = null;
  let formulaNow = null;
  let ratioOutline = null;
  let pivotOutline = null;

  function colBox(j, color, includeGain = false) {
    const low = includeGain
      ? GAIN_Y - RH * 0.45
      : Y[2] - RH * 0.44;

    const high = HEADER + RH * 0.43;

    return rect(
      X[j],
      (high + low) / 2,
      widths[j] - 0.07,
      high - low,
      color,
      0.055,
      2.5
    );
  }

  function cellBox(r, j, color) {
    return rect(
      X[j],
      Y[r],
      widths[j] - 0.11,
      RH * 0.82,
      color,
      0.10,
      2.8
    );
  }

  function rowBox(r, color) {
    return rect(
      0,
      Y[r],
      W - 0.10,
      RH * 0.85,
      color,
      0.035,
      2.0
    );
  }

  function gainBox(color) {
    const left = X[2] - widths[2] / 2;
    const right = X[6] + widths[6] / 2;

    return rect(
      (left + right) / 2,
      GAIN_Y,
      right - left - 0.06,
      RH * 0.84,
      color,
      0.045,
      2.2
    );
  }

  async function setFocus(next) {
    if (focus) {
      await play(fadeOut(focus, 0.20));
    }

    focus = next;

    if (focus) {
      await play(fadeIn(focus, 0.25));
    }
  }

  async function highlight(j, color, includeGain = false) {
    await setFocus(colBox(j, color, includeGain));
  }

  // ----------------------------------------------------------
  // FORMULA AND PICTURE CARDS
  // ----------------------------------------------------------

  function cardBackground(color) {
    const box = rect(
      0,
      FORM_Y,
      FORM_W,
      FORM_H,
      color,
      0.045,
      1.8
    );

    box.setFill(C.card, 0.96);
    return box;
  }

  function formula(label, calculation, color = INK) {
    const box = cardBackground(color);

    const small = text(
      label,
      P ? 22 : 19,
      color,
      0,
      FORM_Y + FORM_H * 0.25,
      FORM_W - 0.50
    );

    const large = text(
      calculation,
      P ? 33 : 35,
      color,
      0,
      FORM_Y - FORM_H * 0.13,
      FORM_W - 0.55
    );

    return new M.VGroup(box, small, large);
  }

  async function setCard(next, extra = []) {
    if (formulaNow) {
      await play(fadeOut(formulaNow, 0.20));
    }

    formulaNow = next;

    await play(
      fadeIn(formulaNow, 0.30),
      ...extra
    );
  }

  async function calc(label, calculation, color = INK, extra = []) {
    await setCard(
      formula(label, calculation, color),
      extra
    );
  }

  function tray(x, y, color, size = 1) {
    const outer = rect(
      x, y,
      1.08 * size,
      0.52 * size,
      color,
      0.16,
      2
    );

    const inset = rect(
      x, y,
      0.90 * size,
      0.36 * size,
      color,
      0.10,
      1
    );

    const rolls = [];

    for (let i = 0; i < 3; i++) {
      rolls.push(
        rect(
          x + (i - 1) * 0.25 * size,
          y,
          0.19 * size,
          0.25 * size,
          GOLD,
          0.70,
          0.8
        )
      );
    }

    return new M.VGroup(outer, inset, ...rolls);
  }

  function coin(x, y, size = 1) {
    const outer = dot(x, y, 0.15 * size, GOLD, 0.95);
    const inner = dot(x, y, 0.10 * size, GOLD, 0.25);

    const mark = text(
      '•',
      17 * size,
      C.card,
      x,
      y,
      0.17 * size
    );

    return new M.VGroup(outer, inner, mark);
  }

  function productionCard() {
    const box = cardBackground(CYAN);

    const title = text(
      'Current production',
      P ? 22 : 19,
      INK,
      0,
      FORM_Y + FORM_H * 0.31,
      FORM_W - 0.45
    );

    const scale = P ? 0.80 : 0.68;
    const spacing = P ? 0.89 : 0.87;
    const center = P ? -0.72 : -1.0;
    const trayY = FORM_Y - (P ? 0.12 : 0.02);

    const trays = [];

    for (let i = 0; i < 4; i++) {
      trays.push(
        tray(
          center + (i - 1.5) * spacing,
          trayY,
          CYAN,
          scale
        )
      );
    }

    const xLabel = text(
      'x = 4',
      P ? 26 : 24,
      CYAN,
      center,
      FORM_Y - FORM_H * 0.31,
      2.5
    );

    const dividerX = P ? 1.47 : 1.44;

    const divider = line(
      [dividerX, FORM_Y + FORM_H * 0.14, 0],
      [dividerX, FORM_Y - FORM_H * 0.36, 0],
      MUTED,
      1
    );

    const noRich = text(
      'y = 0',
      P ? 29 : 29,
      PINK,
      P ? 2.38 : 3.0,
      FORM_Y - FORM_H * 0.04,
      P ? 1.45 : 2.2
    );

    return new M.VGroup(
      box,
      title,
      ...trays,
      xLabel,
      divider,
      noRich
    );
  }

  function mixerCard(label, profit = null) {
    const box = cardBackground(VIOLET);

    const title = text(
      label,
      P ? 22 : 19,
      VIOLET,
      0,
      FORM_Y + FORM_H * 0.30,
      FORM_W - 0.55
    );

    const centerX = P ? -1.15 : -1.50;
    const slotW = P ? 0.60 : 0.68;
    const spacing = P ? 0.69 : 0.77;
    const slotY = FORM_Y - (P ? 0.04 : 0.08);

    const mixer = rect(
      centerX,
      slotY,
      spacing * 5 + 0.13,
      P ? 0.83 : 0.65,
      VIOLET,
      0.09,
      1.5
    );

    const slots = [];

    for (let i = 0; i < 5; i++) {
      const xx = centerX + (i - 2) * spacing;

      slots.push(
        rect(
          xx,
          slotY,
          slotW,
          P ? 0.61 : 0.48,
          i < 4 ? CYAN : GOLD,
          i < 4 ? 0.65 : 0.04,
          i < 4 ? 1.2 : 2.8
        )
      );
    }

    const note = text(
      profit === null ? '1 slot free' : `${profit} coins`,
      P ? 25 : 27,
      GOLD,
      P ? 2.00 : 2.70,
      slotY,
      P ? 2.30 : 3.50
    );

    const parts = [box, title, mixer, ...slots, note];

    if (P) {
      parts.push(
        text(
          'Four slots used',
          19,
          CYAN,
          centerX,
          FORM_Y - FORM_H * 0.34,
          3.5
        )
      );
    }

    return new M.VGroup(...parts);
  }

  function extraTrayCard() {
    const box = cardBackground(GREEN);

    const title = text(
      'Keep all four standard trays',
      P ? 21 : 19,
      CYAN,
      0,
      FORM_Y + FORM_H * 0.31,
      FORM_W - 0.5
    );

    const yy = FORM_Y - (P ? 0.04 : 0.08);
    const iconX = P ? -2.10 : -3.40;

    const rich = tray(iconX, yy, PINK, P ? 0.87 : 0.90);

    const addLabel = text(
      '+1 rich tray',
      P ? 23 : 25,
      PINK,
      P ? -0.55 : -1.63,
      yy,
      P ? 1.85 : 2.20
    );

    const coins = [
      coin(P ? 1.00 : 0.70, yy, 0.95),
      coin(P ? 1.35 : 1.06, yy, 0.95)
    ];

    const result = text(
      '+2 coins',
      P ? 25 : 29,
      GREEN,
      P ? 2.45 : 3.15,
      yy,
      P ? 1.60 : 2.60
    );

    return new M.VGroup(
      box,
      title,
      rich,
      addLabel,
      ...coins,
      result
    );
  }

  function lostTrayCard() {
    const box = cardBackground(RED);

    const title = text(
      'One portion of standard dough unused',
      P ? 21 : 19,
      INK,
      0,
      FORM_Y + FORM_H * 0.31,
      FORM_W - 0.50
    );

    const yy = FORM_Y - (P ? 0.07 : 0.08);
    const iconX = P ? -2.25 : -3.65;

    const standard = tray(iconX, yy, CYAN, 0.90);

    const cross = new M.VGroup(
      line(
        [iconX - 0.40, yy - 0.20, 0],
        [iconX + 0.40, yy + 0.20, 0],
        RED,
        3
      ),
      line(
        [iconX - 0.40, yy + 0.20, 0],
        [iconX + 0.40, yy - 0.20, 0],
        RED,
        3
      )
    );

    const trayLoss = text(
      '−1 tray',
      P ? 23 : 26,
      CYAN,
      P ? -0.85 : -1.90,
      yy,
      P ? 1.55 : 2.20
    );

    const coinStart = P ? 0.40 : 0.40;

    const coins = [
      coin(coinStart, yy, 0.85),
      coin(coinStart + 0.34, yy, 0.85),
      coin(coinStart + 0.68, yy, 0.85)
    ];

    const loss = text(
      '−3 coins',
      P ? 25 : 29,
      RED,
      P ? 2.43 : 3.30,
      yy,
      P ? 1.65 : 2.60
    );

    return new M.VGroup(
      box,
      title,
      standard,
      cross,
      trayLoss,
      ...coins,
      loss
    );
  }

  // ----------------------------------------------------------
  // 00–04: CURRENT PLAN AND THE NEED FOR REDUCED COSTS
  // ----------------------------------------------------------

  await until(S(0));

  await play(
    fadeIn(grid),
    ...head.slice(0, 8)
      .filter((_, j) => j !== 1)
      .map(o => fadeIn(o)),
    ...cells.flat().filter(Boolean).map(o => fadeIn(o))
  );

  await setCard(productionCard());

  await until(S(1));

  await setCard(
    mixerCard('One mixer slot remains', 12),
    [pulse(cells[2][7], GOLD)]
  );

  await until(S(2));

  await calc(
    'Can we improve the current plan?',
    'Which column adds profit?',
    GOLD
  );

  await until(S(3));

  await calc(
    'Calculate the reduced costs again',
    'cⱼ − zⱼ',
    GREEN,
    [fadeIn(gainLabel)]
  );

  await until(S(4));

  await calc(
    'Profit given up when the plan changes',
    'zⱼ is not always zero',
    GOLD
  );

  // ----------------------------------------------------------
  // 05–09: BASIC VARIABLES AND THEIR PROFITS
  // ----------------------------------------------------------

  await until(S(5));

  await highlight(0, VIOLET);

  await calc(
    'Basic variables',
    'x     ·     s₂     ·     s₃',
    INK,
    [
      pulse(cells[0][0], CYAN),
      pulse(cells[1][0], VIOLET),
      pulse(cells[2][0], VIOLET)
    ]
  );

  await until(S(6));

  cells[0][1] = cell(3, 0, 1, GOLD);

  await highlight(1, GOLD);

  await calc(
    'Profit of the x row',
    '3 coins per standard tray',
    CYAN,
    [
      fadeIn(head[1]),
      fadeIn(cells[0][1]),
      pulse(cells[0][0], CYAN)
    ]
  );

  await until(S(7));

  cells[1][1] = cell(0, 1, 1, GOLD);
  cells[2][1] = cell(0, 2, 1, GOLD);

  await calc(
    'Unused amounts earn no profit',
    's₂: 0     ·     s₃: 0',
    VIOLET,
    [
      fadeIn(cells[1][1]),
      fadeIn(cells[2][1]),
      pulse(cells[1][0], VIOLET),
      pulse(cells[2][0], VIOLET)
    ]
  );

  await until(S(8));

  await calc(
    'Row profits',
    '3     ·     0     ·     0',
    GOLD,
    [
      pulse(cells[0][1], GOLD),
      pulse(cells[1][1], GOLD),
      pulse(cells[2][1], GOLD)
    ]
  );

  await until(S(9));

  await calc(
    'Multiply each entry by its row profit, then add',
    'zⱼ = Σ (entry × row profit)',
    GOLD
  );

  // ----------------------------------------------------------
  // 10–17: REDUCED COST OF y
  // ----------------------------------------------------------

  await until(S(10));

  await highlight(3, PINK);

  await calc(
    'Read the y column',
    '0     ·     1     ·     1',
    PINK,
    [
      pulse(cells[0][3], PINK),
      pulse(cells[1][3], PINK),
      pulse(cells[2][3], PINK)
    ]
  );

  await until(S(11));

  await calc(
    'First row · Standard trays',
    '3 × 0 = 0',
    CYAN,
    [
      pulse(cells[0][1], GOLD),
      pulse(cells[0][3], PINK)
    ]
  );

  await until(S(12));

  await calc(
    'Second row · Unused rich dough',
    '0 × 1 = 0',
    VIOLET,
    [
      pulse(cells[1][1], GOLD),
      pulse(cells[1][3], PINK)
    ]
  );

  await until(S(13));

  await calc(
    'Third row · Unused mixer space',
    '0 × 1 = 0',
    VIOLET,
    [
      pulse(cells[2][1], GOLD),
      pulse(cells[2][3], PINK)
    ]
  );

  await until(S(14));

  await calc(
    'Add the three contributions for y',
    'zⱼ = 0 + 0 + 0 = 0',
    PINK
  );

  await until(S(15));

  await calc(
    'Direct profit − profit given up',
    '2 − 0 = +2',
    GREEN
  );

  await until(S(16));

  gains.y = gain('+2', 3, GREEN);

  await highlight(3, PINK, true);

  await calc(
    'Reduced cost of y',
    '+2 coins per unit',
    GREEN,
    [fadeIn(gains.y)]
  );

  await play(pulse(gains.y, GREEN));

  await until(S(17));

  await setCard(
    extraTrayCard(),
    [pulse(gains.y, GREEN)]
  );

  // ----------------------------------------------------------
  // 18–20: STUDENT EXERCISE
  // Do not reveal any products or results before sentence 21.
  // ----------------------------------------------------------

  await until(S(18));

  await highlight(4, VIOLET);

  await calc(
    'Your turn · Read the s₁ column',
    '1     ·     0     ·     −1',
    VIOLET,
    [
      pulse(cells[0][4], VIOLET),
      pulse(cells[1][4], VIOLET),
      pulse(cells[2][4], VIOLET)
    ]
  );

  await until(S(19));

  await calc(
    'Multiply, add, then subtract from zero',
    '0 − (3 × 1 + 0 × 0 + 0 × (−1))',
    GOLD,
    [
      pulse(cells[0][1], GOLD),
      pulse(cells[1][1], GOLD),
      pulse(cells[2][1], GOLD)
    ]
  );

  await until(S(20));

  const turnBox = cardBackground(GOLD);

  const ringX = FORM_W / 2 - (P ? 0.83 : 0.88);
  const ringY = FORM_Y - (P ? 0.04 : 0.01);
  const ringRadius = P ? 0.48 : 0.43;

  const taskCenterX = P ? -0.72 : -0.65;
  const taskWidth = FORM_W - (P ? 2.20 : 2.25);

  const turnTitle = text(
    'YOUR TURN',
    P ? 25 : 21,
    GOLD,
    taskCenterX,
    FORM_Y + FORM_H * 0.30,
    taskWidth
  );

  const turnParts = [turnBox, turnTitle];

  if (P) {
    turnParts.push(
      text(
        '0 − (3 × 1 + 0 × 0',
        28,
        INK,
        taskCenterX,
        FORM_Y + 0.06,
        taskWidth
      ),
      text(
        '+ 0 × (−1)) = ?',
        28,
        INK,
        taskCenterX,
        FORM_Y - 0.52,
        taskWidth
      ),
      text(
        'Work it out on paper',
        17,
        MUTED,
        taskCenterX,
        FORM_Y - FORM_H * 0.37,
        taskWidth,
        false
      )
    );
  } else {
    turnParts.push(
      text(
        '0 − (3 × 1 + 0 × 0 + 0 × (−1)) = ?',
        30,
        INK,
        taskCenterX,
        FORM_Y - FORM_H * 0.07,
        taskWidth
      ),
      text(
        'Work it out on paper',
        16,
        MUTED,
        taskCenterX,
        FORM_Y - FORM_H * 0.35,
        taskWidth,
        false
      )
    );
  }

  const clockLabel = text(
    '7 s',
    P ? 17 : 16,
    GOLD,
    ringX,
    ringY,
    ringRadius * 1.5
  );

  turnParts.push(clockLabel);

  const turnCard = new M.VGroup(...turnParts);

  const countdown = [];

  for (let k = 0; k < 7; k++) {
    const a = Math.PI / 2 - k * 2 * Math.PI / 7;

    countdown.push(
      dot(
        ringX + ringRadius * Math.cos(a),
        ringY + ringRadius * Math.sin(a),
        P ? 0.075 : 0.065,
        GOLD
      )
    );
  }

  await setCard(
    turnCard,
    countdown.map(o => fadeIn(o, 0.20))
  );

  // One dot disappears per seventh of the exact silent sentence.
  // The tableau remains visible throughout the exercise.

  const pauseStart = S(20);
  const pauseEnd = E(20);
  const pauseDuration = Math.max(0, pauseEnd - pauseStart);

  for (let k = 0; k < countdown.length; k++) {
    const target = pauseStart
      + pauseDuration * (k + 1) / countdown.length
      - 0.18;

    await until(Math.max(pauseStart, target));
    await play(fadeOut(countdown[k], 0.16));
  }

  // ----------------------------------------------------------
  // 21–26: SOLVE THE EXERCISE AND INTERPRET THE RESULT
  // ----------------------------------------------------------

  await until(S(21));

  await calc(
    'Let us check · First row',
    '3 × 1 = 3',
    CYAN,
    [
      pulse(cells[0][1], GOLD),
      pulse(cells[0][4], VIOLET)
    ]
  );

  await until(S(22));

  await calc(
    'Second and third rows',
    '0 × 0 = 0     ·     0 × (−1) = 0',
    VIOLET,
    [
      pulse(cells[1][1], GOLD),
      pulse(cells[1][4], VIOLET),
      pulse(cells[2][1], GOLD),
      pulse(cells[2][4], VIOLET)
    ]
  );

  await until(S(23));

  await calc(
    'Add the three contributions',
    'zⱼ = 3 + 0 + 0 = 3',
    GOLD
  );

  await until(S(24));

  gains.s1 = gain('−3', 4, RED);

  await highlight(4, VIOLET, true);

  await calc(
    'Reduced cost of s₁',
    '0 − 3 = −3',
    RED,
    [fadeIn(gains.s1)]
  );

  await play(pulse(gains.s1, RED));

  await until(S(25));

  await setCard(
    lostTrayCard(),
    [pulse(gains.s1, RED)]
  );

  await until(S(26));

  await calc(
    'One less standard tray',
    '−1 tray  →  −3 coins',
    RED,
    [
      pulse(cells[0][4], VIOLET),
      pulse(cells[0][1], GOLD)
    ]
  );

  // ----------------------------------------------------------
  // 27–28: COMPLETE THE GAIN ROW AND SELECT y
  // ----------------------------------------------------------

  await until(S(27));

  gains.x = gain('0', 2, MUTED);
  gains.s2 = gain('0', 5, MUTED);
  gains.s3 = gain('0', 6, MUTED);

  await setFocus(gainBox(GREEN));

  await calc(
    'The complete reduced-cost row',
    '0     ·     +2     ·     −3     ·     0     ·     0',
    INK,
    [
      fadeIn(gains.x),
      fadeIn(gains.s2),
      fadeIn(gains.s3),
      pulse(gains.y, GREEN),
      pulse(gains.s1, RED)
    ]
  );

  await until(S(28));

  await highlight(3, PINK, true);

  await calc(
    'Only one positive reduced cost',
    'y enters: +2',
    PINK,
    [pulse(gains.y, GREEN)]
  );

  // ----------------------------------------------------------
  // 29–35: RATIO TEST AND SECOND PIVOT
  // ----------------------------------------------------------

  await until(S(29));

  await calc(
    'Ratio test · RHS ÷ positive y entry',
    'y column:  0     ·     1     ·     1',
    GOLD,
    [
      fadeIn(head[8]),
      pulse(cells[0][3], PINK),
      pulse(cells[1][3], PINK),
      pulse(cells[2][3], PINK)
    ]
  );

  await until(S(30));

  cells[0][8] = text(
    'No ratio',
    P ? 17 : 20,
    MUTED,
    X[8],
    Y[0],
    widths[8] - 0.12
  );

  await calc(
    'The x row has a zero entry',
    'Skip this row',
    MUTED,
    [
      fadeIn(cells[0][8]),
      pulse(cells[0][3], PINK)
    ]
  );

  await until(S(31));

  cells[1][8] = cell(3, 1, 8, GOLD);

  await calc(
    'Rich-dough limit',
    '3 ÷ 1 = 3',
    GOLD,
    [
      fadeIn(cells[1][8]),
      pulse(cells[1][7], GOLD),
      pulse(cells[1][3], PINK)
    ]
  );

  await until(S(32));

  cells[2][8] = cell(1, 2, 8, GREEN);

  await calc(
    'Mixer limit',
    '1 ÷ 1 = 1',
    GREEN,
    [
      fadeIn(cells[2][8]),
      pulse(cells[2][7], GOLD),
      pulse(cells[2][3], PINK)
    ]
  );

  await until(S(33));

  ratioOutline = cellBox(2, 8, GREEN);

  await calc(
    'Smallest valid ratio · Mixer limit',
    '1 < 3',
    GREEN,
    [
      fadeIn(ratioOutline),
      pulse(cells[2][8], GREEN)
    ]
  );

  await until(S(34));

  await setCard(
    mixerCard('Only one more rich tray can fit'),
    [
      pulse(cells[2][7], GOLD),
      pulse(cells[2][8], GREEN)
    ]
  );

  await until(S(35));

  pivotOutline = cellBox(2, 3, GOLD);

  const leavingOutline = rowBox(2, VIOLET);

  const pivotHalo = rect(
    X[3],
    Y[2],
    widths[3] - 0.03,
    RH * 0.94,
    GOLD,
    0.06,
    1
  );

  await calc(
    'Entering: y     ·     Leaving: s₃',
    'Pivot = 1',
    GOLD,
    [
      fadeIn(leavingOutline),
      fadeIn(pivotHalo),
      fadeIn(pivotOutline),
      pulse(cells[2][0], VIOLET)
    ]
  );

  await play(pulse(cells[2][3], GOLD, 0.85));

  // ----------------------------------------------------------
  // GRAPH GEOMETRY
  // The main tableau is replaced by a large graph and a compact
  // copy of the selected tableau, rather than crowding the
  // calculation area.
  // ----------------------------------------------------------

  const U = P ? 0.96 : 0.97;
  const GX = P ? -2.92 : -5.65;
  const GY = P ? -4.10 : -1.88;

  const g = (x, y) => [
    GX + U * x,
    GY + U * y,
    0
  ];

  function graphText(s, size, color, x, y, maxW = 2.2) {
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

  function dotAt(x, y, color, radius = 0.085) {
    const p = g(x, y);

    return dot(p[0], p[1], radius, color);
  }

  function glowAt(x, y, color) {
    const outer = dotAt(x, y, color, 0.27);
    const inner = dotAt(x, y, color, 0.18);
    const core = dotAt(x, y, color, 0.095);

    outer.setFill(color, 0.10);
    inner.setFill(color, 0.27);

    return new M.VGroup(outer, inner, core);
  }

  function arrow(a, b, color) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);

    const ux = dx / len;
    const uy = dy / len;

    const h = 0.17;
    const w = 0.075;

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
      line(a, base, color, 2.8),
      tip
    );
  }

  function objective(value) {
    return new M.DashedLine({
      start: g((value - 2 * 3.78) / 3, 3.78),
      end: g(value / 3, 0),
      color: GOLD,
      strokeWidth: 2.1
    });
  }

  const vertices = [
    [0, 0],
    [4, 0],
    [4, 1],
    [2, 3],
    [0, 3]
  ];

  const region = new M.Polygon({
    vertices: vertices.map(([x, y]) => g(x, y)),
    color: GREEN,
    strokeWidth: 1.8
  });

  region.setFill(GREEN, 0.19);

  const graphGrid = [];

  for (let x = 1; x <= 5; x++) {
    graphGrid.push(
      line(g(x, 0), g(x, 3.82), MUTED, 0.6)
    );
  }

  for (let y = 1; y <= 3; y++) {
    graphGrid.push(
      line(g(0, y), g(5.2, y), MUTED, 0.6)
    );
  }

  graphGrid.forEach(l => l.setStroke(MUTED, 0.6, 0.20));

  const xAxis = arrow(g(0, 0), g(5.38, 0), CYAN);
  const yAxis = arrow(g(0, 0), g(0, 3.98), PINK);

  const ticks = [];

  for (let x = 0; x <= 5; x++) {
    ticks.push(
      line(g(x, -0.055), g(x, 0.055), CYAN, 1.5),
      graphText(String(x), 16, CYAN, x, -0.24, 0.40)
    );
  }

  for (let y = 1; y <= 3; y++) {
    ticks.push(
      line(g(-0.055, y), g(0.055, y), PINK, 1.5),
      graphText(String(y), 16, PINK, -0.24, y, 0.40)
    );
  }

  const xUnit = graphText(
    'x · Standard trays',
    P ? 20 : 21,
    CYAN,
    2.7,
    -0.67,
    3.50
  );

  const yUnit = graphText(
    'y · Rich trays',
    P ? 20 : 21,
    PINK,
    0.93,
    4.19,
    2.50
  );

  const constraints = new M.VGroup(
    line(g(4, 0), g(4, 3.82), CYAN, 2.8),
    line(g(0, 3), g(5.25, 3), PINK, 2.8),
    line(g(1.18, 3.82), g(5, 0), VIOLET, 3.0),

    graphText('x ≤ 4', 18, CYAN, 4.0, 4.12, 1.30),
    graphText('y ≤ 3', 17, PINK, 5.64, 3.10, 1.12),
    graphText('x + y ≤ 5', 17, VIOLET, 5.48, 0.72, 1.52)
  );

  const cornerLabels = [
    [0, 0, 0.48, 0.25],
    [4, 0, 3.40, 0.25],
    [4, 1, 4.63, 1.24],
    [2, 3, 2.34, 3.29],
    [0, 3, 0.47, 2.73]
  ];

  const corners = new M.VGroup(
    ...vertices.flatMap(([x, y]) => {
      const halo = dotAt(x, y, GREEN, 0.14);

      halo.setFill(GREEN, 0.20);

      return [
        halo,
        dotAt(x, y, GREEN, 0.060)
      ];
    }),

    ...cornerLabels.map(([x, y, lx, ly]) =>
      graphText(
        `(${x},${y})`,
        15,
        INK,
        lx,
        ly,
        0.90
      )
    )
  );

  const graphBase = new M.VGroup(
    ...graphGrid,
    region,
    xAxis,
    yAxis,
    ...ticks,
    constraints,
    corners,
    xUnit,
    yUnit
  );

  const objectiveLine = objective(12);
  const marker = glowAt(4, 0, GOLD);

  const movement = arrow(
    g(4, 0.19),
    g(4, 0.82),
    PINK
  );

  // ----------------------------------------------------------
  // COMPACT TABLEAU FOR THE GRAPH RECAP
  // Create fresh objects; never regroup displayed cells.
  // ----------------------------------------------------------

  const MINI_X = P ? 0 : 3.68;
  const MINI_W = P ? FW - 0.65 : 5.65;
  const MINI_HEADER = P ? 4.08 : 1.75;
  const MINI_RH = P ? 0.65 : 0.48;

  const miniWidths = WEIGHTS.map(w => MINI_W * w / totalWeight);
  const miniLeft = MINI_X - MINI_W / 2;

  const MX = miniWidths.map((w, j) =>
    miniLeft
      + miniWidths.slice(0, j).reduce((a, b) => a + b, 0)
      + w / 2
  );

  const MY = [
    MINI_HEADER - MINI_RH,
    MINI_HEADER - 2 * MINI_RH,
    MINI_HEADER - 3 * MINI_RH
  ];

  const miniGainY = MINI_HEADER - 4 * MINI_RH;
  const miniTop = MINI_HEADER + MINI_RH * 0.49;
  const miniBottom = miniGainY - MINI_RH * 0.49;

  const miniBg = rect(
    MINI_X,
    (miniTop + miniBottom) / 2,
    MINI_W,
    miniTop - miniBottom,
    MUTED,
    0.04,
    1.2
  );

  miniBg.setFill(C.card, 0.92);

  const miniGainBand = rect(
    MINI_X,
    miniGainY,
    MINI_W - 0.05,
    MINI_RH * 0.91,
    GREEN,
    0.07,
    0.6
  );

  const miniColHighlight = rect(
    MX[3],
    (miniTop + miniBottom) / 2,
    miniWidths[3] - 0.05,
    miniTop - miniBottom - 0.06,
    PINK,
    0.05,
    1.8
  );

  const miniPivotBox = rect(
    MX[3],
    MY[2],
    miniWidths[3] - 0.07,
    MINI_RH * 0.82,
    GOLD,
    0.14,
    2.4
  );

  const miniRatioBox = rect(
    MX[8],
    MY[2],
    miniWidths[8] - 0.07,
    MINI_RH * 0.82,
    GREEN,
    0.09,
    1.8
  );

  const miniRows = [
    ['x',  3, 1, 0,  1, 0, 0, 4, '—'],
    ['s₂', 0, 0, 1,  0, 1, 0, 3, 3],
    ['s₃', 0, 0, 1, -1, 0, 1, 1, 1]
  ];

  const miniSeparators = [];

  for (let r = 0; r < 4; r++) {
    const yy = MINI_HEADER - (r + 0.5) * MINI_RH;

    miniSeparators.push(
      line(
        [miniLeft, yy, 0],
        [miniLeft + MINI_W, yy, 0],
        MUTED,
        0.7
      )
    );
  }

  const miniHeaders = headers.map((s, j) =>
    text(
      s,
      P ? 17 : 14,
      columnColors[j],
      MX[j],
      MINI_HEADER,
      miniWidths[j] - 0.05
    )
  );

  const miniCells = miniRows.map((row, r) =>
    row.map((value, j) => {
      let color = columnColors[j];

      if (j === 0) color = r === 0 ? CYAN : VIOLET;
      if (r === 2 && j === 3) color = GOLD;
      if (r === 2 && j === 8) color = GREEN;
      if (r === 0 && j === 8) color = MUTED;

      return text(
        fmt(value),
        P ? 21 : 18,
        color,
        MX[j],
        MY[r],
        miniWidths[j] - 0.07
      );
    })
  );

  const miniGainLabel = text(
    'cⱼ − zⱼ',
    P ? 17 : 14,
    GREEN,
    (MX[0] + MX[1]) / 2,
    miniGainY,
    miniWidths[0] + miniWidths[1] - 0.12
  );

  const miniGainValues = ['0', '+2', '−3', '0', '0'];

  const miniGains = miniGainValues.map((v, i) =>
    text(
      v,
      P ? 21 : 18,
      i === 1 ? GREEN : i === 2 ? RED : MUTED,
      MX[i + 2],
      miniGainY,
      miniWidths[i + 2] - 0.07
    )
  );

  const miniTable = new M.VGroup(
    miniBg,
    miniGainBand,
    ...miniSeparators,
    miniColHighlight,
    miniPivotBox,
    miniRatioBox,
    ...miniHeaders,
    ...miniCells.flat(),
    miniGainLabel,
    ...miniGains
  );

  // ----------------------------------------------------------
  // PIVOT RECAP CARD
  // ----------------------------------------------------------

  const RECAP_X = P ? 0 : MINI_X;
  const RECAP_Y = P ? 0.55 : -1.60;
  const RECAP_W = P ? FW - 0.85 : MINI_W;
  const RECAP_H = P ? 0.95 : 1.70;

  function pivotRecap(includeGain = false) {
    const panel = rect(
      RECAP_X,
      RECAP_Y,
      RECAP_W,
      RECAP_H,
      GOLD,
      0.04,
      1.7
    );

    panel.setFill(C.card, 0.93);

    if (P) {
      const first = text(
        includeGain ? 'y enters: +2' : 'y enters',
        21,
        PINK,
        RECAP_X - RECAP_W / 3,
        RECAP_Y,
        RECAP_W / 3 - 0.18
      );

      const second = text(
        's₃ leaves',
        21,
        VIOLET,
        RECAP_X,
        RECAP_Y,
        RECAP_W / 3 - 0.18
      );

      const third = text(
        'Pivot = 1',
        21,
        GOLD,
        RECAP_X + RECAP_W / 3,
        RECAP_Y,
        RECAP_W / 3 - 0.18
      );

      return new M.VGroup(panel, first, second, third);
    }

    const first = text(
      includeGain ? 'y enters: +2' : 'y enters',
      24,
      PINK,
      RECAP_X,
      RECAP_Y + 0.52,
      RECAP_W - 0.45
    );

    const second = text(
      's₃ leaves',
      24,
      VIOLET,
      RECAP_X,
      RECAP_Y,
      RECAP_W - 0.45
    );

    const third = text(
      'Pivot = 1',
      24,
      GOLD,
      RECAP_X,
      RECAP_Y - 0.52,
      RECAP_W - 0.45
    );

    return new M.VGroup(panel, first, second, third);
  }

  // ----------------------------------------------------------
  // 36: MOVE FROM (4,0) TO (4,1)
  // ----------------------------------------------------------

  await until(S(36));

  await clearStage();

  let recap = pivotRecap(false);

  await play(
    fadeIn(graphBase, 0.45),
    fadeIn(objectiveLine, 0.35),
    fadeIn(marker, 0.35),
    fadeIn(miniTable, 0.40),
    fadeIn(recap, 0.35)
  );

  await play(
    pulse(marker, GOLD, 0.55),
    fadeIn(movement, 0.25)
  );

  await play(
    new M.Transform(marker, glowAt(4, 1, GOLD), {
      runTime: 1.20
    }),
    new M.Transform(objectiveLine, objective(14), {
      runTime: 1.20
    })
  );

  // ----------------------------------------------------------
  // 37: RECAP THE ENTERING VARIABLE, LEAVING VARIABLE AND PIVOT
  // ----------------------------------------------------------

  await until(S(37));

  await play(
    fadeOut(recap, 0.20),
    fadeOut(movement, 0.20)
  );

  recap = pivotRecap(true);

  await play(
    fadeIn(recap, 0.30),
    pulse(marker, GOLD, 0.75)
  );

  // Independent emphasis at the selected pivot coordinates.
  // Do not regroup the compact tableau or its displayed cells.

  const recapPivotGlow = rect(
    MX[3],
    MY[2],
    miniWidths[3] - 0.025,
    MINI_RH * 0.95,
    GOLD,
    0.03,
    2.7
  );

  await play(fadeIn(recapPivotGlow, 0.25));

  // ----------------------------------------------------------
  // 38: TRANSITION TO THE SECOND PIVOT OPERATION
  // ----------------------------------------------------------

  await until(S(38));

  await play(
    pulse(recapPivotGlow, GOLD, 0.70)
  );

  // Leave the tableau unchanged: actual pivot arithmetic belongs
  // to Step 08. The next scene starts with an empty stage.

  await until(Math.max(S(38), E(38) - 0.35));

  await clearStage();

  // Uses the reference scene's Mobject classes and methods only.
  // Browser rendering and engine timing remain to be verified
  // by the main session.
}
