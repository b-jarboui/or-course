// STEP 04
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

  const weight = line(p(1.4, 3.6, 0.01), p(5, 0, 0.01), BAD, 3.8);
  const wt = formula(Q('x + y = 5', { 3: BAD, 4: BAD }), p(4.9, 1.4), P ? 1.80 : 2.05, 24, 0.42);

  const score = line(p(0, 2.5, 0.01), p(5, 0, 0.01), SC, 3.9);
  const st = formula(Q('x + 2y = 5', { 3: SC, 4: SC }), p(1.2, 1.05), P ? 1.90 : 2.25, 25, 0.44);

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
  // 00 — A special case with a trap
  // --------------------------------------------------

  await until(S(0));

  await enter([axes, xAxis, yAxis, xName, yName, score, st], time(0, 1.0));

  await readout(
    'A special case',
    ['It hides a trap', 'at the end of Phase One'],
    amber,
    time(0, 0.6)
  );

  // --------------------------------------------------
  // 01 — Minimum weight five, score exactly five
  // --------------------------------------------------

  await until(S(1));

  await enter([weight, wt], time(1, 0.8));

  await readout(
    'Test order',
    [Q('x + y ≥ 5', { 3: BAD, 4: BAD }), Q('x + 2y = 5', { 3: SC, 4: SC })],
    amber,
    time(1, 0.6)
  );

  // --------------------------------------------------
  // 02 — The lines meet at one point
  // --------------------------------------------------

  await until(S(2));

  const meet = glow(p(5, 0, 0.03), amber, 0.10);

  await play(
    pulse(weight, BAD, time(2, 0.8)),
    pulse(score, SC, time(2, 0.8))
  );

  await enter([meet], time(2, 0.5));

  // --------------------------------------------------
  // 03 — Five blue, zero gold
  // --------------------------------------------------

  await until(S(3));

  const mc = coord('(5, 0)', [5.75, 0.55], amber);
  await enter([mc], time(3, 0.4));

  await readout(
    'The meeting point',
    [Q('x = 5 kg', { 2: X, 3: X }), Q('y = 0 kg', { 2: Y, 3: Y })],
    amber,
    time(3, 0.6)
  );

  // --------------------------------------------------
  // 04 — Check both rules
  // --------------------------------------------------

  await until(S(4));

  await readout(
    'Check',
    [
      Q('5 + 0 = 5 kg', { 0: X, 2: Y, 4: KG, 5: KG }),
      Q('5 + 2 × 0 = 5', { 0: X, 4: Y, 6: SC })
    ],
    green,
    time(4)
  );

  // --------------------------------------------------
  // 05 — Both met, nothing to spare
  // --------------------------------------------------

  await until(S(5));

  await readout('Both rules met', ['Nothing to spare'], green, time(5), [pulse(meet, amber, time(5, 0.9))]);

  // --------------------------------------------------
  // 06 — Restart with an empty bowl
  // --------------------------------------------------

  await until(S(6));

  const marker = glow(p(0, 0, 0.045), amber, 0.13);
  await enter([marker], time(6, 0.5));

  await gauges(5, 5, Q('a + b = 5 + 5 = 10', { 4: KG, 6: SC, 8: amber }), amber, time(6, 0.7));

  // --------------------------------------------------
  // 07 — This time add blue first
  // --------------------------------------------------

  await until(S(7));

  const run = arrow(p(0.35, 0.22, 0.02), p(4.6, 0.22, 0.02), X, 3.2, 0.18);
  await enter([run], time(7, 0.6));

  await readout(
    'This time',
    ['Any flour that lowers', 'the total may enter', Q('Add blue flour (x)', { 1: X, 2: X, 3: X })],
    X,
    time(7, 0.6)
  );

  // --------------------------------------------------
  // 08 — Each blue kilogram: both gaps −1
  // --------------------------------------------------

  await until(S(8));

  await gauges(5, 5, Q('Blue: a − 1 , b − 1 per kg', { 0: X }), X, time(8, 0.7));

  await play(
    pulse(gaugeRows.A.valM, KG, time(8, 0.9)),
    pulse(gaugeRows.B.valM, SC, time(8, 0.9))
  );

  // --------------------------------------------------
  // 09 — Ratio test: weight gap
  // --------------------------------------------------

  await until(S(9));

  await readout(
    'Weight gap closes after',
    [Q('5 ÷ 1 = 5 kg', { 0: KG, 4: KG, 5: KG })],
    KG,
    time(9)
  );

  // --------------------------------------------------
  // 10 — Ratio test: score gap
  // --------------------------------------------------

  await until(S(10));

  await readout(
    'Score gap closes after',
    [Q('5 ÷ 1 = 5 kg', { 0: muted, 1: muted, 2: muted, 3: muted, 4: muted, 5: muted }), Q('5 ÷ 1 = 5 kg', { 0: SC, 4: SC, 5: SC })],
    SC,
    time(10)
  );

  // --------------------------------------------------
  // 11 — A tie
  // --------------------------------------------------

  await until(S(11));

  await readout('A tie', [Q('5 = 5', { 0: KG, 2: SC }), 'Both rows reach 0 together'], amber, time(11));

  // --------------------------------------------------
  // 12 — Choose either row
  // --------------------------------------------------

  await until(S(12));

  await readout('With a tie', ['Choose either row'], amber, time(12));

  // --------------------------------------------------
  // 13 — Blue replaces b
  // --------------------------------------------------

  await until(S(13));

  await leave([run], 0.25);
  await play(move(marker, glow(p(5, 0, 0.045), amber, 0.13), time(13, 1.1)));

  await readout('Pivot', [Q('x replaces b', { 0: X, 2: ART })], amber, time(13, 0.5));

  // --------------------------------------------------
  // 14 — a has gap zero but is still in the table
  // --------------------------------------------------

  await until(S(14));

  await gauges(0, 0, Q('a = 0 , still in the table', { 0: ART, 2: amber }), ART, time(14, 0.7));

  await play(pulse(gaugeRows.A.nameM, ART, time(14, 0.9)));

  // --------------------------------------------------
  // 15 — a is still basic
  // --------------------------------------------------

  await until(S(15));

  await readout('Still basic', [Q('a = 0', { 2: amber })], ART, time(15));

  // --------------------------------------------------
  // 16 — Meaning of basic
  // --------------------------------------------------

  await until(S(16));

  await readout('Basic variable', ['Gets its value from', 'its own table row'], amber, time(16));

  // --------------------------------------------------
  // 17 — A basic variable can be zero
  // --------------------------------------------------

  await until(S(17));

  await readout('Basic variable', ['Its value can be 0', 'That is allowed'], amber, time(17));

  // --------------------------------------------------
  // 18 — The trap
  // --------------------------------------------------

  await until(S(18));

  await readout(
    'The trap',
    [Q('a + b = 0', { 4: green }), Q('but a is still basic', { 1: ART })],
    BAD,
    time(18),
    [pulse(marker, amber, time(18, 0.9))]
  );

  // --------------------------------------------------
  // 19 — Phase Two must not keep it
  // --------------------------------------------------

  await until(S(19));

  await readout('Phase Two', ['No artificial variable', 'in the table: not real'], BAD, time(19));

  // --------------------------------------------------
  // 20 — Remove a from the basis
  // --------------------------------------------------

  await until(S(20));

  await readout(
    'Remove a from the basis',
    ['Basis = the set of', 'basic variables'],
    ART,
    time(20)
  );

  // --------------------------------------------------
  // 21 — Real and artificial variables
  // --------------------------------------------------

  await until(S(21));

  await readout(
    'Two kinds',
    [Q('Real: x , y , s', { 0: green }), Q('Artificial: a , b', { 0: ART })],
    amber,
    time(21)
  );

  // --------------------------------------------------
  // 22 — The two table rows
  // --------------------------------------------------

  await until(S(22));

  await clear(time(22, 0.5));
  note = [];

  const colW = P ? 0.62 : 0.72;
  const col0 = P ? -3.1 : -3.6;
  const cx = k => col0 + k * colW;
  const rowSize = P ? 38 : 44;

  function row(cells, y, over = {}) {
    const at = {};
    cells.forEach((s, k) => {
      if (!s) return;
      const m = T(s, rowSize, over[k] || tok(s), true, true);
      m.scale(Math.min(1, colW * 1.25 / m.getWidth()));
      at[k] = m.moveTo(pt(cx(k), y));
    });
    return { at, g: Object.values(at) };
  }

  const oY = P ? 2.7 : 1.4;
  const mY = P ? 1.3 : 0.5;
  const dY = P ? 0.65 : -0.05;
  const rY = P ? 0.0 : -0.62;

  const order = row(['x', '+', '2y', '', '', '', '', '+', 'b', '=', '5'], oY);
  const minimum = row(['x', '+', 'y', '−', 's', '+', 'a', '', '', '=', '5'], mY);

  const nameAt = y => P ? pt(0, y + 0.68) : pt(-5.6, y);
  const oName = label('Score row', 24, SC, nameAt(oY), 1.95, 0.44);
  const mName = label('Weight row', 24, KG, nameAt(mY), 1.95, 0.44);

  const badge = pill('Mix stays at (5, 0)', amber, 20);
  badge.scale(Math.min(1, 2.7 / badge.getWidth()));
  badge.moveTo(P ? pt(0, -3.25) : pt(5.45, oY));

  const nC = P ? pt(0, -1.85) : pt(0, -1.7);
  const nW = P ? FW - 0.8 : 10;

  let n = null;

  async function tell(m, d, extra = []) {
    await swap(n ? [n] : [], [m], d, extra);
    n = m;
  }

  const say = (s, color = ink) => label(s, 30, color, nC, nW, 0.56);
  const sayF = (str, over) => formula(Q(str, over), nC, nW, 38, 0.64);

  await enter([...order.g, ...minimum.g, oName, mName], time(22, 0.7));

  await tell(say('The row of a', ART), time(22, 0.5), [pulse(minimum.at[6], ART, time(22, 0.9))]);

  // --------------------------------------------------
  // 23 — Score row minus weight row
  // --------------------------------------------------

  await until(S(23));

  const minus = T('−', rowSize, amber, true, true).moveTo(pt(cx(-1), mY));
  const rule = line(pt(cx(-1) - 0.3, dY), pt(cx(10) + 0.35, dY), muted, 2);

  await enter([minus, rule], time(23, 0.5));
  await tell(say('Score row − Weight row', amber), time(23, 0.5));

  // --------------------------------------------------
  // 24 — x − x = 0
  // --------------------------------------------------

  await until(S(24));

  await tell(
    sayF('x − x = 0', { 4: amber }),
    time(24),
    [pulse(order.at[0], X, time(24)), pulse(minimum.at[0], X, time(24))]
  );

  // --------------------------------------------------
  // 25 — 2y − y = y
  // --------------------------------------------------

  await until(S(25));

  const result = row(['', '', 'y', '+', 's', '−', 'a', '+', 'b', '=', '0'], rY);

  await tell(
    sayF('2y − y = y'),
    time(25),
    [pulse(order.at[2], Y, time(25)), pulse(minimum.at[2], Y, time(25))]
  );

  await enter([result.at[2]], time(25, 0.5));

  // --------------------------------------------------
  // 26 — 5 − 5 = 0
  // --------------------------------------------------

  await until(S(26));

  await tell(
    sayF('5 − 5 = 0', { 4: amber }),
    time(26, 0.5),
    [pulse(order.at[10], amber, time(26, 0.5)), pulse(minimum.at[10], amber, time(26, 0.5))]
  );

  await enter([result.at[9], result.at[10]], time(26, 0.5));

  // --------------------------------------------------
  // 27 — The full row
  // --------------------------------------------------

  await until(S(27));

  await enter([result.at[3], result.at[4], result.at[5], result.at[6], result.at[7], result.at[8]], time(27, 0.6));

  await tell(sayF('y + s + b − a = 0'), time(27, 0.6));

  // --------------------------------------------------
  // 28 — a = b = 0 at our mix: y + s = 0
  // --------------------------------------------------

  await until(S(28));

  await tell(
    sayF('a = 0 , b = 0  →  y + s = 0', { 2: green, 7: green, 8: amber }),
    time(28),
    [pulse(result.at[6], ART, time(28)), pulse(result.at[8], ART, time(28))]
  );

  // --------------------------------------------------
  // 29 — Gold plus extra weight equals zero
  // --------------------------------------------------

  await until(S(29));

  await tell(say('gold + extra weight = 0: both are 0', ink), time(29));

  // --------------------------------------------------
  // 30 — Coefficient of y is one
  // --------------------------------------------------

  await until(S(30));

  await tell(
    say('Coefficient of y: 1, not 0', amber),
    time(30),
    [pulse(result.at[2], amber, time(30, 0.9))]
  );

  // --------------------------------------------------
  // 31 — Row total zero: pivot on that 1
  // --------------------------------------------------

  await until(S(31));

  await tell(
    say('Row total 0  →  pivot on that 1', amber),
    time(31),
    [pulse(result.at[10], amber, time(31, 0.9))]
  );

  // --------------------------------------------------
  // 32 — Gold replaces a
  // --------------------------------------------------

  await until(S(32));

  await tell(sayF('y replaces a', { 0: Y, 2: ART }), time(32));

  // --------------------------------------------------
  // 33 — The mix does not change
  // --------------------------------------------------

  await until(S(33));

  await tell(sayF('y enters = 0 ,  a leaves = 0', { 0: Y, 3: green, 8: green }), time(33));

  // --------------------------------------------------
  // 34 — The bowl stays at (5, 0)
  // --------------------------------------------------

  await until(S(34));

  await enter([badge], time(34, 0.6));
  await play(pulse(badge, amber, time(34, 0.9)));

  // --------------------------------------------------
  // 35 — Only the table changes
  // --------------------------------------------------

  await until(S(35));

  await tell(say('Only the table changes. The flour stays.', green), time(35));

  // --------------------------------------------------
  // 36 — Remember
  // --------------------------------------------------

  await until(S(36));

  await tell(say('A zero artificial variable may still be basic', ART), time(36));

  // --------------------------------------------------
  // 37 — Said another way
  // --------------------------------------------------

  await until(S(37));

  await tell(say('A zero total does not mean the cleanup is done', BAD), time(37));

  // --------------------------------------------------
  // 38 — Keep its column until its row is handled
  // --------------------------------------------------

  await until(S(38));

  await tell(
    say('Keep its column until its row is handled', ART),
    time(38),
    [pulse(minimum.at[6], ART, time(38, 0.9))]
  );

  // --------------------------------------------------
  // 39 — Nonzero real coefficient: pivot on it
  // --------------------------------------------------

  await until(S(39));

  await tell(say('Nonzero real coefficient: pivot on it', green), time(39));

  // --------------------------------------------------
  // 40 — What if every real coefficient is zero?
  // --------------------------------------------------

  await until(S(40));

  await tell(say('But what if every real coefficient is 0?', amber), time(40));

  const endFade = Math.max(0.20, Math.min(0.65, (E(40) - S(40)) * 0.18));
  await until(Math.max(S(40), E(40) - endFade));
  await clear(endFade);
}
