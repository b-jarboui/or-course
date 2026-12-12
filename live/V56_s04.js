// STEP 04
export default async function (L) {
  const { M, S, E, until, play, T, P, FW, C } = L;

  // ─────────────────────────────────────────────────────────
  // PALETTE & RESPONSIVE STAGE
  // ─────────────────────────────────────────────────────────

  const BLUE = C.cyan || '#38CFFF';
  const AMBER = C.amber || '#F6BA55';
  const GREEN = C.green || '#61E6AB';
  const PINK = '#FF779D';
  const INK = C.ink || '#F3F6FC';
  const MUTED = C.muted || '#8493AC';
  const CARD = C.card || '#142034';

  const K = P ? 0.78 : 1.08;

  const p = (x, y) => [x, y, 0];

  function txt(s, size, color, x, y, bold = false, maxW = FW - 0.8) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxW) t.scale(maxW / t.getWidth());
    t.moveTo(p(x, y));
    return t;
  }

  function rect(x, y, w, h, color, opacity = 0.12, radius = 0.14) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth: 2
    });
    r.setFill(color, opacity);
    r.moveTo(p(x, y));
    return r;
  }

  function line(x1, y1, x2, y2, color = MUTED, width = 2) {
    return new M.Line({
      start: p(x1, y1),
      end: p(x2, y2),
      color,
      strokeWidth: width
    });
  }

  function circle(x, y, r, color, opacity = 1) {
    const c = new M.Circle({ radius: r, color, strokeWidth: 1.5 });
    c.setFill(color, opacity);
    c.moveTo(p(x, y));
    return c;
  }

  function arrow(x1, y1, x2, y2, color, head = 0.14) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    return new M.VGroup(
      line(x1, y1, x2, y2, color, 2.6),
      line(
        x2, y2,
        x2 - head * Math.cos(a - Math.PI / 5),
        y2 - head * Math.sin(a - Math.PI / 5),
        color, 2.6
      ),
      line(
        x2, y2,
        x2 - head * Math.cos(a + Math.PI / 5),
        y2 - head * Math.sin(a + Math.PI / 5),
        color, 2.6
      )
    );
  }

  const group = (...items) => new M.VGroup(...items);

  // Track root objects so the next step receives an empty stage.
  const live = new Set();

  async function enter(...items) {
    if (!items.length) return;
    await play(...items.map(o => new M.FadeIn(o)));
    items.forEach(o => live.add(o));
  }

  async function leave(...items) {
    const visible = items.filter(o => o && live.has(o));
    if (!visible.length) return;
    await play(...visible.map(o => new M.FadeOut(o)));
    visible.forEach(o => live.delete(o));
  }

  async function clearStage() {
    await leave(...Array.from(live));
  }

  // ─────────────────────────────────────────────────────────
  // REPAIR HALL: CUSTOM VECTOR CUTAWAY
  // ─────────────────────────────────────────────────────────

  function job(x, y, color = BLUE, k = K) {
    const w = 0.62 * k;
    const h = 0.48 * k;

    return group(
      rect(x, y, w, h, color, 0.25, 0.07 * k),
      line(x - 0.17 * k, y + 0.08 * k,
           x + 0.17 * k, y + 0.08 * k, color, 2.1),
      line(x - 0.17 * k, y - 0.08 * k,
           x + 0.07 * k, y - 0.08 * k, color, 1.7),
      circle(x + 0.19 * k, y - 0.08 * k,
             0.035 * k, color)
    );
  }

  const width = P ? 7.0 : 11.8;
  const top = P ? 4.25 : 2.17;
  const bottom = P ? -4.35 : -2.52;
  const unitY = P ? 1.95 : 0.52;
  const benchY = P ? -0.69 : -0.67;
  const rateY = P ? -2.62 : -1.97;

  function panel(color) {
    const bg = rect(0, (top + bottom) / 2, width, top - bottom, color, 0.12);
    bg.setFill(CARD, 0.89);
    return bg;
  }

  function device(x, i, isScanner) {
    const y = unitY;
    const w = P ? (isScanner ? 1.51 : 1.27) : (isScanner ? 1.92 : 1.83);
    const color = isScanner ? BLUE : AMBER;
    const casing = rect(x, y, w, isScanner ? 0.86 : 1.08, color, 0.20);
    const shape = isScanner
      ? [
          rect(x, y + 0.03, w * 0.76, 0.49, BLUE, 0.28, 0.05),
          line(x - 0.20, y, x - 0.08, y + 0.09, INK),
          line(x - 0.08, y + 0.09, x + 0.02, y - 0.07, INK),
          line(x + 0.02, y - 0.07, x + 0.20, y + 0.01, INK),
          line(x, y - 0.44, x, y - 0.63, BLUE, 2.4),
          line(x - 0.30, y - 0.63, x + 0.30, y - 0.63, BLUE, 2.4),
          circle(x - 0.25, y - 0.65, 0.055, MUTED),
          circle(x + 0.25, y - 0.65, 0.055, MUTED)
        ]
      : [
          circle(x, y + 0.05, 0.30, color, 0.18),
          circle(x, y + 0.05, 0.13, color, 0.65),
          line(x - 0.48 * w, y - 0.40, x + 0.48 * w, y - 0.40, color, 2.2),
          line(x - 0.34 * w, y - 0.55, x - 0.34 * w, y - 0.66, color, 2.6),
          line(x + 0.34 * w, y - 0.55, x + 0.34 * w, y - 0.66, color, 2.6)
        ];
    return {
      body: group(casing, ...shape),
      label: txt(`${isScanner ? 'Scanner' : 'Machine'} ${i + 1}`,
        P ? 15 : 17, INK, x, y + 0.89, true, P ? 1.58 : 1.96),
      x,
      lampX: x + w * 0.34
    };
  }

  function picture(isHospital) {
    const count = isHospital ? 3 : 4;
    const gap = P ? (isHospital ? 2.06 : 1.64) : (isHospital ? 2.77 : 2.40);
    const heading = txt(isHospital ? 'Hospital · technician station' : 'Workshop · repair hall',
      29, INK, 0, top - 0.37, true, width - 0.63);
    const units = Array.from({ length: count }, (_, i) =>
      device((i - (count - 1) / 2) * gap, i, isHospital));
    const bench = group(
      rect(0, benchY, P ? 4.7 : 5.55, P ? 1.46 : 0.78, BLUE, 0.19),
      circle(P ? -1.94 : -2.29, benchY + 0.16, 0.10, INK),
      rect(P ? -1.94 : -2.29, benchY - 0.09, 0.23, 0.23, INK, 0.65, 0.06),
      line(P ? -1.65 : -1.99, benchY - 0.21, P ? -1.13 : -1.47, benchY - 0.21, BLUE, 4),
      txt(isHospital ? 'Technician · one at a time' : 'Clerk · one at a time',
        P ? 18 : 21, BLUE, 0.40, benchY + (P ? 0.08 : 0.05), true, P ? 3.2 : 3.6)
    );
    const lamps = units.map(unit => circle(unit.lampX, unitY + 0.28, 0.085, GREEN));
    return { heading, units, bench, lamps };
  }

  function rateCard(label, color = GREEN) {
      return group(
      rect(0, rateY, width - 0.85, P ? 1.2 : 0.71, color, 0.12),
      txt(label, P ? 25 : 25, color, 0, rateY + 0.02, true, width - 1.22)
    );
  }

  async function switchOff(workshop, indexes) {
    const oldLamps = indexes.map(i => workshop.lamps[i]);
    const newLamps = indexes.map(i => circle(workshop.units[i].lampX, unitY + 0.28, 0.085, MUTED, 0.15));
    await play(
      ...oldLamps.map(item => new M.FadeOut(item, { runTime: 0.35 })),
      ...newLamps.map(item => new M.FadeIn(item, { runTime: 0.35 }))
    );
    indexes.forEach((i, j) => {
      live.delete(oldLamps[j]);
      live.add(newLamps[j]);
      workshop.lamps[i] = newLamps[j];
    });
  }

  async function updateRate(oldCard, label, color) {
    await leave(oldCard);
    const card = rateCard(label, color);
    await enter(card);
    return card;
  }

  await until(S(0));
  const workshop = picture(false);
  await enter(panel(AMBER), workshop.heading);
  await enter(...workshop.units.flatMap(unit => [unit.body, unit.label]), ...workshop.lamps);
  let rate = rateCard('1.5 failures per running machine per hour', AMBER);
  await enter(rate);

  await until(S(1));
  await enter(workshop.bench);
  rate = await updateRate(rate, '8 repairs per busy hour', BLUE);
  const repairX = P ? 2.75 : 3.72;
  const feedX = workshop.units.at(-1).x + (P ? 0.49 : 0.63);
  const feedY = P ? 0.77 : -0.19;
  const firstRepair = job(feedX, feedY, BLUE, 0.8);
  const waitingJob = job(-repairX, benchY, AMBER, 0.95);
  await enter(firstRepair, waitingJob);
  await play(new M.Transform(firstRepair, job(repairX, benchY, BLUE, 0.95), { runTime: 0.75 }));
  await play(new M.Indicate(firstRepair, { color: BLUE, scaleFactor: 1.04, runTime: 0.7 }));
  await until(S(1) + 0.70 * (E(1) - S(1)));
  await play(new M.Transform(firstRepair, job(feedX, feedY, GREEN, 0.8), { runTime: 0.75 }));
  await leave(firstRepair, waitingJob);

  await until(S(2));
  await play(...workshop.lamps.map(lamp => new M.Indicate(lamp, { color: GREEN, scaleFactor: 1.28, runTime: 0.8 })));
  rate = await updateRate(rate, '4 running × 1.5 = 6 failures per hour', GREEN);

  await until(S(3));
  await switchOff(workshop, [3]);
  rate = await updateRate(rate, '3 running × 1.5 = 4.5 failures per hour', GREEN);
  await until(S(3) + 0.55 * (E(3) - S(3)));
  await switchOff(workshop, [2]);
  rate = await updateRate(rate, '2 running × 1.5 = 3 failures per hour', GREEN);

  await until(S(4));
  await play(
    new M.Indicate(rate, { color: AMBER, scaleFactor: 1.025, runTime: 1.05 }),
    ...workshop.lamps.slice(0, 2).map(lamp => new M.Indicate(lamp, { color: GREEN, scaleFactor: 1.25, runTime: 1.05 }))
  );

  await until(S(5));
  await switchOff(workshop, [1]);
  rate = await updateRate(rate, '1 running × 1.5 = 1.5 failures per hour', GREEN);
  await until(S(5) + 0.53 * (E(5) - S(5)));
  await switchOff(workshop, [0]);
  rate = await updateRate(rate, '0 running × 1.5 = 0 failures per hour', MUTED);
  await play(new M.Indicate(workshop.bench, { color: BLUE, scaleFactor: 1.03, runTime: 0.7 }));

  await until(S(6));
  await leave(workshop.heading);
  await enter(txt('Finite-source model', 32, INK, 0, top - 0.36, true));
  rate = await updateRate(rate, 'Running machines × failure rate per machine', AMBER);

  await until(S(7));
  await clearStage();
  const hospital = picture(true);
  await enter(panel(BLUE), hospital.heading);
  await enter(...hospital.units.flatMap(unit => [unit.body, unit.label]), ...hospital.lamps);
  rate = rateCard('2 faults per working scanner per hour', AMBER);
  await enter(rate);
  await until(S(7) + 0.72 * (E(7) - S(7)));
  await enter(hospital.bench);
  rate = await updateRate(rate, '4 repairs per busy hour', BLUE);

  await until(S(8));
  await play(new M.Indicate(hospital.bench, { color: BLUE, scaleFactor: 1.03, runTime: 0.65 }));
  rate = await updateRate(rate, '3 working × 2 = 6 faults per hour', GREEN);
  await until(S(8) + 0.60 * (E(8) - S(8)));
  await switchOff(hospital, [1, 2]);
  rate = await updateRate(rate, '1 working × 2 = 2 faults per hour', GREEN);

  await until(S(9));
  await play(
    new M.Indicate(hospital.lamps[0], { color: GREEN, scaleFactor: 1.27, runTime: 1.0 }),
    new M.Indicate(rate, { color: AMBER, scaleFactor: 1.025, runTime: 1.0 })
  );

  await until(S(10));
  await clearStage();
  const choices = [
    ['Spaces in the hall', 'Bench + waiting spaces', AMBER],
    ['Repair-time spread', 'Fixed or variable', BLUE],
    ['Source of jobs', 'Outside arrivals or a fixed group', PINK]
  ];
  const panelGap = P ? 2.1 : 1.36;
  const choiceCards = choices.map(([title, label, color], i) => {
    const y = (1 - i) * panelGap - 0.14;
    return {
      frame: rect(0, y, width - 0.60, P ? 1.70 : 1.14, color, 0.15),
      title: txt(title, 24, color, 0, y + (P ? 0.38 : 0.26), true, width - 1.18),
      label: txt(label, 21, INK, 0, y - (P ? 0.25 : 0.22), false, width - 1.18)
    };
  });
  await enter(panel(MUTED));
  for (const [i, card] of choiceCards.entries()) {
    await until(S(10) + i * 0.24 * (E(10) - S(10)));
    await enter(card.frame, card.title, card.label);
  }

  await until(S(11));
  for (const [i, label] of ['Set a space limit', 'Change repair-time spread', 'Make one machine idle'].entries()) {
    await until(S(11) + i * 0.15 * (E(11) - S(11)));
    const card = choiceCards[i];
    const y = (1 - i) * panelGap - 0.14;
    await leave(card.label);
    await enter(txt(label, 21, INK, 0, y - (P ? 0.25 : 0.22), false, width - 1.18));
  }
  await until(S(11) + 0.56 * (E(11) - S(11)));
  await clearStage();
  await enter(
    panel(GREEN),
    txt('Compare the results in the application', 29, INK, 0, top - 0.66, true, width - 0.65),
    group(
      rect(0, P ? 0.91 : 0.35, width - 1.1, P ? 1.41 : 0.93, BLUE, 0.18),
      txt('Completed jobs per hour', 27, BLUE, 0, P ? 0.91 : 0.35, true, width - 1.60)
    ),
    group(
      rect(0, P ? -1.18 : -0.91, width - 1.1, P ? 1.41 : 0.93, AMBER, 0.18),
      txt('Average time spent waiting', 27, AMBER, 0, P ? -1.18 : -0.91, true, width - 1.60)
    )
  );
  await until(Math.max(S(11), E(11) - 0.85));
  await clearStage();
}
