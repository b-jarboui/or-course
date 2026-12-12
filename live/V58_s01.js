// STEP 01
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


  let graph;
  async function productionChart(split = false) {
    graph = inventory({ end: 0.6, peak: 60, split, max: 67 });
    await put('axes', [...graph.axes, ...graph.xt(0), ...graph.yt(60)]);
  }
  async function rise() {
    await put('rise', graph.segments([[0, 0], [0.3, 30]], blue), true);
    await put('time', graph.xt(0.3));
  }
  async function machine() {
    await put('machine', [
      rect(2.05, P ? 2.6 : 2.1, 0, middle + 0.4, blue),
      dot(pos(-0.39, middle + 0.52), blue, false, 0.26),
      dot(pos(0.34, middle + 0.52), blue, false, 0.22),
      text('FILTER PRESS', 22, ink, 0, middle - 0.26, 1.8)
    ]);
  }
  async function flow(out) {
    const x = P ? 2.3 : 3.5;
    const c = out ? orange : blue;
    const y = middle + 0.46;
    const start = out ? 1.1 : -x - 0.62;
    const end = out ? x + 0.62 : -1.1;
    const label = out ? 'Out: 100 / week' : 'In: 200 / week';
    await put(out ? 'out' : 'in', [...arrow(pos(start, y), pos(end, y), c),
      text(label, 23, c, out ? x : -x, y + 0.52, P ? 2.12 : 3.45)]);
  }

  // Let us remember our case.
  await until(S(0)); beat = 0;
  await put('shop', shop('FILTER SHOP', 'filters', cyan));

  // This is part 2 of inventory theory and replenishment.
  await until(S(1)); beat = 1;
  await shopTag(0, 'Inventory · Part 2', cyan);

  // If you have not watched part 1, watch it first.
  await until(S(2)); beat = 2;
  await pulse('tag0');

  // The link is in the description.
  await until(S(3)); beat = 3;
  await pulse('tag0');

  // Look at this small shop that sells filters.
  await until(S(4)); beat = 4;
  await pulse('shop', cyan, 2);

  // Customers need one hundred filters every week.
  await until(S(5)); beat = 5;
  await shopTag(1, 'Demand: 100 filters / week', cyan);

  // The shop pays eight coins each time it starts a production run.
  await until(S(6)); beat = 6;
  await shopTag(2, 'Setup: 8 coins / run', blue);

  // Keeping one filter in stock costs one coin per week.
  await until(S(7)); beat = 7;
  await shopTag(3, 'Storage: 1 coin / filter / week', orange);

  // Our goal is to choose how many filters to produce each time.
  await until(S(8)); beat = 8;
  await note('Choose the size of each run', amber);

  // We call this amount the production lot.
  await until(S(9)); beat = 9;
  await note('Production lot = filters made per run', amber);

  // Now we start.
  await until(S(10)); beat = 10;
  await pulse('note');

  // Imagine that the shop receives sixty filters at the same time.
  await until(S(11)); beat = 11;
  await clear(); await productionChart(); await note('Single delivery: 60 filters', amber);

  // Look at the graph. The stock rises immediately to sixty.
  await until(S(12)); beat = 12;
  await put('delivery', [...graph.segments([[0, 0], [0, 60]], amber, 5), dot(graph.point(0, 60), amber)], true);

  // But what happens if the shop produces its own filters?
  await until(S(13)); beat = 13;
  await clear(); await machine();

  // The filters arrive gradually instead of arriving together.
  await until(S(14)); beat = 14;
  await pulse('machine', blue, 1);

  // Our machine can produce two hundred filters per week.
  await until(S(15)); beat = 15;
  await flow(false);

  // At the same time, customers take one hundred filters per week.
  await until(S(16)); beat = 16;
  await flow(true);

  // Look at the two arrows beside the machine.
  await until(S(17)); beat = 17;
  await pulse('machine', cyan, 0);

  // The blue arrow shows production entering the stock.
  await until(S(18)); beat = 18;
  await pulse('in', blue);

  // The orange arrow shows filters leaving the stock.
  await until(S(19)); beat = 19;
  await pulse('out', orange);

  // So how quickly does our stock grow during production?
  await until(S(20)); beat = 20;
  await pulse('machine', amber);

  // Two hundred minus one hundred equals one hundred filters per week.
  await until(S(21)); beat = 21;
  await note('200 − 100 = 100 filters / week into stock', cyan);

  // Only half of our production stays in stock during this time.
  await until(S(22)); beat = 22;
  await note('Half of production stays in stock', cyan);

  // Now let us produce a lot of sixty filters.
  await until(S(23)); beat = 23;
  await note('Production lot: 60 filters', amber);

  // How long does the machine need?
  await until(S(24)); beat = 24;
  await pulse('note');

  // We divide sixty by two hundred.
  await until(S(25)); beat = 25;
  await note('Run time = 60 ÷ 200', cyan);

  // The answer is zero point three weeks.
  await until(S(26)); beat = 26;
  await note('60 ÷ 200 = 0.3 weeks', cyan);

  // Look at the rising blue line during these zero point three weeks.
  await until(S(27)); beat = 27;
  await clear(); await productionChart(); await rise();

  // Customers continue taking filters during production.
  await until(S(28)); beat = 28;
  await pulse('rise', blue);

  // They take one hundred times zero point three.
  await until(S(29)); beat = 29;
  await note('Taken during production: 100 × 0.3', orange);

  // That equals thirty filters.
  await until(S(30)); beat = 30;
  await note('Customers take 30 filters', orange);

  // Your turn. We produce sixty filters, and customers take thirty.
  await until(S(31)); beat = 31;
  await clear(); await productionChart(true); await rise();

  // How many filters remain when production stops?
  await until(S(32)); beat = 32;
  await pulse('rise', amber);

  // ⏸ Your turn: calculate the remaining stock.
  await until(S(33)); beat = 33;
  await turn('Filters left at shutdown?', '60 − 30 = ?');

  // Let us check together.
  await until(S(34)); beat = 34;
  await remove('turn'); await pulse('rise', blue);

  // Sixty minus thirty equals thirty filters.
  await until(S(35)); beat = 35;
  await note('60 − 30 = 30 filters left', amber);

  // So our largest stock is thirty filters, not sixty.
  await until(S(36)); beat = 36;
  await put('peak', [...graph.yt(30), dashed(graph.point(0, 30), graph.point(0.3, 30), amber), dot(graph.point(0.3, 30), amber)]);

  // After production stops, customers continue taking filters from the remaining stock.
  await until(S(37)); beat = 37;
  await put('fall', [...graph.segments([[0.3, 30], [0.6, 0]], blue), ...graph.xt(0.6)], true);

  // Remember: production and demand happen at the same time.
  await until(S(38)); beat = 38;
  await pulse('rise', blue);

  // Gradual production gives us a smaller stock than an immediate delivery.
  await until(S(39)); beat = 39;
  await note('Peak stock: 30 with production · 60 with delivery', amber);

  // Next, we calculate how much money this smaller stock can save.
  await until(S(40)); beat = 40;
  await pulse('peak', amber, 3);

  await until(Math.max(S(beat), E(beat) - 0.35));
  await clear();
}
