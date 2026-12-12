// STEP 06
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

  function arrow(x1, y1, x2, y2, color = gold, tip = 0.16) {
    const a = Math.atan2((y2 - y1) * yScale, x2 - x1);
    const wing = angle => [x2 - tip * Math.cos(angle), y2 - tip * Math.sin(angle) / yScale];
    return group(line(x1, y1, x2, y2, color, 3),
      line(...wing(a + 0.50), x2, y2, color, 3),
      line(...wing(a - 0.50), x2, y2, color, 3));
  }

  const cx = -cardWidth * 0.18;
  const sx = cardWidth * 0.28;
  const centerY = 0.2;
  const radius = P ? 1.78 : 1.36;
  function sector(start, end, color) {
    const points = Array.from({ length: 33 }, (_, k) => {
      const angle = start + (end - start) * k / 32;
      return pos(cx + radius * Math.cos(angle), centerY + radius * Math.sin(angle) / yScale);
    });
    return new M.Polygon({ vertices: [pos(cx, centerY), ...points], color, strokeWidth: 1 }).setFill(color, 0.30);
  }
  function chance(label, probability, y, color) {
    const tile = rect(sx, y, cardWidth * 0.31, 0.86, color);
    const name = text(label, 31, C.ink, sx, probability ? y + 0.16 : y, cardWidth * 0.26, 0.33);
    if (!probability) return group(tile, name);
    return group(tile, name, text(probability, 30, color, sx, y - 0.20, cardWidth * 0.26, 0.35));
  }
  function weighted(column, a, b) {
    const offset = cardWidth * 0.23, tile = cardWidth * 0.43;
    return group(
      rect(0, 0.27, cardWidth, 3.55),
      text(`Average gain against Column ${column}`, 32, columnColor, 0, 1.54, cardWidth - 0.44),
      rect(-offset, 0.24, tile, 1.63, rowColor, C.bg),
      rect(offset, 0.24, tile, 1.63, C.pink, C.bg),
      text('Row plays A', 26, rowColor, -offset, 0.72, tile - 0.25, 0.34),
      text('Row plays B', 26, C.pink, offset, 0.72, tile - 0.25, 0.34),
      text(`${a} × p`, 43, C.ink, -offset, 0.10, tile - 0.25),
      text(`${b} × (1 − p)`, 43, C.ink, offset, 0.10, tile - 0.25),
      text('payoff × chance', 23, C.muted, 0, -1.05),
    );
  }
  const split = Math.PI * 0.38;
  const beats = [
    async () => {
      await put('panel', group(rect(0, 0.27, cardWidth, 3.55),
        text('Row’s random choice', 33, C.ink, 0, 1.55, cardWidth - 0.5)));
      await put('spinner', group(sector(0, split, rowColor), sector(split, Math.PI * 2, C.pink),
        arrow(cx, centerY, cx + radius * 0.65, centerY + radius * 0.38 / yScale, C.ink),
        circle(cx, centerY, 0.082, C.ink)));
      await put('probabilities', group(chance('A', '', 0.64, rowColor), chance('B', '', -0.60, C.pink)));
    },
    () => put('probabilities', group(chance('A', 'p', 0.64, rowColor), chance('B', '1 − p', -0.60, C.pink))),
    () => note('p + (1 − p) = 1'),
    () => note('Average gain = sum of payoff × chance'),
    async () => { await clear(); await put('weighted', weighted('A', 3, 1)); },
    () => note('3p + 1(1 − p) = 3p + 1 − p', rowColor),
    () => note('Against A   •   1 + 2p coins', rowColor),
    async () => { await clear(); await put('weighted', weighted('B', 0, 2)); },
    () => note('0p + 2(1 − p) = 2 − 2p', C.pink),
    () => note('Against B   •   2 − 2p coins', C.pink),
    async () => {
      await clear();
      await put('compare', group(
        rect(0, 0.27, cardWidth, 3.55),
        text('One mix, two possible averages', 31, C.ink, 0, 1.55, cardWidth - 0.5),
        rect(0, 0.64, cardWidth - 0.76, 0.88, rowColor, C.bg),
        rect(0, -0.49, cardWidth - 0.76, 0.88, columnColor, C.bg),
        text('Column A     1 + 2p', 40, rowColor, 0, 0.64, cardWidth - 1.2),
        text('Column B     2 − 2p', 40, columnColor, 0, -0.49, cardWidth - 1.2),
      ));
      await note('Guaranteed gain   •   min(1 + 2p, 2 − 2p)');
    },
    () => pulse('note'),
  ];

  for (const [i, beat] of beats.entries()) {
    await until(S(i));
    await beat(i);
  }
  const last = beats.length - 1;
  await until(Math.max(S(last), E(last) - 0.48));
  await clear();
}

