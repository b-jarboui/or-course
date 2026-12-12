// STEP 05
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const { cyan, pink, violet, amber, ink, muted, grid } = C;

  const blue = "#60a5fa";
  const green = "#86efac";
  const teal = "#46e2be";
  const red = "#ff6b6b";
  const PANEL = "#111a30";

  const pt = (x, y, z = 0) => [x, y, z];
  const group = (...o) => new M.VGroup(...o);
  const live = new Set();

  const enter = (o, runTime = 0.5) => {
    live.add(o);
    return new M.FadeIn(o, { runTime });
  };

  const exit = (o, runTime = 0.3) => {
    live.delete(o);
    return new M.FadeOut(o, { runTime });
  };

  const draw = (o, runTime = 0.65) => {
    live.add(o);
    return new M.Create(o, { runTime });
  };

  const line = (start, end, color, strokeWidth = 2) =>
    new M.Line({ start, end, color, strokeWidth });

  const pulse = (o, color, scaleFactor = 1.04) =>
    new M.Indicate(o, {
      color,
      scaleFactor,
      runTime: 0.65
    });

  const at = (i, f) => S(i) + f * (E(i) - S(i));

  function label(value, position, size, color, width, height = 0.5, mono = false) {
    const text = T(value, size, color, mono, true);

    text.scale(Math.min(
      1,
      width / text.getWidth(),
      height / text.getHeight()
    ));

    return text.moveTo(position);
  }

  function tag(value, position, color, width, size = P ? 25 : 22) {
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
      new M.Dot({
        point: position,
        radius,
        color
      })
    );
  }

  function box(w, h, x, y, fill, {
    color = fill,
    strokeWidth = 0,
    opacity = 1,
    radius = 0.12
  } = {}) {
    const shape = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth
    });

    shape.setFill(fill, opacity);

    return shape.moveTo(pt(x, y));
  }

  // ------------------------------------------------------------
  // Responsive layout: graph on the left in landscape,
  // graph above the teaching panel in portrait.
  // ------------------------------------------------------------

  const RX = P ? 0 : 4.77;
  const RW = P ? 6.85 : 3.92;

  const readY = P ? -4.98 : -0.65;

  let readout = null;

  async function explain(head, detail, color = ink, extra = []) {
    if (readout) {
      await play(exit(readout, 0.20));
    }

    readout = group(
      label(
        head,
        pt(RX, readY + 0.32),
        P ? 39 : 38,
        color,
        RW - 0.10,
        0.65
      ),
      label(
        detail,
        pt(RX, readY - 0.36),
        P ? 27 : 25,
        ink,
        RW - 0.10,
        0.48
      )
    );

    await play(enter(readout, 0.38), ...extra);
  }

  async function removeReadout() {
    if (!readout) return;

    await play(exit(readout, 0.22));
    readout = null;
  }

  async function clear(runTime = 0.5) {
    const animations = [...live].map(
      o => new M.FadeOut(o, { runTime })
    );

    live.clear();
    readout = null;

    if (animations.length) {
      await play(...animations);
    }
  }

  const LAST = 43;

  async function finish() {
    await until(Math.max(S(LAST), E(LAST) - 0.6));
    await clear(0.55);
  }

  // ------------------------------------------------------------
  // The bakery graph
  // ------------------------------------------------------------

  const gl = P ? -2.78 : -5.85;
  const gb = P ? -1.90 : -2.18;
  const gw = P ? 6.10 : 8.30;
  const gh = P ? 6.70 : 4.60;
  const lim = 6.3;

  const p = (x, y, z = 0) =>
    pt(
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

      const h = line(
        p(0, n, -0.006),
        p(lim, n, -0.006),
        grid
      );

      v.setStrokeOpacity(0.78);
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
        pt(gl + gw / 2, gb - 0.70),
        28,
        cyan,
        gw,
        0.55
      ),
      rich
    );
  }

  const zone = new M.Polygon({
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

  zone.setFill(teal, 0.27);

  const graph = axes();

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
    p(5.50, 2.55),
    pink,
    1.28
  );

  const mx = line(p(0, 5), p(5, 0), violet, 3.8);

  const mxt = tag(
    "x + y = 5",
    p(1.12, 4.80),
    violet,
    P ? 1.85 : 2.12
  );

  const edge = line(
    p(0, 0, 0.015),
    p(4, 0, 0.015),
    amber,
    7
  );

  const dot = glow(p(0, 0, 0.04), amber);

  const move = (x, runTime = 0.55) =>
    new M.Transform(
      dot,
      glow(p(x, 0, 0.04), amber),
      { runTime }
    );

  const at40 = tag(
    "(4, 0)",
    p(3.05, 0.58),
    green,
    1.25
  );

  // ------------------------------------------------------------
  // Three capacity meters.
  // The mixer result is deliberately hidden during the exercise.
  // ------------------------------------------------------------

  const meterTop = P ? -3.06 : 2.15;
  const meterGap = P ? 0.56 : 0.73;

  const meterLeft = RX - RW / 2;
  const meterLabelW = P ? 2.42 : 1.42;
  const meterBarW = P ? 3.24 : 1.48;
  const meterBarH = P ? 0.30 : 0.38;

  const meterLabelX = meterLeft + meterLabelW / 2 + 0.03;
  const meterBarX = meterLeft + meterLabelW + meterBarW / 2 + 0.14;
  const meterValueX = RX + RW / 2 - (P ? 0.45 : 0.36);

  function meterFill(meter, value) {
    const innerW = meterBarW - 0.10;
    const w = Math.max(
      0.025,
      innerW * value / meter.capacity
    );

    const fill = new M.Rectangle({
      width: w,
      height: meterBarH - 0.10,
      color: meter.color,
      strokeWidth: 0
    });

    fill.setFill(
      meter.color,
      value > 0 ? 0.78 : 0
    );

    return fill.moveTo(
      pt(
        meterBarX - meterBarW / 2 + 0.05 + w / 2,
        meter.y
      )
    );
  }

  function meterValue(meter, value) {
    return label(
      value === null ? "?" : String(value),
      pt(meterValueX, meter.y),
      P ? 33 : 32,
      value === null
        ? muted
        : value === 0
          ? green
          : meter.color,
      P ? 0.70 : 0.52,
      0.42,
      true
    );
  }

  function makeMeter(name, color, capacity, index) {
    const y = meterTop - index * meterGap;

    const meter = {
      name,
      color,
      capacity,
      y,
      value: capacity,
      visible: false
    };

    meter.title = label(
      name,
      pt(meterLabelX, y),
      P ? 26 : 24,
      color,
      meterLabelW - 0.10,
      0.40
    );

    meter.frame = box(
      meterBarW,
      meterBarH,
      meterBarX,
      y,
      PANEL,
      {
        color,
        strokeWidth: 2,
        radius: 0.07
      }
    );

    meter.fill = meterFill(meter, capacity);
    meter.number = meterValue(meter, capacity);

    return meter;
  }

  const standard = makeMeter(
    "s1 · Standard",
    blue,
    4,
    0
  );

  const rich = makeMeter(
    "s2 · Rich",
    amber,
    3,
    1
  );

  const mixer = makeMeter(
    "s3 · Mixer",
    violet,
    5,
    2
  );

  const meters = [standard, rich, mixer];

  function meterObjects(meter) {
    return [
      meter.title,
      meter.frame,
      meter.fill,
      meter.number
    ].filter(Boolean);
  }

  function showMeters() {
    const animations = [];

    for (const meter of meters) {
      if (!meter.visible) {
        meter.visible = true;

        for (const object of meterObjects(meter)) {
          animations.push(enter(object, 0.42));
        }
      }
    }

    return animations;
  }

  function hideMeters() {
    const animations = [];

    for (const meter of meters) {
      if (meter.visible) {
        meter.visible = false;

        for (const object of meterObjects(meter)) {
          if (live.has(object)) {
            animations.push(exit(object, 0.25));
          }
        }
      }
    }

    return animations;
  }

  function changeMeter(meter, value) {
    const oldFill = meter.fill;
    const oldNumber = meter.number;

    meter.value = value;

    meter.fill = value === null
      ? null
      : meterFill(meter, value);

    meter.number = meterValue(meter, value);

    if (!meter.visible) {
      return [];
    }

    const animations = [];

    if (oldFill && live.has(oldFill)) {
      animations.push(exit(oldFill, 0.25));
    }

    if (live.has(oldNumber)) {
      animations.push(exit(oldNumber, 0.25));
    }

    if (meter.fill) {
      animations.push(enter(meter.fill, 0.42));
    }

    animations.push(enter(meter.number, 0.42));

    return animations;
  }

  let trayCount = null;

  function makeTrayCount(x) {
    return group(
      label(
        `x = ${x}`,
        pt(RX, readY + 0.33),
        40,
        cyan,
        RW - 0.20,
        0.65,
        true
      ),
      label(
        x === 1
          ? "1 standard tray"
          : `${x} standard trays`,
        pt(RX, readY - 0.36),
        27,
        ink,
        RW - 0.20,
        0.47
      )
    );
  }

  async function stepTo(x, extra = []) {
    const animations = [
      move(x),
      ...changeMeter(standard, 4 - x),
      ...extra
    ];

    if (trayCount) {
      animations.push(exit(trayCount, 0.22));
    }

    trayCount = makeTrayCount(x);

    animations.push(enter(trayCount, 0.42));

    await play(...animations);
  }

  async function removeTrayCount() {
    if (!trayCount) return;

    await play(exit(trayCount, 0.22));
    trayCount = null;
  }

  // ------------------------------------------------------------
  // 0. Look at the bright edge leaving the origin.
  // ------------------------------------------------------------

  await until(S(0));

  await play(
    ...[
      zone,
      graph,
      x4,
      x4t,
      y3,
      y3t,
      mx,
      mxt
    ].map(o => enter(o, 0.7)),
    enter(dot, 0.7)
  );

  await play(draw(edge, 0.7));

  await explain(
    "Bottom edge",
    "From (0, 0) to (4, 0)",
    amber
  );

  // 1. Why move? The origin earns nothing.

  await until(S(1));

  await explain(
    "0 coins",
    "At the origin, we make nothing",
    amber,
    [pulse(dot, amber)]
  );

  // 2. Along this edge, y stays zero.

  await until(S(2));

  await explain(
    "y = 0",
    "No rich trays on this edge",
    pink,
    [pulse(edge, amber, 1)]
  );

  // 3. More standard trays. x grows.

  await until(S(3));

  await explain(
    "x grows",
    "More standard trays",
    cyan,
    [pulse(edge, cyan, 1)]
  );

  // 4. x enters the basis.

  await until(S(4));

  await explain(
    "x ENTERS",
    "x becomes a basic variable",
    cyan
  );

  // 5. The basis has only three places.

  await until(S(5));

  await explain(
    "3 basic variables",
    "One enters, so one must leave",
    amber
  );

  // 6. Which one leaves? Watch the meters.

  await until(S(6));

  await play(...showMeters());

  await explain(
    "Unused capacity",
    "Watch the three meters",
    ink
  );

  // 7. The original basis.

  await until(S(7));

  await explain(
    "Basis: s1, s2, s3",
    "At the origin: x = y = 0",
    amber,
    [
      pulse(standard.number, blue),
      pulse(rich.number, amber),
      pulse(mixer.number, violet)
    ]
  );

  // 8. Each standard tray uses one unit of dough.

  await until(S(8));

  await explain(
    "Standard dough",
    "One tray uses one unit",
    blue,
    [
      pulse(standard.title, blue),
      pulse(standard.fill, blue, 1)
    ]
  );

  // 9. One tray leaves three, two leave two,
  // three leave one. Animate each count separately.

  await until(S(9));

  await removeReadout();

  // Do not reveal the mixer exercise's answer early.
  // Its exact unused amount will be solved later.

  await stepTo(1, [
    ...changeMeter(mixer, null)
  ]);

  await until(at(9, 0.36));
  await stepTo(2);

  await until(at(9, 0.72));
  await stepTo(3);

  // 10. Four trays. The blue meter is empty.

  await until(S(10));

  await stepTo(4);

  await play(
    pulse(standard.frame, blue, 1),
    pulse(standard.number, green)
  );

  // 11. A fifth tray is impossible.

  await until(S(11));

  await removeTrayCount();

  await explain(
    "STOP",
    "A fifth tray needs more dough",
    red,
    [
      pulse(x4, cyan, 1),
      pulse(standard.frame, red, 1)
    ]
  );

  // 12. s1 becomes zero and leaves.

  await until(S(12));

  await explain(
    "s1 LEAVES",
    "s1 = 0 · Standard dough used",
    blue,
    [pulse(standard.number, green)]
  );

  // 13. The new basis.

  await until(S(13));

  await explain(
    "Basis: x, s2, s3",
    "Still three basic variables",
    amber
  );

  // 14. The nonbasic variables are set to zero.

  await until(S(14));

  await explain(
    "Nonbasic: y, s1",
    "Set y = 0 and s1 = 0",
    muted
  );

  // 15. Solve the first equation.

  await until(S(15));

  await explain(
    "x + 0 = 4",
    "First equation: x + s1 = 4",
    cyan,
    [pulse(standard.number, green)]
  );

  await until(at(15, 0.68));

  await explain(
    "x = 4",
    "Four standard trays",
    cyan
  );

  // 16. Solve the second equation.

  await until(S(16));

  await explain(
    "0 + s2 = 3",
    "Second equation: y + s2 = 3",
    amber
  );

  await until(at(16, 0.68));

  await explain(
    "s2 = 3",
    "Three rich dough units unused",
    amber,
    [pulse(rich.number, amber)]
  );

  // 17. The gold meter has not changed.

  await until(S(17));

  await play(
    pulse(rich.fill, amber, 1),
    pulse(rich.number, amber)
  );

  // 18. Introduce the mixer exercise.

  await until(S(18));

  await explain(
    "The mixer",
    "Your turn: find s3",
    violet,
    [
      pulse(mixer.title, violet),
      pulse(mixer.number, violet)
    ]
  );

  // 19. Give the complete equation and known values.

  await until(S(19));

  await explain(
    "x + y + s3 = 5",
    "Use x = 4 and y = 0",
    violet
  );

  // ------------------------------------------------------------
  // 20. YOUR TURN: seven seconds of silence.
  // The graph and its current point remain visible.
  // ------------------------------------------------------------

  await until(S(20));

  const hideForExercise = hideMeters();

  if (readout) {
    hideForExercise.push(exit(readout, 0.22));
    readout = null;
  }

  if (hideForExercise.length) {
    await play(...hideForExercise);
  }

  const QX = RX;
  const QY = P ? -4.35 : 0.05;
  const QW = P ? 6.85 : 3.92;
  const QH = P ? 2.75 : 4.65;

  const questionTextX = P ? -0.95 : QX;
  const questionTextW = P ? 4.45 : QW - 0.28;

  const question = group(
    box(
      QW,
      QH,
      QX,
      QY,
      PANEL,
      {
        color: violet,
        strokeWidth: 2.2,
        opacity: 1,
        radius: 0.17
      }
    ),

    label(
      "YOUR TURN",
      pt(
        questionTextX,
        QY + (P ? 0.97 : 1.77)
      ),
      P ? 32 : 33,
      amber,
      questionTextW,
      0.46
    ),

    label(
      "x + y + s3 = 5",
      pt(
        questionTextX,
        QY + (P ? 0.35 : 0.99)
      ),
      P ? 38 : 35,
      violet,
      questionTextW,
      0.57
    ),

    label(
      "x = 4     y = 0",
      pt(
        questionTextX,
        QY + (P ? -0.23 : 0.31)
      ),
      P ? 32 : 29,
      ink,
      questionTextW,
      0.46,
      true
    ),

    label(
      "Find s3 = ?",
      pt(
        questionTextX,
        QY + (P ? -0.84 : -0.31)
      ),
      P ? 37 : 34,
      violet,
      questionTextW,
      0.52
    )
  );

  const ringCenter = pt(
    P ? 2.32 : QX,
    QY + (P ? -0.05 : -1.46)
  );

  const ringRadius = P ? 0.65 : 0.60;
  const ringCount = 12;
  const countdown = [];

  for (let k = 0; k < ringCount; k++) {
    const angle =
      Math.PI / 2 - k * 2 * Math.PI / ringCount;

    const ringDot = new M.Dot({
      point: pt(
        ringCenter[0] + ringRadius * Math.cos(angle),
        ringCenter[1] + ringRadius * Math.sin(angle),
        0.04
      ),
      radius: P ? 0.066 : 0.057,
      color: violet
    });

    ringDot.setFill(violet, 0.9);
    ringDot.setStrokeOpacity(0);

    countdown.push(ringDot);
  }

  const ringLabel = label(
    "Think",
    ringCenter,
    P ? 25 : 22,
    muted,
    ringRadius * 1.55,
    0.30
  );

  await play(
    enter(question, 0.28),
    enter(ringLabel, 0.28),
    ...countdown.map(o => enter(o, 0.28))
  );

  const pauseDuration = E(20) - S(20);

  for (let k = 0; k < ringCount; k++) {
    const fadeTime =
      S(20) +
      (k + 1) * (pauseDuration - 0.25) / ringCount;

    await until(fadeTime);

    await play(exit(countdown[k], 0.16));
  }

  // ------------------------------------------------------------
  // 21. Reveal the answer only after the exercise.
  // ------------------------------------------------------------

  await until(S(21));

  await play(
    exit(question, 0.30),
    exit(ringLabel, 0.30)
  );

  await explain(
    "4 + 0 = 4",
    "Four trays enter the mixer",
    violet
  );

  // 22. Substitute and calculate the remaining space.

  await until(S(22));

  await explain(
    "4 + s3 = 5",
    "Find the unused mixer capacity",
    violet
  );

  await until(at(22, 0.58));

  await explain(
    "5 − 4 = 1",
    "Subtract the four occupied spaces",
    violet
  );

  // 23. The mixer answer is now revealed.

  await until(S(23));

  changeMeter(mixer, 1);

  await play(...showMeters());

  await explain(
    "s3 = 1",
    "One mixer space stays empty",
    violet,
    [
      pulse(mixer.fill, violet, 1),
      pulse(mixer.number, violet)
    ]
  );

  // 24. Read the decision variables.

  await until(S(24));

  await explain(
    "x = 4,  y = 0",
    "The new tray quantities",
    cyan,
    [pulse(dot, amber)]
  );

  // 25. Read the three unused amounts.

  await until(S(25));

  await explain(
    "s1 = 0,  s2 = 3,  s3 = 1",
    "The three unused amounts",
    ink,
    [
      pulse(standard.number, blue),
      pulse(rich.number, amber),
      pulse(mixer.number, violet)
    ]
  );

  // 26. Interpret the decision variables in real words.

  await until(S(26));

  await explain(
    "4 standard trays",
    "0 rich trays",
    cyan
  );

  // 27. Interpret the capacity meters in real words.

  await until(S(27));

  await explain(
    "Standard dough used",
    "3 rich units · 1 mixer space unused",
    blue,
    [
      pulse(standard.frame, blue, 1),
      pulse(rich.number, amber),
      pulse(mixer.number, violet)
    ]
  );

  // ------------------------------------------------------------
  // 28. Feasibility check: inspect every variable.
  // ------------------------------------------------------------

  await until(S(28));

  await removeReadout();

  const solutionNames = [
    "x",
    "y",
    "s1",
    "s2",
    "s3"
  ];

  const solutionValues = [
    "4",
    "0",
    "0",
    "3",
    "1"
  ];

  const solutionColors = [
    cyan,
    pink,
    blue,
    amber,
    violet
  ];

  const solutionCells = [];
  const cellGap = (RW - 0.22) / 5;

  const solutionY = P ? -4.95 : -0.60;

  for (let k = 0; k < 5; k++) {
    const cx = RX + (k - 2) * cellGap;

    solutionCells.push(
      group(
        box(
          cellGap - 0.075,
          P ? 0.98 : 1.06,
          cx,
          solutionY,
          PANEL,
          {
            color: solutionColors[k],
            strokeWidth: 1.5,
            radius: 0.08
          }
        ),

        label(
          solutionNames[k],
          pt(cx, solutionY + 0.25),
          23,
          solutionColors[k],
          cellGap - 0.16,
          0.29,
          true
        ),

        label(
          solutionValues[k],
          pt(cx, solutionY - 0.18),
          37,
          green,
          cellGap - 0.16,
          0.42,
          true
        )
      )
    );
  }

  const nonnegative = label(
    "Every value ≥ 0",
    pt(RX, solutionY - 0.77),
    P ? 27 : 26,
    green,
    RW - 0.10,
    0.39
  );

  await play(
    ...solutionCells.map(o => enter(o, 0.42))
  );

  await until(at(28, 0.38));

  await play(
    ...solutionCells.map(o => pulse(o, green, 1))
  );

  await until(at(28, 0.75));

  await play(enter(nonnegative, 0.4));

  // 29. The new solution is feasible.

  await until(S(29));

  await play(
    new M.Transform(
      dot,
      glow(p(4, 0, 0.04), green),
      { runTime: 0.55 }
    ),
    enter(at40, 0.45),
    pulse(nonnegative, green)
  );

  const feasible = tag(
    "FEASIBLE",
    pt(
      RX,
      P ? -5.97 : -1.85
    ),
    green,
    P ? 3.40 : 2.65,
    26
  );

  await play(enter(feasible, 0.4));

  // ------------------------------------------------------------
  // 30. Return attention to the graph.
  // ------------------------------------------------------------

  await until(S(30));

  await play(
    ...solutionCells.map(o => exit(o, 0.25)),
    exit(nonnegative, 0.25),
    exit(feasible, 0.25),
    ...hideMeters()
  );

  await explain(
    "Along the bottom edge",
    "From (0, 0) to (4, 0)",
    amber,
    [pulse(edge, amber, 1)]
  );

  // 31. The movement stops when standard dough runs out.

  await until(S(31));

  await explain(
    "Stops at (4, 0)",
    "Standard dough runs out",
    green,
    [
      pulse(dot, green),
      pulse(at40, green)
    ]
  );

  // 32. The two boundaries meet.

  await until(S(32));

  await explain(
    "y = 0 meets x = 4",
    "Two boundary lines meet here",
    green,
    [
      pulse(edge, amber, 1),
      pulse(x4, cyan, 1)
    ]
  );

  // 33. A new feasible corner.

  await until(S(33));

  await explain(
    "Feasible corner",
    "One corner to the next",
    green,
    [
      new M.Flash(dot, {
        color: green,
        flashRadius: 0.35,
        runTime: 0.65
      })
    ]
  );

  // ------------------------------------------------------------
  // 34. Introduce the name PIVOT.
  // ------------------------------------------------------------

  await until(S(34));

  await explain(
    "PIVOT",
    "An exchange of variables",
    amber
  );

  // 35. Identify the entering and leaving variables.

  await until(S(35));

  await removeReadout();

  const pivotY = P ? -4.29 : 0.12;
  const pivotW = P ? 6.85 : 3.92;
  const pivotH = P ? 2.90 : 4.75;

  const pivotHeadY = pivotY + (P ? 1.03 : 1.75);
  const pivotInY = pivotY + (P ? 0.38 : 0.82);
  const pivotOutY = pivotY + (P ? -0.34 : -0.10);
  const pivotBasisY = pivotY - (P ? 1.05 : 1.26);

  const pivotPanel = box(
    pivotW,
    pivotH,
    RX,
    pivotY,
    PANEL,
    {
      color: amber,
      strokeWidth: 1.8,
      radius: 0.15
    }
  );

  const pivotTitle = label(
    "PIVOT",
    pt(RX, pivotHeadY),
    42,
    amber,
    RW - 0.30,
    0.63
  );

  const pivotIn = tag(
    "x ENTERS",
    pt(RX, pivotInY),
    cyan,
    P ? 4.80 : 3.35,
    29
  );

  const pivotOut = tag(
    "s1 LEAVES",
    pt(RX, pivotOutY),
    blue,
    P ? 4.80 : 3.35,
    29
  );

  const pivotBasis = label(
    "New basis: x, s2, s3",
    pt(RX, pivotBasisY),
    P ? 31 : 28,
    ink,
    RW - 0.30,
    0.48
  );

  await play(
    enter(pivotPanel, 0.4),
    enter(pivotTitle, 0.4),
    enter(pivotIn, 0.45),
    enter(pivotOut, 0.45),
    enter(pivotBasis, 0.45)
  );

  // 36. Repeat the definition of a pivot.

  await until(S(36));

  await play(
    pulse(pivotIn, cyan),
    pulse(pivotOut, blue)
  );

  await until(at(36, 0.62));

  await play(pulse(pivotBasis, amber));

  // 37. This pivot moved us to a new corner.

  await until(S(37));

  await play(
    pulse(edge, amber, 1),
    pulse(dot, green),
    pulse(at40, green)
  );

  // 38. Sometimes the basis changes without a new point.
  // Keep the graph stationary; do not invent a second movement.

  await until(S(38));

  await play(
    exit(pivotPanel, 0.3),
    exit(pivotTitle, 0.3),
    exit(pivotIn, 0.3),
    exit(pivotOut, 0.3),
    exit(pivotBasis, 0.3)
  );

  await explain(
    "Basis can change",
    "Sometimes the point stays still",
    amber,
    [pulse(dot, green, 1)]
  );

  // ------------------------------------------------------------
  // 39. Common mistake: swapping without solving.
  // ------------------------------------------------------------

  await until(S(39));

  await explain(
    "CAREFUL",
    "Do not stop after the swap",
    amber
  );

  // 40. Solve again and check the values.

  await until(S(40));

  await explain(
    "SOLVE → CHECK",
    "Calculate every value again",
    green
  );

  // 41. A negative slack means a broken capacity limit.

  await until(S(41));

  await explain(
    "Negative slack",
    "A capacity limit is broken",
    red
  );

  // ------------------------------------------------------------
  // 42. Final recap: enter, leave, solve, check.
  // ------------------------------------------------------------

  await until(S(42));

  await removeReadout();

  const recapY = P ? -4.34 : 0.10;

  const recapPanel = box(
    RW,
    P ? 2.90 : 4.65,
    RX,
    recapY,
    PANEL,
    {
      color: amber,
      strokeWidth: 1.8,
      radius: 0.15
    }
  );

  const recapTitle = label(
    "ONE PIVOT",
    pt(
      RX,
      recapY + (P ? 1.02 : 1.73)
    ),
    P ? 33 : 35,
    amber,
    RW - 0.30,
    0.45
  );

  const recapItems = [];

  const recapData = [
    ["ENTER", "x", cyan],
    ["LEAVE", "s1", blue],
    ["SOLVE", "Equations", violet],
    ["CHECK", "All values ≥ 0", green]
  ];

  if (P) {
    const columnW = (RW - 0.48) / 2;

    for (let k = 0; k < 4; k++) {
      const col = k % 2;
      const row = Math.floor(k / 2);

      const x = RX + (col - 0.5) * columnW;
      const y = recapY + 0.14 - row * 1.04;

      recapItems.push(
        group(
          label(
            recapData[k][0],
            pt(x, y + 0.25),
            29,
            recapData[k][2],
            columnW - 0.16,
            0.40
          ),
          label(
            recapData[k][1],
            pt(x, y - 0.24),
            27,
            ink,
            columnW - 0.16,
            0.36
          )
        )
      );
    }
  } else {
    for (let k = 0; k < 4; k++) {
      const y = recapY + 0.90 - k * 0.82;

      recapItems.push(
        group(
          label(
            recapData[k][0],
            pt(RX - 0.96, y),
            27,
            recapData[k][2],
            1.48,
            0.42
          ),
          label(
            recapData[k][1],
            pt(RX + 0.78, y),
            26,
            ink,
            1.72,
            0.42
          )
        )
      );
    }
  }

  await play(
    enter(recapPanel, 0.35),
    enter(recapTitle, 0.35)
  );

  for (let k = 0; k < 4; k++) {
    await until(at(42, 0.10 + k * 0.22));

    await play(enter(recapItems[k], 0.35));
  }

  // ------------------------------------------------------------
  // 43. Transition to the print shop.
  // The complete new case will be presented in the next step.
  // ------------------------------------------------------------

  await until(S(43));

  await play(
    exit(recapPanel, 0.25),
    exit(recapTitle, 0.25),
    ...recapItems.map(o => exit(o, 0.25))
  );

  await explain(
    "Next: Print shop",
    "The same method in a new setting",
    amber,
    [pulse(dot, green)]
  );

  await finish();
}
