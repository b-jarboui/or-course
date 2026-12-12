// STEP 05
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const BLUE = C.cyan;
  const GOLD = C.amber;
  const DY = P ? 0.65 : 0.05;
  const R = P ? 0.60 : 0.78;
  const GAP = P ? 1.65 : 2.65;
  const X0 = P ? -2.80 : -4.75;
  const X = i => X0 + i * GAP;
  const EX = P ? 3.20 : 5.65;

  const TOP = P ? 2.95 : 2.05;
  const LOW = P ? -1.45 : -1.65;
  const FORM = P ? -3.05 : -2.45;
  const THETA = 1.75;

  // Only register objects that have actually entered the scene.
  const live = new Set();

  async function enter(...objects) {
    objects.forEach(o => live.add(o));
    await play(...objects.map(o =>
      new M.FadeIn(o, { runTime: 0.65 })
    ));
  }

  async function leave(...objects) {
    const visible = objects.filter(o => o && live.has(o));
    if (!visible.length) return;
    await play(...visible.map(o =>
      new M.FadeOut(o, { runTime: 0.45 })
    ));
    visible.forEach(o => live.delete(o));
  }

  function txt(s, size, color, x, y, bold = false, maxW = FW - 1.1) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxW) t.scale(maxW / t.getWidth());
    t.moveTo([x, y, 0]);
    return t;
  }

  function line(a, b, color, width = 2) {
    return new M.Line({
      start: a,
      end: b,
      color,
      strokeWidth: width
    });
  }

  function panel(w, h, x, y, color = C.muted, opacity = 0.92) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.18,
      color,
      strokeWidth: 1.6
    });
    r.setFill(C.card, opacity);
    r.moveTo([x, y, 0]);
    return r;
  }

  function heading(s, color, y = TOP) {
    const t = pill(s, color, P ? 22 : 24);
    if (t.getWidth() > FW - 1.1) {
      t.scale((FW - 1.1) / t.getWidth());
    }
    t.moveTo([0, y, 0]);
    return t;
  }

  let note = null;

  async function setNote(s, color = C.ink, size = 26) {
    await leave(note);
    note = txt(s, size, color, 0, FORM, true);
    await enter(note);
  }

  let banner = null;

  async function setBanner(s, color = BLUE) {
    await leave(banner);
    banner = heading(s, color);
    await enter(banner);
  }

  // ------------------------------------------------------------
  // STATE CIRCLES
  // ------------------------------------------------------------

  const circles = [];
  const numbers = [];

  for (let i = 0; i < 4; i++) {
    const c = new M.Circle({
      radius: R,
      color: C.muted,
      strokeWidth: 2.6
    });
    c.setFill(C.card, 0.95);
    c.moveTo([X(i), DY, 0]);

    circles.push(c);

    numbers.push(
      txt(String(i), P ? 36 : 46, C.ink, X(i), DY, true)
    );
  }

  const continuation = txt(
    '···', P ? 34 : 42, C.muted, EX, DY, true, 0.7
  );

  // A softly illuminated state, drawn behind its content.
  function stateHalo(i, color) {
    const outer = new M.Circle({
      radius: R + 0.11,
      color,
      strokeWidth: 1
    });
    outer.setFill(color, 0.08);
    outer.moveTo([X(i), DY, 0]);

    const rim = new M.Circle({
      radius: R,
      color,
      strokeWidth: 3.5
    });
    rim.setFill(color, 0.10);
    rim.moveTo([X(i), DY, 0]);

    return new M.VGroup(outer, rim);
  }

  // Small request tickets that fit inside state 2.
  function ticket(x, y, color) {
    const w = R * 0.63;
    const h = R * 0.53;

    const body = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.055,
      color,
      strokeWidth: 1.6
    });
    body.setFill(color, 0.18);
    body.moveTo([x, y, 0]);

    const a = line(
      [x - w * 0.27, y + h * 0.13, 0],
      [x + w * 0.27, y + h * 0.13, 0],
      color, 1.5
    );

    const b = line(
      [x - w * 0.27, y - h * 0.13, 0],
      [x + w * 0.10, y - h * 0.13, 0],
      color, 1.5
    );

    return new M.VGroup(body, a, b);
  }

  const twoRequests = new M.VGroup(
    txt('2', P ? 22 : 27, BLUE,
        X(2), DY + R * 0.52, true),

    ticket(X(2) - R * 0.39, DY - R * 0.18, GOLD),
    ticket(X(2) + R * 0.39, DY - R * 0.18, BLUE)
  );

  const twoLegend = new M.VGroup(
    new M.Dot({
      point: [P ? -2.68 : -2.95, LOW, 0],
      radius: 0.075,
      color: GOLD
    }),

    txt('In service', P ? 21 : 25, GOLD,
        P ? -1.69 : -1.87, LOW, true, 2.1),

    new M.Dot({
      point: [P ? 0.42 : 0.57, LOW, 0],
      radius: 0.075,
      color: BLUE
    }),

    txt('Waiting', P ? 21 : 25, BLUE,
        P ? 1.39 : 1.62, LOW, true, 2.0)
  );

  const twoHalo = stateHalo(2, BLUE);

  // ------------------------------------------------------------
  // SEPARATE CURVED ARROWS
  //
  // Draw the two directions as distinct circular arcs.
  // Rightward arrivals travel above the circles.
  // Leftward completions travel below the circles.
  // ------------------------------------------------------------

  function arcPoints(i, direction) {
    const right = i === 3 ? EX : X(i + 1);
    const left = X(i);
    const rr = i === 3 ? 0.18 : R;

    const a = left + R * 0.83;
    const b = right - rr * 0.83;
    const mid = (a + b) / 2;
    const half = (b - a) / 2;
    const radius = half / Math.sin(THETA / 2);
    const side = direction === 1 ? 1 : -1;
    const base = DY + side * R * 0.48;

    return Array.from({ length: 25 }, (_, j) => {
      const angle = -THETA / 2 + THETA * j / 24;

      return [
        mid + direction * radius * Math.sin(angle),
        base + side * radius *
          (Math.cos(angle) - Math.cos(THETA / 2)),
        0
      ];
    });
  }

  function curvedArrow(i, direction, color, width = 3.0) {
    const pts = arcPoints(i, direction);
    const segments = [];

    for (let j = 1; j < pts.length; j++) {
      segments.push(line(pts[j - 1], pts[j], color, width));
    }

    const end = pts[pts.length - 1];
    const prev = pts[pts.length - 2];

    const dx = end[0] - prev[0];
    const dy = end[1] - prev[1];
    const len = Math.hypot(dx, dy);

    const ux = dx / len;
    const uy = dy / len;

    const head = P ? 0.135 : 0.20;
    const wing = P ? 0.078 : 0.11;

    const h1 = [
      end[0] - ux * head - uy * wing,
      end[1] - uy * head + ux * wing,
      0
    ];

    const h2 = [
      end[0] - ux * head + uy * wing,
      end[1] - uy * head - ux * wing,
      0
    ];

    segments.push(
      line(h1, end, color, width),
      line(h2, end, color, width)
    );

    return new M.VGroup(...segments);
  }

  function rateLabel(i, direction, value, color) {
    const right = i === 3 ? EX : X(i + 1);
    const mid = (X(i) + right) / 2;
    const y = DY + direction * (P ? 0.93 : 1.20);

    return txt(
      `${value}/h`,
      P ? 18 : 25,
      color,
      mid, y, true,
      P ? 1.30 : 1.80
    );
  }

  const rightArrows = Array.from({ length: 4 }, (_, i) =>
    curvedArrow(i, 1, BLUE)
  );

  const leftArrows = Array.from({ length: 4 }, (_, i) =>
    curvedArrow(i, -1, GOLD)
  );

  const rightRates = Array.from({ length: 4 }, (_, i) =>
    rateLabel(i, 1, 6, BLUE)
  );

  const leftRates = Array.from({ length: 4 }, (_, i) =>
    rateLabel(i, -1, 8, GOLD)
  );

  const rightDemo = curvedArrow(1, 1, C.muted, 2.5);
  const leftDemo = curvedArrow(1, -1, C.muted, 2.5);

  const arrivalLegend = heading('6 ARRIVALS / HOUR', BLUE);

  const completionLegend = txt(
    '8 completions / hour',
    P ? 23 : 27,
    GOLD,
    0, LOW, true
  );

  // ------------------------------------------------------------
  // 0 — The state diagram.
  // ------------------------------------------------------------

  await until(S(0));

  circles.forEach(c => live.add(c));
  numbers.forEach(n => live.add(n));
  live.add(continuation);

  await play(
    new M.LaggedStart(
      circles.map(c => new M.FadeIn(c)),
      { lagRatio: 0.16, runTime: 1.30 }
    ),
    new M.LaggedStart(
      numbers.map(n => new M.FadeIn(n)),
      { lagRatio: 0.16, runTime: 1.30 }
    ),
    new M.FadeIn(continuation)
  );

  await setBanner('STATE = NUMBER OF REQUESTS', BLUE);

  // ------------------------------------------------------------
  // 1 — Both requests belong to state 2.
  // ------------------------------------------------------------

  await until(S(1));

  await leave(numbers[2]);
  await enter(twoHalo, twoRequests, twoLegend);
  await setNote('Both requests count', BLUE, P ? 25 : 29);

  // ------------------------------------------------------------
  // 2 — Events change the state by one.
  // ------------------------------------------------------------

  await until(S(2));

  await leave(twoRequests, twoHalo, twoLegend, note);
  note = null;

  await enter(numbers[2], rightDemo, leftDemo);
  await setBanner('ONE EVENT • ONE STEP', C.ink);
  await setNote('Arrival +1       Completion −1', C.ink, 25);

  // ------------------------------------------------------------
  // 3 — Arrival rate: six per hour.
  // ------------------------------------------------------------

  await until(S(3));

  await leave(rightDemo, leftDemo, banner, note);
  banner = null;
  note = null;

  await enter(arrivalLegend);

  rightArrows.forEach(o => live.add(o));
  rightRates.forEach(o => live.add(o));

  await play(
    new M.LaggedStart(
      rightArrows.map(a => new M.FadeIn(a)),
      { lagRatio: 0.20, runTime: 1.35 }
    ),
    new M.LaggedStart(
      rightRates.map(t => new M.FadeIn(t)),
      { lagRatio: 0.20, runTime: 1.35 }
    )
  );

  // ------------------------------------------------------------
  // 4 — The unknown busy service rate.
  // ------------------------------------------------------------

  await until(S(4));

  const busyQuestion = txt(
    'Busy completion rate?',
    P ? 25 : 29,
    GOLD, 0, LOW, true
  );

  await enter(busyQuestion);

  await setNote(
    'Only while the worker is busy',
    C.muted,
    P ? 21 : 23
  );

  // ------------------------------------------------------------
  // 5 — Independent exponential service times.
  // ------------------------------------------------------------

  await until(S(5));

  await leave(note);
  note = null;

  const serviceMean = new M.VGroup(
    txt(
      'Mean service time',
      P ? 21 : 23,
      C.muted, 0, FORM + 0.24
    ),
    txt(
      '7.5 minutes',
      P ? 31 : 34,
      GOLD, 0, FORM - 0.28, true
    )
  );

  await enter(serviceMean);

  // ------------------------------------------------------------
  // 6 — Convert minutes per request to requests per hour.
  // ------------------------------------------------------------

  await until(S(6));

  await leave(serviceMean);

  const calcW = P ? 6.25 : 7.1;
  const calcY = P ? FORM : FORM + 0.12;

  let calculation = new M.VGroup(
    panel(calcW, 0.86, 0, calcY, GOLD),
    txt(
      '60 ÷ 7.5',
      P ? 32 : 35,
      C.ink, 0, calcY, true,
      calcW - 0.5
    )
  );

  await enter(calculation);

  // ------------------------------------------------------------
  // 7 — Reveal the busy rate.
  // ------------------------------------------------------------

  await until(S(7));

  await leave(calculation);

  calculation = new M.VGroup(
    panel(calcW, 0.96, 0, calcY, GOLD),

    txt(
      '60 ÷ 7.5 = 8',
      P ? 32 : 36,
      GOLD, 0, calcY + 0.14, true,
      calcW - 0.5
    ),

    txt(
      'completions / hour',
      P ? 17 : 19,
      C.muted, 0, calcY - 0.24
    )
  );

  await enter(calculation);

  // ------------------------------------------------------------
  // 8 — Service arrows begin only at positive states.
  // ------------------------------------------------------------

  await until(S(8));

  await leave(busyQuestion, calculation);

  leftArrows.forEach(o => live.add(o));
  leftRates.forEach(o => live.add(o));
  live.add(completionLegend);

  await play(
    new M.LaggedStart(
      leftArrows.map(a => new M.FadeIn(a)),
      { lagRatio: 0.20, runTime: 1.40 }
    ),

    new M.LaggedStart(
      leftRates.map(t => new M.FadeIn(t)),
      { lagRatio: 0.20, runTime: 1.40 }
    ),

    new M.FadeIn(completionLegend)
  );

  // ------------------------------------------------------------
  // 9 — These are rates, not probabilities.
  // ------------------------------------------------------------

  await until(S(9));

  await setNote('Rates per hour — not chances', C.ink, 27);

  // ------------------------------------------------------------
  // 10 — Continuous time.
  // Show an event occurring between two clock marks.
  // ------------------------------------------------------------

  await until(S(10));

  await leave(note);
  note = null;

  const clockY = P ? -3.25 : -2.51;
  const clockW = P ? 4.85 : 5.6;

  const clockLine = line(
    [-clockW / 2, clockY, 0],
    [clockW / 2, clockY, 0],
    C.muted, 2
  );

  const clockTicks = Array.from({ length: 5 }, (_, i) => {
    const x = -clockW / 2 + i * clockW / 4;
    return line(
      [x, clockY - 0.075, 0],
      [x, clockY + 0.075, 0],
      C.muted, 2
    );
  });

  // Deliberately between adjacent ticks.
  const eventX = clockW * 0.115;

  const eventGlow = new M.Dot({
    point: [eventX, clockY, 0],
    radius: 0.18,
    color: BLUE
  });
  eventGlow.setFill(BLUE, 0.15);

  const eventDot = new M.Dot({
    point: [eventX, clockY, 0],
    radius: 0.075,
    color: BLUE
  });

  const timeLabel = txt(
    'CONTINUOUS TIME',
    P ? 22 : 21,
    C.ink, 0, clockY + 0.36, true
  );

  const clockVisual = new M.VGroup(
    clockLine,
    ...clockTicks,
    timeLabel
  );

  const clockEvent = new M.VGroup(eventGlow, eventDot);

  await enter(clockVisual);
  await enter(clockEvent);

  // ------------------------------------------------------------
  // 11 — Prepare to follow the actual queue changes.
  // ------------------------------------------------------------

  await until(S(11));

  await leave(clockVisual, clockEvent);

  await setNote(
    'Arrival +1       Completion −1',
    C.ink,
    P ? 25 : 29
  );

  await play(
    new M.Indicate(rightArrows[1], {
      color: BLUE,
      runTime: 0.85
    })
  );

  await play(
    new M.Indicate(leftArrows[1], {
      color: GOLD,
      runTime: 0.85
    })
  );

  // Leave an empty stage for step 06.
  await until(Math.max(S(11), E(11) - 0.55));
  await leave(...Array.from(live));
}
