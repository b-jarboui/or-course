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

  const demand = probabilityChart([2, 3, 4], [0.5, 1, 0.5], ['¼', '½', '¼'], 'KITS USED');
  const remaining = ['2 kits left', '1 kit left', '0 kits left'];

  await beat(0, () => cards(['Trigger', '4 kits', C.cyan]));
  await beat(1, async () => {
    await cards(['Trigger', '4 kits', C.cyan], ['Average lead-time demand', '?', C.violet]);
  });
  await beat(2, async () => {
    await clear();
    await note('Multiply each demand by its chance, then add', accent);
  });
  await beat(3, () => showCard(0, 3, 'Demand 2', '2 × ¼', C.cyan, '= ½'));
  await beat(4, () => showCard(1, 3, 'Demand 3', '3 × ½', C.violet, '= 1½'));
  await beat(5, () => showCard(2, 3, 'Demand 4', '4 × ¼', C.pink, '= 1'));
  await beat(6, () => note('½ + 1½ + 1 = 3', C.green));
  await beat(7, () => note('Mean lead-time demand = 3 kits', C.green));
  await beat(8, async () => {
    await bars(demand);
    await note('Balanced around 3 kits', C.violet);
  });
  await beat(9, () => cards(['Trigger', '4 kits', C.cyan], ['Mean lead-time demand', '3 kits', C.violet]));
  await beat(10, () => note('4 − 3 = 1 kit', C.green));
  await beat(11, () => note('Safety stock = 1 kit', C.green));
  await beat(12, () => pulse('panels', 'note'));
  await beat(13, async () => {
    await clear();
    const xs = [-1.44, -0.48, 0.48, 1.44];
    await put('shelf', [
      box(W, H, 0, Y),
      line(-2.1, Y - 0.56, 2.1, Y - 0.56, C.grid, 8),
      ...xs.slice(0, 3).flatMap(x => kit(x, Y, C.cyan, 0.76)),
      ...kit(xs[3], Y, C.green, 0.76),
      text('MEAN DEMAND', 21, C.cyan, -0.49, Y - 1.0, 2.6, true),
      text('SPARE', 21, C.green, 1.46, Y - 1.0, 1.32, true)
    ]);
  });
  await beat(14, () => note('How many kits are left at delivery?', accent));
  await beat(15, () => cards(...remaining.map((value, j) => ['Demand ' + (j + 2), value, [C.cyan, C.violet, C.pink][j]])));
  await beat(16, () => note('2 × ¼ + 1 × ½ + 0'));
  await beat(17, () => note('½ + ½ + 0 = 1', C.green));
  await beat(18, () => note('On average, 1 kit remains at delivery', C.green));
  await beat(19, () => cards(['Trigger set to the mean', '3 kits', accent]));
  await beat(20, () => note('Cycle service at trigger 3 = 75%', C.pink));
  await beat(21, () => cards(['Mean demand', '3 kits', C.cyan], ['Safety stock', '+1 kit', C.green, 'covers busy waits']));
  await beat(22, () => pulse('panels'));
  await beat(23, () => note('Trigger = mean lead-time demand + safety stock'));
  await beat(24, () => note('4 = 3 + 1', C.green));
  await beat(25, () => pulse('panels', 'note'));
  await finish(25);
}
