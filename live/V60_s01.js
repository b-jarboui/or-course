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

  function timeline(labels, values, colors) {
    const left = -W * 0.36;
    const right = W * 0.36;
    const xs = labels.map((_, i) => left + (right - left) * i / (labels.length - 1));
    const w = (right - left) / (labels.length - 1) * 0.91;
    const points = xs.map((x, i) => [
      dot(x, Y - 0.05, 0.12, colors[i]),
      text(labels[i], 23, colors[i], x, Y + 0.55, w, true),
      text(values[i], 22, C.ink, x, Y - 0.62, w)
    ]);
    return { base: [box(W, H, 0, Y), line(left, Y - 0.05, right, Y - 0.05, C.muted)], points, xs };
  }

  // V1's YOUR TURN card and twelve-dot ring, positioned in the full stage.
  function turnCard(line1, line2) {
    const cx = 0, cy = Y, w = Math.min(W, 8.2), h = P ? 4.5 : 3.7;
    const bg = box(w, h, cx, cy, accent, C.card, 0.22);
    const head = text('YOUR TURN', 30, accent, cx, cy + h / 2 - 0.50, w - 0.50);
    const a = text(line1, 44, C.ink, cx, cy + 0.38, w - 0.50, true);
    const b = text(line2, 44, C.ink, cx, cy - 0.34, w - 0.50, true);
    const r = 0.30, ry = cy - h / 2 + 0.55;
    const track = new M.Circle({ radius: r, color: C.grid, strokeWidth: 1.5 });
    track.moveTo([cx, ry, 0]);
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      return dot(cx + r * Math.cos(ang), ry + r * Math.sin(ang), 0.055, accent);
    });
    return { parts: [bg, head, a, b, track], dots };
  }

  async function question(i, line1, line2) {
    await beat(i, async () => {
      await clear();
      const card = turnCard(line1, line2);
      await put('question', card.parts);
      await put('dots', card.dots);
    });
  }

  async function countdown(i) {
    await until(S(i));
    const dots = live.get('dots');
    await play(new M.LaggedStart(
      dots.map(o => new M.FadeOut(o, { runTime: 0.35 })),
      { lagRatio: 1, runTime: E(i) - S(i) }
    ));
    live.delete('dots');
  }

  async function finish(i) {
    await until(Math.max(S(i), Math.min(E(i), END) - 0.42));
    beatTime = 0.63;
    await clear();
  }

  const demand = probabilityChart([2, 3, 4], [0.5, 1, 0.5], ['¼', '½', '¼'], 'KITS USED');
  const delivery = timeline(['ORDER', 'RECEIVE'], ['Supplier', 'Clinic'], [C.violet, C.cyan]);

  async function stock() {
    await clear();
    const [shelf, transit, owed] = cells(3);
    await put('shelf', card(shelf, 'On the shelf', '3', C.cyan, 'kits'));
    await put('transit', card(transit, 'On the way', '+2', C.violet, 'kits'));
    await put('owed', card(owed, 'Already owed', '−1', C.pink, 'kit'));
  }

  await beat(0, () => put('clinic', storefront()));
  await beat(1, () => pulse('clinic'));
  await beat(2, () => pulse('clinic'));
  await beat(3, async () => {
    const x = P ? 1.72 : 4.2;
    const y = P ? Y - 2.27 : Y;
    await put('nurse', [
      dot(x, y + 0.53, 0.21, C.amber),
      box(0.68, 0.80, x, y - 0.04, C.ink, '#253659', 0.17),
      ...kit(x + 0.48, y - 0.12, C.cyan, 0.42),
      text('NURSE', 19, C.ink, x, y - 0.72, 1.7)
    ]);
  });
  await beat(4, async () => {
    const x = P ? -1.6 : -4.56;
    const y = P ? Y - 2.27 : Y;
    await put('truck', [...truck(x, y, C.violet), text('SUPPLIER', 19, C.violet, x, y - 0.72, 2.05)]);
  });
  await beat(5, () => note('Delivery takes a few days', C.violet));
  await beat(6, async () => {
    await clear();
    await put('timeline', [...delivery.base, ...delivery.points.flat()]);
    await note('LEAD TIME', C.violet);
  });
  await beat(7, () => pulse('timeline', 'note'));
  await beat(8, async () => {
    await chartBase(demand);
    await put('choices', demand.bars.map(parts => parts[2]));
  });
  await beat(9, () => pulse('chart'));
  await beat(10, () => put('two', demand.bars[0].slice(0, 2)));
  await beat(11, () => put('three', demand.bars[1].slice(0, 2)));
  await beat(12, () => put('four', demand.bars[2].slice(0, 2)));
  await beat(13, () => note('¼ + ½ + ¼ = 1'));
  await beat(14, () => pulse('two', 'three', 'four'));
  await beat(15, () => cards(['Cycle-service goal', '90%', accent, 'waits with no stockout']));
  await beat(16, async () => {
    await put('panels', []);
    await showCard(0, 2, 'No stockout', '90%', accent, 'service goal');
    await showCard(1, 2, 'Stockout', '0 kits', C.pink, 'a nurse needs a kit');
  });
  await beat(17, () => note('At least 90 of 100 waits with no stockout', accent));
  await beat(18, () => pulse('panel0', 'note'));
  await beat(19, async () => {
    await clear();
    await put('clinic', storefront());
  });
  await beat(20, () => note('Which kits count?', accent));
  await beat(21, async () => {
    await clear();
    const slot = cells(3)[0];
    await put('shelf', [
      ...card(slot, 'On the shelf', '3', C.cyan),
      ...[-1, 0, 1].flatMap(i => kit(slot.x + i * 0.48, slot.y - slot.h * 0.28, C.cyan, 0.38))
    ]);
  });
  await beat(22, async () => {
    const slot = cells(3)[1];
    await put('transit', [
      ...card(slot, 'On the way', '2', C.violet),
      ...truck(slot.x, slot.y - slot.h * 0.27, C.violet, 0.68)
    ]);
  });
  await beat(23, async () => {
    const slot = cells(3)[2];
    await put('owed', [
      ...card(slot, 'Already owed', '1', C.pink),
      box(0.49, 0.58, slot.x, slot.y - slot.h * 0.27, C.pink, '#432b4d', 0.05),
      line(slot.x - 0.13, slot.y - slot.h * 0.27, slot.x + 0.13, slot.y - slot.h * 0.27, C.pink)
    ]);
  });
  await beat(24, () => pulse('shelf', 'transit', 'owed'));
  await beat(25, () => note('3 + 2 = 5', C.cyan));
  await beat(26, () => pulse('owed'));
  await beat(27, () => note('5 − 1 = 4', C.pink));
  await beat(28, () => note('3 + 2 − 1 = 4 kits', C.green));
  await beat(29, () => note('Inventory position = 4 kits', C.green));
  await beat(30, () => note('Shelf + on the way − owed', C.ink));
  await beat(31, () => pulse('shelf', 'transit'));
  await question(32, '5 on shelf · 0 on the way · 2 owed', 'Inventory position = ?');
  await countdown(33);
  await beat(34, async () => {
    await cards(['Shelf + on the way', '5 + 0 = 5', C.cyan], ['Subtract what is owed', '5 − 2 = 3', C.pink]);
  });
  await beat(35, () => note('Inventory position = 3 kits', C.green));
  await beat(36, () => pulse('note'));
  await beat(37, async () => {
    await stock();
    await note('3 + 2 − 1 = 4 kits', C.green);
  });
  await beat(38, () => pulse('note'));
  await finish(38);
}
