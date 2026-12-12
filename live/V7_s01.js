// STEP 01
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const teal = "#46dbc0";
  const coral = "#ff827f";
  const gold = C.amber;
  const PROT = C.violet;
  const FIB = C.green;
  const LAST = 77;

  const pt = (x, y, z = 0) => [x, y, z];
  const group = (...items) => new M.VGroup(...items);
  const line = (start, end, color, strokeWidth = 2) =>
    new M.Line({ start, end, color, strokeWidth });

  const live = new Set();

  const enter = (m, runTime = 0.48) => {
    live.add(m);
    return new M.FadeIn(m, { runTime });
  };

  const exit = (m, runTime = 0.34) => {
    live.delete(m);
    return new M.FadeOut(m, { runTime });
  };

  const slide = (m, target, runTime = 0.75) =>
    new M.Transform(m, target, { runTime });

  const pulse = (m, color = gold, scaleFactor = 1.04, runTime = 0.85) =>
    new M.Indicate(m, { color, scaleFactor, runTime });

  async function clear(runTime = 0.45) {
    const items = [...live];
    if (items.length) await play(...items.map(m => exit(m, runTime)));
  }

  function fit(m, maxWidth, maxHeight) {
    const scale = Math.min(
      1,
      maxWidth / Math.max(0.001, m.getWidth()),
      maxHeight / Math.max(0.001, m.getHeight())
    );
    if (scale < 1) m.scale(scale);
    return m;
  }

  function label(s, size, color, center, width, height = 0.45, mono = false) {
    return fit(T(s, size, color, mono, true), width, height).moveTo(center);
  }

  function tag(s, color, center, width) {
    return fit(pill(s, color, 19), width, 0.4).moveTo(center);
  }

  function rounded(w, h, center, stroke, fill, opacity = 1, radius = 0.12) {
    const m = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color: stroke,
      strokeWidth: 1.5
    });
    m.setFill(fill, opacity);
    return m.moveTo(center);
  }

  function rect(w, h, center, color, opacity = 1, strokeWidth = 0) {
    const m = new M.Rectangle({
      width: w,
      height: h,
      color,
      strokeWidth
    });
    m.setFill(color, opacity);
    return m.moveTo(center);
  }

  function circle(radius, center, color, opacity = 1, strokeWidth = 0) {
    const m = new M.Circle({ radius, color, strokeWidth });
    m.setFill(color, opacity);
    return m.moveTo(center);
  }

  function arrow(a, b, color, width = 3, head = 0.15) {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const dx = (b[0] - a[0]) / Math.max(length, 0.001) * head;
    const dy = (b[1] - a[1]) / Math.max(length, 0.001) * head;

    return group(
      line(a, b, color, width),
      line(
        b,
        pt(b[0] - dx - dy * 0.5, b[1] - dy + dx * 0.5),
        color,
        width
      ),
      line(
        b,
        pt(b[0] - dx + dy * 0.5, b[1] - dy - dx * 0.5),
        color,
        width
      )
    );
  }

  function dot(center, color, radius = 0.08) {
    return group(
      circle(radius * 2.1, center, color, 0.2),
      circle(radius, center, color, 1, 1.5)
    );
  }

  function inlineParts(parts, center, maxWidth, maxHeight, size = 30) {
    const objects = parts.map(([s, color]) =>
      fit(T(s, size, color, true, true), maxWidth, maxHeight)
    );

    const gap = 0.13;
    const naturalWidth =
      objects.reduce((sum, m) => sum + m.getWidth(), 0) +
      gap * (objects.length - 1);

    const scale = Math.min(1, maxWidth / Math.max(0.001, naturalWidth));

    if (scale < 1) objects.forEach(m => m.scale(scale));

    const spacing = gap * scale;
    const width =
      objects.reduce((sum, m) => sum + m.getWidth(), 0) +
      spacing * (objects.length - 1);

    let x = center[0] - width / 2;

    for (const m of objects) {
      const w = m.getWidth();
      m.moveTo(pt(x + w / 2, center[1]));
      x += w + spacing;
    }

    return group(...objects);
  }

  // ============================================================
  // SHARED CALCULATION PANEL
  // ============================================================

  let PAN = P
    ? { x: 0, y: 0.1, w: FW - 1.15, h: 2.14 }
    : { x: -0.3, y: 0.1, w: 4.12, h: 2.25 };

  function panel(title, rows, color = gold) {
    const frame = rounded(
      PAN.w,
      PAN.h,
      pt(PAN.x, PAN.y),
      color,
      C.card,
      0.96,
      0.18
    );

    const titleY = PAN.y + PAN.h * 0.32;
    const spacing = PAN.h < 1.9 ? 0.38 : 0.49;
    const rowY = PAN.y - PAN.h * 0.12;

    return group(
      frame,
      label(
        title,
        23,
        color,
        pt(PAN.x, titleY),
        PAN.w - 0.44,
        0.35
      ),
      ...rows.map(([s, ink = C.ink], i) =>
        label(
          s,
          rows.length === 1 ? 32 : 27,
          ink,
          pt(
            PAN.x,
            rowY + (rows.length - 1 - 2 * i) * spacing / 2
          ),
          PAN.w - 0.44,
          PAN.h < 1.9 ? 0.37 : 0.44,
          true
        )
      )
    );
  }

  let readout = null;

  async function showPanel(title, rows, color = gold, ...animations) {
    if (readout && live.has(readout)) {
      await play(exit(readout, 0.22));
    }

    readout = panel(title, rows, color);
    await play(enter(readout, 0.4), ...animations);
  }

  async function clearPanel() {
    if (readout && live.has(readout)) {
      await play(exit(readout, 0.25));
    }
    readout = null;
  }

  // ============================================================
  // BOWL PICTURE
  // Cyan = lentils, pink = oats.
  // ============================================================

  function makeBowl(bx, by, R, nx, ny, names = true) {
    const rimPts = [];

    for (let k = 0; k <= 32; k++) {
      const a = Math.PI + Math.PI * k / 32;
      rimPts.push(
        pt(
          bx + R * Math.cos(a),
          by + R * 0.82 * Math.sin(a)
        )
      );
    }

    const body = new M.Polygon({
      vertices: rimPts,
      color: "#ffffff",
      strokeWidth: 2
    });
    body.setFill("#e6ecf8", 0.96);

    const foot = rounded(
      R * 0.8,
      R * 0.09,
      pt(bx, by - R * 0.82 - R * 0.025),
      "#cfd7ea",
      "#cfd7ea",
      1,
      0.05
    );

    const rim = line(
      pt(bx - R, by),
      pt(bx + R, by),
      "#ffffff",
      3
    );

    const bowl = group(foot, body, rim);

    const total = nx + ny;
    const scoopR = R * 0.158;
    const gap = R * 0.30;
    const lentilItems = [];
    const oatItems = [];

    for (let k = 0; k < total; k++) {
      const color = k < nx ? C.cyan : C.pink;
      const offset = (k - (total - 1) / 2) * gap;
      const u = offset / Math.max(R, 0.001);

      const scoop = new M.Circle({
        radius: scoopR,
        color: "#ffffff",
        strokeWidth: 1.2
      });

      scoop.setFill(color, 0.96);
      scoop.moveTo(
        pt(
          bx + offset,
          by + R * 0.065 + R * 0.065 * (1 - u * u)
        )
      );

      if (k < nx) lentilItems.push(scoop);
      else oatItems.push(scoop);
    }

    const lentils = lentilItems.length ? group(...lentilItems) : null;
    const oats = oatItems.length ? group(...oatItems) : null;

    const nameY = by - R * 0.82 - 0.37;
    const nameWidth = R * 1.48;

    const nameGroup = names
      ? group(
          label(
            `${nx} lentil ${nx === 1 ? "scoop" : "scoops"}`,
            26,
            C.cyan,
            pt(bx - R * 0.77, nameY),
            nameWidth,
            0.36
          ),
          label(
            `${ny} oat ${ny === 1 ? "scoop" : "scoops"}`,
            26,
            C.pink,
            pt(bx + R * 0.77, nameY),
            nameWidth,
            0.36
          )
        )
      : null;

    return {
      bowl,
      lentils,
      oats,
      names: nameGroup,
      items: [bowl, lentils, oats, nameGroup].filter(Boolean)
    };
  }

  // ============================================================
  // PART A: PRESENT THE SCHOOL KITCHEN CASE
  // ============================================================

  const opening = makeBowl(
    0,
    P ? 1.45 : 0.42,
    P ? 2.28 : 2.08,
    3,
    3
  );

  const partChip = tag(
    "Linear programming · Part 2",
    gold,
    pt(0, P ? 4.32 : 2.35),
    P ? 5.7 : 5.2
  );

  const openingGoal = label(
    "Find the lowest cost",
    36,
    gold,
    pt(0, P ? -2.35 : -2.36),
    P ? 6.5 : 7.1,
    0.55
  );

  // 0: Introduce the bowl of three and three.
  await until(S(0));
  await play(...opening.items.map(m => enter(m, 0.7)));

  // 1: Part 2.
  await until(S(1));
  await play(enter(partChip));

  // 2: Our new goal is the lowest cost.
  await until(S(2));
  await play(enter(openingGoal), pulse(opening.bowl, gold, 1.025));

  const K = P
    ? {
        x: 0,
        y: 3.32,
        w: 6.72,
        h: 2.72,
        cookX: 0,
        cookY: 3.46,
        counterY: 2.48,
        jarXs: [-1.7, 1.7],
        jarY: 0.05,
        priceY: 1.35,
        jarScale: 1,
        purseX: 0,
        purseY: -1.82
      }
    : {
        x: -3.92,
        y: 0.78,
        w: 5.35,
        h: 3.66,
        cookX: -3.92,
        cookY: 1.02,
        counterY: -0.25,
        jarXs: [0.92, 4.44],
        jarY: 0.24,
        priceY: 1.99,
        jarScale: 1.16,
        purseX: -3.92,
        purseY: -1.78
      };

  const kitchenFrame = group(
    rounded(
      K.w,
      K.h,
      pt(K.x, K.y),
      C.muted,
      C.card,
      0.94,
      0.18
    ),
    label(
      "School kitchen",
      27,
      C.ink,
      pt(K.x, K.y + K.h / 2 - 0.35),
      K.w - 0.5,
      0.38
    ),
    rounded(
      0.86,
      0.8,
      pt(K.x - K.w * 0.31, K.y + K.h * 0.05),
      C.muted,
      "#9ecfe8",
      0.65,
      0.06
    ),
    line(
      pt(K.x - K.w * 0.31 - 0.4, K.y + K.h * 0.05),
      pt(K.x - K.w * 0.31 + 0.4, K.y + K.h * 0.05),
      "#e7f1fa",
      1.5
    ),
    line(
      pt(K.x - K.w * 0.31, K.y + K.h * 0.05 - 0.38),
      pt(K.x - K.w * 0.31, K.y + K.h * 0.05 + 0.38),
      "#e7f1fa",
      1.5
    )
  );

  function makeCook(x, y, scale = 1) {
    const q = (dx, dy) => pt(x + dx * scale, y + dy * scale);
    const skin = "#dfb28f";
    const white = "#eef3f8";

    return group(
      rounded(
        0.91 * scale,
        0.88 * scale,
        q(0, -0.43),
        white,
        white,
        1,
        0.12
      ),
      line(q(-0.38, -0.17), q(-0.69, -0.55), white, 8),
      line(q(0.38, -0.17), q(0.69, -0.55), white, 8),
      circle(0.105 * scale, q(-0.69, -0.55), skin),
      circle(0.105 * scale, q(0.69, -0.55), skin),
      rounded(
        0.58 * scale,
        0.68 * scale,
        q(0, -0.47),
        "#a8c0d2",
        "#a8c0d2",
        1,
        0.05
      ),
      circle(0.29 * scale, q(0, 0.22), skin),
      circle(0.025 * scale, q(-0.09, 0.25), "#354052"),
      circle(0.025 * scale, q(0.09, 0.25), "#354052"),
      line(q(-0.055, 0.11), q(0.055, 0.11), "#8f6354", 1.4),
      rounded(
        0.61 * scale,
        0.19 * scale,
        q(0, 0.43),
        white,
        white,
        1,
        0.04
      ),
      circle(0.19 * scale, q(-0.19, 0.57), white),
      circle(0.23 * scale, q(0, 0.65), white),
      circle(0.19 * scale, q(0.19, 0.57), white)
    );
  }

  const cook = makeCook(K.cookX, K.cookY, P ? 0.78 : 1.08);

  const counter = group(
    rounded(
      K.w - 0.34,
      0.42,
      pt(K.x, K.counterY),
      "#c5a07c",
      "#a57956",
      1,
      0.06
    ),
    rect(
      K.w - 0.48,
      0.07,
      pt(K.x, K.counterY + 0.17),
      "#ddbe99",
      1
    )
  );

  const lunchBowls = [-1, 0, 1].map(k =>
    makeBowl(
      K.x + k * 1.13,
      K.counterY + 0.35,
      0.43,
      0,
      0,
      false
    ).bowl
  );

  const lunchLabel = label(
    "One bowl per child",
    24,
    C.ink,
    pt(K.x, K.counterY - 0.45),
    K.w - 0.55,
    0.34
  );

  // 3: Let us meet our case.
  await until(S(3));
  await clear();
  await play(enter(kitchenFrame, 0.65));

  // 4: School kitchen, cook and children's bowls.
  await until(S(4));
  await play(enter(cook, 0.6), enter(counter, 0.6));
  await play(
    ...lunchBowls.map(m => enter(m, 0.38)),
    enter(lunchLabel)
  );

  function makeJar(x, y, color, name, scale) {
    const w = 1.5 * scale;
    const h = 1.68 * scale;

    const body = rounded(
      w,
      h,
      pt(x, y),
      "#d8e3ef",
      "#bfd1df",
      0.2,
      0.12
    );

    const contents = rounded(
      w - 0.18,
      h * 0.62,
      pt(x, y - h * 0.16),
      color,
      color,
      0.24,
      0.08
    );

    const grains = [];

    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 4; col++) {
        grains.push(
          circle(
            0.105 * scale,
            pt(
              x + (col - 1.5) * 0.27 * scale +
                (row % 2 ? 0.05 * scale : 0),
              y - 0.48 * scale + row * 0.25 * scale
            ),
            color,
            0.92
          )
        );
      }
    }

    const lid = rounded(
      w + 0.08,
      0.17 * scale,
      pt(x, y + h / 2 + 0.045),
      "#e2e9f1",
      "#aebdce",
      1,
      0.045
    );

    const jarName = label(
      name,
      28,
      color,
      pt(x, y - h / 2 - 0.3),
      w + 0.5,
      0.37
    );

    const scoopCup = circle(
      0.2 * scale,
      pt(x + w * 0.67, y - h * 0.32),
      color,
      0.9,
      1.4
    );

    const scoopHandle = line(
      pt(x + w * 0.78, y - h * 0.24),
      pt(x + w * 0.98, y + h * 0.09),
      "#dbe4ef",
      5
    );

    return group(
      body,
      contents,
      ...grains,
      lid,
      scoopHandle,
      scoopCup,
      jarName
    );
  }

  const lentilJar = makeJar(
    K.jarXs[0],
    K.jarY,
    C.cyan,
    "Lentils",
    K.jarScale
  );

  const oatJar = makeJar(
    K.jarXs[1],
    K.jarY,
    C.pink,
    "Oats",
    K.jarScale
  );

  // 5: The two foods.
  await until(S(5));
  await play(enter(lentilJar, 0.55));
  await play(enter(oatJar, 0.55));

  PAN = P
    ? { x: 0, y: -3.78, w: FW - 1.25, h: 2.04 }
    : { x: 2.67, y: -1.98, w: 6.12, h: 1.36 };

  // 6: What must the cook decide?
  await until(S(6));
  await showPanel(
    "Our decision",
    [
      ["Lentil scoops  ?", C.cyan],
      ["Oat scoops     ?", C.pink]
    ],
    gold
  );

  function priceTag(x, y, value, foodColor) {
    const w = P ? 2.7 : 2.82;
    const h = 0.72;

    const frame = rounded(
      w,
      h,
      pt(x, y),
      gold,
      C.card,
      0.97,
      0.1
    );

    const string = line(
      pt(x, y - h / 2),
      pt(x, y - h / 2 - 0.15),
      gold,
      1.7
    );

    return group(
      frame,
      string,
      label(
        value,
        27,
        foodColor,
        pt(x, y),
        w - 0.23,
        0.37,
        true
      )
    );
  }

  const lentilPriceBlank = priceTag(
    K.jarXs[0], K.priceY, "Per scoop", gold
  );

  const oatPriceBlank = priceTag(
    K.jarXs[1], K.priceY, "Per scoop", gold
  );

  const lentilPrice = priceTag(
    K.jarXs[0], K.priceY, "3 coins", C.cyan
  );

  const oatPrice = priceTag(
    K.jarXs[1], K.priceY, "2 coins", C.pink
  );

  // 7: Look at the price tags.
  await until(S(7));
  await play(enter(lentilPriceBlank), enter(oatPriceBlank));

  // 8: Lentils cost 3 coins; oats cost 2 coins.
  await until(S(8));
  await play(
    exit(lentilPriceBlank, 0.2),
    enter(lentilPrice, 0.42)
  );
  await play(
    exit(oatPriceBlank, 0.2),
    enter(oatPrice, 0.42)
  );

  // 9: Oats are cheaper by one coin.
  await until(S(9));
  await showPanel(
    "Compare the prices",
    [["Oats: 1 coin less per scoop", C.pink]],
    gold,
    pulse(oatPrice, gold, 1.045)
  );

  const purse = group(
    rounded(
      1.28,
      0.7,
      pt(K.purseX, K.purseY),
      gold,
      "#997044",
      1,
      0.16
    ),
    rounded(
      1.03,
      0.27,
      pt(K.purseX, K.purseY + 0.22),
      gold,
      "#bd9259",
      1,
      0.07
    ),
    circle(
      0.095,
      pt(K.purseX, K.purseY + 0.04),
      gold,
      1
    ),
    circle(
      0.19,
      pt(K.purseX + 0.77, K.purseY - 0.12),
      gold,
      0.96,
      1.4
    ),
    circle(
      0.19,
      pt(K.purseX + 0.99, K.purseY - 0.18),
      gold,
      0.96,
      1.4
    )
  );

  // 10: The cook pays for every scoop.
  await until(S(10));
  await showPanel(
    "The cook's goal",
    [["Lowest total cost", gold]],
    gold,
    enter(purse)
  );

  // ============================================================
  // PART B: THE BOWL AND ITS FOOD RULES
  // ============================================================

  const bx = P ? 0 : -4.62;
  const by = P ? 3.62 : 0.64;
  const R = P ? 1.66 : 1.51;

  const mainBowl = makeBowl(bx, by, R, 3, 3);
  const smallBowl = makeBowl(bx, by, R, 0, 1);
  const trialBowl = makeBowl(bx, by, R, 1, 3);

  // 11: A cheap but nearly empty bowl.
  await until(S(11));
  await clear();
  readout = null;

  PAN = P
    ? { x: 0, y: 0.1, w: FW - 1.15, h: 2.14 }
    : { x: -0.3, y: 0.1, w: 4.12, h: 2.25 };

  await play(...smallBowl.items.map(m => enter(m, 0.5)));
  await showPanel(
    "Very little food",
    [
      ["Low cost", gold],
      ["Enough nutrition?", coral]
    ],
    coral
  );

  // 12: Every bowl must follow two food rules.
  await until(S(12));
  await play(...smallBowl.items.map(m => exit(m, 0.3)));
  await play(...mainBowl.items.map(m => enter(m, 0.45)));
  await showPanel(
    "Two food rules",
    [
      ["Protein", PROT],
      ["Fibre", FIB]
    ],
    gold
  );

  // 13: Find allowed bowls before comparing costs.
  await until(S(13));
  await showPanel(
    "Our plan",
    [
      ["Find allowed bowls", teal],
      ["Then compare costs", gold]
    ],
    gold
  );

  // 14: Introduce the idea of an area with no end.
  await until(S(14));
  await showPanel(
    "Something new",
    [["An area with no end", teal]],
    teal
  );

  // 15: Start with the food rules.
  await until(S(15));
  await showPanel(
    "Food rules",
    [["Does this bowl pass?", gold]],
    gold,
    pulse(mainBowl.bowl, gold, 1.04)
  );

  const meterX = P ? [-1.48, 1.48] : [3.57, 5.51];
  const base = P ? -4.92 : -1.75;
  const u = P ? 0.34 : 0.36;
  const mw = P ? 1.08 : 0.94;

  function meter(k, name, color) {
    const x = meterX[k];

    const frame = rounded(
      mw,
      10 * u,
      pt(x, base + 5 * u, -0.01),
      C.muted,
      C.card,
      0.72,
      0.1
    );

    const target = line(
      pt(x - mw / 2 - 0.13, base + 6 * u, 0.03),
      pt(x + mw / 2 + 0.13, base + 6 * u, 0.03),
      FIB,
      3.5
    );

    const six = label(
      "6",
      23,
      FIB,
      pt(x - mw / 2 - 0.31, base + 6 * u, 0.03),
      0.3,
      0.32,
      true
    );

    const nm = label(
      name,
      25,
      color,
      pt(x, base - 0.34),
      1.75,
      0.37
    );

    return { frame, target, six, nm };
  }

  const mP = meter(0, "Protein", PROT);
  const mF = meter(1, "Fibre", FIB);

  function seg(k, from, to, color) {
    const r = new M.Rectangle({
      width: mw - 0.16,
      height: Math.max(0.02, (to - from) * u),
      color,
      strokeWidth: 0
    });

    r.setFill(color, 0.85);

    return r.moveTo(
      pt(meterX[k], base + (from + to) / 2 * u, 0.005)
    );
  }

  function valueLabel(k, v, color) {
    return label(
      String(v),
      27,
      color,
      pt(meterX[k], base + v * u + 0.21, 0.04),
      0.65,
      0.34,
      true
    );
  }

  // 16: Introduce protein and fibre meters.
  await until(S(16));
  await showPanel(
    "Two nutrient meters",
    [
      ["Protein", PROT],
      ["Fibre", FIB]
    ],
    gold,
    enter(mP.frame),
    enter(mF.frame),
    enter(mP.nm),
    enter(mF.nm)
  );

  // 17: Green target lines at six units.
  await until(S(17));
  await play(
    enter(mP.target),
    enter(mP.six),
    enter(mF.target),
    enter(mF.six)
  );
  await play(
    pulse(mP.target, FIB, 1),
    pulse(mF.target, FIB, 1)
  );

  // 18: Both nutrients must reach at least six.
  await until(S(18));
  await showPanel(
    "At least",
    [
      ["6 protein units", PROT],
      ["6 fibre units", FIB]
    ],
    gold,
    pulse(mP.target, FIB, 1),
    pulse(mF.target, FIB, 1)
  );

  // 19: Explain at least.
  await until(S(19));
  await showPanel(
    "At least 6",
    [
      ["6 or more", FIB],
      ["7, 9, 12 ... also pass", C.ink]
    ],
    FIB
  );

  function foodCard(name, color, y, protein, fibre) {
    const w = PAN.w;
    const h = 1.06;

    const items = [
      rounded(
        w,
        h,
        pt(PAN.x, y),
        color,
        C.card,
        0.97,
        0.12
      ),
      label(
        name,
        25,
        color,
        pt(PAN.x, y + 0.24),
        w - 0.38,
        0.31
      )
    ];

    if (protein === null) {
      items.push(
        label(
          "Per scoop",
          22,
          C.muted,
          pt(PAN.x, y - 0.2),
          w - 0.38,
          0.3
        )
      );
    } else {
      items.push(
        label(
          `${protein} protein`,
          25,
          PROT,
          pt(PAN.x - w * 0.24, y - 0.2),
          w * 0.44,
          0.33,
          true
        ),
        label(
          `${fibre} fibre`,
          25,
          FIB,
          pt(PAN.x + w * 0.24, y - 0.2),
          w * 0.44,
          0.33,
          true
        )
      );
    }

    return group(...items);
  }

  const cardY1 = PAN.y + 0.59;
  const cardY2 = PAN.y - 0.59;

  const lentilCardBlank = foodCard(
    "1 lentil scoop", C.cyan, cardY1, null, null
  );

  const oatCardBlank = foodCard(
    "1 oat scoop", C.pink, cardY2, null, null
  );

  const lentilCard = foodCard(
    "1 lentil scoop", C.cyan, cardY1, 2, 1
  );

  const oatCard = foodCard(
    "1 oat scoop", C.pink, cardY2, 1, 2
  );

  // 20: Introduce the two food cards.
  await until(S(20));
  await clearPanel();
  await play(enter(lentilCardBlank), enter(oatCardBlank));

  // 21: Lentils give two protein and one fibre.
  await until(S(21));
  await play(
    exit(lentilCardBlank, 0.22),
    enter(lentilCard),
    pulse(mainBowl.lentils, C.cyan, 1.07)
  );

  // 22: Oats give one protein and two fibre.
  await until(S(22));
  await play(
    exit(oatCardBlank, 0.22),
    enter(oatCard),
    pulse(mainBowl.oats, C.pink, 1.07)
  );

  // 23: Lentils are stronger in protein; oats in fibre.
  await until(S(23));
  await play(pulse(lentilCard, PROT, 1.025));
  await play(pulse(oatCard, FIB, 1.025));

  // 24: Does the bowl of three and three pass both rules?
  await until(S(24));
  await play(exit(lentilCard), exit(oatCard));
  await showPanel(
    "Check our bowl",
    [
      ["3 lentil + 3 oat scoops", gold],
      ["Pass both rules?", teal]
    ],
    gold,
    pulse(mainBowl.names, gold, 1.025)
  );

  // ============================================================
  // PART C: CHECK PROTEIN STEP BY STEP
  // ============================================================

  // 25: Check protein first.
  await until(S(25));
  await showPanel(
    "Check protein",
    [["Target: 6 or more", PROT]],
    PROT,
    pulse(mP.frame, PROT, 1.035)
  );

  // 26: Three lentil scoops, two protein each.
  await until(S(26));
  await showPanel(
    "Protein from lentils",
    [["3 scoops × 2", C.cyan]],
    PROT,
    pulse(mainBowl.lentils, C.cyan, 1.075)
  );

  const pA = seg(0, 0, 0, C.cyan);
  const pB = seg(0, 6, 6, C.pink);
  const pVal = valueLabel(0, 6, C.cyan);

  // 27: Three times two equals six.
  await until(S(27));
  await showPanel(
    "Protein from lentils",
    [["3 × 2 = 6", C.cyan]],
    PROT,
    enter(pA, 0.18)
  );
  await play(
    slide(pA, seg(0, 0, 6, C.cyan), 0.85),
    enter(pVal, 0.5)
  );

  // 28: Three oat scoops, one protein each.
  await until(S(28));
  await showPanel(
    "Protein from oats",
    [
      ["3 × 2 = 6", C.cyan],
      ["3 scoops × 1", C.pink]
    ],
    PROT,
    pulse(mainBowl.oats, C.pink, 1.075)
  );

  // 29: Three times one equals three.
  await until(S(29));
  await showPanel(
    "Protein from both foods",
    [
      ["3 × 2 = 6", C.cyan],
      ["3 × 1 = 3", C.pink]
    ],
    PROT,
    enter(pB, 0.18)
  );
  await play(
    slide(pB, seg(0, 6, 9, C.pink), 0.82),
    slide(pVal, valueLabel(0, 9, PROT), 0.82)
  );

  // 30: Six plus three equals nine.
  await until(S(30));
  await showPanel(
    "Total protein",
    [["6 + 3 = 9", PROT]],
    PROT
  );

  // 31: Nine is above the target line.
  await until(S(31));
  await play(
    pulse(pVal, PROT, 1.15),
    pulse(mP.target, FIB, 1)
  );

  // 32: The protein rule passes.
  await until(S(32));
  await showPanel(
    "Protein passes",
    [["9 ≥ 6", FIB]],
    FIB,
    pulse(mP.frame, FIB, 1.035)
  );

  // ============================================================
  // PART D: CHECK FIBRE STEP BY STEP
  // ============================================================

  // 33: Now check fibre.
  await until(S(33));
  await showPanel(
    "Check fibre",
    [["Target: 6 or more", FIB]],
    FIB,
    pulse(mF.frame, FIB, 1.035)
  );

  const fA = seg(1, 0, 0, C.cyan);
  const fB = seg(1, 3, 3, C.pink);
  const fVal = valueLabel(1, 3, C.cyan);

  // 34: Three lentil scoops give three fibre units.
  await until(S(34));
  await showPanel(
    "Fibre from lentils",
    [["3 × 1 = 3", C.cyan]],
    FIB,
    enter(fA, 0.18),
    pulse(mainBowl.lentils, C.cyan, 1.065)
  );
  await play(
    slide(fA, seg(1, 0, 3, C.cyan), 0.8),
    enter(fVal, 0.45)
  );

  // 35: Three oat scoops give six fibre units.
  await until(S(35));
  await showPanel(
    "Fibre from both foods",
    [
      ["3 × 1 = 3", C.cyan],
      ["3 × 2 = 6", C.pink]
    ],
    FIB,
    enter(fB, 0.18),
    pulse(mainBowl.oats, C.pink, 1.065)
  );
  await play(
    slide(fB, seg(1, 3, 9, C.pink), 0.82),
    slide(fVal, valueLabel(1, 9, FIB), 0.82)
  );

  // 36: Three plus six equals nine, above six.
  await until(S(36));
  await showPanel(
    "Total fibre",
    [
      ["3 + 6 = 9", FIB],
      ["9 ≥ 6", FIB]
    ],
    FIB,
    pulse(mF.target, FIB, 1)
  );

  // 37: Both rules pass.
  await until(S(37));
  await showPanel(
    "Allowed bowl",
    [
      ["Protein: 9 ≥ 6", FIB],
      ["Fibre:   9 ≥ 6", FIB]
    ],
    FIB,
    pulse(mP.frame, FIB, 1.035),
    pulse(mF.frame, FIB, 1.035)
  );

  // ============================================================
  // PART E: YOUR TURN — ONE LENTIL AND THREE OATS
  // ============================================================

  // 38: Present the new bowl without revealing the answer.
  await until(S(38));
  await play(
    ...mainBowl.items.map(m => exit(m, 0.32)),
    exit(pA),
    exit(pB),
    exit(pVal),
    exit(fA),
    exit(fB),
    exit(fVal)
  );

  await play(...trialBowl.items.map(m => enter(m, 0.46)));

  await showPanel(
    "Your turn",
    [
      ["1 lentil + 3 oat scoops", gold],
      ["Protein = ?", PROT]
    ],
    gold
  );

  function makeTurnCard() {
    const x = PAN.x;
    const y = PAN.y;
    const w = PAN.w;
    const h = 2.46;

    const frame = rounded(
      w,
      h,
      pt(x, y),
      gold,
      C.card,
      0.99,
      0.18
    );

    const card = group(
      frame,
      label(
        "YOUR TURN",
        30,
        gold,
        pt(x, y + 0.91),
        w - 0.45,
        0.39
      ),
      inlineParts(
        [
          ["1 lentil", C.cyan],
          ["+", C.ink],
          ["3 oats", C.pink]
        ],
        pt(x, y + 0.42),
        w - 0.42,
        0.41,
        30
      ),
      label(
        "Protein = ?",
        32,
        PROT,
        pt(x, y - 0.02),
        w - 0.45,
        0.41,
        true
      ),
      label(
        "Think",
        18,
        C.muted,
        pt(x, y - 0.69),
        0.72,
        0.24
      )
    );

    const dots = [];
    const radius = 0.4;
    const centerY = y - 0.69;
    const N = 12;

    for (let k = 0; k < N; k++) {
      const a = Math.PI / 2 - 2 * Math.PI * k / N;

      dots.push(
        circle(
          0.048,
          pt(x + radius * Math.cos(a), centerY + radius * Math.sin(a)),
          gold,
          0.95
        )
      );
    }

    return { card, dots };
  }

  const turn = makeTurnCard();

  // 39: Seven seconds of silence; countdown ring empties.
  await until(S(39));
  await clearPanel();

  await play(
    enter(turn.card, 0.25),
    ...turn.dots.map(m => enter(m, 0.25))
  );

  const turnDuration = Math.max(0.1, E(39) - S(39));
  const dotFade = Math.min(0.18, turnDuration / 24);

  for (let k = 0; k < turn.dots.length; k++) {
    const fraction = (k + 1) / turn.dots.length;
    await until(
      S(39) + turnDuration * fraction - dotFade
    );
    await play(exit(turn.dots[k], dotFade));
  }

  const trialPA = seg(0, 0, 0, C.cyan);
  const trialPB = seg(0, 2, 2, C.pink);
  const trialPVal = valueLabel(0, 2, C.cyan);

  // 40: Reveal the first part of the answer.
  await until(S(40));
  await play(exit(turn.card, 0.28));

  await showPanel(
    "Protein from lentils",
    [["1 × 2 = 2", C.cyan]],
    PROT,
    enter(trialPA, 0.18),
    pulse(trialBowl.lentils, C.cyan, 1.07)
  );

  await play(
    slide(trialPA, seg(0, 0, 2, C.cyan), 0.75),
    enter(trialPVal, 0.45)
  );

  // 41: Three oats give three protein units.
  await until(S(41));
  await showPanel(
    "Protein from both foods",
    [
      ["1 × 2 = 2", C.cyan],
      ["3 × 1 = 3", C.pink]
    ],
    PROT,
    enter(trialPB, 0.18),
    pulse(trialBowl.oats, C.pink, 1.07)
  );

  await play(
    slide(trialPB, seg(0, 2, 5, C.pink), 0.78),
    slide(trialPVal, valueLabel(0, 5, PROT), 0.78)
  );

  const failedProtein = seg(0, 0, 5, coral);

  // 42: Five is less than six.
  await until(S(42));
  await showPanel(
    "Protein total",
    [
      ["2 + 3 = 5", PROT],
      ["5 < 6", coral]
    ],
    coral
  );

  await play(
    exit(trialPA, 0.32),
    exit(trialPB, 0.32),
    enter(failedProtein, 0.4),
    slide(trialPVal, valueLabel(0, 5, coral), 0.55)
  );

  const trialFibre = seg(1, 0, 0, FIB);
  const trialFVal = valueLabel(1, 7, FIB);

  const failMark = group(
    circle(
      0.25,
      pt(bx + R * 0.84, by + R * 0.53),
      coral,
      0.18,
      1.5
    ),
    label(
      "×",
      39,
      coral,
      pt(bx + R * 0.84, by + R * 0.53),
      0.4,
      0.42
    )
  );

  // 43: Fibre passes at seven, but protein fails.
  await until(S(43));
  await showPanel(
    "Not allowed",
    [
      ["Protein: 5 < 6", coral],
      ["Fibre:   7 ≥ 6", FIB]
    ],
    coral,
    enter(trialFibre, 0.18),
    enter(failMark)
  );

  await play(
    slide(trialFibre, seg(1, 0, 7, FIB), 0.8),
    enter(trialFVal, 0.5)
  );

  // ============================================================
  // PART F: EVERY BOWL ON A GRAPH
  // ============================================================

  const origin = P ? pt(-2.8, -2.45) : pt(-5.66, -1.96);
  const gx = P ? 0.79 : 1.045;
  const gy = P ? 0.99 : 0.64;
  const LIM = 7.3;

  const g = (x, y, z = 0) =>
    pt(origin[0] + x * gx, origin[1] + y * gy, z);

  const off = (c, x, y, z = 0) =>
    pt(c[0] + x, c[1] + y, z);

  const edge = (a, b, color, w = 3) =>
    line(g(...a), g(...b), color, w);

  const gridLines = [];
  const xMarks = [];
  const yMarks = [];

  for (let n = 1; n <= 7; n++) {
    gridLines.push(
      line(
        g(n, 0, -0.006),
        g(n, 7, -0.006),
        C.grid,
        1.1
      ),
      line(
        g(0, n, -0.006),
        g(7, n, -0.006),
        C.grid,
        1.1
      )
    );

    xMarks.push(
      line(
        off(g(n, 0), 0, -0.064),
        off(g(n, 0), 0, 0.064),
        C.cyan,
        1.5
      ),
      label(
        String(n),
        20,
        C.cyan,
        off(g(n, 0), 0, -0.23),
        0.3,
        0.29,
        true
      )
    );

    yMarks.push(
      line(
        off(g(0, n), -0.064, 0),
        off(g(0, n), 0.064, 0),
        C.pink,
        1.5
      ),
      label(
        String(n),
        20,
        C.pink,
        off(g(0, n), -0.25, 0),
        0.3,
        0.29,
        true
      )
    );
  }

  const gridG = group(
    ...gridLines,
    label(
      "0",
      20,
      C.muted,
      off(g(0, 0), -0.24, -0.23),
      0.3,
      0.28,
      true
    )
  );

  const xAxis = group(
    arrow(g(0, 0), g(LIM, 0), C.cyan, 3),
    ...xMarks,
    label(
      "x   Lentils (scoops)",
      27,
      C.cyan,
      off(g(3.5, 0), 0, -0.59),
      P ? 5.5 : 5.9,
      0.39
    )
  );

  const yName = label(
    "y   Oats (scoops)",
    27,
    C.pink,
    pt(0, 0),
    7 * gy - 0.2,
    0.39
  );

  yName.rotate(Math.PI / 2);
  yName.moveTo(
    off(g(0, 3.5), P ? -0.63 : -0.72, 0)
  );

  const yAxis = group(
    arrow(g(0, 0), g(0, LIM), C.pink, 3),
    ...yMarks,
    yName
  );

  function shade(vertices, color, opacity) {
    const area = new M.Polygon({
      vertices: vertices.map(([x, y]) => g(x, y, -0.012)),
      color,
      strokeWidth: 0
    });
    area.setFill(color, opacity);
    return area;
  }

  const protShade = shade(
    [
      [0, 6],
      [3, 0],
      [7, 0],
      [7, 7],
      [0, 7]
    ],
    PROT,
    0.17
  );

  const fibShade = shade(
    [
      [0, 3],
      [6, 0],
      [7, 0],
      [7, 7],
      [0, 7]
    ],
    FIB,
    0.16
  );

  const region = shade(
    [
      [0, 7],
      [0, 6],
      [2, 2],
      [6, 0],
      [7, 0],
      [7, 7]
    ],
    teal,
    0.3
  );

  const protLine = edge([0, 6], [3, 0], PROT, 3.8);
  const fibLine = edge([0, 3], [6, 0], FIB, 3.8);

  const pTag = tag(
    "2x + y = 6",
    PROT,
    g(1.62, 5.08),
    P ? 2.05 : 2.25
  );

  const fTag = tag(
    "x + 2y = 6",
    FIB,
    g(5.15, 1.75),
    P ? 2.05 : 2.25
  );

  const bowlDot = dot(g(3, 3, 0.025), gold, 0.105);

  const bowlLab = label(
    "(3, 3)",
    23,
    gold,
    off(g(3, 3), 0.6, 0.28, 0.03),
    1.05,
    0.34,
    true
  );

  const guides = group(
    new M.DashedLine({
      start: g(3, 0),
      end: g(3, 3),
      color: C.muted,
      strokeWidth: 2,
      dashLength: 0.12
    }),
    new M.DashedLine({
      start: g(0, 3),
      end: g(3, 3),
      color: C.muted,
      strokeWidth: 2,
      dashLength: 0.12
    })
  );

  const proteinExampleDot = dot(g(3, 0, 0.025), PROT, 0.09);

  const proteinExampleLabel = label(
    "(3, 0)",
    21,
    PROT,
    off(g(3, 0), 0.54, 0.28),
    0.95,
    0.31,
    true
  );

  // 44: Return to the first bowl and introduce the graph.
  await until(S(44));
  await clear();
  readout = null;

  await play(...mainBowl.items.map(m => enter(m, 0.35)));
  await play(...mainBowl.items.map(m => exit(m, 0.35)));

  PAN = P
    ? { x: 0, y: -4.52, w: FW - 1.1, h: 1.72 }
    : { x: 4.48, y: 0.02, w: 4.22, h: 2.15 };

  await showPanel(
    "Every bowl",
    [["One point on a graph", gold]],
    gold,
    enter(gridG, 0.7)
  );

  // 45: Horizontal axis counts lentils.
  await until(S(45));
  await showPanel(
    "Bottom axis",
    [["x = lentil scoops", C.cyan]],
    C.cyan,
    enter(xAxis, 0.7)
  );

  // 46: Vertical axis counts oats.
  await until(S(46));
  await showPanel(
    "Side axis",
    [["y = oat scoops", C.pink]],
    C.pink,
    enter(yAxis, 0.7)
  );

  // 47: The bowl becomes point (3,3).
  await until(S(47));
  await showPanel(
    "Our bowl",
    [
      ["3 lentil scoops", C.cyan],
      ["3 oat scoops", C.pink]
    ],
    gold,
    enter(guides, 0.55)
  );

  await play(
    enter(bowlDot, 0.48),
    enter(bowlLab, 0.48)
  );

  // 48: Three across and three up.
  await until(S(48));
  await showPanel(
    "Three across, three up",
    [["(3, 3)", gold]],
    gold,
    pulse(guides, gold, 1),
    pulse(bowlDot, gold, 1.25)
  );

  // ============================================================
  // PART G: THE PROTEIN HALF-PLANE
  // ============================================================

  // 49: Purple line: exactly six protein units.
  await until(S(49));
  await showPanel(
    "Exactly 6 protein",
    [["Purple boundary", PROT]],
    PROT,
    exit(guides),
    new M.Create(protLine, { runTime: 0.85 })
  );
  live.add(protLine);

  // 50: Equation of the protein boundary.
  await until(S(50));
  await showPanel(
    "Protein boundary",
    [["2x + y = 6", PROT]],
    PROT,
    enter(pTag),
    pulse(protLine, PROT, 1)
  );

  // 51: The point (3,0) gives exactly six protein.
  await until(S(51));
  await showPanel(
    "Example: (3, 0)",
    [
      ["2 × 3 + 0 = 6", PROT],
      ["Exactly 6 protein", FIB]
    ],
    PROT,
    enter(proteinExampleDot),
    enter(proteinExampleLabel)
  );

  // 52: Shade the side containing our bowl.
  await until(S(52));
  await showPanel(
    "6 or more protein",
    [["2x + y ≥ 6", PROT]],
    PROT,
    exit(proteinExampleDot),
    exit(proteinExampleLabel),
    pulse(bowlDot, gold, 1.2)
  );

  await play(enter(protShade, 0.85));

  // 53: Our bowl has nine protein units.
  await until(S(53));
  await showPanel(
    "Why this side?",
    [
      ["2 × 3 + 3 = 9", PROT],
      ["9 > 6", FIB]
    ],
    PROT,
    pulse(bowlDot, gold, 1.2)
  );

  // ============================================================
  // PART H: THE FIBRE HALF-PLANE
  // ============================================================

  // 54: Green line: exactly six fibre units.
  await until(S(54));
  await showPanel(
    "Exactly 6 fibre",
    [["Green boundary", FIB]],
    FIB,
    exit(pTag),
    new M.Create(fibLine, { runTime: 0.85 })
  );
  live.add(fibLine);

  // 55: Equation of the fibre boundary.
  await until(S(55));
  await showPanel(
    "Fibre boundary",
    [["x + 2y = 6", FIB]],
    FIB,
    enter(fTag),
    pulse(fibLine, FIB, 1)
  );

  // 56: Shade the side containing our bowl.
  await until(S(56));
  await showPanel(
    "6 or more fibre",
    [["x + 2y ≥ 6", FIB]],
    FIB,
    pulse(bowlDot, gold, 1.2)
  );

  await play(enter(fibShade, 0.85));

  // 57: No negative scoops.
  await until(S(57));
  await showPanel(
    "No negative scoops",
    [
      ["x ≥ 0", C.cyan],
      ["y ≥ 0", C.pink]
    ],
    teal,
    exit(fTag)
  );

  const allowedRight = arrow(
    g(0.42, 0.42),
    g(1.18, 0.42),
    C.cyan,
    3,
    0.13
  );

  const allowedUp = arrow(
    g(0.42, 0.42),
    g(0.42, 1.35),
    C.pink,
    3,
    0.13
  );

  // 58: Stay to the right and above the axes.
  await until(S(58));
  await play(
    pulse(xAxis, C.cyan, 1),
    pulse(yAxis, C.pink, 1),
    enter(allowedRight),
    enter(allowedUp)
  );

  // ============================================================
  // PART I: BUILD THE COMPLETE MATHEMATICAL MODEL
  // ============================================================

  let graphItems = [];

  const MC = P
    ? {
        x: 0,
        y: 0.05,
        w: FW - 1.12,
        h: 8.6,
        titleY: 3.66,
        variablesY: 2.48,
        goalY: 1.22,
        noteY: 0.36,
        proteinY: -0.82,
        fibreY: -1.93,
        nonnegativeY: -3.02
      }
    : {
        x: 0,
        y: 0.02,
        w: 10.6,
        h: 5.26,
        titleY: 2.12,
        variablesY: 1.39,
        goalY: 0.57,
        noteY: -0.11,
        proteinY: -0.88,
        fibreY: -1.58,
        nonnegativeY: -2.21
      };

  const modelFrame = rounded(
    MC.w,
    MC.h,
    pt(MC.x, MC.y),
    teal,
    C.card,
    0.98,
    0.22
  );

  const modelTitle = label(
    "Our mathematical model",
    36,
    teal,
    pt(0, MC.titleY),
    MC.w - 0.6,
    0.52
  );

  const modelVariables = P
    ? group(
        label(
          "x = lentil scoops",
          30,
          C.cyan,
          pt(0, MC.variablesY + 0.24),
          MC.w - 0.7,
          0.42,
          true
        ),
        label(
          "y = oat scoops",
          30,
          C.pink,
          pt(0, MC.variablesY - 0.24),
          MC.w - 0.7,
          0.42,
          true
        )
      )
    : inlineParts(
        [
          ["x = lentil scoops", C.cyan],
          ["·", C.muted],
          ["y = oat scoops", C.pink]
        ],
        pt(0, MC.variablesY),
        MC.w - 0.65,
        0.43,
        30
      );

  const modelCost = inlineParts(
    [
      ["Cost =", C.ink],
      ["3x", C.cyan],
      ["+", C.ink],
      ["2y", C.pink],
      ["coins", gold]
    ],
    pt(0, MC.goalY),
    MC.w - 0.7,
    0.52,
    35
  );

  const modelGoal = inlineParts(
    [
      ["Minimize", gold],
      ["3x", C.cyan],
      ["+", C.ink],
      ["2y", C.pink]
    ],
    pt(0, MC.goalY),
    MC.w - 0.7,
    0.56,
    38
  );

  const modelNote = label(
    "Make the cost as small as possible",
    25,
    gold,
    pt(0, MC.noteY),
    MC.w - 0.7,
    0.38
  );

  const modelProtein = inlineParts(
    [
      ["Protein:", PROT],
      ["2x + y ≥ 6", PROT]
    ],
    pt(0, MC.proteinY),
    MC.w - 0.7,
    0.46,
    32
  );

  const modelFibre = inlineParts(
    [
      ["Fibre:", FIB],
      ["x + 2y ≥ 6", FIB]
    ],
    pt(0, MC.fibreY),
    MC.w - 0.7,
    0.46,
    32
  );

  const modelNonnegative = inlineParts(
    [
      ["x ≥ 0", C.cyan],
      [",", C.muted],
      ["y ≥ 0", C.pink]
    ],
    pt(0, MC.nonnegativeY),
    MC.w - 0.7,
    0.46,
    32
  );

  // 59: Move from the picture to the complete model.
  await until(S(59));

  graphItems = [...live].filter(
    m =>
      m !== readout &&
      m !== allowedRight &&
      m !== allowedUp
  );

  await clear();
  readout = null;

  await play(enter(modelFrame, 0.6), enter(modelTitle, 0.5));

  // 60: Define x and y.
  await until(S(60));
  await play(enter(modelVariables, 0.55));

  // 61: Each bowl costs three x plus two y coins.
  await until(S(61));
  await play(enter(modelCost, 0.55));

  // 62: Write the minimization objective.
  await until(S(62));
  await play(
    exit(modelCost, 0.25),
    enter(modelGoal, 0.55)
  );

  // 63: Explain the meaning of minimize.
  await until(S(63));
  await play(
    enter(modelNote),
    pulse(modelGoal, gold, 1.035)
  );

  // 64: Add the protein rule.
  await until(S(64));
  await play(enter(modelProtein, 0.55));

  // 65: Add the fibre rule.
  await until(S(65));
  await play(enter(modelFibre, 0.55));

  // 66: Add the two nonnegative-variable rules.
  await until(S(66));
  await play(enter(modelNonnegative, 0.55));

  // 67: Match the rules with the graph.
  await until(S(67));
  await clear(0.4);

  await play(...graphItems.map(m => enter(m, 0.48)));

  await play(pulse(protLine, PROT, 1, 0.5));
  await play(pulse(fibLine, FIB, 1, 0.5));
  await play(
    pulse(xAxis, C.cyan, 1, 0.5),
    pulse(yAxis, C.pink, 1, 0.5)
  );

  // 68: One goal and four rules.
  await until(S(68));
  await showPanel(
    "Our model",
    [
      ["1 goal", gold],
      ["4 rules", teal]
    ],
    gold
  );

  // ============================================================
  // PART J: THE FEASIBLE REGION
  // ============================================================

  const openArrows = group(
    arrow(
      g(5.3, 6.35),
      g(5.3, 7.18),
      teal,
      2.8,
      0.13
    ),
    arrow(
      g(6.35, 4.5),
      g(7.18, 4.5),
      teal,
      2.8,
      0.13
    ),
    arrow(
      g(6.35, 6.35),
      g(7.12, 7.12),
      teal,
      2.8,
      0.13
    )
  );

  // 69: Reveal the shared mint region.
  await until(S(69));
  await showPanel(
    "Both colours",
    [["Keep the overlap", teal]],
    teal
  );

  await play(
    exit(protShade, 0.65),
    exit(fibShade, 0.65),
    enter(region, 0.72)
  );

  // 70: Every point in this area satisfies every rule.
  await until(S(70));
  await showPanel(
    "Every point here",
    [["Follows every rule", teal]],
    teal,
    pulse(region, teal, 1),
    enter(openArrows, 0.6)
  );

  // 71: Introduce the name feasible region.
  await until(S(71));
  await showPanel(
    "Feasible region",
    [["The allowed area", teal]],
    teal,
    pulse(region, teal, 1)
  );

  // 72: Explain feasible in plain English.
  await until(S(72));
  await showPanel(
    "Feasible",
    [["Every rule is followed", teal]],
    teal,
    pulse(bowlDot, gold, 1.18)
  );

  const feasibleBoundary = group(
    edge([0, 6, 0.025], [2, 2, 0.025], gold, 4.2),
    edge([2, 2, 0.025], [6, 0, 0.025], gold, 4.2),
    edge([0, 6, 0.025], [0, 7, 0.025], teal, 3.2),
    edge([6, 0, 0.025], [7, 0, 0.025], teal, 3.2)
  );

  // 73: Boundary points are included when every rule passes.
  await until(S(73));
  await showPanel(
    "Boundary points count",
    [
      ["Exactly 6 is allowed", FIB],
      ["If every rule passes", teal]
    ],
    teal,
    enter(feasibleBoundary, 0.5)
  );

  await play(
    pulse(protLine, PROT, 1),
    pulse(fibLine, FIB, 1)
  );

  // 74: Demonstrate the mistake of keeping only the lines.
  await until(S(74));
  await showPanel(
    "Common mistake",
    [["Keep only the lines", coral]],
    coral
  );

  await play(
    exit(region, 0.48),
    exit(openArrows, 0.35),
    exit(feasibleBoundary, 0.35)
  );

  await play(
    pulse(protLine, coral, 1),
    pulse(fibLine, coral, 1)
  );

  // 75: Restore the entire region and highlight our bowl.
  await until(S(75));
  await showPanel(
    "Our bowl also passes",
    [
      ["(3, 3)", gold],
      ["Protein 9 · Fibre 9", teal]
    ],
    teal,
    enter(region, 0.65),
    enter(openArrows, 0.55)
  );

  await play(pulse(bowlDot, gold, 1.3));

  // 76: Recap both food rules.
  await until(S(76));
  await showPanel(
    "Feasible region",
    [
      ["Protein ≥ 6", PROT],
      ["Fibre ≥ 6", FIB]
    ],
    teal,
    pulse(region, teal, 1)
  );

  const lowerEdge = group(
    edge([0, 6, 0.03], [2, 2, 0.03], gold, 4.8),
    edge([2, 2, 0.03], [6, 0, 0.03], gold, 4.8)
  );

  // 77: Lead into the next step: finding the corners.
  await until(S(77));
  await showPanel(
    "Next",
    [
      ["Follow the lower edge", gold],
      ["Find its corners", gold]
    ],
    gold,
    enter(lowerEdge, 0.55)
  );

  await play(pulse(lowerEdge, gold, 1, 0.65));

  // Clean stage for the next lesson step.
  await until(Math.max(S(LAST), E(LAST) - 0.55));
  await clear(0.48);
}
