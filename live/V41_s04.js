// STEP 04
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


  // V1's YOUR TURN card, with every part positioned independently.
  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = box(cx, cy, w, h, C.amber, C.card, 0.98);
    const head = text('YOUR TURN', cx, cy + h / 2 - 0.42, 30, C.amber, w - 0.5);
    const a = text(line1, cx, cy + 0.35, 42, C.ink, w - 0.45);
    const b = text(line2, cx, cy - 0.35, 42, C.ink, w - 0.45);
    const r = 0.30, ry = cy - h / 2 + 0.52;
    const track = new M.Circle({ radius: r, color: C.grid, strokeWidth: 1.5 });
    track.moveTo(at(cx, ry));
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      return dot(cx + r * Math.cos(ang), ry + r * Math.sin(ang), 0.055, C.amber);
    });
    return { parts: [bg, head, a, b, track], dots };
  }

  async function countdown(card, i) {
    await until(S(i));
    const duration = Math.max(0.04, E(i) - S(i));
    await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), {
      lagRatio: 1, runTime: duration
    }));
    card.dots.forEach(d => live.delete(d));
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


  const g = timeline({ max: 12, ticks: 2 });
  const bCard = [
    box(0, y(-0.15), width, y(4.06)),
    text('Job B', 0, y(1.18), 49, B),
    tag('Press · 4 min', -width * 0.24, y(-0.14), width * 0.40, y(1.09), press, 38),
    tag('Binder · 1 min', width * 0.24, y(-0.14), width * 0.40, y(1.09), binder, 38)
  ];
  const first = g.header('If B goes first');
  const pB = g.block('B', 0, 0, 4, B);
  const bB = g.block('B', 1, 4, 5, B);
  const idle = g.block('Binder idle', 1, 0, 4, C.muted, true);
  const firstNote = g.note('4 + 1 = 5 minutes', B);

  await until(S(0));
  await enter(bCard, span(0));
  await until(S(1));
  await change(bCard, [...g.back, first, pB, bB, idle, firstNote], span(1));
  const lastPanel = box(0, y(-0.16), width, y(4.08));
  const last = text('With B last', 0, y(1.40), 39);
  const lastOrder = slots(0, y(0.13), width - 0.58, y(0.74));
  const lastB = tag('B', lastOrder.centers[2], y(0.93), 1.04, y(0.62), B, 30);
  const lastNote = text('B adds 1 minute when both are ready', 0, y(-1.27), 29, B);
  await until(S(2));
  await change([...live], [lastPanel, last, ...lastOrder.frames, ...lastOrder.markers, lastB, lastNote],
    span(2) * 0.55);
  await play(new M.Transform(lastB, lastOrder.chip('B', B, 2), { runTime: span(2) }));

  const top = P ? 2.57 : 0.73;
  const topH = P ? 3.37 : 2.82;
  const topW = P ? width : 7.7;
  const topX = P ? 0 : -(width - topW) / 2;
  const frame = box(topX, top, topW, topH);
  const order = slots(topX, top - topH * 0.02, topW - 0.45, P ? 0.72 : 0.60);
  const aChip = order.chip('A', A, 0);
  const bChip = order.chip('B', B, 2);
  const cChip = order.chip('C', J, 1);
  const rule = text('Choose the shortest time still left', topX, top + topH * 0.36,
    33, C.ink, topW - 0.4);
  const ruleW = P ? width : 4.34;
  const ruleX = P ? 0 : 3.87;
  const ruleY = P ? -2.25 : -0.02;
  const firstRule = tag('Press → first open slot', ruleX, ruleY + 0.58, ruleW, 0.87, press, 28);
  const lastRule = tag('Binder → last open slot', ruleX, ruleY - 0.58, ruleW, 0.87, binder, 28);
  await until(S(3));
  await change([...live], [frame, rule, ...order.frames, ...order.markers], span(3));
  await until(S(4));
  await enter([firstRule, lastRule], span(4));
  await until(S(5));
  await point([order.frames[0]], span(5), C.amber);
  await until(S(6));
  await enter([aChip, bChip], span(6) * 0.65);
  await point([firstRule, lastRule], span(6) * 0.7);

  const prompt = text('C can bind from minute 7', topX, top - topH * 0.38,
    26, J, topW - 0.44);
  const card = turnCard(ruleX, P ? -2.23 : -0.19, ruleW, 3.52,
    'Where does C go?', 'When is it bound?');
  await until(S(7));
  await change([firstRule, lastRule], [prompt, ...card.parts, ...card.dots], span(7));
  await countdown(card, 8);
  const a1 = g.block('A', 0, 0, 2, A);
  const c1 = g.block('C', 0, 2, 5, J);
  const b1 = g.block('B', 0, 5, 9, B);
  const a2 = g.block('A', 1, 2, 7, A);
  const c2 = g.block('C', 1, 7, 11, J);
  const sum = g.note('7 + 4 = 11', J);
  const result = g.header('A → C → B');
  await until(S(9));
  await change(card.parts, [cChip], span(9) * 0.55);
  await change([...live], [...g.back, result, a1, c1, b1, a2, c2, sum], span(9));
  await until(S(10));
  const finishes = g.note('Binder finishes: A at 7, C at 11', C.ink);
  await change([sum], [finishes], span(10));
  await until(S(11));
  await point([result, b1], span(11), B);
  await finish();

}
