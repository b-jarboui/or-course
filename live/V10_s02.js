// STEP 02
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const { cyan, pink, violet, amber, ink, muted, grid } = C;
  const blue = "#60a5fa", green = "#86efac", teal = "#46e2be";
  const red = "#ff6b6b", PANEL = "#111a30";

  const pt = (x, y, z = 0) => [x, y, z];
  const group = (...o) => new M.VGroup(...o);
  const live = new Set();

  const enter = (o, runTime = 0.6) => {
    live.add(o);
    return new M.FadeIn(o, { runTime });
  };

  const exit = (o, runTime = 0.4) => {
    live.delete(o);
    return new M.FadeOut(o, { runTime });
  };

  const draw = (o, runTime = 0.65) => {
    live.add(o);
    return new M.Create(o, { runTime });
  };

  const indicate = (o, color = amber, scaleFactor = 1.05, runTime = 0.85) =>
    new M.Indicate(o, { color, scaleFactor, runTime });

  const line = (start, end, color, strokeWidth = 2) =>
    new M.Line({ start, end, color, strokeWidth });

  function label(value, position, size, color, width, height = 0.5, mono = false) {
    const text = T(value, size, color, mono, true);
    text.scale(Math.min(
      1,
      width / text.getWidth(),
      height / text.getHeight()
    ));
    return text.moveTo(position);
  }

  function tag(value, position, color, width, size = P ? 23 : 21) {
    const object = pill(value, color, size);
    object.scale(Math.min(
      1,
      width / object.getWidth(),
      0.54 / object.getHeight()
    ));
    return object.moveTo(position);
  }

  function glow(position, color, radius = 0.1) {
    const halo = new M.Dot({
      point: position,
      radius: radius * 2.2,
      color
    });

    halo.setFill(color, 0.22);
    halo.setStrokeOpacity(0);

    return group(
      halo,
      new M.Dot({ point: position, radius, color })
    );
  }

  function box(w, h, x, y, fill, {
    color = fill,
    strokeWidth = 0,
    opacity = 1,
    radius = 0.12
  } = {}) {
    const s = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth
    });

    s.setFill(fill, opacity);
    return s.moveTo(pt(x, y));
  }

  let note = null;
  let readout = null;

  const FOOT = P ? -4.93 : -2.55;

  async function say(value, color = ink, extra = []) {
    const animations = [];

    if (note) animations.push(exit(note, 0.25));

    note = value
      ? tag(value, pt(0, FOOT), color, FW - 0.8, P ? 25 : 23)
      : null;

    if (note) animations.push(enter(note, 0.5));

    animations.push(...extra);

    if (animations.length) await play(...animations);
  }

  const RX = P ? 0 : 4.92;
  const RYo = P ? -5.0 : 0.10;
  const RW = P ? 7.0 : 3.80;

  async function explain(head, detail, color, extra = []) {
    const animations = [];

    if (readout) animations.push(exit(readout, 0.25));

    readout = group(
      label(head, pt(RX, RYo + 0.28), 37, color, RW, 0.62),
      label(detail, pt(RX, RYo - 0.32), 25, ink, RW, 0.43)
    );

    animations.push(enter(readout, 0.5), ...extra);
    await play(...animations);
  }

  async function clear(runTime = 0.45) {
    const animations = [...live].map(
      o => new M.FadeOut(o, { runTime })
    );

    live.clear();
    note = null;
    readout = null;

    if (animations.length) await play(...animations);
  }

  const LAST = 36;

  async function finish() {
    await until(Math.max(S(LAST), E(LAST) - 0.6));
    await clear(0.55);
  }

  // --------------------------------------------------
  // Equation helpers
  // --------------------------------------------------

  const VC = {
    x: cyan,
    y: pink,
    s1: blue,
    s2: amber,
    s3: violet
  };

  const cwCache = {};

  const cw = size => cwCache[size] ??= (
    T("0".repeat(20), size, ink, true, true).getWidth()
    - T("0".repeat(10), size, ink, true, true).getWidth()
  ) / 10;

  function eqn(str, center, size = 44, maxW = 6) {
    const words = str.split(" ");
    const n = str.length;
    const w = cw(size);

    let k = 0;

    const parts = words.map(s => {
      const color = VC[s] || (
        s.startsWith("−") && s.length > 1
          ? red
          : /^[0-9]/.test(s) ? ink : muted
      );

      const t = T(s, size, color, true, true);

      t.moveTo(pt(
        center[0] + (k + s.length / 2 - n / 2) * w,
        center[1]
      ));

      k += s.length + 1;
      return t;
    });

    const g = group(...parts);

    if (n * w > maxW) {
      g.scale(maxW / (n * w));
      g.moveTo(pt(center[0], center[1]));
    }

    return g;
  }

  // --------------------------------------------------
  // Unused-capacity meters
  // --------------------------------------------------

  const MX = P ? [-2.5, 0, 2.5] : [2.0, 3.75, 5.5];
  const MB = P ? -3.55 : -1.65;
  const MH = P ? 3.6 : 3.05;
  const MW = P ? 1.25 : 1.0;

  function fillOf(m, v) {
    const h = Math.max(
      0.04,
      (MH - 0.12) * Math.max(0, v) / m.cap
    );

    const r = new M.Rectangle({
      width: MW - 0.16,
      height: h,
      color: m.color,
      strokeWidth: 0
    });

    r.setFill(m.color, v > 0 ? 0.7 : 0.25);
    return r.moveTo(pt(m.cx, MB + 0.06 + h / 2));
  }

  function meter(k, cap, color, word, name) {
    const cx = MX[k];
    const m = { cx, cap, color, name };

    m.frame = box(
      MW, MH, cx, MB + MH / 2, PANEL,
      { color, strokeWidth: 2.5, radius: 0.14 }
    );

    m.fill = fillOf(m, 0);

    const ticks = [];

    for (let j = 1; j < cap; j++) {
      const y = MB + 0.06 + (MH - 0.12) * j / cap;

      ticks.push(line(
        pt(cx - MW / 2 + 0.08, y),
        pt(cx + MW / 2 - 0.08, y),
        "#415173",
        1.6
      ));
    }

    m.ticks = group(...ticks);

    m.word = label(
      word,
      pt(cx, MB + MH + 0.3),
      22,
      color,
      P ? 2.3 : 1.65,
      0.42
    );

    m.val = label(
      `${name} = ?`,
      pt(cx, MB - 0.34),
      30,
      color,
      P ? 2.2 : 1.6,
      0.48,
      true
    );

    return m;
  }

  const meterIn = m => [
    enter(m.frame),
    enter(m.fill),
    enter(m.ticks),
    enter(m.word),
    enter(m.val)
  ];

  function setMeter(m, v) {
    const old = m.val;

    m.val = label(
      `${m.name} = ${v}`,
      pt(m.cx, MB - 0.34),
      30,
      m.color,
      P ? 2.2 : 1.6,
      0.48,
      true
    );

    return [
      new M.Transform(m.fill, fillOf(m, v), { runTime: 0.8 }),
      exit(old, 0.3),
      enter(m.val, 0.5)
    ];
  }

  const meters = [
    meter(0, 4, blue, "standard dough", "s1"),
    meter(1, 3, amber, "rich dough", "s2"),
    meter(2, 5, violet, "mixer space", "s3")
  ];

  // --------------------------------------------------
  // Equation layout and basis badges
  // --------------------------------------------------

  const EX = P ? 0 : -3.4;
  const EW = P ? 6.8 : 6.0;
  const RY = P ? [3.10, 2.15, 1.20] : [0.85, -0.30, -1.45];

  const badgeY = P ? 4.05 : 1.85;
  const basisY = P ? 4.92 : 2.52;

  const bx = tag(
    "x = 0",
    pt(EX - 1.30, badgeY),
    cyan,
    2.15,
    P ? 27 : 25
  );

  const by = tag(
    "y = 0",
    pt(EX + 1.30, badgeY),
    pink,
    2.15,
    P ? 27 : 25
  );

  const nonbasic = tag(
    "NONBASIC: x, y",
    pt(EX, basisY),
    muted,
    EW,
    P ? 27 : 24
  );

  const basic = tag(
    "BASIC: s1, s2, s3",
    pt(EX, basisY),
    amber,
    EW,
    P ? 27 : 24
  );

  let rows = [
    "x + s1 = 4",
    "y + s2 = 3",
    "x + y + s3 = 5"
  ].map((s, k) => eqn(s, pt(EX, RY[k]), 44, EW));

  async function setRow(k, s, extra = []) {
    const next = eqn(s, pt(EX, RY[k]), 44, EW);
    const old = rows[k];

    if (live.has(old)) {
      await play(exit(old, 0.25));
    }

    rows[k] = next;
    await play(enter(next, 0.5), ...extra);
  }

  // --------------------------------------------------
  // Opening picture: the empty bakery mixer
  // --------------------------------------------------

  const mw = P ? 6.8 : 9.5;
  const mh = P ? 5.0 : 2.85;
  const gap = P ? 1.18 : 1.70;
  const mixerY = P ? -0.25 : -0.25;

  const mixer = group(
    box(mw, mh, 0, mixerY, violet, {
      color: violet,
      strokeWidth: 3,
      opacity: 0.12,
      radius: 0.22
    }),

    ...[0, 1, 2, 3, 4].map(k =>
      box(
        P ? 0.92 : 1.38,
        P ? 3.2 : 1.85,
        (k - 2) * gap,
        mixerY,
        C.bg,
        {
          color: muted,
          strokeWidth: 2,
          radius: 0.09
        }
      )
    )
  );

  const mixerTitle = label(
    "EMPTY MIXER",
    pt(0, P ? 4.05 : 2.48),
    P ? 42 : 36,
    violet,
    mw,
    0.65
  );

  const zeroStandard = tag(
    "Standard trays: 0",
    pt(P ? -1.72 : -2.25, P ? 3.15 : 1.83),
    cyan,
    P ? 3.25 : 4.1,
    P ? 27 : 25
  );

  const zeroRich = tag(
    "Rich trays: 0",
    pt(P ? 1.72 : 2.25, P ? 3.15 : 1.83),
    pink,
    P ? 3.25 : 4.1,
    P ? 27 : 25
  );

  const mixerCaption = label(
    "All five spaces are empty",
    pt(0, P ? -3.35 : -2.18),
    P ? 30 : 27,
    muted,
    mw,
    0.52
  );

  // 0: Look at the empty mixer.
  await until(S(0));
  await play(
    enter(mixer, 0.8),
    enter(mixerTitle),
    enter(zeroStandard),
    enter(zeroRich),
    enter(mixerCaption)
  );

  // 1: Making nothing is the simplest plan.
  await until(S(1));
  await play(
    indicate(zeroStandard, cyan),
    indicate(zeroRich, pink),
    indicate(mixer, violet, 1.025)
  );

  // 2: Set the two nonbasic variables to zero.
  await until(S(2));
  await clear(0.4);

  await play(
    enter(bx),
    enter(by),
    enter(nonbasic)
  );

  await say("Set the nonbasic variables to zero", muted);

  // 3: The three slacks are basic.
  await until(S(3));
  await play(
    exit(nonbasic, 0.25),
    enter(basic, 0.55),
    ...meters.flatMap(meterIn)
  );

  await say("Calculate the three unused amounts", amber);

  // 4: Solve one equation at a time.
  await until(S(4));
  await say("One equation at a time", ink);

  await play(
    indicate(meters[0].frame, blue, 1.025),
    indicate(meters[1].frame, amber, 1.025),
    indicate(meters[2].frame, violet, 1.025)
  );

  // --------------------------------------------------
  // Row 1: standard dough
  // --------------------------------------------------

  // 5: x + s1 = 4.
  await until(S(5));
  await say(null);

  await play(
    enter(rows[0], 0.65),
    indicate(meters[0].word, blue)
  );

  // 6: Substitute x = 0.
  await until(S(6));
  await play(indicate(bx, cyan));
  await setRow(0, "0 + s1 = 4");

  // 7: Therefore s1 = 4.
  await until(S(7));
  await setRow(0, "s1 = 4", setMeter(meters[0], 4));

  // 8: The blue meter is full.
  await until(S(8));
  await say(
    "4 units of standard dough are unused",
    blue,
    [
      indicate(meters[0].fill, blue, 1.025),
      indicate(meters[0].val, blue)
    ]
  );

  // 9: No standard trays means no standard dough used.
  await until(S(9));
  await play(
    indicate(bx, cyan),
    indicate(rows[0], blue)
  );

  // --------------------------------------------------
  // Row 2: rich dough
  // --------------------------------------------------

  // 10: y + s2 = 3.
  await until(S(10));
  await say(null);

  await play(
    enter(rows[1], 0.65),
    indicate(meters[1].word, amber)
  );

  // 11: y = 0, so s2 = 3.
  await until(S(11));
  await play(indicate(by, pink));
  await setRow(1, "0 + s2 = 3");
  await setRow(1, "s2 = 3", setMeter(meters[1], 3));

  // 12: The gold meter shows three unused units.
  await until(S(12));
  await say(
    "3 units of rich dough are unused",
    amber,
    [
      indicate(meters[1].fill, amber, 1.025),
      indicate(meters[1].val, amber)
    ]
  );

  // --------------------------------------------------
  // Row 3: mixer capacity
  // --------------------------------------------------

  // 13: Introduce the student's calculation.
  await until(S(13));
  await say(null);

  await play(
    enter(rows[2], 0.65),
    indicate(meters[2].word, violet)
  );

  // 14: Both variables are zero. Find s3.
  await until(S(14));
  await play(
    indicate(bx, cyan),
    indicate(by, pink)
  );

  await setRow(2, "0 + 0 + s3 = 5");
  await say("What is s3?", violet);

  // --------------------------------------------------
  // 15: YOUR TURN — seven seconds of silence
  // --------------------------------------------------

  const turnX = EX;
  const turnY = P ? 2.30 : -0.20;
  const turnW = P ? 6.7 : 6.05;
  const turnH = P ? 2.8 : 3.0;

  const turnCard = group(
    box(turnW, turnH, turnX, turnY, PANEL, {
      color: violet,
      strokeWidth: 2.2,
      radius: 0.20
    }),

    label(
      "YOUR TURN",
      pt(turnX, turnY + 1.01),
      P ? 35 : 31,
      amber,
      turnW - 0.5,
      0.48
    ),

    eqn(
      "x + y + s3 = 5",
      pt(turnX, turnY + 0.48),
      P ? 38 : 35,
      turnW - 0.65
    ),

    label(
      "x = 0       y = 0",
      pt(turnX, turnY + 0.01),
      P ? 28 : 26,
      ink,
      turnW - 0.65,
      0.38,
      true
    ),

    eqn(
      "s3 = ?",
      pt(turnX, turnY - 0.43),
      P ? 38 : 35,
      turnW - 0.65
    )
  );

  const ringCenter = pt(turnX, turnY - 0.99);
  const ringRadius = P ? 0.27 : 0.30;
  const dotCount = 7;

  const countdownDots = Array.from({ length: dotCount }, (_, j) => {
    const angle = Math.PI / 2 - j * 2 * Math.PI / dotCount;

    return new M.Dot({
      point: pt(
        ringCenter[0] + ringRadius * Math.cos(angle),
        ringCenter[1] + ringRadius * Math.sin(angle)
      ),
      radius: P ? 0.052 : 0.055,
      color: amber
    });
  });

  await until(S(15));

  const pauseStart = S(15);
  const pauseEnd = E(15);
  const pauseLength = pauseEnd - pauseStart;

  const hideForTurn = [
    ...rows.map(r => exit(r, 0.2))
  ];

  if (note) {
    hideForTurn.push(exit(note, 0.2));
    note = null;
  }

  await play(...hideForTurn);

  // The capacity meters and basis badges stay visible.
  await play(
    enter(turnCard, 0.35),
    ...countdownDots.map(d => enter(d, 0.3))
  );

  // One dot disappears for each seventh of the pause.
  // No solution is revealed during this interval.
  for (let j = 0; j < dotCount; j++) {
    const target = pauseStart
      + pauseLength * (j + 1) / dotCount
      - 0.16;

    await until(target);
    await play(exit(countdownDots[j], 0.12));
  }

  // 16: Zero plus zero is zero.
  await until(S(16));

  await play(
    exit(turnCard, 0.3),
    ...rows.map(r => enter(r, 0.45))
  );

  await say("0 + 0 = 0", ink);
  await setRow(2, "0 + s3 = 5");

  // 17: Therefore s3 = 5.
  await until(S(17));
  await say(null);
  await setRow(2, "s3 = 5", setMeter(meters[2], 5));

  // 18: All five mixer spaces remain unused.
  await until(S(18));
  await say(
    "All 5 mixer spaces are empty",
    violet,
    [
      indicate(meters[2].fill, violet, 1.025),
      indicate(meters[2].val, violet)
    ]
  );

  // --------------------------------------------------
  // Read the complete solution
  // --------------------------------------------------

  // 19: The three basic variable values.
  await until(S(19));
  await say(
    "s1 = 4,     s2 = 3,     s3 = 5",
    ink,
    [
      indicate(rows[0], blue),
      indicate(rows[1], amber),
      indicate(rows[2], violet)
    ]
  );

  const stripW = P ? 7.15 : 11.7;
  const stripH = P ? 0.72 : 0.67;
  const stripY = FOOT;

  const solutionNames = ["x", "y", "s1", "s2", "s3"];
  const solutionValues = [0, 0, 4, 3, 5];
  const solutionColors = [cyan, pink, blue, amber, violet];

  const stripParts = [
    box(stripW, stripH, 0, stripY, PANEL, {
      color: "#415173",
      strokeWidth: 1.5,
      radius: 0.12
    })
  ];

  const stripCells = [];

  for (let k = 0; k < 5; k++) {
    const cx = -stripW / 2 + stripW * (k + 0.5) / 5;

    const cell = label(
      `${solutionNames[k]} = ${solutionValues[k]}`,
      pt(cx, stripY),
      P ? 27 : 31,
      solutionColors[k],
      stripW / 5 - 0.18,
      0.46,
      true
    );

    stripCells.push(cell);
    stripParts.push(cell);

    if (k < 4) {
      const dx = -stripW / 2 + stripW * (k + 1) / 5;

      stripParts.push(line(
        pt(dx, stripY - stripH * 0.28),
        pt(dx, stripY + stripH * 0.28),
        "#415173",
        1.4
      ));
    }
  }

  const solutionStrip = group(...stripParts);

  // 20: x and y are also zero.
  await until(S(20));
  await say(null);

  await play(
    enter(solutionStrip, 0.6),
    indicate(bx, cyan),
    indicate(by, pink)
  );

  // 21: Nothing is produced; everything remains unused.
  await until(S(21));
  await play(
    indicate(meters[0].fill, blue, 1.025),
    indicate(meters[1].fill, amber, 1.025),
    indicate(meters[2].fill, violet, 1.025)
  );

  // --------------------------------------------------
  // Feasibility check
  // --------------------------------------------------

  const checkQuestion = tag(
    "CHECK: any negative value?",
    pt(EX, basisY),
    amber,
    EW,
    P ? 26 : 24
  );

  const noneNegative = tag(
    "Every value ≥ 0",
    pt(EX, basisY),
    green,
    EW,
    P ? 27 : 25
  );

  const feasible = tag(
    "FEASIBLE",
    pt(EX, basisY),
    green,
    EW,
    P ? 30 : 27
  );

  // 22: Ask whether any value is negative.
  await until(S(22));
  await play(
    exit(basic, 0.25),
    enter(checkQuestion, 0.5),
    indicate(solutionStrip, amber, 1.015)
  );

  // 23: Check zero, zero, four, three, five.
  await until(S(23));

  for (let k = 0; k < stripCells.length; k++) {
    await play(indicate(
      stripCells[k],
      green,
      1.04,
      0.40
    ));
  }

  await play(
    exit(checkQuestion, 0.25),
    enter(noneNegative, 0.5)
  );

  // 24: All three capacity rules are satisfied.
  await until(S(24));
  await play(
    exit(noneNegative, 0.25),
    enter(feasible, 0.55),
    indicate(solutionStrip, green, 1.015)
  );

  // --------------------------------------------------
  // Graph: the bakery's feasible region
  // --------------------------------------------------

  const gl = P ? -2.78 : -5.85;
  const gb = P ? -3.35 : -1.98;
  const gw = P ? 6.10 : 8.55;
  const gh = P ? 7.70 : 4.35;
  const lim = 6.3;

  const p = (x, y, z = 0) => pt(
    gl + x * gw / lim,
    gb + y * gh / lim,
    z
  );

  function axes() {
    const parts = [];

    for (let n = 1; n <= 6; n++) {
      const v = line(
        p(n, 0, -0.006),
        p(n, lim, -0.006),
        grid
      );

      v.setStrokeOpacity(0.78);

      const h = line(
        p(0, n, -0.006),
        p(lim, n, -0.006),
        grid
      );

      h.setStrokeOpacity(0.78);

      parts.push(
        v,
        h,

        line(p(n, -0.10), p(n, 0.10), cyan),

        label(
          String(n),
          pt(p(n, 0)[0], gb - 0.25),
          22,
          cyan,
          0.48,
          0.37,
          true
        ),

        line(p(-0.06, n), p(0.06, n), pink),

        label(
          String(n),
          pt(gl - 0.25, p(0, n)[1]),
          22,
          pink,
          0.40,
          0.37,
          true
        )
      );
    }

    const rich = label(
      "Rich trays, y (trays)",
      pt(0, 0),
      28,
      pink,
      gh - 0.35,
      0.55
    );

    rich.rotate(Math.PI / 2);
    rich.moveTo(pt(gl - 0.81, gb + gh / 2));

    return group(
      ...parts,

      line(p(0, 0), p(lim, 0), cyan, 3.2),
      line(p(0, 0), p(0, lim), pink, 3.2),

      label(
        "0",
        pt(gl - 0.23, gb - 0.25),
        22,
        muted,
        0.4,
        0.37,
        true
      ),

      label(
        "Standard trays, x (trays)",
        pt(gl + gw / 2, gb - 0.68),
        28,
        cyan,
        gw,
        0.50
      ),

      rich
    );
  }

  function region() {
    const r = new M.Polygon({
      vertices: [
        [0, 0],
        [4, 0],
        [4, 1],
        [2, 3],
        [0, 3]
      ].map(([x, y]) => p(x, y, -0.012)),
      color: teal,
      strokeWidth: 0
    });

    r.setFill(teal, 0.27);
    return r;
  }

  const graph = axes();
  const zone = region();

  const x4 = line(p(4, 0), p(4, lim), cyan, 3.5);

  const x4t = tag(
    "x = 4",
    p(4, 5.72),
    cyan,
    1.42
  );

  const y3 = line(p(0, 3), p(lim, 3), pink, 3.5);

  const y3t = tag(
    "y = 3",
    p(5.75, 2.55),
    pink,
    1.28
  );

  const mx = line(p(0, 5), p(5, 0), violet, 3.8);

  const mxt = tag(
    "x + y = 5",
    p(1.04, 4.79),
    violet,
    P ? 1.9 : 2.12
  );

  const origin = glow(p(0, 0, 0.02), amber, 0.11);

  const oTag = tag(
    "(0, 0)",
    p(0.93, 0.62),
    amber,
    1.20
  );

  // Highlight only the two feasible edges at the origin.
  const leftEdge = line(
    p(0, 0, -0.002),
    p(0, 3, -0.002),
    green,
    7.0
  );

  const bottomEdge = line(
    p(0, 0, -0.002),
    p(4, 0, -0.002),
    green,
    7.0
  );

  // A right-angle mark inside the feasible region.
  const cornerMark = group(
    line(p(0, 0.29), p(0.29, 0.29), green, 2.5),
    line(p(0.29, 0.29), p(0.29, 0), green, 2.5)
  );

  // 25: Move from the equations to the graph.
  await until(S(25));
  await clear(0.45);
  await play(enter(graph, 0.85));

  // 26: Standard trays across, rich trays upward.
  await until(S(26));
  await explain(
    "x across, y up",
    "Standard and rich trays",
    ink
  );

  await play(indicate(graph, muted, 1.01, 0.8));

  // 27: Reveal the three capacity boundaries.
  await until(S(27));
  await explain(
    "Three boundaries",
    "The bakery's capacity limits",
    ink
  );

  await play(
    draw(x4, 0.55),
    enter(x4t, 0.45)
  );

  await play(
    draw(y3, 0.55),
    enter(y3t, 0.45)
  );

  await play(
    draw(mx, 0.65),
    enter(mxt, 0.45)
  );

  // 28: The feasible region includes its boundaries.
  await until(S(28));
  await explain(
    "Feasible region",
    "All limits, including edges",
    teal,
    [enter(zone, 0.85)]
  );

  // 29: Introduce the point (0, 0).
  await until(S(29));
  await explain(
    "Origin",
    "The point (0, 0)",
    amber,
    [
      enter(origin, 0.65),
      enter(oTag, 0.5)
    ]
  );

  // 30: The origin belongs to the region's boundary.
  await until(S(30));
  await explain(
    "On the boundary",
    "The origin is inside the allowed set",
    amber,
    [
      indicate(origin, amber, 1.20, 0.85)
    ]
  );

  // 31: Two edges meet at the origin.
  await until(S(31));
  await explain(
    "A corner",
    "Two edges meet: x = 0, y = 0",
    green,
    [
      draw(leftEdge, 0.65),
      draw(bottomEdge, 0.65),
      enter(cornerMark, 0.55)
    ]
  );

  // 32: Fixing two variables gives this corner.
  await until(S(32));
  await explain(
    "Two fixed variables",
    "x = 0 and y = 0",
    ink,
    [
      indicate(oTag, amber, 1.08)
    ]
  );

  // 33: The two boundary lines meet at the same point.
  await until(S(33));
  await play(indicate(leftEdge, green, 1.0, 0.7));
  await play(indicate(bottomEdge, green, 1.0, 0.7));

  await play(new M.Flash(origin, {
    color: green,
    flashRadius: 0.36,
    runTime: 0.7
  }));

  // --------------------------------------------------
  // Recap and transition to the next basis
  // --------------------------------------------------

  // 34: The first basis consists of the three slacks.
  await until(S(34));
  await explain(
    "Basis: s1, s2, s3",
    "Corner: (0, 0)",
    amber,
    [
      indicate(origin, amber, 1.12)
    ]
  );

  // 35: This solution is feasible.
  await until(S(35));
  await explain(
    "FEASIBLE",
    "0, 0, 4, 3, 5 are all nonnegative",
    green,
    [
      indicate(oTag, green, 1.06)
    ]
  );

  // 36: Does every basis give an allowed corner?
  await until(S(36));
  await explain(
    "Every basis?",
    "Let us test a different choice",
    ink
  );

  await finish();
}
