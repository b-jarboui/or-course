// STEP 02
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

  const col = P ? [-0.10, 2.04] : [-0.4, 3.55];
  const labelX = P ? -2.41 : -4.35;
  const cellW = P ? 1.98 : 3.65, cellH = P ? 2.06 : 1.08;
  const rows = P ? [Y + 1.30, Y - 1.24] : [Y + 0.55, Y - 0.76];
  const headerY = P ? Y + 3.06 : Y + 1.56;
  const heads = [
    text('To East', 30, BLUE, col[0], headerY, cellW - 0.15),
    text('To West', 30, ORANGE, col[1], headerY, cellW - 0.15)
  ];
  const from = rows.map((y, i) => text(i ? 'From West' : 'From East', 28,
    i ? ORANGE : BLUE, labelX, y, P ? 1.88 : 2.85));
  const cells = rows.map(y => col.map(x => box(x, y, cellW, cellH, GRID, '#16233a')));

  function fractionBar(x, y, parts, selected, color, width) {
    const gap = 0.06, block = (width - (parts - 1) * gap) / parts;
    return group(...Array.from({ length: parts }, (_, j) => box(
      x - width / 2 + block / 2 + j * (block + gap), y, block, 0.16, color,
      j < selected ? color : '#16233a')));
  }

  function entry(r, c, amount, parts) {
    const color = c ? ORANGE : BLUE;
    return group(
      fractionBar(col[c], rows[r] - (P ? 0.42 : 0.27), parts, amount, color, cellW * 0.58),
      text(`${amount}/${parts}`, P ? 37 : 35, color, col[c], rows[r] + (P ? 0.24 : 0.15),
        cellW - 0.25, P ? 0.69 : 0.55));
  }

  const ee = entry(0, 0, 3, 4), ew = entry(0, 1, 1, 4);
  const we = entry(1, 0, 1, 2), ww = entry(1, 1, 1, 2);
  let result = null;
  async function total(row, parts) {
    const width = P ? 1.04 : 1.22;
    const x = 0, y = foot;
    const gap = 0.035, block = (width - (parts - 1) * gap) / parts;
    const start = x - (P ? 2.94 : 3.60);
    const bar = group(...Array.from({ length: parts }, (_, j) =>
      box(start + j * (block + gap), y, block, 0.20, j === parts - 1 ? ORANGE : BLUE,
        j === parts - 1 ? ORANGE : BLUE)));
    const sum = row ? '1/2 + 1/2 = 2/2 = 1' : '3/4 + 1/4 = 4/4 = 1';
    const next = group(box(0, y, Math.min(W - 0.65, 8.0), 0.63, GREEN), bar,
      text(sum, 26, GREEN, P ? 0.63 : 0.45, y + 0.025, P ? 4.88 : 5.30, 0.46));
    result = await replace(result, next);
  }

  await until(S(0));
  await enter([stage(), ...cells.flat(), ...heads, ...from], 1.16, 0.12);
  await until(S(1));
  await pulse(from, INK, 0.53);
  await pulse(heads, INK, 0.55);
  await until(S(2));
  await pulse([from[0], ...cells[0]], BLUE);
  await until(S(3));
  await enter([ew]);
  result = await replace(result, notice('Stay at East  ·  1 − 1/4'));
  await until(S(4));
  result = await replace(result, notice('4/4 − 1/4 = 3/4', BLUE));
  await enter([ee]);
  await until(S(5));
  await leave([result]);
  await pulse([from[1]], ORANGE, 0.5);
  await enter([we]);
  await until(S(6));
  result = await replace(result, notice('2/2 − 1/2 = 1/2', ORANGE));
  await enter([ww]);
  await until(S(7));
  await pulse(heads, INK);
  await until(S(8));
  await pulse([ee, ew], BLUE, 0.57);
  await total(0, 4);
  await until(S(9));
  await pulse([we, ww], ORANGE, 0.57);
  await total(1, 2);
  await until(S(10));
  await pulse([result], GREEN);
  await until(S(11));
  await pulse([from[0], ee, ew], BLUE);
  await finish(11);
}
