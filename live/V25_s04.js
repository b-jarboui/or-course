// STEP 04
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


  const activeRoutes = ["A3", "B1", "B2", "B3"];
  const routePulses = (keys, color) => pulses(keys.map(key => "r" + key), color);
  const focus = (ids, color = GOLD) => play(...pulses(ids, color));
  const focusPanel = (color = GOLD) => focus(["panel"], color);

  await until(S(0));
  await play(...showNodes(), ...route("B2", "ship"), ...route("B1", "plus"), ...route("A1", "minus"), ...route("A3", "plus"), ...route("B3", "minus"), ...tag("B2", "3"), ...tag("B1", "0"), ...tag("A1", "4"), ...tag("A3", "1"), ...tag("B3", "4"), ...badge("B1", "+", GREEN), ...badge("A1", "−", ORANGE), ...badge("A3", "+", GREEN), ...badge("B3", "−", ORANGE), ...panel("How many crates?", ["Look at the minus routes"], ORANGE));

  await until(S(1));
  await focus(["bA1", "bB3"], ORANGE);

  await until(S(2));
  await play(...pulses(["tA1", "tB3"], ORANGE), ...panel("Loads on the minus routes", ["A1: 4 crates", "B3: 4 crates"], ORANGE));

  await until(S(3));
  await focus(["tA1", "tB3"], ORANGE);

  await until(S(4));
  await play(...panel("Largest safe shift", ["min(4, 4) = 4 crates"], GOLD));

  await until(S(5));
  await focusPanel();

  await until(S(6));
  await play(...tag("B1", "4"), ...panel("B1", ["0 + 4 = 4"], GREEN));
  await ship("B1", 4, GREEN, 0.8);

  await until(S(7));
  await play(...tag("A1", "0", ORANGE), ...panel("A1", ["4 − 4 = 0"], ORANGE));

  await until(S(8));
  await play(...tag("A3", "5"), ...panel("A3", ["1 + 4 = 5"], GREEN));

  await until(S(9));
  await play(...tag("B3", "0", ORANGE), ...panel("B3", ["4 − 4 = 0"], ORANGE));

  await until(S(10));
  await focus(["rA1", "tA1", "rB3", "tB3"], ORANGE);

  await until(S(11));
  await play(...panel("A tie", ["Two routes reach 0"], ORANGE));

  await until(S(12));
  await focus(["tA1", "tB3"], ORANGE);

  await until(S(13));
  await play(...panel("Only one route leaves", [], GOLD));

  await until(S(14));
  await play(...panel("Basis", ["The links of the tree"], PURPLE));

  await until(S(15));
  await play(...pulses(["rB1"], GREEN), ...panel("Keep 4 links", ["B1 joins • one route leaves"], GOLD));

  await until(S(16));
  await play(...routePulses(["A3", "B1", "B2"], MUTED), ...panel("Without both", ["Only 3 links"], RED));

  await until(S(17));
  await play(...drop("bB1", "bA3", "bB3"), ...dropRoute("A1"), ...route("B1", "ship"), ...route("A3", "ship"), ...route("B3", "zero"), ...tag("B3", "0", PURPLE), ...panel("A1 leaves", [["B3 stays, with 0", PURPLE]], PURPLE));

  await until(S(18));
  await focus(["rB3", "tB3"], PURPLE);

  await until(S(19));
  await play(...routePulses(activeRoutes), ...panel("Four links, three shipments", [], GOLD));

  await until(S(20));
  await play(...dropRoute("B3"), ...panel("The other choice", ["B3 leaves"], MUTED));

  await until(S(21));
  await play(...route("A1", "zero"), ...tag("A1", "0", PURPLE), ...panel("The other choice", [["A1 stays, with 0", PURPLE]], PURPLE));

  await until(S(22));
  await play(...routePulses(["A3", "B1", "B2"]), ...panel("Either choice works", ["Same shipments"], GREEN));

  await until(S(23));
  await play(...dropRoute("A1"), ...route("B3", "zero"), ...tag("B3", "0", PURPLE));

  await until(S(24));
  await play(...routePulses(["A3", "B1", "B2"]), ...panel("Shipment", ["Carries crates"], GOLD));

  await until(S(25));
  await play(...pulses(["rB3"], PURPLE), ...panel("Basic route", ["A link in the calculation", "It can carry zero crates"], PURPLE));

  await until(S(26));
  await focus(["rB3", "tB3"], PURPLE);

  await until(S(27));
  await play(...panel("The saving", ["3 coins per moved crate"], GREEN));

  await until(S(28));
  await play(...panel("The saving", ["4 × 3 = 12 coins saved"], GREEN));

  await until(S(29));
  await play(...panel("New bill", ["41 − 12 = 29 coins"], GOLD));

  await until(S(30));
  await focusPanel();

  await until(S(31));
  await play(...panel("Savings check", ["41 − 29 = 12 coins"], GREEN));

  await until(S(32));
  await play(...pulses(["rB3", "tB3"], PURPLE), ...panel("The tie", ["Two reached 0", "One left, one stayed"], PURPLE));

  await until(S(33));
  await play(...panel("Degenerate basis", ["One basic route at zero"], PURPLE));

  await until(S(34));
  await focusPanel(PURPLE);

  await finish(34);
}
