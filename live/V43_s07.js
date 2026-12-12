// STEP 07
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

  const sideX = P ? 0 : 3.92;
  const sideY = P ? -3.08 : -0.32;
  const sideW = P ? 7.18 : 4.75;
  const sideH = P ? 3.30 : 4.50;
  let panel = [];

  async function side(title, entries, foot = '') {
    await leave(panel);
    const top = sideY + sideH / 2;
    panel = [
      box(sideX, sideY, sideW, sideH),
      text(title, sideX, top - 0.40, 25, C.ink, sideW - 0.55, 0.45)
    ];
    const slots = entries.length === 1
      ? [sideY + 0.10]
      : [sideY + 0.51, sideY - 0.42];
    entries.forEach(([label, color], j) => {
      panel.push(
        box(sideX, slots[j], sideW - 0.40, 0.78, color, color, 0.075),
        text(label, sideX, slots[j], 29, color, sideW - 0.72, 0.50)
      );
    });
    if (foot) {
      panel.push(text(foot, sideX, sideY - sideH / 2 + 0.42, 22, C.ink, sideW - 0.55, 0.41));
    }
    await enter(panel);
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

  const tents = makeTable({ values: [[4, 6], ['−2', 12]] });
  const posters = makeTable({
    values: [[3, 7], [1, 11]], names: ['Small batch', 'Large batch']
  });
  const shop = picture('School poster shop', '#4b3d3b');
  const batchX = P ? 1.62 : 2.75;
  const counterY = shop.ground + (P ? 0.05 : 0.09);
  const counterW = shop.w - 0.55;
  const awningY = shop.top - (P ? 1.56 : 1.0);
  const posterY = counterY + (P ? 1.55 : 0.80);
  const signY = counterY - (P ? 0.61 : 0.47);

  shop.stage.push(box(0, awningY, counterW, 0.39, '#de7e89', '#964b6b'));
  for (let i = 0; i < 8; i++) {
    const segment = counterW / 8;
    const x = -counterW / 2 + (i + 0.5) * segment;
    if (i % 2 === 0) shop.stage.push(box(x, awningY, segment - 0.04, 0.33, '#e6a8ac', '#e6a8ac', 1, 0.04));
  }

  function poster(x, y, color) {
    return [
      box(x, y, 0.94, 1.16, color, '#f1dbc1', 1, 0.06),
      dot(x + 0.19, y + 0.23, 0.10, '#dc745d'),
      polygon([[x - 0.37, y - 0.36], [x - 0.05, y + 0.14], [x + 0.37, y - 0.36]], color, color),
      line(x - 0.34, y - 0.44, x + 0.34, y - 0.44, '#925f59')
    ];
  }

  const smallPosters = [...poster(-batchX + 0.25, posterY + 0.13, BLUE), ...poster(-batchX, posterY, BLUE)];
  const largePosters = [
    ...poster(batchX + 0.65, posterY + 0.14, GOLD),
    ...poster(batchX + 0.25, posterY + 0.09, GOLD),
    ...poster(batchX - 0.15, posterY + 0.04, GOLD),
    ...poster(batchX - 0.52, posterY, GOLD)
  ];
  const counter = box(0, counterY, counterW, 0.20, '#bc8a75', '#9d6855');
  shop.stage.push(counter);

  function tags(x, color, quiet, busy) {
    const w = P ? 2.99 : 3.52;
    return [
      box(x, signY, w, 0.58, color, '#282139'),
      text(`Quiet ${quiet}  ·  Busy ${busy} coins`, x, signY, 21, color, w - 0.26, 0.38)
    ];
  }

  function crowdIcon(c) {
    const w = P ? 7.18 : 7.55;
    const labelW = w * 0.34;
    const cellW = (w - labelW - 0.60) / 2;
    const x = (P ? 0 : -2.45) - w / 2 + 0.29 + labelW + cellW / 2 + c * (cellW + 0.10);
    const y = P ? 3.27 : 1.11;
    return [-0.20, 0, 0.20].flatMap(dx => [
      dot(x + dx, y + 0.096, 0.040, C.cyan),
      box(x + dx, y - 0.022, 0.105, 0.105, C.cyan, C.cyan, 1, 0.035)
    ]);
  }

  const averages = [['(4 + 6) ÷ 2 = 5', BLUE], ['(−2 + 12) ÷ 2 = 5', GOLD]];
  const posterAverages = [['(3 + 7) ÷ 2 = 5', BLUE], ['(1 + 11) ÷ 2 = 6', GOLD]];

  await until(S(0));
  await enter([...tents.shell, ...tents.cells.flat(), ...crowdIcon(0), ...crowdIcon(1)]);
  await side('Equal weights', [['Quiet = Busy', C.cyan]]);
  await until(S(1));
  await side('Average profit', [['4 + 6 = 10', BLUE]]);
  await side('Average profit', [averages[0]]);
  await until(S(2));
  await side('Average profit', [averages[0], ['−2 + 12 = 10', GOLD]]);
  await side('Average profit', averages);
  await until(S(3));
  await side('Laplace rule', averages, '5 = 5   ·   Either tent');
  await until(S(4));
  await leave([...live]);
  await enter(shop.stage);
  await enter([...smallPosters, ...largePosters]);
  await enter([
    text('Small batch', -batchX, posterY + 0.83, 24, BLUE, 2.65, 0.43),
    text('Large batch', batchX, posterY + 0.83, 24, GOLD, 2.65, 0.43)
  ]);
  await until(S(5));
  await enter(tags(-batchX, BLUE, 3, 7));
  await until(S(6));
  await enter(tags(batchX, GOLD, 1, 11));
  await until(S(7));
  await leave([...live]);
  await enter([...posters.shell, ...posters.cells.flat()]);
  await side('Average profit', [['3 + 7 = 10', BLUE]]);
  await side('Average profit', [posterAverages[0]]);
  await until(S(8));
  await side('Average profit', [posterAverages[0], ['1 + 11 = 12', GOLD]]);
  await side('Average profit', posterAverages);
  await until(S(9));
  await side('Laplace rule', posterAverages, '6 > 5   ·   Large poster batch');
  await until(S(10));
  await leave([...live]);
  await enter([...tents.shell, ...tents.cells.flat()]);
  await side('Try a change', [['Edit a tent profit', C.cyan], ['Hurwicz best weight  ·  0.7', C.pink]]);
  await flash([tents.cells[0][0], ...panel.slice(-1)], C.cyan);
  await until(S(11));
  await side('Practise in the app', [['Open from the description', C.ink]]);
  await finish();
}
