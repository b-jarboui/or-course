// STEP 08
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const { cyan, pink, amber, violet, green, ink, muted, grid, card } = C;

  // Small bags = p (cyan), large bags = q (pink).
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

  const pulse = (m, color = amber, d = 0.8) =>
    new M.Indicate(m, { color, scaleFactor: 1.06, runTime: d });

  const time = (i, cap = 0.8) =>
    Math.max(0.12, Math.min(cap, (E(i) - S(i)) * 0.6));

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
    /^[0-9.]*p$/.test(s) ? X :
    /^[0-9.]*q$/.test(s) ? Y :
    /^[ab]$/.test(s) ? ART :
    ink;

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
    halo.setFill(color, 0.19);
    halo.setStrokeOpacity(0);
    const core = new M.Dot({ point, radius, color });
    core.setFill(color, 1);
    return group(halo, core);
  }

  function tagPill(s, color, center, maxW, size = 22) {
    const m = pill(s, color, size);
    m.scale(Math.min(1, maxW / m.getWidth()));
    return m.moveTo(center);
  }

  // --------------------------------------------------
  // Readout card (same place as the other steps)
  // --------------------------------------------------

  const noteW = P ? FW - 1.0 : 4.1;
  const noteC = P ? pt(0, -3.75) : pt(4.8, -0.1);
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

  // Two gap gauges: bag gap a, item gap b.
  let gaugeRows = null;

  async function gauges(a, b, footer, footColor, d = 0.6, extra = []) {
    const h = 2.62;
    const barW = Math.min(noteW - 0.9, 3.2);
    const bx = nx - barW / 2;
    const valX = nx + noteW / 2 - 0.45;
    const nameX = nx - 0.3;
    const full = 8;

    function row(name, value, color, yName, yBar) {
      const nameM = label(name, 24, color, pt(nameX, yName), noteW - 1.3, 0.36);
      const valM = label(String(value), 30, value > 0 ? BAD : green, pt(valX, yName), 0.7, 0.42, true);
      const track = line(pt(bx, yBar), pt(bx + barW, yBar), grid, 7);
      const items = [nameM, valM, track];

      if (value > 0) {
        items.push(line(pt(bx, yBar), pt(bx + barW * value / full, yBar), BAD, 7));
      } else {
        const z = new M.Dot({ point: pt(bx, yBar), radius: 0.075, color: green });
        z.setFill(green, 1);
        items.push(z);
      }

      return { items, nameM, valM };
    }

    const A = row('Bag gap a', a, amber, ny + 0.52, ny + 0.18);
    const B = row('Item gap b', b, cyan, ny - 0.30, ny - 0.64);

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
  // THE SHOP PICTURE: awning, counter, bags, counters
  // --------------------------------------------------

  const k = P ? 1.0 : 1.3;
  const shopX = P ? 0 : -2.2;
  const shopW = P ? FW - 0.8 : 8.6;
  const baseY = P ? 0.6 : -0.55;
  const frontH = 1.25;
  const cntY = P ? 2.35 : 1.55;
  const awnY = P ? 3.35 : 2.45;

  const sW = 0.55 * k;
  const sH = 0.72 * k;
  const lW = 0.82 * k;
  const lH = 1.0 * k;
  const gapB = 0.22 * k;

  const awning = new M.RoundedRectangle({ width: shopW, height: 0.5, cornerRadius: 0.08, color: amber, strokeWidth: 2.4 });
  awning.setFill(amber, 0.12);
  awning.moveTo(pt(shopX, awnY));

  const stripes = [];
  for (let i = 1; i < 8; i++) {
    const x = shopX - shopW / 2 + i * shopW / 8;
    stripes.push(line(pt(x, awnY - 0.25), pt(x, awnY + 0.25), amber, 1.7));
  }

  const shopName = label('The shop', 26, amber, pt(shopX, awnY), 2.4, 0.36);

  const counterTop = line(pt(shopX - shopW / 2, baseY), pt(shopX + shopW / 2, baseY), muted, 3.4);

  const counterFront = new M.RoundedRectangle({ width: shopW, height: frontH, cornerRadius: 0.08, color: muted, strokeWidth: 1.8 });
  counterFront.setFill(card, 0.9);
  counterFront.moveTo(pt(shopX, baseY - frontH / 2 - 0.02));

  const shop = [awning, ...stripes, shopName, counterFront, counterTop];

  function bag(x, big) {
    const w = big ? lW : sW;
    const h = big ? lH : sH;
    const col = big ? Y : X;

    const body = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.08, color: col, strokeWidth: 2.2 });
    body.setFill(col, 0.22);
    body.moveTo(pt(x, baseY + h / 2 + 0.03));

    const handle = new M.RoundedRectangle({ width: w * 0.45, height: 0.2 * k, cornerRadius: 0.06, color: col, strokeWidth: 2.2 });
    handle.setFill(col, 0);
    handle.moveTo(pt(x, baseY + h + 0.03 + 0.1 * k));

    const dots = (big ? [-0.17, 0.17] : [0]).map(dx => {
      const d = new M.Dot({ point: pt(x + dx * k, baseY + h * 0.42), radius: 0.09 * k, color: amber });
      d.setFill(amber, 1);
      return d;
    });

    return group(body, handle, ...dots);
  }

  function bags(nS, nL) {
    const kinds = [...Array(nL).fill(true), ...Array(nS).fill(false)];
    const total = kinds.reduce((w, b) => w + (b ? lW : sW), 0) + (kinds.length - 1) * gapB;
    let x = shopX - total / 2;
    return kinds.map(b => {
      const w = b ? lW : sW;
      const m = bag(x + w / 2, b);
      x += w + gapB;
      return m;
    });
  }

  // Live counters above the bags.
  let counters = [];

  function makeCounters(nb, ni) {
    return [
      tagPill(`Bags: ${nb}`, amber, pt(shopX - 1.45, cntY), 2.4, 24),
      tagPill(`Items: ${ni}`, cyan, pt(shopX + 1.45, cntY), 2.4, 24)
    ];
  }

  async function setCounters(nb, ni, d = 0.45) {
    const next = makeCounters(nb, ni);
    await swap(counters, next, d);
    counters = next;
  }

  let row = [];

  async function regroup(nS, nL, d = 0.8) {
    const next = bags(nS, nL);
    await swap(row, next, d);
    row = next;
  }

  let costTag = null;

  async function setCost(s, d = 0.45, color = amber) {
    const next = tagPill(s, color, pt(shopX, baseY - frontH / 2), P ? 4.2 : 4.6, 26);
    await swap(costTag ? [costTag] : [], [next], d);
    costTag = next;
  }

  // ==================================================
  // A. THE CASE
  // ==================================================

  // 00 — Why a second case.
  await until(S(0));

  await enter(shop, time(0, 1.0));

  await readout('A second case', ['Same two phases', 'work anywhere'], amber, time(0, 0.6));

  // 01 — Exactly eight items.
  await until(S(1));

  const itemDots = Array.from({ length: 8 }, (_, i) => {
    const d = new M.Dot({
      point: pt(shopX + (i - 3.5) * 0.42 * k, baseY + 0.2 * k),
      radius: 0.12 * k,
      color: amber
    });
    d.setFill(amber, 1);
    return d;
  });

  await enter(itemDots, time(1, 0.8));

  await readout('The order', [Q('Exactly 8 items', { 1: amber, 2: amber })], amber, time(1, 0.5));

  // 02 — Small bags and large bags.
  await until(S(2));

  const sampleS = bag(shopX - 1.6 * k, false);
  const sampleL = bag(shopX + 1.6 * k, true);

  await swap(itemDots, [sampleS, sampleL], time(2, 0.8));

  // 03 — A small bag holds 1 item, a large bag 2.
  await until(S(3));

  const holdS = label('1 item', 24, X, pt(shopX - 1.6 * k, baseY - 0.35), 2.0, 0.36);
  const holdL = label('2 items', 24, Y, pt(shopX + 1.6 * k, baseY - 0.35), 2.0, 0.36);

  await enter([holdS, holdL], time(3, 0.6));

  await readout(
    'What a bag holds',
    [Q('Small: 1 item', { 0: X }), Q('Large: 2 items', { 0: Y })],
    amber,
    time(3, 0.5)
  );

  // 04 — Price tags.
  await until(S(4));

  const priceS = tagPill('4 coins', amber, pt(shopX - 1.6 * k, baseY - 0.88), 1.8, 22);
  const priceL = tagPill('3 coins', amber, pt(shopX + 1.6 * k, baseY - 0.88), 1.8, 22);

  await enter([priceS], time(4, 0.5));
  await until(mid(4));
  await enter([priceL], time(4, 0.5));

  // 05 — At least five bags.
  await until(S(5));

  await readout(
    'The order',
    [Q('Exactly 8 items', { 1: amber, 2: amber }), Q('At least 5 bags', { 2: amber, 3: amber })],
    amber,
    time(5)
  );

  // 06 — Two rules.
  await until(S(6));

  await readout(
    'Two shop rules',
    [Q('Items: exactly 8', { 2: amber }), Q('Bags: at least 5', { 3: amber })],
    amber,
    time(6)
  );

  // 07 — Cheapest packing.
  await until(S(7));

  await readout('Our goal', ['Cheapest way to pack'], green, time(7), [pulse(priceS, amber, time(7)), pulse(priceL, amber, time(7))]);

  // ==================================================
  // B. THE MODEL
  // ==================================================

  // 08 — p = small bags.
  await until(S(8));

  const pName = label('p', 34, X, pt(shopX - 1.6 * k, baseY + sH + 0.55), 0.6, 0.5, true);
  await enter([pName], time(8, 0.5));

  await readout('The model', [Q('p = small bags', { 0: X })], amber, time(8, 0.5));

  // 09 — q = large bags.
  await until(S(9));

  const qName = label('q', 34, Y, pt(shopX + 1.6 * k, baseY + lH + 0.55), 0.6, 0.5, true);
  await enter([qName], time(9, 0.5));

  await readout('The model', [Q('p = small bags', { 0: X }), Q('q = large bags', { 0: Y })], amber, time(9, 0.5));

  // 10 — Goal.
  await until(S(10));

  await readout(
    'The model',
    [Q('min  4p + 3q', { 0: green })],
    amber,
    time(10),
    [pulse(priceS, amber, time(10)), pulse(priceL, amber, time(10))]
  );

  // 11 — Bag rule.
  await until(S(11));

  await readout(
    'The model',
    [Q('min  4p + 3q', { 0: green }), Q('p + q ≥ 5', { 3: amber, 4: amber })],
    amber,
    time(11)
  );

  // 12 — Item rule.
  await until(S(12));

  await readout(
    'The model',
    [Q('min  4p + 3q', { 0: green }), Q('p + q ≥ 5', { 3: amber, 4: amber }), Q('p + 2q = 8', { 3: amber, 4: amber })],
    amber,
    time(12),
    [pulse(holdS, X, time(12)), pulse(holdL, Y, time(12))]
  );

  // 13 — Nonnegative.
  await until(S(13));

  await readout(
    'The model',
    [
      Q('min  4p + 3q', { 0: green }),
      Q('p + q ≥ 5', { 3: amber, 4: amber }),
      Q('p + 2q = 8', { 3: amber, 4: amber }),
      Q('p , q ≥ 0', { 3: green, 4: green })
    ],
    amber,
    time(13)
  );

  // 14 — Same shape as the flour order.
  await until(S(14));

  await readout(
    'Same shape as the flour',
    [Q('Minimum rule: p + q ≥ 5', { 0: muted, 1: muted }), Q('Exact rule: p + 2q = 8', { 0: muted, 1: muted })],
    amber,
    time(14)
  );

  // ==================================================
  // C. PHASE ONE
  // ==================================================

  // 15 — Empty counter.
  await until(S(15));

  await leave([sampleS, sampleL, holdS, holdL, priceS, priceL, pName, qName], time(15, 0.5));

  counters = makeCounters(0, 0);
  await enter(counters, time(15, 0.5));

  await readout('Phase One', ['Empty counter: no bags'], amber, time(15, 0.5));

  // 16 — Bag gap 5, item gap 8.
  await until(S(16));

  await gauges(5, 8, Q('5 − 0 = 5 ,  8 − 0 = 8', { 4: amber, 10: cyan }), amber, time(16, 0.7));

  // 17 — Total 13.
  await until(S(17));

  await gauges(5, 8, Q('a + b = 5 + 8 = 13', { 8: amber }), amber, time(17, 0.7));

  await play(pulse(gaugeRows.foot, amber, time(17, 0.9)));

  // 18 — Large bags first.
  await until(S(18));

  await gauges(5, 8, Q('Large bag: a − 1 , b − 2', { 0: Y, 1: Y }), Y, time(18, 0.7));

  // 19 — Your turn: the ratio test.
  await until(S(19));

  await readout(
    'Your turn: ratio test',
    [Q('Bag gap 5, − 1 each', { 3: BAD, 4: BAD }), Q('Item gap 8, − 2 each', { 3: BAD, 4: BAD })],
    amber,
    time(19)
  );

  // 20 — YOUR TURN: seven seconds, answer hidden.
  await until(S(20));

  const exerciseH = 2.40;

  const exerciseObjects = [
    panel(noteW, exerciseH, noteC, amber),
    label('YOUR TURN', 31, amber, pt(nx, ny + 0.83), noteW - 0.40, 0.44),
    formula(Q('5 ÷ 1 = ? ,  8 ÷ 2 = ?', { 0: amber, 6: cyan }), pt(nx, ny + 0.32), noteW - 0.40, 33, 0.48),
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

  const pauseDuration = E(20) - S(20);

  for (let j = 0; j < ringCount; j++) {
    await until(S(20) + pauseDuration * (j + 0.75) / ringCount);
    await play(fadeOut(countdownDots[j], Math.min(0.18, pauseDuration / ringCount * 0.35)));
    visible.delete(countdownDots[j]);
  }

  // 21 — 5 ÷ 1 = 5.
  await until(S(21));

  await readout('Bag gap closes after', [Q('5 ÷ 1 = 5', { 4: amber })], amber, time(21));

  // 22 — 8 ÷ 2 = 4, the smaller.
  await until(S(22));

  await readout(
    'Item gap closes after',
    [Q('8 ÷ 2 = 4', { 4: cyan }), Q('4 < 5  → smaller', { 0: green })],
    cyan,
    time(22)
  );

  // 23 — Stop at four large bags.
  await until(S(23));

  await regroup(0, 4, time(23, 0.8));
  await setCounters(4, 8);

  await gauges(1, 0, 'Item gap closed', green, time(23, 0.6));

  // 24 — One bag missing.
  await until(S(24));

  await readout(
    'One bag missing',
    [Q('4 < 5', { 0: BAD }), Q('5 − 4 = 1 bag', { 4: BAD, 5: BAD })],
    BAD,
    time(24),
    [pulse(counters[0], BAD, time(24, 0.9))]
  );

  // 25 — Add small, remove large, keep 8 items.
  await until(S(25));

  await readout(
    'The swap',
    [Q('Add small bags', { 1: X, 2: X }), Q('Remove large bags', { 1: Y, 2: Y }), Q('Keep 8 items', { 1: amber })],
    amber,
    time(25)
  );

  // 26 — +2 small, −1 large.
  await until(S(26));

  await readout(
    'Add and remove',
    [Q('+2 small: +2 items', { 0: X, 1: X }), Q('−1 large: −2 items', { 0: Y, 1: Y })],
    amber,
    time(26, 0.5)
  );

  await regroup(2, 3, time(26, 0.9));

  // 27 — Items stay 8, one bag more.
  await until(S(27));

  await setCounters(5, 8);

  await readout(
    'Result',
    [Q('Items: still 8', { 2: green }), Q('Bags: 2 − 1 = +1', { 5: green })],
    green,
    time(27, 0.6)
  );

  // 28 — 2 + 3 = 5 bags.
  await until(S(28));

  await readout(
    'Bags',
    [Q('2 + 3 = 5 bags', { 0: X, 2: Y, 4: green })],
    green,
    time(28),
    [pulse(counters[0], green, time(28, 0.9))]
  );

  // 29 — 2 + 3 × 2 = 8 items. Phase One done.
  await until(S(29));

  await gauges(0, 0, Q('2 + 3 × 2 = 8 ✓', { 0: X, 2: Y, 6: green, 7: green }), green, time(29, 0.7));

  // ==================================================
  // D. PHASE TWO
  // ==================================================

  // 30 — What does it cost?
  await until(S(30));

  await readout('Phase Two', ['What does this cost?'], amber, time(30));

  // 31 — 8 and 9 coins.
  await until(S(31));

  await readout(
    'Cost',
    [Q('2 × 4 = 8', { 0: X, 4: amber }), Q('3 × 3 = 9', { 0: Y, 4: amber })],
    amber,
    time(31)
  );

  // 32 — 17 coins.
  await until(S(32));

  await setCost('17 coins');

  await readout('Total cost', [Q('8 + 9 = 17 coins', { 4: amber, 5: amber })], amber, time(32, 0.6));

  // 33 — Price the move.
  await until(S(33));

  await readout(
    'One more bag',
    [Q('−1 large , +2 small', { 0: Y, 1: Y, 3: X, 4: X }), 'Still 8 items'],
    amber,
    time(33)
  );

  // 34 — 8 coins more, 3 coins saved.
  await until(S(34));

  await readout(
    'Price the move',
    [Q('+2 small: + 8 coins', { 0: X, 1: X, 2: amber, 3: amber }), Q('−1 large: − 3 coins', { 0: Y, 1: Y, 2: green, 3: green })],
    amber,
    time(34)
  );

  // 35 — +5 per extra bag.
  await until(S(35));

  await readout('Each extra bag', [Q('8 − 3 = +5 coins', { 4: BAD, 5: BAD })], BAD, time(35));

  // 36 — Six bags: 22.
  await until(S(36));

  await regroup(4, 2, time(36, 0.8));
  await setCounters(6, 8, 0.3);
  await setCost('22 coins', 0.3, BAD);

  await readout('6 bags', [Q('17 + 5 = 22 coins', { 4: amber, 5: amber })], amber, time(36, 0.4));

  // 37 — Seven bags: 27.
  await until(S(37));

  await regroup(6, 1, time(37, 0.8));
  await setCounters(7, 8, 0.3);
  await setCost('27 coins', 0.3, BAD);

  await readout('7 bags', [Q('22 + 5 = 27 coins', { 4: amber, 5: amber })], amber, time(37, 0.4));

  // 38 — Eight bags: 32.
  await until(S(38));

  await regroup(8, 0, time(38, 0.8));
  await setCounters(8, 8, 0.3);
  await setCost('32 coins', 0.3, BAD);

  await readout('8 bags', [Q('27 + 5 = 32 coins', { 4: amber, 5: amber })], amber, time(38, 0.4));

  // 39 — Not fewer than five bags.
  await until(S(39));

  await readout('The rule', [Q('At least 5 bags', { 2: amber, 3: amber }), 'Fewer is not allowed'], BAD, time(39));

  // 40 — Cheapest: 2 small, 3 large, 17 coins.
  await until(S(40));

  await regroup(2, 3, time(40, 0.8));
  await setCounters(5, 8, 0.3);
  await setCost('17 coins', 0.3, green);

  await readout(
    'Cheapest',
    [Q('2 small + 3 large', { 0: X, 1: X, 3: Y, 4: Y }), Q('17 coins', { 0: green, 1: green })],
    green,
    time(40, 0.5),
    row.map(m => pulse(m, amber, time(40, 0.8)))
  );

  // 41 — Once more: big answer card.
  await until(S(41));

  await clear(time(41, 0.5));
  note = [];
  counters = [];
  row = [];
  costTag = null;

  const recapC = P ? pt(0, 0) : pt(0, -0.12);
  const recapW = P ? FW - 0.85 : 10.6;
  const recapH = P ? 8.1 : 5.0;
  const recapTop = recapC[1] + recapH / 2;

  const answer = [
    panel(recapW, recapH, recapC, green),
    label('The cheapest packing', 40, green, pt(0, recapTop - 0.62), recapW - 0.7, 0.65),
    label('2 small bags', P ? 48 : 47, X, pt(0, P ? 1.85 : 0.69), recapW - 0.8, P ? 0.9 : 0.75),
    label('+', 32, muted, pt(0, P ? 0.93 : 0.08), 1.0, 0.4),
    label('3 large bags', P ? 48 : 47, Y, pt(0, P ? 0 : -0.57), recapW - 0.8, P ? 0.9 : 0.75),
    line(pt(-recapW / 2 + 0.6, P ? -0.95 : -1.15), pt(recapW / 2 - 0.6, P ? -0.95 : -1.15), grid, 1.8),
    label('17 coins', P ? 72 : 60, amber, pt(0, P ? -1.99 : -1.65), recapW - 1.0, P ? 1.3 : 0.75, true)
  ];

  await enter(answer, time(41, 1.0));

  // ==================================================
  // E. RECAP OF THE WHOLE LESSON
  // ==================================================

  const cC = P ? pt(0, 0.2) : pt(0, -0.1);
  const cW = P ? FW - 0.6 : 9.6;
  const cH = P ? 4.4 : 3.2;
  const iconC = P ? pt(0, cC[1] + 1.15) : pt(cC[0] - cW / 2 + 1.55, cC[1]);
  const [ix, iy] = iconC;

  let cardNow = answer;

  async function showCard(title, sub, color, icon, d) {
    const hasIcon = icon.length > 0;
    const tx = P || !hasIcon ? cC[0] : cC[0] + 1.2;
    const ty = P && hasIcon ? cC[1] - 0.7 : cC[1];
    const tw = P ? cW - 0.7 : (hasIcon ? cW - 3.3 : cW - 0.8);

    const items = [
      panel(cW, cH, cC, color),
      label(title, 40, color, pt(tx, ty + 0.42), tw, 0.72),
      label(sub, 32, ink, pt(tx, ty - 0.42), tw, 0.6),
      ...icon
    ];

    await swap(cardNow, items, d);
    cardNow = items;
  }

  const noMix = () => [
    line(pt(ix - 0.7, iy - 0.6), pt(ix + 0.7, iy - 0.6), muted, 2),
    line(pt(ix - 0.7, iy - 0.6), pt(ix - 0.7, iy + 0.7), muted, 2),
    line(pt(ix - 0.7, iy + 0.1), pt(ix + 0.0, iy - 0.6), SC, 4),
    line(pt(ix - 0.35, iy + 0.7), pt(ix + 0.7, iy - 0.35), BAD, 4)
  ];

  const tableIcon = () => {
    const r = new M.RoundedRectangle({ width: 1.5, height: 1.1, cornerRadius: 0.08, color: amber, strokeWidth: 3 });
    r.setFill(amber, 0.08);
    r.moveTo(pt(ix, iy));
    return [
      r,
      line(pt(ix - 0.75, iy + 0.18), pt(ix + 0.75, iy + 0.18), amber, 2),
      line(pt(ix - 0.75, iy - 0.18), pt(ix + 0.75, iy - 0.18), amber, 2),
      line(pt(ix - 0.25, iy - 0.55), pt(ix - 0.25, iy + 0.55), amber, 2),
      line(pt(ix + 0.25, iy - 0.55), pt(ix + 0.25, iy + 0.55), amber, 2)
    ];
  };

  const check = () => [
    line(pt(ix - 0.55, iy + 0.0), pt(ix - 0.15, iy - 0.42), green, 9),
    line(pt(ix - 0.15, iy - 0.42), pt(ix + 0.6, iy + 0.5), green, 9)
  ];

  // 42 — Recap.
  await until(S(42));
  await showCard('Recap', 'The two-phase method', amber, [], time(42, 0.8));

  // 43 — Phase One.
  await until(S(43));
  await showCard('Phase One', 'Add artificial variables, push their total to 0', cyan, [], time(43));

  // 44 — Three endings.
  await until(S(44));
  await showCard('Phase One can end', 'in three ways', amber, [], time(44));

  // 45 — Positive total: infeasible.
  await until(S(45));
  await showCard('1. Total above 0', 'No feasible mix: infeasible', BAD, noMix(), time(45));

  // 46 — Zero total, artificial still basic: clean up.
  await until(S(46));
  await showCard('2. Total 0, artificial basic', 'Clean up: pivot out or drop the row', amber, tableIcon(), time(46));

  // 47 — Zero total, no basic artificial: Phase Two.
  await until(S(47));
  await showCard('3. Total 0, none basic', 'Phase Two can begin', green, check(), time(47));

  // 48 — Phase Two.
  await until(S(48));
  await showCard('Phase Two', 'Real prices back: find the cheapest mix', amber, [], time(48));

  // 49 — One sentence.
  await until(S(49));
  await showCard('One finds an allowed mix', 'Two makes it cheapest', green, [], time(49));

  // ==================================================
  // F. THE PRACTICE APPLICATION
  // ==================================================

  // 50 — Link in the description.
  await until(S(50));

  await swap(cardNow, [], 0.4);
  cardNow = [];

  const aW = P ? FW - 0.5 : 11.6;
  const aH = P ? 7.6 : 4.5;
  const aC = P ? pt(0, 0.1) : pt(0, -0.15);
  const aTop = aC[1] + aH / 2;

  const app = [
    panel(aW, aH, aC, cyan),
    label('Two-phase simplex app', 32, ink, pt(0, aTop - 0.45), aW - 1, 0.6),
    line(pt(-aW / 2 + 0.35, aTop - 0.85), pt(aW / 2 - 0.35, aTop - 0.85), grid, 1.5)
  ];

  const ctlX = P ? 0 : -3.1;
  const ctlY = P ? [aTop - 1.45, aTop - 2.15, aTop - 2.85] : [aTop - 1.5, aTop - 2.3, aTop - 3.1];

  [['Order rules', SC], ['Phase One total: 0', ART], ['Pivot  ·  Clean up  ·  Phase Two', amber]].forEach(([s, col], i) => {
    const m = pill(s, col, 20);
    m.scale(Math.min(1, (P ? aW - 0.8 : 4.6) / m.getWidth()));
    app.push(m.moveTo(pt(ctlX, ctlY[i])));
  });

  const gC = P ? pt(0, aC[1] - 1.75) : pt(2.85, aC[1] - 0.25);
  const gw = P ? aW - 1.4 : 4.9;
  const gh = P ? 2.6 : 2.7;
  const q = (x, y) => pt(gC[0] - gw / 2 + gw * x / 6.6, gC[1] - gh / 2 + gh * y / 3.6, 0.01);

  app.push(
    arrow(q(0, 0), q(6.6, 0), cyan, 2, 0.12),
    arrow(q(0, 0), q(0, 3.6), pink, 2, 0.12),
    line(q(0, 3), q(3, 0), BAD, 2.4),
    line(q(0, 2.5), q(5, 0), SC, 2.4),
    line(q(1, 2), q(5, 0), green, 5),
    glow(q(1, 2), amber, 0.08)
  );

  const link = label('Link in the description', 24, ink, pt(0, aC[1] - aH / 2 + 0.35), aW - 1, 0.44);

  await enter([...app, link], time(50, 0.9));

  const endFade = Math.max(0.20, Math.min(0.6, (E(50) - S(50)) * 0.18));
  await until(Math.max(S(50), E(50) - endFade));
  await clear(endFade);
}
