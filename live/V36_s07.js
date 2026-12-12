// STEP 07
// Apply the Same Idea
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

  function chair(key, direction) {
    const x = pictureX + direction * 1.10;
    const y = pictureY + 0.17;
    return [key, G(rect(0.73, 0.58, x - 0.05, y + 0.46, orange, '#59413e'),
      rect(0.94, 0.21, x, y, orange, '#59413e'),
      line(x - 0.31, y - 0.11, x - 0.37, y - 0.58, orange, 3),
      line(x + 0.31, y - 0.11, x + 0.37, y - 0.58, orange, 3))];
  }

  function caseClear() {
    return clear('room', 'Machine A', 'Machine B', 'blue', 'orange', 'clock', 'switch', 'chair1', 'chair2',
      'n0', 'n1', 'n2', 'n3', 'n4', 'n5');
  }

  function repairTime(hours, chairCount) {
    const left = pictureX - 2.40;
    const y = pictureY - 1.57;
    const unit = 1.6;
    const w = hours * unit;
    const parts = [rect(w, 0.36, left + w / 2, y, green, '#162838')];
    for (let i = 0; i < chairCount; i++) {
      const chairWidth = unit * 1.5;
      const x = left + (i + 0.5) * chairWidth;
      parts.push(rect(chairWidth - 0.07, 0.25, x, y, orange, orange, 0.40));
    }
    return ['repairTime', G(...parts)];
  }

  await timeline([
    () => change([room('Furniture repair workshop')]), // 0
    () => change([chair('chair1', -1)]),
    () => change([N(0, 'Revenue per repaired chair', '5 coins', amber, false)]),
    () => change([N(1, 'Time per chair', '1.5 hours', orange, false)]),
    () => change([N(2, 'Regular time', '2.5 hours', violet, false), repairTime(2.5, 0)]),
    () => change([N(3, 'Repair station opening fee', '2 coins', violet, false)]), // 5
    () => change([N(4, 'Extra time available', 'Up to 0.5 h', green, false)]),
    () => change([N(5, 'Extra time price', '2 coins/hour', amber, false)]),
    focus('chair1', 'n0'),
    focus('n3', 'n4', 'n5'),
    focus('n2', 'repairTime'), // 10
    () => change([repairTime(2.5, 1)]),
    () => change([chair('chair2', 1), N(1, 'Time for two chairs', '2 × 1.5')]),
    () => change([N(1, 'Time for two chairs', '2 × 1.5 = 3')]),
    () => change([N(2, 'Two chairs exceed regular time', '3 > 2.5', pink)]),
    () => change([...clear('chair2'), N(1, 'Chairs within regular time', '1 chair', orange, false)]), // 15
    focus('n0'),
    focus('n3'),
    () => change([N(5, 'Profit · no extra time', '5 − 2 = 3', amber)]),
    focus('n5'),
    () => change([N(4, 'Purchase extra time', '0.5 hour', green, false)]), // 20
    () => change([N(2, 'New working time', '2.5 + 0.5 = 3', green), repairTime(3, 1)]),
    () => change([chair('chair2', 1), repairTime(3, 2)]),
    () => change([N(1, 'Two chairs fit exactly', '3 = 3 h', green)]),
    focus('chair2', 'repairTime'),
    focus('n0', 'n3', 'n4'), // 25
    () => change([N(0, 'Revenue for two chairs', '2 × 5 = 10', amber)]),
    focus('n3'),
    () => change([N(4, 'Extra time cost', '2 × 0.5', green)]),
    () => change([N(4, 'Extra time cost', '2 × 0.5 = 1', green)]),
    () => change([N(5, 'After opening fee', '10 − 2 = 8', amber)]), // 30
    () => change([N(5, 'After extra time cost', '8 − 1 = 7', amber)]),
    focus('chair2', 'n5'),
    () => change([N(0, 'Without extra time', '1 chair', violet, false), N(2, 'With extra time', '2 chairs', green, false)]),
    () => change([N(0, 'Profit without extra time', '3 coins', violet, false)]),
    () => change([N(2, 'Profit with extra time', '7 coins', green, false)]), // 35
    () => change([N(5, 'Profit increase', '7 − 3 = 4', amber)]),
    focus('n5'),
    focus('chair2', 'n5'),
    () => change([...caseClear(), ...clear('repairTime'), B(3, 'Furniture repair', 'One station', muted, false)]),
    () => change([B(0, 'Completed chairs', 'q', cyan)]), // 40
    () => change([B(0, 'Nonnegative whole chairs', 'q ∈ {0, 1, 2, …}', cyan)]),
    () => change([B(1, 'Open the station?', 'b', violet)]),
    () => change([B(1, 'Opening decision', 'b ∈ {0, 1}', violet)]),
    () => change([B(2, 'Purchased hours', 'h', green)]),
    () => change([B(2, 'Purchased hour range', '0 ≤ h ≤ 0.5', green)]), // 45
    () => change([B(3, 'Available hours', '2.5 + h', green)]),
    () => change([B(0, 'Hours needed', '1.5q', cyan)]),
    () => change([B(3, 'Time limit', '1.5q ≤ 2.5 + h', green)]),
    focus(0, 1),
    () => change([B(2, 'Maximum working time', '2.5 + 0.5 = 3', green)]), // 50
    () => change([B(2, 'Divide time by hours per chair', '3 ÷ 1.5 = 2', green)]),
    () => change([B(0, 'Maximum chairs', 'q ≤ 2', cyan)]),
    () => change([B(2, 'Link repairs to opening', 'q ≤ 2b', violet)]),
    () => change([B(0, 'Closed station', 'b = 0 → q = 0', muted)]),
    () => change([B(0, 'Open station · time limit applies', 'b = 1 → q ≤ 2', green)]), // 55
    () => change([B(0, 'Maximize net profit', '5q − 2b − 2h', amber)]),
    () => change([B(1, 'Chair revenue', '5q', cyan)]),
    () => change([B(2, 'Opening fee', '2b', violet)]),
    () => change([B(3, 'Extra time cost', '2h', green)]),
    () => change([B(0, 'No repairs', 'q = 0', cyan), B(1, 'One chair', 'q = 1', cyan), B(2, 'Two chairs', 'q = 2', cyan), ...clear(3)]), // 60
    () => change([B(0, 'Closed · no extra time', '0 coins', muted, false)]),
    () => change([B(1, 'One chair · no extra time', '3 coins', violet, false)]),
    () => change([B(2, 'Two chairs · half an hour extra', '7 coins', amber, false)]),
    focus(1, 2),
    focus(2), // 65
    () => change([B(3, 'Best plan', 'q = 2, b = 1, h = 0.5', amber)]),
    focus(3),
    () => change([B(0, 'Integer · complete items', 'q', cyan)]),
    () => change([B(1, 'Binary · two possible states', 'b ∈ {0, 1}', violet)]),
    () => change([B(2, 'Continuous · fractional amounts', '0 ≤ h ≤ 0.5', green)]), // 70
    () => change([B(3, 'Link the real decisions', 'q ≤ 2b', violet)]),
    focus(0),
    () => change([B(3, 'Compare models', 'Fractional / whole batches', cyan, false)]),
    () => change([B(1, 'Compare opening fees', '−2b', violet)]),
    focus(2), // 75
    focus(0, 2),
    () => change([B(3, 'Repair time limit', '1.5q ≤ 2.5 + h', green)]),
    focus(0, 1, 2, 3),
    focus(3), // 79
  ]);
}
