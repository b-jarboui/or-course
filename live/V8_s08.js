// STEP 08
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;
  const { cyan, pink, amber, violet, ink, muted, grid, card } = C;
  const orange = '#ff9e64';
  const green = '#79dc94';
  const teal = '#46e2be';
  const coral = '#ff827f';
  const wood = '#c99a6b';
  const LAST = 60;

  const pt = (x, y, z = 0) => [x, y, z];
  const group = (...objects) => new M.VGroup(...objects);
  const move = (m, target, runTime = 0.8) => new M.Transform(m, target, { runTime });
  const indicate = (m, color = amber, scaleFactor = 1.05, runTime = 0.8) =>
    new M.Indicate(m, { color, scaleFactor, runTime });

  // ---------- visibility helpers ----------
  const visible = new Set();
  async function enter(objects, runTime = 0.45) {
    const fresh = objects.filter(m => !visible.has(m));
    if (!fresh.length) return;
    fresh.forEach(m => visible.add(m));
    await play(...fresh.map(m => new M.FadeIn(m, { runTime })));
  }
  async function leave(objects, runTime = 0.3) {
    const shown = objects.filter(m => visible.has(m));
    if (!shown.length) return;
    shown.forEach(m => visible.delete(m));
    await play(...shown.map(m => new M.FadeOut(m, { runTime })));
  }
  const clearAll = runTime => leave([...visible], runTime);
  async function pulse(objects, color = amber, scaleFactor = 1.05) {
    await play(...objects.map(m => indicate(m, color, scaleFactor)));
  }

  // ---------- drawing helpers ----------
  function label(s, size, color, center, width, height = 0.6, mono = false) {
    const m = T(s, size, color, mono, true);
    m.scale(Math.min(1, width / Math.max(0.001, m.getWidth()), height / Math.max(0.001, m.getHeight())));
    return m.moveTo(center);
  }
  function tagPill(s, color, center, width) {
    const m = pill(s, color, 20);
    m.scale(Math.min(1, width / Math.max(0.001, m.getWidth()), 0.42 / Math.max(0.001, m.getHeight())));
    return m.moveTo(center);
  }
  function box(width, height, center, color, fill = card, opacity = 0.96, strokeWidth = 1.6, radius = 0.15) {
    const m = new M.RoundedRectangle({ width, height, cornerRadius: radius, color, strokeWidth });
    m.setFill(fill, opacity);
    return m.moveTo(center);
  }
  function line(start, end, color, strokeWidth = 2, opacity = 1) {
    const m = new M.Line({ start, end, color, strokeWidth });
    if (opacity < 1) m.setStrokeOpacity(opacity);
    return m;
  }
  function disc(center, radius, color, opacity = 1, strokeWidth = 0) {
    const m = new M.Circle({ radius, color, strokeWidth });
    m.setFill(color, opacity);
    return m.moveTo(center);
  }
  function arrow(start, end, color, strokeWidth = 2.6, tip = 0.15) {
    const angle = Math.atan2(end[1] - start[1], end[0] - start[0]);
    const wing = o => pt(end[0] - tip * Math.cos(angle + o), end[1] - tip * Math.sin(angle + o), end[2] || 0);
    return group(line(start, end, color, strokeWidth), line(end, wing(0.47), color, strokeWidth), line(end, wing(-0.47), color, strokeWidth));
  }
  function glow(center, color = teal, radius = 0.105) {
    return group(disc(center, radius * 2.3, color, 0.18), disc(center, radius, color, 1));
  }
  function cross(center, color = coral, size = 0.14) {
    const [x, y] = center;
    return group(line(pt(x - size, y - size, 0.05), pt(x + size, y + size, 0.05), color, 4),
      line(pt(x - size, y + size, 0.05), pt(x + size, y - size, 0.05), color, 4));
  }
  function tick(center, color = green, size = 0.16) {
    const [x, y] = center;
    return group(line(pt(x - size, y, 0.05), pt(x - size * 0.3, y - size * 0.7, 0.05), color, 4),
      line(pt(x - size * 0.3, y - size * 0.7, 0.05), pt(x + size, y + size * 0.8, 0.05), color, 4));
  }
  function chairIcon(center, scale = 1, color = cyan) {
    const [x, y] = center;
    const q = (a, b) => pt(x + a * scale, y + b * scale, 0.025);
    const seat = new M.Polygon({ vertices: [q(-0.34, 0), q(0.22, 0), q(0.34, 0.12), q(-0.22, 0.12)], color, strokeWidth: 2.0 });
    seat.setFill(color, 0.24);
    return group(seat,
      line(q(-0.32, 0), q(-0.32, -0.45), color, 3.0), line(q(0.22, 0), q(0.22, -0.45), color, 3.0),
      line(q(0.34, 0.12), q(0.34, -0.33), color, 2.5), line(q(-0.32, 0), q(-0.32, 0.53), color, 3.0),
      line(q(-0.20, 0.12), q(-0.20, 0.65), color, 2.5), line(q(-0.32, 0.53), q(-0.20, 0.65), color, 3.0),
      line(q(-0.32, 0.34), q(-0.20, 0.46), color, 3.0));
  }
  function tableIcon(center, scale = 1, color = pink) {
    const [x, y] = center;
    const q = (a, b) => pt(x + a * scale, y + b * scale, 0.025);
    const top = new M.Polygon({ vertices: [q(-0.49, 0.18), q(0.32, 0.18), q(0.49, 0.37), q(-0.32, 0.37)], color, strokeWidth: 2.0 });
    top.setFill(color, 0.24);
    return group(top,
      line(q(-0.47, 0.18), q(-0.47, -0.43), color, 3.0), line(q(0.30, 0.18), q(0.30, -0.43), color, 3.0),
      line(q(0.47, 0.36), q(0.47, -0.25), color, 2.5), line(q(-0.30, 0.36), q(-0.30, -0.25), color, 2.0));
  }
  function person(x, floorY, color, toolSide = 1) {
    return group(
      disc(pt(x, floorY + 1.22), 0.14, color, 1),
      line(pt(x, floorY + 1.06), pt(x, floorY + 0.56), color, 4),
      line(pt(x, floorY + 0.56), pt(x - 0.17, floorY), color, 4),
      line(pt(x, floorY + 0.56), pt(x + 0.17, floorY), color, 4),
      line(pt(x, floorY + 0.95), pt(x + 0.38 * toolSide, floorY + 0.74), color, 3.5),
      line(pt(x, floorY + 0.95), pt(x - 0.3 * toolSide, floorY + 0.7), color, 3.5),
      line(pt(x + 0.38 * toolSide, floorY + 0.74), pt(x + 0.42 * toolSide, floorY + 1.02), wood, 3.5),
      line(pt(x + 0.32 * toolSide, floorY + 1.02), pt(x + 0.52 * toolSide, floorY + 1.02), muted, 5));
  }
  function coin(center, r = 0.17) {
    return group(disc(center, r, amber, 0.95, 1.5), disc(center, r * 0.6, '#ffd27a', 0.9));
  }

  // ---------- the note card (beside the picture in landscape, below in portrait) ----------
  const noteW = P ? FW - 1.05 : 3.94;
  const noteCenter = P ? pt(0, -4.6) : pt(4.84, -0.05);
  const [nx, ny] = noteCenter;
  let note = [];
  async function clearNote(runTime = 0.22) {
    await leave(note, runTime);
    note = [];
  }
  async function readout(title, rows, color) {
    await clearNote();
    const height = 0.8 + rows.length * 0.55;
    const top = ny + height / 2;
    note = [box(noteW, height, noteCenter, color), label(title, 29, color, pt(nx, top - 0.34), noteW - 0.4, 0.5)];
    rows.forEach(([s, c = ink], i) =>
      note.push(label(s, 28, c, pt(nx, top - 0.88 - i * 0.55), noteW - 0.38, 0.46, true)));
    await enter(note, 0.5);
  }

  // =========================================================
  // PART A (0-11): THE WORKSHOP CASE, DRAWN AS A PICTURE
  // =========================================================
  const rx = P ? 0 : -2.1, ry = P ? 2.95 : 1.15, rw = P ? 7.2 : 9.0, rh = P ? 3.2 : 2.9;
  const floorY = ry - rh / 2 + 0.35;
  const room = group(
    box(rw, rh, pt(rx, ry, -0.02), muted, card, 0.55, 1.4, 0.18),
    line(pt(rx - rw / 2 + 0.1, floorY, -0.01), pt(rx + rw / 2 - 0.1, floorY, -0.01), wood, 3)
  );
  const sign = tagPill('Furniture workshop', wood, pt(rx, ry + rh / 2 - 0.32), 3.0);
  const benchX = rx - rw * 0.18;
  const bench = group(
    box(2.2, 0.14, pt(benchX, floorY + 0.75), wood, wood, 0.9, 1.2, 0.04),
    line(pt(benchX - 0.95, floorY + 0.68), pt(benchX - 0.95, floorY), wood, 3.5),
    line(pt(benchX + 0.95, floorY + 0.68), pt(benchX + 0.95, floorY), wood, 3.5),
    chairIcon(pt(benchX - 0.45, floorY + 1.1), 0.42),
    tableIcon(pt(benchX + 0.45, floorY + 1.05), 0.42));
  const display = group(
    chairIcon(pt(rx + rw * 0.25, floorY + 0.45 * 0.8), 0.8),
    tableIcon(pt(rx + rw * 0.40, floorY + 0.43 * 0.8), 0.8));
  const team = group(person(rx - rw * 0.36, floorY, amber, 1), person(rx + rw * 0.02, floorY, teal, -1));

  const bx = P ? 0 : -2.1, by = P ? -1.1 : -1.55;
  const askChair = chairIcon(pt(bx - 2.1, by - 0.05), 0.85);
  const askTable = tableIcon(pt(bx + 0.9, by - 0.05), 0.85);
  const askQ = group(label('?', 52, amber, pt(bx - 1.05, by), 0.6, 0.8), label('?', 52, amber, pt(bx + 2.0, by), 0.6, 0.8));
  const coins = group(coin(pt(bx - 1.05, by + 0.2)), coin(pt(bx - 1.05, by - 0.2)), coin(pt(bx + 2.0, by + 0.2)), coin(pt(bx + 2.0, by - 0.2)));
  const clock = group(
    disc(pt(bx - 2.1, by), 0.62, ink, 0.08, 3),
    line(pt(bx - 2.1, by), pt(bx - 2.1, by + 0.42), ink, 4),
    line(pt(bx - 2.1, by), pt(bx - 1.8, by - 0.12), ink, 4),
    disc(pt(bx - 2.1, by), 0.06, ink, 1));
  const dayLimit = label('4 items a day', 40, green, pt(bx + 0.8, by), P ? 4.2 : 4.6, 0.7);
  const sameTime = group(
    chairIcon(pt(bx - 1.3, by + 0.1), 0.85), label('=', 52, ink, pt(bx, by + 0.1), 0.6, 0.7),
    tableIcon(pt(bx + 1.3, by + 0.1), 0.85),
    label('same work time', 26, muted, pt(bx, by - 0.75), 4, 0.4));
  const slotW = 1.0, gap = 0.15;
  const slotX = k => bx + (k - 1.5) * (slotW + gap);
  const slots = group(...[0, 1, 2, 3].map(k => box(slotW, 1.05, pt(slotX(k), by), green, card, 0.4, 2, 0.1)));
  const slotName = label('One day = 4 items', 24, green, pt(bx, by + 0.85), 4.4, 0.4);
  const fillSlots = kinds => group(...kinds.map((kd, k) => kd === 'c'
    ? chairIcon(pt(slotX(k), by - 0.02), 0.62) : tableIcon(pt(slotX(k), by - 0.02), 0.62)));
  const chairs4 = fillSlots(['c', 'c', 'c', 'c']);
  const tables4 = fillSlots(['t', 't', 't', 't']);
  const mix22 = fillSlots(['c', 'c', 't', 't']);
  const mix32 = fillSlots(['c', 'c', 'c', 't']);
  const overflow = tableIcon(pt(slotX(4) + 0.1, by - 0.02), 0.62, coral);
  const okMark = tick(pt(slotX(3) + 0.75, by + 0.55));
  const badMark = cross(pt(slotX(4) + 0.1, by + 0.65));

  // 0-2: the place
  await until(S(0));
  await enter([room, sign], 0.6);
  await enter([bench, display], 0.5);
  await readout('A furniture workshop', [['Chairs and tables', ink]], wood);

  await until(S(1));
  await readout('Why a second place?', [['Not only about bread', ink]], amber);
  await pulse([display], amber, 1.08);

  await until(S(2));
  await readout('The case', [['From zero', ink]], wood);
  await pulse([sign], wood, 1.08);

  // 3-6: the team, the decision, the earnings
  await until(S(3));
  await enter([team], 0.6);
  await readout('Two carpenters', [['Build by hand', ink]], amber);

  await until(S(4));
  await enter([askChair, askTable, askQ], 0.5);
  await readout('Every morning', [['How many chairs?', cyan], ['How many tables?', pink]], amber);

  await until(S(5));
  await leave([askQ], 0.25);
  await enter([coins], 0.45);
  await readout('Each item sold', [['earns coins', amber]], amber);

  await until(S(6));
  await readout('Prices change', [['We give them per case', ink]], amber);
  await pulse([coins], amber, 1.12);

  // 7-11: the main limit: four items a day
  await until(S(7));
  await leave([askChair, askTable, coins], 0.3);
  await enter([clock, dayLimit], 0.5);
  await readout('The main limit', [['4 items a day', green]], green);

  await until(S(8));
  await leave([clock, dayLimit], 0.3);
  await enter([sameTime], 0.5);
  await readout('1 chair = 1 table', [['in work time', ink]], green);

  await until(S(9));
  await leave([sameTime], 0.3);
  await enter([slots, slotName], 0.45);
  await enter([chairs4], 0.4);
  await readout('A full day', [['4 chairs, 4 tables', ink], ['or any mix of 4', green]], green);
  await leave([chairs4], 0.25);
  await enter([tables4], 0.4);

  await until(S(10));
  await leave([tables4], 0.25);
  await enter([mix22], 0.45);
  await readout('2 chairs + 2 tables', [['2 + 2 = 4: it fits', green]], green);
  await enter([okMark], 0.3);

  await until(S(11));
  await leave([mix22, okMark], 0.25);
  await enter([mix32, overflow], 0.45);
  await readout('3 chairs + 2 tables', [['3 + 2 = 5 > 4', coral]], coral);
  await enter([badMark], 0.3);

  // =========================================================
  // PART B (12-22): THE MODEL AND THE GRAPH
  // =========================================================
  await until(S(12));
  await clearAll(0.4);
  note = [];
  const cw = P ? FW - 0.8 : 9.0, ch = P ? 4.4 : 3.8;
  const cy = P ? 0.6 : 0.2;
  const mTop = cy + ch / 2;
  const mCard = box(cw, ch, pt(0, cy), amber, card, 0.97, 1.8, 0.2);
  const mTitle = label('The workshop model', 30, amber, pt(0, mTop - 0.42), cw - 0.6, 0.48);
  const mx = label('x = chairs per day', 34, cyan, pt(0, mTop - 1.12), cw - 0.8, 0.52, true);
  const my = label('y = tables per day', 34, pink, pt(0, mTop - 1.72), cw - 0.8, 0.52, true);
  const mFrac = label('Fractions allowed: ½ a table today', 26, muted, pt(0, mTop - 2.36), cw - 0.8, 0.42);
  const mPos = label('x ≥ 0,  y ≥ 0', 34, ink, pt(0, mTop - 3.0), cw - 0.8, 0.52, true);
  await enter([mCard, mTitle], 0.5);

  await until(S(13));
  await enter([mx], 0.45);
  await enter([my], 0.45);

  await until(S(14));
  await enter([mFrac], 0.5);

  await until(S(15));
  await enter([mPos], 0.5);

  // The graph: large, left in landscape and above the note in portrait.
  const left = P ? -2.82 : -5.94;
  const bottom = P ? -2.27 : -2.03;
  const plotW = P ? 6.35 : 8.31;
  const plotH = P ? 6.30 : 4.06;
  const xMax = 6.3, yMax = 4.6;
  const p = (x, y, z = 0) => pt(left + plotW * x / xMax, bottom + plotH * y / yMax, z);
  function makeGraph() {
    const parts = [];
    for (let n = 1; n <= 6; n++) {
      parts.push(line(p(n, 0, -0.008), p(n, yMax, -0.008), grid, 1.35), line(p(n, -0.055), p(n, 0.055), cyan),
        label(String(n), 23, cyan, pt(p(n, 0)[0], bottom - 0.27), 0.42, 0.41, true));
    }
    for (let n = 1; n <= 4; n++) {
      parts.push(line(p(0, n, -0.008), p(xMax, n, -0.008), grid, 1.35), line(p(-0.045, n), p(0.045, n), pink),
        label(String(n), 23, pink, pt(left - 0.25, p(0, n)[1]), 0.39, 0.41, true));
    }
    const yName = label('Tables, y (items)', 27, pink, pt(0, 0), plotH - 0.2, 0.53);
    yName.rotate(Math.PI / 2);
    yName.moveTo(pt(left - 0.72, bottom + plotH / 2));
    return group(...parts, arrow(p(0, 0), p(xMax, 0), cyan), arrow(p(0, 0), p(0, yMax), pink),
      label('0', 22, muted, pt(left - 0.23, bottom - 0.27), 0.4, 0.4, true),
      label('Chairs, x (items)', 27, cyan, pt(left + plotW / 2, bottom - 0.71), plotW, 0.52), yName);
  }
  function area(vertices, color = teal, opacity = 0.24) {
    const m = new M.Polygon({ vertices: vertices.map(([x, y]) => p(x, y, -0.004)), color, strokeWidth: 0 });
    m.setFill(color, opacity);
    return m;
  }
  function diag(total, color, w = 3.4, z = 0.008) {
    const a = [Math.max(0, total - yMax), Math.min(total, yMax)];
    const b = [Math.min(total, xMax), Math.max(0, total - xMax)];
    return line(p(a[0], a[1], z), p(b[0], b[1], z), color, w);
  }
  const vline = (x, color) => line(p(x, 0, 0.01), p(x, yMax, 0.01), color, 3.2);
  const hline = (y, color) => line(p(0, y, 0.01), p(xMax, y, 0.01), color, 3.2);
  const coordTag = (x, y, ox, oy, color = teal) => label(`(${x}, ${y})`, 24, color, p(x + ox, y + oy, 0.03), 1.1, 0.42, true);

  const graph = makeGraph();
  const triangle = area([[0, 0], [4, 0], [0, 4]]);
  const limit4 = diag(4, green);
  const limitTag = tagPill('x + y = 4', green, p(2.75, 2.05, 0.02), P ? 1.8 : 1.95);
  const end40 = glow(p(4, 0, 0.02), green, 0.085), end04 = glow(p(0, 4, 0.02), green, 0.085);

  await until(S(16));
  await clearAll(0.4);
  note = [];
  await enter([graph], 0.6);
  await readout('The axes', [['x: chairs', cyan], ['y: tables', pink]], amber);

  await until(S(17));
  await readout('Next, the limit', [['in maths', ink]], green);

  await until(S(18));
  await readout('At most 4 items', [['chairs + tables', green]], green);

  await until(S(19));
  await enter([limit4], 0.6);
  await enter([end40, end04, limitTag], 0.4);
  await readout('The green line', [['(4, 0) and (0, 4)', green]], green);

  await until(S(20));
  await enter([triangle], 0.6);
  await readout('The teal triangle', [['Every possible plan', teal]], teal);

  await until(S(21));
  await readout('The limit', [['x + y ≤ 4', green], ['Now: seven cases', amber]], green);
  await leave([end40, end04], 0.3);

  await until(S(22));
  await readout('Each case adds', [['its limits or prices', ink]], amber);

  // =========================================================
  // PART C (23-50): THE SEVEN CASES ON THE SAME GRAPH
  // =========================================================
  // Case 1: infeasible
  const wantArea = area([[0.4, yMax], [5, 0], [xMax, 0], [xMax, yMax]], coral, 0.2);
  const want5 = diag(5, coral);
  const wantTag = tagPill('x + y ≥ 5', coral, p(4.6, 1.75, 0.02), P ? 1.8 : 1.95);
  await until(S(23));
  await enter([wantArea, want5, wantTag], 0.6);
  await readout('Case 1 · Infeasible', [['Order: at least 5', coral]], coral);

  const gapMark = cross(p(2.25, 2.25, 0.05));
  await until(S(24));
  await readout('No plan works', [['4 < 5', coral]], coral);
  await pulse([triangle, wantArea], coral, 1.0);
  await enter([gapMark], 0.3);

  // Case 2: unbounded
  const quadrant = area([[0, 0], [xMax, 0], [xMax, yMax], [0, yMax]], teal, 0.14);
  const rayLine = line(p(0, 0, 0.02), p(xMax - 0.05, 0, 0.02), amber, 5.2);
  const rayHead = arrow(p(xMax - 0.6, 0, 0.02), p(xMax, 0, 0.02), amber, 5, 0.22);
  const walker = glow(p(0, 0, 0.04), amber);
  await until(S(25));
  await leave([wantArea, want5, wantTag, gapMark, limit4, limitTag, triangle], 0.4);
  await enter([quadrant], 0.5);
  await readout('Case 2 · Unbounded', [['No 4-item limit', amber]], amber);
  await enter([rayLine, rayHead, walker], 0.5);

  await until(S(26));
  await readout('5 coins per chair', [['10 × 5 = 50 coins', amber]], amber);
  await play(move(walker, glow(p(5.4, 0, 0.04), amber), 1.4));

  await until(S(27));
  await readout('+ 5 coins per chair', [['No limit', amber]], amber);
  await pulse([rayHead], amber, 1.2);

  // Case 3: multiple optimal solutions
  const bestSoft = diag(4, amber, 14, 0.012);
  bestSoft.setStrokeOpacity(0.25);
  const bestEdge = group(bestSoft, diag(4, amber, 5, 0.014));
  const limit4b = diag(4, green), limitTagB = tagPill('x + y = 4', green, p(2.75, 2.05, 0.02), P ? 1.8 : 1.95);
  const triangleB = area([[0, 0], [4, 0], [0, 4]]);
  await until(S(28));
  await leave([quadrant, rayLine, rayHead, walker], 0.4);
  await enter([triangleB, limit4b, limitTagB], 0.5);
  await readout('Case 3 · Tied', [['4 coins per item', amber]], amber);

  await until(S(29));
  await enter([bestEdge], 0.5);
  await readout('Every 4-item mix', [['4 × 4 = 16 coins', amber]], amber);

  const plan13 = glow(p(1, 3, 0.04), ink, 0.1);
  const plan13Tag = coordTag(1, 3, 0.62, 0.2, ink);
  await until(S(30));
  await enter([plan13, plan13Tag], 0.4);
  await readout('Your turn', [['Plan (1, 3)', ink], ['Profit = ?', amber]], amber);

  // 31: seven seconds of silence with a countdown ring
  await until(S(31));
  await clearNote(0.18);
  const turnH = 2.5;
  const turnCard = [
    box(noteW, turnH, noteCenter, amber),
    label('YOUR TURN', 34, amber, pt(nx, ny + 0.94), noteW - 0.42, 0.48),
    label('Plan (1, 3)', 30, ink, pt(nx, ny + 0.46), noteW - 0.42, 0.42, true),
    label('4 × 1 + 4 × 3 = ?', 32, amber, pt(nx, ny - 0.02), noteW - 0.5, 0.44, true)
  ];
  const ringC = pt(nx, ny - 0.74, 0.04);
  const dots = [];
  for (let k = 0; k < 8; k++) {
    const a = Math.PI / 2 - k * 2 * Math.PI / 8;
    dots.push(disc(pt(ringC[0] + 0.3 * Math.cos(a), ringC[1] + 0.3 * Math.sin(a), 0.04), 0.054, amber, 1));
  }
  note = [...turnCard, ...dots];
  await enter(note, 0.28);
  const pauseLen = Math.max(0.1, E(31) - S(31));
  const dotFade = Math.min(0.22, pauseLen / 14);
  for (let k = 0; k < dots.length; k++) {
    await until(S(31) + pauseLen * (k + 1) / dots.length - dotFade);
    await leave([dots[k]], dotFade);
  }

  await until(S(32));
  await readout('Let us check', [['4 × 1 = 4', cyan], ['4 × 3 = 12', pink]], teal);

  await until(S(33));
  await readout('4 + 12 = 16 coins', [['Another best plan', amber]], amber);
  await pulse([plan13], amber, 1.4);

  // Case 4: redundant
  const six = diag(6, violet);
  const sixTag = tagPill('x + y ≤ 6', violet, p(5.0, 1.55, 0.02), P ? 1.8 : 1.95);
  await until(S(34));
  await leave([plan13, plan13Tag], 0.3);
  await enter([six, sixTag], 0.5);
  await readout('Case 4 · Redundant', [['At most 6 items', violet]], violet);

  await until(S(35));
  await readout('4 < 6', [['The 6-item rule adds nothing', violet]], violet);
  await pulse([six], violet, 1.0);

  // Case 5: degenerate
  const xWood = vline(3, cyan);
  const xWoodTag = tagPill('x ≤ 3', cyan, p(3.55, 4.15, 0.02), 1.1);
  let yTop = hline(1, orange);
  let yTopTag = tagPill('y ≤ 1', orange, p(5.4, 1.35, 0.02), 1.1);
  const rect31 = area([[0, 0], [3, 0], [3, 1], [0, 1]]);
  await until(S(36));
  await leave([six, sixTag, bestEdge], 0.35);
  await enter([xWood, xWoodTag, yTop, yTopTag], 0.5);
  await play(move(triangleB, rect31, 0.9));
  await readout('Case 5 · Degenerate', [['3 chairs, 1 table, 4 items', ink]], teal);

  await until(S(37));
  await readout('Wood in stock', [['Only 3 chairs', cyan]], cyan);
  await pulse([xWood, xWoodTag], cyan, 1.03);

  await until(S(38));
  await readout('One tabletop left', [['At most 1 table', orange]], orange);
  await pulse([yTop, yTopTag], orange, 1.03);

  await until(S(39));
  await readout('The time limit', [['Still 4 items a day', green]], green);
  await pulse([limit4b, limitTagB], green, 1.03);

  const corner31 = glow(p(3, 1, 0.04), teal, 0.11);
  const corner31Tag = coordTag(3, 1, -0.62, -0.38);
  await until(S(40));
  await enter([corner31, corner31Tag], 0.4);
  await readout('At (3, 1)', [['3 + 1 = 4', green]], teal);

  await until(S(41));
  await readout('Three lines meet', [['at one corner', teal]], teal);
  await pulse([xWood, yTop, limit4b], teal, 1.02);
  await pulse([corner31], teal, 1.3);

  // Case 6: a line segment
  await until(S(42));
  await leave([triangleB], 0.4);
  await readout('Case 6 · Segment', [['Exactly 4 items', green]], green);
  await pulse([limit4b, limitTagB], green, 1.03);

  await until(S(43));
  await leave([corner31, corner31Tag, yTopTag], 0.25);
  await play(move(yTop, hline(2, orange), 0.9));
  yTopTag = tagPill('y ≤ 2', orange, p(5.4, 2.35, 0.02), 1.1);
  await enter([yTopTag], 0.3);
  await readout('The limits', [['x ≤ 3,  y ≤ 2', ink], ['x + y = 4', green]], green);

  await until(S(44));
  await readout('Why?', [['Wood: 3 chairs', cyan], ['2 tabletops', orange]], amber);
  await pulse([xWood], cyan, 1.03);
  await pulse([yTop], orange, 1.03);

  const endA = glow(p(2, 2, 0.04), teal), endATag = coordTag(2, 2, -0.62, 0.32);
  await until(S(45));
  await enter([endA, endATag], 0.4);
  await readout('One end: 2 tables', [['4 − 2 = 2 chairs', cyan]], teal);

  const endB = glow(p(3, 1, 0.04), teal), endBTag = coordTag(3, 1, 0.66, -0.3);
  await until(S(46));
  await enter([endB, endBTag], 0.4);
  await readout('Other end: 3 chairs', [['4 − 3 = 1 table', pink]], teal);

  const seg = line(p(2, 2, 0.03), p(3, 1, 0.03), teal, 8);
  await until(S(47));
  await enter([seg], 0.5);
  await readout('The segment', [['(2, 2) to (3, 1)', teal]], teal);
  await pulse([seg], teal, 1.05);

  // Case 7: a single point
  await until(S(48));
  await readout('Case 7 · Single point', [['x ≤ 3,  y ≤ 1', ink], ['x + y = 4', green]], teal);

  await until(S(49));
  await leave([yTopTag, endATag], 0.25);
  await play(move(yTop, hline(1, orange), 1.0), move(seg, line(p(2.98, 1.02, 0.03), p(3, 1, 0.03), teal, 8), 1.0),
    move(endA, glow(p(3, 1, 0.04), teal), 1.0));
  yTopTag = tagPill('y ≤ 1', orange, p(5.4, 1.35, 0.02), 1.1);
  await enter([yTopTag], 0.3);
  await readout('Wood: 3 chairs', [['Only 1 tabletop', orange]], orange);

  await until(S(50));
  await leave([seg, endA], 0.2);
  await readout('3 + 1 = 4', [['Only plan: (3, 1)', teal]], teal);
  await pulse([endB], teal, 1.4);

  // =========================================================
  // PART D (51-60): RECAP WITH SEVEN SMALL PICTURES
  // =========================================================
  await until(S(51));
  await readout('Same seven cases', [['Bakery and workshop', amber]], amber);

  await until(S(52));
  await clearAll(0.4);
  note = [];
  const gridY = P ? [3.0, 0.15] : [0.65, 0.65];
  const cardW = P ? 1.72 : 1.78, cardH = 2.45;
  function cardCenter(k) {
    if (!P) return pt((k - 3) * 1.92, gridY[0]);
    return k < 4 ? pt((k - 1.5) * 1.86, gridY[0]) : pt((k - 5) * 1.86, gridY[1]);
  }
  const names = ['Empty', 'Unbounded', 'Tied', 'Redundant', 'Degenerate', 'Segment', 'Point'];
  const colors = [coral, amber, amber, violet, teal, teal, teal];
  function mini(k) {
    const [cx, cyy] = cardCenter(k);
    const q = (u, v, z = 0.01) => pt(cx - 0.62 + u * 1.24, cyy - 0.5 + v * 1.24, z);
    const poly = (vs, color, op) => {
      const m = new M.Polygon({ vertices: vs.map(([u, v]) => q(u, v, 0.005)), color, strokeWidth: 0 });
      m.setFill(color, op);
      return m;
    };
    const parts = [box(cardW, cardH, pt(cx, cyy), colors[k], card, 0.96, 1.6, 0.14),
      line(q(0, 0), q(1, 0), cyan, 2), line(q(0, 0), q(0, 1), pink, 2)];
    const tri = () => poly([[0, 0], [0.62, 0], [0, 0.62]], teal, 0.3);
    if (k === 0) parts.push(tri(), poly([[0, 0.85], [0.85, 0], [1, 0], [1, 1], [0, 1]], coral, 0.25), line(q(0, 0.85), q(0.85, 0), coral, 2.5));
    if (k === 1) parts.push(poly([[0, 0], [1, 0], [1, 0.45], [0, 0.45]], teal, 0.25), line(q(0, 0.03, 0.02), q(0.96, 0.03, 0.02), amber, 4),
      arrow(q(0.75, 0.03, 0.02), q(1.02, 0.03, 0.02), amber, 4, 0.12));
    if (k === 2) parts.push(tri(), line(q(0, 0.62, 0.02), q(0.62, 0, 0.02), amber, 5));
    if (k === 3) parts.push(tri(), line(q(0, 0.62), q(0.62, 0), green, 2), line(q(0, 0.95), q(0.95, 0), violet, 2.5));
    if (k === 4) parts.push(poly([[0, 0], [0.55, 0], [0.55, 0.25], [0, 0.25]], teal, 0.3), line(q(0.55, 0), q(0.55, 0.95), cyan, 2),
      line(q(0, 0.25), q(0.95, 0.25), orange, 2), line(q(0, 0.8), q(0.8, 0), green, 2), glow(q(0.55, 0.25, 0.03), teal, 0.06));
    if (k === 5) parts.push(line(q(0, 0.8), q(0.8, 0), green, 1.6, 0.5), line(q(0.3, 0.5, 0.02), q(0.6, 0.2, 0.02), teal, 6));
    if (k === 6) parts.push(line(q(0, 0.8), q(0.8, 0), green, 1.6, 0.5), glow(q(0.55, 0.25, 0.03), teal, 0.08));
    parts.push(label(names[k], 24, colors[k], pt(cx, cyy - 0.94), cardW - 0.2, 0.36));
    return group(...parts);
  }
  const minis = [0, 1, 2, 3, 4, 5, 6].map(mini);
  const headY = P ? -1.95 : -1.3;
  let head = [];
  async function headline(a, b, color) {
    await leave(head, 0.22);
    head = [label(a, 34, color, pt(0, headY), FW - 1.2, 0.56), label(b, 26, ink, pt(0, headY - 0.62), FW - 1.2, 0.44)];
    await enter(head, 0.45);
  }
  for (const m of minis) await enter([m], 0.16);
  await headline('Recap', 'Seven small pictures', amber);

  await until(S(53));
  await headline('Empty · Unbounded', 'No plan · Profit grows forever', coral);
  await pulse([minis[0]], coral, 1.08);
  await pulse([minis[1]], amber, 1.08);

  await until(S(54));
  await headline('Tied · Redundant', 'A best edge · A rule that does nothing', amber);
  await pulse([minis[2]], amber, 1.08);
  await pulse([minis[3]], violet, 1.08);

  await until(S(55));
  await headline('Degenerate · Segment', '3 lines at a corner · A line of plans', teal);
  await pulse([minis[4]], teal, 1.08);
  await pulse([minis[5]], teal, 1.08);

  await until(S(56));
  await headline('Point', 'Only one plan, so it is the best', teal);
  await pulse([minis[6]], teal, 1.1);

  await until(S(57));
  await headline('The big idea', 'Look at the picture first', amber);
  await pulse(minis, amber, 1.04);

  await until(S(58));
  await headline('Try it', 'Empty region, endless profit, best edge', amber);
  await pulse([minis[0], minis[1], minis[2]], amber, 1.06);

  await until(S(59));
  await headline('Then look for', 'Extra limit, 3 lines, segment, point', teal);
  await pulse([minis[3], minis[4], minis[5], minis[6]], teal, 1.06);

  await until(S(60));
  await headline('Practise', 'Open the application: link in the description', amber);

  await until(Math.max(S(LAST), E(LAST) - 0.55));
  await clearAll(0.48);
}
