// STEP 03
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


  const panel = box(0, y(-0.16), width, y(4.08));
  const cols = [-width * 0.30, 0, width * 0.30];
  const hy = y(1.49);
  const headers = ['Job', 'Press · min', 'Binder · min'].map((label, i) =>
    text(label, cols[i], hy, 28, [C.ink, press, binder][i], width / 3 - 0.32));
  const orders = ['A', 'B', 'C'];
  const colors = [A, B, J];
  const times = [[2, 5], [4, 1], [3, 4]];
  const rows = orders.map((name, i) => {
    const yy = y(0.97 - i * 0.53);
    return {
      yy,
      bg: box(0, yy, width - 0.56, y(0.48), C.grid, C.bg),
      name: text(name, cols[0], yy + 0.02, 30, colors[i]),
      press: text(String(times[i][0]), cols[1], yy + 0.02, 33, press),
      binder: text(String(times[i][1]), cols[2], yy + 0.02, 33, binder)
    };
  });
  const order = slots(0, y(-1.27), width - 0.34, y(0.60));
  const prompt = text('Job order', 0, y(-0.75), 24, C.muted);
  const pressColumn = box(cols[1], y(0.44), width * 0.23, y(1.56), press, C.bg, 0);
  const bindColumn = box(cols[2], y(0.44), width * 0.23, y(1.56), binder, C.bg, 0);
  const two = box(cols[1], rows[0].yy, 0.66, y(0.43), press, C.bg, 0);
  const one = box(cols[2], rows[1].yy, 0.66, y(0.43), binder, C.bg, 0);

  await until(S(0));
  await enter([panel, ...headers, ...rows.flatMap(row => [row.bg, row.name])], span(0));
  await until(S(1));
  await enter([prompt, ...order.frames, ...order.markers], span(1));
  await until(S(2));
  await enter([pressColumn, ...rows.map(row => row.press)], span(2));
  await until(S(3));
  await change([pressColumn], [two], span(3));
  await until(S(4));
  await enter([bindColumn, ...rows.map(row => row.binder)], span(4));
  await until(S(5));
  await change([bindColumn], [one], span(5));

  const bChip = tag('B', order.centers[2], y(-0.71), 1.0, y(0.49), B, 30);
  await until(S(6));
  await enter([bChip], span(6) * 0.45);
  await play(new M.Transform(bChip, order.chip('B', B, 2), { runTime: span(6) }));
  const assignedB = text('B assigned', cols[0], rows[1].yy + 0.02, 24, C.muted, width / 4);
  await until(S(7));
  await change([one, rows[1].name, rows[1].press, rows[1].binder], [assignedB], span(7));
  await until(S(8));
  await point([two, rows[0].binder, rows[2].press, rows[2].binder], span(8), press);
  const aChip = tag('A', order.centers[0], y(-0.71), 1.0, y(0.49), A, 30);
  await until(S(9));
  await enter([aChip], span(9) * 0.45);
  await play(new M.Transform(aChip, order.chip('A', A, 0), { runTime: span(9) }));
  await until(S(10));
  await point([headers[1], headers[2]], span(10));
  await until(S(11));
  await point([aChip, bChip], span(11));
  await finish();

}
