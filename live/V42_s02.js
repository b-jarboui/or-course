// STEP 02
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

  // Countdown layout and staggered fade follow the approved V1 practice card.
  async function turn(i, line1, line2) {
    const w = cardWidth - 0.45;
    const cy = -0.15;
    const ry = cy - 0.96;
    const ringRadius = P ? 0.42 : 0.30;
    const dots = Array.from({ length: 12 }, (_, k) => {
      const angle = Math.PI / 2 - k * Math.PI / 6;
      return circle(ringRadius * Math.cos(angle), ry + ringRadius * Math.sin(angle) / yScale,
        P ? 0.073 : 0.055, gold, gold, 1, 0);
    });
    const card = group(
      rect(0, cy, w, 2.8, gold, C.card, 0.98, 2.2),
      text('YOUR TURN', 30, gold, 0, cy + 0.99, w - 0.45, 0.34),
      text(line1, 43, C.ink, 0, cy + 0.40, w - 0.45),
      text(line2, 43, C.ink, 0, cy - 0.22, w - 0.45),
      circle(0, ry, ringRadius, edge, edge, 0, 1.5),
    );
    const entrance = 0.15;
    live.set('turn', card);
    await play(new M.FadeIn(card, { runTime: entrance }),
      ...dots.map(dot => new M.FadeIn(dot, { runTime: entrance })));
    await play(new M.LaggedStart(dots.map(dot => new M.FadeOut(dot)), {
      lagRatio: 1, runTime: E(i) - S(i) - entrance,
    }));
  }

  const grid = table();
  const beats = [
    async () => { await revealTable(grid, [[3, 0], [1, 2]]); await grid.focus(0, 0, 0, 1, rowColor); },
    () => pulse('focus', rowColor),
    async () => { await grid.focus(0, 1, 0, 1, rowColor); await note('A guarantees 0 coins', rowColor); },
    () => grid.focus(1, 0, 1, 1, rowColor),
    () => pulse('focus', rowColor),
    i => turn(i, 'Find the smaller gain', 'in Row B'),
    async () => {
      await drop('turn');
      await grid.focus(1, 0, 1, 0, rowColor);
      await note('A guarantees 0   •   B guarantees 1', rowColor);
    },
    async () => { await grid.focus(1, 0, 1, 1); await pulse('note'); },
    () => note('Maximin   •   max(0, 1) = 1'),
    () => note('Row B guarantees at least 1 coin', rowColor),
    async () => { await grid.focus(0, 0, 0, 1, rowColor); await pulse(grid.key(0, 1)); },
    async () => { await grid.focus(1, 0, 1, 1); await pulse('note'); },
  ];

  for (const [i, beat] of beats.entries()) {
    await until(S(i));
    await beat(i);
  }
  const last = beats.length - 1;
  await until(Math.max(S(last), E(last) - 0.48));
  await clear();
}

