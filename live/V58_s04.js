// STEP 04
export default async function (L) {
  const { M, S, E, until, play, T, P, FW, C } = L;
  const { cyan, pink, amber, green, violet, ink, muted, grid, card } = C;
  const blue = '#60a5fa';
  const orange = '#fb923c';
  const top = P ? 4.15 : 2.42;
  const bottom = P ? -4.65 : -2.58;
  const width = P ? FW - 0.8 : 11.8;
  const middle = (top + bottom) / 2;
  const pos = (x, y) => [x, y, 0];

  function text(s, size, color, x, y, maxWidth = width) {
    const m = T(s, size, color, false, true);
    const scale = Math.min(1, maxWidth / m.getWidth());
    if (scale < 1) m.scale(scale);
    m.moveTo(pos(x, y));
    return m;
  }

  function rect(w, h, x, y, stroke = grid, fill = card, opacity = 0.94) {
    const m = new M.RoundedRectangle({
      width: w, height: h, cornerRadius: 0.16, color: stroke, strokeWidth: 1.8
    });
    m.setFill(fill, opacity);
    m.moveTo(pos(x, y));
    return m;
  }

  function line(a, b, color, strokeWidth = 2.5) {
    return new M.Line({ start: a, end: b, color, strokeWidth });
  }

  function dashed(a, b, color) {
    return new M.DashedLine({ start: a, end: b, color, strokeWidth: 1.8, dashLength: 0.1 });
  }

  function dot(p, color, filled = true, radius = 0.075) {
    const m = new M.Circle({ radius, color, strokeWidth: 2 });
    m.setFill(filled ? color : C.bg, 1);
    m.moveTo(p);
    return m;
  }

  function region(vertices, color) {
    const m = new M.Polygon({ vertices, color, strokeWidth: 0 });
    m.setFill(color, 0.17);
    return m;
  }

  const layers = new Map();
  let beat = 0;
  const duration = (cap = 0.48) => Math.max(0.04, Math.min(cap, (E(beat) - S(beat)) * 0.36));

  async function put(key, parts, draw = false) {
    await remove(key);
    layers.set(key, parts);
    const options = { runTime: duration() };
    const Animation = draw ? M.Create : M.FadeIn;
    await play(...parts.map(m => new Animation(m, options)));
  }

  async function remove(...keys) {
    const items = keys.flatMap(key => layers.get(key) || []);
    keys.forEach(key => layers.delete(key));
    if (items.length) await play(...items.map(m => new M.FadeOut(m, { runTime: duration(0.3) })));
  }

  async function clear() {
    await remove(...layers.keys());
  }

  async function pulse(key, color = amber, index = 0) {
    const item = layers.get(key)?.[index];
    if (item) await play(new M.Indicate(item, { color, scaleFactor: 1.035, runTime: duration(0.68) }));
  }

  function tag(label, x, y, w, color, h = 0.67) {
    return [rect(w, h, x, y, color), text(label, P ? 22 : 25, color, x, y + 0.045, w - 0.25)];
  }

  async function note(label, color = ink) {
    await put('note', tag(label, 0, bottom + 0.37, width, color));
  }

  async function formula(heading, equation, color = cyan) {
    const h = (top - bottom) * 0.76;
    await put('formula', [
      rect(width * 0.86, h, 0, middle, color),
      text(heading, 27, color, 0, middle + h * 0.28, width * 0.78),
      text(equation, P ? 44 : 53, ink, 0, middle, width * 0.76)
    ]);
  }

  function chart(xRange, yRange, xTitle, yTitle, split = false) {
    const leftEdge = -width / 2 + 0.78;
    const rightEdge = split && !P ? -1.0 : width / 2 - 0.42;
    const floor = split && P ? -0.42 : bottom + 1.37;
    const ceiling = top - 0.58;
    const [xmin, xmax] = xRange;
    const [ymin, ymax] = yRange;
    const point = (x, y) => pos(
      leftEdge + (rightEdge - leftEdge) * (x - xmin) / (xmax - xmin),
      floor + (ceiling - floor) * (y - ymin) / (ymax - ymin)
    );
    const base = Math.max(0, ymin);
    const axes = [
      line(point(xmin, base), point(xmax, base), cyan),
      line(point(xmin, ymin), point(xmin, ymax), pink),
      text(yTitle, 21, pink, (leftEdge + rightEdge) / 2, top - 0.16, rightEdge - leftEdge),
      text(xTitle, 20, cyan, (leftEdge + rightEdge) / 2, floor - 0.42, rightEdge - leftEdge)
    ];
    const xt = (v, label = String(v)) => {
      const [x, y] = point(v, base);
      return [line(pos(x, y - 0.065), pos(x, y + 0.065), cyan),
        text(label, 18, cyan, x, floor - 0.17, 0.9)];
    };
    const yt = (v, label = String(v)) => {
      const [x, y] = point(xmin, v);
      return [line(pos(x - 0.065, y), pos(x + 0.065, y), pink),
        text(label, 18, pink, x - 0.37, y, 0.62)];
    };
    const segments = (points, color, weight = 3.8) => points.slice(1).map((p, k) =>
      line(point(...points[k]), point(...p), color, weight));
    const curve = (a, b, f, color) => segments(Array.from({ length: 37 }, (_, k) => {
      const x = a + (b - a) * k / 36;
      return [x, f(x)];
    }), color);
    return { point, axes, xt, yt, segments, curve };
  }

  function inventory({ end, peak, low = 0, split = false, max = peak * 1.18, item = 'filters' }) {
    return chart([0, end * 1.12], [low, max], 'Time (weeks)', 'Stock (' + item + ')', split);
  }

  // V1's YOUR TURN card and sequential countdown.
  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = new M.RoundedRectangle({
      width: w, height: h, cornerRadius: 0.22, color: amber, strokeWidth: 2.2
    });
    bg.setFill(card, 0.96);
    bg.moveTo(pos(cx, cy));
    const head = T('YOUR TURN', 30, amber);
    head.moveTo(pos(cx, cy + h / 2 - 0.42));
    const a = text(line1, 33, ink, cx, cy + 0.38, w - 0.5);
    const b = text(line2, 42, ink, cx, cy - 0.32, w - 0.5);
    const r = 0.30, ry = cy - h / 2 + 0.55;
    const track = new M.Circle({ radius: r, color: grid, strokeWidth: 1.5 });
    track.moveTo(pos(cx, ry));
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.055, color: amber, strokeWidth: 0 });
      d.setFill(amber, 1);
      d.moveTo(pos(cx + r * Math.cos(ang), ry + r * Math.sin(ang)));
      return d;
    });
    return { parts: [bg, head, a, b, track], dots };
  }

  async function turn(question, equation) {
    const prompt = turnCard(P ? 0 : 2.48, P ? -2.52 : middle, P ? 6.2 : 5.85, 2.95, question, equation);
    await put('turn', [...prompt.parts, ...prompt.dots]);
    const t = Math.max(0.25, E(beat) - S(beat) - duration() - 0.04);
    await play(new M.LaggedStart(prompt.dots.map(d => new M.FadeOut(d)), { lagRatio: 1, runTime: t }));
    layers.set('turn', prompt.parts);
  }


  let stock;
  const cost = (q, purchase) => purchase + 800 / q + q / 2;
  const prices = chart([20, 90], [530, 552], 'Order size (filters / order)', 'Total cost (coins / week)');
  async function cycle(peak, end, split = false, symbolic = false) {
    stock = inventory({ end, peak, split });
    const p = stock.point;
    await put('axes', [...stock.axes, ...stock.xt(0), ...stock.yt(peak, symbolic ? 'Q' : String(peak))]);
    await put('stock', [region([p(0, 0), p(0, peak), p(end, 0)], blue),
      ...stock.segments([[0, 0], [0, peak], [end, 0]], blue)]);
  }
  async function average(peak, end, label) {
    await put('average', [dashed(stock.point(0, peak / 2), stock.point(end * 0.55, peak / 2), amber),
      ...stock.yt(peak / 2, label)]);
  }
  async function priceGraph() {
    await put('axes', [...prices.axes, ...prices.xt(40), ...prices.xt(60), ...prices.yt(540), ...prices.yt(530)]);
    await put('prices', [...prices.curve(20, 60, q => cost(q, 500), blue),
      ...prices.curve(60, 90, q => cost(q, 490), green),
      dot(prices.point(60, cost(60, 500)), blue, false),
      dot(prices.point(60, cost(60, 490)), green)]);
  }

  // Now let us decide whether the quantity discount is worth taking.
  await until(S(0)); beat = 0;
  await formula('Two price levels', 'Which order costs less?', amber);

  // First, we find the best order size at the normal price.
  await until(S(1)); beat = 1;
  await pulse('formula', blue, 2);

  // Remember that the entire order arrives at once.
  await until(S(2)); beat = 2;
  await clear(); await cycle(40, 0.4, false, true);

  // If we order Q filters, the largest stock is Q.
  await until(S(3)); beat = 3;
  await pulse('stock', blue, 1);

  // The average stock is therefore Q divided by two.
  await until(S(4)); beat = 4;
  await average(40, 0.4, 'Q/2');

  // Our weekly holding cost is also Q divided by two.
  await until(S(5)); beat = 5;
  await note('Weekly holding cost = Q/2', orange);

  // The weekly ordering cost is eight hundred divided by Q.
  await until(S(6)); beat = 6;
  await note('Weekly ordering cost = 800/Q', blue);

  // We find the best order size by making these two costs equal.
  await until(S(7)); beat = 7;
  await note('Find where ordering equals holding', amber);

  // Eight hundred divided by Q equals Q divided by two.
  await until(S(8)); beat = 8;
  await clear(); await formula('Normal price', '800/Q = Q/2', amber);

  // Multiply both sides by two Q.
  await until(S(9)); beat = 9;
  await formula('Multiply both sides by 2Q', '800 × 2 = Q × Q', amber);

  // Eight hundred times two equals sixteen hundred.
  await until(S(10)); beat = 10;
  await formula('Left side', '800 × 2 = 1600', blue);

  // So Q squared equals sixteen hundred.
  await until(S(11)); beat = 11;
  await formula('Simplify', 'Q² = 1600', amber);

  // The square root of sixteen hundred is forty.
  await until(S(12)); beat = 12;
  await formula('Take the square root', '√1600 = 40', amber);

  // Our best order size without the discount is forty filters.
  await until(S(13)); beat = 13;
  await formula('Best order at the normal price', '40 filters', blue);

  // Look at the stock triangle for this order.
  await until(S(14)); beat = 14;
  await clear(); await cycle(40, 0.4);

  // The average stock is forty divided by two, or twenty filters.
  await until(S(15)); beat = 15;
  await average(40, 0.4, '20'); await note('Average stock: 40 ÷ 2 = 20 filters', orange);

  // Twenty filters cost twenty coins per week to hold.
  await until(S(16)); beat = 16;
  await note('Holding: 20 coins/week', orange);

  // The weekly ordering cost is eight hundred divided by forty.
  await until(S(17)); beat = 17;
  await note('Ordering: 800 ÷ 40', blue);

  // That also equals twenty coins.
  await until(S(18)); beat = 18;
  await note('Ordering: 20 coins/week', blue);

  // The weekly purchase cost is five hundred coins.
  await until(S(19)); beat = 19;
  await note('Purchases: 500 coins/week', green);

  // Five hundred plus twenty equals five hundred twenty.
  await until(S(20)); beat = 20;
  await clear(); await formula('Purchases + ordering', '500 + 20 = 520', blue);

  // Add the other twenty, and we get five hundred forty coins per week.
  await until(S(21)); beat = 21;
  await formula('Weekly total at 40 filters', '520 + 20 = 540 coins', amber);

  // Now let us check the lower price.
  await until(S(22)); beat = 22;
  await formula('Test the discount', 'Best allowed order', green);

  // Our best order size from the cost formula is still forty.
  await until(S(23)); beat = 23;
  await formula('Cost formula alone', 'Q = 40 filters', blue);

  // The ordering and holding costs have not changed.
  await until(S(24)); beat = 24;
  await pulse('formula', blue, 2);

  // But forty filters do not qualify for the discount.
  await until(S(25)); beat = 25;
  await formula('Discount eligibility', '40 does not qualify', orange);

  // We need at least sixty filters in each order.
  await until(S(26)); beat = 26;
  await formula('Discount eligibility', 'At least 60 filters', green);

  // Look at the total cost curve beyond forty.
  await until(S(27)); beat = 27;
  await clear(); await priceGraph(); await note('Blue · Normal price     Green · Discount', ink);

  // The ordering and holding costs combined increase as the order size grows beyond forty.
  await until(S(28)); beat = 28;
  await put('normal', [dot(prices.point(40, 540), blue)]); await pulse('prices', green, 41);

  // So the best order size within the lower price level is sixty.
  await until(S(29)); beat = 29;
  await put('discount', [dot(prices.point(60, cost(60, 490)), amber)]); await note('Best eligible lot: 60 filters', green);

  // Your turn. Calculate the average stock when we order sixty filters.
  await until(S(30)); beat = 30;
  await clear(); await cycle(60, 0.6, true);

  // ⏸ Your turn: divide sixty by two.
  await until(S(31)); beat = 31;
  await turn('Average stock?', '60 ÷ 2 = ?');

  // Let us check together. The answer is thirty filters.
  await until(S(32)); beat = 32;
  await remove('turn'); await average(60, 0.6, '30'); await note('Average stock: 30 filters', orange);

  // The weekly holding cost is therefore thirty coins.
  await until(S(33)); beat = 33;
  await note('Holding: 30 coins/week', orange);

  // The weekly ordering cost is eight hundred divided by sixty.
  await until(S(34)); beat = 34;
  await note('Ordering: 800 ÷ 60', blue);

  // That is about thirteen point three three coins.
  await until(S(35)); beat = 35;
  await note('Ordering: about 13.33 coins/week', blue);

  // The weekly purchase cost at the lower price is four hundred ninety coins.
  await until(S(36)); beat = 36;
  await note('Purchases: 490 coins/week', green);

  // Four hundred ninety plus thirty equals five hundred twenty.
  await until(S(37)); beat = 37;
  await clear(); await formula('Purchases + holding', '490 + 30 = 520', green);

  // Add thirteen point three three.
  await until(S(38)); beat = 38;
  await formula('Add ordering', '520 + 13.33', blue);

  // The total is about five hundred thirty-three point three three coins per week.
  await until(S(39)); beat = 39;
  await formula('Weekly total at 60 filters', '≈ 533.33 coins', amber);

  // Which order is cheaper?
  await until(S(40)); beat = 40;
  await clear(); await priceGraph(); await note('40 filters: 540     60 filters: 533.33', ink);

  // The order of sixty filters is cheaper than the order of forty.
  await until(S(41)); beat = 41;
  await put('winner', [dot(prices.point(60, cost(60, 490)), amber, true, 0.12)]);

  // It saves about six point six seven coins each week.
  await until(S(42)); beat = 42;
  await note('Weekly saving: about 6.67 coins', amber);

  // So we choose sixty filters per order.
  await until(S(43)); beat = 43;
  await note('Choose 60 filters per order', green);

  // Remember the rule: find the best allowed order size at each price level.
  await until(S(44)); beat = 44;
  await pulse('winner', green);

  // Then compare the full costs, including purchases.
  await until(S(45)); beat = 45;
  await pulse('note');

  // Next, we ask what happens when the shop allows customers to wait.
  await until(S(46)); beat = 46;
  await pulse('prices', green, 36);

  await until(Math.max(S(beat), E(beat) - 0.35));
  await clear();
}
