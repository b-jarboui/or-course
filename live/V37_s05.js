// STEP 05 — Close the Left Branches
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

  const G = graph();
  const left = G.region([[0, 0], [2, 0], [2, 2.5], [0, 3.5]], cyan);
  const low = G.region([[0, 0], [2, 0], [2, 2], [0, 2]], cyan, 0.38);
  const high = G.region([[0, 3], [1, 3], [0, 3.5]], pink, 0.43);
  const x2 = G.cut([2, 0], [2, 4], cyan);
  const y2 = G.cut([0, 2], [4, 2], pink);
  const y3 = G.cut([0, 3], [4, 3], violet);
  const lower = G.view([low], G.point(2, 2), [...x2, ...y2]);
  const upper = G.view([high], G.point(1, 3), [...x2, ...y3]);
  cue(0, G.view([left], G.point(2, 2.5), x2), 'Left branch · x ≤ 2');
  captions(1, ['Relaxed bound · 20 coins', 'y = 2.5', null, 'Branch on y', 'Which whole numbers surround 2.5?', '2 < 2.5 < 3']);
  cue(7, G.view([low, high], [], [...x2, ...y2]), 'Lower branch · y ≤ 2', pink);
  cue(8, G.view([low, high], [], [...x2, ...y2, ...y3]), 'Upper branch · y ≥ 3', violet);
  captions(9, ['Both branches keep  x ≤ 2']);
  cue(12, G.view([low], [], [...x2, ...y2]), 'Lower branch');
  captions(13, ['x ≤ 2  and  y ≤ 2', 'Blue batch · 5 coins', 'Orange batch · 4 coins',
    'Blue contribution ≤ 5 × 2', '5 × 2 = 10 coins', 'Orange contribution ≤ 4 × 2', '4 × 2 = 8 coins',
    '10 + 8 = 18 coins']);
  cue(21, lower, 'Is (2, 2) feasible?', amber);
  cue(22, timeline([['Machine 1', 0, 0], ['Machine 2', 0, 0]]), 'Check machine 1');
  cue(23, timeline([['Machine 1', 4, 0], ['Machine 2', 0, 0]]), '2 × 2 = 4 h');
  cue(24, timeline([['Machine 1', 4, 2], ['Machine 2', 0, 0]]), '4 + 2 = 6 h');
  captions(25, ['6 ≤ 7']);
  cue(26, timeline([['Machine 1', 4, 2], ['Machine 2', 0, 0]]), 'Check machine 2');
  cue(27, timeline([['Machine 1', 4, 2], ['Machine 2', 2, 4]]), '2 + 2 × 2 = 2 + 4');
  captions(28, ['6 hours', 'Both limits satisfied']);
  cue(30, cards('LOWER BRANCH', [['UPPER BOUND', '18 coins', cyan]]), '');
  cue(31, cards('LOWER BRANCH', [['UPPER BOUND', '18 coins', cyan], ['INCUMBENT', '19 coins', amber]]), '');
  captions(33, ['Can 18 beat 19?', '18 < 19']);
  const closed = [
    [0, 1.29, 'LEFT BRANCH', 'x ≤ 2 · bound 20', cyan],
    [-2.60, -0.64, 'y ≤ 2', 'Closed · 18', muted, 0],
    [2.60, -0.64, 'y ≥ 3', 'Closed · 17', muted, 0],
  ];
  cue(35, tree(closed.slice(0, 2), 1), 'Pruned by the bound');
  cue(36, G.view([high], [], [...x2, ...y3]), 'Upper branch · y ≥ 3', pink);
  cue(38, timeline([['Machine 2', 0, 0]]), '7 hours available');
  cue(39, timeline([['Machine 2', 0, 6]]), '2 × 3 orange hours');
  captions(40, ['6 orange hours', '7 − 6 = 1 blue hour']);
  cue(42, upper, '(1, 3)', amber);
  captions(43, ['What does (1, 3) earn?']);
  pause(44, 'Calculate the margin', '5 × 1 + 4 × 3');
  cue(45, upper, '5 × 1 = 5');
  captions(46, ['4 × 3 = 12', '5 + 12 = 17 coins']);
  cue(48, timeline([['Machine 1', 2, 3], ['Machine 2', 1, 6]]), 'Check both limits');
  captions(49, ['2 × 1 = 2', 'Machine 1 · 2 + 3 = 5 h', 'Machine 2 · 1 + 6 = 7 h', '(1, 3) is feasible']);
  cue(53, upper, 'Would more orange batches improve the margin?');
  const trade = G.view([high], upper.parts.slice(-2), [...x2, ...y3, ...G.arrow([1, 3], [0.17, 3.415], amber)]);
  cue(54, trade, 'Follow the machine 2 boundary');
  captions(55, ['+1 orange batch uses 2 hours', '−2 blue batches free 2 hours', 'Lose 2 × 5 = 10 coins',
    'Gain 4 coins', '4 − 10 = −6 coins', 'Increasing y lowers the margin',
    'The same trade-off applies to fractions']);
  cue(62, cards('UPPER BRANCH', [['UPPER BOUND', '17 coins', pink], ['INCUMBENT', '19 coins', amber]]), '');
  captions(63, ['17 < 19']);
  cue(64, tree(closed, 2), 'Pruned by the bound');
  cue(65, tree(closed), 'Both children are closed');
  captions(68, ['Close a branch when it cannot beat the incumbent', 'Upper bound ≤ incumbent']);
  cue(71, tree([[0, 1.29, 'LEFT BRANCH', 'Closed · bound 20', muted], ...closed.slice(1)]), 'Left branch finished');
  await run(73);
}
