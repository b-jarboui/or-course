// STEP 03
// Why Rounding Can Fail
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
  const graphClear = () => clear('axes', 'region', 'A', 'B', 'points', 'marker', 'objective', 'g0', 'g1', 'g2', 'g3');

  // Adapted from V1 step 07. The countdown dots fade out clockwise.
  let activeTurn;

  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: violet, strokeWidth: 2.2 });
    bg.setFill(card, 0.96);
    bg.moveTo(pos(cx, cy));
    const head = T('YOUR TURN', 30, violet);
    head.moveTo(pos(cx, cy + h / 2 - 0.42));
    const a = text(line1, 37, ink, cx, cy + 0.44, w - 0.50);
    const b = formula(line2, cx, cy - 0.36, w - 0.50, 36, ink);
    const r = 0.30, ry = cy - h / 2 + 0.55;
    const track = new M.Circle({ radius: r, color: grid, strokeWidth: 1.5 });
    track.moveTo(pos(cx, ry));
    const dots = Array.from({ length: 12 }, (_, k) => {
      const angle = Math.PI / 2 - k * Math.PI / 6;
      return dot(cx + r * Math.cos(angle), ry + r * Math.sin(angle), 0.055, violet);
    });
    return { panel: G(bg, head, a, ...b, track), dots };
  }

  function ask(line1, line2, remove) {
    return async () => {
      activeTurn = turnCard(0, center, width, height, line1, line2);
      await change([...remove(), ['turn', activeTurn.panel],
        ...activeTurn.dots.map((m, i) => [`dot${i}`, m])]);
    };
  }

  async function countdown(i) {
    const t = Math.max(0.05, E(i) - S(i) - 0.05);
    await play(new M.LaggedStart(activeTurn.dots.map(d => new M.FadeOut(d)), { lagRatio: 1, runTime: t }));
    activeTurn.dots.forEach((_, j) => cells.delete(`dot${j}`));
  }

  const rounded = () => marker(2, 2, cyan);
  const better = () => marker(3, 1);
  const row = (i, x, y, profit, color = violet) => B(i, `x = ${x}, y = ${y}`, `${profit}`, color);

  await timeline([
    () => change([axes(), region(), boundary(true), boundary(false), points(), marker(7 / 3, 7 / 3),
      Q(0, 'Upper bound', '21 coins', amber, false), Q(1, 'Fractional plan', '(7/3, 7/3)', amber)]), // 0
    focus('points'),
    focus('marker', 'g1'),
    () => change([Q(2, 'Round down', 'x, y', violet)]),
    () => change([Q(2, 'Round down x', '2⅓ → 2', cyan)]),
    () => change([Q(3, 'Round down y', '2⅓ → 2', pink)]), // 5
    async () => {
      await play(new M.Transform(cells.get('marker'), rounded()[1], { runTime: duration }));
    },
    () => change([Q(0, 'Machine A', '6 ≤ 7 h'), Q(1, 'Machine B', '6 ≤ 7 h', orange)]),
    () => change([Q(2, 'Total profit', '5x + 4y', amber), ...clear('g3')]),
    () => change([Q(0, 'Blue contribution', '2 × 5', cyan)]),
    () => change([Q(0, 'Blue contribution', '2 × 5 = 10', cyan)]), // 10
    () => change([Q(1, 'Orange contribution', '2 × 4', pink)]),
    () => change([Q(1, 'Orange contribution', '2 × 4 = 8', pink)]),
    () => change([Q(2, 'Rounded profit', '10 + 8 = 18', amber)]),
    focus('marker', 'g2'),
    focus('points', 'g2'), // 15
    () => change([better()]),
    () => change([Q(3, 'Test this plan', 'x = 3, y = 1', amber)]),
    ask('Check both machine limits', '2 × 3 + 1   |   3 + 2 × 1', graphClear),
    countdown,
    () => change([...clear('turn'), axes(), region(), boundary(true), boundary(false), points(), better(), Q(2, 'Test this plan', 'x = 3, y = 1', amber)]), // 20
    () => change([Q(0, 'Machine A · hours used', '2 × 3 + 1')]),
    () => change([Q(0, 'Machine A · hours used', '6 + 1 = 7')]),
    () => change([Q(0, 'Machine A · limit reached', '7 = 7 h')]),
    () => change([Q(1, 'Machine B · hours used', '3 + 2 × 1', orange)]),
    () => change([Q(1, 'Machine B · hours used', '3 + 2 = 5', orange)]), // 25
    () => change([Q(1, 'Machine B · time left', '5 < 7 h', orange)]),
    () => change([Q(3, 'Total profit', '5x + 4y', amber)]),
    () => change([Q(0, 'Blue contribution', '3 × 5 = 15', cyan)]),
    () => change([Q(1, 'Orange contribution', '1 × 4 = 4', pink)]),
    () => change([Q(3, 'Total profit', '15 + 4 = 19', amber)]), // 30
    () => change([Q(0, 'Rounded plan', '(2, 2)', cyan), Q(1, 'New plan', '(3, 1)', amber), ...clear('g2', 'g3')]),
    () => change([Q(2, 'Rounded profit', '18 coins', cyan, false)]),
    () => change([Q(3, 'New profit', '19 coins', amber, false)]),
    focus('g2', 'g3'),
    focus('g2', 'g3'), // 35
    focus('g2', 'g3'),
    focus('points', 'g3'),
    () => change([Q(0, 'Machine A · blue batch ceiling', '2x ≤ 7')]),
    () => change([Q(1, 'Possible blue amounts', '0, 1, 2, 3', cyan)]),
    () => change([...graphClear(), B(0, 'Blue amount', 'x = 0', cyan), B(1, 'Blue amount', 'x = 1', cyan),
      B(2, 'Blue amount', 'x = 2', cyan), B(3, 'Blue amount', 'x = 3', cyan)]), // 40
    () => change([B(0, 'When x = 0', 'y ≤ 3', pink)]),
    () => change([row(0, 0, 3, '3 × 4 = 12')]),
    () => change([B(1, 'When x = 1', '2y ≤ 6', pink)]),
    () => change([B(1, 'When x = 1', '6 ÷ 2 = 3', pink)]),
    () => change([B(1, 'When x = 1', '5 + 12', amber)]), // 45
    () => change([row(1, 1, 3, '5 + 12 = 17')]),
    () => change([B(2, 'When x = 2', '2y ≤ 5', pink)]),
    () => change([B(2, 'When x = 2', '5 ÷ 2 = 2.5', pink)]),
    () => change([B(2, 'When x = 2', 'y ≤ 2', pink)]),
    () => change([row(2, 2, 2, '18')]), // 50
    () => change([B(3, 'When x = 3 · machine A', 'y ≤ 7 − 6', pink)]),
    () => change([B(3, 'When x = 3', 'y ≤ 1', pink)]),
    () => change([row(3, 3, 1, '19')]),
    focus(0, 1, 2, 3),
    focus(0, 1, 2, 3), // 55
    () => change([B(3, 'Extra orange batch', '+4 coins', pink, false)]),
    () => change([row(3, 3, 1, '19', amber)]),
    focus(3),
    () => change([B(3, 'Best whole-batch plan', 'x = 3, y = 1', amber)]),
    () => change([B(3, 'Best whole-batch profit', '19 coins/day', amber, false)]), // 60
    () => change([B(0, 'Fractional upper bound', '21 coins', violet, false)]),
    focus(2, 3),
    focus(3), // 63
  ]);
}
