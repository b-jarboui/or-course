// STEP 04
// Model the Opening Fee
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

  function switchIcon(on) {
    const x = pictureX + 1.03;
    const y = pictureY + 0.43;
    const color = on ? green : muted;
    return ['switch', G(rect(1.35, 0.48, x, y, color, card),
      dot(x + (on ? 0.41 : -0.41), y, 0.15, color),
      text(on ? 'ON' : 'OFF', 16, ink, x + (on ? -0.16 : 0.16), y, 0.54))];
  }

  function caseClear() {
    return clear('room', 'Machine A', 'Machine B', 'blue', 'orange', 'clock', 'switch', 'chair1', 'chair2',
      'n0', 'n1', 'n2', 'n3', 'n4', 'n5');
  }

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

  const boardClear = () => clear(0, 1, 2, 3);
  await timeline([
    () => change([room('Batch workshop'), crates('blue', -1, cyan)]), // 0
    () => change([switchIcon(false), N(0, 'Blue production line', 'Prepare before use', cyan, false)]),
    () => change([switchIcon(true), N(1, 'Fee when open', '2 coins/day', violet, false)]),
    () => change([crates('blue', -1, cyan, 3), N(2, 'Same fee for 1 or 3 batches', '2 coins', violet, false)]),
    () => change([switchIcon(false), N(3, 'Fee when closed', '0 coins', muted, false)]),
    focus('n1', 'n3'), // 5
    () => change([N(4, 'Best whole-batch plan', 'x = 3, y = 1', amber)]),
    () => change([crates('blue', -1, cyan, 3), crates('orange', 1, orange, 1)]),
    () => change([N(5, 'Before the fee', '19 coins', amber, false)]),
    () => change([switchIcon(true)]),
    () => change([N(1, 'Subtract opening fee', '−2 coins', violet, false)]), // 10
    () => change([N(5, 'After the fee', '19 − 2 = 17', amber)]),
    focus('n5'),
    () => change([...clear('blue'), crates('orange', 1, orange, 3), N(4, 'Orange-only plan', 'x = 0, y = 3', pink)]),
    () => change([N(5, 'Orange sales', '3 × 4', pink)]),
    () => change([N(5, 'Orange sales', '3 × 4 = 12', pink)]), // 15
    () => change([switchIcon(false)]),
    focus('n3', 'switch'),
    () => change([N(5, 'After the fee', '12 coins', amber, false)]),
    focus('switch'),
    focus('switch'), // 20
    () => change([N(0, 'Switch positions', 'OFF / ON', violet, false)]),
    focus('switch', 'n3'),
    () => change([switchIcon(true)]),
    () => change([N(0, 'Opening decision', 'b', violet)]),
    () => change([switchIcon(false), N(2, 'Closed', 'b = 0')]), // 25
    () => change([switchIcon(true), N(3, 'Open', 'b = 1')]),
    () => change([N(0, 'Binary variable', 'b ∈ {0, 1}')]),
    focus('n2', 'n3'),
    focus('n1'),
    () => change([...caseClear(), B(0, 'Opening fee', '2b'), B(1, 'Opening decision', 'b ∈ {0, 1}')]), // 30
    () => change([B(2, 'Closed', '2 × 0 = 0', muted)]),
    focus(2),
    () => change([B(3, 'Open', '2 × 1 = 2', green)]),
    focus(3),
    focus(0), // 35
    () => change([B(1, 'Maximize net profit', '5x + 4y − 2b', amber)]),
    () => change([B(2, 'Batch revenue', '5x + 4y', cyan)]),
    () => change([B(3, 'Opening fee', '−2b', violet)]),
    focus(3),
    focus(2, 3), // 40
    () => change([B(0, 'Try this plan', 'x = 2, y = 2', amber)]),
    ask('How much does the workshop keep?', '5 × 2 + 4 × 2 − 2 × 1', boardClear),
    countdown,
    () => change([...clear('turn'), B(0, 'Try this plan', 'x = 2, y = 2', amber), B(1, 'Blue line open', 'b = 1')]),
    () => change([B(2, 'Blue revenue', '5 × 2 = 10', cyan)]), // 45
    () => change([B(3, 'Orange revenue', '4 × 2 = 8', pink)]),
    () => change([B(0, 'Batch revenue', '10 + 8 = 18', amber)]),
    () => change([B(1, 'Opening fee', '2 × 1 = 2')]),
    () => change([B(3, 'Net profit', '18 − 2 = 16', amber)]),
    focus(3), // 50
    () => change([B(2, 'Binary decision', 'b ∈ {0, 1}')]),
    focus(1, 2),
    focus(2),
    () => change([B(0, 'Blue batches', 'x', cyan), B(2, 'Opening switch', 'b', violet)]), // 54
  ]);
}
