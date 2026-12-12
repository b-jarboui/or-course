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

  function card({ x, y, w, h }, label, value, color = C.cyan, detail = '') {
    return [
      box(w, h, x, y, color),
      text(label, 25, C.ink, x, y + h * 0.30, w - 0.34),
      text(value, P ? 48 : 57, color, x, y + 0.03, w - 0.40, true),
      ...(detail ? [text(detail, 25, C.muted, x, y - h * 0.29, w - 0.35)] : [])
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

  const makeDemand = () => probabilityChart([2, 3, 4], [0.5, 1, 0.5], ['¼', '½', '¼'], 'KITS USED');
  const cycle = timeline(['ORDER', 'RECEIVE', 'NEXT ORDER'], ['Cycle begins', 'End of lead time', 'New cycle'], [C.cyan, C.violet, C.cyan]);

  function staircase() {
    const left = -W * 0.41, right = W * 0.43;
    const low = B + 0.55, high = top - 0.90;
    const dx = (right - left) / 3.28;
    const y = p => low + (high - low) * p;
    const xs = [0.23, 1.23, 2.23].map(k => left + k * dx);
    const scores = [0.25, 0.75, 1];
    const base = [
      box(W, H, 0, Y),
      text('CYCLE SERVICE BY TRIGGER', 26, C.ink, 0, top - 0.33, W - 0.6, true),
      line(left, low, right, low, C.muted),
      line(left, low, left, high + 0.1, C.muted)
    ];
    const goal = [];
    for (let k = 0; k < 15; k++) {
      const x = left + k * (right - left) / 15;
      goal.push(line(x, y(0.9), x + (right - left) / 25, y(0.9), accent, 2));
    }
    goal.push(text('90%', 20, accent, right - 0.25, y(0.9) - 0.25, 0.92, true));
    const steps = xs.flatMap((x, j) => [
      line(x, j === 0 ? low : y(scores[j - 1]), x, y(scores[j]), C.cyan),
      line(x, y(scores[j]), Math.min(x + dx * 0.98, right), y(scores[j]), C.cyan, 4),
      text(String(100 * scores[j]) + '%', 24, C.cyan, x + dx * 0.44, y(scores[j]) + 0.24, dx * 0.88, true),
      text(j + 2, 22, C.ink, x, low - 0.25, 0.46, true)
    ]);
    return { base, goal, steps, hit: dot(xs[2], y(1), 0.13, C.green) };
  }

  await beat(0, () => bars(makeDemand()));
  await beat(1, () => note('Safe wait: demand ≤ trigger', C.green));
  await beat(2, () => pulse('note'));
  await beat(3, async () => {
    await clear();
    await put('cycle', [...cycle.base, ...cycle.points.flat()]);
  });
  await beat(4, async () => {
    await put('lead', [line(cycle.xs[0], Y - 1.02, cycle.xs[1], Y - 1.02, C.violet, 4)]);
    await note('One lead time per cycle', C.violet);
  });
  await beat(5, () => note('Cycle service = share with no stockout', C.green));
  await beat(6, () => pulse('note'));
  await beat(7, () => note('Clinic target: at least 90%', accent));
  await beat(8, () => bars(makeDemand()));
  await beat(9, async () => {
    await note('Trigger 2 covers only demand 2', C.cyan);
    await pulse('bars');
  });
  await beat(10, () => note('¼ = 25%', C.cyan));
  await beat(11, () => note('25% < 90%', C.pink));
  await question(12, 'Trigger = 3 kits', 'Which demands are safe? Total chance?');
  await countdown(13);
  const demand = makeDemand();
  await beat(14, async () => {
    await chartBase(demand);
    await put('two', demand.bars[0]);
  });
  await beat(15, () => put('three', demand.bars[1]));
  await beat(16, () => note('¼ + ½ = ¾ = 75%', C.cyan));
  await beat(17, () => pulse('note'));
  await beat(18, () => note('75% < 90%   ·   1 in 4 cycles has a stockout', C.pink));
  await beat(19, async () => {
    await put('four', demand.bars[2]);
    await note('Trigger 4 covers demands 2, 3 and 4', C.green);
  });
  await beat(20, () => note('¼ + ½ + ¼ = 1 = 100%', C.green));
  await beat(21, () => note('100% ≥ 90%', C.green));
  const chart = staircase();
  await beat(22, async () => {
    await clear();
    await put('staircase', [...chart.base, ...chart.steps]);
    await put('goal', chart.goal);
  });
  await beat(23, () => put('hit', [chart.hit]));
  await beat(24, () => pulse('hit', 'goal'));
  await beat(25, () => note('Choose the smallest trigger with service ≥ target', accent));
  await beat(26, () => pulse('hit'));
  await beat(27, () => note('A higher trigger keeps more kits on the shelf', C.ink));
  await beat(28, () => note('Trigger 3: 75%     ·     Trigger 4: 100%', C.cyan));
  await beat(29, () => note('Trigger = 4 kits', C.green));
  await beat(30, () => pulse('hit', 'note'));
  await finish(30);
}
