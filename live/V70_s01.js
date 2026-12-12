// STEP 01
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const BLUE = C.cyan || '#38BDF8';
  const PINK = C.pink || '#F472B6';
  const VIOLET = C.violet || '#A78BFA';
  const GOLD = C.amber || '#FBBF24';
  const GREEN = C.green || '#34D399';
  const INK = C.ink;
  const MUTED = C.muted;
  const CARD = C.card;

  const Y = y => y * (P ? 1.55 : 1);
  const pt = (x, y) => [x, y, 0];
  const live = new Set();

  // Keep ownership of every visible object until it fades out.
  async function enter(...objects) {
    objects = objects.filter(Boolean);
    if (!objects.length) return;
    objects.forEach(o => live.add(o));
    await play(...objects.map(o =>
      new M.FadeIn(o, { runTime: 0.45 })
    ));
  }

  async function leave(...objects) {
    objects = objects.filter(o => o && live.has(o));
    if (!objects.length) return;
    await play(...objects.map(o =>
      new M.FadeOut(o, { runTime: 0.30 })
    ));
    objects.forEach(o => live.delete(o));
  }

  function text(s, size, color, x, y, maxWidth = FW - 1.2) {
    const t = T(s, size, color, true);
    if (t.getWidth() > maxWidth) {
      t.scale(maxWidth / t.getWidth());
    }
    t.moveTo(pt(x, y));
    return t;
  }

  function rect(w, h, x, y, color, opacity = 0.1, radius = 0.14) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth: 2
    });
    r.setFill(color, opacity);
    r.moveTo(pt(x, y));
    return r;
  }

  function line(x1, y1, x2, y2, color, width = 2) {
    return new M.Line({
      start: pt(x1, y1),
      end: pt(x2, y2),
      color,
      strokeWidth: width
    });
  }

  function circle(x, y, radius, color, opacity = 1) {
    const c = new M.Circle({
      radius,
      color,
      strokeWidth: 1.5
    });
    c.setFill(color, opacity);
    c.moveTo(pt(x, y));
    return c;
  }

  // A small, softly highlighted blue bread roll.
  function roll(x, y) {
    const body = rect(1.25, 0.68, x, y, BLUE, 0.87, 0.32);
    const shine = rect(
      0.83, 0.10, x, y + 0.19, '#FFFFFF', 0.28, 0.05
    );

    const scores = [-0.28, 0, 0.28].map(dx =>
      line(
        x + dx - 0.07, y - 0.13,
        x + dx + 0.07, y + 0.12,
        '#D9F5FF', 2.5
      )
    );

    return new M.VGroup(body, shine, ...scores);
  }

  // ------------------------------------------------------------
  // STALL: awning, counter, and three fresh rolls.
  // ------------------------------------------------------------

  const SW = P ? 6.15 : 7.15;
  const postX = SW / 2 - 0.32;

  const back = rect(SW - 0.48, 1.82, 0, 0.62, BLUE, 0.035);
  const postL = rect(0.13, 1.85, -postX, 0.55, MUTED, 0.35, 0.04);
  const postR = rect(0.13, 1.85, postX, 0.55, MUTED, 0.35, 0.04);

  const awning = rect(SW, 0.64, 0, 1.65, BLUE, 0.20);
  const sign = text('ROLL STALL', 24, INK, 0, 1.65, SW - 1);

  const stripeW = SW / 8;
  const stripes = Array.from({ length: 8 }, (_, i) => {
    const r = new M.Rectangle({
      width: stripeW - 0.025,
      height: 0.13,
      color: i % 2 ? PINK : BLUE,
      strokeWidth: 0
    });
    r.setFill(i % 2 ? PINK : BLUE, 0.68);
    r.moveTo(pt(-SW / 2 + stripeW * (i + 0.5), 1.25));
    return r;
  });

  const front = rect(SW - 0.18, 0.72, 0, -0.57, BLUE, 0.12);
  const shelf = rect(SW, 0.15, 0, -0.18, BLUE, 0.55, 0.06);

  const stockLabel = text(
    'FRESH ROLLS', 16, MUTED, 0, -0.59, SW - 1
  );

  const stall = new M.VGroup(
    back, postL, postR, awning, ...stripes,
    sign, front, shelf, stockLabel
  );

  const rolls = [-1, 0, 1].map(k =>
    roll(k * (P ? 1.56 : 1.75), 0.27)
  );

  // One value card at a time, underneath the counter.
  let valueNow = null;

  async function valueCard(label, value, color) {
    if (valueNow) await leave(valueNow);

    const cy = Y(-1.78);
    const w = P ? 5.9 : 6.45;

    const frame = rect(w, 1.10, 0, cy, color, 0.075);
    const heading = text(
      label, 16, MUTED, 0, cy + 0.27, w - 0.45
    );
    const main = text(
      value, P ? 29 : 31, color, 0, cy - 0.17, w - 0.55
    );

    valueNow = new M.VGroup(frame, heading, main);
    await enter(valueNow);
  }

  // 0 — Introduce the stall and its three fresh rolls.
  await until(S(0));
  await enter(stall);

  rolls.forEach(r => live.add(r));
  await play(new M.LaggedStart(
    rolls.map(r => new M.FadeIn(r)),
    { lagRatio: 0.22, runTime: 1.35 }
  ));

  // 1 — Order cost.
  await until(S(1));
  await valueCard('ORDER COST PER ROLL', '2 coins', BLUE);

  // 2 — Sale price.
  await until(S(2));
  await valueCard('SALE PRICE PER ROLL', '5 coins', GREEN);

  // 3 — Closing value.
  await until(S(3));
  await valueCard('VALUE PER LEFTOVER ROLL', '1 coin', GOLD);

  // ------------------------------------------------------------
  // DEMAND: three possible numbers of buyers.
  // ------------------------------------------------------------

  const demandValues = [1, 3, 5];
  const chances = ['1/4', '1/2', '1/4'];
  const colors = [BLUE, VIOLET, PINK];

  const gap = P ? 2.13 : 3.05;
  const tileW = P ? 1.94 : 2.77;

  const demandTitle = text(
    'DEMAND = ROLLS BUYERS WANT',
    P ? 22 : 25,
    INK,
    0,
    Y(1.72)
  );

  const demandTiles = demandValues.map((v, i) => {
    const x = (i - 1) * gap;
    const y = Y(0.25);

    const frame = rect(tileW, 1.88, x, y, colors[i], 0.09);
    const n = text(
      String(v), P ? 50 : 58, colors[i], x, y + 0.12, tileW - 0.25
    );
    const unit = text(
      v === 1 ? 'roll wanted' : 'rolls wanted',
      P ? 15 : 17,
      INK,
      x,
      y - 0.58,
      tileW - 0.20
    );

    return new M.VGroup(frame, n, unit);
  });

  const chanceTiles = chances.map((v, i) => {
    const x = (i - 1) * gap;
    const y = Y(-1.36);

    const frame = rect(
      tileW, 0.92, x, y, colors[i], 0.14
    );

    const t = text(
      v, P ? 28 : 31, colors[i], x, y, tileW - 0.25
    );

    return new M.VGroup(frame, t);
  });

  // 4 — Demand can be one, three, or five.
  await until(S(4));
  await leave(valueNow, stall, ...rolls);
  valueNow = null;

  await enter(demandTitle);

  demandTiles.forEach(o => live.add(o));
  await play(new M.LaggedStart(
    demandTiles.map(o => new M.FadeIn(o)),
    { lagRatio: 0.18, runTime: 1.15 }
  ));

  // 5 — Reveal the corresponding probabilities.
  await until(S(5));

  chanceTiles.forEach(o => live.add(o));
  await play(new M.LaggedStart(
    chanceTiles.map(o => new M.FadeIn(o)),
    { lagRatio: 0.20, runTime: 1.05 }
  ));

  // ------------------------------------------------------------
  // DEMAND STRIP: widths are proportional to probability.
  // Keep the second boundary completely hidden until the answer.
  // ------------------------------------------------------------

  const W = FW - (P ? 1.45 : 3.15);
  const H = P ? 1.30 : 1.24;
  const SY = Y(0.30);
  const X0 = -W / 2;
  const X = u => X0 + W * u;

  const stripTitle = text(
    'DEMAND STRIP',
    P ? 25 : 28,
    INK,
    0,
    Y(1.85)
  );

  const stripBase = new M.Rectangle({
    width: W,
    height: H,
    color: MUTED,
    strokeWidth: 2.5
  });

  stripBase.setFill(MUTED, 0.035);
  stripBase.moveTo(pt(0, SY));

  const tickY = SY - H / 2;

  function cut(u, label, color = MUTED) {
    const x = X(u);

    const mark = line(
      x, tickY - 0.10,
      x, tickY + 0.13,
      color, 2.5
    );

    const number = text(
      label,
      P ? 17 : 19,
      color,
      x,
      tickY - 0.34,
      0.94
    );

    return new M.VGroup(mark, number);
  }

  function band(a, b, demand, chance, color) {
    const w = (b - a) * W;
    const x = (X(a) + X(b)) / 2;

    const fill = new M.Rectangle({
      width: w,
      height: H,
      color,
      strokeWidth: 1.8
    });

    fill.setFill(color, 0.24);
    fill.moveTo(pt(x, SY));

    const label = text(
      'Demand ' + demand,
      P ? 18 : 22,
      color,
      x,
      SY + 0.22,
      w - 0.17
    );

    const prob = text(
      chance,
      P ? 21 : 23,
      INK,
      x,
      SY - 0.24,
      w - 0.20
    );

    return new M.VGroup(fill, label, prob);
  }

  const bands = [
    band(0, 0.25, 1, '1/4', BLUE),
    band(0.25, 0.75, 3, '1/2', VIOLET),
    band(0.75, 1, 5, '1/4', PINK)
  ];

  const cut0 = cut(0, '0');
  const cut1 = cut(1, '1');
  const cut25 = cut(0.25, '0.25', BLUE);
  const cut75 = cut(0.75, '0.75', VIOLET);

  // 6 — Reveal precisely the first quarter of the strip.
  await until(S(6));

  await leave(demandTitle, ...demandTiles, ...chanceTiles);
  await enter(stripTitle, stripBase, cut0, cut1);
  await enter(bands[0], cut25);

  // ------------------------------------------------------------
  // YOUR TURN: no hint at the position of the second cut.
  // ------------------------------------------------------------

  const questionY = Y(-1.76);
  const questionW = P ? 6.45 : 7.15;

  const questionBox = rect(
    questionW, 1.28, 0, questionY, GOLD, 0.065
  );

  const questionTitle = text(
    'YOUR TURN',
    19,
    GOLD,
    -0.46,
    questionY + 0.32,
    questionW - 1.75
  );

  const question = text(
    'Where does the middle band end?',
    P ? 21 : 24,
    INK,
    -0.46,
    questionY - 0.20,
    questionW - 1.65
  );

  const questionGroup = new M.VGroup(
    questionBox, questionTitle, question
  );

  const ringX = questionW / 2 - 0.66;
  const ringY = questionY;

  const ringTrack = new M.Circle({
    radius: 0.40,
    color: GOLD,
    strokeWidth: 1.5
  });

  ringTrack.setFill(GOLD, 0.035);
  ringTrack.moveTo(pt(ringX, ringY));

  function ringSegments() {
    const segmentAngle = 2 * Math.PI / 7;

    return Array.from({ length: 7 }, (_, i) => {
      const arc = new M.Arc({
        radius: 0.40,
        startAngle: Math.PI / 2 - i * segmentAngle - segmentAngle + 0.055,
        angle: segmentAngle - 0.11,
        color: GOLD,
        strokeWidth: 5
      });

      // Move each arc by its geometric bounding-box centre,
      // keeping all seven arcs on the same parent circle.
      const a = Math.PI / 2 - i * segmentAngle - segmentAngle + 0.055;
      const b = a + segmentAngle - 0.11;
      const angles = [a, b];

      for (let j = -8; j <= 8; j++) {
        const q = j * Math.PI / 2;
        if (q > a && q < b) angles.push(q);
      }

      const xs = angles.map(q => 0.40 * Math.cos(q));
      const ys = angles.map(q => 0.40 * Math.sin(q));

      arc.moveTo(pt(
        ringX + (Math.min(...xs) + Math.max(...xs)) / 2,
        ringY + (Math.min(...ys) + Math.max(...ys)) / 2
      ));

      return arc;
    });
  }

  // Use the seven-second pause, bounded by the actual narration cue
  // if a shorter audio edit is supplied by the engine.
  async function countdown(beat, nextBeat) {
    const segments = ringSegments();
    let numeral = text('7', 21, GOLD, ringX, ringY, 0.48);

    await enter(ringTrack, ...segments, numeral);

    const start = S(beat);
    const duration = Math.min(
      7, Math.max(0.1, S(nextBeat) - start - 0.12)
    );

    for (let k = 1; k <= 6; k++) {
      await until(start + duration * k / 7);

      await play(
        new M.FadeOut(segments[k - 1], { runTime: 0.13 }),
        new M.FadeOut(numeral, { runTime: 0.10 })
      );

      live.delete(segments[k - 1]);
      live.delete(numeral);

      numeral = text(
        String(7 - k), 21, GOLD, ringX, ringY, 0.48
      );

      live.add(numeral);
      await play(new M.FadeIn(numeral, { runTime: 0.13 }));
    }

    await until(start + duration - 0.12);
    await leave(segments[6], numeral, ringTrack);
  }

  // 7 — Ask the question without revealing the boundary.
  await until(S(7));
  await enter(questionGroup);

  // 8 — Seven-second thinking pause.
  await until(S(8));

  const hint = text(
    'Add one half to 0.25.',
    P ? 21 : 24,
    INK,
    -0.46,
    questionY - 0.20,
    questionW - 1.65
  );

  // Transform only the existing text; do not regroup visible objects.
  await play(new M.Transform(question, hint, { runTime: 0.35 }));
  await countdown(8, 9);

  // ------------------------------------------------------------
  // REVEAL THE REMAINING BANDS AND THEIR BOUNDARIES.
  // ------------------------------------------------------------

  let equation = null;

  async function formula(s, color) {
    if (equation) await leave(equation);

    const cy = Y(-1.78);
    const w = P ? 6.40 : 7.35;

    const r = rect(w, 0.94, 0, cy, color, 0.075);
    const t = text(
      s, P ? 28 : 33, color, 0, cy, w - 0.42
    );

    equation = new M.VGroup(r, t);
    await enter(equation);
  }

  // 9 — The second cut is at 0.75.
  await until(S(9));

  await leave(questionGroup);
  await enter(bands[1], cut75);
  await formula('0.25 + 0.50 = 0.75', VIOLET);

  // 10 — The final quarter represents demand five.
  await until(S(10));

  await leave(equation);
  equation = null;

  await enter(bands[2]);
  await formula('1 − 0.75 = 0.25', PINK);

  // ------------------------------------------------------------
  // A draw belongs to exactly one half-open interval.
  // ------------------------------------------------------------

  const intervals = [
    '[0, 0.25)',
    '[0.25, 0.75)',
    '[0.75, 1)'
  ].map((s, i) => {
    const bounds = [[0, 0.25], [0.25, 0.75], [0.75, 1]][i];
    const x = (X(bounds[0]) + X(bounds[1])) / 2;
    const maxw = (bounds[1] - bounds[0]) * W - 0.13;

    return text(
      s,
      P ? 16 : 21,
      colors[i],
      x,
      tickY - 0.94,
      maxw
    );
  });

  const drawNote = text(
    'Band width = chance',
    P ? 22 : 24,
    INK,
    0,
    Y(-2.13)
  );

  const dotY = SY + H / 2 + 0.34;
  const initialX = X(0);

  function drawMarker(x) {
    const halo = circle(x, dotY, 0.26, GOLD, 0.12);
    const dot = circle(x, dotY, 0.105, GOLD, 1);
    const stem = line(
      x, dotY - 0.08,
      x, SY + H / 2,
      GOLD, 2
    );
    return new M.VGroup(halo, stem, dot);
  }

  const marker = drawMarker(initialX);

  const selectedBand = new M.Rectangle({
    width: W * 0.25 + 0.025,
    height: H + 0.025,
    color: GOLD,
    strokeWidth: 3.5
  });

  selectedBand.setFill(GOLD, 0);
  selectedBand.moveTo(pt(X(0.875), SY));

  // 11 — One draw lands in one band and selects one day's demand.
  await until(S(11));

  await leave(equation);
  equation = null;

  await enter(...intervals, drawNote, marker);

  // No extra numeric draw is displayed in this step.
  // Land where the next step will reveal its 0.82 example.
  await play(new M.Transform(
    marker,
    drawMarker(X(0.82)),
    { runTime: 1.65 }
  ));

  live.add(selectedBand);
  await play(
    new M.Create(selectedBand, { runTime: 0.45 }),
    new M.Indicate(bands[2], { color: GOLD, runTime: 0.85 })
  );

  // Leave an empty scene for Step 02.
  await until(Math.max(S(11), E(11) - 0.45));
  await leave(...Array.from(live));
}
