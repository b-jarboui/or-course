// STEP 02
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

  const g = chart();
  const actual = [8, 12, 10, 14].map((v, i) => g.bar(i + 1, v, i === 3 ? BLUE : ACTUAL_MUTE));
  const outside = g.ceiling + 0.52;
  const forecast = g.body(4, 14, GOLD, true);
  const forecastEnd = g.body(5, 14, GOLD, true);
  const forecastValue = g.valueLabel(5, 14, GOLD);
  const actualTag = badge('Actual', BLUE, g.weekX(4), outside, 1.14, 19, 0.44);
  const forecastTag = badge('Forecast', GOLD, g.weekX(5), outside, P ? 1.24 : 1.55, 19, 0.44);
  const method = badge('Naïve forecast', GOLD, (g.weekX(1) + g.weekX(2)) / 2, outside, P ? 2.02 : 2.56, 23, 0.49);
  const link = new M.DashedLine({
    start: point(g.weekX(4) + g.spacing * 0.29, g.level(14)),
    end: point(g.weekX(5) - g.spacing * 0.29, g.level(14)),
    color: GOLD, strokeWidth: 2.2, dashLength: 0.12
  });

  await until(S(0));
  await enter([...g.frame, g.slot, ...actual, g.cutoff], 0.87);
  await pulse([actual[3], g.slot], BLUE);
  await until(S(1));
  await pulse([actual[3]], BLUE);
  await until(S(2));
  await enter([forecast], 0.32);
  await play(new M.Transform(forecast, forecastEnd, timing(0.9)));
  await enter([forecastValue], 0.42);
  await until(S(3));
  await enter([actualTag, forecastTag]);
  await until(S(4));
  await enter([method, link]);
  await until(S(5));
  await pulse([actual[3]], BLUE);
  await until(S(6));
  await pulse([actualTag, link, forecastTag]);
  await until(S(7));
  await pulse([actual[3]], BLUE, 0.56);
  await pulse([link, forecast], GOLD, 0.63);
  await until(S(8));
  await pulse([actual[3], forecast], GOLD);
  await until(S(9));
  await pulse([forecastValue, forecastTag]);
  await until(S(10));
  await pulse([method, forecastValue]);
  await until(S(11));
  await pulse(actual.slice(1), C.violet);
  await finish(11);
}
