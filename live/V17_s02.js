// STEP 02
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Coordinate geometry is constructed explicitly so the same graph
  // remains legible in landscape and portrait.
  // Polygon uses the manim-web { vertices } constructor.
  // API reference: https://maloyan.github.io/manim-web/examples/graphing/
  // Browser rendering and narration timing have not been runtime-tested.

  const X = C.cyan;
  const Y = C.pink || "#F472B6";
  const V = C.violet;
  const G = C.green;
  const A = C.amber;
  const INK = C.ink;
  const MUT = C.muted;
  const CARD = C.card;

  const MINT = "#79E6B6";
  const GOLD = "#F6C879";
  const GRID = "#364555";
  const DARK = "#35251F";

  const W = P ? 6.75 : 12.25;

  const pt = (x, y) => [x, y, 0];
  const group = (...items) => new M.VGroup(...items.flat(Infinity));

  function text(s, size, color, x, y, maxWidth = W - 0.4, bold = false) {
    const t = T(s, size, color, bold);
    const w = t.getWidth();
    if (w > maxWidth) t.scale(maxWidth / w);
    t.moveTo(pt(x, y));
    return t;
  }

  function rect(w, h, x, y, fill, stroke = fill, opacity = 1, sw = 1, r = 0.15) {
    const q = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: r,
      color: stroke,
      strokeWidth: sw
    });

    q.setFill(fill, opacity);
    q.moveTo(pt(x, y));
    return q;
  }

  function circle(r, x, y, color, opacity = 1, stroke = color, sw = 1) {
    const q = new M.Circle({
      radius: r,
      color: stroke,
      strokeWidth: sw
    });

    q.setFill(color, opacity);
    q.moveTo(pt(x, y));
    return q;
  }

  function line(x1, y1, x2, y2, color, sw = 2) {
    return new M.Line({
      start: pt(x1, y1),
      end: pt(x2, y2),
      color,
      strokeWidth: sw
    });
  }

  function dashed(x1, y1, x2, y2, color, sw = 2) {
    return new M.DashedLine({
      start: pt(x1, y1),
      end: pt(x2, y2),
      color,
      strokeWidth: sw
    });
  }

  function polygon(vertices, color, opacity = 1, sw = 1) {
    const q = new M.Polygon({
      vertices,
      color,
      strokeWidth: sw
    });

    q.setFill(color, opacity);
    return q;
  }

  function tag(s, color, x, y, size = 23, maxWidth = W - 0.5) {
    const q = pill(s, color, size);
    if (q.getWidth() > maxWidth) q.scale(maxWidth / q.getWidth());
    q.moveTo(pt(x, y));
    return q;
  }

  function arrow(x1, y1, x2, y2, color, sw = 3, head = 0.17) {
    const angle = Math.atan2(y2 - y1, x2 - x1);

    const bx = x2 - head * Math.cos(angle);
    const by = y2 - head * Math.sin(angle);

    const nx = head * 0.55 * Math.sin(angle);
    const ny = -head * 0.55 * Math.cos(angle);

    return group(
      line(x1, y1, bx, by, color, sw),

      polygon(
        [
          pt(x2, y2),
          pt(bx + nx, by + ny),
          pt(bx - nx, by - ny)
        ],
        color, 1, 0
      )
    );
  }

  function check(x, y, k = 1, color = G) {
    return group(
      circle(
        0.27 * k, x, y,
        color, 0.12, color, 1.8
      ),

      line(
        x - 0.12 * k, y,
        x - 0.035 * k, y - 0.09 * k,
        color, 3
      ),

      line(
        x - 0.035 * k, y - 0.09 * k,
        x + 0.14 * k, y + 0.13 * k,
        color, 3
      )
    );
  }

  // Same tray styling and colours as Step 01.
  function tray(x, y, color, k = 1, rich = false) {
    const parts = [
      rect(
        1.44 * k, 0.79 * k,
        x, y - 0.075 * k,
        DARK, DARK, 0.65, 0, 0.13 * k
      ),

      rect(
        1.48 * k, 0.79 * k,
        x, y,
        color, color, 0.75, 2, 0.13 * k
      ),

      rect(
        1.27 * k, 0.59 * k,
        x, y + 0.025 * k,
        DARK, color, 0.88, 1.4, 0.09 * k
      )
    ];

    for (const dx of [-0.36, 0, 0.36]) {
      const bx = x + dx * k;

      parts.push(
        circle(
          0.176 * k, bx, y - 0.012 * k,
          "#452C23", 0.8
        ),

        circle(
          0.163 * k, bx, y + 0.028 * k,
          rich ? "#885033" : "#C88C47",
          1, "#71482F", 0.8
        ),

        circle(
          0.133 * k,
          bx - 0.018 * k,
          y + 0.061 * k,
          rich ? "#BD7952" : "#F2C477"
        ),

        line(
          bx - 0.064 * k, y + 0.092 * k,
          bx + 0.043 * k, y + 0.035 * k,
          rich ? "#E2A879" : "#FFF0B9",
          1.2
        )
      );
    }

    parts.push(
      line(
        x - 0.49 * k, y + 0.32 * k,
        x + 0.49 * k, y + 0.32 * k,
        "#FFFFFF", 0.8
      )
    );

    return group(parts);
  }

  // ------------------------------------------------------------
  // Scene ownership and transitions
  // ------------------------------------------------------------

  let active = [];

  async function enter(...items) {
    const q = items.flat().filter(Boolean);
    if (!q.length) return;

    await play(...q.map(m =>
      new M.FadeIn(m, { runTime: 0.42 })
    ));

    active.push(...q);
  }

  async function remove(...items) {
    const q = items.flat().filter(m => active.includes(m));
    if (!q.length) return;

    await play(...q.map(m =>
      new M.FadeOut(m, { runTime: 0.32 })
    ));

    active = active.filter(m => !q.includes(m));
  }

  async function clear() {
    if (!active.length) return;

    const old = active;
    active = [];

    await play(...old.map(m =>
      new M.FadeOut(m, { runTime: 0.38 })
    ));
  }

  async function replace(...items) {
    await clear();
    await enter(...items);
  }

  // ------------------------------------------------------------
  // Exact bakery graph
  //
  // x <= 4
  // y <= 3
  // x + y <= 5
  // x, y >= 0
  //
  // Feasible vertices:
  // (0,0), (4,0), (4,1), (2,3), (0,3)
  // ------------------------------------------------------------

  const OX = P ? -2.90 : -5.82;
  const OY = P ? 0.16 : -2.12;

  const SX = P ? 1.06 : 1.13;
  const SY = P ? 1.02 : 0.99;

  const XMAX = 5.25;
  const YMAX = 4.18;

  const gp = (x, y) =>
    pt(OX + x * SX, OY + y * SY);

  function gl(x1, y1, x2, y2, color, sw = 2) {
    const a = gp(x1, y1);
    const b = gp(x2, y2);

    return line(a[0], a[1], b[0], b[1], color, sw);
  }

  function gt(s, x, y, color, size = 19, width = 1.4, bold = true) {
    const p = gp(x, y);
    return text(s, size, color, p[0], p[1], width, bold);
  }

  const feasibleVertices = [
    [0, 0],
    [4, 0],
    [4, 1],
    [2, 3],
    [0, 3]
  ];

  const feasible = polygon(
    feasibleVertices.map(([x, y]) => gp(x, y)),
    MINT, 0.19, 1.5
  );

  const gridLines = [];

  for (let x = 1; x <= 5; x++) {
    gridLines.push(gl(x, 0, x, YMAX, GRID, 0.9));
  }

  for (let y = 1; y <= 4; y++) {
    gridLines.push(gl(0, y, XMAX, y, GRID, 0.9));
  }

  const grid = group(gridLines);

  // Axes: x is cyan; y is pink.
  const xAxis = arrow(
    OX, OY,
    gp(XMAX + 0.12, 0)[0], OY,
    X, 2.7, 0.15
  );

  const yAxis = arrow(
    OX, OY,
    OX, gp(0, YMAX + 0.10)[1],
    Y, 2.7, 0.15
  );

  const tickParts = [
    text(
      "0", 17, MUT,
      OX - 0.20, OY - 0.24,
      0.35, true
    )
  ];

  for (let x = 1; x <= 5; x++) {
    const p = gp(x, 0);

    tickParts.push(
      line(p[0], OY - 0.055, p[0], OY + 0.055, X, 1.8),

      text(
        String(x), 18, X,
        p[0], OY - 0.26,
        0.36, true
      )
    );
  }

  for (let y = 1; y <= 4; y++) {
    const p = gp(0, y);

    tickParts.push(
      line(OX - 0.055, p[1], OX + 0.055, p[1], Y, 1.8),

      text(
        String(y), 18, Y,
        OX - 0.25, p[1],
        0.36, true
      )
    );
  }

  const ticks = group(tickParts);

  const xLabel = text(
    "x — Standard trays",
    P ? 24 : 23, X,
    gp(2.60, 0)[0], OY - 0.70,
    P ? 5.6 : 5.9, true
  );

  const yLabel = text(
    "y — Rich trays",
    P ? 24 : 23, Y,
    gp(1.15, YMAX)[0],
    gp(0, YMAX)[1] + 0.48,
    P ? 3.4 : 3.8, true
  );

  const axes = group(xAxis, yAxis, ticks, xLabel, yLabel);

  // Resource boundaries, clipped to the visible plotting area.
  const standardBoundary = gl(4, 0, 4, YMAX, X, 3.1);

  const richBoundary = gl(0, 3, XMAX, 3, Y, 3.1);

  const mixerBoundary = gl(
    5 - YMAX, YMAX,
    5, 0,
    V, 3.2
  );

  const boundaryLabels = group(
    gt("x ≤ 4", 4.61, 3.75, X, 21, 1.17),

    gt("y ≤ 3", 0.73, 3.30, Y, 21, 1.20),

    gt("x + y ≤ 5", 2.06, 4.04, V, 21, 1.88)
  );

  const boundaries = group(
    standardBoundary,
    richBoundary,
    mixerBoundary,
    boundaryLabels
  );

  function corner(x, y, lx, ly) {
    const p = gp(x, y);

    const halo = new M.Dot({
      point: p,
      radius: 0.135,
      color: MINT
    });

    halo.setFill(MINT, 0.14);

    const d = new M.Dot({
      point: p,
      radius: 0.052,
      color: MINT
    });

    return group(
      halo,
      d,
      gt(`(${x},${y})`, lx, ly, MINT, 17, 0.96)
    );
  }

  const corners = group(
    corner(0, 0, 0.43, 0.30),
    corner(4, 0, 3.53, 0.30),
    corner(4, 1, 4.65, 1.14),
    corner(2, 3, 2.23, 2.70),
    corner(0, 3, 0.47, 2.66)
  );

  // Objective: 3x + 2y = z.
  // Intersect the objective with the visible plotting rectangle.
  function objectiveLine(z) {
    const points = [];

    function push(x, y) {
      if (
        x >= -1e-8 && x <= XMAX + 1e-8 &&
        y >= -1e-8 && y <= YMAX + 1e-8 &&
        !points.some(([a, b]) =>
          Math.abs(a - x) < 1e-6 &&
          Math.abs(b - y) < 1e-6
        )
      ) {
        points.push([x, y]);
      }
    }

    push(0, z / 2);
    push(XMAX, (z - 3 * XMAX) / 2);
    push(z / 3, 0);
    push((z - 2 * YMAX) / 3, YMAX);

    const a = gp(points[0][0], points[0][1]);
    const b = gp(points[1][0], points[1][1]);

    return dashed(a[0], a[1], b[0], b[1], GOLD, 2.3);
  }

  const obj = objectiveLine(10);

  // A short arrow in the direction of the objective gradient (3,2).
  const ia = gp(3.08, 3.23);
  const ib = gp(3.68, 3.63);

  const improvement = group(
    arrow(
      ia[0], ia[1], ib[0], ib[1],
      GOLD, 2.6, 0.15
    ),

    gt("More profit", 3.28, 2.90, GOLD, 17, 1.40)
  );

  function planDot(x, y, color, selected = false) {
    const p = gp(x, y);

    const halo = new M.Dot({
      point: p,
      radius: selected ? 0.24 : 0.18,
      color
    });

    halo.setFill(color, selected ? 0.19 : 0.10);

    const ring = new M.Circle({
      radius: selected ? 0.13 : 0.105,
      color,
      strokeWidth: 2
    });

    ring.setFill(color, 0.10);
    ring.moveTo(p);

    const dot = new M.Dot({
      point: p,
      radius: selected ? 0.079 : 0.071,
      color
    });

    return group(halo, ring, dot);
  }

  const movingPoint = planDot(2, 2, MUT);

  const originalCoordinate = gt(
    "(2,2)", 1.43, 1.71,
    INK, 18, 1.05
  );

  // ------------------------------------------------------------
  // Synchronized production / calculation panel
  // ------------------------------------------------------------

  const BX = P ? 0 : 3.69;
  const BY = P ? -3.10 : -0.01;
  const BW = P ? 6.52 : 5.18;
  const BH = P ? 3.88 : 4.65;

  const HEAD_Y = BY + (P ? 1.47 : 1.77);
  const TRAY_Y = BY + (P ? 0.74 : 0.99);
  const INFO_Y = BY - 0.48;

  function planPanel(x, y) {
    const parts = [
      rect(
        BW, BH, BX, BY,
        CARD, "#647789", 0.97, 1.6, 0.22
      ),

      text(
        `Production plan (${x},${y})`,
        P ? 26 : 25,
        INK, BX, HEAD_Y,
        BW - 0.42, true
      )
    ];

    const n = x + y;
    const k = P ? 0.67 : 0.57;
    const spacing = P ? 1.13 : 0.91;

    for (let j = 0; j < n; j++) {
      const rich = j >= x;

      parts.push(
        tray(
          BX + (j - (n - 1) / 2) * spacing,
          TRAY_Y,
          rich ? Y : X,
          k,
          rich
        )
      );
    }

    parts.push(
      text(
        `${x} standard`,
        20, X,
        BX - BW * 0.23,
        TRAY_Y - 0.52,
        BW * 0.40, true
      ),

      text(
        `${y} rich`,
        20, Y,
        BX + BW * 0.23,
        TRAY_Y - 0.52,
        BW * 0.40, true
      ),

      line(
        BX - BW / 2 + 0.25,
        BY + 0.04,
        BX + BW / 2 - 0.25,
        BY + 0.04,
        MUT, 1
      )
    );

    return group(parts);
  }

  function infoCard(title, formula, color, note = "") {
    return group(
      text(
        title, 21, MUT,
        BX, INFO_Y + 0.20,
        BW - 0.42
      ),

      text(
        formula, P ? 36 : 34,
        color,
        BX, INFO_Y - 0.34,
        BW - 0.48, true
      ),

      note
        ? text(
            note, 20, color,
            BX, INFO_Y - 0.96,
            BW - 0.48, true
          )
        : null
    .filter(Boolean));
  }

  // Dedicated helpers avoid creating or reparenting a VGroup
  // containing objects which are already displayed.

  let panel = planPanel(2, 2);

  let info = group(
    text(
      "Original plan",
      21, MUT, BX, INFO_Y + 0.20,
      BW - 0.42
    ),

    text(
      "10 coins",
      37, INK, BX, INFO_Y - 0.34,
      BW - 0.48, true
    ),

    text(
      "3x + 2y = 10",
      20, GOLD, BX, INFO_Y - 0.96,
      BW - 0.48, true
    )
  );

  async function updateInfo(next) {
    await remove(info);
    info = next;
    await enter(info);
  }

  function calculation(title, formula, color, note = "") {
    const parts = [
      text(
        title, 21, MUT,
        BX, INFO_Y + 0.20,
        BW - 0.42
      ),

      text(
        formula, P ? 36 : 34, color,
        BX, INFO_Y - 0.34,
        BW - 0.48, true
      )
    ];

    if (note) {
      parts.push(
        text(
          note, 20, color,
          BX, INFO_Y - 0.96,
          BW - 0.48, true
        )
      );
    }

    return group(parts);
  }

  // Draw the graph, boundaries, feasible region and original plan.
  await until(S(0));

  await play(
    new M.LaggedStart(
      [
        new M.FadeIn(grid),
        new M.FadeIn(feasible),
        new M.FadeIn(axes),
        new M.FadeIn(boundaries),
        new M.FadeIn(corners),
        new M.FadeIn(obj),
        new M.FadeIn(improvement),
        new M.FadeIn(movingPoint),
        new M.FadeIn(originalCoordinate),
        new M.FadeIn(panel),
        new M.FadeIn(info)
      ],
      { lagRatio: 0.07, runTime: 1.65 }
    )
  );

  active.push(
    grid, feasible, axes, boundaries, corners,
    obj, improvement, movingPoint, originalCoordinate,
    panel, info
  );

  // Establish horizontal standard trays and vertical rich trays.
  await until(S(1));

  await play(
    new M.Indicate(xLabel, { color: X }),
    new M.Indicate(yLabel, { color: Y })
  );

  // Move from (2,2) to (4,1), including the objective line.
  await until(S(3));
  await play(new M.Indicate(standardBoundary, { color: X, runTime: 0.48 }),
    new M.Indicate(richBoundary, { color: Y, runTime: 0.48 }));
  await until(S(4));
  await play(new M.Indicate(mixerBoundary, { color: V, runTime: 0.48 }));

  await until(S(8));

  await remove(panel, info, originalCoordinate);

  const ghost = planDot(2, 2, MUT);
  const ghostLabel = gt("(2,2)", 1.43, 1.71, MUT, 17, 1.05);

  await play(
    new M.FadeIn(ghost, { runTime: 0.40 }),
    new M.FadeIn(ghostLabel, { runTime: 0.40 }),

    new M.Transform(
      movingPoint,
      planDot(4, 1, GOLD, true),
      { runTime: 1.15 }
    ),

    new M.Transform(
      obj,
      objectiveLine(14),
      { runTime: 1.15 }
    )
  );

  active.push(ghost, ghostLabel);

  panel = planPanel(4, 1);

  info = calculation(
    "New production plan",
    "(4,1)",
    GOLD,
    "4 standard + 1 rich"
  );

  await enter(panel, info);

  // Check the production limits.
  await until(S(9));

  await updateInfo(
    calculation(
      "Production limits",
      "Check each limit",
      INK
    )
  );

  // Standard stock: 4 <= 4.
  await until(S(10));

  await updateInfo(
    calculation(
      "Standard-stock limit",
      "4 ≤ 4",
      X,
      "All standard stock used"
    )
  );

  await play(
    new M.Indicate(
      standardBoundary,
      { color: X, runTime: 0.55 }
    )
  );

  // Rich stock: 1 <= 3.
  await until(S(11));

  await updateInfo(
    calculation(
      "Rich-stock limit",
      "1 ≤ 3",
      Y,
      "Within available stock"
    )
  );

  await play(
    new M.Indicate(
      richBoundary,
      { color: Y, runTime: 0.55 }
    )
  );

  // The mixer is exactly full.
  await until(S(12));

  await updateInfo(
    calculation(
      "Mixer limit",
      "4 + 1 = 5",
      V,
      "Mixer exactly full"
    )
  );

  await play(
    new M.Indicate(
      mixerBoundary,
      { color: V, runTime: 0.55 }
    )
  );

  // Begin the profit calculation.
  await until(S(13));

  await updateInfo(
    group(
      text(
        "Plan (4, 1) is allowed",
        27, INK,
        BX, INFO_Y - 0.02,
        BW - 0.48, true
      ),

      check(BX, INFO_Y - 0.80, 1.05, G)
    )
  );

  // Four standard trays earn twelve coins.
  await until(S(14));
  await updateInfo(calculation("YOUR TURN", "3 × 4 + 2 × 1 = ?", GOLD, "Profit from plan (4, 1)"));
  await until(E(15));
  await until(S(16));

  await updateInfo(
    calculation(
      "Standard-tray profit",
      "4 × 3 = 12",
      X,
      "12 coins"
    )
  );

  // One rich tray earns two coins.
  await until(S(17));

  await updateInfo(
    group(
      text(
        "Profit by tray type",
        21, MUT,
        BX, INFO_Y + 0.20,
        BW - 0.42
      ),

      text(
        "4 × 3 = 12",
        29, X,
        BX, INFO_Y - 0.34,
        BW - 0.48, true
      ),

      text(
        "1 × 2 = 2",
        29, Y,
        BX, INFO_Y - 0.96,
        BW - 0.48, true
      )
    )
  );

  // The total profit is fourteen coins.
  await until(S(18));

  await updateInfo(
    calculation(
      "Total bakery profit",
      "12 + 2 = 14",
      GOLD,
      "14 coins"
    )
  );

  // ------------------------------------------------------------
  // Profit ceiling display
  //
  // Separate from the coordinate graph. Only the narrated
  // values 10 and 14 are displayed on this scale.
  // ------------------------------------------------------------

  const CEIL_Y = P ? 1.10 : 0.78;
  const LOW_Y = P ? -1.95 : -1.63;

  const TRACK_X = P ? -2.34 : -4.65;
  const RIGHT_X = P ? 3.00 : 5.48;
  const PLATE_X = P ? 0.83 : 1.04;

  const PLATE_W = P ? 4.28 : 6.05;
  const PLATE_H = P ? 0.92 : 0.96;

  function ceilingBase() {
    return group(
      rect(
        P ? 6.75 : 12.00,
        P ? 7.65 : 5.30,
        0, 0,
        CARD, "#697C8B", 0.96, 1.5, 0.23
      ),

      text(
        "Profit ceiling",
        31, INK,
        0, P ? 3.25 : 2.22,
        W - 0.7, true
      ),

      rect(
        RIGHT_X - TRACK_X,
        CEIL_Y - LOW_Y + 0.15,
        (RIGHT_X + TRACK_X) / 2,
        (CEIL_Y + LOW_Y) / 2 - 0.075,
        G, G, 0.065, 0, 0.06
      ),

      line(
        TRACK_X, LOW_Y - 0.45,
        TRACK_X, CEIL_Y + 0.44,
        MUT, 2.2
      ),

      dashed(
        TRACK_X, LOW_Y,
        RIGHT_X, LOW_Y,
        MUT, 1.4
      ),

      line(
        TRACK_X, CEIL_Y,
        RIGHT_X, CEIL_Y,
        GOLD, 3.8
      ),

      line(
        TRACK_X - 0.07, LOW_Y,
        TRACK_X + 0.07, LOW_Y,
        MUT, 2.1
      ),

      text(
        "10", 20, MUT,
        TRACK_X - 0.35, LOW_Y,
        0.53, true
      ),

      text(
        "14", 23, GOLD,
        TRACK_X - 0.35, CEIL_Y,
        0.53, true
      )
    );
  }

  function profitMarker(y, color) {
    return group(
      circle(0.23, TRACK_X, y, color, 0.13, color, 0.8),
      circle(0.115, TRACK_X, y, color, 1, color, 2)
    );
  }

  const buyerY = CEIL_Y + 0.69;
  const matchY = CEIL_Y - 0.69;

  function plateBody(label, y, color) {
    return group(
      rect(
        PLATE_W, PLATE_H,
        PLATE_X, y,
        CARD, color, 0.99, 2, 0.16
      ),

      text(
        label, P ? 21 : 25,
        color,
        PLATE_X - PLATE_W * 0.22,
        y,
        PLATE_W * 0.48,
        true
      )
    );
  }

  function plateAmount(amount, y, color) {
    return text(
      `${amount} coins`,
      P ? 23 : 28,
      color,
      PLATE_X + PLATE_W * 0.25,
      y,
      PLATE_W * 0.40,
      true
    );
  }

  function buyerPlate() {
    return group(
      plateBody("Buyer bid", buyerY, GOLD),
      plateAmount(14, buyerY, GOLD)
    );
  }

  // Show profit rising from ten to the fourteen-coin bid.
  await until(S(19));

  const bakeryPlate = plateBody("Bakery profit", LOW_Y, G);
  const amount10 = plateAmount(10, LOW_Y, G);
  const profitPoint = profitMarker(LOW_Y, G);

  await replace(
    ceilingBase(),
    buyerPlate(),
    bakeryPlate,
    amount10,
    profitPoint
  );

  await play(
    new M.Transform(
      bakeryPlate,
      plateBody("Bakery profit", matchY, GOLD),
      { runTime: 1.15 }
    ),

    new M.Transform(
      profitPoint,
      profitMarker(CEIL_Y, GOLD),
      { runTime: 1.15 }
    ),

    new M.FadeOut(amount10, { runTime: 0.55 })
  );

  active = active.filter(m => m !== amount10);

  const amount14 = plateAmount(14, matchY, GOLD);

  await enter(amount14);

  // ------------------------------------------------------------
  // Why the matching bid proves optimality
  //
  // Profit <= used-resource charges <= full bid.
  // Construct this inequality visually, one relation at a time.
  // ------------------------------------------------------------

  const CHAIN_W = P ? 5.80 : 3.48;
  const CHAIN_H = P ? 1.70 : 2.12;

  const chainPos = i =>
    P
      ? pt(0, 2.20 - i * 2.65)
      : pt((i - 1) * 4.23, -0.05);

  function chainCard(i) {
    const [x, y] = chainPos(i);
    const colors = [G, V, GOLD];
    const color = colors[i];

    const headings = [
      "Plan profit",
      "Resource charges",
      "Full bid"
    ];

    const subtitles = [
      "What the trays earn",
      "Resources actually used",
      "All available resources"
    ];

    return group(
      rect(
        CHAIN_W, CHAIN_H,
        x, y,
        CARD, color, 0.97, 1.8, 0.20
      ),

      text(
        headings[i],
        P ? 29 : 26,
        color, x, y + (i === 2 ? 0.44 : 0.30),
        CHAIN_W - 0.38, true
      ),

      text(
        subtitles[i],
        P ? 21 : 19,
        INK, x, y + (i === 2 ? -0.05 : -0.32),
        CHAIN_W - 0.42
      )
    );
  }

  function inequality(i, color = INK) {
    const a = chainPos(i);
    const b = chainPos(i + 1);

    return text(
      "≤", P ? 33 : 37,
      color,
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      P ? 1.1 : 0.62,
      true
    );
  }

  // Why does the matching value prove the plan is best?
  await until(S(21));

  const proofQuestion = group(
    rect(P ? 6.65 : 10.15, P ? 7.6 : 4.65, 0, 0, CARD, GOLD, 0.95, 1.6),
    text("Why is 14 the best possible profit?", P ? 30 : 35, INK,
      0, P ? 2.33 : 1.36, P ? 6.0 : 9.5, true),
    text("Plan profit = 14 coins", P ? 31 : 34, G,
      0, P ? 0.34 : 0.16, P ? 6.0 : 9.5, true),
    text("Full bid = 14 coins", P ? 31 : 34, GOLD,
      0, P ? -0.93 : -0.83, P ? 6.0 : 9.5, true)
  );
  await replace(proofQuestion);

  await until(S(23));
  await remove(proofQuestion);
  await enter(text("Why is 14 the best possible profit?", P ? 30 : 35, INK,
    0, P ? 4.42 : 1.98, W - 0.55, true));
  await enter(chainCard(1));

  // Those charges cover the plan's earnings.
  await until(S(24));

  await enter(
    chainCard(0),
    inequality(0, G)
  );

  // The plan uses only part of the available resources.
  await until(S(25));
  await enter(chainCard(2));

  // Nonnegative prices make the full bid an upper bound.
  await until(S(26));

  const [bidX, bidY] = chainPos(2);

  await enter(
    inequality(1, GOLD),

    text(
      "14 coins", 28, GOLD,
      bidX,
      bidY - (P ? 0.53 : 0.65),
      CHAIN_W - 0.5,
      true
    ),

    tag(
      "Nonnegative resource prices",
      G,
      0, P ? -4.48 : -2.06,
      22,
      W - 0.6
    )
  );

  // Therefore every allowed plan earns at most fourteen.
  await until(S(27));

  await replace(
    group(
      rect(
        P ? 6.25 : 10.65,
        P ? 4.15 : 3.40,
        0, 0,
        CARD, GOLD, 0.97, 2, 0.25
      ),

      text(
        "Any allowed production plan",
        P ? 28 : 30,
        INK, 0, P ? 1.15 : 0.94,
        W - 0.85, true
      ),

      text(
        "Profit ≤ 14 coins",
        P ? 43 : 52,
        GOLD, 0, -0.16,
        P ? 5.65 : 9.6,
        true
      ),

      text(
        "The full bid is an upper bound",
        P ? 23 : 26,
        MUT, 0, P ? -1.30 : -1.03,
        P ? 5.5 : 9.4
      )
    )
  );

  // ------------------------------------------------------------
  // A ceiling which no allowed production plan can cross
  // ------------------------------------------------------------

  const LIMIT_Y = P ? 1.45 : 0.88;
  const LIMIT_W = P ? 6.20 : 10.70;

  function boundDisplay() {
    const bottom = P ? -2.45 : -1.90;
    const top = P ? 3.05 : 2.00;

    return group(
      rect(
        LIMIT_W + 0.40,
        top - bottom + 0.50,
        0, (top + bottom) / 2,
        CARD, "#718397", 0.96, 1.4, 0.20
      ),

      rect(
        LIMIT_W,
        LIMIT_Y - bottom,
        0, (LIMIT_Y + bottom) / 2,
        G, G, 0.10, 0, 0.07
      ),

      line(
        -LIMIT_W / 2, LIMIT_Y,
        LIMIT_W / 2, LIMIT_Y,
        GOLD, 4
      ),

      text(
        "14-coin ceiling",
        P ? 32 : 36,
        GOLD, 0, LIMIT_Y + 0.65,
        LIMIT_W - 0.45, true
      ),

      text(
        "No allowed profit above this line",
        P ? 21 : 23,
        MUT, 0, top - 0.05,
        LIMIT_W - 0.55
      ),

      text(
        "Allowed profits",
        24, G,
        0, bottom + 0.40,
        LIMIT_W - 0.6
      )
    );
  }

  // Fourteen is the ceiling.
  await until(S(29));
  await replace(boundDisplay());

  // The bakery reaches the ceiling.
  await until(S(31));

  const ceilingDot = group(
    circle(0.31, 0, LIMIT_Y, GOLD, 0.11, GOLD, 1.1),
    circle(0.17, 0, LIMIT_Y, GOLD, 0.25, GOLD, 1.5),
    circle(0.087, 0, LIMIT_Y, GOLD)
  );

  const matchingPlan = group(
    line(
      0, LIMIT_Y - 0.18,
      0, LIMIT_Y - 0.60,
      GOLD, 2
    ),

    rect(
      P ? 5.35 : 6.35,
      1.16,
      0, LIMIT_Y - 1.14,
      CARD, GOLD, 0.98, 2.1, 0.19
    ),

    text(
      "Our plan (4,1)",
      P ? 25 : 28,
      INK,
      0, LIMIT_Y - 0.90,
      P ? 4.8 : 5.8, true
    ),

    text(
      "Profit = 14 coins",
      P ? 28 : 32,
      GOLD,
      0, LIMIT_Y - 1.39,
      P ? 4.8 : 5.8, true
    )
  );

  await enter(ceilingDot, matchingPlan);

  await play(
    new M.Indicate(
      ceilingDot,
      { color: GOLD, runTime: 0.70 }
    )
  );

  // Name the best possible value: the optimum.
  await until(S(32));

  await enter(
    tag(
      "OPTIMUM = 14 COINS",
      G,
      0, P ? -3.28 : -2.55,
      P ? 28 : 29,
      W - 0.55
    )
  );

  // ------------------------------------------------------------
  // Common mistake: being below the bid is not proof of optimality
  // ------------------------------------------------------------

  // Revisit the original ten-coin plan.
  await until(S(36));

  const oldProfit = plateBody("Original plan", LOW_Y, MUT);
  const oldAmount = plateAmount(10, LOW_Y, MUT);
  const oldPoint = profitMarker(LOW_Y, MUT);

  await replace(
    ceilingBase(),
    buyerPlate(),
    oldProfit,
    oldAmount,
    oldPoint
  );

  // The bid leaves open the possibility of improvement.
  await until(S(37));

  const gapArrowX = TRACK_X + (P ? 0.34 : 0.65);

  const gapArrow = arrow(
    gapArrowX, LOW_Y + 0.23,
    gapArrowX, CEIL_Y - 0.23,
    GOLD, 2.7, 0.18
  );

  const notProved = group(
    text(
      "Below the ceiling",
      P ? 28 : 30,
      MUT,
      PLATE_X, (LOW_Y + CEIL_Y) / 2 + 0.24,
      PLATE_W - 0.35, true
    ),

    text(
      "Not a proof of optimality",
      P ? 22 : 24,
      A,
      PLATE_X, (LOW_Y + CEIL_Y) / 2 - 0.37,
      PLATE_W - 0.35, true
    )
  );

  await enter(gapArrow, notProved);

  // ------------------------------------------------------------
  // Final matching-value certificate
  // ------------------------------------------------------------

  function certificateCard(label, value, color, x, y, w, h) {
    return group(
      rect(
        w, h, x, y,
        CARD, color, 0.98, 2.2, 0.23
      ),

      text(
        label, P ? 25 : 26,
        INK, x, y + 0.60,
        w - 0.45, true
      ),

      text(
        String(value),
        P ? 58 : 65,
        color,
        x, y - 0.20,
        w - 0.8, true
      ),

      text(
        "coins",
        22, color,
        x, y - 0.94,
        w - 0.45
      )
    );
  }

  // A feasible plan meeting a feasible bid proves the optimum.
  await until(S(38));

  const certW = P ? 6.10 : 5.12;
  const certH = P ? 2.75 : 3.10;

  const profitX = P ? 0 : -3.10;
  const profitY = P ? 2.35 : 0.10;

  const bidCX = P ? 0 : 3.10;
  const bidCY = P ? -1.10 : 0.10;

  const certificate = group(
    certificateCard(
      "Maximum bakery profit",
      14, GOLD,
      profitX, profitY,
      certW, certH
    ),

    certificateCard(
      "Minimum matching bid",
      14, GOLD,
      bidCX, bidCY,
      certW, certH
    ),

    text(
      "=", P ? 37 : 47,
      GOLD,
      0, P ? 0.625 : 0.10,
      P ? 1.20 : 0.76,
      true
    )
  );

  await replace(
    certificate,

    tag(
      "OPTIMUM PROVED",
      G,
      0, P ? -3.10 : -1.98,
      28, W - 0.55
    )
  );

  // We did not have to check every production plan.
  await until(S(39));

  const conclusion = group(
    check(
      P ? -2.86 : -4.03,
      P ? -4.10 : -2.70,
      0.80, G
    ),

    text(
      "No need to check every possible plan",
      P ? 22 : 25,
      INK,
      P ? 0.31 : 0.23,
      P ? -4.10 : -2.70,
      P ? 5.65 : 7.70,
      true
    )
  );

  await enter(conclusion);

  // Leave a completely empty scene for Step 03.
  await until(Math.max(S(42), E(42) - 0.55));
  await clear();
}
