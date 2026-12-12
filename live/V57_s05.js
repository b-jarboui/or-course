// STEP 05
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

  function truck(x, y, color, scale = 1) {
    const s = scale;
    return group(
      rect(1.47*s, 0.78*s, x - 0.23*s, y + 0.18*s, color, '#233455'),
      rect(0.61*s, 0.57*s, x + 0.78*s, y + 0.07*s, color, color),
      rect(0.28*s, 0.22*s, x + 0.86*s, y + 0.19*s, C.bg, C.bg),
      ...[-0.68, 0.73].map(dx => group(circle(0.16*s, x + dx*s, y - 0.25*s, C.bg), circle(0.069*s, x + dx*s, y - 0.25*s, C.muted)))
    );
  }

  function delivery(lead, status, accent = GOLD) {
    const x = P ? 1.70 : 4.12, y = middle + (P ? 1.65 : 0.48);
    const w = P ? 3.05 : 3.5, h = P ? 2.55 : 2.00;
    const roadY = middle - (P ? 1.23 : 1.20);
    return group(
      storefront('SUPPLIER', -x, y, w, h, C.violet),
      storefront('FILTER SHOP', x, y, w, h, BLUE),
      line(-x - 0.4, roadY, x + 0.4, roadY, C.muted, 2, true),
      truck(0, roadY + 0.59, ORANGE),
      badge(lead, accent, 0, P ? middle - 2.25 : top - 0.41, P ? 5.7 : 4.3, 0.63, 26),
      strip(status, accent)
    );
  }
  const route = (lead, status, accent) => () => set('route', delivery(lead, status, accent));

  const a = stock(40, 0.4, 'Filters');
  const rLine = a.segment(0, 20, 0.8, 20, GOLD, true);
  const c = calc, f = focus;
  const assumptions = (title, value, color) => c(title, [value, color]);
  const comparison = c('Filter shop decisions', ['Q = 40 filters per order', BLUE], ['R = 40 filters remaining', GOLD]);
  const qMath = (title, value) => c(title, [value, GOLD]);
  await run([
    route('Longer delivery time', 'Supplier → Filter shop', C.violet),
    route('Lead time: 0.4 weeks', 'Supplier → Filter shop'),
    f('route'),
    route('0.2 weeks → 0.4 weeks', 'Lead time doubled'),
    switchTo(assumptions('Demand rate', '100 filters per week', PINK)),
    assumptions('Ordering cost', '8 coins per order', ORANGE),
    assumptions('Holding cost', '1 coin per filter per week', BLUE),
    assumptions('Changed input', 'Lead time: 0.2 → 0.4 weeks', C.violet),
    f('board'),
    f('board'),
    c('Reorder point', ['R = Demand rate × Lead time', GOLD]),
    c('Reorder point', ['100 × 0.4 = 40 filters', GOLD]),
    c('New reorder point', ['R = 40 filters', GOLD]),
    switchTo(async () => {
      await set('cycle', ...a.grid, a.horizontal, a.vertical,
        a.segment(0, 40, 0.4, 0), a.segment(0.4, 0, 0.4, 40), a.segment(0.4, 40, 0.8, 0));
      await set('reorder', rLine);
      await play(new M.Transform(rLine, a.segment(0, 40, 0.8, 40, GOLD, true), { runTime: take(duration * 0.42) }));
    }),
    () => set('early', a.dot(0, 40, GOLD)),
    f('early', 'reorder'),
    note('More stock covers a longer wait', GOLD),
    note('Q = 40 filters', BLUE),
    note('40 ÷ 100 = 0.4 weeks', BLUE),
    note('Cycle length = Lead time = 0.4 weeks', GOLD),
    () => set('arrival', a.dot(0.4, 40, C.green)),
    note('Delivery received: 40 filters on hand', C.green),
    note('Place the next order at that same time', GOLD),
    () => set('next lead', a.segment(0.4, 0, 0.8, 0, GOLD, true)),
    () => set('next arrival', a.segment(0.8, 0, 0.8, 40), a.dot(0.8, 40, C.green)),
    note('One outstanding order during the wait', C.violet),
    f('note', 'next lead'),
    f('cycle', 'reorder'),
    switchTo(qMath('Economic order quantity', 'Q* = √((2 × D × K) ÷ h)')),
    c('The three inputs to EOQ', ['D = demand', PINK], ['K = ordering cost', ORANGE], ['h = holding cost', BLUE]),
    f('board'),
    c('Filter shop inputs', ['D = 100 filters / week', PINK], ['K = 8 coins / order', ORANGE], ['h = 1 coin / filter / week', BLUE]),
    qMath('Economic order quantity', '2 × 100 = 200'),
    qMath('Economic order quantity', '200 × 8 = 1,600'),
    qMath('Economic order quantity', '1,600 ÷ 1 = 1,600'),
    qMath('Economic order quantity', '√1,600 = 40'),
    qMath('Economic order quantity', 'Q* = 40 filters'),
    c('Weekly ordering cost', ['800 ÷ 40 = 20 coins', ORANGE]),
    c('Weekly holding cost', ['40 ÷ 2 = 20 coins', BLUE]),
    c('Total weekly cost', ['20 + 20 = 40 coins', GOLD]),
    c('When to order', ['R = 40 filters remaining', GOLD]),
    c('How much to order', ['Q = 40 filters per order', BLUE]),
    f('board'),
    c('Reorder point increases', ['R: 20 → 40 filters', GOLD]),
    comparison,
    c('Order quantity controls costs', ['Q = 40 filters', BLUE], ['Ordering + holding = 40 coins / week', GOLD]),
    switchTo(async () => {
      await graph(a);
      await set('cycle', a.segment(0, 40, 0.4, 0), a.segment(0.4, 0, 0.4, 40), a.segment(0.4, 40, 0.8, 0));
    }),
    f('cycle'),
  ]);
}
