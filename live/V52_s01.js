// STEP 01
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const BLUE = '#50AFFF';
  const BLUE_LIGHT = '#A5D8FF';
  const AMBER = C.amber;
  const INK = C.ink;
  const MUTED = C.muted;

  const live = new Set();

  // Responsive layout using the supplied engine API.
  // Final visual rendering should be checked in the course player.

  function text(s, size, color, x, y, maxW = FW - 1.2, mono = false) {
    const t = T(s, size, color, mono);
    if (t.getWidth() > maxW) t.scale(maxW / t.getWidth());
    t.moveTo([x, y, 0]);
    return t;
  }

  function line(x1, y1, x2, y2, color, sw = 3) {
    return new M.Line({
      start: [x1, y1, 0],
      end: [x2, y2, 0],
      color,
      strokeWidth: sw
    });
  }

  function rect(w, h, x, y, color, opacity = 0.12, r = 0.16, sw = 2) {
    const a = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: r,
      color,
      strokeWidth: sw
    });
    a.setFill(color, opacity);
    a.moveTo([x, y, 0]);
    return a;
  }

  function circle(x, y, radius, color, opacity = 1, sw = 2) {
    const c = new M.Circle({
      radius,
      color,
      strokeWidth: sw
    });
    c.setFill(color, opacity);
    c.moveTo([x, y, 0]);
    return c;
  }

  async function enter(objects, duration = 0.55) {
    if (!objects.length) return;

    objects.forEach(o => live.add(o));

    await play(
      ...objects.map(o =>
        new M.FadeIn(o, { runTime: duration })
      )
    );
  }

  async function leave(objects, duration = 0.38) {
    const active = objects.filter(o => live.has(o));
    if (!active.length) return;

    const group = new M.VGroup(...active);

    await play(
      new M.FadeOut(group, { runTime: duration })
    );

    active.forEach(o => live.delete(o));
  }

  // A single changing headline. Its previous contents always
  // disappear before the next headline enters.

  const HEAD_Y = P ? 3.85 : 2.30;
  let headline = null;

  async function heading(main, color = INK, sub = null) {
    if (headline) await leave([headline], 0.25);

    if (sub) {
      headline = new M.VGroup(
        text(main, P ? 30 : 34, color, 0, HEAD_Y),
        text(sub, P ? 20 : 21, MUTED, 0, HEAD_Y - 0.56)
      );
    } else {
      headline = text(
        main, P ? 30 : 34, color, 0, HEAD_Y
      );
    }

    await enter([headline], 0.38);
  }

  // ----------------------------------------------------------
  // BIKE REQUEST DESK
  // One worker, one request in service and a short waiting line.
  // ----------------------------------------------------------

  const K = P ? 0.86 : 1.25;
  const DY = P ? -0.15 : -0.22;

  const X = x => K * x;
  const Y = y => DY + K * y;

  function person(x, y, color, worker = false) {
    const px = X(x);
    const py = Y(y);

    const head = circle(
      px, py + 0.56 * K,
      0.22 * K, color, 0.96
    );

    const torso = rect(
      0.68 * K, 0.69 * K,
      px, py - 0.01 * K,
      color, 0.88, 0.21 * K, 1
    );

    const parts = [torso, head];

    if (!worker) {
      parts.push(
        line(
          px - 0.16 * K, py - 0.33 * K,
          px - 0.19 * K, py - 0.70 * K,
          color, 6
        ),
        line(
          px + 0.16 * K, py - 0.33 * K,
          px + 0.19 * K, py - 0.70 * K,
          color, 6
        )
      );
    }

    return new M.VGroup(...parts);
  }

  // Draw a clean bicycle emblem directly from geometric shapes.

  function bicycle(x, y, k, color) {
    const p = (a, b) => [x + a * k, y + b * k];

    const wheelL = p(-0.49, -0.10);
    const wheelR = p(0.49, -0.10);

    const crank = p(-0.02, -0.10);
    const seat = p(-0.24, 0.30);
    const steering = p(0.30, 0.30);
    const handle = p(0.24, 0.48);

    const seg = (a, b, sw = 2.5) =>
      line(a[0], a[1], b[0], b[1], color, sw);

    return new M.VGroup(
      circle(wheelL[0], wheelL[1], 0.27 * k, color, 0, 2.5),
      circle(wheelR[0], wheelR[1], 0.27 * k, color, 0, 2.5),

      seg(wheelL, seat),
      seg(seat, crank),
      seg(crank, wheelL),

      seg(seat, steering),
      seg(steering, crank),
      seg(steering, wheelR),

      seg(steering, handle),
      seg(handle, p(0.42, 0.48)),
      seg(p(-0.39, 0.31), p(-0.14, 0.31), 3.5)
    );
  }

  const deskX = -2.18;

  const worker = person(deskX, 0.94, BLUE_LIGHT, true);

  const counter = rect(
    1.92 * K, 0.96 * K,
    X(deskX), Y(-0.17),
    BLUE, 0.22, 0.12 * K, 2.5
  );

  counter.setFill(C.card, 1);

  const counterTop = rect(
    2.10 * K, 0.12 * K,
    X(deskX), Y(0.37),
    BLUE, 0.90, 0.04 * K, 1
  );

  const bike = bicycle(
    X(deskX), Y(-0.19),
    0.76 * K, BLUE_LIGHT
  );

  const deskName = text(
    'Bike requests',
    P ? 19 : 22,
    BLUE_LIGHT,
    X(deskX), Y(-0.98),
    2.25 * K
  );

  const desk = new M.VGroup(
    worker,
    counter,
    counterTop,
    bike,
    deskName
  );

  const servicePerson = person(-0.43, 0.04, AMBER);
  const waitingPersonA = person(1.13, 0.04, BLUE);
  const waitingPersonB = person(2.48, 0.04, BLUE);

  const serviceLabel = text(
    'In service', P ? 18 : 20, AMBER,
    X(-0.43), Y(-1.04), 1.65 * K
  );

  const waitingLabel = text(
    'Waiting', P ? 18 : 20, BLUE_LIGHT,
    X(1.805), Y(-1.04), 2.35 * K
  );

  const service = new M.VGroup(
    servicePerson, serviceLabel
  );

  const waiting = new M.VGroup(
    waitingPersonA,
    waitingPersonB,
    waitingLabel
  );

  const floor = line(
    X(-3.30), Y(-0.73),
    X(3.13), Y(-0.73),
    MUTED, 1.5
  );

  const deskScene = [floor, desk, service, waiting];

  // 0 — Recall the bike request desk.

  await until(S(0));

  live.add(floor);
  live.add(desk);
  live.add(service);
  live.add(waiting);

  await play(
    new M.FadeIn(floor, { runTime: 0.7 }),
    new M.LaggedStart(
      [
        new M.FadeIn(desk),
        new M.FadeIn(service),
        new M.FadeIn(waiting)
      ],
      { lagRatio: 0.22, runTime: 1.65 }
    )
  );

  // 1 — Part 3 and the prerequisite.

  await until(S(1));

  await heading(
    'Markov chains · Part 3',
    BLUE_LIGHT,
    'Part 1: link in the description'
  );

  // 2 — One worker handles one request at a time.

  await until(S(2));

  await heading(
    'One worker',
    AMBER,
    'One request at a time'
  );

  await play(
    new M.Indicate(service, {
      color: AMBER,
      runTime: 0.9
    })
  );

  // 3 — Arrival rate.

  await until(S(3));

  await heading(
    '6 arrivals / hour',
    BLUE,
    'Requests wait when the worker is busy'
  );

  await play(
    new M.Indicate(waiting, {
      color: BLUE,
      runTime: 1.0
    })
  );

  // 4 — Random service times.

  await until(S(4));

  await heading(
    '7.5 minutes',
    AMBER,
    'Average service time per request'
  );

  await play(
    new M.Indicate(desk, {
      color: AMBER,
      runTime: 1.0
    })
  );

  // 5 — Define the state without introducing an
  // additional numerical example.

  await until(S(5));

  await heading(
    'State = request count',
    C.green,
    'Waiting + being served'
  );

  const stateFrame = rect(
    3.94 * K, 2.0 * K,
    X(1.02), Y(-0.02),
    C.green, 0.035, 0.16 * K, 2
  );

  live.add(stateFrame);

  await play(
    new M.Create(stateFrame, { runTime: 0.65 }),
    new M.Indicate(service, {
      color: C.green,
      runTime: 0.95
    }),
    new M.Indicate(waiting, {
      color: C.green,
      runTime: 0.95
    })
  );

  // ----------------------------------------------------------
  // TIMELINE
  // ----------------------------------------------------------

  const LY = P ? -1.05 : -0.82;
  const W = FW - (P ? 1.05 : 2.05);
  const LEFT = -W / 2;
  const RIGHT = W / 2;
  const tx = minute => LEFT + W * minute / 60;

  const WINDOW_H = P ? 2.02 : 1.57;

  const axis = line(
    LEFT, LY, RIGHT, LY,
    INK, 3.5
  );

  const ticks = [0, 15, 30, 45, 60].map(v =>
    new M.VGroup(
      line(
        tx(v), LY - 0.11,
        tx(v), LY + 0.11,
        MUTED, 2
      ),
      text(
        String(v),
        P ? 21 : 23,
        INK,
        tx(v), LY - 0.38,
        0.85,
        true
      )
    )
  );

  const unit = text(
    'Time (minutes)',
    P ? 22 : 24,
    MUTED,
    0, LY - 0.95
  );

  const timeline = new M.VGroup(
    axis, ...ticks, unit
  );

  // 6 — Clear the desk before introducing the timeline.

  await until(S(6));

  await leave(
    [...deskScene, stateFrame, headline],
    0.55
  );

  headline = null;

  live.add(timeline);

  await play(
    new M.FadeIn(timeline, { runTime: 0.85 })
  );

  // Arrival marks use identical blue stems and luminous dots.
  // Their horizontal positions are exact.

  const ARRIVALS = [6, 24, 34, 40, 46, 57];

  const MARK_Y = LY + WINDOW_H * 0.50;

  function arrival(minute) {
    const x = tx(minute);

    const stem = line(
      x, LY + 0.04,
      x, MARK_Y - 0.06,
      BLUE, 3
    );

    const glow = new M.Dot({
      point: [x, MARK_Y, 0],
      radius: P ? 0.19 : 0.23,
      color: BLUE
    });

    glow.setFill(BLUE, 0.15);

    const dot = new M.Dot({
      point: [x, MARK_Y, 0],
      radius: P ? 0.095 : 0.12,
      color: BLUE
    });

    return new M.VGroup(stem, glow, dot);
  }

  const arrivals = ARRIVALS.map(arrival);

  // A gold clock cursor travels continuously between arrivals.

  function cursorAt(minute) {
    const x = tx(minute);
    const top = LY + WINDOW_H + 0.23;

    const guide = line(
      x, LY + 0.05,
      x, top - 0.24,
      AMBER, 2
    );

    const face = circle(
      x, top, P ? 0.15 : 0.19,
      AMBER, 0.08, 2
    );

    const a = Math.PI / 2 - minute / 60 * 2 * Math.PI;
    const r = P ? 0.10 : 0.13;

    const hand = line(
      x, top,
      x + r * Math.cos(a),
      top + r * Math.sin(a),
      AMBER, 2.2
    );

    return new M.VGroup(
      guide, face, hand
    );
  }

  const cursor = cursorAt(0);

  const arrivalKey = new M.VGroup(
    new M.Dot({
      point: [P ? -1.40 : -1.60, HEAD_Y, 0],
      radius: 0.11,
      color: BLUE
    }),
    text(
      'One mark = one arrival',
      P ? 24 : 28,
      BLUE_LIGHT,
      P ? 0.30 : 0.33,
      HEAD_Y,
      P ? 3.05 : 4.1
    )
  );

  // 7 — Follow the clock from 0 to 60 minutes.
  // Scale the animation to this sentence's available time.

  await until(S(7));

  await enter([arrivalKey, cursor], 0.42);

  const beat7 = Math.min(E(7), S(8)) - S(7);
  const markFade = 0.12;

  const travelTime = Math.max(
    0.65,
    beat7 - 0.42 - ARRIVALS.length * markFade - 0.25
  );

  let previousMinute = 0;

  for (let i = 0; i < ARRIVALS.length; i++) {
    const minute = ARRIVALS[i];

    await play(
      new M.Transform(
        cursor,
        cursorAt(minute),
        {
          runTime:
            travelTime * (minute - previousMinute) / 60
        }
      )
    );

    live.add(arrivals[i]);

    await play(
      new M.FadeIn(arrivals[i], {
        runTime: markFade
      })
    );

    previousMinute = minute;
  }

  await play(
    new M.Transform(
      cursor,
      cursorAt(60),
      {
        runTime:
          travelTime * (60 - previousMinute) / 60
      }
    )
  );

  // ----------------------------------------------------------
  // TWO EQUAL HALF-HOUR WINDOWS
  // ----------------------------------------------------------

  function window(a, b) {
    const w = new M.Rectangle({
      width: tx(b) - tx(a),
      height: WINDOW_H,
      color: BLUE,
      strokeWidth: 2
    });

    w.setFill(BLUE, 0.09);

    w.moveTo([
      (tx(a) + tx(b)) / 2,
      LY + WINDOW_H / 2,
      0
    ]);

    return w;
  }

  const firstWindow = window(0, 30);
  const secondWindow = window(30, 60);

  function countLabel(count, middle) {
    const cy = LY + WINDOW_H + (P ? 0.58 : 0.39);

    const n = text(
      String(count),
      P ? 40 : 43,
      BLUE_LIGHT,
      tx(middle), cy + 0.20,
      1.25, true
    );

    const word = text(
      'arrivals',
      P ? 18 : 20,
      BLUE_LIGHT,
      tx(middle), cy - 0.32,
      W / 2 - 0.35
    );

    return new M.VGroup(n, word);
  }

  const count2 = countLabel(2, 15);
  const count4 = countLabel(4, 45);

  // 8 — Tint and count the two windows in turn.

  await until(S(8));

  await leave([cursor, arrivalKey], 0.27);

  await heading(
    'Two equal half-hour windows',
    INK
  );

  await enter([firstWindow], 0.45);

  await play(
    new M.LaggedStart(
      arrivals.slice(0, 2).map(a =>
        new M.Indicate(a, {
          color: BLUE_LIGHT
        })
      ),
      { lagRatio: 0.35, runTime: 0.90 }
    )
  );

  await enter([count2], 0.40);

  await enter([secondWindow], 0.45);

  await play(
    new M.LaggedStart(
      arrivals.slice(2).map(a =>
        new M.Indicate(a, {
          color: BLUE_LIGHT
        })
      ),
      { lagRatio: 0.23, runTime: 1.35 }
    )
  );

  await enter([count4], 0.40);

  // 9 — Both assumptions remain visually tied to the windows.

  await until(S(9));

  await heading(
    'Constant arrival rate',
    C.green,
    'Independent windows'
  );

  await play(
    new M.Indicate(firstWindow, {
      color: C.green,
      runTime: 1.0
    }),
    new M.Indicate(secondWindow, {
      color: C.green,
      runTime: 1.0
    })
  );

  // 10 — Name the count distribution.

  await until(S(10));

  await heading(
    'Poisson distribution',
    C.violet,
    'Chances for each arrival count'
  );

  // 11 — Different observed counts, equal probability rules.

  await until(S(11));

  await heading(
    'Equal windows',
    BLUE_LIGHT,
    'Same chances, different actual counts'
  );

  await play(
    new M.Indicate(count2, {
      color: BLUE_LIGHT,
      runTime: 1.1
    }),
    new M.Indicate(count4, {
      color: BLUE_LIGHT,
      runTime: 1.1
    })
  );

  // Leave a completely empty stage for Step 02.

  await until(Math.max(S(11), E(11) - 0.85));

  await leave([...live], 0.80);
}
