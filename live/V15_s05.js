// STEP 05
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const gold = C.amber;
  const blue = "#60a5fa";
  const orange = "#fb923c";
  const teal = "#46dbc0";
  const pt = (x, y) => [x, y, 0];
  const group = (...items) => new M.VGroup(...items);
  const line = (start, end, color, strokeWidth = 2) =>
    new M.Line({ start, end, color, strokeWidth });

  const enter = (m, runTime = 0.5) =>
    new M.FadeIn(m, { runTime });

  const exit = (m, runTime = 0.35) =>
    new M.FadeOut(m, { runTime });

  const slide = (m, target, runTime = 0.9) =>
    new M.Transform(m, target, { runTime });

  const pulse = (m, color = gold, runTime = 0.85) =>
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
    return fit(
      pill(s, color, 19),
      width,
      0.4
    ).moveTo(center);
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

  function box(width, height, color, center, opacity = 0.95) {
    const frame = new M.RoundedRectangle({
      width,
      height,
      cornerRadius: 0.14,
      color,
      strokeWidth: 1.6
    });

    frame.setFill(C.card, opacity);
    frame.moveTo(center);
    return frame;
  }

  const shown = [];

  function add(...ms) {
    ms.forEach(m => shown.push(m));
    return ms.map(m => enter(m));
  }

  function drop(...ms) {
    ms.forEach(m => {
      const i = shown.indexOf(m);
      if (i >= 0) shown.splice(i, 1);
    });
    return ms.map(m => exit(m));
  }

  // ------------------------------------------------------------
  // Readout panel and loss meter
  // ------------------------------------------------------------

  const panelX = P ? 0 : 4.55;
  const panelY = P ? -4.3 : -0.55;
  const panelW = P ? FW - 1.1 : 4.36;

  function panel(title, rows, color = gold) {
    const rowH = P ? 0.56 : 0.56;
    const height = 0.82 + rows.length * rowH;

    const frame = box(
      panelW,
      height,
      color,
      pt(panelX, panelY)
    );

    const heading = label(
      title,
      23,
      color,
      pt(panelX, panelY + height / 2 - 0.37),
      panelW - 0.5,
      0.35
    );

    const content = rows.map(([s, ink = C.ink], i) =>
      label(
        s,
        30,
        ink,
        pt(panelX, panelY + height / 2 - 0.89 - i * rowH),
        panelW - 0.48,
        0.46,
        true
      )
    );

    return group(frame, heading, ...content);
  }

  let readout = null;

  async function showPanel(title, rows, color = gold, ...animations) {
    const previous = readout;
    readout = panel(title, rows, color);

    if (previous) {
      await play(exit(previous, 0.24));
    }

    await play(enter(readout, 0.44), ...animations);
  }

  const meterX = panelX;
  const meterY = P ? -2.45 : 1.65;
  const meterW = Math.min(panelW - 0.48, 4.2);

  function lossMeter(used) {
    const gap = 0.09;
    const cellW = (meterW - 2 * gap) / 3;

    const heading = label(
      "LOSS LIMIT",
      20,
      blue,
      pt(meterX, meterY + 0.39),
      meterW,
      0.29
    );

    const cells = [0, 1, 2].map(i => {
      const filled = i < used;
      const color = filled ? blue : C.violet;

      const cell = new M.RoundedRectangle({
        width: cellW,
        height: 0.31,
        cornerRadius: 0.07,
        color,
        strokeWidth: 1.6
      });

      cell.setFill(
        filled ? blue : C.card,
        filled ? 0.88 : 0.5
      );

      cell.moveTo(
        pt(
          meterX + (i - 1) * (cellW + gap),
          meterY
        )
      );

      return cell;
    });

    const caption = label(
      `${used} used   ·   ${3 - used} unused`,
      22,
      used === 3 ? blue : C.ink,
      pt(meterX, meterY - 0.35),
      meterW,
      0.32,
      true
    );

    return group(heading, ...cells, caption);
  }

  let meter = null;

  // ------------------------------------------------------------
  // Store graph: loss u across, trade t up
  // ------------------------------------------------------------

  const ox = P ? -2.7 : -5.3;
  const dx = P ? 1.55 : 1.7;
  const oy = P ? 1.65 : 0.4;
  const dy = P ? 1.12 : 1.0;

  const g = (u, t) =>
    pt(ox + u * dx, oy + t * dy);

  const numS = v =>
    v === 0 ? "0" : v > 0 ? "+" + v : "−" + (-v);

  const TB = -2.4;
  const TT = 1.4;
  const UR = 3.5;

  const grid = group(
    ...[1, 2, 3].map(u =>
      line(g(u, TB), g(u, TT), C.grid, 1.1)
    ),
    ...[-2, -1, 1].map(t =>
      line(g(0, t), g(UR, t), C.grid, 1.1)
    )
  );

  const axes = group(
    arrow(g(0, TB), g(UR, TB), blue, 3),
    arrow(g(0, TB), g(0, TT + 0.1), gold, 3),
    line(g(0, 0), g(UR - 0.1, 0), C.muted, 2.5),

    ...[0, 1, 2, 3].map(u =>
      label(
        String(u),
        22,
        blue,
        pt(g(u, TB)[0], g(u, TB)[1] - 0.3),
        0.4,
        0.32,
        true
      )
    ),

    ...[-2, -1, 0, 1].map(t =>
      label(
        numS(t),
        22,
        gold,
        pt(ox - 0.38, g(0, t)[1]),
        0.55,
        0.32,
        true
      )
    ),

    label(
      "no trade",
      20,
      C.muted,
      pt(g(3.05, 0)[0], g(0, 0)[1] + 0.25),
      1.2,
      0.32
    ),

    label(
      "u  stock loss (units)",
      22,
      blue,
      pt(g(1.6, TB)[0], g(0, TB)[1] - 0.68),
      4.2,
      0.36
    ),

    label(
      "t  trade (units)",
      22,
      gold,
      pt(ox + 1.6, g(0, TT)[1] + 0.42),
      2.8,
      0.36
    )
  );

  const soft = line(g(0, 1), g(3, -2), teal, 14);
  soft.setStrokeOpacity(0.22);

  const balance = group(
    soft,
    line(g(0, 1), g(3, -2), teal, 4)
  );

  const balTag = tag(
    "t = 1 − u",
    teal,
    g(1.85, 0.67),
    1.85
  );

  const limit = new M.DashedLine({
    start: g(3, TB),
    end: g(3, TT),
    color: C.pink
  });

  const limTag = tag(
    "u ≤ 3",
    C.pink,
    pt(g(3, TT)[0], g(3, TT)[1] - 0.04),
    1.2
  );

  const graph = [
    grid,
    axes,
    balance,
    balTag,
    limit,
    limTag
  ];

  const at = (u, t) => dot(g(u, t), C.ink, 0.12);

  const infoAt = s =>
    tag(s, gold, g(0.95, -1.65), 2.65);

  let marker = null;
  let info = null;

  async function setInfo(s) {
    const previous = info;
    info = infoAt(s);

    await play(
      ...(previous ? drop(previous) : []),
      ...add(info)
    );
  }

  async function clearAll() {
    const animations = shown.splice(0).map(m => exit(m, 0.48));

    if (readout) {
      animations.push(exit(readout, 0.48));
      readout = null;
    }

    if (animations.length) await play(...animations);
  }

  // ------------------------------------------------------------
  // 0–7: complete the last move and check both constraints
  // ------------------------------------------------------------

  // 0: One unused loss unit remains.
  await until(S(0));

  marker = at(2, -1);
  info = infoAt("(2, −1)  score 3");
  meter = lossMeter(2);

  await play(...add(...graph, marker, info, meter));

  await showPanel(
    "One unit remains",
    [
      ["u = 2", blue],
      ["s = 1", C.violet],
      ["2 + 1 = 3", C.ink]
    ],
    blue
  );

  // 1: Increase u from two to three.
  await until(S(1));

  await showPanel(
    "Last loss unit",
    [
      ["u : 2 → 3", blue],
      ["s : 1 → 0", C.violet]
    ],
    blue,
    pulse(meter, blue)
  );

  // 2: Increase q to maintain the balance.
  await until(S(2));

  await showPanel(
    "Keep the balance",
    [
      ["u : 2 → 3", blue],
      ["q : 1 → 2", orange],
      ["p = 0", C.ink]
    ],
    teal
  );

  const oldMeter = meter;
  meter = lossMeter(3);

  const oldInfo = info;
  info = null;

  await play(
    slide(marker, at(3, -2), 1.15),
    ...drop(oldMeter, oldInfo),
    ...add(meter)
  );

  await setInfo("(3, −2)");

  // 3: Read the final working variables.
  await until(S(3));

  await showPanel(
    "Final point",
    [
      ["u = 3", blue],
      ["p = 0", blue],
      ["q = 2", orange]
    ],
    gold,
    pulse(marker, gold)
  );

  // 4: First check the balance.
  await until(S(4));

  await showPanel(
    "Check 1 · Balance",
    [
      ["u + p − q = 1", teal],
      ["3 + 0 − 2 = ?", C.ink]
    ],
    teal,
    pulse(balance, teal)
  );

  // 5: The balance holds.
  await until(S(5));

  await showPanel(
    "Balance holds",
    [
      ["3 + 0 − 2", C.ink],
      ["= 1  ✓", C.green]
    ],
    C.green
  );

  // 6: Check the loss limit.
  await until(S(6));

  await showPanel(
    "Check 2 · Loss limit",
    [
      ["u + s = 3", blue],
      ["3 + 0 = 3  ✓", C.green]
    ],
    C.green,
    pulse(limTag, C.pink)
  );

  // 7: The loss meter is full.
  await until(S(7));

  await play(
    pulse(meter, blue, 1.0),
    pulse(readout, C.green, 0.9)
  );

  // ------------------------------------------------------------
  // 8–16: recover the original signed variables
  // ------------------------------------------------------------

  // 8: The answer is still in working variables.
  await until(S(8));

  await showPanel(
    "Working variables",
    [
      ["u = 3", blue],
      ["p = 0", blue],
      ["q = 2", orange]
    ],
    gold
  );

  // 9: The store uses d and t.
  await until(S(9));

  await showPanel(
    "Original variables",
    [
      ["d  stock change", blue],
      ["t  trade", gold]
    ],
    teal
  );

  // 10: Recover d using d = −u.
  await until(S(10));

  await showPanel(
    "Recover stock change",
    [
      ["d = −u", blue],
      ["u = 3", C.ink]
    ],
    blue
  );

  // 11: d = −3.
  await until(S(11));

  await showPanel(
    "Stock change",
    [
      ["d = −3", blue],
      ["Lose 3 stock units", C.ink]
    ],
    blue,
    pulse(meter, blue)
  );

  // 12: Recover trade t.
  await until(S(12));

  await showPanel(
    "Recover trade",
    [
      ["t = p − q", gold],
      ["= 0 − 2", C.ink],
      ["= −2", orange]
    ],
    gold
  );

  // 13: The negative trade means selling.
  await until(S(13));

  await showPanel(
    "Negative means selling",
    [
      ["t = −2", orange],
      ["Sell 2 stock units", C.ink]
    ],
    orange,
    pulse(marker, orange)
  );

  // 14: Check the original balance.
  await until(S(14));

  await showPanel(
    "Original balance",
    [
      ["t − d = 1", teal],
      ["−2 − (−3)", C.ink]
    ],
    teal
  );

  // 15: Subtracting a negative means adding.
  await until(S(15));

  await showPanel(
    "Subtract a negative",
    [
      ["−2 − (−3)", C.ink],
      ["= −2 + 3", gold],
      ["= 1", C.green]
    ],
    teal
  );

  // 16: The original balance holds.
  await until(S(16));

  await showPanel(
    "Original rule holds",
    [
      ["d = −3", blue],
      ["t = −2", orange],
      ["t − d = 1  ✓", C.green]
    ],
    C.green
  );

  // ------------------------------------------------------------
  // Large centered calculation card
  // ------------------------------------------------------------

  let bigNow = null;

  function bigGroup(title, rows, color = gold) {
    const width = P ? FW - 1.1 : FW - 3.2;
    const height = P ? 8.0 : 4.65;
    const centerY = P ? -0.05 : -0.12;

    const frame = box(
      width,
      height,
      color,
      pt(0, centerY),
      0.9
    );

    const titleY = centerY + height / 2 - (P ? 0.75 : 0.52);

    const heading = label(
      title,
      29,
      color,
      pt(0, titleY),
      width - 0.85,
      0.46
    );

    const rule = line(
      pt(-width / 2 + 0.55, titleY - 0.44),
      pt(width / 2 - 0.55, titleY - 0.44),
      C.grid,
      1.5
    );

    const n = rows.length;
    const gap = P ? 1.4 : 0.82;
    const bodyY = centerY - (P ? 0.25 : 0.3);

    const content = rows.map(
      ([s, ink = C.ink, size = 54], i) =>
        label(
          s,
          size,
          ink,
          pt(0, bodyY + ((n - 1) / 2 - i) * gap),
          width - 0.9,
          Math.min(P ? 1.12 : 0.68, size / 54 * 0.92),
          true
        )
    );

    return group(frame, heading, rule, ...content);
  }

  async function big(title, rows, color = gold) {
    const previous = bigNow;
    bigNow = bigGroup(title, rows, color);

    if (previous) {
      await play(exit(previous, 0.24));
    }

    await play(enter(bigNow, 0.52));
  }

  // ------------------------------------------------------------
  // 17–22: calculate and verify the final score
  // ------------------------------------------------------------

  // 17: Calculate the score in the original variables.
  await until(S(17));

  await clearAll();

  await big(
    "ORIGINAL SCORE",
    [
      ["d = −3,   t = −2", C.muted, 36],
      ["score = −d − t", gold, 58],
      ["= −(−3) − (−2)", C.ink, 54]
    ]
  );

  // 18: The opposite of negative three is positive three.
  await until(S(18));

  await big(
    "FIRST NEGATIVE SIGN",
    [
      ["−(−3) = +3", blue, 60],
      ["score = 3 − (−2)", gold, 52]
    ],
    blue
  );

  // 19: Subtracting negative two adds two.
  await until(S(19));

  await big(
    "SECOND NEGATIVE SIGN",
    [
      ["−(−2) = +2", orange, 60],
      ["score = 3 + 2", gold, 56]
    ],
    orange
  );

  // 20: The final score is five.
  await until(S(20));

  await big(
    "FINAL SCORE",
    [
      ["3 + 2", C.ink, 58],
      ["= 5", gold, 84]
    ]
  );

  // 21: Check the score in the transformed variables.
  await until(S(21));

  await big(
    "CHECK THE NEW SCORE",
    [
      ["score = u − p + q", C.ink, 49],
      ["= 3 − 0 + 2", gold, 56],
      ["= 5", C.green, 68]
    ]
  );

  // 22: Both forms agree.
  await until(S(22));

  await big(
    "BOTH FORMS AGREE",
    [
      ["−d − t = 5", gold, 52],
      ["u − p + q = 5", gold, 52],
      ["Same score  ✓", C.green, 35]
    ],
    C.green
  );

  // ------------------------------------------------------------
  // Score graph: score = 2u − 1
  // ------------------------------------------------------------

  const qx = P ? -2.7 : -5.3;
  const qdx = P ? 1.55 : 1.7;
  const qy = P ? 0.15 : -1.05;
  const qdy = P ? 0.73 : 0.52;

  const h = (u, v) =>
    pt(qx + u * qdx, qy + v * qdy);

  const VB = -1.4;
  const VT = 5.4;

  const sGrid = group(
    ...[1, 2, 3].map(u =>
      line(h(u, VB), h(u, VT), C.grid, 1.1)
    ),
    ...[-1, 1, 2, 3, 4, 5].map(v =>
      line(h(0, v), h(UR, v), C.grid, 1.1)
    )
  );

  const uTicks = [0, 1, 2, 3].map(u =>
    label(
      String(u),
      22,
      blue,
      pt(h(u, VB)[0], h(u, VB)[1] - 0.3),
      0.4,
      0.32,
      true
    )
  );

  const sAxes = group(
    arrow(h(0, VB), h(UR, VB), blue, 3),
    arrow(h(0, VB), h(0, VT + 0.1), gold, 3),
    line(h(0, 0), h(UR - 0.1, 0), C.muted, 2.5),

    ...uTicks,

    ...[-1, 0, 1, 2, 3, 4, 5].map(v =>
      label(
        numS(v),
        20,
        gold,
        pt(qx - 0.38, h(0, v)[1]),
        0.55,
        0.3,
        true
      )
    ),

    label(
      "u  stock loss (units)",
      22,
      blue,
      pt(h(1.6, VB)[0], h(0, VB)[1] - 0.68),
      4.2,
      0.36
    ),

    label(
      "score",
      22,
      gold,
      pt(qx + 0.9, h(0, VT)[1] + 0.3),
      1.6,
      0.36
    )
  );

  const sSoft = line(
    h(0, -1),
    h(3, 5),
    gold,
    14
  );

  sSoft.setStrokeOpacity(0.22);

  const sLine = group(
    sSoft,
    line(h(0, -1), h(3, 5), gold, 4)
  );

  const sTag = tag(
    "score = 2u − 1",
    gold,
    h(2.3, 0.7),
    2.65
  );

  const sDots = [0, 1, 2].map(u =>
    dot(h(u, 2 * u - 1), gold, 0.105)
  );

  const best = dot(h(3, 5), gold, 0.145);

  const bestTag = tag(
    "★  max 5",
    gold,
    pt(h(3, 5)[0] - 1.12, h(3, 5)[1]),
    1.7
  );

  const scoreLimit = new M.DashedLine({
    start: h(3, VB),
    end: h(3, VT),
    color: C.pink
  });

  const scoreLimitTag = tag(
    "u ≤ 3",
    C.pink,
    h(3.0, -0.12),
    1.1
  );

  // ------------------------------------------------------------
  // 23–29: derive the score for every allowed value of u
  // ------------------------------------------------------------

  // 23: Is five really the highest?
  await until(S(23));

  if (bigNow) {
    await play(exit(bigNow, 0.4));
    bigNow = null;
  }

  await showPanel(
    "Is 5 the highest?",
    [
      ["0 ≤ u ≤ 3", blue],
      ["Check every allowed u", C.ink]
    ],
    gold,
    ...add(sGrid, sAxes)
  );

  // 24: Express the score using u alone.
  await until(S(24));

  await showPanel(
    "Use one variable",
    [
      ["score = u − t", gold],
      ["Write t using u", C.ink]
    ],
    gold
  );

  // 25: Rearrange the balance.
  await until(S(25));

  await showPanel(
    "Rearrange the balance",
    [
      ["t + u = 1", C.ink],
      ["t = 1 − u", teal]
    ],
    teal
  );

  // 26: Substitute into the score.
  await until(S(26));

  await showPanel(
    "Substitute t",
    [
      ["score = u − t", C.ink],
      ["= u − (1 − u)", gold]
    ],
    gold
  );

  // 27: Remove brackets and simplify.
  await until(S(27));

  await showPanel(
    "Simplify",
    [
      ["u − (1 − u)", C.ink],
      ["= u − 1 + u", C.ink],
      ["= 2u − 1", gold]
    ],
    gold
  );

  // 28: Reveal the score line for all allowed u.
  await until(S(28));

  await showPanel(
    "Every allowed loss",
    [
      ["score = 2u − 1", gold],
      ["0 ≤ u ≤ 3", blue]
    ],
    gold,
    ...add(sLine, sTag)
  );

  // 29: Every additional loss unit adds two score points.
  await until(S(29));

  const riseArrow = group(
    arrow(
      h(1, 1),
      h(2, 1),
      blue,
      2.7,
      0.12
    ),
    arrow(
      h(2, 1),
      h(2, 3),
      gold,
      2.7,
      0.12
    )
  );

  const runLabel = label(
    "+1",
    20,
    blue,
    pt(
      (h(1, 1)[0] + h(2, 1)[0]) / 2,
      h(1, 1)[1] - 0.24
    ),
    0.55,
    0.28,
    true
  );

  const riseLabel = label(
    "+2",
    20,
    gold,
    pt(
      h(2, 2)[0] + 0.34,
      h(2, 2)[1]
    ),
    0.55,
    0.28,
    true
  );

  const riseGuide = group(
    riseArrow,
    runLabel,
    riseLabel
  );

  await showPanel(
    "The score always rises",
    [
      ["u increases by 1", blue],
      ["score increases by 2", gold]
    ],
    gold,
    ...add(riseGuide)
  );

  // ------------------------------------------------------------
  // 30–36: read the four points and prove the maximum
  // ------------------------------------------------------------

  // 30: Ask for the starting score without revealing it.
  await until(S(30));

  await play(...drop(riseGuide));

  await showPanel(
    "Think for a moment",
    [
      ["u = 0", blue],
      ["2 × 0 − 1 = ?", gold]
    ],
    teal
  );

  // 31: At u = 0, the score is −1.
  await until(S(31));

  await showPanel(
    "Starting score",
    [
      ["u = 0", blue],
      ["2 × 0 − 1 = −1", gold]
    ],
    gold,
    ...add(sDots[0])
  );

  // 32: At u = 1, the score is 1.
  await until(S(32));

  await showPanel(
    "After the first pivot",
    [
      ["u = 1", blue],
      ["2 × 1 − 1 = 1", gold]
    ],
    gold,
    ...add(sDots[1])
  );

  // 33: At u = 2, the score is 3.
  await until(S(33));

  await showPanel(
    "Sell one unit",
    [
      ["u = 2", blue],
      ["2 × 2 − 1 = 3", gold]
    ],
    gold,
    ...add(sDots[2])
  );

  // 34: At the loss limit, the score is 5.
  await until(S(34));

  await showPanel(
    "At the loss limit",
    [
      ["u = 3", blue],
      ["2 × 3 − 1 = 5", gold]
    ],
    gold,
    ...add(scoreLimit, scoreLimitTag)
  );

  await play(...add(best));

  // 35: An increasing line has its maximum at the right end.
  await until(S(35));

  await showPanel(
    "Why this is the maximum",
    [
      ["The score rises", gold],
      ["u cannot exceed 3", blue],
      ["Highest at the right end", C.ink]
    ],
    gold,
    pulse(sLine, gold, 1.0)
  );

  await play(...add(bestTag));

  // 36: State the maximum again.
  await until(S(36));

  await showPanel(
    "MAXIMUM",
    [
      ["u = 3", blue],
      ["score = 5", gold]
    ],
    gold,
    pulse(best, gold, 1.0)
  );

  // ------------------------------------------------------------
  // 37–38: independent simplex proof
  // ------------------------------------------------------------

  // 37: The score in terms of the final basis.
  await until(S(37));

  await showPanel(
    "Simplex proof",
    [
      ["Final basis: u, q", teal],
      ["score = 5 − 2s", gold]
    ],
    teal
  );

  // 38: Nonnegative slack proves the upper bound.
  await until(S(38));

  await showPanel(
    "The score cannot exceed 5",
    [
      ["score = 5 − 2s", gold],
      ["s ≥ 0", C.violet],
      ["score ≤ 5  ✓", C.green]
    ],
    C.green,
    pulse(bestTag, gold)
  );

  // ------------------------------------------------------------
  // 39–40: recap and transition
  // ------------------------------------------------------------

  // 39: Recover, check, prove.
  await until(S(39));

  await showPanel(
    "Remember these three steps",
    [
      ["Recover: d = −3, t = −2", blue],
      ["Check the rules  ✓", C.green],
      ["Prove: maximum = 5", gold]
    ],
    teal
  );

  // 40: Lead into the next setting.
  await until(S(40));

  await showPanel(
    "STORE · FINAL ANSWER",
    [
      ["Lose 3 stock units", blue],
      ["Sell 2 stock units", orange],
      ["Maximum score = 5", gold]
    ],
    gold,
    pulse(best, gold, 0.9)
  );

  await until(Math.max(S(40), E(40) - 0.6));

  await clearAll();
}
