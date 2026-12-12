// STEP 03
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
  const total = () => costCurve(q => 800 / q + q / 2, 10, 100, GOLD);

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

  function truck(x, y, color, scale = 1) {
    const s = scale;
    return group(
      rect(1.47*s, 0.78*s, x - 0.23*s, y + 0.18*s, color, '#233455'),
      rect(0.61*s, 0.57*s, x + 0.78*s, y + 0.07*s, color, color),
      rect(0.28*s, 0.22*s, x + 0.86*s, y + 0.19*s, C.bg, C.bg),
      ...[-0.68, 0.73].map(dx => group(circle(0.16*s, x + dx*s, y - 0.25*s, C.bg), circle(0.069*s, x + dx*s, y - 0.25*s, C.muted)))
    );
  }

  const c = calc, f = focus;
  const pause = practice(33, '800 ÷ 80  and  80 ÷ 2', 'Add the two weekly costs');
  const chart = () => graph(costs);
  const curves = () => set('lines', ordering(), holding());
  const case20 = (title, ...rows) => c(title, ['Q = 20 filters', BLUE], ...rows);
  const case40 = (title, ...rows) => c(title, ['Q = 40 filters', BLUE], ...rows);
  const case80 = (title, ...rows) => c(title, ['Q = 80 filters', BLUE], ...rows);
  const points = () => set('tested', costs.dot(20, 50, GOLD), costs.dot(40, 40, GOLD), costs.dot(80, 50, GOLD));
  const testedChart = switchTo(async () => {
    await chart();
    await set('total', total());
    await points();
  });
  const balance = async () => {
    await remove(['note']);
    await curves();
    await set('balance', costs.dot(40, 20, C.green));
  };
  const eoq = (label, value, color = GOLD) => c(label, [value, color]);
  const result = eoq('Economic order quantity', 'Q* = 40 filters');

  await run([
    chart,
    curves,
    note('Ordering cost = 800 ÷ Q', ORANGE),
    note('Holding cost = Q ÷ 2', BLUE),
    f('lines'),
    note('Compare three order quantities', GOLD),
    switchTo(case20('First order quantity')),
    switchTo(async () => {
      const y = middle + (P ? 0.7 : 0.5);
      await set('orders', group(
        rect(P ? 6.75 : 10.4, P ? 6.4 : 3.5, 0, middle, C.line),
        ...Array.from({ length: 5 }, (_, j) => truck((j - 2) * (P ? 1.24 : 1.87), y, ORANGE, P ? 0.53 : 0.75)),
        text('Small batches arrive frequently', 30, C.ink, 0, y - 1.1, P ? 6.0 : 8.5)
      ));
    }),
    switchTo(case20('Weekly demand', ['100 filters per week', PINK])),
    case20('Order frequency', ['100 ÷ 20 = 5 orders / week', ORANGE]),
    case20('Cost of one order', ['8 coins per order', ORANGE]),
    case20('Weekly ordering cost', ['5 × 8 = 40 coins', ORANGE]),
    f('board'),
    case20('Holding cost', ['Average stock × Holding rate', BLUE]),
    case20('Average stock', ['20 ÷ 2 = 10 filters', BLUE]),
    case20('Weekly holding cost', ['10 × 1 = 10 coins', BLUE]),
    case20('Total weekly cost', ['40 ordering + 10 holding', GOLD]),
    case20('Total weekly cost', ['40 + 10 = 50 coins', GOLD]),
    f('board'),
    case20('Weekly holding cost', ['10 coins', BLUE]),
    case20('Weekly ordering cost', ['40 coins', ORANGE]),
    case40('Second order quantity'),
    case40('Order frequency', ['100 ÷ 40 = 2.5 orders / week', ORANGE]),
    case40('Weekly ordering cost', ['2.5 × 8 = 20 coins', ORANGE]),
    case40('Average stock', ['40 ÷ 2 = 20 filters', BLUE]),
    case40('Weekly holding cost', ['20 × 1 = 20 coins', BLUE]),
    case40('Total weekly cost', ['20 + 20 = 40 coins / week', GOLD]),
    c('Total weekly cost', ['Q = 20 → 50 coins', C.muted], ['Q = 40 → 40 coins', GOLD]),
    f('board'),
    case80('Third order quantity'),
    f('board'),
    case80('Weekly ordering cost', ['800 ÷ 80', ORANGE]),
    pause.show,
    pause.count,
    f('turn'),
    switchTo(case80('Weekly ordering cost', ['800 ÷ 80 = 10 coins', ORANGE])),
    case80('Two weekly costs', ['Ordering: 10 coins', ORANGE], ['80 ÷ 2 = 40 coins', BLUE]),
    case80('Total weekly cost', ['10 + 40 = 50 coins', GOLD]),
    f('board'),
    case80('Weekly ordering cost', ['10 coins', ORANGE]),
    case80('Weekly holding cost', ['40 coins', BLUE]),
    testedChart,
    note('Q = 20  •  50 coins per week', GOLD),
    note('Q = 40  •  40 coins per week', GOLD),
    note('Q = 80  •  50 coins per week', GOLD),
    f('tested'),
    note('Lowest of the three: Q = 40', GOLD),
    f('total', 'tested'),
    note('Minimize cost over all Q > 0', GOLD),
    f('total'),
    note('At the minimum: ordering cost = holding cost', C.green),
    balance,
    note('Ordering: 20 coins per week', ORANGE),
    note('Holding: 20 coins per week', BLUE),
    note('Economic order quantity', C.green),
    note('Economic order quantity (EOQ)', C.green),
    f('balance', 'total'),
    switchTo(eoq('Economic order quantity', 'Find Q* directly', C.violet)),
    eoq('Weekly demand', 'D', PINK),
    eoq('Cost of one order', 'K', ORANGE),
    eoq('Weekly holding cost per filter', 'h', BLUE),
    f('board'),
    eoq('EOQ formula', 'Q* = √((2 × D × K) ÷ h)'),
    f('board'),
    c('Filter shop inputs', ['D = 100 filters / week', PINK]),
    c('Filter shop inputs', ['D = 100 filters / week', PINK], ['K = 8 coins / order', ORANGE]),
    c('Filter shop inputs', ['D = 100 filters / week', PINK], ['K = 8 coins / order', ORANGE], ['h = 1 coin / filter / week', BLUE]),
    eoq('EOQ · Start with demand', '2 × 100', PINK),
    eoq('EOQ · Start with demand', '2 × 100 = 200', PINK),
    eoq('EOQ · Multiply by ordering cost', '200 × 8', ORANGE),
    eoq('EOQ · Multiply by ordering cost', '200 × 8 = 1,600', ORANGE),
    eoq('EOQ · Divide by holding cost', '1,600 ÷ 1', BLUE),
    eoq('EOQ · Divide by holding cost', '1,600 ÷ 1 = 1,600', BLUE),
    eoq('EOQ · Take the square root', '√1,600'),
    f('board'),
    eoq('EOQ · Take the square root', '40 × 40 = 1,600'),
    result,
    testedChart,
    () => set('minimum', costs.dot(40, 40, C.green)),
    note('Minimum: 40 coins per week', GOLD),
    switchTo(c('Use matching time periods', ['Weekly demand D', PINK], ['Weekly holding rate h', BLUE])),
    f('board'),
    f('board'),
    c('EOQ balances the two weekly costs', ['Ordering = 20 coins', ORANGE], ['Holding = 20 coins', BLUE]),
    result,
    f('board'),
    c('When should the shop order?', ['Next: the reorder point', PINK]),
  ]);
}
