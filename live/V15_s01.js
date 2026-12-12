// STEP 01
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const gold = C.amber;
  const blue = "#60a5fa";
  const orange = "#fb923c";
  const red = "#f87171";
  const wood = "#a78b70";

  const pt = (x, y) => [x, y, 0];
  const group = (...items) => new M.VGroup(...items);

  const line = (start, end, color, strokeWidth = 2) =>
    new M.Line({ start, end, color, strokeWidth });

  const enter = (m, runTime = 0.55) =>
    new M.FadeIn(m, { runTime });

  const exit = (m, runTime = 0.38) =>
    new M.FadeOut(m, { runTime });

  const slide = (m, target, runTime = 0.85) =>
    new M.Transform(m, target, { runTime });

  const pulse = (m, color = gold, runTime = 0.95) =>
    new M.Indicate(m, { color, runTime });

  function fit(m, maxWidth, maxHeight) {
    const scale = Math.min(
      1,
      maxWidth / m.getWidth(),
      maxHeight / m.getHeight()
    );
    if (scale < 1) m.scale(scale);
    return m;
  }

  function label(s, size, color, center, width, height = 0.45, mono = false) {
    return fit(
      T(s, size, color, mono, true),
      width,
      height
    ).moveTo(center);
  }

  function tag(s, color, center, width) {
    return fit(pill(s, color, 19), width, 0.4).moveTo(center);
  }

  function rect(x, y, w, h, color, fill = C.card, opacity = 0.9, sw = 2) {
    const r = new M.Rectangle({
      width: w,
      height: h,
      color,
      strokeWidth: sw
    });
    r.setFill(fill, opacity);
    r.moveTo(pt(x, y));
    return r;
  }

  function rounded(x, y, w, h, color, fill = C.card, opacity = 0.95) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.18,
      color,
      strokeWidth: 1.6
    });
    r.setFill(fill, opacity);
    r.moveTo(pt(x, y));
    return r;
  }

  function circle(x, y, radius, color, opacity = 1, sw = 1.5) {
    const c = new M.Circle({
      radius,
      color,
      strokeWidth: sw
    });
    c.setFill(color, opacity);
    c.moveTo(pt(x, y));
    return c;
  }

  function arrow(a, b, color, width = 3, head = 0.16) {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const dx = (b[0] - a[0]) / length * head;
    const dy = (b[1] - a[1]) / length * head;

    return group(
      line(a, b, color, width),
      line(
        b,
        pt(b[0] - dx - dy * 0.5, b[1] - dy + dx * 0.5),
        color,
        width
      ),
      line(
        b,
        pt(b[0] - dx + dy * 0.5, b[1] - dy - dx * 0.5),
        color,
        width
      )
    );
  }

  function dot(center, color, radius = 0.12) {
    return group(
      circle(center[0], center[1], radius * 2.1, color, 0.2, 0),
      circle(center[0], center[1], radius, color)
    );
  }

  function cross(x, y, size = 0.16, color = red) {
    return group(
      line(pt(x - size, y - size), pt(x + size, y + size), color, 3),
      line(pt(x - size, y + size), pt(x + size, y - size), color, 3)
    );
  }

  // Keep track of top-level Mobjects only.
  // Objects already on screen are never regrouped.
  const active = new Set();

  function add(...ms) {
    const animations = [];
    for (const m of ms) {
      if (!m || active.has(m)) continue;
      active.add(m);
      animations.push(enter(m));
    }
    return animations;
  }

  function drop(...ms) {
    const animations = [];
    for (const m of ms) {
      if (!m || !active.has(m)) continue;
      active.delete(m);
      animations.push(exit(m));
    }
    return animations;
  }

  async function run(...animations) {
    if (animations.length) await play(...animations);
  }

  async function clearAll() {
    await run(...drop(...Array.from(active)));
    readout = null;
    bigNow = null;
  }

  // ------------------------------------------------------------
  // Reusable readout cards and large equation cards.
  // ------------------------------------------------------------

  function card(x, y, w, h, title, rows, color = gold) {
    const frame = rounded(x, y, w, h, color);

    const heading = label(
      title,
      23,
      color,
      pt(x, y + h / 2 - 0.34),
      w - 0.42,
      0.36
    );

    const top = y + h / 2 - 0.82;
    const bottom = y - h / 2 + 0.30;
    const available = Math.max(0.35, top - bottom);
    const gap = rows.length > 1
      ? Math.min(P ? 0.92 : 0.88, available / (rows.length - 1))
      : 0;

    const centerY = (top + bottom) / 2;

    const content = rows.map(([s, ink = C.ink, size = 32], i) =>
      label(
        s,
        size,
        ink,
        pt(x, centerY + ((rows.length - 1) / 2 - i) * gap),
        w - 0.48,
        rows.length > 1 ? Math.min(0.72, gap * 0.82) : 0.85,
        true
      )
    );

    return group(frame, heading, ...content);
  }

  const panelX = P ? 0 : 2.70;
  const panelY = P ? -3.85 : -1.18;
  const panelW = P ? FW - 1.0 : 6.5;
  const panelH = P ? 2.85 : 2.25;

  let readout = null;
  let bigNow = null;

  async function showPanel(title, rows, color = gold, ...extra) {
    const previous = readout;

    readout = card(
      panelX,
      panelY,
      panelW,
      panelH,
      title,
      rows,
      color
    );

    await run(
      ...drop(previous),
      ...add(readout),
      ...extra
    );
  }

  function bigGroup(title, rows, color = gold) {
    const w = P ? FW - 0.8 : 11.2;
    const h = P ? 7.6 : 4.65;
    const y = 0.12;

    const frame = rounded(0, y, w, h, color);
    const heading = label(
      title,
      P ? 27 : 26,
      color,
      pt(0, y + h / 2 - 0.48),
      w - 0.7,
      0.44
    );

    const centerY = y - 0.15;
    const gap = P ? 1.38 : 0.98;

    const content = rows.map(([s, ink = C.ink, size = 52], i) =>
      label(
        s,
        size,
        ink,
        pt(0, centerY + ((rows.length - 1) / 2 - i) * gap),
        w - 0.8,
        P ? 1.05 : 0.82,
        true
      )
    );

    return group(frame, heading, ...content);
  }

  async function big(title, rows, color = gold, ...extra) {
    const previous = bigNow;
    bigNow = bigGroup(title, rows, color);

    await run(
      ...drop(previous),
      ...add(bigNow),
      ...extra
    );
  }

  // ------------------------------------------------------------
  // Store case: shelves, food crates, damage and supplier truck.
  // ------------------------------------------------------------

  const SX = P ? 0 : -3.85;
  const SY = P ? 3.10 : 0.65;

  const store = group(
    rounded(SX, SY, 4.4, 3.05, wood, C.card, 0.96),

    rect(
      SX,
      SY + 1.18,
      4.12,
      0.48,
      wood,
      wood,
      0.30
    ),

    label(
      "FOOD STORE",
      27,
      C.ink,
      pt(SX, SY + 1.18),
      3.8,
      0.34
    ),

    rect(
      SX,
      SY - 0.12,
      3.77,
      1.96,
      C.muted,
      C.card,
      0.65
    ),

    line(
      pt(SX - 1.86, SY - 0.12),
      pt(SX + 1.86, SY - 0.12),
      wood,
      5
    ),

    line(
      pt(SX - 1.86, SY - 1.03),
      pt(SX + 1.86, SY - 1.03),
      wood,
      5
    ),

    line(
      pt(SX - 1.86, SY + 0.85),
      pt(SX - 1.86, SY - 1.03),
      wood,
      3
    ),

    line(
      pt(SX + 1.86, SY + 0.85),
      pt(SX + 1.86, SY - 1.03),
      wood,
      3
    ),

    label(
      "Stock shelves",
      19,
      C.muted,
      pt(SX, SY - 1.32),
      3.4,
      0.25
    )
  );

  function foodBox(x, y, color) {
    return group(
      circle(x - 0.25, y + 0.14, 0.13, color, 0.95),
      circle(x, y + 0.19, 0.14, color, 0.95),
      circle(x + 0.25, y + 0.14, 0.13, color, 0.95),

      rect(
        x,
        y - 0.10,
        0.96,
        0.46,
        wood,
        wood,
        0.32
      ),

      line(
        pt(x - 0.39, y - 0.04),
        pt(x + 0.39, y - 0.04),
        wood,
        2
      ),

      line(
        pt(x - 0.39, y - 0.18),
        pt(x + 0.39, y - 0.18),
        wood,
        2
      )
    );
  }

  const storeBoxes = [
    foodBox(SX - 1.18, SY + 0.24, orange),
    foodBox(SX, SY + 0.24, C.green),
    foodBox(SX + 1.18, SY + 0.24, gold),
    foodBox(SX - 1.18, SY - 0.66, gold),
    foodBox(SX, SY - 0.66, orange),
    foodBox(SX + 1.18, SY - 0.66, C.green)
  ];

  const brokenX = SX + 1.18;
  const brokenY = SY + 0.24;

  const damage = group(
    line(
      pt(brokenX - 0.18, brokenY + 0.26),
      pt(brokenX + 0.05, brokenY + 0.06),
      red,
      3
    ),
    line(
      pt(brokenX + 0.05, brokenY + 0.06),
      pt(brokenX - 0.06, brokenY - 0.12),
      red,
      3
    ),
    line(
      pt(brokenX - 0.06, brokenY - 0.12),
      pt(brokenX + 0.19, brokenY - 0.28),
      red,
      3
    ),
    cross(brokenX, brokenY + 0.06, 0.35, red),
    label(
      "Lost stock",
      17,
      red,
      pt(brokenX, brokenY - 0.32),
      1.12,
      0.20
    )
  );

  const supplierX = P ? 0 : 4.25;
  const supplierY = P ? 0.05 : 0.65;

  const truck = group(
    label(
      "SUPPLIER",
      24,
      gold,
      pt(supplierX, supplierY + 0.92),
      3.1,
      0.40
    ),

    rounded(
      supplierX - 0.47,
      supplierY + 0.05,
      1.98,
      1.10,
      gold,
      gold,
      0.15
    ),

    rect(
      supplierX + 0.96,
      supplierY - 0.10,
      0.86,
      0.80,
      gold,
      gold,
      0.30
    ),

    rect(
      supplierX + 1.02,
      supplierY + 0.04,
      0.47,
      0.32,
      blue,
      blue,
      0.35
    ),

    line(
      pt(supplierX - 1.47, supplierY - 0.52),
      pt(supplierX + 1.43, supplierY - 0.52),
      C.muted,
      3
    ),

    circle(
      supplierX - 0.90,
      supplierY - 0.57,
      0.22,
      C.muted
    ),

    circle(
      supplierX + 0.91,
      supplierY - 0.57,
      0.22,
      C.muted
    ),

    circle(
      supplierX - 0.90,
      supplierY - 0.57,
      0.09,
      C.ink
    ),

    circle(
      supplierX + 0.91,
      supplierY - 0.57,
      0.09,
      C.ink
    ),

    label(
      "STOCK",
      19,
      gold,
      pt(supplierX - 0.47, supplierY + 0.05),
      1.70,
      0.28
    )
  );

  const tradePicture = P
    ? group(
        arrow(pt(-2.82, 0.10), pt(-2.82, 2.32), gold, 3),
        label("BUY", 20, gold, pt(-2.82, 1.48), 1.1, 0.30),
        arrow(pt(2.82, 2.32), pt(2.82, 0.10), orange, 3),
        label("SELL", 20, orange, pt(2.82, 1.48), 1.1, 0.30)
      )
    : group(
        arrow(pt(2.47, 1.12), pt(-1.34, 1.12), gold, 3),
        label("BUY", 21, gold, pt(0.56, 1.48), 1.4, 0.32),
        arrow(pt(-1.34, 0.17), pt(2.47, 0.17), orange, 3),
        label("SELL", 21, orange, pt(0.56, -0.21), 1.4, 0.32)
      );

  function caseCard(index, title, subtitle, color) {
    const w = P ? 6.35 : 4.02;
    const h = P ? 1.18 : 1.32;

    const x = P ? 0 : (index - 1) * 4.35;
    const y = P ? -2.12 - index * 1.42 : -1.82;

    return group(
      rounded(x, y, w, h, color),
      label(
        title,
        25,
        color,
        pt(x, y + 0.24),
        w - 0.42,
        0.36
      ),
      label(
        subtitle,
        20,
        C.ink,
        pt(x, y - 0.26),
        w - 0.42,
        0.32
      )
    );
  }

  let lossCard = caseCard(
    0,
    "LOSS LIMIT",
    "At most 3 units per day",
    blue
  );

  const balanceCard = caseCard(
    1,
    "BALANCE RULE",
    "Trade and stock change",
    C.green
  );

  const scoreCard = caseCard(
    2,
    "SCORE",
    "Higher is better",
    gold
  );

  // 0: Introduce the store.
  await until(S(0));
  await run(...add(store));

  // 1: Series introduction; retain the case.
  await until(S(1));
  await run(pulse(store, wood, 0.90));

  // 2: Introduce the possibility of negative amounts.
  await until(S(2));
  const negativeTag = tag(
    "Negative amounts",
    blue,
    pt(P ? 0 : 2.45, P ? -1.20 : 0.55),
    3.0
  );
  await run(...add(negativeTag));

  // 3: Case first, model afterwards.
  await until(S(3));
  await run(...drop(negativeTag), pulse(store, wood));

  // 4: Return attention to the food store.
  await until(S(4));
  await run(pulse(store, wood));

  // 5: Stock boxes on the shelves.
  await until(S(5));
  await run(...add(...storeBoxes));

  // 6: Two things can happen to the stock.
  await until(S(6));
  await run(pulse(storeBoxes[1], blue));

  // 7: Stock may be lost.
  await until(S(7));
  await run(...add(damage), ...drop(storeBoxes[2]));

  // 8: The store can buy from or sell to a supplier.
  await until(S(8));
  await run(...add(truck, tradePicture));

  // 9: Stock change and trade.
  await until(S(9));
  await run(
    pulse(damage, blue),
    pulse(tradePicture, gold)
  );

  // 10: The loss limit is three.
  await until(S(10));
  await run(...add(lossCard));

  // 11: No gain in the stock-change variable.
  await until(S(11));
  const oldLossCard = lossCard;

  lossCard = caseCard(
    0,
    "LOSS LIMIT: 3",
    "Loss only, no stock gain",
    blue
  );

  await run(...drop(oldLossCard), ...add(lossCard));

  // 12: Introduce the balance rule.
  await until(S(12));
  await run(...add(balanceCard));

  // 13: Introduce the score.
  await until(S(13));
  await run(...add(scoreCard));

  // 14: Recap the case.
  await until(S(14));
  await run(
    pulse(lossCard, blue),
    pulse(balanceCard, C.green),
    pulse(scoreCard, gold)
  );

  // ------------------------------------------------------------
  // Blue stock-change meter and gold trade meter.
  // ------------------------------------------------------------

  const MX = P ? -1.88 : -4.85;
  const Y0 = P ? 4.20 : 1.85;
  const U = P ? 1.20 : 1.23;

  const yv = v => Y0 + v * U;
  const CRX = P ? 1.45 : -2.35;

  const numS = v =>
    v === 0 ? "0" : v > 0 ? "+" + v : "−" + (-v);

  function makeStockMeter() {
    const rail = group(
      line(pt(MX, yv(0)), pt(MX, yv(-3)), blue, 7),

      ...[0, -1, -2, -3].map(v =>
        line(
          pt(MX - 0.16, yv(v)),
          pt(MX + 0.16, yv(v)),
          C.ink,
          2.5
        )
      )
    );

    const negatives = group(
      ...[0, -1, -2, -3].map(v =>
        label(
          numS(v),
          29,
          C.ink,
          pt(MX - 0.60, yv(v)),
          0.83,
          0.43,
          true
        )
      )
    );

    const positives = group(
      ...[0, 1, 2, 3].map(v =>
        label(
          String(v),
          29,
          blue,
          pt(MX + 0.62, yv(-v)),
          0.83,
          0.43,
          true
        )
      )
    );

    const dHead = label(
      "d",
      31,
      blue,
      pt(MX - 0.60, Y0 + 0.49),
      0.70,
      0.44,
      true
    );

    const uHead = label(
      "u",
      31,
      blue,
      pt(MX + 0.62, Y0 + 0.49),
      0.70,
      0.44,
      true
    );

    const name = label(
      "Stock change",
      22,
      blue,
      pt(MX, yv(-3) - 0.48),
      2.05,
      0.32
    );

    const lossName = label(
      "Amount lost",
      22,
      blue,
      pt(MX, yv(-3) - 0.48),
      2.05,
      0.32
    );

    const marker = dot(pt(MX, yv(0)), blue);

    return {
      rail,
      negatives,
      positives,
      dHead,
      uHead,
      name,
      lossName,
      marker
    };
  }

  function crate(k, ghost = false) {
    const y = yv(-k - 0.5);
    const w = P ? 1.35 : 1.40;
    const h = U * 0.76;

    const color = ghost ? C.grid : blue;
    const opacity = ghost ? 0.04 : 0.40;

    return group(
      rect(CRX, y, w, h, color, blue, opacity),

      line(
        pt(CRX - w * 0.41, y + h * 0.20),
        pt(CRX + w * 0.41, y + h * 0.20),
        color,
        2
      ),

      line(
        pt(CRX - w * 0.41, y - h * 0.20),
        pt(CRX + w * 0.41, y - h * 0.20),
        color,
        2
      ),

      line(
        pt(CRX - w * 0.38, y - h * 0.39),
        pt(CRX + w * 0.38, y + h * 0.39),
        color,
        1.5
      )
    );
  }

  const ghosts = group(
    crate(0, true),
    crate(1, true),
    crate(2, true)
  );

  const crates = [crate(0), crate(1), crate(2)];

  const crateNote = label(
    "1 crate = 1 unit",
    19,
    C.muted,
    pt(CRX, yv(-3) - 0.48),
    2.15,
    0.30
  );

  let stock = makeStockMeter();

  function stockMotion(v, updateCrates = true) {
    const animations = [
      slide(stock.marker, dot(pt(MX, yv(v)), blue))
    ];

    if (updateCrates) {
      const lost = -v;

      crates.forEach((c, k) => {
        if (k < lost) animations.push(...drop(c));
        else animations.push(...add(c));
      });
    }

    return animations;
  }

  const TY = P ? -1.28 : 0.71;
  const TC = P ? 0 : 2.70;
  const TU = P ? 1.25 : 1.17;

  const tx = v => TC + v * TU;

  const tMeter = group(
    line(
      pt(tx(-2.30), TY),
      pt(tx(2.30), TY),
      gold,
      6
    ),

    ...[-2, -1, 0, 1, 2].map(v =>
      line(
        pt(tx(v), TY - 0.14),
        pt(tx(v), TY + 0.14),
        C.ink,
        2.5
      )
    )
  );

  const tLabels = group(
    ...[-2, -1, 0, 1, 2].map(v =>
      label(
        numS(v),
        24,
        C.ink,
        pt(tx(v), TY - 0.43),
        0.75,
        0.35,
        true
      )
    )
  );

  const tName = label(
    "Trade t",
    23,
    gold,
    pt(TC, TY + 1.30),
    2.8,
    0.35
  );

  const buy = group(
    arrow(
      pt(tx(0.24), TY + 0.46),
      pt(tx(2.08), TY + 0.46),
      C.green,
      3
    ),

    label(
      "BUY",
      21,
      C.green,
      pt(tx(1.15), TY + 0.83),
      1.35,
      0.32
    )
  );

  const sell = group(
    arrow(
      pt(tx(-0.24), TY + 0.46),
      pt(tx(-2.08), TY + 0.46),
      orange,
      3
    ),

    label(
      "SELL",
      21,
      orange,
      pt(tx(-1.15), TY + 0.83),
      1.35,
      0.32
    )
  );

  const tMarker = dot(pt(tx(0), TY), gold);

  function tradeMotion(v) {
    return slide(tMarker, dot(pt(tx(v), TY), gold));
  }

  // 15: Move from the physical case to its quantities.
  await until(S(15));
  await clearAll();
  await run(...add(stock.rail, stock.name));

  // 16: The large blue stock-change meter.
  await until(S(16));
  await run(
    ...add(ghosts, ...crates, crateNote),
    pulse(stock.rail, blue)
  );

  // 17: Zero down to negative three.
  await until(S(17));
  await showPanel(
    "Stock change",
    [["0 down to −3", blue, 39]],
    blue,
    ...add(stock.negatives, stock.marker)
  );

  // 18: At most three units lost.
  await until(S(18));
  await showPanel(
    "Daily loss limit",
    [["At most 3 units", blue, 36]],
    blue,
    pulse(stock.rail, blue)
  );

  // 19: Name d and demonstrate losing one unit.
  await until(S(19));
  await showPanel(
    "Stock change d",
    [
      ["Lose 1 unit", C.ink, 28],
      ["d = −1", blue, 43]
    ],
    blue,
    ...add(stock.dHead),
    ...stockMotion(-1)
  );

  // 20: Losing three units.
  await until(S(20));
  await showPanel(
    "Stock change d",
    [
      ["Lose 3 units", C.ink, 28],
      ["d = −3", blue, 43]
    ],
    blue,
    ...stockMotion(-3)
  );

  // 21: No loss.
  await until(S(21));
  await showPanel(
    "Stock change d",
    [
      ["No stock lost", C.ink, 28],
      ["d = 0", blue, 43]
    ],
    blue,
    ...stockMotion(0)
  );

  // 22: The complete allowed interval.
  await until(S(22));
  await showPanel(
    "Allowed stock changes",
    [
      ["−3 ≤ d ≤ 0", blue, 43],
      ["Both ends included", C.ink, 25]
    ],
    blue,
    pulse(stock.negatives, blue)
  );

  // 23: Ask the student before revealing the answer.
  await until(S(23));
  await showPanel(
    "Think about the limit",
    [["Can d = −4 ?", gold, 40]],
    gold
  );

  // 24: Negative four is outside the allowed interval.
  await until(S(24));
  const outside = group(
    cross(MX, yv(-3) - 0.47, 0.15, red),
    label(
      "−4",
      23,
      red,
      pt(MX - 0.63, yv(-3) - 0.47),
      0.70,
      0.31,
      true
    )
  );

  await showPanel(
    "Outside the limit",
    [
      ["−4 is not allowed", red, 34],
      ["Maximum loss: 3", blue, 28]
    ],
    red,
    ...drop(stock.name),
    ...add(outside),
    ...stockMotion(-3)
  );

  // 25: Introduce the trade meter and t.
  await until(S(25));
  await showPanel(
    "Trade amount",
    [["We call it t", gold, 37]],
    gold,
    ...drop(outside, ghosts, ...crates, crateNote),
    ...add(stock.name, tMeter, tLabels, tName, tMarker)
  );

  // 26: Positive means buying, negative means selling.
  await until(S(26));
  await showPanel(
    "Two trade directions",
    [
      ["t > 0 : buy", C.green, 33],
      ["t < 0 : sell", orange, 33]
    ],
    gold,
    ...add(buy, sell)
  );

  // 27: State the balance rule in words.
  await until(S(27));
  await showPanel(
    "Fixed balance rule",
    [
      ["Trade − stock change", C.ink, 32],
      ["= 1", gold, 41]
    ],
    gold
  );

  // 28: Write the balance rule in symbols.
  await until(S(28));
  await showPanel(
    "Balance equation",
    [["t − d = 1", gold, 53]],
    gold
  );

  // 29: With zero loss, trade is one.
  await until(S(29));
  await showPanel(
    "First plan",
    [
      ["d = 0", blue, 32],
      ["t = +1", gold, 36]
    ],
    gold,
    ...stockMotion(0, false),
    tradeMotion(1)
  );

  // 30: Verify the first plan.
  await until(S(30));
  await showPanel(
    "First plan: balance check",
    [
      ["1 − 0 = 1  ✓", C.green, 40],
      ["Buy 1 unit", gold, 28]
    ],
    gold,
    pulse(tMarker, gold)
  );

  // 31: Losing one unit leads to zero trade.
  await until(S(31));
  await showPanel(
    "Second plan",
    [
      ["d = −1", blue, 32],
      ["t = 0", gold, 36]
    ],
    gold,
    ...stockMotion(-1, false),
    tradeMotion(0)
  );

  // 32: Subtracting a negative number.
  await until(S(32));
  await showPanel(
    "Second plan: balance check",
    [
      ["0 − (−1)", C.ink, 34],
      ["= 0 + 1 = 1  ✓", C.green, 36]
    ],
    gold
  );

  // 33: Zero trade means neither buying nor selling.
  await until(S(33));
  await showPanel(
    "Zero trade",
    [
      ["Lose 1 unit", blue, 30],
      ["Neither buy nor sell", gold, 27]
    ],
    gold,
    pulse(tMarker, gold)
  );

  // ------------------------------------------------------------
  // Compare the two plans.
  // ------------------------------------------------------------

  const scoreFormula = group(
    label(
      "COMPARE THE PLANS",
      25,
      C.muted,
      pt(0, P ? 4.52 : 2.22),
      FW - 1.2,
      0.38
    ),

    label(
      "score = −d − t",
      49,
      gold,
      pt(0, P ? 3.62 : 1.48),
      FW - 1.35,
      0.72,
      true
    )
  );

  const planW = P ? 6.65 : 5.45;
  const planH = P ? 2.75 : 2.62;

  const plan1 = card(
    P ? 0 : -3.05,
    P ? 1.15 : -0.42,
    planW,
    planH,
    "FIRST PLAN",
    [
      ["d = 0    t = 1", C.ink, 32],
      ["0 − 1", C.ink, 34],
      ["score = −1", gold, 40]
    ],
    C.muted
  );

  const plan2 = card(
    P ? 0 : 3.05,
    P ? -2.05 : -0.42,
    planW,
    planH,
    "SECOND PLAN",
    [
      ["d = −1    t = 0", C.ink, 32],
      ["1 − 0", C.ink, 34],
      ["score = 1", gold, 40]
    ],
    gold
  );

  const better = tag(
    "1 > −1 : second plan is better",
    C.green,
    pt(0, P ? -4.22 : -2.18),
    P ? 6.3 : 7.6
  );

  // 34: Introduce the score formula.
  await until(S(34));
  await clearAll();
  await run(...add(scoreFormula));

  // 35: Score of the first plan is negative one.
  await until(S(35));
  await run(...add(plan1));

  // 36: Score of the second plan is positive one.
  await until(S(36));
  await run(...add(plan2));

  // 37: Compare the scores.
  await until(S(37));
  await run(
    ...add(better),
    pulse(plan2, gold)
  );

  // 38: Find the highest possible score.
  await until(S(38));
  const goal = tag(
    "GOAL: highest possible score",
    gold,
    pt(0, P ? -4.22 : -2.18),
    P ? 6.3 : 7.6
  );

  await run(
    ...drop(better),
    ...add(goal),
    pulse(scoreFormula, gold)
  );

  // ------------------------------------------------------------
  // Build the original model one line at a time.
  // ------------------------------------------------------------

  const modelW = P ? FW - 0.9 : 11.3;
  const modelH = P ? 8.6 : 4.65;

  const modelFrame = group(
    rounded(0, 0.12, modelW, modelH, gold),

    label(
      "THE STORE MODEL",
      28,
      gold,
      pt(0, 0.12 + modelH / 2 - 0.45),
      modelW - 0.65,
      0.43
    )
  );

  const modelY = P
    ? [2.47, 0.87, -0.73, -2.33]
    : [1.08, 0.12, -0.84, -1.80];

  const modelGap = P ? 0.48 : 0.28;

  function modelRow(index, title, formula, color) {
    const y = modelY[index];

    return group(
      label(
        title,
        20,
        C.muted,
        pt(0, y + modelGap),
        modelW - 0.8,
        0.30
      ),

      label(
        formula,
        P ? 46 : 43,
        color,
        pt(0, y - modelGap),
        modelW - 0.85,
        P ? 0.83 : 0.48,
        true
      )
    );
  }

  const goalRow = modelRow(
    0,
    "GOAL",
    "maximize −d − t",
    gold
  );

  const balanceRow = modelRow(
    1,
    "BALANCE RULE",
    "t − d = 1",
    C.green
  );

  const limitRow = modelRow(
    2,
    "LOSS LIMIT",
    "−3 ≤ d ≤ 0",
    blue
  );

  const signRow = modelRow(
    3,
    "TRADE",
    "t : either sign",
    gold
  );

  // 39: Prepare the full model.
  await until(S(39));
  await clearAll();
  await run(...add(modelFrame));

  // 40: Objective function.
  await until(S(40));
  await run(...add(goalRow));

  // 41: Balance equation.
  await until(S(41));
  await run(...add(balanceRow));

  // 42: Bounds on stock change.
  await until(S(42));
  await run(...add(limitRow));

  // 43: Trade may have either sign.
  await until(S(43));
  await run(...add(signRow));

  // 44: Recap the components of the model.
  await until(S(44));
  await run(
    pulse(goalRow, gold),
    pulse(balanceRow, C.green),
    pulse(limitRow, blue)
  );

  // ------------------------------------------------------------
  // Why the original signed variables need to change.
  // ------------------------------------------------------------

  const tableX = P ? 0 : -3.30;
  const tableY = P ? 2.70 : 0.10;
  const tableW = P ? 6.55 : 5.70;
  const tableH = P ? 3.75 : 4.45;

  const tableLeft = tableX - tableW / 2 + 0.42;
  const tableRight = tableX + tableW / 2 - 0.42;
  const tableTop = tableY + tableH / 2 - 1.10;
  const tableBottom = tableY - tableH / 2 + 0.86;

  const tableParts = [
    rounded(tableX, tableY, tableW, tableH, C.green),

    label(
      "SIMPLEX TABLE",
      25,
      C.green,
      pt(tableX, tableY + tableH / 2 - 0.40),
      tableW - 0.5,
      0.40
    ),

    rect(
      tableX,
      (tableTop + tableBottom) / 2,
      tableRight - tableLeft,
      tableTop - tableBottom,
      C.muted,
      C.card,
      0.20
    )
  ];

  for (let k = 1; k < 4; k++) {
    const x = tableLeft + (tableRight - tableLeft) * k / 4;

    tableParts.push(
      line(
        pt(x, tableTop),
        pt(x, tableBottom),
        C.muted,
        1.5
      )
    );
  }

  for (let k = 1; k < 3; k++) {
    const y = tableBottom + (tableTop - tableBottom) * k / 3;

    tableParts.push(
      line(
        pt(tableLeft, y),
        pt(tableRight, y),
        C.muted,
        1.5
      )
    );
  }

  const simplexTable = group(...tableParts);

  const tableRule = label(
    "Variables ≥ 0",
    29,
    C.green,
    pt(tableX, tableY - tableH / 2 + 0.41),
    tableW - 0.7,
    0.45,
    true
  );

  const signedX = P ? 0 : 3.30;
  const signedY = P ? -1.70 : 0.10;

  let signedCard = card(
    signedX,
    signedY,
    tableW,
    P ? 3.55 : 4.45,
    "OUR VARIABLES",
    [
      ["−3 ≤ d ≤ 0", blue, 43],
      ["t : + or −", gold, 43]
    ],
    red
  );

  const signedTag = tag(
    "SIGNED VARIABLES",
    red,
    pt(signedX, P ? -4.16 : -2.35),
    P ? 5.7 : 4.6
  );

  // 45: Show the calculation table.
  await until(S(45));
  await clearAll();
  await run(...add(simplexTable));

  // 46: Explain the nonnegative-variable requirement.
  await until(S(46));
  await run(
    ...add(tableRule),
    pulse(simplexTable, C.green)
  );

  // 47: The original d and t may be negative.
  await until(S(47));
  await run(...add(signedCard));

  // 48: Introduce the term signed variable.
  await until(S(48));
  await run(
    ...add(signedTag),
    pulse(signedCard, red)
  );

  // 49: Restate the meaning of signed variables.
  await until(S(49));
  await run(pulse(signedTag, red));

  // ------------------------------------------------------------
  // Replace negative stock change with a nonnegative loss.
  // ------------------------------------------------------------

  // 50: Describe negative stock change with a positive amount.
  await until(S(50));
  await clearAll();

  stock = makeStockMeter();

  await showPanel(
    "Change how we describe loss",
    [
      ["Negative stock change", C.ink, 28],
      ["Positive loss amount", blue, 30]
    ],
    blue,
    ...add(
      stock.rail,
      stock.negatives,
      stock.dHead,
      stock.name,
      stock.marker,
      ghosts,
      ...crates,
      crateNote
    )
  );

  // 51: Introduce the positive loss variable u.
  await until(S(51));
  await showPanel(
    "New loss amount",
    [["We call it u", blue, 43]],
    blue,
    ...add(stock.positives, stock.uHead)
  );

  // 52: The substitution d = −u.
  await until(S(52));
  await showPanel(
    "The substitution",
    [
      ["d = −u", blue, 53],
      ["u = amount lost", C.ink, 27]
    ],
    blue,
    ...drop(stock.name),
    ...add(stock.lossName),
    pulse(stock.positives, blue)
  );

  // 53: Zero loss corresponds to zero in both variables.
  await until(S(53));
  await showPanel(
    "No loss",
    [
      ["d = 0", C.ink, 36],
      ["u = 0", blue, 40]
    ],
    blue,
    ...stockMotion(0)
  );

  // 54: Match negative one to one, then negative three to three.
  await until(S(54));
  await showPanel(
    "Matching values",
    [["d = −1  →  u = 1", blue, 37]],
    blue,
    ...stockMotion(-1)
  );

  await until(S(54) + (E(54) - S(54)) * 0.51);

  await showPanel(
    "Matching values",
    [
      ["d = −1  →  u = 1", blue, 31],
      ["d = −3  →  u = 3", blue, 37]
    ],
    blue,
    ...stockMotion(-3)
  );

  // 55: The new loss amount is always nonnegative.
  await until(S(55));
  await showPanel(
    "Nonnegative loss amount",
    [
      ["0 ≤ u ≤ 3", blue, 45],
      ["Never negative", C.green, 29]
    ],
    blue,
    pulse(stock.positives, blue)
  );

  // 56: Every allowed d has a matching u.
  await until(S(56));
  await showPanel(
    "Same loss, different sign",
    [
      ["d = −2", C.ink, 35],
      ["u = 2", blue, 42]
    ],
    blue,
    ...stockMotion(-2)
  );

  // ------------------------------------------------------------
  // Substitute d = −u into the balance and score.
  // ------------------------------------------------------------

  // 57: Start with the original balance equation.
  await until(S(57));
  await clearAll();

  await big(
    "REWRITE THE BALANCE",
    [
      ["t − d = 1", gold, 58],
      ["d = −u", blue, 42]
    ],
    gold
  );

  // 58: Replace d with negative u.
  await until(S(58));
  await big(
    "SUBSTITUTE d = −u",
    [
      ["t − (−u) = 1", gold, 57],
      ["−(−u)", blue, 45]
    ],
    gold
  );

  // 59: Subtracting negative u means adding u.
  await until(S(59));
  await big(
    "SUBTRACTING A NEGATIVE",
    [
      ["−(−u) = +u", blue, 45],
      ["t + u = 1", gold, 62]
    ],
    gold
  );

  // 60: Return to the original score.
  await until(S(60));
  await big(
    "REWRITE THE SCORE",
    [
      ["score = −d − t", gold, 55],
      ["d = −u", blue, 42]
    ],
    gold
  );

  // 61: Negative d becomes positive u.
  await until(S(61));
  await big(
    "CHANGE THE SIGN",
    [
      ["−d = −(−u)", C.ink, 49],
      ["−d = +u", blue, 57]
    ],
    blue
  );

  // 62: The new score is u minus t.
  await until(S(62));
  await big(
    "THE NEW SCORE",
    [
      ["score = u − t", gold, 61],
      ["u ≥ 0", blue, 47]
    ],
    gold
  );

  // ------------------------------------------------------------
  // YOUR TURN: keep the task visible without revealing its answer.
  // ------------------------------------------------------------

  const exerciseFormula = group(
    label(
      "USE THESE TWO RULES",
      24,
      C.muted,
      pt(0, P ? 4.55 : 2.25),
      FW - 1.0,
      0.38
    ),

    label(
      "d = −u",
      48,
      blue,
      pt(P ? 0 : -3.02, P ? 3.48 : 1.30),
      P ? 6.4 : 5.0,
      0.72,
      true
    ),

    label(
      "t + u = 1",
      49,
      gold,
      pt(P ? 0 : 3.02, P ? 2.35 : 1.30),
      P ? 6.4 : 5.0,
      0.76,
      true
    )
  );

  const exerciseX = 0;
  const exerciseY = P ? -1.55 : -0.78;
  const exerciseW = P ? 6.85 : 10.8;
  const exerciseH = P ? 5.65 : 3.05;

  const textX = P ? 0 : -1.38;
  const ringX = P ? 0 : 3.65;
  const ringY = P ? -3.20 : exerciseY;
  const ringRadius = P ? 0.68 : 0.63;

  const exerciseCard = group(
    rounded(
      exerciseX,
      exerciseY,
      exerciseW,
      exerciseH,
      blue
    ),

    label(
      "YOUR TURN",
      30,
      blue,
      pt(textX, P ? 0.65 : 0.24),
      P ? 5.9 : 6.6,
      0.47
    ),

    label(
      "The store loses 2 units.",
      36,
      C.ink,
      pt(textX, P ? -0.25 : -0.49),
      P ? 6.0 : 6.7,
      0.58
    ),

    label(
      "Find u, then find t.",
      37,
      gold,
      pt(textX, P ? -1.18 : -1.23),
      P ? 6.0 : 6.7,
      0.60
    ),

    label(
      "Work it out on paper.",
      23,
      C.muted,
      pt(textX, P ? -2.00 : -1.89),
      P ? 6.0 : 6.7,
      0.35
    )
  );

  const ringGuide = new M.Circle({
    radius: ringRadius,
    color: C.grid,
    strokeWidth: 1.5
  });

  ringGuide.setFill(C.card, 0);
  ringGuide.moveTo(pt(ringX, ringY));

  const ringCenter = label(
    "THINK",
    15,
    C.muted,
    pt(ringX, ringY),
    0.83,
    0.23
  );

  const countdownDots = Array.from({ length: 14 }, (_, k) => {
    const angle = Math.PI / 2 - 2 * Math.PI * k / 14;

    return circle(
      ringX + ringRadius * Math.cos(angle),
      ringY + ringRadius * Math.sin(angle),
      0.073,
      gold,
      1,
      0
    );
  });

  // 63: Set the task. Do not display u or t values.
  await until(S(63));
  await clearAll();
  await run(...add(exerciseFormula, exerciseCard));

  // 64: Seven seconds of silent practice.
  // The formulas and the exercise remain visible throughout.
  await until(S(64));

  active.add(ringGuide);
  active.add(ringCenter);

  for (const d of countdownDots) active.add(d);

  await run(
    enter(ringGuide, 0.16),
    enter(ringCenter, 0.16),
    ...countdownDots.map(d => enter(d, 0.16))
  );

  const pauseStart = S(64);
  const pauseEnd = E(64);
  const pauseDuration = pauseEnd - pauseStart;

  const firstFade = pauseStart + pauseDuration * 0.07;
  const lastFade = pauseEnd - pauseDuration * 0.045;

  for (let k = 0; k < countdownDots.length; k++) {
    const at =
      firstFade +
      (lastFade - firstFade) * k / (countdownDots.length - 1);

    await until(at);

    const d = countdownDots[k];

    active.delete(d);

    await run(
      exit(d, Math.min(0.16, pauseDuration / 45))
    );
  }

  // 65: Reveal the loss amount only after the silent sentence.
  await until(S(65));
  await clearAll();

  await big(
    "LET US CHECK TOGETHER",
    [
      ["d = −2", C.ink, 47],
      ["d = −u", blue, 43],
      ["u = 2", blue, 60]
    ],
    blue
  );

  // 66: Substitute the loss into the balance.
  await until(S(66));
  await big(
    "USE THE BALANCE",
    [
      ["t + u = 1", gold, 45],
      ["t + 2 = 1", gold, 52],
      ["t + 2 − 2 = 1 − 2", C.ink, 40]
    ],
    gold
  );

  // 67: Reveal negative trade and explain selling.
  await until(S(67));
  await big(
    "THE TRADE AMOUNT",
    [
      ["t = 1 − 2", gold, 50],
      ["t = −1", gold, 63],
      ["SELL 1 UNIT", orange, 37]
    ],
    gold
  );

  // 68: Check the original balance equation.
  await until(S(68));
  await big(
    "CHECK THE ORIGINAL RULE",
    [
      ["t − d = 1", C.ink, 43],
      ["−1 − (−2) = −1 + 2", gold, 46],
      ["= 1  ✓", C.green, 58]
    ],
    C.green
  );

  // 69: Recap the transformation.
  await until(S(69));
  await big(
    "REMEMBER THE SUBSTITUTION",
    [
      ["Stock change → Loss", C.muted, 32],
      ["d = −u", blue, 65],
      ["u = −d", blue, 47]
    ],
    blue
  );

  // 70: The loss variable is fixed, but trade still has either sign.
  await until(S(70));
  await big(
    "ONE VARIABLE STILL NEEDS WORK",
    [
      ["0 ≤ u ≤ 3  ✓", blue, 51],
      ["u is never negative", C.green, 32],
      ["t : positive or negative", gold, 40]
    ],
    blue
  );

  // 71: Lead into the next step without revealing its substitution.
  await until(S(71));
  await big(
    "NEXT: SEPARATE THE TRADE",
    [
      ["Trade t", gold, 59],
      ["Buying   |   Selling", C.ink, 44],
      ["Two separate amounts", C.muted, 32]
    ],
    gold
  );

  // Fade every remaining scene object before the step ends.
  await until(Math.max(S(71), E(71) - 0.65));
  await clearAll();
}
