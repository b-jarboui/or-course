// STEP 04
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Uses the supplied engine API; browser rendering has not been tested here.
  // Portrait layout refinement for STEP 03:
  // Set the incoming job's initial y-coordinate to 3.55 instead of 2.80
  // to give its "Arriving" label more clearance above the queue heading.

  const BLUE = '#60A5FA';
  const GOLD = C.amber;
  const J1 = C.violet;
  const J2 = C.cyan;
  const J3 = C.green;

  // The timeline remains the main visual throughout this step.
  // The smaller desk and calendar above it show the current system state.
  const X0 = P ? -3.22 : -4.15;
  const X11 = P ? 3.22 : 5.85;
  const AXIS_Y = P ? -3.25 : -2.14;
  const SERVICE_Y = P ? -1.12 : -0.29;
  const QUEUE_Y = P ? -2.30 : -1.24;
  const BAR_H = P ? 0.55 : 0.57;

  const tx = t => X0 + (X11 - X0) * t / 11;

  // Responsive positions for the current state.
  const CLOCK_X = P ? 0 : -5.35;
  const CLOCK_Y = P ? 4.70 : 1.78;

  const CHAIR_X = P ? -1.76 : -2.85;
  const QUEUE_X = P ? 1.76 : -0.10;
  const DESK_Y = P ? 3.14 : 1.78;

  const EVENT_X1 = P ? -1.38 : 2.90;
  const EVENT_X2 = P ? 1.38 : 5.03;
  const EVENT_Y = P ? 1.55 : 1.78;
  const EVENT_W = P ? 2.40 : 1.88;

  const FORMULA_Y = P ? 0.40 : 0.65;

  function txt(s, size, color, x, y, bold = true) {
    return T(s, size, color, bold).moveTo([x, y, 0]);
  }

  function rect(x, y, w, h, color, opacity = 0.08, stroke = 2, radius = 0.13) {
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

  function fitText(s, size, color, x, y, maxWidth, bold = true) {
    const t = txt(s, size, color, x, y, bold);

    if (t.getWidth() > maxWidth) {
      t.scale(maxWidth / t.getWidth());
      t.moveTo([x, y, 0]);
    }

    return t;
  }

  // Compact service chair, with a visible chair back and desk edge.
  function chairStation() {
    const back = rect(
      CHAIR_X, DESK_Y + 0.12,
      2.27, 1.08,
      C.muted, 0.08, 2
    );

    const seat = rect(
      CHAIR_X, DESK_Y - 0.14,
      2.16, 0.73,
      C.muted, 0.08, 1
    );

    const desk = rect(
      CHAIR_X, DESK_Y - 0.59,
      2.49, 0.18,
      C.muted, 0.30, 1
    );

    const label = txt(
      'WITH CLERK',
      18,
      C.ink,
      CHAIR_X,
      DESK_Y + 0.87
    );

    return new M.VGroup(back, seat, desk, label);
  }

  // Exactly one waiting space.
  function queueStation() {
    const w = 2.30;
    const h = 1.10;

    const corners = [
      [QUEUE_X - w / 2, DESK_Y + h / 2, 0],
      [QUEUE_X + w / 2, DESK_Y + h / 2, 0],
      [QUEUE_X + w / 2, DESK_Y - h / 2, 0],
      [QUEUE_X - w / 2, DESK_Y - h / 2, 0]
    ];

    const fill = rect(
      QUEUE_X, DESK_Y, w, h,
      C.cyan, 0.035, 0
    );

    const edges = corners.map((p, i) =>
      new M.DashedLine({
        start: p,
        end: corners[(i + 1) % 4],
        color: C.muted,
        strokeWidth: 1.8
      })
    );

    const label = txt(
      'QUEUE',
      18,
      C.ink,
      QUEUE_X,
      DESK_Y + 0.87
    );

    return new M.VGroup(fill, ...edges, label);
  }

  function jobCard(n, color, x, status) {
    const bg = rect(
      x, DESK_Y,
      1.94, 0.87,
      color, 0.20, 2.3
    );

    const accent = rect(
      x - 0.80, DESK_Y,
      0.065, 0.51,
      color, 1, 0, 0.025
    );

    const name = txt(
      `Job ${n}`,
      22,
      color,
      x + 0.04,
      DESK_Y + 0.14
    );

    const detail = fitText(
      status,
      15,
      C.ink,
      x + 0.04,
      DESK_Y - 0.19,
      1.60,
      false
    );

    return new M.VGroup(bg, accent, name, detail);
  }

  function eventCard(type, job, minute, color, x) {
    const bg = rect(
      x, EVENT_Y,
      EVENT_W, 1.08,
      color, 0.12, 2
    );

    const stripe = rect(
      x, EVENT_Y + 0.45,
      EVENT_W - 0.16, 0.055,
      color, 0.95, 0, 0.025
    );

    const title = fitText(
      type,
      15,
      color,
      x,
      EVENT_Y + 0.26,
      EVENT_W - 0.22
    );

    const num = txt(
      String(minute),
      32,
      color,
      x,
      EVENT_Y - 0.03
    );

    const who = txt(
      `Job ${job}`,
      14,
      C.ink,
      x,
      EVENT_Y - 0.37,
      false
    );

    return new M.VGroup(bg, stripe, title, num, who);
  }

  // Timeline bars use a strong fill for service and a light fill for waiting.
  // Job colours remain consistent in both the desk and the timeline.
  function interval(a, b, y, color, label, opacity = 0.28, dashed = false) {
    const w = tx(b) - tx(a) - 0.045;
    const x = (tx(a) + tx(b)) / 2;

    const bg = rect(
      x, y, w, BAR_H,
      color, opacity, dashed ? 1 : 2, 0.08
    );

    const labelText = fitText(
      label,
      P ? 18 : 21,
      color,
      x,
      y,
      w - 0.12
    );

    const parts = [bg, labelText];

    if (dashed) {
      parts.push(
        new M.DashedLine({
          start: [tx(a) + 0.03, y - BAR_H / 2, 0],
          end: [tx(b) - 0.03, y - BAR_H / 2, 0],
          color,
          strokeWidth: 2
        })
      );
    }

    return new M.VGroup(...parts);
  }

  function zeroWait(t, color) {
    const p = [tx(t), QUEUE_Y, 0];

    const halo = new M.Dot({
      point: p,
      radius: 0.15,
      color
    });

    halo.setFill(color, 0.15);

    const dot = new M.Dot({
      point: p,
      radius: 0.065,
      color
    });

    const label = txt(
      '0',
      17,
      color,
      tx(t) + 0.25,
      QUEUE_Y
    );

    return new M.VGroup(halo, dot, label);
  }

  // ----------------------------
  // Permanent timeline structure
  // ----------------------------

  const axis = line(
    X0, AXIS_Y,
    X11, AXIS_Y,
    C.ink, 2.6
  );

  const minorTicks = [];
  const majorTicks = [];
  const tickByTime = {};

  const EVENT_TIMES = [0, 1, 2, 4, 6, 7, 11];

  for (let t = 0; t <= 11; t++) {
    const major = EVENT_TIMES.includes(t);

    const tick = line(
      tx(t), AXIS_Y - (major ? 0.10 : 0.055),
      tx(t), AXIS_Y + (major ? 0.10 : 0.055),
      C.muted,
      major ? 2 : 1
    );

    if (major) {
      const label = txt(
        String(t),
        P ? 17 : 19,
        C.ink,
        tx(t),
        AXIS_Y - 0.32
      );

      const g = new M.VGroup(tick, label);

      majorTicks.push(g);
      tickByTime[t] = g;
    } else {
      minorTicks.push(tick);
    }
  }

  const unit = txt(
    'Minutes',
    19,
    C.muted,
    (X0 + X11) / 2,
    AXIS_Y - 0.71,
    false
  );

  const serviceRail = line(
    X0, SERVICE_Y,
    X11, SERVICE_Y,
    C.muted, 1
  );

  const queueRail = line(
    X0, QUEUE_Y,
    X11, QUEUE_Y,
    C.muted, 1
  );

  let serviceTitle;
  let queueTitle;

  if (P) {
    serviceTitle = T('IN SERVICE', 18, C.ink, true);
    serviceTitle.moveTo([
      X0 + serviceTitle.getWidth() / 2,
      SERVICE_Y + 0.48,
      0
    ]);

    queueTitle = T('WAITING IN QUEUE', 18, C.ink, true);
    queueTitle.moveTo([
      X0 + queueTitle.getWidth() / 2,
      QUEUE_Y + 0.48,
      0
    ]);
  } else {
    serviceTitle = txt(
      'SERVICE', 17, C.ink,
      X0 - 1.12, SERVICE_Y
    );

    queueTitle = txt(
      'QUEUE', 17, C.ink,
      X0 - 1.12, QUEUE_Y
    );
  }

  const timeline = new M.VGroup(
    axis,
    ...minorTicks,
    ...majorTicks,
    unit,
    serviceRail,
    queueRail,
    serviceTitle,
    queueTitle
  );

  // A vertical event cursor links the current clock to the timeline.
  function cursorAt(t) {
    const guide = new M.DashedLine({
      start: [tx(t), AXIS_Y + 0.08, 0],
      end: [tx(t), SERVICE_Y + 0.38, 0],
      color: GOLD,
      strokeWidth: 2
    });

    const halo = new M.Dot({
      point: [tx(t), AXIS_Y, 0],
      radius: 0.15,
      color: GOLD
    });

    halo.setFill(GOLD, 0.19);

    const dot = new M.Dot({
      point: [tx(t), AXIS_Y, 0],
      radius: 0.075,
      color: GOLD
    });

    return new M.VGroup(guide, halo, dot);
  }

  let cursor = cursorAt(4);

  const clockFrame = rect(
    CLOCK_X, CLOCK_Y,
    1.68, 1.08,
    C.muted, 0.10, 2
  );

  const clockTitle = txt(
    'MINUTE',
    15,
    C.muted,
    CLOCK_X,
    CLOCK_Y + 0.31
  );

  let clockNumber = txt(
    '4',
    36,
    GOLD,
    CLOCK_X,
    CLOCK_Y - 0.12
  );

  async function jumpTo(t) {
    const next = txt(
      String(t),
      36,
      GOLD,
      CLOCK_X,
      CLOCK_Y - 0.12
    );

    await play(
      new M.FadeOut(clockNumber, { runTime: 0.40 }),
      new M.Transform(
        cursor,
        cursorAt(t),
        { runTime: 0.90 }
      )
    );

    clockNumber = next;

    await play(
      new M.FadeIn(clockNumber, { runTime: 0.40 })
    );
  }

  // Show only one calculation at a time.
  let formula = null;

  async function calculation(s, color = C.ink) {
    if (formula) {
      await play(
        new M.FadeOut(formula, { runTime: 0.30 })
      );
    }

    formula = fitText(
      s,
      P ? 25 : 28,
      color,
      0,
      FORMULA_Y,
      FW - (P ? 1.0 : 2.0)
    );

    await play(
      new M.FadeIn(formula, { runTime: 0.50 })
    );
  }

  const serviceChair = chairStation();
  const waitingSpace = queueStation();

  const calendarTitle = txt(
    'CALENDAR',
    18,
    C.ink,
    (EVENT_X1 + EVENT_X2) / 2,
    EVENT_Y + 0.84
  );

  let job1 = jobCard(1, J1, CHAIR_X, 'In service');
  let job2 = jobCard(2, J2, QUEUE_X, 'Arrived 2');
  let job3 = null;

  const departure1 = eventCard(
    'Departure', 1, 4, GOLD, EVENT_X1
  );

  const arrival3 = eventCard(
    'Arrival', 3, 7, BLUE, EVENT_X2
  );

  let departure2 = null;
  let departure3 = null;

  const service1 = interval(
    1, 4, SERVICE_Y, J1, 'Job 1', 0.32
  );

  const wait2 = interval(
    2, 4, QUEUE_Y, J2, 'Job 2', 0.12
  );

  const service2 = interval(
    4, 6, SERVICE_Y, J2, 'Job 2', 0.32
  );

  const idle = interval(
    6, 7, SERVICE_Y, C.muted, 'Idle', 0.07, true
  );

  const service3 = interval(
    7, 11, SERVICE_Y, J3, 'Job 3', 0.32
  );

  const wait1Zero = zeroWait(1, J1);
  const wait3Zero = zeroWait(7, J3);

  let emptyCalendar = null;

  // 0 — Minute four: job one departs and job two starts.
  await until(S(0));

  await play(
    new M.FadeIn(timeline),
    new M.FadeIn(cursor),
    new M.FadeIn(service1),
    new M.FadeIn(clockFrame),
    new M.FadeIn(clockTitle),
    new M.FadeIn(clockNumber),
    new M.FadeIn(serviceChair),
    new M.FadeIn(waitingSpace),
    new M.FadeIn(calendarTitle),
    new M.FadeIn(job1),
    new M.FadeIn(job2),
    new M.FadeIn(departure1),
    new M.FadeIn(arrival3)
  );

  // Process the departure first.
  await play(
    new M.FadeOut(job1, { runTime: 0.65 }),
    new M.FadeOut(departure1, { runTime: 0.65 })
  );

  job1 = null;

  // The waiting job keeps its saved arrival time as it moves.
  await play(
    new M.Transform(
      job2,
      jobCard(2, J2, CHAIR_X, 'Arrived 2'),
      { pathArc: 0, runTime: 1.25 }
    )
  );

  // 1 — Waiting time is start time minus arrival time.
  await until(S(1));

  await play(
    new M.FadeIn(wait2, { runTime: 0.85 })
  );

  await calculation('4 − 2 = 2 minutes waiting', J2);

  await play(
    new M.Indicate(wait2, {
      color: J2,
      runTime: 0.95
    })
  );

  // 2 — Compute job two's departure.
  // Do not reveal the endpoint before the narrated answer.
  await until(S(2));

  await calculation('Departure: 4 + 2', J2);

  // 3 — Job two will finish at six.
  await until(S(3));

  await calculation('4 + 2 = 6', J2);

  departure2 = eventCard(
    'Departure', 2, 6, GOLD, EVENT_X1
  );

  await play(
    new M.FadeIn(service2, { runTime: 0.85 }),
    new M.FadeIn(departure2, { runTime: 0.85 })
  );

  // 4 — Six is earlier than seven.
  // Jump to six and remove the completed job.
  await until(S(4));

  await calculation('6 comes before 7', GOLD);

  await play(
    new M.Indicate(departure2, {
      color: GOLD,
      runTime: 0.75
    })
  );

  await jumpTo(6);

  await play(
    new M.FadeOut(job2, { runTime: 0.60 }),
    new M.FadeOut(departure2, { runTime: 0.60 })
  );

  job2 = null;
  departure2 = null;

  // The chair and the queue are now visibly empty.

  // 5 — Reveal the idle gap, jump to seven and start job three.
  await until(S(5));

  await calculation('Desk idle from 6 to 7', C.muted);

  await play(
    new M.FadeIn(idle, { runTime: 0.75 })
  );

  await jumpTo(7);

  await play(
    new M.FadeOut(arrival3, { runTime: 0.45 })
  );

  job3 = jobCard(3, J3, CHAIR_X, 'Arrived 7');

  await play(
    new M.FadeIn(job3, { runTime: 0.65 })
  );

  // 6 — Find job three's waiting time.
  await until(S(6));

  await calculation('Waiting time: 7 − 7', J3);

  await play(
    new M.Indicate(job3, {
      color: J3,
      runTime: 0.90
    })
  );

  // 7 — Zero waiting time.
  // A dot represents a zero-length interval rather than a misleading bar.
  await until(S(7));

  await calculation('7 − 7 = 0 minutes waiting', J3);

  await play(
    new M.FadeIn(wait3Zero),
    new M.Indicate(tickByTime[7], {
      color: J3,
      runTime: 0.9
    })
  );

  // 8 — Schedule job three's departure at eleven,
  // reveal its service interval, then advance the clock.
  await until(S(8));

  await calculation('7 + 4 = 11', J3);

  departure3 = eventCard(
    'Departure', 3, 11, GOLD, EVENT_X1
  );

  await play(
    new M.FadeIn(service3, { runTime: 0.90 }),
    new M.FadeIn(departure3, { runTime: 0.90 })
  );

  await jumpTo(11);

  // 9 — The final departure leaves an empty system and calendar.
  await until(S(9));

  await play(
    new M.FadeOut(job3, { runTime: 0.65 }),
    new M.FadeOut(departure3, { runTime: 0.65 })
  );

  job3 = null;
  departure3 = null;

  emptyCalendar = txt(
    'No events',
    19,
    C.muted,
    (EVENT_X1 + EVENT_X2) / 2,
    EVENT_Y,
    false
  );

  await play(
    new M.FadeIn(emptyCalendar, { runTime: 0.60 })
  );

  await calculation('Desk empty', C.green);

  // 10 — Review the completed waiting-time results.
  await until(S(10));

  await play(
    new M.FadeIn(wait1Zero, { runTime: 0.65 })
  );

  await calculation(
    'Waiting: Job 1 = 0   ·   Job 2 = 2   ·   Job 3 = 0 min',
    C.ink
  );

  await play(
    new M.LaggedStart([
      new M.Indicate(wait2, { color: J2 }),
      new M.Indicate(wait1Zero, { color: J1 }),
      new M.Indicate(wait3Zero, { color: J3 })
    ], {
      lagRatio: 0.60,
      runTime: 2.15
    })
  );

  // 11 — Introduce simultaneous events without altering the first run.
  await until(S(11));

  await calculation('Next: two events at the same minute', GOLD);

  // Draw attention to the original departure of job one at four.
  // Job three's arrival remains at seven until STEP 05.
  const nextFocus = new M.Dot({
    point: [tx(4), AXIS_Y, 0],
    radius: 0.19,
    color: GOLD
  });

  nextFocus.setFill(GOLD, 0.16);

  await play(
    new M.FadeIn(nextFocus),
    new M.Indicate(tickByTime[4], {
      color: GOLD,
      runTime: 1.1
    })
  );

  // Leave a clean stage for the next step.
  await until(Math.max(S(11), E(11) - 0.65));

  const remaining = [
    timeline,
    cursor,
    clockFrame,
    clockTitle,
    clockNumber,
    serviceChair,
    waitingSpace,
    calendarTitle,
    service1,
    wait2,
    service2,
    idle,
    service3,
    wait1Zero,
    wait3Zero,
    emptyCalendar,
    formula,
    nextFocus,
    job1,
    job2,
    job3,
    departure2,
    departure3
  ].filter(Boolean);

  await play(
    ...remaining.map(m =>
      new M.FadeOut(m, { runTime: 0.60 })
    )
  );
}
