// STEP 01
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const BLUE = "#60A5FA";
  const GREEN = C.green || "#4ADE80";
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
  // Matching geometry is used in Step 02.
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

  // The clerk, behind the counter.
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

  // Empty service chair, seen from above.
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

  // One outlined waiting space.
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
  // CLOCK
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

  let minuteNumber = clockNumber(0);

  // -------------------------------------------------------
  // JOB CARDS
  // All times are in minutes.
  // Same topology for job and event cards enables a smooth
  // transformation from the schedule to the event calendar.
  // -------------------------------------------------------

  const CW = P ? 6.20 : 5.65;
  const CH = P ? 1.06 : 1.00;
  const ROWS = P
    ? [0.05, -1.20, -2.45]
    : [1.10, -0.12, -1.34];

  function card(x, y, heading, first, second,
                color = BLUE, opacity = 0.96) {
    const back = rect(
      x, y, CW, CH,
      color, CARD, opacity, 0.16, 2
    );

    const stripe = rect(
      x - CW / 2 + 0.12, y,
      0.09, CH - 0.25,
      color, color, 1, 0.035, 0
    );

    const divider = line(
      x - CW * 0.15, y - CH * 0.30,
      x - CW * 0.15, y + CH * 0.30,
      MUTED, 1
    );

    const name = txt(
      heading, P ? 23 : 21, color,
      x - CW * 0.31, y,
      CW * 0.29, true
    );

    const a = txt(
      first, P ? 20 : 18, INK,
      x + CW * 0.16, y + 0.21,
      CW * 0.58, true
    );

    const b = txt(
      second, P ? 17 : 16, MUTED,
      x + CW * 0.16, y - 0.22,
      CW * 0.58
    );

    return new M.VGroup(
      back, stripe, divider, name, a, b
    );
  }

  const jobs = [
    card(RX, ROWS[0], "JOB 1", "Arrives at 1", "Service: 3 min"),
    card(RX, ROWS[1], "JOB 2", "Arrives at 2", "Service: 2 min"),
    card(RX, ROWS[2], "JOB 3", "Arrives at 7", "Service: 4 min")
  ];

  const jobHeading = txt(
    "KNOWN JOBS · MINUTES", 18, MUTED,
    RX, ROWS[0] + 0.79, CW, true
  );

  // -------------------------------------------------------
  // FUTURE-EVENT CALENDAR
  // A single clean slot, with no irrelevant scheduled events.
  // -------------------------------------------------------

  const CAL_Y = P ? -0.94 : -0.05;

  const calendarBack = rect(
    RX, CAL_Y, CW + 0.25, 2.23,
    MUTED, CARD, 0.50, 0.20, 1.5
  );

  const calendarHeading = txt(
    "FUTURE-EVENT CALENDAR",
    P ? 20 : 19, INK,
    RX, CAL_Y + 0.77, CW - 0.25, true
  );

  const calendarRule = line(
    RX - CW / 2 + 0.25, CAL_Y + 0.46,
    RX + CW / 2 - 0.25, CAL_Y + 0.46,
    MUTED, 1
  );

  const calendar = new M.VGroup(
    calendarBack, calendarHeading, calendarRule
  );

  const EVENT_Y = CAL_Y - 0.22;

  const arrivalCard = () => card(
    RX, EVENT_Y,
    "ARRIVAL", "Minute 1", "Job 1",
    BLUE
  );

  const readyLabel = txt(
    "NEXT EVENT", 16, BLUE,
    RX, CAL_Y - 1.43, CW, true
  );

  // -------------------------------------------------------
  // SENTENCE 0: Remember the service-desk case.
  // -------------------------------------------------------

  await until(S(0));

  await play(
    new M.FadeIn(service, { runTime: 0.85 }),
    new M.FadeIn(waiting, { runTime: 0.85 })
  );

  // -------------------------------------------------------
  // SENTENCE 1: Part 2; Part 1 in the description.
  // -------------------------------------------------------

  await until(S(1));

  const partY = P ? -0.85 : 0.35;

  const partCard = new M.VGroup(
    rect(RX, partY, CW, 1.72, BLUE, CARD, 0.95),
    txt(
      "SIMULATION · PART 2", 25, INK,
      RX, partY + 0.31, CW - 0.5, true
    ),
    txt(
      "Part 1 in the description", 18, MUTED,
      RX, partY - 0.36, CW - 0.5
    )
  );

  await play(new M.FadeIn(partCard));

  // -------------------------------------------------------
  // SENTENCE 2: Minute zero. Free clerk. Nobody waiting.
  // -------------------------------------------------------

  await until(S(2));

  await play(new M.FadeOut(partCard));

  await play(
    ...fadeIn(clockFace, minuteNumber, freeLabel, emptyLabel)
  );

  // -------------------------------------------------------
  // SENTENCE 3: One service chair and one waiting space.
  // -------------------------------------------------------

  await until(S(3));

  await play(
    new M.Indicate(chair, { color: GREEN, runTime: 0.9 })
  );

  await play(
    new M.Indicate(waitingSlot, {
      color: BLUE,
      runTime: 0.9
    })
  );

  // -------------------------------------------------------
  // SENTENCE 4: Job 1 arrives at 1, service takes 3 minutes.
  // -------------------------------------------------------

  await until(S(4));

  await play(
    ...fadeIn(jobHeading, jobs[0])
  );

  // -------------------------------------------------------
  // SENTENCE 5: Job 2 arrives at 2, service 2.
  //             Job 3 arrives at 7, service 4.
  // -------------------------------------------------------

  await until(S(5));

  await play(
    new M.LaggedStart(
      jobs.slice(1).map(j => new M.FadeIn(j)),
      { lagRatio: 0.65, runTime: 1.8 }
    )
  );

  // -------------------------------------------------------
  // SENTENCE 6: Arrivals are known; service start is unknown.
  // -------------------------------------------------------

  await until(S(6));

  const questionY = P ? -3.53 : -2.15;

  const question = txt(
    "When can service start?",
    P ? 24 : 22, C.amber,
    RX, questionY, CW, true
  );

  await play(new M.FadeIn(question));

  // -------------------------------------------------------
  // SENTENCE 7: Now we start.
  // -------------------------------------------------------

  await until(S(7));

  await play(
    new M.FadeOut(question),
    new M.Indicate(clockFace, {
      color: BLUE,
      runTime: 0.8
    })
  );

  // -------------------------------------------------------
  // SENTENCE 8: Introduce the future-event calendar.
  // Retain Job 1 in its own staging position.
  // -------------------------------------------------------

  await until(S(8));

  await play(
    ...fadeOut(jobHeading, jobs[1], jobs[2])
  );

  // Make room for the calendar before introducing it.
  const stageY = P ? 0.94 : 1.80;

  await play(
    new M.Transform(
      jobs[0],
      card(
        RX, stageY,
        "JOB 1", "Arrives at 1", "Service: 3 min"
      ),
      { runTime: 0.65 }
    )
  );

  await play(new M.FadeIn(calendar));

  // -------------------------------------------------------
  // SENTENCE 9: Schedule the first arrival at minute 1.
  // -------------------------------------------------------

  await until(S(9));

  await play(
    new M.Transform(
      jobs[0],
      arrivalCard(),
      { pathArc: 0, runTime: 1.1 }
    )
  );

  await play(
    new M.FadeIn(readyLabel),
    new M.Indicate(jobs[0], {
      color: BLUE,
      runTime: 0.85
    })
  );

  // -------------------------------------------------------
  // SENTENCE 10: Jump directly from minute 0 to minute 1.
  // The chair and waiting space remain empty.
  // -------------------------------------------------------

  await until(S(10));

  const jumpY = P ? -3.65 : -2.08;

  const jumpText = txt(
    "0  →  1", 37, BLUE,
    RX, jumpY, CW - 0.6, true
  );

  await play(new M.FadeOut(readyLabel));

  await play(new M.FadeIn(jumpText));

  await play(
    new M.Transform(
      minuteNumber,
      clockNumber(1),
      { runTime: 1.15 }
    )
  );

  const dueLabel = txt(
    "ARRIVAL DUE", 19, BLUE,
    RX, CAL_Y - 1.43, CW, true
  );

  await play(new M.FadeOut(jumpText));

  await play(
    new M.FadeIn(dueLabel),
    new M.Indicate(jobs[0], {
      color: BLUE,
      runTime: 0.9
    })
  );

  // -------------------------------------------------------
  // SENTENCE 11: First arrival reached. Do not start service
  // yet; the chair is still empty at the end of this step.
  // -------------------------------------------------------

  await until(S(11));

  await play(
    new M.Indicate(chair, {
      color: GREEN,
      runTime: 1
    })
  );

  // End on the state that opens Step 02:
  // minute 1, free clerk, empty waiting space, arrival due.

  await until(Math.max(S(11), E(11) - 0.85));

  await play(
    new M.FadeOut(
      new M.VGroup(
        service,
        waiting,
        freeLabel,
        emptyLabel,
        clockFace,
        minuteNumber,
        calendar,
        jobs[0],
        dueLabel
      ),
      { runTime: 0.75 }
    )
  );
}
