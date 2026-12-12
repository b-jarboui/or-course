// STEP 05
export default async function (L) {
  const { M, S, E, until, play, T, P, C } = L;
  const blue = C.cyan, orange = '#fb923c', purple = C.violet;
  const gold = C.amber, green = C.green || '#86efac';
  const light = C.ink, muted = '#a6b4d7', grid = '#39486b', dark = '#141d34';
  const width = P ? 7.25 : 12.65;
  const top = P ? 4.22 : 2.13;
  const bottom = P ? -4.78 : -2.66;
  const footerY = P ? -3.85 : -2.13;
  const live = new Set();
  const beat = [];
  const pos = (x, y) => [x, y, 0];

  function box(x, y, w, h, color = grid, fill = dark, opacity = 0.96, sw = 1.5) {
    const m = new M.RoundedRectangle({
      width: w, height: h, cornerRadius: Math.min(0.17, h / 4), color, strokeWidth: sw
    });
    m.setFill(fill, opacity);
    m.moveTo(pos(x, y));
    return m;
  }

  function text(s, x, y, size = 32, color = light, w = width - 0.5, h = 0.62) {
    const m = T(String(s), size, color, false, true);
    const scale = Math.min(1, w / Math.max(m.getWidth(), 0.001), h / Math.max(m.getHeight(), 0.001));
    if (scale < 1) m.scale(scale);
    m.moveTo(pos(x, y));
    return m;
  }

  function circle(x, y, radius, color, fill = color, opacity = 1, strokeWidth = 1.5) {
    const m = new M.Circle({radius, color, strokeWidth});
    m.setFill(fill, opacity);
    m.moveTo(pos(x, y));
    return m;
  }

  function line(x1, y1, x2, y2, color = grid, strokeWidth = 2) {
    return new M.Line({start: pos(x1, y1), end: pos(x2, y2), color, strokeWidth});
  }

  function arrow(x1, y1, x2, y2, color = gold) {
    const length = Math.hypot(x2 - x1, y2 - y1);
    const tip = Math.min(0.13, length * 0.35);
    const ux = (x2 - x1) / length, uy = (y2 - y1) / length;
    const bx = x2 - ux * tip, by = y2 - uy * tip;
    return new M.VGroup(
      line(x1, y1, x2, y2, color, 3),
      line(x2, y2, bx - uy * tip / 2, by + ux * tip / 2, color, 3),
      line(x2, y2, bx + uy * tip / 2, by - ux * tip / 2, color, 3)
    );
  }

  function panel() {
    return box(0, (top + bottom) / 2, width, top - bottom, grid, '#0d1629', 0.78);
  }

  function tag(s, x, y, w, color = gold, h = 0.66, size = 31) {
    return new M.VGroup(
      box(x, y, w, h, color),
      text(s, x, y + 0.025, size, color, w - 0.28, h - 0.15)
    );
  }

  let footer = null;
  let route = null;

  async function scene({in: enter = [], out: leave = [], pulse = [], color = gold, shift = 0} = {}) {
    const exits = [...new Set(leave)].filter(m => live.has(m));
    const entries = [...new Set(enter)].filter(m => !live.has(m));
    const cues = [...new Set(pulse)].filter(m => live.has(m) && !exits.includes(m));
    const animations = [
      ...exits.map(m => new M.FadeOut(m, {runTime: motion})),
      ...entries.map(m => new M.FadeIn(m, {runTime: motion, shift: pos(shift, 0)})),
      ...cues.map(m => new M.Indicate(m, {color, scaleFactor: 1.035, runTime: motion}))
    ];
    if (animations.length) await play(...animations);
    exits.forEach(m => live.delete(m));
    entries.forEach(m => live.add(m));
  }

  function showBeat(i, ...items) {
    beat[i] = () => scene({in: items});
  }

  function focus(i, ...items) {
    beat[i] = () => scene({pulse: items});
  }

  async function note(s, color = gold, pulse = [], enter = [], path = null) {
    const next = tag(s, 0, footerY, width - 0.58, color, P ? 0.94 : 0.7, P ? 36 : 32);
    await scene({
      in: [next, ...enter, ...(path ? [path] : [])],
      out: [footer, route], pulse, color
    });
    footer = next;
    route = path;
  }

  function labelBeat(i, s, color = gold, ...pulse) {
    beat[i] = () => note(s, color, pulse);
  }

  async function reset(...items) {
    await scene({out: [...live]});
    footer = null;
    route = null;
    await scene({in: items});
  }

  let motion = 0.52;

  // V1's two-line card and twelve-dot countdown.
  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = box(cx, cy, w, h, gold, C.card, 0.98, 2.2);
    const head = text('YOUR TURN', cx, cy + h / 2 - 0.40, 29, gold, w - 0.5);
    const a = text(line1, cx, cy + 0.34, 43, light, w - 0.5, 0.57);
    const b = text(line2, cx, cy - 0.34, 43, light, w - 0.5, 0.57);
    const r = 0.30, ry = cy - h / 2 + 0.57;
    const track = circle(cx, ry, r, grid, grid, 0);
    const dots = Array.from({length: 12}, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      return circle(cx + r * Math.cos(ang), ry + r * Math.sin(ang), 0.055, gold, gold, 1, 0);
    });
    return {parts: [bg, head, a, b, track], dots};
  }

  function exercise(card, setup, pause, resume) {
    beat[setup] = () => scene({out: [footer, route], in: [...card.parts, ...card.dots]});
    beat[pause] = async i => {
      await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), {
        lagRatio: 1, runTime: E(i) - S(i)
      }));
      card.dots.forEach(d => live.delete(d));
    };
    beat[resume] = () => scene({out: card.parts});
  }

  function table(labels, colors, cols = 6, options = {}) {
    const w = options.w || width;
    const cx = options.x || 0;
    const left = cx - w / 2 + 0.23;
    const labelW = P ? 1.50 : (options.labelW || 1.98);
    const dx = (w - 0.46 - labelW) / cols;
    const dy = options.dy || (P ? 1.06 : 0.62);
    const y = options.y ?? (P ? 2.55 : 0.88);
    const xs = Array.from({length: cols}, (_, j) => left + labelW + (j + 0.5) * dx);
    const ys = labels.map((_, r) => y - r * dy);
    const capTitle = text(options.title || 'Remaining capacity', cx, y + dy * (P ? 1.34 : 1.64), 30, muted, w - 1);
    const headers = xs.map((x, j) => text(j, x, y + dy * 0.88, 35, blue, dx - 0.10));
    const names = labels.map((label, r) => tag(
      label, left + labelW / 2, ys[r], labelW - 0.12, colors[r], dy * 0.76, P ? 25 : 27
    ));
    const cells = ys.map((cy, r) => xs.map(x =>
      box(x, cy, dx - 0.10, dy * 0.76, colors[r], '#17223c', 0.96, 1)));
    const values = labels.map(() => []);

    function value(r, c, number, decision) {
      const x = xs[c], cy = ys[r];
      const info = [
        text(number, x - (decision ? dx * 0.12 : 0), cy + 0.025, 38, light, dx * 0.57, dy * 0.55)
      ];
      if (decision) {
        info.push(text(decision, x + dx * 0.28, cy + 0.01, 18,
          decision === 'T' ? green : muted, dx * 0.25, dy * 0.4));
      }
      values[r][c] = info;
      return info;
    }

    function row(r, numbers, choices = '') {
      return numbers.flatMap((n, c) => value(r, c, n, choices[c]));
    }

    function link(r, c, next, target, color) {
      const x = xs[c], dest = xs[target];
      const y1 = ys[r] - dy * 0.23, y2 = ys[next] + dy * 0.21;
      const offset = Math.abs(x - dest) < 0.01 ? dx * 0.30 : 0;
      const mid = (y1 + y2) / 2;
      if (offset) return arrow(x + offset, y1, dest + offset, y2, color);
      return new M.VGroup(
        line(x, y1, x, mid, color, 2.4),
        line(x, mid, dest, mid, color, 2.4),
        arrow(dest, mid, dest, y2, color)
      );
    }

    return {xs, ys, names, cells, values, value, row, link, header: [capTitle, ...headers], headers,
      frame: [capTitle, ...headers, ...names, ...cells.flat()]};
  }

  const backdrop = panel();
  const t = table(['A', 'B', 'C', 'After C'], [blue, orange, purple, muted], 6,
    P ? {y: 2.62, dy: 0.88} : {x: -2.26, w: 7.91, labelW: 1.12});
  const lower = [
    ...t.row(2, [0, 0, 0, 0, 6, 6], 'LLLLTT'),
    ...t.row(3, [0, 0, 0, 0, 0, 0])
  ];
  const legendX = P ? 0 : 3.92;
  const legendY = P ? -0.86 : 0.74;
  const takeLegend = tag('T  Take', legendX - 0.94, legendY, 1.72, green, 0.67, 24);
  const leaveLegend = tag('L  Leave', legendX + 0.94, legendY, 1.72, muted, 0.67, 24);
  const card = P
    ? turnCard(0, -2.48, 6.55, 3.42, 'B with capacity 5', 'Compare Leave and Take')
    : turnCard(3.92, 0.03, 4.43, 3.54, 'B with capacity 5', 'Compare Leave and Take');
  const bc = t.cells[1], ac = t.cells[0];

  function add(i, r, c, n, choice, caption) {
    const value = t.value(r, c, n, choice);
    beat[i] = () => note(caption, choice === 'T' ? green : gold, [t.cells[r][c]], value);
  }

  function compare(i, r, c, dest, s, color) {
    beat[i] = () => note(s, color, [t.cells[r + 1][dest]], [], t.link(r, c, r + 1, dest, color));
  }

  showBeat(0, backdrop, ...t.frame, ...lower, takeLegend, leaveLegend);
  focus(1, t.names[1]);
  focus(2, ...bc.slice(0, 3));
  focus(3, ...t.cells[2].slice(0, 3));
  showBeat(4, ...[0, 1, 2].flatMap(j => t.value(1, j, 0, 'L')));
  add(5, 1, 3, 4, 'T', 'B at 3 · Take earns 4');
  focus(6, bc[4]);
  compare(7, 1, 4, 4, 'Leave B: 6 coins', muted);
  compare(8, 1, 4, 1, 'Take B: 4 − 3 = 1 space', orange);
  focus(9, ...t.values[2][1]);
  compare(10, 1, 4, 1, 'Take B: 4 + 0 = 4 coins', orange);
  add(11, 1, 4, 6, 'L', '6 > 4 · Leave B');
  focus(12, bc[5]);
  exercise(card, 13, 14, 15);
  const revealCard = beat[13], removeCard = beat[15];
  beat[13] = async () => {
    await scene({out: [takeLegend, leaveLegend]});
    await revealCard();
  };
  beat[15] = async () => {
    await removeCard();
    await scene({in: [takeLegend, leaveLegend], pulse: [bc[5]]});
  };
  compare(16, 1, 5, 5, 'Leave B: 6 coins', muted);
  compare(17, 1, 5, 2, 'Take B: 5 − 3 = 2 spaces', orange);
  focus(18, ...t.values[2][2]);
  compare(19, 1, 5, 2, 'Take B: 4 + 0 = 4 coins', orange);
  labelBeat(20, '6 > 4', gold, bc[5]);
  add(21, 1, 5, 6, 'L', 'Leave B · 6 coins');
  focus(22, ...t.values[1].flat());
  focus(23, t.names[0]);
  labelBeat(24, 'A: 2 units · 3 coins', blue, t.names[0]);
  focus(25, ac[0], ac[1]);
  showBeat(26, ...t.value(0, 0, 0, 'L'), ...t.value(0, 1, 0, 'L'));
  compare(27, 0, 2, 2, 'Leave A: 0 coins', muted);
  compare(28, 0, 2, 0, 'Take A: 2 − 2 = 0 spaces', blue);
  compare(29, 0, 2, 0, 'Take A: 3 + 0 = 3 coins', blue);
  add(30, 0, 2, 3, 'T', '3 > 0 · Take A');
  compare(31, 0, 3, 3, 'Leave A: 4 coins', muted);
  compare(32, 0, 3, 1, 'Take A: 3 − 2 = 1 space', blue);
  compare(33, 0, 3, 1, 'Take A: 3 + 0 = 3 coins', blue);
  add(34, 0, 3, 4, 'L', '4 > 3 · Leave A');
  compare(35, 0, 4, 4, 'Leave A: 6 coins', muted);
  compare(36, 0, 4, 2, 'Take A: 4 − 2 = 2 spaces', blue);
  compare(37, 0, 4, 2, 'Take A: 3 + 0 = 3 coins', blue);
  add(38, 0, 4, 6, 'L', '6 > 3 · Leave A');
  focus(39, t.headers[5], ac[5]);
  compare(40, 0, 5, 5, 'Leave A: 6 coins', muted);
  compare(41, 0, 5, 3, 'Take A: 5 − 2 = 3 spaces', blue);
  focus(42, bc[3]);
  focus(43, ...t.values[1][3]);
  compare(44, 0, 5, 3, '3 now + 4 later', blue);
  labelBeat(45, '3 + 4 = 7 coins', gold, ac[5]);
  add(46, 0, 5, 7, 'T', '7 > 6 · Take A');
  focus(47, ac[5], ...t.values[0][5]);
  labelBeat(48, 'Dynamic programming', blue, ...t.names);
  focus(49, ...t.values[3].flat(), ...t.values[2].flat());
  labelBeat(50, 'Calculate from the bottom row upward', blue, ...t.names.slice().reverse());
  labelBeat(51, 'Each cell stores best future earnings', muted, ...t.values[0].flat());
  labelBeat(52, '7 coins · Which parcels earn them?', gold, ...t.values[0][5]);

  for (let i = 0; i < beat.length; i++) {
    await until(S(i));
    motion = Math.min(0.56, (E(i) - S(i)) * 0.26);
    await beat[i](i);
  }
  motion = Math.min(0.45, (E(beat.length - 1) - S(beat.length - 1)) * 0.23);
  await until(E(beat.length - 1) - motion);
  await scene({out: [...live]});
}
