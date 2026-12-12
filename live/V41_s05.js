// STEP 05
export default async function (L) {
  const { M, S, E, until, play, T, P, C } = L;
  const width = P ? 7.1 : 12.45;
  const y = value => value * (P ? 1.86 : 1);
  const at = (x, y) => [x, y, 0];
  const A = '#75adff', B = '#fb923c', J = '#80e7aa';
  const press = C.cyan, binder = C.pink;
  const live = new Set();

  function text(label, x, y, size = 29, color = C.ink, max = width - 0.55, mono = false) {
    const object = T(label, size, color, mono, true);
    const w = object.getWidth();
    if (w > max) object.scale(max / w);
    return object.moveTo(at(x, y));
  }

  function box(x, y, w, h, edge = C.grid, fill = C.card, opacity = 1) {
    const object = new M.RoundedRectangle({
      width: w, height: h, cornerRadius: Math.min(0.19, h / 4), color: edge, strokeWidth: 2
    });
    object.setFill(fill, opacity);
    return object.moveTo(at(x, y));
  }

  function line(x1, y1, x2, y2, color = C.grid, strokeWidth = 2) {
    return new M.Line({ start: at(x1, y1), end: at(x2, y2), color, strokeWidth });
  }

  function dot(x, y, radius, color) {
    const object = new M.Circle({ radius, color, strokeWidth: 0 });
    object.setFill(color, 1);
    return object.moveTo(at(x, y));
  }

  function arrow(x1, y1, x2, y2, color) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    return new M.VGroup(
      line(x1, y1, x2, y2, color, 2.5),
      ...[-0.55, 0.55].map(offset => {
        const a = angle + offset;
        return line(x2 - 0.16 * Math.cos(a), y2 - 0.16 * Math.sin(a), x2, y2, color, 2.5);
      })
    );
  }

  function tag(label, x, y, w, h, color, size = 27) {
    const bg = box(x, y, w, h, color, C.card);
    const name = text(label, x, y + 0.035, size, color, w - 0.24);
    return new M.VGroup(bg, name);
  }

  function span(i, max = 0.8) {
    return Math.max(0.04, Math.min(max, (E(i) - S(i)) * 0.42));
  }

  async function enter(objects, duration = 0.45) {
    await play(...objects.map(object => new M.FadeIn(object, { runTime: duration })));
    objects.forEach(object => live.add(object));
  }

  async function leave(objects, duration = 0.35) {
    const visible = objects.filter(object => live.has(object));
    await play(...visible.map(object => new M.FadeOut(object, { runTime: duration })));
    visible.forEach(object => live.delete(object));
  }

  async function point(objects, duration, color = C.amber) {
    await play(...objects.map(object => new M.Indicate(object, {
      color, scaleFactor: 1.04, runTime: duration
    })));
  }

  async function change(old, next, duration) {
    await leave(old, duration * 0.55);
    await enter(next, duration);
  }

  async function finish() {
    const end = E(11);
    await until(Math.max(S(11), end - 0.35));
    await leave([...live], 0.3);
  }


  function timeline({ max = 12, cx = 0, cy = y(-0.18), w = width, h = y(4.05),
    names = ['Press', 'Binder'], ticks = 1, compact = false } = {}) {
    const left = cx - w / 2 + (P || compact ? 1.21 : 1.63);
    const right = cx + w / 2 - 0.45;
    const x = minute => left + (right - left) * minute / max;
    const top = cy + h * 0.39;
    const lanes = [cy + h * 0.16, cy - h * 0.09];
    const axis = cy - h * 0.30;
    const noteY = cy - h * 0.43;
    const panel = box(cx, cy, w, h);
    const back = [panel];
    names.forEach((name, lane) => {
      const color = lane === 0 ? press : binder;
      back.push(text(name, (cx - w / 2 + left) / 2, lanes[lane], compact || P ? 24 : 28,
        color, left - (cx - w / 2) - 0.12));
      back.push(box((left + right) / 2, lanes[lane], right - left, h * 0.16, C.grid, C.bg));
    });
    back.push(line(left, axis, right, axis, C.muted));
    for (let minute = 0; minute <= max; minute += ticks) {
      back.push(line(x(minute), axis - 0.055, x(minute), axis + 0.07, C.muted));
      back.push(text(String(minute), x(minute), axis - 0.19, compact || P ? 17 : 19, C.muted));
    }

    function block(name, lane, start, end, color, pale = false) {
      const unit = (right - left) / max;
      const bw = Math.max(unit * (end - start) - 0.055, unit * 0.5);
      const xx = (x(start) + x(end)) / 2;
      const yy = lanes[lane];
      const shape = box(xx, yy, bw, h * 0.147, color, color, pale ? 0.16 : 0.32);
      const label = text(name, xx, yy + 0.035, 30, color, bw - 0.04);
      return new M.VGroup(shape, label);
    }

    function guide(minute, color = C.amber, from = lanes[0] + h * 0.10, to = axis) {
      return new M.DashedLine({
        start: at(x(minute), from), end: at(x(minute), to),
        color, strokeWidth: 2, dashLength: 0.1
      });
    }

    function header(label, color = C.ink) {
      return text(label, cx, top, compact ? 29 : 35, color, w - 0.4);
    }

    function note(label = 'Time in minutes', color = C.muted, size = 25) {
      return text(label, cx, noteY, size, color, w - 0.45);
    }

    return { back, block, guide, header, note, x, lanes, axis, h };
  }


  function machine(x, y, name, color, kind) {
    const w = P ? 2.45 : 3.25;
    const h = P ? 2.12 : 1.37;
    const top = y + h / 2;
    const body = box(x, y, w, h, color, C.card);
    const light = dot(x + w / 2 - 0.30, top - 0.23, 0.049, C.green);
    const label = text(name, x, y - h / 2 - 0.27, 28, color, w);

    if (kind === 'washer' || kind === 'dryer') {
      const door = new M.Circle({ radius: h * 0.30, color, strokeWidth: 3 });
      door.setFill(C.bg, 1);
      door.moveTo(at(x, y - 0.09));
      const window = kind === 'washer'
        ? [-0.14, 0.03, 0.19].map(dx => dot(x + dx, y - 0.14 + dx * 0.35, 0.055, color))
        : [-0.17, 0.02, 0.21].map(dx => line(x + dx, y - 0.23, x + dx + 0.09, y + 0.09, color));
      return [body, light, door, ...window, label];
    }

    const gap = box(x, y + 0.12, w * 0.72, h * 0.28, C.grid, C.bg);
    const pages = [-0.13, -0.21, -0.29].map((dy, k) =>
      line(x - w * 0.24 + k * 0.025, y + dy, x + w * 0.24 - k * 0.025, y + dy, C.ink));
    const detail = kind === 'press'
      ? [box(x, top + 0.035, w * 0.45, h * 0.13, color, C.bg),
        new M.VGroup(...[-0.18, 0, 0.18].map(dx => line(x + dx, y + 0.05, x + dx, y - 0.11, color)))]
      : [line(x - w * 0.31, y + 0.16, x + w * 0.31, y + 0.16, color, 3),
        ...[-0.26, 0, 0.26].map(dx => dot(x + dx, y + 0.04, 0.045, color))];
    return [body, gap, light, ...pages, ...detail, label];
  }


  function slots(cx, cy, w, h) {
    const sw = (w - 0.56) / 3;
    const centers = [cx - sw, cx, cx + sw];
    const frames = centers.map((x, i) => box(x, cy, sw - 0.14, h,
      [press, C.grid, binder][i], C.bg));
    const markers = centers.map((x, i) =>
      text(['First', 'Middle', 'Last'][i], x, cy - h * 0.77, 23, C.muted, sw - 0.22));
    const chip = (name, color, i) => tag(name, centers[i], cy, sw * 0.63, h * 0.84, color, 30);
    return { frames, markers, chip, centers, cy };
  }


  const jobs = {
    A: { color: A, press: 2, binder: 5 },
    B: { color: B, press: 4, binder: 1 },
    C: { color: J, press: 3, binder: 4 }
  };

  function schedule(order) {
    let printed = 0, bound = 0;
    return Array.from(order, name => {
      const job = jobs[name];
      const printStart = printed;
      printed += job.press;
      const previous = bound;
      const bindStart = Math.max(printed, previous);
      bound = bindStart + job.binder;
      return { name, job, printStart, printed, previous, bindStart, bound };
    });
  }

  const orders = ['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA'];
  const times = orders.map(order => schedule(order).at(-1).bound);
  const orderName = order => [...order].join(' → ');
  const g = timeline({ max: 16, ticks: 2 });
  const startTitle = g.header(orderName('ACB'));
  const [a, c, b] = schedule('ACB');
  const printBlock = item =>
    g.block(item.name, 0, item.printStart, item.printed, item.job.color);
  const bindBlock = item =>
    g.block(item.name, 1, item.bindStart, item.bound, item.job.color);
  const initialBlocks = [a, c, b].map(printBlock).concat([a, c].map(bindBlock));
  const readyB = g.guide(b.printed, B, g.lanes[0] + g.h * 0.10, g.lanes[0] - g.h * 0.10);
  const startB = g.guide(b.bindStart, J, g.lanes[1] + g.h * 0.10, g.axis);
  const startNote = g.note('B starts binding at the later time: 11', C.amber);
  const finishNote = g.note('11 + 1 = 12 minutes', B);
  const finishMarkers = [a, c, b].map(item =>
    text(String(item.bound), g.x(item.bound), g.lanes[1] - g.h * 0.155,
      P ? 17 : 21, item.job.color, P ? 0.31 : 0.47, true));

  await until(S(0));
  await enter([...g.back, startTitle, ...initialBlocks, readyB, startB, startNote], span(0));
  await until(S(1));
  await change([startNote, readyB, startB], [bindBlock(b), ...finishMarkers, finishNote], span(1));

  async function replayPair(i, pair) {
    const duration = Math.min(0.55, Math.max(0.025, (E(i) - S(i)) * 0.035));
    for (const order of pair) {
      const header = g.header(orderName(order));
      await change([...live].filter(object => !g.back.includes(object)), [header], duration);
      let note = [];
      const orderJobs = schedule(order);
      for (const item of orderJobs) {
        const next = g.note(`Press ${item.name} · ${item.printStart} + ${item.job.press} = ${item.printed}`, press);
        await change(note, [printBlock(item), next], duration);
        note = [next];
      }
      for (const item of orderJobs) {
        const next = g.note(
          `Binder ${item.name} · later of ${item.printed} and ${item.previous} → ${item.bindStart} + ${item.job.binder} = ${item.bound}`,
          binder);
        await change(note, [bindBlock(item), next], duration);
        note = [next];
      }
      const total = orderJobs.at(-1).bound;
      await change([header, ...note], [g.header(`${orderName(order)}   ·   ${total} min`, C.amber)], duration);
    }
  }

  await until(S(2));
  await replayPair(2, orders.slice(0, 2));
  await until(S(3));
  await replayPair(3, orders.slice(2, 4));
  await until(S(4));
  await replayPair(4, orders.slice(4));
  const panel = box(0, y(-0.16), width, y(4.08));
  const comparison = [panel, text('Makespan by job order', 0, y(1.42), 42)];
  const bars = orders.map((order, i) => {
    const xx = (i % 2 ? 1 : -1) * width / 4;
    const yy = y(0.74 - Math.floor(i / 2) * 0.98);
    const w = width / 2 - 0.43;
    const color = order === 'ACB' ? C.green : C.muted;
    const run = (w - 0.48) * times[i] / 16;
    return new M.VGroup(box(xx, yy, w, y(0.86), color, C.bg),
      text(orderName(order), xx - w * 0.21, yy + y(0.12), 26, C.ink, w * 0.53),
      text(`${times[i]} min`, xx + w * 0.28, yy + y(0.12), 26, color, w * 0.38),
      box(xx - w / 2 + 0.24 + run / 2, yy - y(0.22), run, 0.065, color, color));
  });
  await until(S(5));
  await change([...live], [...comparison, ...bars], span(5));
  await point([bars[1]], span(5), C.green);

  const laundry = [box(0, y(-0.16), width, y(4.08)), text('Laundry', 0, y(1.47), 41)];
  const mx = P ? 1.78 : 2.6;
  const appliances = [
    ...machine(-mx, y(0.52), 'Washer', press, 'washer'),
    ...machine(mx, y(0.52), 'Dryer', binder, 'dryer'),
    arrow(-0.42, y(0.52), 0.42, y(0.52), C.muted)
  ];
  const towels = tag('Towels', -width * 0.25, y(-0.82), width * 0.42, y(0.56), B, 30);
  const shirts = tag('Shirts', width * 0.25, y(-0.82), width * 0.42, y(0.56), A, 30);
  const foldedTowels = [-0.11, 0.025, 0.16].map(dy =>
    box(-width * 0.40, y(-0.82) + dy, 0.36, 0.105, B, B, 0.6));
  const shirtX = width * 0.10, shirtY = y(-0.78);
  const shirt = new M.Polygon({
    vertices: [[-0.10, 0.15], [-0.22, 0.06], [-0.17, -0.03], [-0.10, 0.01],
      [-0.10, -0.15], [0.10, -0.15], [0.10, 0.01], [0.17, -0.03], [0.22, 0.06],
      [0.10, 0.15], [0.05, 0.10], [-0.05, 0.10]].map(([dx, dy]) => at(shirtX + dx, shirtY + dy)),
    color: A, strokeWidth: 1.5
  });
  shirt.setFill(A, 0.6);
  const towelTime = text('Wash 3 min  ·  Dry 1 min', -width * 0.25, y(-1.36), 27, B, width * 0.43);
  const shirtTime = text('Wash 2 min  ·  Dry 4 min', width * 0.25, y(-1.36), 27, A, width * 0.43);
  await until(S(6));
  await change([...live], [...laundry, ...appliances, towels, shirts, ...foldedTowels, shirt], span(6));
  await until(S(7));
  await enter([towelTime], span(7) * 0.63);
  await enter([shirtTime], span(7) * 0.63);
  const laundryOrder = text('Shirts first  →  Towels last', 0, y(-1.91), 29, C.amber);
  await until(S(8));
  await enter([laundryOrder], span(8));
  await point([towelTime], span(8), B);

  const wash = timeline({ max: 7, names: ['Washer', 'Dryer'] });
  const washHeader = wash.header('Shirts → Towels');
  const wS = wash.block('Shirts', 0, 0, 2, A), wT = wash.block('Towels', 0, 2, 5, B);
  const dS = wash.block('Shirts', 1, 2, 6, A), dT = wash.block('T', 1, 6, 7, B);
  const waitingY = (wash.lanes[0] + wash.lanes[1]) / 2;
  const wait = arrow(wash.x(5), waitingY, wash.x(6), waitingY, B);
  const shirtSums = wash.note('Shirts: wash 0 + 2 = 2  ·  dry 2 + 4 = 6', A);
  const towelSums = wash.note('Towels: wash 2 + 3 = 5  ·  dry 6 + 1 = 7', B);
  await until(S(9));
  const phase = span(9, 0.66) * 0.62;
  await change([...live], [...wash.back, washHeader, wS, shirtSums], phase);
  await enter([dS], phase);
  await change([shirtSums], [wT, wait, towelSums], phase);
  await enter([dT], phase);
  const finalEdge = wash.guide(7, B, wash.lanes[1] + wash.h * 0.10, wash.axis);
  const recap = wash.note('Read the last finish: 7 minutes', C.amber);
  await until(S(10));
  await change([towelSums], [finalEdge, recap], span(10));
  await point([washHeader, dT], span(10), C.amber);

  const practice = timeline({
    max: 12, ticks: 3, w: P ? width - 0.42 : 8.08, compact: true,
    cx: P ? 0 : -1.98, cy: y(P ? -0.39 : -0.38), h: y(2.27)
  });
  const app = box(0, y(-0.16), width, y(4.08));
  const appTitle = text('Practise in the application', 0, y(1.51), 36);
  const px = P ? 0 : -1.98, chipY = y(0.97);
  const practiceWidth = P ? 5.66 : 6.65;
  const practiceOrder = slots(px, chipY, practiceWidth, 0.51);
  const startChip = tag('C', practiceOrder.centers[2], chipY, 0.93, 0.43, J);
  const targetChip = tag('C', practiceOrder.centers[1], chipY, 0.93, 0.43, J);
  const bFinal = tag('B', practiceOrder.centers[2], chipY, 0.93, 0.43, B);
  const practiceBlocks = [a, c, b].flatMap(item => [
    practice.block(item.name, 0, item.printStart, item.printed, item.job.color),
    practice.block(item.name, 1, item.bindStart, item.bound, item.job.color)
  ]);
  const totals = orders.map((order, i) => {
    const x = P ? (i % 3 - 1) * 2.1 : 4.26;
    const yy = P ? -3.15 - Math.floor(i / 3) * 0.54 : 1.02 - i * 0.50;
    return text(`${order}  ${times[i]} min`, x, yy, 23, order === 'ACB' ? C.green : C.ink,
      P ? 2.0 : 3.45, true);
  });
  await until(S(11));
  const appTime = Math.min(0.45, (E(11) - S(11)) * 0.15);
  await change([...live], [app, appTitle, ...practice.back, ...practiceOrder.frames,
    practiceOrder.chip('A', A, 0), startChip], appTime);
  await play(new M.Transform(startChip, targetChip, { runTime: appTime }));
  await enter([bFinal, ...practiceBlocks, ...totals], appTime);
  await finish();

}
