// STEP 01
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

  const chart = { x: P ? 0 : -2.12, y: P ? 1.62 : -0.10, w: P ? 7.0 : 8.15, h: P ? 5.32 : 4.86 };
  const left = chart.x - chart.w / 2 + 0.8;
  const spacing = (chart.w - 1.13) / 3;
  const monthX = j => left + spacing * (j + 0.5);
  const base = chart.y - chart.h / 2 + 1.08;
  const unit = (chart.h - 1.96) / 9;
  const barWidth = P ? 0.52 : 0.63;
  const barOffset = barWidth * 0.65;
  const monthNames = ["Month 1", "Month 2", "Month 3"];

  function chartFrame(units) {
    const { x, y, w, h } = chart;
    const top = y + h / 2;
    const legend = [[blue, "Regular"], [gold, "Saved"], [orange, "Overtime"], [orderColor, "Order"]];
    const lx = j => x + (j - 1.5) * (w - 0.65) / 4;
    return group(
      box(w, h, x, y),
      ...legend.flatMap(([color, name], j) => [
        box(0.14, 0.14, lx(j) - 0.55, top - 0.42, color, color),
        label(name, lx(j) + 0.11, top - 0.42, 1.12, 19, color, 0.29)
      ]),
      label(units, left - 0.45, base + 9 * unit + 0.25, 0.72, 17, C.muted, 0.23),
      ...[0, 3, 6, 9].flatMap(n => [
        line(left, base + n * unit, left + spacing * 3, base + n * unit),
        label(n, left - 0.32, base + n * unit, 0.38, 18, C.muted, 0.25)
      ]),
      line(left, base, left, base + 9 * unit),
      ...monthNames.map((name, j) => label(name, monthX(j), base - 0.34, spacing - 0.14, 23, C.ink, 0.34))
    );
  }

  function orderBar(j, amount) {
    const x = monthX(j) + barOffset;
    const h = amount * unit;
    return group(box(barWidth, h, x, base + h / 2, orderColor, orderColor, 0.18),
      label(amount, x, base + h - 0.16, barWidth, 18, orderColor, 0.23));
  }

  function supplyBar(j, amount) {
    const x = monthX(j) - barOffset;
    const h = amount * unit;
    return group(box(barWidth, h, x, base + h / 2, blue, blue, 0.36),
      label(amount, x, base + h - 0.16, barWidth, 18, blue, 0.23));
  }

  function supplyLot(j, stack, color) {
    return block(monthX(j) - barOffset, base + (stack + 0.5) * unit, barWidth, unit * 0.90, color);
  }

  function stock(j, amount) {
    return group(
      box(spacing - 0.2, 0.34, monthX(j), base - 0.77, gold, gold, 0.08),
      label("End stock: " + amount, monthX(j), base - 0.77, spacing - 0.3, 18, gold, 0.25)
    );
  }

  function withOrders(units, amounts) {
    return { chart: chartFrame(units), order0: orderBar(0, amounts[0]),
      order1: orderBar(1, amounts[1]), order2: orderBar(2, amounts[2]) };
  }

  const sceneWidth = P ? 7.0 : 12.5;
  const sceneHeight = P ? 9.05 : 4.88;
  const sceneY = -0.10;
  const buildingX = P ? 0 : -3.35;
  const buildingY = P ? 2.60 : 0.1;
  const dataX = P ? 0 : 3.05;
  const dataW = P ? 6.35 : 5.54;
  const dataY = P ? -0.28 : 1.36;

  function polygon(vertices, color, fill) {
    const shape = new M.Polygon({ vertices: vertices.map(([x, y]) => point(x, y)), color, strokeWidth: 2 });
    shape.setFill(fill, 0.96);
    return shape;
  }

  function casePicture(bakery = false) {
    const x = buildingX, y = buildingY;
    const trim = bakery ? "#e9b782" : blue;
    const wall = bakery ? "#543528" : "#142f4a";
    const width = 4.85;
    const roof = bakery
      ? polygon([[x - 2.53, y + 0.74], [x, y + 1.43], [x + 2.53, y + 0.74]], trim, "#805039")
      : polygon([[x - 2.42, y + 0.52], [x - 2.42, y + 1.17], [x - 1.24, y + 0.67],
        [x - 1.24, y + 1.17], [x - 0.04, y + 0.67], [x - 0.04, y + 1.17],
        [x + 1.16, y + 0.67], [x + 2.42, y + 0.67], [x + 2.42, y + 0.52]], trim, wall);
    const windows = [-1.43, -0.63, 0.17].map(dx =>
      box(0.53, 0.41, x + dx, y - 0.18, trim, trim, 0.15));
    const goods = bakery
      ? [-1.53, -0.70, 0.13].flatMap(dx => [
        box(0.56, 0.29, x + dx, y - 0.57, gold, "#956431"),
        line(x + dx - 0.08, y - 0.6, x + dx + 0.05, y - 0.54, gold, 1.5)
      ])
      : [-1.53, -0.70, 0.13].map(dx => block(x + dx, y - 1.08, 0.56, 0.42, trim));
    return group(
      box(sceneWidth, sceneHeight, 0, sceneY),
      ...(!bakery ? [box(0.31, 0.92, x + 1.78, y + 1.0, trim, wall)] : []),
      box(width, 1.46, x, y - 0.05, trim, wall),
      roof,
      label(bakery ? "BAKERY" : "FACTORY", x - 0.38, y + 0.32, 2.9, 28, trim, 0.33),
      ...windows,
      box(0.94, 1.02, x + 1.51, y - 0.27, trim, C.bg),
      ...goods,
      line(x - 2.68, y - 1.32, x + 2.68, y - 1.32, trim, 2)
    );
  }

  function emptyShelf() {
    const x = buildingX;
    const y = P ? 0.97 : -1.84;
    return group(
      line(x - 1.35, y, x + 1.35, y, gold, 3),
      line(x - 1.18, y, x - 1.18, y - 0.18, gold, 2),
      line(x + 1.18, y, x + 1.18, y - 0.18, gold, 2),
      label("Empty stock shelf", x, y - 0.35, 2.7, 21, gold, 0.28)
    );
  }

  function caseTag(title, value, row, color) {
    const y = dataY - (P ? 0.89 : 0.79) * row;
    return group(box(dataW, P ? 0.75 : 0.65, dataX, y, color, C.bg),
      label(title, dataX - dataW * 0.23, y, dataW * 0.43, 24, color, 0.38),
      label(value, dataX + dataW * 0.24, y, dataW * 0.45, 25, C.ink, 0.38));
  }

  function caseCalendar(demand, units) {
    const pitch = dataW / 3;
    return group(box(dataW, 1.25, dataX, dataY, orderColor),
      ...demand.flatMap((value, j) => {
        const x = dataX + (j - 1) * pitch;
        return [
          box(pitch - 0.15, 0.89, x, dataY, C.grid, C.bg),
          label("Month " + (j + 1), x, dataY + 0.20, pitch - 0.28, 19, C.muted, 0.26),
          label(value === null ? "—" : value + " " + units, x, dataY - 0.20, pitch - 0.28, 25, orderColor, 0.35)
        ];
      }));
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

  await until(S(0));
  await show({ place: casePicture(), calendar: caseCalendar([null, null, null], "lots") });

  await until(S(1));
  await pulse(["calendar"], blue);

  await until(S(2));
  await show({ shelf: emptyShelf(), opening: caseTag("Starting stock", "0 lots", 1, gold) });

  await until(S(3));
  await show({ calendar: caseCalendar([4, 8, 5], "lots") });

  await until(S(4));
  await show({ capacity: caseTag("Regular hours", "Up to 6 lots / month", 2, blue) });
  await show({ overtime: caseTag("Overtime", "Extra lots available", 4, orange) });

  await until(S(5));
  await show({ holding: caseTag("Hold stock", "1 coin / lot", 3, gold) });
  await show({ overtime: caseTag("Overtime", "3 extra coins / lot", 4, orange) });

  await until(S(6));
  await clear();
  await show({
    ...withOrders("Lots", [4, 8, 5]),
    regular0: supplyBar(0, 6), regular1: supplyBar(1, 6), regular2: supplyBar(2, 6),
    detail: panel("REGULAR-HOURS PLAN", [["6 lots every month", blue], "Can we fill every order?"])
  });

  await until(S(7));
  await show({
    stock0: stock(0, 2), saved0: supplyLot(0, 4, gold), saved1: supplyLot(0, 5, gold),
    detail: panel("MONTH 1", ["0 + 6 − 4 = 2", ["2 lots to carry forward", gold]], gold)
  });
  await play(...[0, 1].map(k => new M.Transform(live.get("saved" + k),
    supplyLot(1, 6 + k, gold), { pathArc: 0.28, runTime: 1.2 })));

  await until(S(8));
  await show({
    stock1: stock(1, 0),
    detail: panel("MONTH 2", ["2 + 6 = 8", ["8 − 8 = 0 lots", gold]], gold)
  });
  await pulse(["saved0", "saved1", "order1"], gold);

  await until(S(9));
  await pulse(["regular2", "order2"], blue);
  await ask("Start 0 · Make 6 · Ship 5", "Ending stock = ?");

  await until(S(10));
  await countdown(10);

  await until(S(11));
  await show({
    stock2: stock(2, 1),
    detail: panel("MONTH 3", ["0 + 6 − 5 = 1", ["Ending stock: 2 · 0 · 1", gold]], gold)
  });
  await pulse(["stock0", "stock1", "stock2"], gold);
  await finish(11);

}
