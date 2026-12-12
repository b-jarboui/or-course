// STEP 02
export default async function (L) {

  const { M, S, E, until, play, T, P, C } = L;
  const blue = C.cyan;
  const gold = C.amber;
  const orange = "#fb923c";
  const orderColor = C.pink;
  const live = new Map();
  const point = (x, y) => [x, y, 0];
  const group = (...parts) => new M.VGroup(...parts);

  function box(w, h, x, y, color = C.grid, fill = C.card, opacity = 0.96) {
    const shape = new M.RoundedRectangle({
      width: w, height: h, cornerRadius: Math.min(0.19, h / 5),
      color, strokeWidth: 2
    });
    shape.setFill(fill, opacity);
    shape.moveTo(point(x, y));
    return shape;
  }

  function label(value, x, y, width, size = 32, color = C.ink, height = 0.65) {
    const text = T(String(value), size, color, false, true);
    const scale = Math.min(1, width / Math.max(0.001, text.getWidth()),
      height / Math.max(0.001, text.getHeight()));
    if (scale < 1) text.scale(scale);
    text.moveTo(point(x, y));
    return text;
  }

  function line(x1, y1, x2, y2, color = C.grid, strokeWidth = 2) {
    return new M.Line({ start: point(x1, y1), end: point(x2, y2), color, strokeWidth });
  }

  function disk(r, x, y, color, fill = color, opacity = 1) {
    const shape = new M.Circle({ radius: r, color, strokeWidth: 1.6 });
    shape.setFill(fill, opacity);
    shape.moveTo(point(x, y));
    return shape;
  }

  function block(x, y, w, h, color) {
    return group(box(w, h, x, y, color, color, 0.34),
      line(x - w * 0.26, y + h * 0.19, x + w * 0.26, y + h * 0.19, color, 1.5));
  }

  async function hide(keys, runTime = 0.35) {
    const removing = keys.flatMap(key => live.has(key) ? [live.get(key)] : []);
    keys.forEach(key => live.delete(key));
    if (removing.length) await play(...removing.map(m => new M.FadeOut(m, { runTime })));
  }

  async function show(parts, runTime = 0.55) {
    const entries = Object.entries(parts);
    await hide(entries.map(([key]) => key), 0.25);
    entries.forEach(([key, m]) => live.set(key, m));
    if (entries.length) await play(...entries.map(([, m]) => new M.FadeIn(m, { runTime })));
  }

  async function pulse(keys, color = gold) {
    await play(...keys.map(key => new M.Indicate(live.get(key), {
      color, scaleFactor: 1.035, runTime: 0.7
    })));
  }

  const clear = (duration = 0.4) => hide([...live.keys()], duration);

  async function finish(i) {
    const duration = Math.min(0.5, (E(i) - S(i)) * 0.16);
    await until(E(i) - duration);
    await clear(duration);
  }

  const side = { x: P ? 0 : 4.28, y: P ? -3.1 : -0.05, w: P ? 7 : 4.05, h: P ? 3.15 : 3.55 };

  function panel(title, rows, color = blue, region = side) {
    const { x, y, w, h } = region;
    const top = y + h / 2;
    const headingY = top - 0.44;
    const rowTop = P ? 0.99 : 1.04;
    const rowSpace = Math.min(0.78, (h - 1.34) / rows.length);
    return group(
      box(w, h, x, y, color),
      label(title, x, headingY, w - 0.56, 27, color, 0.43),
      ...rows.map((entry, j) => {
        const [value, ink = C.ink] = Array.isArray(entry) ? entry : [entry];
        return label(value, x, top - rowTop - (j + 0.5) * rowSpace, w - 0.54,
          rows.length > 2 ? 31 : 37, ink, Math.min(0.67, rowSpace * 0.84));
      })
    );
  }

  // V1's practice card. Each dot fades in turn during the narration gap.
  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = new M.RoundedRectangle({
      width: w, height: h, cornerRadius: 0.22, color: gold, strokeWidth: 2.2
    });
    bg.setFill(C.card, 0.96);
    bg.moveTo([cx, cy, 0]);
    const head = T("YOUR TURN", 30, gold);
    head.moveTo([cx, cy + h / 2 - 0.42, 0]);
    const a = label(line1, cx, cy + 0.36, w - 0.5, 38, C.ink, 0.54);
    const b = label(line2, cx, cy - 0.27, w - 0.5, 44, C.ink, 0.59);
    const r = 0.30, ry = cy - h / 2 + 0.55;
    const track = new M.Circle({ radius: r, color: C.grid, strokeWidth: 1.5 });
    track.moveTo([cx, ry, 0]);
    const dots = Array.from({ length: 12 }, (_, k) => {
      const angle = Math.PI / 2 - k * Math.PI / 6;
      const dot = new M.Circle({ radius: 0.055, color: gold, strokeWidth: 0 });
      dot.setFill(gold, 1);
      dot.moveTo([cx + r * Math.cos(angle), ry + r * Math.sin(angle), 0]);
      return dot;
    });
    return { card: group(bg, head, a, b, track), dots };
  }

  async function countdown(i) {
    const keys = Array.from({ length: 12 }, (_, k) => "dot" + k);
    const runTime = Math.max(0.5, E(i) - S(i) - 0.15);
    await play(new M.LaggedStart(keys.map(key => new M.FadeOut(live.get(key))),
      { lagRatio: 1, runTime }));
    keys.forEach(key => live.delete(key));
  }

  async function ask(line1, line2) {
    const { x, y, w, h } = side;
    const { card, dots } = turnCard(x, y, w, h, line1, line2);
    await show({ detail: card, ...Object.fromEntries(dots.map((m, k) => ["dot" + k, m])) });
  }

  const board = { x: P ? 0 : -2.12, y: P ? 1.62 : -0.10, w: P ? 7.0 : 8.15, h: P ? 5.32 : 4.86 };
  const { x, y, w, h } = board;
  const pitch = (w - 1.15) / 8;
  const cellX = k => x + (k - 3.5) * pitch;
  const orderY = y + 0.37;
  const shelfY = y - 1.19;

  function orderBoard() {
    return group(
      box(w, h, x, y),
      label("MONTH 2  ·  ORDER OF 8 LOTS", x, y + h / 2 - 0.49, w - 0.65, 30, orderColor),
      ...Array.from({ length: 8 }, (_, k) =>
        box(pitch - 0.095, 0.76, cellX(k), orderY, orderColor, orderColor, 0.05)),
      label("Regular hours", (cellX(0) + cellX(5)) / 2, orderY - 0.76, 3.7, 25, blue, 0.39),
      label("Shortfall", (cellX(6) + cellX(7)) / 2, orderY - 0.76, pitch * 2 - 0.12, 23, orderColor, 0.39)
    );
  }

  function orderLot(k, color) {
    return block(cellX(k), orderY, pitch - 0.17, 0.64, color);
  }

  function shelfLot(k) {
    return block(x + (k - 0.5) * pitch, shelfY + 0.42, pitch - 0.17, 0.58, gold);
  }

  function shelf(opening) {
    return group(
      box(w * 0.65, 0.12, x, shelfY, C.muted, C.muted),
      box(0.13, 0.20, x - w * 0.27, shelfY - 0.12, C.muted, C.muted),
      box(0.13, 0.20, x + w * 0.27, shelfY - 0.12, C.muted, C.muted),
      label(opening, x, shelfY - 0.49, w - 0.9, 24, gold, 0.35)
    );
  }

  function coins(k, count, color) {
    const cx = cellX(6 + k);
    return group(...Array.from({ length: count }, (_, j) =>
      disk(0.13, cx + (j - (count - 1) / 2) * 0.22, orderY + 0.72, color, "#71571e")));
  }

  await until(S(0));
  await show({
    order: orderBoard(),
    ...Object.fromEntries(Array.from({ length: 6 }, (_, k) => ["regular" + k, orderLot(k, blue)])),
    detail: panel("LOTS TO FIND", ["8 − 6 = 2"], orderColor)
  });

  await until(S(1));
  await pulse(["detail"], gold);

  await until(S(2));
  await show({
    shelf: shelf("End of month 1"),
    early0: shelfLot(0), early1: shelfLot(1),
    detail: panel("MAKE THEM EARLY", [["2 saved lots", gold], "Ready for month 2"], gold)
  });

  await until(S(3));
  await show({ detail: panel("TIME IN STOCK", ["1 month per lot"], gold) });
  await play(...[0, 1].map(k => new M.Transform(live.get("early" + k),
    orderLot(6 + k, gold), { pathArc: 0.28, runTime: 1.2 })));

  await until(S(4));
  await show({
    cost0: coins(0, 1, gold), cost1: coins(1, 1, gold),
    detail: panel("HOLDING CHARGE", ["2 lots × 1 month", ["2 lot-months", gold], "1 coin per lot-month"], gold)
  });

  await until(S(5));
  await show({ detail: panel("MAKE BOTH EARLY", ["2 × 1 = 2 coins"], gold) });

  await until(S(6));
  await hide(["early0", "early1", "cost0", "cost1"]);
  await show({
    shelf: shelf("Month 2 starts empty"),
    detail: panel("MONTH 1", ["Make 4 · Ship 4", ["Ending stock: 0", gold]])
  });

  await until(S(7));
  await show({ extra0: orderLot(6, orange), extra1: orderLot(7, orange) });
  await ask("2 overtime lots", "3 coins each · total = ?");

  await until(S(8));
  await countdown(8);

  await until(S(9));
  await show({ cost0: coins(0, 3, gold) });
  await show({
    cost1: coins(1, 3, gold),
    detail: panel("MAKE BOTH ON OVERTIME", ["3 + 3 = 6 coins"], orange)
  });

  await until(S(10));
  await show({ detail: panel("EXTRA COST", [
    ["Stock: 2 coins", gold], ["Overtime: 6 coins", orange],
    "Savings: 6 − 2 = 4", "Mixed: 1 + 3 = 4"
  ], gold) });

  await until(S(11));
  await show({ detail: panel("COST PER LOT", [
    ["One month early: 1 coin", gold], ["Overtime: 3 coins", orange], "Save both lots"
  ], gold) });
  await finish(11);

}
