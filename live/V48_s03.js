// STEP 03
export default async function (L) {

  const { M, S, E, until, play, T, P, C } = L;
  const live = new Set();
  const pt = (x, y) => [x, y, 0];
  const at = (m, x, y) => {
    m.moveTo(pt(x, y));
    return m;
  };
  const label = (s, x, y, w, { color = C.ink, size = 30, h = 0.45 } = {}) => {
    const m = T(s, size, color, false, true);
    m.scale(Math.min(1, w / m.getWidth(), h / m.getHeight()));
    return at(m, x, y);
  };
  const box = (x, y, w, h, color = C.grid, fill = C.card, opacity = 1) => {
    const m = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.18, color, strokeWidth: 1.8 });
    m.setFill(fill, opacity);
    return at(m, x, y);
  };
  const line = (x1, y1, x2, y2, color = C.grid, strokeWidth = 2) =>
    new M.Line({ start: pt(x1, y1), end: pt(x2, y2), color, strokeWidth });
  const dot = (x, y, r, color, fill = 1) => {
    const m = new M.Circle({ radius: r, color, strokeWidth: fill ? 0 : 2 });
    m.setFill(color, fill);
    return at(m, x, y);
  };
  const fadeIn = m => new M.FadeIn(m, { runTime: 0.48 });
  const fadeOut = m => new M.FadeOut(m, { runTime: 0.36 });
  const pulse = (m, color = C.amber) =>
    new M.Indicate(m, { color, scaleFactor: 1.045, runTime: 0.66 });
  async function change(add = [], remove = [], ...emphasis) {
    remove.forEach(m => live.delete(m));
    add.forEach(m => live.add(m));
    await play(...remove.map(fadeOut), ...add.map(fadeIn), ...emphasis);
  }
  async function finish(i) {
    await until(Math.max(S(i), E(i) - 0.43));
    await change([], [...live]);
  }
  function badge(x, y, w, title, value, color) {
    const titleLabel = label(title, x, y + 0.30, w - 0.28, { color: C.muted, size: 23, h: 0.27 });
    const valueLabel = label(value, x, y - 0.24, w - 0.36, { color, size: 36, h: 0.51 });
    return { parts: [box(x, y, w, 1.37, color), titleLabel, valueLabel], value: valueLabel };
  }

  // V1's two-line task card and 12-dot silent countdown.
  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = box(cx, cy, w, h, C.amber, C.card, 0.96);
    const head = label("YOUR TURN", cx, cy + h / 2 - 0.42, w - 0.5, { color: C.amber });
    const a = label(line1, cx, cy + 0.38, w - 0.5, { size: 44, h: 0.53 });
    const b = label(line2, cx, cy - 0.34, w - 0.5, { size: 44, h: 0.53 });
    const r = 0.30, ry = cy - h / 2 + 0.55;
    const track = at(new M.Circle({ radius: r, color: C.grid, strokeWidth: 1.5 }), cx, ry);
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      return dot(cx + r * Math.cos(ang), ry + r * Math.sin(ang), 0.055, C.amber);
    });
    return { parts: [bg, head, a, b, track], dots };
  }

  async function countdown(card, i) {
    await until(S(i));
    await change([...card.parts, ...card.dots]);
    const t = Math.max(0.5, E(i) - S(i) - 0.48);
    await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), { lagRatio: 1, runTime: t }));
    card.dots.forEach(d => live.delete(d));
  }

  const cx = P ? 0 : -2.43;
  const cy = P ? 1.00 : -0.05;
  const bw = P ? 7.36 : 7.58;
  const frame = box(cx, cy, bw, P ? 5.20 : 5.10);
  const step = P ? 0.94 : 0.98;
  const left = cx - 3.0;
  const barY = cy + 0.12;
  const seam = left + 5 * step;
  const tip = left + 6 * step;
  const bar = box(left + 2.5 * step, barY, 5 * step, P ? 1.38 : 1.22, C.cyan, C.cyan, 0.65);
  const divisions = [1, 2, 3, 4].map(i =>
    line(left + i * step, barY - 0.55, left + i * step, barY + 0.55, C.bg, 3));
  const lift = box(seam + step / 2, barY, step - 0.08, P ? 1.38 : 1.22, C.amber, C.amber, 0.35);
  const axisY = cy - 0.91;
  const axis = line(left, axisY, tip + 0.22, axisY, C.muted);
  const unit = label("Rentals per month", cx, cy - 1.78, 4.7, { color: C.pink });
  const scale = [
    label("0", left, axisY - 0.32, 0.53, { color: C.muted, h: 0.28 }),
    label("20", seam, axisY - 0.32, 0.60, { color: C.cyan, h: 0.28 })
  ];
  const level = label("May’s level · 20", left + 2.43 * step, cy + 1.12, 3.85, { color: C.cyan, size: 34 });
  const extra = label("+20%", seam + step / 2, cy + 1.12, 1.12, { color: C.amber, size: 25, h: 0.29 });
  const sideX = P ? 0 : 3.75;
  const sideY = P ? -3.50 : -0.77;
  const factor = P
    ? (() => {
        const value = label("June seasonal factor · 120% = 1.2", cx, cy + 1.95, bw - 0.74,
          { color: C.amber, size: 28, h: 0.34 });
        return { parts: [value], value };
      })()
    : badge(sideX, 1.78, 4.42, "June seasonal factor", "120% = 1.2", C.amber);
  const oneFifth = label("20% = 1/5 of the bar", cx, cy + 1.95, bw - 0.74,
    { color: C.amber, size: 28, h: 0.34 });
  const card = turnCard(sideX, sideY, P ? 6.4 : 4.4, 3.54, "Start with 20 rentals", "20 × 1.2 = ?");
  const division = badge(sideX, sideY, P ? 6.4 : 4.4, "One fifth of the starting level", "20 ÷ 5 = 4 rentals", C.amber);
  const total = badge(sideX, sideY, P ? 6.4 : 4.4, "20 + 4 = 24", "20 × 1.2 = 24 rentals", C.amber);
  const endpoint = label("24", tip, axisY - 0.32, 0.66, { color: C.amber, h: 0.28 });
  const four = label("+4", seam + step / 2, barY, 0.71, { color: C.ink, size: 33, h: 0.41 });
  const rule = label("Starting level × seasonal factor", cx, cy - 2.24, bw - 0.55,
    { color: C.violet, size: 26, h: 0.32 });
  const compare = label("Trend estimate · 22 rentals", sideX, sideY - 1.20, P ? 5.85 : 4.35,
    { color: C.muted, size: 25, h: 0.31 });

  await until(S(0));
  await change([frame, bar, lift, axis, ...scale, unit, level]);
  await until(S(1));
  await change([], [], pulse(level, C.cyan));
  await until(S(2));
  await change([...factor.parts, extra]);
  await until(S(3));
  await change([...divisions, oneFifth], P ? factor.parts : [], pulse(lift));
  await until(S(4));
  await change([], [], pulse(level, C.cyan), pulse(P ? oneFifth : factor.value));
  await countdown(card, 5);
  await until(S(6));
  await change([...division.parts, four], card.parts);
  await until(S(7));
  await change([...total.parts, endpoint], division.parts, pulse(four));
  await until(S(8));
  await change([], [], pulse(endpoint), pulse(lift));
  await until(S(9));
  await change([rule]);
  await until(S(10));
  await change([compare], [], pulse(total.value));
  await until(S(11));
  await change([], [], pulse(lift), pulse(extra));
  await finish(11);

}
