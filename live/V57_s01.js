// STEP 01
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

  function stock(q, cycle, item) {
    const ticks = [0, cycle / 2, cycle, cycle * 1.5, cycle * 2].map(v => +v.toFixed(2));
    return axes(cycle * 2.1, q * 1.08, ticks, [0, q / 2, q], 'Time (weeks)', item + ' in stock');
  }

  // The approved V1 countdown card, with wider line spacing and the same twelve-dot ring.
  function turnCard(line1, line2) {
    const cx = 0, cy = middle, w = P ? 6.7 : 8.2, h = P ? 5.7 : 3.6;
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: GOLD, strokeWidth: 2.2 });
    bg.setFill(C.card, 0.96);
    bg.moveTo(pt(cx, cy));
    const head = text('YOUR TURN', 30, GOLD, cx, cy + h / 2 - 0.49, w - 0.7);
    const a = text(line1, 41, C.ink, cx, cy + 0.39, w - 0.68, 0.65);
    const b = text(line2, 44, C.ink, cx, cy - 0.39, w - 0.68, 0.65);
    const r = 0.30, ry = cy - h / 2 + 0.55;
    const track = new M.Circle({ radius: r, color: C.grid, strokeWidth: 1.5 });
    track.moveTo(pt(cx, ry));
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.055, color: GOLD, strokeWidth: 0 });
      d.setFill(GOLD, 1);
      d.moveTo(pt(cx + r * Math.cos(ang), ry + r * Math.sin(ang)));
      return d;
    });
    return { parts: [bg, head, a, b, track], dots };
  }

  function practice(i, line1, line2) {
    const card = turnCard(line1, line2);
    return {
      show: () => open(() => set('turn', ...card.parts, ...card.dots)),
      count: async () => {
        const t = Math.max(0.5, E(i) - S(i) - 0.15);
        await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), { lagRatio: 1, runTime: t }));
        stage.set('turn', card.parts);
      },
    };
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

  function filter(x, y, w, h) {
    return group(rect(w, h, x, y, BLUE, '#20455b'),
      ...[-1, 0, 1].map(d => line(x + d * w * 0.21, y - h * 0.3, x + d * w * 0.21, y + h * 0.3, BLUE, 1)));
  }

  function shelf(count, x, y, w, h) {
    const slots = Array.from({ length: count }, (_, i) =>
      filter(x + (i % 10 - 4.5) * w * 0.09, y + (1.5 - Math.floor(i / 10)) * h * 0.21, w * 0.075, h * 0.15));
    const shelves = [-2, -1, 0, 1].map(j => line(x - w * 0.47, y + (j + 0.08) * h * 0.21, x + w * 0.47, y + (j + 0.08) * h * 0.21, '#b88159', 4));
    return group(rect(w, h, x, y, '#b88159', '#1d2339'), ...shelves, ...slots);
  }

  const shopX = P ? 0 : -3.55;
  const shopY = middle + (P ? 1.88 : 0.02);
  const shelfX = P ? 0 : 3.44;
  const shelfY = middle + (P ? -0.76 : 0.32);
  const shelfW = P ? 6.28 : 5.42;
  const shelfH = P ? 2.12 : 2.24;
  const caseY = shelfY - 1.64;
  const caseFact = (label, color = GOLD) => () => set('case fact', badge(label, color, shelfX, caseY, shelfW, 0.60, 25));
  const stockShelf = n => () => set('shelf', shelf(n, shelfX, shelfY, shelfW, shelfH));
  const a = stock(40, 0.4, 'Filters');
  const pause = practice(46, '60 filters at delivery', 'Average stock = 60 ÷ 2');

  await run([
    // 0–17: the storefront, physical stock, and the costs of the case.
    () => set('shop', storefront('FILTER SHOP', shopX, shopY, P ? 5.8 : 4.5, P ? 2.3 : 3.37, BLUE)),
    stockShelf(24),
    caseFact('How much?  •  When?', C.violet),
    caseFact('How many filters per order?', BLUE),
    caseFact('When to order again?', PINK),
    focus('case fact', 'shop'),
    focus('shelf'),
    focus('shelf'),
    caseFact('Demand: 100 filters / week', BLUE),
    focus('case fact'),
    caseFact('Ordering: 8 coins / order', ORANGE),
    focus('case fact'),
    caseFact('Holding: 1 coin / filter / week', BLUE),
    focus('shelf', 'case fact'),
    caseFact('Fixed purchase price per filter', C.violet),
    async () => { await stockShelf(40)(); await caseFact('40 filters delivered', BLUE)(); },
    focus('shelf'),
    stockShelf(27),
    // 18–43: draw and read the inventory cycle.
    switchTo(() => graph(a)),
    async () => { await pulse('axes'); await note('Time in weeks', BLUE)(); },
    note('Number of filters in stock', PINK),
    () => set('fall', a.segment(0, 40, 0.4, 0)),
    focus('fall'),
    note('Demand: 100 filters / week', BLUE),
    note('40 ÷ 100', GOLD),
    note('40 ÷ 100 = 0.4 weeks', GOLD),
    () => set('empty', a.dot(0.4, 0, GOLD)),
    focus('empty'),
    () => set('delivery', a.segment(0.4, 0, 0.4, 40)),
    () => set('refilled', a.dot(0.4, 40, BLUE)),
    () => set('repeat', a.segment(0.4, 40, 0.8, 0), a.segment(0.8, 0, 0.8, 40)),
    focus('fall', 'repeat'),
    focus('delivery', 'repeat'),
    note('Sawtooth inventory graph', C.violet),
    note('Average stock', GOLD),
    focus('fall'),
    () => set('start', a.dot(0, 40, GOLD)),
    () => set('mid', a.dot(0.2, 20, GOLD)),
    focus('empty'),
    note('(40 + 0) ÷ 2', GOLD),
    note('40 ÷ 2 = 20 filters', GOLD),
    focus('note', 'mid'),
    () => set('average', a.segment(0, 20, 0.8, 20, GOLD, true)),
    focus('average', 'note'),
    // 44–55: independent practice and the general rule.
    pause.show,
    focus('turn'),
    pause.count,
    focus('turn'),
    switchTo(calc('Average stock', ['60 ÷ 2 = 30 filters', GOLD])),
    focus('board'),
    calc('Order quantity', ['Q', BLUE]),
    calc('Order quantity', ['Q = filters per order', BLUE]),
    calc('Average stock', ['Order quantity Q', BLUE], ['Average stock = Q ÷ 2', GOLD]),
    focus('board'),
    focus('board'),
    focus('board'),
  ]);
}
