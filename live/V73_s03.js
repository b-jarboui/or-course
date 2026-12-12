// STEP 03
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Palette: consistent roster colours throughout the lesson.
  const BLUE = '#60A5FA';
  const ORANGE = '#FB923C';
  const GOLD = '#FBBF24';
  const GREEN = '#4ADE80';
  const INK = C.ink;
  const MUTED = C.muted;
  const CARD = C.card;

  // Responsive stage layout. Title and caption bands stay empty.
  const W = P ? FW - 0.9 : FW - 2.0;
  const LEFT = -W / 2;
  const RIGHT = W / 2;
  const LABEL_W = P ? 1.60 : 2.35;
  const X0 = LEFT + LABEL_W;
  const X1 = RIGHT - 0.15;
  const SPAN = X1 - X0;

  const A = X0 + SPAN * 0.10;
  const B = X1 - SPAN * 0.10;
  const MID = (A + B) / 2;
  const PEAK_W = B - A;
  const LX = LEFT + LABEL_W / 2 - 0.08;

  const TY = P ? 3.35 : 1.65;
  const HY = P ? 4.00 : 2.22;
  const AY = P ? 1.90 : 0.62;
  const BY = P ? 0.48 : -0.18;
  const EY = P ? -0.85 : -1.00;
  const FY = P ? -3.10 : -2.25;
  const BAR_H = P ? 0.62 : 0.48;

  // Text is measured before placement to avoid portrait overflow.
  function txt(s, size, color, x, y, maxWidth = W, bold = false) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxWidth) {
      t.scale(maxWidth / t.getWidth());
    }
    t.moveTo([x, y, 0]);
    return t;
  }

  function line(xa, ya, xb, yb, color, width = 2) {
    return new M.Line({
      start: [xa, ya, 0],
      end: [xb, yb, 0],
      color,
      strokeWidth: width
    });
  }

  function rect(w, h, x, y, color, opacity = 0.12, radius = 0.12) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth: 1.5
    });
    r.setFill(color, opacity);
    r.moveTo([x, y, 0]);
    return r;
  }

  function shiftBar(start, end, y, color, label) {
    const width = end - start;
    const cx = (start + end) / 2;

    const background = rect(
      width, BAR_H, cx, y, color, 0.20, 0.12
    );
    background.setStroke(color, 2.5);

    const text = txt(
      label, P ? 19 : 23, color,
      cx, y, width - 0.28, true
    );

    return new M.VGroup(background, text);
  }

  // The student positions are schematic, not claimed arrival times.
  function student(x, y, color = INK) {
    const r = P ? 0.077 : 0.095;

    const head = new M.Circle({
      radius: r,
      color,
      strokeWidth: 1
    });
    head.setFill(color, 1);
    head.moveTo([x, y + r * 1.65, 0]);

    const body = new M.Arc({
      radius: r * 1.65,
      startAngle: 0,
      angle: Math.PI,
      color
    });
    body.setFill(color, 0.92);
    body.moveTo([x, y - r * 0.10, 0]);

    return new M.VGroup(head, body);
  }

  function outline(w, h, x, y, color) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.14,
      color,
      strokeWidth: 2.5
    });
    r.setFill(color, 0);
    r.moveTo([x, y, 0]);
    return r;
  }

  // Only one calculation card is visible at a time.
  let formulaNow = null;

  function formulaCard(lines, color = GOLD) {
    const sizes = P ? [25, 32] : [26, 34];
    const gap = P ? 0.59 : 0.47;
    const cardW = P ? W - 0.14 : Math.min(W - 0.4, 9.6);
    const cardH = P ? 1.68 : 1.30;

    const bg = new M.RoundedRectangle({
      width: cardW,
      height: cardH,
      cornerRadius: 0.18,
      color,
      strokeWidth: 1.8
    });
    bg.setFill(CARD, 0.96);
    bg.moveTo([0, FY, 0]);

    const texts = lines.map((s, i) => txt(
      s,
      sizes[Math.min(i, 1)],
      i === lines.length - 1 ? color : INK,
      0,
      FY + ((lines.length - 1) / 2 - i) * gap,
      cardW - 0.55,
      i === lines.length - 1
    ));

    return new M.VGroup(bg, ...texts);
  }

  async function replaceFormula(lines, color = GOLD) {
    if (formulaNow) {
      await play(new M.FadeOut(formulaNow, { runTime: 0.28 }));
      formulaNow = null;
    }

    formulaNow = formulaCard(lines, color);
    await play(new M.FadeIn(formulaNow, { runTime: 0.48 }));
  }

  // Main visual: a single shared schedule.
  const peakTop = TY + 0.10;
  const peakBottom = EY - BAR_H / 2 - 0.15;
  const peakHeight = peakTop - peakBottom;

  const peakTint = new M.Rectangle({
    width: PEAK_W,
    height: peakHeight,
    color: GOLD,
    strokeWidth: 0
  });
  peakTint.setFill(GOLD, 0.055);
  peakTint.moveTo([MID, (peakTop + peakBottom) / 2, 0]);

  const timeline = line(X0, TY, X1, TY, MUTED, 3);

  const peakSegment = line(A, TY, B, TY, GOLD, 5);

  const peakEdges = [
    line(A, TY - 0.10, A, peakBottom, GOLD, 1.5),
    line(B, TY - 0.10, B, peakBottom, GOLD, 1.5)
  ];

  const endpointTicks = [
    line(A, TY - 0.10, A, TY + 0.10, GOLD, 3),
    line(B, TY - 0.10, B, TY + 0.10, GOLD, 3)
  ];

  const peakTitle = txt(
    'BUSY HOUR', P ? 24 : 27, GOLD,
    MID, HY, PEAK_W, true
  );

  const startLabel = txt(
    'Starts', 16, MUTED,
    A, TY - (P ? 0.37 : 0.29), 1.20
  );

  const endLabel = txt(
    'Ends', 16, MUTED,
    B, TY - (P ? 0.37 : 0.29), 1.20
  );

  const timelineLabel = txt(
    'Schedule', P ? 18 : 21, MUTED,
    LX, TY, LABEL_W - 0.18, true
  );

  const schedule = new M.VGroup(
    peakTint,
    ...peakEdges,
    timeline,
    peakSegment,
    ...endpointTicks,
    peakTitle,
    startLabel,
    endLabel,
    timelineLabel
  );

  const arrivalsLabel = txt(
    'Arrivals', P ? 18 : 21, INK,
    LX, AY, LABEL_W - 0.18, true
  );

  const countLabel = txt(
    '12 arrivals', P ? 19 : 23, GOLD,
    LX, AY, LABEL_W - 0.18, true
  );

  const markerPadding = P ? 0.23 : 0.32;

  const students = Array.from({ length: 12 }, (_, i) => {
    const x = A + markerPadding
      + i / 11 * (PEAK_W - 2 * markerPadding);

    return student(x, AY);
  });

  const baseLabel = txt(
    'Base clerk', P ? 19 : 23, BLUE,
    LX, BY, LABEL_W - 0.18, true
  );

  const extraLabel = txt(
    'Extra clerk', P ? 19 : 23, ORANGE,
    LX, EY, LABEL_W - 0.18, true
  );

  // The base shift extends through the busy hour.
  // Its surrounding duration is deliberately left unnumbered.
  const base = shiftBar(X0, X1, BY, BLUE, 'Base shift');

  const extra = shiftBar(A, B, EY, ORANGE, 'Extra shift');

  const arrivalsOutline = outline(
    PEAK_W - 0.10,
    P ? 0.79 : 0.63,
    MID,
    AY + 0.07,
    GOLD
  );

  const overlapOutline = outline(
    PEAK_W + 0.10,
    BY - EY + BAR_H + 0.17,
    MID,
    (BY + EY) / 2,
    ORANGE
  );

  let activeArrivalLabel = arrivalsLabel;
  let arrivalOutlineVisible = false;
  let overlapVisible = false;

  // 0 — Estimate demand before deciding to buy extra help.
  await until(S(0));
  await play(new M.FadeIn(schedule, { runTime: 1.1 }));

  // 1 — Twelve student markers under the busiest hour.
  await until(S(1));
  await play(
    new M.FadeIn(arrivalsLabel, { runTime: 0.5 }),
    new M.LaggedStart(
      students.map(s => new M.FadeIn(s)),
      { lagRatio: 0.11, runTime: 2.0 }
    )
  );

  // 2 — Twelve expected arrivals; exact arrival times may vary.
  await until(S(2));
  await play(
    new M.FadeOut(arrivalsLabel, { runTime: 0.35 })
  );
  await play(
    new M.FadeIn(countLabel, { runTime: 0.45 }),
    new M.Create(arrivalsOutline, { runTime: 0.75 })
  );

  activeArrivalLabel = countLabel;
  arrivalOutlineVisible = true;

  // 3 — Draw the base shift first.
  await until(S(3));
  await play(
    new M.FadeOut(arrivalsOutline, { runTime: 0.4 }),
    new M.FadeIn(baseLabel, { runTime: 0.55 }),
    new M.FadeIn(base, { runTime: 0.9 })
  );

  arrivalOutlineVisible = false;

  // 4 — The first roster keeps this coverage.
  await until(S(4));
  await play(
    new M.Indicate(base, { color: BLUE, runTime: 1.1 })
  );

  await replaceFormula(
    ['Base roster', 'Keep the planned coverage'],
    BLUE
  );

  // 5 — Slide the orange shift into the second roster.
  await until(S(5));

  if (formulaNow) {
    await play(new M.FadeOut(formulaNow, { runTime: 0.35 }));
    formulaNow = null;
  }

  const slideOffset = P ? -0.54 : -0.31;

  const enteringExtra = shiftBar(
    A, B, EY + slideOffset, ORANGE, 'Extra shift'
  );

  await play(
    new M.FadeIn(extraLabel, { runTime: 0.5 }),
    new M.FadeIn(enteringExtra, { runTime: 0.5 })
  );

  await play(
    new M.Transform(enteringExtra, extra, { runTime: 0.85 })
  );

  // 6 — Exact overlap: the extra clerk works the entire busy hour.
  await until(S(6));
  await play(
    new M.Create(overlapOutline, { runTime: 0.8 }),
    new M.Indicate(peakTitle, { color: GOLD, runTime: 1.0 })
  );

  overlapVisible = true;

  await replaceFormula(
    ['Extra clerk', '1 hour of help'],
    ORANGE
  );

  // 7 — One clerk multiplied by one hour.
  await until(S(7));
  await replaceFormula(
    ['1 clerk × 1 hour', '= 1 extra clerk-hour'],
    ORANGE
  );

  // 8 — Convert that clerk-hour into its cost.
  await until(S(8));
  await replaceFormula(
    ['1 clerk-hour × 12 coins per clerk-hour', '= 12 coins'],
    GOLD
  );

  // 9 — Both simulations receive the same arrival times.
  await until(S(9));

  await play(
    new M.FadeOut(overlapOutline, { runTime: 0.4 }),
    new M.Create(arrivalsOutline, { runTime: 0.65 })
  );

  overlapVisible = false;
  arrivalOutlineVisible = true;

  await replaceFormula(
    ['Same arrival times', 'Only the roster changes'],
    GREEN
  );

  // Emphasise the single shared arrival stream, without duplicating it.
  await until(S(9) + (E(9) - S(9)) * 0.58);

  await play(
    new M.Indicate(activeArrivalLabel, {
      color: GOLD,
      runTime: 0.75
    })
  );

  // 10 — Summarise the two choices.
  await until(S(10));
  await replaceFormula(
    ['Both rosters: 12 expected arrivals',
     'Extra help: 1 hour · 12 coins'],
    GOLD
  );

  // 11 — Carry both rosters forward to the held-out days.
  await until(S(11));

  if (arrivalOutlineVisible) {
    await play(
      new M.FadeOut(arrivalsOutline, { runTime: 0.4 })
    );
    arrivalOutlineVisible = false;
  }

  await play(
    new M.Indicate(base, { color: BLUE, runTime: 0.8 }),
    new M.Indicate(enteringExtra, {
      color: ORANGE,
      runTime: 0.8
    })
  );

  // Clean hand-off: remove every visible object before the next step.
  await until(Math.max(S(11), E(11) - 0.65));

  const remaining = [
    schedule,
    ...students,
    activeArrivalLabel,
    baseLabel,
    base,
    extraLabel,
    enteringExtra
  ];

  if (formulaNow) remaining.push(formulaNow);
  if (arrivalOutlineVisible) remaining.push(arrivalsOutline);
  if (overlapVisible) remaining.push(overlapOutline);

  await play(
    new M.FadeOut(
      new M.VGroup(...remaining),
      { runTime: 0.55 }
    )
  );
}
