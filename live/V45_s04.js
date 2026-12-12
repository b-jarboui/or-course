// STEP 04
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

  // Approved V1 pause card, with the same twelve-dot countdown.
  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = new M.RoundedRectangle({
      width: w, height: h, cornerRadius: 0.22, color: C.amber, strokeWidth: 2.2
    });
    bg.setFill(C.card, 0.96);
    bg.moveTo([cx, cy, 0]);
    const head = T('YOUR TURN', 30, C.amber);
    head.moveTo([cx, cy + h / 2 - 0.42, 0]);
    const taskLine = (value, y) => {
      const label = T(value, 44, C.ink, true);
      if (label.getWidth() > w - 0.5) label.scale((w - 0.5) / label.getWidth());
      label.moveTo([cx, y, 0]);
      return label;
    };
    const a = taskLine(line1, cy + 0.38);
    const b = taskLine(line2, cy - 0.34);
    const r = 0.30, ry = cy - h / 2 + 0.55;
    const track = new M.Circle({ radius: r, color: C.grid, strokeWidth: 1.5 });
    track.moveTo([cx, ry, 0]);
    const dots = Array.from({ length: 12 }, (_, k) => {
      const angle = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.055, color: C.amber, strokeWidth: 0 });
      d.setFill(C.amber, 1);
      d.moveTo([cx + r * Math.cos(angle), ry + r * Math.sin(angle), 0]);
      return d;
    });
    return { face: [bg, head, a, b, track], dots };
  }

  async function countdown(card, i) {
    await until(S(i));
    await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), {
      lagRatio: 1, runTime: E(i) - S(i)
    }));
    card.dots.forEach(d => seen.delete(d));
  }

  const backdrop = panel();
  const width = W / 2 - 0.44, x = (width + 0.28) / 2;
  const signal = tag('FLAG', 0, 1.66, P ? 2.2 : 3.0, C.violet);
  const largeChoice = [
    ...branch(-0.30, 1.37, -x, 1.06, C.violet),
    ...choice('Large tent', -x, 0.82, width, large)
  ];
  const smallChoice = [
    ...branch(0.30, 1.37, x, 1.06, C.violet),
    ...choice('Small tent', x, 0.82, width, small)
  ];
  const tips = (cx, b, q) => [
    ...tag('Busy ' + b, cx - width * 0.25, 0.18, width * 0.48, busy, 24),
    ...tag('Quiet ' + q, cx + width * 0.25, 0.18, width * 0.48, quiet, 24)
  ];
  const largeTips = tips(-x, '+12', '−2');
  const smallTips = tips(x, '+6', '+4');
  const weights = tag('Average = busy share × profit + quiet share × profit',
    0, -1.42, W - 0.85, C.violet, 31);
  const left = ledger(-x, -1.36, width, 1.91, 'LARGE AVERAGE', large, [
    ['0.75 × 12 = 9', busy],
    ['0.25 × (−2) = −0.5', quiet],
    ['9 − 0.5 = 8.5 coins', C.green]
  ]);
  const right = ledger(x, -1.36, width, 1.91, 'SMALL AVERAGE', small, [
    ['0.75 × 6 = 4.5', busy],
    ['0.25 × 4 = 1', quiet],
    ['4.5 + 1 = 5.5 coins', C.ink]
  ]);
  const card = turnCard(x, -1.24 * stretch, width, P ? 3.55 : 2.15,
    'Small tent', 'Find its average');
  if (!P) {
    card.face[1].moveTo(at(x, -0.56));
    card.face[2].moveTo(at(x, -0.96));
    card.face[3].moveTo(at(x, -1.35));
    card.face[2].scale(0.77);
    card.face[3].scale(0.77);
  }
  const winner = rect(-x, 0.82, width + 0.12, 0.57, C.green, C.card, 0);

  await beat(0, { add: [backdrop, ...signal, ...largeChoice, ...smallChoice] });
  await beat(1, { add: weights, focus: [largeChoice[3], smallChoice[3]] });
  await beat(2, { drop: weights, add: [...largeTips.slice(0, 2), ...left.frame, left.lines[0]] });
  await beat(3, { add: [...largeTips.slice(2), left.lines[1]] });
  await beat(4, { add: [left.lines[2]], focus: [left.frame[0]] });
  await beat(5, { add: [...smallTips, ...card.face, ...card.dots] });
  await countdown(card, 6);
  await beat(7, { drop: card.face, add: [...right.frame, right.lines[0]] });
  await beat(8, { add: [right.lines[1]] });
  await beat(9, { add: [right.lines[2]] });
  await beat(10, { add: [winner], focus: [left.lines[2]] });
  await beat(11, { focus: [largeChoice[4]], color: C.green });
  await finish(11);
}
