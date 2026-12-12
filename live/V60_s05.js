export default async function (L) {
  const { M, S, E, until, play, T, P, C, END } = L;
  const live = new Map();
  const accent = C.amber;
  const W = P ? 7.05 : 12.6;
  const H = P ? 7.2 : 4.1;
  const Y = P ? 0.75 : 0.30;
  const footerY = P ? -4.02 : -2.43;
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

  const reviews = timeline(
    ['TODAY', 'NEXT REVIEW', 'NEXT DELIVERY'],
    ['Review and order', 'Order again', 'Second order arrives'],
    [C.cyan, C.cyan, C.violet]
  );

  function interval(index, label, color) {
    const [left, right] = reviews.xs.slice(index, index + 2);
    const y = Y + 1.15;
    return [
      line(left + 0.12, y, right - 0.12, y, color, 5),
      text(label, 19, color, (left + right) / 2, y + 0.30, right - left - 0.16, true)
    ];
  }

  await beat(0, () => put('clinic', storefront()));
  await beat(1, () => note('Continuous review: order at position 4', C.cyan));
  await beat(2, () => note('Periodic review: check on fixed days', C.violet));
  await beat(3, () => pulse('note'));
  await beat(4, async () => {
    await clear();
    await put('timeline', reviews.base);
    await put('today', reviews.points[0]);
    await put('interval', interval(0, 'REVIEW INTERVAL', C.cyan));
  });
  await beat(5, () => note('Review interval = lead time', C.violet));
  await beat(6, () => note('Order enough to raise the inventory position', C.cyan));
  await beat(7, () => note('Raise it to the target level', C.cyan));
  await beat(8, () => note('How long must today’s order protect us?', accent));
  await beat(9, () => pulse('today'));
  await beat(10, () => put('next', reviews.points[1]));
  await beat(11, async () => {
    await put('delivery', reviews.points[2]);
    await put('lead', interval(1, 'LEAD TIME', C.violet));
  });
  await beat(12, () => note('Protection = 2 intervals', C.green));
  await beat(13, () => pulse('interval', 'lead'));
  await beat(14, () => cards(['First interval', '2 / 3 / 4', C.cyan, 'chances ¼ / ½ / ¼'], ['Second interval', '2 / 3 / 4', C.violet, 'chances ¼ / ½ / ¼']));
  await beat(15, () => note('Independent intervals', C.ink));
  await beat(16, () => note('Minimum 2 + 2 = 4     ·     Maximum 4 + 4 = 8', C.cyan));
  await beat(17, () => note('Which target reaches 90%?', accent));
  await beat(18, () => cards(['First interval', '4 kits', C.cyan], ['Second interval', '4 kits', C.violet]));
  await question(19, '4 kits in each interval', 'Chance of both = ?');
  await countdown(20);
  await beat(21, () => cards(['4 in the first × 4 in the second', '¼ × ¼ = 1/16', C.cyan]));
  await beat(22, () => note('Chance of total demand 8 = 1/16', C.cyan));
  await beat(23, () => cards(['Demand of 7 or less', '1 − 1/16 = 15/16', C.cyan]));
  await beat(24, () => note('15/16 ≈ 94%, above 90%', C.green));
  await beat(25, () => note('Could a target of 6 be enough?', accent));
  await beat(26, () => cards(['First way to get 7', '3 + 4', C.cyan], ['Second way to get 7', '4 + 3', C.violet]));
  await beat(27, () => note('Each way: ½ × ¼ = ⅛ = 2/16', C.cyan));
  await beat(28, () => note('Total chance of 7: 2/16 + 2/16 = 4/16', C.cyan));
  await beat(29, () => cards(['Demand of 6 or less', '15/16 − 4/16 = 11/16', C.cyan]));
  await beat(30, () => note('11/16 ≈ 69%, below 90%', C.pink));
  await beat(31, () => cards(['Target 6', '≈69%', C.pink], ['Target 7', '≈94%', C.green]));
  await beat(32, () => note('Choose the smallest target with service ≥ 90%', accent));
  await beat(33, () => note('Position 4: order 7 − 4 = 3 kits', C.cyan));
  await beat(34, () => cards(['Mean over two intervals', '3 + 3 = 6', C.violet], ['Safety stock', '7 − 6 = 1', C.green]));
  await beat(35, () => note('One review per lead time → protect 2 intervals', C.cyan));
  await beat(36, () => note('Target level = 7 kits', C.green));
  await beat(37, () => pulse('note'));
  await finish(37);
}
