// STEP 05
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;
  const LAST = 43;
  // ---- shared helpers (same in every step of V23) ----
  const BLUE = '#60a5fa', GOLD = '#fcd78a', TEAL = '#2dd4bf', PURP = '#a78bfa', ORANGE = '#fb923c',
    GREEN = '#86efac', RED = '#f87171', PANEL = '#111a30', EDGE = '#415173', MUTED = '#b4c2db', LOOP = '#fbbf24';
  const pos = (x, y, z = 0) => [x, y, z];
  const group = (...o) => new M.VGroup(...o);
  const live = new Set();

  function box(w, h, x, y, fill, { color = fill, strokeWidth = 0, opacity = 1, radius = 0.12, z = 0 } = {}) {
    const s = new M.RoundedRectangle({ width: w, height: h, cornerRadius: radius, color, strokeWidth });
    s.setFill(fill, opacity);
    return s.moveTo(pos(x, y, z));
  }
  function rect(w, h, x, y, fill, opacity, color, strokeWidth, z = 0) {
    const s = new M.Rectangle({ width: w, height: h, color, strokeWidth });
    s.setFill(fill, opacity);
    return s.moveTo(pos(x, y, z));
  }
  function circle(r, x, y, fill, opacity = 1, color = fill, strokeWidth = 0, z = 0) {
    const s = new M.Circle({ radius: r, color, strokeWidth });
    s.setFill(fill, opacity);
    return s.moveTo(pos(x, y, z));
  }
  function line(x1, y1, x2, y2, color, strokeWidth = 2, opacity = 1, z = 0) {
    const s = new M.Line({ start: pos(x1, y1, z), end: pos(x2, y2, z), color, strokeWidth });
    s.setStrokeOpacity(opacity);
    return s;
  }
  function fit(o, w, h) {
    let k = 1;
    if (w && o.getWidth() > w) k = w / o.getWidth();
    if (h && o.getHeight() * k > h) k = h / o.getHeight();
    if (k < 1) o.scale(k);
    return o;
  }
  function text(v, size, color, x, y, w, h, mono = true) { return fit(T(String(v), size, color, mono, true), w, h).moveTo(pos(x, y)); }
  function word(v, size, color, x, y, w, h) { return text(v, size, color, x, y, w, h, false); }
  function glow(x, y, color = LOOP, r = 0.11) {
    const halo = new M.Dot({ point: pos(x, y), radius: r * 2.3, color });
    halo.setFill(color, 0.22);
    halo.setStrokeOpacity(0);
    return group(halo, new M.Dot({ point: pos(x, y), radius: r, color }));
  }

  function dur(i, s) {
    const end = i < LAST ? Math.min(E(i), S(i + 1)) : E(i);
    return Math.min(s, Math.max(0.2, (end - S(i)) * 0.85));
  }
  function appear(...objects) { return objects.filter(Boolean).map(o => { live.add(o); return new M.FadeIn(o); }); }
  function remove(...objects) { return objects.flatMap(o => (o && live.delete(o)) ? [new M.FadeOut(o)] : []); }
  function draw(o) { live.add(o); return new M.Create(o); }
  async function run(animations, seconds, lagRatio = 0) {
    if (!animations.length) return;
    const outgoing = animations.filter(a => a instanceof M.FadeOut);
    const incoming = animations.filter(a => !(a instanceof M.FadeOut));
    if (outgoing.length && incoming.length) {
      await play(new M.LaggedStart(outgoing, { runTime: seconds * 0.30, lagRatio: 0 }));
      await play(new M.LaggedStart(incoming, { runTime: seconds * 0.70, lagRatio }));
    } else {
      await play(new M.LaggedStart(animations, { runTime: seconds, lagRatio }));
    }
  }

  // one short note at the foot of the stage
  const FOOT = P ? -5.25 : -2.55;
  let note = null;
  async function annotate(value, color, seconds, animations = [], lagRatio = 0) {
    await run(remove(note), seconds * 0.23);
    note = value ? fit(pill(value, color, P ? 25 : 23), FW - 0.65).moveTo(pos(0, FOOT)) : null;
    await run(note ? [...animations, ...appear(note)] : animations, seconds * 0.77, lagRatio);
  }
  async function finish() {
    const fade = Math.min(0.75, Math.max(0.04, (E(LAST) - S(LAST)) * 0.22));
    await until(Math.max(S(LAST), E(LAST) - fade));
    await run(remove(...live), fade);
    await until(E(LAST));
  }

  // calculation column (right of the table on a laptop, under it on a phone)
  const PX = P ? 0 : 4.0, PTOP = P ? -0.96 : 1.95, PW = P ? 7.3 : 5.4, LH = P ? 0.58 : 0.56;
  const rowY = k => PTOP - 0.3 - k * LH;
  const BILL = P ? [0, -4.60] : [4.0, -1.75];
  const CARD = P ? [0, -1.4] : [4.0, 0.9];
  const prows = [];
  function prow(k, value, color = C.ink) {
    const t = text(value, P ? 30 : 28, color, PX, rowY(k), PW - 0.3, 0.5);
    prows.push(t);
    return appear(t);
  }
  function badge(value, color, x, y, size = P ? 26 : 24, w = PW) { return fit(pill(value, color, size), w).moveTo(pos(x, y)); }
  function prowBadge(k, value, color) { const b = badge(value, color, PX, rowY(k)); prows.push(b); return appear(b); }
  const clearRows = () => remove(...prows.splice(0));
  let bill = null;
  function setBill(v) {
    const a = remove(bill);
    bill = badge(`Bill: ${v} coins`, LOOP, BILL[0], BILL[1], P ? 22 : 20);
    return [...a, ...appear(bill)];
  }
  let cardNow = null;
  function card(value, color, where = CARD, size = P ? 26 : 25, w = PW) {
    const a = remove(cardNow);
    cardNow = badge(value, color, where[0], where[1], size, w);
    return [...a, ...appear(cardNow)];
  }
  function clearAll() {
    const a = remove(...[...live].filter(o => o !== note));
    bill = null; cardNow = null; prows.length = 0;
    return a;
  }

  // the transportation table: rows = sources, columns = destinations
  const G3 = P ? { cx: 0, top: 4.55, lw: 1.0, cw: 1.75, sw: 1.0, hh: 0.82, ch: 1.83, disc: 0.36 }
    : { cx: -2.95, top: 2.17, lw: 1.35, cw: 1.55, sw: 1.25, hh: 0.65, ch: 1.35, disc: 0.32 };
  const G2 = P ? { cx: 0, top: 4.55, lw: 1.1, cw: 2.4, sw: 1.1, hh: 0.82, ch: 1.83, disc: 0.36 }
    : { cx: -3.0, top: 2.17, lw: 1.35, cw: 1.9, sw: 1.25, hh: 0.65, ch: 1.35, disc: 0.32 };
  function makeTable(o) {
    const g = o.geo, nr = o.supply.length, nc = o.demand.length;
    const W = g.lw + nc * g.cw + g.sw, x0 = g.cx - W / 2;
    const X = c => x0 + g.lw + (c + 0.5) * g.cw;
    const Y = r => g.top - g.hh - (r + 0.5) * g.ch;
    const labX = x0 + g.lw / 2, supX = x0 + g.lw + nc * g.cw + g.sw / 2;
    const headY = g.top - g.hh / 2, demY = g.top - g.hh - nr * g.ch - g.hh / 2;
    const big = P ? 40 : 36, small = P ? 21 : 19;
    const parts = [];
    for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) parts.push(rect(g.cw, g.ch, X(c), Y(r), PANEL, 0.92, EDGE, 1.6, -0.02));
    parts.push(rect(g.sw, nr * g.ch, supX, g.top - g.hh - nr * g.ch / 2, C.bg, 0, EDGE, 1.2, -0.02));
    parts.push(rect(nc * g.cw, g.hh, x0 + g.lw + nc * g.cw / 2, demY, C.bg, 0, EDGE, 1.2, -0.02));
    for (let r = 0; r < nr; r++) {
      parts.push(word(o.rowName, small, MUTED, labX, Y(r) + g.ch * 0.24, g.lw - 0.12, 0.36));
      parts.push(text(o.rows[r], big, o.rowColors[r], labX, Y(r) - g.ch * 0.12, g.lw - 0.2, 0.6));
    }
    for (let c = 0; c < nc; c++) parts.push(word(`${o.colName} ${c + 1}`, P ? 24 : 22, C.ink, X(c), headY, g.cw - 0.15, g.hh - 0.18));
    parts.push(word('Has', P ? 22 : 20, GREEN, supX, headY, g.sw - 0.12, g.hh - 0.18));
    parts.push(word('Needs', P ? 22 : 20, GREEN, labX, demY, g.lw - 0.12, g.hh - 0.18));
    const frame = group(...parts);
    const sup = o.supply.map((v, r) => text(v, big - 4, C.ink, supX, Y(r), g.sw - 0.3, 0.6));
    const dem = o.demand.map((v, c) => text(v, big - 4, C.ink, X(c), demY, g.cw - 0.3, g.hh - 0.12));
    const cost = o.cost.map((row, r) => row.map((v, c) => {
      const x = X(c) + g.cw / 2 - 0.27, y = Y(r) + g.ch / 2 - 0.22;
      return group(box(0.4, 0.33, x, y, PANEL, { color: GOLD, strokeWidth: 1.3, opacity: 0, radius: 0.07 }),
        text(v, P ? 23 : 20, GOLD, x, y, 0.32, 0.28));
    }));
    const q = Array.from({ length: nr }, () => Array(nc).fill(null));
    function qObj(r, c, v, color, hollow) {
      const t = text(v, P ? 44 : 40, hollow ? MUTED : color, X(c), Y(r) - 0.04, g.cw * 0.5, g.ch * 0.55);
      if (!hollow) return t;
      return group(circle(g.disc * 0.9, X(c), Y(r) - 0.04, PANEL, 0, MUTED, 2.4), t);
    }
    function setQ(r, c, v, color = BLUE, hollow = false) {
      const a = remove(q[r][c]);
      q[r][c] = v == null ? null : qObj(r, c, v, color, hollow);
      return [...a, ...appear(q[r][c])];
    }
    const signs = {};
    function sign(r, c, s) {
      const k = r + ':' + c, col = s === '+' ? GREEN : ORANGE;
      const x = X(c) - g.cw / 2 + 0.27, y = Y(r) + g.ch / 2 - 0.23;
      const o2 = group(circle(P ? 0.2 : 0.18, x, y, col, 0.2, col, 2.2), text(s === '+' ? '+' : '−', P ? 28 : 25, col, x, y + 0.01, 0.3, 0.32));
      const a = remove(signs[k]);
      signs[k] = o2;
      return [...a, ...appear(o2)];
    }
    const signObj = (r, c) => signs[r + ':' + c];
    function clearSigns() { const a = remove(...Object.values(signs)); for (const k in signs) delete signs[k]; return a; }
    const hl = (r, c, color = LOOP) => rect(g.cw - 0.1, g.ch - 0.1, X(c), Y(r), color, 0.16, color, 2.6, -0.015);
    const hlSup = (r, color = LOOP) => rect(g.sw - 0.1, g.ch - 0.1, supX, Y(r), color, 0.14, color, 2.4, -0.015);
    const hlDem = (c, color = LOOP) => rect(g.cw - 0.1, g.hh - 0.08, X(c), demY, color, 0.14, color, 2.4, -0.015);
    const tickSup = r => word('✓', P ? 30 : 26, GREEN, supX + g.sw / 2 - 0.2, Y(r), 0.3, 0.42);
    const tickDem = c => word('✓', P ? 30 : 26, GREEN, X(c) + g.cw / 2 - 0.3, demY, 0.3, 0.42);
    function dim(keep) {
      const out = [];
      for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++)
        if (!keep.some(([a, b]) => a === r && b === c)) out.push(rect(g.cw - 0.04, g.ch - 0.04, X(c), Y(r), C.bg, 0.62, C.bg, 0, 0.02));
      return out;
    }
    // closed loop through cell centres: path = [[r, c], ..., first again]
    function loop(path, color = LOOP) {
      const segs = [], chev = [], discs = [], d = g.disc;
      for (let k = 0; k < path.length - 1; k++) {
        const [r1, c1] = path[k], [r2, c2] = path[k + 1];
        const ax = X(c1), ay = Y(r1), bx = X(c2), by = Y(r2);
        const dx = Math.sign(bx - ax), dy = Math.sign(by - ay);
        segs.push(line(ax + dx * d, ay + dy * d, bx - dx * d, by - dy * d, color, 5, 0.95, -0.01));
        const step = dx ? g.cw : g.ch, cx = ax + dx * step / 2, cy = ay + dy * step / 2, px = -dy, py = dx, s = 0.15;
        chev.push(group(line(cx - dx * s + px * s, cy - dy * s + py * s, cx + dx * 0.05, cy + dy * 0.05, color, 4.5),
          line(cx - dx * s - px * s, cy - dy * s - py * s, cx + dx * 0.05, cy + dy * 0.05, color, 4.5)));
        const n = Math.abs(c2 - c1) + Math.abs(r2 - r1);
        for (let j = 1; j < n; j++) {
          const rr = r1 + Math.sign(r2 - r1) * j, cc = c1 + Math.sign(c2 - c1) * j;
          discs.push(circle(d, X(cc), Y(rr), PANEL, 1, PANEL, 0, -0.005));
        }
      }
      const rings = path.slice(0, -1).map(([r, c]) => circle(d, X(c), Y(r), PANEL, 0, color, 3.2, -0.005));
      return { segs, chev, discs, rings };
    }
    return { X, Y, supX, labX, demY, g, frame, sup, dem, cost, q, setQ, sign, signObj, clearSigns, hl, hlSup, hlDem,
      tickSup, tickDem, dim, loop };
  }
  function drawLoop(lp) {
    return [...appear(...lp.discs, lp.rings[0]), ...lp.segs.flatMap((s, k) =>
      [draw(s), ...appear(lp.chev[k]), ...(k + 1 < lp.rings.length ? appear(lp.rings[k + 1]) : [])])];
  }
  const loopParts = lp => [...lp.segs, ...lp.chev, ...lp.rings, ...lp.discs];
  const MAIN = { rows: ['A', 'B'], rowName: 'Depot', colName: 'Shop', rowColors: [TEAL, PURP], supply: [5, 7], demand: [4, 3, 5],
    cost: [[3, 5, 2], [4, 1, 6]], geo: G3 };
  const START = [[4, 1, null], [null, 2, 5]];
  const IMPROVED = [[4, null, 1], [null, 3, 4]];
  const FIRST_LOOP = [[0, 2], [0, 1], [1, 1], [1, 2], [0, 2]];
  const frame = t => appear(t.frame, ...t.sup, ...t.dem, ...t.cost.flat());
  const quantities = (t, plan) => plan.flatMap((row, r) => row.flatMap((n, c) => t.setQ(r, c, n)));
  const pulse = (items, color) => items.filter(Boolean).map(o => new M.Indicate(o, { color, scaleFactor: 1.06 }));
  const signs = (t, path) => path.slice(0, -1).map(([r, c]) => t.signObj(r, c));
  const markSigns = (t, path) => path.slice(0, -1).flatMap(([r, c], k) => t.sign(r, c, k % 2 ? '-' : '+'));
  const startLoop = lp => appear(...lp.discs, lp.rings[0]);
  const leg = (lp, k) => [draw(lp.segs[k]), ...appear(lp.chev[k], lp.rings[k + 1])];

  // All sentence callbacks are evaluated after their own narration cue.
  async function beats(actions) {
    for (const [i, action] of actions.entries()) {
      await until(S(i));
      const animations = action(i);
      if (Array.isArray(animations)) await run(animations, dur(i, i === 0 ? 1.7 : 1.18) * (i === LAST ? 0.7 : 1), 0.08);
      else await animations;
    }
    await finish();
  }
  // V1's YOUR TURN card and clockwise twelve-dot countdown.
  function turnCard(line1, line2, center = PX) {
    const cx = center, cy = P ? -2.55 : 0.05, w = P ? 6.35 : 5.15, h = 3.12;
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: C.amber, strokeWidth: 2.2 });
    bg.setFill(C.card, 0.96);
    bg.moveTo(pos(cx, cy));
    const head = word('YOUR TURN', 30, C.amber, cx, cy + h / 2 - 0.46, w - 0.6, 0.46);
    const a = text(line1, 44, C.ink, cx, cy + 0.42, w - 0.56, 0.58);
    const b = word(line2, 35, C.ink, cx, cy - 0.32, w - 0.56, 0.45);
    const r = 0.30, ry = cy - h / 2 + 0.56;
    const track = new M.Circle({ radius: r, color: C.grid, strokeWidth: 1.5 });
    track.moveTo(pos(cx, ry));
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      return circle(0.055, cx + r * Math.cos(ang), ry + r * Math.sin(ang), C.amber);
    });
    return { parts: [bg, head, a, b, track], dots };
  }
  async function pause(i, turn) {
    const intro = 0.24;
    await run(appear(...turn.parts, ...turn.dots), intro);
    await play(new M.LaggedStart(turn.dots.map(d => new M.FadeOut(d)), {
      lagRatio: 1, runTime: Math.max(0.15, E(i) - S(i) - intro)
    }));
    turn.dots.forEach(d => live.delete(d));
  }
  const dismiss = turn => remove(...turn.parts);

  const t = makeTable(MAIN);
  const path = [[1, 0], [1, 2], [0, 2], [0, 0], [1, 0]];
  const lp = t.loop(path);
  const b1 = t.hl(1, 0), minus = [t.hl(1, 2, ORANGE), t.hl(0, 0, ORANGE)];
  let turn;
  const receipt = (r, c, k, value) => [...pulse([t.q[r][c], t.cost[r][c]], GOLD), ...prow(k, value)];
  const basic = () => [t.q[0][2], t.q[1][0], t.q[1][1], t.q[1][2]];
  await beats([
    () => [...frame(t), ...quantities(t, IMPROVED), ...setBill(49)],
    () => pulse(t.q[0], BLUE),
    () => pulse(t.q[1], BLUE),
    () => receipt(0, 0, 0, 'A1: 4 × 3 = 12'),
    () => receipt(0, 2, 1, 'A3: 1 × 2 = 2'),
    () => receipt(1, 1, 2, 'B2: 3 × 1 = 3'),
    () => receipt(1, 2, 3, 'B3: 4 × 6 = 24'),
    () => [...clearRows(), ...prow(0, '12 + 2 = 14'), ...prow(1, '14 + 3 = 17')],
    () => prow(2, '17 + 24 = 41 coins', GOLD),
    () => prow(3, '49 − 8 = 41 coins', GREEN),
    () => pulse(prows.slice(-2), GREEN),
    () => setBill(41),
    () => [...clearRows(), ...pulse([bill], GOLD)],
    () => [...appear(b1), ...pulse([t.cost[1][0]], GOLD)],
    () => [...startLoop(lp), ...leg(lp, 0)],
    () => [...leg(lp, 1), ...leg(lp, 2)],
    () => leg(lp, 3),
    () => t.sign(1, 0, '+'),
    () => [...t.sign(1, 2, '-'), ...t.sign(0, 2, '+'), ...t.sign(0, 0, '-')],
    () => pulse(signs(t, path), GOLD),
    i => pause(i, turn = turnCard('4 − 6 + 2 − 3', '= ?')),
    () => [...dismiss(turn), ...prow(0, '4 − 6 = −2')],
    () => [...prow(1, '−2 + 2 = 0'), ...prow(2, '0 − 3 = −3', GREEN)],
    () => prowBadge(3.6, 'Loop cost: −3', GREEN),
    () => pulse([prows.at(-1)], GREEN),
    () => [...clearRows(), ...remove(b1), ...appear(...minus)],
    () => [...pulse([t.q[1][2], t.q[0][0]], ORANGE), ...prow(0, 'B3: 4 crates · A1: 4 crates', ORANGE)],
    () => prow(1, 'min(4, 4) = 4', GREEN),
    () => [...clearRows(), ...t.setQ(1, 0, 4, GREEN), ...prow(0, 'B1: 0 + 4 = 4', GREEN)],
    () => [...t.setQ(1, 2, 0, ORANGE), ...prow(1, 'B3: 4 − 4 = 0', ORANGE)],
    () => [...t.setQ(0, 2, 5, GREEN), ...prow(2, 'A3: 1 + 4 = 5', GREEN)],
    () => [...t.setQ(0, 0, 0, ORANGE), ...prow(3, 'A1: 4 − 4 = 0', ORANGE)],
    () => [...clearRows(), ...prow(0, '4 × 3 = 12 coins saved', GREEN)],
    () => [...prow(1, '41 − 12 = 29 coins', GOLD), ...setBill(29)],
    () => pulse([t.q[0][0], t.q[1][2]], ORANGE),
    () => [...clearRows(), ...remove(...loopParts(lp), ...minus), ...t.clearSigns(), ...prow(0, 'Basic routes build loops', GOLD)],
    () => prow(1, '2 rows · 3 columns · 4 basic routes', GOLD),
    () => prow(2, '2 + 3 − 1 = 4', GOLD),
    () => [...prow(3, 'Dropping both would leave 3', ORANGE), ...pulse([t.q[0][0], t.q[1][2]], ORANGE)],
    () => [...clearRows(), ...t.setQ(0, 0, null), ...t.setQ(1, 2, 0, BLUE, true), ...prow(0, 'Keep B3 basic at zero', GOLD)],
    () => pulse([t.q[1][2]], GOLD),
    () => pulse(basic(), LOOP),
    () => [...clearRows(), ...prow(0, '4 basic routes', GOLD), ...pulse(basic(), LOOP)],
    () => pulse([bill], GOLD)
  ]);

}
