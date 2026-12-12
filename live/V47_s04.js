// STEP 04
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

  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: GOLD, strokeWidth: 2.2 });
    bg.setFill(C.card, 0.96);
    bg.moveTo(point(cx, cy));
    const head = text('YOUR TURN', 30, GOLD, cx, cy + h / 2 - 0.42, w - 0.5, true);
    const a = text(line1, 44, C.ink, cx, cy + 0.38, w - 0.5, true);
    const b = text(line2, 44, C.ink, cx, cy - 0.34, w - 0.5, true);
    const r = 0.30, ry = cy - h / 2 + 0.55;
    const track = new M.Circle({ radius: r, color: C.grid, strokeWidth: 1.5 });
    track.moveTo(point(cx, ry));
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.055, color: GOLD, strokeWidth: 0 });
      d.setFill(GOLD, 1);
      d.moveTo(point(cx + r * Math.cos(ang), ry + r * Math.sin(ang)));
      return d;
    });
    return { parts: [bg, head, a, b, track], dots };
  }

  async function countdown(card, i) {
    await until(S(i));
    const duration = E(i) - S(i);
    const dotTime = duration / card.dots.length;
    await play(new M.LaggedStart(card.dots.map(d => fadeOut(d, dotTime)), { lagRatio: 1, ...timing(duration) }));
    card.dots.forEach(d => live.delete(d));
  }

  const scale = repairScale();
  const error = formula('14 − 10 = 4', C.violet);
  const turn = turnCard(0, P ? -2.12 : -1.22, P ? 6.50 : 6.45, 3.1, 'Start at 10', 'Move halfway to 14');
  const half = formula('4 ÷ 2 = 2', C.violet, P ? -0.67 : -0.66);
  const result = formula('10 + 2 = 12', GOLD, P ? -1.75 : -1.52);
  const name = badge('Exponential smoothing', GOLD, 0, P ? -3.1 : -2.26, 4.8, 24, 0.46);
  const comparison = badge('Moving average: 12 jobs', C.violet, 0, P ? -3.1 : -2.26, 4.92, 24, 0.46);
  const marker = scale.updated(10);
  const move = scale.move(12);
  const nextTag = badge('Week 5 forecast', GOLD, scale.x(12), scale.axisY + 0.85, P ? 2.05 : 2.65, 19, 0.45);

  await until(S(0));
  await enter([...scale.frame, scale.earlier, scale.actual, scale.oldLabel, scale.actualLabel], 0.93);
  await until(S(1));
  await pulse([scale.earlier, scale.oldLabel], BLUE);
  await until(S(2));
  await pulse([scale.earlier, scale.actual], BLUE);
  await until(S(3));
  await enter([scale.gap, error], 0.67);
  await until(S(4));
  await pulse([scale.gap, scale.actual], C.violet);
  await until(S(5));
  await leave([error], 0.3);
  await enter([...turn.parts, ...turn.dots], 0.64);
  await countdown(turn, 6);
  await until(S(7));
  await leave(turn.parts, 0.32);
  await enter([half, marker], 0.55);
  await play(new M.Transform(marker, scale.updated(12), timing(0.86)), fadeIn(move, 0.86));
  live.add(move);
  await enter([result, nextTag], 0.58);
  await until(S(8));
  await enter([name], 0.52);
  await until(S(9));
  await pulse([half, move], GOLD);
  await until(S(10));
  await change(name, comparison);
  await pulse([comparison, result]);
  await until(S(11));
  await pulse([scale.gap], C.violet);
  await finish(11);
}
