// STEP 01
export default async function (L) {
  const { M, S, E, until, play, T, P, C } = L;
  const BLUE = '#65baff';
  const GOLD = C.amber;
  const ROW = [BLUE, GOLD];
  const pt = (x, y) => [x, y, 0];
  const live = new Set();

  function box(x, y, w, h, stroke = C.line, fill = C.card, opacity = 1, radius = 0.18) {
    const shape = new M.RoundedRectangle({
      width: w, height: h, cornerRadius: radius, color: stroke, strokeWidth: 2
    });
    shape.setFill(fill, opacity);
    shape.moveTo(pt(x, y));
    return shape;
  }

  function text(value, x, y, size, color, width, height = 0.7) {
    const label = T(String(value), size, color, false, true);
    const scale = Math.min(1, width / label.getWidth(), height / label.getHeight());
    if (scale < 1) label.scale(scale);
    label.moveTo(pt(x, y + 0.06));
    return label;
  }

  function dot(x, y, radius, color) {
    const shape = new M.Circle({ radius, color, strokeWidth: 0 });
    shape.setFill(color, 1);
    shape.moveTo(pt(x, y));
    return shape;
  }

  const options = duration => ({ duration, runTime: duration });

  async function enter(items, duration = 0.42) {
    await play(...items.map(item => new M.FadeIn(item, options(duration))));
    items.forEach(item => live.add(item));
  }

  async function leave(items, duration = 0.30) {
    const shown = items.filter(item => live.has(item));
    if (!shown.length) return;
    await play(...shown.map(item => new M.FadeOut(item, options(duration))));
    shown.forEach(item => live.delete(item));
  }

  async function flash(items, color = C.ink) {
    await play(...items.map(item => new M.Indicate(item, {
      ...options(0.56), color, scaleFactor: 1.04
    })));
  }

  async function finish() {
    const duration = Math.min(0.5, (E(11) - S(11)) * 0.2);
    await until(E(11) - duration);
    await leave([...live], duration);
  }

  function makeTable({ title = 'Profit (coins)', values, wide = false, names = ['Small tent', 'Large tent'] }) {
    const w = P ? 7.18 : wide ? 10.6 : 7.55;
    const h = P ? wide ? 8.05 : 5.10 : 4.50;
    const x = P || wide ? 0 : -2.45;
    const y = P ? wide ? -0.36 : 1.65 : -0.32;
    const top = y + h / 2;
    const labelW = w * 0.34;
    const cellW = (w - labelW - 0.60) / 2;
    const labelX = x - w / 2 + 0.19 + labelW / 2;
    const colX = [labelX + (labelW + cellW) / 2 + 0.10, labelX + (labelW + cellW) / 2 + 0.20 + cellW];
    const rowY = [top - h * 0.48, top - h * 0.72];
    const cellH = h * 0.205;
    const headerY = top - h * 0.273;
    const detailY = top - h * 0.17;
    const heading = label => text(label, x, top - h * 0.075, 27, C.ink, w - 0.6, 0.37);
    const titleLabel = heading(title);
    const headers = ['Quiet', 'Busy'].map((label, c) =>
      text(label, colX[c], headerY, 25, C.ink, cellW - 0.18, 0.42)
    );
    const shell = [box(x, y, w, h), titleLabel, ...headers];
    const labels = rowY.map((yy, r) => text(names[r], labelX + 0.05, yy, 26, ROW[r], labelW - 0.47, 0.51));
    rowY.forEach((yy, r) => {
      shell.push(
        box(labelX, yy, labelW, cellH, ROW[r], ROW[r], 0.10),
        dot(labelX - labelW / 2 + 0.18, yy, 0.044, ROW[r]),
        labels[r]
      );
      colX.forEach(xx => shell.push(box(xx, yy, cellW, cellH, C.line, '#182341')));
    });

    const value = (r, c, label, color = C.ink) =>
      text(label, colX[c], rowY[r], 48, color, cellW - 0.23, cellH * 0.71);
    const cells = values.map((row, r) => row.map((label, c) => value(r, c, label)));
    const outline = (r, c, color = ROW[r]) =>
      box(colX[c], rowY[r], cellW - 0.11, cellH - 0.11, color, color, 0);
    const rowOutline = (r, color = ROW[r]) =>
      box(x, rowY[r], w - 0.25, cellH + 0.12, color, color, 0);
    const detail = (c, label, color) =>
      text(label, colX[c], detailY, 19, color, cellW - 0.16, 0.27);
    return { shell, titleLabel, heading, headers, labels, cells, value, outline, rowOutline, detail,
      noteY: top - h * 0.902, w };
  }

  function polygon(points, color, fill) {
    const shape = new M.Polygon({
      vertices: points.map(([x, y]) => pt(x, y)), color, strokeWidth: 2
    });
    shape.setFill(fill, 1);
    return shape;
  }

  function line(x1, y1, x2, y2, color) {
    return new M.Line({ start: pt(x1, y1), end: pt(x2, y2), color, strokeWidth: 2 });
  }

  function picture(title, landscapeColor) {
    const w = P ? 7.18 : 11.8;
    const h = P ? 8.18 : 4.50;
    const y = -0.32;
    const ground = y - h * 0.22;
    const horizon = y - h * 0.025;
    const top = y + h / 2;
    const stage = [
      box(0, y, w, h, '#485580', '#25395a'),
      box(0, ground - h * 0.09, w - 0.25, h * 0.34, landscapeColor, landscapeColor),
      text(title, 0, top - 0.39, 28, C.ink, w - 0.5, 0.49)
    ];
    return { stage, w, h, ground, horizon, top };
  }

  const fair = picture('Fairground', '#263e3e');
  const sunX = fair.w / 2 - 1.03;
  fair.stage.push(
    dot(sunX, fair.top - 1.0, 0.28, '#fde68a'),
    line(-fair.w / 2 + 0.30, fair.horizon, fair.w / 2 - 0.30, fair.horizon, '#527976'),
    polygon([[-0.65, fair.ground - 0.95], [0.65, fair.ground - 0.95],
      [0.20, fair.horizon], [-0.20, fair.horizon]], '#7b7772', '#7b7772')
  );

  function tent(x, w, h, color, label) {
    const floor = fair.ground + (P ? 0.75 : 0.09);
    return [
      polygon([[x - w / 2, floor], [x + w / 2, floor], [x + w * 0.39, floor + h * 0.55],
        [x, floor + h], [x - w * 0.39, floor + h * 0.55]], color, color),
      polygon([[x - w * 0.17, floor], [x + w * 0.17, floor], [x, floor + h * 0.58]],
        '#1b2940', '#1b2940'),
      line(x - w / 2, floor + h * 0.06, x - w * 0.70, floor, '#b3b8ca'),
      line(x + w / 2, floor + h * 0.06, x + w * 0.70, floor, '#b3b8ca'),
      line(x, floor + h, x, floor + h + 0.32, color),
      polygon([[x, floor + h + 0.32], [x + 0.33, floor + h + 0.22], [x, floor + h + 0.12]], color, color),
      text(label, x, floor - 0.34, 25, C.ink, 2.7, 0.48)
    ];
  }

  const dx = P ? 1.65 : 2.60;
  const blue = tent(-dx, P ? 1.85 : 2.25, P ? 2.0 : 1.32, BLUE, 'Small tent');
  const gold = tent(dx, P ? 2.22 : 3.20, P ? 2.70 : 1.78, GOLD, 'Large tent');
  const crowdY = fair.ground - (P ? 1.13 : 0.95);
  const crowds = [
    box(-dx, crowdY, 2.55, 0.48, C.line, C.card),
    box(dx, crowdY, 2.55, 0.48, C.line, C.card),
    text('Quiet crowd', -dx, crowdY, 19, C.ink, 2.28, 0.30),
    text('Busy crowd', dx, crowdY, 19, C.ink, 2.28, 0.30)
  ];
  const table = makeTable({ values: [[4, 6], ['−2', 12]], wide: true });
  let note = [];

  await until(S(0));
  await enter(fair.stage);
  await until(S(1));
  await enter(blue, 0.40);
  await enter(gold, 0.40);
  await until(S(2));
  await enter(crowds);
  await until(S(3));
  await flash(crowds.slice(2));
  await until(S(4));
  await leave([...live]);
  await enter(table.shell);
  await until(S(5));
  await flash([table.titleLabel]);
  await until(S(6));
  await enter([table.cells[0][0]], 0.34);
  await enter([table.cells[0][1]], 0.34);
  await until(S(7));
  await enter([table.cells[1][0]], 0.34);
  await enter([table.cells[1][1]], 0.34);
  await until(S(8));
  note = [
    box(-0.10, table.noteY, 0.43, 0.26, C.pink, C.pink, 0.16, 0.05),
    dot(0.24, table.noteY, 0.089, GOLD),
    dot(0.50, table.noteY, 0.089, GOLD),
    text('2 coins lost', 1.64, table.noteY, 21, C.pink, 1.8, 0.39)
  ];
  await enter(note);
  await flash([table.cells[1][0]], C.pink);
  await until(S(9));
  await leave(note);
  await flash(table.labels);
  await flash(table.headers);
  await until(S(10));
  await flash([table.cells[0][0], table.cells[1][1]], C.green);
  await until(S(11));
  await flash([table.cells[1][1]], GOLD);
  await finish();
}
