// STEP 01
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const BLUE = "#60A5FA";
  const ORANGE = "#FB923C";
  const CYAN = C.cyan || "#22D3EE";
  const GREEN = C.green || "#4ADE80";
  const PINK = "#F472B6";
  const GOLD = C.amber || "#FBBF24";

  const pt = (x, y) => [x, y, 0];
  const group = (...items) => new M.VGroup(...items);

  function text(s, size, color, x, y, maxW = FW - 1.4) {
    const t = T(s, size, color, true);
    if (t.getWidth() > maxW) {
      t.scale(maxW / t.getWidth());
    }
    t.moveTo(pt(x, y));
    return t;
  }

  function line(x1, y1, x2, y2, color, width = 2) {
    return new M.Line({
      start: pt(x1, y1),
      end: pt(x2, y2),
      color,
      strokeWidth: width
    });
  }

  function panel(x, y, w, h, color, fill = C.card) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.2,
      color,
      strokeWidth: 2
    });
    r.setFill(fill, 0.96);
    r.moveTo(pt(x, y));
    return r;
  }

  function circle(x, y, radius, color, opacity = 1, stroke = 2) {
    const c = new M.Circle({
      radius,
      color,
      strokeWidth: stroke
    });
    c.setFill(color, opacity);
    c.moveTo(pt(x, y));
    return c;
  }

  function person(x, y, color, k = 1) {
    const head = circle(x, y + 0.34 * k, 0.17 * k, color);

    const body = new M.RoundedRectangle({
      width: 0.55 * k,
      height: 0.51 * k,
      cornerRadius: 0.16 * k,
      color,
      strokeWidth: 1
    });

    body.setFill(color, 0.9);
    body.moveTo(pt(x, y - 0.06 * k));

    return group(head, body);
  }

  const active = new Set();

  async function enter(...items) {
    if (!items.length) return;
    items.forEach(o => active.add(o));

    await play(
      ...items.map(o => new M.FadeIn(o, { runTime: 0.65 }))
    );
  }

  async function leave(...items) {
    const present = items.filter(o => active.has(o));
    if (!present.length) return;

    await play(
      ...present.map(o => new M.FadeOut(o, { runTime: 0.55 }))
    );

    present.forEach(o => active.delete(o));
  }

  async function clear() {
    await leave(...Array.from(active));
  }

  // -------------------------------------------------------
  // 0–2: Friday calendar — the roster decision
  // -------------------------------------------------------

  const calY = P ? 0.8 : 0.05;
  const calW = P ? 6.0 : 6.4;
  const calH = P ? 4.8 : 3.95;

  const calendarBack = panel(
    0, calY, calW, calH, C.muted
  );

  const headerY = calY + calH / 2 - 0.53;

  const calHeader = new M.RoundedRectangle({
    width: calW - 0.22,
    height: 0.78,
    cornerRadius: 0.13,
    color: BLUE,
    strokeWidth: 0
  });

  calHeader.setFill(BLUE, 0.17);
  calHeader.moveTo(pt(0, headerY));

  const binding = [-calW * 0.31, calW * 0.31].map(x => {
    const b = new M.RoundedRectangle({
      width: 0.2,
      height: 0.58,
      cornerRadius: 0.09,
      color: BLUE,
      strokeWidth: 1
    });

    b.setFill(BLUE, 1);
    b.moveTo(pt(x, calY + calH / 2));
    return b;
  });

  const calendarLabel = text(
    "CAMPUS DESK",
    21, BLUE, 0, headerY
  );

  const dayY = calY + 0.05;

  const fridayGlow = new M.RoundedRectangle({
    width: calW - 0.85,
    height: P ? 1.75 : 1.48,
    cornerRadius: 0.2,
    color: CYAN,
    strokeWidth: 2.5
  });

  fridayGlow.setFill(CYAN, 0.09);
  fridayGlow.moveTo(pt(0, dayY));

  const friday = text(
    "FRIDAY",
    P ? 43 : 49,
    CYAN,
    0, dayY,
    calW - 1.25
  );

  const rosterDay = text(
    "Post the work schedule",
    P ? 23 : 25,
    C.ink,
    0,
    calY - calH / 2 + 0.64,
    calW - 0.6
  );

  const calendar = group(
    calendarBack,
    calHeader,
    ...binding,
    calendarLabel,
    fridayGlow,
    friday,
    rosterDay
  );

  const part = pill("SIMULATION · PART 4", C.violet, 18);
  part.moveTo(pt(0, P ? 4.2 : 2.65));

  await until(S(0));
  await enter(calendar);

  await until(S(1));
  await enter(part);

  await until(S(2));
  await leave(part);

  await play(
    new M.Indicate(fridayGlow, {
      color: CYAN,
      runTime: 1.1
    })
  );

  // -------------------------------------------------------
  // 3–4: Two possible rosters, one fair comparison
  // -------------------------------------------------------

  const cardW = P ? 5.9 : 5.35;
  const cardH = P ? 2.65 : 3.0;

  const baseX = P ? 0 : -2.95;
  const extraX = P ? 0 : 2.95;
  const baseY = P ? 1.9 : 0.25;
  const extraY = P ? -1.1 : 0.25;

  function rosterCard(x, y, extra) {
    const color = extra ? ORANGE : BLUE;
    const back = panel(x, y, cardW, cardH, color);

    const label = text(
      extra ? "EXTRA CLERK" : "BASE ROSTER",
      24,
      color,
      x,
      y + cardH / 2 - 0.44,
      cardW - 0.45
    );

    const iconY = y + 0.03;
    const icons = extra
      ? [
          person(x - 0.61, iconY, BLUE, 1.13),
          person(x + 0.61, iconY, ORANGE, 1.13)
        ]
      : [person(x, iconY, BLUE, 1.13)];

    const footer = text(
      extra ? "12 extra coins" : "Keep current coverage",
      extra ? 27 : 21,
      extra ? GOLD : C.ink,
      x,
      y - cardH / 2 + 0.47,
      cardW - 0.45
    );

    return group(back, label, ...icons, footer);
  }

  const baseCard = rosterCard(baseX, baseY, false);
  const extraCard = rosterCard(extraX, extraY, true);

  const busyHour = text(
    "During the busiest hour",
    22,
    C.muted,
    0,
    P ? 4.0 : 2.35
  );

  await until(S(3));
  await clear();

  await enter(busyHour, baseCard);

  await enter(extraCard);

  const fairY = P ? -3.65 : -2.05;

  const fairBox = panel(
    0,
    fairY,
    P ? 6.2 : 9.7,
    P ? 1.4 : 0.83,
    GREEN
  );

  const fairText = P
    ? group(
        text(
          "Same arrivals",
          22, GREEN, 0, fairY + 0.27, 5.7
        ),
        text(
          "Same service times",
          22, GREEN, 0, fairY - 0.27, 5.7
        )
      )
    : text(
        "Same arrivals  ·  Same service times",
        23, GREEN, 0, fairY, 9.1
      );

  const fair = group(fairBox, fairText);

  await until(S(4));
  await enter(fair);

  // -------------------------------------------------------
  // 5–6: A clock above the waiting timeline
  // -------------------------------------------------------

  const clockX = 0;
  const clockY = P ? 2.75 : 1.49;
  const clockR = P ? 1.13 : 0.78;

  const clockFace = new M.Circle({
    radius: clockR,
    color: C.ink,
    strokeWidth: 2.5
  });

  clockFace.setFill(C.card, 0.98);
  clockFace.moveTo(pt(clockX, clockY));

  const clockTicks = [];

  for (let k = 0; k < 12; k++) {
    const a = Math.PI / 2 - k * Math.PI / 6;
    const r1 = clockR * (k % 3 === 0 ? 0.77 : 0.86);
    const r2 = clockR * 0.94;

    clockTicks.push(
      line(
        clockX + r1 * Math.cos(a),
        clockY + r1 * Math.sin(a),
        clockX + r2 * Math.cos(a),
        clockY + r2 * Math.sin(a),
        k % 3 === 0 ? C.ink : C.muted,
        k % 3 === 0 ? 2.5 : 1.4
      )
    );
  }

  const clockHub = circle(
    clockX, clockY, 0.045, C.ink
  );

  const clock = group(
    clockFace, ...clockTicks, clockHub
  );

  function hands(minute) {
    const ma = Math.PI / 2 - minute * Math.PI / 30;
    const ha = Math.PI / 2 - minute * Math.PI / 360;

    return group(
      line(
        clockX, clockY,
        clockX + clockR * 0.49 * Math.cos(ha),
        clockY + clockR * 0.49 * Math.sin(ha),
        C.ink, 4
      ),
      line(
        clockX, clockY,
        clockX + clockR * 0.76 * Math.cos(ma),
        clockY + clockR * 0.76 * Math.sin(ma),
        CYAN, 3.5
      )
    );
  }

  const timelineY = P ? -0.7 : -0.38;
  const timelineW = P ? 5.7 : 9.0;

  const joinX = -timelineW / 2;
  const helpX = timelineW / 2;

  const timeline = line(
    joinX, timelineY,
    helpX, timelineY,
    C.muted, 3
  );

  const timelineTitle = text(
    "Measuring the wait",
    P ? 26 : 23,
    C.ink,
    0,
    P ? 0.95 : 0.35
  );

  const timelineBase = group(timeline, timelineTitle);

  await until(S(5));
  await clear();
  await enter(timelineBase);

  await until(S(6));
  await enter(clock);

  // -------------------------------------------------------
  // 7: From joining at 12:02 to help starting at 12:06
  // -------------------------------------------------------

  const currentHands = hands(2);

  const startHalo = circle(
    joinX, timelineY, 0.25, CYAN, 0.12, 0
  );

  const startDot = new M.Dot({
    point: pt(joinX, timelineY),
    radius: 0.105,
    color: CYAN
  });

  const endHalo = circle(
    helpX, timelineY, 0.25, PINK, 0.12, 0
  );

  const endDot = new M.Dot({
    point: pt(helpX, timelineY),
    radius: 0.105,
    color: PINK
  });

  const startTime = text(
    "12:02",
    P ? 29 : 32,
    CYAN,
    joinX,
    timelineY - 0.56,
    P ? 2.4 : 3.0
  );

  const endTime = text(
    "12:06",
    P ? 29 : 32,
    PINK,
    helpX,
    timelineY - 0.56,
    P ? 2.4 : 3.0
  );

  const startLabel = text(
    "Joins line",
    19,
    C.ink,
    joinX,
    timelineY - 1.02,
    P ? 2.3 : 3.0
  );

  const endLabel = text(
    "Help begins",
    19,
    C.ink,
    helpX,
    timelineY - 1.02,
    P ? 2.3 : 3.0
  );

  const start = group(
    startHalo, startDot, startTime, startLabel
  );

  const end = group(
    endHalo, endDot, endTime, endLabel
  );

  const waitingLine = line(
    joinX + 0.12,
    timelineY,
    helpX - 0.12,
    timelineY,
    CYAN,
    7
  );

  const minuteTicks = [1, 2, 3].map(k => {
    const x = joinX + k * timelineW / 4;

    return line(
      x, timelineY - 0.12,
      x, timelineY + 0.12,
      C.ink, 2
    );
  });

  const divisions = group(...minuteTicks);

  await until(S(7));
  await enter(currentHands, start);

  active.add(waitingLine);

  await play(
    new M.Create(waitingLine, { runTime: 1.8 }),
    new M.Transform(currentHands, hands(6), {
      runTime: 1.8
    })
  );

  await enter(divisions, end);

  // -------------------------------------------------------
  // 8: The four-minute wait
  // -------------------------------------------------------

  const equationY = P ? -3.0 : -2.18;

  const waitEquation = text(
    "6 − 2 = 4 minutes",
    P ? 34 : 37,
    GOLD,
    0,
    equationY,
    FW - 1.2
  );

  const waitTag = pill("WAITING TIME", CYAN, 18);

  waitTag.moveTo(
    pt(0, timelineY + (P ? 0.48 : 0.31))
  );

  await until(S(8));
  await leave(timelineBase);

  // Replace the original baseline with the highlighted interval.
  // All visible objects remain independent scene roots.

  await enter(waitTag, waitEquation);

  await play(
    new M.Indicate(endDot, {
      color: PINK,
      runTime: 0.9
    })
  );

  // -------------------------------------------------------
  // 9: Mean wait = total wait divided by student count
  // -------------------------------------------------------

  const formulaY = P ? 0.3 : 0.1;
  const fractionW = P ? 5.9 : 6.8;

  const meanBack = panel(
    0,
    formulaY,
    P ? 6.6 : 10.4,
    P ? 4.3 : 4.0,
    CYAN
  );

  const meanTitle = text(
    "MEAN = AVERAGE",
    25,
    CYAN,
    0,
    formulaY + 1.42,
    P ? 6.0 : 9.4
  );

  const numerator = text(
    "Total of all waits",
    P ? 30 : 33,
    GOLD,
    0,
    formulaY + 0.49,
    fractionW - 0.25
  );

  const fractionBar = line(
    -fractionW / 2,
    formulaY - 0.02,
    fractionW / 2,
    formulaY - 0.02,
    C.ink,
    3
  );

  const denominator = text(
    "Number of students",
    P ? 27 : 31,
    C.ink,
    0,
    formulaY - 0.55,
    fractionW - 0.25
  );

  const unit = text(
    "Mean wait in minutes",
    21,
    C.muted,
    0,
    formulaY - 1.43
  );

  const meanFormula = group(
    meanBack,
    meanTitle,
    numerator,
    fractionBar,
    denominator,
    unit
  );

  await until(S(9));
  await clear();
  await enter(meanFormula);

  // -------------------------------------------------------
  // 10: Strict target — below five minutes
  // -------------------------------------------------------

  const scaleY = P ? -0.5 : -0.22;
  const scaleW = P ? 6.05 : 10.5;
  const scaleLeft = -scaleW / 2;

  const nx = v => scaleLeft + v * scaleW / 8;
  const targetX = nx(5);
  const markerR = P ? 0.135 : 0.14;

  const targetTitle = text(
    "Mean wait < 5 minutes",
    P ? 32 : 38,
    GREEN,
    0,
    P ? 3.05 : 2.03,
    FW - 1.3
  );

  const passZone = new M.Rectangle({
    width: targetX - nx(0),
    height: P ? 1.17 : 0.92,
    color: GREEN,
    strokeWidth: 0
  });

  passZone.setFill(GREEN, 0.16);

  passZone.moveTo(
    pt(
      (targetX + nx(0)) / 2,
      scaleY + (P ? 0.585 : 0.46)
    )
  );

  const failZone = new M.Rectangle({
    width: nx(8) - targetX,
    height: P ? 1.17 : 0.92,
    color: PINK,
    strokeWidth: 0
  });

  failZone.setFill(PINK, 0.09);

  failZone.moveTo(
    pt(
      (targetX + nx(8)) / 2,
      scaleY + (P ? 0.585 : 0.46)
    )
  );

  const passLabel = text(
    "Meets target",
    P ? 20 : 25,
    GREEN,
    (nx(0) + targetX) / 2,
    scaleY + (P ? 0.58 : 0.46),
    targetX - nx(0) - 0.2
  );

  const failLabel = text(
    "Misses",
    P ? 19 : 24,
    PINK,
    (targetX + nx(8)) / 2,
    scaleY + (P ? 0.58 : 0.46),
    nx(8) - targetX - 0.15
  );

  const scalePass = line(
    nx(0), scaleY,
    targetX - markerR, scaleY,
    GREEN, 5
  );

  const scaleFail = line(
    targetX + markerR, scaleY,
    nx(8), scaleY,
    C.muted, 3
  );

  const arrowHead = group(
    line(
      nx(8) - 0.2, scaleY + 0.12,
      nx(8), scaleY, C.muted, 2
    ),
    line(
      nx(8) - 0.2, scaleY - 0.12,
      nx(8), scaleY, C.muted, 2
    )
  );

  const scaleTicks = [];

  for (let v = 0; v <= 8; v++) {
    const x = nx(v);

    if (v !== 5) {
      scaleTicks.push(
        line(
          x, scaleY - 0.09,
          x, scaleY + 0.09,
          C.muted, 2
        )
      );
    }

    scaleTicks.push(
      text(
        String(v),
        v === 5 ? 27 : 19,
        v === 5 ? GOLD : C.muted,
        x,
        scaleY - 0.4,
        scaleW / 8
      )
    );
  }

  const openMarker = new M.Circle({
    radius: markerR,
    color: GOLD,
    strokeWidth: 3.5
  });

  openMarker.setFill(GOLD, 0);
  openMarker.moveTo(pt(targetX, scaleY));

  const boundary = new M.DashedLine({
    start: pt(targetX, scaleY + markerR + 0.08),
    end: pt(targetX, scaleY + (P ? 1.62 : 1.31)),
    color: GOLD
  });

  const boundaryLabel = text(
    "Exactly 5 misses",
    P ? 24 : 27,
    GOLD,
    0,
    P ? -2.32 : -1.83,
    FW - 1.3
  );

  const scaleUnit = text(
    "Mean wait (minutes)",
    20,
    C.muted,
    0,
    scaleY - 0.94
  );

  const targetScale = group(
    passZone,
    failZone,
    passLabel,
    failLabel,
    scalePass,
    scaleFail,
    arrowHead,
    ...scaleTicks,
    boundary,
    scaleUnit
  );

  await until(S(10));
  await clear();

  await enter(targetTitle, targetScale);
  await enter(openMarker, boundaryLabel);

  await play(
    new M.Indicate(openMarker, {
      color: GOLD,
      runTime: 0.9
    })
  );

  // -------------------------------------------------------
  // 11: Hold the target, then leave an empty stage
  // -------------------------------------------------------

  await until(S(11));

  await play(
    new M.Indicate(targetTitle, {
      color: GREEN,
      runTime: 0.8
    })
  );

  await until(Math.max(S(11), E(11) - 0.65));
  await clear();
}
