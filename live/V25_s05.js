// STEP 05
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
  const allSides = ["sA", "sB", "s1", "s2", "s3"];
  const routePulses = (keys, color) => pulses(keys.map(key => "r" + key), color);
  const paintRoutes = (keys, kind) => keys.flatMap(key => route(key, kind));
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


  await until(S(0));
  await play(...showNodes(), ...proposedPlan(), ...panel("Same lowest cost?", ["Two different shipping plans"], GOLD));

  await until(S(1));
  await focusPanel();

  await until(S(2));
  await play(...panel("Alternative optimal solutions", ["Different plans", "Same lowest cost"], GOLD));

  await until(S(3));
  await focusPanel();

  await until(S(4));
  await play(...routePulses(activeRoutes));

  await until(S(5));
  await play(...route("A1", "unused", true), ...tag("A1", "cost 3", MUTED), ...panel("Free shipping on A1", [], GOLD));

  await until(S(6));
  await play(...tag("A1", "cost 0", GOLD), ...panel("New A1 price", ["3 coins → 0 coins"], GOLD));

  await until(S(7));
  await play(...routePulses(activeRoutes, MUTED));

  await until(S(8));
  await play(...pulses(["rA1", "tA1"]), ...panel("Bill still 29 coins", ["A1 carries nothing"], GOLD));

  await until(S(9));
  await focus(["rA1"], MUTED);

  await until(S(10));
  await play(...routePulses(activeRoutes, TEAL), ...panel("Potentials unchanged", ["Basic route costs are the same"], TEAL));

  await until(S(11));
  await play(...side("A", "0"), ...side("1", "0"), ...panel("Unchanged potentials", ["Depot A = 0", "Shop 1 = 0"], TEAL));

  await until(S(12));
  await focus(["tA1"]);

  await until(S(13));
  await play(...badge("A1", "0", GOLD), ...panel("A1 reduced cost", ["0 − 0 − 0 = 0"], GOLD));

  await until(S(14));
  await focus(["bA1"]);

  await until(S(15));
  await play(...route("A2", "unused"), ...badge("A2", "+8", GREEN), ...panel("A2 reduced cost", ["Still +8"], GREEN));

  await until(S(16));
  await play(...pulses(["bA1", "bA2"], GREEN), ...panel("No negative reduced costs", ["29 coins is still lowest"], GREEN));

  await until(S(17));
  await focus(["bA1"]);

  await until(S(18));
  await play(...panel("Reduced cost", [["Negative: saves money", GREEN], ["Positive: raises the bill", ORANGE]], GOLD));

  await until(S(19));
  await play(...pulses(["bA1"]), ...panel("Zero reduced cost", ["The bill stays the same"], GOLD));

  await until(S(20));
  await play(...dropRoute("A2"), ...drop(...allSides, "bA1"), ...route("A1", "plus", true), ...panel("Add A1 to the tree", ["One closed loop"], GOLD));

  await until(S(21));
  await play(...routePulses(["A1"], GREEN));
  await play(...routePulses(["B1", "B3", "A3"]), ...panel("Closed loop", ["A1 → B1 → B3 → A3 → A1"], GOLD));

  await until(S(22));
  await play(...route("B1", "minus"), ...route("B3", "plus"), ...route("A3", "minus"), ...badge("A1", "+", GREEN), ...badge("B1", "−", ORANGE), ...badge("B3", "+", GREEN), ...badge("A3", "−", ORANGE), ...panel("Loop signs", [["+  Add crates", GREEN], ["−  Remove crates", ORANGE]], GOLD));

  await until(S(23));
  await play(...panel("One crate moved", ["What changes on the bill?"], GOLD));

  await until(S(24));
  await play(...tag("A1", "cost 0", GOLD), ...tag("B1", "cost 4", GOLD), ...panel("One crate moved", [["A1: +0", GREEN], ["B1: −4", ORANGE]], GOLD));

  await until(S(25));
  await play(...tag("B3", "cost 6", GOLD), ...tag("A3", "cost 2", GOLD), ...panel("One crate moved", [["A1: +0", GREEN], ["B1: −4", ORANGE], ["B3: +6", GREEN], ["A3: −2", ORANGE]], GOLD));

  await until(S(26));
  await play(...panel("Cost change", ["0 − 4 = −4", "−4 + 6 = 2"], GOLD));

  await until(S(27));
  await play(...panel("Cost change", ["2 − 2 = 0 coins per crate"], GOLD));

  await until(S(28));
  await focusPanel();

  await until(S(29));
  await play(...routePulses(["A1", "B1", "B3", "A3"]), ...panel("Bill unchanged", ["Zero change per crate"], GOLD));

  await until(S(30));
  await focus(["bB1", "bA3"], ORANGE);

  await until(S(31));
  await play(...tag("A1", "0", TEAL), ...tag("B1", "4", INDIGO), ...tag("B3", "0", PURPLE), ...tag("A3", "5", TEAL), ...panel("Loads on the minus routes", ["B1: 4 crates", "A3: 5 crates"], ORANGE));

  await until(S(32));
  await play(...panel("Safe shift", ["min(4, 5) = 4 crates"], GOLD));

  await until(S(33));
  await play(...pulses(["bB1"], ORANGE), ...panel("B1 will leave", ["Only B1 reaches 0"], ORANGE));

  await until(S(34));
  await play(...tag("A1", "4", TEAL), ...tag("B1", "0", INDIGO), ...panel("Move 4", ["A1: 0 + 4 = 4", "B1: 4 − 4 = 0"], GOLD));
  await ship("A1", 4, GREEN, 0.8);

  await until(S(35));
  await play(...tag("B3", "4", INDIGO), ...tag("A3", "1", TEAL), ...pulses(["tB2"], INDIGO), ...panel("Move 4", ["B3: 0 + 4 = 4", "A3: 5 − 4 = 1", "B2 stays at 3"], GOLD));

  await until(S(36));
  await play(...drop("bA1", "bB1", "bB3", "bA3", "tB1"), ...route("B1", "unused"), ...paintRoutes(["A1", "A3", "B3"], "ship"), ...side("A", "sends 5", TEAL), ...panel("Check the depots", ["A: 4 + 1 = 5"], TEAL));

  await until(S(37));
  await play(...side("B", "sends 7", INDIGO), ...panel("Check the depots", ["A: 4 + 1 = 5", "B: 0 + 3 + 4 = 7"], TEAL));

  await until(S(38));
  await play(...sides({ 1: "gets 4", 2: "gets 3", 3: "gets 5" }), ...panel("Check the shops", ["Shop 1: 4  •  Shop 2: 3", "Shop 3: 1 + 4 = 5"], GOLD));

  await until(S(39));
  await play(...pulses(allSides, GREEN), ...panel("New plan is feasible", ["Every total matches"], GREEN));

  await until(S(40));
  await play(...drop(...allSides), ...panel("Find the new bill", ["A1 is free"], GOLD));

  await until(S(41));
  await play(...tag("A1", "4 × 0", GOLD), ...tag("A3", "1 × 2", GOLD), ...tag("B2", "3 × 1", GOLD), ...tag("B3", "4 × 6", GOLD));

  await until(S(42));
  const billTurn = await yourTurn(42, "Find the new bill", "4×0 + 1×2 + 3×1 + 4×6");

  await until(S(43));
  await play(...clearTurn(billTurn), ...pulses(["tA1"]), ...panel("New bill", ["A1: 4 × 0 = 0"], GOLD));

  await until(S(44));
  await play(...pulses(["tA3", "tB2"]), ...panel("New bill", ["A1: 4 × 0 = 0", "A3: 1 × 2 = 2", "B2: 3 × 1 = 3"], GOLD));

  await until(S(45));
  await play(...pulses(["tB3"]), ...panel("New bill", ["A1: 4 × 0 = 0", "A3: 1 × 2 = 2", "B2: 3 × 1 = 3", "B3: 4 × 6 = 24"], GOLD));

  await until(S(46));
  await play(...panel("New bill", ["0 + 2 + 3 = 5", "5 + 24 = 29 coins"], GOLD));

  await until(S(47));
  await play(...panel("Two plans", ["First plan: 29 coins", "Second plan: 29 coins"], GOLD));

  await until(S(48));
  await play(...panel("Alternative optimal solutions", ["Both plans cost 29 coins"], GOLD));

  await until(S(49));
  await focusPanel();

  await until(S(50));
  await play(...panel("A second cheapest plan", ["Zero reduced cost", "Positive safe shift"], GOLD));

  await until(S(51));
  await focusPanel(ORANGE);

  await until(S(52));
  await play(...panel("If a minus route has 0", ["Safe shift = 0"], ORANGE));

  await until(S(53));
  await play(...panel("Zero safe shift", ["Basic routes can change", "Every crate stays put"], PURPLE));

  await until(S(54));
  await focusPanel(PURPLE);

  await until(S(55));
  await play(...panel("A second cheapest plan", ["Zero reduced cost", "Positive safe shift", "Same bill"], GOLD));

  await until(S(56));
  await focusPanel();

  await finish(56);
}
