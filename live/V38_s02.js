// STEP 02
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

  function graph(packing = false) {
    const cap = packing ? 8 : 7;
    const cut = packing ? 5 : 4;
    const limit = packing ? 6.0 : 5.25;
    const w = graphW;
    const h = P ? height - sideH - 0.24 : height;
    const x = P ? 0 : (w - width) / 2;
    const y = top - h / 2;
    const left = x - w / 2 + 0.9;
    const right = x + w / 2 - 0.48;
    const bottom = y - h / 2 + 0.84;
    const ceiling = y + h / 2 - 0.67;
    const sx = (right - left) / limit;
    const sy = (ceiling - bottom) / limit;
    const p = (a, b) => [left + a * sx, bottom + b * sy];
    const axisX = packing ? 'a  ·  food boxes/day' : 'x  ·  blue batches/day';
    const axisY = packing ? 'b  ·  clothing boxes/day' : 'y  ·  orange batches/day';
    const axis = [
      rect(w, h, x, y),
      label(axisY, 22, C.pink, x, y + h / 2 - 0.28, w - 0.45, 0.29),
      label(axisX, 22, C.cyan, x, y - h / 2 + 0.26, w - 0.45, 0.29)
    ];
    const mesh = [];
    for (let j = 0; j <= Math.floor(limit); j++) {
      const [gx, gy] = p(j, j);
      if (j > 0) {
        mesh.push(line(gx, bottom, gx, ceiling, C.grid, 1), line(left, gy, right, gy, C.grid, 1));
        axis.push(label(String(j), 17, C.pink, left - 0.24, gy, 0.26, 0.24));
      }
      axis.push(label(String(j), 17, C.cyan, gx, bottom - 0.23, 0.26, 0.24));
    }
    axis.push(line(left, bottom, right, bottom, C.cyan), line(left, bottom, left, ceiling, C.pink), ...mesh);
    function ends(a, b, value) {
      return [
        [Math.max(0, (value - b * limit) / a), Math.min(limit, value / b)],
        [Math.min(limit, value / a), Math.max(0, (value - a * limit) / b)]
      ];
    }
    function boundary(a, b, value, color) {
      const [u, v] = ends(a, b, value).map(([j, k]) => p(j, k));
      return line(...u, ...v, color, 2.6);
    }
    function area(points, color, opacity) {
      return poly(points.map(([a, b]) => p(a, b)), color, color, opacity, 0);
    }
    const originalCorner = cap / 3;
    const bestX = cap - cut;
    const bestY = cut - bestX;
    const oldFill = area([[0, 0], [cap / 2, 0], [originalCorner, originalCorner], [0, cap / 2]], C.violet, 0.19);
    const newFill = area([[0, 0], [cap / 2, 0], [bestX, bestY], [bestY, bestX], [0, cap / 2]], C.green, 0.21);
    const removed = area([[bestX, bestY], [originalCorner, originalCorner], [bestY, bestX]], '#fb7185', 0.45);
    const first = boundary(2, 1, cap, C.violet);
    const second = boundary(1, 2, cap, '#fb923c');
    const cutLine = boundary(1, 1, cut, C.green);
    const frame = group(...axis);
    const integers = group(...Array.from({ length: Math.floor(cap / 2) + 1 }, (_, j) =>
      Array.from({ length: Math.min(Math.floor((cap - j) / 2), cap - 2 * j) + 1 }, (_, k) =>
        circle(0.066, ...p(j, k), C.green))).flat());
    function point(a, b, color) {
      return group(circle(0.139, ...p(a, b), color, color, 0.22), circle(0.074, ...p(a, b), color));
    }
    const old = point(originalCorner, originalCorner, '#fb7185');
    const best = point(bestX, bestY, C.amber);
    function objective(value) {
      const coeff = packing ? [4, 3] : [5, 4];
      const [from, to] = ends(...coeff, value).map(([a, b]) => p(a, b));
      const position = t => from.map((v, i) => v + (to[i] - v) * t);
      return group(...Array.from({ length: 18 }, (_, k) =>
        line(...position(k / 18), ...position((k + 0.57) / 18), C.amber, 2.8)));
    }
    function direction(value) {
      const coeff = packing ? [4, 3] : [5, 4];
      const [from, to] = ends(...coeff, value).map(([a, b]) => p(a, b));
      const x0 = 0.55 * from[0] + 0.45 * to[0];
      const y0 = 0.55 * from[1] + 0.45 * to[1];
      const x1 = x0 + 0.44;
      const y1 = y0 + 0.38;
      return group(line(x0, y0, x1, y1, C.amber, 2.5),
        poly([[x1, y1], [x1 - 0.20, y1 - 0.04], [x1 - 0.06, y1 - 0.19]], C.amber));
    }
    return { frame, oldFill, newFill, removed, first, second, cutLine, old, best, integers, objective, direction };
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

  const g = graph();
  const m = ledger('Workshop limits', true, 4);
  const h = schedules('Combine the machine-hours');
  await at(0); await enter(g.frame, g.oldFill, g.first, g.second, m.frame); await m.row(0, '2x + y ≤ 7', C.violet); await m.row(1, 'x + 2y ≤ 7', '#fb923c');
  await at(1); await enter(g.old, g.objective(21)); await m.row(2, '(7/3, 7/3) → 21 coins', C.amber);
  await at(2); await pulse(g.old, m.get(2));
  await at(3); await pulse(m.get(0), m.get(1));
  await at(4); await enter(g.integers); await pulse(g.old);
  await at(5); await clear(); await enter(h.frame); await h.lane(0, 'Machine 1', 7, [[7, C.violet]], '7 hours'); await h.lane(1, 'Machine 2', 7, [[7, '#fb923c']], '7 hours');
  await at(6); await leave(h.get(0)); await h.lane(1, 'Combined supply', 14, [[7, C.violet], [7, '#fb923c']], '7 + 7 = 14 machine-hours');
  await at(7); await h.lane(0, 'One blue batch', 14, [[2, C.cyan], [1, C.cyan]], '2 + 1 = 3 machine-hours');
  await at(8); await h.lane(0, 'One orange batch', 14, [[1, C.pink], [2, C.pink]], '1 + 2 = 3 machine-hours');
  const sum = ledger('Add the two machine limits', false, 4);
  await at(9); await clear(); await enter(sum.frame); await sum.row(0, '2x + y ≤ 7', C.violet); await sum.row(1, 'x + 2y ≤ 7', '#fb923c'); await sum.row(2, '3x + 3y ≤ 14', C.amber);
  await at(10); await sum.row(3, '3 hours per batch  ·  14 hours in total');
  await at(11); await pulse(sum.get(2), sum.get(3));
  await finish(11);
}
