export default async function (L) {
  const { M, S, E, until, play, T, P, C, END } = L;
  const live = new Map();
  const accent = C.amber;
  const W = P ? 7.05 : 12.6;
  const H = P ? 7.2 : 4.1;
  const Y = P ? 0.75 : 0.30;
  const footerY = P ? -4.02 : -2.43;
  const B = Y - H / 2;
  const top = Y + H / 2;
  let beatTime = 0.5;

  function box(w, h, x, y, color = C.line, fill = C.card, radius = 0.18) {
    const shape = new M.RoundedRectangle({ width: w, height: h, cornerRadius: radius, color, strokeWidth: 2 });
    shape.setFill(fill, 1);
    shape.moveTo([x, y, 0]);
    return shape;
  }

  function text(value, size, color, x, y, width, mono = false) {
    const label = T(String(value), size, color, mono, true);
    const scale = Math.min(1, width / label.getWidth());
    if (scale < 1) label.scale(scale);
    label.moveTo([x, y, 0]);
    return label;
  }

  function line(x1, y1, x2, y2, color = C.grid, strokeWidth = 3) {
    return new M.Line({ start: [x1, y1, 0], end: [x2, y2, 0], color, strokeWidth });
  }

  function dot(x, y, r, color) {
    const shape = new M.Circle({ radius: r, color, strokeWidth: 0 });
    shape.setFill(color, 1);
    shape.moveTo([x, y, 0]);
    return shape;
  }

  async function put(key, parts, duration = beatTime) {
    const previous = live.get(key) || [];
    if (previous.length) {
      await play(...previous.map(o => new M.FadeOut(o, { runTime: duration * 0.38 })));
    }
    if (parts.length) {
      await play(...parts.map(o => new M.FadeIn(o, { runTime: previous.length ? duration * 0.62 : duration })));
      live.set(key, parts);
    } else {
      live.delete(key);
    }
  }

  async function clear() {
    const parts = [...live.values()].flat();
    if (parts.length) await play(...parts.map(o => new M.FadeOut(o, { runTime: beatTime * 0.55 })));
    live.clear();
  }

  async function beat(i, action) {
    await until(S(i));
    beatTime = Math.min(0.52, (E(i) - S(i)) * 0.28);
    await action();
  }

  async function pulse(...keys) {
    const targets = keys.map(key => live.get(key)?.[0]).filter(Boolean);
    if (targets.length) {
      await play(...targets.map(o => new M.Indicate(o, { color: accent, scaleFactor: 1.025, runTime: beatTime })));
    }
  }

  function note(value, color = C.ink) {
    return put('note', [
      text(value, 33, color, 0, footerY + 0.04, W - 0.40, true)
    ]);
  }

  function cells(n) {
    const gap = 0.24;
    const cols = P && n === 4 ? 2 : n;
    const rows = n / cols;
    const w = (W - (cols - 1) * gap) / cols;
    const h = (H - (rows - 1) * gap) / rows;
    return Array.from({ length: n }, (_, i) => ({
      x: (i % cols - (cols - 1) / 2) * (w + gap),
      y: Y + ((rows - 1) / 2 - Math.floor(i / cols)) * (h + gap), w, h
    }));
  }

  function card({ x, y, w, h }, label, value, color = C.cyan, detail = '') {
    return [
      box(w, h, x, y, color),
      text(label, 25, C.ink, x, y + h * 0.30, w - 0.34),
      text(value, P ? 48 : 57, color, x, y + 0.03, w - 0.40, true),
      ...(detail ? [text(detail, 25, C.muted, x, y - h * 0.29, w - 0.35)] : [])
    ];
  }

  async function cards(...specs) {
    await clear();
    const layout = cells(specs.length);
    await put('panels', specs.flatMap((spec, i) => card(layout[i], ...spec)));
  }

  async function showCard(index, count, ...spec) {
    await put('panel' + index, card(cells(count)[index], ...spec));
  }

  function kit(x, y, color = C.cyan, size = 0.48) {
    return [
      box(size, size * 0.83, x, y, color, '#17314a', size * 0.15),
      line(x - size * 0.19, y, x + size * 0.19, y, color, 2.4),
      line(x, y - size * 0.19, x, y + size * 0.19, color, 2.4)
    ];
  }

  function carton(x, y, size = 0.55) {
    return [
      box(size * 0.74, size, x, y - size * 0.10, C.cyan, '#24536a', 0.05),
      line(x - size * 0.37, y + size * 0.4, x, y + size * 0.62, C.ink),
      line(x, y + size * 0.62, x + size * 0.37, y + size * 0.40, C.ink),
      line(x - size * 0.21, y, x + size * 0.21, y, C.ink)
    ];
  }

  function truck(x, y, color = C.violet, scale = 1) {
    return [
      box(1.18 * scale, 0.72 * scale, x - 0.23 * scale, y, color, '#252744', 0.10),
      box(0.46 * scale, 0.52 * scale, x + 0.61 * scale, y - 0.10 * scale, color, '#252744', 0.08),
      box(0.18 * scale, 0.17 * scale, x + 0.65 * scale, y, C.cyan, '#24536a', 0.03),
      dot(x - 0.51 * scale, y - 0.42 * scale, 0.12 * scale, color),
      dot(x + 0.51 * scale, y - 0.42 * scale, 0.12 * scale, color)
    ];
  }

  function storefront(cafe = false) {
    const w = P ? 4.75 : 5.25;
    const x = cafe ? (P ? -0.92 : -2.35) : 0;
    const y = Y + (P ? 0.8 : 0.02);
    const parts = [
      box(w, P ? 3.2 : 2.85, x, y, C.line, '#142343'),
      box(w + 0.16, 0.59, x, y + 1.27, cafe ? C.amber : C.cyan, '#1c3050', 0.13),
      text(cafe ? 'CAFÉ' : 'CLINIC STOREROOM', 25, C.ink, x, y + 1.29, w - 0.26, true),
      box(w - 0.36, 0.19, x, y - 0.64, C.line, '#274060', 0.06),
      line(x - w / 2, y - 1.13, x + w / 2, y - 1.13, C.grid)
    ];
    if (cafe) {
      parts.push(
        box(0.72, 0.58, x - 0.83, y - 0.29, C.amber, '#745734', 0.16),
        new M.Circle({ radius: 0.14, color: C.amber, strokeWidth: 3 }).moveTo([x - 0.35, y - 0.27, 0]),
        ...carton(x + 0.78, y - 0.26), ...carton(x + 1.39, y - 0.26)
      );
    } else {
      parts.push(...kit(x - 0.78, y - 0.28), ...kit(x, y - 0.28), ...kit(x + 0.78, y - 0.28));
    }
    return parts;
  }

  function probabilityChart(demands, values, labels, unit) {
    const low = B + 0.78;
    const high = top - 0.97;
    const span = high - low;
    const x0 = -W / 2 + 0.50;
    const x1 = W / 2 - 0.50;
    const dx = (x1 - x0) / 3;
    const base = [
      box(W, H, 0, Y),
      text('LEAD-TIME DEMAND', 26, C.ink, 0, top - 0.36, W - 0.65, true),
      line(x0, low, x1, low, C.muted),
      text(unit, 19, C.muted, 0, B + 0.22, W - 0.5)
    ];
    const bars = values.map((value, i) => {
      const x = x0 + dx * (i + 0.5);
      const h = (span - 0.35) * value;
      const colors = [C.cyan, C.violet, C.pink];
      return [
        box(Math.min(dx * 0.54, 2.0), h, x, low + h / 2, colors[i], '#203655', 0.06),
        text(labels[i], 28, colors[i], x, low + h + 0.25, dx - 0.18, true),
        text(demands[i], 24, C.ink, x, low - 0.24, dx - 0.18, true)
      ];
    });
    return { base, bars };
  }

  async function chartBase(chart) {
    await clear();
    await put('chart', chart.base);
  }

  async function bars(chart) {
    await chartBase(chart);
    await put('bars', chart.bars.flat());
  }

  async function finish(i) {
    await until(Math.max(S(i), Math.min(E(i), END) - 0.42));
    beatTime = 0.63;
    await clear();
  }

  const makeDemand = () => probabilityChart([5, 6, 7], [0.125, 1, 0.125], ['10%', '80%', '10%'], 'CARTONS USED');
  const demand = makeDemand();

  await beat(0, () => put('cafe', storefront(true)));
  await beat(1, async () => {
    const x = P ? 1.10 : 3.36;
    const y = P ? Y - 1.46 : Y + 0.30;
    await put('farm', [
      box(P ? 2.5 : 3.5, 1.48, x, y - 0.15, C.violet, '#252744'),
      line(x - 0.66, y + 0.59, x, y + 0.99, C.violet),
      line(x, y + 0.99, x + 0.66, y + 0.59, C.violet),
      ...carton(x, y + 0.14, 0.45),
      text('FARM', 22, C.violet, x, y - 0.58, 1.7, true)
    ]);
  });
  await beat(2, async () => {
    const x = P ? -1.66 : 3.36;
    const y = P ? Y - 1.59 : Y - 1.14;
    await put('delivery', truck(x, y, C.violet, 0.83));
    await note('Lead time: 1 day', C.violet);
  });
  await beat(3, async () => {
    await put('farm', []);
    await put('delivery', []);
    const x = P ? 0.65 : 3.25;
    const y = P ? Y - 1.40 : Y;
    await put('use', [
      box(P ? 4.68 : 4.30, 1.53, x, y, C.cyan),
      ...[-1, 0, 1].flatMap(j => carton(x - 1.10 + j * 0.35, y + 0.02, 0.37)),
      text('5, 6 or 7', 35, C.cyan, x + 0.67, y + 0.08, 2.62, true),
      text('cartons per day', 19, C.ink, x + 0.66, y - 0.42, 2.5)
    ]);
  });
  await beat(4, async () => {
    await chartBase(demand);
    await put('five', demand.bars[0]);
  });
  await beat(5, async () => {
    await put('six', demand.bars[1]);
    await put('seven', demand.bars[2]);
  });
  await beat(6, () => note('10% + 80% + 10% = 100%'));
  await beat(7, () => note('Cycle-service goal: at least 90%', accent));
  await beat(8, () => note('At what position should the café order?', accent));
  await beat(9, () => pulse('five', 'six', 'seven'));
  await beat(10, async () => {
    await pulse('five');
    await note('Trigger 5: 10%, below 90%', C.pink);
  });
  await beat(11, async () => {
    await pulse('five', 'six');
    await note('Trigger 6: 10% + 80% = 90%', C.cyan);
  });
  await beat(12, () => note('90% meets the goal · Trigger = 6 cartons', C.green));
  await beat(13, async () => {
    await clear();
    await showCard(0, 3, 'Demand 5', '5 × 0.1', C.cyan, '= 0.5');
  });
  await beat(14, () => showCard(1, 3, 'Demand 6', '6 × 0.8', C.violet, '= 4.8'));
  await beat(15, () => showCard(2, 3, 'Demand 7', '7 × 0.1', C.pink, '= 0.7'));
  await beat(16, () => note('0.5 + 4.8 + 0.7 = 6', C.green));
  await beat(17, () => note('Mean lead-time demand = 6 cartons', C.green));
  await beat(18, async () => {
    await cards(['Trigger', '6 cartons', C.cyan], ['Mean demand', '6 cartons', C.violet]);
    await note('Safety stock: 6 − 6 = 0', C.green);
  });
  await beat(19, async () => {
    await bars(makeDemand());
    await note('80% of waits use exactly 6 cartons', C.violet);
  });
  await beat(20, () => cards(['Café', '0 cartons', C.cyan, 'safety stock'], ['Clinic', '1 kit', C.green, 'safety stock']));
  await beat(21, () => note('More variable demand needs more safety stock', accent));
  await beat(22, () => pulse('panels'));
  await beat(23, async () => {
    await cards(['On the shelf', '3', C.cyan], ['On the way', '+2', C.violet], ['Owed', '−1', C.pink]);
    await note('Inventory position = 4 kits', C.green);
  });
  await beat(24, async () => {
    await cards(['Trigger', 'r = 4', C.pink], ['Order size', 'Q = 5', C.cyan]);
    await note('After ordering: 4 + 5 = 9 kits', C.green);
  });
  await beat(25, () => note('Choose the smallest trigger with service ≥ 90%', accent));
  await beat(26, () => cards(['Clinic: mean demand', '3 kits', C.cyan], ['Clinic: safety stock', '+1 kit', C.green]));
  await beat(27, () => cards(['Protection period', '2 intervals', C.violet], ['Periodic-review target', '7 kits', C.green]));
  await beat(28, () => cards(['Fill rate', 'Kits', C.cyan, 'handed out at once'], ['Cycle service', 'Cycles', C.violet, 'with no stockout']));
  await beat(29, () => note('Try changing the trigger or review date', accent));
  await beat(30, () => pulse('note'));
  await finish(30);
}
