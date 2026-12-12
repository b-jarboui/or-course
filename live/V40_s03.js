// STEP 03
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
  const t = table(['A', 'B', 'C', 'After C'], [blue, orange, purple, muted]);
  const last = t.row(3, [0, 0, 0, 0, 0, 0]);
  const cLow = [0, 1, 2, 3].flatMap(j => t.value(2, j, 0, 'L'));
  const c4 = t.value(2, 4, 6, 'T');
  const c5 = t.value(2, 5, 6, 'T');
  const empty = van(0, P ? 1.05 : 0.52, P ? 0.78 : 0.75, 5);
  const emptyY = P ? -0.93 : -0.78;
  const waiting = tag('No parcels waiting', 0, emptyY, P ? 5.0 : 5.8, muted);
  const cParcel = parcel('C', 0, P ? -2.17 : -1.50, P ? 2.53 : 2.15, P ? 0.90 : 0.41, purple);

  showBeat(0, backdrop);
  showBeat(1, ...t.frame);
  focus(2, ...t.headers);
  focus(3, ...t.names);
  focus(4, t.cells[0][3]);
  labelBeat(5, 'What can we still earn?', gold, t.cells[0][3]);
  focus(6, t.names[0], t.names[1]);
  labelBeat(7, 'Best future earnings', gold, t.cells[0][3]);
  focus(8, t.names[3], ...t.cells[3]);
  beat[9] = () => reset(backdrop, empty.shell);
  showBeat(10, waiting);
  showBeat(11, ...empty.slots.slice(0, 2));
  focus(12, ...empty.slots.slice(0, 2));
  labelBeat(13, '0 future coins', gold, waiting);
  beat[14] = () => scene({in: empty.slots.slice(2), pulse: [waiting]});
  beat[15] = () => reset(backdrop, ...t.frame, ...last);
  focus(16, t.names[3], ...last);
  focus(17, t.names[2]);
  beat[18] = () => note('C: 4 units · 6 coins', purple, [t.names[2]], [cParcel]);
  focus(19, ...t.headers.slice(0, 4));
  labelBeat(20, 'C needs 4 spaces', purple, cParcel, ...t.cells[2].slice(0, 4));
  beat[21] = () => note('Leave C · 0 coins', muted, [], cLow);
  focus(22, cParcel, t.cells[2][4]);
  beat[23] = () => note('Take C: 6 + 0', purple, t.values[3][0], [], t.link(2, 4, 3, 0, purple));
  beat[24] = () => note('6 + 0 = 6 coins', gold, [], c4);
  focus(25, t.cells[2][5]);
  labelBeat(26, '5 − 4 = 1 empty space', green, t.headers[1]);
  beat[27] = () => note('1 empty space · 0 future coins', muted, t.values[3][1], [], t.link(2, 5, 3, 1, purple));
  beat[28] = () => note('6 + 0 = 6 coins', gold, [], c5);
  focus(29, ...t.values[2].flat());
  labelBeat(30, 'Unused capacity earns 0 by itself', muted, t.names[3]);
  focus(31, t.names[2], ...c4, ...c5);
  focus(32, t.names[1], t.names[2]);

  for (let i = 0; i < beat.length; i++) {
    await until(S(i));
    motion = Math.min(0.56, (E(i) - S(i)) * 0.26);
    await beat[i](i);
  }
  motion = Math.min(0.45, (E(beat.length - 1) - S(beat.length - 1)) * 0.23);
  await until(E(beat.length - 1) - motion);
  await scene({out: [...live]});
}
