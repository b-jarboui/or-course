// STEP 03
export default async function (L) {
  const { M, S, E, until, play, T, P, FW, C } = L;
  const RED = '#fb7185';
  const WOOD = '#bb8558';
  const p = (x, y) => [x, y, 0];
  const group = (...parts) => new M.VGroup(...parts);
  const enter = m => new M.FadeIn(m, { runTime: 0.40 });
  const leave = m => new M.FadeOut(m, { runTime: 0.33 });
  const pulse = (m, color = C.amber) => new M.Indicate(m, { color, scaleFactor: 1.04, runTime: 0.65 });
  const line = (x, y, u, v, color = C.muted, strokeWidth = 2) =>
    new M.Line({ start: p(x, y), end: p(u, v), color, strokeWidth });

  function rect(x, y, w, h, fill, stroke = fill, radius = 0.10) {
    const shape = new M.RoundedRectangle({ width: w, height: h, cornerRadius: radius, color: stroke, strokeWidth: 1.5 });
    shape.setFill(fill, 1);
    return shape.moveTo(p(x, y));
  }

  function label(text, x, y, size, color = C.ink, max = FW - 1) {
    const t = T(text, size, color, false, true);
    if (t.getWidth() > max) t.scale(max / t.getWidth());
    return t.moveTo(p(x, y));
  }

  function circle(x, y, radius, color, stroke = color) {
    const shape = new M.Circle({ radius, color: stroke, strokeWidth: 2 });
    shape.setFill(color, 1);
    return shape.moveTo(p(x, y));
  }

  const axisY = P ? 1.78 : 0.69;
  const X = P ? 2.49 : 4.12;
  const axis = group(
    line(-X - 0.53, axisY, X + 0.53, axisY, C.muted, 3),
    ...['Today', 'End of year 1', 'End of year 2'].flatMap((s, i) => {
      const x = (i - 1) * X;
      return [line(x, axisY - 0.12, x, axisY + 0.14, C.cyan),
        label(s, x, axisY - 0.38, 22, C.ink, 2.14)];
    }),
    label('Time in years', 0, axisY - (P ? 0.91 : 0.73), 17, C.muted)
  );

  function coin(x) {
    const y = axisY + (P ? 1.16 : 0.89);
    return group(circle(x, y, P ? 0.46 : 0.38, '#cc8d16', C.amber),
      circle(x, y, P ? 0.34 : 0.28, '#ffcc60', '#e5a537'),
      label('1', x, y + 0.04, 25, '#583507', 0.53),
      line(x, y - (P ? 0.50 : 0.42), x, axisY + 0.15, C.amber));
  }

  const firstCoin = coin(0);
  const secondCoin = coin(X);

  const panelY = P ? -1.54 : -1.15;
  function calculation(title, lines, cy = panelY, h = P ? 3.35 : 1.98) {
    const w = P ? 7.04 : 10.75;
    const top = cy + h / 2;
    const shell = group(rect(0, cy, w, h, C.card, C.line, 0.19),
      label(title, 0, top - 0.30, 20, C.cyan, w - 0.5));
    const rowGap = (h - (P ? 1.31 : 0.99)) / Math.max(3, lines.length - 1);
    const rows = lines.map(([s, color], i) => label(s, 0,
      top - (P ? 0.96 : 0.72) - i * rowGap, P ? 30 : 28, color, w - 0.58));
    return { shell, rows };
  }

  let current = [];
  async function clear() {
    if (current.length) await play(...current.map(leave));
    current = [];
  }

  async function add(...items) {
    await play(...items.map(enter));
    current.push(...items);
  }

  async function work(i, title, lines, cy, h) {
    const { shell, rows } = calculation(title, lines, cy, h);
    await clear();
    await add(shell, rows[0]);
    for (let j = 1; j < rows.length; j++) {
      await until(S(i) + (E(i) - S(i)) * (0.27 + 0.23 * (j - 1)));
      await add(rows[j]);
    }
  }

  function comparison(name, values, display, better) {
    const base = P ? -2.90 : -1.53;
    const maxHeight = P ? 5.17 : 2.51;
    const left = P ? -2.76 : -4.34;
    const right = P ? 3.18 : 4.7;
    const cols = P ? [-1.25, 1.28] : [-1.82, 2.05];
    const heading = label(`${name} · Coins per year`, 0, P ? 3.93 : 2.22, 29, C.ink);
    const frame = group(
      line(left, base, right, base, C.muted, 3),
      line(left, base, left, base + maxHeight + 0.42, C.muted, 3),
      label('0', left - 0.23, base, 17, C.muted, 0.38),
      ...cols.map((x, i) => label(i ? '2 years' : '1 year', x, base - (P ? 0.44 : 0.31), 22, C.ink, 2.1))
    );
    const bars = values.map((value, i) => {
      const x = cols[i];
      const color = i === better ? C.green : C.violet;
      const h = value / Math.max(...values) * maxHeight;
      return group(rect(x, base + h / 2, P ? 1.50 : 2.2, h,
        i === better ? '#27664e' : '#49397c', color, 0.06),
      label(display[i], x, base + h - (P ? 0.38 : 0.30), P ? 30 : 29, C.ink, P ? 1.34 : 1.98));
    });
    const choice = label(better === 0 ? 'Replace after 1 year' : 'Keep the cart for 2 years',
      0, P ? -4.45 : -2.31, 26, C.green);
    return { heading, frame, bars, choice };
  }

  // The market cart, with prices shown on individual tags before calculation.
  const cartX = P ? 0 : -2.84;
  const floor = P ? 0.34 : -1.84;
  const a = dx => cartX + dx;
  const canopyY = floor + 3.54;
  const cart = group(
    line(a(-2.46), floor, a(2.42), floor, '#6980a3', 3),
    line(a(-1.60), floor + 1.1, a(-1.60), canopyY, WOOD, 5),
    line(a(1.31), floor + 1.1, a(1.31), canopyY, WOOD, 5),
    ...Array.from({ length: 6 }, (_, i) => rect(a(-1.48 + i * 0.57), canopyY,
      0.61, 0.43, i % 2 ? '#f5c577' : '#d27d49', '#eaa766', 0.09)),
    rect(a(-0.10), canopyY - 0.72, 2.55, 0.56, '#293e5d', '#6d84a6'),
    label('MARKET CART', a(-0.10), canopyY - 0.70, 19, C.ink, 2.25),
    ...[-0.99, -0.64, -0.27, 0.24, 0.61, 0.99].map((dx, i) =>
      circle(a(dx), floor + 1.86, 0.20, i < 3 ? '#dc8950' : '#88ae68')),
    rect(a(-0.10), floor + 1.16, 3.33, 0.98, '#8e5738', '#d9a474'),
    rect(a(-0.10), floor + 1.63, 3.42, 0.17, WOOD),
    line(a(1.57), floor + 1.40, a(2.16), floor + 1.70, WOOD, 4),
    ...[-1.06, 0.96].flatMap(dx => [circle(a(dx), floor + 0.46, 0.45, '#1b263d', '#879eba'),
      circle(a(dx), floor + 0.46, 0.123, '#a6bbd2')])
  );

  function tag(text, index, color) {
    const x = P ? 0 : 2.96;
    const y = P ? -0.52 - index * 0.94 : 1.39 - index * 0.77;
    const w = P ? 6.75 : 5.7;
    return group(rect(x, y, w, P ? 0.76 : 0.66, C.card, color),
      label(text, x, y, 23, color, w - 0.45));
  }

  const tags = [tag('Buy today · 50 coins', 0, RED),
    tag('Upkeep · 1 coin in year 1 · 3 in year 2', 1, RED),
    tag('Resale · 40 coins at either date', 2, C.green),
    tag('Discount rate · 10% per year', 3, C.amber)];

  await until(S(0));
  await play(enter(axis), enter(firstCoin), enter(secondCoin));
  const prompt = calculation('EQUAL YEAR-END PAYMENTS', [['What are they worth today?', C.amber]]);
  await add(prompt.shell, ...prompt.rows);

  await until(S(1));
  await play(pulse(firstCoin));
  await work(1, 'ONE YEAR · TODAY’S VALUE', [['1 ÷ 1.1 ≈ 0.90909', C.amber]]);

  await until(S(2));
  await play(pulse(secondCoin));
  await work(2, 'TWO YEARS · TODAY’S VALUE', [
    ['1 ÷ 1.21 ≈ 0.82645', C.amber], ['0.90909 + 0.82645 ≈ 1.73554', C.amber]
  ]);

  await until(S(3));
  await play(...current.slice(1).map(m => pulse(m)));
  await work(3, 'EQUIVALENT ANNUAL COST', [
    ['Cycle cost in today’s coins', C.ink], ['÷ annuity factor for that cycle', C.amber]
  ]);

  await until(S(4));
  await play(pulse(firstCoin));
  await work(4, 'VAN · ONE YEAR', [
    ['≈32.73 ÷ ≈0.90909', C.ink], ['36 coins per year', C.green]
  ]);

  await until(S(5));
  await play(pulse(firstCoin), pulse(secondCoin));
  await work(5, 'VAN · TWO YEARS', [
    ['≈70.74 ÷ ≈1.73554', C.ink], ['≈40.76 coins per year', C.violet]
  ]);

  const van = comparison('Delivery van', [36, 40.76], ['36.00', '40.76'], 0);
  await until(S(6));
  await play(...[axis, firstCoin, secondCoin].map(leave));
  await clear();
  await add(van.heading, van.frame, ...van.bars);
  await until(S(6) + (E(6) - S(6)) * 0.35);
  await play(pulse(van.bars[0], C.green));
  await add(van.choice);

  await until(S(7));
  await clear();
  await add(cart, tags[0]);
  for (let i = 1; i < tags.length; i++) {
    await until(S(7) + (E(7) - S(7)) * (0.26 + 0.21 * (i - 1)));
    await add(tags[i]);
  }

  const workY = P ? -0.11 : 0.03;
  const workHeight = P ? 6.2 : 4.30;
  await until(S(8));
  await work(8, 'MARKET CART · ONE YEAR', [
    ['YEAR 1   40 − 1 = 39 coins coming in', C.green],
    ['TODAY   39 ÷ 1.1 ≈ 35.45', C.ink],
    ['50 − 39 ÷ 1.1 ≈ 14.55 today', C.ink],
    ['÷ one-year factor = 16 coins per year', C.amber]
  ], workY, workHeight);

  await until(S(9));
  await work(9, 'MARKET CART · TWO YEARS', [
    ['YEAR 1   1 ÷ 1.1 ≈ 0.91 today', RED],
    ['YEAR 2   40 − 3 = 37 coins coming in', C.green],
    ['37 ÷ 1.21 ≈ 30.58 today', C.ink]
  ], workY, workHeight);

  const cartCosts = comparison('Market cart', [16, 11.71], ['16.00', '11.71'], 1);
  await until(S(10));
  await work(10, 'MARKET CART · TWO YEARS', [
    ['50 + 1 ÷ 1.1 ≈ 50.91', RED], ['Subtract the net resale ≈ 30.58', C.green],
    ['Cycle cost ≈ 20.33 coins today', C.ink], ['÷ two-year factor ≈ 11.71 coins per year', C.amber]
  ], workY, workHeight);
  await until(S(10) + (E(10) - S(10)) * 0.85);
  await clear();
  await add(cartCosts.heading, cartCosts.frame, ...cartCosts.bars, cartCosts.choice);

  await until(S(11));
  await play(pulse(cartCosts.bars[1], C.green));
  await until(Math.max(S(11), E(11) - 0.5));
  await clear();
}
