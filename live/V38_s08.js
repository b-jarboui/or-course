// STEP 08
export default async function (L) {
  const { M, S, E, until, play, T, P, FW, C } = L;
  const width = FW - (P ? 0.8 : 1.15);
  const height = P ? 9.1 : 4.82;
  const center = P ? -0.38 : -0.22;
  const top = center + height / 2;
  const live = new Set();
  let beat = 0;
  const pt = (x, y) => [x, y, 0];
  const group = (...items) => new M.VGroup(...items);
  const rect = (w, h, x, y, color = C.line, fill = C.card, alpha = 1, r = 0.14) => {
    const box = new M.RoundedRectangle({ width: w, height: h, cornerRadius: r, color, strokeWidth: 2 });
    box.setFill(fill, alpha);
    box.moveTo(pt(x, y));
    return box;
  };
  const line = (x, y, a, b, color, strokeWidth = 2) =>
    new M.Line({ start: pt(x, y), end: pt(a, b), color, strokeWidth });
  const circle = (r, x, y, color, fill = color, alpha = 1) => {
    const spot = new M.Circle({ radius: r, color, strokeWidth: 1.5 });
    spot.setFill(fill, alpha);
    spot.moveTo(pt(x, y));
    return spot;
  };
  function poly(points, color, fill = color, alpha = 1, strokeWidth = 1.5) {
    const shape = new M.Polygon({ vertices: points.map(([x, y]) => pt(x, y)), color, strokeWidth });
    shape.setFill(fill, alpha);
    return shape;
  }
  function label(s, size, color, x, y, maxW, maxH = 0.44) {
    const m = T(s, size, color, true);
    const scale = Math.min(1, maxW / Math.max(0.001, m.getWidth()), maxH / Math.max(0.001, m.getHeight()));
    if (scale < 1) m.scale(scale);
    m.moveTo(pt(x, y));
    return m;
  }
  function ink(s, size, x, y, maxW, maxH, color = C.ink) {
    const tokens = s.split(/((?<![a-z])[xyab](?![a-z]))/g).filter(Boolean);
    const items = tokens.map(word => T(word, size, /^[xa]$/.test(word) ? C.cyan : /^[yb]$/.test(word) ? C.pink : color, true));
    const natural = items.reduce((sum, m) => sum + m.getWidth(), 0) + (items.length - 1) * 0.055;
    const scale = Math.min(1, maxW / Math.max(0.001, natural), maxH / Math.max(...items.map(m => m.getHeight()), 0.001));
    let xPos = x - natural * scale / 2;
    for (const m of items) {
      if (scale < 1) m.scale(scale);
      const w = m.getWidth();
      m.moveTo(pt(xPos + w / 2, y));
      xPos += w + 0.055 * scale;
    }
    return items;
  }
  function duration(cap, share) {
    return Math.max(0.06, Math.min(cap, (E(beat) - S(beat)) * share));
  }
  async function at(i) {
    await until(S(i));
    beat = i;
  }
  async function enter(...items) {
    const fresh = items.filter(m => !live.has(m));
    if (!fresh.length) return;
    await play(...fresh.map(m => new M.FadeIn(m, { runTime: duration(0.54, 0.22) })));
    fresh.forEach(m => live.add(m));
  }
  async function leave(...items) {
    const shown = items.filter(m => live.has(m));
    if (!shown.length) return;
    await play(...shown.map(m => new M.FadeOut(m, { runTime: duration(0.34, 0.16) })));
    shown.forEach(m => live.delete(m));
  }
  const clear = () => leave(...live);
  async function pulse(...targets) {
    const shown = targets.filter(m => live.has(m));
    if (!shown.length) return;
    await play(...shown.map(m => new M.Indicate(m, {
      color: C.amber, scaleFactor: 1.015, runTime: duration(0.75, 0.35)
    })));
  }
  async function finish(i) {
    const fade = duration(0.34, 0.16);
    await until(Math.max(S(i), E(i) - fade));
    await clear();
  }

  function schedules(heading) {
    const frame = group(rect(width, height, 0, center),
      label(heading, 30, C.ink, 0, top - 0.42, width - 0.72, 0.42));
    const laneW = width - 1.05;
    const lanes = [];
    async function lane(index, title, capacity, segments, note = '') {
      const y = center + (index === 0 ? (P ? 2.0 : 0.94) : (P ? -1.76 : -0.95));
      const h = P ? 0.95 : 0.57;
      const dx = laneW / capacity;
      const start = -laneW / 2;
      let n = 0;
      const cells = Array.from({ length: capacity }, (_, j) =>
        rect(dx - 0.035, h, start + (j + 0.5) * dx, y, C.grid, C.bg, 1, 0.035));
      for (const [length, color] of segments) {
        cells.push(rect(dx * length - 0.058, h - 0.095, start + (n + length / 2) * dx, y, color, color, 0.62, 0.05));
        for (let j = n + 1; j < n + length; j++) {
          cells.push(line(start + j * dx, y - h * 0.32, start + j * dx, y + h * 0.32, C.bg, 1.2));
        }
        n += length;
      }
      const mob = group(
        ...cells,
        label(title, 25, C.ink, 0, y + (P ? 0.88 : 0.59), laneW, 0.35),
        label(note, 24, C.ink, 0, y - (P ? 0.88 : 0.58), laneW, 0.32)
      );
      await leave(lanes[index]);
      await enter(mob);
      lanes[index] = mob;
      return mob;
    }
    return { frame, lane, get: i => lanes[i] };
  }

  const graphW = P ? width : 6.95;
  const sideW = P ? width : width - graphW - 0.3;
  const sideX = P ? 0 : (width - sideW) / 2;
  const sideH = P ? 3.03 : height;
  const sideY = P ? center - height / 2 + sideH / 2 : center;

  function ledger(heading, side = false, count = 5) {
    const w = side ? sideW : width;
    const h = side ? sideH : height;
    const x = side ? sideX : 0;
    const y = side ? sideY : center;
    const frame = group(
      rect(w, h, x, y),
      label(heading, side && P ? 23 : 29, C.ink, x, y + h / 2 - 0.42, w - 0.55, 0.39)
    );
    const slot = (h - 0.95) / count;
    const entries = new Map();
    async function row(index, s, color = C.ink) {
      const ry = y + h / 2 - 0.85 - (index + 0.5) * slot;
      const rh = Math.min(slot - 0.045, 1.1);
      const mob = group(
        rect(w - 0.42, rh, x, ry, color, C.bg, 0.90, 0.1),
        ...ink(s, side && P ? 23 : side ? 30 : 39, x, ry + 0.025, w - 0.78, rh * 0.63, color)
      );
      await leave(entries.get(index));
      await enter(mob);
      entries.set(index, mob);
      return mob;
    }
    return { frame, row, get: i => entries.get(i) };
  }

  // Adapted from V1 step 03: label, two task lines and twelve countdown dots.
  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: C.amber, strokeWidth: 2.2 });
    bg.setFill(C.card, 0.96);
    bg.moveTo([cx, cy, 0]);
    const head = label('YOUR TURN', 30, C.amber, cx, cy + h / 2 - 0.52, w - 0.5, 0.44);
    const a = label(line1, 44, C.ink, cx, cy + h * 0.14, w - 0.65, 0.63);
    const b = label(line2, 44, C.ink, cx, cy - h * 0.075, w - 0.65, 0.63);
    const r = P ? 0.40 : 0.30;
    const ry = cy - h / 2 + (P ? 1.15 : 0.65);
    const track = new M.Circle({ radius: r, color: C.grid, strokeWidth: 1.5 });
    track.moveTo([cx, ry, 0]);
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.055, color: C.amber, strokeWidth: 0 });
      d.setFill(C.amber, 1);
      d.moveTo([cx + r * Math.cos(ang), ry + r * Math.sin(ang), 0]);
      return d;
    });
    return { shell: group(bg, head, a, b, track), dots };
  }
  async function prepareTurn(a, b) {
    const card = turnCard(0, center, width, height, a, b);
    await clear();
    await enter(card.shell, ...card.dots);
    return card;
  }
  async function countdown(card, i) {
    const time = Math.max(0.5, E(i) - S(i));
    await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d, { runTime: 0.18 })), { lagRatio: 1, runTime: time }));
    card.dots.forEach(d => live.delete(d));
  }

  const h = schedules('Workshop schedule  ·  3 blue + 1 orange');
  const m = ledger('Profit from the whole-batch plan', false, 4);
  const c = C.cyan, p = C.pink;
  await at(0); await enter(h.frame); await h.lane(0, 'Machine 1', 7, [], '7 available hours'); await h.lane(1, 'Machine 2', 7, [], '7 available hours');
  await at(1); await h.lane(0, 'Machine 1', 7, [[2,c],[2,c],[2,c]], 'Three blue batches');
  await at(2); await h.lane(0, 'Machine 1', 7, [[2,c],[2,c],[2,c],[1,p]], '3 × 2 = 6 h  ·  Orange batch: 1 h');
  await at(3); await h.lane(0, 'Machine 1', 7, [[2,c],[2,c],[2,c],[1,p]], '6 + 1 = 7 hours');
  await at(4); await h.lane(1, 'Machine 2', 7, [[1,c],[1,c],[1,c]], '3 × 1 = 3 hours');
  await at(5); await h.lane(1, 'Machine 2', 7, [[1,c],[1,c],[1,c],[2,p]], '3 + 2 = 5 hours');
  await at(6); await h.lane(1, 'Machine 2', 7, [[1,c],[1,c],[1,c],[2,p]], '7 − 5 = 2 unused hours');
  await at(7); await pulse(h.get(0), h.get(1));
  await at(8); await pulse(h.frame); const turn = await prepareTurn('Calculate the profit', '5 × 3 + 4 × 1');
  await at(9); await countdown(turn, 9);
  await at(10); await clear(); await enter(m.frame); await m.row(0, '5 × 3 = 15 coins', c); await m.row(1, '4 × 1 = 4 coins', p); await m.row(2, '15 + 4 = 19 coins', C.amber);
  await at(11); await m.row(3, 'Machine 2  ·  2 unused hours'); await pulse(m.get(2));
  await finish(11);
}
