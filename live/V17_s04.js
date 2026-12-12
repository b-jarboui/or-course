// STEP 04
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Match Each Tray Charge
  // Runtime rendering is not verified against engine.js;
  // this module uses the API supplied in the lesson specification.

  const X = C.cyan;
  const Y = C.pink || '#F472B6';
  const MIX = C.violet || '#A78BFA';
  const GOLD = C.amber || '#FBBF24';
  const GREEN = C.green || '#6EE7B7';
  const RED = '#FB7185';

  const pt = (x, y) => [x, y, 0];

  const PANEL_Y = P ? -3.70 : -1.78;
  const PANEL_W = P ? 6.65 : 10.60;
  const PANEL_H = P ? 1.95 : 1.65;

  function text(s, size, color, x, y, maxW = 6, bold = false) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxW) {
      t.scale(maxW / t.getWidth());
    }
    t.moveTo(pt(x, y));
    return t;
  }

  function rect(x, y, w, h, color, fill, opacity = 1, radius = 0.14, stroke = 2) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth: stroke
    });

    r.setFill(fill, opacity);
    r.moveTo(pt(x, y));
    return r;
  }

  function line(x1, y1, x2, y2, color, strokeWidth = 2) {
    return new M.Line({
      start: pt(x1, y1),
      end: pt(x2, y2),
      color,
      strokeWidth
    });
  }

  // Typeset a formula from individually coloured tokens.
  // Measure the complete expression before positioning its parts.

  function formula(tokens, x, y, size, maxW) {
    const gap = 0.12;

    const parts = tokens.map(item => {
      const [s, color] = Array.isArray(item)
        ? item
        : [item, C.ink];

      return T(s, size, color, true);
    });

    const totalWidth =
      parts.reduce((sum, t) => sum + t.getWidth(), 0) +
      gap * (parts.length - 1);

    const scale = Math.min(1, maxW / totalWidth);
    const actualGap = gap * scale;

    let left = x - totalWidth * scale / 2;

    parts.forEach(t => {
      if (scale < 1) t.scale(scale);

      const w = t.getWidth();

      t.moveTo(pt(left + w / 2, y));
      left += w + actualGap;
    });

    return new M.VGroup(...parts);
  }

  // -----------------------------------------------------------
  // BAKERY TRAYS
  //
  // Four cyan standard trays and one pink rich tray.
  // The pastry and the tray are a single decorative object.
  // -----------------------------------------------------------

  function tray(x, y, color, scale = 1) {
    const w = 1.65 * scale;
    const h = 0.68 * scale;

    const shadow = rect(
      x, y - 0.08 * scale,
      w + 0.07 * scale, h,
      C.card, C.card, 0.55,
      0.17 * scale, 0
    );

    const rim = rect(
      x, y, w, h,
      color, color, 0.23,
      0.16 * scale, 2.5
    );

    const liner = rect(
      x, y + 0.015 * scale,
      w - 0.17 * scale, h - 0.16 * scale,
      color, C.card, 0.95,
      0.12 * scale, 1
    );

    const pastryColor = color === X
      ? '#E9B979'
      : '#BE7D52';

    const pastry = rect(
      x, y + 0.015 * scale,
      1.01 * scale, 0.36 * scale,
      pastryColor, pastryColor, 0.94,
      0.13 * scale, 1.5
    );

    const glaze = rect(
      x, y + 0.115 * scale,
      0.77 * scale, 0.055 * scale,
      '#FDE7C7', '#FDE7C7', 0.45,
      0.025 * scale, 0
    );

    const scores = [-0.23, 0, 0.23].map(dx =>
      line(
        x + (dx - 0.055) * scale,
        y - 0.065 * scale,
        x + (dx + 0.055) * scale,
        y + 0.075 * scale,
        '#835633',
        1.7
      )
    );

    return new M.VGroup(
      shadow, rim, liner, pastry, glaze, ...scores
    );
  }

  const positions = P
    ? [
        [-1.65, 3.25],
        [1.65, 3.25],
        [-1.65, 0.95],
        [1.65, 0.95],
        [0, -1.40]
      ]
    : [
        [-4.65, 0.76],
        [-2.325, 0.76],
        [0, 0.76],
        [2.325, 0.76],
        [4.65, 0.76]
      ];

  const trayColors = [X, X, X, X, Y];
  const profits = [3, 3, 3, 3, 2];

  const trays = positions.map(([x, y], i) =>
    new M.VGroup(
      tray(x, y, trayColors[i], P ? 1.04 : 1),
      text(
        i < 4 ? 'Standard' : 'Rich',
        17, trayColors[i],
        x, y - 0.49, 1.90, true
      )
    )
  );

  function profitTag(x, y, value, color) {
    const bg = rect(
      x, y + 0.63, 1.69, 0.34,
      color, color, 0.10, 0.10, 1
    );

    const label = text(
      `Profit: ${value}`,
      17, color, x, y + 0.63,
      1.50, true
    );

    return new M.VGroup(bg, label);
  }

  function chargeTag(x, y, value, color) {
    const bg = rect(
      x, y + 1.08, 1.82, 0.40,
      color, C.card, 1, 0.10, 1.8
    );

    const label = text(
      `Charge: ${value}`,
      18, color, x, y + 1.08,
      1.63, true
    );

    return new M.VGroup(bg, label);
  }

  const profitTags = positions.map(([x, y], i) =>
    profitTag(x, y, profits[i], trayColors[i])
  );

  const matchingCharges = positions.map(([x, y], i) =>
    chargeTag(x, y, profits[i], GOLD)
  );

  const excessiveCharges = positions.slice(0, 4).map(([x, y]) =>
    chargeTag(x, y, 4, RED)
  );

  const extraTags = positions.slice(0, 4).map(([x, y]) => {
    const bg = rect(
      x, y - 0.87, 1.42, 0.31,
      RED, RED, 0.13, 0.08, 1.2
    );

    const label = text(
      '+1 extra coin', 16, RED,
      x, y - 0.87, 1.28, true
    );

    return new M.VGroup(bg, label);
  });

  // -----------------------------------------------------------
  // MAIN CALCULATION DISPLAY
  // -----------------------------------------------------------

  let panelNow = null;

  function panel(
    title,
    tokens,
    note = '',
    color = GOLD,
    opts = {}
  ) {
    const x = opts.x ?? 0;
    const y = opts.y ?? PANEL_Y;
    const w = opts.w ?? PANEL_W;
    const h = opts.h ?? PANEL_H;
    const size = opts.size ?? 41;

    const bg = rect(
      x, y, w, h,
      color, C.card, 0.97, 0.18, 1.8
    );

    const accent = rect(
      x, y + h / 2 - 0.075,
      w - 0.44, 0.04,
      color, color, 0.87, 0.02, 0
    );

    const heading = text(
      title, 19, color,
      x, y + h * 0.30,
      w - 0.55, true
    );

    const eq = formula(
      tokens, x,
      y + (note ? -0.015 : -0.15),
      size, w - 0.62
    );

    const items = [bg, accent, heading, eq];

    if (note) {
      items.push(text(
        note, 17, C.ink,
        x, y - h * 0.32,
        w - 0.62
      ));
    }

    return new M.VGroup(...items);
  }

  function ruleCard(title, rows, color = GREEN, opts = {}) {
    const x = opts.x ?? 0;
    const y = opts.y ?? PANEL_Y;
    const w = opts.w ?? PANEL_W;
    const h = opts.h ?? PANEL_H;

    const bg = rect(
      x, y, w, h,
      color, C.card, 0.97, 0.18, 2
    );

    const heading = text(
      title, 19, color,
      x, y + h * 0.31,
      w - 0.60, true
    );

    const children = [bg, heading];
    const dy = Math.min(0.48, h * 0.26);
    const midY = y - h * 0.13;

    rows.forEach((row, i) => {
      const [s, c, size] = Array.isArray(row)
        ? row
        : [row, C.ink, 27];

      children.push(text(
        s, size || 27, c,
        x, midY + ((rows.length - 1) / 2 - i) * dy,
        w - 0.65, true
      ));
    });

    return new M.VGroup(...children);
  }

  async function changePanel(next, exit = [], enter = []) {
    const leaving = [...exit];

    if (panelNow) {
      leaving.push(new M.FadeOut(panelNow, { runTime: 0.24 }));
    }

    if (leaving.length) {
      await play(...leaving);
    }

    panelNow = next;

    const entering = [...enter];

    if (next) {
      entering.push(new M.FadeIn(next, { runTime: 0.40 }));
    }

    if (entering.length) {
      await play(...entering);
    }
  }

  // -----------------------------------------------------------
  // Four standard trays and one rich tray.
  // -----------------------------------------------------------

  await until(S(0));

  panelNow = ruleCard('OUR BEST PRODUCTION PLAN', [
    ['4 standard trays     +     1 rich tray', C.ink, 32]
  ], GOLD);

  await play(
    new M.LaggedStart(
      trays.flatMap((tray, i) => [
        new M.FadeIn(tray),
        new M.FadeIn(profitTags[i])
      ]),
      { lagRatio: 0.13, runTime: 1.15 }
    ),
    new M.FadeIn(panelNow, { runTime: 0.65 })
  );

  // Every tray has a resource charge.

  await until(S(1));

  await changePanel(
    ruleCard('EACH TRAY HAS A RESOURCE CHARGE', [
      ['The cost of the resources it uses', C.ink, 27]
    ], GOLD),
    [],
    [new M.LaggedStart(
      matchingCharges.map(t => new M.FadeIn(t)),
      { lagRatio: 0.10, runTime: 0.70 }
    )]
  );

  // Suppose standard trays cost four instead of three.

  await until(S(3));

  await changePanel(
    panel(
      'SUPPOSE THE STANDARD-TRAY CHARGE IS HIGHER',
      [['4', RED], ['instead of', C.muted], ['3', X]],
      'Coins per standard tray',
      RED,
      { size: 37 }
    ),
    matchingCharges.slice(0, 4).map(t =>
      new M.FadeOut(t, { runTime: 0.25 })
    ),
    excessiveCharges.map(t =>
      new M.FadeIn(t, { runTime: 0.45 })
    )
  );

  // Such a bid can still be feasible.

  await until(S(4));

  await changePanel(ruleCard('THE BID CAN STILL BE ALLOWED', [
    ['Charges cover earnings', GREEN, 27],
    ['Resource prices are nonnegative', GREEN, 25]
  ], GREEN));

  // Four minus three equals one extra coin per tray.

  await until(S(5));

  await changePanel(
    panel(
      'EXTRA CHARGE PER STANDARD TRAY',
      [
        ['4', RED],
        ['−', C.muted],
        ['3', X],
        ['=', GOLD],
        ['1', RED]
      ],
      'One extra coin per tray',
      RED
    ),
    [],
    [new M.LaggedStart(
      extraTags.map(t => new M.FadeIn(t)),
      { lagRatio: 0.15, runTime: 0.65 }
    )]
  );

  // Four standard trays create four extra coins.

  await until(S(6));

  await changePanel(panel(
    'EXTRA CHARGE ON STANDARD PRODUCTION',
    [
      ['4', X],
      ['×', C.muted],
      ['1', RED],
      ['=', GOLD],
      ['4', RED]
    ],
    '4 extra coins',
    RED
  ));

  // The rich tray cannot cancel the extra charge.

  await until(S(8));

  const [richX, richY] = positions[4];

  const richFocus = rect(
    richX, richY,
    P ? 1.90 : 1.84, 0.88,
    Y, Y, 0.025, 0.18, 3
  );

  await changePanel(
    ruleCard('THE RICH TRAY CANNOT CANCEL IT', [
      ['No negative extra charge', RED, 30]
    ], Y),
    [],
    [new M.FadeIn(richFocus, { runTime: 0.40 })]
  );

  // Its charge must also cover its profit.

  await until(S(9));

  await changePanel(panel(
    'RICH-TRAY PRICE RULE',
    [['Charge', Y], ['≥', GOLD], ['Profit', GREEN]],
    'The rich tray must cover its earnings.',
    Y,
    { size: 36 }
  ));

  // A matching full bid leaves no extra tray charges.

  await until(S(10));

  const restoredCharges = positions.slice(0, 4).map(([x, y]) =>
    chargeTag(x, y, 3, GREEN)
  );

  const restoredRichCharge = chargeTag(
    richX, richY, 2, GREEN
  );

  await changePanel(
    panel(
      'WHEN PROFIT AND THE FULL BID MATCH',
      [['Extra charge', C.ink], ['=', GOLD], ['0', GREEN]],
      'For every tray we make',
      GREEN,
      { size: 37 }
    ),
    [
      ...excessiveCharges.map(t =>
        new M.FadeOut(t, { runTime: 0.28 })
      ),
      ...extraTags.map(t =>
        new M.FadeOut(t, { runTime: 0.28 })
      ),
      new M.FadeOut(matchingCharges[4], { runTime: 0.28 }),
      new M.FadeOut(richFocus, { runTime: 0.28 })
    ],
    [
      ...restoredCharges.map(t =>
        new M.FadeIn(t, { runTime: 0.45 })
      ),
      new M.FadeIn(restoredRichCharge, { runTime: 0.45 })
    ]
  );



  // -----------------------------------------------------------
  // PRICE VARIABLES
  //
  // Clear the complete production display.
  // Introduce a quieter symbolic workspace.
  // -----------------------------------------------------------

  const PRICE_Y = P ? 4.18 : 1.86;
  const PRICE_X = P
    ? [-2.17, 0, 2.17]
    : [-3.65, 0, 3.65];

  function priceCard(symbol, name, color, i) {
    const x = PRICE_X[i];
    const y = PRICE_Y;
    const w = P ? 1.96 : 3.15;
    const h = P ? 1.25 : 1.13;

    const bg = rect(
      x, y, w, h,
      color, C.card, 0.97, 0.16, 2
    );

    const symbolText = text(
      symbol, 40, color,
      x, y + 0.17, w - 0.40, true
    );

    const nameText = text(
      name, 17, C.ink,
      x, y - 0.30, w - 0.23
    );

    return new M.VGroup(bg, symbolText, nameText);
  }

  const priceU = priceCard('u', 'Standard stock', X, 0);
  const priceV = priceCard('v', 'Rich stock', Y, 1);
  const priceW = priceCard('w', 'Mixer slot', MIX, 2);

  // u is the price of standard stock.

  await until(S(12));

  await changePanel(
    null,
    [
      ...trays.map(t =>
        new M.FadeOut(t, { runTime: 0.40 })
      ),
      ...profitTags.map(t =>
        new M.FadeOut(t, { runTime: 0.40 })
      ),
      ...restoredCharges.map(t =>
        new M.FadeOut(t, { runTime: 0.40 })
      ),
      new M.FadeOut(restoredRichCharge, { runTime: 0.40 })
    ],
    [new M.FadeIn(priceU, { runTime: 0.55 })]
  );

  let variableDefinition = formula(
    [
      ['u', X],
      ['=', GOLD],
      ['Price of standard stock', C.ink]
    ],
    0, P ? 1.50 : -0.05,
    32, P ? 6.6 : 10.6
  );

  await play(
    new M.FadeIn(variableDefinition, { runTime: 0.40 })
  );

  // v is rich-stock price; w is mixer-slot price.

  await until(S(13));

  await play(
    new M.FadeOut(variableDefinition, { runTime: 0.25 })
  );

  variableDefinition = text(
    'Prices per resource unit',
    25, C.muted,
    0, P ? 1.65 : 0.05,
    P ? 6.6 : 10
  );

  await play(new M.FadeIn(priceV, { runTime: 0.45 }));
  await until(S(14));

  await play(
    new M.FadeIn(priceW, { runTime: 0.55 }),
    new M.FadeIn(variableDefinition, { runTime: 0.50 })
  );

  // -----------------------------------------------------------
  // ONE TRAY, TWO RESOURCE INPUTS
  //
  // Resource cards connect directly to a single product.
  // The equation is displayed below, not on the connectors.
  // -----------------------------------------------------------

  const DIAGRAM_Y = P ? 0.70 : 0.22;
  const EQUATION_Y = P ? -2.75 : -1.80;

  function resourceToken(symbol, name, color, x, y) {
    const w = P ? 1.87 : 2.58;
    const h = P ? 1.02 : 0.98;

    const bg = rect(
      x, y, w, h,
      color, C.card, 0.98, 0.13, 1.8
    );

    const symbolText = text(
      symbol, 32, color,
      x, y + 0.14, w - 0.25, true
    );

    const label = text(
      name, 15, C.ink,
      x, y - 0.25, w - 0.23
    );

    return new M.VGroup(bg, symbolText, label);
  }

  function arrowHead(x, y, angle, color, length = 0.13) {
    return new M.VGroup(
      line(
        x, y,
        x - length * Math.cos(angle - 0.50),
        y - length * Math.sin(angle - 0.50),
        color, 2.5
      ),
      line(
        x, y,
        x - length * Math.cos(angle + 0.50),
        y - length * Math.sin(angle + 0.50),
        color, 2.5
      )
    );
  }

  function productDiagram(isRich) {
    const color = isRich ? Y : X;
    const symbol = isRich ? 'v' : 'u';
    const earning = isRich ? 2 : 3;
    const name = isRich ? 'Rich tray' : 'Standard tray';

    const y = DIAGRAM_Y;
    const leftX = P ? -2.25 : -3.65;
    const rightX = -leftX;

    const tokenY = P ? y + 1.35 : y;

    const leftToken = resourceToken(
      symbol, '1 stock unit', color,
      leftX, tokenY
    );

    const rightToken = resourceToken(
      'w', '1 mixer slot', MIX,
      rightX, tokenY
    );

    const product = tray(0, y, color, 1.18);

    const label = text(
      name, 19, color,
      0, y - 0.59, 2.70, true
    );

    const profitLabel = text(
      `Profit: ${earning} coins`,
      19, GREEN, 0, y - 0.91,
      2.85, true
    );

    const connectors = [];

    if (P) {
      const lx = leftX + 0.50;
      const ly = tokenY - 0.53;
      const rx = rightX - 0.50;
      const ry = tokenY - 0.53;

      const le = [-0.80, y + 0.43];
      const re = [0.80, y + 0.43];

      connectors.push(
        line(lx, ly, le[0], le[1], color, 2.5),
        arrowHead(
          le[0], le[1],
          Math.atan2(le[1] - ly, le[0] - lx),
          color
        ),
        line(rx, ry, re[0], re[1], MIX, 2.5),
        arrowHead(
          re[0], re[1],
          Math.atan2(re[1] - ry, re[0] - rx),
          MIX
        )
      );
    } else {
      const leftStart = leftX + 1.39;
      const rightStart = rightX - 1.39;

      connectors.push(
        line(leftStart, y, -1.08, y, color, 2.5),
        arrowHead(-1.08, y, 0, color),
        line(rightStart, y, 1.08, y, MIX, 2.5),
        arrowHead(1.08, y, Math.PI, MIX)
      );
    }

    return new M.VGroup(
      ...connectors,
      leftToken,
      rightToken,
      product,
      label,
      profitLabel
    );
  }

  const eqOptions = {
    y: EQUATION_Y,
    w: P ? 6.35 : 7.60,
    h: P ? 1.85 : 1.58,
    size: 46
  };

  function trayEquation(isRich, tight, title, note = '') {
    const color = isRich ? Y : X;

    return panel(
      title,
      [
        [isRich ? 'v' : 'u', color],
        ['+', C.muted],
        ['w', MIX],
        [tight ? '=' : '≥', GOLD],
        [isRich ? '2' : '3', GREEN]
      ],
      note,
      tight ? GREEN : color,
      eqOptions
    );
  }

  const standardDiagram = productDiagram(false);
  const richDiagram = productDiagram(true);

  // A standard tray uses standard stock and a mixer slot.

  await until(S(15));

  await changePanel(
    trayEquation(
      false,
      false,
      'STANDARD-TRAY PRICE RULE',
      'Its resource charge must cover its profit.'
    ),
    [new M.FadeOut(variableDefinition, { runTime: 0.28 })],
    [new M.FadeIn(standardDiagram, { runTime: 0.55 })]
  );

  // Standard trays are produced; their rule is tight.

  await until(S(16));
  await changePanel(panel('STANDARD TRAY CHARGE', [
    ['u', X], ['+', C.ink], ['w', MIX], ['≥', GOLD], ['3', GREEN]
  ], 'The charge must cover the 3-coin profit.', GOLD));

  await until(S(17));

  await changePanel(panel(
    'TIGHT PRICE RULE',
    [
      ['Resource charge', C.ink],
      ['=', GOLD],
      ['Profit', GREEN]
    ],
    'The two values are exactly equal.',
    GREEN,
    { size: 36 }
  ));

  await until(S(18));

  await changePanel(trayEquation(
    false,
    true,
    'STANDARD TRAYS ARE MADE',
    'Their price rule is tight.'
  ));

  // u + w = 3.

  await until(S(19));

  await play(
    new M.Indicate(
      panelNow.submobjects[3],
      { color: GOLD, runTime: 0.75 }
    )
  );

  // A rich tray uses rich stock and a mixer slot.

  await until(S(20));

  await changePanel(
    trayEquation(
      true,
      false,
      'RICH-TRAY PRICE RULE',
      'Its resource charge must cover its profit.'
    ),
    [new M.FadeOut(standardDiagram, { runTime: 0.35 })],
    [new M.FadeIn(richDiagram, { runTime: 0.50 })]
  );

  // Rich trays are also produced; their rule is tight.

  await until(S(21));
  await changePanel(panel('RICH TRAY CHARGE', [
    ['v', Y], ['+', C.ink], ['w', MIX], ['≥', GOLD], ['2', GREEN]
  ], 'The charge must cover the 2-coin profit.', GOLD));

  await until(S(22));

  await changePanel(trayEquation(
    true,
    true,
    'RICH TRAYS ARE MADE',
    'Their price rule is tight.'
  ));

  // v + w = 2.

  await until(S(23));

  await play(
    new M.Indicate(
      panelNow.submobjects[3],
      { color: GOLD, runTime: 0.75 }
    )
  );

  // -----------------------------------------------------------
  // SECOND HALF OF COMPLEMENTARY SLACKNESS
  // -----------------------------------------------------------

  const RULE_Y = P ? 0.30 : -0.15;
  const RULE_W = P ? 6.65 : 9.20;
  const RULE_H = P ? 2.85 : 2.35;

  function productRuleCard(title, first, second) {
    const x = 0;
    const y = RULE_Y;
    const w = RULE_W;
    const h = RULE_H;

    const bg = rect(
      x, y, w, h,
      GREEN, C.card, 0.98, 0.22, 2
    );

    const heading = text(
      title, 20, GREEN,
      x, y + h * 0.33,
      w - 0.65, true
    );

    const top = text(
      first, 31, C.ink,
      x, y + h * 0.06,
      w - 0.70, true
    );

    const connector = text(
      '↓', 26, GOLD,
      x, y - h * 0.14,
      0.65, true
    );

    const bottom = formula(
      second,
      x, y - h * 0.33,
      32, w - 0.72
    );

    return new M.VGroup(
      bg, heading, top, connector, bottom
    );
  }

  // Name the other half of complementary slackness.

  await until(S(24));

  await changePanel(
    productRuleCard(
      'COMPLEMENTARY SLACKNESS',
      'A product is made',
      [
        ['Charge', C.ink],
        ['=', GOLD],
        ['Profit', GREEN]
      ]
    ),
    [new M.FadeOut(richDiagram, { runTime: 0.35 })]
  );

  // Positive production implies equality in a matching bid.

  await until(S(25));

  await changePanel(productRuleCard(
    'IN A MATCHING BID',
    'Positive production',
    [
      ['Resource charge', C.ink],
      ['=', GOLD],
      ['Profit', GREEN]
    ]
  ));

  // -----------------------------------------------------------
  // SUMMARY: TWO EXACT EQUATIONS, THEN ZERO UNUSED-STOCK PRICE.
  // -----------------------------------------------------------

  function summaryEquation(isRich, x, y, w, h) {
    const color = isRich ? Y : X;

    return panel(
      isRich ? 'RICH-TRAY EQUATION' : 'STANDARD-TRAY EQUATION',
      [
        [isRich ? 'v' : 'u', color],
        ['+', C.muted],
        ['w', MIX],
        ['=', GOLD],
        [isRich ? '2' : '3', GREEN]
      ],
      '',
      color,
      { x, y, w, h, size: 44 }
    );
  }

  const summaryStandard = summaryEquation(
    false,
    P ? 0 : -2.80,
    P ? 1.75 : 0.10,
    P ? 5.95 : 5.05,
    P ? 1.52 : 1.62
  );

  const summaryRich = summaryEquation(
    true,
    P ? 0 : 2.80,
    P ? -0.12 : 0.10,
    P ? 5.95 : 5.05,
    P ? 1.52 : 1.62
  );

  await until(S(27));
  await changePanel(panel('YOUR TURN', [
    ['Must v + w = 2?', GOLD]
  ], 'Suppose we make no rich trays.', GOLD, { size: 29 }));
  await until(S(28));
  await changePanel(panel('NO RICH TRAYS MADE', [
    ['v', Y], ['+', C.ink], ['w', MIX], ['≥', GOLD], ['2', GREEN]
  ], 'The price rule still applies.', GOLD));
  await until(S(29));
  await changePanel(ruleCard('COMPLEMENTARY SLACKNESS', [
    ['Unused resource → zero price', Y, 23],
    ['Product made → charge equals profit', GREEN, 23]
  ], GOLD));

  // We now have two exact price equations.

  await until(S(30));

  await changePanel(
    null,
    [],
    [new M.LaggedStart([
      new M.FadeIn(summaryStandard),
      new M.FadeIn(summaryRich)
    ], {
      lagRatio: 0.22,
      runTime: 0.85
    })]
  );

  // Unused rich stock has a zero price.

  await until(S(30));

  const zeroPrice = panel(
    'UNUSED RICH STOCK',
    [
      ['v', Y],
      ['=', GOLD],
      ['0', GREEN]
    ],
    '',
    GREEN,
    {
      x: 0,
      y: P ? -2.30 : -1.72,
      w: P ? 5.95 : 5.40,
      h: P ? 1.42 : 1.35,
      size: 43
    }
  );

  await play(
    new M.FadeIn(zeroPrice, { runTime: 0.60 })
  );

  // These exact conditions determine the remaining prices.

  await until(S(31));

  const nextNote = text(
    'Now we can calculate u and w.',
    21, GOLD,
    0, P ? -3.62 : -2.69,
    P ? 6.6 : 10.5,
    true
  );

  await play(
    new M.FadeIn(nextNote, { runTime: 0.45 })
  );

  await until(Math.max(S(31), E(31) - 0.55));
  await play(
    ...[priceU, priceV, priceW, summaryStandard, summaryRich, zeroPrice, nextNote]
      .map(object => new M.FadeOut(object, { runTime: 0.50 }))
  );
}
