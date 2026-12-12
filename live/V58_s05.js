// STEP 05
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

  function arrow(a, b, color) {
    const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
    return [line(a, b, color, 4), ...[-0.5, 0.5].map(offset =>
      line(b, pos(b[0] - 0.22 * Math.cos(angle + offset),
                  b[1] - 0.22 * Math.sin(angle + offset)), color, 4))];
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

  function shop(name, product, color, empty = false) {
    const cy = middle + (P ? 1.85 : 0.96);
    const w = P ? 5.8 : 7.5;
    const h = P ? 3.7 : 2.64;
    const shelf = cy - h * 0.22;
    const parts = [
      rect(w, h, 0, cy, color, '#152344'),
      rect(w + 0.36, 0.46, 0, cy + h * 0.32, color, color, 0.22),
      text(name, 28, ink, 0, cy + h * 0.32, w - 0.6),
      rect(w * 0.63, h * 0.44, -w * 0.1, cy - h * 0.09, grid, C.bg),
      line(pos(-w * 0.41, shelf), pos(w * 0.21, shelf), muted, 3),
      rect(w * 0.16, h * 0.47, w * 0.34, cy - h * 0.17, grid, card),
      dot(pos(w * 0.30, cy - h * 0.17), amber, true, 0.045)
    ];
    if (empty) return parts;
    for (let k = 0; k < 5; k++) {
      const x = (k - 2.65) * w * 0.112;
      parts.push(rect(w * 0.085, h * 0.23, x, shelf + h * 0.12, color, color, 0.16));
      if (product === 'filters') {
        for (let j = 1; j <= 3; j++) {
          const xx = x + (j - 2) * w * 0.017;
          parts.push(line(pos(xx, shelf + h * 0.055), pos(xx, shelf + h * 0.19), color, 1.4));
        }
      } else {
        parts.push(line(pos(x - 0.12, shelf + h * 0.06), pos(x - 0.12, shelf + h * 0.19), color, 2),
          line(pos(x - 0.06, shelf + h * 0.15), pos(x + 0.13, shelf + h * 0.15), color, 1.5));
      }
    }
    return parts;
  }

  async function shopTag(index, label, color) {
    const columns = P ? 2 : 3;
    const w = P ? 3.3 : 3.65;
    const x = (index % columns - (columns - 1) / 2) * (w + 0.20);
    const y = (P ? -1.1 : -0.85) - Math.floor(index / columns) * (P ? 0.74 : 0.65);
    await put('tag' + index, tag(label, x, y, w, color, 0.57));
  }


  let stock;
  async function cycle(peak, backlog, active, end, item, split = false) {
    stock = inventory({ end, peak, low: backlog ? -backlog * 1.34 : 0, split, item });
    const p = stock.point;
    await put('axes', [...stock.axes, ...stock.xt(0), ...stock.yt(0)]);
    await put('positive', [
      region([p(0, 0), p(0, peak), p(active, 0)], blue),
      ...stock.segments([[0, peak], [active, 0]], blue), ...stock.yt(peak)
    ]);
  }
  async function waiting(active, end, backlog) {
    const p = stock.point;
    await put('negative', [
      region([p(active, 0), p(end, -backlog), p(end, 0)], orange),
      ...stock.segments([[active, 0], [end, -backlog]], orange), ...stock.yt(-backlog, '−' + backlog)
    ]);
  }
  async function delivery(end, backlog, peak) {
    await put('delivery', arrow(stock.point(end, -backlog), stock.point(end, peak), amber), true);
  }
  function customer() {
    const x = P ? -3.33 : -4.72;
    const y = middle + (P ? 2 : 0.7);
    return [
      dot(pos(x, y), violet, false, 0.12),
      rect(0.46, 0.46, x, y - 0.4, violet),
      line(pos(x - 0.11, y - 0.6), pos(x - 0.17, y - 0.8), violet, 3),
      line(pos(x + 0.11, y - 0.6), pos(x + 0.17, y - 0.8), violet, 3)
    ];
  }

  // Until now, we have tried to keep enough filters for every customer.
  await until(S(0)); beat = 0;
  await put('shop', shop('FILTER SHOP', 'filters', cyan, true));

  // But some customers may agree to wait for their filters.
  await until(S(1)); beat = 1;
  await put('customer', customer());

  // Imagine that a customer orders a filter when our stock is empty.
  await until(S(2)); beat = 2;
  await note('The shelf is empty', muted);

  // The shop records the order and promises to deliver it later.
  await until(S(3)); beat = 3;
  await shopTag(0, 'Ticket: filter reserved', violet);

  // An order waiting to be filled is called a backorder.
  await until(S(4)); beat = 4;
  await note('Backorder: an order waiting to be filled', orange);

  // A backorder is not a lost sale.
  await until(S(5)); beat = 5;
  await pulse('tag0', violet, 1);

  // The customer still expects to receive the filter.
  await until(S(6)); beat = 6;
  await pulse('customer', violet);

  // But making customers wait has a cost.
  await until(S(7)); beat = 7;
  await pulse('note', orange);

  // Our shop pays two coins per waiting filter per week.
  await until(S(8)); beat = 8;
  await shopTag(1, 'Waiting cost: 2 coins / filter / week', orange);

  // Let us return to orders of forty filters at the normal purchase price.
  await until(S(9)); beat = 9;
  await shopTag(2, 'Delivery: 40 filters at normal price', blue);

  // We still have demand of one hundred filters per week.
  await until(S(10)); beat = 10;
  await shopTag(3, 'Demand: 100 filters / week', cyan);

  // Suppose we allow ten filters to be on backorder before the next delivery.
  await until(S(11)); beat = 11;
  await shopTag(4, 'Up to 10 waiting orders', orange);

  // Look at the stock graph.
  await until(S(12)); beat = 12;
  await clear(); await cycle(30, 10, 0.3, 0.4, 'filters');

  // This time, the line continues below zero when the stock becomes empty.
  await until(S(13)); beat = 13;
  await waiting(0.3, 0.4, 10);

  // The negative part does not represent physical filters.
  await until(S(14)); beat = 14;
  await pulse('axes', cyan, 0);

  // It represents orders from customers who are waiting.
  await until(S(15)); beat = 15;
  await note('Below zero · Waiting orders', orange);

  // When the forty new filters arrive, we first serve those ten waiting orders.
  await until(S(16)); beat = 16;
  await delivery(0.4, 10, 30); await note('40 filters arrive · Fill 10 waiting orders first', amber);

  // Forty minus ten equals thirty.
  await until(S(17)); beat = 17;
  await note('40 − 10 = 30', amber);

  // So thirty filters remain in stock after the delivery.
  await until(S(18)); beat = 18;
  await note('30 filters go into stock', blue);

  // Customers take those thirty filters at a rate of one hundred per week.
  await until(S(19)); beat = 19;
  await note('Demand: 100 filters/week', cyan);

  // Thirty divided by one hundred equals zero point three weeks.
  await until(S(20)); beat = 20;
  await put('active', stock.xt(0.3)); await note('30 ÷ 100 = 0.3 weeks', blue);

  // For zero point three weeks, the shop has filters available.
  await until(S(21)); beat = 21;
  await pulse('positive', blue, 1);

  // Then ten more filters are requested while the stock is empty.
  await until(S(22)); beat = 22;
  await pulse('negative', orange, 1);

  // Ten divided by one hundred equals zero point one weeks.
  await until(S(23)); beat = 23;
  await note('10 ÷ 100 = 0.1 weeks of waiting', orange);

  // The customers accumulate ten backorders during that time.
  await until(S(24)); beat = 24;
  await pulse('negative', orange, 1);

  // Now add the two periods.
  await until(S(25)); beat = 25;
  await pulse('axes', cyan, 0);

  // Zero point three plus zero point one equals zero point four weeks.
  await until(S(26)); beat = 26;
  await put('end', stock.xt(0.4)); await note('0.3 + 0.1 = 0.4 weeks', amber);

  // That is the length of one complete order cycle.
  await until(S(27)); beat = 27;
  await pulse('end', cyan, 1);

  // We need the average number of backorders over this entire cycle.
  await until(S(28)); beat = 28;
  await note('Average backlog over the full cycle', orange);

  // Look at the orange triangle below the zero line.
  await until(S(29)); beat = 29;
  await pulse('negative', orange, 0);

  // Its largest backlog is ten filters.
  await until(S(30)); beat = 30;
  await pulse('negative', orange, 3);

  // During the waiting period, the average backlog is ten divided by two.
  await until(S(31)); beat = 31;
  await note('Waiting period average: 10 ÷ 2', orange);

  // That equals five waiting filters.
  await until(S(32)); beat = 32;
  await note('Average while waiting: 5 filters', orange);

  // But customers are waiting during only one quarter of the complete cycle.
  await until(S(33)); beat = 33;
  await pulse('negative', orange, 1);

  // Zero point one divided by zero point four equals zero point two five.
  await until(S(34)); beat = 34;
  await note('Share of cycle waiting: 0.1 ÷ 0.4 = 0.25', orange);

  // So we multiply five by zero point two five.
  await until(S(35)); beat = 35;
  await note('Full-cycle average: 5 × 0.25', orange);

  // The result is one point two five waiting filters on average.
  await until(S(36)); beat = 36;
  await note('Average backlog: 1.25 filters over the cycle', orange);

  // Each waiting filter costs two coins per week.
  await until(S(37)); beat = 37;
  await note('Waiting cost: 2 coins / filter / week', orange);

  // One point two five times two equals two point five coins per week.
  await until(S(38)); beat = 38;
  await note('Weekly backorder cost: 1.25 × 2 = 2.50 coins', orange);

  // Careful: five is the average backlog during the waiting period only.
  await until(S(39)); beat = 39;
  await note('Waiting period only: average 5 filters', orange);

  // One point two five is the average over the complete cycle.
  await until(S(40)); beat = 40;
  await note('Full cycle: average 1.25 waiting filters', orange);

  // That is the amount we use to calculate weekly backorder costs.
  await until(S(41)); beat = 41;
  await pulse('note', orange, 1);

  // We also need the average stock above zero.
  await until(S(42)); beat = 42;
  await pulse('positive', blue, 0);

  // The average during the positive-stock period is thirty divided by two, or fifteen.
  await until(S(43)); beat = 43;
  await note('With stock: 30 ÷ 2 = 15 filters', blue);

  // That period covers three quarters of the complete cycle.
  await until(S(44)); beat = 44;
  await note('Stock is available for ¾ of the cycle', blue);

  // Fifteen times zero point seven five equals eleven point two five.
  await until(S(45)); beat = 45;
  await note('Full-cycle stock average: 15 × 0.75 = 11.25', blue);

  // So the weekly holding cost is eleven point two five coins.
  await until(S(46)); beat = 46;
  await note('Weekly holding cost: 11.25 coins', blue);

  // The weekly ordering cost remains twenty coins.
  await until(S(47)); beat = 47;
  await note('Weekly ordering cost: 20 coins', cyan);

  // Eleven point two five plus two point five equals thirteen point seven five.
  await until(S(48)); beat = 48;
  await clear(); await formula('Holding + waiting', '11.25 + 2.50 = 13.75', amber);

  // Add twenty, and the combined weekly cost is thirty-three point seven five coins.
  await until(S(49)); beat = 49;
  await formula('Add ordering', '13.75 + 20 = 33.75', amber);

  // The purchase cost remains five hundred coins per week.
  await until(S(50)); beat = 50;
  await formula('Weekly purchases', '500 coins', green);

  // So the full weekly cost is five hundred thirty-three point seven five coins.
  await until(S(51)); beat = 51;
  await formula('Full weekly cost', '500 + 33.75 = 533.75', amber);

  // This example shows how backorders can reduce holding costs but introduce waiting costs.
  await until(S(52)); beat = 52;
  await clear(); await cycle(30, 10, 0.3, 0.4, 'filters'); await waiting(0.3, 0.4, 10);

  // It does not prove that ten backorders is the best choice.
  await until(S(53)); beat = 53;
  await pulse('negative', orange, 1);

  // Remember: always calculate both averages over the complete cycle.
  await until(S(54)); beat = 54;
  await note('Average stock and backlog over the full cycle', amber);

  // Now let us apply the same idea in another shop.
  await until(S(55)); beat = 55;
  await pulse('note', amber, 0);

  await until(Math.max(S(beat), E(beat) - 0.35));
  await clear();
}
