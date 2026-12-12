// STEP 08
export default async function (L) {
  const { M, S, E, until, play, T, P, C } = L;
  const mapX = P ? 0 : -2.2;
  const mapY = P ? 1.18 : -0.3;
  const panelX = P ? 0 : 4.22;
  const panelY = P ? -3.83 : -0.3;
  const panelW = P ? 6.96 : 4.72;
  const panelH = P ? 2.52 : 4.5;
  const neutral = '#60729d';
  const point = (x, y) => [x, y, 0];
  const place = (shape, x, y) => { shape.moveTo(point(x, y)); return shape; };
  const group = (...items) => new M.VGroup(...items);

  function rect(x, y, width, height, color, fill = C.card, opacity = 1, radius = 0.15) {
    const shape = new M.RoundedRectangle({ width, height, cornerRadius: radius, color, strokeWidth: 1.6 });
    shape.setFill(fill, opacity);
    return place(shape, x, y);
  }

  function disc(x, y, radius, color, opacity = 1) {
    const shape = new M.Circle({ radius, color, strokeWidth: 1.5 });
    shape.setFill(color, opacity);
    return place(shape, x, y);
  }

  function text(s, size, color, x, y, width, mono = false, bold = false) {
    const label = T(s, size, color, mono, bold);
    if (label.getWidth() > width) label.scale(width / label.getWidth());
    return place(label, x, y);
  }

  function line(a, b, color, strokeWidth = 2, dashed = false) {
    const options = { start: point(...a), end: point(...b), color, strokeWidth };
    return dashed ? new M.DashedLine({ ...options, dashLength: 0.14 }) : new M.Line(options);
  }

  function picture(x, y, id, farm) {
    const badge = rect(x, y - 0.36, 0.57, 0.36, C.cyan);
    const label = text(id, 22, C.ink, x, y - 0.35, 0.4, true, true);
    if (farm) {
      const tank = rect(x, y + 0.14, 0.66, 0.61, C.cyan, '#214c66');
      const water = line([x - 0.24, y + 0.09], [x + 0.24, y + 0.09], C.cyan);
      const lid = line([x - 0.36, y + 0.39], [x + 0.36, y + 0.39], C.ink);
      const spout = line([x + 0.33, y + 0.02], [x + 0.50, y + 0.02], C.cyan, 3);
      return group(tank, water, lid, spout, badge, label);
    }
    const building = rect(x, y + 0.09, 0.76, 0.66, '#92a5d1', '#273657');
    const roof = new M.Polygon({
      vertices: [point(x - 0.43, y + 0.37), point(x, y + 0.62), point(x + 0.43, y + 0.37)],
      color: C.violet, strokeWidth: 1.5
    });
    roof.setFill('#483975', 1);
    const windows = [-0.20, 0, 0.20].map(dx => rect(x + dx, y + 0.19, 0.13, 0.15, C.amber, C.amber, 0.77, 0.02));
    return group(building, roof, ...windows, badge, label);
  }

  function makeMap(farm) {
    const names = farm ? 'PQRU' : 'SABT';
    const xy = [[P ? -2.50 : -2.85, 0], [0, P ? 1.90 : 1.34],
      [0, P ? -1.90 : -1.34], [P ? 2.50 : 2.85, 0]];
    const points = Object.fromEntries([...names].map((id, i) => [id, [mapX + xy[i][0], mapY + xy[i][1]]]));
    const pairs = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3]];
    const lengths = farm ? [3, 4, 5, 6, 7] : [2, 5, 1, 6, 2];
    const nodes = Object.fromEntries(Object.entries(points).map(([id, [x, y]]) => {
      const dot = disc(x, y, 0.29, C.cyan, 0.14);
      return [id, {
        building: picture(x, y, id, farm),
        symbol: group(dot, text(id, 24, C.ink, x, y + 0.02, 0.45, true, true))
      }];
    }));
    const routeEnds = (a, b, inset) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
      return [[a[0] + dx * inset / d, a[1] + dy * inset / d], [b[0] - dx * inset / d, b[1] - dy * inset / d]];
    };
    const edges = Object.fromEntries(pairs.map(([a, b], i) => {
      const id = names[a] + names[b];
      const first = points[names[a]], second = points[names[b]];
      const [start, end] = routeEnds(first, second, 0.33);
      const [sketchStart, sketchEnd] = routeEnds(first, second, 0.56);
      const lift = i === 0 || i === 3 ? 0.27 : -0.27;
      const x = (first[0] + second[0]) / 2 + (i === 2 ? 1.14 : 0);
      const y = (first[1] + second[1]) / 2 + (i === 2 ? 0 : lift);
      const label = group(rect(x, y, 0.83, 0.41, C.grid, C.bg),
        text(lengths[i] + ' m', 19, C.ink, x, y + 0.015, 0.66, true));
      return [id, {
        sketch: line(sketchStart, sketchEnd, neutral, 2, true),
        route: line(start, end, neutral, 2, true),
        label: i === 2
          ? group(line([x - 0.97, y], [x - 0.42, y], neutral, 1.4), label)
          : label,
        length: lengths[i],
        trace: (color, reverse = false) => reverse ? line(end, start, color, 5) : line(start, end, color, 5)
      }];
    }));
    const mapW = P ? 6.96 : 8.42;
    const mapH = P ? 6.95 : 4.50;
    const ground = rect(mapX, mapY, mapW, mapH, C.grid, farm ? '#132339' : '#111b32');
    const title = text(farm ? 'FARM  /  WATER STATIONS' : 'CAMPUS  /  BUILDINGS', 19, C.muted,
      P ? mapX : mapX - 2.38, mapY + mapH / 2 - 0.30, P ? mapW - 0.60 : 2.95, true, true);
    const scenery = farm ? group(
      rect(mapX + 2.47, mapY + 1.35, 1.25, 0.55, '#335751', '#173936'),
      ...[-0.15, 0, 0.15].map(dy => line(
        [mapX + 1.99, mapY + 1.35 + dy], [mapX + 2.95, mapY + 1.35 + dy], '#437361', 1.4))
    ) : null;
    return { points, nodes, edges, ground, title, scenery };
  }

  // Adapted from the approved V1 YOUR TURN card. Only the dots fade during the pause.
  function turnCard(line1, line2) {
    const cx = panelX, cy = panelY, w = panelW, h = panelH;
    const bg = rect(cx, cy, w, h, C.amber, C.card, 0.96, 0.22);
    const head = text('YOUR TURN', 30, C.amber, cx, cy + h / 2 - 0.43, w - 0.6, false, true);
    const a = text(line1, 39, C.ink, cx, cy + 0.23, w - 0.6, true);
    const b = text(line2, 36, C.ink, cx, cy - 0.28, w - 0.6, true);
    const r = 0.235, ry = cy - h / 2 + 0.41;
    const track = disc(cx, ry, r, C.grid, 0);
    const dots = Array.from({ length: 12 }, (_, k) => {
      const angle = Math.PI / 2 - k * Math.PI / 6;
      return disc(cx + r * Math.cos(angle), ry + r * Math.sin(angle), 0.045, C.amber);
    });
    return { parts: [bg, head, a, b, track], dots };
  }

  const live = new Set();
  const mapBits = new Set();
  const panel = rect(panelX, panelY, panelW, panelH, C.grid);
  const installed = new Map();
  const traces = new Map();
  const cards = new Map();
  let graph, pictured, note = [], card, component, cut;
  let duration, transitions;

  function enter(obj, onMap = false, draw = false) {
    if (live.has(obj)) return;
    live.add(obj);
    if (onMap) mapBits.add(obj);
    if (transitions.get(obj)?.kind === 'leave') {
      transitions.delete(obj);
    } else {
      const animation = draw ? new M.Create(obj, { runTime: duration }) : new M.FadeIn(obj, { runTime: duration });
      transitions.set(obj, { kind: 'enter', animation });
    }
  }

  function leave(obj) {
    if (!live.delete(obj)) return;
    mapBits.delete(obj);
    if (transitions.get(obj)?.kind === 'enter') {
      transitions.delete(obj);
    } else {
      transitions.set(obj, { kind: 'leave', animation: new M.FadeOut(obj, { runTime: duration }) });
    }
  }

  function emphasis(items, color) {
    for (const item of new Set(items)) {
      if (!live.has(item) || transitions.has(item)) continue;
      const animation = new M.Indicate(item, { color, scaleFactor: 1.035, runTime: duration });
      transitions.set(item, { kind: 'focus', animation });
    }
  }

  function loadMap(placeName, style) {
    graph = makeMap(placeName === 'farm');
    pictured = style === 'picture';
    enter(graph.ground, true);
    enter(graph.title, true);
    if (graph.scenery) enter(graph.scenery, true);
    for (const node of Object.values(graph.nodes)) enter(pictured ? node.building : node.symbol, true);
    if (!pictured) routes('all', true);
  }

  const edgeIds = ids => ids === 'all' ? Object.keys(graph.edges) : ids.split(' ');

  function routes(ids, labels) {
    for (const id of edgeIds(ids)) {
      const edge = graph.edges[id];
      enter(pictured ? edge.sketch : edge.route, true, true);
      if (labels) enter(edge.label, true);
    }
  }

  function toModel() {
    if (!pictured) return;
    pictured = false;
    for (const node of Object.values(graph.nodes)) {
      leave(node.building);
      enter(node.symbol, true);
    }
    for (const edge of Object.values(graph.edges)) {
      leave(edge.sketch);
      enter(edge.route, true);
    }
  }

  function select(ids, showUnused = true) {
    const chosen = new Set(ids.split(' '));
    for (const [id, edge] of Object.entries(graph.edges)) {
      if (chosen.has(id)) {
        if (!installed.has(id)) {
          const cable = edge.trace(C.green);
          installed.set(id, cable);
          enter(cable, true, true);
        }
        enter(edge.label, true);
        leave(edge.route);
      } else {
        leave(installed.get(id));
        installed.delete(id);
        if (showUnused) {
          enter(edge.route, true);
          enter(edge.label, true);
        } else {
          leave(edge.route);
          leave(edge.label);
        }
      }
    }
  }

  function trace(ids = '', tone = 'amber') {
    const requested = new Set(ids ? ids.split(' ') : []);
    for (const [id, mark] of traces) {
      if (requested.has(id) && mark.tone === tone) continue;
      leave(mark.line);
      traces.delete(id);
    }
    for (const id of requested) {
      if (traces.has(id)) continue;
      const forward = Boolean(graph.edges[id]);
      const edge = graph.edges[forward ? id : [...id].reverse().join('')];
      const segment = edge.trace(C[tone], !forward);
      traces.set(id, { line: segment, tone });
      enter(segment, true, true);
    }
  }

  function outline(ids, tone, isCut) {
    const old = isCut ? cut : component;
    leave(old);
    let region;
    if (ids) {
      const pts = [...ids].map(id => graph.points[id]);
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      const left = Math.min(...xs), right = Math.max(...xs);
      const bottom = Math.min(...ys), top = Math.max(...ys);
      const pad = isCut ? 0.69 : 0.51;
      region = rect((left + right) / 2, (bottom + top) / 2,
        right - left + 2 * pad, top - bottom + 2 * pad, C[tone], C[tone], isCut ? 0 : 0.065, 0.34);
      enter(region, true);
    }
    if (isCut) cut = region; else component = region;
  }

  function display(title, detail = '', tone = 'cyan') {
    note.forEach(leave);
    const y = panelY + (P ? 0.76 : 1.43);
    note = [text(title, P ? 25 : 28, C[tone], panelX, y, panelW - 0.48, false, true)];
    if (detail) note.push(text(detail, P ? 31 : 35, C.ink, panelX, y - (P ? 0.51 : 0.68), panelW - 0.50, false, true));
    note.forEach(obj => enter(obj));
  }

  function queue(order, ids) {
    if (!order) {
      cards.forEach(leave);
      cards.clear();
      return;
    }
    for (const id of ids.split(' ')) {
      if (cards.has(id)) continue;
      const i = order.split(' ').indexOf(id);
      const x = panelX + (i - 2) * (P ? 1.22 : 0.84);
      const y = panelY - (P ? 0.57 : 0.75);
      const w = P ? 1.10 : 0.76;
      const tile = group(rect(x, y, w, 0.89, neutral, C.bg),
        text(id, 19, C.cyan, x, y + 0.20, w - 0.12, true, true),
        text(graph.edges[id].length + ' m', 18, C.ink, x, y - 0.19, w - 0.12, true));
      cards.set(id, tile);
      enter(tile);
    }
  }

  function focus(keys, tone = 'amber') {
    const items = [];
    for (const key of keys.split(' ')) {
      if (key === 'note') items.push(...note);
      else if (key === 'map') items.push(graph.title);
      else if (key === 'component') items.push(component);
      else if (key === 'cut') items.push(cut);
      else if (key === 'cards') items.push(...cards.values());
      else if (key === 'trace') items.push(...Array.from(traces.values(), mark => mark.line));
      else if (graph.nodes[key]) items.push(graph.nodes[key][pictured ? 'building' : 'symbol']);
      else if (graph.edges[key]) {
        const edge = graph.edges[key];
        items.push(installed.get(key) || (pictured ? edge.sketch : edge.route), edge.label, cards.get(key));
      }
    }
    emphasis(items, C[tone]);
  }

  function clearMap() {
    mapBits.forEach(leave);
    installed.clear();
    traces.clear();
    component = undefined;
    cut = undefined;
  }

  function turn(a, b) {
    note.forEach(leave);
    leave(panel);
    for (const tile of cards.values()) leave(tile);
    card = turnCard(a, b);
    card.parts.concat(card.dots).forEach(obj => enter(obj));
  }

  function endTurn() {
    card.parts.forEach(leave);
    enter(panel);
    for (const tile of cards.values()) enter(tile);
    card = undefined;
  }

  const beats = [
    /*  0 */ [["map", "campus", "model"], ["panel"], ["note", "Minimum spanning trees"]],
    /*  1 */ [["focus", "S A B T", "cyan"]],
    /*  2 */ [["note", "Connect every building", "Use the least cable"]],
    /*  3 */ [["select", "AB SA BT", false], ["note", "Minimum spanning tree"]],
    /*  4 */ [["note", "Spanning", "Reaches every building"], ["focus", "S A B T", "cyan"]],
    /*  5 */ [["note", "Minimum", "Smallest total length"], ["focus", "AB SA BT", "green"]],
    /*  6 */ [["note", "Tree", "Connected, no cycle"], ["focus", "AB SA BT", "green"]],
    /*  7 */ [["note", "4 buildings", "3 cables"]],
    /*  8 */ [["note", "n buildings", "n − 1 cables"]],
    /*  9 */ [["note", "Two methods", "Kruskal and Prim"]],
    /* 10 */ [["queue", "AB SA BT SB AT", "AB SA BT SB AT"], ["note", "Kruskal", "Shortest to longest"]],
    /* 11 */ [["queue"], ["component", "AB"], ["note", "Accept a cable", "When it joins components"], ["focus", "SA BT"]],
    /* 12 */ [["select", "SA"], ["component", "SA"], ["note", "Prim", "Grow one group"]],
    /* 13 */ [["focus", "AB SB AT"], ["note", "Shortest cable", "Leaving the group"]],
    /* 14 */ [["select", "SA AB"], ["component", "SAB"], ["cut", "T"], ["note", "Cut property"]],
    /* 15 */ [["note", "A shortest crossing cable", "Can belong to a minimum tree"], ["focus", "AT BT"]],
    /* 16 */ [["cut"], ["component", "SABT"], ["select", "AB SA BT", false], ["note", "Campus tree", "AB, SA and BT"]],
    /* 17 */ [["note", "Campus total", "1 + 2 + 2 = 5 m"], ["focus", "AB SA BT", "green"]],
    /* 18 */ [["replace", "farm", "model"], ["select", "PQ PR QU", false], ["note", "Farm tree", "PQ, PR and QU"]],
    /* 19 */ [["note", "Farm total", "3 + 4 + 6 = 13 m"], ["focus", "PQ PR QU", "green"]],
    /* 20 */ [["focus", "P Q R U", "cyan"]],
    /* 21 */ [["focus", "note"]],
    /* 22 */ [["note", "Minimize the sum", "Of installed lengths"], ["focus", "PQ PR QU", "green"]],
    /* 23 */ [["trace", "QP PR"], ["note", "One route", "Q → P → R"]],
    /* 24 */ [["trace"], ["select", "PQ PR", false], ["component", "PQR"], ["note", "Disconnected network", "No spanning tree"]],
    /* 25 */ [["select", "PQ PR QU"], ["component", "PQRU"], ["note", "Check reachability"]],
    /* 26 */ [["select", "PQ PR QU", false], ["note", "Choose short connections", "Avoid cycles"], ["focus", "P Q R U", "green"]],
    /* 27 */ [["note", "Check connectivity", "Add the selected lengths"], ["focus", "PQ PR QU", "green"]],
    /* 28 */ [["replace", "campus", "model"], ["queue", "AB SA BT SB AT", "AB SA BT SB AT"], ["note", "Practise Kruskal", "Start with the shortest"]],
    /* 29 */ [["queue"], ["component", "S"], ["note", "Practise Prim", "Start at S"], ["focus", "S"]],
    /* 30 */ [["component"], ["cut", "T"], ["note", "Practise the cut rule", "Find the shortest crossing"], ["focus", "AT BT"]],
    /* 31 */ [["note", "Practise in the application", "Link in the description"]],
  ];
  const actions = {
    map: loadMap, routes, model: toModel, select, trace, note: display, queue, focus, turn, endTurn,
    weight: id => enter(graph.edges[id].label, true),
    component: (ids, color = 'cyan') => outline(ids, color, false),
    cut: ids => outline(ids, 'violet', true),
    panel: () => enter(panel),
    remove: ids => {
      for (const id of edgeIds(ids)) {
        leave(graph.edges[id].route);
        leave(graph.edges[id].label);
      }
    }
  };

  for (let i = 0; i < beats.length; i++) {
    await until(S(i));
    duration = Math.max(0.04, Math.min(0.42, (E(i) - S(i)) * 0.30));
    transitions = new Map();
    for (const [action, ...args] of beats[i]) {
      if (action === 'replace') {
        clearMap();
        await play(...Array.from(transitions.values(), entry => entry.animation));
        transitions = new Map();
        loadMap(...args);
      } else {
        actions[action](...args);
      }
    }
    await play(...Array.from(transitions.values(), entry => entry.animation));
    if (card && beats[i][0][0] === 'turn') {
      const remaining = Math.max(0.04, E(i) - S(i) - duration);
      await play(new M.LaggedStart(card.dots.map(dot => new M.FadeOut(dot)), { lagRatio: 1, runTime: remaining }));
      card.dots.forEach(dot => live.delete(dot));
    }
  }

  const last = beats.length - 1;
  const exit = Math.min(0.34, (E(last) - S(last)) * 0.35);
  await until(E(last) - exit);
  await play(...[...live].map(obj => new M.FadeOut(obj, { runTime: exit })));
}

