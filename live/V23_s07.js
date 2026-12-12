// STEP 07
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;
  const LAST = 62;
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
  // Illustration of the shipping case. Roads sit behind the buildings and labels.
  function casePicture(data, bakery = false) {
    const accent = bakery ? '#ddaa79' : EDGE;
    const src = P ? [[-1.8, 3.2], [1.8, 3.2]] : [[-4.75, 1.15], [-4.75, -1.36]];
    const nc = data.demand.length;
    const dst = data.demand.map((_, c) => {
      const offset = c - (nc - 1) / 2;
      return P ? [offset * (nc === 3 ? 2.45 : 3.6), -2.62] : [nc === 3 ? 4.15 : 4.75, -offset * (nc === 3 ? 1.49 : 2.51) - 0.10];
    });
    const sourceLabels = ['A', 'B'];
    const item = bakery ? 'boxes' : 'crates';
    const vertical = P ? 0.07 : 0.04;
    const building = ([x, y], name, color, shop) => {
      const w = P && nc === 3 && shop ? 1.86 : 2.12;
      const fill = bakery ? '#483325' : PANEL;
      const walls = box(w, 0.67, x, y, fill, { color, strokeWidth: 1.7, radius: 0.06, opacity: 0.98 });
      const roof = new M.Polygon({ vertices: [pos(x - w / 2 - 0.12, y + 0.30), pos(x, y + 0.68),
        pos(x + w / 2 + 0.12, y + 0.30)], color, strokeWidth: 1.6 });
      roof.setFill(color, 0.46);
      const door = rect(0.33, 0.45, x + w * 0.22, y - 0.11, color, 0.36, color, 1);
      const windows = [-0.30, -0.08].map(dx => rect(0.17, 0.17, x + dx * w, y + 0.08, GOLD, 0.55, GOLD, 0.8));
      const awning = shop
        ? [-0.30, -0.10, 0.10, 0.30].map((dx, j) => rect(w * 0.20, 0.12, x + dx * w, y + 0.23,
          j % 2 ? color : accent, 0.84, color, 0))
        : [];
      return group(walls, roof, door, ...windows, ...awning,
        word(name, 22, C.ink, !P && nc === 3 && shop ? 6.0 : x,
          !P && nc === 3 && shop ? y + 0.17 : y + 0.98, !P && nc === 3 && shop ? 1.25 : w + 0.25, 0.37));
    };
    const buildings = [
      ...src.map((p, r) => building(p, `${data.rowName} ${sourceLabels[r]}`, data.rowColors[r], false)),
      ...dst.map((p, c) => building(p, `${data.colName} ${c + 1}`, bakery ? GOLD : MUTED, true))
    ];
    const stock = src.map(([x, y], r) => {
      const stack = Array.from({ length: data.supply[r] }, (_, k) => {
        const cx = x + (k - (data.supply[r] - 1) / 2) * 0.22;
        const cy = y - 0.49;
        return group(rect(0.19, 0.19, cx, cy, '#b47d4b', 0.91, GOLD, 1),
          line(cx - 0.08, cy + 0.07, cx + 0.08, cy - 0.07, '#714b33', 1));
      });
      const tag = word(`${data.supply[r]} ${item} available`, 20, data.rowColors[r], x, y - 0.78, 2.25, 0.31);
      return group(...stack, tag);
    });
    const needs = dst.map(([x, y], c) => badge(`Needs ${data.demand[c]}`, GREEN,
      !P && nc === 3 ? 6.02 : x, y - (!P && nc === 3 ? 0.29 : 0.68), 18, !P && nc === 3 ? 1.35 : 1.96));
    const caps = src.map(([x, y], r) => {
      const cy = y - 0.49, half = data.supply[r] * 0.11 + 0.08;
      return group(line(x - half, cy + 0.14, x + half, cy + 0.14, GOLD, 2.4),
        line(x - half, cy + 0.06, x - half, cy + 0.14, GOLD, 2),
        line(x + half, cy + 0.06, x + half, cy + 0.14, GOLD, 2));
    });
    const exact = dst.map(([x, y], c) => badge(`Exactly ${data.demand[c]}`, GREEN,
      !P && nc === 3 ? 6.02 : x, y - (!P && nc === 3 ? 0.29 : 0.68), 18, !P && nc === 3 ? 1.45 : 1.96));
    const roads = [], routes = [], money = [], prices = [], endpoints = [];
    data.cost.forEach((row, r) => row.forEach((cost, c) => {
      const [sx, sy] = src[r], [dx, dy] = dst[c];
      const start = P ? [sx, sy - 0.96] : [sx + 1.14, sy + vertical];
      const end = P ? [dx, dy + 1.22] : [dx - 1.14, dy + vertical];
      const [u, v] = P
        ? [(r ? 1 : -1) * 1.83, 1.10 - c * 0.78]
        : [(r ? -1 : 1) * 1.48, 1.0 - c * (nc === 3 ? 0.93 : 1.49)];
      const route = `${sourceLabels[r]}${c + 1}`;
      roads.push(line(...start, ...end, accent, 3, 0.74, -0.04));
      routes.push(badge(`${route}  ?`, MUTED, u, v, 17, 2.2));
      money.push(badge(`${route}  ◉`, GOLD, u, v, 17, 2.2));
      prices.push(badge(`${route}  ·  ${cost} ${cost === 1 ? 'coin' : 'coins'}`, GOLD, u, v, 17, 2.55));
      endpoints.push([start, end]);
    }));
    function van(x, y) {
      const color = bakery ? GOLD : TEAL;
      return group(
        box(0.56, 0.30, x - 0.08, y + 0.04, color, { color, strokeWidth: 1.2, radius: 0.04, opacity: 0.75 }),
        box(0.24, 0.24, x + 0.28, y + 0.01, color, { color, strokeWidth: 1, radius: 0.04, opacity: 0.91 }),
        rect(0.14, 0.09, x + 0.29, y + 0.045, PANEL, 1, PANEL, 0),
        circle(0.069, x - 0.23, y - 0.15, C.bg, 1, MUTED, 1.5),
        circle(0.069, x + 0.25, y - 0.15, C.bg, 1, MUTED, 1.5)
      );
    }
    const [[sx, sy], [ex, ey]] = endpoints[0];
    const truck = van(sx + (ex - sx) * 0.22, sy + (ey - sy) * 0.22);
    async function drive(i, fraction = 1) {
      const d = dur(i, 2.0) * fraction;
      await run(appear(truck), d * 0.22);
      const target = [sx + (ex - sx) * 0.77, sy + (ey - sy) * 0.77];
      await play(new M.Transform(truck, van(...target), {
        runTime: d * 0.78
      }));
    }
    return { buildings, stock, caps, needs, exact, roads, routes, money, prices, endpoints, truck, drive };
  }
  const roadPrice = (m, k) => [...remove(m.money[k]), ...appear(m.prices[k]), ...pulse([m.roads[k]], GOLD)];

  const bakery = { rows: ['A', 'B'], rowName: 'Bakery', colName: 'Café', rowColors: [TEAL, PURP],
    supply: [4, 2], demand: [3, 3], cost: [[6, 2], [3, 5]], geo: G2 };
  const m = casePicture(bakery, true);
  const t = makeTable(bakery);
  const p1 = [[1, 0], [0, 0], [0, 1], [1, 1], [1, 0]];
  const p2 = [[1, 1], [0, 1], [0, 0], [1, 0], [1, 1]];
  const lp1 = t.loop(p1), lp2 = t.loop(p2);
  const open = t.hl(1, 0), last = t.hl(1, 1), nw = t.hl(0, 0, BLUE);
  const minus = [t.hl(0, 0, ORANGE), t.hl(1, 1, ORANGE)];
  const highlights = p1.slice(0, -1).map(([r, c]) => t.hl(r, c, BLUE));
  const delivery = (k, n) => {
    const [[ax, ay], [bx, by]] = m.endpoints[k];
    const arrow = new M.Arrow({ start: pos(ax, ay), end: pos(bx, by), color: k < 2 ? TEAL : PURP, strokeWidth: 3 });
    const price = m.prices[k].getCenter();
    return group(arrow, badge(`${n} ${n === 1 ? 'box' : 'boxes'}`, GOLD, price[0], price[1], 19, 2.0));
  };
  const drops = [delivery(0, 1), delivery(1, 3), delivery(2, 2)];
  const recapCard = (heading, subtitle, color) => {
    const w = P ? 6.45 : 8.2, h = P ? 4.1 : 3.54, y = P ? 0.14 : -0.05;
    return group(box(w, h, 0, y, PANEL, { color, strokeWidth: 2, opacity: 0.96, radius: 0.19 }),
      word(heading, 40, color, 0, y + 0.52, w - 0.8, 0.83),
      word(subtitle, 28, C.ink, 0, y - 0.55, w - 0.85, 0.65));
  };
  const recap = [
    recapCard('Choose an empty route', 'Draw a loop along rows and columns', LOOP),
    recapCard('Alternate + and −', 'Add the signed costs', GOLD),
    recapCard('If the loop cost is negative', 'Move the smallest minus quantity', GREEN),
    recapCard('Stop when every cost is ≥ 0', 'The plan is optimal', BLUE)
  ];
  const appGeo = { ...(P ? G2 : { ...G2, cw: 2.1 }), cx: 0, top: P ? 2.55 : 1.85 };
  const app = makeTable({ ...bakery, geo: appGeo });
  const appLoop = app.loop(p2);
  const appCursor = app.hl(1, 1, LOOP);
  const appBill = badge('Bill: 18 coins · Loop cost: +6', LOOP, 0, P ? -3.68 : -2.48, 22, FW - 0.9);
  let turn;
  await beats([
    () => appear(...m.buildings),
    () => pulse(m.buildings, GOLD),
    () => pulse(m.buildings.slice(0, 2), TEAL),
    async i => {
      await run(appear(...m.roads), dur(i, 0.40));
      await m.drive(i, 0.62);
    },
    () => [...remove(m.truck), ...appear(...m.stock)],
    () => [...appear(...m.caps), ...pulse(m.stock, GOLD)],
    () => appear(...m.needs),
    () => [...remove(...m.needs), ...appear(...m.exact)],
    i => annotate('4 + 2 = 6 boxes · 3 + 3 = 6 boxes ✓', GREEN, dur(i, 1.2)),
    () => [...remove(note), ...appear(...m.routes)],
    () => [...remove(...m.routes), ...appear(...m.money)],
    () => pulse(m.roads, GOLD),
    () => roadPrice(m, 0),
    () => roadPrice(m, 1),
    () => roadPrice(m, 2),
    () => roadPrice(m, 3),
    () => [...pulse([m.prices[1]], GREEN), ...pulse([m.prices[0]], ORANGE)],
    i => annotate('Goal: smallest total bill', LOOP, dur(i, 1.25)),
    async i => {
      const d = dur(i, 1.6);
      await run(remove(...live), d * 0.43);
      await run(appear(t.frame, ...t.sup, ...t.dem), d * 0.57);
    },
    () => pulse([...t.sup, ...t.dem], MUTED),
    () => appear(...highlights),
    () => [...remove(...highlights), ...appear(...t.cost[0])],
    () => appear(...t.cost[1]),
    () => pulse(t.cost.flat(), GOLD),
    () => pulse([t.frame], MUTED),
    () => appear(nw),
    () => [...remove(nw), ...t.setQ(0, 0, 3), ...pulse([t.sup[0], t.dem[0]], GREEN)],
    () => t.setQ(0, 1, 1),
    () => t.setQ(1, 1, 2),
    () => prow(0, '3 × 6 + 1 × 2 + 2 × 5'),
    () => [...prow(1, '18 + 2 + 10 = 30 coins', GOLD), ...setBill(30)],
    () => [...clearRows(), ...appear(open), ...pulse([t.cost[1][0]], GOLD)],
    () => [...startLoop(lp1), ...leg(lp1, 0), ...leg(lp1, 1)],
    () => [...leg(lp1, 2), ...leg(lp1, 3)],
    () => markSigns(t, p1),
    () => prow(0, '3 − 6 + 2 − 5', GOLD),
    () => [...prow(1, '3 − 6 = −3'), ...prow(2, '−3 + 2 = −1')],
    () => [...prow(3, '−1 − 5 = −6', GREEN), ...prowBadge(4.55, 'Save 6 coins per box', GREEN)],
    () => [...clearRows(), ...remove(open), ...appear(...minus), ...prow(0, 'A1: 3 boxes · B2: 2 boxes', ORANGE)],
    () => prow(1, 'min(3, 2) = 2 boxes', GREEN),
    () => [...clearRows(), ...t.setQ(1, 0, 2, GREEN), ...t.setQ(0, 0, 1, ORANGE),
      ...prow(0, 'B1: 0 + 2 = 2', GREEN), ...prow(1, 'A1: 3 − 2 = 1', ORANGE)],
    () => [...t.setQ(0, 1, 3, GREEN), ...t.setQ(1, 1, 0, ORANGE),
      ...prow(2, 'A2: 1 + 2 = 3', GREEN), ...prow(3, 'B2: 2 − 2 = 0', ORANGE)],
    () => [...clearRows(), ...prow(0, '2 × 6 = 12 coins saved', GREEN)],
    () => [...prow(1, '30 − 12 = 18 coins', GOLD), ...setBill(18)],
    () => [...clearRows(), ...remove(...minus, ...loopParts(lp1), bill), ...t.clearSigns(), ...t.setQ(1, 1, null),
      ...prow(0, '2 + 2 − 1 = 3 basic routes', GOLD), ...pulse([t.q[0][0], t.q[0][1], t.q[1][0]], GOLD)],
    () => [...clearRows(), ...pulse([t.q[0][0], t.q[0][1], t.q[1][0]], BLUE)],
    i => pause(i, turn = turnCard('1 × 6 + 3 × 2 + 2 × 3', 'What is the new bill?')),
    () => [...dismiss(turn), ...prow(0, '1 × 6 = 6'), ...prow(1, '3 × 2 = 6')],
    () => [...prow(2, '2 × 3 = 6'), ...prow(3, '6 + 6 + 6 = 18 ✓', GREEN), ...setBill(18)],
    () => [...clearRows(), ...appear(last)],
    () => [...drawLoop(lp2), ...markSigns(t, p2)],
    () => [...prow(0, '5 − 2 + 6 − 3', GOLD), ...prow(1, '5 − 2 = 3')],
    () => [...prow(2, '3 + 6 = 9'), ...prow(3, '9 − 3 = +6', ORANGE)],
    () => [...clearRows(), ...prowBadge(1, 'Optimal bill: 18 coins', GOLD), ...remove(bill)],
    async i => {
      const d = dur(i, 1.7);
      await run(remove(...live), d * 0.36);
      await run(appear(...m.buildings, drops[0], drops[1]), d * 0.64, 0.06);
    },
    i => annotate('Bill: 18 coins', GOLD, dur(i, 1.25), appear(drops[2])),
    () => pulse(drops, GOLD),
    async i => {
      const d = dur(i, 1.45);
      await run(remove(...live), d * 0.38);
      await run(appear(recap[0]), d * 0.62);
    },
    () => [...remove(recap[0]), ...appear(recap[1])],
    () => [...remove(recap[1]), ...appear(recap[2])],
    () => [...remove(recap[2]), ...appear(recap[3])],
    async i => {
      const d = dur(i, 1.85);
      await run(remove(recap[3]), d * 0.27);
      await run([...frame(app), ...quantities(app, [[1, 3], [2, null]]), ...appear(appBill, appCursor)], d * 0.35);
      await run([...drawLoop(appLoop), ...markSigns(app, p2)], d * 0.38, 0.10);
    },
    () => pulse([appCursor, appBill], GOLD)
  ]);

}
