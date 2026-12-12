// STEP 02
export default async function (L) {
  const { M, P, FW, C, S, E, until, play, T } = L;
  const W = FW - (P ? 0.8 : 1.1);
  const stretch = P ? 1.75 : 1;
  const busy = C.cyan, quiet = C.amber;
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

  function dayCard(x, y, w, h, color, flagged) {
    const card = rect(x, y, w, h, color, color, flagged ? 0.49 : 0.16);
    // A white mark keeps bulletin flags identifiable independently of crowd color.
    return flagged ? new M.VGroup(card, dot(x, y, Math.min(w, h) * 0.15, C.ink)) : card;
  }

  const backdrop = panel();
  const gridW = P ? W - 0.8 : 7.5;
  const dx = gridW / 10, dy = 0.32;
  const all = [], unflagged = [], selectedBusy = [], selectedQuiet = [], moves = [];
  for (let row = 0; row < 10; row++) {
    for (let col = 0; col < 10; col++) {
      const isBusy = row < 4;
      const flagged = row < 3 || row === 4;
      const color = isBusy ? busy : quiet;
      const x = (col - 4.5) * dx;
      const m = dayCard(x, 1.28 - row * dy, dx - 0.1, 0.25, color, flagged);
      all.push(m);
      if (flagged) {
        const y = isBusy ? 1.09 - row * dy : -0.04;
        (isBusy ? selectedBusy : selectedQuiet).push(m);
        moves.push([m, dayCard(x, y, dx - 0.1, 0.25, color, true)]);
      } else {
        unflagged.push(m);
      }
    }
  }
  const legend = [
    ...tag('40 busy', -W * 0.22, 1.77, W * 0.35, busy),
    ...tag('60 quiet', W * 0.22, 1.77, W * 0.35, quiet)
  ];
  const heading = tag('FLAGGED DAYS', 0, 1.71, W - 0.75, C.violet);
  const rack = rect(0, 0.54, gridW + 0.29, 1.65, C.violet, C.card, 0);
  const count = tag('30 busy + 10 quiet = 40 flagged', 0, -0.58, W - 0.75, C.violet);
  const fraction = tag('30 ÷ 40', 0, -1.53, W - 0.75, busy, 40);
  const simplified = tag('30 ÷ 40 = 3/4 = 75%', 0, -1.53, W - 0.75, busy, 42);
  const card = turnCard(0, -1.40 * stretch, Math.min(W - 0.35, 6.8), P ? 3.76 : 2.25,
    'What fraction were quiet?', 'Quiet flags ÷ all flags');
  if (!P) {
    // The grid occupies the upper stage in landscape. Spread the task over a low, wide card.
    card.face[1].moveTo(at(0, -0.66));
    card.face[2].moveTo(at(0, -1.05));
    card.face[3].moveTo(at(0, -1.48));
    card.face[2].scale(0.77);
    card.face[3].scale(0.77);
  }
  const solution = tag('10 ÷ 40 = 1/4 = 25%', 0, -1.53, W - 0.75, quiet, 42);

  await beat(0, { add: [backdrop, ...legend, ...all] });
  await beat(1, { drop: legend, add: heading });
  const sortTime = Math.min(0.55, (E(1) - S(1)) * 0.22);
  await play(
    ...unflagged.map(m => new M.FadeOut(m, { runTime: sortTime })),
    ...moves.map(([from, to]) => new M.Transform(from, to, { runTime: sortTime }))
  );
  unflagged.forEach(m => seen.delete(m));
  // Outline the selected cards without covering them.
  await play(new M.FadeIn(rack, { runTime: sortTime * 0.2 }));
  seen.add(rack);
  await beat(2, { add: count });
  await beat(3, { add: fraction, focus: selectedBusy, color: busy });
  await beat(4, { drop: fraction, add: simplified });
  await beat(5, { focus: [simplified[0]], color: busy });
  await beat(6, { drop: [...simplified, ...count], add: [...card.face, ...card.dots] });
  await countdown(card, 7);
  await beat(8, { drop: card.face, add: [...count, ...solution] });
  await beat(9, { focus: selectedQuiet, color: quiet });
  await beat(10, { focus: [rack, heading[0]], color: C.violet });
  await beat(11, { focus: [count[0]], color: busy });
  await finish(11);
}
