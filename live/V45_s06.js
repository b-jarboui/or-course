// STEP 06
export default async function (L) {
  const { M, P, FW, C, S, E, until, play, T } = L;
  const W = FW - (P ? 0.8 : 1.1);
  const stretch = P ? 1.75 : 1;
  const busy = C.cyan, quiet = C.amber, small = C.cyan, large = C.pink;
  const seen = new Set();
  const at = (x, y) => [x, y * stretch, 0];

  function text(value, x, y, width, { size = 34, color = C.ink, mono = false } = {}) {
    const label = T(value, size, color, mono, true);
    const scale = Math.min(1, width / label.getWidth());
    if (scale < 1) label.scale(scale);
    label.moveTo(at(x, y));
    return label;
  }

  function rect(x, y, width, height, color = C.grid, fill = C.card, alpha = 0.96) {
    const box = new M.RoundedRectangle({
      width, height: height * stretch, cornerRadius: Math.min(0.13, height * stretch / 3), color, strokeWidth: 2
    });
    box.setFill(fill, alpha);
    box.moveTo(at(x, y));
    return box;
  }

  function panel() {
    return rect(0, -0.20, W, 4.64);
  }

  function tag(value, x, y, width, color = C.ink, size = 30) {
    return [
      rect(x, y, width, 0.58, color),
      text(value, x, y, width - 0.24, { size, color })
    ];
  }

  function line(x1, y1, x2, y2, color = C.muted, strokeWidth = 2) {
    return new M.Line({ start: at(x1, y1), end: at(x2, y2), color, strokeWidth });
  }

  async function beat(i, { add = [], drop = [], focus = [], color = C.green } = {}) {
    await until(S(i));
    const span = Math.max(0, Math.min(E(i), S(i + 1) > S(i) ? S(i + 1) : E(i)) - S(i));
    const time = Math.min(0.55, span * 0.36);
    const options = { runTime: time };
    if (drop.length) {
      await play(...drop.map(m => new M.FadeOut(m, options)));
      drop.forEach(m => seen.delete(m));
    }
    if (add.length) {
      await play(...add.map(m => new M.FadeIn(m, options)));
      add.forEach(m => seen.add(m));
    }
    if (focus.length) {
      await play(...focus.map(m => new M.Indicate(m, {
        color, scaleFactor: 1.025, runTime: Math.min(0.65, span * 0.23)
      })));
    }
  }

  async function finish(i) {
    const time = Math.min(0.45, (E(i) - S(i)) * 0.18);
    await until(E(i) - time);
    await play(...Array.from(seen, m => new M.FadeOut(m, { runTime: time })));
    seen.clear();
  }

  function branch(x1, y1, x2, y2, color = C.muted) {
    const bend = (x1 + x2) / 2;
    return [
      line(x1, y1, bend, y1, color),
      line(bend, y1, bend, y2, color),
      line(bend, y2, x2, y2, color)
    ];
  }

  function ledger(x, y, w, h, heading, color, rows) {
    const headingY = y + h / 2 - 0.28;
    const frame = [
      rect(x, y, w, h, color),
      text(heading, x, headingY, w - 0.44, { size: 28, color }),
      line(x - w / 2 + 0.22, headingY - 0.28, x + w / 2 - 0.22, headingY - 0.28, color, 1)
    ];
    const lines = rows.map(([value, ink], i) => text(
      value, x, y + h / 2 - 0.72 - i * (h - 0.86) / rows.length,
      w - 0.44, { size: P ? 34 : 38, color: ink, mono: true }
    ));
    return { frame, lines };
  }

  const backdrop = panel();
  const width = W / 2 - 0.46, x = (width + 0.26) / 2;
  const bulletin = tag('BULLETIN PLAN', 0, 1.70, W * 0.49, C.violet);
  const folded = [
    ...branch(-0.32, 1.41, -x, 1.05, C.violet),
    ...branch(0.32, 1.41, x, 1.05, C.violet),
    ...tag('Flag: large', -x, 0.76, width, large),
    ...tag('No flag: small', x, 0.76, width, small)
  ];
  const baseline = tag('ONE TENT FOR ALL MARKET DAYS', 0, 1.67, W - 0.64, C.violet, 28);
  const rates = [
    ...tag('60% quiet', -x, 0.81, width, quiet),
    ...tag('40% busy', x, 0.81, width, busy)
  ];
  const a = ledger(-x, -0.91, width, 2.27, 'SMALL TENT', small, [
    ['0.60 × 4 = 2.4', quiet],
    ['0.40 × 6 = 2.4', busy],
    ['2.4 + 2.4 = 4.8', C.green]
  ]);
  const z = ledger(x, -0.91, width, 2.27, 'LARGE TENT', large, [
    ['0.60 × (−2) = −1.2', quiet],
    ['0.40 × 12 = 4.8', busy],
    ['4.8 − 1.2 = 3.6', C.ink]
  ]);

  await beat(0, { add: [backdrop, ...bulletin, ...folded] });
  await beat(1, { drop: [...bulletin, ...folded], add: [...baseline, ...rates, ...a.frame, ...z.frame] });
  await beat(2, { add: [a.lines[0]] });
  await beat(3, { add: a.lines.slice(1) });
  await beat(4, { add: [z.lines[0]] });
  await beat(5, { add: z.lines.slice(1) });
  await beat(6, { focus: [a.frame[0], a.lines[2]] });

  const start = -W / 2 + 0.56, span = W - 1.18;
  const unit = span / 6.3;
  const bar = (n, y, ink) => rect(start + n * unit / 2, y, n * unit, 0.38, ink, ink, 0.42);
  const bar1 = bar(4.8, 0.79, small);
  const bar2 = bar(6, -0.50, C.violet);
  const barNet = bar(4.8, -0.50, C.violet);
  const barLabels = [
    text('Without bulletin  ·  4.8', 0, 1.42, W - 0.8, { color: small, size: 32 }),
    text('With bulletin  ·  6 before fees', 0, 0.10, W - 0.8, { color: C.violet, size: 32 })
  ];
  const netLabel = text('With bulletin  ·  4.8 after fee', 0, 0.10, W - 0.8, { color: C.violet, size: 32 });
  const edge = start + unit * 4.8;
  const gap = [
    line(edge, 0.53, edge, -0.74, C.amber, 2),
    line(edge, -0.91, start + unit * 6, -0.91, C.amber, 3),
    line(start + unit * 6, -0.80, start + unit * 6, -1.02, C.amber, 3)
  ];
  const values = [
    tag('6 − 4.8 = 1.2 coins per day', 0, -1.75, W - 0.75, C.amber, 40),
    tag('VALUE OF SAMPLE INFORMATION   ·   1.2', 0, -1.75, W - 0.75, C.amber, 32),
    tag('6 − 1.2 = 4.8 coins per day', 0, -1.75, W - 0.75, C.green, 40),
    tag('Highest fee  ·  1.2 coins per day', 0, -1.75, W - 0.75, C.amber, 39)
  ];
  await beat(7, {
    drop: [...baseline, ...rates, ...a.frame, ...z.frame, ...a.lines, ...z.lines],
    add: [bar1, bar2, ...barLabels, ...gap, ...values[0]]
  });
  await beat(8, { drop: values[0], add: values[1] });
  await beat(9, { drop: [...gap, barLabels[1], ...values[1]], add: [netLabel, ...values[2]] });
  const shrinkTime = Math.min(0.45, (E(9) - S(9)) * 0.20);
  await play(new M.Transform(bar2, barNet, { runTime: shrinkTime }));
  const tie = line(edge, 1.05, edge, -0.79, C.green, 2.5);
  await beat(10, { add: [tie], focus: [bar1, bar2] });
  await beat(11, { drop: values[2], add: values[3] });
  await finish(11);
}
