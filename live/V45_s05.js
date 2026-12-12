// STEP 05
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

  function dot(x, y, radius, color) {
    const d = new M.Circle({ radius, color, strokeWidth: 0 });
    d.setFill(color, 1);
    d.moveTo(at(x, y));
    return d;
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

  function choice(label, x, y, w, color) {
    const side = P ? 0.29 : 0.32;
    const mark = new M.Square({ sideLength: side, color, strokeWidth: 2.5 });
    mark.setFill(C.card, 1);
    mark.moveTo(at(x - w / 2 + side / 2 + 0.14, y));
    return [
      rect(x, y, w, 0.47, color),
      mark,
      text(label, x + side / 2 + 0.06, y, w - side - 0.41, { size: 26, color })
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

  function dayCard(x, y, w, h, color, flagged) {
    const card = rect(x, y, w, h, color, color, flagged ? 0.49 : 0.16);
    // A white mark keeps bulletin flags identifiable independently of crowd color.
    return flagged ? new M.VGroup(card, dot(x, y, Math.min(w, h) * 0.15, C.ink)) : card;
  }

  const backdrop = panel();
  const heading = tag('NO FLAG', 0, 1.74, W - 0.72, C.violet);
  const width = W / 2 - 0.45, x = (width + 0.28) / 2;
  const tileW = (width - 0.50) / 10;
  const tiles = (cx, n, ink) => Array.from({ length: n }, (_, i) => dayCard(
    cx + (i % 10 - 4.5) * tileW, 0.82 - Math.floor(i / 10) * 0.20, tileW - 0.025, 0.14, ink, false
  ));
  const b = [
    rect(-x, 0.49, width, 1.64, busy, busy, 0.08),
    ...tiles(-x, 10, busy),
    text('40 − 30 = 10 busy', -x, 1.10, width - 0.24, { color: busy, size: 27 })
  ];
  const q = [
    rect(x, 0.49, width, 1.64, quiet, quiet, 0.08),
    ...tiles(x, 50, quiet),
    text('60 − 10 = 50 quiet', x, 1.10, width - 0.24, { color: quiet, size: 27 })
  ];
  const chances = [
    text('10 + 50 = 60 days', 0, -0.65, W - 0.65, { color: C.violet, size: 37 }),
    ...tag('10/60 busy', -x, -1.45, width, busy, 36),
    ...tag('50/60 quiet', x, -1.45, width, quiet, 36)
  ];
  const a = ledger(-x, -1.34, width, 1.87, 'SMALL TENT', small, [
    ['10 × 6 = 60', busy],
    ['50 × 4 = 200', quiet],
    ['260 ÷ 60 = 13/3', C.green]
  ]);
  const z = ledger(x, -1.34, width, 1.87, 'LARGE TENT', large, [
    ['10 × 12 = 120', busy],
    ['50 × (−2) = −100', quiet],
    ['20 ÷ 60 = 1/3', C.ink]
  ]);

  await beat(0, { add: [backdrop, ...heading] });
  await beat(1, { add: b });
  await beat(2, { add: q });
  await beat(3, { add: chances });
  await beat(4, { drop: chances, add: [...a.frame, ...a.lines.slice(0, 2)] });
  await beat(5, { add: [a.lines[2]] });
  await beat(6, { add: [...z.frame, ...z.lines.slice(0, 2)] });
  await beat(7, { add: [z.lines[2]], focus: [a.frame[0]] });

  const core = tag('BULLETIN', 0, 1.70, W * 0.45, C.violet);
  const folded = [
    ...branch(-0.32, 1.41, -x, 1.06, C.violet),
    ...branch(0.32, 1.41, x, 1.06, C.violet),
    ...tag('FLAG', -x, 0.77, width, C.violet),
    ...tag('NO FLAG', x, 0.77, width, C.violet),
    ...choice('Book large', -x, 0.08, width, large),
    ...choice('Book small', x, 0.08, width, small)
  ];
  const flagPay = tag('0.40 × 8.5 = 3.4', -x, -0.78, width, large, 34);
  const clearPay = tag('0.60 × (13/3) = 2.6', x, -0.78, width, small, 34);
  const total = tag('3.4 + 2.6 = 6 coins per day', 0, -1.76, W - 0.72, C.green, 43);
  await beat(8, { drop: [...heading, ...b, ...q, ...a.frame, ...z.frame, ...a.lines, ...z.lines], add: [...core, ...folded] });
  await beat(9, { add: flagPay });
  await beat(10, { add: clearPay });
  await beat(11, { add: total });
  await finish(11);
}
