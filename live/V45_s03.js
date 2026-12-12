// STEP 03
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

  const backdrop = panel();
  const col = [-0.34, -0.01, 0.32].map(f => f * W);
  const cw = W * 0.30;
  const titles = ['Crowd chance', 'Flag rate', 'Flagged share'].map((s, i) =>
    text(s, col[i], 1.72, cw, { color: C.muted, size: 28 })
  );
  const makeRow = (name, y, color) => [
    rect(0, y, W - 0.46, 0.97, color, color, 0.085),
    text(name, col[0], y + 0.23, cw, { color, size: 26 })
  ];
  const by = 0.90, qy = -0.27;
  const b = makeRow('BUSY', by, busy), q = makeRow('QUIET', qy, quiet);
  const cell = (value, c, y, color) => text(value, col[c], y, cw - 0.13, { color, size: 38, mono: true });
  const b0 = cell('40/100 = 0.40', 0, by - 0.16, busy);
  const b1 = cell('30/40 = 0.75', 1, by, busy);
  const b2 = cell('0.30', 2, by, busy);
  const q0 = cell('60/100 = 0.60', 0, qy - 0.16, quiet);
  const q1 = cell('10/60 = 1/6', 1, qy, quiet);
  const q2 = cell('0.10', 2, qy, quiet);
  const product = (value, color) => tag(value, 0, -1.37, W - 0.65, color, 38);
  const busyProduct = product('0.40 × 0.75 = 0.30', busy);
  const quietProduct = product('0.60 × (1/6) = 0.10', quiet);
  const width = W - 0.74;
  const segments = [
    rect(-width / 8, -1.10, width * 0.75, 0.42, busy, busy, 0.34),
    rect(width * 0.375, -1.10, width * 0.25, 0.42, quiet, quiet, 0.34),
    text('0.30', -width / 8, -1.10, width * 0.70, { color: busy, size: 28 }),
    text('0.10', width * 0.375, -1.10, width * 0.23, { color: quiet, size: 28 })
  ];
  const total = tag('0.30 + 0.10 = 0.40', 0, -1.89, width, C.violet, 31);
  const divide = tag('0.30 ÷ 0.40 = 3/4', 0, -1.89, width, C.green, 35);
  const bayes = tag('(0.40 × 0.75) ÷ (0.40 × 0.75 + 0.60 × 1/6) = 0.75',
    0, -1.89, width, C.green, 34);
  const flagsInBusy = rect(col[1], by, cw, 0.62, busy, C.card, 0);
  const busyInFlags = rect(-width / 8, -1.10, width * 0.75, 0.49, C.green, C.card, 0);

  await beat(0, { add: [backdrop, ...b, ...q] });
  await beat(1, { add: titles });
  await beat(2, { add: [b0] });
  await beat(3, { add: [b1] });
  await beat(4, { add: [b2, ...busyProduct] });
  await beat(5, { drop: busyProduct, add: [q0, q1] });
  await beat(6, { add: [q2, ...quietProduct] });
  await beat(7, { drop: quietProduct, add: [...segments, ...total] });
  await beat(8, { drop: total, add: divide, focus: [segments[0]], color: busy });
  await beat(9, { drop: divide, add: bayes });
  await beat(10, { add: [flagsInBusy, busyInFlags] });
  await beat(11, { focus: [bayes[0]], color: C.green });
  await finish(11);
}
