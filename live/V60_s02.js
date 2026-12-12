export default async function (L) {
  const { M, S, E, until, play, T, P, C, END } = L;
  const live = new Map();
  const accent = C.amber;
  const W = P ? 7.05 : 12.6;
  const H = P ? 7.2 : 4.1;
  const Y = P ? 0.75 : 0.30;
  const footerY = P ? -4.02 : -2.43;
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

  async function finish(i) {
    await until(Math.max(S(i), Math.min(E(i), END) - 0.42));
    beatTime = 0.63;
    await clear();
  }

  function gauge(value) {
    const left = -W * 0.38, right = W * 0.38;
    const x = k => left + (right - left) * k / 9;
    return [
      box(W, H, 0, Y),
      text('INVENTORY POSITION', 27, C.ink, 0, top - 0.42, W - 0.5, true),
      line(left, Y, right, Y, C.grid, 6),
      line(left, Y, x(value), Y, C.cyan, 6),
      ...Array.from({ length: 10 }, (_, k) => [
        line(x(k), Y - 0.10, x(k), Y + 0.10, C.muted, 2),
        text(k, 21, C.ink, x(k), Y - 0.36, (right - left) / 9, true)
      ]).flat(),
      line(x(4), Y + 0.10, x(4), Y + 0.58, accent, 2.5),
      text('r = 4', 24, accent, x(4), Y + 0.85, 1.6, true),
      dot(x(value), Y, 0.14, C.cyan)
    ];
  }

  async function waiting() {
    await clear();
    await put('wait', [
      box(W, H, 0, Y),
      text('AT THE START OF THE WAIT', 27, C.ink, 0, top - 0.45, W - 0.62, true),
      ...[0, 1, 2, 3].flatMap(j => kit((j - 1.5) * 0.95, Y + 0.14, C.cyan, 0.76)),
      ...truck(0, Y - 0.96, C.violet, 0.90)
    ]);
  }

  await beat(0, () => put('clinic', storefront()));
  await beat(1, () => note('Too late: empty before delivery', C.pink));
  await beat(2, () => note('Too early: money and shelf space tied up', accent));
  await beat(3, () => pulse('note'));
  await beat(4, async () => {
    await clear();
    await showCard(0, 2, 'Order size', 'Q = 5', C.cyan, 'kits per order');
    await showCard(1, 2, 'Trigger', 'r = 4', C.pink, 'inventory position');
  });
  await beat(5, () => pulse('panel0'));
  await beat(6, () => pulse('panel1'));
  await beat(7, () => note('Trigger = reorder point', C.pink));
  await beat(8, () => note('At position 4 → order 5 kits', C.cyan));
  await beat(9, () => note('(Q, r) = (5, 4)', C.green));
  await beat(10, async () => {
    await clear();
    await put('gauge', gauge(4));
  });
  await beat(11, () => note('Order placed: 5 kits', C.violet));
  await beat(12, () => note('4 + 5 = 9', C.cyan));
  await beat(13, () => put('gauge', gauge(9)));
  await beat(14, async () => {
    await clear();
    await put('shelf', storefront());
    await note('Shelf: 3 kits    ·    New order: 5 on the way', C.cyan);
  });
  await beat(15, () => note('Inventory position already counts the order', C.violet));
  await beat(16, () => pulse('note'));
  await beat(17, waiting);
  await beat(18, () => note('4 kits of inventory position cover the wait', C.cyan));
  await beat(19, () => note('Possible demand: 2, 3 or 4 kits', C.violet));
  await beat(20, () => note('Kits used during the wait = lead-time demand'));
  await beat(21, async () => {
    await clear();
    await showCard(0, 3, 'Demand 2', '4 − 2 = 2', C.cyan, 'kits left');
  });
  await beat(22, () => showCard(1, 3, 'Demand 3', '4 − 3 = 1', C.violet, 'kit left'));
  await beat(23, () => showCard(2, 3, 'Demand 4', '4 − 4 = 0', C.green, 'nobody waits'));
  await beat(24, () => note('What if demand were 5 kits?', accent));
  await beat(25, () => note('4 − 5 = −1   ·   One nurse waits', C.pink));
  await beat(26, () => note('Demand 5 is outside the clinic’s range', C.muted));
  await beat(27, () => note('Stockout when demand > trigger', C.pink));
  await beat(28, () => pulse('panel0', 'panel1', 'panel2'));
  await beat(29, () => cards(['Trigger', 'r = 4', C.pink], ['Order size', 'Q = 5', C.cyan]));
  await beat(30, () => note('Position 4 + order 5 = position 9', C.green));
  await beat(31, () => pulse('note'));
  await finish(31);
}
