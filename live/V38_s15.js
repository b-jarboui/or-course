// STEP 15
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

  const h = schedules('Packing centre schedule  ·  3 food + 2 clothing');
  const m = ledger('Profit and proof', false, 4);
  const c = C.cyan, p = C.pink;
  await at(0); await enter(h.frame); await h.lane(0, 'Packing', 8, [], '8 available hours'); await h.lane(1, 'Checking', 8, [], '8 available hours');
  await at(1); await h.lane(0, 'Packing', 8, [[2,c],[2,c],[2,c]], 'Food boxes: 3 × 2 = 6 hours');
  await at(2); await h.lane(0, 'Packing', 8, [[2,c],[2,c],[2,c],[1,p],[1,p]], '6 + 2 = 8 hours');
  await at(3); await h.lane(1, 'Checking', 8, [[1,c],[1,c],[1,c],[2,p],[2,p]], 'Food: 3 hours  ·  Clothing: 4 hours');
  await at(4); await h.lane(1, 'Checking', 8, [[1,c],[1,c],[1,c],[2,p],[2,p]], '3 + 4 = 7 hours'); await pulse(h.get(0));
  await at(5); await clear(); await enter(m.frame); await m.row(0, 'Food boxes  ·  4 × 3 = 12 coins', c);
  await at(6); await m.row(1, 'Clothing boxes  ·  3 × 2 = 6 coins', p);
  await at(7); await m.row(2, '12 + 6 = 18 coins', C.amber);
  await at(8); await m.row(0, '2a + 2b ≤ 10', C.green);
  await at(9); await m.row(1, '2a + b ≤ 8', C.violet); await m.row(3, '4a + 3b ≤ 8 + 10', C.amber);
  await at(10); await m.row(3, '4a + 3b ≤ 18', C.amber);
  await at(11); await m.row(2, 'Optimal  ·  3 food + 2 clothing  ·  18 coins', C.green); await pulse(m.get(2), m.get(3));
  await finish(11);
}
