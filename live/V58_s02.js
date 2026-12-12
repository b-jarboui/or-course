// STEP 02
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


  let stock;
  async function triangle() {
    stock = inventory({ end: 0.6, peak: 30 });
    await put('axes', [...stock.axes, ...stock.xt(0), ...stock.yt(0)]);
  }
  async function average(label) {
    await put('average', [dashed(stock.point(0, 15), stock.point(0.52, 15), amber),
      text(label, 22, amber, stock.point(0.55, 15)[0] - 0.3, stock.point(0.55, 15)[1] + 0.22, 1.75)]);
  }
  const costs = chart([20, 116], [0, 60], 'Production lot Q (filters / run)', 'Weekly cost (coins / week)');
  const setup = q => 800 / q;
  const holding = q => q / 4;
  const total = q => setup(q) + holding(q);
  const q = Math.sqrt(3200);

  // Now we want to find the least expensive production lot.
  await until(S(0)); beat = 0;
  await formula('Production lot', 'Choose the lowest weekly cost');

  // Why does the lot size matter?
  await until(S(1)); beat = 1;
  await pulse('formula');

  // A large lot means fewer production runs, but more filters in stock.
  await until(S(2)); beat = 2;
  await formula('Larger lots', 'Fewer setups · more stock', blue);

  // A small lot means less stock, but more production runs.
  await until(S(3)); beat = 3;
  await formula('Smaller lots', 'Less stock · more setups', orange);

  // We need to find a good balance between these two costs.
  await until(S(4)); beat = 4;
  await formula('Weekly cost', 'Setup + holding', amber);

  // Look again at our stock triangle.
  await until(S(5)); beat = 5;
  await clear(); await triangle();

  // With sixty filters produced, the largest stock is thirty.
  await until(S(6)); beat = 6;
  await put('peak', [...stock.yt(30), dot(stock.point(0.3, 30), amber)]); await note('Lot: 60 filters', cyan);

  // The stock rises from zero to thirty, then returns to zero.
  await until(S(7)); beat = 7;
  await put('stock', [region([stock.point(0, 0), stock.point(0.3, 30), stock.point(0.6, 0)], blue), ...stock.segments([[0, 0], [0.3, 30], [0.6, 0]], blue)]);

  // So the average stock is halfway between these two amounts.
  await until(S(8)); beat = 8;
  await average('Average');

  // Zero plus thirty equals thirty.
  await until(S(9)); beat = 9;
  await note('0 + 30 = 30', amber);

  // Thirty divided by two equals fifteen.
  await until(S(10)); beat = 10;
  await average('15'); await note('30 ÷ 2 = 15 filters', amber);

  // On average, we keep fifteen filters in stock.
  await until(S(11)); beat = 11;
  await pulse('average', amber, 1);

  // Now let us call the production lot Q.
  await until(S(12)); beat = 12;
  await note('Q = production lot', cyan);

  // Q is the number of filters produced each time.
  await until(S(13)); beat = 13;
  await pulse('note');

  // Our demand rate is half of our production rate.
  await until(S(14)); beat = 14;
  await note('Demand is half the production rate', cyan);

  // So the largest stock is Q divided by two.
  await until(S(15)); beat = 15;
  await put('peak', [...stock.yt(30, 'Q/2'), dot(stock.point(0.3, 30), amber)]);

  // The average stock is half of that largest stock.
  await until(S(16)); beat = 16;
  await pulse('average');

  // That gives Q divided by four.
  await until(S(17)); beat = 17;
  await average('Q/4'); await note('Average stock = Q/4', amber);

  // Holding one filter costs one coin per week.
  await until(S(18)); beat = 18;
  await note('Holding rate: 1 coin / filter / week', orange);

  // So our weekly holding cost is Q divided by four.
  await until(S(19)); beat = 19;
  await note('Weekly holding cost = Q/4', orange);

  // Now look at the cost of starting production.
  await until(S(20)); beat = 20;
  await clear(); await formula('Starting production', 'Weekly setup cost', blue);

  // We need one hundred filters every week.
  await until(S(21)); beat = 21;
  await formula('Weekly demand', '100 filters / week', blue);

  // We produce Q filters each time.
  await until(S(22)); beat = 22;
  await formula('Production lot', 'Q filters / run', cyan);

  // So the average number of production runs per week is one hundred divided by Q.
  await until(S(23)); beat = 23;
  await formula('Run frequency', '100 ÷ Q', blue);

  // Each run costs eight coins to start.
  await until(S(24)); beat = 24;
  await formula('Cost per setup', '8 coins / run', blue);

  // Eight times one hundred equals eight hundred.
  await until(S(25)); beat = 25;
  await formula('Setup cost numerator', '8 × 100 = 800', blue);

  // Our weekly setup cost is eight hundred divided by Q.
  await until(S(26)); beat = 26;
  await formula('Weekly setup cost', '800/Q', blue);

  // We now add the two weekly costs.
  await until(S(27)); beat = 27;
  await formula('Combine the costs', 'Setup + holding', amber);

  // The result is eight hundred divided by Q, plus Q divided by four.
  await until(S(28)); beat = 28;
  await formula('Weekly cost', '800/Q + Q/4', amber);

  // Look at the two cost curves.
  await until(S(29)); beat = 29;
  await clear(); await put('axes', [...costs.axes, ...costs.xt(20), ...costs.xt(100), ...costs.yt(0)]);

  // As Q grows, the blue setup cost falls.
  await until(S(30)); beat = 30;
  await put('setup', costs.curve(20, 114, setup, blue), true); await note('Blue · Setup = 800/Q', blue);

  // But the orange holding cost rises.
  await until(S(31)); beat = 31;
  await put('holding', costs.curve(20, 114, holding, orange), true); await note('Orange · Holding = Q/4', orange);

  // For these two cost formulas, the smallest total occurs when both costs are equal.
  await until(S(32)); beat = 32;
  await put('total', [...costs.curve(20, 114, total, amber), dot(costs.point(q, total(q)), amber)]); await note('Gold · Total cost', amber);

  // So we set eight hundred divided by Q equal to Q divided by four.
  await until(S(33)); beat = 33;
  await clear(); await formula('Setup equals holding', '800/Q = Q/4', amber);

  // Multiply both sides by four Q.
  await until(S(34)); beat = 34;
  await formula('Multiply both sides by 4Q', '800 × 4 = Q × Q', amber);

  // Eight hundred times four equals three thousand two hundred.
  await until(S(35)); beat = 35;
  await formula('Left side', '800 × 4 = 3200', blue);

  // On the other side, we get Q times Q.
  await until(S(36)); beat = 36;
  await formula('Right side', 'Q × Q', orange);

  // So Q squared equals three thousand two hundred.
  await until(S(37)); beat = 37;
  await formula('Simplify', 'Q² = 3200', amber);

  // We take the square root of three thousand two hundred.
  await until(S(38)); beat = 38;
  await formula('Take the square root', 'Q = √3200', amber);

  // This gives about fifty-six point six filters.
  await until(S(39)); beat = 39;
  await formula('Best production lot', 'Q ≈ 56.6 filters', amber);

  // At this lot size, each weekly cost is about fourteen point fourteen coins.
  await until(S(40)); beat = 40;
  await formula('Setup and holding', '≈ 14.14 coins/week each', amber);

  // Together, the two costs are about twenty-eight point twenty-eight coins per week.
  await until(S(41)); beat = 41;
  await clear(); await put('axes', [...costs.axes, ...costs.xt(q, '56.6'), ...costs.yt(0)]); await put('total', [...costs.curve(20, 114, total, amber), dashed(costs.point(q, 0), costs.point(q, total(q)), amber), dot(costs.point(q, total(q)), amber)]); await note('Minimum: about 28.28 coins / week', amber);

  // We can call this the economic production quantity.
  await until(S(42)); beat = 42;
  await note('Economic production quantity', amber);

  // It is the production lot that gives the lowest combined setup and holding costs.
  await until(S(43)); beat = 43;
  await pulse('total', amber, 37);

  // Remember: gradual production reduces average stock.
  await until(S(44)); beat = 44;
  await clear(); await triangle(); await put('stock', stock.segments([[0, 0], [0.3, 30], [0.6, 0]], blue), true);

  // We must use that smaller average when calculating holding costs.
  await until(S(45)); beat = 45;
  await average('Q/4'); await note('Holding cost uses the smaller average stock', orange);

  // Next, we consider another way to reduce costs: buying filters at a lower price.
  await until(S(46)); beat = 46;
  await pulse('average');

  await until(Math.max(S(beat), E(beat) - 0.35));
  await clear();
}
