// STEP 03
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const BLUE = C.cyan;
  const TEAL = C.teal || "#2DD4BF";
  const AMBER = C.amber;
  const GREEN = C.green;
  const RED = C.red || "#FB7185";
  const INK = C.ink;
  const MUTED = C.muted;

  const v = (x, y) => [x, y, 0];

  // Responsive composition: controls above, desk in the middle,
  // spare-capacity calculation beneath. Title/caption bands stay free.
  const CY = P ? 3.65 : 1.85;
  const DY = P ? 0.35 : -0.25;
  const FY = P ? -2.45 : -2.05;
  const CW = P ? 3.35 : 4.65;
  const AX = P ? -1.84 : -2.55;
  const SX = -AX;

  function text(s, size, color, x, y, maxw = FW - 1.2, bold = false) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxw) t.scale(maxw / t.getWidth());
    t.moveTo(v(x, y));
    return t;
  }

  function panel(x, y, w, h, color, opacity = 0.75) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.18,
      color,
      strokeWidth: 1.6
    });
    r.setFill(C.card, opacity);
    r.moveTo(v(x, y));
    return r;
  }

  function line(x1, y1, x2, y2, color, sw = 2) {
    return new M.Line({
      start: v(x1, y1),
      end: v(x2, y2),
      color,
      strokeWidth: sw
    });
  }

  function circle(x, y, r, color, opacity = 1) {
    const c = new M.Circle({
      radius: r,
      color,
      strokeWidth: 1.2
    });
    c.setFill(color, opacity);
    c.moveTo(v(x, y));
    return c;
  }

  function person(x, y, color, k = 1) {
    const head = circle(x, y + 0.29 * k, 0.175 * k, color);

    const body = new M.RoundedRectangle({
      width: 0.43 * k,
      height: 0.46 * k,
      cornerRadius: 0.13 * k,
      color,
      strokeWidth: 1
    });
    body.setFill(color, 0.90);
    body.moveTo(v(x, y - 0.075 * k));

    return new M.VGroup(head, body);
  }

  // The illustrative customer movements are not a measured timeline.
  // No sample counts or invented arrival times appear as numeric labels.

  // ── Rate controls ────────────────────────────────────────────────

  const arrivalPanel = panel(AX, CY, CW, 1.60, BLUE);
  const servicePanel = panel(SX, CY, CW, 1.60, TEAL);

  const arrivalTitle = text(
    "ARRIVAL RATE", 17, BLUE,
    AX, CY + 0.51, CW - 0.45, true
  );

  const serviceTitle = text(
    "SERVICE RATE", 17, TEAL,
    SX, CY + 0.51, CW - 0.45, true
  );

  function arrivalReadout(n) {
    return text(
      `${n} arrivals/hour`, P ? 25 : 30, BLUE,
      AX, CY + 0.07, CW - 0.45, true
    );
  }

  let arrivalValue = arrivalReadout(6);

  const serviceValue = text(
    "8 services", P ? 29 : 32, TEAL,
    SX, CY + 0.05, CW - 0.45, true
  );

  const serviceUnit = text(
    "per busy hour", 18, MUTED,
    SX, CY - 0.43, CW - 0.45
  );

  const trackY = CY - 0.48;
  const trackL = AX - CW * 0.34;
  const trackR = AX + CW * 0.34;

  const track = line(trackL, trackY, trackR, trackY, MUTED, 3);

  const tickL = line(
    trackL, trackY - 0.065,
    trackL, trackY + 0.065, BLUE, 2
  );

  const tickR = line(
    trackR, trackY - 0.065,
    trackR, trackY + 0.065, BLUE, 2
  );

  function knobAt(x) {
    return new M.VGroup(
      circle(x, trackY, 0.18, BLUE, 0.15),
      circle(x, trackY, 0.105, BLUE, 1)
    );
  }

  const knob = knobAt(trackL);

  const controls = new M.VGroup(
    arrivalPanel, servicePanel,
    arrivalTitle, serviceTitle,
    serviceValue, serviceUnit,
    track, tickL, tickR
  );

  async function changeArrival(n) {
    const next = arrivalReadout(n);
    const target = n === 8 ? trackR : trackL;

    await play(
      new M.Transform(knob, knobAt(target), { runTime: 0.85 }),
      new M.FadeOut(arrivalValue, { runTime: 0.30 })
    );

    arrivalValue = next;

    await play(
      new M.FadeIn(arrivalValue, { runTime: 0.40 })
    );
  }

  // ── A single waiting lane and one clerk ──────────────────────────

  const K = P ? 0.91 : 1.12;
  const FRONT = P ? -0.70 : -0.90;
  const PITCH = P ? 0.66 : 0.98;
  const SLOT = i => FRONT - i * PITCH;

  const CUSTOMER_X = P ? 0.28 : 0.45;
  const DESK_X = P ? 2.20 : 2.95;
  const DESK_W = P ? 2.10 : 2.85;

  const laneLeft = SLOT(4) - 0.43;
  const laneRight = FRONT + 0.45;
  const laneCenter = (laneLeft + laneRight) / 2;
  const laneWidth = laneRight - laneLeft;

  const lane = new M.RoundedRectangle({
    width: laneWidth,
    height: 1.42,
    cornerRadius: 0.20,
    color: AMBER,
    strokeWidth: 1.5
  });
  lane.setFill(AMBER, 0.075);
  lane.moveTo(v(laneCenter, DY));

  const laneLabel = text(
    "WAITING LINE", P ? 20 : 23, AMBER,
    laneCenter, DY + 1.03, laneWidth, true
  );

  const flowY = DY - 0.52;

  const flow = new M.VGroup(
    line(laneLeft + 0.23, flowY, laneRight - 0.21, flowY, AMBER, 1.5),
    line(laneRight - 0.21, flowY, laneRight - 0.35, flowY + 0.09, AMBER, 1.5),
    line(laneRight - 0.21, flowY, laneRight - 0.35, flowY - 0.09, AMBER, 1.5)
  );

  const deskLabel = text(
    "ONE CLERK", P ? 20 : 23, TEAL,
    DESK_X, DY + 1.03, DESK_W, true
  );

  const clerk = person(DESK_X, DY + 0.17, TEAL, 1.15);

  const counter = new M.RoundedRectangle({
    width: DESK_W,
    height: 0.52,
    cornerRadius: 0.10,
    color: TEAL,
    strokeWidth: 2
  });
  counter.setFill(C.card, 1);
  counter.moveTo(v(DESK_X, DY - 0.40));

  const counterEdge = line(
    DESK_X - DESK_W / 2 + 0.16, DY - 0.20,
    DESK_X + DESK_W / 2 - 0.16, DY - 0.20,
    TEAL, 2.5
  );

  const serviceLabel = text(
    "In service", 16, TEAL,
    CUSTOMER_X, DY - 0.95, P ? 1.5 : 2.0
  );

  const desk = new M.VGroup(
    lane, laneLabel, flow,
    deskLabel, clerk, counter, counterEdge,
    serviceLabel
  );

  let serving = person(CUSTOMER_X, DY, INK, K);

  let queue = [
    person(SLOT(0), DY, AMBER, K)
  ];

  let note = null;

  async function replaceNote(next) {
    if (note) {
      await play(new M.FadeOut(note, { runTime: 0.25 }));
    }
    note = next;
    if (note) {
      await play(new M.FadeIn(note, { runTime: 0.45 }));
    }
  }

  function statement(s, color = INK) {
    return text(s, P ? 27 : 29, color, 0, FY, FW - 1.3, true);
  }

  function capacity(a, b, result, color) {
    const equation = text(
      `${a} − ${b} = ${result}`,
      P ? 45 : 43, color,
      0, FY + 0.20, FW - 1.2, true
    );

    const label = text(
      "customers/hour of spare capacity",
      P ? 21 : 20, MUTED,
      0, FY - 0.42, FW - 1.2
    );

    return new M.VGroup(equation, label);
  }

  // 0 — Move the arrival rate from six to eight.
  await until(S(0));

  await play(
    new M.FadeIn(controls),
    new M.FadeIn(arrivalValue),
    new M.FadeIn(knob),
    new M.FadeIn(desk),
    new M.FadeIn(serving),
    new M.FadeIn(queue[0])
  );

  await changeArrival(8);

  // 1 — Service remains fixed at eight per busy hour.
  await until(S(1));

  await play(
    new M.Indicate(serviceValue, { color: TEAL }),
    new M.Indicate(arrivalValue, { color: BLUE })
  );

  // 2 — Establish why a lasting probability pattern matters.
  await until(S(2));

  await replaceNote(
    statement("Can the line settle into a lasting pattern?", INK)
  );

  // 3 — A burst of arrivals, while the same service continues.
  await until(S(3));

  await replaceNote(
    statement("Arrivals close together", BLUE)
  );

  const burst = Array.from({ length: 4 }, (_, i) =>
    person(SLOT(i + 1), DY, AMBER, K)
  );

  await play(
    new M.LaggedStart(
      burst.map(p => new M.FadeIn(p)),
      { lagRatio: 0.48, runTime: 2.4 }
    )
  );

  queue.push(...burst);

  // 4 — A quiet spell: two services finish without new arrivals.
  await until(S(4));

  await replaceNote(
    statement("A quiet spell shortens the line", MUTED)
  );

  async function completeService() {
    if (!queue.length) return;

    await play(
      new M.FadeOut(serving, { runTime: 0.32 })
    );

    const next = queue.shift();

    const moves = [
      new M.Transform(
        next,
        person(CUSTOMER_X, DY, INK, K),
        { runTime: 0.60 }
      ),
      ...queue.map((p, i) =>
        new M.Transform(
          p,
          person(SLOT(i), DY, AMBER, K),
          { runTime: 0.60 }
        )
      )
    ];

    await play(...moves);
    serving = next;
  }

  await completeService();
  await completeService();

  // 5 — Equal rates leave no spare capacity.
  await until(S(5));

  await replaceNote(capacity(8, 8, 0, RED));

  // 6 — The equal-rate M/M/1 queue has no steady state.
  await until(S(6));

  const noSteady = new M.VGroup(
    text(
      "8 − 8 = 0", P ? 42 : 41, RED,
      0, FY + 0.25, FW - 1.2, true
    ),
    text(
      "NO STEADY STATE", P ? 24 : 25, RED,
      0, FY - 0.43, FW - 1.2, true
    )
  );

  await replaceNote(noSteady);

  // 7 — Dissolve the desk into the strict stability condition.
  await until(S(7));

  await play(
    new M.FadeOut(desk),
    new M.FadeOut(serving),
    ...queue.map(p => new M.FadeOut(p)),
    new M.FadeOut(note)
  );

  note = null;
  queue = [];
  serving = null;

  const QY = P ? 0.82 : -0.02;
  const DX = P ? 1.52 : 1.75;

  const conditionTitle = text(
    "CONDITION FOR STEADY STATE",
    P ? 21 : 23, MUTED,
    0, QY + 1.07, FW - 1.1, true
  );

  const lambda = text("λ", 66, BLUE, -DX, QY, 1.35, true);
  const less = text("<", 61, INK, 0, QY, 1.15, true);
  const mu = text("μ", 66, TEAL, DX, QY, 1.35, true);

  const lambdaName = text(
    "Arrival rate", 22, BLUE,
    -DX, QY - 0.82, P ? 2.8 : 3.3, true
  );

  const muName = text(
    "Service rate", 22, TEAL,
    DX, QY - 0.82, P ? 2.8 : 3.3, true
  );

  const lambdaUnit = text(
    "customers/hour", 17, MUTED,
    -DX, QY - 1.23, P ? 2.8 : 3.3
  );

  const muUnit = text(
    "customers/busy hour", 17, MUTED,
    DX, QY - 1.23, P ? 2.8 : 3.3
  );

  const condition = new M.VGroup(
    conditionTitle,
    lambda, less, mu,
    lambdaName, muName,
    lambdaUnit, muUnit
  );

  await play(new M.FadeIn(condition));

  // 8 — Strict inequality means positive spare capacity.
  await until(S(8));

  await play(
    new M.Indicate(less, { color: GREEN })
  );

  await replaceNote(
    statement("Some spare capacity is essential", GREEN)
  );

  // 9 — Return the arrival control to six.
  await until(S(9));

  await changeArrival(6);
  await replaceNote(capacity(8, 6, 2, GREEN));

  // 10 — Six is strictly below eight.
  await until(S(10));

  await play(new M.FadeOut(condition));

  const numericCondition = new M.VGroup(
    text(
      "STEADY-STATE CONDITION",
      P ? 21 : 23, MUTED,
      0, QY + 1.07, FW - 1.2, true
    ),
    text("6", 65, BLUE, -DX, QY, 1.4, true),
    text("<", 61, GREEN, 0, QY, 1.15, true),
    text("8", 65, TEAL, DX, QY, 1.4, true),
    text(
      "Arrival rate", 21, BLUE,
      -DX, QY - 0.82, 2.8, true
    ),
    text(
      "Service rate", 21, TEAL,
      DX, QY - 0.82, 2.8, true
    ),
    text(
      "STEADY STATE EXISTS",
      P ? 23 : 24, GREEN,
      0, QY - 1.32, FW - 1.2, true
    )
  );

  await play(new M.FadeIn(numericCondition));

  // 11 — Hold the original rates for the probability calculation.
  await until(S(11));

  await play(
    new M.Indicate(arrivalValue, { color: BLUE }),
    new M.Indicate(serviceValue, { color: TEAL })
  );

  // End with a completely empty stage.
  await until(Math.max(S(11), E(11) - 0.65));

  await play(
    new M.FadeOut(controls, { runTime: 0.60 }),
    new M.FadeOut(knob, { runTime: 0.60 }),
    new M.FadeOut(arrivalValue, { runTime: 0.60 }),
    new M.FadeOut(numericCondition, { runTime: 0.60 }),
    new M.FadeOut(note, { runTime: 0.60 })
  );
}
