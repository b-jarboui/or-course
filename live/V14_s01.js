// STEP 01
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const { cyan, pink, amber, violet, green, ink, muted, grid, card } = C;

  const X = cyan, Y = pink;
  const GOLD = '#f5c451';
  const KG = '#ff9e64';
  const SC = violet;
  const ART = '#9aa6c8';
  const SL = green;
  const RED = '#f07178';

  const pt = (x, y, z = 0) => [x, y, z];
  const group = (...objects) => new M.VGroup(...objects);

  const fadeIn = (m, d = 0.5) =>
    new M.FadeIn(m, { runTime: d });

  const fadeOut = (m, d = 0.35) =>
    new M.FadeOut(m, { runTime: d });

  const pulse = (m, color = amber, d = 0.8) =>
    new M.Indicate(m, {
      color,
      scaleFactor: 1.06,
      runTime: d
    });

  const time = (i, cap = 0.85) =>
    Math.max(0.12, Math.min(cap, (E(i) - S(i)) * 0.58));

  // Keep every displayed Mobject tracked independently.
  const visible = new Set();

  async function swap(outs, ins, d = 0.5, extra = []) {
    const o = outs.filter(m => m && visible.has(m));
    const n = ins.filter(m => m && !visible.has(m));

    if (o.length) {
      await play(...o.map(m => fadeOut(m, d * 0.35)));
      o.forEach(m => visible.delete(m));
    }

    if (n.length || extra.length) {
      await play(
        ...n.map(m => fadeIn(m, d * 0.65)),
        ...extra
      );
      n.forEach(m => visible.add(m));
    }
  }

  const enter = (ins, d = 0.5, extra = []) =>
    swap([], ins, d, extra);

  const leave = (outs, d = 0.5) =>
    swap(outs, [], d);

  const clear = (d = 0.5) =>
    leave([...visible], d);

  async function highlight(i, ...items) {
    const animations = items
      .filter(([m]) => m && visible.has(m))
      .map(([m, color]) => pulse(m, color, time(i)));

    if (animations.length) await play(...animations);
  }

  function label(s, size, color, center, width, height = 0.6, mono = false) {
    const m = T(s, size, color, mono, true);

    m.scale(Math.min(
      1,
      width / m.getWidth(),
      height / m.getHeight()
    ));

    return m.moveTo(center);
  }

  const tok = s =>
    /^[0-9.]*x$/.test(s) ? X :
    /^[0-9.]*y$/.test(s) ? Y :
    /^[abc]$/.test(s) ? ART :
    s === 's' ? SL : ink;

  const Q = (str, over = {}) =>
    str.trim().split(/ +/).map((s, i) => [
      s,
      over[i] || tok(s)
    ]);

  function parts(tokens, center, width, size = 32, height = 0.66) {
    const ms = tokens.map(([s, color]) =>
      T(s, size, color, true, true)
    );

    const gap = 0.035;
    const total =
      ms.reduce((w, m) => w + m.getWidth(), 0) +
      (ms.length - 1) * gap;

    const k = Math.min(
      1,
      width / total,
      height / Math.max(...ms.map(m => m.getHeight()))
    );

    let left = center[0] - total * k / 2;

    for (const m of ms) {
      const w = m.getWidth() * k;

      if (k < 1) m.scale(k);

      m.moveTo(pt(left + w / 2, center[1]));
      left += w + gap * k;
    }

    return ms;
  }

  const formula = (...args) => group(...parts(...args));

  function panel(width, height, center, color = grid, opacity = 0.96) {
    const m = new M.RoundedRectangle({
      width,
      height,
      cornerRadius: 0.15,
      color,
      strokeWidth: 1.8
    });

    m.setFill(card, opacity);
    return m.moveTo(center);
  }

  function line(start, end, color, strokeWidth = 2, opacity = 1) {
    const m = new M.Line({
      start,
      end,
      color,
      strokeWidth
    });

    m.setStrokeOpacity(opacity);
    return m;
  }

  function box(w, h, center, color, opacity, stroke = 0) {
    const m = new M.Rectangle({
      width: w,
      height: h,
      color,
      strokeWidth: stroke
    });

    m.setFill(color, opacity);
    return m.moveTo(center);
  }

  function dot(x, y, color, size = 0.09) {
    const m = new M.RoundedRectangle({
      width: size,
      height: size,
      cornerRadius: size / 2,
      color,
      strokeWidth: 0
    });

    m.setFill(color, 1);
    return m.moveTo(pt(x, y));
  }

  // ============================================================
  // THE FLOUR MILL
  // ============================================================

  const binW = P ? 1.38 : 1.42;
  const binH = P ? 2.12 : 2.02;

  const binY = P ? 3.45 : 0.95;

  const blueX = P ? -2.72 : -5.62;
  const goldX = P ? -0.96 : -3.78;

  const bowlX = P ? 1.72 : -1.42;
  const bowlY = P ? 3.28 : 0.95;

  const bowlW = P ? 1.95 : 2.05;

  function bin(x, color, name) {
    const outer = new M.RoundedRectangle({
      width: binW,
      height: binH,
      cornerRadius: 0.12,
      color: ink,
      strokeWidth: 2
    });

    outer.setFill(card, 0.65);
    outer.moveTo(pt(x, binY));

    const flour = box(
      binW - 0.18,
      binH * 0.66,
      pt(x, binY - binH * 0.13),
      color,
      0.78
    );

    const top = line(
      pt(x - (binW - 0.18) / 2, binY + binH * 0.20),
      pt(x + (binW - 0.18) / 2, binY + binH * 0.20),
      ink,
      1.5,
      0.6
    );

    const reflection = line(
      pt(x - binW * 0.34, binY - binH * 0.36),
      pt(x - binW * 0.34, binY + binH * 0.37),
      ink,
      2.5,
      0.18
    );

    const head = label(
      name,
      24,
      color,
      pt(x, binY + binH / 2 + 0.29),
      binW + 0.36,
      0.37
    );

    return group(outer, flour, top, reflection, head);
  }

  const blueBin = bin(blueX, X, 'Blue flour');
  const goldBin = bin(goldX, GOLD, 'Gold flour');

  const counterY = bowlY - 1.08;

  const counter = group(
    box(
      P ? 7.35 : 6.38,
      0.13,
      pt(P ? 0 : -3.67, counterY),
      '#a98461',
      0.75
    ),
    line(
      pt(P ? -3.67 : -6.86, counterY + 0.07),
      pt(P ? 3.67 : -0.48, counterY + 0.07),
      '#d9b68f',
      2,
      0.65
    )
  );

  const bowlShape = new M.Polygon({
    vertices: [
      pt(bowlX - bowlW / 2, bowlY + 0.45),
      pt(bowlX + bowlW / 2, bowlY + 0.45),
      pt(bowlX + bowlW * 0.30, bowlY - 0.45),
      pt(bowlX - bowlW * 0.30, bowlY - 0.45)
    ],
    color: ink,
    strokeWidth: 2.4
  });

  bowlShape.setFill(card, 0.46);

  const bowlRim = line(
    pt(bowlX - bowlW / 2 - 0.04, bowlY + 0.45),
    pt(bowlX + bowlW / 2 + 0.04, bowlY + 0.45),
    ink,
    3.5
  );

  const scalePlate = box(
    bowlW + 0.16,
    0.15,
    pt(bowlX, bowlY - 0.59),
    muted,
    0.9
  );

  const scaleBase = box(
    1.35,
    0.32,
    pt(bowlX, bowlY - 0.82),
    muted,
    0.5
  );

  const bowlName = label(
    'Mixing bowl',
    23,
    ink,
    pt(bowlX, bowlY + 0.88),
    bowlW + 0.34,
    0.38
  );

  const bowl = group(
    bowlShape,
    bowlRim,
    scalePlate,
    scaleBase,
    bowlName
  );

  const screenCenter = pt(bowlX, bowlY - 0.82);

  function scaleReading(value) {
    return label(
      value,
      21,
      KG,
      screenCenter,
      1.14,
      0.24,
      true
    );
  }

  let scaleNow = scaleReading('0 kg');
  let contents = null;

  function flourInBowl(blue, gold, unknown = false) {
    const total = blue + gold;
    if (total <= 0) return null;

    const left = bowlX - bowlW * 0.27;
    const right = bowlX + bowlW * 0.27;
    const middle = left + (right - left) * blue / total;

    const bottom = bowlY - 0.38;
    const top = bowlY + Math.min(0.34, total * 0.18 - 0.12);
    const spread = 0.11;
    const pieces = [];

    if (blue > 0) {
      const m = new M.Polygon({
        vertices: [
          pt(left, bottom),
          pt(middle, bottom),
          pt(middle, top),
          pt(left - spread, top)
        ],
        color: X,
        strokeWidth: 1
      });

      m.setFill(X, 0.8);
      pieces.push(m);

      if (!unknown) {
        pieces.push(label(
          `${blue}`,
          20,
          ink,
          pt((left + middle) / 2 - 0.025, (top + bottom) / 2),
          Math.max(0.22, middle - left),
          0.26,
          true
        ));
      }
    }

    if (gold > 0) {
      const m = new M.Polygon({
        vertices: [
          pt(middle, bottom),
          pt(right, bottom),
          pt(right + spread, top),
          pt(middle, top)
        ],
        color: GOLD,
        strokeWidth: 1
      });

      m.setFill(GOLD, 0.85);
      pieces.push(m);

      if (!unknown) {
        pieces.push(label(
          `${gold}`,
          20,
          '#44381e',
          pt((middle + right) / 2 + 0.025, (top + bottom) / 2),
          Math.max(0.22, right - middle),
          0.26,
          true
        ));
      }
    }

    return group(...pieces);
  }

  const priceY = P ? 1.94 : -0.45;
  const unitY = P ? 1.38 : -0.98;
  const variableY = binY + 0.34;

  function priceTag(x, color, price) {
    const center = pt(x, priceY);
    const w = binW + 0.16;

    return group(
      panel(w, 0.55, center, color, 0.94),
      label(
        `${price} coins/kg`,
        22,
        color,
        center,
        w - 0.15,
        0.34
      )
    );
  }

  const bluePrice = priceTag(blueX, X, 3);
  const goldPrice = priceTag(goldX, GOLD, 2);

  const xTag = group(
    panel(0.76, 0.55, pt(blueX, variableY), X, 0.94),
    formula(Q('x kg'), pt(blueX, variableY), 0.62, 27, 0.38)
  );

  const yTag = group(
    panel(0.76, 0.55, pt(goldX, variableY), Y, 0.94),
    formula(Q('y kg'), pt(goldX, variableY), 0.62, 27, 0.38)
  );

  function unitTag(x, count) {
    const w = binW + 0.28;
    const items = [
      label(
        count === 1 ? '1 kg → 1 unit' : '1 kg → 2 units',
        19,
        SC,
        pt(x, unitY),
        w,
        0.32
      )
    ];

    for (let j = 0; j < count; j++) {
      items.push(dot(
        x + (j - (count - 1) / 2) * 0.19,
        unitY - 0.27,
        SC,
        0.12
      ));
    }

    return group(...items);
  }

  const blueUnit = unitTag(blueX, 1);
  const goldUnit = unitTag(goldX, 2);

  // ============================================================
  // TWO GAUGES
  // ============================================================

  const gX = P ? -0.36 : 3.00;
  const gW = P ? 5.76 : 4.90;

  const readX = P ? 3.18 : 6.28;
  const wY = P ? 0.32 : 1.45;
  const sY = P ? -2.12 : -0.85;

  const gx = value =>
    gX - gW / 2 + gW * value / 6;

  function gauge(y, name, fullName, target, color, ruleStr) {
    const head = label(
      name,
      26,
      color,
      pt(gX, y + 0.65),
      gW + 0.12,
      0.42
    );

    const targetHead = label(
      fullName,
      24,
      color,
      pt(gX, y + 0.65),
      gW + 0.12,
      0.42
    );

    const track = new M.RoundedRectangle({
      width: gW,
      height: 0.43,
      cornerRadius: 0.12,
      color: muted,
      strokeWidth: 1.8
    });

    track.setFill(card, 0.95);
    track.moveTo(pt(gX, y));

    const nums = [];

    for (let v = 0; v <= 6; v++) {
      nums.push(label(
        String(v),
        20,
        muted,
        pt(gx(v), y - 0.42),
        0.35,
        0.33,
        true
      ));
    }

    const mark = line(
      pt(gx(target), y - 0.31),
      pt(gx(target), y + 0.31),
      amber,
      4
    );

    const rule = formula(
      Q(ruleStr),
      pt(gX, y - 0.94),
      gW * 0.86,
      34,
      0.54
    );

    return {
      body: group(track, ...nums),
      head,
      targetHead,
      activeHead: head,
      mark,
      rule,
      target,
      color,
      y,
      reading: null,
      actual: null,
      gap: null
    };
  }

  const wG = gauge(
    wY,
    'Total weight (kg)',
    'Weight: at least 3 kg',
    3,
    KG,
    'x + y ≥ 3'
  );

  const sG = gauge(
    sY,
    'Order score (units)',
    'Score: exactly 5 units',
    5,
    SC,
    'x + 2y = 5'
  );

  function gaugeReading(g, value) {
    return label(
      String(value),
      34,
      g.color,
      pt(readX, g.y),
      0.83,
      0.57,
      true
    );
  }

  function gaugeBar(g, from, to, color, opacity) {
    if (to <= from) return null;

    return box(
      gW * (to - from) / 6,
      0.32,
      pt(gx((from + to) / 2), g.y),
      color,
      opacity
    );
  }

  function gaugeObjects(g) {
    return [
      g.body,
      g.head,
      g.targetHead,
      g.mark,
      g.rule,
      g.reading,
      g.actual,
      g.gap
    ].filter(Boolean);
  }

  async function revealGauge(g, i) {
    g.activeHead = g.head;
    g.reading = gaugeReading(g, 0);

    await enter(
      [g.body, g.head, g.reading],
      time(i)
    );
  }

  async function revealTarget(g, i) {
    await swap(
      [g.activeHead],
      [g.targetHead, g.mark],
      time(i)
    );

    g.activeHead = g.targetHead;
  }

  async function updateGauge(g, value, showGap, d = 0.5) {
    const old = [g.reading, g.actual, g.gap];

    g.reading = gaugeReading(g, value);

    g.actual = typeof value === 'number'
      ? gaugeBar(g, 0, value, g.color, 0.72)
      : null;

    g.gap = showGap && typeof value === 'number'
      ? gaugeBar(g, value, g.target, RED, 0.48)
      : null;

    await swap(
      old,
      [g.reading, g.actual, g.gap],
      d
    );
  }

  async function updateBowl(blue, gold, scaleText, d = 0.5, unknown = false) {
    const nextContents = flourInBowl(blue, gold, unknown);
    const nextScale = scaleReading(scaleText);

    await swap(
      [contents, scaleNow],
      [nextContents, nextScale],
      d
    );

    contents = nextContents;
    scaleNow = nextScale;
  }

  // One dedicated message slot, away from the gauges and bins.
  const slot = P ? pt(0, -4.75) : pt(-3.66, -2.13);
  const slotW = P ? FW - 0.8 : 6.15;

  let slotNow = null;

  async function say(m, d = 0.5, extra = []) {
    await swap(
      slotNow ? [slotNow] : [],
      m ? [m] : [],
      d,
      extra
    );

    slotNow = m;
  }

  const words = (s, color = ink) =>
    label(s, 27, color, slot, slotW - 0.15, 0.54);

  const sum = (str, over = {}) =>
    formula(Q(str, over), slot, slotW - 0.1, 33, 0.58);

  function slotCard(head, body, color = amber) {
    const h = P ? 1.35 : 1.12;

    return group(
      panel(slotW, h, slot, color, 0.96),
      label(
        head,
        25,
        color,
        pt(slot[0], slot[1] + h * 0.23),
        slotW - 0.35,
        0.34
      ),
      label(
        body,
        28,
        ink,
        pt(slot[0], slot[1] - h * 0.19),
        slotW - 0.4,
        0.43
      )
    );
  }

  // 00: Introduce the flour mill before showing any model.
  await until(S(0));
  await enter(
    [counter, blueBin, goldBin, bowl, scaleNow],
    time(0, 1.1)
  );

  // 01: Series context. Keep the picture calm.
  await until(S(1));
  await say(
    slotCard('SIMPLEX METHOD', 'Part 6 · Two-phase simplex'),
    time(1)
  );

  // 02: Customer order.
  await until(S(2));
  await say(
    slotCard('CUSTOMER ORDER', 'Mix blue and gold flour', SC),
    time(2),
    [pulse(bowl, ink, time(2))]
  );

  // 03: The economic purpose of the order.
  await until(S(3));
  await say(
    words('Goal: spend as little as possible', amber),
    time(3)
  );

  // 04: Blue flour price.
  await until(S(4));
  await enter(
    [bluePrice],
    time(4),
    [pulse(blueBin, X, time(4))]
  );

  // 05: Gold flour price.
  await until(S(5));
  await enter(
    [goldPrice],
    time(5),
    [pulse(goldBin, GOLD, time(5))]
  );

  // 06: Introduce the two order requirements.
  await until(S(6));
  await say(
    slotCard('TWO ORDER RULES', 'Total weight · Order score', SC),
    time(6)
  );

  // 07: Define x and y.
  await until(S(7));
  await enter([xTag, yTag], time(7));

  // 08: Point to the letters on the bins.
  await until(S(8));
  await highlight(8, [xTag, X], [yTag, Y]);

  // 09: First gauge.
  await until(S(9));
  await revealGauge(wG, 9);

  // 10: The minimum weight is three kilograms.
  await until(S(10));
  await revealTarget(wG, 10);

  // 11: First mathematical constraint.
  await until(S(11));
  await enter([wG.rule], time(11));

  // 12: Second gauge.
  await until(S(12));
  await revealGauge(sG, 12);

  // 13: Score contribution per kilogram.
  await until(S(13));
  await enter([blueUnit, goldUnit], time(13));

  // 14: Distinguish weight from score using two gold kilograms.
  await until(S(14));
  await updateBowl(0, 2, '2 kg', time(14) * 0.55);
  await updateGauge(wG, 2, false, time(14) * 0.4);
  await updateGauge(sG, 4, false, time(14) * 0.4);

  await say(
    slotCard('WEIGHT IS NOT SCORE', '2 kg of gold → 4 score units', SC),
    time(14) * 0.6
  );

  // 15: Restore the empty bowl and introduce the exact score target.
  await until(S(15));
  await updateBowl(0, 0, '0 kg', time(15) * 0.4);
  await updateGauge(wG, 0, false, time(15) * 0.35);
  await updateGauge(sG, 0, false, time(15) * 0.35);
  await revealTarget(sG, 15);

  // 16: Second mathematical constraint.
  await until(S(16));
  await enter([sG.rule], time(16));

  // 17: Nonnegative flour amounts.
  await until(S(17));
  await say(
    sum('x ≥ 0 , y ≥ 0'),
    time(17)
  );

  // 18: Recap the complete case.
  await until(S(18));
  await say(
    slotCard('MINIMIZE COST', 'Two prices · Two order rules'),
    time(18),
    [
      pulse(wG.rule, KG, time(18)),
      pulse(sG.rule, SC, time(18))
    ]
  );

  // 19: Where should simplex start?
  await until(S(19));
  await say(
    words('Where should simplex start?', amber),
    time(19)
  );

  // 20: Starting point must obey every rule.
  await until(S(20));
  await say(
    words('A starting point must obey both rules'),
    time(20),
    [
      pulse(wG.mark, KG, time(20)),
      pulse(sG.mark, SC, time(20))
    ]
  );

  // 21: The natural candidate is an empty bowl.
  await until(S(21));
  await say(
    sum('Empty bowl: x = 0 , y = 0'),
    time(21),
    [pulse(bowl, ink, time(21))]
  );

  // 22: Weight is zero, minimum is three.
  await until(S(22));
  await say(
    sum('0 kg ; need ≥ 3 kg', { 0: KG, 1: KG, 5: KG }),
    time(22),
    [pulse(wG.reading, KG, time(22))]
  );

  // 23: Show the first missing amount.
  await until(S(23));
  wG.gap = gaugeBar(wG, 0, 3, RED, 0.48);
  await enter([wG.gap], time(23) * 0.55);

  await say(
    sum('3 − 0 = 3 kg missing', { 0: KG, 4: RED, 5: RED }),
    time(23)
  );

  // 24: Score is zero, target is five.
  await until(S(24));
  await say(
    sum('0 units ; need 5 units', { 0: SC, 1: SC, 4: SC }),
    time(24),
    [pulse(sG.reading, SC, time(24))]
  );

  // 25: Show the second missing amount.
  await until(S(25));
  sG.gap = gaugeBar(sG, 0, 5, RED, 0.48);
  await enter([sG.gap], time(25) * 0.55);

  await say(
    sum('5 − 0 = 5 units missing', { 0: SC, 4: RED, 5: RED }),
    time(25)
  );

  // 26: The empty bowl is not permitted.
  await until(S(26));
  await say(
    slotCard('NOT ALLOWED', 'Both order rules are broken', RED),
    time(26),
    [
      pulse(wG.gap, RED, time(26)),
      pulse(sG.gap, RED, time(26))
    ]
  );

  // 27: Highlight the starting-point problem.
  await until(S(27));
  await highlight(
    27,
    [slotNow, RED],
    [wG.reading, KG],
    [sG.reading, SC]
  );

  // ============================================================
  // TEMPORARY GAP NUMBERS AND THE CALCULATION TABLE
  // ============================================================

  const tW = P ? FW - 0.75 : 11.45;
  const tH = P ? 4.45 : 2.78;
  const tC = P ? pt(0, 2.06) : pt(0, 1.03);

  const table = panel(tW, tH, tC, muted);

  const tHead = label(
    'Calculation table',
    27,
    muted,
    pt(tC[0], tC[1] + tH / 2 - 0.36),
    tW - 0.6,
    0.43
  );

  const eq1Y = P ? tC[1] + 0.65 : tC[1] + 0.22;
  const eq2Y = P ? tC[1] - 0.84 : tC[1] - 0.78;

  const eqW = P ? FW - 1.28 : 9.6;

  const eq1 = parts(
    Q('x + y − s + a = 3'),
    pt(0, eq1Y),
    eqW,
    47,
    0.86
  );

  const eq2 = parts(
    Q('x + 2y + b = 5'),
    pt(0, eq2Y),
    eqW,
    47,
    0.86
  );

  const separator = line(
    pt(-tW / 2 + 0.48, (eq1Y + eq2Y) / 2),
    pt(tW / 2 - 0.48, (eq1Y + eq2Y) / 2),
    grid,
    1.5,
    0.75
  );

  const gapY = P ? -1.25 : -0.98;
  const gapX = P ? 1.77 : 2.9;
  const gapW = P ? 3.15 : 4.65;
  const gapH = P ? 1.64 : 1.02;

  function dashedFrame(w, h, center, color) {
    const pieces = [];
    const dx = w / 12;
    const dy = h / 5;

    for (let j = 0; j < 12; j++) {
      const x = center[0] - w / 2 + j * dx;

      pieces.push(line(
        pt(x + dx * 0.13, center[1] + h / 2),
        pt(x + dx * 0.79, center[1] + h / 2),
        color, 1.8, 0.85
      ));

      pieces.push(line(
        pt(x + dx * 0.13, center[1] - h / 2),
        pt(x + dx * 0.79, center[1] - h / 2),
        color, 1.8, 0.85
      ));
    }

    for (let j = 0; j < 5; j++) {
      const y = center[1] - h / 2 + j * dy;

      pieces.push(line(
        pt(center[0] - w / 2, y + dy * 0.12),
        pt(center[0] - w / 2, y + dy * 0.78),
        color, 1.8, 0.85
      ));

      pieces.push(line(
        pt(center[0] + w / 2, y + dy * 0.12),
        pt(center[0] + w / 2, y + dy * 0.78),
        color, 1.8, 0.85
      ));
    }

    return group(...pieces);
  }

  function gapCard(x, name, amount, unit, color, variable = null) {
    const center = pt(x, gapY);

    const head = label(
      name,
      23,
      color,
      pt(x, gapY + gapH * 0.25),
      gapW - 0.22,
      0.34
    );

    const value = variable
      ? formula(
          Q(`${variable} = ${amount} ${unit}`, { 0: ART, 2: ART }),
          pt(x, gapY - gapH * 0.16),
          gapW - 0.3,
          33,
          0.45
        )
      : label(
          `${amount} ${unit}`,
          32,
          ART,
          pt(x, gapY - gapH * 0.16),
          gapW - 0.3,
          0.45
        );

    return group(
      panel(gapW, gapH, center, grid, 0.96),
      dashedFrame(gapW - 0.12, gapH - 0.12, center, ART),
      head,
      value
    );
  }

  let weightCard = gapCard(-gapX, 'Weight gap', 3, 'kg', KG);
  let scoreCard = gapCard(gapX, 'Score gap', 5, 'units', SC);

  const nC = P ? pt(0, -3.95) : pt(0, -2.27);
  const nW = P ? FW - 0.75 : 12.0;

  const note = (s, color = ink) =>
    label(s, 30, color, nC, nW, 0.57);

  const noteF = (str, over = {}) =>
    formula(Q(str, over), nC, nW, 38, 0.67);

  let n = null;

  async function tell(m, d = 0.5, extra = []) {
    await swap(
      n ? [n] : [],
      m ? [m] : [],
      d,
      extra
    );

    n = m;
  }

  // 28: Introduce temporary numbers representing the gaps.
  await until(S(28));
  await clear(time(28) * 0.65);
  slotNow = null;

  await enter(
    [table, tHead, weightCard, scoreCard],
    time(28)
  );

  await tell(
    note('Temporary numbers hold the missing amounts', ART),
    time(28) * 0.7
  );

  // 29: Name the artificial variables.
  await until(S(29));
  await tell(
    note('Artificial variables: temporary calculation helpers', ART),
    time(29)
  );

  // 30: These are numbers, not real flour.
  await until(S(30));
  await tell(
    note('Missing amounts, not real flour', ART),
    time(30),
    [
      pulse(weightCard, ART, time(30)),
      pulse(scoreCard, ART, time(30))
    ]
  );

  // 31: Introduce the surplus variable.
  await until(S(31));
  await tell(
    note('s = weight above the minimum', SL),
    time(31)
  );

  // 32: Four kilograms means one kilogram of surplus.
  await until(S(32));
  await tell(
    noteF(
      '4 − 3 = 1 kg ; s = 1',
      { 0: KG, 2: KG, 4: SL, 5: SL, 7: SL, 9: SL }
    ),
    time(32)
  );

  // 33: Why equations are needed.
  await until(S(33));
  await tell(
    note('The simplex table needs equations'),
    time(33),
    [pulse(table, muted, time(33))]
  );

  // 34: Reveal the first equation.
  await until(S(34));
  await enter(eq1, time(34));

  // 35: Reveal the second equation.
  await until(S(35));
  await enter([separator, ...eq2], time(35));

  // 36: Connect a and b to their corresponding gap cards.
  await until(S(36));

  const namedWeight = gapCard(-gapX, 'Weight gap', 3, 'kg', KG, 'a');
  const namedScore = gapCard(gapX, 'Score gap', 5, 'units', SC, 'b');

  await swap(
    [weightCard, scoreCard],
    [namedWeight, namedScore],
    time(36) * 0.65
  );

  weightCard = namedWeight;
  scoreCard = namedScore;

  const aTok = eq1[6];
  const bTok = eq2[4];

  await tell(
    note('a holds the weight gap; b holds the score gap', ART),
    time(36),
    [
      pulse(aTok, amber, time(36)),
      pulse(bTok, amber, time(36))
    ]
  );

  // 37: Artificial values at the empty bowl.
  await until(S(37));
  await tell(
    noteF('Empty bowl: a = 3 , b = 5', { 4: ART, 8: ART }),
    time(37),
    [
      pulse(weightCard, KG, time(37)),
      pulse(scoreCard, SC, time(37))
    ]
  );

  // ============================================================
  // RETURN TO THE MILL FOR THE STUDENT EXERCISE
  // ============================================================

  async function restoreMill(d, blue, gold, reading, weight, score, gaps) {
    slotNow = null;

    contents = flourInBowl(blue, gold);
    scaleNow = scaleReading(reading);

    wG.activeHead = wG.targetHead;
    sG.activeHead = sG.targetHead;

    wG.reading = gaugeReading(wG, weight);
    sG.reading = gaugeReading(sG, score);

    wG.actual = typeof weight === 'number'
      ? gaugeBar(wG, 0, weight, KG, 0.72)
      : null;

    sG.actual = typeof score === 'number'
      ? gaugeBar(sG, 0, score, SC, 0.72)
      : null;

    wG.gap = gaps && typeof weight === 'number'
      ? gaugeBar(wG, weight, 3, RED, 0.48)
      : null;

    sG.gap = gaps && typeof score === 'number'
      ? gaugeBar(sG, score, 5, RED, 0.48)
      : null;

    await enter([
      counter,
      blueBin,
      goldBin,
      bowl,
      contents,
      scaleNow,
      bluePrice,
      goldPrice,
      xTag,
      yTag,
      blueUnit,
      goldUnit,

      wG.body,
      wG.targetHead,
      wG.mark,
      wG.rule,
      wG.reading,
      wG.actual,
      wG.gap,

      sG.body,
      sG.targetHead,
      sG.mark,
      sG.rule,
      sG.reading,
      sG.actual,
      sG.gap
    ], d);
  }

  // 38: Present the exercise, with no numerical answer visible.
  await until(S(38));
  await clear(time(38) * 0.65);
  n = null;

  await restoreMill(
    time(38),
    1, 1,
    '? kg',
    '?', '?',
    false
  );

  await say(
    slotCard('YOUR TURN', 'Bowl: 1 kg blue + 1 kg gold'),
    time(38)
  );

  // 39: Seven-second silent exercise and countdown ring.
  await until(S(39));

  const pauseStart = S(39);
  const pauseEnd = E(39);
  const pauseDuration = pauseEnd - pauseStart;

  const exerciseH = P ? 1.88 : 1.26;
  const exerciseW = slotW;

  const exerciseCenter = P
    ? pt(0, -4.86)
    : pt(slot[0], -2.18);

  const ringRadius = P ? 0.55 : 0.40;

  const ringCenter = pt(
    exerciseCenter[0] - exerciseW / 2 + ringRadius + 0.30,
    exerciseCenter[1]
  );

  const textLeft = ringCenter[0] + ringRadius + 0.27;
  const textRight = exerciseCenter[0] + exerciseW / 2 - 0.18;
  const textCenter = (textLeft + textRight) / 2;
  const textW = textRight - textLeft;

  const exerciseCard = group(
    panel(
      exerciseW,
      exerciseH,
      exerciseCenter,
      amber,
      0.98
    ),
    label(
      'YOUR TURN',
      25,
      amber,
      pt(textCenter, exerciseCenter[1] + exerciseH * 0.30),
      textW,
      0.32
    ),
    label(
      'Bowl: (1, 1)',
      29,
      ink,
      pt(textCenter, exerciseCenter[1] + exerciseH * 0.06),
      textW,
      0.36
    ),
    label(
      'Weight gap?',
      27,
      KG,
      pt(textCenter, exerciseCenter[1] - exerciseH * 0.17),
      textW,
      0.35
    ),
    label(
      'Score gap?',
      27,
      SC,
      pt(textCenter, exerciseCenter[1] - exerciseH * 0.38),
      textW,
      0.34
    )
  );

  const countdownDots = [];
  const dotCount = 14;

  for (let j = 0; j < dotCount; j++) {
    const angle = Math.PI / 2 - j * 2 * Math.PI / dotCount;

    countdownDots.push(dot(
      ringCenter[0] + ringRadius * Math.cos(angle),
      ringCenter[1] + ringRadius * Math.sin(angle),
      amber,
      P ? 0.115 : 0.085
    ));
  }

  const countdownLabel = label(
    'Think',
    19,
    muted,
    ringCenter,
    ringRadius * 1.45,
    0.27
  );

  await swap(
    [slotNow],
    [exerciseCard, countdownLabel, ...countdownDots],
    0.32
  );

  slotNow = null;

  for (let j = 0; j < dotCount; j++) {
    const targetTime =
      pauseStart +
      pauseDuration * (j + 0.52) / dotCount;

    await until(targetTime);

    await play(fadeOut(
      countdownDots[j],
      Math.min(0.18, pauseDuration / dotCount * 0.4)
    ));

    visible.delete(countdownDots[j]);
  }

  await until(Math.max(pauseStart, pauseEnd - 0.18));

  await leave(
    [exerciseCard, countdownLabel],
    0.15
  );

  // ============================================================
  // SOLVE THE EXERCISE ONE CALCULATION AT A TIME
  // ============================================================

  // 40: Calculate total weight.
  await until(S(40));

  await swap(
    [scaleNow],
    [scaleReading('2 kg')],
    time(40) * 0.45
  );

  scaleNow = [...visible].find(m =>
    m !== contents &&
    m !== bowl &&
    m !== counter &&
    m !== blueBin &&
    m !== goldBin &&
    ![
      bluePrice, goldPrice, xTag, yTag, blueUnit, goldUnit,
      ...gaugeObjects(wG), ...gaugeObjects(sG)
    ].includes(m)
  ) || null;

  await updateGauge(wG, 2, false, time(40) * 0.7);

  await say(
    sum('1 + 1 = 2 kg', {
      0: X,
      2: Y,
      4: KG,
      5: KG
    }),
    time(40)
  );

  // 41: Calculate the weight gap.
  await until(S(41));

  wG.gap = gaugeBar(wG, 2, 3, RED, 0.54);
  await enter([wG.gap], time(41) * 0.5);

  await say(
    sum('3 − 2 = 1 ; a = 1', {
      0: KG,
      2: KG,
      4: RED,
      6: ART,
      8: ART
    }),
    time(41)
  );

  // 42: Calculate the mixing score.
  await until(S(42));

  await updateGauge(sG, 3, false, time(42) * 0.7);

  await say(
    sum('1 + 2 × 1 = 3 units', {
      0: X,
      2: SC,
      4: Y,
      6: SC,
      7: SC
    }),
    time(42)
  );

  // 43: Calculate the score gap.
  await until(S(43));

  sG.gap = gaugeBar(sG, 3, 5, RED, 0.54);
  await enter([sG.gap], time(43) * 0.5);

  await say(
    sum('5 − 3 = 2 ; b = 2', {
      0: SC,
      2: SC,
      4: RED,
      6: ART,
      8: ART
    }),
    time(43)
  );

  // 44: Smaller gaps, but the order is still not satisfied.
  await until(S(44));

  await say(
    slotCard('CLOSER, BUT NOT ALLOWED', 'a = 1 · b = 2', RED),
    time(44),
    [
      pulse(wG.gap, RED, time(44)),
      pulse(sG.gap, RED, time(44))
    ]
  );

  // ============================================================
  // PHASE ONE: REDUCE THE ARTIFICIAL TOTAL
  // ============================================================

  // 45: Add the artificial amounts together.
  await until(S(45));

  await say(
    sum('Artificial total = a + b', {
      0: amber,
      1: amber
    }),
    time(45)
  );

  // 46: Return to the original empty-bowl starting point.
  await until(S(46));

  await updateBowl(0, 0, '0 kg', time(46) * 0.55);
  await updateGauge(wG, 0, true, time(46) * 0.55);
  await updateGauge(sG, 0, true, time(46) * 0.55);

  await say(
    sum('a + b = 3 + 5 = 8', {
      4: KG,
      6: SC,
      8: amber
    }),
    time(46)
  );

  // 47: Introduce Phase One and its goal.
  await until(S(47));

  await say(
    slotCard('PHASE ONE', 'Reduce a + b to zero'),
    time(47)
  );

  // 48: Phase One is the first part of the method.
  await until(S(48));

  await highlight(48, [slotNow, amber]);

  // 49: Explain why zero is the desired total.
  await until(S(49));

  await say(
    sum('Goal: a = 0 , b = 0', {
      0: amber,
      3: green,
      7: green
    }),
    time(49)
  );

  // 50: Show the desired gauge state, without revealing
  // the simplex calculations that find the feasible mix.
  await until(S(50));

  await leave([contents, scaleNow], time(50) * 0.35);
  contents = null;
  scaleNow = null;

  const goalBowl = group(
    panel(
      bowlW - 0.12,
      0.63,
      pt(bowlX, bowlY),
      green,
      0.96
    ),
    label(
      'GOAL STATE',
      20,
      green,
      pt(bowlX, bowlY),
      bowlW - 0.25,
      0.32
    )
  );

  await enter([goalBowl], time(50) * 0.4);

  await updateGauge(wG, 3, false, time(50) * 0.5);
  await updateGauge(sG, 5, false, time(50) * 0.5);

  await say(
    slotCard('FEASIBLE MIX', 'Meets every original rule', green),
    time(50)
  );

  // 51: A feasible mix is an allowed customer delivery.
  await until(S(51));

  await highlight(
    51,
    [slotNow, green],
    [wG.reading, green],
    [sG.reading, green]
  );

  // 52: Restate the key purpose of Phase One.
  await until(S(52));

  await say(
    slotCard('PHASE ONE', 'a + b = 0 → feasible mix', green),
    time(52),
    [
      pulse(wG.rule, KG, time(52)),
      pulse(sG.rule, SC, time(52))
    ]
  );

  // 53: Phase Two restores the real flour prices.
  await until(S(53));

  await say(
    slotCard('PHASE TWO', 'Find the cheapest allowed mix'),
    time(53),
    [
      pulse(bluePrice, X, time(53)),
      pulse(goldPrice, GOLD, time(53))
    ]
  );

  // 54: Lead naturally into the infeasible warning case.
  await until(S(54));

  await say(
    slotCard('WHAT IF?', 'What if a + b cannot reach zero?', amber),
    time(54)
  );

  const endFade = Math.min(
    0.6,
    Math.max(0.18, (E(54) - S(54)) * 0.15)
  );

  await until(Math.max(S(54), E(54) - endFade));
  await clear(endFade);
}
