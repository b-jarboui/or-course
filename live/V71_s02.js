// STEP 02
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Layout note: in Step 01, use stageY = P ? 0.72 : 1.80
  // to give the staged arrival card extra portrait clearance.
  // Both modules use the supplied engine API; browser rendering
  // has not been executed against the actual lesson engine.

  const BLUE = "#60A5FA";
  const GOLD = C.amber || "#FBBF24";
  const GREEN = C.green || "#4ADE80";
  const CYAN = C.cyan || "#22D3EE";
  const INK = C.ink;
  const MUTED = C.muted;
  const CARD = C.card;

  const DX = P ? 0 : -3.25;
  const DY = P ? 2.50 : 0.35;
  const RX = P ? 0 : 3.30;
  const CLOCK = [DX, P ? 4.65 : 2.45, 0];

  const pos = (x, y) => [x, y, 0];

  function txt(s, size, color, x, y, maxW = 5, bold = false) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxW) t.scale(maxW / t.getWidth());
    t.moveTo(pos(x, y));
    return t;
  }

  function rect(x, y, w, h, color, fill = CARD,
                opacity = 0.95, radius = 0.16, sw = 2) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth: sw
    });
    r.setFill(fill, opacity);
    r.moveTo(pos(x, y));
    return r;
  }

  function line(x1, y1, x2, y2, color, sw = 2) {
    return new M.Line({
      start: pos(x1, y1),
      end: pos(x2, y2),
      color,
      strokeWidth: sw
    });
  }

  function circle(x, y, radius, color, opacity = 1) {
    const c = new M.Circle({
      radius,
      color,
      strokeWidth: 2
    });
    c.setFill(color, opacity);
    c.moveTo(pos(x, y));
    return c;
  }

  const fadeIn = (...objects) =>
    objects.map(o => new M.FadeIn(o));

  const fadeOut = (...objects) =>
    objects.map(o => new M.FadeOut(o));

  // -------------------------------------------------------
  // SERVICE DESK
  // Identical position, geometry and colours to Step 01.
  // -------------------------------------------------------

  const SX = DX - 1.42;
  const WX = DX + 1.53;
  const CHAIR_Y = DY - 0.40;

  const servicePanel = rect(
    SX, DY + 0.12, 2.75, 2.70,
    MUTED, CARD, 0.40, 0.22, 1.5
  );

  const waitingPanel = rect(
    WX, DY + 0.12, 2.65, 2.70,
    MUTED, CARD, 0.40, 0.22, 1.5
  );

  const clerkHead = circle(
    SX, DY + 1.12, 0.17, INK, 0.92
  );

  const clerkBody = rect(
    SX, DY + 0.83, 0.66, 0.43,
    INK, INK, 0.78, 0.17, 1
  );

  const counter = rect(
    SX, DY + 0.54, 2.25, 0.48,
    MUTED, CARD, 1, 0.10, 2.5
  );

  const counterLabel = txt(
    "CLERK", 16, INK,
    SX, DY + 0.54, 1.8, true
  );

  const clerk = new M.VGroup(
    clerkBody, clerkHead, counter, counterLabel
  );

  const chairBack = rect(
    SX, CHAIR_Y - 0.37, 1.18, 0.21,
    MUTED, MUTED, 0.40, 0.08, 2
  );

  const chairSeat = rect(
    SX, CHAIR_Y, 1.08, 0.65,
    MUTED, CARD, 0.95, 0.15, 2.5
  );

  const chairLeft = line(
    SX - 0.68, CHAIR_Y - 0.25,
    SX - 0.68, CHAIR_Y + 0.25,
    MUTED, 3
  );

  const chairRight = line(
    SX + 0.68, CHAIR_Y - 0.25,
    SX + 0.68, CHAIR_Y + 0.25,
    MUTED, 3
  );

  const chair = new M.VGroup(
    chairBack, chairSeat, chairLeft, chairRight
  );

  const waitingSlot = rect(
    WX, DY - 0.04, 1.48, 1.14,
    MUTED, CARD, 0.10, 0.16, 2
  );

  const waitingTitle = txt(
    "WAITING SPACE", 16, INK,
    WX, DY + 1.03, 2.25, true
  );

  const freeLabel = txt(
    "FREE", 19, GREEN,
    SX, DY - 0.92, 2.0, true
  );

  const busyLabel = txt(
    "IN SERVICE", 17, CYAN,
    SX, DY - 0.92, 2.15, true
  );

  const emptyLabel = txt(
    "EMPTY", 19, MUTED,
    WX, DY - 0.92, 2.0, true
  );

  const service = new M.VGroup(
    servicePanel, clerk, chair
  );

  const waiting = new M.VGroup(
    waitingPanel, waitingSlot, waitingTitle
  );

  // -------------------------------------------------------
  // SIMULATION CLOCK
  // Remains at minute 1 while we calculate a future departure.
  // -------------------------------------------------------

  function clockNumber(minute) {
    return txt(
      String(minute), P ? 43 : 38, INK,
      CLOCK[0] - 0.60, CLOCK[1], 0.9, true
    );
  }

  const clockBack = rect(
    CLOCK[0], CLOCK[1],
    3.28, 0.94,
    BLUE, CARD, 0.96, 0.20, 2
  );

  const clockDivider = line(
    CLOCK[0] + 0.02, CLOCK[1] - 0.26,
    CLOCK[0] + 0.02, CLOCK[1] + 0.26,
    MUTED, 1.5
  );

  const clockUnit = txt(
    "MINUTE", 17, BLUE,
    CLOCK[0] + 0.80, CLOCK[1], 1.35, true
  );

  const clockFace = new M.VGroup(
    clockBack, clockDivider, clockUnit
  );

  let minuteNumber = clockNumber(1);

  // -------------------------------------------------------
  // JOB TOKEN
  // Blue identifies an arriving job.
  // Cyan identifies a job receiving service.
  // -------------------------------------------------------

  function jobToken(x, y, n, color, w = 1.02, h = 0.53) {
    const back = rect(
      x, y, w, h,
      color, color, 0.21, 0.11, 2.5
    );

    const name = txt(
      `JOB ${n}`, 18, color,
      x, y, w - 0.13, true
    );

    return new M.VGroup(back, name);
  }

  const ARRIVAL_Y = P ? -0.05 : 0.40;

  const arrivalLabel = txt(
    "ARRIVAL · MINUTE 1", 22, BLUE,
    RX, ARRIVAL_Y + 0.79, 5.6, true
  );

  const job1 = jobToken(
    RX, ARRIVAL_Y, 1, BLUE,
    2.45, 0.93
  );

  const startLabel = txt(
    "Starts immediately", 25, GREEN,
    RX, ARRIVAL_Y + 0.44, 5.7, true
  );

  const startMinute = txt(
    "Minute 1", 32, INK,
    RX, ARRIVAL_Y - 0.33, 5.7, true
  );

  // -------------------------------------------------------
  // SERVICE BAR
  // The three equal blocks represent service duration.
  // Future minute labels stay hidden until the answer reveal.
  // -------------------------------------------------------

  const BAR_W = P ? 5.85 : 5.28;
  const BAR_Y = P ? -0.05 : 0.74;
  const BAR_H = 0.70;
  const BX0 = RX - BAR_W / 2;
  const UNIT = BAR_W / 3;

  const n2x = minute => BX0 + (minute - 1) * UNIT;

  const barTitle = txt(
    "JOB 1 · SERVICE", 23, INK,
    RX, BAR_Y + 1.00, BAR_W, true
  );

  const barDuration = txt(
    "3 minutes", 25, CYAN,
    RX, BAR_Y + 0.55, BAR_W, true
  );

  function serviceBlock(i, filled = false) {
    return rect(
      BX0 + (i + 0.5) * UNIT,
      BAR_Y,
      UNIT - 0.065,
      BAR_H,
      CYAN,
      CYAN,
      filled ? 0.72 : 0.11,
      0.09,
      2
    );
  }

  const blocks = [0, 1, 2].map(i => serviceBlock(i));

  const axisY = BAR_Y - 0.56;

  const axis = line(
    BX0, axisY,
    BX0 + BAR_W, axisY,
    MUTED, 2
  );

  const ticks = [1, 2, 3, 4].map(n =>
    line(
      n2x(n), axisY - 0.10,
      n2x(n), axisY + 0.10,
      MUTED, 2
    )
  );

  function minuteLabel(n, color = MUTED) {
    return txt(
      String(n), 23, color,
      n2x(n), axisY - 0.30, 0.65, true
    );
  }

  const minuteLabels = [
    minuteLabel(1, CYAN),
    minuteLabel(2),
    minuteLabel(3),
    minuteLabel(4, GOLD)
  ];

  const axisUnit = txt(
    "Minutes", 16, MUTED,
    RX, axisY - 0.68, BAR_W
  );

  function serviceMarker(n, color = CYAN) {
    const x = n2x(n);
    const y = BAR_Y;

    const halo = new M.Dot({
      point: pos(x, y),
      radius: 0.23,
      color
    });
    halo.setFill(color, 0.17);

    const dot = new M.Dot({
      point: pos(x, y),
      radius: 0.105,
      color
    });

    return new M.VGroup(halo, dot);
  }

  let marker = serviceMarker(1);

  // -------------------------------------------------------
  // YOUR TURN
  // Separate prompt beneath the bar, never covering it.
  // Seven ring segments disappear over seven seconds.
  // The ring uses coordinate-defined strokes so that all
  // segments remain exactly concentric.
  // -------------------------------------------------------

  const QUIZ_Y = P ? -2.28 : -1.90;
  const QUIZ_W = P ? 6.40 : 5.75;
  const QUIZ_H = 1.42;

  const RING_X = RX + QUIZ_W / 2 - 0.83;
  const RING_Y = QUIZ_Y;
  const RING_R = 0.46;

  const quizBack = rect(
    RX, QUIZ_Y, QUIZ_W, QUIZ_H,
    GOLD, CARD, 0.96, 0.20, 2
  );

  const quizTitle = txt(
    "YOUR TURN", 22, GOLD,
    RX - 0.63, QUIZ_Y + 0.32,
    QUIZ_W - 2.35, true
  );

  const quizQuestion = txt(
    "When will Job 1 leave?", 21, INK,
    RX - 0.63, QUIZ_Y - 0.29,
    QUIZ_W - 2.20, true
  );

  const ringTrack = new M.Circle({
    radius: RING_R,
    color: MUTED,
    strokeWidth: 3
  });
  ringTrack.setFill(CARD, 0);
  ringTrack.moveTo(pos(RING_X, RING_Y));

  function ringSegment(i) {
    const gap = 0.055;
    const span = Math.PI * 2 / 7;

    const start = Math.PI / 2 - i * span - gap;
    const end = Math.PI / 2 - (i + 1) * span + gap;

    const count = 12;
    const pieces = [];

    for (let j = 0; j < count; j++) {
      const a = start + (end - start) * j / count;
      const b = start + (end - start) * (j + 1) / count;

      pieces.push(
        line(
          RING_X + RING_R * Math.cos(a),
          RING_Y + RING_R * Math.sin(a),
          RING_X + RING_R * Math.cos(b),
          RING_Y + RING_R * Math.sin(b),
          GOLD,
          5
        )
      );
    }

    return new M.VGroup(...pieces);
  }

  const ringSegments = Array.from(
    { length: 7 },
    (_, i) => ringSegment(i)
  );

  const pauseMark = new M.VGroup(
    rect(
      RING_X - 0.09, RING_Y,
      0.075, 0.24,
      GOLD, GOLD, 1, 0.025, 0
    ),
    rect(
      RING_X + 0.09, RING_Y,
      0.075, 0.24,
      GOLD, GOLD, 1, 0.025, 0
    )
  );

  const quiz = new M.VGroup(
    quizBack,
    quizTitle,
    quizQuestion,
    ringTrack,
    pauseMark
  );

  // -------------------------------------------------------
  // DEPARTURE CALCULATION
  // -------------------------------------------------------

  const FORMULA_Y = QUIZ_Y;

  const formula = new M.VGroup(
    rect(
      RX, FORMULA_Y, QUIZ_W, 1.26,
      GOLD, CARD, 0.96, 0.17, 2
    ),
    txt(
      "1 + 3 = 4", 38, GOLD,
      RX, FORMULA_Y + 0.18,
      QUIZ_W - 0.55, true
    ),
    txt(
      "Departure at minute 4", 19, INK,
      RX, FORMULA_Y - 0.38,
      QUIZ_W - 0.55, true
    )
  );

  // -------------------------------------------------------
  // FUTURE-EVENT CALENDAR
  // Earlier events are placed to the left.
  // Blue = arrival. Gold = departure.
  // -------------------------------------------------------

  const CAL_Y = P ? -1.25 : -0.25;
  const CAL_W = P ? 6.45 : 5.95;
  const CAL_H = 2.38;

  const EVENT_W = (CAL_W - 0.60) / 2;
  const EVENT_H = 1.31;

  const EARLY_X = RX - CAL_W / 4;
  const LATE_X = RX + CAL_W / 4;
  const EVENT_Y = CAL_Y - 0.30;

  const calendarBack = rect(
    RX, CAL_Y, CAL_W, CAL_H,
    MUTED, CARD, 0.48, 0.20, 1.5
  );

  const calendarTitle = txt(
    "FUTURE-EVENT CALENDAR",
    P ? 21 : 19, INK,
    RX, CAL_Y + 0.84,
    CAL_W - 0.35, true
  );

  const calendarRule = line(
    RX - CAL_W / 2 + 0.23, CAL_Y + 0.52,
    RX + CAL_W / 2 - 0.23, CAL_Y + 0.52,
    MUTED, 1
  );

  const calendar = new M.VGroup(
    calendarBack, calendarTitle, calendarRule
  );

  function eventCard(x, y, type, minute, job, color) {
    const back = rect(
      x, y, EVENT_W, EVENT_H,
      color, CARD, 0.98, 0.14, 2.4
    );

    const stripe = rect(
      x, y + EVENT_H / 2 - 0.075,
      EVENT_W - 0.27, 0.055,
      color, color, 1, 0.025, 0
    );

    const heading = txt(
      type.toUpperCase(), 17, color,
      x, y + 0.39,
      EVENT_W - 0.25, true
    );

    const time = txt(
      String(minute), 37, color,
      x, y - 0.015,
      EVENT_W - 0.30, true
    );

    const jobName = txt(
      `Job ${job}`, 17, INK,
      x, y - 0.43,
      EVENT_W - 0.25
    );

    return new M.VGroup(
      back, stripe, heading, time, jobName
    );
  }

  const STAGE_Y = P ? 0.57 : 1.84;

  const departure1 = eventCard(
    LATE_X, STAGE_Y,
    "Departure", 4, 1, GOLD
  );

  const arrival2 = eventCard(
    EARLY_X, STAGE_Y,
    "Arrival", 2, 2, BLUE
  );

  const nextLabel = txt(
    "EARLIEST EVENT", 17, BLUE,
    EARLY_X, CAL_Y - 1.53,
    EVENT_W, true
  );

  const laterLabel = txt(
    "STAYS SCHEDULED", 16, GOLD,
    LATE_X, CAL_Y - 1.53,
    EVENT_W, true
  );

  // -------------------------------------------------------
  // SENTENCE 0: Job 1 arrives at the empty chair.
  // -------------------------------------------------------

  await until(S(0));

  await play(
    ...fadeIn(
      service,
      waiting,
      clockFace,
      minuteNumber,
      freeLabel,
      emptyLabel
    )
  );

  await play(
    ...fadeIn(arrivalLabel, job1),
    new M.Indicate(chair, {
      color: GREEN,
      runTime: 0.85
    })
  );

  // -------------------------------------------------------
  // SENTENCE 1: Job 1 starts immediately at minute 1.
  // -------------------------------------------------------

  await until(S(1));

  await play(
    ...fadeOut(arrivalLabel, freeLabel)
  );

  await play(
    new M.Transform(
      job1,
      jobToken(SX, CHAIR_Y, 1, CYAN),
      { pathArc: P ? 0.15 : -0.15, runTime: 1.25 }
    )
  );

  await play(
    ...fadeIn(busyLabel, startLabel, startMinute)
  );

  // -------------------------------------------------------
  // SENTENCE 2: Work out when the service will end.
  // -------------------------------------------------------

  await until(S(2));

  await play(
    ...fadeOut(startLabel, startMinute)
  );

  await play(
    ...fadeIn(barTitle, barDuration),
    new M.Create(axis),
    new M.LaggedStart(
      blocks.map(b => new M.FadeIn(b)),
      { lagRatio: 0.18, runTime: 0.9 }
    )
  );

  await play(
    new M.FadeIn(new M.VGroup(...ticks)),
    ...fadeIn(minuteLabels[0], axisUnit, marker)
  );

  // -------------------------------------------------------
  // SENTENCE 3: Your turn.
  // Keep the service bar and start time visible.
  // Do not reveal the answer or the future tick labels.
  // -------------------------------------------------------

  await until(S(3));

  await play(
    new M.FadeIn(quiz, { runTime: 0.6 }),
    ...fadeIn(...ringSegments)
  );

  // -------------------------------------------------------
  // SENTENCE 4: Seven-second thinking pause.
  // Each of the seven segments fades during its second.
  // The narration timeline must contain the intended pause.
  // -------------------------------------------------------

  await until(S(4));

  await play(
    new M.LaggedStart(
      ringSegments.map(segment =>
        new M.FadeOut(segment, { runTime: 1 })
      ),
      {
        lagRatio: 1,
        runTime: 7
      }
    )
  );

  // -------------------------------------------------------
  // SENTENCE 5: Follow the service bar from 1 to 2, 3, 4.
  // This is a calculation, not an advance of simulation time.
  // -------------------------------------------------------

  await until(S(5));

  await play(
    new M.FadeOut(quiz, { runTime: 0.4 })
  );

  const travelTime = Math.min(
    1.15,
    Math.max(
      0.40,
      (E(5) - S(5) - 0.65) / 3
    )
  );

  for (let i = 0; i < 3; i++) {
    const nextMinute = i + 2;
    const color = nextMinute === 4 ? GOLD : CYAN;

    await play(
      new M.Transform(
        blocks[i],
        serviceBlock(i, true),
        { runTime: travelTime }
      ),
      new M.Transform(
        marker,
        serviceMarker(nextMinute, color),
        { pathArc: 0, runTime: travelTime }
      ),
      new M.FadeIn(
        minuteLabels[i + 1],
        { runTime: travelTime }
      )
    );
  }

  // -------------------------------------------------------
  // SENTENCE 6: 1 + 3 = 4.
  // The complete bar remains visible above the answer.
  // -------------------------------------------------------

  await until(S(6));

  await play(
    new M.FadeIn(formula),
    new M.Indicate(minuteLabels[3], {
      color: GOLD,
      runTime: 1
    })
  );

  // -------------------------------------------------------
  // SENTENCE 7: Schedule Departure 1 at minute 4.
  // Remove the calculation before introducing the calendar.
  // -------------------------------------------------------

  await until(S(7));

  await play(
    new M.FadeOut(
      new M.VGroup(
        barTitle,
        barDuration,
        ...blocks,
        axis,
        ...ticks,
        ...minuteLabels,
        axisUnit,
        marker,
        formula
      ),
      { runTime: 0.65 }
    )
  );

  await play(
    new M.FadeIn(calendar),
    new M.FadeIn(departure1)
  );

  await play(
    new M.Transform(
      departure1,
      eventCard(
        LATE_X, EVENT_Y,
        "Departure", 4, 1, GOLD
      ),
      { pathArc: 0, runTime: 1.05 }
    )
  );

  // -------------------------------------------------------
  // SENTENCE 8: Schedule the next arrival, Job 2 at minute 2.
  // Departure 1 remains in the calendar.
  // -------------------------------------------------------

  await until(S(8));

  await play(
    new M.FadeIn(arrival2, { runTime: 0.55 })
  );

  await play(
    new M.Transform(
      arrival2,
      eventCard(
        EARLY_X, EVENT_Y,
        "Arrival", 2, 2, BLUE
      ),
      { pathArc: 0, runTime: 1.1 }
    )
  );

  // -------------------------------------------------------
  // SENTENCE 9: Compare the two event times.
  // Arrival at 2 comes before departure at 4.
  // -------------------------------------------------------

  await until(S(9));

  const compareY = P ? -3.20 : -2.03;

  const comparison = txt(
    "2 < 4", 34, INK,
    RX, compareY, CAL_W - 0.6, true
  );

  await play(
    new M.FadeIn(comparison)
  );

  await play(
    new M.Indicate(arrival2, {
      color: BLUE,
      runTime: 0.9
    })
  );

  // -------------------------------------------------------
  // SENTENCE 10: Jump to the earliest event.
  // Advance the actual simulation clock from 1 to 2.
  // Departure at 4 must remain on the calendar.
  // -------------------------------------------------------

  await until(S(10));

  await play(new M.FadeOut(comparison));

  await play(
    ...fadeIn(nextLabel, laterLabel)
  );

  await play(
    new M.Transform(
      minuteNumber,
      clockNumber(2),
      { runTime: 1.2 }
    ),
    new M.Indicate(arrival2, {
      color: BLUE,
      runTime: 1.2
    })
  );

  // -------------------------------------------------------
  // SENTENCE 11: Job 1 is still receiving service.
  // Job 2 has arrived, but its destination is not yet decided.
  // Do not place Job 2 into the waiting space in this step.
  // -------------------------------------------------------

  await until(S(11));

  await play(
    ...fadeOut(nextLabel, laterLabel)
  );

  const occupiedNote = txt(
    "JOB 1 STILL IN SERVICE", 20, CYAN,
    RX, compareY, CAL_W - 0.45, true
  );

  await play(
    new M.FadeIn(occupiedNote),
    new M.Indicate(job1, {
      color: CYAN,
      runTime: 0.95
    })
  );

  // Final state:
  // Clock = 2.
  // Job 1 occupies the chair.
  // Waiting space is empty.
  // Job 2 arrival is due.
  // Job 1 departure remains scheduled at 4.

  await until(Math.max(S(11), E(11) - 0.85));

  await play(
    new M.FadeOut(
      new M.VGroup(
        service,
        waiting,
        clockFace,
        minuteNumber,
        job1,
        busyLabel,
        emptyLabel,
        calendar,
        arrival2,
        departure1,
        occupiedNote
      ),
      { runTime: 0.75 }
    )
  );
}
