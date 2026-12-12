// STEP 06
export default async function (L) {
  const { M, S, E, until, play, T, P, C } = L;
  const GOLD = C.amber, BLUE = C.cyan, PINK = C.pink, ORANGE = '#fb923c';
  const pt = (x, y) => [x, y, 0];
  const group = (...items) => new M.VGroup(...items);
  const stage = new Map();
  const top = P ? 3.9 : 2.06, bottom = P ? -5.1 : -2.65;
  const middle = (top + bottom) / 2;
  let duration, remaining;

  function take(time) {
    const allotted = Math.max(0.015, Math.min(time, remaining));
    remaining -= allotted;
    return allotted;
  }

  function text(value, size, color, x, y, maxW, maxH = 0.56) {
    const label = T(value, size, color, false, true);
    const scale = Math.min(1, maxW / label.getWidth(), maxH / label.getHeight());
    if (scale < 1) label.scale(scale);
    label.moveTo(pt(x, y));
    return label;
  }

  function rect(w, h, x, y, stroke, fill = C.card, opacity = 1, sw = 1.5) {
    const m = new M.RoundedRectangle({ width: w, height: h, cornerRadius: Math.min(0.18, h / 4, w / 4), color: stroke, strokeWidth: sw });
    m.setFill(fill, opacity);
    m.moveTo(pt(x, y));
    return m;
  }

  function circle(r, x, y, color, opacity = 1, sw = 0) {
    const m = new M.Circle({ radius: r, color, strokeWidth: sw });
    m.setFill(color, opacity);
    m.moveTo(pt(x, y));
    return m;
  }

  function line(x1, y1, x2, y2, color, strokeWidth = 2, dashed = false) {
    const Shape = dashed ? M.DashedLine : M.Line;
    return new Shape({ start: pt(x1, y1), end: pt(x2, y2), color, strokeWidth });
  }

  function badge(label, color, x, y, w, h = 0.54, size = 24) {
    return group(rect(w, h, x, y, color), text(label, size, color, x, y + 0.03, w - 0.24, h * 0.58));
  }

  async function remove(keys, time = duration * 0.4) {
    const items = keys.flatMap(key => stage.get(key) || []);
    keys.forEach(key => stage.delete(key));
    if (items.length) {
      const runTime = take(time);
      await play(...items.map(m => new M.FadeOut(m, { runTime })));
    }
  }

  async function set(key, ...items) {
    await remove([key]);
    stage.set(key, items);
    const runTime = take(duration * 0.49);
    await play(...items.map(m => new M.FadeIn(m, { runTime })));
  }

  async function clear() {
    await remove([...stage.keys()]);
  }

  async function pulse(...keys) {
    const objects = keys.flatMap(key => stage.get(key) || []);
    if (objects.length) {
      const runTime = take(duration * 0.51);
      await play(...objects.map(m => new M.Indicate(m, { color: GOLD, scaleFactor: 1.025, runTime })));
    }
  }

  async function run(beats) {
    const last = beats.length - 1;
    const fade = Math.min(0.5, Math.max(0.06, (E(last) - S(last)) * 0.13));
    for (const [i, beat] of beats.entries()) {
      await until(S(i));
      remaining = Math.max(0.06, E(i) - S(i) - (i === last ? fade : 0));
      duration = Math.min(1.4, remaining * 0.62);
      await beat();
    }
    remaining = fade;
    await until(Math.max(S(last), E(last) - fade));
    await remove([...stage.keys()], fade);
  }

  const focus = (...keys) => () => pulse(...keys);

  function board(title, rows) {
    const h = P ? 6.65 : 3.75, w = P ? 6.7 : 9.35;
    const headerY = middle + h * 0.34;
    const rowTop = middle + h * 0.14;
    const rowBottom = middle - h * 0.31;
    const nodes = rows.map(([value, color = C.ink], index) => {
      const y = rows.length === 1 ? middle : rowTop - index * (rowTop - rowBottom) / (rows.length - 1);
      return text(value, index === rows.length - 1 ? 46 : 36, color, 0, y, w - 0.85, Math.min(0.86, h * 0.16));
    });
    return group(rect(w, h, 0, middle, C.line), text(title, 29, C.muted, 0, headerY, w - 0.7), ...nodes);
  }

  const calc = (title, ...rows) => () => set('board', board(title, rows));

  async function open(beat) {
    await clear();
    await beat();
  }

  const switchTo = beat => () => open(beat);

  const footY = bottom + (P ? 0.62 : 0.37);
  function strip(value, color = C.ink) {
    return badge(value, color, 0, footY, P ? 6.65 : 9.8, P ? 0.76 : 0.61, P ? 26 : 27);
  }
  const note = (value, color) => () => set('note', strip(value, color));

  function axes(xMax, yMax, xTicks, yTicks, xName, yName) {
    const left = P ? -2.7 : -5.05, right = P ? 3.05 : 5.42;
    const base = bottom + (P ? 1.95 : 1.52);
    const high = top - (P ? 0.97 : 0.65);
    const x = v => left + v / xMax * (right - left);
    const y = v => base + v / yMax * (high - base);
    const vertical = group(line(left, base, left, high + 0.16, PINK, 2.5),
      ...yTicks.map(v => text(String(v), 22, PINK, left - 0.41, y(v), 0.65, 0.26)),
      text(yName, 24, PINK, left + 1.09, high + 0.37, 3.25, 0.36));
    const horizontal = group(line(left, base, right + 0.16, base, BLUE, 2.5),
      ...xTicks.map(v => text(String(v), 21, BLUE, x(v), base - 0.22, 0.72, 0.25)),
      text(xName, 23, BLUE, right - 1.05, base - 0.57, 2.95, 0.32));
    const grid = yTicks.filter(v => v > 0).map(v => line(left, y(v), right, y(v), C.grid, 1));
    return {
      x, y, horizontal, vertical, grid,
      segment: (a, b, c, d, color = BLUE, dashed = false) => line(x(a), y(b), x(c), y(d), color, dashed ? 2.3 : 3.6, dashed),
      dot: (a, b, color) => group(circle(0.15, x(a), y(b), color, 0.20), circle(0.071, x(a), y(b), color)),
    };
  }

  async function graph(a) {
    await set('axes', ...a.grid, a.horizontal, a.vertical);
  }

  const costs = axes(60, 40, [0, 10, 20, 30, 40, 50, 60], [0, 10, 20, 30, 40], 'Order quantity Q', 'Coins per week');
  function costCurve(fn, start, end, color) {
    const pairs = Array.from({ length: 41 }, (_, index) => {
      const q = start + (end - start) * index / 40;
      return [q, fn(q)];
    });
    return group(...pairs.slice(1).map(([q, c], index) => costs.segment(...pairs[index], q, c, color)));
  }
  const ordering = () => costCurve(q => 200 / q, 5, 60, ORANGE);
  const holding = () => costs.segment(0, 0, 60, 30, BLUE);
  const total = () => costCurve(q => 200 / q + q / 2, 6, 60, GOLD);

  function polygon(vertices, color, opacity = 1) {
    const m = new M.Polygon({ vertices: vertices.map(([x, y]) => pt(x, y)), color, strokeWidth: 1.5 });
    m.setFill(color, opacity);
    return m;
  }

  function storefront(name, x, y, w, h, color) {
    const awningY = y + h * 0.15;
    return group(
      rect(w, h, x, y, color, '#182541'),
      rect(w + 0.18, h * 0.22, x, y + h * 0.46, color, C.card),
      text(name, 34, color, x, y + h * 0.48, w - 0.4, h * 0.15),
      ...Array.from({ length: 9 }, (_, i) =>
        rect(w / 9, h * 0.14, x + (i - 4) * w / 9, awningY, color, i % 2 ? C.card : color, 1, 0)),
      rect(w * 0.28, h * 0.40, x + w * 0.28, y - h * 0.22, color, C.card),
      circle(0.048, x + w * 0.22, y - h * 0.22, color),
      rect(w * 0.46, h * 0.35, x - w * 0.19, y - h * 0.13, color, C.bg),
      line(x - w * 0.42, y - h * 0.13, x + w * 0.04, y - h * 0.13, color),
      line(x - w * 0.19, y - h * 0.305, x - w * 0.19, y + h * 0.045, color)
    );
  }

  function cup(x, y, s = 1) {
    return group(
      polygon([[x - 0.34*s, y + 0.36*s], [x + 0.34*s, y + 0.36*s], [x + 0.22*s, y - 0.37*s], [x - 0.22*s, y - 0.37*s]], '#f5d7a3'),
      rect(0.75*s, 0.12*s, x, y + 0.38*s, C.ink, C.ink),
      rect(0.53*s, 0.16*s, x, y, ORANGE, ORANGE)
    );
  }

  const c = calc, f = focus;
  const shopX = P ? 0 : -3.27, shopY = middle + (P ? 1.75 : 0);
  const cardsX = P ? 0 : 2.80, cardsW = P ? 6.7 : 5.48;
  const cafe = () => set('cafe', storefront('CAFÉ', shopX, shopY, P ? 5.55 : 4.87, P ? 3.54 : 3.65, ORANGE));
  const facts = [
    ['D = 50 cups per week', PINK],
    ['K = 4 coins per order', ORANGE],
    ['h = 1 coin per cup per week', BLUE],
    ['Lead time = 0.1 weeks', C.violet],
  ];
  const fact = index => () => {
    const [label, color] = facts[index];
    const y = P ? middle - 1.18 - index * 0.70 : middle + 0.40 - index * 0.63;
    return set('fact' + index, badge(label, color, cardsX, y, cardsW, 0.51, 25));
  };
  const prompt = (label, color = GOLD) => () => {
    const y = P ? bottom + 0.47 : middle - 2.01;
    return set('prompt', badge(label, color, cardsX, y, cardsW, 0.48, 24));
  };
  const a = axes(0.84, 21.6, [0, 0.3, 0.4, 0.8], [0, 5, 10, 20], 'Time (weeks)', 'Cups in stock');
  const r = () => set('reorder', a.segment(0, 5, 0.8, 5, GOLD, true));
  const qMath = (title, value, color = GOLD) => c(title, [value, color]);
  const cafeResult = c('Café inventory decisions', ['Q = 20 cups per order', BLUE], ['R = 5 cups remaining', GOLD]);
  const recap = c('Two inventory decisions', ['EOQ → How much to order?', BLUE], ['Reorder point → When to order?', GOLD]);

  await run([
    cafe,
    () => set('cups', ...[-1, 0, 1].map(i => cup(cardsX + i * (P ? 1.06 : 1.2), P ? middle - 0.12 : middle + 1.38, 0.92))),
    fact(0),
    f('cafe', 'cups'),
    fact(1),
    fact(2),
    fact(3),
    prompt('Steady demand • On-time deliveries', C.violet),
    prompt('Fixed purchase price per cup', C.violet),
    prompt('How much?  •  When?'),
    prompt('How many cups per order?', BLUE),
    prompt('When to place the next order?', GOLD),
    prompt('Economic order quantity', BLUE),
    f('fact0'),
    f('fact1'),
    f('fact2'),
    f('fact0', 'fact1', 'fact2'),
    switchTo(qMath('Economic order quantity', 'Q* = √((2 × D × K) ÷ h)')),
    f('board'),
    qMath('EOQ · Start with demand', '2 × 50', PINK),
    qMath('EOQ · Start with demand', '2 × 50 = 100', PINK),
    qMath('EOQ · Multiply by ordering cost', '100 × 4', ORANGE),
    qMath('EOQ · Multiply by ordering cost', '100 × 4 = 400', ORANGE),
    qMath('EOQ · Divide by holding cost', '400 ÷ 1', BLUE),
    qMath('EOQ · Divide by holding cost', '400 ÷ 1 = 400', BLUE),
    qMath('EOQ · Take the square root', '√400'),
    qMath('EOQ · Take the square root', '20 × 20 = 400'),
    qMath('Economic order quantity', 'Q* = 20 cups'),
    c('Check the two weekly costs', ['Ordering cost', ORANGE], ['Holding cost', BLUE]),
    qMath('Weekly demand', '50 cups per week', PINK),
    c('Orders per week', ['50 cups per week', PINK], ['20 cups per order', BLUE]),
    qMath('Orders per week', '50 ÷ 20 = 2.5', ORANGE),
    c('Weekly ordering cost', ['2.5 orders per week', BLUE], ['4 coins per order', ORANGE]),
    qMath('Weekly ordering cost', '2.5 × 4 = 10 coins', ORANGE),
    f('board'),
    qMath('Average stock', '20 ÷ 2', BLUE),
    qMath('Average stock', '20 ÷ 2 = 10 cups', BLUE),
    c('Weekly holding cost', ['Average stock: 10 cups', BLUE], ['1 coin per cup per week', PINK]),
    qMath('Weekly holding cost', '10 × 1 = 10 coins', BLUE),
    f('board'),
    c('Weekly costs are equal at EOQ', ['Ordering: 10 coins', ORANGE], ['Holding: 10 coins', BLUE]),
    qMath('Total weekly cost', '10 + 10 = 20 coins'),
    f('board'),
    qMath('Reorder point', 'R = Demand rate × Lead time'),
    c('Reorder point', ['Demand: 50 cups per week', PINK]),
    c('Reorder point', ['Demand: 50 cups per week', PINK], ['Lead time: 0.1 weeks', C.violet]),
    qMath('Reorder point', 'R = 50 × 0.1'),
    qMath('Reorder point', 'R = 5 cups'),
    cafeResult,
    switchTo(() => graph(a)),
    () => set('stock', a.segment(0, 20, 0.4, 0)),
    r,
    async () => {
      await set('order', a.dot(0.3, 5, GOLD), a.segment(0.3, 0, 0.3, 5, GOLD, true));
      await note('Place the order with 5 cups left', GOLD)();
    },
    note('The remaining 5 cups cover the lead time', GOLD),
    () => set('delivery', a.segment(0.4, 0, 0.4, 20), a.segment(0.4, 20, 0.8, 0), a.dot(0.4, 20, C.green)),
    note('Café: Q = 20 cups  •  R = 5 cups', GOLD),
    f('order', 'delivery'),
    switchTo(recap),
    qMath('Average stock', 'Q ÷ 2', BLUE),
    c('Weekly inventory costs', ['Ordering: D ÷ Q × K', ORANGE], ['Holding: Q ÷ 2 × h', BLUE]),
    c('As order quantity increases', ['Ordering cost falls', ORANGE], ['Holding cost rises', BLUE]),
    c('As order quantity decreases', ['Ordering cost rises', ORANGE], ['Holding cost falls', BLUE]),
    qMath('EOQ', 'Q* = √((2 × D × K) ÷ h)'),
    c('At the economic order quantity', ['Weekly ordering cost', ORANGE], ['= Weekly holding cost', BLUE]),
    qMath('Reorder point', 'R = Demand rate × Lead time'),
    f('board'),
    recap,
    qMath('How much should we order?', 'Economic order quantity', BLUE),
    f('board'),
    qMath('When should we order?', 'Reorder point', GOLD),
    f('board'),
    switchTo(async () => {
      await graph(costs);
      await set('curves', ordering(), holding(), total());
    }),
    note('Change Q to compare the three costs', GOLD),
    () => set('minimum', costs.dot(20, 20, GOLD)),
    switchTo(async () => {
      await graph(a);
      await set('stock', a.segment(0, 20, 0.4, 0), a.segment(0.4, 0, 0.4, 20), a.segment(0.4, 20, 0.8, 0));
      await r();
    }),
    async () => {
      const [marker] = stage.get('reorder');
      await play(new M.Transform(marker, a.segment(0, 10, 0.8, 10, GOLD, true), { runTime: take(duration * 0.60) }));
      await note('EOQ stays at 20 cups', BLUE)();
    },
    switchTo(c('Try it in the application', ['Open the link in the description', C.cyan])),
  ]);
}
