// STEP 02
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const gold = C.amber;
  const blue = "#60a5fa";
  const orange = "#fb923c";
  const violet = C.violet;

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

  const indicate = (m, color = gold, runTime = 0.85) =>
    new M.Indicate(m, { color, runTime });

  function fit(m, maxWidth, maxHeight) {
    const scale = Math.min(
      1,
      maxWidth / Math.max(0.001, m.getWidth()),
      maxHeight / Math.max(0.001, m.getHeight())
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

  function dot(center, color, radius = 0.1) {
    const halo = new M.Circle({
      radius: radius * 2.1,
      color,
      strokeWidth: 0
    });

    halo.setFill(color, 0.2);
    halo.moveTo(center);

    const core = new M.Circle({
      radius,
      color,
      strokeWidth: 1.5
    });

    core.setFill(color, 1);
    core.moveTo(center);

    return group(halo, core);
  }

  function outline(center, width, height, color = gold) {
    const r = new M.RoundedRectangle({
      width,
      height,
      cornerRadius: 0.12,
      color,
      strokeWidth: 2.5
    });

    r.setFill(C.card, 0);
    r.moveTo(center);
    return r;
  }

  // Track only top-level Mobjects that belong to the scene.

  const shown = [];

  const add = (...ms) => {
    ms.forEach(m => shown.push(m));
    return ms.map(m => enter(m, 0.55));
  };

  const drop = (...ms) => {
    ms.forEach(m => {
      const i = shown.indexOf(m);
      if (i >= 0) shown.splice(i, 1);
    });
    return ms.map(m => exit(m));
  };

  async function replace(previous, next, ...animations) {
    if (previous) {
      await play(...drop(previous), ...animations);
      await play(...add(next));
    } else {
      await play(...add(next), ...animations);
    }
    return next;
  }

  async function pulse(...items) {
    await play(...items.map(([m, color]) => indicate(m, color)));
  }

  let readout = null;

  async function clearAll() {
    const animations = shown.splice(0).map(m => exit(m, 0.45));

    if (readout) {
      animations.push(exit(readout, 0.45));
      readout = null;
    }

    if (animations.length) await play(...animations);
  }

  // ------------------------------------------------------------
  // Readout card: landscape on the right, portrait below.
  // ------------------------------------------------------------

  const panelX = P ? 0 : 4.25;
  const panelY = P ? -3.55 : -0.15;
  const panelW = P ? FW - 1.0 : 4.75;

  function panel(title, rows, color = gold) {
    const rowH = P ? 0.62 : 0.59;
    const h = 0.86 + rows.length * rowH;

    const frame = new M.RoundedRectangle({
      width: panelW,
      height: h,
      cornerRadius: 0.18,
      color,
      strokeWidth: 1.6
    });

    frame.setFill(C.card, 0.95);
    frame.moveTo(pt(panelX, panelY));

    const heading = label(
      title,
      23,
      color,
      pt(panelX, panelY + h / 2 - 0.36),
      panelW - 0.55,
      0.35
    );

    const body = rows.map(([s, ink = C.ink, size = 30], i) =>
      label(
        s,
        size,
        ink,
        pt(panelX, panelY + h / 2 - 0.91 - i * rowH),
        panelW - 0.5,
        0.48,
        true
      )
    );

    return group(frame, heading, ...body);
  }

  async function showPanel(title, rows, color = gold, ...animations) {
    const previous = readout;
    readout = panel(title, rows, color);

    if (previous) {
      await play(exit(previous, 0.28), ...animations);
      await play(enter(readout, 0.5));
    } else {
      await play(enter(readout, 0.5), ...animations);
    }
  }

  // ------------------------------------------------------------
  // Large gold trade meter and separate buying / selling meters.
  // ------------------------------------------------------------

  const numS = v => v === 0 ? "0" : v > 0 ? "+" + v : "−" + (-v);

  const TC = P ? 0 : -2.65;
  const TU = P ? 1.03 : 1.06;
  const TY = P ? 4.0 : 1.36;

  const pY = P ? 1.52 : -0.26;
  const qY = P ? -0.16 : -1.53;

  const tx = v => TC + v * TU;

  const tMeter = group(
    line(pt(tx(-2.35), TY), pt(tx(2.35), TY), gold, 5),
    ...[-2, -1, 0, 1, 2].map(v =>
      line(
        pt(tx(v), TY - 0.14),
        pt(tx(v), TY + 0.14),
        v === 0 ? gold : C.ink,
        v === 0 ? 3.5 : 2
      )
    )
  );

  const tLabels = group(
    ...[-2, -1, 0, 1, 2].map(v =>
      label(
        numS(v),
        24,
        v === 0 ? gold : C.ink,
        pt(tx(v), TY - 0.41),
        0.69,
        0.35,
        true
      )
    )
  );

  const tName = label(
    "trade t",
    25,
    gold,
    pt(TC, TY - 0.86),
    2.2,
    0.38
  );

  const buy = group(
    arrow(
      pt(tx(0.24), TY + 0.51),
      pt(tx(2.15), TY + 0.51),
      blue,
      3.5
    ),
    label(
      "BUY",
      24,
      blue,
      pt(tx(1.18), TY + 0.86),
      1.4,
      0.34
    )
  );

  const sell = group(
    arrow(
      pt(tx(-0.24), TY + 0.51),
      pt(tx(-2.15), TY + 0.51),
      orange,
      3.5
    ),
    label(
      "SELL",
      24,
      orange,
      pt(tx(-1.18), TY + 0.86),
      1.4,
      0.34
    )
  );

  const tMarker = dot(pt(tx(0), TY), gold, 0.14);

  const moveT = v =>
    slide(tMarker, dot(pt(tx(v), TY), gold, 0.14));

  function bar(v, side, y, color) {
    const w = Math.max(0.035, v * TU);

    const r = new M.Rectangle({
      width: w,
      height: P ? 0.49 : 0.42,
      color,
      strokeWidth: v === 0 ? 1 : 2
    });

    r.setFill(color, 0.8);
    r.moveTo(pt(tx(0) + side * w / 2, y));
    return r;
  }

  function meterBase(side, y, color) {
    return group(
      line(pt(tx(0), y), pt(tx(side * 3.12), y), C.grid, 4),
      ...[0, 1, 2, 3].map(v =>
        line(
          pt(tx(side * v), y - 0.13),
          pt(tx(side * v), y + 0.13),
          color,
          1.6
        )
      )
    );
  }

  function meterLabels(side, y) {
    return group(
      ...[0, 1, 2, 3].map(v =>
        label(
          String(v),
          19,
          C.muted,
          pt(tx(side * v), y - 0.39),
          0.4,
          0.29,
          true
        )
      )
    );
  }

  const pBase = meterBase(1, pY, blue);
  const qBase = meterBase(-1, qY, orange);

  const pTicks = meterLabels(1, pY);
  const qTicks = meterLabels(-1, qY);

  const pName = label(
    "p  buying",
    25,
    blue,
    pt(tx(-1.48), pY),
    2.6,
    0.38,
    true
  );

  const qName = label(
    "q  selling",
    25,
    orange,
    pt(tx(1.48), qY),
    2.6,
    0.38,
    true
  );

  const zero = new M.DashedLine({
    start: pt(TC, pY + 0.46),
    end: pt(TC, qY - 0.17),
    color: C.muted
  });

  const pBar = bar(0, 1, pY, blue);
  const qBar = bar(0, -1, qY, orange);

  const bars = (p, q) => [
    slide(pBar, bar(p, 1, pY, blue)),
    slide(qBar, bar(q, -1, qY, orange)),
    moveT(p - q)
  ];

  // ------------------------------------------------------------
  // 0–5: Why the signed trade variable must be replaced.
  // ------------------------------------------------------------

  await until(S(0));
  await showPanel(
    "Trade meter",
    [["0 = no trade", C.ink]],
    gold,
    ...add(tMeter, tLabels, tName, tMarker)
  );

  await until(S(1));
  await showPanel(
    "Two directions",
    [
      ["buy →", blue],
      ["← sell", orange]
    ],
    gold,
    ...add(buy, sell)
  );

  await until(S(2));
  await showPanel(
    "Buying",
    [
      ["t = +2", gold, 39],
      ["buy 2 units", blue]
    ],
    blue,
    moveT(2)
  );

  await until(S(3));
  await showPanel(
    "Selling",
    [
      ["t = −2", gold, 39],
      ["sell 2 units", orange]
    ],
    orange,
    moveT(-2)
  );

  await until(S(4));
  await showPanel(
    "Simplex table",
    [
      ["working variables", C.ink, 26],
      ["must be ≥ 0", C.pink, 34]
    ],
    C.pink
  );

  await until(S(5));
  await pulse([tMarker, gold], [sell, orange]);

  // ------------------------------------------------------------
  // 6–10: Introduce two nonnegative amounts.
  // ------------------------------------------------------------

  await until(S(6));
  await showPanel(
    "Replace the signed trade",
    [
      ["t", gold, 35],
      ["↓", C.muted, 27],
      ["p     q", C.ink, 35]
    ],
    gold,
    moveT(0)
  );

  await until(S(7));
  await showPanel(
    "Two nonnegative amounts",
    [
      ["p ≥ 0", blue, 35],
      ["q ≥ 0", orange, 35]
    ],
    gold
  );

  await until(S(8));
  await showPanel(
    "What they measure",
    [
      ["p = buying", blue],
      ["q = selling", orange]
    ],
    gold
  );

  await until(S(9));
  await play(
    ...add(
      zero,
      pBase,
      qBase,
      pTicks,
      qTicks,
      pBar,
      qBar,
      pName,
      qName
    )
  );

  await until(S(10));
  await showPanel(
    "Trade = buying − selling",
    [["t = p − q", gold, 43]],
    gold
  );

  // ------------------------------------------------------------
  // 11–18: Buying, selling and no trade.
  // ------------------------------------------------------------

  await until(S(11));
  await showPanel(
    "Buy 2 units",
    [
      ["p = 2", blue, 35],
      ["q = 0", orange, 35]
    ],
    blue,
    ...bars(2, 0)
  );

  await until(S(12));
  await showPanel(
    "Buy 2 units",
    [
      ["p = 2,  q = 0", C.ink, 27],
      ["t = 2 − 0", gold, 35],
      ["t = +2", blue, 39]
    ],
    blue
  );

  await until(S(13));
  await showPanel(
    "Sell 2 units",
    [
      ["p = 0", blue, 35],
      ["q = 2", orange, 35]
    ],
    orange,
    ...bars(0, 2)
  );

  await until(S(14));
  await showPanel(
    "Sell 2 units",
    [
      ["p = 0,  q = 2", C.ink, 27],
      ["t = 0 − 2", gold, 35],
      ["t = −2", orange, 39]
    ],
    orange
  );

  await until(S(15));
  await showPanel(
    "No trade",
    [
      ["p = 0", blue, 35],
      ["q = 0", orange, 35]
    ],
    C.muted,
    ...bars(0, 0)
  );

  await until(S(16));
  await showPanel(
    "No trade",
    [
      ["t = 0 − 0", gold, 35],
      ["t = 0", C.ink, 39],
      ["neither buys nor sells", C.muted, 23]
    ],
    gold
  );

  await until(S(17));
  await showPanel(
    "One signed number",
    [
      ["t = p − q", gold, 35],
      ["p ≥ 0", blue, 29],
      ["q ≥ 0", orange, 29]
    ],
    gold
  );

  await until(S(18));
  await showPanel(
    "Remember the rule",
    [
      ["buying − selling", C.ink, 27],
      ["= trade", gold, 34],
      ["t = p − q", gold, 35]
    ],
    gold
  );

  // ------------------------------------------------------------
  // 19–24: Equivalent representations and negative trade.
  // ------------------------------------------------------------

  await until(S(19));
  await showPanel(
    "Both can be positive",
    [
      ["p = 3,  q = 1", C.ink, 30],
      ["t = 3 − 1", gold, 35],
      ["t = +2", gold, 39]
    ],
    gold,
    ...bars(3, 1)
  );

  await until(S(20));
  await showPanel(
    "Same net trade",
    [
      ["3 − 1 = +2", C.muted, 30],
      ["2 − 0 = +2", blue, 35],
      ["buy 2 units", gold, 26]
    ],
    blue,
    ...bars(2, 0)
  );

  await until(S(21));
  await showPanel(
    "Our worked path",
    [
      ["one side at a time", C.ink, 26],
      ["buy or sell", gold, 31]
    ],
    gold
  );

  await until(S(22));
  await showPanel(
    "Three possibilities",
    [
      ["buy: p > 0, q = 0", blue, 25],
      ["sell: p = 0, q > 0", orange, 25],
      ["none: p = q = 0", C.ink, 25]
    ],
    gold
  );

  await until(S(23));
  await showPanel(
    "Common mistake",
    [
      ["t = −2", gold, 40],
      ["Is this allowed?", C.ink, 27]
    ],
    gold,
    ...bars(0, 2)
  );

  await until(S(24));
  await showPanel(
    "Yes, negative trade is allowed",
    [
      ["t = −2: sell 2", orange, 32],
      ["p = 0,  q = 2", C.ink, 28],
      ["p ≥ 0,  q ≥ 0", C.green, 28]
    ],
    gold
  );

  // ------------------------------------------------------------
  // Helpers for the large equation displays.
  // ------------------------------------------------------------

  const mathW = FW - (P ? 0.9 : 2.2);

  function equation(s, y, color = gold, size = 54, height = 0.9) {
    return label(
      s,
      size,
      color,
      pt(0, y),
      mathW,
      height,
      true
    );
  }

  function heading(s, y, color = C.muted) {
    return label(
      s,
      27,
      color,
      pt(0, y),
      mathW,
      0.45
    );
  }

  function note(s, y, color = C.ink, size = 29) {
    return label(
      s,
      size,
      color,
      pt(0, y),
      mathW,
      0.48
    );
  }

  // Equation pieces are positioned before grouping.
  // Their coordinates allow precise, non-detaching highlights.

  function coloredEquation(parts, y, size = 54, maxHeight = 0.85) {
    const pieces = parts.map(([s, color]) =>
      fit(
        T(s, size, color, true, true),
        mathW,
        maxHeight
      )
    );

    let gap = P ? 0.12 : 0.17;

    const total =
      pieces.reduce((sum, m) => sum + m.getWidth(), 0) +
      gap * (pieces.length - 1);

    const factor = Math.min(1, mathW / total);

    if (factor < 1) {
      pieces.forEach(m => m.scale(factor));
      gap *= factor;
    }

    const width =
      pieces.reduce((sum, m) => sum + m.getWidth(), 0) +
      gap * (pieces.length - 1);

    let cursor = -width / 2;
    const positions = [];

    pieces.forEach(m => {
      const w = m.getWidth();
      const center = pt(cursor + w / 2, y);

      m.moveTo(center);

      positions.push({
        center,
        width: w,
        height: m.getHeight()
      });

      cursor += w + gap;
    });

    return {
      mob: group(...pieces),
      positions
    };
  }

  // ------------------------------------------------------------
  // 25–28: Substitute p − q in the balance equation.
  // ------------------------------------------------------------

  const balanceTitleY = P ? 3.72 : 2.05;
  const balanceOldY = P ? 2.35 : 1.05;
  const balanceArrowTop = P ? 1.55 : 0.45;
  const balanceArrowBottom = P ? 0.7 : -0.05;
  const balanceNewY = P ? -0.18 : -0.79;
  const balanceNoteY = P ? -2.1 : -2.14;

  await until(S(25));
  await clearAll();

  const balanceTitle = heading(
    "STORE BALANCE",
    balanceTitleY,
    gold
  );

  const balanceOld = equation(
    "t + u = 1",
    balanceOldY,
    gold,
    60
  );

  await play(...add(balanceTitle, balanceOld));

  await until(S(26));

  const balanceArrow = arrow(
    pt(0, balanceArrowTop),
    pt(0, balanceArrowBottom),
    C.muted,
    3.5
  );

  const balanceNew = coloredEquation(
    [
      ["u", blue],
      ["+", C.ink],
      ["p", blue],
      ["−", gold],
      ["q", orange],
      ["= 1", C.ink]
    ],
    balanceNewY,
    60
  );

  await play(
    ...add(balanceArrow, balanceNew.mob),
    indicate(balanceOld, gold)
  );

  await until(S(27));

  const minusPosition = balanceNew.positions[3];

  const minusBox = outline(
    minusPosition.center,
    minusPosition.width + 0.22,
    Math.max(0.56, minusPosition.height + 0.22),
    gold
  );

  let balanceNote = note(
    "Does this make q negative?",
    balanceNoteY,
    gold,
    30
  );

  await play(...add(minusBox, balanceNote));

  await until(S(28));

  balanceNote = await replace(
    balanceNote,
    equation("q ≥ 0", balanceNoteY, orange, 42, 0.61)
  );

  await pulse([balanceNote, orange]);

  // ------------------------------------------------------------
  // Loss meter: three units of permitted loss.
  // ------------------------------------------------------------

  const lossW = P ? FW - 1.5 : 9.0;
  const lossLeft = -lossW / 2;
  const lossUnit = lossW / 3;
  const lossY = P ? 1.05 : 0.38;
  const lossH = P ? 1.05 : 0.8;

  const lx = n => lossLeft + n * lossUnit;

  function lossCells(used) {
    return group(
      ...[0, 1, 2].map(i => {
        const filled = i < used;

        const r = new M.RoundedRectangle({
          width: lossUnit - 0.10,
          height: lossH,
          cornerRadius: 0.11,
          color: filled ? blue : violet,
          strokeWidth: filled ? 2.4 : 1.8
        });

        r.setFill(
          filled ? blue : C.card,
          filled ? 0.8 : 0.25
        );

        r.moveTo(pt(lx(i + 0.5), lossY));
        return r;
      })
    );
  }

  function neutralLossCells() {
    return group(
      ...[0, 1, 2].map(i => {
        const r = new M.RoundedRectangle({
          width: lossUnit - 0.10,
          height: lossH,
          cornerRadius: 0.11,
          color: blue,
          strokeWidth: 2
        });

        r.setFill(C.card, 0.45);
        r.moveTo(pt(lx(i + 0.5), lossY));

        return r;
      })
    );
  }

  const lossTicks = group(
    ...[0, 1, 2, 3].map(v =>
      label(
        String(v),
        24,
        C.ink,
        pt(lx(v), lossY - lossH / 2 - 0.33),
        0.45,
        0.35,
        true
      )
    )
  );

  function bracket(x1, x2, y, color) {
    return group(
      line(pt(x1, y), pt(x2, y), color, 2.5),
      line(pt(x1, y), pt(x1, y - 0.12), color, 2.5),
      line(pt(x2, y), pt(x2, y - 0.12), color, 2.5)
    );
  }

  function lossSplit(used) {
    const y = lossY + lossH / 2 + 0.29;
    const objects = [];

    if (used > 0) {
      objects.push(
        bracket(lx(0) + 0.08, lx(used) - 0.08, y, blue),
        label(
          "u  used",
          24,
          blue,
          pt((lx(0) + lx(used)) / 2, y + 0.31),
          used * lossUnit - 0.15,
          0.37
        )
      );
    }

    if (used < 3) {
      objects.push(
        bracket(lx(used) + 0.08, lx(3) - 0.08, y, violet),
        label(
          "s  unused",
          24,
          violet,
          pt((lx(used) + lx(3)) / 2, y + 0.31),
          (3 - used) * lossUnit - 0.15,
          0.37
        )
      );
    }

    return group(...objects);
  }

  // ------------------------------------------------------------
  // 29–35: Convert the loss limit to an equation using slack.
  // ------------------------------------------------------------

  await until(S(29));
  await clearAll();

  const lossTitle = heading(
    "LOSS LIMIT",
    P ? 4.0 : 2.2,
    blue
  );

  let lossFormula = equation(
    "u ≤ 3",
    P ? -1.12 : -1.08,
    blue,
    56
  );

  const lossMeter = neutralLossCells();

  await play(
    ...add(lossTitle, lossMeter, lossTicks, lossFormula)
  );

  await until(S(30));

  let lossNote = note(
    "We need the unused part.",
    P ? -2.82 : -2.24,
    C.ink,
    29
  );

  await play(...add(lossNote));

  await until(S(31));

  let split = lossSplit(1);

  await play(
    slide(lossMeter, lossCells(1)),
    ...add(split)
  );

  lossNote = await replace(
    lossNote,
    note(
      "s = unused loss",
      P ? -2.82 : -2.24,
      violet,
      32
    )
  );

  await until(S(32));

  const lossEquation = coloredEquation(
    [
      ["u", blue],
      ["+", C.ink],
      ["s", violet],
      ["= 3", C.ink]
    ],
    P ? -1.12 : -1.08,
    57
  );

  lossFormula = await replace(
    lossFormula,
    lossEquation.mob
  );

  await until(S(33));

  lossNote = await replace(
    lossNote,
    equation(
      "1 + 2 = 3",
      P ? -2.82 : -2.24,
      C.ink,
      43,
      0.62
    )
  );

  await until(S(34));

  const fullSplit = lossSplit(3);

  lossNote = await replace(
    lossNote,
    equation(
      "u = 3,  s = ?",
      P ? -2.82 : -2.24,
      gold,
      42,
      0.62
    ),
    slide(lossMeter, lossCells(3)),
    ...drop(split),
    ...add(fullSplit)
  );

  split = fullSplit;

  await until(S(35));

  lossNote = await replace(
    lossNote,
    equation(
      "3 + 0 = 3",
      P ? -2.82 : -2.24,
      violet,
      44,
      0.65
    )
  );

  await pulse([lossMeter, blue]);

  // ------------------------------------------------------------
  // 36–38: Rewrite the score and distribute the minus sign.
  // ------------------------------------------------------------

  const scoreTitleY = P ? 4.0 : 2.23;
  const scoreOldY = P ? 2.6 : 1.38;
  const scoreMiddleY = P ? 0.2 : -0.16;
  const scoreFinalY = P ? -2.65 : -1.92;

  await until(S(36));
  await clearAll();

  const scoreTitle = heading(
    "STORE SCORE",
    scoreTitleY,
    gold
  );

  const scoreOld = equation(
    "score = u − t",
    scoreOldY,
    gold,
    56
  );

  await play(...add(scoreTitle, scoreOld));

  await until(S(37));

  const scoreArrow1 = arrow(
    pt(0, P ? 1.7 : 0.82),
    pt(0, P ? 1.0 : 0.40),
    C.muted,
    3
  );

  const scoreMiddle = coloredEquation(
    [
      ["u", blue],
      ["−", gold],
      ["(", C.ink],
      ["p", blue],
      ["−", gold],
      ["q", orange],
      [")", C.ink]
    ],
    scoreMiddleY,
    59
  );

  await play(
    ...add(scoreArrow1, scoreMiddle.mob)
  );

  await until(S(38));

  const scoreArrow2 = arrow(
    pt(0, P ? -0.75 : -0.78),
    pt(0, P ? -1.65 : -1.24),
    gold,
    3
  );

  const scoreFinal = coloredEquation(
    [
      ["u", blue],
      ["−", gold],
      ["p", blue],
      ["+", gold],
      ["q", orange]
    ],
    scoreFinalY,
    62
  );

  await play(
    ...add(scoreArrow2, scoreFinal.mob)
  );

  await pulse([scoreFinal.mob, gold]);

  // ------------------------------------------------------------
  // 39–45: Full model, nonnegative variables and a basis.
  // ------------------------------------------------------------

  const modelTitleY = P ? 4.4 : 2.38;
  const modelScoreY = P ? 3.12 : 1.64;
  const modelBalanceY = P ? 1.92 : 0.83;
  const modelLossY = P ? 0.72 : 0.02;

  const BY = P ? -1.03 : -1.03;
  const nonnegativeY = BY - (P ? 0.87 : 0.68);
  const statusY = BY - (P ? 1.62 : 1.22);
  const footerY = P ? -3.85 : -2.87;

  const bx = P
    ? [-2.55, -0.85, 0.85, 2.55]
    : [-3.75, -1.25, 1.25, 3.75];

  const names = ["u", "p", "q", "s"];
  const cols = [blue, blue, orange, violet];

  const badgeRadius = P ? 0.49 : 0.42;

  const badges = names.map((s, i) => {
    const c = new M.Circle({
      radius: badgeRadius,
      color: cols[i],
      strokeWidth: 3
    });

    c.setFill(C.card, 0.95);
    c.moveTo(pt(bx[i], BY));

    return group(
      c,
      label(
        s,
        37,
        cols[i],
        pt(bx[i], BY),
        0.58,
        0.53,
        true
      )
    );
  });

  const nonnegative = names.map((s, i) =>
    label(
      "≥ 0",
      25,
      cols[i],
      pt(bx[i], nonnegativeY),
      1.25,
      0.35,
      true
    )
  );

  await until(S(39));
  await clearAll();

  const modelTitle = heading(
    "FULL MODEL",
    modelTitleY,
    gold
  );

  const modelScore = equation(
    "maximize  u − p + q",
    modelScoreY,
    gold,
    44,
    0.72
  );

  const modelBalance = coloredEquation(
    [
      ["u", blue],
      ["+", C.ink],
      ["p", blue],
      ["−", C.ink],
      ["q", orange],
      ["= 1", C.ink]
    ],
    modelBalanceY,
    47,
    0.65
  );

  const modelLoss = coloredEquation(
    [
      ["u", blue],
      ["+", C.ink],
      ["s", violet],
      ["= 3", C.ink]
    ],
    modelLossY,
    47,
    0.65
  );

  await play(
    ...add(
      modelTitle,
      modelScore,
      modelBalance.mob,
      modelLoss.mob,
      ...badges
    )
  );

  await until(S(40));
  await play(...add(...nonnegative));

  await until(S(41));

  const rings = [1, 3].map(i => {
    const r = new M.Circle({
      radius: badgeRadius + 0.14,
      color: gold,
      strokeWidth: 3
    });

    r.setFill(C.card, 0);
    r.moveTo(pt(bx[i], BY));
    return r;
  });

  const zeros = [0, 2].map(i =>
    label(
      "= 0",
      26,
      C.muted,
      pt(bx[i], statusY),
      1.15,
      0.37,
      true
    )
  );

  let footer = note(
    "Choose two. Set the other two to zero.",
    footerY,
    C.ink,
    25
  );

  await play(
    ...add(...rings, ...zeros, footer)
  );

  await until(S(42));

  const basic = [1, 3].map(i =>
    tag(
      "basic",
      gold,
      pt(bx[i], statusY),
      1.38
    )
  );

  const basisFooter = equation(
    "basis = { p, s }",
    footerY,
    gold,
    34,
    0.42
  );

  footer = await replace(
    footer,
    basisFooter,
    ...add(...basic)
  );

  await until(S(43));

  const recapTrade = coloredEquation(
    [
      ["t", gold],
      ["=", C.ink],
      ["p", blue],
      ["−", C.ink],
      ["q", orange]
    ],
    footerY,
    36,
    0.43
  );

  footer = await replace(
    footer,
    recapTrade.mob,
    indicate(modelLoss.mob, violet)
  );

  await until(S(44));

  await play(
    indicate(modelScore, gold, 0.95),
    ...nonnegative.map((m, i) =>
      indicate(m, cols[i], 0.95)
    )
  );

  await until(S(45));

  footer = await replace(
    footer,
    note(
      "Next: start with an allowed plan.",
      footerY,
      gold,
      25
    )
  );

  await play(
    indicate(badges[1], gold, 0.8),
    indicate(badges[3], gold, 0.8)
  );

  // Leave the stage clean for the next step.

  await until(Math.max(S(45), E(45) - 0.55));
  await clearAll();
}
