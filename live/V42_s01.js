// STEP 01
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

  function coin(x, y, radius = 0.34) {
    return group(
      circle(x, y, radius, gold, '#714825'),
      circle(x, y, radius * 0.72, gold, gold, 0, 1.5),
      text('1', 30, gold, x, y, radius * 1.2, radius * 1.15),
    );
  }

  const x = cardWidth * 0.31;
  const player = (name, px, color) => group(
    circle(px, 1.57, P ? 0.26 : 0.20, color, color, 0.8),
    rect(px, 1.13, 1.05, 0.35, color, color, 0.21),
    text(name, 26, color, px, 1.12, 1.0, 0.29),
  );
  function playingCard(px, py, value, color, small = false) {
    const w = small ? 0.74 : 0.95, h = small ? 0.82 : 1.18;
    return group(rect(px, py, w, h, color, '#202e4c'),
      rect(px, py, w - 0.16, h - 0.14, color, color, 0.06, 1),
      text(value, small ? 27 : 42, color, px, py, w - 0.21, h * 0.55));
  }
  const grid = table();
  const beats = [
    () => put('felt', group(
      rect(0, 0.18, cardWidth, 3.71, '#507b86', '#152d3b'),
      rect(0, 0.18, cardWidth - 0.28, 3.46, '#507b86', '#152d3b', 0.1, 1),
    )),
    () => pulse('felt', '#507b86'),
    () => put('players', group(player('ROW', -x, rowColor), player('COLUMN', x, columnColor))),
    () => put('hands', group(
      playingCard(-x - 0.47, 0.26, 'A', rowColor, true), playingCard(-x + 0.47, 0.26, 'B', rowColor, true),
      playingCard(x - 0.47, 0.26, 'A', columnColor, true), playingCard(x + 0.47, 0.26, 'B', columnColor, true),
    )),
    async () => {
      await drop('hands');
      await put('cards', group(playingCard(-x, -0.20, '◆', rowColor), playingCard(x, -0.20, '◆', columnColor)));
    },
    async () => {
      await put('cards', group(playingCard(-x, -0.20, 'B', rowColor), playingCard(x, -0.20, 'A', columnColor)));
      await put('coin', coin(x, -1.27, 0.25), 0.20);
      await play(new M.Transform(live.get('coin'), coin(-x, -1.27, 0.25), { runTime: 0.66 }));
    },
    () => note('Row +1 coin     •     Column −1 coin'),
    async () => { await clear(); await put('table', grid.frame); },
    async () => { await grid.cell(0, 0, 3); await grid.cell(0, 1, 0); },
    async () => { await grid.cell(1, 0, 1); await grid.cell(1, 1, 2); },
    () => pulse('table', rowColor),
    () => grid.focus(0, 0, 1, 1),
  ];

  for (const [i, beat] of beats.entries()) {
    await until(S(i));
    await beat(i);
  }
  const last = beats.length - 1;
  await until(Math.max(S(last), E(last) - 0.48));
  await clear();
}

