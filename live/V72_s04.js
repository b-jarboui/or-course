// STEP 04
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const CYAN = C.cyan || '#38D9F5';
  const PINK = C.pink || '#F472B6';
  const GOLD = C.amber || '#FBBF24';
  const GREEN = C.green || '#4ADE80';
  const VIOLET = C.violet || '#A78BFA';
  const INK = C.ink;
  const MUTED = C.muted;

  const pt = (x, y) => [x, y, 0];

  function text(s, size, color, x, y, maxw = FW - 1.1) {
    const t = T(s, size, color, true);

    if (t.getWidth() > maxw) {
      t.scale(maxw / t.getWidth());
    }

    t.moveTo(pt(x, y));
    return t;
  }

  function line(x0, y0, x1, y1, color = MUTED, sw = 2) {
    return new M.Line({
      start: pt(x0, y0),
      end: pt(x1, y1),
      color,
      strokeWidth: sw
    });
  }

  function dot(x, y, radius, color, opacity = 1) {
    const d = new M.Dot({
      point: pt(x, y),
      radius,
      color
    });

    d.setFill(color, opacity);
    return d;
  }

  function card(w, h, x, y, color = MUTED, opacity = 0.95) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.18,
      color,
      strokeWidth: 1.4
    });

    r.setFill(C.card, opacity);
    r.moveTo(pt(x, y));
    return r;
  }

  function bar(w, h, x, y, color, opacity = 0.85) {
    const r = new M.Rectangle({
      width: w,
      height: h,
      color,
      strokeWidth: 1
    });

    r.setFill(color, opacity);
    r.moveTo(pt(x, y));
    return r;
  }

  const fi = o => new M.FadeIn(o);
  const fo = o => new M.FadeOut(o);

  // Illustrative stream patterns only: these are not logged arrival
  // times, service times or actual random-number values.
  const patterns = [
    [
      [0.10, 0.28, 0.41, 0.72, 0.90],
      [0.13, 0.38, 0.63, 0.77, 0.94]
    ],
    [
      [0.06, 0.18, 0.50, 0.68, 0.91],
      [0.08, 0.25, 0.46, 0.82, 0.96]
    ],
    [
      [0.13, 0.36, 0.47, 0.59, 0.93],
      [0.05, 0.31, 0.54, 0.70, 0.88]
    ]
  ];

  // ------------------------------------------------------------
  // 00–03: independent runs and their random-number streams.
  // ------------------------------------------------------------

  const RW = P ? 6.85 : 11.75;
  const RL = -RW / 2;
  const RR = RW / 2;
  const RH = P ? 0.99 : 0.83;
  const ROW_GAP = P ? 1.42 : 1.09;
  const ROW_TOP = P ? 2.95 : 1.08;

  const runY = i => ROW_TOP - i * ROW_GAP;

  const LABEL_W = P ? 1.35 : 1.75;
  const STREAM_L = RL + LABEL_W + 0.18;
  const STREAM_W = (RR - STREAM_L - 0.24) / 2;
  const HEADER_Y = ROW_TOP + RH / 2 + 0.37;
  const NOTE_Y = P ? -1.35 : -2.29;

  const heading = text(
    'One clerk · three separate runs',
    P ? 30 : 30,
    INK,
    0,
    P ? 4.65 : 2.63
  );

  function runRow(i) {
    const y = runY(i);

    return new M.VGroup(
      card(RW, RH, 0, y, MUTED, 0.80),
      text(
        `Run ${i + 1}`,
        P ? 20 : 23,
        INK,
        RL + LABEL_W / 2,
        y,
        LABEL_W - 0.18
      ),
      line(
        RL + LABEL_W,
        y - RH * 0.32,
        RL + LABEL_W,
        y + RH * 0.32,
        MUTED,
        1
      ),
      line(
        STREAM_L + STREAM_W,
        y - RH * 0.32,
        STREAM_L + STREAM_W,
        y + RH * 0.32,
        MUTED,
        1
      )
    );
  }

  const rows = [0, 1, 2].map(runRow);

  const streamHeaders = new M.VGroup(
    text(
      'Arrivals',
      P ? 20 : 23,
      CYAN,
      STREAM_L + STREAM_W / 2,
      HEADER_Y,
      STREAM_W - 0.12
    ),
    text(
      'Service times',
      P ? 20 : 23,
      PINK,
      STREAM_L + 1.5 * STREAM_W,
      HEADER_Y,
      STREAM_W - 0.12
    )
  );

  function stream(i, series) {
    const color = series === 0 ? CYAN : PINK;
    const x0 = STREAM_L + series * STREAM_W;
    const start = x0 + 0.52;
    const end = x0 + STREAM_W - 0.18;
    const y = runY(i);

    const items = [
      line(start, y, end, y, MUTED, 1.25)
    ];

    patterns[i][series].forEach((v, k) => {
      const x = start + v * (end - start);

      if (series === 0) {
        items.push(dot(x, y, P ? 0.065 : 0.082, color));
      } else {
        const h = 0.17 + (k % 3) * 0.075;

        items.push(bar(
          P ? 0.085 : 0.12,
          h,
          x,
          y,
          color,
          0.90
        ));
      }
    });

    return new M.VGroup(...items);
  }

  const streams = [0, 1, 2].map(i => [
    stream(i, 0),
    stream(i, 1)
  ]);

  function seedIcon(i, series) {
    const x = STREAM_L + series * STREAM_W + 0.15;
    const y = runY(i);
    const color = series === 0 ? CYAN : PINK;

    const seed = new M.Circle({
      radius: 0.11,
      color: GOLD,
      strokeWidth: 2.2
    });

    seed.setFill(GOLD, 0.22);
    seed.moveTo(pt(x, y));

    return new M.VGroup(
      seed,
      line(x + 0.13, y, x + 0.35, y, color, 1.7)
    );
  }

  const seeds = [0, 1, 2].flatMap(i => [
    seedIcon(i, 0),
    seedIcon(i, 1)
  ]);

  let streamNote = null;

  async function setStreamNote(s, color = MUTED) {
    if (streamNote) {
      await play(fo(streamNote));
    }

    streamNote = text(s, P ? 24 : 22, color, 0, NOTE_Y);
    await play(fi(streamNote));
  }

  // 00 — watch three separate runs of the one-clerk desk.
  await until(S(0));

  await play(
    fi(heading),
    new M.LaggedStart(
      rows.map(fi),
      { lagRatio: 0.23, runTime: 1.55 }
    )
  );

  // 01 — each run has its own arrival and service streams.
  await until(S(1));

  await play(fi(streamHeaders));

  await play(
    new M.LaggedStart(
      streams.flat().map(fi),
      { lagRatio: 0.18, runTime: 1.85 }
    )
  );

  await setStreamNote('Fresh random-number sequences', CYAN);

  // 02 — the seed is the starting number for a stream.
  await until(S(2));

  await setStreamNote('Seed = starting number for a stream', GOLD);

  await play(
    new M.LaggedStart(
      seeds.map(fi),
      { lagRatio: 0.12, runTime: 1.35 }
    )
  );

  // 03 — separate random streams across runs.
  await until(S(3));

  await setStreamNote('Separate streams across runs', GREEN);

  await play(
    new M.LaggedStart(
      rows.map(r => new M.Indicate(r, { color: GREEN })),
      { lagRatio: 0.28, runTime: 2.1 }
    )
  );

  // ------------------------------------------------------------
  // 04–05: warm-up, measurement window and the final arrival.
  // ------------------------------------------------------------

  const TX0 = P ? -3.20 : -5.80;
  const TXEND = P ? 2.03 : 4.43;
  const TXTAIL = P ? 3.28 : 6.06;
  const TLY = P ? 2.12 : 0.76;
  const TH = P ? 0.46 : 0.43;

  // The main timeline is proportional: 2 hours + 24 hours.
  // Its extension represents an unspecified wait after the window.
  const TXWARM = TX0 + (TXEND - TX0) * 2 / 26;

  function buildTimeline(y) {
    const warmBand = bar(
      TXWARM - TX0,
      TH,
      (TX0 + TXWARM) / 2,
      y,
      GOLD,
      0.82
    );

    const arrivalBand = bar(
      TXEND - TXWARM,
      TH,
      (TXWARM + TXEND) / 2,
      y,
      CYAN,
      0.69
    );

    const warmLabelX = TX0 + (P ? 1.02 : 1.16);
    const warmLabelY = y + 1.28;

    const warmLabel = text(
      '2-hour warm-up',
      P ? 21 : 23,
      GOLD,
      warmLabelX,
      warmLabelY,
      P ? 2.25 : 2.65
    );

    const warmLeader = line(
      (TX0 + TXWARM) / 2,
      y + TH / 2 + 0.07,
      warmLabelX - 0.29,
      warmLabelY - 0.26,
      GOLD,
      1.5
    );

    const arrivalLabel = text(
      '24-hour arrival window',
      P ? 24 : 28,
      CYAN,
      (TXWARM + TXEND) / 2,
      y + 0.65,
      TXEND - TXWARM - 0.08
    );

    const startCut = new M.DashedLine({
      start: pt(TXWARM, y - TH / 2 - 0.22),
      end: pt(TXWARM, y + TH / 2 + 0.24),
      color: GREEN,
      strokeWidth: 2.5
    });

    const endCut = new M.DashedLine({
      start: pt(TXEND, y - TH / 2 - 0.22),
      end: pt(TXEND, y + TH / 2 + 0.24),
      color: INK,
      strokeWidth: 2.1
    });

    return new M.VGroup(
      text(
        'Run 1 · one clerk',
        P ? 31 : 30,
        INK,
        0,
        y + 1.86
      ),
      warmBand,
      arrivalBand,
      warmLabel,
      warmLeader,
      arrivalLabel,
      startCut,
      endCut,
      text(
        'Start',
        17,
        MUTED,
        TX0,
        y - TH / 2 - 0.32
      ),
      text(
        'Arrival window ends',
        17,
        MUTED,
        TXEND - (P ? 0.65 : 0.38),
        y - TH / 2 - 0.32,
        P ? 2.55 : 3.0
      )
    );
  }

  const timeline = buildTimeline(TLY);

  // 04 — same warm-up, followed by a full day of arrivals.
  await until(S(4));

  await play(
    fo(heading),
    fo(streamHeaders),
    ...rows.map(fo),
    ...streams.flat().map(fo),
    ...seeds.map(fo),
    fo(streamNote)
  );

  await play(fi(timeline));

  const arrivalMarks = [];

  // Schematic arrivals, without invented numerical timestamps.
  for (const f of [0.08, 0.19, 0.34, 0.42, 0.57, 0.73, 0.88]) {
    const x = TXWARM + f * (TXEND - TXWARM);

    arrivalMarks.push(
      line(x, TLY - TH * 0.26, x, TLY + TH * 0.26, INK, 2)
    );
  }

  await play(
    new M.LaggedStart(
      arrivalMarks.map(fi),
      { lagRatio: 0.12, runTime: 1.4 }
    )
  );

  const countNote = text(
    'Record when each arrival starts service',
    P ? 24 : 24,
    GREEN,
    0,
    P ? -0.35 : -1.37
  );

  await play(fi(countNote));

  // 05 — the final arrival is still counted even when its wait
  // continues beyond the end of the arrival window.
  await until(S(5));

  await play(fo(countNote));

  const LAST_X = TXEND - 0.09;
  const SERVICE_X = TXTAIL - 0.05;

  const extension = new M.DashedLine({
    start: pt(TXEND, TLY),
    end: pt(TXTAIL, TLY),
    color: MUTED,
    strokeWidth: 2
  });

  const arrivalGlow = dot(LAST_X, TLY, 0.19, CYAN, 0.20);
  const lastArrival = dot(LAST_X, TLY, 0.095, CYAN);

  const serviceGlow = dot(SERVICE_X, TLY, 0.19, GREEN, 0.20);
  const serviceStart = dot(SERVICE_X, TLY, 0.095, GREEN);

  const lastMarker = new M.VGroup(arrivalGlow, lastArrival);
  const serviceMarker = new M.VGroup(serviceGlow, serviceStart);

  const lastLabelX = TXEND - (P ? 1.15 : 1.28);

  const lastLabel = text(
    'Last counted arrival',
    P ? 21 : 21,
    CYAN,
    lastLabelX,
    TLY - 0.97,
    P ? 3.0 : 3.45
  );

  const lastLeader = line(
    LAST_X,
    TLY - 0.15,
    lastLabelX + 0.55,
    TLY - 0.74,
    CYAN,
    1.5
  );

  const serviceLabelX = TXTAIL - (P ? 1.15 : 0.90);

  const serviceLabel = text(
    'Service begins',
    P ? 23 : 23,
    GREEN,
    serviceLabelX,
    TLY + 1.19,
    P ? 2.3 : 2.5
  );

  const serviceLeader = line(
    SERVICE_X,
    TLY + 0.17,
    serviceLabelX + 0.54,
    TLY + 0.91,
    GREEN,
    1.5
  );

  const waitPath = line(
    LAST_X,
    TLY,
    SERVICE_X,
    TLY,
    GOLD,
    5
  );

  const arrowHead = new M.VGroup(
    line(
      SERVICE_X - 0.17, TLY + 0.10,
      SERVICE_X, TLY,
      GOLD, 3
    ),
    line(
      SERVICE_X - 0.17, TLY - 0.10,
      SERVICE_X, TLY,
      GOLD, 3
    )
  );

  const waitNote = new M.VGroup(
    text(
      'The wait still counts',
      P ? 29 : 28,
      GOLD,
      0,
      P ? -0.30 : -1.36
    ),
    text(
      'Arrival is inside the measurement window',
      P ? 20 : 19,
      MUTED,
      0,
      P ? -0.96 : -1.91
    )
  );

  await play(
    new M.Create(extension),
    fi(lastMarker),
    fi(lastLabel),
    new M.Create(lastLeader)
  );

  // A small glowing marker travels through the remaining wait.
  const traveller = dot(LAST_X, TLY, 0.073, GOLD);

  await play(fi(traveller));

  await play(
    new M.Create(waitPath),
    new M.Transform(
      traveller,
      dot(SERVICE_X, TLY, 0.073, GOLD),
      { runTime: 1.65 }
    )
  );

  await play(
    fo(traveller),
    fi(arrowHead),
    fi(serviceMarker),
    fi(serviceLabel),
    new M.Create(serviceLeader),
    fi(waitNote)
  );

  // ------------------------------------------------------------
  // 06–07: calculate one mean from the first run.
  // ------------------------------------------------------------

  const CALC_Y = P ? -1.35 : -1.30;
  const CALC_W = P ? 6.55 : 9.45;
  const CALC_H = P ? 2.65 : 1.90;

  const trackedObjects = [
    extension,
    lastMarker,
    lastLabel,
    lastLeader,
    serviceMarker,
    serviceLabel,
    serviceLeader,
    waitPath,
    arrowHead,
    waitNote
  ];

  function totalsCard() {
    const split = P ? 1.47 : 2.22;
    const numberY = CALC_Y + (P ? 0.43 : 0.27);
    const labelY = CALC_Y - (P ? 0.44 : 0.35);

    return new M.VGroup(
      card(CALC_W, CALC_H, 0, CALC_Y, CYAN, 0.96),
      line(
        0, CALC_Y - CALC_H * 0.35,
        0, CALC_Y + CALC_H * 0.35,
        MUTED, 1.25
      ),
      text('864', P ? 53 : 50, GOLD, -split, numberY),
      text(
        'Total waiting minutes',
        P ? 19 : 22,
        MUTED,
        -split,
        labelY,
        CALC_W / 2 - 0.40
      ),
      text('144', P ? 53 : 50, CYAN, split, numberY),
      text(
        'Arrivals',
        P ? 22 : 22,
        MUTED,
        split,
        labelY,
        CALC_W / 2 - 0.40
      )
    );
  }

  const totals = totalsCard();

  // 06 — first run: 864 waiting minutes across 144 arrivals.
  await until(S(6));

  await play(...trackedObjects.map(fo));

  await play(fi(totals));

  // 07 — calculate exactly six minutes per person.
  await until(S(7));

  const calculation = new M.VGroup(
    card(CALC_W, CALC_H, 0, CALC_Y, GOLD, 0.97),
    text(
      '864 ÷ 144 = 6',
      P ? 43 : 45,
      GOLD,
      0,
      CALC_Y + (P ? 0.65 : 0.45),
      CALC_W - 0.65
    ),
    text(
      '144 × 6 = 864',
      P ? 26 : 25,
      MUTED,
      0,
      CALC_Y,
      CALC_W - 0.65
    ),
    text(
      '6 minutes per person',
      P ? 24 : 24,
      GREEN,
      0,
      CALC_Y - (P ? 0.65 : 0.49),
      CALC_W - 0.65
    )
  );

  await play(fo(totals));
  await play(fi(calculation));

  // ------------------------------------------------------------
  // 08: each complete run becomes one dot on a minutes axis.
  // ------------------------------------------------------------

  const AY = P ? -1.25 : -1.16;
  const AX = P ? 3.30 : 5.30;
  const ASP = P ? 2.15 : 3.43;

  const dx = value => (value - 7) * ASP;

  const axisParts = [
    line(-AX, AY, AX, AY, MUTED, 3),
    line(AX - 0.16, AY + 0.10, AX, AY, MUTED, 2),
    line(AX - 0.16, AY - 0.10, AX, AY, MUTED, 2),
    text(
      'Mean wait per run (minutes)',
      P ? 24 : 26,
      INK,
      0,
      AY - 0.86
    )
  ];

  for (const v of [6, 7, 8]) {
    axisParts.push(
      line(dx(v), AY - 0.10, dx(v), AY + 0.10, MUTED, 2.3),
      text(String(v), P ? 26 : 27, INK, dx(v), AY - 0.37)
    );
  }

  const meanAxis = new M.VGroup(...axisParts);

  const runColors = [CYAN, PINK, VIOLET];

  function meanDot(i, value) {
    const x = dx(value);
    const y = AY + 0.34;
    const color = runColors[i];

    const halo = dot(x, y, 0.32, color, 0.14);
    const middle = dot(x, y, 0.22, color, 0.23);
    const core = dot(x, y, 0.13, color);

    const stem = line(
      x, AY + 0.10,
      x, y - 0.12,
      color, 1.8
    );

    const label = text(
      `Run ${i + 1}`,
      P ? 22 : 24,
      color,
      x,
      y + 0.56
    );

    return new M.VGroup(stem, halo, middle, core, label);
  }

  const means = [
    meanDot(0, 6),
    meanDot(1, 7),
    meanDot(2, 8)
  ];

  // Compact stream graphic for the remaining two runs.
  // It deliberately contains no invented totals or sample sizes.
  const MINI_Y = P ? 2.05 : 1.57;

  function miniRun(i) {
    const w = P ? 5.75 : 7.15;
    const h = P ? 2.45 : 1.90;
    const split = P ? 1.25 : 1.65;

    const elements = [
      card(w, h, 0, MINI_Y, runColors[i], 0.94),
      text(
        `Run ${i + 1} · fresh streams`,
        P ? 24 : 26,
        INK,
        0,
        MINI_Y + h * 0.31,
        w - 0.45
      )
    ];

    for (let series = 0; series < 2; series++) {
      const color = series === 0 ? CYAN : PINK;
      const y = MINI_Y - series * (P ? 0.62 : 0.47);
      const left = -0.02;
      const right = w / 2 - 0.38;

      elements.push(
        text(
          series === 0 ? 'Arrivals' : 'Service times',
          P ? 17 : 19,
          color,
          -split,
          y,
          w * 0.43
        ),
        line(left, y, right, y, MUTED, 1.2)
      );

      patterns[i][series].forEach((v, k) => {
        const x = left + v * (right - left);

        elements.push(
          series === 0
            ? dot(x, y, 0.067, color)
            : bar(0.085, 0.17 + (k % 3) * 0.055,
                x, y, color, 0.9)
        );
      });
    }

    return new M.VGroup(...elements);
  }

  // 08 — collapse the first timeline, then add the other run means.
  await until(S(8));

  await play(
    new M.FadeOut(calculation, { runTime: 0.30 }),
    ...arrivalMarks.map(o =>
      new M.FadeOut(o, { runTime: 0.30 })
    )
  );

  const tinyTimeline = buildTimeline(TLY);
  tinyTimeline.scale(0.105);
  tinyTimeline.moveTo(pt(dx(6), AY + 0.34));

  await play(
    new M.Transform(
      timeline,
      tinyTimeline,
      { runTime: 0.65 }
    )
  );

  await play(
    new M.FadeOut(timeline, { runTime: 0.25 })
  );

  await play(
    new M.FadeIn(meanAxis, { runTime: 0.40 }),
    new M.FadeIn(means[0], { runTime: 0.45 })
  );

  for (let i = 1; i < 3; i++) {
    const mini = miniRun(i);

    await play(
      new M.FadeIn(mini, { runTime: 0.42 })
    );

    const miniTarget = miniRun(i);
    miniTarget.scale(0.12);
    miniTarget.moveTo(pt(dx(i + 6), AY + 0.34));

    await play(
      new M.Transform(
        mini,
        miniTarget,
        { runTime: 0.65 }
      )
    );

    await play(
      new M.FadeOut(mini, { runTime: 0.22 })
    );

    await play(
      new M.FadeIn(means[i], { runTime: 0.45 })
    );
  }

  // ------------------------------------------------------------
  // 09: people sharing a queue can share the effects of a delay.
  // ------------------------------------------------------------

  await until(S(9));

  const QUEUE_Y = P ? 1.55 : 1.08;
  const PERSON_SP = P ? 0.74 : 0.86;

  function person(x, y, color) {
    const head = new M.Circle({
      radius: 0.115,
      color
    });

    head.setFill(color, 1);
    head.moveTo(pt(x, y + 0.29));

    const body = new M.Arc({
      radius: 0.22,
      startAngle: 0,
      angle: Math.PI,
      color
    });

    body.setFill(color, 0.88);
    body.moveTo(pt(x, y - 0.015));

    return new M.VGroup(head, body);
  }

  const queuePeople = [];

  for (let k = 0; k < 5; k++) {
    queuePeople.push(
      person(
        (k - 2) * PERSON_SP - 0.46,
        QUEUE_Y,
        k === 4 ? GOLD : CYAN
      )
    );
  }

  const deskX = P ? 2.28 : 2.58;

  const desk = new M.VGroup(
    person(deskX, QUEUE_Y + 0.32, INK),
    card(0.78, 0.36, deskX, QUEUE_Y - 0.13, MUTED, 1),
    text('Desk', 16, MUTED, deskX, QUEUE_Y - 0.52)
  );

  const bracketL = -2 * PERSON_SP - 0.72;
  const bracketR = 2 * PERSON_SP - 0.20;
  const bracketY = QUEUE_Y - 0.53;

  const sharedBracket = new M.VGroup(
    line(bracketL, bracketY, bracketR, bracketY, GOLD, 2.6),
    line(bracketL, bracketY, bracketL, bracketY + 0.15, GOLD, 2.6),
    line(bracketR, bracketY, bracketR, bracketY + 0.15, GOLD, 2.6)
  );

  const sharedCaption = text(
    'One delay can affect several people',
    P ? 23 : 24,
    GOLD,
    0,
    QUEUE_Y + 0.94
  );

  await play(
    fi(sharedCaption),
    fi(desk),
    new M.LaggedStart(
      queuePeople.map(fi),
      { lagRatio: 0.12, runTime: 1.10 }
    )
  );

  await play(new M.Create(sharedBracket));

  await play(
    new M.LaggedStart(
      queuePeople.slice().reverse().map(
        q => new M.Indicate(q, { color: GOLD })
      ),
      { lagRatio: 0.20, runTime: 1.85 }
    )
  );

  // ------------------------------------------------------------
  // 10–11: retain the independent run means and show their spread.
  // ------------------------------------------------------------

  await until(S(10));

  await play(
    fo(sharedCaption),
    fo(sharedBracket),
    fo(desk),
    ...queuePeople.map(fo)
  );

  const finalHeading = text(
    'One mean per run',
    P ? 34 : 35,
    INK,
    0,
    P ? 3.05 : 2.04
  );

  const summaryNumbers = new M.VGroup(
    text(
      '6',
      P ? 49 : 50,
      CYAN,
      dx(6),
      P ? 1.45 : 0.94
    ),
    text(
      '7',
      P ? 49 : 50,
      PINK,
      dx(7),
      P ? 1.45 : 0.94
    ),
    text(
      '8',
      P ? 49 : 50,
      VIOLET,
      dx(8),
      P ? 1.45 : 0.94
    )
  );

  const unitNote = text(
    'minutes',
    20,
    MUTED,
    0,
    P ? 0.78 : 0.35
  );

  await play(
    fi(finalHeading),
    fi(summaryNumbers),
    fi(unitNote)
  );

  await play(
    new M.LaggedStart(
      means.map((d, i) =>
        new M.Indicate(d, { color: runColors[i] })
      ),
      { lagRatio: 0.25, runTime: 1.85 }
    )
  );

  // 11 — their positions show variation from run to run.
  await until(S(11));

  await play(
    fo(finalHeading),
    fo(summaryNumbers),
    fo(unitNote)
  );

  const variationY = P ? 1.38 : 1.18;

  const variation = new M.VGroup(
    line(dx(6), variationY, dx(8), variationY, GOLD, 2.7),
    line(dx(6), variationY, dx(6) + 0.20, variationY + 0.12, GOLD, 2.7),
    line(dx(6), variationY, dx(6) + 0.20, variationY - 0.12, GOLD, 2.7),
    line(dx(8), variationY, dx(8) - 0.20, variationY + 0.12, GOLD, 2.7),
    line(dx(8), variationY, dx(8) - 0.20, variationY - 0.12, GOLD, 2.7)
  );

  const spreadTitle = text(
    'Run-to-run variation',
    P ? 31 : 31,
    GOLD,
    0,
    variationY + 0.55
  );

  const spreadGuides = [6, 8].map(v =>
    new M.DashedLine({
      start: pt(dx(v), AY + 1.11),
      end: pt(dx(v), variationY - 0.15),
      color: MUTED,
      strokeWidth: 1.5
    })
  );

  await play(
    fi(spreadTitle),
    new M.Create(variation),
    ...spreadGuides.map(g => new M.Create(g))
  );

  // End on the three independent means, ready for the next step's
  // standard-deviation and confidence-interval calculation.
  await until(Math.max(S(11), E(11) - 0.85));

  await play(
    ...[
      meanAxis,
      ...means,
      variation,
      spreadTitle,
      ...spreadGuides
    ].map(o => new M.FadeOut(o, { runTime: 0.7 }))
  );

  // Runtime verification requires the owner's manim-web engine.
}
