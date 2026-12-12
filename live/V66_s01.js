// STEP 01
export default async function (L) {
  const { M, S, E, until, play, T, P, FW, FH, C } = L;

  const BLUE = '#579BFA';
  const GOLD = '#F6C76B';
  const ORANGE = '#FFA45B';
  const GREEN = C.green || '#65D9A1';
  const INK = C.ink;
  const MUTED = C.muted;
  const CARD = C.card;

  // All coordinates stay inside the free teaching area.
  // The title and caption bands remain untouched.
  const W = FW - (P ? 0.9 : 2.0);
  const V = P ? 0.15 : -0.05;

  function txt(s, size, color, x, y, maxw = W, bold = false) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxw) t.scale(maxw / t.getWidth());
    t.moveTo([x, y, 0]);
    return t;
  }

  function line(x1, y1, x2, y2, color, sw = 2) {
    return new M.Line({
      start: [x1, y1, 0],
      end: [x2, y2, 0],
      color,
      strokeWidth: sw
    });
  }

  function rect(x, y, w, h, color, opacity = 1, sw = 1.5) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: Math.min(0.16, h * 0.25),
      color,
      strokeWidth: sw
    });
    r.setFill(color, opacity);
    r.moveTo([x, y, 0]);
    return r;
  }

  function panel(x, y, w, h, color) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.22,
      color,
      strokeWidth: 1.8
    });
    r.setFill(CARD, 0.96);
    r.moveTo([x, y, 0]);
    return r;
  }

  function circle(x, y, radius, color, opacity = 1) {
    const c = new M.Circle({
      radius,
      color,
      strokeWidth: 1
    });
    c.setFill(color, opacity);
    c.moveTo([x, y, 0]);
    return c;
  }

  function dot(x, y, color, radius = 0.065) {
    return new M.Dot({
      point: [x, y, 0],
      radius,
      color
    });
  }

  function group(...items) {
    return new M.VGroup(...items);
  }

  async function fade(...items) {
    const valid = items.filter(Boolean);
    if (valid.length) {
      await play(...valid.map(o =>
        new M.FadeOut(o, { runTime: 0.5 })
      ));
    }
  }

  async function reveal(...items) {
    await play(...items.map(o =>
      new M.FadeIn(o, { runTime: 0.6 })
    ));
  }

  function formula(s, color, y, size = 46) {
    return txt(s, size, color, 0, y, W - 0.3, true);
  }

  // A soft, layered glow gives the workshop lamps depth
  // without relying on external images or shaders.
  function lamp(x, y, k = 1) {
    const parts = [];

    parts.push(circle(x, y - 0.12 * k, 0.47 * k, GOLD, 0.025));
    parts.push(circle(x, y - 0.12 * k, 0.35 * k, GOLD, 0.055));
    parts.push(circle(x, y - 0.10 * k, 0.25 * k, GOLD, 0.13));

    parts.push(line(
      x, y + 0.64 * k,
      x, y + 0.32 * k,
      MUTED, 2.5
    ));

    parts.push(rect(
      x, y + 0.26 * k,
      0.23 * k, 0.19 * k,
      '#77869B', 1
    ));

    parts.push(rect(
      x, y + 0.10 * k,
      0.63 * k, 0.23 * k,
      '#A8B4C5', 1
    ));

    parts.push(rect(
      x, y - 0.04 * k,
      0.48 * k, 0.12 * k,
      '#FFF4CC', 1
    ));

    parts.push(new M.Line({
      start: [x - 0.17 * k, y - 0.17 * k, 0],
      end: [x - 0.27 * k, y - 0.34 * k, 0],
      color: GOLD,
      strokeWidth: 1.4
    }));

    parts.push(new M.Line({
      start: [x + 0.17 * k, y - 0.17 * k, 0],
      end: [x + 0.27 * k, y - 0.34 * k, 0],
      color: GOLD,
      strokeWidth: 1.4
    }));

    return group(...parts);
  }

  // Two alternatives, never an assumed split of the ten lamps.
  function lifePair(cx, cy, width, scale = 1) {
    const unit = width * 0.34;
    const x0 = cx - unit;
    const dy = 0.81 * scale;
    const bh = 0.26 * scale;
    const y1 = cy + dy * 0.5;
    const y2 = cy - dy * 0.5;

    const parts = [
      txt('Possible lives', 23 * scale, MUTED,
        cx, cy + 1.06 * scale, width, true),

      rect(x0 + unit / 2, y1, unit, bh, BLUE, 0.95),
      rect(x0 + unit, y2, unit * 2, bh, BLUE, 0.95),

      dot(x0 + unit, y1, '#C8E2FF', 0.075 * scale),
      dot(x0 + unit * 2, y2, '#C8E2FF', 0.075 * scale),

      txt('1 shift', 19 * scale, BLUE,
        x0 + unit / 2, y1 + 0.32 * scale, width, true),

      txt('2 shifts', 19 * scale, BLUE,
        x0 + unit, y2 + 0.32 * scale, width, true),

      txt('½', 22 * scale, INK,
        cx + width * 0.41, y1, width * 0.16, true),

      txt('½', 22 * scale, INK,
        cx + width * 0.41, y2, width * 0.16, true),

      txt('Equally likely', 19 * scale, MUTED,
        cx, cy - 0.98 * scale, width)
    ];

    return group(...parts);
  }

  function priceCard(heading, amount, detail, color, y) {
    const w = P ? 6.5 : 7.8;
    return group(
      panel(0, y, w, 1.82, color),
      txt(heading, 21, MUTED, 0, y + 0.57, w - 0.5),
      txt(amount, 41, color, 0, y + 0.02, w - 0.5, true),
      txt(detail, 18, INK, 0, y - 0.60, w - 0.5)
    );
  }

  // Workshop composition.
  const lampY = P ? 3.1 : 1.15;
  const pitch = P ? 0.67 : 1.06;
  const lampScale = P ? 0.82 : 1.12;

  const lamps = Array.from({ length: 10 }, (_, i) =>
    lamp((i - 4.5) * pitch, lampY, lampScale)
  );

  const rail = line(
    -5 * pitch, lampY + 0.68 * lampScale,
     5 * pitch, lampY + 0.68 * lampScale,
    '#596779', 4
  );

  const workshopFloor = line(
    -5.1 * pitch, lampY - 0.75 * lampScale,
     5.1 * pitch, lampY - 0.75 * lampScale,
    '#435165', 2
  );

  const workshop = group(rail, workshopFloor, ...lamps);

  let heading = txt(
    'Reliability & replacement',
    P ? 29 : 33,
    INK, 0, P ? 4.65 : 2.38, W, true
  );

  let note = null;
  let pair = null;
  let price = null;
  let tracks = null;
  let eq1 = null;
  let eq2 = null;
  let result = null;

  // 0 — Remember the workshop.
  await until(S(0));

  await play(
    new M.FadeIn(workshop, { runTime: 1.5 }),
    new M.FadeIn(heading, { runTime: 0.8 })
  );

  // 1 — Part four of reliability, maintenance and replacement.
  await until(S(1));

  note = txt(
    'Part 4',
    22, GOLD, 0,
    P ? 1.8 : -0.22,
    W, true
  );

  await reveal(note);

  // 2 — Ten positions must be ready for every shift.
  await until(S(2));

  await fade(heading, note);

  heading = txt(
    '10 lamps ready for every shift',
    P ? 27 : 33,
    INK, 0, P ? 4.65 : 2.38, W, true
  );

  note = txt(
    'Lowest average cost',
    P ? 26 : 30,
    GREEN, 0, P ? 1.7 : -0.35, W, true
  );

  await reveal(heading, note);

  // 3 — A fresh lamp can last one or two shifts.
  await until(S(3));

  await fade(note);

  pair = lifePair(
    0,
    P ? -0.75 : -1.12,
    P ? 5.9 : 5.7,
    P ? 1.20 : 0.91
  );

  await reveal(pair);

  // 4 — Separate change and planned group change prices.
  await until(S(4));

  await fade(pair);
  pair = null;

  price = priceCard(
    'CHANGE ONE FAILED LAMP',
    '3 coins',
    'Before the next shift',
    ORANGE,
    P ? -0.65 : -1.15
  );

  await reveal(price);

  await until(S(4) + 0.55 * (E(4) - S(4)));

  await fade(price);

  price = priceCard(
    'PLANNED GROUP CHANGE',
    '10 coins',
    'All ten lamps together',
    GOLD,
    P ? -0.65 : -1.15
  );

  await reveal(price);

  // 5 — Begin with the individual replacement policy.
  await until(S(5));

  await fade(workshop, heading, price);
  price = null;

  heading = txt(
    'Change each lamp when it fails',
    P ? 29 : 34,
    INK, 0, P ? 5.0 : 2.4, W, true
  );

  // Ten neutral tracks identify the ten lamp positions.
  // Their possible lives are shown separately, so the picture
  // does not imply that exactly five lamps have each lifetime.
  const tx0 = P ? -2.25 : -5.32;
  const tx1 = P ? 2.60 : -0.75;
  const trackTop = P ? 4.0 : 1.72;
  const trackPitch = P ? 0.43 : 0.36;
  const trackBottom = trackTop - 9 * trackPitch;
  const axisY = trackBottom - 0.43;
  const trackW = tx1 - tx0;
  const trackParts = [];

  for (let i = 0; i < 10; i++) {
    const y = trackTop - i * trackPitch;

    trackParts.push(
      txt(String(i + 1), P ? 16 : 15, MUTED,
        tx0 - 0.40, y, 0.55, true)
    );

    trackParts.push(
      rect((tx0 + tx1) / 2, y,
        trackW, 0.11, '#40516A', 0.44, 0.5)
    );

    trackParts.push(dot(tx0, y, BLUE, 0.052));
  }

  for (let i = 0; i <= 2; i++) {
    const x = tx0 + i * trackW / 2;

    trackParts.push(new M.DashedLine({
      start: [x, trackTop + 0.18, 0],
      end: [x, axisY, 0],
      color: '#5D6D83',
      strokeWidth: 1
    }));

    trackParts.push(
      txt(String(i), 17, MUTED,
        x, axisY - 0.23, 0.5, true)
    );
  }

  trackParts.push(line(tx0, axisY, tx1, axisY, MUTED, 2));

  trackParts.push(
    txt('Shift', 17, MUTED,
      (tx0 + tx1) / 2,
      axisY - 0.59, trackW)
  );

  tracks = group(...trackParts);

  pair = lifePair(
    P ? 0 : 3.16,
    P ? -2.46 : 0.0,
    P ? 5.8 : 5.0,
    P ? 1.15 : 1
  );

  await play(
    new M.FadeIn(heading),
    new M.FadeIn(tracks, { runTime: 1.1 }),
    new M.FadeIn(pair, { runTime: 1.1 })
  );

  // 6 — Average the two equally likely lives.
  await until(S(6));

  await fade(tracks, heading);
  tracks = null;

  const enlargedPair = lifePair(
    0,
    P ? 2.7 : 1.12,
    P ? 6.1 : 6.5,
    P ? 1.32 : 1.06
  );

  await play(
    new M.Transform(pair, enlargedPair, { runTime: 0.9 })
  );

  const eqY = P ? -0.25 : -0.58;

  eq1 = formula('1 + 2 = 3', BLUE, eqY, 43);

  await reveal(eq1);

  await until(S(6) + 0.44 * (E(6) - S(6)));

  eq2 = formula('3 ÷ 2 = 1.5', GOLD,
    P ? -1.45 : -1.60, 47);

  await reveal(eq2);

  await until(S(6) + 0.76 * (E(6) - S(6)));

  note = txt(
    'shifts on average',
    P ? 23 : 22,
    INK, 0, P ? -2.13 : -2.14, W
  );

  await reveal(note);

  // 7 — One and a half is an average, not a possible life.
  await until(S(7));

  await fade(eq1, eq2, note);

  eq1 = null;
  eq2 = null;

  const avgY = P ? -1.15 : -1.12;

  result = group(
    panel(0, avgY, P ? 6.5 : 7.4, 1.95, GOLD),

    txt('Average life', 21, MUTED,
      0, avgY + 0.62, W),

    txt('1.5 shifts', 47, GOLD,
      0, avgY + 0.02, W - 0.5, true),

    txt('Actual life: 1 or 2 shifts', 21, INK,
      0, avgY - 0.65, W - 0.7)
  );

  await reveal(result);

  // 8 — One position over many shifts.
  await until(S(8));

  await fade(pair, result);
  pair = null;
  result = null;

  heading = txt(
    'One lamp position over many shifts',
    P ? 28 : 33,
    INK, 0, P ? 4.3 : 2.1, W, true
  );

  // This is an illustrative sequence, not a fixed lifetime pattern.
  const seq = [2, 1, 2, 1];
  const seqTotal = seq.reduce((a, b) => a + b, 0);
  const seqW = P ? 6.4 : 10.4;
  const sx = -seqW / 2;
  const u = seqW / seqTotal;
  const sy = P ? 1.55 : 0.52;
  const sequence = [];

  sequence.push(
    txt('Illustrative sequence', 18, MUTED,
      0, sy + 1.10, W)
  );

  sequence.push(
    line(sx, sy - 0.56, sx + seqW, sy - 0.56, MUTED, 2)
  );

  let cursor = 0;

  seq.forEach((life, i) => {
    const start = sx + cursor * u;
    const end = sx + (cursor + life) * u;
    const color = i % 2 === 0 ? BLUE : '#76B6FF';

    sequence.push(
      rect((start + end) / 2, sy,
        end - start - 0.12,
        P ? 0.43 : 0.47,
        color, 0.94)
    );

    sequence.push(
      txt(life === 1 ? '1 shift' : '2 shifts',
        P ? 17 : 20, INK,
        (start + end) / 2, sy + 0.55,
        end - start - 0.10, true)
    );

    sequence.push(circle(end, sy, 0.15, GOLD, 0.16));
    sequence.push(dot(end, sy, GOLD, 0.075));

    sequence.push(
      line(end, sy - 0.10,
        end, sy - 0.56, GOLD, 1.6)
    );

    sequence.push(
      txt('3', 20, GOLD,
        end - 0.02, sy - 0.90, 0.6, true)
    );

    cursor += life;
  });

  sequence.push(
    txt('Shift', 17, MUTED,
      sx + 0.40, sy - 0.91, 0.90)
  );

  sequence.push(
    txt('Coins paid at each failure', 18, MUTED,
      0, sy - 1.34, W)
  );

  tracks = group(...sequence);

  const singleY = P ? -2.1 : -1.85;

  result = group(
    panel(0, singleY, P ? 6.6 : 8.5, 1.30, BLUE),

    txt('3 coins per 1.5 shifts',
      P ? 30 : 33,
      BLUE, 0, singleY + 0.17, W - 0.6, true),

    txt('Average for one lamp position',
      18, MUTED,
      0, singleY - 0.34, W - 0.6)
  );

  await play(
    new M.FadeIn(heading),
    new M.FadeIn(tracks, { runTime: 1.2 })
  );

  await reveal(result);

  // 9 — Scale up to the entire row of ten lamps.
  await until(S(9));

  await fade(heading, tracks, result);
  tracks = null;
  result = null;

  heading = txt(
    'Cost for all 10 lamp positions',
    P ? 28 : 34,
    INK, 0, P ? 4.7 : 2.35, W, true
  );

  const smallLampY = P ? 3.0 : 1.22;
  const smallPitch = P ? 0.62 : 0.87;
  const smallScale = P ? 0.72 : 0.82;

  const miniLamps = group(
    ...Array.from({ length: 10 }, (_, i) =>
      lamp((i - 4.5) * smallPitch, smallLampY, smallScale)
    )
  );

  eq1 = formula(
    '10 × 3 = 30 coins',
    BLUE,
    P ? 0.85 : -0.12,
    P ? 40 : 43
  );

  await reveal(heading, miniLamps, eq1);

  await until(S(9) + 0.48 * (E(9) - S(9)));

  eq2 = formula(
    '30 ÷ 1.5 = 20',
    GOLD,
    P ? -0.54 : -1.17,
    P ? 47 : 49
  );

  note = txt(
    'coins per shift',
    P ? 25 : 24,
    INK, 0, P ? -1.30 : -1.94, W
  );

  await reveal(eq2, note);

  // 10 — The benchmark to compare against group replacement.
  await until(S(10));

  await fade(heading, miniLamps, eq1, eq2, note);

  eq1 = null;
  eq2 = null;

  const finalY = V + (P ? 0.45 : 0);

  result = group(
    panel(
      0, finalY,
      P ? 6.65 : 9.1,
      P ? 4.4 : 3.85,
      GREEN
    ),

    txt(
      'CHANGE ON FAILURE',
      P ? 22 : 25,
      MUTED, 0,
      finalY + (P ? 1.63 : 1.40),
      W - 0.6, true
    ),

    txt(
      '20',
      P ? 91 : 99,
      GREEN, 0,
      finalY + 0.35,
      W - 0.8, true
    ),

    txt(
      'coins per shift',
      P ? 30 : 33,
      GREEN, 0,
      finalY - 0.57,
      W - 0.6, true
    ),

    line(
      P ? -2.65 : -3.65,
      finalY - 1.08,
      P ? 2.65 : 3.65,
      finalY - 1.08,
      '#536276', 1
    ),

    txt(
      'Average lamp life = 1.5 shifts',
      P ? 20 : 23,
      BLUE, 0,
      finalY - (P ? 1.60 : 1.50),
      P ? 5.9 : 8.1
    )
  );

  await reveal(result);

  // 11 — Transition to the planned replacement policy.
  await until(S(11));

  note = txt(
    'Can a planned group change cost less?',
    P ? 23 : 27,
    GOLD, 0,
    P ? -2.95 : -2.40,
    W, true
  );

  await reveal(note);

  await until(Math.max(S(11), E(11) - 0.8));

  // Leave a completely empty stage for Step 02.
  await fade(result, note);
}
