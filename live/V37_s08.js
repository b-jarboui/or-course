// STEP 08 — Try a New Example
export default async function (L) {
  const { M, C, P, S, E, T, until, play } = L;
  const { cyan, pink, amber, green, ink, muted, violet } = C;
  const orange = '#fb923c';
  const red = '#f87171';
  const blue = '#60a5fa';
  const card = '#121b33';
  const edge = '#39496e';
  const sx = P ? 0.62 : 1;
  const sy = P ? 1.80 : 1;
  const pos = (x, y) => [x * sx, y * sy, 0];
  const time = runTime => ({ runTime });

  function label(value, x, y, size = 30, color = ink, width = 9.6) {
    const text = T(value, size, color, false, true);
    const scale = Math.min(1, width * sx / Math.max(0.01, text.getWidth()));
    text.scale(scale);
    text.moveTo(pos(x, y + 0.05));
    return text;
  }

  function box(x, y, w, h, color = edge, fill = card, opacity = 1) {
    const shape = new M.RoundedRectangle({
      width: w * sx, height: h * sy, cornerRadius: 0.12, color, strokeWidth: 1.8,
    });
    shape.setFill(fill, opacity);
    shape.moveTo(pos(x, y));
    return shape;
  }

  function line(a, b, color = edge, strokeWidth = 2) {
    return new M.Line({ start: pos(...a), end: pos(...b), color, strokeWidth });
  }

  function dashed(a, b, color) {
    return Array.from({ length: 16 }, (_, i) => {
      const at = t => a.map((v, j) => v + (b[j] - v) * t);
      return line(at(i / 16), at((i + 0.58) / 16), color, 2);
    });
  }

  function dot(x, y, color, radius = 0.065, opacity = 1) {
    const shape = new M.Circle({ radius, color, strokeWidth: 0 });
    shape.setFill(color, opacity);
    shape.moveTo(pos(x, y));
    return shape;
  }

  function polygon(points, color, opacity, strokeWidth = 0) {
    const shape = new M.Polygon({
      vertices: points.map(p => pos(...p)), color, strokeWidth,
    });
    shape.setFill(color, opacity);
    return shape;
  }

  function panel(x, y, w, h, heading, value, color) {
    const frame = box(x, y, w, h, color);
    return [frame, label(heading, x, y + h * 0.22, 18, color, w - 0.35),
      label(value, x, y - h * 0.18, 33, ink, w - 0.35)];
  }

  function note(value, color = ink) {
    return [box(0, -2.22, 10.65, 0.66, edge), label(value, 0, -2.22, 30, color, 10.1)];
  }

  function graph(workshop = false) {
    const maxX = 4, maxY = workshop ? 5 : 4;
    const p = (x, y) => [-4.35 + 2.03 * x, -1.46 + 3.36 * y / maxY];
    const frame = box(0, 0.02, 10.65, 4.19);
    const grid = [];
    for (let x = 1; x <= maxX; x++) {
      grid.push(line(p(x, 0), p(x, maxY), edge, 0.85));
    }
    for (let y = 1; y <= maxY; y++) {
      grid.push(line(p(0, y), p(maxX, y), edge, 0.85));
    }
    const axes = [line(p(0, 0), p(maxX + 0.10, 0), cyan, 2.4),
      line(p(0, 0), p(0, maxY + 0.13), pink, 2.4)];
    for (let x = 0; x <= maxX; x++) {
      const [px, py] = p(x, 0);
      axes.push(label(String(x), px, py - 0.26, 16, cyan, 0.48));
    }
    for (let y = 1; y <= maxY; y++) {
      const [px, py] = p(0, y);
      axes.push(label(String(y), px - 0.33, py, 16, pink, 0.45));
    }
    axes.push(label(workshop ? 'a · large boxes' : 'x · blue batches', 3.79, -0.97, 15, cyan, 2.25),
      label(workshop ? 'b · small boxes' : 'y · orange batches', -2.75, 1.90, 15, pink, 2.8));
    const limits = workshop ? [line(p(0, 5), p(2.5, 0), violet, 3),
      label('2a + b = 5', 0.2, 1.60, 17, violet, 2.6)] : [
      line(p(1.5, 4), p(3.5, 0), violet, 3), line(p(0, 3.5), p(4, 1.5), green, 3),
      label('2x + y = 7', 2.10, 1.74, 17, violet, 2.45),
      label('x + 2y = 7', 3.45, 0.38, 17, green, 2.5)];
    const whole = [];
    for (let x = 0; x <= maxX; x++) {
      for (let y = 0; y <= maxY; y++) {
        if (2 * x + y <= (workshop ? 5 : 7) && (workshop || x + 2 * y <= 7)) {
          whole.push(dot(...p(x, y), ink, 0.047, 0.75));
        }
      }
    }
    function region(points, color, opacity = 0.25) {
      return polygon(points.map(q => p(...q)), color, opacity);
    }
    function point(x, y, color = amber) {
      return [dot(...p(x, y), color, 0.16, 0.18), dot(...p(x, y), color, 0.085)];
    }
    function cut(a, b, color) {
      return dashed(p(...a), p(...b), color);
    }
    function arrow(a, b, color) {
      const start = p(...a), end = p(...b);
      const angle = Math.atan2(end[1] - start[1], end[0] - start[0]);
      const tip = a => [end[0] - 0.23 * Math.cos(a), end[1] - 0.23 * Math.sin(a)];
      return [line(start, end, color, 4), line(end, tip(angle - 0.55), color, 3),
        line(end, tip(angle + 0.55), color, 3)];
    }
    function view(regions, marks = [], cuts = [], highlight = marks.at(-1) || regions.at(-1) || frame) {
      return { parts: [frame, ...regions, ...grid, ...axes, ...limits, ...whole, ...cuts, ...marks], highlight };
    }
    return { region, point, cut, arrow, view };
  }

  function factory(workshop = false) {
    const name = workshop ? 'GIFT WORKSHOP' : 'BATCH FACTORY';
    const shell = box(0, 0.04, 10.65, 4.16);
    const roof = workshop ? polygon([[-5.02, 1.07], [-5.02, 1.40], [-4.21, 1.94],
      [4.21, 1.94], [5.02, 1.40], [5.02, 1.07]], orange, 0.10, 1.4) :
      polygon([[-5.02, 1.07], [-5.02, 1.54], [-2.9, 1.95],
      [-2.9, 1.55], [-0.72, 1.95], [-0.72, 1.55], [1.48, 1.95],
      [1.48, 1.55], [5.02, 1.55], [5.02, 1.07]], edge, 0.65, 1.4);
    const facade = [shell, roof, label(name, 0, 1.24, 25, ink)];
    const bench = [box(0, -0.51, 8.95, 0.23, '#b97c55', '#684b43'),
      line([-4.0, -0.63], [-4.0, -0.83], '#b97c55', 2),
      line([4.0, -0.63], [4.0, -0.83], '#b97c55', 2)];
    function crate(x, y, w, h, color) {
      return [box(x, y, w, h, color, color, 0.22),
        line([x - w / 2, y + 0.07], [x + w / 2, y + 0.07], color, 2),
        line([x, y - h / 2], [x, y + h / 2], color, 2)];
    }
    const products = [...crate(-2.55, -0.02, 2.02, 0.74, blue),
      ...crate(2.55, workshop ? -0.08 : -0.02, workshop ? 1.40 : 2.02, workshop ? 0.62 : 0.74, orange)];
    const blueTag = panel(-2.55, 0.72, 2.7, 0.58, workshop ? 'LARGE BOX' : 'BLUE BATCH', '5 coins', blue);
    const orangeTag = panel(2.55, 0.72, 2.7, 0.58, workshop ? 'SMALL BOX' : 'ORANGE BATCH',
      workshop ? '2 coins' : '4 coins', orange);
    function machine(x, name) {
      return [box(x, -1.20, 3.9, 0.65, edge),
        dot(x - 1.5, -1.20, muted, 0.11), dot(x + 1.5, -1.20, muted, 0.11),
        label(name, x, -1.20, 19, ink, 2.65)];
    }
    const machines = workshop ? machine(0, 'PACKING TABLE') :
      [...machine(-2.55, 'MACHINE 1'), ...machine(2.55, 'MACHINE 2')];
    const hours = (workshop ? [0] : [-2.55, 2.55]).flatMap(x => [
      box(x, -1.76, 3.12, 0.38, amber),
      label(workshop ? '5 h available' : '7 h available', x, -1.76, 19, amber, 2.85),
    ]);
    function view({ goods = true, tags = 2, capacity = true, plan, detail } = {}) {
      const batches = plan ? plan.flatMap(([n, color], row) => Array.from({ length: n }, (_, i) =>
        crate((row ? 2.55 : -2.55) + (i - (n - 1) / 2) * 1.20, -0.02, 1.04, 0.74, color)).flat()) : products;
      const badges = (detail || []).flatMap(([x, hours, color]) => [
        box(x, -1.76, 3.12, 0.38, color), label(hours, x, -1.76, 19, color, 2.85),
      ]);
      const parts = [...facade, ...bench, ...machines, ...(goods ? batches : []),
        ...badges,
        ...(tags >= 1 ? blueTag : []), ...(tags >= 2 ? orangeTag : []), ...(capacity ? hours : [])];
      return { parts, highlight: badges.at(-2) || (capacity ? hours[0] : tags === 2 ? orangeTag[0] :
        tags === 1 ? blueTag[0] : goods ? batches[0] : roof) };
    }
    return { view };
  }

  const timelineParts = new Map();
  function timeline(rows, capacity = 7) {
    function remember(key, create) {
      const id = JSON.stringify([capacity, rows.length, ...key]);
      if (!timelineParts.has(id)) timelineParts.set(id, create());
      return timelineParts.get(id);
    }
    const heading = capacity === 5 ? 'PACKING TIME' : 'MACHINE TIME';
    const parts = remember(['frame'], () => [box(0, 0.02, 10.65, 4.19), label(heading, 0, 1.52, 27, ink)]).slice();
    let highlight = parts[0];
    const rowLabels = [];
    for (const [i, [name, blueHours, otherHours]] of rows.entries()) {
      const y = rows.length === 1 ? -0.15 : 0.52 - 1.35 * i;
      const start = -3.90, step = capacity === 5 ? 1.30 : 0.96;
      const heading = remember(['row', i, name], () => label(name, -2.45, y + 0.43, 17, ink, 3.8));
      const used = blueHours + otherHours;
      const usage = remember(['usage', i, used], () => label(used ? `${used} / ${capacity} h` : `Capacity: ${capacity} h`,
        3.65, y + 0.43, 18, used > capacity ? red : amber, 2.7));
      rowLabels.push(heading);
      parts.push(heading, usage);
      for (let j = 0; j < Math.max(capacity, blueHours + otherHours); j++) {
        const color = j < blueHours ? blue : j < blueHours + otherHours ? orange : edge;
        const slot = remember(['slot', i, j, color], () =>
          box(start + j * step, y, step - 0.13, 0.43, j >= capacity ? red : color, color, j < used ? 0.67 : 0.13));
        const tick = remember(['tick', i, j], () => label(String(j + 1), start + j * step, y - 0.35, 15, muted, 0.6));
        parts.push(slot, tick);
        if (j < used) highlight = slot;
      }
    }
    return { parts, highlight, rowLabels };
  }

  function cards(heading, rows) {
    const parts = [box(0, 0.02, 10.65, 4.19), label(heading, 0, 1.58, 24, ink)];
    const first = rows.length === 3 ? 0.79 : rows.length === 2 ? 0.53 : -0.12;
    let highlight = parts[0];
    rows.forEach(([name, value, color], i) => {
      const elements = panel(0, first - i * 1.08, 8.75, rows.length === 1 ? 1.82 : 0.88, name, value, color);
      parts.push(...elements);
      highlight = elements[0];
    });
    return { parts, highlight };
  }

  const factoryTree = [
    [0, 1.32, 'RELAXATION', 'Bound 21', amber],
    [-2.66, 0.02, 'x ≤ 2', 'Bound 20', cyan, 0],
    [2.66, 0.02, 'x ≥ 3', '(3, 1) · 19', orange, 0],
    [-3.84, -1.31, 'y ≤ 2', 'Bound 18', muted, 1],
    [-0.79, -1.31, 'y ≥ 3', 'Bound 17', muted, 1],
  ];
  const giftTree = [
    [0, 1.29, 'RELAXATION', 'Bound 12.5', amber],
    [-2.60, -0.64, 'a ≤ 2', '(2, 1) · 12', green, 0],
    [2.60, -0.64, 'a ≥ 3', 'Infeasible', red, 0],
  ];
  function tree(nodes, focus = 0) {
    const parts = [box(0, 0.02, 10.65, 4.19)];
    nodes.forEach(([x, y, , , color, parent]) => {
      if (parent === undefined) return;
      const [px, py] = nodes[parent];
      parts.push(line([px, py - 0.43], [x, y + 0.43], color, 2));
    });
    let highlight = parts[0];
    nodes.forEach(([x, y, heading, value, color], i) => {
      const node = panel(x, y, 2.90, 0.86, heading, value, color);
      parts.push(...node);
      if (i === focus) highlight = node[0];
    });
    return { parts, highlight };
  }

  // V1's YOUR TURN card and twelve-dot countdown, positioned over the free stage.
  function turnCard(line1, line2) {
    const cy = -0.02, h = 3.66, w = 8.7;
    const bg = box(0, cy, w, h, violet, card, 0.99);
    const head = label('YOUR TURN', 0, cy + h / 2 - 0.42, 30, violet, w - 0.5);
    const a = label(line1, 0, cy + 0.38, 42, ink, w - 0.5);
    const b = label(line2, 0, cy - 0.34, 44, ink, w - 0.5);
    const r = 0.30, ry = cy - h / 2 + 0.58;
    const track = new M.Circle({ radius: r, color: edge, strokeWidth: 1.5 });
    const center = pos(0, ry);
    track.moveTo(center);
    const dots = Array.from({ length: 12 }, (_, k) => {
      const angle = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.055, color: violet, strokeWidth: 0 });
      d.setFill(violet, 1);
      d.moveTo([center[0] + r * Math.cos(angle), center[1] + r * Math.sin(angle), 0]);
      return d;
    });
    return { parts: [bg, head, a, b, track], dots };
  }

  let live = [];
  let main = null;
  let footer = [];
  const beats = [];

  function cue(index, view, value, color = ink) {
    beats[index] = { view, value, color };
  }
  function captions(first, values) {
    values.forEach((value, offset) => {
      if (value) cue(first + offset, null, value);
    });
  }
  function pause(index, question, expression) {
    beats[index] = { turn: [question, expression] };
  }

  async function change(next, duration) {
    const oldParts = live.filter(part => !next.includes(part));
    const newParts = next.filter(part => !live.includes(part));
    await play(...oldParts.map(part => new M.FadeOut(part, time(duration))),
      ...newParts.map(part => new M.FadeIn(part, time(duration))));
    live = next;
  }

  async function run(count) {
    for (let i = 0; i < count; i++) {
      await until(S(i));
      const beat = beats[i];
      const duration = Math.min(0.42, (E(i) - S(i)) * 0.31);
      if (beat?.turn) {
        const { parts, dots } = turnCard(...beat.turn);
        await change([...parts, ...dots], Math.min(0.25, duration));
        const remaining = Math.max(0.05, E(i) - S(i) - Math.min(0.25, duration));
        await play(new M.LaggedStart(dots.map(d => new M.FadeOut(d, time(0.3))),
          { lagRatio: 1, runTime: remaining }));
        live = parts;
        continue;
      }
      if (beat?.view) main = beat.view;
      if (beat?.value !== undefined) footer = beat.value ? note(beat.value, beat.color) : [];
      const next = [...main.parts, ...footer];
      if (next.length !== live.length || next.some(part => !live.includes(part))) {
        await change(next, duration);
      } else {
        await play(new M.Indicate(main.highlight, { color: beat?.color || amber,
          scaleFactor: 1.025, runTime: duration }));
      }
    }
    const end = E(count - 1);
    await until(Math.max(S(count - 1), end - 0.50));
    await change([], 0.50);
  }

  const F = factory(true);
  const G = graph(true);
  const full = G.region([[0, 0], [2.5, 0], [0, 5]], cyan);
  const base = G.view([full]);
  const relaxed = G.view([full], G.point(2.5, 0));
  const x2 = G.cut([2, 0], [2, 5], cyan);
  const x3 = G.cut([3, 0], [3, 5], orange);
  const left = G.region([[0, 0], [2, 0], [2, 1], [0, 5]], cyan, 0.42);
  const infeasible = G.region([[3, 0], [4, 0], [4, 5], [3, 5]], red, 0.22);
  const plan = G.view([left], G.point(2, 1), x2);
  cue(0, F.view({ goods: false, tags: 0, capacity: false }), '');
  cue(1, F.view({ tags: 0, capacity: false }), 'Large and small gift boxes');
  cue(2, F.view({ tags: 1, capacity: false }), 'Large box · 5 coins', blue);
  cue(3, F.view({ capacity: false }), 'Small box · 2 coins', orange);
  cue(4, null, 'One shared packing table');
  cue(5, F.view({ capacity: false, detail: [[0, 'Large box · 2 hours', blue]] }), '');
  cue(6, F.view({ capacity: false, detail: [[0, 'Small box · 1 hour', orange]] }), '');
  cue(7, F.view(), '5 hours per day', amber);
  captions(8, ['Complete boxes only', 'Choose whole numbers']);
  cue(10, cards('PACKING MODEL', [['LARGE BOXES', 'a', cyan]]), '');
  cue(11, cards('PACKING MODEL', [['LARGE BOXES', 'a', cyan], ['SMALL BOXES', 'b', pink]]), '');
  cue(12, cards('PACKING MODEL', [['OBJECTIVE', 'Maximize  5a + 2b', amber]]), '');
  cue(13, cards('PACKING MODEL', [['TIME LIMIT', '2a + b ≤ 5', violet]]), '');
  captions(14, ['a ≥ 0 · b ≥ 0', 'a and b are whole numbers']);
  cue(16, base, 'Branch and bound');
  captions(17, ['Temporarily allow fractional boxes']);
  cue(19, null, 'Which box earns more per hour?');
  cue(20, cards('MARGIN PER HOUR', [['LARGE BOX', '5 coins · 2 hours', blue]]), '');
  captions(21, ['5 ÷ 2 = 2.5 coins per hour']);
  cue(22, cards('MARGIN PER HOUR', [['LARGE BOX', '2.5 coins/h', blue], ['SMALL BOX', '2 coins · 1 hour', orange]]), '');
  captions(23, ['2 ÷ 1 = 2 coins per hour', '2.5 > 2 coins per hour']);
  cue(25, timeline([['Packing table', 5, 0]], 5), 'Use all 5 hours for large boxes');
  cue(26, relaxed, '5 ÷ 2 = 2.5 large boxes', amber);
  captions(27, ['(a, b) = (2.5, 0)', '5a + 2b', '5 × 2.5 = 12.5',
    'Upper bound · 12.5 coins', '2.5 boxes is fractional', 'Branch on a']);
  cue(33, G.view([left], [], x2), 'Left · a ≤ 2', cyan);
  cue(34, G.view([left, infeasible], [], [...x2, ...x3]), 'Right · a ≥ 3', orange);
  cue(36, timeline([['Packing table', 6, 0]], 5), '2 × 3 hours');
  captions(37, ['6 hours required', '5 hours available', '6 > 5', 'Infeasible']);
  cue(41, tree([[0, 1.29, 'RELAXATION', 'Bound 12.5', amber],
    [-2.60, -0.64, 'a ≤ 2', 'Open', cyan, 0], giftTree[2]], 2), 'Prune  a ≥ 3', red);
  cue(42, G.view([left], [], x2), 'Left · a ≤ 2', cyan);
  captions(43, ['Large boxes earn more per hour', 'Use a = 2']);
  cue(45, timeline([['Packing table', 4, 0]], 5), '2 × 2 hours');
  captions(46, ['4 hours', '5 − 4 = 1 hour left']);
  cue(48, timeline([['Packing table', 4, 1]], 5), 'Pack one small box');
  cue(49, plan, '(2, 1)', amber);
  captions(50, ['5a + 2b', '5 × 2 = 10', '2 × 1 = 2', '10 + 2 = 12 coins', 'Both quantities are whole',
    '2 × 2 + 1 = 5 hours']);
  cue(56, cards('BEST KNOWN WHOLE-BOX PLAN', [['INCUMBENT', '(2, 1) · 12 coins', amber]]), '');
  cue(57, plan, 'Find the upper bound for a ≤ 2');
  captions(58, ['Goal: 5a + 2b    Limit: 2a + b ≤ 5', 'Rewrite 5a + 2b', '5a + 2b = 2(2a + b) + a',
    '2a + b ≤ 5', '2(2a + b) ≤ 10', 'a ≤ 2', '10 + 2 = 12', 'Upper bound · 12 coins', '(2, 1) earns 12 coins']);
  const solved = tree(giftTree, 1);
  cue(67, solved, 'Integral solution · left branch solved', green);
  cue(68, { ...solved, highlight: solved.parts[0] }, 'Both branches closed');
  cue(69, F.view({ tags: 0, plan: [[2, blue], [1, orange]] }), '2 large boxes · 1 small box');
  captions(70, ['Proven maximum · 12 coins']);
  cue(71, cards('OPTIMALITY GAP', [['PROVEN UPPER BOUND', '12 coins', green], ['INCUMBENT', '12 coins', amber]]), '');
  captions(72, ['12 − 12 = 0', 'Optimality gap · 0']);
  cue(74, solved, 'Same branch-and-bound method');
  captions(75, ['Relax → get an upper bound', 'Branch around the fractional value', 'Save a feasible plan and close branches']);
  await run(78);
}
