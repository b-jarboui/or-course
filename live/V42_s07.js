// STEP 07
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
  const beats = [
    async () => { await put('graph', gains.frame); await put('lines', gains.lines); },
    () => put('lower', gains.lower),
    () => pulse('lower'),
    () => note('At the crossing:   1 + 2p = 2 − 2p'),
    i => turn(i, 'Solve for p', '1 + 2p = 2 − 2p'),
    async () => { await drop('turn'); await note('Subtract 1   →   2p = 1 − 2p'); },
    () => note('Add 2p   →   4p = 1'),
    async () => { await note('Divide by 4   →   p = ¼'); await put('guides', gains.guides); },
    () => note('Row A: ¼   •   Row B: 1 − ¼ = ¾'),
    async () => { await note('1 + ½ = 2 − ½ = 1½ coins'); await put('peak', gains.point); },
    () => pulse('peak'),
    () => note('Row’s best mix   •   A: ¼   and   B: ¾', rowColor),
  ];

  for (const [i, beat] of beats.entries()) {
    await until(S(i));
    await beat(i);
  }
  const last = beats.length - 1;
  await until(Math.max(S(last), E(last) - 0.48));
  await clear();
}

