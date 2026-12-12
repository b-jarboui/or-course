// STEP 01
export default async function (L) {
  const { M, S, E, until, play, T, P, FW, FH, C } = L;

  // Consistent queueing-theory palette.
  const BLUE = '#60A5FA';
  const GOLD = '#F6C65B';
  const TEAL = '#2DD4BF';

  const pt = (x, y) => [x, y, 0];
  const live = new Set();

  // Responsive layout: the three stations remain left to right.
  const DX = P ? 2.35 : 4.05;
  const CW = P ? 2.14 : 3.65;
  const CH = P ? 3.35 : 2.48;
  const CY = P ? 0.10 : -0.15;

  const AX = -DX;
  const QX = 0;
  const SX = DX;

  const PERSON_Y = CY - 0.05;
  const HEADER_Y = CY + CH / 2 - 0.36;
  const FOOT_Y = CY - CH / 2 + 0.34;
  const NOTE_Y = P ? -3.05 : -2.22;
  const ROUTE_Y = P ? -2.05 : -1.65;

  const CLOCK_Y = P ? 3.65 : 2.03;
  const CLOCK_W = P ? 5.85 : 8.80;
  const clockX = n => -CLOCK_W / 2 + n * CLOCK_W / 3;

  function text(s, size, color, x, y, bold = false, maxW = FW - 0.9) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxW) {
      t.scale(maxW / t.getWidth());
    }
    t.moveTo(pt(x, y));
    return t;
  }

  function rect(w, h, x, y, color, opacity, radius = 0.16, stroke = 2) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth: stroke
    });
    r.setFill(color, opacity);
    r.moveTo(pt(x, y));
    return r;
  }

  function line(x1, y1, x2, y2, color, strokeWidth = 2) {
    return new M.Line({
      start: pt(x1, y1),
      end: pt(x2, y2),
      color,
      strokeWidth
    });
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

  function enter(obj, duration = 0.55) {
    live.add(obj);
    return new M.FadeIn(obj, { runTime: duration });
  }

  function leave(obj, duration = 0.35) {
    live.delete(obj);
    return new M.FadeOut(obj, { runTime: duration });
  }

  function station(x, title, color) {
    const panel = rect(CW, CH, x, CY, color, 0.065, 0.22, 2);

    const heading = text(
      title, P ? 19 : 23, color,
      x, HEADER_Y, true, CW - 0.32
    );

    const separator = line(
      x - CW / 2 + 0.22,
      HEADER_Y - 0.32,
      x + CW / 2 - 0.22,
      HEADER_Y - 0.32,
      color, 1.5
    );

    return new M.VGroup(panel, heading, separator);
  }

  function customer(n, x, y) {
    const k = P ? 0.88 : 1.10;
    const color = BLUE;

    const halo = circle(x, y - 0.08 * k, 0.48 * k, color, 0.075, 0);

    const head = circle(
      x, y + 0.36 * k,
      0.15 * k, color, 0.95
    );

    const body = rect(
      0.65 * k, 0.60 * k,
      x, y - 0.10 * k,
      color, 0.16, 0.15 * k, 2.5
    );

    const number = text(
      String(n), P ? 23 : 27, C.ink,
      x, y - 0.10 * k, true, 0.48 * k
    );

    return new M.VGroup(halo, head, body, number);
  }

  const customerDeskX = SX - CW * 0.25;
  const clerkX = SX + CW * 0.23;

  function makeClerk() {
    const k = P ? 0.85 : 1.05;
    const y = PERSON_Y + 0.13;

    const head = circle(
      clerkX, y + 0.36 * k,
      0.15 * k, TEAL, 0.95
    );

    const body = rect(
      0.58 * k, 0.57 * k,
      clerkX, y - 0.04 * k,
      TEAL, 0.30, 0.14, 2
    );

    const counter = rect(
      P ? 0.87 : 1.28,
      0.25,
      clerkX, y - 0.39,
      TEAL, 0.75, 0.07, 2
    );

    const label = text(
      'Clerk', P ? 14 : 17, TEAL,
      clerkX, y - 0.72, true, CW * 0.43
    );

    return new M.VGroup(head, body, counter, label);
  }

  function floorGuide(x, color, slots = false) {
    const y = PERSON_Y - 0.64;

    const baseline = line(
      x - CW * 0.36, y,
      x + CW * 0.36, y,
      color, 2
    );

    if (!slots) return new M.VGroup(baseline);

    const positions = [-0.25, 0.25].map(f =>
      line(x + f * CW, y - 0.065, x + f * CW, y + 0.065, color, 2)
    );

    return new M.VGroup(baseline, ...positions);
  }

  function routeArrow(x1, x2, color) {
    const tip = P ? 0.16 : 0.22;
    const y = ROUTE_Y;

    const shaft = new M.DashedLine({
      start: pt(x1, y),
      end: pt(x2, y),
      color,
      strokeWidth: 2.5
    });

    const upper = line(x2 - tip, y + tip * 0.65, x2, y, color, 3);
    const lower = line(x2 - tip, y - tip * 0.65, x2, y, color, 3);

    return new M.VGroup(shaft, upper, lower);
  }

  function note(label, color = C.ink) {
    const t = text(label, P ? 22 : 24, color, 0, NOTE_Y, true, FW - 1.35);
    const bg = rect(
      t.getWidth() + 0.75,
      P ? 0.76 : 0.61,
      0, NOTE_Y, color, 0.075, 0.18, 1.5
    );
    return new M.VGroup(bg, t);
  }

  let noteNow = null;
  let routeNow = null;
  let clockCursor = null;

  async function clearNote() {
    if (noteNow) {
      await play(leave(noteNow, 0.25));
      noteNow = null;
    }
  }

  async function setNote(label, color = C.ink) {
    await clearNote();
    noteNow = note(label, color);
    await play(enter(noteNow, 0.4));
  }

  async function clearRoute() {
    if (routeNow) {
      await play(leave(routeNow, 0.25));
      routeNow = null;
    }
  }

  async function setRoute(x1, x2, color) {
    await clearRoute();
    routeNow = routeArrow(x1, x2, color);
    await play(enter(routeNow, 0.65));
  }

  function makeClockCursor(minute) {
    return circle(
      clockX(minute), CLOCK_Y,
      P ? 0.22 : 0.19,
      BLUE, 0.10, 3
    );
  }

  // Main scene: arrival lane, waiting room and service desk.
  const arrival = station(AX, 'Arrival lane', BLUE);
  const waiting = station(QX, 'Waiting room', GOLD);
  const desk = station(SX, 'Service desk', TEAL);

  const lane = floorGuide(AX, BLUE);
  const queueSlots = floorGuide(QX, GOLD, true);
  const clerk = makeClerk();

  const arrivalLabel = text(
    'Arrivals', 17, BLUE,
    AX, FOOT_Y, true, CW - 0.3
  );

  const queueLabel = text(
    'Queue', 17, GOLD,
    QX, FOOT_Y, true, CW - 0.3
  );

  // 0 — Establish the physical scene.
  await until(S(0));

  await play(
    enter(arrival, 0.8),
    enter(waiting, 0.8),
    enter(desk, 0.8)
  );

  await play(
    enter(lane),
    enter(queueSlots),
    enter(clerk),
    enter(arrivalLabel),
    enter(queueLabel)
  );

  // 1 — Introduce the two quantities of interest.
  await until(S(1));
  await setNote('Waiting time  ·  Queue length', C.ink);

  // 2 — Shared clock with the three scheduled arrivals.
  await until(S(2));
  await clearNote();

  const clockTitle = text(
    'Clock (minutes)', P ? 22 : 20, C.ink,
    0, CLOCK_Y + 0.47, true
  );

  const clockAxis = line(
    clockX(0), CLOCK_Y,
    clockX(3), CLOCK_Y,
    C.muted, 2.5
  );

  const clockTicks = [0, 1, 2, 3].map(n => {
    const isArrival = n !== 2;
    const color = isArrival ? BLUE : C.muted;

    const tick = line(
      clockX(n), CLOCK_Y - 0.08,
      clockX(n), CLOCK_Y + 0.08,
      color, 2
    );

    const number = text(
      String(n), P ? 21 : 19, color,
      clockX(n), CLOCK_Y - 0.36, true
    );

    return new M.VGroup(tick, number);
  });

  const clock = new M.VGroup(clockTitle, clockAxis, ...clockTicks);

  const arrivalMarks = [0, 1, 3].map(n => {
    const halo = circle(clockX(n), CLOCK_Y, 0.17, BLUE, 0.14, 0);
    const dot = circle(clockX(n), CLOCK_Y, 0.09, BLUE, 1, 1);
    return new M.VGroup(halo, dot);
  });

  await play(enter(clock, 0.65));

  arrivalMarks.forEach(m => live.add(m));

  await play(
    new M.LaggedStart(
      arrivalMarks.map(m => new M.FadeIn(m)),
      { lagRatio: 0.38, runTime: 1.25 }
    )
  );

  // 3 — One clerk; exactly two minutes for each service.
  await until(S(3));

  const durationLabel = text(
    '2 min / customer',
    P ? 15 : 19, TEAL,
    SX, FOOT_Y, true, CW - 0.25
  );

  await play(enter(durationLabel));
  await setNote('One clerk', TEAL);

  // 4 — If the desk is free, go directly into service.
  await until(S(4));

  await setNote('Desk free: straight to service', TEAL);
  await setRoute(AX, SX, TEAL);

  await play(
    new M.Indicate(clerk, {
      color: TEAL,
      runTime: 0.85
    })
  );

  // 5 — If the desk is busy, use the waiting room.
  await until(S(5));

  await clearRoute();
  await setNote('Desk busy: join the queue', GOLD);
  await setRoute(AX, QX, GOLD);

  await play(
    new M.Indicate(queueLabel, {
      color: GOLD,
      runTime: 0.8
    })
  );

  // 6 — The longest-waiting customer is served next.
  await until(S(6));

  await clearRoute();
  await setNote('Longest wait: served next', GOLD);
  await setRoute(QX, SX, GOLD);

  // 7 — Name the service discipline.
  await until(S(7));

  await clearRoute();
  await setNote('First come, first served', C.ink);

  // 8 — Minute zero. Customer 1 finds the desk free.
  await until(S(8));

  await clearNote();

  clockCursor = makeClockCursor(0);
  const c1 = customer(1, AX, PERSON_Y);

  await play(
    enter(clockCursor, 0.4),
    enter(c1, 0.65)
  );

  await play(
    new M.Transform(
      c1,
      customer(1, customerDeskX, PERSON_Y),
      { runTime: 1.45 }
    )
  );

  await setNote('Minute 0: service starts', TEAL);

  // 9 — Minute one. Customer 2 arrives while 1 is in service.
  await until(S(9));

  await clearNote();

  const c2 = customer(2, AX, PERSON_Y);

  await play(
    new M.Transform(
      clockCursor,
      makeClockCursor(1),
      { runTime: 0.65 }
    ),
    enter(c2, 0.65)
  );

  await setNote('Minute 1: desk busy', GOLD);

  // 10 — Customer 2 joins the queue.
  // Customer 1 remains at the service desk.
  await until(S(10));

  await clearNote();

  await play(
    new M.Transform(
      c2,
      customer(2, QX, PERSON_Y),
      { runTime: 1.15 }
    )
  );

  const countW = P ? 2.85 : 3.35;
  const countDX = P ? 1.60 : 1.95;

  function countCard(label, x, color) {
    const bg = rect(
      countW, P ? 0.75 : 0.63,
      x, NOTE_Y, color, 0.09, 0.16, 2
    );

    const t = text(
      label, P ? 22 : 25, color,
      x, NOTE_Y, true, countW - 0.35
    );

    return new M.VGroup(bg, t);
  }

  const waitingCount = countCard('1 waiting', -countDX, GOLD);
  const serviceCount = countCard('1 in service', countDX, TEAL);

  await play(
    enter(waitingCount, 0.55),
    enter(serviceCount, 0.55)
  );

  // 11 — Keep the clock at minute one.
  // Highlight customer 2 without advancing the service clock.
  await until(S(11));

  await play(
    new M.Indicate(c2, {
      color: GOLD,
      runTime: 1.10
    })
  );

  // Hold the complete minute-one state until the transition.
  await until(Math.max(S(11), E(11) - 0.65));

  // Leave an empty stage for STEP 02.
  if (live.size) {
    await play(
      ...Array.from(live, obj =>
        new M.FadeOut(obj, { runTime: 0.60 })
      )
    );
    live.clear();
  }
}
