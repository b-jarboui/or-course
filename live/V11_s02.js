// STEP 02
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Match the colors and tableau convention of Step 01.
  // These modules use the supplied engine contract; browser rendering
  // and narration timing have not been runtime-tested.
  const X = C.cyan || '#38D9F5';
  const Y = C.pink || '#F472B6';
  const GOLD = C.amber || '#F6C66B';
  const GREEN = C.green || '#62E6AD';
  const SLACK = '#91BFF5';
  const INK = C.ink;
  const MUTED = C.muted;
  const CARD = C.card;
  const DIM = '#8391A3';

  const pt = (x, y) => [x, y, 0];
  const active = new Set();

  function txt(s, size, color, x, y, maxW = FW - 1.2, bold = false) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxW) t.scale(maxW / t.getWidth());
    t.moveTo(pt(x, y));
    return t;
  }

  function panel(x, y, w, h, color, opacity = 0.95, stroke = 1.5, r = 0.20) {
    const b = new M.RoundedRectangle({
      width: w, height: h, cornerRadius: r,
      color, strokeWidth: stroke
    });
    b.setFill(CARD, opacity);
    b.moveTo(pt(x, y));
    return b;
  }

  function rect(x, y, w, h, color, opacity = 1, stroke = 0) {
    const r = new M.Rectangle({
      width: w, height: h, color, strokeWidth: stroke
    });
    r.setFill(color, opacity);
    r.moveTo(pt(x, y));
    return r;
  }

  function line(x1, y1, x2, y2, color = MUTED, width = 2) {
    return new M.Line({
      start: pt(x1, y1), end: pt(x2, y2),
      color, strokeWidth: width
    });
  }

  function circle(x, y, radius, color, opacity = 1, stroke = 1) {
    const c = new M.Circle({
      radius, color, strokeWidth: stroke
    });
    c.setFill(color, opacity);
    c.moveTo(pt(x, y));
    return c;
  }

  function group(...items) {
    return new M.VGroup(...items);
  }

  function outline(x, y, w, h, color, stroke = 2.5) {
    return panel(x, y, w, h, color, 0, stroke, 0.13);
  }

  async function enter(...items) {
    items.forEach(o => active.add(o));

    await play(...items.map(o =>
      new M.FadeIn(o, { runTime: 0.48 })
    ));
  }

  async function leave(...items) {
    const visible = items.filter(o => active.has(o));
    if (!visible.length) return;

    await play(...visible.map(o =>
      new M.FadeOut(o, { runTime: 0.38 })
    ));

    visible.forEach(o => active.delete(o));
  }

  async function clear() {
    await leave(...Array.from(active));
  }

  async function stagger(items, duration = 0.95) {
    items.forEach(o => active.add(o));

    await play(new M.LaggedStart(
      items.map(o => new M.FadeIn(o)),
      { lagRatio: 0.16, runTime: duration }
    ));
  }

  let note = null;

  async function caption(s, color = INK, size = 25, y = P ? -5.05 : -2.55) {
    if (note) await leave(note);

    note = txt(
      s, size, color, 0, y,
      FW - 1.1, true
    );

    await enter(note);
  }

  function expression(parts, x, y, size, maxW) {
    const pieces = parts.map(([s, c]) =>
      T(s, size, c, true)
    );

    const gap = P ? 0.10 : 0.14;

    let widths = pieces.map(t => t.getWidth());
    let total = widths.reduce((a, b) => a + b, 0)
      + gap * (pieces.length - 1);

    const factor = Math.min(1, maxW / total);

    if (factor < 1) {
      pieces.forEach(t => t.scale(factor));
      widths = pieces.map(t => t.getWidth());

      total = widths.reduce((a, b) => a + b, 0)
        + gap * factor * (pieces.length - 1);
    }

    let left = x - total / 2;

    pieces.forEach((t, i) => {
      t.moveTo(pt(left + widths[i] / 2, y));
      left += widths[i] + gap * factor;
    });

    return group(...pieces);
  }

  // ── Bakery product artwork ───────────────────────────────────
  const PW = P ? 3.28 : 5.05;
  const PH = P ? 4.05 : 3.45;
  const PCY = P ? 0.75 : 0.25;
  const PX = P ? 1.78 : 2.76;

  function bread(x, y, w, h, rich) {
    const crust = new M.RoundedRectangle({
      width: w, height: h,
      cornerRadius: Math.min(w, h) * 0.27,
      color: rich ? '#875042' : '#AF7546',
      strokeWidth: 1.5
    });

    crust.setFill(rich ? '#BA795F' : '#E7B577', 1);
    crust.moveTo(pt(x, y));

    const marks = [-0.22, 0, 0.22].map(k =>
      line(
        x + w * k - 0.045, y + h * 0.21,
        x + w * k + 0.045, y - h * 0.16,
        rich ? '#EBC0A8' : '#FCE1B3',
        2
      )
    );

    return group(crust, ...marks);
  }

  function tray(x, y, w, h, color, rich) {
    const base = new M.RoundedRectangle({
      width: w, height: h, cornerRadius: 0.16,
      color, strokeWidth: 2.4
    });

    base.setFill(color, 0.14);
    base.moveTo(pt(x, y));

    return group(
      base,
      ...Array.from({ length: 3 }, (_, i) =>
        bread(
          x + (i - 1) * w * 0.285,
          y, w * 0.245, h * 0.66, rich
        )
      )
    );
  }

  function coin(x, y, radius = 0.20) {
    return group(
      circle(x, y, radius * 1.4, GOLD, 0.10, 0),
      circle(x, y, radius, GOLD, 0.98, 1.5),
      circle(x, y, radius * 0.74, '#A66D24', 0, 1.6),
      line(
        x - radius * 0.48, y + radius * 0.28,
        x - radius * 0.10, y + radius * 0.65,
        '#FFF1B9', 2.2
      )
    );
  }

  function product(cx, color, variable, name, rich) {
    return group(
      panel(cx, PCY, PW, PH, color, 0.97, 2),
      txt(
        variable, 48, color,
        cx, PCY + PH * 0.35,
        PW - 0.45, true
      ),
      txt(
        name, P ? 24 : 31, INK,
        cx, PCY + PH * 0.14,
        PW - 0.45, true
      ),
      tray(
        cx, PCY - PH * 0.09,
        PW * 0.72, P ? 0.83 : 0.92,
        color, rich
      )
    );
  }

  function earnings(cx, amount) {
    const cy = PCY - PH * 0.30;
    const spacing = P ? 0.42 : 0.49;

    return group(
      ...Array.from({ length: amount }, (_, i) =>
        coin(
          cx + (i - (amount - 1) / 2) * spacing,
          cy, P ? 0.16 : 0.18
        )
      ),
      txt(
        `${amount} coins per tray`,
        P ? 19 : 23, GOLD,
        cx, cy - 0.42,
        PW - 0.45, true
      )
    );
  }

  // ── Initial simplex tableau ──────────────────────────────────
  const TCX = 0;
  const TCY = P ? 1.10 : 0.02;
  const TW = P ? 7.00 : 10.75;
  const TH = P ? 5.55 : 3.90;

  const LEFT = TCX - TW / 2;
  const RIGHT = TCX + TW / 2;
  const TOP = TCY + TH / 2;
  const BOTTOM = TCY - TH / 2;

  const basicW = P ? 1.25 : 1.72;
  const cellW = (TW - basicW) / 6;
  const rowH = TH / 5;

  const colX = j => j === 0
    ? LEFT + basicW / 2
    : LEFT + basicW + (j - 0.5) * cellW;

  const rowY = i => TOP - (i + 0.5) * rowH;

  const headers = ['Basic', 'x', 'y', 's₁', 's₂', 's₃', 'RHS'];

  const data = [
    ['s₁', '1', '0', '1', '0', '0', '4'],
    ['s₂', '0', '1', '0', '1', '0', '3'],
    ['s₃', '1', '1', '0', '0', '1', '5'],
    ['cⱼ−zⱼ', '+3', '+2', '0', '0', '0', '']
  ];

  function tableau(focused = false) {
    const parts = [
      panel(TCX, TCY, TW, TH, '#64748B', 0.98, 1.8),
      rect(
        TCX, rowY(4),
        TW - 0.08, rowH - 0.06,
        GREEN, focused ? 0.035 : 0.075
      )
    ];

    if (focused) {
      parts.push(
        rect(
          colX(1), TCY,
          cellW - 0.06, TH - 0.12,
          X, 0.085
        )
      );
    }

    // Horizontal rules.
    for (let i = 1; i < 5; i++) {
      parts.push(line(
        LEFT + 0.06, TOP - i * rowH,
        RIGHT - 0.06, TOP - i * rowH,
        i === 4 && !focused ? GREEN : '#566274',
        i === 4 ? 2.3 : 1
      ));
    }

    // Vertical rules.
    for (let j = 0; j < 6; j++) {
      const x = LEFT + basicW + j * cellW;

      parts.push(line(
        x, BOTTOM + 0.08,
        x, TOP - 0.08,
        j === 5 && !focused ? GOLD : '#465264',
        j === 5 ? 2.1 : 1
      ));
    }

    const normalHeaderColors = [
      MUTED, X, Y, SLACK, SLACK, SLACK, GOLD
    ];

    headers.forEach((s, j) => {
      const color = focused && j !== 1
        ? DIM
        : normalHeaderColors[j];

      parts.push(txt(
        s, P ? 23 : 28, color,
        colX(j), rowY(0),
        (j === 0 ? basicW : cellW) - 0.12,
        true
      ));
    });

    data.forEach((row, i) => {
      row.forEach((s, j) => {
        if (!s) return;

        let color = INK;

        if (j === 0) color = i === 3 ? GREEN : SLACK;
        else if (j === 6) color = GOLD;
        else if (s === '0') color = MUTED;
        else if (j === 1) color = X;
        else if (j === 2) color = Y;
        else color = SLACK;

        if (focused) color = j === 1 ? X : DIM;

        parts.push(txt(
          s,
          j === 0 ? (P ? 21 : 24) : (P ? 29 : 34),
          color,
          colX(j), rowY(i + 1),
          (j === 0 ? basicW : cellW) - 0.12,
          true
        ));
      });
    });

    return group(...parts);
  }

  function gainCell(j, color) {
    return outline(
      colX(j), rowY(4),
      cellW - 0.12, rowH - 0.12,
      color, 2.7
    );
  }

  function xColumn() {
    const glow = outline(
      colX(1), TCY,
      cellW + 0.03, TH - 0.07,
      X, 7
    );
    glow.setFill(X, 0.025);

    const edge = outline(
      colX(1), TCY,
      cellW - 0.08, TH - 0.15,
      X, 2.6
    );

    return group(glow, edge);
  }

  // ── Reduced-cost definition cards ────────────────────────────
  const DW = P ? 6.25 : 5.35;
  const DH = P ? 2.45 : 2.65;

  const definitionPositions = P
    ? [pt(0, 2.20), pt(0, -0.85)]
    : [pt(-2.93, 0.25), pt(2.93, 0.25)];

  function definitionShell(i) {
    const [x, y] = definitionPositions[i];

    return panel(
      x, y, DW, DH,
      i === 0 ? GOLD : SLACK,
      0.96, 1.8
    );
  }

  function definitionContents(i) {
    const [x, y] = definitionPositions[i];
    const color = i === 0 ? GOLD : SLACK;
    const symbol = i === 0 ? 'cⱼ' : 'zⱼ';

    const label = i === 0
      ? 'Direct profit'
      : 'Profit given up';

    const detail = i === 0
      ? 'Profit from one unit'
      : 'As the current plan changes';

    return group(
      txt(
        symbol, P ? 53 : 52, color,
        x, y + DH * 0.25,
        DW - 0.6, true
      ),
      txt(
        label, P ? 30 : 33, INK,
        x, y - 0.10,
        DW - 0.55, true
      ),
      txt(
        detail, P ? 21 : 22, MUTED,
        x, y - DH * 0.31,
        DW - 0.55
      )
    );
  }

  function reducedCostFormula(x, y, size = 48) {
    return expression(
      [
        ['cⱼ', GOLD],
        ['−', INK],
        ['zⱼ', SLACK]
      ],
      x, y, size, FW - 1.2
    );
  }

  // ── Slack-variable profit illustration ───────────────────────
  function slackProfitCard(i) {
    const w = P ? 2.02 : 3.45;
    const h = P ? 2.80 : 2.65;
    const x = (i - 1) * (w + (P ? 0.18 : 0.35));
    const y = P ? 0.15 : 0.05;

    const names = ['s₁', 's₂', 's₃'];

    return group(
      panel(x, y, w, h, SLACK, 0.96, 1.7),
      txt(
        names[i], P ? 39 : 44, SLACK,
        x, y + h * 0.29,
        w - 0.25, true
      ),
      txt(
        'Unused', P ? 21 : 25, MUTED,
        x, y - 0.02,
        w - 0.24
      ),
      txt(
        '0 coins', P ? 25 : 31, GOLD,
        x, y - h * 0.29,
        w - 0.26, true
      )
    );
  }

  // ── Individual reduced-cost calculations ──────────────────────
  const CW = P ? 6.25 : 5.40;
  const CH = P ? 3.00 : 3.25;

  const calcPositions = P
    ? [pt(0, 2.15), pt(0, -1.35)]
    : [pt(-2.95, -0.10), pt(2.95, -0.10)];

  function calculationCard(i) {
    const [x, y] = calcPositions[i];

    const color = i === 0 ? X : Y;
    const symbol = i === 0 ? 'x' : 'y';
    const name = i === 0 ? 'Standard tray' : 'Rich tray';
    const direct = i === 0 ? '3' : '2';

    const shell = panel(
      x, y, CW, CH,
      color, 0.97, 2.0
    );

    const heading = expression(
      [[symbol, color], ['·', MUTED], [name, INK]],
      x, y + CH * 0.34,
      P ? 28 : 31, CW - 0.50
    );

    const subheading = txt(
      'Direct profit − profit given up',
      P ? 20 : 20, MUTED,
      x, y + CH * 0.13,
      CW - 0.40
    );

    const calculation = expression(
      [[direct, GOLD], ['−', INK], ['0', SLACK]],
      x, y - CH * 0.06,
      P ? 45 : 48, CW - 0.65
    );

    const divider = line(
      x - CW * 0.36, y - CH * 0.21,
      x + CW * 0.36, y - CH * 0.21,
      color, 1.5
    );

    return group(
      shell, heading, subheading,
      calculation, divider
    );
  }

  function calculationResult(i) {
    const [x, y] = calcPositions[i];
    const color = i === 0 ? X : Y;
    const gain = i === 0 ? '+3' : '+2';

    return expression(
      [['=', MUTED], [gain, color], ['coins', INK]],
      x, y - CH * 0.35,
      P ? 35 : 37, CW - 0.5
    );
  }

  // ── Elegant gain comparison chart ─────────────────────────────
  const BASE = P ? -2.65 : -1.65;
  const UNIT = P ? 1.58 : 1.00;
  const BAR_RICH = '#FB923C';
  const BARW = P ? 1.52 : 1.80;
  const BARX = P ? [-1.55, 1.55] : [-2.30, 2.30];
  const CHARTW = P ? 6.35 : 9.2;

  function barBody(i, height) {
    const color = i === 0 ? X : BAR_RICH;
    const x = BARX[i];

    const bar = new M.RoundedRectangle({
      width: BARW,
      height,
      cornerRadius: Math.min(0.17, height * 0.20),
      color,
      strokeWidth: 2.3
    });

    bar.setFill(color, 0.72);
    bar.moveTo(pt(x, BASE + height / 2));

    return bar;
  }

  function barHighlight(i, value) {
    const color = i === 0 ? X : BAR_RICH;
    const x = BARX[i];
    const height = value * UNIT;

    return group(
      rect(
        x - BARW * 0.29,
        BASE + height * 0.50,
        BARW * 0.075,
        height * 0.82,
        '#FFFFFF', 0.19
      ),
      line(
        x - BARW * 0.34, BASE + height - 0.08,
        x + BARW * 0.34, BASE + height - 0.08,
        color, 3
      )
    );
  }

  function barLabel(i, value) {
    return txt(
      `+${value}`,
      P ? 46 : 44,
      i === 0 ? X : BAR_RICH,
      BARX[i],
      BASE + value * UNIT + 0.39,
      BARW + 0.55,
      true
    );
  }

  function barChartFrame() {
    const parts = [
      txt(
        'Extra profit per tray',
        P ? 32 : 33, INK,
        0, P ? 4.35 : 2.38,
        FW - 1.2, true
      ),
      txt(
        'coins',
        P ? 20 : 20, MUTED,
        -CHARTW / 2 + 0.44,
        BASE + 3 * UNIT + 0.43,
        0.90
      )
    ];

    const left = -CHARTW / 2 + 0.45;
    const right = CHARTW / 2 - 0.12;

    // Faint horizontal reference lines support the comparison.
    for (let value = 0; value <= 3; value++) {
      const y = BASE + value * UNIT;

      parts.push(
        line(
          left, y, right, y,
          value === 0 ? '#8796A8' : '#455466',
          value === 0 ? 2.3 : 1.1
        ),
        txt(
          String(value), 18, MUTED,
          left - 0.24, y, 0.32
        )
      );
    }

    const labels = [
      ['x', 'Standard tray', X],
      ['y', 'Rich tray', Y]
    ];

    labels.forEach(([variable, name, color], i) => {
      parts.push(
        txt(
          variable, 30, color,
          BARX[i], BASE - 0.38,
          BARW + 0.35, true
        ),
        txt(
          name, P ? 20 : 22, INK,
          BARX[i], BASE - 0.78,
          P ? 2.55 : 3.40
        )
      );
    });

    return group(...parts);
  }

  // ════════════════════════════════════════════════════════════
  // SENTENCE-SYNCHRONIZED SCENE
  // ════════════════════════════════════════════════════════════

  await until(S(0));
  const emptyBakery = group(
    panel(0, 0.25, P ? 6.7 : 9.7, P ? 5.1 : 3.6, MUTED),
    txt('Nothing made yet', P ? 30 : 34, INK, 0, P ? 1.8 : 1.35),
    outline(-PX, 0.25, PW * 0.72, 0.85, X, 1.5),
    outline(PX, 0.25, PW * 0.72, 0.85, Y, 1.5),
    txt('x = 0', 29, X, -PX, -0.64),
    txt('y = 0', 29, Y, PX, -0.64)
  );
  await enter(emptyBakery);

  await until(S(1));
  await caption('Which product should we make first?', INK, 24);

  await until(S(2));
  await leave(emptyBakery, note);
  note = null;

  const standard = product(-PX, X, 'x', 'Standard tray', false);
  const rich = product(PX, Y, 'y', 'Rich tray', true);

  await stagger([standard, rich], 0.85);

  // Standard earns three coins; rich earns two.
  await until(S(3));

  const standardEarnings = earnings(-PX, 3);
  const richEarnings = earnings(PX, 2);

  await stagger([standardEarnings, richEarnings], 0.90);

  // Neither choice replaces another product.
  await until(S(4));

  const emptyPlan = expression(
    [
      ['x', X], ['= 0', INK],
      ['·', MUTED],
      ['y', Y], ['= 0', INK]
    ],
    0, P ? -2.05 : -2.03,
    P ? 34 : 29, FW - 1.2
  );

  await enter(emptyPlan);

  await caption(
    'No existing trays to replace',
    MUTED, 23, P ? -2.85 : -2.65
  );

  await until(S(5));
  await caption('Later, a new tray may replace another tray', MUTED, 23);
  await until(S(6));
  await caption('How much extra profit would we really gain?', GREEN, 23);

  // Introduce reduced cost.
  await until(S(7));
  await clear();
  note = null;

  const initialTable = tableau(false);

  const tableTitle = txt(
    'Reduced cost',
    P ? 35 : 32, INK,
    0, TOP + (P ? 0.64 : 0.37),
    TW - 0.5, true
  );

  await enter(initialTable, tableTitle);

  const xGain = gainCell(1, X);
  const yGain = gainCell(2, Y);

  await stagger([xGain, yGain], 0.70);

  // Gain from adding one more unit.
  await until(S(8));

  await caption(
    'Gain from one additional unit',
    GREEN, P ? 28 : 26,
    P ? -2.55 : -2.40
  );

  // Reduced cost has two parts.
  await until(S(9));
  await clear();
  note = null;

  const partsHeading = txt(
    'Two parts of the gain',
    P ? 33 : 32, INK,
    0, P ? 4.30 : 2.30,
    FW - 1.2, true
  );

  const definitionCards = [
    definitionShell(0),
    definitionShell(1)
  ];

  const minusBetween = txt(
    '−', 43, MUTED,
    0, P ? 0.675 : 0.25,
    0.52, true
  );

  await enter(partsHeading);
  await enter(...definitionCards, minusBetween);

  // cⱼ is direct profit.
  await until(S(10));

  const directProfit = definitionContents(0);

  await enter(directProfit);

  // zⱼ is the profit given up.
  await until(S(11));

  const surrenderedProfit = definitionContents(1);

  await enter(surrenderedProfit);

  // Reduced cost = cⱼ − zⱼ.
  await until(S(12));

  const definitionFormula = expression(
    [
      ['Reduced cost', GREEN],
      ['=', INK],
      ['cⱼ', GOLD],
      ['−', INK],
      ['zⱼ', SLACK]
    ],
    0, P ? -3.40 : -2.06,
    P ? 37 : 40,
    FW - 1.2
  );

  await enter(definitionFormula);

  // Identify the three starting basic variables.
  await until(S(14));
  await clear();

  const basicHeading = txt(
    'Current basic variables',
    P ? 34 : 32, INK,
    0, P ? 3.15 : 2.06,
    FW - 1.2, true
  );

  const basicCards = [0, 1, 2].map(slackProfitCard);

  await enter(basicHeading);
  await stagger(basicCards, 0.90);

  note = null;

  await caption(
    'The three slack variables are basic',
    SLACK, P ? 26 : 27,
    P ? -2.55 : -2.05
  );

  // For x, direct profit is 3; profit given up is 0.
  await until(S(15));
  await caption('Unused resources earn no profit', SLACK, 25, P ? -2.55 : -2.05);

  await until(S(16));
  await caption('No profit is given up: every zⱼ is zero', SLACK, 24, P ? -2.55 : -2.05);

  await until(S(17));
  await clear();
  note = null;

  const formulaHeading = reducedCostFormula(
    0, P ? 4.65 : 2.12,
    P ? 45 : 43
  );

  const calcX = calculationCard(0);

  await enter(formulaHeading);
  await enter(calcX);

  // Three minus zero equals three.
  await until(S(18));

  const resultX = calculationResult(0);

  await enter(resultX);

  await play(new M.Indicate(resultX, {
    color: X,
    runTime: 0.65
  }));

  // For y, direct profit is 2; profit given up is 0.
  await until(S(19));

  const calcY = calculationCard(1);

  await enter(calcY);

  // Two minus zero equals two.
  await until(S(20));

  const resultY = calculationResult(1);

  await enter(resultY);

  await play(new M.Indicate(resultY, {
    color: Y,
    runTime: 0.65
  }));

  // Compare the gains: x has three, y has two.
  await until(S(21));
  await clear();

  const chartFrame = barChartFrame();

  await enter(chartFrame);

  // Grow both bars upward from a common zero baseline.
  // Transform uses the existing displayed object rather than
  // regrouping any mobjects that are already on the stage.
  const bars = [
    barBody(0, 0.055),
    barBody(1, 0.055)
  ];

  await enter(...bars);

  await play(
    new M.Transform(
      bars[0],
      barBody(0, 3 * UNIT),
      { runTime: 0.95 }
    ),
    new M.Transform(
      bars[1],
      barBody(1, 2 * UNIT),
      { runTime: 0.95 }
    )
  );

  const highlights = [
    barHighlight(0, 3),
    barHighlight(1, 2)
  ];

  const labels = [
    barLabel(0, 3),
    barLabel(1, 2)
  ];

  await enter(...highlights, ...labels);

  // Three is greater than two, so choose x.
  await until(S(22));

  const winningBar = outline(
    BARX[0],
    BASE + 1.5 * UNIT,
    BARW + 0.22,
    3 * UNIT + 0.16,
    X, 3.5
  );

  await enter(winningBar);

  const comparison = expression(
    [
      ['3', X], ['>', INK], ['2', BAR_RICH],
      ['→', MUTED], ['Choose x', X]
    ],
    0, P ? -4.48 : -2.68,
    P ? 37 : 32, FW - 1.1
  );

  // In landscape, remove the product-name portion of the axis
  // caption by replacing the frame with a compact comparison frame.
  // The bars themselves remain untouched.
  if (!P) {
    await leave(chartFrame);

    const compactFrame = group(
      txt(
        'Extra profit per tray',
        33, INK, 0, 2.38,
        FW - 1.2, true
      ),
      line(
        -CHARTW / 2 + 0.45, BASE,
        CHARTW / 2 - 0.12, BASE,
        '#8796A8', 2.3
      ),
      txt('x', 28, X, BARX[0], BASE - 0.35, 0.75, true),
      txt('y', 28, Y, BARX[1], BASE - 0.35, 0.75, true)
    );

    await enter(compactFrame);
  }

  await enter(comparison);

  // x is the entering variable.
  await until(S(23));
  await leave(comparison);
  await caption('Start with standard trays', X, 25, P ? -4.48 : -2.68);

  await until(S(24));
  await clear();
  note = null;

  const focusedTable = tableau(true);
  const selectedColumn = xColumn();

  const enteringHeading = expression(
    [
      ['Entering variable:', INK],
      ['x', X]
    ],
    0, TOP + (P ? 0.70 : 0.40),
    P ? 35 : 32, FW - 1.2
  );

  await enter(focusedTable, enteringHeading);
  await enter(selectedColumn);

  const enteringBadge = pill(
    '+3 coins per unit',
    X, P ? 25 : 24
  );

  enteringBadge.moveTo(
    pt(0, P ? -2.45 : -2.18)
  );

  await enter(enteringBadge);

  // Choose a positive gain, usually the largest.
  await until(S(25));

  await leave(enteringBadge);

  const rule = expression(
    [
      ['Choose the largest', INK],
      ['positive gain', GREEN]
    ],
    0, P ? -2.55 : -2.32,
    P ? 28 : 29, FW - 1.15
  );

  await enter(rule);

  const selectedGain = gainCell(1, GREEN);

  await enter(selectedGain);

  await play(new M.Indicate(selectedGain, {
    color: GREEN,
    runTime: 0.65
  }));

  // Check whether a slack variable can enter.
  await until(S(27));
  await leave(rule, selectedGain);
  const slackGain = gainCell(3, SLACK);
  await enter(slackGain);
  await caption('Could s₁ enter with a gain of zero?', SLACK, 23, P ? -2.55 : -2.32);

  await until(S(28));
  await caption('A gain of zero adds nothing', SLACK, 23, P ? -2.55 : -2.32);

  await until(S(29));
  await leave(slackGain);
  await caption('cⱼ − zⱼ: x enters with a gain of 3', X, 24, P ? -2.55 : -2.32);

  // How many standard trays can we make?
  await until(S(30));

  await leave(note);

  const nextQuestion = txt(
    'How many standard trays can we make?',
    P ? 29 : 27, X,
    0, P ? -2.55 : -2.37,
    FW - 1.1, true
  );

  await enter(nextQuestion);

  // Cleanly hand over to the leaving-variable step.
  await until(E(30));
  await clear();
}
