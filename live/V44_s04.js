// STEP 04
export default async function (L) {
  const { M, S, E, until, play, T, P, C } = L;

  const pos = (x, y) => [x, y, 0];
  const live = new Set();

  function text(value, x, y, { size = 32, color = C.ink, width = P ? 6.6 : 12, mono = false } = {}) {
    const label = T(value, size, color, mono, true);
    const measured = label.getWidth();
    if (measured > width) label.scale(width / measured);
    label.moveTo(pos(x, y));
    return label;
  }

  function box(x, y, width, height, color = C.grid, fill = C.card) {
    const shape = new M.RoundedRectangle({ width, height, cornerRadius: 0.16, color, strokeWidth: 2 });
    shape.setFill(fill, 0.96);
    shape.moveTo(pos(x, y));
    return shape;
  }

  const duration = i => Math.min(0.8, Math.max(0.05, (E(i) - S(i)) * 0.42));

  async function change(i, { in: incoming = [], out: outgoing = [], pulse = [], color = C.ink } = {}) {
    await until(S(i));
    const enter = incoming.flat(Infinity);
    const leave = outgoing.flat(Infinity).filter(m => live.has(m));
    const focus = pulse.flat(Infinity).filter(m => live.has(m) && !leave.includes(m));
    const t = duration(i);
    if (leave.length) await play(...leave.map(m => new M.FadeOut(m, { runTime: t * 0.65 })));
    const animations = [
      ...enter.map(m => new M.FadeIn(m, { runTime: t })),
      ...focus.map(m => new M.Indicate(m, { color, scaleFactor: 1.04, runTime: t }))
    ];
    if (animations.length) await play(...animations);
    leave.forEach(m => live.delete(m));
    enter.forEach(m => live.add(m));
  }

  async function finish(last) {
    const end = E(last);
    const t = Math.min(0.55, (end - S(last)) * 0.16);
    await until(end - t);
    if (live.size) await play(...[...live].map(m => new M.FadeOut(m, { runTime: t })));
  }

  const line = (x1, y1, x2, y2, color = C.muted, strokeWidth = 2) =>
    new M.Line({ start: pos(x1, y1), end: pos(x2, y2), color, strokeWidth });

  function dot(x, y, radius, color) {
    const mark = new M.Circle({ radius, color, strokeWidth: 0 });
    mark.setFill(color, 1);
    mark.moveTo(pos(x, y));
    return mark;
  }


  const left = P ? -2.68 : -5.85, right = P ? 3.05 : 0.98;
  const bottom = P ? -0.88 : -2.04, top = P ? 3.65 : 1.58;
  const gX = p => left + (right - left) * p;
  const gY = v => bottom + (top - bottom) * (v + 2) / 14;
  const chartTitle = text('Expected profit (coins per day)', (left + right) / 2, top + 0.49,
    { size: 24, width: right - left + 0.32 });
  const xLabel = text('Busy-day chance p', (left + right) / 2, bottom - 0.70, { size: 22, color: C.cyan });
  const yTicks = [-2, 0, 5, 10, 12].map(v => [
    line(left, gY(v), right, gY(v), C.grid, 1.15),
    text(v < 0 ? '−2' : String(v), left - 0.34, gY(v) + 0.05,
      { size: 17, color: C.muted, width: 0.56, mono: true })
  ]);
  const xTicks = [0, 0.5, 1].map(p => [
    line(gX(p), bottom, gX(p), bottom - 0.10, C.muted),
    text(String(p), gX(p), bottom - 0.29, { size: 19, color: C.muted, width: 0.55, mono: true })
  ]);
  const axes = [chartTitle, xLabel, yTicks, xTicks,
    line(left, bottom, left, top, C.muted), line(left, bottom, right, bottom, C.muted)];
  const smallLine = line(gX(0), gY(4), gX(1), gY(6), C.cyan, 4);
  const largeLine = line(gX(0), gY(-2), gX(1), gY(12), C.pink, 4);
  const smallLabel = text('Small', gX(0.84), gY(5.68) - 0.32, { size: 23, color: C.cyan, width: 1.16 });
  const largeLabel = text('Large', gX(0.85), gY(9.9) + 0.36, { size: 23, color: C.pink, width: 1.16 });
  const guide = p => new M.DashedLine({ start: pos(gX(p), bottom), end: pos(gX(p), top),
    color: C.violet, strokeWidth: 2 });
  const slider = guide(0.4);
  const sliderDots = [dot(gX(0.4), gY(4.8), 0.070, C.cyan), dot(gX(0.4), gY(3.6), 0.070, C.pink)];
  const sliderLabel = text('0.4', gX(0.4) - 0.07, top - 0.24,
    { size: 18, color: C.violet, width: 0.58, mono: true });
  const panelX = P ? 0 : 4.09, panelY = P ? -3.35 : -0.20;
  const panelW = P ? 6.45 : 4.95, panelH = P ? 2.95 : 3.76;
  const panel = box(panelX, panelY, panelW, panelH);
  const panelTitle = text('Expected profit by tent', panelX, panelY + (P ? 1.02 : 1.46),
    { size: 28, width: panelW - 0.42 });
  const slot = (s, y, color = C.ink, size = 31) => text(s, panelX, panelY + y,
    { color, size, width: panelW - 0.48, mono: true });
  const quiet = slot('Quiet chance = 1 − p', 0.30, C.amber, 25);
  const smallFormula = slot('4(1 − p) + 6p', -0.31, C.cyan);
  const smallExpand = slot('4 − 4p + 6p = 4 + 2p', -0.31, C.cyan);
  const largeFormula = slot('−2(1 − p) + 12p', -0.94, C.pink);
  const largeExpand = slot('−2 + 2p + 12p = −2 + 14p', -0.94, C.pink);
  const equality = slot('4 + 2p = −2 + 14p', 0.30);
  const addTwo = slot('6 + 2p = 14p', -0.31);
  const subtract = slot('6 = 12p', -0.94);
  const divide = slot('p = 6 ÷ 12 = 0.5', -0.94, C.violet);
  const smallValue = slot('4 + 2 × 0.5 = 5', 0.30, C.cyan);
  const largeValue = slot('−2 + 14 × 0.5 = 5', -0.31, C.pink);
  const tieLabel = slot('5 coins each', -0.94, C.violet);
  const halo = new M.Circle({ radius: 0.19, color: C.ink, strokeWidth: 2 });
  halo.setFill(C.violet, 0.32);
  halo.moveTo(pos(gX(0.5), gY(5)));
  const tie = [halo, dot(gX(0.5), gY(5), 0.075, C.ink)];
  const leadSmall = slot('p < 0.5   Small leads', 0.25, C.cyan, 28);
  const leadLarge = slot('p > 0.5   Large leads', -0.43, C.pink, 28);

  await change(0, { in: [axes, smallLine, largeLine, smallLabel, largeLabel, slider, sliderDots, sliderLabel] });
  await change(1, { in: [panel, panelTitle, quiet], pulse: [xLabel], color: C.cyan });
  await change(2, { in: [smallFormula], pulse: [smallLine], color: C.cyan });
  await change(3, { out: [smallFormula], in: [smallExpand] });
  await change(4, { in: [largeFormula], pulse: [largeLine], color: C.pink });
  await change(5, { out: [largeFormula], in: [largeExpand] });
  await change(6, { out: [quiet], in: [equality] });
  await change(7, { out: [smallExpand, largeExpand], in: [addTwo, subtract] });
  await change(8, { out: [subtract, sliderDots, sliderLabel], in: [divide] });
  await play(
    new M.Transform(slider, guide(0.5), { runTime: duration(8) * 0.65 }),
    ...tie.map(m => new M.FadeIn(m, { runTime: duration(8) * 0.65 }))
  );
  tie.forEach(m => live.add(m));
  await change(9, { out: [equality], in: [smallValue], pulse: [tie[0]], color: C.cyan });
  await change(10, { out: [addTwo, divide], in: [largeValue, tieLabel], pulse: [tie[0]], color: C.pink });
  await change(11, { out: [smallValue, largeValue, tieLabel], in: [leadSmall, leadLarge] });
  await finish(11);
}
