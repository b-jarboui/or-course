// STEP 03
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

  const enter = (m, runTime = 0.48) =>
    new M.FadeIn(m, { runTime });

  const exit = (m, runTime = 0.3) =>
    new M.FadeOut(m, { runTime });

  const slide = (m, target, runTime = 0.85) =>
    new M.Transform(m, target, { runTime });

  const mid = i => S(i) + (E(i) - S(i)) * 0.5;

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

  function outlineDot(center, color, radius = 0.15) {
    const circle = new M.Circle({
      radius,
      color,
      strokeWidth: 2.5
    });

    circle.setFill(color, 0);
    circle.moveTo(center);
    return circle;
  }

  function pulse(m, color = gold, runTime = 0.9) {
    return new M.Indicate(m, { color, runTime });
  }

  // ------------------------------------------------------------
  // Responsive calculation panel.
  // Landscape: graph on the left, calculations on the right.
  // Portrait: graph above, calculations below.
  // ------------------------------------------------------------

  const panelX = P ? 0 : 4.48;
  const panelY = P ? -4.05 : -0.05;
  const panelW = P ? FW - 1.1 : 4.48;

  function panel(title, rows, color = gold) {
    const rowH = P ? 0.58 : 0.57;
    const h = 0.83 + rows.length * rowH;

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
      pt(panelX, panelY + h / 2 - 0.39),
      panelW - 0.85,
      0.35
    );

    const texts = rows.map(([s, ink = C.ink], i) =>
      label(
        s,
        30,
        ink,
        pt(
          panelX,
          panelY + h / 2 - 0.92 - i * rowH
        ),
        panelW - 0.88,
        0.46,
        true
      )
    );

    return {
      m: group(frame, heading, ...texts),
      heading,
      rows: texts
    };
  }

  let readout = null;

  async function showPanel(title, rows, color = gold, ...animations) {
    const previous = readout;
    const next = panel(title, rows, color);

    if (previous) {
      await play(exit(previous.m, 0.24), ...animations);
      readout = next;
      await play(enter(next.m));
    } else {
      readout = next;
      await play(enter(next.m), ...animations);
    }
  }

  async function highlightRow(index, color = gold, runTime = 0.9) {
    if (readout && readout.rows[index]) {
      await play(pulse(readout.rows[index], color, runTime));
    }
  }

  // Track every independently displayed Mobject.
  // No already-visible object is regrouped.

  const shown = [];

  function add(...ms) {
    ms.forEach(m => shown.push(m));
    return ms.map(m => enter(m, 0.5));
  }

  function drop(...ms) {
    const animations = [];

    ms.forEach(m => {
      const index = shown.indexOf(m);

      if (index >= 0) {
        shown.splice(index, 1);
        animations.push(exit(m));
      }
    });

    return animations;
  }

  async function clearAll() {
    const animations = shown.splice(0).map(m => exit(m, 0.5));

    if (readout) {
      animations.push(exit(readout.m, 0.5));
      readout = null;
    }

    if (animations.length) {
      await play(...animations);
    }
  }

  // ------------------------------------------------------------
  // Store graph: stock loss u across, trade t up.
  // Preserve the original blue/gold axes and teal balance line.
  // ------------------------------------------------------------

  const ox = P ? -2.72 : -5.45;
  const dx = P ? 1.62 : 1.82;
  const oy = P ? 2.05 : 0.46;
  const dy = P ? 1.5 : 1.12;

  const TB = -2.35;
  const TT = 1.45;
  const UR = 3.45;

  const g = (u, t) => pt(ox + u * dx, oy + t * dy);

  const numS = v =>
    v === 0 ? "0" : v > 0 ? "+" + v : "−" + (-v);

  const grid = group(
    ...[1, 2, 3].map(u =>
      line(g(u, TB), g(u, TT), C.grid, 1.1)
    ),
    ...[-2, -1, 1].map(t =>
      line(g(0, t), g(UR, t), C.grid, 1.1)
    )
  );

  const horizontalAxis = arrow(
    g(0, TB),
    g(UR, TB),
    blue,
    3
  );

  const verticalAxis = arrow(
    g(0, TB),
    g(0, TT + 0.08),
    gold,
    3
  );

  const zeroTradeLine = line(
    g(0, 0),
    g(UR - 0.08, 0),
    C.muted,
    2.5
  );

  const uTitle = label(
    "u  stock loss (units)",
    23,
    blue,
    pt(g(1.65, TB)[0], g(0, TB)[1] - 0.65),
    P ? 5.4 : 4.65,
    0.37
  );

  const tTitle = label(
    "t  trade (units)",
    23,
    gold,
    pt(g(0.95, TT)[0], g(0, TT)[1] + 0.36),
    3.1,
    0.37
  );

  const zeroLabel = label(
    "no trade",
    20,
    C.muted,
    g(2.64, 0.23),
    1.45,
    0.32
  );

  const axes = group(
    horizontalAxis,
    verticalAxis,
    zeroTradeLine,

    ...[0, 1, 2, 3].map(u =>
      label(
        String(u),
        23,
        blue,
        pt(g(u, TB)[0], g(u, TB)[1] - 0.28),
        0.42,
        0.33,
        true
      )
    ),

    ...[-2, -1, 0, 1].map(t =>
      label(
        numS(t),
        23,
        gold,
        pt(ox - 0.39, g(0, t)[1]),
        0.6,
        0.33,
        true
      )
    ),

    zeroLabel,
    uTitle,
    tTitle
  );

  const soft = line(
    g(0, 1),
    g(3, -2),
    teal,
    14
  );

  soft.setStrokeOpacity(0.22);

  const balanceLine = line(
    g(0, 1),
    g(3, -2),
    teal,
    4
  );

  const balance = group(soft, balanceLine);

  const balTag = tag(
    "t = 1 − u",
    teal,
    g(1.95, 0.87),
    2.05
  );

  const limit = new M.DashedLine({
    start: g(3, TB),
    end: g(3, TT),
    color: C.pink
  });

  const limTag = tag(
    "u ≤ 3",
    C.pink,
    g(3, TT - 0.02),
    1.25
  );

  const graph = [
    grid,
    axes,
    balance,
    balTag,
    limit,
    limTag
  ];

  // One glowing point and one compact score readout.

  let marker = null;
  let info = null;

  const at = (u, t) => dot(g(u, t), gold, 0.12);

  const infoAt = s =>
    tag(s, gold, g(0.95, -1.73), P ? 2.85 : 2.95);

  async function setInfo(s) {
    const old = info;
    info = infoAt(s);

    const animations = old ? drop(old) : [];
    animations.push(...add(info));

    await play(...animations);
  }

  async function movePoint(u, t, text, ...animations) {
    const old = info;
    info = null;

    await play(
      slide(marker, at(u, t), 1.05),
      ...(old ? drop(old) : []),
      ...animations
    );

    await setInfo(text);
  }

  // ------------------------------------------------------------
  // 0-13: Build and check the starting basic plan.
  // ------------------------------------------------------------

  await until(S(0));

  await showPanel(
    "Starting plan",
    [
      ["u + p − q = 1", C.ink],
      ["u + s = 3", C.violet]
    ],
    gold,
    ...add(...graph)
  );

  await until(S(1));

  await play(
    pulse(readout.heading, gold, 1.1)
  );

  await until(S(2));

  await showPanel(
    "Begin simply",
    [
      ["no stock loss", blue],
      ["no selling", orange]
    ],
    gold
  );

  await until(S(3));

  await showPanel(
    "Choose the zeros",
    [
      ["u = 0", blue],
      ["q = 0", orange]
    ],
    gold
  );

  await until(S(4));

  await showPanel(
    "Nonbasic variables",
    [
      ["u = 0", blue],
      ["q = 0", orange],
      ["outside the basis", C.muted]
    ],
    C.muted
  );

  await until(S(5));

  await showPanel(
    "First equation",
    [
      ["u + p − q = 1", C.ink]
    ],
    gold
  );

  await until(S(6));

  await showPanel(
    "Substitute the zeros",
    [
      ["u + p − q = 1", C.muted],
      ["0 + p − 0 = 1", C.ink]
    ],
    gold
  );

  await until(S(7));

  marker = at(0, 1);

  await showPanel(
    "Buying",
    [
      ["p = 1", C.green],
      ["buy 1 unit", C.ink]
    ],
    C.green,
    ...add(marker)
  );

  await setInfo("(0, 1)");

  await until(S(8));

  await showPanel(
    "Loss-limit equation",
    [
      ["u + s = 3", C.violet]
    ],
    C.violet
  );

  await until(S(9));

  await showPanel(
    "Unused loss",
    [
      ["0 + s = 3", C.ink],
      ["s = 3", C.violet],
      ["3 units unused", C.muted]
    ],
    C.violet
  );

  await until(S(10));

  await showPanel(
    "Starting basis",
    [
      ["Basis: { p, s }", gold],
      ["p = 1", C.green],
      ["s = 3", C.violet]
    ],
    gold
  );

  await until(S(11));

  await showPanel(
    "Starting basis",
    [
      ["p = 1 ≥ 0", C.green],
      ["s = 3 ≥ 0", C.green],
      ["allowed plan  ✓", C.green]
    ],
    C.green
  );

  await until(S(12));

  await showPanel(
    "Original values",
    [
      ["d = −u = 0", blue],
      ["t = p − q = 1", gold]
    ],
    gold,
    pulse(marker, gold, 0.9)
  );

  await until(S(13));

  await showPanel(
    "Check the balance",
    [
      ["t − d = 1", C.muted],
      ["1 − 0 = 1  ✓", C.green]
    ],
    C.green
  );

  // ------------------------------------------------------------
  // 14-18: Read the graph and calculate the initial score.
  // ------------------------------------------------------------

  await until(S(14));

  await play(
    pulse(uTitle, blue, 0.85),
    pulse(tTitle, gold, 0.85)
  );

  await until(S(15));

  await play(
    pulse(balTag, teal, 1.05)
  );

  await until(S(16));

  await play(
    pulse(marker, gold, 1.1),
    pulse(info, gold, 1.1)
  );

  await until(S(17));

  await showPanel(
    "Score",
    [
      ["u − p + q", gold]
    ],
    gold
  );

  await until(S(18));

  await showPanel(
    "Starting score",
    [
      ["0 − 1 + 0", C.ink],
      ["= −1", gold]
    ],
    gold
  );

  await setInfo("(0, 1)   score −1");

  // ------------------------------------------------------------
  // 19-26: Try increasing u while q remains zero.
  // ------------------------------------------------------------

  await until(S(19));

  const push = arrow(
    g(0.13, 0.61),
    g(0.72, 0.02),
    C.ink,
    3.2,
    0.19
  );

  await showPanel(
    "Can we improve?",
    [
      ["increase u", blue],
      ["keep q = 0", orange]
    ],
    blue,
    ...add(push)
  );

  await until(S(20));

  await showPanel(
    "While q = 0",
    [
      ["u + p − 0 = 1", C.muted],
      ["u + p = 1", C.ink]
    ],
    gold
  );

  await until(S(21));

  await showPanel(
    "Keep the balance",
    [
      ["u increases by 1", blue],
      ["p decreases by 1", C.green]
    ],
    teal
  );

  await until(S(22));

  await showPanel(
    "Both changes help",
    [
      ["score = u − p + q", gold],
      ["u increases  ↑", blue],
      ["p decreases  ↓", C.green],
      ["score increases  ↑", gold]
    ],
    gold
  );

  await until(S(23));

  await movePoint(
    0.5,
    0.5,
    "(½, ½)",
    ...drop(push)
  );

  await showPanel(
    "Try a small step",
    [
      ["u = ½", blue],
      ["p = ½", C.green]
    ],
    gold
  );

  await until(S(24));

  await showPanel(
    "Check the balance",
    [
      ["u + p = 1", C.muted],
      ["½ + ½ = 1  ✓", C.green]
    ],
    C.green
  );

  await until(S(25));

  await showPanel(
    "New score",
    [
      ["½ − ½ + 0", C.ink],
      ["= 0", gold]
    ],
    gold
  );

  await setInfo("(½, ½)   score 0");

  await until(S(26));

  await showPanel(
    "A better plan",
    [
      ["−1  →  0", gold],
      ["0 > −1  ✓", C.green]
    ],
    C.green,
    pulse(marker, gold, 0.9)
  );

  // ------------------------------------------------------------
  // 27-32: Find which basic variable reaches zero first.
  // ------------------------------------------------------------

  await until(S(27));

  await showPanel(
    "How far can we go?",
    [
      ["p ≥ 0", C.green],
      ["s ≥ 0", C.violet]
    ],
    gold
  );

  await until(S(28));

  const buyingStop = outlineDot(
    g(1, 0),
    C.green,
    0.17
  );

  const buyingLimit = new M.DashedLine({
    start: g(1, TB),
    end: g(1, TT),
    color: C.green
  });

  await showPanel(
    "Buying limit",
    [
      ["p = 1 − u", C.green],
      ["p = 0 at u = 1", C.green]
    ],
    C.green,
    ...add(buyingStop, buyingLimit)
  );

  await until(S(29));

  const slackStop = outlineDot(
    g(3, -2),
    C.violet,
    0.17
  );

  await showPanel(
    "Compare the limits",
    [
      ["p = 1 − u", C.green],
      ["p = 0 at u = 1", C.green],
      ["s = 3 − u", C.violet],
      ["s = 0 at u = 3", C.violet]
    ],
    gold,
    ...add(slackStop),
    pulse(limTag, C.violet, 0.85)
  );

  await until(S(30));

  await showPanel(
    "Which comes first?",
    [
      ["1 < 3", gold],
      ["p reaches zero first", C.green],
      ["stop at u = 1", blue]
    ],
    gold,
    pulse(buyingStop, C.green, 1.0)
  );

  await until(S(31));

  await movePoint(
    1,
    0,
    "(1, 0)",
    ...drop(buyingStop, buyingLimit, slackStop)
  );

  await showPanel(
    "Buying reaches zero",
    [
      ["u = 1", blue],
      ["p = 0", C.green],
      ["1 + 0 = 1  ✓", C.green]
    ],
    gold
  );

  await until(S(32));

  await showPanel(
    "Remaining loss",
    [
      ["u + s = 3", C.muted],
      ["1 + 2 = 3  ✓", C.green],
      ["s = 2", C.violet]
    ],
    C.violet
  );

  // ------------------------------------------------------------
  // 33-34: YOUR TURN.
  // The graph remains visible. The answer stays hidden.
  // The countdown dots disappear across the seven-second pause.
  // ------------------------------------------------------------

  await until(S(33));

  await showPanel(
    "Find the score",
    [
      ["u = 1", blue],
      ["p = 0", C.green],
      ["q = 0", orange],
      ["score = ?", gold]
    ],
    gold
  );

  await until(S(34));

  const questionH = 3.16;

  const questionFrame = new M.RoundedRectangle({
    width: panelW,
    height: questionH,
    cornerRadius: 0.2,
    color: gold,
    strokeWidth: 1.8
  });

  questionFrame.setFill(C.card, 0.98);
  questionFrame.moveTo(pt(panelX, panelY));

  const questionTitle = label(
    "YOUR TURN",
    27,
    gold,
    pt(panelX, panelY + 1.17),
    panelW - 0.7,
    0.4
  );

  const questionValues = label(
    "u = 1,  p = 0,  q = 0",
    27,
    C.ink,
    pt(panelX, panelY + 0.63),
    panelW - 0.7,
    0.43,
    true
  );

  const questionTask = label(
    "u − p + q = ?",
    33,
    gold,
    pt(panelX, panelY + 0.12),
    panelW - 0.7,
    0.47,
    true
  );

  const ringX = panelX;
  const ringY = panelY - 0.84;
  const ringRadius = 0.51;
  const dotCount = 12;

  const ringCenter = label(
    "Think",
    19,
    C.muted,
    pt(ringX, ringY),
    0.72,
    0.29
  );

  const questionCard = group(
    questionFrame,
    questionTitle,
    questionValues,
    questionTask,
    ringCenter
  );

  const countdownDots = [];

  for (let k = 0; k < dotCount; k++) {
    const angle = Math.PI / 2 - 2 * Math.PI * k / dotCount;

    const countdownDot = new M.Circle({
      radius: 0.058,
      color: gold,
      strokeWidth: 0
    });

    countdownDot.setFill(gold, 1);

    countdownDot.moveTo(
      pt(
        ringX + ringRadius * Math.cos(angle),
        ringY + ringRadius * Math.sin(angle)
      )
    );

    countdownDots.push(countdownDot);
  }

  const previousQuestion = readout;

  if (previousQuestion) {
    await play(exit(previousQuestion.m, 0.18));
  }

  readout = {
    m: questionCard,
    heading: questionTitle,
    rows: [questionValues, questionTask]
  };

  countdownDots.forEach(m => shown.push(m));

  await play(
    enter(questionCard, 0.25),
    ...countdownDots.map(m => enter(m, 0.25))
  );

  const pauseDuration = E(34) - S(34);
  const openingTime = 0.48;
  const usableTime = Math.max(0.12, pauseDuration - openingTime);
  const dotInterval = usableTime / dotCount;
  const dotFade = Math.min(0.3, dotInterval * 0.9);

  for (let k = 0; k < dotCount; k++) {
    const fadeStart =
      S(34) +
      openingTime +
      (k + 1) * dotInterval -
      dotFade;

    await until(fadeStart);

    const countdownDot = countdownDots[k];
    const index = shown.indexOf(countdownDot);

    if (index >= 0) {
      shown.splice(index, 1);
    }

    await play(exit(countdownDot, dotFade));
  }

  // ------------------------------------------------------------
  // 35-39: Reveal the answer and interpret the improvement.
  // ------------------------------------------------------------

  await until(S(35));

  await showPanel(
    "Let us check",
    [
      ["score = u − p + q", C.muted],
      ["1 − 0 + 0", C.ink],
      ["1 − 0 = 1", gold]
    ],
    gold
  );

  await until(mid(35));

  await showPanel(
    "Let us check",
    [
      ["1 − 0 = 1", C.ink],
      ["1 + 0 = 1", C.ink],
      ["score = 1", gold]
    ],
    gold
  );

  await until(S(36));

  await showPanel(
    "Improved score",
    [
      ["starting score: −1", C.muted],
      ["new score: +1", gold],
      ["−1  →  +1", C.green]
    ],
    gold
  );

  await setInfo("(1, 0)   score 1");

  await until(S(37));

  await showPanel(
    "Improvement",
    [
      ["1 − (−1) = 2", C.ink],
      ["−1  →  +1", gold],
      ["+2 points", C.green],
      ["1 unit of loss", blue]
    ],
    gold
  );

  await highlightRow(2, C.green, 0.9);

  await until(S(38));

  await showPanel(
    "Zero trade",
    [
      ["u = 1", blue],
      ["t = 0", gold],
      ["neither buy nor sell", C.muted]
    ],
    gold,
    pulse(marker, gold, 1.0),
    pulse(zeroLabel, gold, 1.0)
  );

  await until(S(39));

  await showPanel(
    "Buying has stopped",
    [
      ["p = 0", C.green],
      ["p must stay ≥ 0", C.ink],
      ["cannot go lower", C.pink]
    ],
    C.pink
  );

  // ------------------------------------------------------------
  // 40-42: Animate the first pivot.
  // p leaves the basis; u enters.
  // Separate paths prevent the moving badges from overlapping.
  // ------------------------------------------------------------

  await until(S(40));

  const pivotH = 3.2;
  const basisX = panelX - panelW * 0.245;
  const outsideX = panelX + panelW * 0.245;
  const badgeW = Math.min(1.65, panelW * 0.37);

  const badgeY = panelY + 0.04;
  const lowerBadgeY = panelY - 0.94;

  const pivotFrame = new M.RoundedRectangle({
    width: panelW,
    height: pivotH,
    cornerRadius: 0.18,
    color: gold,
    strokeWidth: 1.7
  });

  pivotFrame.setFill(C.card, 0.98);
  pivotFrame.moveTo(pt(panelX, panelY));

  const pivotTitle = label(
    "Pivot",
    27,
    gold,
    pt(panelX, panelY + 1.22),
    panelW - 0.7,
    0.39
  );

  const basisTitle = label(
    "BASIS",
    21,
    gold,
    pt(basisX, panelY + 0.75),
    panelW * 0.42,
    0.32
  );

  const outsideTitle = label(
    "NONBASIC",
    21,
    C.muted,
    pt(outsideX, panelY + 0.75),
    panelW * 0.43,
    0.32
  );

  const separator = line(
    pt(panelX, panelY + 0.5),
    pt(panelX, panelY - 1.32),
    C.grid,
    1.2
  );

  const sBadge = tag(
    "s = 2",
    C.violet,
    pt(basisX, lowerBadgeY),
    badgeW
  );

  const qBadge = tag(
    "q = 0",
    orange,
    pt(outsideX, lowerBadgeY),
    badgeW
  );

  const pBadge = tag(
    "p = 0",
    C.green,
    pt(basisX, badgeY),
    badgeW
  );

  const uBadge = tag(
    "u = 1",
    blue,
    pt(outsideX, badgeY),
    badgeW
  );

  const pivotBoard = group(
    pivotFrame,
    pivotTitle,
    basisTitle,
    outsideTitle,
    separator,
    sBadge,
    qBadge
  );

  if (readout) {
    await play(exit(readout.m, 0.25));
  }

  readout = {
    m: pivotBoard,
    heading: pivotTitle,
    rows: []
  };

  await play(
    enter(pivotBoard, 0.4),
    ...add(pBadge, uBadge)
  );

  // Lift p onto an upper path.
  // Lower u onto a separate path.

  await play(
    slide(
      pBadge,
      tag(
        "p = 0",
        C.green,
        pt(basisX, panelY + 0.31),
        badgeW
      ),
      0.35
    ),
    slide(
      uBadge,
      tag(
        "u = 1",
        blue,
        pt(outsideX, panelY - 0.39),
        badgeW
      ),
      0.35
    )
  );

  // Exchange the two columns.

  await play(
    slide(
      pBadge,
      tag(
        "p = 0",
        C.green,
        pt(outsideX, panelY + 0.31),
        badgeW
      ),
      0.85
    ),
    slide(
      uBadge,
      tag(
        "u = 1",
        blue,
        pt(basisX, panelY - 0.39),
        badgeW
      ),
      0.85
    )
  );

  // Settle both badges into their new positions.

  await play(
    slide(
      pBadge,
      tag(
        "p = 0",
        C.green,
        pt(outsideX, badgeY),
        badgeW
      ),
      0.4
    ),
    slide(
      uBadge,
      tag(
        "u = 1",
        blue,
        pt(basisX, badgeY),
        badgeW
      ),
      0.4
    )
  );

  await until(S(41));

  await play(
    pulse(uBadge, blue, 1.0)
  );

  await until(mid(41));

  await play(
    pulse(pBadge, C.green, 1.0)
  );

  await until(S(42));

  await showPanel(
    "New basis",
    [
      ["Basis: { u, s }", gold],
      ["u = 1,  s = 2", C.ink],
      ["Nonbasic: { p, q }", C.muted],
      ["p = 0,  q = 0", C.ink]
    ],
    gold,
    ...drop(pBadge, uBadge)
  );

  // ------------------------------------------------------------
  // 43-44: Calm recap and transition to the selling side.
  // ------------------------------------------------------------

  await until(S(43));

  await showPanel(
    "Remember the first pivot",
    [
      ["starting score: −1", C.muted],
      ["one pivot", teal],
      ["new score: +1", gold],
      ["improvement: +2", C.green]
    ],
    gold
  );

  await play(
    pulse(marker, gold, 0.95)
  );

  await until(S(44));

  const next = arrow(
    g(1.22, -0.43),
    g(1.87, -1.08),
    orange,
    3.2,
    0.2
  );

  await showPanel(
    "Next: selling",
    [
      ["zero trade reached", C.muted],
      ["try increasing q", orange],
      ["can the score rise?", gold]
    ],
    orange,
    ...add(next)
  );

  await until(Math.max(S(44), E(44) - 0.55));

  await clearAll();

  // Uses the supplied reference engine API.
  // Browser rendering has not been verified in this environment.
}
