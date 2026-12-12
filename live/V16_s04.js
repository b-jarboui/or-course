// STEP 04
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const X = C.cyan || '#38D9F5';
  const Y = C.pink || '#F472B6';
  const ORANGE = '#F4A64E';
  const PURPLE = C.violet || '#AD91FF';
  const GOLD = C.amber || '#F5CD76';
  const GREEN = C.green || '#58D99B';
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

  function rect(x, y, w, h, color, fill = CARD, opacity = 0.95, radius = 0.16) {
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

  function circle(x, y, radius, color, opacity = 1) {
    const c = new M.Circle({
      radius,
      color,
      strokeWidth: 1
    });

    c.setFill(color, opacity);
    c.moveTo(at(x, y));
    return c;
  }

  function arrow(x1, y1, x2, y2, color, width = 2.5, head = 0.15) {
    const a = Math.atan2(y2 - y1, x2 - x1);

    return group(
      line(x1, y1, x2, y2, color, width),
      line(
        x2, y2,
        x2 - head * Math.cos(a - 0.48),
        y2 - head * Math.sin(a - 0.48),
        color, width
      ),
      line(
        x2, y2,
        x2 - head * Math.cos(a + 0.48),
        y2 - head * Math.sin(a + 0.48),
        color, width
      )
    );
  }

  const fi = o => new M.FadeIn(o, { runTime: 0.40 });
  const fo = o => new M.FadeOut(o, { runTime: 0.30 });

  const pulse = (o, color = GOLD) =>
    new M.Indicate(o, {
      color,
      runTime: 0.70
    });

  async function clear(items) {
    const visible = items.filter(Boolean);

    if (visible.length) {
      await play(...visible.map(fo));
    }
  }

  function reveal(items, runTime = 0.85) {
    return new M.LaggedStart(
      items.map(fi),
      { lagRatio: 0.14, runTime }
    );
  }

  function note(text, x, y, w, color = GREEN, size = 25, h = 0.68) {
    return group(
      rect(x, y, w, h, color, color, 0.08, 0.14),
      txt(text, x, y, size, color, w - 0.40)
    );
  }

  const resourceNames = [
    'Standard stock',
    'Rich stock',
    'Mixer slots'
  ];

  const resourceColors = [X, ORANGE, PURPLE];
  const quantities = [4, 3, 5];
  const variableNames = ['u', 'v', 'w'];

  // ------------------------------------------------------------
  // RESOURCE RECEIPT
  // ------------------------------------------------------------

  function receiptLayout(compact = false) {
    if (P) {
      return {
        x: 0,
        y: compact ? 0.65 : -0.65,
        w: 6.65,
        h: compact ? 4.70 : 7.10,
        tagY: 3.82,
        stacked: !compact
      };
    }

    return {
      x: compact ? -2.62 : 0,
      y: -0.46,
      w: compact ? 7.45 : 10.85,
      h: 4.18,
      tagY: 2.08,
      stacked: false
    };
  }

  function priceTags(values, layout = receiptLayout()) {
    const tagW = layout.w / 3 - 0.23;
    const tagH = P ? 0.96 : 0.58;

    return values.map((v, i) => {
      const cx = layout.x + (i - 1) * layout.w / 3;
      const color = resourceColors[i];

      return group(
        rect(cx, layout.tagY, tagW, tagH, color, CARD, 0.97, 0.13),
        txt(
          `${variableNames[i]} = ${v}`,
          cx, layout.tagY,
          P ? 28 : 27,
          color,
          tagW - 0.28
        )
      );
    });
  }

  function makeReceipt(layout, title = 'Resource receipt') {
    const { x, y, w, h } = layout;
    const top = y + h / 2;
    const bottom = y - h / 2;

    const headingY = top - 0.40;
    const rowTop = top - 0.88;
    const dividerY = bottom + (P && layout.stacked ? 1.38 : 1.04);
    const rowSpace = (rowTop - dividerY) / 3;

    const heading = txt(title, x, headingY, 27, INK, w - 0.5);

    const shell = group(
      rect(x, y, w, h, MUTED, CARD, 0.97, 0.23),

      line(
        x - w / 2 + 0.28, rowTop,
        x + w / 2 - 0.28, rowTop,
        MUTED, 1.15
      ),

      new M.DashedLine({
        start: at(x - w / 2 + 0.28, dividerY),
        end: at(x + w / 2 - 0.28, dividerY),
        color: MUTED,
        strokeWidth: 1.3
      })
    );

    const labels = [];
    const rowPositions = [];
    const valuePositions = [];

    for (let i = 0; i < 3; i++) {
      const cy = rowTop - rowSpace * (i + 0.5);
      const color = resourceColors[i];

      rowPositions.push(cy);

      if (layout.stacked) {
        labels.push(
          group(
            rect(
              x - w / 2 + 0.36,
              cy,
              0.11, 0.72,
              color, color, 0.95, 0.04
            ),

            txt(
              `${quantities[i]} · ${resourceNames[i]}`,
              x, cy + 0.27,
              23, color, w - 1.05
            )
          )
        );

        valuePositions.push([x, cy - 0.29]);
      } else {
        labels.push(
          group(
            rect(
              x - w / 2 + 0.30,
              cy,
              0.10, Math.min(0.48, rowSpace * 0.74),
              color, color, 0.95, 0.04
            ),

            txt(
              `${quantities[i]} · ${resourceNames[i]}`,
              x - w * 0.23,
              cy,
              22,
              color,
              w * 0.43 - 0.22
            )
          )
        );

        valuePositions.push([x + w * 0.23, cy]);
      }
    }

    return {
      layout,
      shell,
      heading,
      labels,
      values: [null, null, null],
      total: null,
      rowPositions,
      valuePositions,
      bottom,
      dividerY
    };
  }

  function receiptValue(r, i, calculation) {
    const [cx, cy] = r.valuePositions[i];

    return txt(
      calculation,
      cx, cy,
      P && r.layout.stacked ? 30 : 28,
      INK,
      r.layout.stacked
        ? r.layout.w - 0.95
        : r.layout.w * 0.45 - 0.20
    );
  }

  function receiptTotal(r, calculation, color = GOLD) {
    const cy = (r.bottom + r.dividerY) / 2;
    const h = Math.min(0.96, r.dividerY - r.bottom - 0.22);

    return group(
      rect(
        r.layout.x, cy,
        r.layout.w - 0.60,
        h,
        color, color, 0.095, 0.13
      ),

      txt(
        calculation,
        r.layout.x, cy,
        33, color,
        r.layout.w - 1.02
      )
    );
  }

  function receiptObjects(r) {
    if (!r) return [];

    return [
      r.shell,
      r.heading,
      ...r.labels,
      ...r.values.filter(Boolean),
      r.total
    ].filter(Boolean);
  }

  async function fillReceiptRow(r, i, calculation) {
    const value = receiptValue(r, i, calculation);

    if (r.values[i]) {
      await play(fo(r.values[i]));
    }

    r.values[i] = value;

    await play(fi(value));
  }

  let receipt = makeReceipt(receiptLayout());
  let tags = [];

  // 0 — The buyer pays for every available resource.

  await until(S(0));
  await play(fi(receipt.shell), fi(receipt.heading));

  // 1 — Display the quantities before introducing the prices.

  await until(S(1));
  await play(reveal(receipt.labels, 1.10));

  // 2 — The first offer: u = 1, v = 0, w = 2.

  await until(S(2));
  tags = priceTags([1, 0, 2]);

  await play(reveal(tags, 0.90));

  // 3 — Direct attention back to the receipt.

  await until(S(3));
  await play(pulse(receipt.heading, GOLD));

  // 4 — Standard-stock payment.

  await until(S(4));
  await fillReceiptRow(receipt, 0, '4 × 1 = 4 coins');

  // 5 — Rich-stock payment.

  await until(S(5));
  await fillReceiptRow(receipt, 1, '3 × 0 = 0 coins');

  // 6 — Mixer-slot payment.

  await until(S(6));
  await fillReceiptRow(receipt, 2, '5 × 2 = 10 coins');

  // 7 — Add all three payments.

  await until(S(7));
  receipt.total = receiptTotal(receipt, '4 + 0 + 10 = 14 coins');

  await play(fi(receipt.total));

  // ------------------------------------------------------------
  // CHECK BOTH DUAL CONSTRAINTS
  // ------------------------------------------------------------

  function makeCheckCard(i) {
    const color = i === 0 ? X : Y;
    const label = i === 0 ? 'Standard tray' : 'Rich tray';
    const rule = i === 0 ? 'u + w ≥ 3' : 'v + w ≥ 2';

    const cx = P ? 0 : i === 0 ? -3.02 : 3.02;
    const cy = P ? i === 0 ? 1.65 : -1.20 : 0.05;

    const w = P ? 6.20 : 5.42;
    const h = P ? 2.42 : 3.25;

    const heading = txt(
      label,
      cx, cy + h * 0.34,
      24, color, w - 0.50
    );

    const ruleText = txt(
      rule,
      cx, cy + h * 0.12,
      33, INK, w - 0.65
    );

    const shell = group(
      rect(cx, cy, w, h, color, CARD, 0.97, 0.22),

      line(
        cx - w / 2 + 0.32,
        cy - h * 0.065,
        cx + w / 2 - 0.32,
        cy - h * 0.065,
        MUTED, 1.0
      )
    );

    return {
      cx,
      cy,
      w,
      h,
      color,
      shell,
      heading,
      ruleText,
      calculation: null,
      passed: null
    };
  }

  function completeCheck(c, equation) {
    c.calculation = txt(
      equation,
      c.cx, c.cy - c.h * 0.21,
      30, INK, c.w - 0.60
    );

    c.passed = txt(
      '✓  Rule met',
      c.cx, c.cy - c.h * 0.37,
      21, GREEN, c.w - 0.55
    );

    return [c.calculation, c.passed];
  }

  function checkObjects(checks) {
    return checks.flatMap(c => [
      c.shell,
      c.heading,
      c.ruleText,
      c.calculation,
      c.passed
    ]).filter(Boolean);
  }

  function checkShells(checks) {
    return checks.flatMap(c => [
      c.shell,
      c.heading,
      c.ruleText
    ]);
  }

  function validNote(text) {
    return note(
      text,
      0,
      P ? -3.57 : -2.19,
      P ? 6.20 : 8.10,
      GREEN,
      25,
      P ? 0.85 : 0.72
    );
  }

  let checks = [];
  let valid = null;

  // 8 — A low price is useful only when the offer is valid.

  await until(S(8));

  await clear(receiptObjects(receipt));
  receipt = null;

  checks = [makeCheckCard(0), makeCheckCard(1)];

  await play(reveal(checkShells(checks), 0.95));

  // 9 — Standard-tray constraint.

  await until(S(9));

  const firstCheck = completeCheck(checks[0], '1 + 2 = 3 ≥ 3');

  await play(reveal(firstCheck, 0.75));

  // 10 — Rich-tray constraint.

  await until(S(10));

  const secondCheck = completeCheck(checks[1], '0 + 2 = 2 ≥ 2');

  await play(reveal(secondCheck, 0.75));

  // 11 — A valid offer costing fourteen coins.

  await until(S(11));

  valid = validNote('Valid offer · 14 coins');

  await play(
    fi(valid),
    pulse(checks[0].passed, GREEN),
    pulse(checks[1].passed, GREEN)
  );

  // 12 — Introduce the alternative offer.

  await until(S(12));

  await clear([
    ...tags,
    ...checkObjects(checks),
    valid
  ]);

  valid = null;
  tags = priceTags([3, 2, 0]);
  checks = [makeCheckCard(0), makeCheckCard(1)];

  await play(reveal(tags, 0.80));
  await play(...checkShells(checks).map(fi));

  // 13 — Both constraints pass again.

  await until(S(13));

  const alternativeChecks = [
    ...completeCheck(checks[0], '3 + 0 = 3 ≥ 3'),
    ...completeCheck(checks[1], '2 + 0 = 2 ≥ 2')
  ];

  valid = validNote('Both rules are met');

  await play(reveal([...alternativeChecks, valid], 1.10));

  // ------------------------------------------------------------
  // YOUR TURN — CALCULATE THE SECOND OFFER
  // ------------------------------------------------------------

  // 14 — Present the exercise without revealing any answers.

  await until(S(14));

  await clear([
    ...tags,
    ...checkObjects(checks),
    valid
  ]);

  checks = [];
  valid = null;

  const exerciseLayout = receiptLayout(true);

  receipt = makeReceipt(exerciseLayout, 'Alternative offer');
  tags = priceTags([3, 2, 0], exerciseLayout);

  receipt.values = [
    receiptValue(receipt, 0, '4 × 3'),
    receiptValue(receipt, 1, '3 × 2'),
    receiptValue(receipt, 2, '5 × 0')
  ];

  receipt.total = receiptTotal(receipt, 'Total = ?');

  const exerciseX = P ? 0 : 3.86;
  const exerciseY = P ? -3.60 : -0.34;
  const exerciseW = P ? 6.65 : 4.62;
  const exerciseH = P ? 2.78 : 4.30;

  const exercisePrompt = txt(
    'Calculate the total price',
    exerciseX,
    P ? -2.70 : 1.35,
    24, GOLD,
    exerciseW - 0.45
  );

  await play(
    ...tags.map(fi),
    ...receiptObjects(receipt).map(fi),
    fi(exercisePrompt)
  );

  // 15 — Seven seconds of silent independent practice.
  // The receipt remains visible. No evaluated values appear.

  await until(S(15));

  await clear([exercisePrompt]);

  const exerciseTitleY = exerciseY + exerciseH / 2 - 0.37;
  const formulaY = P ? -3.00 : 0.65;
  const pricesY = P ? -3.53 : 0.06;
  const ringX = exerciseX;
  const ringY = P ? -4.23 : -1.28;
  const ringRadius = P ? 0.46 : 0.76;

  const exerciseCard = group(
    rect(
      exerciseX, exerciseY,
      exerciseW, exerciseH,
      GOLD, CARD, 0.98, 0.24
    ),

    txt(
      'YOUR TURN',
      exerciseX, exerciseTitleY,
      29, GOLD, exerciseW - 0.42
    ),

    txt(
      '4u + 3v + 5w = ?',
      exerciseX, formulaY,
      P ? 32 : 34,
      INK, exerciseW - 0.48
    ),

    txt(
      'u = 3    v = 2    w = 0',
      exerciseX, pricesY,
      21, MUTED, exerciseW - 0.48
    )
  );

  const ringCount = 12;
  const countdownDots = [];

  for (let i = 0; i < ringCount; i++) {
    const a = Math.PI / 2 - 2 * Math.PI * i / ringCount;

    countdownDots.push(
      circle(
        ringX + ringRadius * Math.cos(a),
        ringY + ringRadius * Math.sin(a),
        P ? 0.043 : 0.064,
        GOLD,
        0.96
      )
    );
  }

  const countdownLabel = txt(
    P ? 'Think' : 'On paper',
    ringX, ringY,
    P ? 15 : 17,
    MUTED,
    ringRadius * 1.52
  );

  await play(
    fi(exerciseCard),
    fi(countdownLabel),
    ...countdownDots.map(fi)
  );

  const pauseStart = S(15);
  const pauseEnd = E(15);
  const pauseDuration = Math.max(0.1, pauseEnd - pauseStart);

  // Fade clockwise across the entire supplied silence interval.

  for (let i = 0; i < ringCount; i++) {
    const fadeAt =
      pauseStart + 0.55 +
      (pauseDuration - 0.95) * (i + 1) / ringCount;

    await until(Math.min(fadeAt, pauseEnd - 0.18));

    await play(
      new M.FadeOut(countdownDots[i], {
        runTime: 0.16
      })
    );
  }

  // 16 — Reveal the first calculation only after the silence.

  await until(S(16));

  await clear([
    exerciseCard,
    countdownLabel,
    ...tags,
    ...receiptObjects(receipt)
  ]);

  receipt = makeReceipt(receiptLayout(), 'Alternative offer');
  tags = priceTags([3, 2, 0]);

  receipt.values = [
    receiptValue(receipt, 0, '4 × 3 = 12 coins'),
    receiptValue(receipt, 1, '3 × 2'),
    receiptValue(receipt, 2, '5 × 0')
  ];

  await play(
    ...tags.map(fi),
    ...receiptObjects(receipt).map(fi)
  );

  // 17 — Calculate the rich-stock and mixer-slot payments.

  await until(S(17));

  await fillReceiptRow(receipt, 1, '3 × 2 = 6 coins');

  await until(S(17) + (E(17) - S(17)) * 0.51);

  await fillReceiptRow(receipt, 2, '5 × 0 = 0 coins');

  // 18 — Reveal the alternative total.

  await until(S(18));

  receipt.total = receiptTotal(
    receipt,
    '12 + 6 + 0 = 18 coins'
  );

  await play(fi(receipt.total));

  // ------------------------------------------------------------
  // COMPARE THE TWO VALID OFFERS
  // ------------------------------------------------------------

  function comparisonReceipt(cx, cy, prices, value, cheaper) {
    const w = P ? 6.25 : 5.30;
    const h = P ? 2.72 : 3.55;
    const color = cheaper ? GREEN : MUTED;

    const amount = txt(
      String(value),
      cx, cy - h * 0.13,
      P ? 58 : 66,
      cheaper ? GREEN : GOLD,
      w - 0.60
    );

    const title = txt(
      cheaper ? 'Cheaper offer' : 'Alternative offer',
      cx, cy + h * 0.35,
      25, color, w - 0.45
    );

    const frame = group(
      rect(cx, cy, w, h, color, CARD, 0.97, 0.22),

      txt(
        prices,
        cx, cy + h * 0.13,
        21, INK, w - 0.55
      ),

      line(
        cx - w / 2 + 0.28, cy - 0.07,
        cx + w / 2 - 0.28, cy - 0.07,
        MUTED, 1
      ),

      txt(
        'coins',
        cx, cy - h * 0.37,
        19, MUTED
      )
    );

    return { frame, title, amount };
  }

  // 19 — Fourteen is cheaper than eighteen.

  await until(S(19));

  await clear([
    ...tags,
    ...receiptObjects(receipt)
  ]);

  tags = [];
  receipt = null;

  const cheaper = comparisonReceipt(
    P ? 0 : -3.03,
    P ? 1.95 : 0.30,
    'u = 1    v = 0    w = 2',
    14,
    true
  );

  const expensive = comparisonReceipt(
    P ? 0 : 3.03,
    P ? -1.20 : 0.30,
    'u = 3    v = 2    w = 0',
    18,
    false
  );

  const comparison = txt(
    '14 < 18',
    0, P ? -3.58 : -2.12,
    39, GREEN
  );

  const comparisonObjects = [
    cheaper.frame,
    cheaper.title,
    cheaper.amount,
    expensive.frame,
    expensive.title,
    expensive.amount,
    comparison
  ];

  await play(reveal(comparisonObjects, 1.15));

  // 20 — The buyer prefers the smallest total.

  await until(S(20));

  await play(pulse(cheaper.amount, GREEN));

  // ------------------------------------------------------------
  // THE DUAL OBJECTIVE
  // ------------------------------------------------------------

  function objectiveTerms(cy) {
    const strings = ['4', 'u', '+', '3', 'v', '+', '5', 'w'];

    const colors = [
      X, X, MUTED,
      ORANGE, ORANGE, MUTED,
      PURPLE, PURPLE
    ];

    const terms = strings.map((s, i) =>
      T(s, P ? 47 : 58, colors[i], true)
    );

    const gaps = [0.035, 0.25, 0.25, 0.035, 0.25, 0.25, 0.035];

    let widths = terms.map(t => t.getWidth());

    let totalW =
      widths.reduce((a, b) => a + b, 0) +
      gaps.reduce((a, b) => a + b, 0);

    const maxW = P ? 5.70 : 9.40;

    if (totalW > maxW) {
      const k = maxW / totalW;

      terms.forEach(t => t.scale(k));

      for (let i = 0; i < gaps.length; i++) {
        gaps[i] *= k;
      }

      widths = terms.map(t => t.getWidth());

      totalW =
        widths.reduce((a, b) => a + b, 0) +
        gaps.reduce((a, b) => a + b, 0);
    }

    let cursor = -totalW / 2;

    terms.forEach((t, i) => {
      t.moveTo(at(cursor + widths[i] / 2, cy));
      cursor += widths[i] + (gaps[i] || 0);
    });

    return {
      terms,
      coefficients: [terms[0], terms[3], terms[6]]
    };
  }

  // 21 — State the general dual goal.

  await until(S(21));

  await clear(comparisonObjects);

  const objectiveW = P ? 6.75 : 10.85;
  const objectiveH = P ? 7.25 : 4.35;
  const objectiveCY = P ? 0.05 : -0.05;

  const objectiveFrame = rect(
    0, objectiveCY,
    objectiveW, objectiveH,
    GOLD, CARD, 0.97, 0.24
  );

  const objectiveTitle = txt(
    'Minimize total price',
    0,
    P ? 2.76 : 1.40,
    33, GOLD,
    objectiveW - 0.60
  );

  const objectiveFormula = objectiveTerms(P ? 1.25 : 0.42);

  const objectiveUnit = txt(
    'coins',
    0,
    P ? 0.26 : -0.33,
    21, MUTED
  );

  const limitCards = [];

  for (let i = 0; i < 3; i++) {
    const cx = (i - 1) * objectiveW / 3;
    const cy = P ? -1.48 : -1.23;
    const w = objectiveW / 3 - 0.28;
    const h = P ? 1.88 : 0.96;

    limitCards.push(
      group(
        rect(
          cx, cy, w, h,
          resourceColors[i],
          DARK, 0.96, 0.13
        ),

        txt(
          String(quantities[i]),
          cx,
          cy + (P ? 0.34 : 0.18),
          P ? 35 : 29,
          resourceColors[i],
          w - 0.30
        ),

        txt(
          P
            ? ['Standard', 'Rich stock', 'Mixer'][i]
            : resourceNames[i],
          cx,
          cy - (P ? 0.40 : 0.24),
          P ? 18 : 19,
          INK,
          w - 0.23
        )
      )
    );
  }

  await play(
    fi(objectiveFrame),
    fi(objectiveTitle),
    ...objectiveFormula.terms.map(fi),
    fi(objectiveUnit)
  );

  // 22 — The objective coefficients are the resource limits.

  await until(S(22));

  await play(
    reveal(limitCards, 0.90),
    ...objectiveFormula.coefficients.map(
      (o, i) => pulse(o, resourceColors[i])
    )
  );

  // 23 — Ask how low a valid payment can go.

  await until(S(23));

  const minimumQuestion = txt(
    'How low can the price go?',
    0,
    P ? -2.95 : -1.88,
    23,
    GOLD,
    objectiveW - 0.65
  );

  await play(fi(minimumQuestion));

  // ------------------------------------------------------------
  // WEAK DUALITY
  // ------------------------------------------------------------

  function valueCard(cx, cy, w, h, label, value, color) {
    const title = txt(
      label,
      cx, cy + h * 0.28,
      23, color, w - 0.50
    );

    const main = txt(
      value,
      cx, cy - 0.13,
      37, INK, w - 0.55
    );

    const frame = rect(
      cx, cy, w, h,
      color, CARD, 0.97, 0.23
    );

    return { frame, title, main };
  }

  // 24 — Every allowed plan is bounded by every valid offer.

  await until(S(24));

  await clear([
    objectiveFrame,
    objectiveTitle,
    ...objectiveFormula.terms,
    objectiveUnit,
    ...limitCards,
    minimumQuestion
  ]);

  const weakLeft = valueCard(
    P ? 0 : -3.52,
    P ? 2.10 : 0.22,
    P ? 6.30 : 5.30,
    P ? 1.95 : 2.75,
    'Allowed baking plan',
    'Earnings',
    X
  );

  const weakRight = valueCard(
    P ? 0 : 3.52,
    P ? -0.45 : 0.22,
    P ? 6.30 : 5.30,
    P ? 1.95 : 2.75,
    'Valid buyer offer',
    'Total price',
    GOLD
  );

  const weakRelation = P
    ? txt('Earnings ≤ Total price', 0, -2.03, 29, GREEN, 6.35)
    : txt('≤', 0, 0.12, 55, GREEN);

  const weakObjects = [
    weakLeft.frame,
    weakLeft.title,
    weakLeft.main,
    weakRight.frame,
    weakRight.title,
    weakRight.main,
    weakRelation
  ];

  await play(reveal(weakObjects, 1.05));

  // 25 — Each tray's resources cover that tray's earnings.

  await until(S(25));

  const proofCY = P ? -3.49 : -1.92;

  const proofFrame = rect(
    0, proofCY,
    P ? 6.45 : 10.85,
    P ? 1.78 : 0.88,
    GREEN, CARD, 0.97, 0.15
  );

  const proofStandard = txt(
    'u + w ≥ 3',
    P ? -1.48 : -3.43,
    P ? proofCY + 0.32 : proofCY,
    27, X,
    P ? 2.80 : 3.10
  );

  const proofRich = txt(
    'v + w ≥ 2',
    P ? 1.48 : 0,
    P ? proofCY + 0.32 : proofCY,
    27, Y,
    P ? 2.80 : 3.10
  );

  const proofMessage = txt(
    'Each tray is covered',
    P ? 0 : 3.42,
    P ? proofCY - 0.38 : proofCY,
    20, GREEN,
    P ? 5.85 : 3.05
  );

  const proofObjects = [
    proofFrame,
    proofStandard,
    proofRich,
    proofMessage
  ];

  await play(reveal(proofObjects, 0.95));

  // 26 — Name the principle.

  await until(S(26));

  const weakTitle = txt(
    'Weak duality',
    0,
    P ? 3.87 : 2.15,
    35, GREEN
  );

  await play(fi(weakTitle));

  // 27 — Repeat the inequality in simpler words.

  await until(S(27));

  await play(pulse(weakRelation, GREEN));

  // ------------------------------------------------------------
  // BAKERY PRODUCTION GRAPH
  // ------------------------------------------------------------

  const gx = P ? -2.92 : -5.65;
  const gy = P ? -1.02 : -1.83;

  const sx = P ? 1.00 : 1.43;
  const sy = P ? 0.91 : 0.72;

  const xmax = 5.50;
  const ymax = 5.35;

  const gp = (x, y) => at(
    gx + x * sx,
    gy + y * sy
  );

  function graphLine(x1, y1, x2, y2, color, width = 2) {
    return new M.Line({
      start: gp(x1, y1),
      end: gp(x2, y2),
      color,
      strokeWidth: width
    });
  }

  function graphText(s, x, y, size, color, maxWidth = 2.0) {
    const p = gp(x, y);

    return txt(
      s,
      p[0], p[1],
      size, color, maxWidth
    );
  }

  function feasibleFill() {
    const vertices = [
      gp(0, 0),
      gp(4, 0),
      gp(4, 1),
      gp(2, 3),
      gp(0, 3)
    ];

    if (typeof M.Polygon === 'function') {
      try {
        const poly = new M.Polygon({
          vertices,
          color: GREEN,
          strokeWidth: 0
        });

        poly.setFill(GREEN, 0.17);

        const width = poly.getWidth();

        if (
          Number.isFinite(width) &&
          Math.abs(width - 4 * sx) < 0.08
        ) {
          return poly;
        }
      } catch (_) {
        // Rectangle-strip fallback for engine compatibility.
      }
    }

    const strips = [];
    const n = 100;
    const dx = 4 / n;

    for (let j = 0; j < n; j++) {
      const x = (j + 0.5) * dx;
      const h = Math.min(3, 5 - x);

      const r = new M.Rectangle({
        width: dx * sx,
        height: h * sy,
        color: GREEN,
        strokeWidth: 0
      });

      r.setFill(GREEN, 0.17);
      r.moveTo(gp(x, h / 2));

      strips.push(r);
    }

    return group(...strips);
  }

  const region = feasibleFill();

  const gridLines = [];

  for (let x = 1; x <= 5; x++) {
    gridLines.push(
      graphLine(x, 0, x, ymax - 0.13, '#34465A', 0.8)
    );
  }

  for (let y = 1; y <= 5; y++) {
    gridLines.push(
      graphLine(0, y, xmax - 0.12, y, '#34465A', 0.8)
    );
  }

  const grid = group(...gridLines);

  const xEnd = gp(xmax, 0);
  const yEnd = gp(0, ymax);

  const axes = group(
    arrow(gx, gy, xEnd[0], xEnd[1], X, 2.8, 0.16),
    arrow(gx, gy, yEnd[0], yEnd[1], Y, 2.8, 0.16)
  );

  const ticks = [];

  for (let x = 1; x <= 5; x++) {
    const p = gp(x, 0);

    ticks.push(
      line(p[0], gy - 0.07, p[0], gy + 0.07, X, 1.5),
      txt(String(x), p[0], gy - 0.23, 17, X)
    );
  }

  for (let y = 1; y <= 5; y++) {
    const p = gp(0, y);

    ticks.push(
      line(gx - 0.07, p[1], gx + 0.07, p[1], Y, 1.5),
      txt(String(y), gx - 0.24, p[1], 17, Y)
    );
  }

  ticks.push(
    txt('0', gx - 0.23, gy - 0.23, 16, MUTED)
  );

  const tickGroup = group(...ticks);

  const axisNames = group(
    txt(
      'x · Standard trays',
      gx + sx * 2.65,
      gy - 0.65,
      21, X,
      P ? 5.65 : 6.65
    ),

    txt(
      'y · Rich trays',
      gx + (P ? 1.12 : 1.18),
      yEnd[1] + (P ? 0.30 : 0.20),
      20, Y,
      P ? 3.10 : 3.45
    )
  );

  const xConstraint = graphLine(4, 0, 4, 5.15, X, 3.0);
  const yConstraint = graphLine(0, 3, 5.38, 3, Y, 3.0);
  const mixerConstraint = graphLine(0, 5, 5, 0, PURPLE, 3.5);

  const xLabel = graphText(
    'x ≤ 4', 4.68, 4.81,
    21, X, 1.30
  );

  const yLabel = graphText(
    'y ≤ 3', 4.74, 3.36,
    21, Y, 1.40
  );

  const mixerLabel = graphText(
    'x + y ≤ 5',
    2.08, 4.50,
    21, PURPLE, 2.00
  );

  const feasibleLabel = graphText(
    'Feasible',
    1.47, 1.42,
    P ? 20 : 23,
    GREEN,
    2.15
  );

  const cornerObjects = [];

  const corners = [
    { x: 0, y: 0 },
    { x: 4, y: 0 },
    { x: 2, y: 3 },
    { x: 0, y: 3 }
  ];

  corners.forEach(c => {
    const p = gp(c.x, c.y);

    cornerObjects.push(
      new M.Dot({
        point: p,
        radius: 0.055,
        color: GREEN
      })
    );
  });

  const otherCorners = group(...cornerObjects);

  const graphBase = group(
    grid,
    region,
    axes,
    tickGroup,
    axisNames,
    xConstraint,
    yConstraint,
    mixerConstraint,
    xLabel,
    yLabel,
    mixerLabel,
    feasibleLabel,
    otherCorners
  );

  const graphPanelX = P ? 0 : 4.50;
  const graphPanelY = P ? -3.55 : 0.05;
  const graphPanelW = P ? 6.60 : 4.35;
  const graphPanelH = P ? 2.58 : 4.15;

  const graphPanel = rect(
    graphPanelX, graphPanelY,
    graphPanelW, graphPanelH,
    MUTED, CARD, 0.97, 0.20
  );

  const graphPanelTitle = txt(
    'Bakery plan',
    graphPanelX,
    graphPanelY + graphPanelH / 2 - 0.36,
    25, INK,
    graphPanelW - 0.40
  );

  const graphPanelSubtitle = txt(
    'Find an allowed plan',
    graphPanelX,
    P ? -3.40 : 0.65,
    22, MUTED,
    graphPanelW - 0.55
  );

  // 28 — Introduce the graph without revealing the chosen corner.

  await until(S(28));

  await clear([
    ...weakObjects,
    ...proofObjects,
    weakTitle
  ]);

  await play(
    fi(graphBase),
    fi(graphPanel),
    fi(graphPanelTitle),
    fi(graphPanelSubtitle)
  );

  // 29 — Highlight the corner (4, 1).

  await until(S(29));

  const bestPoint = gp(4, 1);

  const optimumHaloOuter = circle(
    bestPoint[0], bestPoint[1],
    0.23, GOLD, 0.09
  );

  const optimumHaloInner = circle(
    bestPoint[0], bestPoint[1],
    0.15, GOLD, 0.24
  );

  const optimumDot = new M.Dot({
    point: bestPoint,
    radius: 0.082,
    color: GOLD
  });

  const optimumLabel = graphText(
    '(4,1)',
    4.67, 1.16,
    23, GOLD, 1.18
  );

  const guideX = new M.DashedLine({
    start: gp(4, 0),
    end: gp(4, 1),
    color: GOLD,
    strokeWidth: 2.0
  });

  const guideY = new M.DashedLine({
    start: gp(0, 1),
    end: gp(4, 1),
    color: GOLD,
    strokeWidth: 1.5
  });

  const optimum = group(
    guideX,
    guideY,
    optimumHaloOuter,
    optimumHaloInner,
    optimumDot,
    optimumLabel
  );

  const chosenPlan = txt(
    'x = 4    y = 1',
    graphPanelX,
    P ? -3.13 : 0.89,
    31, GOLD,
    graphPanelW - 0.48
  );

  await clear([graphPanelSubtitle]);

  await play(
    fi(optimum),
    fi(chosenPlan)
  );

  await play(
    new M.Flash(optimumDot, {
      color: GOLD,
      runTime: 0.65
    })
  );

  // 30 — Check the individual stock limits.

  await until(S(30));

  const stockCheckX = txt(
    '4 ≤ 4   ✓',
    P ? -1.45 : graphPanelX,
    P ? -3.80 : 0.12,
    28, X,
    P ? 2.75 : graphPanelW - 0.55
  );

  const stockCheckY = txt(
    '1 ≤ 3   ✓',
    P ? 1.45 : graphPanelX,
    P ? -3.80 : -0.47,
    28, Y,
    P ? 2.75 : graphPanelW - 0.55
  );

  await play(reveal([stockCheckX, stockCheckY], 0.80));

  // 31 — Check the mixer limit and confirm feasibility.

  await until(S(31));

  const mixerCheck = txt(
    '4 + 1 = 5 ≤ 5',
    graphPanelX,
    P ? -4.28 : -1.06,
    28, PURPLE,
    graphPanelW - 0.48
  );

  const allowedPlan = txt(
    '✓  Allowed plan',
    graphPanelX,
    P ? -4.65 : -1.68,
    22, GREEN,
    graphPanelW - 0.45
  );

  await play(
    reveal([mixerCheck, allowedPlan], 0.90),
    pulse(optimumLabel, GOLD)
  );

  // ------------------------------------------------------------
  // DRAW THE TRAYS AND CALCULATE THEIR EARNINGS
  // ------------------------------------------------------------

  function bakeryTray(x, y, color, scale = 1, rich = false) {
    const w = 1.72 * scale;
    const h = 0.88 * scale;

    const rim = rich ? '#FFC17A' : '#9DEBFF';
    const base = rich ? '#9A572B' : '#215D78';
    const surface = rich ? '#CC8948' : '#41839F';

    const parts = [
      rect(
        x, y - 0.055 * scale,
        w, h,
        DARK, DARK, 0.90,
        0.13 * scale
      ),

      rect(
        x, y,
        w, h,
        color, base, 1,
        0.13 * scale
      ),

      rect(
        x, y + 0.025 * scale,
        w - 0.20 * scale,
        h - 0.17 * scale,
        rim, surface, 1,
        0.09 * scale
      )
    ];

    for (let k = 0; k < 3; k++) {
      const cx = x + (k - 1) * 0.43 * scale;

      parts.push(
        circle(
          cx,
          y + 0.035 * scale,
          0.17 * scale,
          '#B97A37'
        ),

        circle(
          cx,
          y + 0.065 * scale,
          0.145 * scale,
          '#F2BC72'
        ),

        circle(
          cx - 0.04 * scale,
          y + 0.11 * scale,
          0.065 * scale,
          '#FFE0A0'
        )
      );

      if (rich) {
        parts.push(
          circle(
            cx + 0.065 * scale,
            y + 0.065 * scale,
            0.026 * scale,
            '#75462C'
          ),

          circle(
            cx - 0.04 * scale,
            y - 0.005 * scale,
            0.024 * scale,
            '#75462C'
          )
        );
      }
    }

    parts.push(
      line(
        x - w / 2 + 0.15 * scale,
        y + h / 2 - 0.07 * scale,
        x + w / 2 - 0.15 * scale,
        y + h / 2 - 0.07 * scale,
        rim,
        1.5
      )
    );

    return group(...parts);
  }

  const standardCX = P ? 0 : -3.02;
  const standardCY = P ? 2.05 : 0.32;

  const richCX = P ? 0 : 3.52;
  const richCY = P ? -1.16 : 0.32;

  const standardPanelW = P ? 6.45 : 6.62;
  const standardPanelH = P ? 3.65 : 3.85;

  const richPanelW = P ? 6.45 : 4.50;
  const richPanelH = P ? 2.42 : 3.85;

  const standardPanel = rect(
    standardCX, standardCY,
    standardPanelW, standardPanelH,
    X, CARD, 0.97, 0.22
  );

  const richPanel = rect(
    richCX, richCY,
    richPanelW, richPanelH,
    Y, CARD, 0.97, 0.22
  );

  const standardTitle = txt(
    'x = 4 standard trays',
    standardCX,
    standardCY + standardPanelH / 2 - 0.38,
    24, X, standardPanelW - 0.55
  );

  const richTitle = txt(
    'y = 1 rich tray',
    richCX,
    richCY + richPanelH / 2 - 0.38,
    24, Y, richPanelW - 0.55
  );

  const standardTrays = [];

  for (let j = 0; j < 4; j++) {
    const col = j % 2;
    const row = Math.floor(j / 2);

    const xx = standardCX + (col - 0.5) * 2.22;
    const yy = standardCY + (0.5 - row) * 1.03 + 0.12;

    standardTrays.push(
      bakeryTray(xx, yy, X, P ? 1.02 : 1.08)
    );
  }

  const richTray = bakeryTray(
    richCX,
    P ? richCY + 0.05 : richCY + 0.08,
    ORANGE,
    P ? 1.02 : 1.45,
    true
  );

  const standardEarnings = txt(
    '4 × 3 = 12 coins',
    standardCX,
    standardCY - standardPanelH / 2 + 0.36,
    28, X,
    standardPanelW - 0.55
  );

  const richEarnings = txt(
    '1 × 2 = 2 coins',
    richCX,
    richCY - richPanelH / 2 + 0.35,
    28, Y,
    richPanelW - 0.50
  );

  // 32 — Four standard trays and one rich tray.

  await until(S(32));

  await clear([
    graphBase,
    optimum,
    graphPanel,
    graphPanelTitle,
    chosenPlan,
    stockCheckX,
    stockCheckY,
    mixerCheck,
    allowedPlan
  ]);

  await play(
    fi(standardPanel),
    fi(richPanel),
    fi(standardTitle),
    fi(richTitle),
    reveal([...standardTrays, richTray], 0.90)
  );

  await play(fi(standardEarnings));

  await until(S(32) + (E(32) - S(32)) * 0.56);

  await play(fi(richEarnings));

  // 33 — Total earnings from the allowed baking plan.

  await until(S(33));

  const productionTotal = note(
    '12 + 2 = 14 coins',
    0,
    P ? -3.57 : -2.15,
    P ? 6.45 : 8.10,
    GOLD,
    34,
    P ? 1.08 : 0.79
  );

  await play(fi(productionTotal));

  // ------------------------------------------------------------
  // MATCH THE PRIMAL AND DUAL VALUES
  // ------------------------------------------------------------

  function resultBadge(cx, cy, label, value, color, detail, optimal = false) {
    const w = P ? 6.25 : 5.15;
    const h = P ? 2.54 : 3.37;

    const glow = rect(
      cx, cy,
      w + 0.15, h + 0.15,
      color, color,
      optimal ? 0.10 : 0.035,
      0.28
    );

    const frame = rect(
      cx, cy, w, h,
      color, CARD, 0.98, 0.24
    );

    const title = txt(
      label,
      cx, cy + h * 0.33,
      25, color, w - 0.45
    );

    const amount = txt(
      String(value),
      cx, cy + 0.10,
      P ? 58 : 70,
      GOLD, w - 0.55
    );

    const unit = txt(
      'coins',
      cx, cy - h * 0.23,
      20, MUTED
    );

    const detailText = txt(
      detail,
      cx, cy - h * 0.39,
      17, color,
      w - 0.52
    );

    return {
      glow,
      frame,
      title,
      amount,
      unit,
      detailText
    };
  }

  function badgeObjects(b) {
    return [
      b.glow,
      b.frame,
      b.title,
      b.amount,
      b.unit,
      b.detailText
    ];
  }

  const badgeLeftX = P ? 0 : -3.10;
  const badgeRightX = P ? 0 : 3.10;

  const badgeLeftY = P ? 2.00 : 0.10;
  const badgeRightY = P ? -1.35 : 0.10;

  const equality = txt(
    '=',
    0,
    P ? 0.32 : 0.13,
    48, GOLD
  );

  // 34 — The bakery earns fourteen and the buyer pays fourteen.

  await until(S(34));

  await clear([
    standardPanel,
    richPanel,
    standardTitle,
    richTitle,
    ...standardTrays,
    richTray,
    standardEarnings,
    richEarnings,
    productionTotal
  ]);

  let primalBadge = resultBadge(
    badgeLeftX, badgeLeftY,
    'Bakery earnings',
    14,
    X,
    'x = 4    y = 1'
  );

  let dualBadge = resultBadge(
    badgeRightX, badgeRightY,
    'Buyer payment',
    14,
    PURPLE,
    'u = 1    v = 0    w = 2'
  );

  await play(
    reveal([
      ...badgeObjects(primalBadge),
      ...badgeObjects(dualBadge),
      equality
    ], 1.10)
  );

  // 35 — Every valid offer costs at least fourteen.

  await until(S(35));

  const lowerBound = note(
    'Every valid offer ≥ 14 coins',
    0,
    P ? -3.37 : -2.13,
    P ? 6.35 : 9.55,
    GREEN,
    25,
    P ? 0.79 : 0.71
  );

  await play(
    fi(lowerBound),
    pulse(dualBadge.amount, GREEN)
  );

  // 36 — Every allowed baking plan earns at most fourteen.

  await until(S(36));

  const upperBound = note(
    'Every allowed plan ≤ 14 coins',
    0,
    P ? -3.37 : -2.13,
    P ? 6.35 : 9.55,
    GREEN,
    25,
    P ? 0.79 : 0.71
  );

  await clear([lowerBound]);

  await play(
    fi(upperBound),
    pulse(primalBadge.amount, GREEN)
  );

  // 37 — Both sides attain the same bound, so both are optimal.

  await until(S(37));

  await clear([
    upperBound,
    ...badgeObjects(primalBadge),
    ...badgeObjects(dualBadge)
  ]);

  primalBadge = resultBadge(
    badgeLeftX, badgeLeftY,
    'Bakery maximum',
    14,
    GOLD,
    'Best allowed plan',
    true
  );

  dualBadge = resultBadge(
    badgeRightX, badgeRightY,
    'Buyer minimum',
    14,
    GOLD,
    'Cheapest valid offer',
    true
  );

  await play(
    ...badgeObjects(primalBadge).map(fi),
    ...badgeObjects(dualBadge).map(fi)
  );

  // 38 — Name the equality of the optimal values.

  await until(S(38));

  const strongTitle = txt(
    'Strong duality',
    0,
    P ? 4.05 : 2.17,
    36, GOLD
  );

  let conclusion = note(
    'Best primal value = Best dual value',
    0,
    P ? -3.62 : -2.14,
    P ? 6.45 : 9.55,
    GREEN,
    P ? 24 : 26,
    P ? 0.84 : 0.72
  );

  await play(
    fi(strongTitle),
    fi(conclusion)
  );

  // 39 — Give the student time to see the two gold badges.

  await until(S(39));

  await play(
    pulse(primalBadge.amount, GOLD),
    pulse(dualBadge.amount, GOLD)
  );

  // 40 — The baker maximizes; the buyer minimizes.

  await until(S(40));

  await play(
    pulse(primalBadge.title, GOLD),
    pulse(dualBadge.title, GOLD),
    pulse(equality, GOLD)
  );

  // 41 — Prepare the next question without revealing its answer.

  await until(S(41));

  await clear([conclusion]);

  conclusion = note(
    'Why must u, v and w be ≥ 0?',
    0,
    P ? -3.62 : -2.14,
    P ? 6.45 : 9.55,
    PURPLE,
    25,
    P ? 0.84 : 0.72
  );

  await play(fi(conclusion));

  // Clean transition at the end of the final sentence.

  await until(Math.max(S(41), E(41) - 0.35));

  await clear([
    strongTitle,
    ...badgeObjects(primalBadge),
    ...badgeObjects(dualBadge),
    equality,
    conclusion
  ]);

  // Integration notes:
  // All 42 sentence indices have explicit synchronized beats.
  // The exercise uses an adaptive receipt layout to preserve
  // the visible calculation while keeping its answer hidden.
  // The original receipt, bakery trays, graph, and gold result
  // badge styles are retained.
  // Browser rendering, syntax checking, and live timing QA
  // have not been performed here.
}
