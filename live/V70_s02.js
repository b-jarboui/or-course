// STEP 02
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const BLUE = C.cyan || '#38BDF8';
  const PINK = C.pink || '#F472B6';
  const VIOLET = C.violet || '#A78BFA';
  const GOLD = C.amber || '#FBBF24';
  const GREEN = C.green || '#34D399';
  const INK = C.ink;
  const MUTED = C.muted;
  const CARD = C.card;

  const Y = y => y * (P ? 1.55 : 1);
  const pt = (x, y) => [x, y, 0];
  const live = new Set();

  async function enter(...objects) {
    objects = objects.filter(Boolean);
    if (!objects.length) return;

    objects.forEach(o => live.add(o));

    await play(...objects.map(o =>
      new M.FadeIn(o, { runTime: 0.45 })
    ));
  }

  async function leave(...objects) {
    objects = objects.filter(o => o && live.has(o));
    if (!objects.length) return;

    await play(...objects.map(o =>
      new M.FadeOut(o, { runTime: 0.30 })
    ));

    objects.forEach(o => live.delete(o));
  }

  function text(s, size, color, x, y, maxWidth = FW - 1.2) {
    const t = T(s, size, color, true);

    if (t.getWidth() > maxWidth) {
      t.scale(maxWidth / t.getWidth());
    }

    t.moveTo(pt(x, y));
    return t;
  }

  function rect(w, h, x, y, color, opacity = 0.1, radius = 0.14) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth: 2
    });

    r.setFill(color, opacity);
    r.moveTo(pt(x, y));
    return r;
  }

  function line(x1, y1, x2, y2, color, width = 2) {
    return new M.Line({
      start: pt(x1, y1),
      end: pt(x2, y2),
      color,
      strokeWidth: width
    });
  }

  function circle(x, y, radius, color, opacity = 1) {
    const c = new M.Circle({
      radius,
      color,
      strokeWidth: 1.5
    });

    c.setFill(color, opacity);
    c.moveTo(pt(x, y));
    return c;
  }

  // ------------------------------------------------------------
  // THE SAME DEMAND STRIP AS STEP 01.
  // ------------------------------------------------------------

  const W = FW - (P ? 1.45 : 3.15);
  const H = P ? 1.30 : 1.24;
  const SY = Y(0.30);
  const X = u => -W / 2 + u * W;
  const tickY = SY - H / 2;

  const stripTitle = text(
    'DEMAND STRIP',
    P ? 25 : 28,
    INK,
    0,
    Y(1.85)
  );

  const stripBase = new M.Rectangle({
    width: W,
    height: H,
    color: MUTED,
    strokeWidth: 2.5
  });

  stripBase.setFill(MUTED, 0.035);
  stripBase.moveTo(pt(0, SY));

  function band(a, b, demand, chance, color, selected = false) {
    const w = (b - a) * W;
    const x = (X(a) + X(b)) / 2;

    const r = new M.Rectangle({
      width: w,
      height: H,
      color,
      strokeWidth: 1.8
    });

    r.setFill(color, selected ? 0.33 : 0.24);
    r.moveTo(pt(x, SY));

    const demandLabel = text(
      'Demand ' + demand,
      P ? 18 : 22,
      color,
      x,
      SY + 0.22,
      w - 0.17
    );

    const chanceLabel = text(
      chance,
      P ? 21 : 23,
      INK,
      x,
      SY - 0.24,
      w - 0.20
    );

    return new M.VGroup(r, demandLabel, chanceLabel);
  }

  function cut(u, label, color) {
    const x = X(u);

    const mark = line(
      x, tickY - 0.10,
      x, tickY + 0.13,
      color, 2.5
    );

    const t = text(
      label,
      P ? 17 : 19,
      color,
      x,
      tickY - 0.34,
      0.94
    );

    return new M.VGroup(mark, t);
  }

  const bands = [
    band(0, 0.25, 1, '1/4', BLUE),
    band(0.25, 0.75, 3, '1/2', VIOLET),
    band(0.75, 1, 5, '1/4', PINK, true)
  ];

  const cuts = [
    cut(0, '0', MUTED),
    cut(0.25, '0.25', BLUE),
    cut(0.75, '0.75', VIOLET),
    cut(1, '1', MUTED)
  ];

  const intervals = [
    [0, 0.25, '[0, 0.25)', BLUE],
    [0.25, 0.75, '[0.25, 0.75)', VIOLET],
    [0.75, 1, '[0.75, 1)', PINK]
  ].map(([a, b, s, color]) =>
    text(
      s,
      P ? 16 : 21,
      color,
      (X(a) + X(b)) / 2,
      tickY - 0.94,
      (b - a) * W - 0.13
    )
  );

  const strip = new M.VGroup(
    stripTitle,
    stripBase,
    ...bands,
    ...cuts,
    ...intervals
  );

  const dx = X(0.82);
  const dy = SY + H / 2 + 0.34;

  const haloOuter = circle(dx, dy, 0.28, GOLD, 0.06);
  const haloInner = circle(dx, dy, 0.19, GOLD, 0.16);
  const drawDot = circle(dx, dy, 0.105, GOLD, 1);

  const stem = line(
    dx, dy - 0.08,
    dx, SY + H / 2,
    GOLD, 2.5
  );

  const drawNumber = text(
    '0.82',
    P ? 23 : 27,
    GOLD,
    dx,
    dy + 0.40,
    1.05
  );

  const draw = new M.VGroup(
    haloOuter, haloInner, stem, drawDot, drawNumber
  );

  const selection = new M.Rectangle({
    width: W * 0.25 + 0.025,
    height: H + 0.025,
    color: GOLD,
    strokeWidth: 3.5
  });

  selection.setFill(GOLD, 0);
  selection.moveTo(pt(X(0.875), SY));

  // 0 — The random draw of 0.82 lies in the last band.
  await until(S(0));

  await enter(strip);
  await enter(draw);

  live.add(selection);
  await play(
    new M.Create(selection, { runTime: 0.55 }),
    new M.Flash(drawDot, { color: GOLD, runTime: 0.75 })
  );

  // ------------------------------------------------------------
  // STALL: three rolls on the counter, five buyers in front.
  // ------------------------------------------------------------

  const SW = P ? 6.15 : 7.15;
  const CY = Y(0.83);
  const stockGap = P ? 1.56 : 1.75;
  const stockX = i => (i - 1) * stockGap;

  const buyerGap = P ? 1.29 : 1.66;
  const buyerX = i => (i - 2) * buyerGap;
  const BY = Y(-0.76);

  function roll(x, y, scale = 1) {
    const body = rect(
      1.25 * scale,
      0.68 * scale,
      x,
      y,
      BLUE,
      0.87,
      0.32 * scale
    );

    const shine = rect(
      0.83 * scale,
      0.10 * scale,
      x,
      y + 0.19 * scale,
      '#FFFFFF',
      0.28,
      0.05 * scale
    );

    const scores = [-0.28, 0, 0.28].map(dx =>
      line(
        x + (dx - 0.07) * scale,
        y - 0.13 * scale,
        x + (dx + 0.07) * scale,
        y + 0.12 * scale,
        '#D9F5FF',
        2.5 * scale
      )
    );

    return new M.VGroup(body, shine, ...scores);
  }

  const stockBack = rect(
    SW - 0.48, 1.26, 0, CY + 0.28, BLUE, 0.035
  );

  const postL = rect(
    0.13, 1.32,
    -SW / 2 + 0.32, CY + 0.22,
    MUTED, 0.35, 0.04
  );

  const postR = rect(
    0.13, 1.32,
    SW / 2 - 0.32, CY + 0.22,
    MUTED, 0.35, 0.04
  );

  const awning = rect(
    SW, 0.56, 0, CY + 0.99, BLUE, 0.20
  );

  const sign = text(
    'ROLL STALL',
    23,
    INK,
    0,
    CY + 0.99,
    SW - 0.70
  );

  const stripeW = SW / 8;

  const stripes = Array.from({ length: 8 }, (_, i) => {
    const c = i % 2 ? PINK : BLUE;

    const stripe = new M.Rectangle({
      width: stripeW - 0.025,
      height: 0.10,
      color: c,
      strokeWidth: 0
    });

    stripe.setFill(c, 0.68);

    stripe.moveTo(pt(
      -SW / 2 + stripeW * (i + 0.5),
      CY + 0.66
    ));

    return stripe;
  });

  const front = rect(
    SW - 0.18, 0.45, 0, CY - 0.66, BLUE, 0.12
  );

  const shelf = rect(
    SW, 0.13, 0, CY - 0.38, BLUE, 0.55, 0.06
  );

  // The outlines remain when the rolls have been sold.
  function stockSlot(x) {
    const w = 1.34;
    const h = 0.77;
    const top = CY + h / 2;
    const bottom = CY - h / 2;
    const left = x - w / 2;
    const right = x + w / 2;

    function dash(a, b) {
      return new M.DashedLine({
        start: a,
        end: b,
        color: MUTED,
        strokeWidth: 1.5
      });
    }

    return new M.VGroup(
      dash(pt(left, top), pt(right, top)),
      dash(pt(right, top), pt(right, bottom)),
      dash(pt(right, bottom), pt(left, bottom)),
      dash(pt(left, bottom), pt(left, top))
    );
  }

  const slots = [0, 1, 2].map(i =>
    stockSlot(stockX(i))
  );

  const stall = new M.VGroup(
    stockBack,
    postL,
    postR,
    awning,
    ...stripes,
    sign,
    front,
    shelf,
    ...slots
  );

  const stockTag = text(
    'ORDERED STOCK',
    16,
    MUTED,
    0,
    CY - 0.66,
    SW - 0.60
  );

  const rolls = [0, 1, 2].map(i =>
    roll(stockX(i), CY)
  );

  // Friendly, neutral silhouettes. No facial or decorative detail.
  function buyer(x, y, color = MUTED, opacity = 0.70) {
    const head = circle(
      x, y + 0.31, 0.175, color, opacity
    );

    const body = rect(
      0.59, 0.45, x, y - 0.04,
      color, opacity * 0.55, 0.17
    );

    const armL = line(
      x - 0.24, y + 0.04,
      x - 0.37, y - 0.15,
      color, 3
    );

    const armR = line(
      x + 0.24, y + 0.04,
      x + 0.37, y - 0.15,
      color, 3
    );

    return new M.VGroup(body, armL, armR, head);
  }

  const buyers = Array.from({ length: 5 }, (_, i) =>
    buyer(buyerX(i), BY - 0.38)
  );

  const demandLabel = text(
    '5 BUYERS ARRIVE',
    P ? 23 : 25,
    PINK,
    0,
    Y(-1.91)
  );

  // 1 — Five buyers approach the stall.
  await until(S(1));

  await leave(strip, draw, selection);
  await enter(stall, stockTag, ...rolls);

  buyers.forEach(o => live.add(o));

  await play(new M.LaggedStart(
    buyers.map(o => new M.FadeIn(o)),
    { lagRatio: 0.10, runTime: 0.85 }
  ));

  await play(new M.LaggedStart(
    buyers.map((o, i) =>
      new M.Transform(
        o,
        buyer(buyerX(i), BY),
        { pathArc: 0 }
      )
    ),
    { lagRatio: 0.09, runTime: 1.0 }
  ));

  await enter(demandLabel);

  // ------------------------------------------------------------
  // THREE SALES: each roll goes to a different buyer.
  // ------------------------------------------------------------

  const soldX = (buyerX(0) + buyerX(2)) / 2;
  const missedX = (buyerX(3) + buyerX(4)) / 2;

  const soldLabel = text(
    '3 buy a roll',
    P ? 19 : 22,
    BLUE,
    soldX,
    Y(-1.91),
    buyerGap * 2.70
  );

  const missedLabel = text(
    '2 leave without one',
    P ? 17 : 21,
    PINK,
    missedX,
    Y(-1.91),
    buyerGap * 1.95
  );

  // 2 — Exactly three buyers receive a roll.
  await until(S(2));

  await leave(demandLabel);

  await play(new M.LaggedStart(
    rolls.map((r, i) =>
      new M.Transform(
        r,
        roll(buyerX(i), BY - 0.44, 0.70),
        { pathArc: -0.20 }
      )
    ),
    { lagRatio: 0.42, runTime: 2.55 }
  ));

  await enter(soldLabel, missedLabel);

  // The two unserved buyers move away before fading.
  // Their movement stays inside the frame.
  await play(new M.LaggedStart(
    [3, 4].map(i =>
      new M.Transform(
        buyers[i],
        buyer(
          buyerX(i) + 0.18,
          BY - 0.28,
          PINK,
          0.30
        ),
        { pathArc: 0 }
      )
    ),
    { lagRatio: 0.15, runTime: 0.85 }
  ));

  await leave(buyers[3], buyers[4]);

  // ------------------------------------------------------------
  // A SINGLE EQUATION PANEL, REUSED THROUGHOUT THE STEP.
  // ------------------------------------------------------------

  let equation = null;

  async function formula(label, expression, color, cy = Y(-2.36)) {
    if (equation) await leave(equation);

    const w = P ? 6.30 : 7.45;

    const frame = rect(
      w, 1.02, 0, cy, color, 0.075
    );

    const heading = text(
      label,
      15,
      MUTED,
      0,
      cy + 0.29,
      w - 0.40
    );

    const main = text(
      expression,
      P ? 30 : 34,
      color,
      0,
      cy - 0.15,
      w - 0.42
    );

    equation = new M.VGroup(frame, heading, main);
    await enter(equation);
  }

  // Three distinct order-cost markers, one for each ordered roll.
  function coin(x, y, amount) {
    const outer = circle(x, y, 0.30, GOLD, 0.13);

    const inner = new M.Circle({
      radius: 0.24,
      color: GOLD,
      strokeWidth: 1.5
    });

    inner.setFill(GOLD, 0.10);
    inner.moveTo(pt(x, y));

    const number = text(
      String(amount),
      23,
      GOLD,
      x,
      y,
      0.36
    );

    return new M.VGroup(outer, inner, number);
  }

  const orderCoins = [0, 1, 2].map(i =>
    coin(stockX(i), CY, 2)
  );

  // 3 — All three ordered rolls cost two coins each.
  await until(S(3));

  // Clear the sales labels before introducing the cost equation.
  await leave(soldLabel, missedLabel);

  orderCoins.forEach(o => live.add(o));

  await play(new M.LaggedStart(
    orderCoins.map(o => new M.FadeIn(o)),
    { lagRatio: 0.22, runTime: 1.05 }
  ));

  await formula('ORDER COST · COINS PAID', '3 × 2 = 6', GOLD);

  // ------------------------------------------------------------
  // THE EMPTY COUNTER.
  // ------------------------------------------------------------

  const emptyTag = text(
    'EMPTY COUNTER',
    18,
    GOLD,
    0,
    CY - 0.66,
    SW - 0.60
  );

  const emptyLabel = text(
    '0 rolls left',
    P ? 34 : 39,
    INK,
    0,
    Y(-0.60)
  );

  // 4 — The counter is empty after the third sale.
  await until(S(4));

  await leave(
    equation,
    stockTag,
    ...orderCoins,
    ...rolls,
    ...buyers
  );

  equation = null;

  await enter(emptyTag, emptyLabel);

  // 5 — Zero leftover rolls earn zero coins at closing.
  await until(S(5));

  await formula(
    'CLOSING VALUE · COINS RECEIVED',
    '0 × 1 = 0',
    GOLD,
    Y(-1.85)
  );

  // ------------------------------------------------------------
  // YOUR TURN: keep the empty counter visible.
  // ------------------------------------------------------------

  const qY = Y(-1.55);
  const qW = P ? 6.45 : 7.55;

  const qFrame = rect(
    qW, 1.42, 0, qY, GOLD, 0.065
  );

  const qTitle = text(
    'YOUR TURN',
    19,
    GOLD,
    -0.45,
    qY + 0.38,
    qW - 1.75
  );

  const qPrompt = text(
    'Find the profit for this day.',
    P ? 23 : 27,
    INK,
    -0.45,
    qY - 0.03,
    qW - 1.70
  );

  const qHint = text(
    'Money from sales − order cost',
    P ? 15 : 18,
    MUTED,
    -0.45,
    qY - 0.43,
    qW - 1.70
  );

  const question = new M.VGroup(
    qFrame, qTitle, qPrompt, qHint
  );

  const ringX = qW / 2 - 0.67;
  const ringY = qY;

  const ringTrack = new M.Circle({
    radius: 0.40,
    color: GOLD,
    strokeWidth: 1.5
  });

  ringTrack.setFill(GOLD, 0.035);
  ringTrack.moveTo(pt(ringX, ringY));

  function ringSegments() {
    const radius = 0.40;
    const segmentAngle = 2 * Math.PI / 7;

    return Array.from({ length: 7 }, (_, i) => {
      const a = Math.PI / 2 - (i + 1) * segmentAngle + 0.055;
      const b = a + segmentAngle - 0.11;

      const arc = new M.Arc({
        radius,
        startAngle: a,
        angle: b - a,
        color: GOLD,
        strokeWidth: 5
      });

      // Preserve a common circular centre for every segment.
      const angles = [a, b];

      for (let j = -8; j <= 8; j++) {
        const q = j * Math.PI / 2;
        if (q > a && q < b) angles.push(q);
      }

      const xs = angles.map(q => radius * Math.cos(q));
      const ys = angles.map(q => radius * Math.sin(q));

      arc.moveTo(pt(
        ringX + (Math.min(...xs) + Math.max(...xs)) / 2,
        ringY + (Math.min(...ys) + Math.max(...ys)) / 2
      ));

      return arc;
    });
  }

  async function countdown(beat, nextBeat) {
    const segments = ringSegments();

    let numeral = text(
      '7', 21, GOLD, ringX, ringY, 0.48
    );

    const start = S(beat);

    // Seven seconds when the narration provides the intended pause.
    // Respect a shorter cue rather than delaying the next answer.
    const duration = Math.min(
      7,
      Math.max(0.1, S(nextBeat) - start - 0.12)
    );

    await enter(ringTrack, ...segments, numeral);

    for (let k = 1; k <= 6; k++) {
      await until(start + duration * k / 7);

      await play(
        new M.FadeOut(segments[k - 1], { runTime: 0.13 }),
        new M.FadeOut(numeral, { runTime: 0.10 })
      );

      live.delete(segments[k - 1]);
      live.delete(numeral);

      numeral = text(
        String(7 - k),
        21,
        GOLD,
        ringX,
        ringY,
        0.48
      );

      live.add(numeral);

      await play(
        new M.FadeIn(numeral, { runTime: 0.13 })
      );
    }

    await until(start + duration - 0.30);
    await leave(segments[6], numeral, ringTrack);
  }

  // 6 — Ask for the profit, without revealing the sales total.
  await until(S(6));

  await leave(equation, emptyLabel);
  equation = null;

  await enter(question);

  // 7 — Thinking pause with the seven-second countdown ring.
  await until(S(7));
  await countdown(7, 8);

  // ------------------------------------------------------------
  // REVEAL THE CALCULATION ONE EQUATION AT A TIME.
  // ------------------------------------------------------------

  const receiptY = Y(-0.54);
  const receiptGap = P ? 1.40 : 1.65;

  const saleCoins = [-1, 0, 1].map(k =>
    coin(k * receiptGap, receiptY, 5)
  );

  const receiptLabel = text(
    'SALES RECEIPTS',
    16,
    GREEN,
    0,
    receiptY + 0.63,
    SW - 0.70
  );

  // 8 — Three sales produce fifteen coins.
  await until(S(8));

  await leave(question);
  await enter(receiptLabel);

  saleCoins.forEach(o => live.add(o));

  await play(new M.LaggedStart(
    saleCoins.map(o => new M.FadeIn(o)),
    { lagRatio: 0.22, runTime: 1.05 }
  ));

  await formula(
    'MONEY FROM SALES',
    '3 × 5 = 15',
    GREEN,
    Y(-1.90)
  );

  // 9 — Money received minus money paid.
  await until(S(9));

  await leave(equation, receiptLabel, ...saleCoins);
  equation = null;

  const accountingLabel = text(
    'MONEY RECEIVED − MONEY PAID',
    P ? 21 : 25,
    INK,
    0,
    Y(-0.62)
  );

  await enter(accountingLabel);

  await formula(
    'PROFIT · COINS',
    '15 + 0 − 6 = 9',
    GREEN,
    Y(-1.90)
  );

  // ------------------------------------------------------------
  // REINFORCE THE RULE WITH A COMPACT STOCK PICTURE.
  // ------------------------------------------------------------

  const summaryY = Y(-0.58);
  const summaryGap = P ? 0.95 : 1.10;

  const soldIcons = [-1, 0, 1].map(k =>
    roll(-1.64 + k * summaryGap, summaryY + 0.15, 0.56)
  );

  const soldCount = text(
    '3 sold',
    P ? 21 : 24,
    BLUE,
    -1.64,
    summaryY - 0.42,
    2.85
  );

  const separator = line(
    0.25,
    summaryY - 0.52,
    0.25,
    summaryY + 0.60,
    MUTED,
    1.5
  );

  const leftoverFrame = rect(
    P ? 2.25 : 2.50,
    0.60,
    1.77,
    summaryY + 0.15,
    GOLD,
    0.025
  );

  const leftoverZero = text(
    '0',
    29,
    GOLD,
    1.77,
    summaryY + 0.15,
    0.80
  );

  const leftoverCount = text(
    '0 left over',
    P ? 20 : 23,
    GOLD,
    1.77,
    summaryY - 0.42,
    2.40
  );

  const summary = new M.VGroup(
    ...soldIcons,
    soldCount,
    separator,
    leftoverFrame,
    leftoverZero,
    leftoverCount
  );

  // 10 — Sales cannot exceed stock; leftovers may earn closing money.
  await until(S(10));

  await leave(accountingLabel);
  await enter(summary);

  await play(new M.Indicate(
    equation,
    { color: GREEN, runTime: 0.85 }
  ));

  // ------------------------------------------------------------
  // FINAL RESULT: the profit from this one sampled day.
  // ------------------------------------------------------------

  const resultY = P ? -0.10 : -0.10;
  const resultW = P ? 5.85 : 6.55;
  const resultH = P ? 3.25 : 3.10;

  const resultFrame = rect(
    resultW,
    resultH,
    0,
    resultY,
    GREEN,
    0.075,
    0.23
  );

  const resultLabel = text(
    'PROFIT FOR THIS DAY',
    P ? 20 : 24,
    MUTED,
    0,
    resultY + 0.97,
    resultW - 0.65
  );

  const numberHalo = circle(
    0,
    resultY + 0.05,
    0.76,
    GREEN,
    0.055
  );

  const resultNumber = text(
    '9',
    P ? 80 : 90,
    GREEN,
    0,
    resultY + 0.03,
    2.15
  );

  const resultUnit = text(
    'coins',
    P ? 26 : 29,
    GREEN,
    0,
    resultY - 0.90,
    resultW - 0.65
  );

  const result = new M.VGroup(
    resultFrame,
    resultLabel,
    numberHalo,
    resultNumber,
    resultUnit
  );

  // 11 — One random draw gives one possible day's profit.
  await until(S(11));

  await leave(stall, emptyTag, summary, equation);
  equation = null;

  await enter(result);

  await play(new M.Indicate(
    resultNumber,
    { color: GREEN, runTime: 1.0 }
  ));

  // Leave the stage completely empty for Step 03.
  await until(Math.max(S(11), E(11) - 0.45));
  await leave(...Array.from(live));

  // Compatibility note:
  // Both modules follow the supplied engine API and reference scene.
  // Browser rendering and exact audio timing require verification
  // against the actual engine.js and narration files.
}
