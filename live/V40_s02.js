// STEP 02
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

  const backdrop = panel();
  const vx = P ? -0.19 : -2.08, vy = P ? 2.44 : 0.55;
  const fleet = van(vx, vy, P ? 0.79 : 0.85);
  const practice = van(vx, vy, P ? 0.79 : 0.85, 4);
  const ax = P ? 2.31 : 4.13, ay = P ? 0.61 : 0.88;
  const a = parcel('A', ax, ay, 1.40, 0.86, blue);
  const loaded = fleet.cargo('A', 0, 2, blue);
  const practiceLoad = practice.cargo('A', 0, 2, blue);
  const next = stages(['A', 'B'], [blue, orange], P ? -1.19 : -1.16);
  const badgeX = P ? -1.91 : 4.01, badgeY = P ? 0.61 : 0.94;
  const count = n => tag(String(n), badgeX, badgeY, 1.24, green, 0.88, 48);
  const three = count(3), five = count(5), two = count(2);
  const card = P
    ? turnCard(0, -2.62, 6.5, 3.42, '4 spaces available', 'Take A (2 units)')
    : turnCard(3.80, 0.00, 4.52, 3.56, '4 spaces available', 'Take A (2 units)');

  showBeat(0, backdrop, fleet.shell);
  showBeat(1, ...fleet.slots);
  focus(2, fleet.shell);
  showBeat(3, a);
  beat[4] = () => scene({in: [loaded], out: [a], shift: -0.60});
  focus(5, loaded);
  focus(6, ...fleet.slots.slice(2));
  labelBeat(7, '5 − 2', blue, loaded);
  beat[8] = () => note('5 − 2 = 3', green, fleet.slots.slice(2), [three]);
  focus(9, ...fleet.slots.slice(2));
  focus(10, three);
  labelBeat(11, 'Remaining capacity', green, three);
  focus(12, ...fleet.slots.slice(2));
  showBeat(13, ...next.cards, ...next.links);
  focus(14, next.cards[1]);
  focus(15, three, ...next.links);
  labelBeat(16, 'Pass the state from A to B', blue, ...next.links);
  labelBeat(17, 'State = remaining capacity', green, three);
  beat[18] = () => scene({in: [a], out: [loaded, three]});
  focus(19, ...fleet.slots);
  beat[20] = () => note('State passed to B: 5', green, next.links, [five]);
  beat[21] = () => scene({
    out: [fleet.shell, ...fleet.slots, five, ...next.cards, ...next.links, footer],
    in: [practice.shell, ...practice.slots]
  });
  exercise(card, 22, 23, 24);
  const showCard = beat[22];
  beat[22] = async () => {
    if (!P) await scene({out: [a]});
    await showCard();
  };
  const closeCard = beat[24];
  beat[24] = async () => {
    await closeCard();
    if (!P) await scene({in: [a]});
  };
  focus(25, a);
  beat[26] = async () => {
    await scene({in: [practiceLoad], out: [a], shift: -0.60});
    await note('4 − 2 = 2', green, practice.slots.slice(2), [two]);
  };
  focus(27, two, ...practice.slots.slice(2));
  labelBeat(28, 'Take: subtract the parcel weight', blue, practiceLoad);
  labelBeat(29, 'Leave: keep the same capacity', muted, two);
  beat[30] = () => note('Stage = which parcel', blue, [], [...next.cards, ...next.links]);
  labelBeat(31, 'State = how much space remains', green, two);
  focus(32, two, next.cards[1]);

  for (let i = 0; i < beat.length; i++) {
    await until(S(i));
    motion = Math.min(0.56, (E(i) - S(i)) * 0.26);
    await beat[i](i);
  }
  motion = Math.min(0.45, (E(beat.length - 1) - S(beat.length - 1)) * 0.23);
  await until(E(beat.length - 1) - motion);
  await scene({out: [...live]});
}
