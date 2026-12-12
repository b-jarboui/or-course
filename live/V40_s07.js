// STEP 07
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

  function parcel(name, x, y, w, h, color) {
    return new M.VGroup(
      box(x, y, w, h, color, color, 0.28, 2.3),
      line(x - w * 0.27, y + h * 0.29, x + w * 0.27, y + h * 0.29, color, 2),
      text(name, x, y - 0.035, 43, color, w - 0.13, h * 0.54)
    );
  }

  function van(x, y, scale = 1, capacity = 5) {
    const X = n => x + n * scale;
    const Y = n => y + n * scale;
    const body = box(X(-0.25), y, 6.9 * scale, 2.22 * scale, blue, '#152b45', 1, 2.3);
    const cab = new M.Polygon({
      vertices: [[2.95, 0.62], [3.67, 0.62], [4.18, 0.02], [4.18, -1.05], [2.95, -1.05]]
        .map(([dx, dy]) => pos(X(dx), Y(dy))),
      color: blue, strokeWidth: 2.3
    });
    cab.setFill('#213952', 1);
    const shell = new M.VGroup(
      body, cab, box(X(3.53), Y(0.14), 0.67 * scale, 0.35 * scale, blue, blue, 0.23),
      box(X(4.09), Y(-0.55), 0.18 * scale, 0.17 * scale, gold, gold, 1),
      ...[-2.48, 2.98].flatMap(dx => [
        circle(X(dx), Y(-1.12), 0.39 * scale, muted, '#0b1020'),
        circle(X(dx), Y(-1.12), 0.13 * scale, blue, '#29425e')
      ])
    );
    const slots = Array.from({length: capacity}, (_, i) =>
      box(X(-2.95 + i * 1.33), y, 1.26 * scale, 1.37 * scale, green, green, 0.11));
    const cargo = (name, start, count, color) => parcel(
      name, X(-2.95 + (start + (count - 1) / 2) * 1.33), y,
      (1.33 * count - 0.12) * scale, 1.22 * scale, color
    );
    return {shell, slots, cargo};
  }

  function stages(names, colors, y) {
    const dx = P ? 2.1 : 3.0;
    const xs = names.map((_, j) => (j - (names.length - 1) / 2) * dx);
    const cards = names.map((name, j) => tag(name, xs[j], y, dx - 0.52, colors[j], 0.85, 31));
    const links = xs.slice(1).map((x, j) => arrow(xs[j] + dx / 2 - 0.16, y, x - dx / 2 + 0.16, y, muted));
    return {cards, links};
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
  const bx = P ? 0 : -2.08, by = P ? 1.15 : -0.02;
  const benchW = P ? 6.35 : 7.45;
  const workshop = new M.VGroup(
    box(bx, by + 0.63, benchW, P ? 3.76 : 2.61, grid, '#172238'),
    box(bx, by - 0.51, benchW - 0.26, 0.28, '#d9aa76', '#8c5b38'),
    box(bx - benchW * 0.37, by - 0.97, 0.26, 0.65, '#c39066', '#71492f'),
    box(bx + benchW * 0.37, by - 0.97, 0.26, 0.65, '#c39066', '#71492f'),
    text('Repair workshop', bx, P ? 3.22 : 1.61, 36, light, benchW - 0.5)
  );
  const sx = bx - (P ? 1.56 : 1.82), lx = bx + (P ? 1.56 : 1.82);
  const small = new M.VGroup(
    circle(sx - 0.56, by + 0.25, 0.30, blue, blue, 0.29),
    line(sx - 0.32, by + 0.25, sx + 0.48, by + 0.25, blue, 8),
    circle(sx + 0.53, by + 0.25, 0.18, blue, dark, 1, 3)
  );
  const large = new M.VGroup(
    box(lx, by + 0.17, 1.45, 0.84, orange, '#7e4730'),
    box(lx + 0.86, by + 0.10, 0.30, 0.27, orange, orange, 0.48),
    circle(lx - 0.44, by + 0.16, 0.22, orange, dark),
    ...[0.02, 0.22, 0.42].map(dx => line(lx + dx, by - 0.08, lx + dx, by + 0.40, orange, 2))
  );
  const parts = [small, large];
  const labels = [tag('Small repair', sx, by + 1.15, 2.74, blue, 0.59, 28),
    tag('Large repair', lx, by + 1.15, 2.74, orange, 0.59, 28)];
  const prices = [tag('1 hour · 2 coins', sx, by + 0.63, 2.72, gold, 0.43, 23),
    tag('3 hours · 5 coins', lx, by + 0.63, 2.72, gold, 0.43, 23)];
  const hx = P ? 0 : 3.94, hy = P ? -1.84 : -0.05;
  const hours = tag('3 hours available', hx, hy + 0.85, P ? 4.7 : 3.99, green, 0.65, 28);
  const slots = [1, 2, 3].map((h, j) => tag(h + ' h', hx + (j - 1) * 1.16, hy, 1.08, green, 0.75, 25));
  const filled = tag('Large repair · 3 hours', hx, hy, 3.39, orange, 0.73, 27);

  const t = table(['Small', 'Large', 'Finished'], [blue, orange, muted], 4,
    P ? {y: 2.46, dy: 0.93, title: 'Hours remaining'} :
      {x: -2.28, w: 7.87, title: 'Hours remaining'});
  const end = t.row(2, [0, 0, 0, 0]);
  const bigMiss = [0, 1, 2].flatMap(j => t.value(1, j, 0, 'L'));
  const bigWin = t.value(1, 3, 5, 'T');
  const small0 = t.value(0, 0, 0, 'L'), small1 = t.value(0, 1, 2, 'T');
  const small2 = t.value(0, 2, 2, 'T'), small3 = t.value(0, 3, 5, 'L');
  const legX = P ? 0 : 3.88, legY = P ? -0.73 : 0.86;
  const legend = tag('T  Take     L  Leave', legX, legY, 3.50, muted, 0.70, 25);
  const card = P
    ? turnCard(0, -2.52, 6.55, 3.42, '3 hours available', 'Take or leave the small repair?')
    : turnCard(3.91, 0.02, 4.45, 3.56, '3 hours available', 'Take or leave the small repair?');
  const path1 = t.link(0, 3, 1, 3, gold), path2 = t.link(1, 3, 2, 0, gold);
  const backX = P ? -3.48 : -6.08;
  const backwards = arrow(backX, t.ys[2] - 0.13, backX, t.ys[0] + 0.18, blue);

  function compare(i, r, c, dest, s, color) {
    beat[i] = () => note(s, color, [t.cells[r + 1][dest]], [], t.link(r, c, r + 1, dest, color));
  }

  showBeat(0, backdrop, workshop);
  showBeat(1, hours, ...slots);
  showBeat(2, ...parts);
  beat[3] = () => note('Small repair: 1 hour', blue, [small], [labels[0]]);
  showBeat(4, prices[0]);
  beat[5] = () => note('Large repair: 3 hours', orange, [large], [labels[1]]);
  showBeat(6, prices[1]);
  labelBeat(7, 'Finish the whole job to earn its coins', muted, ...parts);
  labelBeat(8, 'Each job is available once', muted, ...labels);
  focus(9, hours);
  labelBeat(10, '1 + 3 = 4 hours for both jobs', gold, ...prices);
  labelBeat(11, '4 hours > 3 hours available', gold, hours);
  focus(12, ...slots);
  labelBeat(13, 'Compare the jobs with dynamic programming', blue, ...labels);
  labelBeat(14, 'Stages: small repair and large repair', blue, ...labels);
  labelBeat(15, 'State: working hours remaining', green, ...slots);
  beat[16] = () => reset(backdrop, ...t.frame, legend);
  showBeat(17, ...end);
  focus(18, t.names[2], ...end);
  focus(19, t.names[1]);
  labelBeat(20, 'Large repair needs 3 hours', orange, t.names[1]);
  focus(21, ...t.cells[1].slice(0, 3));
  showBeat(22, ...bigMiss);
  focus(23, t.cells[1][3], t.headers[3]);
  compare(24, 1, 3, 0, 'Take large: 5 + 0 = 5 coins', orange);
  compare(25, 1, 3, 3, 'Leave large: 0 coins', muted);
  beat[26] = () => note('5 > 0 · Take large', green, [t.cells[1][3]], bigWin);
  focus(27, t.names[0]);
  labelBeat(28, 'Small repair: 1 hour · 2 coins', blue, t.names[0]);
  focus(29, t.cells[0][0]);
  showBeat(30, ...small0);
  compare(31, 0, 1, 1, 'Leave small: 0 coins', muted);
  compare(32, 0, 1, 0, 'Take small: 2 + 0 = 2 coins', blue);
  beat[33] = () => note('2 > 0 · Take small', green, [t.cells[0][1]], small1);
  compare(34, 0, 2, 2, 'Leave small: 0 coins', muted);
  compare(35, 0, 2, 1, 'Take small: 2 − 1 = 1 hour', blue);
  focus(36, ...t.values[1][1]);
  beat[37] = () => note('2 + 0 = 2 coins · Take small', green, [t.cells[0][2]], small2);
  focus(38, t.headers[3], t.cells[0][3]);
  focus(39, t.cells[0][3]);
  exercise(card, 40, 41, 42);
  const revealCard = beat[40], removeCard = beat[42];
  beat[40] = async () => {
    await scene({out: [legend]});
    await revealCard();
  };
  beat[42] = async () => {
    await removeCard();
    await scene({in: [legend], pulse: [t.cells[0][3]]});
  };
  compare(43, 0, 3, 3, 'Leave small: keep 3 hours', muted);
  compare(44, 0, 3, 3, 'Leave small: 5 coins', muted);
  compare(45, 0, 3, 2, 'Take small: 3 − 1 = 2 hours', blue);
  focus(46, ...t.values[1][2]);
  compare(47, 0, 3, 2, 'Take small: 2 + 0 = 2 coins', blue);
  labelBeat(48, 'Leave: 5 coins     Take: 2 coins', gold, t.cells[0][3]);
  beat[49] = () => note('5 > 2 · Leave small', green, [t.cells[0][3]], small3);
  focus(50, ...small3);
  beat[51] = () => note('Leave small · Keep 3 hours', gold, [t.cells[1][3]], [path1]);
  beat[52] = () => note('Take large · Use all 3 hours', gold, [t.cells[2][0]], [path2]);
  labelBeat(53, '3 − 3 = 0 hours remaining', green, t.cells[2][0]);
  beat[54] = async () => {
    await reset(backdrop, workshop, large, labels[1], prices[1], hours, filled);
    const coins = Array.from({length: 5}, (_, j) =>
      circle(hx + (j - 2) * 0.44, hy - 0.62, 0.145, '#fde68a', '#c58b20', 1, 2));
    await note('Workshop earnings: 5 coins', gold, [], coins);
  };
  focus(55, large);
  beat[56] = async () => {
    const v = van(-0.25, P ? 1.05 : 0.25, P ? 0.80 : 0.95);
    await reset(backdrop, v.shell, ...v.slots, v.cargo('A', 0, 2, blue), v.cargo('B', 2, 3, orange));
    await note('Van: two smaller parcels earn 7 coins', blue);
  };
  beat[57] = async () => {
    await reset(backdrop, workshop, large, labels[1], prices[1], filled);
    await note('Workshop: one larger job earns 5 coins', orange);
  };
  focus(58, filled);
  beat[59] = () => reset(backdrop, ...t.frame, ...end, ...bigMiss, ...bigWin, ...small0, ...small1, ...small2, ...small3, legend);
  focus(60, ...t.names);
  labelBeat(61, 'Identify stages and remaining capacity', blue, ...t.names, ...t.headers);
  labelBeat(62, 'Start with 0 future earnings after the last stage', muted, ...end);
  beat[63] = () => note('Work backward: compare Leave and Take', blue, [], [backwards]);
  labelBeat(64, 'Keep the larger value and its decision', green, ...small3, ...bigWin);
  beat[65] = async () => {
    await scene({out: [backwards]});
    await note('Trace the winning decisions forward', gold, [], [path1, path2]);
  };
  labelBeat(66, 'Calculate backward · Trace forward', gold, path1, path2);
  labelBeat(67, 'Zero-one knapsack', blue, legend);
  labelBeat(68, '0 = leave     1 = take once', muted, legend);
  focus(69, t.names[0], t.names[1]);
  labelBeat(70, 'Try a new weight, reward, or capacity', blue, ...t.headers);
  focus(71, path1, path2);
  labelBeat(72, 'Practice in the application · Link in the description', gold);

  for (let i = 0; i < beat.length; i++) {
    await until(S(i));
    motion = Math.min(0.56, (E(i) - S(i)) * 0.26);
    await beat[i](i);
  }
  motion = Math.min(0.45, (E(beat.length - 1) - S(beat.length - 1)) * 0.23);
  await until(E(beat.length - 1) - motion);
  await scene({out: [...live]});
}
