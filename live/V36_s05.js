// STEP 05
// Connect Production to Opening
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

  await timeline([
    () => change([room('Batch workshop'), crates('blue', -1, cyan), switchIcon(true)]), // 0
    focus('blue', 'switch'),
    () => change([N(0, 'Current profit rule', '5x + 4y − 2b', amber)]),
    () => change([crates('blue', -1, cyan, 3), crates('orange', 1, orange, 1), N(1, 'Model chooses', 'x = 3, y = 1', cyan)]),
    () => change([switchIcon(false), N(2, 'Model also chooses', 'b = 0', violet)]),
    focus('blue', 'switch'), // 5
    focus('blue', 'n0'),
    focus('switch', 'n2'),
    () => change([N(3, 'Blue revenue', '5 × 3 = 15', cyan)]),
    () => change([N(4, 'Orange revenue', '4 × 1 = 4', pink)]),
    () => change([N(5, 'Opening fee charged', '2 × 0 = 0')]), // 10
    () => change([N(0, 'Model profit', '15 + 4 − 0 = 19', amber)]),
    focus('n0', 'n2'),
    focus('blue', 'switch'),
    focus('switch', 'n2'),
    () => change([...caseClear(), B(0, 'Blue batches', 'x', cyan)]), // 15
    () => change([B(1, 'Machine A available', '7 hours', violet, false)]),
    () => change([B(2, 'Machine A per blue batch', '2 hours', cyan, false)]),
    () => change([B(3, 'Blue-only production', 'y = 0', pink)]),
    () => change([B(1, 'Machine A division', '7 ÷ 2 = 3.5')]),
    () => change([B(2, 'Production unit', 'Complete batches', cyan, false)]), // 20
    () => change([B(0, 'Blue maximum', 'x ≤ 3', cyan)]),
    () => change([B(1, 'Three blue batches on A', '3 × 2 = 6')]),
    () => change([B(3, 'Three blue batches on B', '3 × 1 = 3', orange)]),
    () => change([B(1, 'Machine A', '6 ≤ 7'), B(3, 'Machine B', '3 ≤ 7', orange)]),
    focus(0, 1, 3), // 25
    () => change([B(2, 'Opening switch', 'b ∈ {0, 1}')]),
    () => change([B(0, 'Link production to opening', 'x ≤ 3b', cyan)]),
    focus(0, 2),
    () => change([B(1, 'Switch off', 'OFF', muted, false), ...clear(3)]),
    () => change([B(1, 'Switch off', 'b = 0', muted)]), // 30
    () => change([B(3, 'Allowed maximum', '3 × 0 = 0')]),
    () => change([B(3, 'Closed line', 'x ≤ 0')]),
    () => change([B(2, 'Nonnegative batches', 'x ≥ 0', cyan)]),
    () => change([B(3, 'Closed line', 'x = 0', cyan)]),
    focus(1, 3), // 35
    () => change([B(1, 'Switch on', 'ON', green, false)]),
    () => change([B(1, 'Switch on', 'b = 1', green)]),
    () => change([B(3, 'Allowed maximum', '3 × 1 = 3')]),
    () => change([B(3, 'Open line', 'x ≤ 3', cyan)]),
    () => change([B(3, 'Possible blue amounts', '0, 1, 2, 3', cyan)]), // 40
    () => change([B(1, 'Machine A', '2x + y ≤ 7'), B(2, 'Machine B', 'x + 2y ≤ 7', orange)]),
    focus(1, 2),
    () => change([B(3, 'Would this plan work?', 'x = 2, b = 0', amber)]),
    () => change([B(3, 'Rejected by the link', '2 > 3 × 0', pink)]),
    focus(0, 3), // 45
    () => change([B(3, 'Open and unused?', 'b = 1, x = 0', amber)]),
    () => change([B(3, 'Allowed by the link', '0 ≤ 3 × 1', green)]),
    () => change([B(2, 'Fee for unused line', '2 coins', violet, false)]),
    focus(2, 3),
    () => change([B(0, 'Blue amount', 'x = 0', cyan), B(1, 'Blue amount', 'x = 1', cyan),
      B(2, 'Blue amount', 'x = 2', cyan), B(3, 'Blue amount', 'x = 3', cyan)]), // 50
    () => change([B(0, 'Net profit · x = 0', '12')]),
    () => change([B(1, 'Net profit · x = 1', '17 − 2')]),
    () => change([B(1, 'Net profit · x = 1', '17 − 2 = 15')]),
    () => change([B(2, 'Net profit · x = 2', '18 − 2 = 16')]),
    () => change([B(3, 'Net profit · x = 3', '19 − 2 = 17', amber)]), // 55
    focus(0, 1, 2, 3),
    focus(3),
    () => change([B(0, 'Best production plan', 'x = 3, y = 1', amber)]),
    () => change([B(1, 'Blue line open', 'b = 1', green), B(2, 'Net profit', '17 coins', amber, false)]),
    () => change([B(3, 'Link production to opening', 'x ≤ 3b', violet)]), // 60
    () => change([B(0, 'Closed line', 'b = 0 → x = 0', muted)]),
    () => change([B(1, 'Open line', 'b = 1 → x ≤ 3', green)]),
    focus(3),
  ]);
}
