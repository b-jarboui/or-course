// STEP 03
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

  function tag(value, x, y, width, color, height = 0.72, size = 25) {
    return [box(x, y, width, height, color), text(value, x, y + 0.05, { color, size, width: width - 0.28 })];
  }


  function days(yQuiet, yBusy, quiet, busy) {
    const centers = (count, step) => Array.from({ length: count }, (_, i) => (i - (count - 1) / 2) * step);
    const spacing = P ? 1.05 : 1.33;
    const w = P ? 0.91 : 1.16, h = P ? 1.25 : 0.92;
    const row = (n, y, value, color) => centers(n, spacing).map(x => [
      box(x, y, w, h, color),
      text(value, x, y + 0.05, { size: value.length > 3 ? 20 : 30, color, width: w - 0.17 })
    ]);
    return { quiet: row(6, yQuiet, quiet, C.amber), busy: row(4, yBusy, busy, C.cyan) };
  }

  function bars(rows, y) {
    const width = P ? 5.9 : 8.8;
    const x = -width / 2;
    return rows.map(({ name, amount, color, max }, i) => {
      const cy = y - i * (P ? 2.0 : 1.38);
      const length = width * amount / max;
      const fill = box(x + length / 2, cy, length, P ? 0.68 : 0.52, color, color);
      return [
        text(name, x + 1.05, cy + 0.66, { size: 25, color, width: 2.1 }),
        box(0, cy, width, P ? 0.68 : 0.52),
        fill,
        text(amount.toFixed(1), x + length - 0.48, cy + 0.04, { size: 23, color: C.bg, width: 0.85, mono: true })
      ];
    });
  }


  const day = days(P ? 1.42 : 0.68, P ? -0.29 : -0.67, '−2', '+12');
  const heading = text('Large tent · 10 days', 0, P ? 3.08 : 1.83, { size: 38, color: C.pink });
  const qX = P ? 0 : -2.76, bX = P ? 0 : 2.76;
  const qY = P ? -1.86 : -1.79, bY = P ? -2.90 : -1.79;
  const quiet = tag('−2 × 0.6 = −1.2', qX, qY, P ? 5.8 : 4.6, C.amber, 0.79, 33);
  const busy = tag('12 × 0.4 = 4.8', bX, bY, P ? 5.8 : 4.6, C.cyan, 0.79, 33);
  const average = tag('4.8 − 1.2 = 3.6 coins', 0, P ? -4.08 : -2.64, P ? 6.0 : 5.4, C.pink, 0.77, 32);

  // The V1 practice card keeps its prompt and countdown in fixed positions.
  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = box(cx, cy, w, h, C.amber);
    const head = text('YOUR TURN', cx, cy + h / 2 - 0.47, { size: 30, color: C.amber });
    const lineAt = (s, y, color = C.ink) => text(s, cx, y, { size: 43, color, width: w - 0.56 });
    const y2 = cy - 0.37;
    const a = lineAt(line1, cy + 0.46);
    const b = lineAt(line2, y2);
    const r = 0.30, ry = cy - h / 2 + 0.57;
    const track = new M.Circle({ radius: r, color: C.grid, strokeWidth: 1.5 });
    track.moveTo(pos(cx, ry));
    const dots = Array.from({ length: 12 }, (_, k) => {
      const angle = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.055, color: C.amber, strokeWidth: 0 });
      d.setFill(C.amber, 1);
      d.moveTo(pos(cx + r * Math.cos(angle), ry + r * Math.sin(angle)));
      return d;
    });
    return { parts: [bg, head, a, track], b, dots, lineAt, y2 };
  }

  async function countdown(card, i) {
    await until(S(i));
    await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), {
      lagRatio: 1, runTime: E(i) - S(i)
    }));
    card.dots.forEach(d => live.delete(d));
  }

  const card = turnCard(0, 0, P ? 6.45 : 8.1, P ? 5.9 : 4.15,
    'Quiet  +4     Busy  +6', '4 × 0.6 + 6 × 0.4 = ?');
  const quietAnswer = card.lineAt('4 × 0.6 = 2.4 coins', card.y2, C.amber);
  const results = bars([
    { name: 'Small tent', amount: 4.8, color: C.cyan, max: 5 },
    { name: 'Large tent', amount: 3.6, color: C.pink, max: 5 }
  ], P ? -0.92 : -0.33);
  const busyAnswer = tag('6 × 0.4 = 2.4', 0, P ? 2.62 : 1.78, 4.8, C.cyan, 0.84, 31);
  const smallTotal = text('2.4 + 2.4 = 4.8 coins', 0, P ? 1.42 : 0.94, { size: 36, mono: true });

  await change(0, { in: [heading, day.quiet, day.busy] });
  await change(1, { pulse: [day.quiet[0][0], day.busy[0][0]], color: C.ink });
  await change(2, { in: [quiet], pulse: [day.quiet.map(([shape]) => shape)], color: C.amber });
  await change(3, { in: [busy], pulse: [day.busy.map(([shape]) => shape)], color: C.cyan });
  await change(4, { in: [average] });
  await change(5, { pulse: [average[0]], color: C.pink });
  await change(6, { out: [heading, day.quiet, day.busy, quiet, busy, average], in: [card.parts, card.b, card.dots] });
  await countdown(card, 7);
  await change(8, { out: [card.b], in: [quietAnswer] });
  await change(9, { out: [card.parts, quietAnswer], in: [busyAnswer, smallTotal, results] });
  await change(10, { pulse: [busyAnswer[0], smallTotal], color: C.amber });
  await change(11, { pulse: [results.map(row => row[2])], color: C.violet });
  await finish(11);
}
