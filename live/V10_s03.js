// STEP 03
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const { cyan, pink, violet, amber, ink, muted, grid } = C;

  const blue = "#60a5fa";
  const green = "#86efac";
  const teal = "#46e2be";
  const red = "#ff6b6b";

  const pt = (x, y, z = 0) => [x, y, z];
  const group = (...objects) => new M.VGroup(...objects);
  const live = new Set();

  const enter = (o, runTime = 0.6) => {
    live.add(o);
    return new M.FadeIn(o, { runTime });
  };

  const exit = (o, runTime = 0.35) => {
    live.delete(o);
    return new M.FadeOut(o, { runTime });
  };

  const line = (start, end, color, strokeWidth = 2) =>
    new M.Line({ start, end, color, strokeWidth });

  const pulse = (o, color = ink, scaleFactor = 1.025) =>
    new M.Indicate(o, {
      color,
      scaleFactor,
      runTime: 0.85
    });

  function label(value, position, size, color, width, height = 0.5, mono = false) {
    const text = T(value, size, color, mono, true);
    text.scale(Math.min(
      1,
      width / text.getWidth(),
      height / text.getHeight()
    ));
    return text.moveTo(position);
  }

  function tag(value, position, color, width, size = P ? 25 : 23) {
    const object = pill(value, color, size);
    object.scale(Math.min(
      1,
      width / object.getWidth(),
      0.54 / object.getHeight()
    ));
    return object.moveTo(position);
  }

  function box(w, h, x, y, fill, options = {}) {
    const {
      color = fill,
      strokeWidth = 0,
      opacity = 1,
      radius = 0.12
    } = options;

    const object = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth
    });

    object.setFill(fill, opacity);
    return object.moveTo(pt(x, y));
  }

  function glow(position, color, radius = 0.10) {
    const halo = new M.Dot({
      point: position,
      radius: radius * 2.2,
      color
    });

    halo.setFill(color, 0.22);
    halo.setStrokeOpacity(0);

    const core = new M.Dot({
      point: position,
      radius,
      color
    });

    return group(halo, core);
  }

  const RX = P ? 0 : 4.88;
  const RY = P ? -4.10 : 0.75;
  const RW = P ? 7.10 : 3.72;
  const FOOT = P ? -4.65 : -2.58;

  let readout = null;
  let note = null;
  let meter1 = null;
  let meter2 = null;

  async function explain(head, detail, color = ink, extra = []) {
    const previous = readout;

    readout = group(
      label(
        head,
        pt(RX, RY + 0.30),
        P ? 40 : 37,
        color,
        RW,
        0.65
      ),
      label(
        detail,
        pt(RX, RY - 0.34),
        P ? 27 : 25,
        ink,
        RW,
        0.46
      )
    );

    const animations = [];

    if (previous) {
      animations.push(exit(previous, 0.30));
    }

    animations.push(enter(readout, 0.55), ...extra);
    await play(...animations);
  }

  async function say(value, color = ink, extra = []) {
    const previous = note;

    note = tag(
      value,
      pt(0, FOOT),
      color,
      FW - 0.85,
      P ? 29 : 25
    );

    const animations = [];

    if (previous) {
      animations.push(exit(previous, 0.30));
    }

    animations.push(enter(note, 0.55), ...extra);
    await play(...animations);
  }

  async function clear(runTime = 0.45) {
    const animations = [...live].map(
      o => new M.FadeOut(o, { runTime })
    );

    live.clear();
    readout = null;
    note = null;
    meter1 = null;
    meter2 = null;

    if (animations.length) {
      await play(...animations);
    }
  }

  // ------------------------------------------------------------
  // GRAPH: retain the approved colours and boundary-line style.
  // Portrait layout reserves a separate panel below the graph.
  // ------------------------------------------------------------

  const gl = P ? -2.78 : -5.85;
  const gb = P ? -2.65 : -2.04;
  const gw = P ? 6.10 : 8.55;
  const gh = P ? 7.55 : 4.20;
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
      const vertical = line(
        p(n, 0, -0.006),
        p(n, lim, -0.006),
        grid
      );

      const horizontal = line(
        p(0, n, -0.006),
        p(lim, n, -0.006),
        grid
      );

      vertical.setStrokeOpacity(0.78);
      horizontal.setStrokeOpacity(0.78);

      parts.push(
        vertical,
        horizontal,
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
        0.40,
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

  function graphSet() {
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

    return {
      axes: axes(),
      zone,

      x4: line(
        p(4, 0),
        p(4, lim),
        cyan,
        3.5
      ),

      x4t: tag(
        "x = 4",
        p(4, 5.72),
        cyan,
        1.42
      ),

      y3: line(
        p(0, 3),
        p(lim, 3),
        pink,
        3.5
      ),

      y3t: tag(
        "y = 3",
        p(5.75, 2.48),
        pink,
        1.28
      ),

      mx: line(
        p(0, 5),
        p(5, 0),
        violet,
        3.8
      ),

      mxt: tag(
        "x + y = 5",
        p(1.04, 4.79),
        violet,
        P ? 1.90 : 2.12
      )
    };
  }

  const graphIn = g => [
    g.zone,
    g.axes,
    g.x4,
    g.x4t,
    g.y3,
    g.y3t,
    g.mx,
    g.mxt
  ].map(o => enter(o, 0.8));

  // ------------------------------------------------------------
  // DOUGH METERS: zero unused capacity, not zero production.
  // Blue and gold identify the two physical dough bins.
  // ------------------------------------------------------------

  function doughMeter(name, slack, capacity, color, position) {
    const [cx, cy] = position;
    const width = P ? 3.20 : 3.35;
    const cellGap = 0.055;
    const cellWidth = (width - 0.18 - (capacity - 1) * cellGap) / capacity;

    const shell = box(
      width,
      0.29,
      cx,
      cy,
      C.bg,
      {
        color,
        strokeWidth: 2,
        opacity: 0.95,
        radius: 0.06
      }
    );

    const cells = [];

    for (let k = 0; k < capacity; k++) {
      const px = cx
        - (capacity - 1) * (cellWidth + cellGap) / 2
        + k * (cellWidth + cellGap);

      cells.push(
        box(
          cellWidth,
          0.17,
          px,
          cy,
          color,
          {
            color,
            strokeWidth: 1,
            opacity: 0.06,
            radius: 0.025
          }
        )
      );
    }

    return group(
      label(
        name,
        pt(cx, cy + 0.37),
        24,
        color,
        width,
        0.29
      ),
      shell,
      ...cells,
      label(
        `${slack} = 0   •   EMPTY`,
        pt(cx, cy - 0.36),
        23,
        color,
        width,
        0.29,
        true
      )
    );
  }

  const meterPosition1 = P
    ? pt(-1.80, -5.18)
    : pt(RX, -0.74);

  const meterPosition2 = P
    ? pt(1.80, -5.18)
    : pt(RX, -1.92);

  // ------------------------------------------------------------
  // 0–5: choose the new basis.
  // ------------------------------------------------------------

  let G = graphSet();
  const dot = glow(p(0, 0), amber);

  // 0: Look at the graph again.
  await until(S(0));
  await play(...graphIn(G), enter(dot, 0.8));
  await explain(
    "New basis",
    "Choose three basic variables",
    amber
  );

  // 1: Is every basis safe?
  await until(S(1));
  await explain(
    "Is every basis safe?",
    "We need to test the answer",
    ink,
    [pulse(dot, amber, 1.10)]
  );

  // 2: Use all the dough in both bins.
  await until(S(2));
  await explain(
    "Use all the dough",
    "No unused dough in either bin",
    amber,
    [
      pulse(G.x4, cyan, 1),
      pulse(G.y3, pink, 1)
    ]
  );

  // 3: Set s1 and s2 to zero.
  await until(S(3));
  await explain(
    "s1 = 0,   s2 = 0",
    "NONBASIC • Fixed at zero",
    muted
  );

  // 4: The three basic variables.
  await until(S(4));
  await explain(
    "x,   y,   s3",
    "BASIC • Three chosen variables",
    amber
  );

  // 5: Independent columns.
  await until(S(5));
  await explain(
    "Independent columns",
    "One definite solution",
    amber
  );

  // ------------------------------------------------------------
  // 6–13: solve the two dough equations.
  // ------------------------------------------------------------

  // 6: First equation.
  await until(S(6));
  await explain(
    "x + s1 = 4",
    "Standard dough equation",
    cyan,
    [pulse(G.x4t, cyan)]
  );

  // 7: Substitute s1 = 0.
  await until(S(7));
  await explain(
    "x + 0 = 4",
    "Therefore, x = 4",
    cyan,
    [pulse(G.x4, cyan, 1)]
  );

  // 8: The blue meter is empty.
  await until(S(8));
  meter1 = doughMeter(
    "Standard dough",
    "s1",
    4,
    blue,
    meterPosition1
  );

  await explain(
    "x = 4",
    "All standard dough is used",
    cyan,
    [enter(meter1, 0.65)]
  );

  // 9: Second equation.
  await until(S(9));
  await explain(
    "y + s2 = 3",
    "Rich dough equation",
    pink,
    [pulse(G.y3t, pink)]
  );

  // 10: Substitute s2 = 0.
  await until(S(10));
  await explain(
    "y + 0 = 3",
    "Therefore, y = 3",
    pink,
    [pulse(G.y3, pink, 1)]
  );

  // 11: The gold meter is empty too.
  await until(S(11));
  meter2 = doughMeter(
    "Rich dough",
    "s2",
    3,
    amber,
    meterPosition2
  );

  await explain(
    "y = 3",
    "All rich dough is used",
    pink,
    [enter(meter2, 0.65)]
  );

  // 12: Move the marker to (4, 3).
  await until(S(12));

  const at43 = tag(
    "(4, 3)",
    p(3.0, 3.65),
    amber,
    1.25
  );

  await play(
    new M.Transform(
      dot,
      glow(p(4, 3), amber),
      { runTime: 1.20 }
    ),
    enter(at43, 0.65)
  );

  await explain(
    "(4, 3)",
    "Four standard, three rich",
    amber
  );

  // 13: Both bins are used. Is the plan good?
  await until(S(13));
  await explain(
    "Both bins are empty",
    "Is this plan allowed?",
    amber,
    [
      pulse(meter1, blue, 1.015),
      pulse(meter2, amber, 1.015)
    ]
  );

  // ------------------------------------------------------------
  // 14–17: the forgotten mixer equation and YOUR TURN.
  // ------------------------------------------------------------

  // 14: Do not forget the third equation.
  await until(S(14));
  await explain(
    "Check the mixer!",
    "We must check the third equation",
    violet,
    [pulse(G.mx, violet, 1)]
  );

  // 15: Your turn.
  await until(S(15));

  const removeMeters = [];

  if (meter1) removeMeters.push(exit(meter1));
  if (meter2) removeMeters.push(exit(meter2));

  meter1 = null;
  meter2 = null;

  await explain(
    "YOUR TURN",
    "Find the unused mixer space",
    violet,
    removeMeters
  );

  // 16: State the equation and the substitution.
  await until(S(16));
  await explain(
    "x + y + s3 = 5",
    "Use x = 4 and y = 3",
    violet,
    [pulse(G.mxt, violet)]
  );

  function makeTurnCard() {
    const cardX = P ? 0 : RX;
    const cardY = P ? -4.55 : -0.05;
    const cardW = P ? 7.10 : 3.70;
    const cardH = P ? 1.96 : 4.35;

    const textX = P ? -1.05 : cardX;
    const textW = P ? 4.55 : 3.25;

    const headingY = P
      ? cardY + 0.63
      : cardY + 1.61;

    const equationY = P
      ? cardY + 0.13
      : cardY + 0.90;

    const substitutionY = P
      ? cardY - 0.29
      : cardY + 0.36;

    const questionY = P
      ? cardY - 0.69
      : cardY - 0.24;

    const ringX = P ? 2.58 : cardX;
    const ringY = P ? cardY : cardY - 1.25;
    const radius = P ? 0.65 : 0.66;

    const shell = box(
      cardW,
      cardH,
      cardX,
      cardY,
      C.bg,
      {
        color: violet,
        strokeWidth: 2.5,
        opacity: 0.98,
        radius: 0.19
      }
    );

    const card = group(
      shell,
      label(
        "YOUR TURN",
        pt(textX, headingY),
        P ? 30 : 29,
        amber,
        textW,
        0.39
      ),
      label(
        "x + y + s3 = 5",
        pt(textX, equationY),
        P ? 37 : 34,
        violet,
        textW,
        0.50
      ),
      label(
        "x = 4     y = 3",
        pt(textX, substitutionY),
        P ? 28 : 27,
        ink,
        textW,
        0.36
      ),
      label(
        "Find s3 = ?",
        pt(textX, questionY),
        P ? 32 : 32,
        amber,
        textW,
        0.45
      ),
      label(
        "Think",
        pt(ringX, ringY),
        22,
        muted,
        0.88,
        0.29
      )
    );

    const dots = [];

    for (let k = 0; k < 14; k++) {
      const angle = Math.PI / 2 - 2 * Math.PI * k / 14;

      dots.push(
        new M.Dot({
          point: pt(
            ringX + radius * Math.cos(angle),
            ringY + radius * Math.sin(angle)
          ),
          radius: 0.065,
          color: amber
        })
      );
    }

    return { card, dots };
  }

  // 17: Seven seconds of silence.
  // No answer, negative sign or overload count is revealed here.
  await until(S(17));

  const turn = makeTurnCard();
  const turnAnimations = [];

  if (readout) {
    turnAnimations.push(exit(readout, 0.22));
    readout = null;
  }

  turnAnimations.push(
    enter(turn.card, 0.25),
    ...turn.dots.map(o => enter(o, 0.25))
  );

  await play(...turnAnimations);

  const pauseStart = S(17);
  const pauseEnd = E(17);
  const pauseDuration = pauseEnd - pauseStart;
  const fadeDuration = Math.min(0.16, pauseDuration / 40);

  for (let k = 0; k < turn.dots.length; k++) {
    const target = pauseStart
      + pauseDuration * (k + 1) / turn.dots.length
      - fadeDuration;

    await until(target);
    await play(exit(turn.dots[k], fadeDuration));
  }

  // ------------------------------------------------------------
  // 18–23: reveal the arithmetic, one operation at a time.
  // ------------------------------------------------------------

  // 18: Four plus three equals seven.
  await until(S(18));
  await explain(
    "4 + 3 = 7",
    "Seven trays in total",
    violet,
    [exit(turn.card, 0.30)]
  );

  // 19: Seven plus s3 equals five.
  await until(S(19));
  await explain(
    "7 + s3 = 5",
    "The mixer has five spaces",
    violet
  );

  // 20: Compute five minus seven.
  await until(S(20));
  await explain(
    "5 − 7 = −2",
    "Subtract seven from five",
    red
  );

  // 21: s3 equals negative two.
  await until(S(21));
  await explain(
    "s3 = −2",
    "Negative unused capacity",
    red
  );

  // 22: Interpret the negative slack.
  await until(S(22));
  await play(pulse(readout, red, 1.035));

  // 23: Empty space cannot be negative.
  await until(S(23));
  await explain(
    "s3 = −2",
    "Unused space cannot be negative",
    red,
    [
      new M.Transform(
        dot,
        glow(p(4, 3), red),
        { runTime: 0.7 }
      ),
      new M.Transform(
        at43,
        tag("(4, 3)", p(3.0, 3.65), red, 1.25),
        { runTime: 0.7 }
      )
    ]
  );

  // ------------------------------------------------------------
  // MIXER PICTURE: seven physical trays and five available spaces.
  // Four blue standard trays and three gold rich trays.
  // ------------------------------------------------------------

  const mw = P ? 7.35 : 7.20;
  const mh = P ? 3.15 : 2.00;
  const my = P ? 2.05 : 0.68;

  const slotGap = P ? 1.32 : 1.30;
  const sw = P ? 1.09 : 1.00;
  const sh = P ? 2.10 : 1.30;

  const slotX = k => (k - 2) * slotGap;

  const mixShell = box(
    mw,
    mh,
    0,
    my,
    violet,
    {
      color: violet,
      strokeWidth: 3,
      opacity: 0.12,
      radius: 0.20
    }
  );

  const mixTitle = label(
    "Mixer: 5 spaces",
    pt(0, my + mh / 2 + 0.43),
    P ? 39 : 32,
    violet,
    mw,
    0.57
  );

  const slotObjects = [0, 1, 2, 3, 4].map(k =>
    box(
      sw,
      sh,
      slotX(k),
      my,
      C.bg,
      {
        color: muted,
        strokeWidth: 2,
        opacity: 0.90,
        radius: 0.08
      }
    )
  );

  const slots = group(...slotObjects);

  const ty = P ? -1.55 : -1.28;
  const tGap = P ? 1.04 : 1.14;
  const tw = P ? 0.85 : 0.87;
  const th = P ? 1.65 : 0.92;

  const trayColor = k => k < 4 ? blue : amber;

  function tray(k, x, y, w, h, overflow = false) {
    const color = trayColor(k);
    const borderColor = overflow ? red : color;

    const body = box(
      w,
      h,
      x,
      y,
      color,
      {
        color: borderColor,
        strokeWidth: overflow ? 3.5 : 2,
        opacity: 0.26,
        radius: 0.10
      }
    );

    const pastry = box(
      w * 0.64,
      h * 0.57,
      x,
      y + h * 0.07,
      color,
      {
        color,
        strokeWidth: 1,
        opacity: 0.72,
        radius: 0.09
      }
    );

    const number = label(
      String(k + 1),
      pt(x, y - h * 0.33),
      20,
      overflow ? red : ink,
      w * 0.74,
      h * 0.19,
      true
    );

    return group(body, pastry, number);
  }

  const trays = [0, 1, 2, 3, 4, 5, 6].map(k =>
    tray(
      k,
      (k - 3) * tGap,
      ty,
      tw,
      th
    )
  );

  const trayLegend = group(
    label(
      "4 standard trays",
      pt(P ? -1.80 : -1.85, ty - th / 2 - 0.38),
      26,
      blue,
      P ? 3.20 : 3.45,
      0.37
    ),
    label(
      "3 rich trays",
      pt(P ? 1.80 : 1.85, ty - th / 2 - 0.38),
      26,
      amber,
      P ? 3.20 : 3.45,
      0.37
    )
  );

  // ------------------------------------------------------------
  // 24–28: show the real capacity violation.
  // ------------------------------------------------------------

  // 24: Seven trays arrive, but only five spaces exist.
  await until(S(24));
  await clear(0.35);

  await play(
    enter(mixShell, 0.55),
    enter(mixTitle, 0.55),
    enter(slots, 0.55)
  );

  await play(
    new M.LaggedStart(
      trays.map(t => enter(t, 0.40)),
      {
        lagRatio: 0.19,
        runTime: 1.45
      }
    ),
    enter(trayLegend, 0.65)
  );

  if (P) {
    await say("4 + 3 = 7 trays", ink);
  }

  // 25: Five fit. Two do not.
  await until(S(25));

  const overflowY = P ? -1.15 : -1.28;
  const overflowGap = P ? 1.23 : 1.25;

  await play(
    exit(trayLegend, 0.30),
    new M.LaggedStart(
      [0, 1, 2, 3, 4].map(k =>
        new M.Transform(
          trays[k],
          tray(
            k,
            slotX(k),
            my,
            sw - 0.12,
            sh - 0.15
          ),
          { runTime: 0.65 }
        )
      ),
      {
        lagRatio: 0.20,
        runTime: 1.60
      }
    ),
    ...[5, 6].map((k, i) =>
      new M.Transform(
        trays[k],
        tray(
          k,
          (i - 0.5) * overflowGap,
          overflowY,
          tw,
          th,
          true
        ),
        { runTime: 0.80 }
      )
    )
  );

  const overflowLabel = label(
    "2 trays do not fit",
    pt(0, overflowY - th / 2 - 0.45),
    P ? 35 : 28,
    red,
    6.50,
    0.48
  );

  await say(
    "7 trays − 5 spaces = 2 too many",
    red,
    [enter(overflowLabel, 0.55)]
  );

  // 26: The basis itself is valid.
  await until(S(26));
  await say(
    "VALID BASIS • One definite solution",
    amber
  );

  // 27: The solution is infeasible.
  await until(S(27));
  await say(
    "INFEASIBLE • Mixer capacity exceeded",
    red,
    [
      pulse(trays[5], red, 1.05),
      pulse(trays[6], red, 1.05)
    ]
  );

  // 28: At least one original rule is broken.
  await until(S(28));
  await say(
    "7 > 5   •   Mixer limit is broken",
    red,
    [pulse(mixShell, violet, 1)]
  );

  // ------------------------------------------------------------
  // 29–31: distinguish a valid basis from a feasible solution.
  // Keep the physical example visible.
  // ------------------------------------------------------------

  // 29: The second key idea.
  await until(S(29));
  await say(
    "Valid basis ≠ Feasible solution",
    amber
  );

  const distinctionY = P ? -3.52 : -2.54;

  function distinctionCard(head, detail, color, x, width) {
    const shell = box(
      width,
      P ? 1.20 : 0.91,
      x,
      distinctionY,
      C.bg,
      {
        color,
        strokeWidth: 2,
        opacity: 0.95,
        radius: 0.12
      }
    );

    return group(
      shell,
      label(
        head,
        pt(x, distinctionY + (P ? 0.26 : 0.20)),
        P ? 28 : 24,
        color,
        width - 0.20,
        0.36
      ),
      label(
        detail,
        pt(x, distinctionY - (P ? 0.24 : 0.19)),
        P ? 25 : 22,
        ink,
        width - 0.20,
        0.32
      )
    );
  }

  // 30: A valid basis does not promise an allowed solution.
  await until(S(30));

  const cardWidth = P ? 3.43 : 5.15;
  const cardOffset = P ? 1.80 : 2.68;

  const basisCard = distinctionCard(
    "VALID BASIS",
    "We can calculate the answer",
    amber,
    -cardOffset,
    cardWidth
  );

  const feasibleCard = distinctionCard(
    "INFEASIBLE SOLUTION",
    "A capacity rule is broken",
    red,
    cardOffset,
    cardWidth
  );

  const distinctionAnimations = [
    enter(basisCard, 0.65),
    enter(feasibleCard, 0.65)
  ];

  if (note) {
    distinctionAnimations.push(exit(note, 0.30));
    note = null;
  }

  // In landscape the comparison cards replace the lower warning.
  // In portrait the warning can remain above the comparison.
  if (!P) {
    distinctionAnimations.push(exit(overflowLabel, 0.30));
  }

  await play(...distinctionAnimations);

  // 31: Every basis gives an answer, but not every answer is allowed.
  await until(S(31));
  await play(
    pulse(basisCard, amber, 1.015),
    pulse(feasibleCard, red, 1.015)
  );

  // ------------------------------------------------------------
  // 32–35: return to the graph and identify the invalid corner.
  // ------------------------------------------------------------

  // 32: The point (4, 3) is where two boundary lines meet.
  await until(S(32));
  await clear(0.45);

  G = graphSet();

  const bad = glow(p(4, 3), red);

  const badTag = tag(
    "(4, 3)",
    p(3.0, 3.65),
    red,
    1.25
  );

  await play(
    ...graphIn(G),
    enter(bad, 0.8),
    enter(badTag, 0.65)
  );

  await explain(
    "(4, 3)",
    "Two boundary lines meet",
    amber
  );

  // 33: x = 4 and y = 3 cross at this point.
  await until(S(33));
  await explain(
    "x = 4,   y = 3",
    "Intersection of two boundaries",
    amber,
    [
      pulse(G.x4, cyan, 1),
      pulse(G.y3, pink, 1)
    ]
  );

  // 34: The red dot is outside the feasible region.
  await until(S(34));
  await explain(
    "Outside the region",
    "Above the mixer boundary",
    red,
    [
      pulse(G.mx, violet, 1),
      pulse(bad, red, 1.18)
    ]
  );

  // 35: Negative slack is the warning sign.
  await until(S(35));
  await explain(
    "Not a feasible corner",
    "Warning: s3 = −2",
    red
  );

  // ------------------------------------------------------------
  // 36–38: self-check and recap of all five variable values.
  // ------------------------------------------------------------

  function solutionStrip(valuesVisible) {
    const names = ["x", "y", "s1", "s2", "s3"];
    const values = ["4", "3", "0", "0", "−2"];
    const colors = [cyan, pink, blue, amber, red];

    const centerX = P ? 0 : RX;
    const centerY = P ? -5.17 : -1.10;
    const spacing = P ? 1.34 : 0.70;
    const width = P ? 1.17 : 0.63;
    const height = P ? 0.82 : 0.83;

    const cells = names.map((name, k) => {
      const cx = centerX + (k - 2) * spacing;
      const color = k === 4 && !valuesVisible
        ? violet
        : colors[k];

      const highlighted = k === 4 && valuesVisible;

      const shell = box(
        width,
        height,
        cx,
        centerY,
        C.bg,
        {
          color,
          strokeWidth: highlighted ? 3 : 1.5,
          opacity: 0.96,
          radius: 0.08
        }
      );

      return group(
        shell,
        label(
          name,
          pt(cx, centerY + 0.22),
          23,
          color,
          width - 0.09,
          0.27,
          true
        ),
        label(
          valuesVisible ? values[k] : "?",
          pt(cx, centerY - 0.15),
          P ? 34 : 29,
          color,
          width - 0.09,
          0.37,
          true
        )
      );
    });

    return {
      cells,
      warning: cells[4]
    };
  }

  // 36: How can we spot an infeasible basis quickly?
  await until(S(36));

  let strip = solutionStrip(false);

  await explain(
    "Quick self-check",
    "How do we detect infeasibility?",
    ink,
    strip.cells.map(o => enter(o, 0.55))
  );

  // 37: One negative value is enough.
  await until(S(37));

  const solvedStrip = solutionStrip(true);

  await explain(
    "One negative is enough",
    "Every value must be zero or more",
    red,
    [
      ...strip.cells.map(o => exit(o, 0.25)),
      ...solvedStrip.cells.map(o => enter(o, 0.55))
    ]
  );

  strip = solvedStrip;

  // 38: Solve first, then check every value.
  await until(S(38));
  await explain(
    "SOLVE → CHECK",
    "Negative value means infeasible",
    red,
    [pulse(strip.warning, red, 1.06)]
  );

  // ------------------------------------------------------------
  // 39: lead into the next step, the safe origin.
  // ------------------------------------------------------------

  await until(S(39));

  const origin = glow(p(0, 0), green);

  const originTag = tag(
    "(0, 0)",
    p(0.88, 0.62),
    green,
    1.30
  );

  await explain(
    "Next: the origin",
    "Return to a feasible starting corner",
    green,
    [
      ...strip.cells.map(o => exit(o, 0.35)),
      exit(bad, 0.45),
      exit(badTag, 0.45),
      enter(origin, 0.70),
      enter(originTag, 0.70)
    ]
  );

  await until(Math.max(S(39), E(39) - 0.65));
  await clear(0.60);
}
