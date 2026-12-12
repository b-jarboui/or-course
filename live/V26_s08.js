// STEP 08
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, C } = L;
  const pos = (x, y, z = 0) => [x, y, z];
  const group = (...o) => new M.VGroup(...o);
  const EDGE = '#415173', PANEL = '#111a30', SOFT = '#b4c2db', RED = '#f87171';
  const ROWC = [C.cyan, C.pink, C.violet];
  const ORIG = [[4, 1, 3], [2, 0, 5], [3, 2, 2]];
  const ROWS = ['A', 'B', 'C'], COLS = ['Repair 1', 'Repair 2', 'Repair 3'];
  // table geometry: one big 3 x 3 table; readout to the right (landscape) or below (portrait)
  // big table, centred in the free stage between the title band and the caption band
  const CW = P ? 1.85 : 2.25, CH = P ? 2.15 : 1.45;
  const CX = P ? 0.2 : -1.6, CY = P ? 1.10 : -0.42;
  const cx = c => CX + (c - 1) * CW, cy = r => CY - (r - 1) * CH;
  const LX = cx(0) - CW / 2 - 0.5;
  const HY = cy(0) + CH / 2 + 0.32;
  const RBX = cx(2) + CW / 2 + (P ? 0.5 : 0.6), RBW = P ? 0.75 : 0.95;
  const CBY = cy(2) - CH / 2 - 0.42;
  const RX = P ? 0 : 4.75, RY = P ? -4.00 : -0.42, RW = P ? 7.2 : 3.4;
  const live = new Set();

  function fit(o, w, h) { const k = Math.min(1, w / o.getWidth(), h ? h / o.getHeight() : 1); if (k < 1) o.scale(k); return o; }
  function text(s, size, color, x, y, w, mono = false, h) { return fit(T(s, size, color, mono, true), w, h).moveTo(pos(x, y)); }
  function badge(s, color, x, y, w = RBW) { return fit(pill(s, color, P ? 22 : 21), w, 0.5).moveTo(pos(x, y)); }
  function line(a, b, color, w = 3, op = 1) {
    const l = new M.Line({ start: a, end: b, color, strokeWidth: w });
    if (op < 1) l.setStrokeOpacity(op);
    return l;
  }
  function arrow(a, b, color, w = 4.5, tip = 0.22) {
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const wing = o => pos(b[0] - tip * Math.cos(ang + o), b[1] - tip * Math.sin(ang + o), 0.03);
    return group(line(pos(a[0], a[1], 0.03), pos(b[0], b[1], 0.03), color, w), line(wing(0.6), pos(b[0], b[1], 0.03), color, w),
      line(wing(-0.6), pos(b[0], b[1], 0.03), color, w));
  }

  const span = i => Math.max(0.3, E(i) - S(i));
  const dur = (i, s) => Math.min(s, span(i) * 0.8);
  function appear(...objs) { return objs.filter(Boolean).map(o => { live.add(o); return new M.FadeIn(o); }); }
  function remove(...objs) { return objs.filter(Boolean).flatMap(o => (live.delete(o) ? [new M.FadeOut(o)] : [])); }
  async function run(anims, t, lag = 0) { if (anims.length) await play(new M.LaggedStart(anims, { runTime: t, lagRatio: lag })); }

  // numbers: zeros glow green in reduced tables; original bids are plain
  function numAt(r, c, v, color) { return text(String(v), P ? 52 : 58, color || (v === 0 ? C.green : C.ink), cx(c), cy(r), CW - 0.4, true); }
  function makeTable(vals, { rowNames = ROWS, colNames = COLS, rowColors = ROWC, colColor = C.amber, plain = false } = {}) {
    const cells = [], nums = [], heads = [], marks = [];
    for (let r = 0; r < 3; r++) {
      nums.push([]);
      for (let c = 0; c < 3; c++) {
        const b = new M.RoundedRectangle({ width: CW - 0.1, height: CH - 0.1, cornerRadius: 0.12, color: EDGE, strokeWidth: 2 });
        b.setFill(PANEL, 0.96); b.moveTo(pos(cx(c), cy(r), -0.02)); cells.push(b);
        nums[r].push(numAt(r, c, vals[r][c], plain ? C.ink : null));
      }
    }
    rowNames.forEach((n, r) => {
      const ring = new M.Circle({ radius: 0.36, color: rowColors[r], strokeWidth: 3 });
      ring.setFill(rowColors[r], 0.16); ring.moveTo(pos(LX, cy(r)));
      marks.push(ring);
      heads.push(ring, text(n, 36, rowColors[r], LX, cy(r), 0.5));
    });
    colNames.forEach((n, c) => heads.push(text(n, 27, colColor, cx(c), HY, CW - 0.15)));
    return { cells, nums, heads, marks, rowColors };
  }
  function showTable(t, time) { return run([...appear(...t.cells), ...appear(...t.heads), ...appear(...t.nums.flat())], time, 0.02); }
  function setNum(t, r, c, v, color) {
    const o = t.nums[r][c], n = numAt(r, c, v, color);
    t.nums[r][c] = n; live.delete(o); live.add(n);
    return [new M.FadeOut(o), new M.FadeIn(n)];
  }
  // a name card on a cell: coloured frame + the technician's letter in the corner
  function cardShape(r, c, color, letter) {
    const k = new M.RoundedRectangle({ width: CW - 0.24, height: CH - 0.22, cornerRadius: 0.12, color, strokeWidth: 5 });
    k.setFill(color, 0.18); k.moveTo(pos(cx(c), cy(r), -0.01));
    const tag = text(letter, 22, color, cx(c) - CW / 2 + 0.3, cy(r) + CH / 2 - 0.27, 0.3);
    return group(k, tag);
  }
  function ring(r, c, color, w = 5) {
    const k = new M.RoundedRectangle({ width: CW - 0.1, height: CH - 0.1, cornerRadius: 0.12, color, strokeWidth: w });
    k.setFill(color, 0.1); k.moveTo(pos(cx(c), cy(r), -0.015));
    return k;
  }
  function rowBand(r, color) {
    const k = new M.RoundedRectangle({ width: 3 * CW + 0.06, height: CH + 0.02, cornerRadius: 0.16, color, strokeWidth: 4 });
    k.setFill(color, 0.07); k.moveTo(pos(cx(1), cy(r), -0.018));
    return k;
  }
  function colBand(c, color) {
    const k = new M.RoundedRectangle({ width: CW + 0.02, height: 3 * CH + 0.06, cornerRadius: 0.16, color, strokeWidth: 4 });
    k.setFill(color, 0.07); k.moveTo(pos(cx(c), cy(1), -0.018));
    return k;
  }
  // thick cover lines of the Hungarian method
  function coverRow(r, color) { return line(pos(cx(0) - CW / 2 - 0.12, cy(r), 0.02), pos(cx(2) + CW / 2 + 0.12, cy(r), 0.02), color, 9, 0.6); }
  function coverCol(c, color) { return line(pos(cx(c), cy(0) + CH / 2 + 0.08, 0.02), pos(cx(c), cy(2) - CH / 2 - 0.08, 0.02), color, 9, 0.6); }
  function markDot(x, y, color = C.amber) {
    const halo = new M.Dot({ point: pos(x, y), radius: 0.2, color }); halo.setFill(color, 0.22); halo.setStrokeOpacity(0);
    return group(halo, new M.Dot({ point: pos(x, y), radius: 0.09, color }));
  }

  // one readout: a big line (formula) and a small line under it
  let note = [];
  function say(main, sub, color = C.amber) {
    const parts = [text(main, P ? 40 : 38, color, RX, sub ? RY + 0.32 : RY, RW, true, 0.7)];
    if (sub) parts.push(text(sub, P ? 24 : 23, SOFT, RX, RY - 0.36, RW, false, 0.45));
    const a = [...remove(...note), ...appear(...parts)];
    note = parts;
    return a;
  }
  async function finish(last) {
    const fade = Math.min(0.7, span(last) * 0.25);
    await until(Math.max(S(last), E(last) - fade));
    await run(remove(...live), fade);
  }

  // Construct each beat after reaching its sentence, so highlights use the current table.
  const pulse = (color, ...items) => items.map(item =>
    new M.Indicate(item, { color, scaleFactor: 1.06 })
  );
  const readout = (main, sub, color) => () => say(main, sub, color);
  const point = (color, ...items) => () => pulse(color, ...items);

  async function beat(i, action, cap = 0.9, lag = 0) {
    await until(S(i));
    await run(action(), dur(i, cap), lag);
  }

  function panel(w, h, x, y, edge, fill, radius = 0.12) {
    const shape = new M.RoundedRectangle({ width: w, height: h, cornerRadius: radius, color: edge, strokeWidth: 2 });
    shape.setFill(fill, 1);
    shape.moveTo(pos(x, y));
    return shape;
  }

  function disc(radius, x, y, color) {
    const shape = new M.Circle({ radius, color, strokeWidth: 1.5 });
    shape.setFill(color, 1);
    shape.moveTo(pos(x, y));
    return shape;
  }

  function roof(x, y, w, color) {
    const shape = new M.Polygon({ vertices: [pos(x - w / 2, y), pos(x, y + 0.46), pos(x + w / 2, y)], color, strokeWidth: 2 });
    shape.setFill(color, 0.8);
    return shape;
  }

  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: C.amber, strokeWidth: 2.2 });
    bg.setFill(C.card, 0.96);
    bg.moveTo([cx, cy, 0]);
    const head = T("YOUR TURN", 30, C.amber);
    head.moveTo([cx, cy + h / 2 - 0.42, 0]);
    const line = (s, y, color = C.ink) => {
      const m = T(s, 44, color, true);
      if (m.getWidth() > w - 0.5) m.scale((w - 0.5) / m.getWidth());
      m.moveTo([cx, y, 0]);
      return m;
    };
    const a = line(line1, cy + 0.38);
    const b = line(line2, cy - 0.34);
    const r = 0.30, ry = cy - h / 2 + 0.55;
    const track = new M.Circle({ radius: r, color: C.grid, strokeWidth: 1.5 });
    track.moveTo([cx, ry, 0]);
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.055, color: C.amber, strokeWidth: 0 });
      d.setFill(C.amber, 1);
      d.moveTo([cx + r * Math.cos(ang), ry + r * Math.sin(ang), 0]);
      return d;
    });
    return { bg, head, a, b, track, dots, line, y2: cy - 0.34 };
  }

  function practice(i, prompt, task) {
    const card = turnCard(RX, P ? -3.78 : RY, P ? 7.13 : 3.76, P ? 3.05 : 3.65, prompt, task);
    const parts = [card.bg, card.head, card.a, card.b, card.track];
    return { card, parts, cue: i };
  }

  async function showPractice({ card, parts, cue }) {
    await until(S(cue));
    await run(remove(...note), dur(cue, 0.32) / 2);
    await run(appear(...parts, ...card.dots), dur(cue, 0.55) / 2);
  }

  async function countdown(i, { card }) {
    await until(S(i));
    await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), {
      lagRatio: 1,
      runTime: E(i) - S(i)
    }));
    card.dots.forEach(d => live.delete(d));
  }

  async function resume(i, { parts }, action) {
    await until(S(i));
    await run(remove(...parts), dur(i, 0.32) / 2);
    await run(action(), dur(i, 0.85) / 2);
  }

  const drive = [[5, 8, 6], [7, 4, 9], [6, 7, 3]];
  const names = ['D', 'E', 'F'];
  const colors = ['#34d399', '#60a5fa', '#fb923c'];
  const t = makeTable(drive, {
    rowNames: names, colNames: ['Delivery 1', 'Delivery 2', 'Delivery 3'],
    rowColors: colors, colColor: C.green, plain: true
  });

  const update = (r, values, color) => values.flatMap((v, c) => setNum(t, r, c, v, color));
  const cards = names.map((name, r) => cardShape(r, r, colors[r], name));
  const diagonal = () => names.map((_, r) => t.nums[r][r]);
  const mins = [5, 4, 3].map((v, r) => badge('−' + v, C.amber, RBX, cy(r)));
  const colMins = names.map((_, c) => badge('−0', C.amber, cx(c), CBY));
  const rowBands = names.map((_, r) => rowBand(r, colors[r]));
  const turn = practice(41, 'Driver F: 6, 7, 3', 'Subtract the smallest time.');

  // An illustrated delivery map. The same three route tags reappear as bids.
  const width = P ? 7.18 : 11.65;
  const height = P ? 8.15 : 5.0;
  const mapY = P ? 0.04 : -0.13;
  const top = mapY + height / 2;
  const homeY = P ? 2.18 : 0.93;
  const vanY = P ? -2.36 : -1.56;
  const slots = [-1, 0, 1].map(j => j * width / 3.25);
  const town = panel(width, height, 0, mapY, EDGE, PANEL, 0.22);
  const townLabel = text('TOWN DELIVERY CO.', 26, C.green, 0, top - 0.37, width - 1);
  const skyline = [-1, 1].flatMap(side => [0, 1, 2].map(j => {
    const h = 0.26 + 0.16 * ((j + 1) % 3);
    return panel(0.35, h, side * (width / 2 - 0.44 - j * 0.44), top - 0.72 + h / 2, EDGE, C.line, 0.025);
  }));
  const yard = line(pos(-width / 2 + 0.3, vanY - 0.42), pos(width / 2 - 0.3, vanY - 0.42), EDGE, 2);
  const homes = slots.map(x => {
    const house = panel(1.08, 0.59, x - 0.10, homeY, '#b1cbd5', C.card, 0.06);
    const topRoof = roof(x - 0.1, homeY + 0.28, 1.32, '#62b7a5');
    const door = panel(0.22, 0.35, x + 0.14, homeY - 0.12, '#62b7a5', C.line, 0.02);
    const window = panel(0.18, 0.18, x - 0.36, homeY + 0.04, C.amber, C.amber, 0.02);
    return group(house, topRoof, door, window);
  });
  const parcels = slots.map(x => {
    const box = panel(0.37, 0.31, x + 0.63, homeY - 0.14, '#d49a53', '#80552d', 0.03);
    const tape = line(pos(x + 0.63, homeY + 0.01), pos(x + 0.63, homeY - 0.29), C.amber, 2);
    return group(box, tape);
  });
  const addresses = slots.map((x, c) => text('Delivery ' + (c + 1), 22, C.green, x, homeY + 1.01, width / 3.4));
  const vans = slots.map((x, r) => {
    const color = colors[r];
    const body = panel(1.44, 0.49, x - 0.12, vanY + 0.10, color, C.card);
    const cab = panel(0.38, 0.34, x + 0.67, vanY + 0.025, color, C.card, 0.06);
    const window = panel(0.17, 0.11, x + 0.69, vanY + 0.09, color, color, 0.02);
    const wheels = [-0.51, 0.62].map(dx => disc(0.11, x + dx, vanY - 0.19, SOFT));
    const letter = text(names[r], 22, color, x - 0.15, vanY + 0.10, 0.42);
    return group(body, cab, window, ...wheels, letter);
  });

  const routes = [[0, 0, 5], [0, 1, 8], [2, 2, 3]].map(([r, c, minutes]) => {
    const route = arrow(pos(slots[r], vanY + 0.45), pos(slots[c], homeY - 0.42), colors[r], 3.8, 0.16);
    const labelX = r === c ? slots[r] + (r === 0 ? -0.64 : 0.58) : (slots[r] + slots[c]) / 2 + 0.36;
    const labelY = (homeY + vanY) / 2 + (r === c ? 0.04 : -0.17);
    const time = text(minutes + ' min', 21, colors[r], labelX, labelY, 1.06);
    return { route, time };
  });
  const onePerVan = badge('1 parcel per van', C.amber, 0, vanY - 0.67, P ? 2.75 : 3.0);
  const supply = slots.map(x => badge('Supply = 1', C.green, x, vanY - 0.68, P ? 1.68 : 2.0));
  const demand = slots.map(x => badge('Demand = 1', C.amber, x, homeY + 1.01, P ? 1.75 : 2.04));

  await beat(0, () => appear(town, townLabel), 1.15, 0.13);
  await beat(1, point(C.green, townLabel));
  await beat(2, () => appear(...skyline, yard), 1.12, 0.08);
  await beat(3, () => appear(...homes, ...parcels), 1.35, 0.10);
  await beat(4, () => appear(...addresses), 1.15, 0.17);
  await beat(5, () => appear(...vans), 1.15, 0.17);
  await beat(6, point(C.ink, ...vans), 1.15, 0.18);
  await beat(7, point(C.green, vans[0], homes[0]));
  await beat(8, point(C.ink, ...vans), 1.15, 0.18);
  await beat(9, point(C.green, homes[0], homes[1], homes[2]));
  await beat(10, () => appear(routes[0].route, routes[0].time), 1.25, 0.25);
  await beat(11, () => appear(routes[1].route, routes[1].time), 1.25, 0.25);
  await beat(12, () => appear(routes[2].route, routes[2].time), 1.25, 0.25);
  await beat(13, point(C.amber, ...routes.map(item => item.time)), 1.15, 0.18);
  await beat(14, () => appear(onePerVan));
  await beat(15, () => [...remove(onePerVan), ...appear(...supply)], 1.08, 0.14);
  await beat(16, () => [...remove(...addresses), ...appear(...demand)], 1.08, 0.14);
  await beat(17, point(C.amber, ...routes.map(item => item.time)));
  await until(S(18));
  await run(remove(...live), dur(18, 0.5) / 2);
  await run([...appear(...t.heads, ...t.cells), ...say('Driving times', 'minutes per delivery', C.green)], dur(18, 1.3) / 2, 0.025);
  await beat(19, point(C.green, ...t.marks, ...t.heads.slice(6)), 1.24, 0.13);
  await beat(20, () => appear(...t.nums[0]), 1.2, 0.18);
  await beat(21, () => appear(...t.nums[1]), 1.2, 0.18);
  await beat(22, () => appear(...t.nums[2]), 1.2, 0.18);
  await beat(23, point(C.amber, t.nums[0][0], t.nums[0][1], t.nums[2][2]), 1.15, 0.19);
  await beat(24, () => [...appear(cards[0]), ...say('Card = chosen delivery', null, C.green)]);
  await beat(25, readout('Card = 1   Empty = 0', null, C.green));
  await beat(26, () => [...appear(...cards.slice(1)), ...say('1 delivery per driver', '1 driver per delivery', C.green)]);
  await beat(27, point(C.green, ...cards), 1.15, 0.19);
  await beat(28, readout('Smallest total time', 'in minutes', C.green));
  await beat(29, readout('Assignment problem', '3 drivers, 3 deliveries, 9 times', C.green));
  await beat(30, () => appear(rowBands[0]));
  await beat(31, () => [...remove(rowBands[0]), ...pulse(C.green, cards[0])]);
  await beat(32, point(C.green, ...t.marks, ...t.heads.slice(6)), 1.15, 0.11);
  await beat(33, () => [...remove(...cards), ...say('Hungarian method', null, C.green)]);
  await beat(34, readout('Reduce the rows', 'subtract each row minimum'));
  await beat(35, () => [...appear(mins[0]), ...pulse(colors[0], t.nums[0][0]), ...say('D: minimum = 5', null, colors[0])]);
  await beat(36, () => [...update(0, [0, 3, 1]), ...say('5−5   8−5   6−5', 'row D', colors[0])], 1.35, 0.16);
  await beat(37, () => pulse(colors[0], ...t.nums[0]));
  await beat(38, () => [...appear(mins[1]), ...pulse(colors[1], t.nums[1][1]), ...say('E: minimum = 4', null, colors[1])]);
  await beat(39, () => [...update(1, [3, 0, 5]), ...say('7−4   4−4   9−4', 'row E', colors[1])], 1.35, 0.16);
  await beat(40, () => pulse(colors[1], ...t.nums[1]));
  await showPractice(turn);
  await countdown(42, turn);
  await resume(43, turn, () => [...appear(mins[2]), ...say('F: minimum = 3', null, colors[2])]);
  await beat(44, () => [...update(2, [3, 4, 0]), ...say('6−3   7−3   3−3', 'row F', colors[2])], 1.35, 0.16);
  await beat(45, () => pulse(colors[2], ...t.nums[2]));
  await beat(46, () => [...remove(...mins), ...pulse(C.green, ...diagonal())], 1.15, 0.12);
  await beat(47, () => [...appear(...colMins), ...say('Column minimums = 0', 'the values stay the same', C.green)]);
  await beat(48, () => [...remove(...colMins), ...pulse(C.green, ...diagonal()), ...say('D1   E2   F3', 'the positions of the zeros', C.green)], 1.15, 0.12);
  await beat(49, point(C.green, ...t.marks, ...t.heads.slice(6)), 1.15, 0.12);
  await beat(50, () => [...appear(...cards), ...say('3 independent zeros', 'ready to match', C.green)], 1.15);
  await beat(51, () => [...drive.flatMap((values, r) => update(r, values, C.ink)), ...say('Original driving times', 'minutes per delivery')], 1.12, 0.03);
  await beat(52, () => pulse(C.amber, ...diagonal()), 1.15, 0.23);
  await beat(53, readout('5 + 4 + 3 = 12', 'minutes'));
  await beat(54, () => [...appear(...mins), ...say('Lower bound = 12', '5 + 4 + 3 minutes removed')]);
  await beat(55, () => [...remove(...mins), ...say('Minimum = 12 minutes', null, C.green)]);
  await beat(56, point(C.green, ...cards), 1.25, 0.22);
  await beat(57, readout('Repairs needed 1 shift', 'their zeros shared a column', C.violet));
  await beat(58, point(C.green, ...cards), 1.15, 0.16);
  await beat(59, point(C.ink, ...t.marks));
  await beat(60, () => [...appear(...rowBands), ...say('Reduce', 'row minimums, then column minimums')], 1.16, 0.12);
  await beat(61, () => [...remove(...rowBands), ...pulse(C.green, ...cards), ...say('Match', 'find independent zeros', C.green)]);
  await beat(62, readout('If a row stays free', 'tick, cover and shift'));
  await beat(63, () => [...pulse(C.amber, ...diagonal()), ...say('Add original bids', 'when each row has a card')]);
  await beat(64, () => [...pulse(C.green, ...cards), ...say('Best plan stays best', 'all totals change equally', C.green)]);
  await beat(65, point(C.green, ...cards), 1.0, 0.16);
  await beat(66, readout('Practise in the app', 'link in the description', C.cyan));

  await finish(66);
}
