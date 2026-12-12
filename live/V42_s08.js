// STEP 08
export default async function (L) {

  const { M, S, E, until, play, T, P, FW, C } = L;
  const rowColor = C.cyan;
  const columnColor = '#fb9b62';
  const gold = C.amber;
  const edge = '#3b4969';
  const live = new Map();
  const yScale = P ? 1.73 : 1;
  const yCenter = P ? -0.32 : -0.13;
  const pos = (x, y) => [x, y * yScale + yCenter, 0];
  const width = FW - (P ? 0.9 : 3.3);
  const cardWidth = Math.min(width, 7.5);

  function text(value, size, color, x, y, maxWidth = cardWidth, maxHeight = 0.48) {
    const label = T(String(value), size, color, false, true);
    label.scale(Math.min(1, maxWidth / label.getWidth(), maxHeight * yScale / label.getHeight()));
    return label.moveTo(pos(x, y));
  }

  function rect(x, y, w, h, color = edge, fill = C.card, opacity = 1, strokeWidth = 2) {
    return new M.RoundedRectangle({
      width: w, height: h * yScale, cornerRadius: 0.13, color, strokeWidth,
    }).setFill(fill, opacity).moveTo(pos(x, y));
  }

  function group(...parts) {
    return new M.VGroup(...parts);
  }

  async function put(name, object, duration = 0.4) {
    await drop(name);
    live.set(name, object);
    await play(new M.FadeIn(object, { runTime: duration }));
  }

  async function drop(...names) {
    const removals = names.filter(name => live.has(name)).map(name => {
      const object = live.get(name);
      live.delete(name);
      return new M.FadeOut(object, { runTime: 0.24 });
    });
    if (removals.length) await play(...removals);
  }

  async function clear(duration = 0.42) {
    if (live.size) {
      await play(...Array.from(live.values(), object => new M.FadeOut(object, { runTime: duration })));
      live.clear();
    }
  }

  async function pulse(name, color = gold) {
    await play(new M.Indicate(live.get(name), { color, scaleFactor: 1.025, runTime: 0.58 }));
  }

  function line(x1, y1, x2, y2, color = edge, strokeWidth = 2) {
    return new M.Line({ start: pos(x1, y1), end: pos(x2, y2), color, strokeWidth });
  }

  function circle(x, y, radius, color, fill = color, opacity = 1, strokeWidth = 2) {
    return new M.Circle({ radius, color, strokeWidth }).setFill(fill, opacity).moveTo(pos(x, y));
  }

  function note(value, color = gold) {
    return put('note', group(
      rect(0, -2.05, cardWidth, 0.53, color),
      text(value, 29, color, 0, -2.05, cardWidth - 0.5, 0.37),
    ));
  }

  function table(rows = 2, heading = 'Row gain · coins per round', columns = ['A', 'B'], labels = ['A', 'B', 'C'],
    rowName = 'Row', columnName = 'Column') {
    const stepX = cardWidth * 0.31;
    const cellW = stepX - 0.13;
    const stepY = rows === 3 ? 0.72 : 1.03;
    const cellH = stepY - 0.11;
    const tx = [-cardWidth * 0.12, cardWidth * 0.19];
    const ty = Array.from({ length: rows }, (_, r) => 0.32 - r * stepY);
    const parts = [
      rect(0, 0.28, cardWidth, 3.55),
      text(heading, 31, C.ink, 0, 1.66, cardWidth - 0.5),
      ...columns.map((label, c) => text(`${columnName} ${label}`, 25, columnColor, tx[c], 1.04, cellW)),
      ...ty.flatMap((y, r) => [
        text(`${rowName} ${labels[r]}`, 25, rowColor, -cardWidth * 0.375, y, cardWidth * 0.22),
        ...tx.map(x => rect(x, y, cellW, cellH, edge, C.bg)),
      ]),
    ];
    const key = (r, c) => `cell-${r}-${c}`;
    const number = (r, c, value) => text(value, 58, C.ink, tx[c], ty[r], cellW - 0.15, cellH - 0.10);
    return {
      frame: group(...parts),
      key,
      value: number,
      cell: (r, c, value) => put(key(r, c), number(r, c, value)),
      focus(r0, c0, r1 = r0, c1 = c0, color = gold) {
        return put('focus', rect((tx[c0] + tx[c1]) / 2, (ty[r0] + ty[r1]) / 2,
          cellW + 0.05 + (c1 - c0) * stepX, cellH + 0.04 + (r1 - r0) * stepY, color, color, 0, 3));
      },
    };
  }

  async function revealTable(grid, values) {
    await put('table', grid.frame);
    const cells = values.flatMap((row, r) => row.map((value, c) => {
      const object = grid.value(r, c, value);
      live.set(grid.key(r, c), object);
      return new M.FadeIn(object, { runTime: 0.4 });
    }));
    await play(...cells);
  }

  function arrow(x1, y1, x2, y2, color = gold, tip = 0.16) {
    const a = Math.atan2((y2 - y1) * yScale, x2 - x1);
    const wing = angle => [x2 - tip * Math.cos(angle), y2 - tip * Math.sin(angle) / yScale];
    return group(line(x1, y1, x2, y2, color, 3),
      line(...wing(a + 0.50), x2, y2, color, 3),
      line(...wing(a - 0.50), x2, y2, color, 3));
  }

  function graph({ peakX = 0.25, peakY = 1.5, maxY = 3, axis = 'Chance of Row A, p',
    unit = 'Average Row gain · coins per round', leftLabel = 'Column A', rightLabel = 'Column B' } = {}) {
    const w = Math.min(width - 1.65, 8.3);
    const left = -w / 2 + 0.17;
    const x = p => left + w * p;
    const y = gain => -1.30 + (gain / maxY) * 2.59;
    const rising = gain => line(x(0), y(maxY === 3 ? 1 : 0), x(1), y(gain), rowColor, 4);
    const falling = gain => line(x(0), y(maxY === 3 ? 2 : 4), x(1), y(gain), columnColor, 4);
    const px = x(peakX), py = y(peakY);
    const parts = [
      rect(0, 0.23, Math.min(width, w + 1.65), 3.72),
      text(unit, 28, C.pink, 0, 1.80, w + 0.85, 0.35),
      text(leftLabel, 22, rowColor, -w * 0.25, 1.46, w * 0.48, 0.28),
      text(rightLabel, 22, columnColor, w * 0.25, 1.46, w * 0.48, 0.28),
      text(axis, 23, rowColor, 0, -1.45, w * 0.78, 0.27),
      line(x(0), y(0), x(1) + 0.2, y(0), C.muted),
      line(x(0), y(0), x(0), y(maxY) + 0.05, C.muted),
      text('0', 18, C.muted, x(0), -1.48, 0.34, 0.25),
      text('1', 18, C.muted, x(1), -1.48, 0.34, 0.25),
    ];
    for (let i = 1; i <= maxY; i++) {
      parts.push(line(x(0), y(i), x(1), y(i), edge, 1));
      parts.push(text(i, 18, C.muted, x(0) - 0.31, y(i), 0.3, 0.28));
    }
    function dashed(x1, y1, x2, y2) {
      const count = 8;
      return Array.from({ length: count }, (_, k) => {
        const a = k / count, b = (k + 0.54) / count;
        return line(x1 + (x2 - x1) * a, y1 + (y2 - y1) * a,
          x1 + (x2 - x1) * b, y1 + (y2 - y1) * b, gold, 2);
      });
    }
    return {
      frame: group(...parts),
      lines: group(rising(maxY), falling(0)),
      lower: group(line(x(0), y(maxY === 3 ? 1 : 0), px, py, gold, 6),
        line(px, py, x(1), y(0), gold, 6)),
      point: circle(px, py, 0.105, gold),
      guides: group(...dashed(x(0), py, px, py), ...dashed(px, y(0), px, py)),
      shade: () => new M.Polygon({ vertices: [pos(x(0), y(0)), pos(x(0), y(1)), pos(px, py),
        pos(x(1), y(0))], color: gold, strokeWidth: 0 }).setFill(gold, 0.22),
    };
  }

  const gains = graph({ leftLabel: 'Against A: 1 + 2p', rightLabel: 'Against B: 2 − 2p' });
  const drill = table(2, 'Kicker gain · tokens', ['left', 'right'], ['left', 'right'], 'Shoot', 'Guard');
  const penalty = graph({ peakX: 0.5, peakY: 2, maxY: 4, axis: 'Chance of shooting left, p',
    unit: 'Average kicker gain · tokens per shot', leftLabel: 'Guard right: 4p', rightLabel: 'Guard left: 4(1 − p)' });
  const rowX = cardWidth * 0.26;
  const modelLabel = (s, y, color) => group(rect(0, y, cardWidth - 0.85, 0.60, color, C.bg),
    text(s, 36, color, 0, y, cardWidth - 1.25, 0.43));
  function average(y, row, equation) {
    return group(rect(0, y, cardWidth - 0.85, 0.73, edge, C.bg),
      text(row, 27, rowColor, -rowX, y, cardWidth * 0.25, 0.38),
      text(equation, 35, C.ink, cardWidth * 0.10, y, cardWidth * 0.61, 0.46));
  }
  function goal() {
    const gx = cardWidth * 0.32;
    const net = Array.from({ length: 9 }, (_, i) => {
      const x = -gx + i * gx / 4;
      return line(x, 0.04, x, 1.17, edge, 1);
    });
    const mesh = [0.04, 0.32, 0.60, 0.89, 1.17].map(y => line(-gx, y, gx, y, edge, 1));
    return group(
      rect(0, 0.27, cardWidth, 3.55, '#567e73', '#132d30'),
      ...net, ...mesh,
      line(-gx, 0.04, -gx, 1.17, C.ink, 4), line(-gx, 1.17, gx, 1.17, C.ink, 4),
      line(gx, 1.17, gx, 0.04, C.ink, 4),
      text('LEFT', 22, rowColor, -gx * 0.61, 0.73, gx * 0.6, 0.33),
      text('RIGHT', 22, C.pink, gx * 0.61, 0.73, gx * 0.6, 0.33),
      circle(0, 0.44, 0.14, columnColor),
      line(0, 0.30, 0, 0.05, columnColor, 4), line(-0.29, 0.28, 0.29, 0.28, columnColor, 3),
      circle(0, -0.83, 0.21, C.ink, '#25334e'),
      circle(0, -0.83, 0.072, C.ink),
      arrow(-0.21, -0.67, -gx * 0.65, 0.20, rowColor),
      arrow(0.21, -0.67, gx * 0.65, 0.20, C.pink),
      text('SAVE · 0 TOKENS', 23, columnColor, -gx * 0.79, -1.14, gx * 1.2, 0.35),
      text('GOAL · 4 TOKENS', 23, gold, gx * 0.79, -1.14, gx * 1.2, 0.35),
    );
  }
  function practice() {
    const w = cardWidth - 0.9;
    const x = w * 0.21;
    const y = -0.96;
    return group(
      rect(0, 0.27, cardWidth, 3.55),
      text('Practice the card game', 31, C.ink, 0, 1.58),
      rect(0, 0.79, w, 0.52, edge, C.bg),
      text('Row A', 24, rowColor, -w * 0.34, 0.79, w * 0.25),
      text('3', 27, C.ink, -x * 0.4, 0.79, 0.55),
      text('0', 27, C.ink, x, 0.79, 0.55),
      rect(0, 0.22, w, 0.52, edge, C.bg),
      text('Row B', 24, rowColor, -w * 0.34, 0.22, w * 0.25),
      text('1', 27, C.ink, -x * 0.4, 0.22, 0.55),
      text('2', 27, C.ink, x, 0.22, 0.55),
      text('Chance of A', 20, rowColor, -w * 0.32, y, w * 0.28, 0.28),
      line(-w * 0.13, y, w * 0.39, y, C.muted, 3),
    );
  }
  const beats = [
    async () => {
      await put('graph', gains.frame);
      await put('shade', gains.shade());
      await put('lines', gains.lines);
      await put('peak', gains.point);
    },
    async () => {
      await clear();
      await put('model', group(rect(0, 0.27, cardWidth, 3.55),
        text('Row’s guaranteed average gain', 31, C.ink, 0, 1.57, cardWidth - 0.5)));
      await put('against-a', modelLabel('v ≤ 1 + 2p', 0.75, rowColor));
    },
    () => put('against-b', modelLabel('v ≤ 2 − 2p', 0.04, columnColor)),
    async () => {
      await put('probability', modelLabel('0 ≤ p ≤ 1', -0.67, rowColor));
      await note('Maximize v');
    },
    async () => {
      await clear();
      await put('split', group(rect(0, 0.27, cardWidth, 3.55),
        text('Column’s equal split', 34, C.ink, 0, 1.60),
        text('A with chance ½', 26, columnColor, -rowX, 0.97, cardWidth * 0.42),
        text('B with chance ½', 26, columnColor, rowX, 0.97, cardWidth * 0.42)));
      await put('row-a', average(0.22, 'Row A', '(3 + 0) ÷ 2'));
    },
    async () => {
      await put('row-b', average(-0.68, 'Row B', '(1 + 2) ÷ 2'));
      await note('Both averages = 3 ÷ 2 = 1½ coins');
    },
    () => note('Row guarantees 1½   •   Column caps at 1½'),
    async () => { await clear(); await put('goal', goal()); },
    async () => {
      await pulse('goal', columnColor);
      await clear();
      await revealTable(drill, [[0, 4], [4, 0]]);
    },
    async () => {
      await clear();
      await put('graph', penalty.frame);
      await put('lines', penalty.lines);
    },
    async () => {
      await put('lower', penalty.lower);
      await put('guides', penalty.guides);
      await put('peak', penalty.point);
      await note('At p = ½, both gains are 2 tokens');
    },
    async () => {
      await clear(0.28);
      const w = cardWidth - 0.9;
      const sliderY = -0.96;
      await put('practice', practice());
      await put('slider', circle(w * 0.13, sliderY, 0.10, gold), 0.20);
      const x = -w * 0.084;
      const editedX = w * 0.21;
      await put('editor', group(rect(editedX, 0.22, 0.71, 0.43, gold, C.bg),
        text('1', 27, gold, editedX, 0.22, 0.55, 0.33)), 0.25);
      await drop('editor');
      await put('added', group(rect(0, -0.35, w, 0.52, rowColor, C.bg),
        text('Row C', 24, rowColor, -w * 0.34, -0.35, w * 0.25),
        text('0', 27, C.ink, x, -0.35, 0.55), text('−1', 27, C.ink, w * 0.21, -0.35, 0.55)), 0.25);
      await drop('added');
      await play(new M.Transform(live.get('slider'), circle(0, sliderY, 0.10, gold), { runTime: 0.52 }));
      await note('p = ¼');
    },
  ];

  for (const [i, beat] of beats.entries()) {
    await until(S(i));
    await beat(i);
  }
  const last = beats.length - 1;
  await until(Math.max(S(last), E(last) - 0.48));
  await clear();
}

