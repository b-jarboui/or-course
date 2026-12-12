// STEP 03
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


  const tb = SHOP_TABLE([5, 7], [4, 3, 5]);
  const NW = [[0, 0, 4], [0, 1, 1], [1, 1, 2], [1, 2, 5]];

  // ---- reset: the northwest crates go back home ----

  await until(S(0));
  await go(tb.build(), NW.map(([r, c, n]) => tb.put(r, c, n)));
  await go(NW.map(([r, c]) => tb.clear(r, c)), note('ALL 12 CRATES BACK IN THE WAREHOUSES', SOFT));

  await until(S(1));
  await go(pulse(tb.supObj(0), tb.supObj(1)));

  await until(S(2));
  await go(note('SAME SUPPLY, DEMAND AND COSTS', SOFT));

  await until(S(3));
  await go(note('METHOD 2: LEAST COST', GREEN));

  await until(S(4));
  await go(say('Cheapest open cell', 'not the top-left cell', GOLD));

  await until(S(5));
  await go(pulse(tb.supObj(1), tb.demObj(1)));

  await until(S(6));
  await go(say(''));
  await scan(tb.costs.flat(), 2.0);

  await until(S(7));
  await go(tb.spot(1, 1), pulse(tb.costs[1][1]), say('B2 = 1 coin', 'per crate', GOLD));

  await until(S(8));
  await go(pulse(tb.supObj(1), tb.demObj(1)), say('Have 7, need 3', 'warehouse B · shop 2'));

  await until(S(9));
  await tb.send(1, 1, 3, [say('min(7, 3) = 3', 'min = the smaller number', BLUE)]);

  await until(S(10));
  await go(pulse(tb.costs[1][1]), say('1 coin per crate', 'on B2', GOLD));

  await until(S(11));
  await go(tb.sup(1, 4), say('7 − 3 = 4', 'crates left at B', BLUE));

  await until(S(12));
  await go(tb.dem(1, 0), say('3 − 3 = 0', 'shop 2 needs 0 more', VIOLET));

  await until(S(13));
  await go(tb.closeCol(1), note('COLUMN 2 IS CLOSED', SOFT));

  await until(S(14));
  await go(tb.spotOff(), say(''), note('LOOK AGAIN AT THE OPEN CELLS', GOLD));

  await until(S(15));
  await scan([tb.costs[0][0], tb.costs[0][2], tb.costs[1][0], tb.costs[1][2]], 1.3);

  await until(S(16));
  await go(tb.spot(0, 2), say('A3 = 2 coins', 'lowest open cost', GOLD));

  await until(S(17));
  await go(pulse(tb.supObj(0), tb.demObj(2)), say('Have 5, need 5', 'warehouse A · shop 3'));

  await until(S(18));
  await tb.send(0, 2, 5, [say('min(5, 5) = 5', 'send all five', TEAL)]);

  await until(S(19));
  await go(tb.sup(0, 0), say('5 − 5 = 0', 'warehouse A is empty', TEAL));

  await until(S(20));
  await go(tb.dem(2, 0), say('5 − 5 = 0', 'shop 3 is full', VIOLET));

  await until(S(21));
  await go(tb.closeRow(0), tb.closeCol(2), note('ROW A AND COLUMN 3 ARE CLOSED', SOFT));

  await until(S(22));
  await go(tb.spot(1, 0), say(''), note('ONLY B1 IS STILL OPEN', GOLD));

  await until(S(23));
  await go(pulse(tb.supObj(1), tb.demObj(0)), say('Have 4, need 4', 'warehouse B · shop 1'));

  await until(S(24));
  await tb.send(1, 0, 4, [say('min(4, 4) = 4', 'send all four', BLUE)]);

  await until(S(25));
  await go(tb.sup(1, 0), tb.dem(0, 0), tb.spotOff(), say('4 − 4 = 0', 'B is empty, shop 1 is full', BLUE));

  await until(S(26));
  await go(tb.zeros(), say(''), note('THE LEAST COST PLAN', GREEN));
  await go(pulse(tb.ship[1][1]));

  await until(S(27));
  await go(pulse(tb.ship[0][2], tb.ship[1][0]));

  await until(S(28));
  await go(tb.sup(0, 5, GREEN), tb.sup(1, 7, GREEN), say('3 + 4 = 7', 'A sends 5, B sends 7', GREEN));

  await until(S(29));
  await go(tb.dem(0, 4, GREEN), tb.dem(1, 3, GREEN), tb.dem(2, 5, GREEN), say('4, 3 and 5', 'each shop gets what it needs', GREEN));

  await until(S(30));
  await go(say('Feasible plan', 'it follows every rule', GREEN), note(''));

  await until(S(31));
  await go(say(''), note('THE LEAST COST RULE', GREEN));

  await until(S(32));
  await go(say('Cheapest open cell', 'send as much as possible', GOLD));

  await until(S(33));
  await go(pulse(tb.supObj(1), tb.demObj(0)));

  await until(S(34));
  await go(pulse(tb.cells[0][1], tb.cells[1][2]));

  await until(S(35));
  await go(pulse(tb.costs[1][1]));

  await until(S(36));
  const { cx, ry, cw, ch } = tb;
  const hx = cw / 2 - 0.2, hy = ch / 2 - 0.2;
  const cross = new M.VGroup(
    seg(cx[1] - hx, ry[1] + hy, cx[1] + hx, ry[1] - hy, RED, 5),
    seg(cx[1] - hx, ry[1] - hy, cx[1] + hx, ry[1] + hy, RED, 5));
  await go(on(cross), pulse(tb.demObj(1)), say('Skip B2', 'shop 2 is already full', RED), note('B2 IS CLOSED', RED));

  await until(S(37));
  await go(off(cross), pulse(tb.ship[1][1], tb.ship[0][2], tb.ship[1][0]));

  await until(S(38));
  await go(off(...live));
  const card = planCard('Least Cost', [[0, 0, 5], [4, 3, 0]], GREEN, 0, P ? 0.3 : 0, P ? 6.4 : 6.2);
  await go(on(card));

  await finish(38);
}
