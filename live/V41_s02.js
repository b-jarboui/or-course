// STEP 02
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


  const gw = P ? width : 8.05;
  const gx = P ? 0 : -(width - gw) / 2;
  const cx = P ? 0 : 4.14;
  const cy = P ? -2.37 : -0.19;
  const cw = P ? 6.9 : 4.02;
  const g = timeline({ max: 9, w: gw, cx: gx, cy: P ? 1.59 : y(-0.18),
    h: P ? 4.03 : y(4.05), compact: true });
  const header = g.header('A → C → B');
  const minutes = g.note();
  const a1 = g.block('A', 0, 0, 2, A);
  const a2 = g.block('A', 1, 2, 7, A);
  const c1 = g.block('C', 0, 2, 5, J);
  const b1 = g.block('B', 0, 5, 9, B);
  const fifth = g.guide(5, J);
  const seventh = g.guide(7, A);
  const waitY = (g.lanes[0] + g.lanes[1]) / 2;
  const waiting = arrow(g.x(5), waitY, g.x(7), waitY, C.amber);

  const turn = turnCard(cx, cy, cw, 3.42, 'When can C', 'start binding?');
  const plate = box(cx, cy, cw, 3.42);
  let labels = [];
  async function explain(i, title, sum, color, newObjects = []) {
    const next = [
      text(title, cx, cy + 0.57, 29, color, cw - 0.35),
      text(sum, cx, cy - 0.30, 38, C.ink, cw - 0.35, true)
    ];
    await change(labels, [...newObjects, ...next], span(i));
    labels = next;
  }

  await until(S(0));
  await enter([...g.back, header, minutes, plate], span(0));
  await until(S(1));
  await explain(1, 'A on the press', '0 + 2 = 2', A, [a1]);
  await until(S(2));
  await explain(2, 'A on the binder', '2 + 5 = 7', A, [a2]);
  await until(S(3));
  await explain(3, 'C on the press', '2 + 3 = 5', J, [c1]);
  await until(S(4));
  await change([plate, ...labels], [fifth, seventh, ...turn.parts, ...turn.dots], span(4));
  await countdown(turn, 5);
  await until(S(6));
  await leave(turn.parts, span(6) * 0.55);
  await point([fifth, seventh, a2], span(6));
  await until(S(7));
  labels = [];
  const cStart = dot(g.x(7), g.lanes[1] + g.h * 0.095, 0.068, J);
  await explain(7, 'C starts binding at 7', '7 − 5 = 2 min', C.amber, [plate, waiting, cStart]);
  await until(S(8));
  const bStart = dot(g.x(5), g.lanes[0] + g.h * 0.105, 0.068, B);
  await explain(8, 'B starts printing', 'Minute 5', B, [bStart]);
  await until(S(9));
  await explain(9, 'B on the press', '5 + 4 = 9', B, [b1]);
  const rule = [
    text('Binding starts at the later time', cx, cy + 0.65, 29, C.amber, cw - 0.44),
    text('Print finish', cx, cy - 0.05, 27, press, cw - 0.44),
    text('Previous binder finish', cx, cy - 0.61, 27, binder, cw - 0.44)
  ];
  await until(S(10));
  await change(labels, rule, span(10));
  await until(S(11));
  await point([header], span(11), C.ink);
  await finish();

}
