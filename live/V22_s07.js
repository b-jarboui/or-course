// STEP 07
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  // ---- shared drawing kit for V22 (transportation table) ----
  const TEAL = '#46e2be', BLUE = '#60a5fa', GOLD = C.amber, RED = '#ff827f', SOFT = '#b4c2db', GREEN = C.green, VIOLET = C.violet;
  const EDGE = '#3a4870', DARK = '#080c18', CARD = C.card, DIM = '#56607e', MARGIN = '#0c1328';
  const ROWC = [TEAL, BLUE];
  const RT = 0.6;
  const pos = (x, y, z = 0) => [x, y, z];
  const live = new Set();
  const mid = i => (S(i) + E(i)) / 2;

  function fitW(o, w, h) {
    let k = 1;
    if (w && o.getWidth() > w) k = w / o.getWidth();
    if (h && o.getHeight() * k > h) k = h / o.getHeight();
    if (k < 1) o.scale(k);
    return o;
  }
  function txt(s, size, color, x, y, w, mono = false, bold = true, h) {
    return fitW(T(String(s), size, color, mono, bold), w, h).moveTo(pos(x, y));
  }
  function rect(w, h, x, y, color, fill, op = 1, sw = 2, r = 0.1, z = 0) {
    const o = new M.RoundedRectangle({ width: w, height: h, cornerRadius: r, color, strokeWidth: sw });
    o.setFill(fill, op);
    return o.moveTo(pos(x, y, z));
  }
  function seg(x1, y1, x2, y2, color, sw = 2, op = 1) {
    const o = new M.Line({ start: pos(x1, y1), end: pos(x2, y2), color, strokeWidth: sw });
    if (op < 1) o.setStrokeOpacity(op);
    return o;
  }
  function arrow(x1, y1, x2, y2, color, sw = 3) {
    const a = Math.atan2(y2 - y1, x2 - x1), hl = 0.22;
    return new M.VGroup(seg(x1, y1, x2, y2, color, sw),
      seg(x2, y2, x2 - hl * Math.cos(a - 0.5), y2 - hl * Math.sin(a - 0.5), color, sw),
      seg(x2, y2, x2 - hl * Math.cos(a + 0.5), y2 - hl * Math.sin(a + 0.5), color, sw));
  }
  function on(...os) { return os.flat().filter(Boolean).map(o => { live.add(o); return new M.FadeIn(o, { runTime: RT }); }); }
  function off(...os) { return os.flat().filter(o => o && live.has(o)).map(o => { live.delete(o); return new M.FadeOut(o, { runTime: RT * 0.8 }); }); }
  function swap(a, b) { return [...off(a), ...on(b)]; }
  async function go(...anims) { const a = anims.flat(Infinity).filter(Boolean); if (a.length) await play(...a); }
  function pulse(...os) { return os.flat().filter(Boolean).map(o => new M.Indicate(o, { color: GOLD, scaleFactor: 1.04, runTime: 0.8 })); }
  async function scan(list, seconds = 1.8) { const a = pulse(list); if (a.length) await play(new M.LaggedStart(a, { lagRatio: 0.3, runTime: seconds })); }
  async function finish(last) {
    await until(Math.max(S(last), E(last) - 0.75));
    await go(off(...live));
  }

  // one big equation (with a short line under it) in the free area next to / under the table
  const FOOT = P ? -4.8 : -2.52;
  let RX = P ? 0 : 4.6, RY = P ? -2.2 : 0.3, RW = P ? 7.0 : 3.9;
  let noteNow = null, sayNow = null;
  function note(s, color = C.ink) {
    const a = off(noteNow); noteNow = null;
    if (s) { noteNow = fitW(pill(s, color, P ? 22 : 21), FW - 0.7).moveTo(pos(0, FOOT)); a.push(...on(noteNow)); }
    return a;
  }
  function say(main, sub = '', color = C.ink) {
    const a = off(sayNow); sayNow = null;
    if (main) {
      const parts = [txt(main, P ? 46 : 42, color, RX, RY + (sub ? 0.36 : 0), RW, true, true, 0.8)];
      if (sub) parts.push(txt(sub, P ? 26 : 23, SOFT, RX, RY - 0.44, RW, false, false, 0.5));
      sayNow = new M.VGroup(...parts);
      a.push(...on(sayNow));
    }
    return a;
  }

  // small saved plan: title + 2 x 3 shipment grid
  function planCard(title, plan, color, x, y, w) {
    const h = w * 0.62, nc = plan[0].length;
    const parts = [rect(w, h, x, y, color, CARD, 0.95, 2.5, 0.18, -0.02), txt(title, 34, color, x, y + h / 2 - 0.36, w - 0.5, false, true, 0.5)];
    const gw = (w - 0.6) / nc, gh = (h - 0.95) / plan.length;
    plan.forEach((row, r) => row.forEach((v, c) => {
      const gx = x - (w - 0.6) / 2 + gw * (c + 0.5), gy = y + h / 2 - 0.72 - gh * (r + 0.5);
      parts.push(rect(gw - 0.1, gh - 0.1, gx, gy, EDGE, DARK, 0.95, 1.2, 0.06, -0.01));
      parts.push(txt(v, 34, v ? ROWC[r] : DIM, gx, gy, gw - 0.3, true, true, gh - 0.25));
    }));
    return new M.VGroup(...parts);
  }
  function badge(label, value, color, x, y, w, h) {
    return new M.VGroup(rect(w, h, x, y, color, CARD, 0.95, 3, 0.2, -0.02),
      txt(label, 26, SOFT, x, y + h * 0.24, w - 0.4, false, true, h * 0.3),
      txt(value, 46, color, x, y - h * 0.16, w - 0.4, true, true, h * 0.42));
  }

  // the transportation table: rows = warehouses, columns = shops, supply on the right, demand below
  function makeTable(cfg) {
    const nr = cfg.rows.length, nc = cfg.cols.length, pen = !!cfg.pen, small = nc === 2;
    let lw, cw, sw, pw, ch, hh, dh, ph, top;
    if (P) { lw = pen ? 1.0 : 1.25; cw = small ? 2.0 : (pen ? 1.4 : 1.55); sw = pen ? 0.95 : 1.1; pw = pen ? 0.95 : 0; ch = 1.45; hh = 0.6; dh = 0.62; ph = pen ? 0.58 : 0; top = 4.15; }
    else { lw = pen ? 1.5 : 1.6; cw = small ? 2.2 : (pen ? 1.7 : 1.85); sw = pen ? 1.3 : 1.5; pw = pen ? 1.2 : 0; ch = 1.3; hh = 0.6; dh = 0.62; ph = pen ? 0.58 : 0; top = 2.12; }
    const total = lw + nc * cw + sw + pw;
    const left = P ? -total / 2 : (small ? -6.0 : -6.35), right = left + total;
    const lx = left + lw / 2;
    const cx = Array.from({ length: nc }, (_, c) => left + lw + cw * (c + 0.5));
    const sx = left + lw + nc * cw + sw / 2, px = sx + sw / 2 + pw / 2;
    const hy = top - hh / 2;
    const ry = Array.from({ length: nr }, (_, r) => top - hh - ch * (r + 0.5));
    const dy = top - hh - nr * ch - dh / 2, py = dy - dh / 2 - ph / 2;
    const bottom = top - hh - nr * ch - dh - ph;
    if (P) { RX = 0; RW = 7.0; RY = (bottom + FOOT) / 2 + 0.25; }
    else { RX = (right + 6.85) / 2; RW = 6.85 - right - 0.4; RY = (ry[0] + dy) / 2; }

    const base = [];
    cfg.cols.forEach((s, c) => base.push(txt(s, P ? 21 : 24, C.ink, cx[c], hy, cw - 0.15, false, true, hh - 0.12)));
    base.push(txt(cfg.supWord || 'Supply', P ? 17 : 20, SOFT, sx, hy, sw - 0.1, false, true, hh - 0.15));
    base.push(txt(cfg.demWord || 'Demand', P ? 17 : 20, SOFT, lx, dy, lw - 0.1, false, true, dh - 0.15));
    cfg.rows.forEach((s, r) => {
      base.push(txt(cfg.rowWord, P ? 14 : 16, SOFT, lx, ry[r] + 0.3, lw - 0.12, false, false, 0.32));
      base.push(txt(s, P ? 34 : 38, ROWC[r], lx, ry[r] - 0.12, lw - 0.15, false, true, 0.7));
      base.push(rect(sw - 0.1, ch - 0.1, sx, ry[r], EDGE, MARGIN, 1, 1.5, 0.08, -0.02));
    });
    cfg.cols.forEach((_, c) => base.push(rect(cw - 0.1, dh - 0.08, cx[c], dy, EDGE, MARGIN, 1, 1.5, 0.08, -0.02)));
    if (pen) {
      base.push(txt('Penalty', P ? 15 : 18, GOLD, px, hy, pw - 0.1, false, true, hh - 0.15));
      base.push(txt('Penalty', P ? 15 : 18, GOLD, lx, py, lw - 0.1, false, true, ph - 0.12));
      cfg.rows.forEach((_, r) => base.push(rect(pw - 0.1, ch - 0.1, px, ry[r], '#5a4a1e', MARGIN, 1, 1.5, 0.08, -0.02)));
      cfg.cols.forEach((_, c) => base.push(rect(cw - 0.1, ph - 0.08, cx[c], py, '#5a4a1e', MARGIN, 1, 1.5, 0.08, -0.02)));
    }
    const baseG = new M.VGroup(...base);

    const cellBg = (r, c, closed) => rect(cw - 0.08, ch - 0.08, cx[c], ry[r], closed ? '#222a44' : EDGE, closed ? DARK : CARD, closed ? 1 : 0.95, 1.6, 0.1, -0.02);
    function costTag(r, c, dim) {
      const col = dim ? DIM : GOLD, rr = P ? 0.2 : 0.21;
      const x = cx[c] + cw / 2 - rr - 0.13, y = ry[r] + ch / 2 - rr - 0.11;
      const coin = new M.Circle({ radius: rr, color: col, strokeWidth: 2 });
      coin.setFill(DARK, 1); coin.moveTo(pos(x, y, -0.005));
      return new M.VGroup(coin, txt(cfg.cost[r][c], P ? 19 : 20, col, x, y, rr * 1.45, true, true, rr * 1.5));
    }
    const supText = (r, v, col) => txt(v, P ? 32 : 36, col, sx, ry[r], sw - 0.2, true, true, 0.62);
    const demText = (c, v, col) => txt(v, P ? 28 : 32, col, cx[c], dy, cw - 0.3, true, true, dh - 0.1);
    const shipText = (r, c, n, col = ROWC[r]) => txt(n, P ? 42 : 48, col, cx[c] - 0.12, ry[r] - 0.05, cw - 0.7, true, true, 0.62);

    const cells = cfg.rows.map((_, r) => cfg.cols.map((_, c) => cellBg(r, c, false)));
    const costs = cfg.rows.map((_, r) => cfg.cols.map((_, c) => costTag(r, c, false)));
    const ship = cfg.rows.map(() => cfg.cols.map(() => null));
    const amt = cfg.rows.map(() => cfg.cols.map(() => 0));
    const closed = cfg.rows.map(() => cfg.cols.map(() => false));
    const supT = cfg.supply.map((v, r) => supText(r, v, ROWC[r]));
    const demT = cfg.demand.map((v, c) => demText(c, v, VIOLET));
    const penT = {};
    let spotObj = null;

    const tb = {
      cx, ry, sx, dy, px, py, lx, cw, ch, hy, right, bottom, cells, costs, ship, amt,
      build(withCosts = true) { return on(baseG, ...cells.flat(), ...(withCosts ? costs.flat() : []), ...supT, ...demT); },
      showCosts(r) { return on(...costs[r]); },
      supObj: r => supT[r],
      demObj: c => demT[c],
      sup(r, v, col = ROWC[r]) { const n = supText(r, v, col); const a = swap(supT[r], n); supT[r] = n; return a; },
      dem(c, v, col = VIOLET) { const n = demText(c, v, col); const a = swap(demT[c], n); demT[c] = n; return a; },
      put(r, c, n) { const t = shipText(r, c, n); const a = ship[r][c] ? swap(ship[r][c], t) : on(t); ship[r][c] = t; amt[r][c] = n; return a; },
      clear(r, c) { const a = off(ship[r][c]); ship[r][c] = null; amt[r][c] = 0; return a; },
      zeros() {
        const a = [];
        cfg.rows.forEach((_, r) => cfg.cols.forEach((_, c) => {
          if (!amt[r][c] && !ship[r][c]) { const t = shipText(r, c, 0, DIM); ship[r][c] = t; a.push(...on(t)); }
        }));
        return a;
      },
      close(r, c) {
        if (closed[r][c]) return [];
        closed[r][c] = true;
        const a = [];
        if (!amt[r][c]) { const b = cellBg(r, c, true); a.push(...swap(cells[r][c], b)); cells[r][c] = b; }
        if (live.has(costs[r][c])) { const k = costTag(r, c, true); a.push(...swap(costs[r][c], k)); costs[r][c] = k; }
        return a;
      },
      closeRow(r) { return cfg.cols.flatMap((_, c) => tb.close(r, c)); },
      closeCol(c) { return cfg.rows.flatMap((_, r) => tb.close(r, c)); },
      spot(r, c) {
        const n = rect(cw - 0.02, ch - 0.02, cx[c], ry[r], GOLD, GOLD, 0.1, 4, 0.12, -0.01);
        if (spotObj && live.has(spotObj)) return [new M.Transform(spotObj, n, { runTime: 0.7 })];
        spotObj = n;
        return on(n);
      },
      spotOff() { const a = off(spotObj); spotObj = null; return a; },
      rowBox(r) { return rect(nc * cw + 0.06, ch + 0.06, (cx[0] + cx[nc - 1]) / 2, ry[r], GOLD, GOLD, 0.06, 4, 0.12, -0.01); },
      colBox(c) { return rect(cw + 0.06, nr * ch + 0.06, cx[c], (ry[0] + ry[nr - 1]) / 2, GOLD, GOLD, 0.06, 4, 0.12, -0.01); },
      pen(kind, i, v, col = GOLD) {
        const row = kind === 'r', x = row ? px : cx[i], y = row ? ry[i] : py;
        const t = txt(v, P ? 28 : 32, col, x, y, (row ? pw : cw) - 0.3, true, true, row ? 0.6 : ph - 0.1);
        const key = kind + i, a = penT[key] ? swap(penT[key], t) : on(t);
        penT[key] = t;
        return a;
      },
      penObj: (kind, i) => penT[kind + i],
      ring(kind, i, col = GOLD) {
        const row = kind === 'r', c = new M.Circle({ radius: P ? 0.27 : 0.29, color: col, strokeWidth: 3 });
        c.moveTo(pos(row ? px : cx[i], row ? ry[i] : py));
        return c;
      },
      // crates leave the warehouse (supply box) and travel into the cell, then become one big number
      async send(r, c, n, extra = []) {
        const s = P ? 0.15 : 0.17, g = P ? 0.19 : 0.22, col = ROWC[r];
        const crate = (x, y) => { const b = new M.Rectangle({ width: s, height: s, color: col, strokeWidth: 1 }); b.setFill(col, 0.85); b.moveTo(pos(x, y, 0.01)); return b; };
        const dx = k => (k - (n - 1) / 2) * g, y0 = ry[r] - ch / 2 + 0.2;
        const crates = Array.from({ length: n }, (_, k) => crate(sx + dx(k), y0));
        await go(crates.map(b => new M.FadeIn(b, { runTime: 0.35 })), extra);
        await play(new M.LaggedStart(crates.map((b, k) => new M.Transform(b, crate(cx[c] + dx(k), y0), { runTime: 0.8 })), { lagRatio: 0.15, runTime: 1.1 }));
        await go(crates.map(b => new M.FadeOut(b, { runTime: 0.4 })), tb.put(r, c, n));
      },
    };
    return tb;
  }
  const SHOP_TABLE = (supply, demand, pen = false) => makeTable({
    rows: ['A', 'B'], rowWord: 'Warehouse', cols: ['Shop 1', 'Shop 2', 'Shop 3'],
    supply, demand, cost: [[3, 5, 2], [4, 1, 6]], pen });
  // ---- end of kit ----

  function limitTag(label, color, x, y) {
    return new M.VGroup(rect(1.43, 0.37, x, y, color, CARD, 1, 1.5, 0.1, 0.02),
      txt(label, 17, color, x, y, 1.22, false, true, 0.27));
  }
  function coinTag(value, x, y) {
    return new M.VGroup(rect(0.52, 0.42, x, y, GOLD, DARK, 1, 2, 0.12, 0.02),
      txt(value, 22, GOLD, x, y, 0.33, true, true, 0.29));
  }
  function disc(radius, x, y, color, fill) {
    const d = new M.Circle({ radius, color, strokeWidth: 1.6 });
    d.setFill(fill, 1);
    return d.moveTo(pos(x, y));
  }
  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: C.amber, strokeWidth: 2.2 });
    bg.setFill(C.card, 0.96);
    bg.moveTo([cx, cy, 0]);
    const head = T("YOUR TURN", 30, C.amber);
    head.moveTo([cx, cy + h / 2 - 0.42, 0]);
    const line = (s, y, color = C.ink) => {
      const m = T(s, 44, color, true);
      if (m.getWidth() > w - 0.5) m.scale((w - 0.5) / m.getWidth());
      m.moveTo([cx, y, 0]);
      return m;
    };
    const a = line(line1, cy + 0.38);
    const b = line(line2, cy - 0.34);
    const r = 0.30, ry = cy - h / 2 + 0.55;
    const track = new M.Circle({ radius: r, color: C.grid, strokeWidth: 1.5 });
    track.moveTo([cx, ry, 0]);
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.055, color: C.amber, strokeWidth: 0 });
      d.setFill(C.amber, 1);
      d.moveTo([cx + r * Math.cos(ang), ry + r * Math.sin(ang), 0]);
      return d;
    });
    return { bg, head, a, b, track, dots, line, y2: cy - 0.34 };
  }

  async function countdown(card, i) {
    await until(S(i));
    const t = Math.max(0.5, E(i) - S(i) - 0.15);
    await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), { lagRatio: 1, runTime: t }));
    card.dots.forEach(d => live.delete(d));
  }

  const turnParts = card => [card.bg, card.head, card.a, card.b, card.track];

  const schoolCosts = [[4, 1], [1, 4]];
  const left = P ? -2.50 : -4.52, right = P ? 2.50 : 4.52;
  const level = P ? [2.40, -1.25] : [1.12, -1.08];
  const roomW = P ? 1.78 : 2.38, roomH = P ? 1.32 : 1.29;
  function book(x, y, color) {
    return new M.VGroup(rect(0.27, 0.39, x, y, color, color, 0.8, 1, 0.05),
      seg(x - 0.07, y + 0.12, x - 0.07, y - 0.13, DARK, 1.5));
  }
  function room(x, y, label, color, shelves) {
    const details = shelves ? [-0.27, 0, 0.27].map((dx, i) =>
      rect(0.14, 0.37 - (i % 2) * 0.08, x + dx, y + 0.02, VIOLET, VIOLET, 0.5, 1, 0.02)) :
      [-0.39, 0.39].map(dx => rect(0.47, 0.24, x + dx, y + 0.02, color, color, 0.25, 1, 0.06));
    return new M.VGroup(
      rect(roomW, roomH, x, y, color, CARD, 1, 2.2, 0.12, -0.020),
      txt(label, P ? 23 : 27, C.ink, x, y + 0.38, roomW - 0.21, false, true, 0.29),
      ...details, seg(x - 0.58, y - 0.20, x + 0.58, y - 0.20, color, 2));
  }
  const classrooms = level.map((y, i) => room(left, y, 'Classroom ' + (i + 1), ROWC[i], false));
  const reading = level.map((y, i) => room(right, y, 'Reading room ' + (i + 1), VIOLET, true));
  const school = new M.VGroup(
    rect(P ? 7.48 : 12.4, P ? 6.66 : 4.50, 0, P ? 0.12 : -0.05, EDGE, DARK, 0.48, 2, 0.20, -0.035),
    txt('SCHOOL', 21, SOFT, 0, P ? 3.12 : 1.81, 1.6));
  const routes = level.map(y => level.map(yy => seg(
    left + roomW / 2, y, right - roomW / 2, yy, SOFT, 2.5, 0.50)));
  const prices = schoolCosts.map((row, r) => row.map((value, c) => {
    const a = r === 0 ? (r === c ? 0.30 : 0.65) : (r === c ? 0.70 : 0.65);
    const start = left + roomW / 2, end = right - roomW / 2;
    return coinTag(value, start + a * (end - start), level[r] + a * (level[c] - level[r]));
  }));
  const books = level.map((y, i) => new M.VGroup(
    book(left - 0.19, y - 0.55, ROWC[i]), book(left + 0.19, y - 0.55, ROWC[i])));
  const supply = level.map((y, i) => limitTag('2 books', ROWC[i], left, y - 0.98));
  const demand = level.map(y => limitTag('needs 2', VIOLET, right, y - 0.91));
  const hy = P ? -2.62 : -1.62;
  const helper = new M.VGroup(
    disc(0.15, -0.25, hy + 0.33, SOFT, SOFT),
    seg(-0.25, hy + 0.18, -0.25, hy - 0.17, TEAL, 6),
    seg(-0.25, hy - 0.15, -0.43, hy - 0.43, TEAL, 4),
    seg(-0.25, hy - 0.15, -0.07, hy - 0.43, TEAL, 4),
    seg(-0.22, hy + 0.13, 0.12, hy + 0.03, TEAL, 4),
    book(0.22, hy + 0.06, GOLD));
  const bookTable = (pen = false) => makeTable({
    rows: ['1', '2'], rowWord: 'Classroom', cols: ['Room 1', 'Room 2'],
    supply: [2, 2], demand: [2, 2], cost: schoolCosts, supWord: 'Books', demWord: 'Needs', pen
  });

  await until(S(0));
  await go(on(...classrooms, ...reading));

  await until(S(1));
  await go(on(school));

  await until(S(2));
  await go(on(...books));

  await until(S(3));
  await go(on(helper));

  await until(S(4));
  await play(new M.LaggedStart(routes.flat().map(route => {
    live.add(route);
    return new M.Create(route, { runTime: 0.6 });
  }), { lagRatio: 0.26, runTime: 1.4 }));

  await until(S(5));
  await go(pulse(...books, ...reading));

  await until(S(6));
  await play(new M.LaggedStart(on(...supply), { lagRatio: 0.6, runTime: 0.9 }));

  await until(S(7));
  await play(new M.LaggedStart(on(...demand), { lagRatio: 0.6, runTime: 0.9 }));

  await until(S(8));
  await go(note('2 + 2 = 4 ON EACH SIDE', GREEN), pulse(supply, demand));

  await until(S(9));
  await go(pulse(...supply, ...demand));

  await until(S(10));
  await go(pulse(...routes.flat()));

  await until(S(11));
  await go(note('PRICE PER BOOK', GOLD), pulse(helper));

  await until(S(12));
  await go(pulse(...routes.flat()));

  await until(S(13));
  await go(pulse(routes[0][0], routes[1][1]));

  await until(S(14));
  await go(on(prices[0][0]));

  await until(S(15));
  await go(on(prices[1][1]));

  await until(S(16));
  await go(on(prices[0][1], prices[1][0]));

  await until(S(17));
  await go(pulse(supply));

  await until(S(18));
  await go(pulse(demand));

  await until(S(19));
  await go(note('GOAL: THE LOWEST TOTAL COST', GOLD));

  await until(S(20));
  await go(off(...live));
  let tb = bookTable();
  await go(tb.build(false));

  await until(S(21));
  const row = tb.rowBox(0), col = tb.colBox(0);
  await go(on(row), say('Rows', 'classrooms', TEAL));
  await until((S(21) + E(21)) / 2);
  await go(swap(row, col), say('Columns', 'reading rooms', VIOLET));

  await until(S(22));
  await go(off(col), pulse(tb.cells.flat()), say('2 × 2 = 4', 'four cells'));

  await until(S(23));
  await go(tb.spot(0, 0), say('One cell', 'one route', GOLD));

  await until(S(24));
  await go(tb.spotOff(), pulse(tb.supObj(0), tb.supObj(1), tb.demObj(0), tb.demObj(1)), say('2 books each', 'supply and demand'));

  await until(S(25));
  await go(say('Gold numbers', 'coins per book', GOLD));

  await until(S(26));
  await go(on(tb.costs[0][0]), say('4 coins', 'classroom 1 → room 1', GOLD));

  await until(S(27));
  await go(on(tb.costs[1][1]), say('4 coins', 'classroom 2 → room 2', GOLD));

  await until(S(28));
  await go(on(tb.costs[0][1], tb.costs[1][0]), say('1 coin', 'the two crossing routes', GOLD));

  await until(S(29));
  await go(pulse(tb.costs[0][1], tb.costs[1][0]));

  await until(S(30));
  await go(pulse(tb.costs.flat()), say('4, 1  /  1, 4', 'row 1 and row 2', GOLD));

  await until(S(31));
  await go(pulse(tb.costs[0][1], tb.costs[1][0]));

  await until(S(32));
  await go(say(''), note('THREE METHODS', C.cyan));

  await until(S(33));
  await go(tb.spot(0, 0), note('NORTHWEST CORNER', C.cyan));

  await until(S(34));
  await tb.send(0, 0, 2, [say('min(2, 2) = 2', 'send two books', TEAL)]);

  await until(S(35));
  await go(tb.sup(0, 0), tb.dem(0, 0), tb.closeRow(0), tb.closeCol(0), tb.spot(1, 1), say('Move to room 2', 'classroom 2 · room 2'));

  await until(S(36));
  await tb.send(1, 1, 2, [say('Send 2', 'on the last open route', BLUE)]);

  await until(S(37));
  await go(tb.sup(1, 0), tb.dem(1, 0), tb.spotOff(), pulse(tb.costs[0][0], tb.costs[1][1]), say('2 books on each', 'both four-coin routes', GOLD));

  await until(S(38));
  const turn = turnCard(RX, RY, Math.min(RW, 5.8), 3.5, '2 × 4 + 2 × 4', 'How many coins?');
  await go(say(''), on(...turnParts(turn), ...turn.dots));

  await countdown(turn, 39);

  await until(S(40));
  await go(off(...turnParts(turn)), say('2 × 4 = 8', 'on each route'));

  await until(S(41));
  await go(say('8 + 8 = 16', 'coins', RED));

  await until(S(42));
  await go(off(...live));
  tb = bookTable();
  await go(tb.build(), note('LEAST COST', GREEN));
  await go(pulse(tb.costs[0][1], tb.costs[1][0]));

  await until(S(43));
  await go(tb.put(0, 1, 2), tb.put(1, 0, 2), say('2 books each', 'both one-coin routes', GREEN));

  await until(S(44));
  await go(say('2 × 1 = 2', 'on each route'));
  await until((S(44) + E(44)) / 2);
  await go(say('2 + 2 = 4', 'coins', GREEN));

  await until(S(45));
  await go(off(...live));
  tb = bookTable(true);
  await go(tb.build(), note('VOGEL', GOLD), say('4 and 1', 'in every row and column', GOLD));

  await until(S(46));
  await go(tb.pen('r', 0, 3), tb.pen('r', 1, 3), tb.pen('c', 0, 3), tb.pen('c', 1, 3), say('4 − 1 = 3', 'all four penalties tie', GOLD));

  await until(S(47));
  await go(tb.put(0, 1, 2), say('A one-coin route', 'then fill the other', GOLD));
  await until((S(47) + E(47)) / 2);
  await go(tb.put(1, 0, 2));

  await until(S(48));
  await go(say('2 + 2 = 4', 'coins with Vogel', GREEN));

  await until(S(49));
  await go(off(...live));
  const bw = P ? 6.0 : 5.4, bh = P ? 2.2 : 2.25;
  const pair = [badge('Northwest Corner', '16 coins', RED, P ? 0 : -3.0, P ? 1.9 : 0.4, bw, bh),
    badge('Least Cost and Vogel', '4 coins', GREEN, P ? 0 : 3.0, P ? -1.0 : 0.4, bw, bh)];
  await go(on(...pair));

  await until(S(50));
  await go(note('BEST OF THESE THREE PLANS', GOLD), pulse(pair[1]));

  await until(S(51));
  await go(note('GOOD STARTING PLANS', GOLD));

  await until(S(52));
  await go(note('LATER: CHECK FOR A CHEAPER PLAN', C.cyan));

  await until(S(53));
  await go(pulse(pair));

  await until(S(54));
  const recap = (title, line, color) => new M.VGroup(
    rect(P ? 7.2 : 9.0, P ? 4.4 : 3.4, 0, P ? 0.6 : 0, color, CARD, 0.95, 3, 0.22, -0.02),
    txt(title, P ? 44 : 52, color, 0, P ? 1.15 : 0.55, P ? 6.6 : 8.4),
    txt(line, P ? 28 : 32, SOFT, 0, P ? 0.03 : -0.47, P ? 6.6 : 8.4, false, false));
  await go(off(...live));
  const c1 = recap('Northwest Corner', 'Top-left first · ignores costs', C.cyan);
  await go(on(c1));

  await until(S(55));
  const c2 = recap('Least Cost', 'Fill the cheapest open route', GREEN);
  await go(swap(c1, c2));

  await until(S(56));
  const c3 = recap('Vogel', 'Largest penalty first', GOLD);
  await go(swap(c2, c3));

  await until(S(57));
  const examples = [badge('Crates', '49 vs 29 coins', GREEN, P ? 0 : -3.0, P ? 1.9 : 0.4, bw, bh),
    badge('Books', '16 vs 4 coins', GREEN, P ? 0 : 3.0, P ? -1.0 : 0.4, bw, bh)];
  await go(off(c3), on(...examples), note('NORTHWEST CORNER VS LEAST COST AND VOGEL', GOLD));

  await until(S(58));
  await go(note('CHECK ROWS AND COLUMNS, THEN USE THE ROUTE COSTS', GOLD));

  await until(S(59));
  const ax = 0, ay = P ? 0.8 : 0.15, aw = P ? 6.6 : 7.6, ah = P ? 4.4 : 3.9;
  const appParts = [rect(aw, ah, ax, ay, C.cyan, CARD, 0.97, 3, 0.2, -0.02),
    rect(aw, 0.5, ax, ay + ah / 2 - 0.25, C.cyan, '#16304a', 1, 0, 0.12, -0.015),
    txt('Shipping plan app', 24, C.ink, ax, ay + ah / 2 - 0.25, aw - 1.6)];
  [RED, GOLD, GREEN].forEach((c, i) => { const d = new M.Circle({ radius: 0.08, color: c, strokeWidth: 0 }); d.setFill(c, 1); d.moveTo(pos(ax - aw / 2 + 0.3 + i * 0.26, ay + ah / 2 - 0.25, 0)); appParts.push(d); });
  const gw = (aw - 1.2) / 2, gh = (ah - 1.6) / 2;
  [[0, 2], [2, 0]].forEach((row, r) => row.forEach((v, c) => {
    const gx = ax - (aw - 1.2) / 2 + gw * (c + 0.5), gy = ay + ah / 2 - 0.95 - gh * (r + 0.5);
    appParts.push(rect(gw - 0.12, gh - 0.12, gx, gy, EDGE, DARK, 0.95, 1.4, 0.08, -0.01));
    appParts.push(txt(v, 34, v ? ROWC[r] : DIM, gx, gy, gw - 0.4, true, true, gh - 0.3));
  }));
  appParts.push(txt('Total: 4 coins', 26, GREEN, ax, ay - ah / 2 + 0.35, aw - 1, true));
  await go(off(...live), on(new M.VGroup(...appParts)), note('LINK IN THE DESCRIPTION', C.cyan));

  await finish(59);
}
