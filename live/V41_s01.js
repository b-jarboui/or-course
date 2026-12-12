// STEP 01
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


  const panel = box(0, y(-0.17), width, y(4.07));
  const shop = text('Print shop', 0, y(1.48), 42);
  const divider = line(-width / 2 + 0.35, y(1.13), width / 2 - 0.35, y(1.13));
  const mx = P ? 1.78 : 2.6;
  const printer = machine(-mx, y(0.43), 'Print the pages', press, 'press');
  const finisher = machine(mx, y(0.43), 'Bind the pages', binder, 'binder');
  const route = arrow(-0.43, y(0.41), 0.43, y(0.41), C.muted);
  const ready = text('A, B and C ready at minute 0', 0, y(-0.72), 26, C.ink);
  const jobTags = 'ABC'.split('').map((name, i) => {
    const colors = [A, B, J];
    const durations = [[2, 5], [4, 1], [3, 4]];
    const x = (i - 1) * width / 3;
    const w = width / 3 - 0.25;
    const cy = y(-1.42);
    const [p, b] = durations[i];
    return new M.VGroup(
      box(x, cy, w, P ? 1.36 : 0.97, colors[i]),
      text(name, x, cy + (P ? 0.37 : 0.23), 28, colors[i], w - 0.22),
      text(`Press ${p} min`, x, cy + 0.015, 21, press, w - 0.20),
      text(`Binder ${b} min`, x, cy - (P ? 0.34 : 0.23), 21, binder, w - 0.20)
    );
  });
  const constraints = text('One job per machine  •  Same order on both', 0, y(-1.99), 22, C.amber);

  await until(S(0));
  await enter([panel, shop, divider], span(0));
  await until(S(1));
  await point([shop], span(1), C.ink);
  await until(S(2));
  await enter([...printer, ...finisher, route], span(2));
  await until(S(3));
  await enter([ready], span(3));
  await until(S(4));
  await enter([jobTags[0]], span(4));
  await until(S(5));
  await enter([jobTags[1]], span(5));
  await until(S(6));
  await enter([jobTags[2]], span(6));
  await until(S(7));
  await enter([constraints], span(7));

  const g = timeline({ max: 12, ticks: 2 });
  const order = g.header('Finish all three jobs as early as possible');
  const minutes = g.note();
  const pA = g.block('A', 0, 0, 2, A, true);
  const bA = g.block('A', 1, 2, 7, A, true);
  const trace = arrow(g.x(2), g.lanes[0] - g.h * 0.085,
    g.x(2), g.lanes[1] + g.h * 0.085, A);

  await until(S(8));
  await change([...live], [...g.back, order, minutes, pA, bA, trace], span(8));
  const last = g.block('Last job', 1, 10, 12, C.amber, true);
  const edge = line(g.x(12), g.lanes[1] - g.h * 0.10,
    g.x(12), g.lanes[1] + g.h * 0.10, C.amber, 4);
  await until(S(9));
  await enter([last, edge], span(9));
  const makespan = g.header('Makespan = elapsed time to the final finish', C.amber);
  const start = g.x(0), end = g.x(12), by = g.lanes[1] + g.h * 0.11;
  const measure = arrow(start, by, end, by, C.amber);
  await until(S(10));
  await change([order, trace], [makespan, measure], span(10));
  await until(S(11));
  await point([pA, bA], span(11), A);
  await finish();

}
