// STEP 05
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

  // V1's two-line practice card and clockwise fading dot ring.
  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = box(cx, cy, w, h, GOLD, C.card, 0.96, 0.22);
    const head = text('YOUR TURN', cx, cy + h / 2 - 0.42, 30, GOLD, w - 0.50, 0.48);
    const a = text(line1, cx, cy + 0.38, 44, C.ink, w - 0.50, 0.59);
    const b = text(line2, cx, cy - 0.34, 44, C.ink, w - 0.50, 0.59);
    const r = 0.30;
    const ry = cy - h / 2 + 0.55;
    const track = new M.Circle({ radius: r, color: C.grid, strokeWidth: 1.5 });
    track.moveTo(pt(cx, ry));
    const dots = Array.from({ length: 12 }, (_, k) => {
      const angle = Math.PI / 2 - k * Math.PI / 6;
      return dot(cx + r * Math.cos(angle), ry + r * Math.sin(angle), 0.055, GOLD);
    });
    return { parts: [bg, head, a, b, track], dots };
  }

  async function countdown(card, i) {
    await until(S(i));
    const duration = E(i) - S(i);
    await play(new M.LaggedStart(card.dots.map(mark =>
      new M.FadeOut(mark, options(duration / 12))
    ), { lagRatio: 1, ...options(duration) }));
    card.dots.forEach(mark => live.delete(mark));
  }

  const table = makeTable({ values: [[4, 6], ['−2', 12]] });
  const best = [table.detail(0, 'Best  4', C.green), table.detail(1, 'Best  12', C.green)];
  const transitionTitle = table.heading('Profit → regret (coins)');
  const regretTitle = table.heading('Regret (coins)');
  const question = turnCard(sideX, sideY, sideW, sideH, 'Subtract the small tent’s', 'busy profit from 12.');
  const selected = table.outline(0, 1, C.muted);
  const regrets = [[0, 6], [6, 0]].map((row, r) =>
    row.map((value, c) => table.value(r, c, value, value === 0 ? C.green : ROW[r]))
  );

  async function regret(r, c, equation) {
    await side(`${c === 0 ? 'Quiet' : 'Busy'}  ·  ${r === 0 ? 'Small tent' : 'Large tent'}`, [[equation, ROW[r]]]);
    const working = table.value(r, c, equation, ROW[r]);
    await leave([table.cells[r][c]], 0.21);
    await enter([working], 0.25);
    await leave([working], 0.26);
    await enter([regrets[r][c]], 0.34);
  }

  await until(S(0));
  await enter([...table.shell, ...table.cells.flat()]);
  await flash([table.cells[0][1], table.cells[1][1]], GOLD);
  await until(S(1));
  await side('Regret', [['Best profit − actual profit', C.ink]]);
  await until(S(2));
  await flash(table.headers, C.green);
  await until(S(3));
  await leave([table.titleLabel], 0.20);
  await enter([transitionTitle, best[0]]);
  await regret(0, 0, '4 − 4 = 0');
  await until(S(4));
  await regret(1, 0, '4 − (−2) = 6');
  await until(S(5));
  await enter([best[1]]);
  await flash([table.cells[1][1], best[1]], C.green);
  await until(S(6));
  await leave(panel, 0.24);
  await enter([selected, ...question.parts, ...question.dots], 0.33);
  await countdown(question, 7);
  await until(S(8));
  await leave([selected, ...question.parts]);
  await regret(0, 1, '12 − 6 = 6');
  await until(S(9));
  await regret(1, 1, '12 − 12 = 0');
  await leave([transitionTitle], 0.20);
  await enter([regretTitle], 0.30);
  await until(S(10));
  await side('Regret', [['Best profit − actual profit', C.ink]]);
  await flash([regrets[0][0], regrets[1][1]], C.green);
  await until(S(11));
  await flash([regrets[0][1], regrets[1][0]], GOLD);
  await finish();
}
