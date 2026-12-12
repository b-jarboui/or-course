// STEP 02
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

  const costs = axes(100, 89, [0, 20, 40, 60, 80, 100], [0, 20, 40, 50, 60, 80], 'Order quantity Q', 'Coins per week');
  function costCurve(fn, start, end, color) {
    const pairs = Array.from({ length: 41 }, (_, index) => {
      const q = start + (end - start) * index / 40;
      return [q, fn(q)];
    });
    return group(...pairs.slice(1).map(([q, c], index) => costs.segment(...pairs[index], q, c, color)));
  }
  const ordering = () => costCurve(q => 800 / q, 9, 100, ORANGE);
  const holding = () => costs.segment(0, 0, 100, 50, BLUE);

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

  function batches() {
    const w = P ? 5.95 : 10.6;
    const y = middle + (P ? 1.45 : 0.92);
    return group(rect(w, P ? 3.27 : 2.28, 0, y, C.line),
      ...Array.from({ length: 5 }, (_, j) => truck((j - 2) * (P ? 1.08 : 1.98), y + 0.25, ORANGE, P ? 0.48 : 0.78)),
      text('Two weeks', 31, C.ink, 0, y - 0.56, w - 0.35));
  }
  const c = calc;
  const f = focus;
  const first = () => set('cycle', storefront('FILTER SHOP', P ? 0 : -2.7, middle + (P ? 1.1 : 0.25), P ? 5.4 : 4.3, P ? 4.3 : 3.4, BLUE));
  const comparison = (title, ...rows) => switchTo(c(title, ...rows));

  await run([
    first,
    f('cycle'),
    note('Ordering cost  +  Holding cost', GOLD),
    note('Ordering cost', ORANGE),
    () => set('truck', truck(P ? 0 : 2.7, middle + (P ? -2.15 : 0), ORANGE, P ? 1.85 : 2.2)),
    note('8 coins per order', ORANGE),
    note('10 filters  •  8 coins to order', ORANGE),
    note('40 filters  •  8 coins to order', ORANGE),
    f('note'),
    comparison('Order frequency', ['40 filters per order', BLUE]),
    c('Order frequency', ['100 filters per week', PINK], ['40 filters per order', BLUE]),
    f('board'),
    c('Orders per week', ['Weekly demand ÷ Order quantity', C.ink], ['100 ÷ 40', GOLD]),
    c('Orders per week', ['100 ÷ 40 = 2.5', GOLD]),
    c('Order frequency', ['2.5 orders per week on average', GOLD]),
    f('board'),
    switchTo(() => set('batches', batches())),
    note('Demand over two weeks: 200 filters', BLUE),
    note('200 ÷ 40 = 5 complete orders', ORANGE),
    note('5 ÷ 2 = 2.5 orders per week', GOLD),
    comparison('Weekly ordering cost', ['Orders per week × Cost per order', ORANGE]),
    c('Weekly ordering cost', ['2.5 orders / week', BLUE], ['8 coins / order', ORANGE]),
    c('Weekly ordering cost', ['2.5 × 8 = 20 coins', ORANGE]),
    f('board'),
    c('Weekly ordering cost', ['Weekly demand ÷ Q × Cost per order', ORANGE]),
    c('Orders per week', ['100 ÷ Q', BLUE]),
    c('Weekly ordering cost', ['(100 ÷ Q) × 8', ORANGE]),
    c('Weekly ordering cost', ['100 × 8 = 800', ORANGE]),
    c('Weekly ordering cost', ['800 ÷ Q', ORANGE]),
    switchTo(async () => { await graph(costs); await set('order', ordering()); }),
    note('Ordering cost = 800 ÷ Q', ORANGE),
    f('order'),
    f('order', 'note'),
    comparison('Holding cost', ['Cost of keeping filters in stock', BLUE]),
    f('board'),
    f('board'),
    c('Average stock', ['40 ÷ 2 = 20 filters', BLUE]),
    c('Holding rate', ['1 coin per filter per week', BLUE]),
    c('Weekly holding cost', ['20 × 1 = 20 coins', BLUE]),
    f('board'),
    c('Average stock', ['Q ÷ 2', BLUE]),
    c('Weekly holding cost', ['(Q ÷ 2) × 1', BLUE]),
    c('Weekly holding cost', ['Q ÷ 2', BLUE]),
    switchTo(async () => { await graph(costs); await set('lines', ordering(), holding()); }),
    note('Holding cost = Q ÷ 2', BLUE),
    note('Larger Q: ordering ↓  •  holding ↑', GOLD),
    note('Smaller Q: ordering ↑  •  holding ↓', GOLD),
    f('lines'),
    note('Q = 40  •  Ordering: 20 coins', ORANGE),
    note('Q = 40  •  Holding: 20 coins', BLUE),
    note('20 + 20 = 40 coins / week', GOLD),
    f('note', 'lines'),
    f('note'),
  ]);
}
