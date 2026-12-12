// STEP 06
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

  const NWP = [[4, 1, 0], [0, 2, 5]], LCP = [[0, 0, 5], [4, 3, 0]];


  await until(S(0));
  const cw3 = P ? 4.4 : 4.2;
  const cards = [['Northwest Corner', NWP, C.cyan], ['Least Cost', LCP, GREEN], ['Vogel', LCP, GOLD]]
    .map(([t, p, c], i) => planCard(t, p, c, P ? 0 : (i - 1) * 4.5, P ? 2.8 - i * 2.85 : 0, cw3));
  await play(new M.LaggedStart(on(...cards), { lagRatio: 0.4, runTime: 1.8 }));

  await until(S(1));
  await go(note('WHICH PLAN COSTS LESS?', GOLD));

  await until(S(2));
  await go(note('BILL = TOTAL COST OF A PLAN', GOLD));

  await until(S(3));
  await go(note('CRATES × COST ON EACH ROUTE, THEN ADD', GOLD));

  await until(S(4));
  await go(pulse(cards));

  await until(S(5));
  await go(off(...live));
  const tb = SHOP_TABLE([5, 7], [4, 3, 5]);
  const NW = [[0, 0, 4], [0, 1, 1], [1, 1, 2], [1, 2, 5]];
  const LC = [[1, 1, 3], [0, 2, 5], [1, 0, 4]];
  await go(tb.build(), NW.map(([r, c, n]) => tb.put(r, c, n)), note('NORTHWEST CORNER PLAN', C.cyan));

  await until(S(6));
  await go(tb.spot(0, 0), pulse(tb.ship[0][0], tb.costs[0][0]), say('4 × 3', 'A to shop 1', GOLD));

  await until(S(7));
  await go(say('4 × 3 = 12', 'coins', GOLD));

  await until(S(8));
  await go(tb.spot(0, 1), say('1 × 5 = 5', 'A to shop 2', GOLD));

  await until(S(9));
  await go(tb.spot(1, 1), say('2 × 1 = 2', 'B to shop 2', GOLD));

  await until(S(10));
  await go(tb.spot(1, 2), say('5 × 6 = 30', 'B to shop 3', GOLD));

  await until(S(11));
  await go(tb.spotOff(), say('12 + 5 + 2 + 30', 'add the four amounts', C.ink));

  await until(S(12));
  await go(say('12 + 5 = 17'));

  await until(S(13));
  await go(say('17 + 2 = 19'));

  await until(S(14));
  await go(say('19 + 30 = 49', 'coins in total', RED));

  await until(S(15));
  await go(note('NORTHWEST CORNER: 49 COINS', RED));

  await until(S(16));
  await go(tb.spot(1, 2), pulse(tb.costs[1][2]), say('5 × 6 = 30', 'the largest part of the bill', RED));

  await until(S(17));
  await go(tb.spotOff(), NW.map(([r, c]) => tb.clear(r, c)), say(''), note('LEAST COST PLAN', GREEN));
  await go(LC.map(([r, c, n]) => tb.put(r, c, n)));

  await until(S(18));
  const turn = turnCard(RX, RY, Math.min(RW, 5.8), 3.5, '3 × 1 + 5 × 2', '+ 4 × 4 = ?');
  await go(on(...turnParts(turn), ...turn.dots));

  await countdown(turn, 19);

  await until(S(20));
  await go(off(...turnParts(turn)), tb.spot(1, 1), say('3 × 1 = 3', 'B to shop 2', GOLD));

  await until(S(21));
  await go(tb.spot(0, 2), say('5 × 2 = 10', 'A to shop 3', GOLD));

  await until(S(22));
  await go(tb.spot(1, 0), say('4 × 4 = 16', 'B to shop 1', GOLD));

  await until(S(23));
  await go(tb.spotOff(), say('3 + 10 = 13'));
  await until((S(23) + E(23)) / 2);
  await go(say('13 + 16 = 29', 'coins in total', GREEN));

  await until(S(24));
  await go(note('LEAST COST: 29 COINS', GREEN));

  await until(S(25));
  await go(off(...live));
  const bw = P ? 5.0 : 3.6, bh = P ? 1.75 : 2.25;
  const bills = [['Northwest Corner', '49 coins', RED], ['Least Cost', '29 coins', GREEN], ['Vogel', '29 coins', GREEN]]
    .map(([title, value, color], i) => badge(title, value, color, P ? 0 : (i - 1) * 4.4, P ? 3.0 - i * 2.1 : 0.6, bw, bh));
  await play(new M.LaggedStart(on(...bills), { lagRatio: 0.25, runTime: 1.25 }));

  await until(S(26));
  const saved = txt('49 − 29 = 20 coins saved', P ? 36 : 40, GREEN, 0, P ? -2.65 : -1.30, FW - 1.0, true);
  await go(on(saved));

  await until(S(27));
  await go(pulse(saved));

  await until(S(28));
  await go(pulse(saved));

  await until(S(29));
  await go(note('CRATES × COST ON EACH ROUTE, THEN ADD', GOLD));

  await until(S(30));
  await go(pulse(bills));

  await until(S(31));
  await go(note('NEXT: A SECOND EXAMPLE', C.cyan));

  await finish(31);
}
