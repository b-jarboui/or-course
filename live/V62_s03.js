// STEP 03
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

  const x = P ? 0 : -2.12;
  const y = P ? 1.62 : -0.10;
  const w = P ? 7.0 : 8.15;
  const h = P ? 5.32 : 4.86;
  const shelfY = y - 0.92;
  const shelfX = k => x + (k - 3.5) * (P ? 0.64 : 0.73);
  const sourceX = k => x + (k - 1) * w / 3.4;

  function flowBoard() {
    return group(
      box(w, h, x, y),
      label("MONTH 2  ·  STOCK SHELF", x, y + h / 2 - 0.42, w - 0.55, 30, gold, 0.45),
      line(x - w * 0.4, shelfY, x + w * 0.4, shelfY, C.muted, 3),
      line(x - w * 0.34, shelfY, x - w * 0.34, shelfY - 0.36, C.muted, 2.5),
      line(x + w * 0.34, shelfY, x + w * 0.34, shelfY - 0.36, C.muted, 2.5)
    );
  }

  function source(k, heading, quantity, color) {
    const cx = sourceX(k);
    const cy = y + 0.73;
    const width = w / 3.85;
    return group(
      box(width, P ? 1.33 : 1.19, cx, cy, color, C.bg),
      label(heading, cx, cy + 0.24, width - 0.22, 22, color, 0.31),
      label(quantity, cx, cy - 0.24, width - 0.25, 29, C.ink, 0.42)
    );
  }

  function shelfLot(k, color) {
    return block(shelfX(k), shelfY + 0.31, P ? 0.52 : 0.61, 0.51, color);
  }

  function balanceLine(fields, yy, color = C.ink) {
    const texts = fields.map(entry => {
      const [text, ink = color] = Array.isArray(entry) ? entry : [entry];
      return label(text, 0, 0, w, 40, ink, 0.6);
    });
    const gap = P ? 0.10 : 0.16;
    const rawWidth = texts.reduce((sum, text) => sum + text.getWidth(), 0) + gap * (texts.length - 1);
    const scale = Math.min(1, (w - 0.8) / rawWidth);
    let cursor = x - rawWidth * scale / 2;
    for (const text of texts) {
      if (scale < 1) text.scale(scale);
      const width = text.getWidth();
      text.moveTo(point(cursor + width / 2, yy));
      cursor += width + gap * scale;
    }
    return texts;
  }

  function mathBoard(heading, rows, color) {
    const region = { x, y, w, h };
    const rowSpace = P ? 1.05 : 0.89;
    return group(
      box(region.w, region.h, region.x, region.y, color),
      label(heading, x, y + h / 2 - 0.48, w - 0.55, 28, color, 0.44),
      ...rows.flatMap((fields, j) => balanceLine(fields, y + (0.5 * (rows.length - 1) - j) * rowSpace))
    );
  }

  const balance = () => mathBoard("STOCK BALANCE", [
    [[ "Iₜ", gold ], "=", [ "Iₜ₋₁", gold ], "+", [ "Rₜ", blue ], "+", [ "Oₜ", orange ], "−", ["demandₜ", orderColor]],
    ["t = month"]
  ], gold);

  await until(S(0));
  await show({
    board: flowBoard(),
    carry: source(0, "From month 1", "2 lots", gold),
    lot0: shelfLot(0, gold), lot1: shelfLot(1, gold),
    detail: panel("OPENING STOCK", [["2 lots on the shelf", gold]], gold)
  });

  await until(S(1));
  await show({
    regular: source(1, "Regular hours", "6 lots", blue),
    ...Object.fromEntries(Array.from({ length: 6 }, (_, k) => ["lot" + (k + 2), shelfLot(k + 2, blue)]))
  });
  await show({
    extra: source(2, "Overtime", "0 lots", orange),
    detail: panel("LOTS IN", ["2 + 6 + 0"])
  });

  await until(S(2));
  await show({ detail: panel("FILL THE ORDER", ["2 + 6 + 0 = 8", ["8 lots to customers", orderColor]], orderColor) });
  await hide(Array.from({ length: 8 }, (_, k) => "lot" + k), 0.75);
  await show({ detail: panel("ENDING STOCK", ["8 − 8 = 0 lots"], gold) });

  await until(S(3));
  await pulse(["board", "detail"], gold);

  await until(S(4));
  await clear();
  await show({
    board: mathBoard("MONTHLY QUANTITIES", [
      [["I", gold], "Ending stock"], [["R", blue], "Regular output"], [["O", orange], "Overtime output"]
    ], blue),
    detail: panel("MONTH 2", [["Ending stock: 0", gold], ["Regular output: 6", blue], ["Overtime output: 0", orange]])
  });

  await until(S(5));
  await show({ board: balance() });

  await until(S(6));
  await show({ detail: panel("READ THE BALANCE", [
    "Start with stock", "Add production", "Subtract deliveries", ["I₀ = 0 lots", gold]
  ], gold) });

  await until(S(7));
  const limits = [
    ["regularLimit", "0 ≤ Rₜ ≤ 6", blue],
    ["overtimeLimit", "Oₜ ≥ 0", orange],
    ["stockLimit", "Iₜ ≥ 0", gold]
  ];
  const monthlyLimits = group(
    box(side.w, side.h, side.x, side.y, blue),
    label("MONTHLY LIMITS", side.x, side.y + side.h / 2 - 0.44, side.w - 0.56, 27, blue, 0.43)
  );
  await show({ detail: monthlyLimits });
  for (const [j, [key, text, color]] of limits.entries()) {
    const rowY = side.y + side.h / 2 - 1.29 - j * 0.57;
    await show({ [key]: label(text, side.x, rowY, side.w - 0.56, 31, color, 0.45) }, 0.4);
  }

  await until(S(8));
  await hide(limits.map(([key]) => key));
  await show({
    detail: panel("A NEGATIVE BALANCE", [["Iₜ < 0", orderColor], "Part of the order is still due"], orderColor)
  });

  await until(S(9));
  await show({
    board: mathBoard("EXTRA PRODUCTION COST", [
      ["Monthly cost = ", ["1 × Iₜ", gold], "+", ["3 × Oₜ", orange]]
    ], gold),
    detail: panel("CHARGES PER LOT", [["Stock: 1 coin", gold], ["Overtime: 3 coins", orange]], gold)
  });

  await until(S(10));
  await show({
    board: mathBoard("CHOOSE THE LOWEST TOTAL", [
      ["Minimize Σₜ₌₁³ (", ["Iₜ", gold], "+", ["3Oₜ", orange], ")"],
      ["2 + 0 + 1 = 3 coins"]
    ], gold),
    detail: panel("6 REGULAR LOTS PER MONTH", [
      ["Stock: 2 · 0 · 1", gold], ["Overtime: 0", orange]
    ], blue)
  });

  await until(S(11));
  await show({ detail: panel("CHECK THE PLAN", [
    ["Balance checks delivery", blue], ["Cost compares feasible plans", gold]
  ], blue) });
  await pulse(["detail"], blue);
  await finish(11);

}
