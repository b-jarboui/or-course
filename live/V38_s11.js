// STEP 11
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

  function casePicture(packing) {
    const w = width;
    const row = P ? 2.38 : 1.31;
    const product = P ? -1.04 : -0.58;
    const limitsY = P ? -3.55 : -1.89;
    const sep = w * 0.235;
    const moduleW = Math.min(w * 0.43, 4.7);
    const blue = '#4aa8ff';
    const orange = '#fb923c';
    const room = group(
      rect(w, height, 0, center),
      line(-w / 2 + 0.35, product - 0.68, w / 2 - 0.35, product - 0.68, '#b4825e', 5),
      label(packing ? 'Packing centre' : 'Workshop', 31, C.ink, 0, top - 0.40, w - 0.8, 0.42)
    );
    function machine(x, name, accent, variant) {
      const body = rect(moduleW, P ? 1.92 : 1.31, x, row - 0.14, accent, '#17233b', 1);
      const screen = rect(moduleW * 0.34, 0.45, x - moduleW * 0.22, row - 0.2, accent, accent, 0.18, 0.08);
      const rollers = [-0.15, 0, 0.15].map(f => circle(0.11, x + moduleW * (0.21 + f), row - 0.2, accent, accent, 0.48));
      const detail = variant
        ? line(x - moduleW * 0.32, row - 0.20, x - moduleW * 0.12, row - 0.20, accent, 2)
        : line(x - moduleW * 0.28, row - 0.29, x - moduleW * 0.15, row - 0.09, accent, 2);
      return group(body, screen, detail, ...rollers,
        label(name, 23, C.ink, x, row + (P ? 0.50 : 0.28), moduleW - 0.3, 0.30));
    }
    function parcel(x, color, name, axisColor) {
      const boxes = [-0.52, 0, 0.52].flatMap(dx => {
        const xx = x + dx;
        const yy = product + 0.16;
        return [
          poly([[xx - 0.23, yy + 0.1], [xx, yy + 0.23], [xx + 0.23, yy + 0.1], [xx, yy - 0.02]], color, color, 0.81),
          poly([[xx - 0.23, yy + 0.1], [xx, yy - 0.02], [xx, yy - 0.24], [xx - 0.23, yy - 0.13]], color, color, 0.49),
          poly([[xx + 0.23, yy + 0.1], [xx, yy - 0.02], [xx, yy - 0.24], [xx + 0.23, yy - 0.13]], color, color, 0.33)
        ];
      });
      return group(...boxes, label(name, 24, axisColor, x, product - 0.35, moduleW - 0.15, 0.31));
    }
    function tag(x, y, s, color) {
      return group(rect(moduleW, 0.48, x, y, color, C.bg, 1, 0.1),
        label(s, 22, color, x, y + 0.015, moduleW - 0.20, 0.33));
    }
    const cap = packing ? 8 : 7;
    return {
      room,
      first: machine(-sep, packing ? 'Packing station' : 'Machine 1', C.violet, false),
      second: machine(sep, packing ? 'Checking station' : 'Machine 2', C.green, true),
      blue: parcel(-sep, blue, packing ? 'Food boxes' : 'Blue batches', C.cyan),
      orange: parcel(sep, orange, packing ? 'Clothing boxes' : 'Orange batches', C.pink),
      priceBlue: tag(-sep, limitsY, packing ? '4 coins / box' : '5 coins / batch', C.amber),
      priceOrange: tag(sep, limitsY, packing ? '3 coins / box' : '4 coins / batch', C.amber),
      capFirst: tag(-sep, P ? 0.72 : 0.27, cap + ' hours / day', C.violet),
      capSecond: tag(sep, P ? 0.72 : 0.27, cap + ' hours / day', C.green),
      timeBlue: tag(-sep, limitsY, packing ? 'Pack 2 h  ·  Check 1 h' : 'M1: 2 h  ·  M2: 1 h', C.cyan),
      timeOrange: tag(sep, limitsY, packing ? 'Pack 1 h  ·  Check 2 h' : 'M1: 1 h  ·  M2: 2 h', C.pink)
    };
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

  const p = casePicture(true);
  const m = ledger('Packing centre model', false, 4);
  await at(0); await enter(p.room);
  await at(1); await enter(p.first, p.second, p.blue, p.orange);
  await at(2); await pulse(p.first); await pulse(p.second);
  await at(3); await enter(p.capFirst); await enter(p.capSecond);
  await at(4); await enter(p.timeBlue); await pulse(p.blue);
  await at(5); await enter(p.timeOrange); await pulse(p.orange);
  await at(6); await leave(p.timeBlue, p.timeOrange); await enter(p.priceBlue); await enter(p.priceOrange);
  await at(7); await pulse(p.blue, p.orange);
  await at(8); await clear(); await enter(m.frame); await m.row(0, 'a = food boxes / day', C.cyan); await m.row(1, 'b = clothing boxes / day', C.pink);
  await at(9); await m.row(2, 'Maximize 4a + 3b', C.amber);
  await at(10); await m.row(3, 'a, b are whole numbers ≥ 0', C.green);
  await at(11); await pulse(m.get(2), m.get(3));
  await finish(11);
}
