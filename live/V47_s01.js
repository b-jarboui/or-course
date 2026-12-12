// STEP 01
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

  const roomWidth = P ? 7.2 : 11.9;
  const room = rect(roomWidth, P ? 8.9 : 5.3, 0, -0.1, C.line, C.card, 1, 1.5, 0.23);
  const benchX = P ? 0 : -2.85;
  const benchY = P ? 0.33 : -1.23;
  const benchW = P ? 5.65 : 4.95;
  const sign = badge('REPAIR COUNTER', BLUE, benchX, P ? 3.57 : 1.77, 3.78, 26, 0.66);
  const counter = group(
    rect(benchW, 0.95, benchX, benchY - 0.66, '#9b6e54', '#5c403a'),
    rect(benchW + 0.17, 0.25, benchX, benchY - 0.08, '#d29d75', '#ad7656'),
    line(benchX - benchW / 2 + 0.24, benchY - 0.68, benchX + benchW / 2 - 0.24, benchY - 0.68, '#9b6e54', 1)
  );
  const deviceX = benchX - 0.92;
  const device = group(
    rect(1.36, 0.93, deviceX, benchY + 0.60, BLUE, '#162447', 1, 2),
    rect(1.12, 0.69, deviceX, benchY + 0.60, C.grid, '#1c3850'),
    line(deviceX - 0.40, benchY + 0.83, deviceX - 0.02, benchY + 0.83, BLUE, 2),
    rect(1.65, 0.13, deviceX, benchY + 0.10, BLUE, '#4c7795', 1, 1.5, 0.04)
  );
  const toolboxX = benchX + 1.16;
  const toolbox = group(
    rect(0.55, 0.34, toolboxX, benchY + 0.76, C.muted, C.card, 0, 2),
    rect(1.45, 0.61, toolboxX, benchY + 0.38, C.pink, '#793e63'),
    line(toolboxX - 0.64, benchY + 0.44, toolboxX + 0.64, benchY + 0.44, C.pink, 2),
    rect(0.22, 0.18, toolboxX, benchY + 0.40, GOLD, GOLD, 0.82, 1, 0.04)
  );
  const sx = P ? 0 : 2.88;
  const sy = P ? -2.6 : -0.20;
  const schedule = group(
    rect(4.3, 2.65, sx, sy, GOLD, C.bg, 1, 2, 0.19),
    text('WEEK 5 STAFF SCHEDULE', 27, GOLD, sx, sy + 0.92, 3.9, true),
    ...[0.20, -0.24, -0.68].map(dy => group(
      rect(0.22, 0.22, sx - 1.59, sy + dy, C.muted, C.bg, 1, 1.2, 0.04),
      line(sx - 1.30, sy + dy - 0.04, sx + 1.52, sy + dy - 0.04, C.muted, 1.2)
    ))
  );

  const g = chart();
  const actual = [8, 12, 10, 14].map((v, i) => g.bar(i + 1, v, i === 3 ? BLUE : ACTUAL_MUTE));
  const target = badge('Target', GOLD, g.weekX(5), g.floor + 0.56, 1.06, 18, 0.43);

  await until(S(0));
  await enter([room, sign, counter, device, toolbox, schedule], 1.12, 0.12);
  await until(S(1));
  await pulse([schedule]);
  await until(S(2));
  await clear();
  await enter([...g.frame, g.slot], 0.70);
  await enter(actual.slice(0, 2), 1.15, 0.66);
  await until(S(3));
  await enter(actual.slice(2), 1.15, 0.66);
  await until(S(4));
  await pulse([actual[3]], BLUE, 0.58);
  await pulse([g.slot], GOLD, 0.58);
  await until(S(5));
  await pulse([actual[3], g.weeks[3]], BLUE);
  await until(S(6));
  await enter([g.cutoff, g.cutoffTag]);
  await until(S(7));
  await enter([target]);
  await until(S(8));
  await pulse([target]);
  await until(S(9));
  await pulse([g.slot, g.weeks[4]]);
  await until(S(10));
  await pulse([g.cutoffTag, target]);
  await until(S(11));
  await pulse([actual[3]], BLUE);
  await finish(11);
}
