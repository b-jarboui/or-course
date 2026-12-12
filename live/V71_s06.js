// STEP 06
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const BLUE = C.cyan;
  const GOLD = C.amber;
  const GREEN = C.green;
  const PINK = C.pink || '#F472B6';
  const VIOLET = C.violet || '#A78BFA';

  const pos = (x, y) => [x, y, 0];
  const appear = o => new M.FadeIn(o, { runTime: 0.42 });
  const fade = o => new M.FadeOut(o, { runTime: 0.32 });

  function text(s, size, color, x, y, maxW = FW - 1.2, bold = true) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxW) t.scale(maxW / t.getWidth());
    t.moveTo(pos(x, y));
    return t;
  }

  function rect(x, y, w, h, color, opacity = 0.92, fill = C.card) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.14,
      color,
      strokeWidth: 2
    });
    r.setFill(fill, opacity);
    r.moveTo(pos(x, y));
    return r;
  }

  function line(x1, y1, x2, y2, color, width = 2) {
    return new M.Line({
      start: pos(x1, y1),
      end: pos(x2, y2),
      color,
      strokeWidth: width
    });
  }

  function dot(x, y, radius, color, opacity = 1) {
    const d = new M.Dot({ point: pos(x, y), radius, color });
    d.setFill(color, opacity);
    return d;
  }

  function badge(s, color, x, y, size = 19) {
    const p = pill(s, color, size);
    if (p.getWidth() > FW - 1.2) p.scale((FW - 1.2) / p.getWidth());
    p.moveTo(pos(x, y));
    return p;
  }

  const remove = async (...objects) => {
    const valid = objects.filter(Boolean);
    if (valid.length) await play(...valid.map(fade));
  };

  // ------------------------------------------------------------
  // EVENT TIMELINE
  // The distances between events represent elapsed minutes.
  // ------------------------------------------------------------

  const AXIS_Y = P ? 3.30 : 1.66;
  const TL_W = P ? 6.55 : 11.50;
  const TL_LEFT = -TL_W / 2;
  const EVENT_Y = AXIS_Y - (P ? 0.68 : 0.43);
  const FORM_Y = P ? -2.45 : -2.00;

  let timeMax = 11;
  const tx = minute => TL_LEFT + minute / timeMax * TL_W;

  function timelineBase(minutes, title) {
    const objects = [
      text(title, 25, C.ink, 0, AXIS_Y + 0.82),
      line(TL_LEFT, AXIS_Y, -TL_LEFT, AXIS_Y, C.muted, 3),
      text(
        'Minutes',
        16,
        C.muted,
        -TL_LEFT - 0.05,
        AXIS_Y + 0.80,
        1.10
      )
    ];

    for (const minute of minutes) {
      const x = tx(minute);

      objects.push(
        line(x, AXIS_Y - 0.09, x, AXIS_Y + 0.09, C.muted, 2),
        dot(x, AXIS_Y, 0.045, C.muted),
        text(
          String(minute),
          P ? 18 : 21,
          C.ink,
          x,
          AXIS_Y + 0.32,
          P ? 0.52 : 0.85
        )
      );
    }

    return new M.VGroup(...objects);
  }

  function cursor(minute, color) {
    const x = tx(minute);

    return new M.VGroup(
      dot(x, AXIS_Y, 0.24, color, 0.12),
      dot(x, AXIS_Y, 0.15, color, 0.24),
      dot(x, AXIS_Y, 0.083, color, 1)
    );
  }

  function scheduledEvent(minute, color) {
    const x = tx(minute);
    const r = new M.Circle({
      radius: 0.17,
      color,
      strokeWidth: 3
    });

    r.setFill(color, 0.05);
    r.moveTo(pos(x, AXIS_Y));
    return r;
  }

  function eventLabel(s, color) {
    return badge(s, color, 0, EVENT_Y, 18);
  }

  // ------------------------------------------------------------
  // OCCUPANCY VISUAL
  // Each outlined panel holds at most one job.
  // ------------------------------------------------------------

  const DESK_Y = P ? 0.65 : 0.10;
  const DESK_X = P ? 1.77 : 2.22;
  const CHAIR_X = -DESK_X;
  const QUEUE_X = DESK_X;
  const SLOT_W = P ? 3.13 : 3.85;
  const SLOT_H = P ? 2.20 : 1.76;
  const JOB_Y = DESK_Y - 0.23;
  const JOB_W = P ? 2.54 : 2.73;
  const COUNT_Y = DESK_Y - SLOT_H / 2 - 0.26;

  const jobColors = {
    1: VIOLET,
    2: BLUE,
    3: PINK
  };

  function slot(x, label, color, width = SLOT_W) {
    return new M.VGroup(
      rect(x, DESK_Y, width, SLOT_H, color, 0.96),

      line(
        x - width / 2 + 0.20,
        DESK_Y + 0.26,
        x + width / 2 - 0.20,
        DESK_Y + 0.26,
        color,
        1
      ),

      rect(
        x,
        JOB_Y,
        Math.min(JOB_W + 0.16, width - 0.30),
        0.95,
        C.muted,
        0.035,
        color
      ),

      text(
        label,
        22,
        color,
        x,
        DESK_Y + 0.57,
        width - 0.30
      )
    );
  }

  function job(n, x, y = JOB_Y) {
    const color = jobColors[n];

    return new M.VGroup(
      rect(x, y, JOB_W, 0.78, color, 0.18, color),

      rect(
        x - JOB_W / 2 + 0.40,
        y,
        0.43,
        0.54,
        color,
        0.25,
        color
      ),

      line(
        x - JOB_W / 2 + 0.28, y + 0.09,
        x - JOB_W / 2 + 0.52, y + 0.09,
        color, 2
      ),

      line(
        x - JOB_W / 2 + 0.28, y - 0.07,
        x - JOB_W / 2 + 0.52, y - 0.07,
        color, 2
      ),

      text(
        `Job ${n}`,
        25,
        color,
        x + 0.17,
        y,
        JOB_W - 0.89
      )
    );
  }

  function occupancyCounts(a, b, serviceX = CHAIR_X, queueX = QUEUE_X) {
    return new M.VGroup(
      text(
        `${a} in service`,
        17,
        a ? BLUE : C.muted,
        serviceX,
        COUNT_Y
      ),

      text(
        `${b} waiting`,
        17,
        b ? PINK : C.muted,
        queueX,
        COUNT_Y
      )
    );
  }

  // ------------------------------------------------------------
  // COUNT CHECK
  // Cumulative arrivals minus cumulative departures
  // equals the number of jobs currently present.
  // ------------------------------------------------------------

  function countCheck(arrivals, departures, remaining, noun = 'Jobs') {
    const w = P ? 6.65 : 7.20;
    const q = P ? 2.12 : 2.30;

    return new M.VGroup(
      rect(0, FORM_Y, w, 1.19, GREEN, 0.96),

      text(String(arrivals), 37, BLUE, -q, FORM_Y + 0.20),
      text('−', 30, C.ink, -q / 2, FORM_Y + 0.20),
      text(String(departures), 37, GOLD, 0, FORM_Y + 0.20),
      text('=', 30, C.ink, q / 2, FORM_Y + 0.20),
      text(String(remaining), 39, GREEN, q, FORM_Y + 0.20),

      text('Arrivals', 16, BLUE, -q, FORM_Y - 0.31, 1.75),
      text('Departures', 16, GOLD, 0, FORM_Y - 0.31, 1.85),
      text(`${noun} present`, 16, GREEN, q, FORM_Y - 0.31, 1.85)
    );
  }

  function simpleFormula(expression, explanation, color) {
    const w = P ? 6.65 : 7.20;

    return new M.VGroup(
      rect(0, FORM_Y, w, 1.19, color, 0.96),
      text(expression, 33, color, 0, FORM_Y + 0.20, w - 0.40),
      text(explanation, 18, C.ink, 0, FORM_Y - 0.29, w - 0.40)
    );
  }

  let timeline = null;
  let active = null;
  let event = null;
  let desk = null;
  let counts = null;
  let equation = null;

  let inService = null;
  let inQueue = null;

  async function clearEquation() {
    if (equation) {
      await remove(equation);
      equation = null;
    }
  }

  async function advance(minute, label, color) {
    await clearEquation();
    await remove(event);

    event = eventLabel(label, color);

    await play(
      new M.Transform(
        active,
        cursor(minute, color),
        { runTime: 0.75 }
      ),
      appear(event)
    );
  }

  async function updateCounts(a, b, arrivals, departures) {
    await remove(counts);

    counts = occupancyCounts(a, b);
    equation = countCheck(arrivals, departures, a + b);

    await play(
      appear(counts),
      appear(equation)
    );
  }

  // ------------------------------------------------------------
  // ORIGINAL SERVICE-DESK RUN
  // ------------------------------------------------------------

  // 0 — Restore the original run and inspect both locations.
  await until(S(0));

  timeline = timelineBase([0, 1, 2, 4, 6, 7, 11], 'Event timeline');
  active = cursor(0, GREEN);
  event = eventLabel('Opening · minute 0', GREEN);

  desk = new M.VGroup(
    slot(CHAIR_X, 'Clerk · chair', BLUE),
    slot(QUEUE_X, 'Queue · 1 space', PINK)
  );

  counts = occupancyCounts(0, 0);

  await play(
    appear(timeline),
    appear(active),
    appear(event),
    appear(desk),
    appear(counts)
  );

  // 1 — Minute 1: 1 − 0 = 1.
  //     Minute 2: 2 − 0 = 2.
  await until(S(1));

  await advance(1, 'Arrival · Job 1', BLUE);

  inService = job(1, CHAIR_X);

  await play(appear(inService));
  await updateCounts(1, 0, 1, 0);

  // Two events in one sentence: split the available narration time.
  await until(S(1) + (E(1) - S(1)) * 0.53);

  await advance(2, 'Arrival · Job 2', BLUE);

  inQueue = job(2, QUEUE_X);

  await play(appear(inQueue));
  await updateCounts(1, 1, 2, 0);

  // 2 — Minute 4: 2 − 1 = 1.
  //     Minute 6: 2 − 2 = 0.
  await until(S(2));

  await advance(4, 'Departure · Job 1', GOLD);

  await play(fade(inService));
  inService = null;

  await play(
    new M.Transform(
      inQueue,
      job(2, CHAIR_X),
      { runTime: 0.8 }
    )
  );

  inService = inQueue;
  inQueue = null;

  await updateCounts(1, 0, 2, 1);

  await until(S(2) + (E(2) - S(2)) * 0.55);

  await advance(6, 'Departure · Job 2', GOLD);

  await play(fade(inService));
  inService = null;

  await updateCounts(0, 0, 2, 2);

  // 3 — Minute 7: 3 − 2 = 1.
  //     Minute 11: 3 − 3 = 0.
  await until(S(3));

  await advance(7, 'Arrival · Job 3', BLUE);

  inService = job(3, CHAIR_X);
  await play(appear(inService));

  await updateCounts(1, 0, 3, 2);

  await until(S(3) + (E(3) - S(3)) * 0.53);

  await advance(11, 'Departure · Job 3', GOLD);

  await play(fade(inService));
  inService = null;

  await updateCounts(0, 0, 3, 3);

  // 4 — The physical count and the arithmetic count agree.
  await until(S(4));

  await play(
    new M.Indicate(counts, { color: GREEN, runTime: 0.9 })
  );

  await play(
    new M.Indicate(equation, { color: GREEN, runTime: 0.9 })
  );

  await remove(event);

  event = eventLabel('Counts agree', GREEN);
  await play(appear(event));

  // ------------------------------------------------------------
  // NEW EXAMPLE: A SINGLE-BAY CAR WASH
  // ------------------------------------------------------------

  const BAY_X = P ? -1.52 : -2.35;
  const CAR_QUEUE_X = P ? 2.00 : 2.35;
  const BAY_W = P ? 3.65 : 4.45;
  const CAR_QUEUE_W = P ? 2.82 : 3.75;

  function washBay() {
    const x = BAY_X;

    const archW = P ? 2.78 : 3.03;
    const archBottom = JOB_Y - 0.43;
    const archTop = JOB_Y + 0.45;

    return new M.VGroup(
      rect(x, DESK_Y, BAY_W, SLOT_H, BLUE, 0.96),

      text(
        'Wash bay',
        23,
        BLUE,
        x,
        DESK_Y + 0.57,
        BAY_W - 0.30
      ),

      line(
        x - BAY_W / 2 + 0.23,
        DESK_Y + 0.26,
        x + BAY_W / 2 - 0.23,
        DESK_Y + 0.26,
        BLUE,
        1
      ),

      line(
        x - archW / 2, archBottom,
        x - archW / 2, archTop,
        BLUE, 5
      ),

      line(
        x - archW / 2, archTop,
        x + archW / 2, archTop,
        BLUE, 5
      ),

      line(
        x + archW / 2, archTop,
        x + archW / 2, archBottom,
        BLUE, 5
      ),

      line(
        x - archW / 2 - 0.14, archBottom,
        x + archW / 2 + 0.14, archBottom,
        C.muted, 2
      )
    );
  }

  function car(x, y) {
    const roof = rect(
      x - 0.12, y + 0.16,
      0.91, 0.36,
      BLUE, 0.35, BLUE
    );

    const glass = rect(
      x - 0.12, y + 0.17,
      0.65, 0.19,
      C.ink, 0.12, C.ink
    );

    const body = rect(
      x, y - 0.09,
      1.72, 0.42,
      BLUE, 0.78, BLUE
    );

    const wheelL = new M.Circle({
      radius: 0.15,
      color: C.ink,
      strokeWidth: 2
    });

    wheelL.setFill(C.card, 1);
    wheelL.moveTo(pos(x - 0.52, y - 0.30));

    const wheelR = new M.Circle({
      radius: 0.15,
      color: C.ink,
      strokeWidth: 2
    });

    wheelR.setFill(C.card, 1);
    wheelR.moveTo(pos(x + 0.52, y - 0.30));

    return new M.VGroup(
      roof,
      glass,
      body,
      wheelL,
      wheelR,
      dot(x + 0.71, y - 0.05, 0.045, GOLD),
      dot(x - 0.71, y - 0.05, 0.035, PINK)
    );
  }

  function washDrops() {
    const objects = [];

    for (let k = 0; k < 5; k++) {
      const x = BAY_X + (k - 2) * 0.38;
      const y = JOB_Y + 0.37;

      objects.push(
        line(x, y, x - 0.06, y - 0.15, BLUE, 2),
        dot(x - 0.06, y - 0.17, 0.028, BLUE)
      );
    }

    return new M.VGroup(...objects);
  }

  let wash = null;
  let carNow = null;
  let water = null;
  let plannedArrival = null;
  let plannedDeparture = null;

  // 5 — Open an empty car wash.
  await until(S(5));

  await remove(
    timeline,
    active,
    event,
    desk,
    counts,
    equation
  );

  timeMax = 5;

  timeline = timelineBase([0, 2, 5], 'Car wash timeline');
  active = cursor(0, GREEN);
  event = eventLabel('Opening · minute 0', GREEN);

  wash = new M.VGroup(
    washBay(),
    slot(CAR_QUEUE_X, 'Queue · 1 space', PINK, CAR_QUEUE_W)
  );

  counts = occupancyCounts(0, 0, BAY_X, CAR_QUEUE_X);
  equation = null;

  await play(
    appear(timeline),
    appear(active),
    appear(event),
    appear(wash),
    appear(counts)
  );

  // 6 — Schedule the only arrival at minute two.
  // Its service requirement is three minutes.
  await until(S(6));

  await remove(event);

  event = eventLabel('Arrival scheduled · minute 2', BLUE);
  plannedArrival = scheduledEvent(2, BLUE);

  equation = simpleFormula(
    '3 minutes',
    'Required washing time',
    BLUE
  );

  await play(
    new M.Create(plannedArrival),
    appear(event),
    appear(equation)
  );

  // 7 — Jump to minute two and begin washing.
  //     1 arrival − 0 departures = 1 car.
  await until(S(7));

  await remove(equation, event, plannedArrival);
  plannedArrival = null;

  event = eventLabel('Arrival · minute 2', BLUE);

  await play(
    new M.Transform(active, cursor(2, BLUE), { runTime: 0.8 }),
    appear(event)
  );

  carNow = car(BAY_X, JOB_Y);

  await play(appear(carNow));

  water = washDrops();
  await play(appear(water));

  await remove(counts);

  counts = occupancyCounts(1, 0, BAY_X, CAR_QUEUE_X);
  equation = countCheck(1, 0, 1, 'Cars');

  await play(
    appear(counts),
    appear(equation)
  );

  // 8 — Compute the departure time, then jump to it.
  //     2 + 3 = 5; one minus one leaves zero.
  await until(S(8));

  await remove(equation, event);

  equation = simpleFormula(
    '2 + 3 = 5',
    'Departure scheduled · minute 5',
    GOLD
  );

  event = eventLabel('Next event', GOLD);
  plannedDeparture = scheduledEvent(5, GOLD);

  await play(
    appear(equation),
    appear(event),
    new M.Create(plannedDeparture)
  );

  await until(S(8) + (E(8) - S(8)) * 0.49);

  await remove(equation, event, plannedDeparture);
  plannedDeparture = null;

  event = eventLabel('Departure · minute 5', GOLD);

  await play(
    new M.Transform(active, cursor(5, GOLD), { runTime: 0.85 }),
    appear(event),
    fade(water)
  );

  water = null;

  await play(fade(carNow));
  carNow = null;

  await remove(counts);

  counts = occupancyCounts(0, 0, BAY_X, CAR_QUEUE_X);
  equation = countCheck(1, 1, 0, 'Cars');

  await play(
    appear(counts),
    appear(equation)
  );

  // 9 — The same event-to-event procedure works in both systems.
  await until(S(9));

  await remove(event);

  event = eventLabel('Jump to the earliest event', GREEN);

  await play(appear(event));

  await play(
    new M.Indicate(active, { color: GOLD, runTime: 0.85 })
  );

  await play(
    new M.Indicate(counts, { color: GREEN, runTime: 0.85 }),
    new M.Indicate(equation, { color: GREEN, runTime: 0.85 })
  );

  // ------------------------------------------------------------
  // PRACTICE: RETURN TO THE SERVICE-DESK CALENDAR.
  // Use its original events rather than inventing car arrivals.
  // ------------------------------------------------------------

  const PY = P ? 2.60 : 1.43;
  const PX4 = P ? -1.85 : -2.65;
  const PX7 = -PX4;
  const PW = P ? 3.15 : 3.70;
  const PDY = PY - 1.02;
  const PAY = PY - 2.02;

  function practiceCalendar() {
    return new M.VGroup(
      text(
        'Future-event calendar',
        27,
        C.ink,
        0,
        PY + 0.83
      ),

      line(-FW * 0.37, PY, FW * 0.37, PY, C.muted, 3),

      line(PX4, PY - 0.10, PX4, PY + 0.10, GOLD, 3),
      line(PX7, PY - 0.10, PX7, PY + 0.10, BLUE, 3),

      dot(PX4, PY, 0.21, GOLD, 0.15),
      dot(PX4, PY, 0.085, GOLD),
      dot(PX7, PY, 0.21, BLUE, 0.15),
      dot(PX7, PY, 0.085, BLUE),

      text('4', 30, GOLD, PX4, PY + 0.36),
      text('7', 30, BLUE, PX7, PY + 0.36),

      line(PX4, PY - 0.13, PX4, PAY + 0.38, C.muted, 1),
      line(PX7, PY - 0.13, PX7, PAY + 0.38, C.muted, 1),

      text('Minutes', 17, C.muted, 0, PY - 0.29)
    );
  }

  function practiceCard(label, x, y, color) {
    return new M.VGroup(
      rect(x, y, PW, 0.80, color, 0.13, color),
      dot(x - PW / 2 + 0.23, y, 0.06, color),
      text(label, 22, color, x + 0.09, y, PW - 0.55)
    );
  }

  let practice = null;
  let dep = null;
  let arr = null;
  let shared = null;
  let prompt = null;

  // 10 — Invite the learner to test simultaneous events.
  await until(S(10));

  await remove(
    timeline,
    active,
    event,
    wash,
    counts,
    equation
  );

  practice = practiceCalendar();

  dep = practiceCard('Departure · Job 1', PX4, PDY, GOLD);
  arr = practiceCard('Arrival · Job 3', PX7, PAY, BLUE);

  await play(
    appear(practice),
    appear(dep),
    appear(arr)
  );

  await play(
    new M.Transform(
      arr,
      practiceCard('Arrival · Job 3', PX4, PAY, BLUE),
      { pathArc: 0.18, runTime: 1.2 }
    )
  );

  shared = rect(
    PX4,
    (PDY + PAY) / 2,
    PW + 0.24,
    1.99,
    GREEN,
    0
  );

  prompt = badge(
    'Step through. Check the queue.',
    GREEN,
    0,
    P ? -1.05 : -1.85,
    21
  );

  await play(
    new M.Create(shared),
    appear(prompt)
  );

  // 11 — Direct the learner to the practice application.
  await until(S(11));

  await remove(prompt);

  prompt = badge(
    'Try it in the application',
    BLUE,
    0,
    P ? -1.05 : -1.85,
    23
  );

  await play(appear(prompt));

  // Clean stage for the end of the lesson.
  await until(Math.max(S(11), E(11) - 0.55));

  await remove(
    practice,
    dep,
    arr,
    shared,
    prompt
  );

  // Both scenes use the supplied engine API and reference conventions.
  // Browser rendering and exact audio synchronisation remain unverified
  // because the full engine, runtime and narration timestamps were not supplied.
}
