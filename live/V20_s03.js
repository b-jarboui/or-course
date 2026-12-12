// STEP 03
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;
  const { cyan, pink, violet, amber, ink, card } = C;
  const red = "#ff7085", teal = "#54e4c1", grid = "#3b4a70", muted = "#aeb9d4";
  const gold = "#fbbf24", blue = "#60a5fa", green = "#86efac";
  const S1 = "#7dd3fc", S2 = "#fca5a5", S3 = "#86efac";

  const point = (x, y) => [x, y, 0];
  const offset = ([x, y], dx, dy) => point(x + dx, y + dy);
  const group = (...parts) => new M.VGroup(...parts);
  const live = new Set();
  const enter = (m, runTime = 0.5) => { live.add(m); return new M.FadeIn(m, { runTime }); };
  const leave = (m, runTime = 0.36) => { live.delete(m); return new M.FadeOut(m, { runTime }); };
  const draw = (m, runTime = 0.7) => { live.add(m); return new M.Create(m, { runTime }); };
  const morph = (m, target, runTime = 0.9) => new M.Transform(m, target, { runTime });
  const pulse = (m, color) => new M.Indicate(m, { color, scaleFactor: 1.06, runTime: 0.75 });
  async function clear(...objects) {
    const shown = objects.flat().filter(m => m && live.has(m));
    if (shown.length) await play(...shown.map(m => leave(m)));
  }
  async function show(...objects) {
    const list = objects.flat().filter(Boolean);
    if (list.length) await play(...list.map(m => enter(m)));
  }

  function text(value, at, size, color, maxWidth, mono = false) {
    const label = T(value, size, color, mono, true);
    if (label.getWidth() > maxWidth) label.scale(maxWidth / label.getWidth());
    return label.moveTo(at);
  }
  function tag(value, at, color, maxWidth = 3.2, size = P ? 21 : 22) {
    const label = pill(value, color, size);
    if (label.getWidth() > maxWidth) label.scale(maxWidth / label.getWidth());
    return label.moveTo(at);
  }
  function line(start, end, color, strokeWidth = 3) {
    return new M.Line({ start, end, color, strokeWidth });
  }
  function arrow(start, end, color) {
    return new M.Arrow({ start, end, color, strokeWidth: 2.8, buff: 0, tipLength: 0.16 });
  }
  function glow(at, color = teal, radius = 0.1) {
    function dot(r, opacity) {
      const disc = new M.Dot({ point: at, radius: r, color });
      disc.setStrokeWidth(0);
      disc.setFill(color, opacity);
      return disc;
    }
    return group(dot(radius * 2.5, 0.15), dot(radius * 1.65, 0.26), dot(radius, 1));
  }
  function box(width, height, at, color, fillOpacity = 0.96, strokeWidth = 2, radius = 0.14) {
    const r = new M.RoundedRectangle({ width, height, cornerRadius: radius, color, strokeWidth });
    r.setFill(fillOpacity > 0.5 ? card : color, fillOpacity);
    return r.moveTo(at);
  }

  // A formula as separate coloured pieces (each piece is its own object on screen; never grouped).
  function row(parts, at, size = P ? 38 : 46, maxWidth = FW - 1.2) {
    const pieces = parts.map(([s, c = ink]) => T(s, size, c, true, true));
    const total = pieces.reduce((w, m) => w + m.getWidth(), 0);
    const k = total > maxWidth ? maxWidth / total : 1;
    let x = at[0] - total * k / 2;
    for (const m of pieces) {
      if (k < 1) m.scale(k);
      const w = m.getWidth();
      m.moveTo(point(x + w / 2, at[1]));
      x += w;
    }
    return pieces;
  }

  // Large plot of the plan space (left on a laptop, top on a phone).
  function chart({ xmin = 0, xmax = 5.4, ymax = 5.4, xName = "Standard trays, x (trays)", yName = "Rich trays, y (trays)" } = {}) {
    const left = P ? -3.14 : -FW / 2 + 1.2;
    const bottom = P ? -2.45 : -1.75;
    const width = P ? 6.05 : 7.5;
    const height = P ? 5.78 : 3.32;
    const at = (x, y) => point(left + width * (x - xmin) / (xmax - xmin), bottom + height * y / ymax);
    const gridLines = [], labels = [];
    for (let x = Math.ceil(xmin); x <= Math.floor(xmax); x++) {
      if (x === 0) continue;
      const g = line(at(x, 0), at(x, ymax), grid, 1);
      g.setStrokeOpacity(0.8);
      gridLines.push(g);
      labels.push(line(at(x, 0), offset(at(x, 0), 0, -0.09), cyan, 2));
      labels.push(text(String(x).replace("-", "−"), offset(at(x, 0), 0, -0.27), 19, cyan, 0.5, true));
    }
    for (let y = 1; y <= Math.floor(ymax); y++) {
      const g = line(at(xmin, y), at(xmax, y), grid, 1);
      g.setStrokeOpacity(0.8);
      gridLines.push(g);
      labels.push(line(at(0, y), offset(at(0, y), -0.09, 0), pink, 2));
      labels.push(text(String(y), offset(at(0, y), -0.26, 0), 19, pink, 0.4, true));
    }
    labels.push(text("0", offset(at(0, 0), -0.24, -0.27), 19, muted, 0.4, true));
    const xAxis = arrow(at(xmin, 0), offset(at(xmax, 0), 0.18, 0), cyan);
    const yAxis = arrow(at(0, 0), offset(at(0, ymax), 0, 0.15), pink);
    const names = [
      text(xName, offset(at((xmin + xmax) / 2, 0), 0, -0.68), 25, cyan, width - 0.2),
      text(yName, offset(at(0, ymax), 1.55, P ? 0.46 : 0.34), 23, pink, 3.0)
    ];
    return { at, xmin, xmax, ymax, guides: group(...gridLines), axes: group(xAxis, yAxis, ...labels, ...names) };
  }
  function region(g, vertices, color = teal, opacity = 0.2) {
    const shape = new M.Polygon({ vertices: vertices.map(([x, y]) => g.at(x, y)), color, strokeWidth: 0 });
    shape.setFill(color, opacity);
    return shape;
  }
  const vline = (g, x, color = cyan) => line(g.at(x, 0), g.at(x, g.ymax), color, 3.2);
  const hline = (g, y, color = gold) => line(g.at(Math.min(0, g.xmin), y), g.at(g.xmax, y), color, 3.2);
  function diag(g, total, color = violet) {
    const x0 = Math.max(0, total - g.ymax), x1 = Math.min(g.xmax, total);
    return line(g.at(x0, total - x0), g.at(x1, total - x1), color, 3.2);
  }
  const coord = (g, x, y, color, dx = -0.62, dy = -0.32) => tag(`(${x}, ${y})`, offset(g.at(x, y), dx, dy), color, 1.2, 19);

  // One short fact at a time, in a card beside the plot (below it on a phone).
  let note = null;
  async function explain(value, color = ink, detail) {
    if (note) await clear(note);
    note = null;
    if (!value) return;
    const x = P ? 0 : 4.37, y = P ? -4.28 : -0.05, width = P ? 6.3 : 4.3;
    const frame = box(width, detail ? 1.5 : 0.95, point(x, y), color, 0.96, 2, 0.17);
    const head = text(value, point(x, y + (detail ? 0.27 : 0)), 34, color, width - 0.45, true);
    note = detail ? group(frame, head, text(detail, point(x, y - 0.32), 23, ink, width - 0.5)) : group(frame, head);
    await play(enter(note));
  }

  // The calculation board: one or two large lines in the middle of the stage.
  let board = [];
  let BX = 0, BY = P ? 0.6 : -0.1, BW = FW - 1.2;
  async function say(...lines) {
    if (board.length) await clear(...board);
    board = [];
    const gap = P ? 1.25 : 1.15;
    lines.forEach((parts, k) => {
      const y = BY + ((lines.length - 1) / 2 - k) * gap;
      const size = k === 0 ? (P ? 40 : 50) : (P ? 32 : 38);
      board.push(...row(typeof parts === "string" ? [[parts, k === 0 ? ink : muted]] : parts, point(BX, y), size, BW));
    });
    await show(board);
    return board;
  }

  // A plain caption pill under the board.
  let hint = null;
  async function remark(value, color = ink, y = P ? -2.6 : -1.95) {
    if (hint) await clear(hint);
    hint = value ? tag(value, point(BX, y), color, BW, P ? 24 : 25) : null;
    if (hint) await play(enter(hint));
  }

  // A machine with n places (the mixer or the printer) and the trays or posters inside it.
  function machine(n, at, size) {
    const gap = size * 1.3;
    const slots = Array.from({ length: n }, (_, k) =>
      box(size, size, point(at[0] + (k - (n - 1) / 2) * gap, at[1]), grid, 0.96, 2.5, 0.14));
    const shell = box(n * gap + 0.35, size + 0.5, at, muted, 0, 2.5, 0.25);
    return { slots, shell, spot: k => slots[k].getCenter() };
  }
  function tray(color, at, size) {
    const r = new M.RoundedRectangle({ width: size * 0.74, height: size * 0.74, cornerRadius: 0.1, color, strokeWidth: 2 });
    r.setFill(color, 0.78);
    return r.moveTo(at);
  }

  // A vertical meter for one unused amount (red below zero, green at zero or above).
  function meterBase(at, h, name, lo = -2, hi = 1) {
    const zeroY = at[1] - h / 2 + (0 - lo) * h / (hi - lo);
    return group(box(1.0, h + 0.2, at, grid, 0.96, 2, 0.12),
      line(point(at[0] - 0.62, zeroY), point(at[0] + 0.62, zeroY), ink, 2.5),
      text("0", point(at[0] - 0.85, zeroY), 22, muted, 0.4, true),
      text(name, point(at[0], at[1] + h / 2 + 0.4), 28, gold, 2.6, true));
  }
  function meterBar(value, at, h, lo = -2, hi = 1) {
    const unit = h / (hi - lo), zeroY = at[1] - h / 2 + (0 - lo) * unit;
    const col = value < 0 ? red : green, bh = Math.max(0.03, Math.abs(value) * unit);
    const bar = new M.Rectangle({ width: 0.62, height: bh, color: col, strokeWidth: 0 });
    bar.setFill(col, 0.85);
    bar.moveTo(point(at[0], value >= 0 ? zeroY + bh / 2 : zeroY - bh / 2));
    const val = text(String(value).replace("-", "−"), point(at[0] + 1.0, value >= 0 ? zeroY + bh : zeroY - bh), 32, col, 1.0, true);
    return group(bar, val);
  }

  async function finish(last) {
    await until(Math.max(S(last), E(last) - 0.6));
    const all = [...live];
    if (all.length) await play(...all.map(m => leave(m, 0.5)));
  }

  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: C.amber, strokeWidth: 2.2 });
    bg.setFill(C.card, 0.96);
    bg.moveTo([cx, cy, 0]);
    const head = T("YOUR TURN", 30, C.amber);
    head.moveTo([cx, cy + h / 2 - 0.42, 0]);
    const line = (s, y, color = C.ink) => {
      const m = T(s, 44, color, true);
      if (m.getWidth() > w - 0.5) m.scale((w - 0.5) / m.getWidth());
      m.moveTo([cx, y, 0]);
      return m;
    };
    const a = line(line1, cy + 0.38);
    const b = line(line2, cy - 0.34);
    const r = 0.30, ry = cy - h / 2 + 0.55;
    const track = new M.Circle({ radius: r, color: grid, strokeWidth: 1.5 });
    track.moveTo([cx, ry, 0]);
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.055, color: C.amber, strokeWidth: 0 });
      d.setFill(C.amber, 1);
      d.moveTo([cx + r * Math.cos(ang), ry + r * Math.sin(ang), 0]);
      return d;
    });
    return { bg, head, a, b, track, dots, line, y2: cy - 0.34 };
  }

  async function countdown(card, i) {
    const t = Math.max(0.5, E(i) - S(i));
    await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), { lagRatio: 1, runTime: t }));
    card.dots.forEach(d => live.delete(d));
  }

  const turnParts = ({ bg, head, a, b, track }) => [bg, head, a, b, track];

  BY = P ? 1.0 : 0.25;
  const RY = P ? -1.6 : -1.95;
  function frameAround(a, b, color) {
    const left = a.getCenter()[0] - a.getWidth() / 2, right = b.getCenter()[0] + b.getWidth() / 2;
    return box(right - left + 0.1, b.getHeight() + 0.18, point((left + right) / 2, b.getCenter()[1]), color, 0, 3, 0.12);
  }
  function cross(m, color = red) {
    const [x, y] = m.getCenter(), w = m.getWidth() * 0.42, h = m.getHeight() * 0.32;
    return group(line(point(x - w, y - h), point(x + w, y + h), color, 4), line(point(x - w, y + h), point(x + w, y - h), color, 4));
  }
  const brokenRow = [["s2", S2], ["+", ink], ["s1", S1], ["−", ink], ["s3", S3], ["=", ink], ["−1", red]];

  await until(S(0));
  await say(brokenRow);

  await until(S(1));
  await say([["Profit = 3x + 2y", amber]], "repair the row, keep the profit test");

  await until(S(2));
  await play(pulse(board[0], amber));

  await until(S(3));
  await say([["x = 1,  y = 4", ink]], "the current basis");

  await until(S(4));
  BY = P ? 1.2 : 1.6;
  await say([["x = 1", cyan], ["   ", ink], ["y = 4", pink]]);
  BY = P ? 1.0 : 0.25;
  const practice = turnCard(0, P ? -2.2 : -0.95, P ? 6.5 : 6.8, 3.4, "1 × 3 + 4 × 2", "How many coins?");
  await show(turnParts(practice), practice.dots);

  await until(S(5));
  await countdown(practice, 5);

  await until(S(6));
  await clear(turnParts(practice));
  await say([["1 × 3 = 3", cyan]]);

  await until(S(7));
  await say([["4 × 2 = 8", pink]], [["3 + 8 = 11", amber]]);

  await until(S(8));
  await play(pulse(board[1], amber));

  await until(S(9));
  await remark("Not allowed: 11 is not a real profit", red, RY);

  await until(S(10));
  await play(pulse(board[1], amber));

  await until(S(11));
  await remark(null);
  await say([["Profit = 3x + 2y", amber]], [["x = 1 − s1,   y = 4 + s1 − s3", muted]]);

  await until(S(12));
  await say([["3(1 − s1)", amber]]);

  await until(S(13));
  await say([["3(1 − s1) = 3 − 3s1", amber]]);

  await until(S(14));
  await say([["2(4 + s1 − s3)", amber]]);

  await until(S(15));
  await say([["2(4 + s1 − s3)", amber]], [["= 8 + 2s1 − 2s3", amber]]);

  await until(S(16));
  await say([["3 + 8 = 11", amber]]);

  await until(S(17));
  await say([["3 + 8 = 11", amber]], [["−3s1 + 2s1 = −s1", S1]]);

  await until(S(18));
  await say([["−2s3", S3]]);

  await until(S(19));
  let r = await say([["Profit", amber], ["=", ink], ["11", amber], ["−", ink], ["s1", S1], ["−", ink], ["2s3", S3]]);

  await until(S(20));
  await play(pulse(r[4], S1), pulse(r[6], S3));

  await until(S(21));
  await remark("Net gain = profit change when it rises by 1", ink, RY);

  const gain1 = tag("s1: −1 coin", point(-1.53, BY - 0.99), S1, 2.6);
  const gain3 = tag("s3: −2 coins", point(1.53, BY - 0.99), S3, 2.6);

  await until(S(22));
  await remark(null);
  await play(enter(gain1));

  await until(S(23));
  await show(gain3);

  await until(S(24));
  await play(pulse(gain1, S1), pulse(gain3, S3));

  await until(S(25));
  await remark("Nonpositive: both ≤ 0", green, RY);

  await until(S(26));
  await remark("Both ≤ 0: the profit test passes", green, RY);

  await until(S(27));
  await remark("But the plan is still not allowed", red, RY);

  // ---- back to the broken row

  await until(S(28));
  await play(pulse(hint, red));

  await until(S(29));
  await clear(gain1, gain3);
  await remark(null);
  r = await say(brokenRow);

  const no1 = cross(r[2]);
  const t1 = tag("+1: cannot enter", point(-1.62, BY - 0.9), red, 3.0);

  await until(S(30));
  await play(enter(no1));
  await play(enter(t1));

  const ring3 = frameAround(r[3], r[4], S3);
  const t3 = tag("−1: eligible", point(1.62, BY - 0.9), S3, 3.0);

  await until(S(31));
  await play(enter(ring3));
  await play(enter(t3));

  await until(S(32));
  await play(pulse(t3, S3));

  await until(S(33));
  await clear(no1, t1, ring3, t3);
  await say([["ratio = net gain ÷ row entry", ink]]);

  await until(S(34));
  await say([["net gain −2,  row entry −1", S3]]);

  await until(S(35));
  r = await say([["(−2) ÷ (−1)", S3], ["=", ink], ["2", gold]]);
  await play(pulse(r[2], gold));

  await until(S(36));
  await play(pulse(r[2], gold));

  await until(S(37));
  await remark("Several eligible? Choose the smallest ratio", gold, RY);

  await until(S(38));
  await remark("Smallest ratio keeps net gains ≤ 0", green, RY);

  await until(S(39));
  await play(pulse(hint, green));

  await until(S(40));
  await remark("Only s3: its ratio 2 wins", S3, RY);
  r = await say([["s3", S3]]);
  const halo = new M.Circle({ radius: P ? 0.7 : 0.75, color: gold, strokeWidth: 4 });
  halo.setFill(gold, 0);
  halo.moveTo(r[0].getCenter());
  await play(draw(halo, 0.8));

  await until(S(41));
  await remark("The ratio is not a number of trays", muted, RY);

  await until(S(42));
  await play(pulse(r[0], S3));

  await until(S(43));
  await play(pulse(hint, muted));

  await until(S(44));
  await clear(halo);
  await remark(null);
  await say([["At the pivot:  s2 = 0", S2]], "keep s1 = 0 too");

  await until(S(45));
  await say([["0 + 0 − s3 = −1", ink]]);

  await until(S(46));
  await say([["0 + 0 − s3 = −1", ink]], [["so  s3 = 1", S3]]);

  await until(S(47));
  await play(pulse(board[1], S3));

  await until(S(48));
  await say([["s3 enters", S3], ["·", muted], ["s2 leaves", S2]]);
  await remark("One unused mixer place", S3, RY);

  await until(S(49));
  await play(pulse(board[0], S3));

  await until(S(50));
  await play(pulse(board[2], S2));

  await finish(50);
}
