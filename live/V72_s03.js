// STEP 03
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const CYAN = C.cyan || '#38D9F5';
  const PINK = C.pink || '#F472B6';
  const GOLD = C.amber || '#FBBF24';
  const GREEN = C.green || '#4ADE80';
  const INK = C.ink;
  const MUTED = C.muted;

  // Responsive composition: chart left / explanation right on desktop;
  // chart above / explanation below on portrait screens.
  const X0 = P ? -2.95 : -5.80;
  const X1 = P ? 3.25 : 1.85;
  const BASE = P ? 0.85 : -0.90;
  const DY = P ? 0.44 : 0.37;
  const TOP = BASE + 7.25 * DY;
  const GW = (X1 - X0) / 3;
  const BW = GW * 0.28;

  const PX = P ? 0 : 4.40;
  const PY = P ? -3.30 : 0.00;
  const PW = P ? 6.25 : 3.95;
  const PH = P ? 3.00 : 2.85;

  const QY = P ? -1.05 : -2.12;
  const CUT = X0 + 2 * GW;

  const pt = (x, y) => [x, y, 0];
  const gx = i => X0 + (i + 0.5) * GW;
  const vy = v => BASE + v * DY;

  function text(s, size, color, x, y, maxw = FW - 1) {
    const t = T(s, size, color, true);
    if (t.getWidth() > maxw) {
      t.scale(maxw / t.getWidth());
    }
    t.moveTo(pt(x, y));
    return t;
  }

  function rect(w, h, x, y, color, opacity = 0.9,
                radius = 0.12, strokeWidth = 1.5) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth
    });
    r.setFill(color, opacity);
    r.moveTo(pt(x, y));
    return r;
  }

  function line(xa, ya, xb, yb, color = MUTED, sw = 2) {
    return new M.Line({
      start: pt(xa, ya),
      end: pt(xb, yb),
      color,
      strokeWidth: sw
    });
  }

  const fi = o => new M.FadeIn(o);
  const fo = o => new M.FadeOut(o);

  // Large chart with explicit units and labelled vertical scale.
  const axisParts = [
    line(X0, BASE, X1, BASE, MUTED, 3),
    line(X0, BASE, X0, TOP, MUTED, 3)
  ];

  for (const v of [0, 2, 4, 6]) {
    if (v !== 0) {
      const guide = new M.DashedLine({
        start: pt(X0, vy(v)),
        end: pt(X1, vy(v)),
        color: MUTED,
        strokeWidth: 0.8
      });
      axisParts.push(guide);
    }

    axisParts.push(
      line(X0 - 0.09, vy(v), X0, vy(v), MUTED, 2),
      text(String(v), 18, MUTED, X0 - 0.27, vy(v))
    );
  }

  axisParts.push(
    text(
      'Mean wait (minutes)',
      P ? 23 : 22,
      INK,
      (X0 + X1) / 2,
      TOP + 0.36,
      X1 - X0
    ),
    text('1', 20, INK, gx(0), BASE - 0.28),
    text('2', 20, INK, gx(1), BASE - 0.28),
    text('3+', 20, INK, gx(2), BASE - 0.28),
    text(
      'Hour of arrival',
      19,
      MUTED,
      (X0 + X1) / 2,
      BASE - 0.64
    )
  );

  const axes = new M.VGroup(...axisParts);

  // Series keys.
  function legend(s, color, x, y, width) {
    const label = text(s, P ? 18 : 17, color, x, y, width - 0.45);
    const w = label.getWidth();
    const swatch = rect(
      0.25, 0.25,
      x - w / 2 - 0.19, y,
      color, 0.92, 0.045, 1
    );

    label.moveTo(pt(x + 0.16, y));
    return new M.VGroup(swatch, label);
  }

  const LEG_Y = TOP + 0.89;

  const emptyKey = legend(
    'Empty start',
    CYAN,
    X0 + 0.25 * (X1 - X0),
    LEG_Y,
    (X1 - X0) / 2 - 0.20
  );

  const continuingKey = legend(
    'Continuing run',
    PINK,
    X0 + 0.75 * (X1 - X0),
    LEG_Y,
    (X1 - X0) / 2 - 0.20
  );

  // Bars sit precisely on the horizontal axis.
  function barShape(i, series, v, color) {
    const x = gx(i) + (series === 0 ? -1 : 1) * BW * 0.59;
    const h = Math.max(0.015, v * DY);

    const b = new M.Rectangle({
      width: BW,
      height: h,
      color,
      strokeWidth: 1.6
    });

    b.setFill(color, 0.78);
    b.moveTo(pt(x, BASE + h / 2));
    return b;
  }

  function makeBar(i, series, value, color, numbered = true) {
    const body = barShape(i, series, 0.04, color);
    const target = barShape(i, series, value, color);
    const x = gx(i) + (series === 0 ? -1 : 1) * BW * 0.59;

    const label = numbered
      ? text(String(value), 23, color, x, vy(value) + 0.23)
      : null;

    return { body, target, label };
  }

  const emptyBars = [
    makeBar(0, 0, 2, CYAN),
    makeBar(1, 0, 2, CYAN)
  ];

  const continuingBars = [
    makeBar(0, 1, 6, PINK),
    makeBar(1, 1, 6, PINK)
  ];

  // Later heights are schematic, not additional measured data.
  // No invented numerical observations are displayed.
  const laterBars = [
    makeBar(2, 0, 4.35, CYAN, false),
    makeBar(2, 1, 4.48, PINK, false)
  ];

  async function revealBars(bars) {
    await play(...bars.map(b => fi(b.body)));

    await play(
      new M.LaggedStart(
        bars.map(b => new M.Transform(b.body, b.target)),
        { lagRatio: 0.17, runTime: 1.25 }
      )
    );

    const labels = bars.filter(b => b.label).map(b => fi(b.label));

    if (labels.length) {
      await play(...labels);
    }
  }

  // A single quiet explanation panel, replaced between beats.
  let panelNow = null;

  function panel(rows, accent = CYAN) {
    const bg = new M.RoundedRectangle({
      width: PW,
      height: PH,
      cornerRadius: 0.23,
      color: accent,
      strokeWidth: 1.7
    });

    bg.setFill(C.card, 0.96);
    bg.moveTo(pt(PX, PY));

    const rowGap = P ? 0.60 : 0.56;

    const labels = rows.map((r, i) =>
      text(
        r[0],
        r[1],
        r[2] || INK,
        PX,
        PY + ((rows.length - 1) / 2 - i) * rowGap,
        PW - 0.62
      )
    );

    return new M.VGroup(bg, ...labels);
  }

  async function replacePanel(next) {
    if (panelNow) {
      await play(fo(panelNow));
      panelNow = null;
    }

    if (next) {
      panelNow = next;
      await play(fi(panelNow));
    }
  }

  // 00 — group waiting times by hour of arrival.
  await until(S(0));

  await play(
    new M.FadeIn(axes),
    fi(emptyKey)
  );

  await replacePanel(panel([
    ['Group the waits', 26, INK],
    ['by arrival hour', 25, CYAN]
  ]));

  // 01 — compare identical clock hours.
  await until(S(1));

  await play(fi(continuingKey));

  await replacePanel(panel([
    ['Same clock hours', 25, INK],
    ['Different starting queues', 19, MUTED]
  ], PINK));

  // 02 — empty-start means: exactly two minutes.
  await until(S(2));

  await replacePanel(panel([
    ['Empty start', 23, CYAN],
    ['2 minutes', 37, CYAN],
    ['in each early hour', 19, MUTED]
  ], CYAN));

  await revealBars(emptyBars);

  // 03 — continuing-run means: exactly six minutes.
  await until(S(3));

  await revealBars(continuingBars);

  await replacePanel(panel([
    ['Continuing run', 23, PINK],
    ['6 minutes', 37, PINK],
    ['Earlier queue retained', 19, MUTED]
  ], PINK));

  // 04 — keep the comparison visible during the exercise.
  await until(S(4));

  const quizBG = new M.RoundedRectangle({
    width: PW,
    height: PH,
    cornerRadius: 0.23,
    color: GOLD,
    strokeWidth: 2
  });

  quizBG.setFill(C.card, 0.97);
  quizBG.moveTo(pt(PX, PY));

  const quiz = new M.VGroup(
    quizBG,
    text('YOUR TURN', 27, GOLD, PX, PY + 0.93, PW - 0.5),
    text('How many minutes lower?', 21, INK,
      PX, PY + 0.38, PW - 0.5),
    text('6 − 2 = ?', 34, GOLD,
      PX, PY - 0.13, PW - 0.5)
  );

  await replacePanel(quiz);

  // 05 — seven-second countdown ring.
  // Construct sectors from explicit coordinates, so the arcs share
  // one centre and do not shift with their bounding boxes.
  await until(S(5));

  const RX = PX;
  const RY = PY - 0.88;
  const RR = 0.39;
  const segments = [];

  for (let k = 0; k < 7; k++) {
    const pieces = [];
    const a = Math.PI / 2 - k * 2 * Math.PI / 7;
    const span = 2 * Math.PI / 7 - 0.12;

    for (let j = 0; j < 10; j++) {
      const t0 = a - 0.06 - j * span / 10;
      const t1 = a - 0.06 - (j + 1) * span / 10;

      pieces.push(line(
        RX + RR * Math.cos(t0),
        RY + RR * Math.sin(t0),
        RX + RR * Math.cos(t1),
        RY + RR * Math.sin(t1),
        GOLD,
        4
      ));
    }

    segments.push(new M.VGroup(...pieces));
  }

  const ringBase = new M.Circle({
    radius: RR,
    color: MUTED,
    strokeWidth: 1.4
  });

  ringBase.moveTo(pt(RX, RY));

  const clockText = text('7', 22, GOLD, RX, RY);

  await play(
    new M.FadeIn(ringBase, { runTime: 0.25 }),
    new M.FadeIn(clockText, { runTime: 0.25 }),
    ...segments.map(s => new M.FadeIn(s, { runTime: 0.25 }))
  );

  // Respect the actual narration window if it is shorter than the
  // intended seven-second pause.
  const pauseLength = Math.max(
    0,
    Math.min(7, E(5) - S(5), S(6) - S(5))
  );

  for (let k = 0; k < 7; k++) {
    await until(S(5) + (k + 1) * Math.max(0, pauseLength - 0.30) / 7);

    await play(
      new M.FadeOut(segments[k], { runTime: 0.14 }),
      new M.Transform(
        clockText,
        text(String(6 - k), 22, GOLD, RX, RY),
        { runTime: 0.14 }
      )
    );
  }

  // 06 — reveal the subtraction, retaining the original bars.
  await until(S(6));

  await play(
    fo(ringBase),
    fo(clockText),
    fo(panelNow)
  );

  panelNow = null;

  await replacePanel(panel([
    ['6 − 2 = 4', 39, GOLD],
    ['4 minutes faster', 25, GOLD],
    ['because of the empty start', 17, MUTED]
  ], GOLD));

  // 07 — the later bars are close in this particular check.
  await until(S(7));

  await replacePanel(null);
  await revealBars(laterBars);

  const laterNote = new M.VGroup(
    text('Close', 20, GREEN, gx(2), vy(4.48) + 0.30, GW - 0.1),
    text('Schematic', 15, MUTED, gx(2), vy(4.48) + 0.62, GW - 0.1)
  );

  // Transparent shading marks the omitted arrival hours.
  const warmShade = new M.Rectangle({
    width: CUT - X0,
    height: TOP - BASE,
    color: GOLD,
    strokeWidth: 0
  });

  warmShade.setFill(GOLD, 0.10);
  warmShade.moveTo(pt((X0 + CUT) / 2, (BASE + TOP) / 2));

  const warmBracket = new M.VGroup(
    line(X0 + 0.08, BASE + 0.09, CUT - 0.08, BASE + 0.09, GOLD, 3),
    line(X0 + 0.08, BASE + 0.09, X0 + 0.08, BASE + 0.23, GOLD, 3),
    line(CUT - 0.08, BASE + 0.09, CUT - 0.08, BASE + 0.23, GOLD, 3)
  );

  await play(
    fi(laterNote),
    fi(warmShade),
    new M.Create(warmBracket)
  );

  await replacePanel(panel([
    ['Leave out', 24, GOLD],
    ['the first 2 hours', 27, GOLD],
    ['from the wait calculation', 18, MUTED]
  ], GOLD));

  // 08 — define warm-up and move the measurement cutoff.
  await until(S(8));

  function cutoffMarker(x) {
    const upper = new M.DashedLine({
      start: pt(x, BASE + 0.13),
      end: pt(x, TOP),
      color: GREEN,
      strokeWidth: 3
    });

    const lower = new M.DashedLine({
      start: pt(x, QY - 0.30),
      end: pt(x, QY + 0.30),
      color: GREEN,
      strokeWidth: 2.7
    });

    const head = new M.Dot({
      point: pt(x, TOP),
      radius: 0.075,
      color: GREEN
    });

    return new M.VGroup(upper, lower, head);
  }

  const marker = cutoffMarker(X0);

  await replacePanel(panel([
    ['WARM-UP', 25, GOLD],
    ['2 hours', 39, GOLD],
    ['Then measure waits', 21, GREEN]
  ], GOLD));

  await play(fi(marker));

  await play(new M.Transform(
    marker,
    cutoffMarker(CUT),
    { runTime: 1.7 }
  ));

  // 09 — continue serving; the queue crosses the measurement cutoff
  // without disappearing or being reset.
  await until(S(9));

  const lane = line(
    CUT - 1.65, QY,
    Math.min(X1, CUT + 1.55), QY,
    MUTED, 1.4
  );

  function person(x, color = CYAN) {
    const halo = new M.Dot({
      point: pt(x, QY + 0.10),
      radius: 0.28,
      color
    });
    halo.setFill(color, 0.12);

    const head = new M.Circle({ radius: 0.088, color });
    head.setFill(color, 1);
    head.moveTo(pt(x, QY + 0.23));

    const body = new M.Arc({
      radius: 0.16,
      startAngle: 0,
      angle: Math.PI,
      color
    });
    body.setFill(color, 0.92);
    body.moveTo(pt(x, QY + 0.015));

    return new M.VGroup(halo, head, body);
  }

  const queue = [
    person(CUT - 0.38),
    person(CUT - 0.88),
    person(CUT - 1.38)
  ];

  await replacePanel(panel([
    ['Keep serving', 25, INK],
    ['Carry the queue forward', 21, CYAN],
    ['Count arrivals after warm-up', 19, GREEN]
  ], GREEN));

  await play(
    new M.Create(lane),
    ...queue.map(fi)
  );

  await play(
    new M.LaggedStart(
      queue.map((q, i) =>
        new M.Transform(
          q,
          person(CUT + 1.25 - i * 0.50),
          { pathArc: 0 }
        )
      ),
      { lagRatio: 0.13, runTime: 2.2 }
    )
  );

  // 10 — use practice runs for both staffing plans.
  await until(S(10));

  await replacePanel(panel([
    ['Check both staffing plans', 23, INK],
    ['Several practice runs', 20, MUTED],
    ['Same measurement window', 21, GREEN]
  ], GREEN));

  await play(new M.Indicate(marker, { color: GREEN }));

  // 11 — retain the distinction between measurement and operation.
  await until(S(11));

  await replacePanel(panel([
    ['Warm-up changes', 25, GOLD],
    ['which waits we count', 23, GOLD],
    ['Next: several runs', 20, CYAN]
  ], GOLD));

  // Remove every scene object before the following step.
  await until(Math.max(S(11), E(11) - 0.85));

  const allBars = [
    ...emptyBars,
    ...continuingBars,
    ...laterBars
  ].flatMap(b => b.label ? [b.body, b.label] : [b.body]);

  await play(
    ...[
      axes,
      emptyKey,
      continuingKey,
      ...allBars,
      laterNote,
      warmShade,
      warmBracket,
      marker,
      lane,
      ...queue,
      panelNow
    ].filter(Boolean).map(o => new M.FadeOut(o, { runTime: 0.7 }))
  );

  // Runtime verification requires the owner's manim-web engine.
}
