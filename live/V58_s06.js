// STEP 06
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
  async function app() {
    const h = (top - bottom) * 0.76;
    const w = width * 0.86;
    const labels = ['Replenishment', 'Quantity discount', 'Backorder cost'];
    await put('app', [
      rect(w, h, 0, middle, cyan),
      text('Inventory practice', 33, cyan, 0, middle + h * 0.32, w - 0.4),
      ...labels.flatMap((label, i) => {
        const y = middle + (0.15 - 0.18 * i) * h;
        return [
          text(label, 24, ink, -w * 0.22, y, w * 0.42),
          line(pos(w * 0.055, y), pos(w * 0.40, y), grid, 4),
          dot(pos(w * (0.13 + 0.095 * i), y), i === 2 ? orange : cyan, true, 0.11)
        ];
      })
    ]);
  }

  // Look at this stationery shop that sells notebooks.
  await until(S(0)); beat = 0;
  await put('shop', shop('STATIONERY SHOP', 'notebooks', violet));

  // Its customers need eighty notebooks every week.
  await until(S(1)); beat = 1;
  await shopTag(0, 'Demand: 80 notebooks / week', cyan);

  // The shop orders forty notebooks each time.
  await until(S(2)); beat = 2;
  await shopTag(1, 'Order: 40 notebooks', blue);

  // Each notebook costs three coins to purchase.
  await until(S(3)); beat = 3;
  await shopTag(2, 'Purchase: 3 coins / notebook', green);

  // Placing an order costs four coins.
  await until(S(4)); beat = 4;
  await shopTag(3, 'Order fee: 4 coins', blue);

  // Holding one notebook costs one coin per week.
  await until(S(5)); beat = 5;
  await shopTag(4, 'Holding: 1 coin / notebook / week', cyan);

  // Keeping one notebook on backorder costs three coins per week.
  await until(S(6)); beat = 6;
  await shopTag(5, 'Waiting: 3 coins / notebook / week', orange);

  // The supplier delivers the entire order together.
  await until(S(7)); beat = 7;
  await put('crate', crate(violet)); await note('Supplier delivers the entire order', violet);

  // We want to compare costs with and without backorders.
  await until(S(8)); beat = 8;
  await note('Compare costs with and without waiting', amber);

  // First, imagine that the shop never makes customers wait.
  await until(S(9)); beat = 9;
  await clear(); await put('axes', inventory({ end: 0.5, peak: 40, item: 'notebooks' }).axes);

  // The largest stock is forty notebooks.
  await until(S(10)); beat = 10;
  await cycle(40, 0, 0.5, 0.5, 'notebooks');

  // Forty divided by two gives an average stock of twenty notebooks.
  await until(S(11)); beat = 11;
  await note('Average stock: 40 ÷ 2 = 20 notebooks', blue);

  // So the weekly holding cost is twenty coins.
  await until(S(12)); beat = 12;
  await note('Weekly holding: 20 coins', blue);

  // We need eighty divided by forty orders per week.
  await until(S(13)); beat = 13;
  await note('Order frequency: 80 ÷ 40', cyan);

  // That equals two orders per week.
  await until(S(14)); beat = 14;
  await note('2 orders/week', cyan);

  // Two times four equals eight coins in weekly ordering costs.
  await until(S(15)); beat = 15;
  await note('Weekly ordering: 2 × 4 = 8 coins', blue);

  // Eighty times three equals two hundred forty coins in weekly purchase costs.
  await until(S(16)); beat = 16;
  await note('Weekly purchases: 80 × 3 = 240 coins', green);

  // Two hundred forty plus eight equals two hundred forty-eight.
  await until(S(17)); beat = 17;
  await note('240 + 8 = 248 coins/week', amber);

  // Add twenty, and the full weekly cost is two hundred sixty-eight coins.
  await until(S(18)); beat = 18;
  await note('Without backorders: 248 + 20 = 268 coins/week', amber);

  // Now suppose the shop allows eight notebooks to be on backorder.
  await until(S(19)); beat = 19;
  await clear(); await put('shop', shop('STATIONERY SHOP', 'notebooks', violet, true)); await shopTag(0, '8 orders can wait', orange);

  // When forty notebooks arrive, eight go to waiting customers.
  await until(S(20)); beat = 20;
  await shopTag(1, 'Delivery: 40 notebooks · 8 reserved', blue);

  // Forty minus eight leaves thirty-two notebooks in stock.
  await until(S(21)); beat = 21;
  await clear(); await cycle(32, 8, 0.4, 0.5, 'notebooks', true); await note('40 − 8 = 32 notebooks in stock', blue);

  // Thirty-two divided by eighty equals zero point four weeks with stock.
  await until(S(22)); beat = 22;
  await put('active', stock.xt(0.4)); await note('32 ÷ 80 = 0.4 weeks with stock', blue);

  // Eight divided by eighty equals zero point one weeks with backorders.
  await until(S(23)); beat = 23;
  await waiting(0.4, 0.5, 8); await note('8 ÷ 80 = 0.1 weeks with backorders', orange);

  // The complete cycle lasts zero point five weeks.
  await until(S(24)); beat = 24;
  await put('end', stock.xt(0.5)); await note('0.5 weeks per cycle', cyan);

  // Your turn. What fraction of the cycle contains backorders?
  await until(S(25)); beat = 25;
  await remove('note'); await pulse('negative', orange, 1);

  // ⏸ Your turn: divide zero point one by zero point five.
  await until(S(26)); beat = 26;
  await turn('Fraction of the cycle waiting?', '0.1 ÷ 0.5 = ?');

  // The answer is zero point two, or twenty percent.
  await until(S(27)); beat = 27;
  await remove('turn'); await note('0.1 ÷ 0.5 = 0.2 = 20%', orange);

  // Now divide the largest backlog, eight, by two.
  await until(S(28)); beat = 28;
  await note('Average while waiting: 8 ÷ 2', orange);

  // That gives four waiting notebooks during the waiting period, on average.
  await until(S(29)); beat = 29;
  await note('Average while waiting: 4 notebooks', orange);

  // Four times zero point two equals zero point eight.
  await until(S(30)); beat = 30;
  await note('4 × 0.2 = 0.8', orange);

  // Our average backlog over the complete cycle is zero point eight notebooks.
  await until(S(31)); beat = 31;
  await note('Full-cycle backlog average: 0.8 notebooks', orange);

  // Multiply zero point eight by the waiting cost of three coins.
  await until(S(32)); beat = 32;
  await note('Backorder cost: 0.8 × 3', orange);

  // The weekly backorder cost is two point four coins.
  await until(S(33)); beat = 33;
  await note('Weekly backorder cost: 2.40 coins', orange);

  // Now look at the positive stock triangle.
  await until(S(34)); beat = 34;
  await pulse('positive', blue, 0);

  // Thirty-two divided by two equals sixteen.
  await until(S(35)); beat = 35;
  await note('Average while in stock: 32 ÷ 2 = 16', blue);

  // The positive-stock period covers zero point four divided by zero point five of the cycle.
  await until(S(36)); beat = 36;
  await note('Share of cycle in stock: 0.4 ÷ 0.5', blue);

  // That equals zero point eight.
  await until(S(37)); beat = 37;
  await note('0.4 ÷ 0.5 = 0.8', blue);

  // Sixteen times zero point eight equals twelve point eight notebooks.
  await until(S(38)); beat = 38;
  await note('Average stock over the full cycle: 16 × 0.8 = 12.8', blue);

  // So the weekly holding cost is twelve point eight coins.
  await until(S(39)); beat = 39;
  await note('Weekly holding: 12.80 coins', blue);

  // Our purchase cost and ordering cost remain unchanged.
  await until(S(40)); beat = 40;
  await clear(); await formula('Purchases and ordering', '240 + 8', green);

  // Two hundred forty plus eight equals two hundred forty-eight.
  await until(S(41)); beat = 41;
  await formula('Purchases and ordering', '240 + 8 = 248', green);

  // Add twelve point eight, and we get two hundred sixty point eight.
  await until(S(42)); beat = 42;
  await formula('Add holding', '248 + 12.80 = 260.80', blue);

  // Add two point four for backorders.
  await until(S(43)); beat = 43;
  await formula('Add backorder cost', '260.80 + 2.40', orange);

  // The full weekly cost becomes two hundred sixty-three point two coins.
  await until(S(44)); beat = 44;
  await formula('Weekly total with backorders', '263.20 coins', amber);

  // This is four point eight coins less than the cost without backorders.
  await until(S(45)); beat = 45;
  await formula('Weekly saving', '268 − 263.20 = 4.80 coins', green);

  // But the shop must also consider whether customers really accept the wait.
  await until(S(46)); beat = 46;
  await clear(); await put('shop', shop('STATIONERY SHOP', 'notebooks', violet, true));

  // A cheaper plan is useful only if its assumptions are realistic.
  await until(S(47)); beat = 47;
  await note('Will customers accept the wait?', amber);

  // Now let us remember the three main ideas from this lesson.
  await until(S(48)); beat = 48;
  await pulse('note', amber, 1);

  // With gradual production, demand removes some products during production.
  await until(S(49)); beat = 49;
  await clear(); const production = inventory({ end: 0.6, peak: 30 }); await put('axes', production.axes); await put('production', production.segments([[0, 0], [0.3, 30], [0.6, 0]], blue), true);

  // This reduces the largest stock and the average stock.
  await until(S(50)); beat = 50;
  await note('Gradual production lowers peak and average stock', blue);

  // With quantity discounts, we compare the best allowed orders using their full weekly costs.
  await until(S(51)); beat = 51;
  await clear(); const discount = chart([20, 90], [530, 552], 'Order size (filters / order)', 'Weekly cost (coins / week)'); await put('axes', [...discount.axes, ...discount.xt(60)]); await put('prices', [...discount.curve(20, 60, q => 500 + 800 / q + q / 2, blue), ...discount.curve(60, 90, q => 490 + 800 / q + q / 2, green)]); await note('Compare the full cost at each eligible price', green);

  // With backorders, we calculate both physical stock and waiting orders over the complete cycle.
  await until(S(52)); beat = 52;
  await clear(); await cycle(32, 8, 0.4, 0.5, 'notebooks'); await waiting(0.4, 0.5, 8); await note('Average stock and backlog over the whole cycle', amber);

  // In every case, the stock picture helps us build the correct cost formula.
  await until(S(53)); beat = 53;
  await pulse('positive', blue, 0);

  // Try changing how quickly products arrive.
  await until(S(54)); beat = 54;
  await clear(); await app();

  // Then try changing the discount and the cost of making customers wait.
  await until(S(55)); beat = 55;
  await pulse('app', green, 7);

  // Watch how the stock areas and weekly costs change.
  await until(S(56)); beat = 56;
  await note('Compare stock areas and weekly costs', cyan);

  // To practise this yourself, open the application with the link in the description.
  await until(S(57)); beat = 57;
  await pulse('app', cyan, 1);

  await until(Math.max(S(beat), E(beat) - 0.35));
  await clear();
}
