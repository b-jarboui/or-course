// STEP 06
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;
  const TEAL = C.cyan, INDIGO = "#818cf8", GOLD = "#fcd34d", PURPLE = "#c084fc", ORANGE = "#fb923c";
  const GREEN = "#86efac", MUTED = "#aeb9d4", PANEL = "#111a30", RED = "#fb7185";
  const pos = (x, y) => [x, y, 0];
  const group = (...o) => new M.VGroup(...o);
  const live = new Set();
  const fadeIn = (o, runTime = 0.5) => { live.add(o); return new M.FadeIn(o, { runTime }); };
  const fadeOut = (o, runTime = 0.4) => { live.delete(o); return new M.FadeOut(o, { runTime }); };
  const pulse = (o, color = GOLD) => new M.Indicate(o, { color, scaleFactor: 1.04, runTime: 0.8 });
  function fit(o, w) { if (o.getWidth() > w) o.scale(w / o.getWidth()); return o; }
  function text(s, size, color, x, y, w, mono = false) { return fit(T(s, size, color, mono, true), w).moveTo(pos(x, y)); }
  function tagPill(s, color, x, y, w = 1.7, size = 19) { return fit(pill(s, color, size), w).moveTo(pos(x, y)); }

  // Freight map: depots A, B on the left, shops 1, 2, 3 on the right; a panel on the right (below in portrait).
  const G = P
    ? { A: [-2.7, 3.2], B: [-2.7, -1.6], 1: [1.7, 3.2], 2: [1.7, 0.8], 3: [1.7, -1.6], r: 0.42, t: 0.32, tb: 0.75,
        panel: [0, -4.1], pw: 7.0, lh: 0.44 }
    : { A: [-4.4, 1.6], B: [-4.4, -2.0], 1: [1.0, 1.6], 2: [1.0, -0.2], 3: [1.0, -2.0], r: 0.45, t: 0.3, tb: 0.75,
        panel: [5.0, -0.2], pw: 3.5, lh: 0.48 };
  const DEPCOL = { A: TEAL, B: INDIGO };
  const SITES = ["A", "B", "1", "2", "3"];
  const isDepot = k => k === "A" || k === "B";

  function makeDepot(k) {
    const [x, y] = G[k], col = DEPCOL[k];
    const halo = new M.Circle({ radius: G.r * 1.32, color: col, strokeWidth: 0 });
    halo.setFill(col, 0.14); halo.moveTo(pos(x, y));
    const ring = new M.Circle({ radius: G.r, color: col, strokeWidth: 3 });
    ring.setFill(PANEL, 1); ring.moveTo(pos(x, y));
    return group(halo, ring, text(k, 34, col, x, y, G.r * 1.3));
  }
  function makeShop(j) {
    const [x, y] = G[j], s = G.r * 1.8;
    const halo = new M.RoundedRectangle({ width: s * 1.25, height: s * 1.25, cornerRadius: 0.2, color: GOLD, strokeWidth: 0 });
    halo.setFill(GOLD, 0.12); halo.moveTo(pos(x, y));
    const box = new M.RoundedRectangle({ width: s, height: s, cornerRadius: 0.14, color: GOLD, strokeWidth: 3 });
    box.setFill(PANEL, 1); box.moveTo(pos(x, y));
    return group(halo, box, text(j, 34, GOLD, x, y, s * 0.7));
  }
  const nodes = {};
  SITES.forEach(k => { nodes[k] = isDepot(k) ? makeDepot(k) : makeShop(k); });
  const showNodes = () => SITES.map(k => fadeIn(nodes[k], 0.6));

  const lerp = (key, t) => { const a = G[key[0]], b = G[key[1]]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  function ends(key) {
    const a = G[key[0]], b = G[key[1]];
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
    const half = G.r * 0.9, sb = half / Math.max(Math.abs(ux), Math.abs(uy)) + 0.07, sa = G.r + 0.07;
    return [pos(a[0] + ux * sa, a[1] + uy * sa), pos(b[0] - ux * sb, b[1] - uy * sb)];
  }
  function routeLine(key, kind) {
    const [s, e] = ends(key);
    if (kind === "unused") return new M.DashedLine({ start: s, end: e, color: MUTED, strokeWidth: 2.5, dashLength: 0.14 });
    const color = { zero: PURPLE, plus: GREEN, minus: ORANGE, gold: GOLD, ship: DEPCOL[key[0]] }[kind];
    const width = kind === "zero" ? 3.5 : kind === "ship" ? 6 : 7;
    return new M.Line({ start: s, end: e, color, strokeWidth: width });
  }

  // Registry: one object per id; replacing fades the old one out in the same play.
  const reg = {};
  function put(id, obj) {
    const a = [];
    if (reg[id]) a.push(fadeOut(reg[id]));
    reg[id] = obj || null;
    if (obj) a.push(fadeIn(obj));
    return a;
  }
  const drop = (...ids) => ids.flatMap(id => put(id, null));
  function route(key, kind, create = false) {
    const id = "r" + key, line = routeLine(key, kind), a = [];
    if (reg[id]) a.push(fadeOut(reg[id]));
    reg[id] = line; live.add(line);
    a.push(create ? new M.Create(line, { runTime: 0.8 }) : new M.FadeIn(line, { runTime: 0.5 }));
    return a;
  }
  const dropRoute = key => drop("r" + key, "t" + key, "b" + key);
  function mark(id, at, s, color) {
    if (s == null) return drop(id);
    const label = tagPill(s, color, at[0], at[1]);
    if (typeof label.setZIndex === "function") label.setZIndex(2);
    return put(id, label);
  }
  const tag = (key, s, color = DEPCOL[key[0]]) => mark("t" + key, lerp(key, G.t), s, color);
  const badge = (key, s, color = GOLD) => mark("b" + key, lerp(key, G.tb), s, color);
  function sidePos(k) {
    const [x, y] = G[k];
    if (isDepot(k)) return P ? [x, y + (k === "A" ? 0.82 : -0.82)] : [x - 1.3, y];
    return P ? [x + 1.25, y] : [x + 1.3, y];
  }
  const side = (k, s, color = GOLD) => mark("s" + k, sidePos(k), s, color);
  const sides = (map, color) => Object.entries(map).flatMap(([k, s]) => side(k, s, color));
  const R = id => reg[id];
  const pulses = (ids, color = GOLD) => ids.map(R).filter(Boolean).map(o => pulse(o, color));

  // Crates glide along a route (they fade out at the shop).
  async function ship(key, n, color = GOLD, runTime = 1.5) {
    const [x0, y0] = lerp(key, 0.12), [x1, y1] = lerp(key, 0.86);
    const box = (x, y) => { const c = new M.Rectangle({ width: 0.2, height: 0.2, color, strokeWidth: 1.5 }); c.setFill(color, 0.9); return c.moveTo(pos(x, y)); };
    const crates = Array.from({ length: n }, () => box(x0, y0));
    await play(new M.LaggedStart(crates.map(c => new M.Transform(c, box(x1, y1))), { lagRatio: 0.2, runTime }));
    await play(...crates.map(c => new M.FadeOut(c, { runTime: 0.3 })));
  }

  // One calm card: a headline and at most a few short calculation lines.
  function panel(title, lines = [], color = GOLD) {
    const [x, y] = G.panel, w = G.pw, lh = G.lh;
    const h = (lines.length ? 1.0 : 0.82) + lines.length * lh;
    const frame = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.17, color, strokeWidth: 2 });
    frame.setFill(PANEL, 0.97); frame.moveTo(pos(x, y));
    const top = y + h / 2;
    const parts = [frame, text(title, P ? 28 : 27, color, x, lines.length ? top - 0.42 : y, w - 0.4)];
    lines.forEach((ln, i) => {
      const [s, c] = Array.isArray(ln) ? ln : [ln, C.ink];
      parts.push(text(s, P ? 24 : 23, c, x, top - 0.86 - (i + 0.5) * lh, w - 0.45, true));
    });
    return put("panel", group(...parts));
  }
  const noPanel = () => drop("panel");

  async function finish(last) {
    await until(Math.max(S(last), E(last) - 0.7));
    const all = [...live];
    live.clear();
    Object.keys(reg).forEach(k => { reg[k] = null; });
    if (all.length) await play(...all.map(o => new M.FadeOut(o, { runTime: 0.55 })));
  }

  // A small second setting: two classrooms send one book each to two reading rooms.
  const BK = P
    ? { c1: [-2.3, 3.2], c2: [-2.3, 0.4], r1: [1.9, 3.2], r2: [1.9, 0.4], w: 1.5, h: 0.9 }
    : { c1: [-4.2, 1.3], c2: [-4.2, -1.7], r1: [0.8, 1.3], r2: [0.8, -1.7], w: 1.7, h: 0.95 };
  function place(at, name, color) {
    const box = new M.RoundedRectangle({ width: BK.w, height: BK.h, cornerRadius: 0.16, color, strokeWidth: 3 });
    box.setFill(PANEL, 1); box.moveTo(pos(at[0], at[1]));
    const glowBox = new M.RoundedRectangle({ width: BK.w + 0.24, height: BK.h + 0.24, cornerRadius: 0.24, color, strokeWidth: 0 });
    glowBox.setFill(color, 0.12); glowBox.moveTo(pos(at[0], at[1]));
    const [x, y] = at;
    const pediment = new M.Polygon({
      vertices: [pos(x - 0.43, y + BK.h / 2), pos(x, y + BK.h / 2 + 0.29), pos(x + 0.43, y + BK.h / 2)],
      color, strokeWidth: 1.5
    });
    pediment.setFill(color, 0.44);
    return group(glowBox, box, pediment, text(name, 24, color, x, y, BK.w - 0.25));
  }
  const places = [place(BK.c1, "Class 1", PURPLE), place(BK.c2, "Class 2", PURPLE), place(BK.r1, "Room 1", GOLD), place(BK.r2, "Room 2", GOLD)];
  const BR = { d1: ["c1", "r1"], d2: ["c2", "r2"], x1: ["c1", "r2"], x2: ["c2", "r1"] };
  const bLerp = (k, t) => { const [a, b] = BR[k].map(n => BK[n]); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  function bEnds(k) {
    const [a, b] = BR[k].map(n => BK[n]);
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
    const s = Math.min((BK.w / 2 + 0.08) / Math.max(Math.abs(ux), 1e-6), (BK.h / 2 + 0.08) / Math.max(Math.abs(uy), 1e-6));
    return [pos(a[0] + ux * s, a[1] + uy * s), pos(b[0] - ux * s, b[1] - uy * s)];
  }
  function bLine(k, kind) {
    const [s, e] = bEnds(k);
    if (kind === "unused") return new M.DashedLine({ start: s, end: e, color: MUTED, strokeWidth: 2.5, dashLength: 0.14 });
    return new M.Line({ start: s, end: e, color: kind === "direct" ? GREEN : C.cyan, strokeWidth: 6 });
  }
  const bRoute = (k, kind) => put("br" + k, bLine(k, kind));
  // Direct tags sit mid-route; crossed tags sit near the classrooms, where the two crossed lines are far apart.
  const bTag = (k, s, color) => mark("bt" + k, bLerp(k, k[0] === "d" ? 0.5 : 0.24), s, color);
  async function books(keys, color) {
    const box = at => { const c = new M.Rectangle({ width: 0.26, height: 0.18, color, strokeWidth: 1.5 }); c.setFill(color, 0.9); return c.moveTo(pos(at[0], at[1])); };
    const items = keys.map(k => box(bLerp(k, 0.1)));
    await play(...items.map((c, i) => new M.Transform(c, box(bLerp(keys[i], 0.9)), { runTime: 1.3 })));
    await play(...items.map(c => new M.FadeOut(c, { runTime: 0.3 })));
  }

  const proposedPlan = () => [
    ...route("A3", "ship"), ...tag("A3", "5"),
    ...route("B1", "ship"), ...tag("B1", "4"),
    ...route("B2", "ship"), ...tag("B2", "3"),
    ...route("B3", "zero"), ...tag("B3", "0", PURPLE)
  ];
  const clearTurn = parts => parts.map(m => fadeOut(m));
  const focus = (ids, color = GOLD) => play(...pulses(ids, color));
  const focusPanel = (color = GOLD) => focus(["panel"], color);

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

  async function yourTurn(i, line1, line2) {
    const [x, y] = G.panel;
    const card = turnCard(x, y, G.pw, 3.5, line1, line2);
    const parts = [card.bg, card.head, card.a, card.b, card.track];
    await play(...noPanel(), ...[...parts, ...card.dots].map(m => fadeIn(m, 0.4)));
    const duration = Math.max(0.5, E(i) - S(i) - 0.4);
    await play(new M.LaggedStart(card.dots.map(m => fadeOut(m)), {
      lagRatio: 1, runTime: duration
    }));
    return parts;
  }



  function schoolLimit(key, label, color) {
    const [x, y] = BK[key];
    return mark("limit" + key, [x, y - 0.82], label, color);
  }

  function schoolBooks(keys) {
    return keys.flatMap(key => {
      const [x, y] = BK[key];
      const book = new M.RoundedRectangle({
        width: 0.36, height: 0.24, cornerRadius: 0.04, color: GOLD, strokeWidth: 1.4
      }).moveTo(pos(x - 0.58, y + 0.65));
      book.setFill(GOLD, 0.85);
      const spine = new M.Line({
        start: pos(x - 0.58, y + 0.55), end: pos(x - 0.58, y + 0.75), color: PANEL, strokeWidth: 1.2
      });
      return put("book" + key, group(book, spine));
    });
  }


  await until(S(0));
  await play(...panel("A school book delivery", ["Classrooms → reading rooms"], PURPLE));

  await until(S(1));
  await focusPanel(PURPLE);

  await until(S(2));
  await play(fadeIn(places[0]), fadeIn(places[1]), ...schoolBooks(["c1", "c2"]), ...panel("Classrooms", ["Each sends one book"], PURPLE));

  await until(S(3));
  await play(fadeIn(places[2]), fadeIn(places[3]), ...panel("Reading rooms", ["Each needs one book"], GOLD));

  await until(S(4));
  await play(...["d1", "d2"].flatMap(k => bRoute(k, "unused")), ...panel("Direct routes", ["Straight across"], GREEN));

  await until(S(5));
  await play(...["x1", "x2"].flatMap(k => bRoute(k, "unused")), ...panel("Crossed routes", ["Across to the other room"], C.cyan));

  await until(S(6));
  await play(...["d1", "d2", "x1", "x2"].flatMap(k => bTag(k, "2", GOLD)), ...panel("Every route", ["2 coins per book"], GOLD));

  await until(S(7));
  await focus(["btd1", "btd2", "btx1", "btx2"]);

  await until(S(8));
  await play(...pulses(["brd1", "brd2", "brx1", "brx2"], TEAL), ...panel("The decision", ["Books on each route"], TEAL));

  await until(S(9));
  await play(...panel("Goal", ["Minimize the total bill"], GOLD));

  await until(S(10));
  await play(...schoolLimit("c1", "has 1", PURPLE), ...schoolLimit("c2", "has 1", PURPLE));

  await until(S(11));
  await play(...schoolLimit("r1", "needs 1", GOLD), ...schoolLimit("r2", "needs 1", GOLD));

  await until(S(12));
  await play(...drop("bookc1", "bookc2"), ...panel("The school model", ["x11, x12, x21, x22", "Books on the four routes"], TEAL));

  await until(S(13));
  await play(...panel("Minimize cost", ["2(x11 + x12 + x21 + x22)"], TEAL));

  await until(S(14));
  await play(...pulses(["limitc1", "limitc2"], PURPLE), ...panel("Classroom limits", ["x11 + x12 = 1", "x21 + x22 = 1"], TEAL));

  await until(S(15));
  await play(...pulses(["limitr1", "limitr2"]), ...panel("Reading room limits", ["x11 + x21 = 1", "x12 + x22 = 1"], TEAL));

  await until(S(16));
  await play(...panel("Nonnegative amounts", ["x ≥ 0 on every route"], TEAL));

  await until(S(17));
  await play(...drop("limitc1", "limitc2", "limitr1", "limitr2"), ...bRoute("d1", "direct"), ...bRoute("d2", "direct"), ...panel("Plan 1: direct", [], GREEN));
  await books(["d1", "d2"], GREEN);

  await until(S(18));
  await play(...panel("Plan 1: direct", ["2 + 2 = 4 coins"], GREEN));

  await until(S(19));
  await play(...bRoute("d1", "unused"), ...bRoute("d2", "unused"), ...bRoute("x1", "crossed"), ...bRoute("x2", "crossed"), ...panel("Plan 2: crossed", [], C.cyan));
  await books(["x1", "x2"], C.cyan);

  await until(S(20));
  await play(pulse(places[2], GOLD), pulse(places[3], GOLD), ...panel("Plan 2: crossed", ["Each room gets one book"], C.cyan));

  await until(S(21));
  await play(...panel("Plan 2: crossed", ["2 + 2 = 4 coins"], C.cyan));

  await until(S(22));
  await play(...pulses(["btd1", "btd2", "btx1", "btx2"]), ...panel("Lowest possible", ["At least 2 coins per book"], GOLD));

  await until(S(23));
  await play(...panel("Lowest possible", ["2 books × 2 coins = 4 coins"], GOLD));

  await until(S(24));
  await play(...bRoute("d1", "direct"), ...bRoute("d2", "direct"), ...panel("Both cheapest", ["Alternative optimal solutions"], GOLD));

  await until(S(25));
  await play(...bTag("x1", "3", ORANGE), ...bTag("x2", "3", ORANGE), ...panel("New crossed price", ["3 coins per book"], ORANGE));

  await until(S(26));
  await focus(["btx1", "btx2"], ORANGE);

  await until(S(27));
  const booksTurn = await yourTurn(27, "Crossed plan", "3 + 3 = ?");

  await until(S(28));
  await play(...clearTurn(booksTurn), ...panel("Crossed plan", ["3 + 3 = 6 coins"], ORANGE));

  await until(S(29));
  await play(...panel("Compare the plans", [["Direct: 2 + 2 = 4", GREEN], ["Crossed: 3 + 3 = 6", ORANGE]], GOLD));

  await until(S(30));
  await play(...bRoute("x1", "unused"), ...bRoute("x2", "unused"), ...panel("Direct is cheapest", ["4 < 6 coins"], GREEN));

  await until(S(31));
  await focus(["btx1", "btx2"], ORANGE);

  await until(S(32));
  await play(...places.map(p => fadeOut(p)), ...drop("brd1", "brd2", "brx1", "brx2", "btd1", "btd2", "btx1", "btx2"), ...noPanel());
  await play(...showNodes(), ...proposedPlan(), ...panel("Two zero ideas", [], GOLD));

  await until(S(33));
  await play(...pulses(["rB3", "tB3"], PURPLE), ...panel("Zero basic route", ["B3 carries 0 crates"], PURPLE));

  await until(S(34));
  await play(...pulses(["rB3"], PURPLE), ...panel("Zero basic route", ["Keeps the tree connected"], PURPLE));

  await until(S(35));
  await play(...panel("A tie can create a zero route", ["Two minus routes reach 0"], PURPLE));

  await until(S(36));
  await play(...route("A1", "unused", true), ...tag("A1", "cost 0", GOLD));

  await until(S(37));
  await play(...badge("A1", "0", GOLD), ...panel("Zero reduced cost", ["A1 is an unused route"], GOLD));

  await until(S(38));
  await play(...pulses(["bA1"]), ...panel("Zero reduced cost", ["The bill stays the same"], GOLD));

  await until(S(39));
  await play(...pulses(["tB3"], PURPLE), ...pulses(["bA1"]), ...panel("Two zero ideas", [["B3: 0 crates on a basic route", PURPLE], ["A1: 0 reduced cost", GOLD]], GOLD));

  await until(S(40));
  await focusPanel();

  await until(S(41));
  await focusPanel();

  await until(S(42));
  await play(...pulses(["tB3", "rB3"], PURPLE), ...panel("When the shift ties", ["Keep one empty basic route"], PURPLE));

  await until(S(43));
  await play(...pulses(["bA1"]), ...panel("When reduced cost is zero", ["Another plan can cost the same"], GOLD));

  await until(S(44));
  await play(...panel("Check the second plan", ["Loop • safe shift • final bill"], GREEN));

  await until(S(45));
  await focusPanel(GREEN);

  await until(S(46));
  await play(...panel("Practise", ["Open the application", "Link in the description"], TEAL));

  await finish(46);
}
