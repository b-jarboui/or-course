// STEP 03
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

  function crate(color) {
    const x = P ? 0 : 4.95;
    const y = P ? -0.53 : middle + 0.22;
    const h = P ? 0.41 : 0.72;
    return [
      rect(1.12, h, x, y, color, color, 0.18),
      line(pos(x - 0.47, y + h * 0.17), pos(x + 0.47, y + h * 0.17), color, 2),
      line(pos(x - 0.47, y - h * 0.16), pos(x + 0.47, y - h * 0.16), color, 2)
    ];
  }


  const prices = chart([0, 85], [4.8, 5.08], 'Order size (filters / order)', 'Unit price (coins / filter)');
  async function order(size, price) {
    const color = price === '4.90' ? green : blue;
    const w = P ? 6.6 : 8.4;
    const h = (top - bottom) * 0.76;
    const parts = [
      rect(w, h, 0, middle, color),
      text('Delivery: ' + size + ' filters', 37, color, 0, middle + h * 0.32, w - 0.5)
    ];
    for (let k = 0; k < 4; k++) {
      const x = (k - 1.5) * (w - 0.5) / 4;
      const y = middle + 0.18;
      parts.push(rect(0.86, 0.72, x, y, color, color, 0.12));
      for (const dx of [-0.22, 0, 0.22]) {
        parts.push(line(pos(x + dx, y - 0.24), pos(x + dx, y + 0.24), color, 2));
      }
      if (price) {
        parts.push(...tag(price, x, middle - 0.72, (w - 1) / 4, color, 0.55));
      }
    }
    await put('order', parts);
  }

  // Now imagine that our filter shop buys its filters from a supplier.
  await until(S(0)); beat = 0;
  await put('shop', shop('FILTER SHOP', 'filters', cyan));

  // The shop still sells one hundred filters every week.
  await until(S(1)); beat = 1;
  await shopTag(0, 'Demand: 100 filters / week', cyan);

  // The cost of placing an order is eight coins.
  await until(S(2)); beat = 2;
  await shopTag(1, 'Order fee: 8 coins', blue);

  // Holding one filter still costs one coin per week.
  await until(S(3)); beat = 3;
  await shopTag(2, 'Storage: 1 coin / filter / week', orange);

  // But now the whole order arrives together.
  await until(S(4)); beat = 4;
  await put('crate', crate(violet)); await shopTag(3, 'Supplier delivers the whole order', violet);

  // Look at the supplier's price tag.
  await until(S(5)); beat = 5;
  await shopTag(4, 'Supplier price', amber);

  // The normal price is five coins per filter.
  await until(S(6)); beat = 6;
  await shopTag(4, 'Standard: 5 coins / filter', blue);

  // The supplier also offers a lower price for large orders.
  await until(S(7)); beat = 7;
  await shopTag(5, 'Bulk price', green);

  // If the shop buys at least sixty filters, each filter costs four point nine coins.
  await until(S(8)); beat = 8;
  await shopTag(5, '60+ filters: 4.90 coins each', green);

  // A lower price for a larger order is called a quantity discount.
  await until(S(9)); beat = 9;
  await note('Quantity discount', green);

  // Why might a quantity discount change our best order size?
  await until(S(10)); beat = 10;
  await clear(); await put('axes', [...prices.axes, ...prices.xt(60), ...prices.yt(5, '5.00'), ...prices.yt(4.9, '4.90')]);

  // Because a larger order can increase holding costs but reduce purchase costs.
  await until(S(11)); beat = 11;
  await put('prices', [...prices.segments([[0, 5], [60, 5]], blue), ...prices.segments([[60, 4.9], [85, 4.9]], green), dot(prices.point(60, 5), blue, false), dot(prices.point(60, 4.9), green)]);

  // We must compare both effects.
  await until(S(12)); beat = 12;
  await note('Compare purchase savings with extra holding cost', amber);

  // Look at an order of fifty-nine filters.
  await until(S(13)); beat = 13;
  await clear(); await order(59);

  // Every filter costs five coins.
  await until(S(14)); beat = 14;
  await order(59, '5.00');

  // Now increase the order by one filter.
  await until(S(15)); beat = 15;
  await pulse('order', amber, 1);

  // The order reaches sixty filters.
  await until(S(16)); beat = 16;
  await order(60);

  // Every filter now costs four point nine coins.
  await until(S(17)); beat = 17;
  await order(60, '4.90');

  // Careful: the lower price applies to all sixty filters.
  await until(S(18)); beat = 18;
  await note('4.90 coins for every filter in the order', green);

  // It does not apply only to the last filter.
  await until(S(19)); beat = 19;
  await pulse('order', green, 1);

  // We call this an all-units discount.
  await until(S(20)); beat = 20;
  await note('All-units discount', green);

  // Let us calculate the weekly purchase cost at the normal price.
  await until(S(21)); beat = 21;
  await clear(); await formula('Standard price', 'Weekly purchase cost', blue);

  // The shop needs one hundred filters per week.
  await until(S(22)); beat = 22;
  await formula('Weekly demand', '100 filters', cyan);

  // One hundred times five equals five hundred coins per week.
  await until(S(23)); beat = 23;
  await formula('Standard price', '100 × 5 = 500 coins/week', blue);

  // Now let us calculate the weekly purchase cost at the lower price.
  await until(S(24)); beat = 24;
  await formula('Discount price', 'Weekly purchase cost', green);

  // One hundred times four point nine equals four hundred ninety coins.
  await until(S(25)); beat = 25;
  await formula('Discount price', '100 × 4.90 = 490 coins/week', green);

  // Five hundred minus four hundred ninety equals ten coins.
  await until(S(26)); beat = 26;
  await formula('Purchase saving', '500 − 490 = 10', amber);

  // So the discount saves ten coins in purchase costs every week.
  await until(S(27)); beat = 27;
  await formula('Purchase saving', '10 coins/week', amber);

  // Notice that we multiply the price by weekly demand.
  await until(S(28)); beat = 28;
  await formula('Weekly purchase cost', 'Weekly demand × unit price', cyan);

  // We do not multiply it by the order size when calculating weekly purchase costs.
  await until(S(29)); beat = 29;
  await pulse('formula', cyan, 2);

  // Why? Because the shop buys an average of one hundred filters every week.
  await until(S(30)); beat = 30;
  await formula('Weekly demand', '100 filters / week', cyan);

  // The order size only changes how often we place an order.
  await until(S(31)); beat = 31;
  await formula('Order size', 'Sets the order frequency', violet);

  // Now we have three costs to consider.
  await until(S(32)); beat = 32;
  await formula('Full weekly cost', 'Three costs', amber);

  // The first is the purchase cost.
  await until(S(33)); beat = 33;
  await formula('Full weekly cost', 'Purchase', green);

  // The second is the ordering cost.
  await until(S(34)); beat = 34;
  await formula('Full weekly cost', 'Purchase + ordering', blue);

  // The third is the holding cost.
  await until(S(35)); beat = 35;
  await formula('Full weekly cost', 'Purchase + ordering + holding', orange);

  // Remember: we cannot ignore purchase costs when the unit price changes.
  await until(S(36)); beat = 36;
  await pulse('formula', green, 2);

  // A larger order may cost less overall, even when it increases average stock.
  await until(S(37)); beat = 37;
  await pulse('formula', amber, 2);

  // Next, we will compare the full weekly costs of two order sizes.
  await until(S(38)); beat = 38;
  await pulse('formula', amber, 0);

  await until(Math.max(S(beat), E(beat) - 0.35));
  await clear();
}
