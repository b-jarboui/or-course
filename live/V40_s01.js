// STEP 01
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

  const backdrop = panel();
  const fleet = van(P ? -0.25 : -2.40, P ? 2.18 : 0.36, P ? 0.80 : 0.91);
  const parcelX = P ? [-2.25, 0, 2.25] : [3.36, 4.51, 5.48];
  const parcelY = P ? -0.48 : [1.18, 0.12, -1.00];
  const colors = [blue, orange, purple];
  const parcels = ['A', 'B', 'C'].map((name, j) =>
    parcel(name, P ? parcelX[j] : 3.12, P ? parcelY : parcelY[j], 0.92 + j * 0.19, 0.82, colors[j]));
  const weights = ['2 units', '3 units', '4 units'].map((s, j) =>
    tag(s, P ? parcelX[j] : 4.49, P ? -1.30 : parcelY[j], P ? 1.91 : 1.15, colors[j], 0.51, 24));
  const prices = ['3 coins', '4 coins', '6 coins'].map((s, j) =>
    tag(s, P ? parcelX[j] : 5.67, P ? -1.96 : parcelY[j], P ? 1.91 : 1.14, gold, 0.51, 24));
  const flow = stages(['A', 'B', 'C'], colors, P ? 0.0 : 0.19);
  const limit = tag('5 units maximum', P ? 0 : -2.58, P ? 0.56 : -1.22, 3.5, green, 0.53, 26);

  showBeat(0, backdrop, fleet.shell, ...parcels);
  focus(1, fleet.shell);
  focus(2, ...parcels);
  focus(3, fleet.shell);
  focus(4, fleet.shell);
  showBeat(5, ...fleet.slots);
  focus(6, fleet.slots[0]);
  showBeat(7, limit);
  focus(8, parcels[0]);
  showBeat(9, weights[0], prices[0]);
  focus(10, parcels[1]);
  showBeat(11, weights[1], prices[1]);
  beat[12] = () => scene({in: [weights[2], prices[2]], pulse: [parcels[2]], color: purple});
  labelBeat(13, 'Each parcel is available once', muted, ...parcels);
  labelBeat(14, 'Take the whole parcel or leave it', blue, ...parcels);
  focus(15, parcels[0]);
  labelBeat(16, 'Which parcels fit and earn the most?', gold, limit);
  focus(17, prices[2]);
  focus(18, parcels[0], parcels[1]);
  focus(19, ...prices);
  labelBeat(20, 'One decision per parcel', blue, ...parcels);
  beat[21] = async () => {
    await scene({out: [fleet.shell, ...fleet.slots, ...parcels, ...weights, ...prices, limit, footer]});
    await scene({in: [...flow.cards, ...flow.links]});
  };
  labelBeat(22, 'Each decision is a stage', blue, ...flow.cards);
  labelBeat(23, '3 decision stages', blue, ...flow.cards);
  labelBeat(24, 'Maximize earnings within 5 units', gold);
  labelBeat(25, 'Next: track the space left', green, flow.cards[1]);

  for (let i = 0; i < beat.length; i++) {
    await until(S(i));
    motion = Math.min(0.56, (E(i) - S(i)) * 0.26);
    await beat[i](i);
  }
  motion = Math.min(0.45, (E(beat.length - 1) - S(beat.length - 1)) * 0.23);
  await until(E(beat.length - 1) - motion);
  await scene({out: [...live]});
}
