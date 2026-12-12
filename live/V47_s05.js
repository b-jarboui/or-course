// STEP 05
export default async function (L) {
  const { M, S, E, until, play, T, P, C } = L;
  const BLUE = C.cyan;
  const GOLD = C.amber;
  const ACTUAL_MUTE = '#427b9f';
  const live = new Set();
  const point = (x, y) => [x, y, 0];
  const timing = runTime => ({ runTime, duration: runTime });
  const group = (...parts) => new M.VGroup(...parts);

  function text(value, size, color, x, y, maxWidth, bold = false) {
    const label = T(value, size, color, false, bold);
    if (label.getWidth() > maxWidth) label.scale(maxWidth / label.getWidth());
    label.moveTo(point(x, y));
    return label;
  }

  function rect(w, h, x, y, stroke, fill = C.card, opacity = 1, sw = 1.5, radius = 0.14) {
    const box = new M.RoundedRectangle({ width: w, height: h, cornerRadius: radius, color: stroke, strokeWidth: sw });
    box.setFill(fill, opacity);
    box.moveTo(point(x, y));
    return box;
  }

  function dot(x, y, radius, color, opacity = 1, sw = 1.5, fill = color) {
    const mark = new M.Circle({ radius, color, strokeWidth: sw });
    mark.setFill(fill, opacity);
    mark.moveTo(point(x, y));
    return mark;
  }

  function line(x1, y1, x2, y2, color, strokeWidth = 2) {
    return new M.Line({ start: point(x1, y1), end: point(x2, y2), color, strokeWidth });
  }

  const fadeIn = (m, t) => new M.FadeIn(m, timing(t));
  const fadeOut = (m, t) => new M.FadeOut(m, timing(t));

  async function enter(items, duration = 0.65, lag = 0) {
    if (lag) {
      const itemTime = duration / (1 + lag * (items.length - 1));
      await play(new M.LaggedStart(items.map(m => fadeIn(m, itemTime)), { lagRatio: lag, ...timing(duration) }));
    } else {
      await play(...items.map(m => fadeIn(m, duration)));
    }
    items.forEach(m => live.add(m));
  }

  async function leave(items, duration = 0.38) {
    const visible = items.filter(m => live.has(m));
    await play(...visible.map(m => fadeOut(m, duration)));
    visible.forEach(m => live.delete(m));
  }

  const clear = (duration = 0.45) => leave([...live], duration);

  async function pulse(items, color = GOLD, duration = 0.75) {
    await play(...items.map(m => new M.Indicate(m, { color, scaleFactor: 1.025, ...timing(duration) })));
  }

  async function change(previous, next, duration = 0.55) {
    await play(fadeOut(previous, duration), fadeIn(next, duration));
    live.delete(previous);
    live.add(next);
  }

  function badge(value, color, x, y, width, size = 25, height = 0.53) {
    return group(
      rect(width, height, x, y, color, C.card, 1, 1.5, 0.16),
      text(value, size, color, x, y + 0.035, width - 0.22, true)
    );
  }

  async function finish(i) {
    const duration = Math.min(0.52, (E(i) - S(i)) * 0.2);
    await until(E(i) - duration);
    await clear(duration);
  }

  function chart({ name = 'Repair jobs per week', count = 5, max = 16, tick = 4,
    x = 0, y = P ? -0.1 : -0.1, w = P ? 7.22 : 12.3, h = P ? 9.1 : 5.3 } = {}) {
    const left = x - w / 2 + 0.91;
    const right = x + w / 2 - 0.34;
    const floor = y - h / 2 + 1.12;
    const ceiling = y + h / 2 - 1.36;
    const spacing = (right - left) / count;
    const weekX = n => left + (n - 0.5) * spacing;
    const level = n => floor + n / max * (ceiling - floor);
    const barWidth = spacing * 0.56;
    const heading = text(name, 30, C.ink, x, y + h / 2 - 0.38, w - 0.65, true);
    const panel = rect(w, h, x, y, C.line, C.card, 0.97, 1.5, 0.23);
    const frame = [panel, heading, ...Array.from({ length: max / tick + 1 }, (_, j) => {
      const v = j * tick;
      return group(
        line(left, level(v), right, level(v), v === 0 ? C.muted : C.grid, v === 0 ? 2 : 1),
        text(String(v), 19, C.muted, left - 0.36, level(v) + 0.04, 0.48)
      );
    }), line(left, floor, left, ceiling, C.muted)];
    const weeks = Array.from({ length: count }, (_, j) =>
      text(String(j + 1), 22, j + 1 === count ? GOLD : C.ink, weekX(j + 1), floor - 0.36, 0.52, true));
    frame.push(...weeks, text('Week', 19, C.muted, x, floor - 0.8, 1.1));

    const slot = rect(barWidth, ceiling - floor, weekX(count), (ceiling + floor) / 2, C.grid, C.bg, 0.26, 1, 0.09);
    const valueLabel = (week, value, color) =>
      text(String(value), 25, color, weekX(week), level(value) + 0.27, spacing - 0.25, true);
    const body = (week, value, color, outline = false) => {
      const height = level(value) - floor;
      return rect(barWidth, height, weekX(week), floor + height / 2, color, color, outline ? 0.06 : 0.82, outline ? 3.4 : 1.7, 0.08);
    };
    const bar = (week, value, color = BLUE) => group(body(week, value, color), valueLabel(week, value, color));
    const cutoffX = left + spacing * (count - 1);
    const cutoff = new M.DashedLine({ start: point(cutoffX, floor), end: point(cutoffX, ceiling + 0.14),
      color: BLUE, strokeWidth: 2.5, dashLength: 0.12 });
    const cutoffTag = badge('Cutoff', BLUE, cutoffX, ceiling + 0.53, 1.16, 19, 0.43);
    return { frame, slot, weeks, body, bar, valueLabel, cutoff, cutoffTag, weekX, level, floor, ceiling, spacing };
  }

  function rangeBracket(chart, first, last, color) {
    const { weekX, ceiling, floor, spacing } = chart;
    const left = weekX(first) - spacing * 0.43;
    const right = weekX(last) + spacing * 0.43;
    const top = ceiling + 0.16;
    return group(
      rect(right - left, top - floor, (left + right) / 2, (top + floor) / 2, color, color, 0.055, 0, 0.13),
      line(left, top - 0.24, left, top, color, 2.5),
      line(left, top, right, top, color, 2.5),
      line(right, top, right, top - 0.24, color, 2.5)
    );
  }

  function repairScale() {
    const w = P ? 7.22 : 12.3;
    const h = P ? 9.1 : 5.3;
    const axisY = P ? 2.10 : 0.88;
    const spacing = P ? 1.32 : 2.26;
    const x = value => (value - 12) * spacing;
    const panel = rect(w, h, 0, -0.1, C.line, C.card, 0.97, 1.5, 0.23);
    const heading = text('Repair jobs', 30, C.ink, 0, P ? 3.98 : 2.25, 3.8, true);
    const axis = line(x(10) - 0.48, axisY, x(14) + 0.48, axisY, C.muted, 3);
    const ticks = Array.from({ length: 5 }, (_, k) => group(
      line(x(10 + k), axisY - 0.13, x(10 + k), axisY + 0.13, C.muted, 2),
      text(String(10 + k), 29, C.ink, x(10 + k), axisY - 0.40, spacing - 0.15, true)
    ));
    const earlier = dot(x(10), axisY, 0.18, BLUE, 1, 3.3, C.card);
    const actual = dot(x(14), axisY, 0.18, BLUE, 1, 2.5);
    const oldLabel = text('Week 4 forecast', 23, BLUE, x(10) + (P ? 0.32 : 0), axisY + 0.85, P ? 2.42 : 3.05, true);
    const actualLabel = text('Week 4 actual', 23, BLUE, x(14) - (P ? 0.32 : 0), axisY + 0.85, P ? 2.42 : 3.05, true);
    const gapY = axisY + 0.40;
    const gap = group(
      line(x(10), gapY - 0.15, x(10), gapY, C.violet, 2.5),
      line(x(10), gapY, x(14), gapY, C.violet, 3),
      line(x(14), gapY - 0.15, x(14), gapY, C.violet, 2.5)
    );
    const quarters = [11, 12, 13].map(n => line(x(n), gapY - 0.10, x(n), gapY + 0.10, C.violet, 2.6));
    const updated = value => dot(x(value), axisY, 0.15, GOLD, 1, 2.5);
    const move = (to, y = gapY) => {
      const end = x(to);
      return group(
        line(x(10), y, end, y, GOLD, 4),
        line(end - 0.15, y + 0.09, end, y, GOLD, 2.5),
        line(end - 0.15, y - 0.09, end, y, GOLD, 2.5)
      );
    };
    return { frame: [panel, heading, axis, ...ticks], earlier, actual, oldLabel, actualLabel, gap, quarters, updated, move, x, axisY };
  }

  const formulaY = P ? -0.82 : -1.21;
  function formula(value, color = GOLD, y = formulaY) {
    return badge(value, color, 0, y, P ? 6.42 : 5.6, 38, P ? 0.83 : 0.70);
  }

  const scale = repairScale();
  const error = formula('14 − 10 = 4', C.violet, P ? -0.10 : -0.15);
  const quarter = formula('0.25 × 4 = 1', C.violet, P ? -1.12 : -0.97);
  const updated = formula('10 + 1 = 11', GOLD, P ? -2.15 : -1.81);
  const marker = scale.updated(10);
  const move = scale.move(11);

  function comparison() {
    const width = P ? 7.22 : 12.3;
    const panel = rect(width, P ? 9.1 : 5.3, 0, -0.1, C.line, C.card, 0.97, 1.5, 0.23);
    const axisX = n => (P ? -0.67 : -1.05) + (n - 10) * (P ? 0.86 : 1.36);
    const axisY = P ? -3.28 : -1.80;
    const heading = text('Week 5 repair forecasts', 34, C.ink, 0, P ? 3.83 : 2.05, width - 1, true);
    const axis = line(axisX(10), axisY, axisX(14), axisY, C.muted, 2);
    const ticks = [10, 11, 12, 13, 14].map(n => group(
      line(axisX(n), axisY - 0.08, axisX(n), axisY + 0.08, C.muted, 2),
      text(String(n), 20, C.muted, axisX(n), axisY - 0.28, 0.57)
    ));
    const rows = [
      ['Copy latest', 14],
      ['3-week average', 12],
      ['Smoothing (0.5)', 12],
      ['Smoothing (0.25)', 11]
    ].map(([label, value], i) => {
      const y = (P ? 2.45 : 1.19) - i * (P ? 1.48 : 0.77);
      return group(
        text(label, 24, C.ink, P ? -2.17 : -3.48, y + 0.03, P ? 2.36 : 3.6, true),
        line(axisX(10), y, axisX(14), y, C.grid, 2),
        line(axisX(10), y, axisX(value), y, GOLD, 2.6),
        dot(axisX(value), y, 0.105, GOLD),
        text(String(value), 22, GOLD, axisX(value), y + 0.24, 0.57, true)
      );
    });
    return { frame: [panel, heading, axis, ...ticks], rows };
  }

  function library() {
    const cx = P ? 0 : -2.93;
    const cy = P ? 1.15 : 0.04;
    const cartX = P ? 0 : 2.68;
    const cartY = P ? -2.80 : -0.94;
    const shelf = rect(4.15, P ? 3.14 : 3.02, cx, cy, '#bf8b63', '#3b3044', 1, 2.2);
    const shelves = [cy - 0.19, cy - 1.24].map(y => rect(3.9, 0.15, cx, y, '#b0805f', '#94603e'));
    const colors = [C.cyan, C.pink, C.violet, GOLD, C.green];
    const books = shelves.flatMap((_, row) => Array.from({ length: 8 }, (_, i) => {
      const x = cx - 1.63 + 0.46 * i;
      const h = 0.58 + (i % 3) * 0.10;
      const y = cy - 0.11 - row * 1.05 + h / 2;
      const color = colors[(i + row) % colors.length];
      return group(rect(0.32, h, x, y, color, color, 0.50, 1.35, 0.055),
        line(x - 0.076, y - h / 2 + 0.15, x + 0.076, y - h / 2 + 0.15, C.ink, 1));
    }));
    const cart = [
      line(cartX - 1.28, cartY - 0.57, cartX - 1.77, cartY + 0.79, C.muted, 5),
      line(cartX - 2.03, cartY + 0.79, cartX - 1.77, cartY + 0.79, C.muted, 5),
      rect(2.98, 0.23, cartX, cartY - 0.53, BLUE, '#437b9f'),
      ...[-1.06, 1.06].map(dx => dot(cartX + dx, cartY - 0.81, 0.19, C.muted, 1, 2, C.bg)),
      rect(2.39, 0.89, cartX, cartY + 0.02, GOLD, '#765336', 1, 2),
      text('BOOK RETURNS', 21, C.ink, cartX, cartY + 0.06, 2.18, true),
      rect(1.57, 0.22, cartX - 0.15, cartY + 0.59, C.violet, '#514176'),
      rect(1.31, 0.20, cartX + 0.11, cartY + 0.80, C.green, '#31544f')
    ];
    const title = badge('LIBRARY SORTING', C.green, P ? 0 : cartX, P ? 3.75 : 1.84, 3.7, 27, 0.65);
    return [rect(P ? 7.22 : 12.3, P ? 9.1 : 5.3, 0, -0.1, C.line, C.card, 0.97, 1.5, 0.23),
      title, shelf, ...shelves, ...books, ...cart];
  }

  const compare = comparison();
  const g = chart({ name: 'Returned boxes per week', count: 4, max: 8, tick: 2,
    x: P ? 0 : -2.47, y: P ? 1.96 : -0.1, w: P ? 7.22 : 8.2, h: P ? 5.50 : 5.3 });
  const libraryBars = [1, 2, 3].map(week => g.bar(week, 6));
  const earlier = badge('Week 3 forecast: 6', GOLD, g.weekX(3) - 0.12, g.ceiling + 0.47, 2.22, 19, 0.44);
  const tx = P ? 0 : 4.32;
  const ty = P ? -2.76 : -0.05;
  const sideWidth = P ? 6.82 : 4.46;
  const mathPanel = rect(sideWidth, 3.64, tx, ty, C.line, C.card, 0.97, 1.5, 0.22);
  const mathTitle = text('Week 4 forecasts', 29, C.ink, tx, ty + 1.39, sideWidth - 0.6, true);
  const mathLine = (s, offset, color = C.ink) => text(s, 28, color, tx, ty + offset, sideWidth - 0.48, true);
  const copied = mathLine('Copy latest: 6', 0.80, BLUE);
  const avgSum = mathLine('6 + 6 + 6 = 18', 0.28, C.violet);
  const average = mathLine('Average: 18 ÷ 3 = 6', 0.28, C.violet);
  const noError = mathLine('6 − 6 = 0', -0.23);
  const weight = mathLine('0.25 × 0 = 0', -0.73);
  const smoothed = mathLine('Smoothing: 6 + 0 = 6', -1.26, GOLD);
  const practice = badge('Reveal next week  ›', GOLD, tx, ty - 1.30, P ? 4.45 : 3.92, 26, 0.64);
  const hidden = badge('Hidden', GOLD, g.weekX(4), g.floor + 0.58, 1.24, 18, 0.44);
  const agreement = mathLine('All three methods: 6', 0.44, C.green);
  const revealPrompt = mathLine('Compare with the next count', -0.30);

  await until(S(0));
  await enter([...scale.frame, scale.earlier, scale.actual, scale.oldLabel, scale.actualLabel, scale.gap], 0.92);
  await until(S(1));
  await enter([error], 0.58);
  await until(S(2));
  await enter([...scale.quarters, quarter], 0.66);
  await until(S(3));
  await enter([marker], 0.28);
  await play(new M.Transform(marker, scale.updated(11), timing(0.78)), fadeIn(move, 0.78));
  live.add(move);
  await enter([updated], 0.55);
  await until(S(4));
  for (const calculation of [error, quarter, updated]) await pulse([calculation], GOLD, 0.57);
  await until(S(5));
  await clear();
  await enter(compare.frame, 0.59);
  await enter(compare.rows, 1.42, 0.44);
  await until(S(6));
  await clear();
  await enter(library(), 1.50, 0.09);
  await until(S(7));
  await clear();
  await enter([...g.frame, g.slot], 0.65);
  await enter(libraryBars, 1.20, 0.63);
  await enter([earlier], 0.45);
  await until(S(8));
  await enter([mathPanel, mathTitle, copied], 0.54);
  await enter([avgSum], 0.49);
  await until(S(9));
  await change(avgSum, average, 0.44);
  await enter([noError], 0.48);
  await enter([weight], 0.52);
  await enter([smoothed], 0.55);
  await until(S(10));
  await leave([copied, average, noError, weight, smoothed], 0.36);
  await enter([agreement, revealPrompt, practice, hidden], 0.74);
  await until(S(11));
  await pulse([practice], GOLD);
  await finish(11);
}
