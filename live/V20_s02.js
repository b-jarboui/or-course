// STEP 02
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

  // Board on the left (top on a phone), the s2 meter on the right (bottom on a phone).
  BX = P ? 0 : -1.4; BY = P ? 1.9 : 0.0; BW = P ? 7.2 : 8.8;
  const RY = P ? 0.35 : -1.95;
  const mAt = P ? point(0, -3.3) : point(5.2, -0.25), mH = P ? 2.3 : 3.0;
  const mBase = meterBase(mAt, mH, "s2");
  const bar = meterBar(-1, mAt, mH);
  const under = (m, dy = P ? -0.75 : -0.85) => offset(m.getCenter(), 0, dy);
  function frameAround(a, b, color) {
    const left = a.getCenter()[0] - a.getWidth() / 2, right = b.getCenter()[0] + b.getWidth() / 2;
    return box(right - left + 0.1, b.getHeight() + 0.18, point((left + right) / 2, b.getCenter()[1]), color, 0, 3, 0.12);
  }
  const brokenRow = [["s2", S2], ["+", ink], ["s1", S1], ["−", ink], ["s3", S3], ["=", ink], ["−1", red]];

  await until(S(0));
  await show(mBase, bar);
  await remark("One rich tray too many", red, RY);

  await until(S(1));
  await play(pulse(bar, red));

  await until(S(2));
  await remark(null);
  await say("Basic: x, y, s2", "write each one with s1 and s3");

  await until(S(3));
  await play(pulse(board[1], muted));

  await until(S(4));
  await say([["x + s1 = 1", cyan]], "subtract s1 from both sides");

  await until(S(5));
  await say([["x = 1 − s1", cyan]]);

  await until(S(6));
  await say([["x + y + s3 = 5", violet]]);

  await until(S(7));
  await say([["y = 5 − x − s3", pink]]);

  await until(S(8));
  await say([["y = 5 − (1 − s1) − s3", pink]], [["5 − 1 = 4", ink]]);

  await until(S(9));
  await play(pulse(board[0], pink));

  await until(S(10));
  await say([["(1 − s1) + y + s3 = 5", ink]], [["y = 4 + s1 − s3", pink]]);

  await until(S(11));
  await remark("s1 = s3 = 0  →  y = 4", pink, RY);

  await until(S(12));
  await remark(null);
  await say([["y + s2 = 3", gold]]);

  await until(S(13));
  await say([["(4 + s1 − s3) + s2 = 3", ink]]);

  await until(S(14));
  await say([["4 + s1 − s3 + s2 = 3", ink]], [["subtract 4:  3 − 4 = −1", muted]]);

  await until(S(15));
  let r = await say(brokenRow);

  await until(S(16));
  await play(pulse(r[6], red));

  await until(S(17));
  await remark("s1 = 0, s3 = 0  →  s2 = −1", red, RY);
  await play(pulse(bar, red));

  await until(S(18));
  await play(pulse(bar, red));

  await until(S(19));
  await remark("A basic value below zero: choose this row", gold, RY);

  const leaving = tag("Leaving", under(r[0]), S2, 2.0);

  await until(S(20));
  await play(enter(leaving));

  await until(S(21));
  await play(pulse(leaving, S2));

  await until(S(22));
  await play(pulse(r[0], S2));
  await remark("s2 leaves the basis", S2, RY);

  await until(S(23));
  await play(pulse(r[0], S2));

  await until(S(24));
  await remark("x = 1 · y = 4 · s2 = −1", red, RY);

  await until(S(25));
  await clear(leaving);
  await remark("Which variable raises s2 to 0?", ink, RY);

  await until(S(26));
  await play(pulse(bar, red));

  await until(S(27));
  await remark(null);
  r = await say([["s2", S2], ["=", ink], ["−1", red], ["−", ink], ["s1", S1], ["+", ink], ["s3", S3]]);

  await until(S(28));
  await play(pulse(r[3], S1));

  await until(S(29));
  await remark("s1 up  →  s2 down", S1, RY);
  await play(pulse(r[4], S1));
  await play(morph(bar, meterBar(-2, mAt, mH), 1.2));

  await until(S(30));
  await play(pulse(r[5], S3));

  await until(S(31));
  await play(morph(bar, meterBar(-1, mAt, mH), 0.6));
  await remark("s3 up  →  s2 up", S3, RY);
  await play(pulse(r[6], S3));
  await play(morph(bar, meterBar(0, mAt, mH), 1.2));

  const candidate = tag("Candidate", under(r[6]), S3, 2.2);

  await until(S(32));
  await play(pulse(bar, S3));

  await until(S(33));
  await play(enter(candidate));

  // ---- the same move in the bakery: one rich tray out, one mixer place free
  const mx = machine(5, point(BX, P ? 1.9 : 0.25), P ? 0.95 : 1.0);
  const trays = [0, 1, 2, 3, 4].map(k => tray(k === 0 ? blue : gold, mx.spot(k), P ? 0.95 : 1.0));
  const mxName = text("1 + 4 = 5 trays", offset(mx.spot(2), 0, (P ? 0.95 : 1.0) / 2 + 0.6), 28, violet, 4);
  const free = box(P ? 0.95 : 1.0, P ? 0.95 : 1.0, mx.spot(4), S3, 0, 4, 0.14);

  await until(S(34));
  await play(pulse(candidate, S3));

  await until(S(35));
  await clear(candidate, hint);
  hint = null;
  await say();
  await show(mx.shell, mx.slots, trays, mxName);
  await play(morph(bar, meterBar(-1, mAt, mH), 0.8));

  await until(S(36));
  await remark("Rich stock: only 3", gold, RY);
  await play(pulse(trays[4], gold));

  await until(S(37));
  await play(leave(trays[4], 0.8));
  await play(enter(free));
  await remark("One empty place: s3 = 1", S3, RY);
  await play(morph(bar, meterBar(0, mAt, mH), 1.0));

  await until(S(38));
  await play(pulse(free, S3));

  await until(S(39));
  await play(pulse(free, S3));

  await until(S(40));
  await clear(mx.shell, mx.slots, trays, mxName, free);
  r = await say(brokenRow);
  await remark("Any variable in the row? No!", red, RY);

  await until(S(41));
  const ring = frameAround(r[3], r[4], S3);
  await play(enter(ring));
  await remark("Only a negative entry repairs it", S3, RY);

  const outTag = tag("Leaving: s2", point(BX - 1.47, BY - 0.88), S2, 2.6);
  const inTag = tag("Enters?: s3", point(BX + 1.47, BY - 0.88), S3, 2.6);

  await until(S(42));
  await play(pulse(ring, S3));

  await until(S(43));
  await play(pulse(r[3], S3));

  await until(S(44));
  await remark(null);
  await show(outTag, inTag);

  await until(S(45));
  await play(pulse(inTag, S3));

  await until(S(46));
  await play(pulse(outTag, S2));

  await finish(46);
}
