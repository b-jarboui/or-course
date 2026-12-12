// STEP 01
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;
  const BLUE = '#63a8ff';
  const GOLD = C.amber;
  const center = P ? -0.30 : -0.20;
  const width = FW - (P ? 0.72 : 1.50);
  const height = P ? 9.25 : 4.60;
  const top = center + height / 2;
  const bottom = center - height / 2;
  const at = (x, y) => [x, y, 0];
  const shown = new Set();

  function box(w, h, x, y, stroke = C.line, fill = C.card, opacity = 0.96, radius = 0.17) {
    const shape = new M.RoundedRectangle({
      width: w, height: h, cornerRadius: radius, color: stroke, strokeWidth: 1.5
    });
    shape.setFill(fill, opacity);
    shape.moveTo(at(x, y));
    return shape;
  }

  function line(x1, y1, x2, y2, color, strokeWidth = 2) {
    return new M.Line({ start: at(x1, y1), end: at(x2, y2), color, strokeWidth });
  }

  function circle(r, x, y, color, fill = color, opacity = 1, strokeWidth = 1.5) {
    const shape = new M.Circle({ radius: r, color, strokeWidth });
    shape.setFill(fill, opacity);
    shape.moveTo(at(x, y));
    return shape;
  }

  function text(value, size, color, x, y, maxW = width - 0.50, maxH = 0.66) {
    const item = T(value, size, color, false, true);
    const scale = Math.min(1, maxW / item.getWidth(), maxH / item.getHeight());
    if (scale < 1) item.scale(scale);
    item.moveTo(at(x, y));
    return item;
  }

  function tag(value, color, x, y, maxW = width - 0.60) {
    const item = pill(value, color, P ? 20 : 19);
    if (item.getWidth() > maxW) item.scale(maxW / item.getWidth());
    item.moveTo(at(x, y));
    return item;
  }

  const frame = () => box(width, height, 0, center);
  const beatTime = (i, cap = 0.85) => Math.min(cap, Math.max(0.10, (E(i) - S(i)) * 0.28));
  const fadeIn = (item, runTime) => new M.FadeIn(item, { runTime });
  const fadeOut = (item, runTime) => new M.FadeOut(item, { runTime });

  async function enter(items, duration = 0.60, stagger = false) {
    const animations = items.map(item => fadeIn(item, duration));
    await play(...(stagger
      ? [new M.LaggedStart(animations, { lagRatio: 0.13, runTime: duration })]
      : animations));
    items.forEach(item => shown.add(item));
  }

  async function leave(items, duration = 0.32) {
    const visible = items.filter(item => shown.has(item));
    if (!visible.length) return;
    await play(...visible.map(item => fadeOut(item, duration)));
    visible.forEach(item => shown.delete(item));
  }

  async function clear(duration = 0.32) {
    await leave([...shown], duration);
  }

  async function calm(i, items, color) {
    await play(...items.map(item => new M.Indicate(item, {
      color, scaleFactor: 1.025, runTime: beatTime(i, 0.95)
    })));
  }

  async function finish(i) {
    const duration = beatTime(i, 0.55);
    await until(E(i) - duration);
    await clear(duration);
  }

  function bar(start, working, stopped, x, y, unit, h) {
    const segment = (from, length, color) =>
      box(length * unit, h, x + (from + length / 2) * unit, y,
        color, color, 0.70, Math.min(0.08, length * unit / 3));
    return {
      run: segment(start, working, BLUE),
      stop: segment(start + working, stopped, GOLD)
    };
  }

  function bracket(left, right, y, color = C.green) {
    return [
      line(left, y + 0.13, left, y, color),
      line(left, y, right, y, color),
      line(right, y, right, y + 0.13, color)
    ];
  }

  function timeline(y, x, span, { bills = false, label = 'Elapsed hours', h = 0.48 } = {}) {
    const u = span / 40;
    const p = hour => x + hour * u;
    const short = bar(0, 10, 2, x, y, u, h);
    const long = bar(12, 26, 2, x, y, u, h);
    const dots = [0, 12, 40].map(hour => circle(0.10, p(hour), y - h / 2, C.green));
    const ticks = [0, 12, 40].map(hour =>
      text(String(hour), 22, C.green, p(hour), y - h / 2 - 0.38, 0.70, 0.47));
    const runLabels = [text('10 h', 25, C.ink, p(5), y + h / 2 + 0.29, 9.5 * u, 0.42),
      text('26 h', 25, C.ink, p(25), y + h / 2 + 0.29, 23 * u, 0.42)];
    const heading = text(label, 27, C.ink, p(20), y + h / 2 + 1.18, span, 0.58);
    const tags = bills ? [10, 38].map(hour => {
      const tx = hour === 38 ? p(40) - 0.64 : p(hour);
      return [
        line(p(hour), y + h / 2, tx, y + h / 2 + 0.66, GOLD, 1.4),
        tag('60 coins', GOLD, tx, y + h / 2 + 0.79, span * 0.36)
      ];
    }) : [];
    const core = [heading, short.run, short.stop, long.run, long.stop, ...dots, ...ticks, ...runLabels];
    return { core, parts: [...core, ...tags.flat()], short, long, dots, ticks, tags, heading, p, runLabels };
  }

  const gardenX = P ? 0 : -3.10;
  const gardenY = P ? 1.90 : -0.34;
  const gardenScale = P ? 1.04 : 1.02;
  const gx = value => gardenX + value * gardenScale;
  const gy = value => gardenY + value * gardenScale;
  const glass = '#53c7aa';
  const earth = '#614d3b';
  const greenhouse = [
    box(3.30, 1.64, gx(0.65), gy(-0.23), glass, '#173e40', 0.76, 0.08),
    line(gx(-1), gy(0.60), gx(0.65), gy(1.66), glass, 3),
    line(gx(0.65), gy(1.66), gx(2.30), gy(0.60), glass, 3),
    line(gx(0.65), gy(0.61), gx(0.65), gy(1.66), glass),
    line(gx(-0.12), gy(-1.03), gx(-0.12), gy(0.58), glass, 1.3),
    line(gx(1.42), gy(-1.03), gx(1.42), gy(0.58), glass, 1.3),
    line(gx(-2.77), gy(-1.11), gx(2.53), gy(-1.11), earth, 4)
  ];
  const beds = [0.32, 0.94, 1.56].flatMap(x => [
    box(0.50, 0.16, gx(x), gy(-0.88), earth, earth),
    line(gx(x), gy(-0.80), gx(x), gy(-0.35), C.green),
    line(gx(x), gy(-0.59), gx(x - 0.17), gy(-0.44), C.green),
    line(gx(x), gy(-0.49), gx(x + 0.17), gy(-0.33), C.green)
  ]);
  const pump = [
    box(0.96, 0.16, gx(-2.06), gy(-0.96), C.line, '#36466b'),
    box(0.75, 0.54, gx(-2.14), gy(-0.63), BLUE, '#214676'),
    circle(0.24, gx(-1.78), gy(-0.63), BLUE, C.card),
    circle(0.08, gx(-1.78), gy(-0.63), C.ink),
    line(gx(-1.78), gy(-0.39), gx(-1.78), gy(-0.14), BLUE, 5),
    line(gx(-1.78), gy(-0.14), gx(-1.41), gy(-0.14), BLUE, 5)
  ];
  const water = [
    line(gx(-1.41), gy(-0.14), gx(1.60), gy(-0.14), BLUE, 3),
    ...[0.32, 0.94, 1.56].map(x => line(gx(x), gy(-0.14), gx(x), gy(-0.27), C.cyan))
  ];
  const gardenName = text('Greenhouse', 27, C.green, gx(0.61), gy(-1.48), 3.4);
  const pumpName = text('Pump', 26, BLUE, gx(-2.02), gy(-1.48), 1.35);
  const statX = P ? 0 : 3.20;
  const shortLife = tag('10 hours', BLUE, statX - 1.18, P ? -0.65 : 1.18, 2.08);
  const longLife = tag('26 hours', BLUE, statX + 1.18, P ? -0.65 : 1.18, 2.08);
  const odds = text('Equally likely', 24, C.ink, statX, P ? -1.30 : 0.62, 4.5);
  const service = tag('2 hours to return to service', GOLD, statX, P ? -2.10 : -0.13, 5.35);
  const failure = tag('After failure  ·  60 coins', GOLD, statX, P ? -3.00 : -0.91, 5.35);
  const planned = tag('Planned change  ·  20 coins', GOLD, statX, P ? -3.90 : -1.69, 5.35);
  const reset = tag('Pump age resets to 0', C.green, statX, P ? -4.50 : -2.14, 5.35);

  await until(S(0));
  await enter([frame(), ...greenhouse, ...beds, gardenName], beatTime(0), true);
  await until(S(1));
  await calm(1, [gardenName], C.green);
  await until(S(2));
  await enter([...pump, pumpName], beatTime(2), true);
  await until(S(3));
  await enter(water, beatTime(3));
  await calm(3, [pump[2], ...water.slice(1)], BLUE);
  await until(S(4));
  await enter([shortLife, longLife, odds], beatTime(4, 1.45), true);
  await until(S(5));
  await enter([service], beatTime(5));
  await enter([failure], beatTime(5));
  await enter([planned], beatTime(5));
  await until(S(6));
  await enter([reset], beatTime(6));
  await calm(6, [pump[2]], C.green);

  const trackWidth = width - (P ? 1.20 : 1.72);
  const time = timeline(P ? 1.42 : 0.36, -trackWidth / 2, trackWidth, { h: P ? 0.75 : 0.50 });
  const rangeY = P ? -0.43 : -0.72;
  const firstBracket = bracket(time.p(0), time.p(12), rangeY);
  const secondBracket = bracket(time.p(12), time.p(40), rangeY);
  const firstCycle = text('Cycle 1', 24, C.green, time.p(6), rangeY - 0.33, trackWidth * 0.28, 0.46);
  const secondCycle = text('Cycle 2', 24, C.green, time.p(26), rangeY - 0.33, trackWidth * 0.58, 0.46);
  const footing = P ? -2.32 : -1.78;
  const uptime = tag('Uptime = working hours', BLUE, 0, footing, width - 0.85);
  const sum = text('10 + 26 = 36 h', 30, C.ink, 0, footing + (P ? 0.36 : 0.14), width - 1.0, 0.55);
  const average = text('36 ÷ 2 = 18 h of uptime per cycle', 38, BLUE, 0,
    footing - (P ? 0.58 : 0.41), width - 0.90, 0.62);

  await until(S(7));
  await clear();
  await enter([frame(), time.heading, time.dots[0], time.ticks[0]], beatTime(7));
  await enter([time.short.run, time.short.stop, time.dots[1], time.ticks[1], time.runLabels[0]], beatTime(7), true);
  await until(S(8));
  await enter([time.long.run, time.long.stop, time.dots[2], time.ticks[2], time.runLabels[1],
    ...firstBracket, ...secondBracket, firstCycle, secondCycle], beatTime(8, 1.40), true);
  await until(S(9));
  await enter([uptime], beatTime(9));
  await calm(9, [time.short.run, time.long.run], BLUE);
  await until(S(10));
  await leave([uptime]);
  await enter([sum, average], beatTime(10, 1.35), true);
  await until(S(11));
  await calm(11, [average], BLUE);
  await calm(11, [time.short.stop, time.long.stop], GOLD);
  await finish(11);

}
