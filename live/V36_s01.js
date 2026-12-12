// STEP 01
// Choose Whole Batches
export default async function (L) {
  const { M, S, E, until, play, T, P, C } = L;
  const { cyan, pink, violet, amber, ink, muted, card } = C;
  const green = '#66dfad';
  const orange = '#ffa45c';
  const grid = '#344268';
  const center = P ? -0.48 : -0.43;
  const height = P ? 9.15 : 4.55;
  const width = P ? 6.85 : 12.25;
  const top = center + height / 2;
  const bottom = center - height / 2;
  const pos = (x, y) => [x, y, 0];
  const G = (...m) => new M.VGroup(...m);
  const cells = new Map();
  let duration;

  function rect(w, h, x, y, color = grid, fill = card, alpha = 0.96) {
    const m = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.16, color, strokeWidth: 1.7 });
    m.setFill(fill, alpha);
    m.moveTo(pos(x, y));
    return m;
  }

  function text(value, size, color, x, y, maxWidth, mono = false) {
    const m = T(value, size, color, mono);
    const w = m.getWidth();
    if (w > maxWidth) m.scale(maxWidth / w);
    m.moveTo(pos(x, y));
    return m;
  }

  function formula(value, x, y, maxWidth, size, defaultColor) {
    const colors = { x: cyan, y: pink, b: violet, h: green, q: cyan };
    const tokens = value.split(/([xybhq])/).filter(Boolean);
    const parts = tokens.map(token => {
      const label = T(token.trim(), size, colors[token] || defaultColor, true);
      return { label, lead: token.startsWith(' ') ? 0.075 : 0,
        tail: token.endsWith(' ') ? 0.075 : 0, width: label.getWidth() };
    });
    const w = parts.reduce((sum, part) => sum + part.lead + part.width + part.tail, 0);
    const k = Math.min(1, maxWidth / w);
    let left = x - w * k / 2;
    return parts.map(({ label, lead, tail, width: measured }) => {
      if (k < 1) label.scale(k);
      label.moveTo(pos(left + k * (lead + measured / 2), y));
      left += k * (lead + measured + tail);
      return label;
    });
  }

  function line(x1, y1, x2, y2, color = grid, strokeWidth = 2) {
    return new M.Line({ start: pos(x1, y1), end: pos(x2, y2), color, strokeWidth });
  }

  function dot(x, y, radius, color, alpha = 1) {
    const m = new M.Circle({ radius, color, strokeWidth: 0 });
    m.setFill(color, alpha);
    m.moveTo(pos(x, y));
    return m;
  }

  function panel(w, h, x, y, label, value, color, math = true) {
    const frame = rect(w, h, x, y, color);
    const title = text(label, h > 2 ? 23 : 17, color, x, y + Math.min(0.71, h * 0.27), w - 0.42);
    const valueY = y - Math.min(0.29, h * 0.15);
    const body = math
      ? formula(value, x, valueY, w - 0.45, h > 2 ? 37 : 25, ink)
      : [text(value, h > 2 ? 34 : 24, ink, x, valueY, w - 0.45)];
    return G(frame, title, ...body);
  }

  function board(index, label, value, color = violet, math = true) {
    const gap = 0.22;
    const w = (width - gap) / 2;
    const h = (height - gap) / 2;
    const x = (index % 2 === 0 ? -1 : 1) * (w + gap) / 2;
    const y = center + (index < 2 ? 1 : -1) * (h + gap) / 2;
    return panel(w, h, x, y, label, value, color, math);
  }

  const B = (i, label, value, color, math) => [i, board(i, label, value, color, math)];

  async function change(entries, focus = [], color = amber) {
    const outgoing = entries.flatMap(([key]) => cells.has(key) ? [cells.get(key)] : []);
    if (outgoing.length) {
      await play(...outgoing.map(m => new M.FadeOut(m, { runTime: duration * 0.32 })));
    }
    const incoming = [];
    for (const [key, m] of entries) {
      if (m) {
        cells.set(key, m);
        incoming.push(new M.FadeIn(m, { runTime: duration * 0.60 }));
      } else {
        cells.delete(key);
      }
    }
    const pulses = focus.filter(key => cells.has(key)).map(key => indication(cells.get(key), color));
    if (incoming.length || pulses.length) await play(...incoming, ...pulses);
  }

  function indication(m, color) {
    return new M.Indicate(m, { color, scaleFactor: 1.025, runTime: duration * 0.64 });
  }

  const focus = (...keys) => () => change([], keys);
  const clear = (...keys) => keys.map(key => [key, null]);

  async function timeline(beats) {
    for (const [i, beat] of beats.entries()) {
      await until(S(i));
      duration = Math.min(0.72, Math.max(0.05, (E(i) - S(i)) * 0.62));
      await beat(i);
    }
    const last = beats.length - 1;
    const fade = Math.min(0.46, (E(last) - S(last)) * 0.25);
    await until(E(last) - fade);
    await play(...Array.from(cells.values(), m => new M.FadeOut(m, { runTime: fade })));
    await until(E(last));
  }

  const pictureX = P ? 0 : -3.15;
  const pictureTop = top;
  const pictureHeight = P ? 4.95 : height;
  const pictureY = pictureTop - pictureHeight / 2;
  const pictureWidth = P ? width : 5.95;

  function caseNote(i, label, value, color = violet, math = true) {
    const gap = 0.13;
    const w = (P ? width - gap : 5.95 - gap) / 2;
    const h = (P ? height - pictureHeight - 3 * gap : height - 2 * gap) / 3;
    const x = (P ? 0 : 3.15) + (i % 2 === 0 ? -1 : 1) * (w + gap) / 2;
    const y = (P ? top - pictureHeight - gap : top) - h / 2 - Math.floor(i / 2) * (h + gap);
    return [`n${i}`, panel(w, h, x, y, label, value, color, math)];
  }

  const N = caseNote;

  function room(label) {
    const parts = [rect(pictureWidth, pictureHeight, pictureX, pictureY),
      text(label, 26, muted, pictureX, pictureTop - 0.54, pictureWidth - 0.55)];
    const y = pictureY - 0.08;
    parts.push(rect(pictureWidth - 0.72, 2.43, pictureX, y, grid, '#182340'));
    parts.push(line(pictureX - 2.45, y - 0.86, pictureX + 2.45, y - 0.86, muted));
    const roofY = y + 1.21;
    parts.push(line(pictureX - 2.63, roofY, pictureX - 1.91, roofY + 0.34, muted),
      line(pictureX - 1.91, roofY + 0.34, pictureX + 1.91, roofY + 0.34, muted),
      line(pictureX + 1.91, roofY + 0.34, pictureX + 2.63, roofY, muted));
    return ['room', G(...parts)];
  }

  function machine(id, direction, color, offsetY = 0.51) {
    const x = pictureX + direction * 1.27;
    const y = pictureY + offsetY;
    return [id, G(rect(1.45, 0.78, x, y, color, '#202d4b'),
      rect(0.54, 0.26, x - 0.19, y + 0.08, color, '#101931'),
      dot(x + 0.43, y + 0.09, 0.055, color),
      text(id, 15, ink, x, y - 0.20, 1.24))];
  }

  function crates(key, direction, color, count = 2) {
    const x = pictureX + direction * 1.27;
    const y = pictureY - 0.40;
    const parts = Array.from({ length: count }, (_, i) => {
      const at = x + (i - (count - 1) / 2) * 0.40;
      return [rect(0.35, 0.39, at, y, color, color, 0.28),
        line(at - 0.11, y + 0.07, at + 0.11, y + 0.07, color)];
    }).flat();
    return [key, G(...parts)];
  }

  function caseClear() {
    return clear('room', 'Machine A', 'Machine B', 'blue', 'orange', 'clock', 'switch', 'chair1', 'chair2',
      'n0', 'n1', 'n2', 'n3', 'n4', 'n5');
  }

  const graphX = P ? 0 : -2.98;
  const graphW = P ? width : 6.26;
  const graphH = P ? 5.52 : height;
  const graphBottom = top - graphH;
  const gx = graphX - graphW / 2 + 0.73;
  const gy = graphBottom + 0.68;
  const dx = (graphW - 1.22) / 4.45;
  const dy = (graphH - 1.08) / 4.45;
  const X = x => gx + x * dx;
  const Y = y => gy + y * dy;
  const lattice = [[0, 0], [0, 1], [0, 2], [0, 3], [1, 0], [1, 1], [1, 2], [1, 3],
    [2, 0], [2, 1], [2, 2], [3, 0], [3, 1]];

  function axes() {
    const parts = [rect(graphW, graphH, graphX, top - graphH / 2)];
    for (let j = 1; j <= 4; j++) {
      parts.push(line(X(j), Y(0), X(j), Y(4), grid, 1), line(X(0), Y(j), X(4), Y(j), grid, 1));
      parts.push(text(String(j), 14, cyan, X(j), Y(0) - 0.20, 0.26),
        text(String(j), 14, pink, X(0) - 0.24, Y(j), 0.27));
    }
    parts.push(line(X(0), Y(0), X(4.2), Y(0), cyan, 2.5), line(X(0), Y(0), X(0), Y(4.2), pink, 2.5),
      text('0', 14, muted, X(0) - 0.19, Y(0) - 0.20, 0.25),
      text('y', 21, pink, X(0), Y(4.24) + 0.12, 0.30),
      text('x', 21, cyan, X(4.17), Y(0) - 0.23, 0.32));
    return ['axes', G(...parts)];
  }

  function region(cap = 7) {
    const cross = [(2 * cap - 7) / 3, (14 - cap) / 3];
    const area = new M.Polygon({ vertices: [[0, 0], [cap / 2, 0], cross, [0, 3.5]].map(([x, y]) => pos(X(x), Y(y))),
      color: green, strokeWidth: 0 });
    area.setFill(green, 0.19);
    return ['region', area];
  }

  function boundary(a, cap = 7) {
    const color = a ? violet : orange;
    const value = a ? cap : 7;
    const slope = a ? 2 : 0.5;
    const end = a ? value / 2 : 4.10;
    const start = a ? (value - 4.1) / slope : 0;
    const intercept = a ? value : 3.5;
    return [a ? 'A' : 'B', line(X(start), Y(intercept - slope * start), X(end), Y(intercept - slope * end), color, 3.2)];
  }

  function points() {
    return ['points', G(...lattice.map(([x, y]) => dot(X(x), Y(y), 0.061, ink)))];
  }

  function marker(x, y, color = amber) {
    return ['marker', G(dot(X(x), Y(y), 0.17, color, 0.21), dot(X(x), Y(y), 0.092, color))];
  }

  function graphNote(i, label, value, color = violet, math = true) {
    const gap = 0.14;
    const w = P ? (width - gap) / 2 : 5.64;
    const h = P ? (height - graphH - 2 * gap) / 2 : (height - 3 * gap) / 4;
    const x = P ? (i % 2 === 0 ? -1 : 1) * (w + gap) / 2 : 3.30;
    const y = (P ? graphBottom - gap : top) - h / 2 - (P ? Math.floor(i / 2) : i) * (h + gap);
    return [`g${i}`, panel(w, h, x, y, label, value, color, math)];
  }

  const Q = graphNote;

  await timeline([
    () => change([room('Batch workshop')]), // 0
    () => change([machine('Machine A', -1, violet), machine('Machine B', 1, orange), crates('blue', -1, cyan), crates('orange', 1, orange)]),
    focus('blue', 'orange'),
    focus('room'),
    () => change([N(0, 'Production unit', 'Complete batches', violet, false)]),
    focus('blue'), // 5
    focus('orange'),
    () => change([N(1, 'Blue batch', '5 coins', cyan, false)]),
    () => change([N(2, 'Orange batch', '4 coins', orange, false)]),
    focus('Machine A', 'Machine B'),
    () => change([N(3, 'Machine A available', '7 h/day', violet, false)]), // 10
    () => change([N(4, 'Machine B available', '7 h/day', orange, false)]),
    () => change([N(0, 'Blue batch on A', '2 h', cyan, false)]),
    () => change([N(1, 'Blue batch on B', '1 h', cyan, false)]),
    focus('orange'),
    () => change([N(2, 'Orange batch on A', '1 h', orange, false)]), // 15
    () => change([N(5, 'Orange batch on B', '2 h', orange, false)]),
    focus('n0', 'n1', 'n2', 'n5'),
    focus('blue', 'orange'),
    () => change([N(0, 'Blue batches', 'x', cyan)]),
    () => change([N(2, 'Orange batches', 'y', pink)]), // 20
    () => change([...caseClear(), B(0, 'Blue batches', 'x', cyan), B(1, 'Orange batches', 'y', pink), B(2, 'Maximize profit', '5x + 4y', amber)]),
    () => change([B(3, 'Machine A capacity', '7 hours', violet, false)]),
    () => change([B(3, 'Machine A · blue batches', '2x', cyan)]),
    () => change([B(3, 'Machine A · both products', '2x + y', violet)]),
    () => change([B(3, 'Machine A', '2x + y ≤ 7', violet)]), // 25
    () => change([B(1, 'Machine B · hours used', 'x + 2y', orange)]),
    () => change([B(1, 'Machine B', 'x + 2y ≤ 7', orange)]),
    () => change([...clear(0, 1, 2, 3), axes(), region(), boundary(true), boundary(false), Q(0, 'Machine A', '2x + y ≤ 7'), Q(1, 'Machine B', 'x + 2y ≤ 7', orange)]),
    () => change([Q(2, 'Across / up', 'Blue / orange batches', cyan, false)]),
    () => change([Q(3, 'Nonnegative amounts', 'x ≥ 0, y ≥ 0', green)]), // 30
    focus('region'),
    () => change([points()]),
    focus('points'),
    () => change([Q(2, 'Production unit', 'Complete batches', cyan, false)]),
    () => change([Q(2, 'Batch counts', '0, 1, 2, …', cyan)]), // 35
    () => change([Q(2, 'Integers', '0, 1, 2, …', cyan)]),
    () => change([Q(3, 'Model type', 'Integer programming', violet, false)]),
    () => change([marker(2, 2), Q(2, 'Selected point', '(2, 2)', amber)]),
    () => change([Q(3, 'Production plan', 'x = 2, y = 2', amber)]),
    () => change([Q(0, 'Machine A · hours used', '2 × 2 + 2')]), // 40
    () => change([Q(0, 'Machine A · hours used', '4 + 2 = 6')]),
    () => change([Q(1, 'Machine B · hours used', '2 + 2 × 2', orange)]),
    () => change([Q(1, 'Machine B · hours used', '2 + 4 = 6', orange)]),
    () => change([Q(0, 'Machine A', '6 ≤ 7 h'), Q(1, 'Machine B', '6 ≤ 7 h', orange)]),
    focus('marker', 'g3'), // 45
    focus('g0', 'g1', 'points'),
    focus('region', 'points'),
    focus('region'), // 48
  ]);
}
