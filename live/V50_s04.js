// STEP 04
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

  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: GOLD, strokeWidth: 2.2 });
    bg.setFill(CARD, 0.96);
    bg.moveTo(pt(cx, cy));
    const head = T('YOUR TURN', 30, GOLD);
    head.moveTo(pt(cx, cy + h / 2 - 0.42));
    const lineAt = (s, y, color = INK) => text(s, 44, color, cx, y, w - 0.5, 0.62);
    const y2 = cy - 0.34;
    const a = lineAt(line1, cy + 0.38);
    const b = lineAt(line2, y2);
    const r = 0.30, ry = cy - h / 2 + 0.55;
    const track = new M.Circle({ radius: r, color: GRID, strokeWidth: 1.5 });
    track.moveTo(pt(cx, ry));
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.055, color: GOLD, strokeWidth: 0 });
      d.setFill(GOLD, 1);
      d.moveTo(pt(cx + r * Math.cos(ang), ry + r * Math.sin(ang)));
      return d;
    });
    return { parts: [bg, head, a, track], b, dots, lineAt, y2 };
  }

  async function countdown(card, i) {
    await until(S(i));
    const t = E(i) - S(i);
    await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), { lagRatio: 1, runTime: t }));
    card.dots.forEach(d => live.delete(d));
  }

  const xs = P ? [-2.53, 0, 2.53] : [-5.28, -2.82, -0.32];
  const mid = P ? Y + 1.76 : Y + 0.05;
  const upper = mid + (P ? 0.93 : 0.94), lower = mid - (P ? 0.93 : 0.94);
  const headerY = P ? Y + 3.60 : Y + 1.88;
  const panelX = P ? 0 : 3.28, panelW = P ? 6.5 : 5.35;
  const panelY = P ? Y - 2.07 : Y + 0.06;
  const nodeW = P ? 1.50 : 1.60;
  const headers = ['Start', 'Night 1', 'Night 2'].map((s, i) =>
    text(s, 25, MUTED, xs[i], headerY, 1.68, 0.43));
  const start = tag('East', BLUE, xs[0], mid, nodeW, 26, 0.63);
  const nodes = [
    [tag('East', BLUE, xs[1], upper, nodeW, 26, 0.63), tag('West', ORANGE, xs[2], upper, nodeW, 26, 0.63)],
    [tag('West', ORANGE, xs[1], lower, nodeW, 26, 0.63), tag('West', ORANGE, xs[2], lower, nodeW, 26, 0.63)]
  ];

  function path(row, a, b, color) {
    const y = row ? lower : upper;
    const labelSide = row ? -1 : 1;
    return [
      arrow([[xs[0] + nodeW / 2 + 0.04, mid], [xs[1] - nodeW / 2 - 0.04, y]], color),
      arrow([[xs[1] + nodeW / 2 + 0.04, y], [xs[2] - nodeW / 2 - 0.04, y]], color),
      text(a, 23, color, (xs[0] + xs[1]) / 2, (mid + y) / 2 + labelSide * 0.36, 0.67, 0.4),
      text(b, 23, color, (xs[1] + xs[2]) / 2, y + labelSide * 0.36, 0.67, 0.4)
    ];
  }

  const paths = [path(0, '3/4', '1/4', BLUE), path(1, '1/4', '1/2', ORANGE)];
  const products = [
    tag('3/4 × 1/4 = 3/16', BLUE, panelX, panelY + 0.68, panelW, 28, 0.74),
    tag('1/4 × 1/2 = 1/8', ORANGE, panelX, panelY - 0.23, panelW, 28, 0.74)
  ];
  const card = turnCard(panelX, panelY, panelW, P ? 3.53 : 3.70, '3/16 + 1/8', 'Rewrite 1/8 in sixteenths');

  const barY = panelY - 0.25;
  const blocks = Array.from({ length: 16 }, (_, k) => {
    const stride = (panelW - 0.36) / 16;
    const color = k < 3 ? BLUE : k < 5 ? ORANGE : GRID;
    return box(panelX + (k - 7.5) * stride, barY, stride - 0.035, 0.38, color,
      k < 5 ? color : CARD);
  });
  const conversion = text('1/8 = 2/16', 29, ORANGE, panelX, panelY + 0.75, panelW);
  const sum = tag('3/16 + 2/16 = 5/16', GREEN, panelX, panelY - 0.94, panelW, 29, 0.73);
  let rule = null;
  const ruleAt = (s, c) => P ? notice(s, c) : tag(s, c, panelX, Y - 1.81, panelW, 23, 0.56);

  await until(S(0));
  await enter([stage(), ...headers, start, ...nodes.flat()], 1.26, 0.08);
  await until(S(1));
  await pulse([nodes[1][0]], ORANGE);
  await until(S(2));
  await enter(paths[0], 1.0, 0.09);
  await until(S(3));
  await enter([products[0]]);
  await until(S(4));
  await enter(paths[1], 1.0, 0.09);
  await until(S(5));
  await enter([products[1]]);
  await until(S(6));
  await leave(products, 0.37);
  await enter([...card.parts, card.b, ...card.dots], 0.56);
  await countdown(card, 7);
  await until(S(8));
  await leave([...card.parts, card.b], 0.35);
  await enter([conversion, ...blocks, sum], 1.15, 0.09);
  await until(S(9));
  await pulse(paths[0].slice(0, 2), BLUE);
  rule = ruleAt('Multiply along a path', BLUE);
  await enter([rule]);
  await until(S(10));
  await pulse([nodes[0][1], nodes[1][1]], ORANGE);
  rule = await replace(rule, ruleAt('Add paths to the same dock', ORANGE));
  await until(S(11));
  await pulse([sum], GREEN);
  await finish(11);
}
