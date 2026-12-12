// STEP 03
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Responsive layout. All coordinates stay inside the lesson's safe area.
  // Uses the supplied engine API; browser rendering has not been tested here.
  const BLUE = '#60A5FA';
  const GOLD = C.amber;
  const J1 = C.violet;
  const J2 = C.cyan;

  const CY = P ? 0.90 : 0.25;
  const SX = P ? -1.85 : -2.10;
  const QX = P ?  1.85 :  2.10;
  const CLOCK_Y = P ? 4.55 : 2.40;

  const INCOMING = P
    ? [QX, 2.80, 0]
    : [5.30, CY, 0];

  function txt(s, size, color, x, y, bold = true) {
    return T(s, size, color, bold).moveTo([x, y, 0]);
  }

  function rect(x, y, w, h, color, opacity = 0.08, stroke = 2, radius = 0.16) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth: stroke
    });

    r.setFill(color, opacity);
    r.moveTo([x, y, 0]);
    return r;
  }

  function line(x1, y1, x2, y2, color, stroke = 2) {
    return new M.Line({
      start: [x1, y1, 0],
      end: [x2, y2, 0],
      color,
      strokeWidth: stroke
    });
  }

  function jobCard(n, color, x, y, status = '') {
    const bg = rect(x, y, 1.96, 1.00, color, 0.19, 2.5);
    const accent = rect(x - 0.80, y, 0.07, 0.58, color, 1, 0, 0.03);
    const name = txt(`Job ${n}`, 25, color, x + 0.04, y + 0.17);

    const parts = [bg, accent, name];

    if (status) {
      parts.push(
        txt(status, 16, C.ink, x + 0.04, y - 0.20, false)
      );
    }

    return new M.VGroup(...parts);
  }

  function chair() {
    const back = rect(SX, CY + 0.31, 2.48, 1.68, C.muted, 0.08, 2);
    const seat = rect(SX, CY - 0.23, 2.48, 0.94, C.muted, 0.10, 2);

    const armL = rect(SX - 1.25, CY - 0.03, 0.13, 0.87, C.muted, 0.48, 1);
    const armR = rect(SX + 1.25, CY - 0.03, 0.13, 0.87, C.muted, 0.48, 1);

    const desk = rect(SX, CY - 0.91, 2.92, 0.33, C.muted, 0.30, 2);
    const deskEdge = line(
      SX - 1.24, CY - 0.87,
      SX + 1.24, CY - 0.87,
      C.ink, 1
    );

    const title = txt('WITH CLERK', 20, C.ink, SX, CY + 1.48);

    return new M.VGroup(
      back, seat, armL, armR, desk, deskEdge, title
    );
  }

  function queueSlot() {
    const w = 2.65;
    const h = 1.73;
    const corners = [
      [QX - w / 2, CY + h / 2, 0],
      [QX + w / 2, CY + h / 2, 0],
      [QX + w / 2, CY - h / 2, 0],
      [QX - w / 2, CY - h / 2, 0]
    ];

    const bg = rect(QX, CY, w, h, C.cyan, 0.035, 0);

    const edges = corners.map((p, i) =>
      new M.DashedLine({
        start: p,
        end: corners[(i + 1) % corners.length],
        color: C.muted,
        strokeWidth: 2
      })
    );

    return new M.VGroup(bg, ...edges);
  }

  function arrivalStamp() {
    const bg = rect(QX + 0.04, CY - 0.20, 1.48, 0.32, J2, 0.13, 1, 0.08);
    const label = txt(
      'Arrived 2', 16, J2,
      QX + 0.04, CY - 0.20
    );

    return new M.VGroup(bg, label);
  }

  function dueLabel() {
    return txt('Until minute 4', 18, GOLD, SX, CY - 1.40);
  }

  function eventCard(type, job, minute, color, x, y) {
    const w = P ? 2.80 : 3.15;
    const h = 2.10;

    const bg = rect(x, y, w, h, color, 0.12, 2.5);
    const band = rect(x, y + 0.91, w - 0.20, 0.08, color, 0.92, 0, 0.03);

    const typeText = txt(type, 21, color, x, y + 0.57);
    const number = txt(String(minute), 58, color, x, y - 0.02);
    const jobText = txt(`Job ${job}`, 19, C.ink, x, y - 0.69, false);

    return new M.VGroup(bg, band, typeText, number, jobText);
  }

  // Persistent clock.
  const clockFrame = rect(0, CLOCK_Y, 2.12, 0.84, C.muted, 0.10, 2);
  const clockWord = txt('MINUTE', 16, C.muted, -0.32, CLOCK_Y);
  let clockNumber = txt('2', 34, C.ink, 0.66, CLOCK_Y);

  async function setMinute(n) {
    const next = txt(String(n), 34, C.ink, 0.66, CLOCK_Y);

    await play(new M.FadeOut(clockNumber, { runTime: 0.35 }));
    clockNumber = next;
    await play(new M.FadeIn(clockNumber, { runTime: 0.45 }));
  }

  let serviceChair = chair();
  let queue = queueSlot();
  let queueTitle = txt('WAITING SPACE', 20, C.ink, QX, CY + 1.48);

  let job1 = jobCard(1, J1, SX, CY, 'In service');
  let job2 = jobCard(2, J2, INCOMING[0], INCOMING[1]);

  const arriving = txt(
    'Arriving',
    17,
    BLUE,
    INCOMING[0],
    INCOMING[1] - 0.76,
    false
  );

  let due = dueLabel();
  let stamp = arrivalStamp();

  // 0 — Minute two. The service chair is occupied.
  await until(S(0));

  await play(
    new M.FadeIn(clockFrame),
    new M.FadeIn(clockWord),
    new M.FadeIn(clockNumber),
    new M.FadeIn(serviceChair),
    new M.FadeIn(queue),
    new M.FadeIn(queueTitle),
    new M.FadeIn(job1),
    new M.FadeIn(job2),
    new M.FadeIn(arriving)
  );

  await play(new M.Indicate(job1, {
    color: J1,
    runTime: 1.0
  }));

  // 1 — Job one needs the chair until four.
  // Job two slides into the available waiting space.
  await until(S(1));

  await play(
    new M.FadeOut(arriving),
    new M.FadeIn(due),
    new M.Transform(
      job2,
      jobCard(2, J2, QX, CY),
      { pathArc: P ? 0 : -0.10, runTime: 1.45 }
    )
  );

  // 2 — Name the waiting space: queue.
  await until(S(2));

  await play(new M.FadeOut(queueTitle, { runTime: 0.35 }));

  queueTitle = txt('QUEUE', 25, J2, QX, CY + 1.48);

  await play(
    new M.FadeIn(queueTitle),
    new M.Indicate(queue, { color: J2, runTime: 0.85 })
  );

  // 3 — The waiting job must keep its arrival time.
  await until(S(3));

  const saveCue = txt(
    'Save the arrival time',
    19,
    C.muted,
    QX,
    CY - 1.40,
    false
  );

  await play(
    new M.FadeIn(saveCue),
    new M.Indicate(job2, { color: J2, runTime: 0.9 })
  );

  // 4 — Stamp minute two directly onto job two's card.
  await until(S(4));

  await play(new M.FadeOut(saveCue, { runTime: 0.35 }));

  await play(new M.FadeIn(stamp, { runTime: 0.65 }));

  // 5 — Only job two is waiting.
  await until(S(5));

  await play(
    new M.Indicate(job2, {
      color: J2,
      runTime: 1.15
    }),
    new M.Indicate(queueTitle, {
      color: J2,
      runTime: 1.15
    })
  );

  // Calendar layout: two large event cards, ordered from left to right.
  const EX = P ? 1.70 : 2.05;
  const EY = P ? 0.80 : 0.05;

  const calendarTitle = txt(
    'FUTURE-EVENT CALENDAR',
    P ? 23 : 27,
    C.ink,
    0,
    EY + 1.59
  );

  const departure = eventCard(
    'Departure', 1, 4, GOLD, -EX, EY
  );

  const arrival = eventCard(
    'Arrival', 3, 7, BLUE, EX, EY - 0.70
  );

  // 6 — Bring the calendar forward and insert arrival three at seven.
  await until(S(6));

  await play(
    new M.FadeOut(serviceChair),
    new M.FadeOut(queue),
    new M.FadeOut(queueTitle),
    new M.FadeOut(job1),
    new M.FadeOut(job2),
    new M.FadeOut(due),
    new M.FadeOut(stamp)
  );

  await play(
    new M.FadeIn(calendarTitle),
    new M.FadeIn(departure)
  );

  await play(new M.FadeIn(arrival, { runTime: 0.45 }));

  await play(
    new M.Transform(
      arrival,
      eventCard('Arrival', 3, 7, BLUE, EX, EY),
      { runTime: 0.95 }
    )
  );

  // 7 — Read both remaining times.
  await until(S(7));

  await play(
    new M.LaggedStart([
      new M.Indicate(departure, { color: GOLD }),
      new M.Indicate(arrival, { color: BLUE })
    ], {
      lagRatio: 0.65,
      runTime: 1.80
    })
  );

  // 8 — Warn against selecting the most recently added event.
  await until(S(8));

  const newest = txt(
    'Newest card',
    19,
    BLUE,
    EX,
    EY - 1.48
  );

  const warning = txt(
    'Newest does not mean next',
    P ? 21 : 24,
    C.muted,
    0,
    EY - 2.05,
    false
  );

  await play(
    new M.FadeIn(newest),
    new M.FadeIn(warning),
    new M.Indicate(arrival, { color: BLUE, runTime: 1.0 })
  );

  // 9 — Compare all times and select minute four.
  await until(S(9));

  await play(
    new M.FadeOut(newest),
    new M.FadeOut(warning)
  );

  const highlight = rect(
    -EX,
    EY,
    P ? 3.04 : 3.39,
    2.34,
    GOLD,
    0,
    3
  );

  const earliest = pill('EARLIEST EVENT', GOLD, 19);
  earliest.moveTo([-EX, EY - 1.55, 0]);

  await play(
    new M.Create(highlight),
    new M.FadeIn(earliest),
    new M.Indicate(departure, {
      color: GOLD,
      runTime: 1.1
    })
  );

  await setMinute(4);

  // 10 — Return to the desk at four, BEFORE handling the departure.
  await until(S(10));

  await play(
    new M.FadeOut(calendarTitle),
    new M.FadeOut(departure),
    new M.FadeOut(arrival),
    new M.FadeOut(highlight),
    new M.FadeOut(earliest)
  );

  serviceChair = chair();
  queue = queueSlot();
  queueTitle = txt('QUEUE', 25, J2, QX, CY + 1.48);
  job1 = jobCard(1, J1, SX, CY, 'In service');
  job2 = jobCard(2, J2, QX, CY);
  stamp = arrivalStamp();

  due = txt(
    'Departure due',
    19,
    GOLD,
    SX,
    CY - 1.40
  );

  await play(
    new M.FadeIn(serviceChair),
    new M.FadeIn(queue),
    new M.FadeIn(queueTitle),
    new M.FadeIn(job1),
    new M.FadeIn(job2),
    new M.FadeIn(stamp),
    new M.FadeIn(due)
  );

  // 11 — The departure must happen before job two can start.
  // Leave both jobs in their current positions for the next step.
  await until(S(11));

  await play(
    new M.LaggedStart([
      new M.Indicate(job1, { color: GOLD }),
      new M.Indicate(job2, { color: J2 })
    ], {
      lagRatio: 0.75,
      runTime: 1.8
    })
  );

  // Clean the stage before STEP 04.
  await until(Math.max(S(11), E(11) - 0.65));

  await play(
    new M.FadeOut(clockFrame, { runTime: 0.6 }),
    new M.FadeOut(clockWord, { runTime: 0.6 }),
    new M.FadeOut(clockNumber, { runTime: 0.6 }),
    new M.FadeOut(serviceChair, { runTime: 0.6 }),
    new M.FadeOut(queue, { runTime: 0.6 }),
    new M.FadeOut(queueTitle, { runTime: 0.6 }),
    new M.FadeOut(job1, { runTime: 0.6 }),
    new M.FadeOut(job2, { runTime: 0.6 }),
    new M.FadeOut(stamp, { runTime: 0.6 }),
    new M.FadeOut(due, { runTime: 0.6 })
  );
}
