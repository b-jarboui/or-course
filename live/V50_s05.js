// STEP 05
export default async function (L) {
  const { M, S, E, until, play, T, P, FW, C } = L;
  const BLUE = '#5ec5ff', ORANGE = '#ffad66', GOLD = C.amber;
  const INK = C.ink, MUTED = '#a7b7d0', GRID = '#394861', CARD = '#101b31';
  const GREEN = '#8de8ba';
  const W = FW - (P ? 0.8 : 1.4), H = P ? 8.6 : 4.7, Y = P ? -0.06 : -0.18;
  const pt = (x, y) => [x, y, 0];
  const group = (...items) => new M.VGroup(...items);
  const options = t => ({ duration: t, runTime: t });

  function box(x, y, w, h, stroke, fill = CARD, opacity = 1) {
    const m = new M.RoundedRectangle({
      width: w, height: h, cornerRadius: Math.min(0.19, h * 0.18),
      color: stroke, strokeWidth: 1.6
    });
    m.setFill(fill, opacity);
    m.moveTo(pt(x, y));
    return m;
  }

  function text(value, size, color, x, y, maxW = W - 0.6, maxH = 0.68) {
    const m = T(value, size, color, false, true);
    const scale = Math.min(1, maxW / m.getWidth(), maxH / m.getHeight());
    if (scale < 1) m.scale(scale);
    m.moveTo(pt(x, y));
    return m;
  }

  function tag(value, color, x, y, w, size = 25, h = 0.58) {
    return group(box(x, y, w, h, color), text(value, size, color, x, y + 0.025, w - 0.26, h - 0.13));
  }

  function dot(x, y, radius, color, opacity = 1, weight = 1) {
    const m = new M.Circle({ radius, color, strokeWidth: weight });
    m.setFill(color, opacity);
    m.moveTo(pt(x, y));
    return m;
  }

  const line = (x1, y1, x2, y2, color, strokeWidth = 2) =>
    new M.Line({ start: pt(x1, y1), end: pt(x2, y2), color, strokeWidth });

  function polygon(points, color, opacity = 1) {
    const m = new M.Polygon({ vertices: points.map(([x, y]) => pt(x, y)), color, strokeWidth: 1 });
    m.setFill(color, opacity);
    return m;
  }

  function arrow(points, color, weight = 3) {
    const [x, y] = points.at(-1);
    const [px, py] = points.at(-2);
    const length = Math.hypot(x - px, y - py);
    const ux = (x - px) / length, uy = (y - py) / length;
    const tip = polygon([
      [x, y], [x - 0.18 * ux - 0.09 * uy, y - 0.18 * uy + 0.09 * ux],
      [x - 0.18 * ux + 0.09 * uy, y - 0.18 * uy - 0.09 * ux]
    ], color);
    return group(...points.slice(1).map(([ex, ey], i) =>
      line(...points[i], ex, ey, color, weight)), tip);
  }

  const stage = () => box(0, Y, W, H, GRID, '#10192c');
  const foot = Y - H / 2 + (P ? 0.53 : 0.43);
  const notice = (s, c = GOLD) => tag(s, c, 0, foot, Math.min(W - 0.65, 7.7), P ? 25 : 27, 0.63);
  const live = new Set();

  async function enter(items, t = 0.65, lag = 0) {
    const animations = items.map(m => new M.FadeIn(m, options(t)));
    if (lag) await play(new M.LaggedStart(animations, { ...options(t), lagRatio: lag }));
    else await play(...animations);
    items.forEach(m => live.add(m));
  }

  async function leave(items, t = 0.45) {
    const visible = items.filter(m => live.has(m));
    if (visible.length) await play(...visible.map(m => new M.FadeOut(m, options(t))));
    visible.forEach(m => live.delete(m));
  }

  async function replace(old, next) {
    await leave([old], 0.26);
    await enter([next], 0.43);
    return next;
  }

  async function pulse(items, color = GOLD, t = 0.85) {
    await play(...items.map(m => new M.Indicate(m, { ...options(t), color, scaleFactor: 1.025 })));
  }

  async function finish(i) {
    const fade = Math.min(0.52, (E(i) - S(i)) * 0.18);
    await until(E(i) - fade);
    await leave([...live], fade);
  }

  const dx = P ? 2.00 : 3.99;
  const poolY = Y + (P ? 1.65 : 0.73);
  const poolW = P ? 2.68 : 3.0, poolH = P ? 1.75 : 1.62;
  function pool(x, y, width, s, color) {
    return group(
      box(x, y, width, poolH, color, '#16243c'),
      text(s, 34, color, x, y + 0.10, width - 0.33, 0.63)
    );
  }
  const pools = P
    ? [pool(0, Y + 2.78, 5.1, 'East share', BLUE), pool(0, Y - 0.53, 5.1, 'West share', ORANGE)]
    : [pool(dx, poolY, poolW, 'East share', BLUE), pool(-dx, poolY, poolW, 'West share', ORANGE)];
  const start = dx - poolW / 2 - 0.08;
  const flows = P
    ? [arrow([[-0.57, Y + 1.84], [-0.57, Y + 0.40]], BLUE, 4),
      arrow([[0.57, Y + 0.40], [0.57, Y + 1.84]], ORANGE, 4)]
    : [arrow([[start, poolY + 0.28], [-start, poolY + 0.28]], BLUE, 4),
      arrow([[-start, poolY - 0.32], [start, poolY - 0.32]], ORANGE, 4)];
  const chances = [
    text('1/4', 26, BLUE, P ? -1.23 : 0, P ? Y + 1.14 : poolY + 0.68, 1.1, 0.43),
    text('1/2', 26, ORANGE, P ? 1.23 : 0, P ? Y + 1.14 : poolY - 0.73, 1.1, 0.43)
  ];
  const thirdsW = P ? 1.86 : 2.65;
  const thirds = Array.from({ length: 3 }, (_, j) => {
    const x = (j - 1) * (thirdsW + 0.12);
    const color = j < 2 ? BLUE : ORANGE;
    return group(box(x, poolY, thirdsW, poolH, color, '#1e3049'),
      text(j < 2 ? 'East' : 'West', 33, color, x, poolY + 0.10, thirdsW - 0.25, 0.59));
  });
  const fractions = [
    text('2/3 East', 37, BLUE, -(thirdsW + 0.12) / 2, poolY - poolH / 2 - 0.48, thirdsW * 1.8),
    text('1/3 West', 37, ORANGE, thirdsW + 0.12, poolY - poolH / 2 - 0.48, thirdsW + 0.15)
  ];
  const equation = (s, color = GOLD) => tag(s, color, 0, P ? Y - 2.34 : Y - 0.92,
    Math.min(7.0, W - 0.5), 30, 0.73);
  const flowChecksY = P ? Y - 1.96 : foot;
  const checks = [
    tag('1/4 × 2/3 = 2/12 = 1/6', BLUE, P ? 0 : -3.00, flowChecksY, P ? 6.25 : 5.65, 25, 0.60),
    tag('1/2 × 1/3 = 1/6', ORANGE, P ? 0 : 3.00, P ? flowChecksY - 0.86 : flowChecksY,
      P ? 6.25 : 5.65, 25, 0.60)
  ];
  let math = null;

  function convergence() {
    const x0 = P ? -2.22 : -4.54, x1 = P ? 2.38 : 4.87;
    const low = P ? Y - 1.62 : Y - 0.73, high = P ? Y + 2.68 : Y + 1.43;
    const y = p => low + (p - 0.62) * (high - low) / 0.38;
    const x = j => x0 + 0.30 + j * (x1 - x0 - 0.78) / 3;
    const p = [1, 0.75, 0.6875, 0.671875];
    const guideY = y(2 / 3);
    const axis = [
      arrow([[x0, low], [x1, low]], MUTED, 2),
      arrow([[x0, low], [x0, high + 0.34]], MUTED, 2),
      text('Expected share at East', 27, INK, P ? -0.21 : -2.78, high + (P ? 0.60 : 0.49), P ? 5.36 : 4.10, 0.44),
      text('Night', 23, MUTED, x1 + (P ? 0.39 : 0.63), low - 0.38, 0.90, 0.39),
      ...p.map((_, j) => text(String(j), 23, MUTED, x(j), low - 0.37, 0.58, 0.39))
    ];
    const guide = [
      line(x0, guideY, x1, guideY, ORANGE, 2),
      text('2/3', 25, ORANGE, x0 - 0.53, guideY, 0.62, 0.43)
    ];
    const curve = p.slice(1).map((v, j) => line(x(j), y(p[j]), x(j + 1), y(v), BLUE, 3.6));
    const markers = p.map((v, j) => dot(x(j), y(v), 0.067, BLUE));
    const gaps = p.slice(0, 3).map((v, j) => line(x(j), guideY, x(j), y(v), GOLD, 2.0));
    const values = ['100%', '75%', '68.75%'].map((s, j) =>
      text(s, 24, BLUE, x(j) + (j === 0 ? 0.55 : 0.13), y(p[j]) + (j === 0 ? -0.21 : 0.34),
        P ? 1.16 : 1.32, 0.39));
    const ruleY = P ? Y - 3.08 : foot + 0.32;
    const rule = text('Next East share = 1/2 + (3/4 − 1/2) × current East share',
      24, INK, 0, ruleY, W - 0.58, 0.44);
    const recapY = ruleY - (P ? 0.61 : 0.43);
    const recap = text('Each night’s gap is 1/4 as large', 25, GOLD, 0, recapY, W - 0.58, 0.39);
    return { axis, guide, curve, markers, gaps, values, rule, recap };
  }

  const bg = stage();
  await until(S(0));
  await enter([bg, ...pools, ...flows], 1.15, 0.11);
  await until(S(1));
  math = equation('Westbound flow = eastbound flow');
  await enter([math]);
  await until(S(2));
  await enter(chances);
  await until(S(3));
  math = await replace(math, equation('East share ÷ 4 = West share ÷ 2'));
  await until(S(4));
  math = await replace(math, equation('East share = 2 × West share'));
  await until(S(5));
  await leave([...pools, ...flows, ...chances, math]);
  await enter(thirds, 0.86, 0.18);
  await until(S(6));
  await enter(fractions);
  await until(S(7));
  await pulse(thirds.slice(0, 2), BLUE, 0.58);
  await enter([checks[0]]);
  await until(S(8));
  await pulse([thirds[2]], ORANGE, 0.58);
  await enter([checks[1]]);
  await until(S(9));
  math = tag('Stationary split', GREEN, 0, Y + (P ? 3.29 : 1.87), 4.45, 28, 0.61);
  await enter([math]);
  await until(S(10));
  const chart = convergence();
  await leave([...thirds, ...fractions, ...checks, math], 0.43);
  await enter([...chart.axis, ...chart.guide], 0.52);
  await enter([...chart.curve, ...chart.markers, ...chart.gaps, ...chart.values], 0.73, 0.09);
  await enter([chart.rule, chart.recap], 0.64);
  await until(S(11));
  await leave([chart.rule, chart.recap], 0.26);
  await enter([notice('Long-run shares  ·  2/3 East  ·  1/3 West', GREEN)], 0.45);
  await pulse(chart.guide, ORANGE);
  await finish(11);
}
