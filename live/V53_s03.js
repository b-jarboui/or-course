// STEP 03
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const GOLD = C.amber;
  const TEAL = '#2DD4BF';
  const BLUE = '#60A5FA';
  const INK = C.ink;
  const MUTED = C.muted;

  const X0 = P ? -2.65 : -4.35;
  const X6 = P ? 3.25 : 2.65;
  const U = (X6 - X0) / 6;
  const X = t => X0 + t * U;

  const ROW = P ? [2.95, 1.15, -0.65] : [1.22, -0.02, -1.26];
  const AX = P ? -1.95 : -2.03;
  const BH = P ? 0.43 : 0.48;
  const INFO = P ? [0, -3.45, 0] : [4.92, -0.05, 0];

  const stage = [];
  let infoNow = null;

  function txt(s, size, color, pos, maxw = Infinity, bold = false) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxw) t.scale(maxw / t.getWidth());
    t.moveTo(pos);
    return t;
  }

  function line(x1, y1, x2, y2, color, strokeWidth = 2) {
    return new M.Line({
      start: [x1, y1, 0],
      end: [x2, y2, 0],
      color,
      strokeWidth
    });
  }

  function dot(x, y, r, color, opacity = 1) {
    const d = new M.Dot({
      point: [x, y, 0],
      radius: r,
      color
    });
    d.setFill(color, opacity);
    return d;
  }

  function rect(w, h, x, y, color, opacity = 1) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: Math.min(0.10, h / 4),
      color,
      strokeWidth: 1
    });
    r.setFill(color, opacity);
    r.moveTo([x, y, 0]);
    return r;
  }

  async function reveal(...objects) {
    stage.push(...objects);
    await play(...objects.map(o => new M.FadeIn(o)));
  }

  // One shared arithmetic card. Old contents leave before
  // the next calculation appears.
  function infoCard(title, rows, accent = GOLD) {
    const w = P ? 6.4 : 3.55;
    const lh = P ? 0.54 : 0.49;
    const h = 0.94 + rows.length * lh;
    const [cx, cy] = INFO;

    const bg = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.22,
      color: accent,
      strokeWidth: 1.8
    });
    bg.setFill(C.card, 0.96);
    bg.moveTo(INFO);

    const titleY = cy + h / 2 - 0.38;

    const heading = txt(
      title, P ? 20 : 18, accent,
      [cx, titleY, 0], w - 0.55, true
    );

    const rule = line(
      cx - w / 2 + 0.25, titleY - 0.25,
      cx + w / 2 - 0.25, titleY - 0.25,
      accent, 1
    );

    const content = rows.map((r, i) => txt(
      r[0], r[2] || (P ? 25 : 22), r[1] || INK,
      [cx, titleY - 0.60 - i * lh, 0],
      w - 0.40, true
    ));

    return new M.VGroup(bg, heading, rule, ...content);
  }

  async function clearInfo() {
    if (infoNow) {
      await play(new M.FadeOut(infoNow, { runTime: 0.30 }));
      infoNow = null;
    }
  }

  async function putInfo(title, rows, accent = GOLD) {
    await clearInfo();
    infoNow = infoCard(title, rows, accent);
    await play(new M.FadeIn(infoNow, { runTime: 0.45 }));
  }

  // ----------------------------------------------------------
  // Shared timeline
  // ----------------------------------------------------------

  const axis = line(X0, AX, X6, AX, C.cyan, 2.6);
  const tickLabels = [];
  const ticks = [];
  const guides = [];

  for (let t = 0; t <= 6; t++) {
    ticks.push(line(
      X(t), AX - 0.08, X(t), AX + 0.08, C.cyan, 2
    ));

    tickLabels.push(txt(
      String(t), P ? 21 : 20, C.cyan,
      [X(t), AX - 0.30, 0], U * 0.7, true
    ));

    guides.push(new M.DashedLine({
      start: [X(t), ROW[2] - BH / 2 - 0.20, 0],
      end: [X(t), ROW[0] + BH / 2 + 0.22, 0],
      color: '#34465B',
      strokeWidth: 1
    }));
  }

  const axisTitle = txt(
    'Time (minutes)', P ? 24 : 21, C.cyan,
    [(X0 + X6) / 2, AX - 0.73, 0],
    X6 - X0, true
  );

  const axisGroup = new M.VGroup(
    ...guides, axis, ...ticks, ...tickLabels, axisTitle
  );

  // Two compact legend rows: intervals and event markers.
  function intervalLegend(s, color, cx, cy, maxw) {
    const swatch = rect(0.30, 0.20, cx - maxw / 2 + 0.15, cy, color);
    const label = txt(
      s, P ? 18 : 17, INK, [0, 0, 0],
      maxw - 0.42
    );
    label.moveTo([
      cx - maxw / 2 + 0.40 + label.getWidth() / 2,
      cy, 0
    ]);
    return new M.VGroup(swatch, label);
  }

  function eventLegend(s, color, cx, cy, maxw) {
    const marker = dot(cx - maxw / 2 + 0.10, cy, 0.065, color);
    const label = txt(
      s, P ? 16 : 15, MUTED, [0, 0, 0],
      maxw - 0.26
    );
    label.moveTo([
      cx - maxw / 2 + 0.25 + label.getWidth() / 2,
      cy, 0
    ]);
    return new M.VGroup(marker, label);
  }

  const LC = P ? 0 : -0.85;
  const LY = P ? 4.60 : 2.48;

  const legend = new M.VGroup(
    intervalLegend('Waiting', GOLD, LC - 1.15, LY, 1.95),
    intervalLegend('Service', TEAL, LC + 1.15, LY, 1.95),

    eventLegend('Arrival', BLUE, LC - 2.0, LY - 0.43, 1.55),
    eventLegend('Service start', TEAL, LC, LY - 0.43, 2.15),
    eventLegend('Departure', INK, LC + 2.05, LY - 0.43, 1.85)
  );

  const data = [
    { arrival: 0, start: 0, end: 2, wait: 0, visit: 2 },
    { arrival: 1, start: 2, end: 4, wait: 1, visit: 3 },
    { arrival: 3, start: 4, end: 6, wait: 1, visit: 3 }
  ];

  function durationBar(a, b, y, color) {
    const width = X(b) - X(a);
    const body = rect(
      width, BH, (X(a) + X(b)) / 2, y, color, 0.83
    );

    const sheen = line(
      X(a) + 0.08, y + BH / 2 - 0.055,
      X(b) - 0.08, y + BH / 2 - 0.055,
      color, 2.6
    );

    return new M.VGroup(body, sheen);
  }

  function eventMark(t, y, color, above) {
    const sign = above ? 1 : -1;
    const edge = y + sign * BH / 2;
    const tip = edge + sign * 0.14;

    return new M.VGroup(
      line(X(t), edge, X(t), tip, color, 2.1),
      dot(X(t), tip, 0.065, color)
    );
  }

  const rows = data.map((d, i) => {
    const y = ROW[i];

    const baseline = line(X0, y, X6, y, '#3A4B60', 1.6);

    const name = P
      ? txt(
          `Customer ${i + 1}`, 19, INK,
          [X0 + 0.85, y + 0.56, 0], 2.0, true
        )
      : txt(
          `Customer ${i + 1}`, 20, INK,
          [-5.63, y, 0], 1.92, true
        );

    const parts = [baseline, name];

    const waiting = d.wait > 0
      ? durationBar(d.arrival, d.start, y, GOLD)
      : null;

    const service = durationBar(d.start, d.end, y, TEAL);

    if (waiting) parts.push(waiting);
    parts.push(service);

    // Arrival above the bar, service start below the bar.
    // This also distinguishes the coincident events at minute 0.
    const arrival = eventMark(d.arrival, y, BLUE, true);
    const start = eventMark(d.start, y, TEAL, false);
    const departure = eventMark(d.end, y, INK, true);

    parts.push(arrival, start, departure);

    return {
      group: new M.VGroup(...parts),
      waiting,
      service,
      arrival,
      start,
      departure
    };
  });

  // Draw temporary brackets from coordinates, rather than
  // wrapping existing on-screen objects in another group.
  function span(a, b, y, color) {
    return new M.VGroup(
      line(X(a), y, X(b), y, color, 2),
      line(X(a), y - 0.08, X(a), y + 0.08, color, 2),
      line(X(b), y - 0.08, X(b), y + 0.08, color, 2)
    );
  }

  let focusNow = null;

  async function clearFocus() {
    if (focusNow) {
      await play(new M.FadeOut(focusNow, { runTime: 0.25 }));
      focusNow = null;
    }
  }

  async function focusVisit(i) {
    await clearFocus();
    const d = data[i];
    focusNow = span(
      d.arrival, d.end,
      ROW[i] - BH / 2 - 0.29,
      INK
    );
    await play(new M.FadeIn(focusNow));
  }

  // ----------------------------------------------------------
  // 0 — All three aligned rows
  // ----------------------------------------------------------

  await until(S(0));

  stage.push(axisGroup, legend, ...rows.map(r => r.group));

  await play(
    new M.FadeIn(axisGroup),
    new M.FadeIn(legend),
    new M.LaggedStart(
      rows.map(r => new M.FadeIn(r.group)),
      { lagRatio: 0.20, runTime: 1.55 }
    )
  );

  // ----------------------------------------------------------
  // 1 — A visit runs from arrival to departure
  // ----------------------------------------------------------

  await until(S(1));

  await focusVisit(0);

  await putInfo('WHOLE VISIT', [
    ['Arrival → Departure', INK, 21],
    ['Waiting + Service', TEAL, 22]
  ], TEAL);

  // ----------------------------------------------------------
  // 2 — Customer 1: zero wait, two-minute visit
  // ----------------------------------------------------------

  await until(S(2));

  await play(
    new M.Indicate(rows[0].arrival, { color: BLUE }),
    new M.Indicate(rows[0].service, { color: TEAL })
  );

  await putInfo('CUSTOMER 1', [
    ['Waiting: 0 minutes', GOLD, 21],
    ['0 + 2 = 2', INK, 29],
    ['2-minute visit', TEAL, 23]
  ], TEAL);

  // ----------------------------------------------------------
  // 3 — Customer 2 finishes at minute 4
  // ----------------------------------------------------------

  await until(S(3));

  await clearFocus();

  await play(
    new M.Indicate(rows[1].waiting, { color: GOLD }),
    new M.Indicate(rows[1].departure, { color: INK })
  );

  await putInfo('CUSTOMER 2', [
    ['Waiting: 1 minute', GOLD, 21],
    ['2 + 2 = 4', INK, 29],
    ['Departure: minute 4', TEAL, 20]
  ], TEAL);

  // ----------------------------------------------------------
  // 4 — Customer 2: three-minute visit
  // ----------------------------------------------------------

  await until(S(4));

  await focusVisit(1);

  await putInfo('CUSTOMER 2', [
    ['1 minute waiting', GOLD, 21],
    ['2 minutes service', TEAL, 21],
    ['1 + 2 = 3 minutes', INK, 26]
  ], GOLD);

  // ----------------------------------------------------------
  // 5 — Customer 3 arrives at 3 and starts at 4
  // ----------------------------------------------------------

  await until(S(5));

  await clearFocus();

  const handover = new M.DashedLine({
    start: [X(4), ROW[1] - BH / 2 - 0.19, 0],
    end: [X(4), ROW[2] + BH / 2 + 0.18, 0],
    color: TEAL,
    strokeWidth: 2.8
  });

  stage.push(handover);

  await play(
    new M.Create(handover),
    new M.Indicate(rows[2].arrival, { color: BLUE }),
    new M.Indicate(rows[1].departure, { color: INK })
  );

  await putInfo('CUSTOMER 3', [
    ['Arrival: minute 3', BLUE, 23],
    ['Service starts: 4', TEAL, 23]
  ], BLUE);

  // ----------------------------------------------------------
  // 6 — Your turn
  // ----------------------------------------------------------

  await until(S(6));

  await clearInfo();

  const QW = P ? 6.4 : 3.55;
  const QH = P ? 3.25 : 3.12;
  const QC = P ? [0, -4.02, 0] : INFO;
  const qx = QC[0];
  const qy = QC[1];

  const qbg = new M.RoundedRectangle({
    width: QW,
    height: QH,
    cornerRadius: 0.24,
    color: GOLD,
    strokeWidth: 2.1
  });
  qbg.setFill(C.card, 0.98);
  qbg.moveTo(QC);

  const qtitle = txt(
    'YOUR TURN', 22, GOLD,
    [qx, qy + QH / 2 - 0.37, 0],
    QW - 0.50, true
  );

  const q1 = txt(
    'Waiting time = ?', P ? 25 : 22, GOLD,
    [qx, qy + 0.53, 0], QW - 0.40, true
  );

  const q2 = txt(
    'Whole visit = ?', P ? 25 : 22, TEAL,
    [qx, qy + 0.03, 0], QW - 0.40, true
  );

  const ringY = qy - 0.91;
  const R = 0.40;

  const ringTrack = new M.Circle({
    radius: R,
    color: '#465166',
    strokeWidth: 3
  });
  ringTrack.moveTo([qx, ringY, 0]);

  const center = dot(qx, ringY, 0.055, GOLD);

  const questionCard = new M.VGroup(
    qbg, qtitle, q1, q2, ringTrack, center
  );

  // Seven separate arc segments provide a quiet countdown
  // using only the animation classes in the supplied API.
  const segments = [];

  for (let k = 0; k < 7; k++) {
    const a = new M.Arc({
      radius: R,
      startAngle: Math.PI / 2 - k * 2 * Math.PI / 7 - 0.035,
      angle: -2 * Math.PI / 7 + 0.070,
      color: GOLD,
      strokeWidth: 5
    });

    // Preserve the common circle center when positioning
    // individual arcs whose bounding boxes are asymmetric.
    const midAngle =
      Math.PI / 2 - (k + 0.5) * 2 * Math.PI / 7;

    const arcMidRadius = R * 0.947;

    a.moveTo([
      qx + arcMidRadius * Math.cos(midAngle),
      ringY + arcMidRadius * Math.sin(midAngle),
      0
    ]);

    segments.push(a);
  }

  await play(
    new M.FadeOut(handover),
    new M.FadeIn(questionCard),
    ...segments.map(a => new M.FadeIn(a)),
    new M.Indicate(rows[2].waiting, { color: GOLD })
  );

  // Handover has left the stage.
  stage.splice(stage.indexOf(handover), 1);

  // ----------------------------------------------------------
  // 7 — Seven-second thinking pause
  // ----------------------------------------------------------

  await until(S(7));

  // Use seven seconds when available; never overrun the
  // recorded sentence boundary if the narration is shorter.
  const pause = Math.min(7, Math.max(0, E(7) - S(7) - 0.08));

  for (let k = 0; k < 7; k++) {
    const target = S(7) + pause * (k + 1) / 7;
    await until(Math.max(S(7), target - 0.18));

    await play(new M.FadeOut(segments[k], {
      runTime: Math.min(0.18, pause / 7)
    }));
  }

  // ----------------------------------------------------------
  // 8 — Reveal the wait and the whole visit
  // ----------------------------------------------------------

  await until(S(8));

  await play(new M.FadeOut(questionCard));

  await focusVisit(2);

  await putInfo('CUSTOMER 3', [
    ['4 − 3 = 1 minute', GOLD, 25],
    ['1 + 2 = 3 minutes', TEAL, 25],
    ['Wait          Visit', MUTED, 17]
  ], GOLD);

  // ----------------------------------------------------------
  // 9 — Customer 3 departs at minute 6
  // ----------------------------------------------------------

  await until(S(9));

  await clearFocus();

  await play(
    new M.Indicate(rows[2].service, { color: TEAL }),
    new M.Indicate(rows[2].departure, { color: INK })
  );

  await putInfo('CUSTOMER 3', [
    ['Service starts: 4', TEAL, 21],
    ['4 + 2 = 6', INK, 29],
    ['Departure: minute 6', TEAL, 20]
  ], TEAL);

  // ----------------------------------------------------------
  // Final summary aligned with the original customer rows
  // ----------------------------------------------------------

  const WX = P ? -1.27 : 4.12;
  const VX = P ? 1.53 : 5.65;

  function summaryCell(label, value, color, x, y) {
    const w = P ? 2.35 : 1.35;
    const h = P ? 0.43 : 0.68;

    const bg = rect(w, h, x, y, color, 0.09);

    const valueText = txt(
      P ? `${label} ${value}` : String(value),
      P ? 19 : 30,
      color,
      [x, y, 0],
      w - 0.22,
      true
    );

    return new M.VGroup(bg, valueText);
  }

  const waitCells = data.map((d, i) => summaryCell(
    'Wait:', d.wait, GOLD,
    WX, P ? ROW[i] - 0.69 : ROW[i]
  ));

  const visitCells = data.map((d, i) => summaryCell(
    'Visit:', d.visit, TEAL,
    VX, P ? ROW[i] - 0.69 : ROW[i]
  ));

  const waitHeading = txt(
    P ? 'All values in minutes' : 'Wait',
    P ? 19 : 22,
    P ? MUTED : GOLD,
    P ? [0, 3.88, 0] : [WX, 2.20, 0],
    P ? 6 : 1.4, true
  );

  const waitUnit = P ? null : txt(
    'minutes', 16, MUTED,
    [WX, 1.84, 0], 1.35
  );

  const visitHeading = P ? null : txt(
    'Visit', 22, TEAL,
    [VX, 2.20, 0], 1.4, true
  );

  const visitUnit = P ? null : txt(
    'minutes', 16, MUTED,
    [VX, 1.84, 0], 1.35
  );

  // ----------------------------------------------------------
  // 10 — Read the waits: 0, 1, 1
  // ----------------------------------------------------------

  await until(S(10));

  await clearInfo();

  const waitHeaders = [waitHeading, waitUnit].filter(Boolean);

  stage.push(...waitHeaders, ...waitCells);

  await play(
    ...waitHeaders.map(o => new M.FadeIn(o)),
    new M.LaggedStart(
      waitCells.map(o => new M.FadeIn(o)),
      { lagRatio: 0.38, runTime: 1.65 }
    )
  );

  // ----------------------------------------------------------
  // 11 — Read the visits: 2, 3, 3
  // ----------------------------------------------------------

  await until(S(11));

  const visitHeaders = [visitHeading, visitUnit].filter(Boolean);

  stage.push(...visitHeaders, ...visitCells);

  await play(
    ...visitHeaders.map(o => new M.FadeIn(o)),
    new M.LaggedStart(
      visitCells.map(o => new M.FadeIn(o)),
      { lagRatio: 0.38, runTime: 1.65 }
    )
  );

  await until(Math.max(S(11), E(11) - 2.0));

  await play(
    new M.Indicate(waitCells[1], { color: GOLD }),
    new M.Indicate(waitCells[2], { color: GOLD })
  );

  // Final hold followed by a completely empty stage.
  await until(Math.max(S(11), E(11) - 0.55));

  await play(
    ...stage.map(o => new M.FadeOut(o, { runTime: 0.48 }))
  );

  // Layout and timing are designed for the supplied engine API.
  // Browser rendering has not been executed in this environment.
}
