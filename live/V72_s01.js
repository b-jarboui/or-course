// STEP 01
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // V72 — Check the Arrival Pattern
  // Uses only primitives and animations demonstrated in the supplied engine.
  // Hourly observations were not supplied: the plotted counts are illustrative,
  // explicitly labelled as such, and have mean 6 and population variance 5.83.
  // Browser rendering has not been tested against the live engine.

  const cyan = C.cyan;
  const pink = C.pink || '#F472B6';
  const gold = C.amber;
  const violet = C.violet;
  const green = C.green;
  const ink = C.ink;
  const muted = C.muted;

  const pt = (x, y) => [x, y, 0];

  function text(s, x, y, size = 22, color = ink, bold = false, maxw = FW - 1.2) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxw) t.scale(maxw / t.getWidth());
    t.moveTo(pt(x, y));
    return t;
  }

  function box(x, y, w, h, color, opacity = 0.9, stroke = 2) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: Math.min(0.16, h / 4),
      color,
      strokeWidth: stroke
    });
    r.setFill(C.card, opacity);
    r.moveTo(pt(x, y));
    return r;
  }

  function line(x1, y1, x2, y2, color = muted, strokeWidth = 2) {
    return new M.Line({
      start: pt(x1, y1),
      end: pt(x2, y2),
      color,
      strokeWidth
    });
  }

  function circle(x, y, r, color, opacity = 1) {
    const c = new M.Circle({
      radius: r,
      color,
      strokeWidth: 1.5
    });
    c.setFill(color, opacity);
    c.moveTo(pt(x, y));
    return c;
  }

  function person(x, y, color, scale = 1) {
    const s = scale;

    const head = circle(
      x, y + 0.59 * s, 0.21 * s, color
    );

    const body = new M.RoundedRectangle({
      width: 0.58 * s,
      height: 0.65 * s,
      cornerRadius: 0.17 * s,
      color,
      strokeWidth: 1.5
    });
    body.setFill(color, 0.92);
    body.moveTo(pt(x, y + 0.06 * s));

    const legs = [
      line(
        x - 0.13 * s, y - 0.20 * s,
        x - 0.16 * s, y - 0.58 * s,
        color, 5
      ),
      line(
        x + 0.13 * s, y - 0.20 * s,
        x + 0.16 * s, y - 0.58 * s,
        color, 5
      )
    ];

    return new M.VGroup(...legs, body, head);
  }

  // ------------------------------------------------------------
  // 00–06: Recall the continuously operating service desk.
  // ------------------------------------------------------------

  const sx = P ? 0.65 : 1;
  const ps = P ? 0.87 : 1.05;
  const sceneY = P ? -0.65 : -0.80;

  const deskX = -4.65 * sx;
  const serviceX = -2.30 * sx;
  const queueX = [-0.05, 1.90, 3.85].map(x => x * sx);

  const clerk = person(
    deskX, sceneY + 0.25, cyan, ps
  );

  const counterW = P ? 1.43 : 2.05;

  const counter = box(
    deskX, sceneY - 0.43,
    counterW, 0.83, cyan, 1, 2
  );

  const counterTop = new M.RoundedRectangle({
    width: counterW + 0.12,
    height: 0.15,
    cornerRadius: 0.05,
    color: cyan,
    strokeWidth: 1
  });
  counterTop.setFill(cyan, 0.95);
  counterTop.moveTo(pt(deskX, sceneY));

  const deskLabel = text(
    'SERVICE', deskX, sceneY - 0.43,
    P ? 14 : 18, cyan, true, counterW - 0.18
  );

  const desk = new M.VGroup(
    clerk, counter, counterTop, deskLabel
  );

  const customer = person(
    serviceX, sceneY, gold, ps
  );

  const waiting = queueX.map(x =>
    person(x, sceneY, pink, ps)
  );

  const serviceLabel = text(
    'In service',
    serviceX, sceneY - 1.03,
    P ? 15 : 19, gold, true,
    P ? 1.5 : 2.0
  );

  const queueLabel = text(
    'Waiting line',
    queueX[1], sceneY - 1.03,
    P ? 18 : 21, pink, true
  );

  const qLineY = sceneY - 0.78;

  const queueTrack = new M.VGroup(
    line(
      queueX[0] - 0.35, qLineY,
      queueX[2] + 0.35, qLineY,
      pink, 2
    ),
    ...queueX.map(x =>
      circle(x, qLineY, 0.055, pink)
    )
  );

  // Clock face and hands are separate, allowing smooth hand movement.
  const clockX = 0;
  const clockY = P ? 3.25 : 1.43;
  const clockR = P ? 1.02 : 0.71;

  const face = new M.Circle({
    radius: clockR,
    color: muted,
    strokeWidth: 2.5
  });
  face.setFill(C.card, 0.95);
  face.moveTo(pt(clockX, clockY));

  const clockTicks = Array.from({ length: 12 }, (_, i) => {
    const a = Math.PI / 2 - i * Math.PI / 6;
    const ro = clockR * 0.87;
    const ri = clockR * (i % 3 === 0 ? 0.70 : 0.78);

    return line(
      clockX + Math.cos(a) * ri,
      clockY + Math.sin(a) * ri,
      clockX + Math.cos(a) * ro,
      clockY + Math.sin(a) * ro,
      i % 3 === 0 ? ink : muted,
      i % 3 === 0 ? 2.8 : 1.4
    );
  });

  const clockFace = new M.VGroup(face, ...clockTicks);

  function makeHands(hour, minute) {
    const ha = Math.PI / 2 - (hour + minute / 60) * Math.PI / 6;
    const ma = Math.PI / 2 - minute * Math.PI / 30;

    return new M.VGroup(
      line(
        clockX, clockY,
        clockX + Math.cos(ha) * clockR * 0.48,
        clockY + Math.sin(ha) * clockR * 0.48,
        ink, 5
      ),
      line(
        clockX, clockY,
        clockX + Math.cos(ma) * clockR * 0.73,
        clockY + Math.sin(ma) * clockR * 0.73,
        cyan, 3
      ),
      circle(clockX, clockY, clockR * 0.075, cyan)
    );
  }

  const hands = makeHands(8, 0);

  const clockLabel = text(
    'Always open',
    clockX, clockY - clockR - 0.31,
    P ? 22 : 18, muted, true
  );

  const noteY = P ? -3.20 : -2.48;
  let note = null;

  async function setNote(s, color = cyan) {
    if (note) await play(new M.FadeOut(note, { runTime: 0.30 }));

    note = pill(s, color, P ? 22 : 20);

    const maxw = FW - 1.30;
    if (note.getWidth() > maxw) {
      note.scale(maxw / note.getWidth());
    }

    note.moveTo(pt(0, noteY));

    await play(new M.FadeIn(note, { runTime: 0.45 }));
  }

  await until(S(0));

  await play(
    new M.FadeIn(desk),
    new M.FadeIn(clockFace),
    new M.FadeIn(hands),
    new M.FadeIn(clockLabel),
    new M.LaggedStart(
      [customer, ...waiting].map(p => new M.FadeIn(p)),
      { lagRatio: 0.18, runTime: 1.8 }
    )
  );

  await play(
    new M.FadeIn(serviceLabel),
    new M.Create(queueTrack),
    new M.FadeIn(queueLabel)
  );

  await until(S(1));
  await setNote('SIMULATION · PART 3', cyan);

  await until(S(2));
  await setNote('PART 1 · LINK IN DESCRIPTION', muted);

  await until(S(3));
  await setNote('ONE CLERK · ALWAYS OPEN', gold);

  // Successive clock positions convey daytime, evening and midnight.
  // They are illustrative clock positions, not measured arrival times.
  await play(
    new M.Transform(hands, makeHands(16, 0), {
      runTime: 1.1
    })
  );

  await play(
    new M.Transform(hands, makeHands(23, 55), {
      runTime: 1.1
    })
  );

  await play(
    new M.Transform(hands, makeHands(0, 0), {
      runTime: 0.8
    })
  );

  await until(S(4));
  await setNote('ARRIVAL TIME  ·  SERVICE DURATION', cyan);

  // A compact record symbol links the desk to its recorded data.
  const recordX = P ? 0 : 4.65;
  const recordY = P ? 0.95 : 1.46;

  const record = new M.VGroup(
    box(recordX, recordY, P ? 2.30 : 2.05, 1.30, cyan),
    text(
      'SERVICE LOG',
      recordX, recordY + 0.36,
      P ? 17 : 15, cyan, true
    ),
    ...[-0.05, -0.31].map((dy, k) =>
      new M.VGroup(
        circle(recordX - 0.70, recordY + dy, 0.055, cyan),
        line(
          recordX - 0.48, recordY + dy,
          recordX + 0.65 - k * 0.25, recordY + dy,
          muted, 2.5
        )
      )
    )
  );

  await play(new M.FadeIn(record));

  await until(S(5));

  await play(new M.FadeOut(record));
  await setNote('TEST ADDING A SECOND CLERK', green);

  const modelOutline = new M.RoundedRectangle({
    width: P ? 6.85 : 11.2,
    height: P ? 2.35 : 2.40,
    cornerRadius: 0.24,
    color: green,
    strokeWidth: 2
  });
  modelOutline.moveTo(pt(0, sceneY - 0.15));

  await play(new M.Create(modelOutline));

  await until(S(6));

  await play(
    new M.FadeOut(
      new M.VGroup(
        desk,
        customer,
        ...waiting,
        serviceLabel,
        queueLabel,
        queueTrack,
        clockFace,
        hands,
        clockLabel,
        modelOutline,
        note
      ),
      { runTime: 0.7 }
    )
  );

  note = null;

  // ------------------------------------------------------------
  // 07–11: Hourly counts, observed spread and Poisson comparison.
  // ------------------------------------------------------------

  // These synthetic example days have the same distribution of counts.
  // Permutations vary the timing while retaining the narrated summary.
  const day1 = [
    4, 3, 2, 5, 6, 6,
    7, 8, 10, 9, 7, 5,
    6, 4, 8, 7, 9, 10,
    9, 6, 5, 3, 3, 2
  ];

  function permuted(source, swaps) {
    const a = source.slice();

    for (const [i, j] of swaps) {
      [a[i], a[j]] = [a[j], a[i]];
    }

    return a;
  }

  const day2 = permuted(day1, [
    [0, 3], [4, 6], [7, 10],
    [11, 13], [17, 18], [20, 21]
  ]);

  const day3 = permuted(day1, [
    [0, 5], [1, 3], [6, 11],
    [7, 15], [9, 14], [17, 16],
    [19, 20], [22, 23]
  ]);

  const days = [day1, day2, day3];
  const dayColors = [cyan, pink, violet];

  // Landscape: graph and comparison side by side.
  // Portrait: graph above a compact two-card comparison.
  const x0 = P ? -2.55 : -5.55;
  const x1 = P ? 3.48 : 1.80;
  const plotW = x1 - x0;
  const slotW = plotW / 24;
  const plotCX = (x0 + x1) / 2;

  const top = P ? 3.85 : 1.70;
  const rowH = P ? 1.35 : 0.95;
  const rowGap = P ? 0.48 : 0.43;

  const rowTop = d => top - d * (rowH + rowGap);
  const base = d => rowTop(d) - rowH;
  const xHour = h => x0 + h * slotW;
  const yCount = (d, n) => base(d) + rowH * n / 12;

  const graphHeading = text(
    'Illustrative hourly counts',
    plotCX, P ? 5.02 : 2.60,
    P ? 25 : 27, ink, true,
    plotW + 0.75
  );

  const verticalTitle = text(
    'Arrivals per hour',
    plotCX, P ? 4.42 : 2.10,
    P ? 18 : 19, muted
  );

  function makeAxes(d) {
    const pieces = [
      line(x0, base(d), x1, base(d), muted, 2),
      line(x0, base(d), x0, rowTop(d), muted, 2)
    ];

    [0, 6, 12].forEach(v => {
      const y = yCount(d, v);

      pieces.push(
        line(x0 - 0.055, y, x0, y, muted, 1.5),
        text(
          String(v), x0 - 0.22, y,
          P ? 13 : 13, muted, true, 0.34
        )
      );
    });

    pieces.push(
      text(
        `Day ${d + 1}`,
        x0 - (P ? 0.81 : 0.84),
        base(d) + rowH / 2,
        P ? 14 : 15,
        dayColors[d],
        true,
        0.70
      )
    );

    return new M.VGroup(...pieces);
  }

  function makeBars(d) {
    const color = dayColors[d];

    return new M.VGroup(
      ...days[d].map((v, h) => {
        const bh = rowH * v / 12;

        const b = new M.Rectangle({
          width: slotW * 0.79,
          height: bh,
          color,
          strokeWidth: 0.6
        });

        b.setFill(color, 0.83);
        b.moveTo(pt(
          xHour(h + 0.5),
          base(d) + bh / 2
        ));

        return b;
      })
    );
  }

  const axes = days.map((_, d) => makeAxes(d));
  const bars = days.map((_, d) => makeBars(d));

  const hourAxis = new M.VGroup(
    ...[0, 6, 12, 18, 24].map(h =>
      new M.VGroup(
        line(
          xHour(h), base(2),
          xHour(h), base(2) - 0.07,
          muted, 1.5
        ),
        text(
          String(h), xHour(h), base(2) - 0.23,
          P ? 15 : 15, muted, true
        )
      )
    ),
    text(
      'Hour of day',
      plotCX, base(2) - 0.60,
      P ? 21 : 19, ink, true
    )
  );

  await until(S(7));

  await play(
    new M.FadeIn(graphHeading),
    new M.FadeIn(verticalTitle),
    new M.FadeIn(hourAxis),
    new M.LaggedStart(
      axes.map(a => new M.FadeIn(a)),
      { lagRatio: 0.12, runTime: 1.0 }
    )
  );

  // One complete day appears before the next.
  await play(
    new M.LaggedStart(
      bars.map(b => new M.FadeIn(b)),
      { lagRatio: 0.85, runTime: 2.8 }
    )
  );

  // Shared mean reference on each day's identical scale.
  const meanLines = days.map((_, d) =>
    new M.DashedLine({
      start: pt(x0, yCount(d, 6)),
      end: pt(x1, yCount(d, 6)),
      color: gold,
      strokeWidth: 2.2
    })
  );

  const statW = P ? 3.20 : 3.65;
  const statH = P ? 1.80 : 1.53;

  const obsX = P ? -1.75 : 4.37;
  const obsY = P ? -3.23 : 1.02;

  const poiX = P ? 1.75 : 4.37;
  const poiY = P ? -3.23 : -0.70;

  function statsCard(x, y, heading, mean, variance, color) {
    const r = box(x, y, statW, statH, color, 0.96, 2);

    const headingY = y + statH * 0.31;
    const meanY = y + 0.02;
    const varianceY = y - statH * 0.30;

    const left = x - statW * 0.21;
    const right = x + statW * 0.30;

    return new M.VGroup(
      r,
      text(
        heading, x, headingY,
        P ? 20 : 21, color, true, statW - 0.38
      ),
      text('Mean', left, meanY, 19, muted),
      text(String(mean), right, meanY, 28, gold, true),
      text('Variance', left, varianceY, 19, muted),
      text(String(variance), right, varianceY, 28, color, true)
    );
  }

  const observed = statsCard(
    obsX, obsY, 'Observed', '6', '5.8', cyan
  );

  await until(S(8));

  await play(
    new M.LaggedStart(
      meanLines.map(l => new M.Create(l)),
      { lagRatio: 0.20, runTime: 1.1 }
    ),
    new M.FadeIn(observed)
  );

  const poisson = statsCard(
    poiX, poiY, 'Poisson(6)', '6', '6', pink
  );

  const comparisonX = P ? 0 : 4.37;
  const comparisonY = P ? -4.55 : -2.10;

  const difference = pill('6 − 5.8 = 0.2', gold, 23);
  difference.moveTo(pt(comparisonX, comparisonY));

  await until(S(9));

  await play(new M.FadeIn(poisson));

  await play(
    new M.FadeIn(difference),
    new M.Indicate(
      poisson.submobjects[5],
      { color: gold }
    )
  );

  // A single narrow window compares the same hour across every day.
  function hourWindow(h) {
    const upper = rowTop(0) + 0.065;
    const lower = base(2) - 0.065;

    const r = new M.Rectangle({
      width: slotW * 0.96,
      height: upper - lower,
      color: gold,
      strokeWidth: 2.7
    });

    r.setFill(gold, 0.10);
    r.moveTo(pt(
      xHour(h + 0.5),
      (upper + lower) / 2
    ));

    return r;
  }

  const window = hourWindow(2);

  const timingMessage = new M.VGroup(
    text(
      'Same hour each day?',
      comparisonX, comparisonY + 0.16,
      P ? 22 : 21, gold, true,
      P ? 6.60 : 3.65
    ),
    text(
      'Repeated peaks → hourly rates',
      comparisonX, comparisonY - 0.22,
      P ? 18 : 16, ink, false,
      P ? 6.60 : 3.65
    )
  );

  await until(S(10));

  await play(new M.FadeOut(difference));

  await play(
    new M.FadeIn(timingMessage),
    new M.FadeIn(window)
  );

  await play(
    new M.Transform(window, hourWindow(8), {
      runTime: 1.6
    })
  );

  await play(
    new M.Indicate(window, { color: gold })
  );

  await play(
    new M.Transform(window, hourWindow(17), {
      runTime: 1.6
    })
  );

  // Final synthesis: distributional spread and time-of-day variation.
  const finalMessage = new M.VGroup(
    text(
      'Check spread + timing',
      comparisonX, comparisonY + 0.17,
      P ? 23 : 21, green, true,
      P ? 6.60 : 3.65
    ),
    text(
      'Next: the midnight queue',
      comparisonX, comparisonY - 0.24,
      P ? 18 : 17, muted, false,
      P ? 6.60 : 3.65
    )
  );

  await until(S(11));

  await play(
    new M.FadeOut(window),
    new M.FadeOut(timingMessage)
  );

  await play(new M.FadeIn(finalMessage));

  await until(Math.max(S(11), E(11) - 0.85));

  await play(
    new M.FadeOut(
      new M.VGroup(
        graphHeading,
        verticalTitle,
        hourAxis,
        ...axes,
        ...bars,
        ...meanLines,
        observed,
        poisson,
        finalMessage
      ),
      { runTime: 0.70 }
    )
  );
}
