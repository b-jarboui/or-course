// STEP 02
// Temporarily Allow Fractions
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

  function objectiveLine() {
    const contour = new M.DashedLine({ start: pos(X(1), Y(4)), end: pos(X(4.2), Y(0)),
      color: amber, strokeWidth: 2.4, dashLength: 0.11 });
    const tipX = X(3.70), tipY = Y(2.93);
    return ['objective', G(contour, line(X(3.29), Y(2.42), tipX, tipY, amber, 2.3),
      line(tipX, tipY, tipX - 0.19, tipY - 0.04, amber, 2.3),
      line(tipX, tipY, tipX - 0.04, tipY - 0.19, amber, 2.3))];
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
    () => change([axes(), region(), boundary(true), boundary(false), points(), Q(0, 'Machine A', '2x + y ≤ 7'), Q(1, 'Machine B', 'x + 2y ≤ 7', orange)]), // 0
    focus('points'),
    focus('region'),
    focus('region'),
    focus('region'),
    () => change([Q(2, 'Workshop objective', '5x + 4y', amber)]),
    focus('region'),
    () => change([...clear('points'), Q(3, 'Allowed plans', 'Entire shaded region', green, false)]),
    focus('g0', 'g1'),
    focus('g3'),
    () => change([Q(3, 'Model type', 'Linear programming relaxation', green, false)]), // 10
    focus('g3'),
    focus('region'),
    focus('g2', 'region'),
    () => change([marker(7 / 3, 7 / 3)]),
    () => change([Q(3, 'At the crossing', 'A: 7 h    B: 7 h', amber, false)]), // 15
    () => change([Q(0, 'Machine A · at capacity', '2x + y = 7')]),
    () => change([Q(1, 'Machine B · at capacity', 'x + 2y = 7', orange)]),
    () => change([Q(2, 'Subtract B from A', '(2x + y) − (x + 2y)')]),
    () => change([Q(2, 'Subtract the x terms', '2x − x = x', cyan)]),
    () => change([Q(2, 'Subtract the y terms', 'y − 2y = −y', pink)]), // 20
    () => change([Q(2, 'Subtract the right sides', '7 − 7 = 0')]),
    () => change([Q(2, 'Difference', 'x − y = 0')]),
    () => change([Q(2, 'Equal batch amounts', 'x = y')]),
    focus('g0', 'g2'),
    () => change([Q(0, 'Substitute into machine A', '2x + x = 7')]), // 25
    () => change([Q(0, 'Combine like terms', '3x = 7')]),
    () => change([Q(0, 'Divide both sides by 3', '3x ÷ 3 = 7 ÷ 3')]),
    () => change([Q(0, 'Blue batches', 'x = 7/3', cyan)]),
    () => change([Q(1, 'Orange batches', 'y = 7/3', pink)]),
    focus('marker'), // 30
    () => change([Q(3, 'Fractional plan', '(2⅓, 2⅓)', amber)]),
    () => change([Q(2, 'Workshop objective', '5x + 4y', amber)]),
    () => change([Q(0, 'Blue contribution', '5 × 7/3 = 35/3', cyan)]),
    () => change([Q(1, 'Orange contribution', '4 × 7/3 = 28/3', pink)]),
    () => change([Q(2, 'Total profit', '35/3 + 28/3 = 63/3', amber)]), // 35
    () => change([Q(2, 'Total profit', '63/3 = 21', amber)]),
    focus('g2'),
    () => change([Q(0, 'Machine A', '2x + y ≤ 7'), Q(1, 'Machine B', 'x + 2y ≤ 7', orange)]),
    () => change([Q(0, 'Double machine A', '4x + 2y ≤ 14')]),
    () => change([Q(2, 'Add machine B', '5x + 4y', amber)]), // 40
    focus('g2'),
    () => change([Q(3, 'Combined hour limits', '2 × 7 + 7')]),
    () => change([Q(3, 'Combined hour limits', '14 + 7 = 21')]),
    () => change([Q(2, 'Profit ceiling', '5x + 4y ≤ 21', amber)]),
    () => change([objectiveLine()]), // 45
    () => change([Q(3, 'Upper bound', '21 coins', amber, false)]),
    focus('g2', 'g3'),
    () => change([points(), Q(0, 'Fractional optimum', '(7/3, 7/3)', amber)]),
    focus('g3'),
    focus('points', 'g3'), // 50
    focus('g2', 'g3'),
    focus('points'),
  ]);
}
