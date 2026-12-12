// STEP 03
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const { cyan, pink, amber, violet, green, ink, muted, grid, card } = C;

  const X = cyan;
  const Y = pink;
  const KG = '#ff9e64';
  const SC = green;
  const ART = '#9aa6c8';
  const BAD = '#ff827f';

  const pt = (x, y, z = 0) => [x, y, z];
  const group = (...o) => new M.VGroup(...o);

  const fadeIn = (m, d = 0.5) => new M.FadeIn(m, { runTime: d });
  const fadeOut = (m, d = 0.35) => new M.FadeOut(m, { runTime: d });
  const move = (m, target, d = 0.8) => new M.Transform(m, target, { runTime: d });

  const pulse = (m, color = amber, d = 0.8) =>
    new M.Indicate(m, { color, scaleFactor: 1.045, runTime: d });

  const time = (i, cap = 0.8) =>
    Math.max(0.12, Math.min(cap, (E(i) - S(i)) * 0.55));

  const mid = i => S(i) + (E(i) - S(i)) * 0.5;

  const visible = new Set();

  async function swap(outs, ins, d = 0.5, extra = []) {
    const o = outs.filter(m => visible.has(m));
    if (o.length) await play(...o.map(m => fadeOut(m, d * 0.35)));
    if (ins.length || extra.length) {
      await play(...ins.map(m => fadeIn(m, d * 0.65)), ...extra);
    }
    o.forEach(m => visible.delete(m));
    ins.forEach(m => visible.add(m));
  }

  const enter = (ins, d = 0.5, extra = []) => swap([], ins, d, extra);
  const leave = (outs, d = 0.35) => swap(outs, [], d);
  const clear = d => leave([...visible], d);

  function label(s, size, color, center, width, height = 0.6, mono = false) {
    const m = T(s, size, color, mono, true);
    m.scale(Math.min(1, width / m.getWidth(), height / m.getHeight()));
    return m.moveTo(center);
  }

  const tok = s =>
    /^[0-9.]*x$/.test(s) ? X :
    /^[0-9.]*y$/.test(s) ? Y :
    /^[ab]$/.test(s) ? ART :
    s === 's' ? green : ink;

  const Q = (str, over = {}) =>
    str.split(/ +/).map((s, i) => [s, over[i] || tok(s)]);

  function parts(tokens, center, width, size = 32, height = 0.66) {
    const ms = tokens.map(([s, color]) => T(s, size, color, true, true));
    const gap = 0.035;
    const total = ms.reduce((w, m) => w + m.getWidth(), 0) + (ms.length - 1) * gap;
    const k = Math.min(1, width / total, height / Math.max(...ms.map(m => m.getHeight())));
    let left = center[0] - total * k / 2;

    for (const m of ms) {
      const w = m.getWidth() * k;
      if (k < 1) m.scale(k);
      m.moveTo(pt(left + w / 2, center[1]));
      left += w + gap * k;
    }

    return ms;
  }

  const formula = (...args) => group(...parts(...args));

  function panel(width, height, center, color = grid, opacity = 0.96) {
    const m = new M.RoundedRectangle({ width, height, cornerRadius: 0.15, color, strokeWidth: 1.8 });
    m.setFill(card, opacity);
    return m.moveTo(center);
  }

  function line(start, end, color, strokeWidth = 2, opacity = 1) {
    const m = new M.Line({ start, end, color, strokeWidth });
    m.setStrokeOpacity(opacity);
    return m;
  }

  function arrow(start, end, color, strokeWidth = 2.6, tip = 0.16) {
    const angle = Math.atan2(end[1] - start[1], end[0] - start[0]);
    const wing = o => pt(
      end[0] - tip * Math.cos(angle + o),
      end[1] - tip * Math.sin(angle + o),
      end[2]
    );
    return group(
      line(start, end, color, strokeWidth),
      line(end, wing(0.47), color, strokeWidth),
      line(end, wing(-0.47), color, strokeWidth)
    );
  }

  function glow(point, color = amber, radius = 0.12) {
    const halo = new M.Dot({ point, radius: radius * 2.3, color });
    halo.setFill(color, 0.20);
    halo.setStrokeOpacity(0);
    const core = new M.Dot({ point, radius, color });
    core.setFill(color, 1);
    return group(halo, core);
  }

  // --------------------------------------------------
  // Graph: same stage as step 02
  // --------------------------------------------------

  const left = P ? -2.82 : -5.94;
  const bottom = P ? -2.66 : -2.03;
  const plotW = P ? 6.35 : 8.31;
  const plotH = P ? 6.67 : 4.06;
  const xMax = 6.6;
  const yMax = 3.6;

  const p = (x, y, z = 0) => pt(left + plotW * x / xMax, bottom + plotH * y / yMax, z);

  function graphGrid() {
    const items = [];

    for (let n = 1; n <= 6; n++) {
      items.push(line(p(n, 0, -0.008), p(n, yMax, -0.008), grid, 1.3));
      items.push(label(String(n), 23, X, pt(p(n, 0)[0], bottom - 0.27), 0.42, 0.41, true));
    }

    for (let n = 1; n <= 3; n++) {
      items.push(line(p(0, n, -0.008), p(xMax, n, -0.008), grid, 1.3));
      items.push(label(String(n), 23, Y, pt(left - 0.25, p(0, n)[1]), 0.39, 0.41, true));
    }

    items.push(label('0', 22, muted, pt(left - 0.23, bottom - 0.27), 0.4, 0.4, true));

    return group(...items);
  }

  const axes = graphGrid();
  const xAxis = arrow(p(0, 0), p(xMax, 0), X, 2.8);
  const yAxis = arrow(p(0, 0), p(0, yMax), Y, 2.8);

  const xName = label('Blue flour, x (kg)', 26, X, pt(left + plotW / 2, bottom - 0.71), plotW, 0.48);
  const yName = label('Gold flour, y (kg)', 26, Y, pt(0, 0), plotH - 0.2, 0.48);
  yName.rotate(Math.PI / 2);
  yName.moveTo(pt(left - 0.72, bottom + plotH / 2));

  const weight = line(p(0, 3, 0.01), p(3, 0, 0.01), BAD, 3.8);
  const wt = formula(Q('x + y = 3', { 3: BAD, 4: BAD }), p(1.25, 0.65), P ? 1.80 : 2.05, 24, 0.42);

  const score = line(p(0, 2.5, 0.01), p(5, 0, 0.01), SC, 3.9);
  const st = formula(Q('x + 2y = 5', { 3: SC, 4: SC }), p(1.72, 3.31), P ? 1.90 : 2.25, 25, 0.44);

  const coord = (s, at, color = ink) => label(s, 22, color, p(...at), 1.12, 0.36, true);

  // --------------------------------------------------
  // Readout panel: one teaching card at a time
  // --------------------------------------------------

  const noteW = P ? FW - 1.0 : 4.1;
  const noteC = P ? pt(0, -4.91) : pt(4.8, -0.1);
  const [nx, ny] = noteC;

  let note = [];

  async function replaceNote(nn, d = 0.6, extra = []) {
    await swap(note, nn, d, extra);
    note = nn;
  }

  async function readout(title, rows, color, d = 0.6, extra = []) {
    const pitch = 0.49;
    const h = 0.78 + rows.length * pitch;
    const top = ny + h / 2;

    const nn = [
      panel(noteW, h, noteC, color),
      label(title, 27, color, pt(nx, top - 0.34), noteW - 0.42, 0.46)
    ];

    rows.forEach((r, i) => {
      const center = pt(nx, top - 0.85 - i * pitch);
      nn.push(
        typeof r === 'string'
          ? label(r, 27, ink, center, noteW - 0.42, 0.43)
          : formula(r, center, noteW - 0.42, 32, 0.44)
      );
    });

    await replaceNote(nn, d, extra);
  }

  // --------------------------------------------------
  // The two gap gauges (weight gap a, score gap b)
  // --------------------------------------------------

  const fmt = v => String(Math.round(v * 10) / 10);

  let gaugeRows = null;

  async function gauges(a, b, footer, footColor, d = 0.6, extra = []) {
    const h = 2.62;
    const barW = Math.min(noteW - 0.9, 3.2);
    const bx = nx - barW / 2;
    const valX = nx + noteW / 2 - 0.45;
    const nameX = nx - 0.3;

    function row(name, value, color, yName, yBar) {
      const nameM = label(name, 24, color, pt(nameX, yName), noteW - 1.3, 0.36);
      const valM = label(fmt(value), 30, value > 0 ? BAD : green, pt(valX, yName), 0.7, 0.42, true);
      const track = line(pt(bx, yBar), pt(bx + barW, yBar), grid, 7);
      const items = [nameM, valM, track];

      if (value > 0.001) {
        items.push(line(pt(bx, yBar), pt(bx + barW * value / 5, yBar), BAD, 7));
      } else {
        const z = new M.Dot({ point: pt(bx, yBar), radius: 0.075, color: green });
        z.setFill(green, 1);
        items.push(z);
      }

      return { items, nameM, valM };
    }

    const A = row('Weight gap a', a, KG, ny + 0.52, ny + 0.18);
    const B = row('Score gap b', b, SC, ny - 0.30, ny - 0.64);

    const nn = [
      panel(noteW, h, noteC, amber),
      label('The two gauges', 27, amber, pt(nx, ny + 0.97), noteW - 0.42, 0.44),
      ...A.items,
      ...B.items,
      typeof footer === 'string'
        ? label(footer, 25, footColor, pt(nx, ny - 1.03), noteW - 0.42, 0.38)
        : formula(footer, pt(nx, ny - 1.03), noteW - 0.42, 28, 0.38)
    ];

    gaugeRows = { A, B, foot: nn[nn.length - 1] };
    await replaceNote(nn, d, extra);
  }

  // --------------------------------------------------
  // 00 — Back to the first order
  // --------------------------------------------------

  await until(S(0));

  await enter([axes, xAxis, yAxis, xName, yName, weight, wt, score, st], time(0, 1.0));

  await readout(
    'Our first order',
    [Q('x + y ≥ 3', { 3: BAD, 4: BAD }), Q('x + 2y = 5', { 3: SC, 4: SC })],
    amber,
    time(0, 0.6)
  );

  // --------------------------------------------------
  // 01 — Empty bowl, artificial total eight
  // --------------------------------------------------

  await until(S(1));

  const marker = glow(p(0, 0, 0.045), amber, 0.13);
  await enter([marker], time(1, 0.5));

  await gauges(3, 5, Q('a + b = 3 + 5 = 8', { 4: KG, 6: SC, 8: amber }), amber, time(1, 0.7));

  // --------------------------------------------------
  // 02 — A move that makes the total smaller
  // --------------------------------------------------

  await until(S(2));

  await readout(
    'Phase One goal',
    [Q('Make a + b smaller', { 1: ART, 3: ART })],
    amber,
    time(2),
    [pulse(marker, amber, time(2, 0.9))]
  );

  // --------------------------------------------------
  // 03 — Try gold first
  // --------------------------------------------------

  await until(S(3));

  const up = arrow(p(0.22, 0.35, 0.02), p(0.22, 2.3, 0.02), Y, 3, 0.18);
  await enter([up], time(3, 0.6));

  await readout('First move', [Q('Add gold flour (y)', { 1: Y, 2: Y, 3: Y })], Y, time(3, 0.5));

  // --------------------------------------------------
  // 04 — Why gold? −3 per gold kg, −2 per blue kg
  // --------------------------------------------------

  await until(S(4));

  await readout(
    'Why gold?',
    [
      Q('1 kg gold: total − 3', { 0: Y, 1: Y, 2: Y, 4: amber, 5: amber }),
      Q('1 kg blue: total − 2', { 0: X, 1: X, 2: X, 4: muted, 5: muted })
    ],
    amber,
    time(4)
  );

  // --------------------------------------------------
  // 05 — Weight gauge: −1 per gold kg
  // --------------------------------------------------

  await until(S(5));

  await gauges(3, 5, Q('Gold: a − 1 per kg', { 0: Y, 1: KG, 2: KG, 3: KG }), KG, time(5, 0.7));

  await play(
    pulse(gaugeRows.A.nameM, KG, time(5, 0.9)),
    pulse(gaugeRows.A.valM, KG, time(5, 0.9))
  );

  // --------------------------------------------------
  // 06 — Score gauge: −2 per gold kg
  // --------------------------------------------------

  await until(S(6));

  await gauges(3, 5, Q('Gold: b − 2 per kg', { 0: Y, 1: SC, 2: SC, 3: SC }), SC, time(6, 0.7));

  await play(
    pulse(gaugeRows.B.nameM, SC, time(6, 0.9)),
    pulse(gaugeRows.B.valM, SC, time(6, 0.9))
  );

  // --------------------------------------------------
  // 07 — Stop when the first gap reaches zero
  // --------------------------------------------------

  await until(S(7));

  await readout('How much gold?', ['Stop when the first', 'gap reaches 0'], amber, time(7));

  // --------------------------------------------------
  // 08 — Why: no negative artificial amounts
  // --------------------------------------------------

  await until(S(8));

  await readout(
    'Why stop there?',
    [Q('a ≥ 0', { 1: green }), Q('b ≥ 0', { 1: green }), 'A gap below 0 is not allowed'],
    BAD,
    time(8)
  );

  // --------------------------------------------------
  // 09 — Ratio test
  // --------------------------------------------------

  await until(S(9));

  await readout('Ratio test', ['gap ÷ how fast it closes'], amber, time(9));

  // --------------------------------------------------
  // 10 — Your turn: state the data
  // --------------------------------------------------

  await until(S(10));

  await readout(
    'Your turn',
    [
      Q('Weight gap 3, − 1 each', { 0: KG, 1: KG, 2: KG, 3: BAD, 4: BAD }),
      Q('Score gap 5, − 2 each', { 0: SC, 1: SC, 2: SC, 3: BAD, 4: BAD })
    ],
    amber,
    time(10)
  );

  // --------------------------------------------------
  // 11 — YOUR TURN: seven seconds, answer hidden
  // --------------------------------------------------

  await until(S(11));

  const exerciseH = 2.40;

  const exerciseObjects = [
    panel(noteW, exerciseH, noteC, amber),
    label('YOUR TURN', 31, amber, pt(nx, ny + 0.83), noteW - 0.40, 0.44),
    formula(Q('3 ÷ 1 = ? ,  5 ÷ 2 = ?', { 0: KG, 6: SC }), pt(nx, ny + 0.32), noteW - 0.40, 33, 0.48),
    label('Choose the smaller', 25, ink, pt(nx, ny - 0.17), noteW - 0.40, 0.38)
  ];

  const ringCenter = pt(nx, ny - 0.76);
  const ringRadius = 0.31;
  const ringCount = 12;

  const countdownDots = Array.from({ length: ringCount }, (_, i) => {
    const a = Math.PI / 2 - i * 2 * Math.PI / ringCount;
    const d = new M.Dot({
      point: pt(ringCenter[0] + ringRadius * Math.cos(a), ringCenter[1] + ringRadius * Math.sin(a)),
      radius: 0.037,
      color: amber
    });
    d.setFill(amber, 0.90);
    d.setStrokeOpacity(0);
    return d;
  });

  await swap(note, [...exerciseObjects, ...countdownDots], 0.4);
  note = exerciseObjects;

  const pauseDuration = E(11) - S(11);

  for (let j = 0; j < ringCount; j++) {
    await until(S(11) + pauseDuration * (j + 0.75) / ringCount);
    await play(fadeOut(countdownDots[j], Math.min(0.18, pauseDuration / ringCount * 0.35)));
    visible.delete(countdownDots[j]);
  }

  // --------------------------------------------------
  // 12 — 3 ÷ 1 = 3 kg
  // --------------------------------------------------

  await until(S(12));

  await readout(
    'Weight gap closes after',
    [Q('3 ÷ 1 = 3 kg', { 0: KG, 4: KG, 5: KG })],
    KG,
    time(12)
  );

  // --------------------------------------------------
  // 13 — 5 ÷ 2 = 2.5 kg
  // --------------------------------------------------

  await until(S(13));

  await readout(
    'Score gap closes after',
    [Q('3 ÷ 1 = 3 kg', { 0: muted, 1: muted, 2: muted, 3: muted, 4: muted, 5: muted }), Q('5 ÷ 2 = 2.5 kg', { 0: SC, 4: SC, 5: SC })],
    SC,
    time(13)
  );

  // --------------------------------------------------
  // 14 — Smaller: 2.5, score gap first
  // --------------------------------------------------

  await until(S(14));

  await readout(
    'The smaller one',
    [Q('2.5 < 3', { 0: amber }), 'Score gap closes first'],
    amber,
    time(14)
  );

  // --------------------------------------------------
  // 15 — Stop at 0 blue, 2.5 gold
  // --------------------------------------------------

  await until(S(15));

  await readout(
    'Stop here',
    [Q('x = 0 kg', { 2: X, 3: X }), Q('y = 2.5 kg', { 2: Y, 3: Y })],
    amber,
    time(15)
  );

  // --------------------------------------------------
  // 16 — Marker moves up to (0, 2.5)
  // --------------------------------------------------

  await until(S(16));

  await leave([up], 0.25);
  await play(move(marker, glow(p(0, 2.5, 0.045), amber, 0.13), time(16, 1.2)));

  const c1 = coord('(0, 2.5)', [0.79, 2.79], amber);
  await enter([c1], 0.3);

  // --------------------------------------------------
  // 17 — First pivot: gold replaces b
  // --------------------------------------------------

  await until(S(17));

  await readout(
    'Pivot 1',
    [Q('y replaces b', { 0: Y, 2: ART }), 'in the table'],
    amber,
    time(17)
  );

  // --------------------------------------------------
  // 18 — What a pivot is
  // --------------------------------------------------

  await until(S(18));

  await readout('A pivot', ['changes which variable', 'a row uses'], amber, time(18));

  // --------------------------------------------------
  // 19 — Gauges: score 5, score gap closed
  // --------------------------------------------------

  await until(S(19));

  await gauges(0.5, 0, Q('Score = 5 ✓', { 0: SC, 2: SC, 3: green }), SC, time(19, 0.7));

  await play(
    pulse(gaugeRows.B.nameM, SC, time(19, 0.9)),
    pulse(gaugeRows.B.valM, green, time(19, 0.9))
  );

  // --------------------------------------------------
  // 20 — Bowl weighs only 2.5 kg
  // --------------------------------------------------

  await until(S(20));

  await readout('Weight', [Q('0 + 2.5 = 2.5 kg', { 0: X, 2: Y, 4: KG, 5: KG })], KG, time(20));

  // --------------------------------------------------
  // 21 — Half a kilogram missing
  // --------------------------------------------------

  await until(S(21));

  await readout(
    'Still missing',
    [Q('3 − 2.5 = 0.5 kg', { 0: KG, 2: KG, 4: BAD, 5: BAD })],
    BAD,
    time(21),
    [pulse(weight, BAD, time(21, 0.9))]
  );

  // --------------------------------------------------
  // 22 — Artificial total 0.5 (was 8)
  // --------------------------------------------------

  await until(S(22));

  await gauges(0.5, 0, Q('a + b = 0.5   (was 8)', { 4: amber, 5: muted, 6: muted }), amber, time(22, 0.7));

  // --------------------------------------------------
  // 23 — More weight, same score
  // --------------------------------------------------

  await until(S(23));

  await readout(
    'Next goal',
    ['More weight', Q('Score stays 5', { 0: SC, 2: SC })],
    amber,
    time(23)
  );

  // --------------------------------------------------
  // 24 — Add one blue kilogram: +1 score unit
  // --------------------------------------------------

  await until(S(24));

  const right = arrow(p(0.15, 2.5, 0.02), p(1, 2.5, 0.02), X, 3.2, 0.16);
  await enter([right], time(24, 0.5));

  await readout('Add 1 blue kg', [Q('1 × 1 = +1 unit', { 0: X, 4: SC, 5: SC })], X, time(24, 0.5));

  // --------------------------------------------------
  // 25 — Remove half a gold kilogram: −1 score unit
  // --------------------------------------------------

  await until(S(25));

  const down = arrow(p(1, 2.5, 0.02), p(1, 2.08, 0.02), Y, 3.2, 0.14);
  await enter([down], time(25, 0.5));

  await readout('Remove 0.5 gold kg', [Q('2 × 0.5 = −1 unit', { 2: Y, 4: SC, 5: SC })], Y, time(25, 0.5));

  // --------------------------------------------------
  // 26 — Score stays five
  // --------------------------------------------------

  await until(S(26));

  await readout('Score change', [Q('+1 − 1 = 0', { 4: green }), 'Score stays 5'], SC, time(26));

  // --------------------------------------------------
  // 27 — Weight: +1 and −0.5
  // --------------------------------------------------

  await until(S(27));

  await readout(
    'And the weight?',
    [Q('+1 kg  and  −0.5 kg', { 0: X, 1: X, 3: Y, 4: Y })],
    KG,
    time(27)
  );

  // --------------------------------------------------
  // 28 — Gain half a kilogram
  // --------------------------------------------------

  await until(S(28));

  await readout('Weight change', [Q('1 − 0.5 = 0.5 kg', { 4: green, 5: green })], KG, time(28));

  // --------------------------------------------------
  // 29 — Exactly the missing half kilogram
  // --------------------------------------------------

  await until(S(29));

  await readout(
    'Exactly enough',
    [Q('+0.5 kg fills', { 0: green, 1: green }), Q('the 0.5 kg gap', { 1: BAD, 2: BAD })],
    green,
    time(29)
  );

  // --------------------------------------------------
  // 30 — Gold 2.5 → 2, blue 0 → 1
  // --------------------------------------------------

  await until(S(30));

  await leave([right, down, c1], 0.25);
  await play(move(marker, glow(p(1, 2, 0.045), amber, 0.13), time(30, 1.0)));

  const c2 = coord('(1, 2)', [1.67, 2.47], amber);
  await enter([c2], 0.3);

  await readout(
    'New mix',
    [Q('x : 0 → 1', { 0: X }), Q('y : 2.5 → 2', { 0: Y })],
    amber,
    time(30, 0.5)
  );

  // --------------------------------------------------
  // 31 — Weight passes
  // --------------------------------------------------

  await until(S(31));

  await readout(
    'Weight rule',
    [Q('1 + 2 = 3 kg', { 0: X, 2: Y, 4: KG, 5: KG }), Q('✓ passes', { 0: green })],
    green,
    time(31)
  );

  // --------------------------------------------------
  // 32 — Score passes
  // --------------------------------------------------

  await until(S(32));

  await readout(
    'Score rule',
    [Q('2 × 2 = 4', { 0: Y }), Q('1 + 4 = 5', { 0: X, 4: SC }), Q('✓ passes', { 0: green })],
    green,
    time(32)
  );

  // --------------------------------------------------
  // 33 — Feasible mix
  // --------------------------------------------------

  await until(S(33));

  await readout(
    'Feasible mix',
    [Q('1 blue , 2 gold', { 0: X, 1: X, 3: Y, 4: Y })],
    green,
    time(33),
    [new M.Flash(marker, { color: amber, flashRadius: 0.4 })]
  );

  // --------------------------------------------------
  // 34 — Second pivot: blue replaces a
  // --------------------------------------------------

  await until(S(34));

  await readout('Pivot 2', [Q('x replaces a', { 0: X, 2: ART })], amber, time(34));

  // --------------------------------------------------
  // 35 — Both pivots
  // --------------------------------------------------

  await until(S(35));

  await readout(
    'Two pivots',
    [Q('1. y replaces b', { 0: amber, 1: Y }), Q('2. x replaces a', { 0: amber, 1: X })],
    amber,
    time(35)
  );

  // --------------------------------------------------
  // 36 — Both gauges at zero
  // --------------------------------------------------

  await until(S(36));

  await gauges(0, 0, Q('a + b = 0', { 3: green, 4: green }), green, time(36, 0.7));

  // --------------------------------------------------
  // 37 — Ask yourself
  // --------------------------------------------------

  await until(S(37));

  await play(pulse(gaugeRows.foot, amber, time(37, 1.1)));

  // --------------------------------------------------
  // 38 — Answer: feasible mix found
  // --------------------------------------------------

  await until(S(38));

  await readout(
    'Total zero means',
    ['No gap is left', 'A feasible mix is found'],
    green,
    time(38),
    [pulse(marker, amber, time(38, 0.9))]
  );

  // --------------------------------------------------
  // 39 — Remember
  // --------------------------------------------------

  await until(S(39));

  await readout(
    'Remember',
    ['Each pivot lowers the gaps', Q('Stop when a + b = 0', { 6: green })],
    amber,
    time(39)
  );

  // --------------------------------------------------
  // 40 — But careful
  // --------------------------------------------------

  await until(S(40));

  await readout(
    'But careful',
    [Q('a + b = 0', { 4: green }), 'does not always mean', 'Phase One is finished'],
    BAD,
    time(40)
  );

  // --------------------------------------------------
  // 41 — An artificial can sit in the table at zero
  // --------------------------------------------------

  await until(S(41));

  await readout(
    'A hidden trap',
    ['An artificial variable', Q('can stay with value 0', { 4: amber })],
    ART,
    time(41)
  );

  const endFade = Math.max(0.20, Math.min(0.65, (E(41) - S(41)) * 0.18));
  await until(Math.max(S(41), E(41) - endFade));
  await clear(endFade);
}
