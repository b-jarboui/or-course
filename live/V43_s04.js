// STEP 04
export default async function (L) {
  const { M, S, E, until, play, T, P, C } = L;
  const BLUE = '#65baff';
  const GOLD = C.amber;
  const ROW = [BLUE, GOLD];
  const pt = (x, y) => [x, y, 0];
  const live = new Set();

  function box(x, y, w, h, stroke = C.line, fill = C.card, opacity = 1, radius = 0.18) {
    const shape = new M.RoundedRectangle({
      width: w, height: h, cornerRadius: radius, color: stroke, strokeWidth: 2
    });
    shape.setFill(fill, opacity);
    shape.moveTo(pt(x, y));
    return shape;
  }

  function text(value, x, y, size, color, width, height = 0.7) {
    const label = T(String(value), size, color, false, true);
    const scale = Math.min(1, width / label.getWidth(), height / label.getHeight());
    if (scale < 1) label.scale(scale);
    label.moveTo(pt(x, y + 0.06));
    return label;
  }

  function dot(x, y, radius, color) {
    const shape = new M.Circle({ radius, color, strokeWidth: 0 });
    shape.setFill(color, 1);
    shape.moveTo(pt(x, y));
    return shape;
  }

  const options = duration => ({ duration, runTime: duration });

  async function enter(items, duration = 0.42) {
    await play(...items.map(item => new M.FadeIn(item, options(duration))));
    items.forEach(item => live.add(item));
  }

  async function leave(items, duration = 0.30) {
    const shown = items.filter(item => live.has(item));
    if (!shown.length) return;
    await play(...shown.map(item => new M.FadeOut(item, options(duration))));
    shown.forEach(item => live.delete(item));
  }

  async function flash(items, color = C.ink) {
    await play(...items.map(item => new M.Indicate(item, {
      ...options(0.56), color, scaleFactor: 1.04
    })));
  }

  async function finish() {
    const duration = Math.min(0.5, (E(11) - S(11)) * 0.2);
    await until(E(11) - duration);
    await leave([...live], duration);
  }

  const w = P ? 7.18 : 10.65;
  const h = P ? 8.12 : 4.50;
  const y = -0.32;
  const top = y + h / 2;
  const barY = top - h * 0.215;
  const barW = w - 0.82;
  const bestW = barW * 0.7;
  const worstW = barW * 0.3;
  const bestX = -barW / 2 + bestW / 2;
  const worstX = barW / 2 - worstW / 2;
  const barH = P ? 0.83 : 0.58;
  const heading = text('Best and worst profit', 0, top - h * 0.075, 28, C.ink, w - 0.5, 0.42);
  const bestText = text('0.7 Best', bestX, barY, 25, C.cyan, bestW - 0.2, 0.42);
  const worstText = text('0.3 Worst', worstX, barY, 25, C.pink, worstW - 0.2, 0.42);
  const shell = [
    box(0, y, w, h),
    heading,
    box(0, barY, barW + 0.08, barH + 0.09, C.grid, '#172345')
  ];
  const best = [box(bestX, barY, bestW - 0.04, barH, C.cyan, C.cyan, 0.18, 0.12), bestText];
  const worst = [box(worstX, barY, worstW - 0.04, barH, C.pink, C.pink, 0.18, 0.12), worstText];
  const names = ['Small tent', 'Large tent'];
  const rowY = [top - h * 0.462, top - h * 0.710];
  const rowH = h * 0.195;
  const labelX = -w * 0.30;
  const calculationX = w * 0.135;
  const calculationW = w * 0.58;
  const rowParts = names.map((name, r) => [
    box(0, rowY[r], w - 0.70, rowH, ROW[r], ROW[r], 0.075),
    text(name, labelX, rowY[r], 26, ROW[r], w * 0.29, 0.46)
  ]);
  const calculation = (r, value, color) =>
    text(value, calculationX, rowY[r], 35, color, calculationW, rowH * 0.73);
  const verdict = text('7.8 > 5.4   ·   Book large', 0, top - h * 0.904, 25, GOLD, w - 0.5, 0.45);

  let title = heading;
  let active = null;
  async function expression(r, value, color) {
    await leave([active], 0.24);
    active = calculation(r, value, color);
    await enter([active], 0.40);
  }

  await until(S(0));
  await enter(shell);
  await until(S(1));
  await enter(best);
  await until(S(2));
  await enter(worst);
  await until(S(3));
  await enter(rowParts[0]);
  await expression(0, '0.7 × 6 = 4.2', C.cyan);
  await until(S(4));
  await expression(0, '0.3 × 4 = 1.2', C.pink);
  await until(S(5));
  await expression(0, '4.2 + 1.2 = 5.4', BLUE);
  await until(S(6));
  active = null;
  await enter(rowParts[1]);
  await expression(1, '0.7 × 12 = 8.4', C.cyan);
  await until(S(7));
  await expression(1, '0.3 × (−2) = −0.6', C.pink);
  await until(S(8));
  await expression(1, '8.4 − 0.6 = 7.8', GOLD);
  await enter([verdict]);
  await until(S(9));
  await leave([title], 0.25);
  title = text('Hurwicz rule', 0, top - h * 0.075, 28, C.ink, w - 0.5, 0.42);
  await enter([title]);
  await flash([verdict], GOLD);
  await until(S(10));
  await flash([bestText], C.cyan);
  await flash([worstText], C.pink);
  await until(S(11));
  await flash(rowParts.map(parts => parts[1]));
  await finish();
}
