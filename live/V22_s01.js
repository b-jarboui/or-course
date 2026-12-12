// STEP 01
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

  // ---- the map: two warehouses (left), three shops (right), six routes ----
  const k = P ? 0.78 : 1;
  const WX = P ? -2.3 : -4.3, SHX = P ? 2.05 : 3.2;
  const WY = P ? [2.6, -1.0] : [1.15, -1.25];
  const SY = P ? [3.2, 0.8, -1.6] : [1.55, 0.15, -1.25];
  const SUP = [5, 7], DEM = [4, 3, 5];
  function warehouse(x, y, col, name) {
    const body = rect(1.5 * k, 0.9 * k, x, y, col, col, 0.2, 2.5, 0.06);
    const roof = new M.Polygon({ vertices: [pos(x - 0.86 * k, y + 0.45 * k), pos(x + 0.86 * k, y + 0.45 * k), pos(x, y + 0.92 * k)], color: col, strokeWidth: 2.5 });
    roof.setFill(col, 0.45);
    return new M.VGroup(body, roof, txt(name, P ? 30 : 36, C.ink, x, y - 0.02, 0.8 * k, false, true, 0.7 * k));
  }
  function shop(x, y) {
    return new M.VGroup(
      rect(1.2 * k, 0.72 * k, x, y, SOFT, CARD, 1, 2, 0.06),
      rect(1.36 * k, 0.24 * k, x, y + 0.44 * k, RED, RED, 0.75, 0, 0.05),
      rect(0.3 * k, 0.42 * k, x, y - 0.15 * k, SOFT, DARK, 1, 1.5, 0.03));
  }
  const houses = [warehouse(WX, WY[0], TEAL, 'A'), warehouse(WX, WY[1], BLUE, 'B')];
  const shops = SY.map(y => shop(SHX, y));
  const shopNames = SY.map((y, j) => P ? txt(`Shop ${j + 1}`, 20, C.ink, SHX, y - 0.62, 1.6) : txt(`Shop ${j + 1}`, 24, C.ink, SHX + 1.55, y + 0.2, 1.6));
  const needs = SY.map((y, j) => limitTag('needs ' + DEM[j], VIOLET, P ? SHX : SHX + 1.65, P ? y - 1.00 : y - 0.30));
  const routes = [];
  WY.forEach(wy => SY.forEach(sy => routes.push(seg(WX + 0.78 * k, wy, SHX - 0.66 * k, sy, SOFT, 2.5, 0.55))));
  const crates = WY.map((wy, i) => Array.from({ length: SUP[i] }, (_, n) => {
    const s = 0.2 * k, g = 0.27 * k, b = new M.Rectangle({ width: s, height: s, color: ROWC[i], strokeWidth: 1 });
    b.setFill(ROWC[i], 0.85);
    return b.moveTo(pos(WX + (n - (SUP[i] - 1) / 2) * g, wy - 0.45 * k - 0.22 * k));
  }));
  const counts = WY.map((wy, i) => limitTag(SUP[i] + ' crates', ROWC[i], WX, wy - 1.00));

  const tx = P ? -0.15 : -0.35, ty = P ? -2.75 : -1.72;
  const truck = new M.VGroup(
    rect(1.05, 0.61, tx - 0.28, ty + 0.11, TEAL, MARGIN, 1),
    rect(0.46, 0.43, tx + 0.48, ty + 0.01, BLUE, BLUE, 1),
    rect(0.20, 0.16, tx + 0.53, ty + 0.075, SOFT, MARGIN, 1),
    disc(0.13, tx - 0.55, ty - 0.20, SOFT, DARK),
    disc(0.13, tx + 0.48, ty - 0.20, SOFT, DARK),
    rect(0.28, 0.28, tx - 0.31, ty + 0.10, GOLD, GOLD, 0.55, 1)
  );
  const prices = [[3, 5, 2], [4, 1, 6]].map((row, r) => row.map((v, c) => {
    const a = r === 0 ? 0.40 : 0.73;
    const x1 = WX + 0.78 * k, x2 = SHX - 0.66 * k;
    return coinTag(v, x1 + a * (x2 - x1), WY[r] + a * (SY[c] - WY[r]));
  }));

  await until(S(0));
  await go(on(...houses, ...shops, ...shopNames));

  await until(S(1));
  await go(pulse(...houses, ...shops));

  await until(S(2));
  await go(pulse(...houses));

  await until(S(3));
  await go(pulse(...shops));

  await until(S(4));
  await go(on(truck));

  await until(S(5));
  await go(pulse(...shops));

  await until(S(6));
  await play(new M.LaggedStart(routes.map(route => {
    live.add(route);
    return new M.Create(route, { runTime: 0.6 });
  }), { lagRatio: 0.18, runTime: 1.4 }));

  await until(S(7));
  await go(pulse(...routes));

  await until(S(8));
  await go(on(...crates[0], counts[0]));

  await until(S(9));
  await go(on(...crates[1], counts[1]));

  await until(S(10));
  await go(on(needs[0]));

  await until(S(11));
  await play(new M.LaggedStart(on(needs[1], needs[2]), { lagRatio: 0.55, runTime: 0.9 }));

  await until(S(12));
  await go(pulse(...counts, ...needs));

  await until(S(13));
  await go(note('5 + 7 = 12 crates', TEAL), pulse(counts));

  await until(S(14));
  await go(note('4 + 3 + 5 = 12 crates', VIOLET), pulse(needs));

  await until(S(15));
  await go(note('SUPPLY 12  =  DEMAND 12', GREEN));

  await until(S(16));
  await go(pulse(...counts, ...needs));

  await until(S(17));
  await go(note('COINS PER CRATE', GOLD), pulse(truck));

  await until(S(18));
  await go(pulse(truck));

  await until(S(19));
  await go(pulse(...routes.slice(0, 3)));

  await until(S(20));
  await play(new M.LaggedStart(on(prices[0][0], prices[0][1]), { lagRatio: 0.6, runTime: 0.9 }));

  await until(S(21));
  await go(on(prices[0][2]));

  await until(S(22));
  await go(pulse(...routes.slice(3)));

  await until(S(23));
  await play(new M.LaggedStart(on(prices[1][0], prices[1][1]), { lagRatio: 0.6, runTime: 0.9 }));

  await until(S(24));
  await go(on(prices[1][2]));

  await until(S(25));
  await go(pulse(prices[1][1], prices[1][2]));

  await until(S(26));
  await go(pulse(counts));

  await until(S(27));
  await go(pulse(needs));

  await until(S(28));
  await go(note('GOAL: A LOW TOTAL COST', GOLD));

  await until(S(29));
  await go(off(...live));
  const tb = SHOP_TABLE(SUP, DEM);
  await go(tb.build(false));

  await until(S(30));
  const rowB = tb.rowBox(0), colB = tb.colBox(0);
  await go(on(rowB), note('ROW = WAREHOUSE', TEAL));
  await until((S(30) + E(30)) / 2);
  await go(swap(rowB, colB), note('COLUMN = SHOP', VIOLET));

  await until(S(31));
  await go(off(colB), tb.spot(1, 1), note('CELL = ONE ROUTE', GOLD));

  await until(S(32));
  await go(tb.spot(0, 0), note('A1 = WAREHOUSE A TO SHOP 1', GOLD));

  await until(S(33));
  await go(tb.spotOff(), on(tb.costs[0][0]), note('SMALL GOLD NUMBER', GOLD));

  await until(S(34));
  await go(pulse(tb.costs[0][0]), note('COST TO SEND ONE CRATE', GOLD));

  await until(S(35));
  await play(new M.LaggedStart(on(tb.costs[0][1], tb.costs[0][2]), { lagRatio: 0.6, runTime: 0.9 }));

  await until(S(36));
  await play(new M.LaggedStart(tb.showCosts(1), { lagRatio: 0.4, runTime: 1.3 }));

  await until(S(37));
  await go(pulse(...tb.costs.flat()));

  await until(S(38));
  await go(tb.spot(1, 1), pulse(tb.costs[1][1]), say('B2 = 1 coin', 'per crate', GOLD));

  await until(S(39));
  await go(pulse(...tb.costs.flat()));

  await until(S(40));
  await go(tb.spotOff(), say(''), note(''));

  await until(S(41));
  await go(note('METHOD 1: NORTHWEST CORNER', C.cyan));

  await until(S(42));
  const r0 = P ? 0.95 : 0.85, cX = RX + (P ? 0 : 0.2), cY = RY - (P ? 0.1 : 0.15);
  const ring = new M.Circle({ radius: r0, color: SOFT, strokeWidth: 2 });
  ring.setFill(CARD, 0.9); ring.moveTo(pos(cX, cY, -0.01));
  const compass = new M.VGroup(ring,
    arrow(cX, cY, cX, cY + r0 - 0.08, GOLD, 4), arrow(cX, cY, cX - r0 + 0.08, cY, C.cyan, 4),
    txt('N = top', 24, GOLD, cX, cY + r0 + 0.3, 2.4),
    txt('W = left', 22, C.cyan, cX - r0 * 0.45, cY - 0.32, 1.1));
  await go(on(compass));

  await until(S(43));
  await go(off(compass), tb.spot(0, 0), note('START TOP-LEFT: CELL A1', GOLD));

  await until(S(44));
  await go(pulse(tb.supObj(0), tb.demObj(0)), say('Have 5, need 4', 'warehouse A · shop 1'));

  await until(S(45));
  await go(pulse(tb.supObj(0), tb.demObj(0)));

  await until(S(46));
  await tb.send(0, 0, 4, [say('min(5, 4) = 4', 'min = the smaller number', TEAL)]);

  await until(S(47));
  await go(pulse(tb.demObj(0)));

  await until(S(48));
  await go(pulse(tb.ship[0][0]));

  await until(S(49));
  await go(tb.sup(0, 1), say('5 − 4 = 1', 'crate left at A', TEAL));

  await until(S(50));
  await go(tb.dem(0, 0), say('4 − 4 = 0', 'shop 1 needs 0 more', VIOLET));

  await until(S(51));
  await go(tb.closeCol(0), tb.spotOff(), say('Shop 1 is done', 'close its column', SOFT));

  await until(S(52));
  await go(pulse(tb.supObj(0), tb.demObj(0), ...tb.costs[0]));

  await until(S(53));
  await go(pulse(tb.ship[0][0]));

  await until(S(54));
  await go(note('NEXT: THE NEXT OPEN CELL', C.cyan));

  await finish(54);
}
