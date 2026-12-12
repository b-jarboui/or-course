// STEP 01
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Original layered vector bakery, using the supplied engine API.
  // The live renderer and narration audio are not available for visual testing.

  const BLUE   = "#38BDF8";
  const PINK   = "#F472B6";
  const ORANGE = "#F59E42";
  const PURPLE = "#A78BFA";
  const GOLD   = "#FACC65";
  const GREEN  = "#4ADE80";
  const WOOD   = "#865536";
  const CREAM  = "#F8DFC0";
  const MUTED  = C.muted;
  const INK    = C.ink;

  const pt = (x, y) => [x, y, 0];
  const group = (...a) => new M.VGroup(...a.flat());
  const fade = m => new M.FadeIn(m, { runTime: 0.65 });
  const out = m => new M.FadeOut(m, { runTime: 0.45 });

  let stage = [];

  async function add(...objects) {
    if (!objects.length) return;
    await play(...objects.map(fade));
    stage.push(...objects);
  }

  async function clear() {
    if (!stage.length) return;
    await play(...stage.map(out));
    stage = [];
  }

  async function scene(...objects) {
    await clear();
    await add(...objects);
  }

  async function remove(...objects) {
    await play(...objects.map(out));
    stage = stage.filter(m => !objects.includes(m));
  }

  function rect(x, y, w, h, fill, stroke = fill, opacity = 1, radius = 0.12) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color: stroke,
      strokeWidth: 1.5
    });
    r.setFill(fill, opacity);
    r.moveTo(pt(x, y));
    return r;
  }

  function circle(x, y, r, color, opacity = 1, stroke = color) {
    const m = new M.Circle({
      radius: r,
      color: stroke,
      strokeWidth: 1.5
    });
    m.setFill(color, opacity);
    m.moveTo(pt(x, y));
    return m;
  }

  function line(x1, y1, x2, y2, color, width = 2) {
    return new M.Line({
      start: pt(x1, y1),
      end: pt(x2, y2),
      color,
      strokeWidth: width
    });
  }

  function text(s, x, y, size = 26, color = INK, maxW = FW - 1.2) {
    const t = T(s, size, color, true);
    if (t.getWidth() > maxW) t.scale(maxW / t.getWidth());
    t.moveTo(pt(x, y));
    return t;
  }

  // Colour individual mathematical symbols without relying on LaTeX.
  function equation(parts, x, y, size = 38, maxW = FW - 1.2) {
    const ts = parts.map(([s, c]) => T(s, size, c, true));
    const gap = 0.12;
    const total = ts.reduce((a, t) => a + t.getWidth(), 0)
      + gap * (ts.length - 1);

    let cursor = -total / 2;

    ts.forEach(t => {
      const w = t.getWidth();
      t.moveTo(pt(cursor + w / 2, 0));
      cursor += w + gap;
    });

    const g = group(ts);
    if (total > maxW) g.scale(maxW / total);
    g.moveTo(pt(x, y));
    return g;
  }

  function tag(s, x, y, color, size = 22) {
    const t = pill(s, color, size);
    const maxW = FW - 1.4;
    if (t.getWidth() > maxW) t.scale(maxW / t.getWidth());
    t.moveTo(pt(x, y));
    return t;
  }

  function coin(x, y, k = 1) {
    return group(
      circle(x, y - 0.035 * k, 0.22 * k, "#A76A22"),
      circle(x, y, 0.22 * k, GOLD, 1, "#FFE5A1"),
      circle(x, y, 0.145 * k, "#E7AD43", 1, "#FFF0BB"),
      line(
        x - 0.065 * k, y + 0.085 * k,
        x + 0.065 * k, y + 0.085 * k,
        "#FFF6D8", 2
      )
    );
  }

  function coins(n, x, y, k = 1) {
    return group(
      Array.from({ length: n }, (_, i) =>
        coin(x + (i - (n - 1) / 2) * 0.53 * k, y, k)
      )
    );
  }

  // Baked goods with crust, highlights and decorative scoring.
  function pastry(x, y, k, rich) {
    const a = rich ? "#8B4527" : "#BD793B";
    const b = rich ? "#C77A42" : "#E9B56D";
    const c = rich ? "#E7A76F" : "#F9DDA0";

    const detail = [];

    for (let j = -1; j <= 1; j++) {
      detail.push(
        line(
          x + j * 0.13 * k - 0.045 * k,
          y - 0.055 * k,
          x + j * 0.13 * k + 0.045 * k,
          y + 0.075 * k,
          c,
          2
        )
      );
    }

    return group(
      rect(x, y - 0.035 * k, 0.47 * k, 0.32 * k, a, a, 1, 0.12 * k),
      rect(x, y + 0.025 * k, 0.43 * k, 0.27 * k, b, c, 1, 0.12 * k),
      detail
    );
  }

  function tray(x, y, color, rich = false, k = 1) {
    const pastries = [];

    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        pastries.push(
          pastry(
            x + (c - 1) * 0.67 * k,
            y + (0.25 - r * 0.49) * k,
            k,
            rich
          )
        );
      }
    }

    return group(
      rect(x, y - 0.12 * k, 2.65 * k, 1.40 * k, "#111827", "#111827", 0.36),
      rect(x, y, 2.60 * k, 1.37 * k, "#263548", color, 1, 0.17 * k),
      rect(x, y + 0.025 * k, 2.34 * k, 1.10 * k, color, color, 0.22),
      line(
        x - 1.06 * k, y + 0.55 * k,
        x + 1.06 * k, y + 0.55 * k,
        color, 3
      ),
      pastries
    );
  }

  function stock(x, y, color, k = 1) {
    return group(
      rect(x, y - 0.05 * k, 0.78 * k, 0.88 * k, "#111827", "#111827", 0.28),
      rect(x, y, 0.74 * k, 0.86 * k, color, color, 0.88),
      rect(x, y + 0.32 * k, 0.57 * k, 0.15 * k, CREAM, CREAM, 0.95),
      rect(x, y - 0.03 * k, 0.48 * k, 0.30 * k, CREAM, CREAM, 0.92),
      line(
        x - 0.18 * k, y - 0.25 * k,
        x + 0.18 * k, y - 0.25 * k,
        CREAM, 2
      )
    );
  }

  function mixerSlot(x, y, k = 1) {
    return group(
      rect(x, y, 0.86 * k, 0.88 * k, "#31254D", PURPLE, 0.95),
      circle(x, y + 0.025 * k, 0.28 * k, "#171126", 1, PURPLE),
      circle(x, y + 0.025 * k, 0.17 * k, PURPLE, 0.30),
      rect(x, y - 0.36 * k, 0.38 * k, 0.055 * k, PURPLE)
    );
  }

  function bakery() {
    const w = P ? 6.85 : 11.9;
    const h = P ? 8.7 : 4.85;
    const top = P ? 4.65 : 2.55;
    const bottom = top - h;
    const mid = (top + bottom) / 2;

    const wx = P ? -1.55 : -3.75;
    const wy = P ? 3.08 : 1.32;
    const ww = P ? 2.50 : 3.15;
    const wh = P ? 2.00 : 1.82;

    const ox = P ? 1.65 : 3.72;
    const oy = P ? 3.08 : 1.25;

    const tiles = [];
    for (let i = 1; i < 9; i++) {
      const x = -w / 2 + i * w / 9;
      tiles.push(line(x, bottom + 0.70, x, top - 0.12, "#CDA47F", 1));
    }

    return group(
      rect(0, mid, w, h, "#634633", "#DAB68F", 1, 0.24),
      rect(0, mid + 0.26, w - 0.18, h - 0.66, "#D8B18A", "#D8B18A", 1, 0.16),
      tiles,

      // Window, soft sunlight and wooden sill.
      rect(wx, wy, ww + 0.18, wh + 0.18, "#774B31"),
      rect(wx, wy, ww, wh, "#E9CFA3", "#FFF0C7"),
      circle(wx - ww * 0.24, wy + wh * 0.19, 0.29, "#FFF3C6", 0.95),
      line(wx, wy - wh / 2, wx, wy + wh / 2, "#966848", 5),
      line(wx - ww / 2, wy, wx + ww / 2, wy, "#966848", 5),
      rect(wx, wy - wh / 2 - 0.12, ww + 0.30, 0.15, WOOD),

      // Oven and its warm interior.
      rect(ox, oy, P ? 2.35 : 2.8, 2.05, "#51473F", "#806E5D"),
      rect(ox, oy - 0.11, P ? 1.94 : 2.35, 1.12, "#302722", "#A28C75"),
      rect(ox, oy - 0.12, P ? 1.72 : 2.08, 0.85, "#D38A43", "#F3B56B", 0.72),
      line(ox - 0.70, oy - 0.34, ox + 0.70, oy - 0.34, "#80502C", 3),
      circle(ox - 0.52, oy + 0.71, 0.085, GOLD),
      circle(ox, oy + 0.71, 0.085, "#E6D2B8"),
      circle(ox + 0.52, oy + 0.71, 0.085, "#E6D2B8"),

      // Polished preparation counter.
      rect(0, bottom + 0.35, w - 0.18, 0.70, "#5D3826"),
      rect(0, bottom + 0.78, w - 0.12, 0.35, WOOD, "#D8A16D"),
      line(-w / 2 + 0.22, bottom + 0.88,
            w / 2 - 0.22, bottom + 0.88, "#F3C28D", 3)
    );
  }

  function buyer(x, y, k = 1) {
    return group(
      circle(x, y + 0.90 * k, 0.39 * k, "#452F29"),
      circle(x, y + 0.80 * k, 0.34 * k, "#E6B58D"),
      rect(x, y + 0.40 * k, 0.23 * k, 0.35 * k, "#E6B58D"),
      rect(x, y - 0.20 * k, 0.98 * k, 1.05 * k, "#344763", "#7895B1"),
      rect(x, y - 0.08 * k, 0.30 * k, 0.67 * k, "#F6E7D6"),
      rect(x, y + 0.08 * k, 0.12 * k, 0.36 * k, PURPLE),
      rect(x - 0.57 * k, y - 0.20 * k, 0.26 * k, 0.85 * k, "#344763"),
      rect(x + 0.57 * k, y - 0.20 * k, 0.26 * k, 0.85 * k, "#344763"),
      circle(x - 0.57 * k, y - 0.65 * k, 0.13 * k, "#E6B58D"),
      circle(x + 0.57 * k, y - 0.65 * k, 0.13 * k, "#E6B58D"),
      circle(x - 0.105 * k, y + 0.84 * k, 0.028 * k, "#422D27"),
      circle(x + 0.105 * k, y + 0.84 * k, 0.028 * k, "#422D27"),
      line(
        x - 0.075 * k, y + 0.67 * k,
        x + 0.075 * k, y + 0.67 * k,
        "#996649", 2
      )
    );
  }

  function purchaseTable(x, y, k = 1) {
    return group(
      rect(x - 1.04 * k, y - 0.56 * k, 0.16 * k, 1.1 * k, WOOD),
      rect(x + 1.04 * k, y - 0.56 * k, 0.16 * k, 1.1 * k, WOOD),
      rect(x, y, 2.65 * k, 0.24 * k, WOOD, "#DBA36B"),
      line(
        x - 1.20 * k, y + 0.07 * k,
        x + 1.20 * k, y + 0.07 * k,
        "#F3C28D", 3
      )
    );
  }

  function resourceDisplay(kind, n, name, color, eq) {
    const w = P ? 6.75 : 9.6;
    const h = P ? 6.1 : 4.75;
    const cy = P ? 0.45 : 0.05;
    const gap = P ? 1.05 : 1.38;
    const k = P ? 1.08 : 1.35;
    const y = cy + 0.32;
    const units = [];

    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * gap;
      units.push(
        kind === "mixer"
          ? mixerSlot(x, y, k)
          : stock(x, y, color, k)
      );
    }

    return group(
      rect(0, cy, w, h, C.card, color, 0.97, 0.22),
      text(name, 0, cy + h / 2 - 0.57, P ? 27 : 32, color, w - 0.7),
      text(
        `${n} ${kind === "mixer" ? "available slots" : "available units"}`,
        0, cy + h / 2 - 1.15,
        P ? 21 : 24, MUTED
      ),
      units,
      line(-w / 2 + 0.55, cy - 0.58, w / 2 - 0.55, cy - 0.58, color, 1),
      equation(eq, 0, cy - h / 2 + 0.85, P ? 42 : 48, w - 1.2)
    );
  }

  function priceCard(x, y, name, symbol, color, kind) {
    const w = P ? 6.55 : 3.68;
    const h = P ? 2.20 : 3.85;

    const ix = P ? x - 2.15 : x;
    const iy = P ? y : y + 0.60;

    const tx = P ? x + 0.66 : x;
    const ty = P ? y + 0.65 : y + 1.42;

    const sx = P ? x + 0.66 : x;
    const sy = P ? y - 0.25 : y - 0.78;

    const pricePlate = group(
      rect(sx, sy, P ? 1.65 : 1.74, 0.93, color, color, 0.13, 0.16),
      text(symbol, sx, sy, 43, color, 1.4)
    );

    return group(
      rect(x, y, w, h, C.card, color, 0.97, 0.20),
      text(name, tx, ty, P ? 22 : 24, color, P ? 3.65 : w - 0.45),
      kind === "mixer"
        ? mixerSlot(ix, iy, P ? 1.45 : 1.15)
        : stock(ix, iy, color, P ? 1.45 : 1.15),
      pricePlate,
      text(
        "coins per unit",
        P ? x + 0.66 : x,
        P ? y - 0.82 : y - 1.45,
        17, MUTED
      )
    );
  }

  function conceptCard(kind) {
    const primal = kind === "primal";
    const color = primal ? BLUE : PURPLE;
    const w = P ? 6.75 : 9.5;
    const h = P ? 7.25 : 4.75;
    const cy = P ? 0.10 : 0;

    const graphicY = P ? 0.65 : 0.22;
    const items = primal
      ? [
          tray(P ? -1.60 : -2.05, graphicY, BLUE, false, 0.92),
          tray(P ? 1.60 : 2.05, graphicY, ORANGE, true, 0.92),
          text("x", P ? -1.60 : -2.05, graphicY - 1.00, 34, BLUE),
          text("y", P ? 1.60 : 2.05, graphicY - 1.00, 34, PINK)
        ]
      : [
          stock(-1.8, graphicY, BLUE, 1.16),
          stock(0, graphicY, ORANGE, 1.16),
          mixerSlot(1.8, graphicY, 1.16),
          text("u", -1.8, graphicY - 1.0, 36, BLUE),
          text("v", 0, graphicY - 1.0, 36, ORANGE),
          text("w", 1.8, graphicY - 1.0, 36, PURPLE)
        ];

    return group(
      rect(0, cy, w, h, C.card, color, 0.97, 0.23),
      text(primal ? "PRIMAL" : "DUAL", 0, cy + h / 2 - 0.60, 38, color),
      text(
        primal ? "The original problem" : "Its partner problem",
        0, cy + h / 2 - 1.14, 21, MUTED
      ),
      items,
      text(
        primal ? "Choose tray amounts" : "Choose resource prices",
        0, cy - h / 2 + 0.48, P ? 27 : 30, INK, w - 0.6
      )
    );
  }

  // ─────────────────────────────────────────────────────────────
  // 00 — Two different products in a warm bakery.
  // ─────────────────────────────────────────────────────────────

  await until(S(0));

  const tx1 = P ? -1.63 : -2.72;
  const tx2 = P ? 1.63 : 2.72;
  const ty = P ? -0.13 : -0.18;
  const tk = P ? 1.04 : 1.18;

  const room = bakery();
  const standardTray = tray(tx1, ty, BLUE, false, tk);
  const richTray = tray(tx2, ty, ORANGE, true, tk);

  const productNames = group(
    text("Standard tray", tx1, ty - 1.00, P ? 22 : 25, BLUE, P ? 2.9 : 4.3),
    text("Rich tray", tx2, ty - 1.00, P ? 22 : 25, ORANGE, P ? 2.9 : 4.3)
  );

  await add(room);

  await play(
    new M.LaggedStart(
      [standardTray, richTray, productNames].map(fade),
      { lagRatio: 0.20, runTime: 1.25 }
    )
  );
  stage.push(standardTray, richTray, productNames);

  // 01 — Earnings per tray.
  await until(S(1));

  const earnings = group(
    coins(3, tx1, ty - 1.56, P ? 0.90 : 1),
    coins(2, tx2, ty - 1.56, P ? 0.90 : 1),
    text("3 coins", tx1, ty - 2.12, 27, GOLD, 2.8),
    text("2 coins", tx2, ty - 2.12, 27, GOLD, 2.8)
  );

  await add(earnings);

  // 02 — Standard stock is an independent upper limit.
  await until(S(2));

  await scene(
    resourceDisplay(
      "stock", 4, "Standard stock", BLUE,
      [["x", BLUE], ["≤", INK], ["4", BLUE]]
    )
  );

  // 03 — Rich stock is a separate upper limit.
  await until(S(3));

  await scene(
    resourceDisplay(
      "stock", 3, "Rich stock", ORANGE,
      [["y", PINK], ["≤", INK], ["3", ORANGE]]
    )
  );

  // 04 — Both products share the same mixer.
  await until(S(4));

  await scene(
    resourceDisplay(
      "mixer", 5, "Shared mixer", PURPLE,
      [["x", BLUE], ["+", INK], ["y", PINK], ["≤", INK], ["5", PURPLE]]
    )
  );

  // 05 — Introduce the decision variables explicitly.
  await until(S(5));

  const VX = P ? 0 : 3.15;
  const VY = P ? 2.05 : 0.15;
  const VW = P ? 6.60 : 5.65;
  const VH = P ? 3.05 : 4.45;

  function variableCard(x, y, standard) {
    const productColor = standard ? BLUE : ORANGE;
    const variableColor = standard ? BLUE : PINK;

    return group(
      rect(x, y, VW, VH, C.card, productColor, 0.97, 0.21),
      tray(x, y + (P ? 0.40 : 0.60), productColor, !standard, P ? 0.90 : 1.12),
      equation(
        [
          [standard ? "x" : "y", variableColor],
          ["=", INK],
          [standard ? "standard trays" : "rich trays", INK]
        ],
        x, y - (P ? 0.82 : 0.90),
        P ? 29 : 30, VW - 0.60
      )
    );
  }

  await scene(
    variableCard(-VX, VY, true),
    variableCard(VX, P ? -2.05 : VY, false)
  );

  // 06 — The complete baking objective and its feasible limits.
  await until(S(6));

  const mw = P ? 6.75 : 10.0;
  const mh = P ? 7.50 : 5.0;
  const my = P ? 0.25 : 0.05;
  const top = my + mh / 2;

  const model = group(
    rect(0, my, mw, mh, C.card, BLUE, 0.97, 0.22),

    text("Maximise profit", 0, top - 0.55, 28, GOLD),

    equation(
      [["3", GOLD], ["x", BLUE], ["+", INK], ["2", GOLD], ["y", PINK]],
      0, top - 1.20, 48, mw - 1.1
    ),

    line(-mw / 2 + 0.55, top - 1.85,
          mw / 2 - 0.55, top - 1.85, MUTED, 1),

    equation(
      [["x", BLUE], ["≤", INK], ["4", BLUE]],
      0, top - (P ? 2.60 : 2.25), 34
    ),

    equation(
      [["y", PINK], ["≤", INK], ["3", ORANGE]],
      0, top - (P ? 3.65 : 2.87), 34
    ),

    equation(
      [["x", BLUE], ["+", INK], ["y", PINK], ["≤", INK], ["5", PURPLE]],
      0, top - (P ? 4.70 : 3.49), 34
    ),

    equation(
      [["x", BLUE], ["≥ 0", INK], [",", MUTED], ["y", PINK], ["≥ 0", INK]],
      0, top - (P ? 6.12 : 4.36), 26
    )
  );

  await scene(model);

  // 07 — A buyer arrives, with an empty purchasing table.
  await until(S(7));

  const bx = P ? 0 : -3.1;
  const by = P ? 1.65 : 0.70;
  const tableX = P ? 0 : 2.20;
  const tableY = P ? -1.65 : -0.05;

  const buyerBoard = rect(
    0, 0, P ? 6.8 : 11.0, P ? 8.3 : 4.9,
    C.card, PURPLE, 0.95, 0.23
  );

  const buyerIcon = buyer(bx, by, P ? 1.55 : 1.28);
  const table = purchaseTable(tableX, tableY, P ? 1.45 : 1.25);

  const buyerLabel = text(
    "Resource buyer",
    bx, P ? 3.68 : 2.00,
    27, PURPLE
  );

  await scene(buyerBoard, buyerIcon, table, buyerLabel);

  // 08 — A valid offer must cover the bakery's earnings.
  await until(S(8));

  const offer = group(
    coins(3, tableX, tableY + 0.53, 0.90),
    text(
      "Resource payment",
      tableX, tableY + 1.15,
      23, GOLD, P ? 5.5 : 4.7
    )
  );

  const coverRule = equation(
    [["Payment", GOLD], ["≥", INK], ["tray earnings", BLUE]],
    0, P ? -3.45 : -1.88,
    P ? 28 : 32,
    P ? 6.10 : 9.1
  );

  await add(offer, coverRule);

  // 09 — Otherwise the bakery keeps its resources.
  await until(S(9));

  await remove(offer, coverRule);

  const keepTray = tray(tableX, tableY + 0.64, BLUE, false, 0.82);

  const keepNote = text(
    "Otherwise, keep baking",
    0, P ? -3.45 : -1.88,
    P ? 25 : 29, GOLD,
    P ? 6.1 : 9.1
  );

  await add(keepTray, keepNote);

  // 10 — Price of one standard-stock unit.
  await until(S(10));

  await clear();

  const px = P ? [0, 0, 0] : [-4.03, 0, 4.03];
  const py = P ? [2.65, 0.10, -2.45] : [0.05, 0.05, 0.05];

  const uCard = priceCard(px[0], py[0], "Standard stock", "u", BLUE, "stock");
  const vCard = priceCard(px[1], py[1], "Rich stock", "v", ORANGE, "stock");
  const wCard = priceCard(px[2], py[2], "Mixer slot", "w", PURPLE, "mixer");

  await add(uCard);

  // 11 — Price of one rich-stock unit.
  await until(S(11));
  await add(vCard);

  // 12 — Price of one mixer slot.
  await until(S(12));
  await add(wCard);

  // 13 — Common units for all three prices.
  await until(S(13));

  const unitTag = tag(
    "COINS PER UNIT",
    0, P ? -4.27 : -2.48,
    GOLD, 21
  );

  await add(unitTag);

  // 14 — The original production problem is the primal.
  await until(S(14));

  let primalCard = conceptCard("primal");
  await scene(primalCard);

  // 15 — The buyer's pricing problem is the dual.
  await until(S(15));

  let dualCard = conceptCard("dual");
  await scene(dualCard);

  // 16 — Return to the primal's actual decisions.
  await until(S(16));

  primalCard = conceptCard("primal");
  await scene(primalCard);

  // 17 — The dual chooses prices that cover product earnings.
  await until(S(17));

  dualCard = conceptCard("dual");
  await scene(dualCard);

  // 18 — Connect resource pricing to the original baking rules.
  await until(S(18));

  const bridge = tag(
    "RESOURCE PRICES FROM BAKING RULES",
    0, P ? -4.43 : -2.71,
    GOLD, P ? 18 : 20
  );

  await add(bridge);

  // Leave no scene objects for the next step.
  await until(Math.max(S(18), E(18) - 0.55));
  await clear();
}
