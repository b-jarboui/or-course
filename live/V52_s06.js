// STEP 06
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const BLUE = C.cyan;
  const GOLD = C.amber;

  const DY = P ? 1.15 : 0.30;
  const R = P ? 0.60 : 0.76;
  const GAP = P ? 1.65 : 2.65;
  const X0 = P ? -2.80 : -4.75;
  const X = i => X0 + GAP * i;
  const EX = P ? 3.20 : 5.65;
  const THETA = 1.75;

  const TOP = P ? 3.55 : 2.20;
  const DESK_Y = P ? -1.30 : -1.62;
  const FORM_Y = P ? -3.55 : -2.66;

  const live = new Set();

  async function enter(...objects) {
    objects.forEach(o => live.add(o));
    await play(...objects.map(o =>
      new M.FadeIn(o, { runTime: 0.50 })
    ));
  }

  async function leave(...objects) {
    const visible = objects.filter(o => o && live.has(o));
    if (!visible.length) return;

    await play(...visible.map(o =>
      new M.FadeOut(o, { runTime: 0.40 })
    ));

    visible.forEach(o => live.delete(o));
  }

  async function clearStage() {
    await leave(...Array.from(live));
  }

  function txt(s, size, color, x, y, bold = false, maxW = FW - 1.0) {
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

  function panel(w, h, x, y, color = C.muted, opacity = 0.95) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.16,
      color,
      strokeWidth: 1.6
    });
    r.setFill(C.card, opacity);
    r.moveTo([x, y, 0]);
    return r;
  }

  function rect(w, h, x, y, color, opacity = 1) {
    const r = new M.Rectangle({
      width: w,
      height: h,
      color,
      strokeWidth: 1.5
    });
    r.setFill(color, opacity);
    r.moveTo([x, y, 0]);
    return r;
  }

  function heading(s, color = BLUE, y = TOP) {
    const t = pill(s, color, P ? 23 : 24);
    if (t.getWidth() > FW - 1.1) {
      t.scale((FW - 1.1) / t.getWidth());
    }
    t.moveTo([0, y, 0]);
    return t;
  }

  // ------------------------------------------------------------
  // MOVING MARKER
  // ------------------------------------------------------------

  function markerAt(p) {
    const glow = new M.Dot({
      point: p,
      radius: P ? 0.18 : 0.21,
      color: BLUE
    });
    glow.setFill(BLUE, 0.17);

    const ring = new M.Circle({
      radius: P ? 0.116 : 0.135,
      color: BLUE,
      strokeWidth: 1.5
    });
    ring.setFill(BLUE, 0.12);
    ring.moveTo(p);

    const core = new M.Dot({
      point: p,
      radius: P ? 0.078 : 0.092,
      color: BLUE
    });
    core.setFill(BLUE, 1);

    return new M.VGroup(glow, ring, core);
  }

  const nodePoint = i => [X(i), DY - R * 0.43, 0];

  let marker = null;
  let currentState = 0;
  let activeArrow = null;
  let stateRim = null;

  function rimAt(i, color = BLUE) {
    const c = new M.Circle({
      radius: R + 0.065,
      color,
      strokeWidth: 3
    });
    c.setFill(color, 0);
    c.moveTo([X(i), DY, 0]);
    return c;
  }

  // ------------------------------------------------------------
  // CURVED STATE DIAGRAM
  // ------------------------------------------------------------

  function arcPoints(i, direction) {
    const right = i === 3 ? EX : X(i + 1);
    const rr = i === 3 ? 0.18 : R;

    const a = X(i) + R * 0.83;
    const b = right - rr * 0.83;
    const mid = (a + b) / 2;

    const radius =
      (b - a) / (2 * Math.sin(THETA / 2));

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

  function arrowFromPoints(pts, color, width) {
    const parts = [];

    for (let j = 1; j < pts.length; j++) {
      parts.push(line(pts[j - 1], pts[j], color, width));
    }

    const end = pts[pts.length - 1];
    const prev = pts[pts.length - 2];

    const dx = end[0] - prev[0];
    const dy = end[1] - prev[1];
    const len = Math.hypot(dx, dy);

    const ux = dx / len;
    const uy = dy / len;

    const h = P ? 0.14 : 0.19;
    const w = P ? 0.08 : 0.11;

    const a = [
      end[0] - ux * h - uy * w,
      end[1] - uy * h + ux * w,
      0
    ];

    const b = [
      end[0] - ux * h + uy * w,
      end[1] - uy * h - ux * w,
      0
    ];

    parts.push(
      line(a, end, color, width),
      line(b, end, color, width)
    );

    return new M.VGroup(...parts);
  }

  function curvedArrow(i, direction, color, width = 2) {
    return arrowFromPoints(
      arcPoints(i, direction),
      color,
      width
    );
  }

  function diagram(arrivalRate, serviceRate) {
    const parts = [];

    // Inactive arrows remain subdued.
    // Only the arrow being traversed will illuminate.
    for (let i = 0; i < 4; i++) {
      parts.push(
        curvedArrow(i, 1, C.muted, 1.8),
        curvedArrow(i, -1, C.muted, 1.8)
      );

      const right = i === 3 ? EX : X(i + 1);
      const mid = (X(i) + right) / 2;
      const offset = P ? 0.94 : 1.12;

      parts.push(
        txt(
          `${arrivalRate}/h`,
          P ? 18 : 23,
          BLUE, mid, DY + offset,
          true, P ? 1.35 : 1.8
        ),

        txt(
          `${serviceRate}/h`,
          P ? 18 : 23,
          GOLD, mid, DY - offset,
          true, P ? 1.35 : 1.8
        )
      );
    }

    for (let i = 0; i < 4; i++) {
      const c = new M.Circle({
        radius: R,
        color: C.muted,
        strokeWidth: 2.3
      });

      c.setFill(C.card, 0.96);
      c.moveTo([X(i), DY, 0]);

      parts.push(
        c,
        txt(
          String(i),
          P ? 33 : 43,
          C.ink,
          X(i), DY + R * 0.15,
          true
        )
      );
    }

    parts.push(
      txt(
        '···',
        P ? 30 : 39,
        C.muted, EX, DY,
        true, 0.70
      )
    );

    return new M.VGroup(...parts);
  }

  let diagramNow = null;
  let titleNow = null;

  async function openDiagram(title, arrivalRate, serviceRate) {
    diagramNow = diagram(arrivalRate, serviceRate);
    titleNow = heading(title, C.ink);

    currentState = 0;
    stateRim = rimAt(0);
    marker = markerAt(nodePoint(0));
    activeArrow = null;

    await enter(titleNow, diagramNow, stateRim, marker);
  }

  async function travel(to, duration = 1.35) {
    const from = currentState;

    // Reject impossible transitions, including a completion at zero.
    if (to < 0 || Math.abs(to - from) !== 1) return;

    const direction = to > from ? 1 : -1;
    const edge = Math.min(from, to);
    const color = direction === 1 ? BLUE : GOLD;
    const pts = arcPoints(edge, direction);

    await leave(activeArrow, stateRim);

    activeArrow = curvedArrow(edge, direction, color, 4.8);
    live.add(activeArrow);

    await play(
      new M.FadeIn(activeArrow, { runTime: 0.25 })
    );

    // Move from the state marker to the arrow entrance.
    await play(
      new M.Transform(
        marker,
        markerAt(pts[0]),
        { runTime: duration * 0.19 }
      )
    );

    // Follow the same circular arc as the illuminated arrow.
    await play(
      new M.Transform(
        marker,
        markerAt(pts[pts.length - 1]),
        {
          pathArc: -THETA,
          runTime: duration * 0.62
        }
      )
    );

    // Settle inside the destination circle, below its numeral.
    await play(
      new M.Transform(
        marker,
        markerAt(nodePoint(to)),
        { runTime: duration * 0.19 }
      )
    );

    currentState = to;
    stateRim = rimAt(to);

    await enter(stateRim);
    await leave(activeArrow);

    activeArrow = null;
  }

  // ------------------------------------------------------------
  // REQUEST TICKETS / PRINT JOBS
  // ------------------------------------------------------------

  function requestToken(x, y, color, scale = 1) {
    const w = 0.52 * scale;
    const h = 0.43 * scale;

    const paper = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.055 * scale,
      color,
      strokeWidth: 2
    });

    paper.setFill(color, 0.24);
    paper.moveTo([x, y, 0]);

    const a = line(
      [x - w * 0.28, y + h * 0.14, 0],
      [x + w * 0.28, y + h * 0.14, 0],
      color, 1.6
    );

    const b = line(
      [x - w * 0.28, y - h * 0.14, 0],
      [x + w * 0.12, y - h * 0.14, 0],
      color, 1.6
    );

    return new M.VGroup(paper, a, b);
  }

  const SLOT_A = P ? -0.86 : -1.12;
  const SLOT_B = P ? 0.86 : 1.12;

  const TOK_Y = DESK_Y - (P ? 0.12 : 0.13);
  const TOK_SCALE = P ? 1.25 : 0.92;

  function deskStrip(kind) {
    const w = P ? 6.15 : 7.45;
    const h = P ? 1.85 : 1.13;

    const left = SLOT_A;
    const right = SLOT_B;

    const slotY = TOK_Y;
    const labelY = DESK_Y + (P ? 0.54 : 0.37);

    const serviceSlot = panel(
      P ? 1.38 : 1.60,
      P ? 0.87 : 0.58,
      left, slotY, GOLD, 0.65
    );

    const waitingSlot = panel(
      P ? 1.38 : 1.60,
      P ? 0.87 : 0.58,
      right, slotY, BLUE, 0.65
    );

    const name = txt(
      kind === 'bike' ? 'Bike desk' : 'Printer',
      P ? 20 : 22,
      C.ink,
      P ? -2.16 : -2.72,
      DESK_Y,
      true,
      P ? 1.48 : 1.72
    );

    const divider = line(
      [P ? -1.48 : -1.98, DESK_Y - h * 0.34, 0],
      [P ? -1.48 : -1.98, DESK_Y + h * 0.34, 0],
      C.muted, 1.5
    );

    return new M.VGroup(
      panel(w, h, 0, DESK_Y),

      name,
      divider,

      serviceSlot,
      waitingSlot,

      txt(
        'In service',
        P ? 17 : 18,
        GOLD, left, labelY, true, 1.44
      ),

      txt(
        'Waiting',
        P ? 17 : 18,
        BLUE, right, labelY, true, 1.40
      )
    );
  }

  let desk = null;
  let serving = null;
  let waiting = null;
  let equation = null;

  async function setEquation(s, color = C.ink) {
    await leave(equation);

    equation = txt(
      s,
      P ? 35 : 32,
      color,
      0, FORM_Y,
      true
    );

    await enter(equation);
  }

  async function addServing() {
    serving = requestToken(
      SLOT_A, TOK_Y, GOLD, TOK_SCALE
    );
    await enter(serving);
  }

  async function addWaiting() {
    waiting = requestToken(
      SLOT_B, TOK_Y, BLUE, TOK_SCALE
    );
    await enter(waiting);
  }

  async function completeService() {
    await leave(serving);
    serving = null;

    if (waiting) {
      await play(
        new M.Transform(
          waiting,
          requestToken(
            SLOT_A, TOK_Y, GOLD, TOK_SCALE
          ),
          { runTime: 0.65, pathArc: -0.35 }
        )
      );

      serving = waiting;
      waiting = null;
    }
  }

  // ------------------------------------------------------------
  // 0 — Bike desk: the first arrival.
  // ------------------------------------------------------------

  await until(S(0));

  await openDiagram('BIKE REQUEST DESK', 6, 8);

  desk = deskStrip('bike');
  await enter(desk);

  await travel(1, 1.30);
  await addServing();
  await setEquation('0 + 1 = 1', BLUE);

  // ------------------------------------------------------------
  // 1 — Another arrival: one being served, one waiting.
  // ------------------------------------------------------------

  await until(S(1));

  await leave(equation);
  equation = null;

  await travel(2, 1.30);
  await addWaiting();
  await setEquation('1 + 1 = 2', BLUE);

  // ------------------------------------------------------------
  // 2 — First completion; waiting request enters service.
  // ------------------------------------------------------------

  await until(S(2));

  await leave(equation);
  equation = null;

  await travel(1, 1.30);
  await completeService();
  await setEquation('2 − 1 = 1', GOLD);

  // ------------------------------------------------------------
  // 3 — Last completion: return to an empty desk.
  // ------------------------------------------------------------

  await until(S(3));

  await leave(equation);
  equation = null;

  await travel(0, 1.30);
  await completeService();
  await setEquation('1 − 1 = 0', GOLD);

  // ------------------------------------------------------------
  // 4 — Zero has no outgoing completion arrow.
  // ------------------------------------------------------------

  await until(S(4));

  await leave(equation);
  equation = null;

  const emptyDesk = txt(
    'No request to finish',
    P ? 27 : 28,
    GOLD,
    0, FORM_Y, true
  );

  await enter(emptyDesk);

  // Highlight the state itself, not a nonexistent left arrow.
  await play(
    new M.Indicate(stateRim, {
      color: BLUE,
      runTime: 1.0
    })
  );

  // ------------------------------------------------------------
  // PRINTER ILLUSTRATION
  // ------------------------------------------------------------

  function printerIcon(cx, cy, k = 1) {
    const body = panel(
      2.70 * k, 1.12 * k,
      cx, cy,
      C.ink, 0.98
    );

    const paper = rect(
      1.32 * k, 0.96 * k,
      cx, cy + 0.93 * k,
      C.ink, 0.94
    );

    const tray = panel(
      1.94 * k, 0.30 * k,
      cx, cy - 0.57 * k,
      C.muted, 0.90
    );

    const slot = line(
      [cx - 0.83 * k, cy - 0.18 * k, 0],
      [cx + 0.83 * k, cy - 0.18 * k, 0],
      C.muted, 4
    );

    const paperLines = [
      line(
        [cx - 0.43 * k, cy + 1.10 * k, 0],
        [cx + 0.43 * k, cy + 1.10 * k, 0],
        C.muted, 1.6
      ),

      line(
        [cx - 0.43 * k, cy + 0.89 * k, 0],
        [cx + 0.25 * k, cy + 0.89 * k, 0],
        C.muted, 1.6
      )
    ];

    const led = new M.Dot({
      point: [
        cx + 0.98 * k,
        cy + 0.30 * k,
        0
      ],
      radius: 0.070 * k,
      color: C.green
    });

    return new M.VGroup(
      paper,
      ...paperLines,
      body,
      slot,
      tray,
      led
    );
  }

  const PCY = P ? 0.85 : 0.22;
  const PK = P ? 1.08 : 1.17;
  const PX = P ? -1.40 : -2.05;
  const WX = P ? 1.77 : 2.05;

  const printerPicture = new M.VGroup(
    printerIcon(PX, PCY, PK),

    txt(
      'Printer',
      P ? 24 : 26,
      C.ink,
      PX, PCY - 1.10 * PK,
      true
    ),

    panel(
      P ? 2.15 : 2.80,
      P ? 1.30 : 1.55,
      WX, PCY,
      BLUE, 0.72
    ),

    requestToken(
      WX - 0.35, PCY,
      BLUE, P ? 1.25 : 1.45
    ),

    requestToken(
      WX + 0.35, PCY,
      BLUE, P ? 1.25 : 1.45
    ),

    txt(
      'Waiting space',
      P ? 23 : 25,
      BLUE,
      WX, PCY - 1.10 * PK,
      true, P ? 2.60 : 3.2
    )
  );

  // ------------------------------------------------------------
  // 5 — New example: one printer.
  // ------------------------------------------------------------

  await until(S(5));

  await clearStage();

  marker = null;
  stateRim = null;
  activeArrow = null;
  serving = null;
  waiting = null;
  equation = null;

  const printerTitle = heading('ONE PRINTER', C.ink);

  const printerArrival = txt(
    '4 arrivals / hour',
    P ? 31 : 34,
    BLUE,
    0, P ? -1.75 : -1.52,
    true
  );

  await enter(printerTitle, printerPicture, printerArrival);

  // ------------------------------------------------------------
  // 6 — The independent exponential service time.
  // ------------------------------------------------------------

  await until(S(6));

  const printerMean = new M.VGroup(
    txt(
      'Mean service time',
      P ? 21 : 22,
      C.muted,
      0, P ? -2.85 : -2.13
    ),

    txt(
      '5 minutes',
      P ? 33 : 32,
      GOLD,
      0, P ? -3.40 : -2.58,
      true
    )
  );

  await enter(printerMean);

  // ------------------------------------------------------------
  // 7 — Calculate the busy completion rate.
  // ------------------------------------------------------------

  await until(S(7));

  await leave(printerMean, printerArrival);

  const CY = P ? -2.55 : -2.02;
  const CW = P ? 6.05 : 6.70;

  const calc = new M.VGroup(
    panel(CW, P ? 1.40 : 1.16, 0, CY, GOLD),

    txt(
      '60 ÷ 5 = 12',
      P ? 37 : 38,
      GOLD,
      0, CY + 0.20,
      true, CW - 0.6
    ),

    txt(
      'completions / hour while busy',
      P ? 19 : 20,
      C.muted,
      0, CY - 0.33,
      false, CW - 0.6
    )
  );

  await enter(calc);

  // ------------------------------------------------------------
  // 8 — Replay 0 → 1 → 0 with the printer's rates.
  // ------------------------------------------------------------

  await until(S(8));

  await clearStage();

  await openDiagram('PRINT JOB QUEUE', 4, 12);

  desk = deskStrip('printer');
  await enter(desk);

  await travel(1, 0.80);
  await addServing();

  await travel(0, 0.80);
  await completeService();

  // ------------------------------------------------------------
  // 9 — Both systems obey the same state-change rule.
  // ------------------------------------------------------------

  await until(S(9));

  await setEquation(
    'Arrival +1       Completion −1',
    C.ink
  );

  await play(
    new M.Indicate(stateRim, {
      color: BLUE,
      runTime: 0.75
    })
  );

  // ------------------------------------------------------------
  // APPLICATION CONTROLS
  //
  // Schematic control preview, not an exact application screenshot.
  // All displayed settings come from the supplied narration.
  // ------------------------------------------------------------

  const CTRL_Y = P ? 2.50 : 1.52;
  const CTRL_W = P ? 2.15 : 3.35;
  const CTRL_H = P ? 1.48 : 1.40;
  const CTRL_GAP = P ? 2.32 : 3.65;

  const CX = [
    -CTRL_GAP,
    0,
    CTRL_GAP
  ];

  function controlShell(label, x, color) {
    const left = x - CTRL_W * 0.35;
    const right = x + CTRL_W * 0.35;
    const buttonY = CTRL_Y - 0.25;

    return new M.VGroup(
      panel(CTRL_W, CTRL_H, x, CTRL_Y, color),

      txt(
        label,
        P ? 17 : 22,
        color,
        x, CTRL_Y + 0.42,
        true, CTRL_W - 0.22
      ),

      txt(
        '−',
        P ? 20 : 24,
        C.muted,
        left, buttonY,
        true
      ),

      txt(
        '+',
        P ? 20 : 24,
        C.muted,
        right, buttonY,
        true
      )
    );
  }

  function controlValue(value, index, color) {
    return txt(
      value,
      P ? 22 : 30,
      color,
      CX[index], CTRL_Y - 0.25,
      true, CTRL_W * 0.52
    );
  }

  const controls = new M.VGroup(
    controlShell('Time window', CX[0], C.ink),
    controlShell('Arrivals', CX[1], BLUE),
    controlShell('Busy service', CX[2], GOLD)
  );

  let values = [
    controlValue('5 min', 0, C.ink),
    controlValue('4/h', 1, BLUE),
    controlValue('12/h', 2, GOLD)
  ];

  // Compact two-state event preview below the controls.
  const PY = P ? -0.70 : -0.70;
  const PR = P ? 0.75 : 0.63;
  const PL = P ? -1.90 : -2.05;
  const PP = P ? 1.90 : 2.05;

  function previewState(n, x) {
    const circle = new M.Circle({
      radius: PR,
      color: C.muted,
      strokeWidth: 2.5
    });

    circle.setFill(C.card, 0.96);
    circle.moveTo([x, PY, 0]);

    return new M.VGroup(
      circle,

      txt(
        String(n),
        P ? 36 : 37,
        C.ink,
        x, PY + PR * 0.15,
        true
      )
    );
  }

  function previewPoints(direction) {
    const a = PL + PR * 0.83;
    const b = PP - PR * 0.83;
    const mid = (a + b) / 2;

    const radius =
      (b - a) / (2 * Math.sin(THETA / 2));

    const side = direction === 1 ? 1 : -1;
    const base = PY + side * PR * 0.48;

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

  const preview = new M.VGroup(
    arrowFromPoints(
      previewPoints(1), C.muted, 2
    ),

    arrowFromPoints(
      previewPoints(-1), C.muted, 2
    ),

    previewState(0, PL),
    previewState(1, PP)
  );

  function previewRates(a, b) {
    return new M.VGroup(
      txt(
        `${a}/h`,
        P ? 23 : 25,
        BLUE,
        0, PY + 1.03,
        true
      ),

      txt(
        `${b}/h`,
        P ? 23 : 25,
        GOLD,
        0, PY - 1.03,
        true
      )
    );
  }

  let ratesNow = previewRates(4, 12);

  const previewMarker = markerAt([
    PL, PY - PR * 0.43, 0
  ]);

  async function previewMove(direction) {
    const color = direction === 1 ? BLUE : GOLD;
    const pts = previewPoints(direction);
    const destination = direction === 1 ? PP : PL;

    const active = arrowFromPoints(pts, color, 4.5);

    live.add(active);

    await play(
      new M.FadeIn(active, { runTime: 0.18 })
    );

    await play(
      new M.Transform(
        previewMarker,
        markerAt(pts[0]),
        { runTime: 0.14 }
      )
    );

    await play(
      new M.Transform(
        previewMarker,
        markerAt(pts[pts.length - 1]),
        { pathArc: -THETA, runTime: 0.48 }
      )
    );

    await play(
      new M.Transform(
        previewMarker,
        markerAt([
          destination,
          PY - PR * 0.43,
          0
        ]),
        { runTime: 0.14 }
      )
    );

    await leave(active);
  }

  // ------------------------------------------------------------
  // 10 — Change settings and step through events.
  // ------------------------------------------------------------

  await until(S(10));

  await clearStage();

  await enter(
    controls,
    ...values,
    preview,
    ratesNow,
    previewMarker
  );

  // Switch between values already established in the lesson:
  // five minutes → half an hour;
  // printer rates → bike desk rates.
  const newValues = [
    controlValue('30 min', 0, C.ink),
    controlValue('6/h', 1, BLUE),
    controlValue('8/h', 2, GOLD)
  ];

  await leave(...values, ratesNow);

  values = newValues;
  ratesNow = previewRates(6, 8);

  await enter(...values, ratesNow);

  await previewMove(1);
  await previewMove(-1);

  // ------------------------------------------------------------
  // 11 — Calm invitation to practise in the application.
  // ------------------------------------------------------------

  await until(S(11));

  const invitation = heading(
    'PRACTISE IN THE APPLICATION',
    BLUE,
    P ? -3.30 : -2.50
  );

  await enter(invitation);

  // Engine behavior and visual sizing follow the supplied approved
  // scene's API. Final browser rendering requires the course engine.
  // No additional objects should survive this step.
  await until(Math.max(S(11), E(11) - 0.55));

  await clearStage();
}
