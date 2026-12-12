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

  const demands = [2, 3, 3, 4];
  const slots = cells(4);

  function cycle(index, state) {
    const { x, y, w, h } = slots[index];
    const demand = demands[index];
    const color = state === 'service' ? (demand === 4 ? C.pink : C.green) : C.cyan;
    const issued = state === 'fill' ? Math.min(demand, 3) : 3;
    const size = Math.min(0.49, w * 0.17);
    const spacing = size * 1.3;
    const detail = {
      stock: '3 on shelf',
      demand: demand + ' asked',
      service: demand === 4 ? '1 nurse waits' : 'No stockout',
      fill: issued + ' of ' + demand + ' filled'
    };
    return [
      box(w, h, x, y, color),
      text('CYCLE ' + (index + 1), 24, C.ink, x, y + h * 0.30, w - 0.32, true),
      ...Array.from({ length: issued }, (_, j) => kit(x + (j - 1) * spacing, y + 0.13, color, size)).flat(),
      text(detail[state], 27, color, x, y - h * 0.25, w - 0.32)
    ];
  }

  async function allCycles(state) {
    await clear();
    for (const index of demands.keys()) await put('cycle' + index, cycle(index, state), beatTime * 0.62);
  }

  await beat(0, () => allCycles('stock'));
  await beat(1, () => allCycles('demand'));
  await beat(2, () => note('One demand of 2, two of 3, one of 4', C.cyan));
  await beat(3, () => note('Two ways to count service', accent));
  await beat(4, () => pulse('cycle0', 'cycle1', 'cycle2', 'cycle3'));
  await beat(5, () => note('First: count the cycles', accent));
  await beat(6, () => put('cycle0', cycle(0, 'service')));
  await beat(7, async () => {
    await put('cycle1', cycle(1, 'service'));
    await put('cycle2', cycle(2, 'service'));
  });
  await beat(8, () => put('cycle3', cycle(3, 'service')));
  await beat(9, () => note('Cycle service = 3/4 = 75%', C.green));
  await beat(10, async () => {
    await allCycles('demand');
    await note('Second: count the kits', accent);
  });
  await beat(11, () => note('2 + 3 + 3 + 4 = 12 kits asked for', C.cyan));
  await question(12, '12 kits were requested', 'How many were filled at once?');
  await countdown(13);
  await beat(14, async () => {
    for (const index of [0, 1, 2]) await put('cycle' + index, cycle(index, 'fill'), beatTime * 0.72);
  });
  await beat(15, () => put('cycle3', cycle(3, 'fill')));
  await beat(16, () => note('2 + 3 + 3 + 3 = 11 kits filled', C.cyan));
  await beat(17, () => note('11/12 ≈ 92%', C.green));
  await beat(18, () => note('Fill rate ≈ 92%', C.green));
  await beat(19, () => note('Fill rate counts kits · Cycle service counts cycles'));
  await beat(20, () => cards(['Fill rate', '≈92%', C.cyan, '11 of 12 kits'], ['Cycle service', '75%', C.violet, '3 of 4 cycles']));
  await beat(21, () => pulse('panels'));
  await beat(22, () => note('One missing kit spoils one whole cycle', C.violet));
  await beat(23, () => note('One missing kit is 1 of 12 requests', C.cyan));
  await beat(24, () => note('90% service: kits or cycles?', accent));
  await beat(25, () => note('At 3 kits: fill rate is above 90%', C.cyan));
  await beat(26, () => note('Trigger 4 is needed for 90% cycle service', C.violet));
  await beat(27, () => pulse('panels'));
  await beat(28, () => note('Which measure does the target use?', accent));
  await beat(29, () => pulse('note'));
  await finish(29);
}
