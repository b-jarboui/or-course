// STEP 01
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

  const allRoutes = ["A1", "A2", "A3", "B1", "B2", "B3"];
  const activeRoutes = ["A3", "B1", "B2", "B3"];
  const allSides = ["sA", "sB", "s1", "s2", "s3"];
  const routePulses = (keys, color) => pulses(keys.map(key => "r" + key), color);
  const paintRoutes = (keys, kind) => keys.flatMap(key => route(key, kind));
  const focus = (ids, color = GOLD) => play(...pulses(ids, color));
  const focusPanel = (color = GOLD) => focus(["panel"], color);


  const depotKeys = ["A", "B"];
  const shopKeys = ["1", "2", "3"];
  const freightCosts = { A1: 3, A2: 5, A3: 2, B1: 4, B2: 1, B3: 6 };
  const caseIds = SITES.map(k => "place" + k);

  function freightBuilding(k) {
    const [x, y] = G[k], depot = isDepot(k), color = depot ? DEPCOL[k] : GOLD;
    const offset = depot ? -0.72 : 0.72;
    const bx = x + offset;
    const by = y + 0.33;
    const box = (w, h, dx, dy, fill) => {
      const m = new M.Rectangle({ width: w, height: h, color, strokeWidth: 1.5 });
      m.setFill(fill, 0.94);
      return m.moveTo(pos(bx + dx, by + dy));
    };
    const wall = box(0.52, 0.46, 0, 0, PANEL);
    const door = box(0.22, 0.27, 0, -0.085, color);
    if (depot) {
      const roof = new M.Polygon({ vertices: [pos(bx - 0.34, by + 0.23), pos(bx, by + 0.47),
        pos(bx + 0.34, by + 0.23)], color, strokeWidth: 1.5 });
      roof.setFill(color, 0.76);
      return group(wall, door, roof);
    }
    const awning = box(0.64, 0.14, 0, 0.24, color);
    return group(wall, door, awning);
  }

  const caseSites = keys => keys.flatMap(k => [
    fadeIn(nodes[k]), ...put("place" + k, freightBuilding(k))
  ]);
  function priceTag(key) {
    const t = key[1] === "1" ? (key[0] === "A" ? 0.40 : 0.28) : key[1] === "2" ? 0.70 : 0.50;
    const [x, y] = lerp(key, t);
    const lift = key[1] === "1" ? 0.26 : key[1] === "3" ? -0.26 : (key[0] === "A" ? 0.17 : -0.17);
    return mark("price" + key, [x, y + lift], freightCosts[key] + " c", GOLD);
  }

  function model(title, lines, color = C.cyan) {
    return panel(title, lines, color);
  }


  await until(S(0));
  await play(...panel("Transportation problems", ["Special cases"], GOLD));

  await until(S(1));
  await focusPanel();

  await until(S(2));
  await play(...panel("Zero basic route", ["A link in the calculation"], PURPLE));

  await until(S(3));
  await play(...panel("Two cheapest plans", ["Different routes, equal cost"], GOLD));

  await until(S(4));
  await play(...panel("The freight case", ["Depots ship crates to shops"], TEAL));

  await until(S(5));
  await play(...caseSites(depotKeys));

  await until(S(6));
  await play(...caseSites(shopKeys));

  await until(S(7));
  await play(...side("A", "has 5", TEAL), ...side("B", "has 7", INDIGO));

  await until(S(8));
  await play(...pulses(["sA", "sB"], TEAL), ...panel("Supply", ["5 + 7 = 12 crates"], TEAL));

  await until(S(9));
  await play(...side("1", "needs 4"), ...side("2", "needs 3"));

  await until(S(10));
  await play(...side("3", "needs 5"));

  await until(S(11));
  await play(...pulses(["s1", "s2"]), ...panel("Demand", ["4 + 3 = 7 crates"], GOLD));

  await until(S(12));
  await play(...pulses(["s3"]), ...panel("Demand", ["4 + 3 + 5 = 12 crates"], GOLD));

  await until(S(13));
  await play(...panel("Balanced supply and demand", ["12 supplied = 12 needed"], GREEN));

  await until(S(14));
  await play(...paintRoutes(allRoutes, "unused"));

  await until(S(15));
  await play(...routePulses(allRoutes, MUTED), ...panel("Possible routes", ["2 × 3 = 6"], TEAL));

  await until(S(16));
  await play(...routePulses(["A3", "B2"], TEAL));

  await until(S(17));
  await focusPanel();

  await until(S(18));
  await play(...panel("Route prices", ["Coins per crate", "Shop 1    2    3"], GOLD));

  await until(S(19));
  await play(...priceTag("A1"), ...panel("Route prices", ["Shop 1    2    3", "A     3    ·    ·"], GOLD));

  await until(S(20));
  await play(...priceTag("A2"), ...priceTag("A3"), ...panel("Route prices", ["Shop 1    2    3", "A     3    5    2"], GOLD));

  await until(S(21));
  await play(...priceTag("B1"), ...panel("Route prices", ["Shop 1    2    3", "A     3    5    2", "B     4    ·    ·"], GOLD));

  await until(S(22));
  await play(...priceTag("B2"), ...priceTag("B3"), ...panel("Route prices", ["Shop 1    2    3", "A     3    5    2", "B     4    1    6"], GOLD));

  await until(S(23));
  await focus(["priceB2"]);

  await until(S(24));
  await play(...panel("Goal", ["Deliver all crates", "Minimize the total bill"], GOLD));

  await until(S(25));
  await focus(["sA", "sB"], TEAL);

  await until(S(26));
  await focus(["s1", "s2", "s3"]);

  await until(S(27));
  await play(...drop(...caseIds, ...allRoutes.map(k => "price" + k)), ...model("Transportation model", ["Route amounts in crates"]));

  await until(S(28));
  await play(...routePulses(allRoutes, TEAL), ...model("Six unknown amounts", ["xA1, xA2, xA3", "xB1, xB2, xB3"]));

  await until(S(29));
  await play(...model("Minimize total cost", ["3xA1 + 5xA2 + 2xA3", "+ 4xB1 + xB2 + 6xB3"], GOLD));

  await until(S(30));
  await play(...pulses(["sA"], TEAL), ...model("Depot limits", ["xA1 + xA2 + xA3 = 5"]));

  await until(S(31));
  await play(...pulses(["sB"], INDIGO), ...model("Depot limits", ["xA1 + xA2 + xA3 = 5", "xB1 + xB2 + xB3 = 7"]));

  await until(S(32));
  await play(...pulses(["s1"]), ...model("Shop limits", ["xA1 + xB1 = 4"], GOLD));

  await until(S(33));
  await play(...pulses(["s2", "s3"]), ...model("Shop limits", ["xA1 + xB1 = 4", "xA2 + xB2 = 3", "xA3 + xB3 = 5"], GOLD));

  await until(S(34));
  await play(...pulses(allSides, GREEN), ...model("Supply = demand", ["Every depot ships its supply", "Every shop gets its demand"], GREEN));

  await until(S(35));
  await play(...model("Nonnegative amounts", ["x ≥ 0 on every route"]));

  await until(S(36));
  await focus(allSides);

  await until(S(37));
  await play(...model("Five limits", ["2 depots + 3 shops = 5"]));

  await until(S(38));
  await play(...model("Transportation model", ["6 route amounts", "1 total cost to minimize", "5 supply and demand limits"]));

  await until(S(39));
  await play(...allRoutes.flatMap(dropRoute), ...panel("One proposed plan", ["Which routes carry crates?"], GOLD));

  await until(S(40));
  await play(...paintRoutes(["A3", "B1", "B2"], "ship"), ...noPanel());

  await until(S(41));
  await play(...routePulses(["A3"], TEAL), ...panel("Route A3", ["Depot A → Shop 3"], TEAL));

  await until(S(42));
  await play(...tag("A3", "5"), ...panel("A3", ["5 crates"], TEAL));
  await ship("A3", 5, TEAL, 0.85);

  await until(S(43));
  await play(...tag("B1", "4"), ...panel("B1", ["4 crates"], INDIGO));
  await ship("B1", 4, INDIGO, 0.85);

  await until(S(44));
  await play(...tag("B2", "3"), ...panel("B2", ["3 crates"], INDIGO));
  await ship("B2", 3, INDIGO, 0.85);

  await until(S(45));
  await focus(allSides, GREEN);

  await until(S(46));
  await play(...pulses(["sA", "sB"], TEAL), ...panel("Check the depots", ["A sends 5", "B sends 4 + 3 = 7"], TEAL));

  await until(S(47));
  await play(...pulses(["s1", "s2", "s3"]), ...panel("Check the shops", ["Shop 1: 4  •  Shop 2: 3", "Shop 3: 5"], GOLD));

  await until(S(48));
  await play(...panel("Feasible plan", ["All supply sent", "All demand met"], GREEN));

  await until(S(49));
  await play(...drop(...allSides), ...pulses(["rA3", "rB1", "rB2"], TEAL));

  await until(S(50));
  await play(...SITES.map(k => pulse(nodes[k], PURPLE)), ...panel("Connect all five sites", [], PURPLE));

  await until(S(51));
  await play(...panel("Basic route", ["A link kept for calculation"], PURPLE));

  await until(S(52));
  await focusPanel(PURPLE);

  await until(S(53));
  await play(...panel("Basis", ["The set of basic routes"], PURPLE));

  await until(S(54));
  await play(...panel("Tree", ["Connects every site", "No closed loop"], PURPLE));

  await until(S(55));
  await focusPanel(PURPLE);

  await until(S(56));
  await play(...panel("Links in a tree", ["Sites − 1"], PURPLE));

  await until(S(57));
  await play(...SITES.map(k => pulse(nodes[k], GOLD)));

  await until(S(58));
  await play(...panel("Links in a tree", ["5 − 1 = 4 links"], PURPLE));

  await until(S(59));
  await play(...routePulses(["A3", "B1", "B2"]), ...panel("One link missing", ["3 routes, 5 sites"], PURPLE));

  await until(S(60));
  await play(pulse(nodes.A, TEAL), pulse(nodes["3"], TEAL), ...routePulses(["A3"], TEAL));

  await until(S(61));
  await play(pulse(nodes.B, INDIGO), pulse(nodes["1"], INDIGO), pulse(nodes["2"], INDIGO), ...routePulses(["B1", "B2"], INDIGO));

  await until(S(62));
  await play(...panel("Two disconnected parts", [["A + shop 3", TEAL], ["B + shops 1, 2", INDIGO]], MUTED));

  await until(S(63));
  await play(...route("B3", "zero", true), ...panel("Route B3", ["Depot B → Shop 3"], PURPLE));

  await until(S(64));
  await play(...tag("B3", "0", PURPLE), ...panel("B3 = 0 crates", ["Joins the two parts"], PURPLE));

  await until(S(65));
  await play(...routePulses(["B3"], PURPLE), ...panel("One connected tree", ["No closed loop"], PURPLE));

  await until(S(66));
  await play(...routePulses(activeRoutes), ...panel("4 links = a tree", ["A3, B1, B2, B3"], GOLD));

  await until(S(67));
  await focus(["tB3", "tA3", "tB1", "tB2"]);

  await until(S(68));
  await play(...panel("Degenerate basis", [], PURPLE));

  await until(S(69));
  await play(...pulses(["tB3", "rB3"], PURPLE), ...panel("Degenerate basis", ["A basic route carries 0 crates"], PURPLE));

  await until(S(70));
  await focus(["rB3", "tB3"], PURPLE);

  await until(S(71));
  await focus(["tB3"], RED);

  await until(S(72));
  await play(...dropRoute("B3"), ...panel("Delete B3?", ["The tree splits in two"], RED));

  await until(S(73));
  await play(pulse(nodes.B, RED), ...routePulses(["B1", "B2"], RED));

  await until(S(74));
  await play(...route("B3", "zero"), ...tag("B3", "0", PURPLE), ...panel("Cost of the zero route", ["0 crates × any price = 0 coins"], GOLD));

  await until(S(75));
  await play(...panel("Still 12 crates", ["5 + 4 + 3 = 12", ["B3 adds 0", PURPLE]], GOLD));

  await until(S(76));
  await focus(["rB3", "tB3"], PURPLE);

  await until(S(77));
  await focusPanel();

  await finish(77);
}
