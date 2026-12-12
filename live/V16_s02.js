// STEP 02
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Uses the supplied engine API and original vector artwork.
  // Render and audio synchronisation require testing in the live engine.
  // STEP 01 layout adjustment: place buyerLabel at P ? 0.10 : -1.25
  // vertically, to keep the label clear of the buyer's head.

  const BLUE   = "#38BDF8";
  const PINK   = "#F472B6";
  const ORANGE = "#F59E42";
  const PURPLE = "#A78BFA";
  const GOLD   = "#FACC65";
  const GREEN  = "#4ADE80";
  const RED    = "#FB7185";
  const CREAM  = "#F8DFC0";
  const WOOD   = "#865536";
  const INK    = C.ink;
  const MUTED  = C.muted;

  const pt = (x, y) => [x, y, 0];
  const group = (...a) => new M.VGroup(...a.flat());
  const fade = m => new M.FadeIn(m, { runTime: 0.60 });
  const out = m => new M.FadeOut(m, { runTime: 0.42 });

  let stage = [];

  async function add(...objects) {
    if (!objects.length) return;
    await play(...objects.map(fade));
    stage.push(...objects);
  }

  async function remove(...objects) {
    if (!objects.length) return;
    await play(...objects.map(out));
    stage = stage.filter(m => !objects.includes(m));
  }

  async function clear() {
    if (!stage.length) return;
    await play(...stage.map(out));
    stage = [];
  }

  async function replace(oldObject, newObject) {
    if (oldObject) await remove(oldObject);
    if (newObject) await add(newObject);
    return newObject;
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

  function tag(s, x, y, color, size = 20, maxW = FW - 1.4) {
    const t = pill(s, color, size);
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

  function pastry(x, y, k = 1) {
    const marks = [];

    for (let j = -1; j <= 1; j++) {
      marks.push(
        line(
          x + j * 0.13 * k - 0.045 * k,
          y - 0.055 * k,
          x + j * 0.13 * k + 0.045 * k,
          y + 0.075 * k,
          "#F9DDA0", 2
        )
      );
    }

    return group(
      rect(
        x, y - 0.035 * k,
        0.47 * k, 0.32 * k,
        "#BD793B", "#BD793B", 1, 0.12 * k
      ),
      rect(
        x, y + 0.025 * k,
        0.43 * k, 0.27 * k,
        "#E9B56D", "#F9DDA0", 1, 0.12 * k
      ),
      marks
    );
  }

  function tray(x, y, k = 1) {
    const pastries = [];

    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        pastries.push(
          pastry(
            x + (c - 1) * 0.67 * k,
            y + (0.25 - r * 0.49) * k,
            k
          )
        );
      }
    }

    return group(
      rect(
        x, y - 0.12 * k,
        2.65 * k, 1.40 * k,
        "#111827", "#111827", 0.35
      ),
      rect(
        x, y,
        2.60 * k, 1.37 * k,
        "#263548", BLUE, 1, 0.17 * k
      ),
      rect(
        x, y + 0.025 * k,
        2.34 * k, 1.10 * k,
        BLUE, BLUE, 0.22
      ),
      line(
        x - 1.06 * k, y + 0.55 * k,
        x + 1.06 * k, y + 0.55 * k,
        BLUE, 3
      ),
      pastries
    );
  }

  function stock(x, y, color = BLUE, k = 1) {
    return group(
      rect(
        x, y - 0.05 * k,
        0.78 * k, 0.88 * k,
        "#111827", "#111827", 0.28
      ),
      rect(x, y, 0.74 * k, 0.86 * k, color, color, 0.88),
      rect(
        x, y + 0.32 * k,
        0.57 * k, 0.15 * k,
        CREAM, CREAM, 0.95
      ),
      rect(
        x, y - 0.03 * k,
        0.48 * k, 0.30 * k,
        CREAM, CREAM, 0.92
      ),
      line(
        x - 0.18 * k, y - 0.25 * k,
        x + 0.18 * k, y - 0.25 * k,
        CREAM, 2
      )
    );
  }

  function mixerSlot(x, y, k = 1) {
    return group(
      rect(
        x, y,
        0.86 * k, 0.88 * k,
        "#31254D", PURPLE, 0.95
      ),
      circle(
        x, y + 0.025 * k,
        0.28 * k, "#171126", 1, PURPLE
      ),
      circle(x, y + 0.025 * k, 0.17 * k, PURPLE, 0.30),
      rect(x, y - 0.36 * k, 0.38 * k, 0.055 * k, PURPLE)
    );
  }

  function bakeryCounter() {
    const w = P ? 6.85 : 11.8;
    const h = P ? 8.55 : 4.95;
    const cy = P ? 0.10 : 0;

    const top = cy + h / 2;
    const bottom = cy - h / 2;
    const wx = P ? -1.75 : -4.05;
    const wy = P ? 3.35 : 1.58;

    return group(
      rect(0, cy, w, h, "#76543B", "#D4AF89", 1, 0.23),

      // Warm tiled bakery wall.
      rect(
        0, top - 0.88,
        w - 0.20, 1.55,
        "#D8B18A", "#D8B18A", 1
      ),

      // Sunlit window.
      rect(wx, wy, 2.02, 1.15, WOOD, "#D8A16D"),
      rect(wx, wy, 1.82, 0.95, "#F3D9AD"),
      circle(wx - 0.48, wy + 0.17, 0.23, "#FFF3CB"),
      line(wx, wy - 0.46, wx, wy + 0.46, WOOD, 4),
      line(wx - 0.9, wy, wx + 0.9, wy, WOOD, 4),

      // Polished wooden working surface.
      rect(
        0, cy - 0.36,
        w - 0.20, h - 2.05,
        "#A6734B", "#C89D72", 1, 0.13
      ),

      rect(
        0, bottom + 0.24,
        w - 0.20, 0.40,
        "#5E3926", "#6F4930"
      ),

      line(
        -w / 2 + 0.25, bottom + 0.53,
        w / 2 - 0.25, bottom + 0.53,
        "#F3C28D", 3
      )
    );
  }

  function check(x, y, k = 1) {
    return group(
      circle(x, y, 0.29 * k, GREEN, 0.13, GREEN),
      line(
        x - 0.13 * k, y,
        x - 0.035 * k, y - 0.10 * k,
        GREEN, 5
      ),
      line(
        x - 0.035 * k, y - 0.10 * k,
        x + 0.15 * k, y + 0.12 * k,
        GREEN, 5
      )
    );
  }

  function cross(x, y, k = 1) {
    return group(
      circle(x, y, 0.29 * k, RED, 0.13, RED),
      line(
        x - 0.12 * k, y - 0.12 * k,
        x + 0.12 * k, y + 0.12 * k,
        RED, 5
      ),
      line(
        x - 0.12 * k, y + 0.12 * k,
        x + 0.12 * k, y - 0.12 * k,
        RED, 5
      )
    );
  }

  function arrow(x1, y1, x2, y2, color) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const d = 0.19;

    return group(
      line(x1, y1, x2, y2, color, 3),
      line(
        x2, y2,
        x2 - d * Math.cos(a - 0.55),
        y2 - d * Math.sin(a - 0.55),
        color, 3
      ),
      line(
        x2, y2,
        x2 - d * Math.cos(a + 0.55),
        y2 - d * Math.sin(a + 0.55),
        color, 3
      )
    );
  }

  // ─────────────────────────────────────────────────────────────
  // Bakery layout.
  // ─────────────────────────────────────────────────────────────

  const trayY = P ? 2.00 : 0.84;
  const trayK = P ? 1.25 : 1.08;

  const resourceX = P ? 1.83 : 2.66;
  const resourceY = P ? -0.05 : 0.32;
  const resourceK = P ? 1.24 : 1.02;

  const LABEL_Y = resourceY - (P ? 0.83 : 0.72);
  const PRICE_Y = LABEL_Y - 0.59;
  const FORM_Y = P ? -3.54 : -1.96;

  const counter = bakeryCounter();
  const product = tray(P ? -1.14 : -2.55, trayY, trayK);

  let productLabel = text(
    "One standard tray",
    0, P ? 3.10 : 2.08,
    P ? 28 : 30, BLUE
  );

  // ─────────────────────────────────────────────────────────────
  // 00 — Follow a single standard tray.
  // ─────────────────────────────────────────────────────────────

  await until(S(0));

  await add(counter, product, productLabel);

  await play(
    new M.Transform(
      product,
      tray(0, trayY, trayK),
      { runTime: 1.45, pathArc: 0.08 }
    )
  );

  // 01 — Collect one standard-stock unit and one mixer slot.
  await until(S(1));

  const standard = stock(
    P ? -2.63 : -4.25,
    resourceY,
    BLUE,
    resourceK
  );

  const mixer = mixerSlot(
    P ? 2.63 : 4.25,
    resourceY,
    resourceK
  );

  await add(standard, mixer);

  await play(
    new M.Transform(
      standard,
      stock(-resourceX, resourceY, BLUE, resourceK),
      { runTime: 0.95 }
    ),
    new M.Transform(
      mixer,
      mixerSlot(resourceX, resourceY, resourceK),
      { runTime: 0.95 }
    )
  );

  const resourceNames = group(
    text(
      "1 standard unit",
      -resourceX, LABEL_Y,
      P ? 19 : 21, BLUE, P ? 3.1 : 3.6
    ),
    text(
      "1 mixer slot",
      resourceX, LABEL_Y,
      P ? 19 : 21, PURPLE, P ? 3.1 : 3.6
    )
  );

  await add(resourceNames);

  // 02 — Rich stock stays outside the production path.
  await until(S(2));

  const untouchedY = P ? -2.24 : -1.52;

  const untouched = group(
    rect(
      0, untouchedY,
      P ? 4.70 : 4.10, 1.04,
      "#392C24", ORANGE, 0.96, 0.15
    ),
    stock(P ? -1.58 : -1.37, untouchedY, ORANGE, 0.75),
    text(
      "Rich stock",
      0.47, untouchedY + 0.18,
      20, ORANGE, P ? 2.8 : 2.6
    ),
    text(
      "Not used",
      0.47, untouchedY - 0.22,
      18, MUTED
    )
  );

  await add(untouched);

  // 03 — The two required resources receive price tags.
  await until(S(3));

  await remove(untouched);

  let resourceTags = group(
    tag("u", -resourceX, PRICE_Y, BLUE, 29, 2.6),
    tag("w", resourceX, PRICE_Y, PURPLE, 29, 2.6)
  );

  await add(resourceTags);

  // 04 — The resource value of this tray is u + w.
  await until(S(4));

  let formula = group(
    rect(
      0, FORM_Y,
      P ? 5.80 : 5.60, 0.98,
      C.card, GOLD, 0.98, 0.17
    ),
    equation(
      [["u", BLUE], ["+", INK], ["w", PURPLE]],
      0, FORM_Y, 43, 4.8
    )
  );

  await add(formula);

  // ─────────────────────────────────────────────────────────────
  // Balance scale.
  //
  // Positive tilt means the resource side is lighter:
  // its pan rises while the profit side descends.
  // ─────────────────────────────────────────────────────────────

  const SCALE_Y = P ? 0.52 : 0.10;
  const ARM = P ? 2.12 : 2.36;
  const PAN_W = P ? 2.62 : 2.95;

  const SCALE_LABEL_Y = SCALE_Y + (P ? 1.47 : 1.05);
  const SCALE_TAG_Y = SCALE_Y + (P ? 0.88 : 0.52);

  const HERO_Y = P ? 3.70 : 2.05;
  const HERO_X = P ? -1.52 : -1.48;
  const HERO_K = P ? 0.85 : 0.70;

  const RESULT_Y = P ? -2.63 : -1.99;
  const STATUS_Y = P ? -3.70 : -2.65;

  function scaleStand() {
    return group(
      rect(
        0, SCALE_Y - 1.49,
        1.78, 0.24,
        "#574627", GOLD, 1, 0.10
      ),
      rect(
        0, SCALE_Y - 0.76,
        0.22, 1.42,
        "#B8934D", GOLD
      ),
      rect(
        0, SCALE_Y - 1.32,
        0.80, 0.17,
        "#A37B36", GOLD
      ),
      circle(0, SCALE_Y, 0.24, "#735B2D", 1, GOLD),
      circle(0, SCALE_Y, 0.085, "#FFEAC1")
    );
  }

  function pan(x, y, isResource) {
    const content = isResource
      ? [
          stock(x - 0.48, y + 0.35, BLUE, 0.74),
          mixerSlot(x + 0.48, y + 0.35, 0.74)
        ]
      : [coins(3, x, y + 0.27, 0.96)];

    return group(
      rect(
        x, y - 0.045,
        PAN_W - 0.27, 0.15,
        "#8F6D35", GOLD, 1, 0.07
      ),
      rect(
        x, y + 0.025,
        PAN_W, 0.11,
        "#D9B86E", "#FFE1A1", 1, 0.045
      ),
      content
    );
  }

  function movingScale(tilt) {
    const lx = -ARM;
    const rx = ARM;

    const ly = SCALE_Y + tilt;
    const ry = SCALE_Y - tilt;

    const lp = ly - 0.98;
    const rp = ry - 0.98;

    return group(
      // Solid brass beam.
      line(lx, ly, rx, ry, "#8F6D35", 8),
      line(lx, ly + 0.018, rx, ry + 0.018, GOLD, 4),

      // Hanging supports.
      line(
        lx, ly,
        lx - PAN_W * 0.42, lp + 0.10,
        "#D5BB86", 2
      ),
      line(
        lx, ly,
        lx + PAN_W * 0.42, lp + 0.10,
        "#D5BB86", 2
      ),

      line(
        rx, ry,
        rx - PAN_W * 0.42, rp + 0.10,
        "#D5BB86", 2
      ),
      line(
        rx, ry,
        rx + PAN_W * 0.42, rp + 0.10,
        "#D5BB86", 2
      ),

      circle(lx, ly, 0.095, GOLD),
      circle(rx, ry, 0.095, GOLD),

      pan(lx, lp, true),
      pan(rx, rp, false)
    );
  }

  function priceTags(u, w) {
    const us = u === null ? "u" : `u = ${u}`;
    const ws = w === null ? "w" : `w = ${w}`;

    return group(
      tag(
        us,
        -ARM - 0.69,
        SCALE_TAG_Y,
        BLUE, P ? 20 : 21, 1.30
      ),
      tag(
        ws,
        -ARM + 0.69,
        SCALE_TAG_Y,
        PURPLE, P ? 20 : 21, 1.30
      )
    );
  }

  function resultBox(parts, color = GOLD, size = 43) {
    const w = P ? 6.35 : 6.50;

    return group(
      rect(
        0, RESULT_Y,
        w, 0.91,
        C.card, color, 0.98, 0.17
      ),
      equation(parts, 0, RESULT_Y, size, w - 0.60)
    );
  }

  function status(label, valid) {
    const sx = P ? -2.49 : -2.42;

    return group(
      valid ? check(sx, STATUS_Y, 0.80) : cross(sx, STATUS_Y, 0.80),
      text(
        label,
        0.38, STATUS_Y,
        P ? 23 : 24,
        valid ? GREEN : RED,
        4.95
      )
    );
  }

  // 05 — Move to the buyer's valuation scale.
  // Retain and reposition the actual standard tray.
  await until(S(5));

  await remove(
    counter,
    standard,
    mixer,
    resourceNames,
    resourceTags,
    formula,
    productLabel
  );

  await play(
    new M.Transform(
      product,
      tray(HERO_X, HERO_Y, HERO_K),
      { runTime: 0.75 }
    )
  );

  productLabel = text(
    "Standard tray",
    P ? 1.35 : 1.34,
    HERO_Y,
    P ? 23 : 25, BLUE,
    P ? 3.25 : 3.8
  );

  const scaleBackground = rect(
    0, P ? 0.10 : 0.02,
    P ? 7.05 : 8.25,
    P ? 4.65 : 3.36,
    C.card, MUTED, 0.95, 0.23
  );

  const stand = scaleStand();
  const arm = movingScale(0);

  const scaleLabels = group(
    text(
      "Resource value",
      -ARM, SCALE_LABEL_Y,
      P ? 21 : 23,
      BLUE, P ? 2.85 : 3.35
    ),
    text(
      "Tray earnings",
      ARM, SCALE_LABEL_Y,
      P ? 21 : 23,
      GOLD, P ? 2.85 : 3.35
    )
  );

  const profitLabel = text(
    "3 coins",
    ARM, SCALE_TAG_Y,
    26, GOLD, 2.7
  );

  await add(scaleBackground);
  await add(stand, arm, scaleLabels, profitLabel, productLabel);

  let prices = priceTags(null, null);
  await add(prices);

  // 06 — Example prices: u = 1 and w = 1.
  await until(S(6));

  prices = await replace(prices, priceTags(1, 1));

  // 07 — One plus one equals two coins.
  await until(S(7));

  let result = resultBox(
    [
      ["1", BLUE],
      ["+", INK],
      ["1", PURPLE],
      ["=", INK],
      ["2 coins", GOLD]
    ]
  );

  await add(result);

  // Lighter resource pan rises; heavier earnings pan descends.
  await play(
    new M.Transform(
      arm,
      movingScale(0.32),
      { runTime: 1.00 }
    )
  );

  // 08 — Remind viewers that the tray earns three coins.
  await until(S(8));

  await play(
    new M.Indicate(profitLabel, {
      color: GOLD,
      runTime: 0.85
    })
  );

  // 09 — Two coins do not cover three coins.
  await until(S(9));

  result = await replace(
    result,
    resultBox(
      [["2", GOLD], ["<", RED], ["3", GOLD]],
      RED, 49
    )
  );

  let verdict = status("Offer too low", false);
  await add(verdict);

  // 10 — Increase the mixer price to two coins.
  await until(S(10));

  await remove(verdict, result);
  verdict = null;
  result = null;

  prices = await replace(prices, priceTags(1, 2));

  // Animate the physical scale gradually back to equilibrium.
  await play(
    new M.Transform(
      arm,
      movingScale(0),
      { runTime: 1.05 }
    )
  );

  // 11 — One plus two equals three coins.
  await until(S(11));

  result = resultBox(
    [
      ["1", BLUE],
      ["+", INK],
      ["2", PURPLE],
      ["=", INK],
      ["3 coins", GOLD]
    ],
    GREEN, 43
  );

  await add(result);

  // 12 — The offer now covers the earnings.
  await until(S(12));

  verdict = status("Earnings covered", true);
  await add(verdict);

  // 13 — Higher prices are valid, but extra spending is unnecessary.
  await until(S(13));

  await remove(verdict);
  verdict = null;

  result = await replace(
    result,
    resultBox(
      [["Resource value", BLUE], ["≥", GREEN], ["3", GOLD]],
      GREEN, P ? 32 : 34
    )
  );

  let note = text(
    "No need to overpay",
    0, STATUS_Y,
    P ? 24 : 25, MUTED,
    P ? 6.1 : 7.0
  );

  await add(note);

  // 14 — A constraint is simply a rule to follow.
  await until(S(14));

  await remove(note);

  note = text(
    "Constraint = a rule to follow",
    0, STATUS_Y,
    P ? 23 : 25, INK,
    P ? 6.25 : 7.4
  );

  await add(note);

  // 15 — Generalise the two example prices to u and w.
  await until(S(15));

  prices = await replace(prices, priceTags(null, null));

  result = await replace(
    result,
    resultBox(
      [["u", BLUE], ["+", INK], ["w", PURPLE]],
      BLUE, 46
    )
  );

  note = await replace(
    note,
    text(
      "Must be at least 3 coins",
      0, STATUS_Y,
      P ? 24 : 26, GOLD,
      P ? 6.1 : 7.2
    )
  );

  // 16 — Reveal the general dual constraint, in symbols.
  await until(S(16));

  await remove(
    stand,
    arm,
    scaleLabels,
    profitLabel,
    prices,
    result,
    note,
    scaleBackground,
    productLabel
  );

  const FINAL_TRAY_Y = P ? 2.55 : 1.50;
  const FINAL_TRAY_K = P ? 1.27 : 1.10;
  const RULE_Y = P ? -1.10 : -0.89;
  const RULE_W = P ? 6.55 : 7.60;
  const RULE_H = P ? 2.28 : 1.76;

  await play(
    new M.Transform(
      product,
      tray(0, FINAL_TRAY_Y, FINAL_TRAY_K),
      { runTime: 0.80 }
    )
  );

  productLabel = text(
    "Standard tray",
    0, FINAL_TRAY_Y + (P ? 1.17 : 1.02),
    27, BLUE
  );

  const ruleFrame = rect(
    0, RULE_Y,
    RULE_W, RULE_H,
    C.card, BLUE, 0.98, 0.23
  );

  const ruleCaption = text(
    "FIRST DUAL CONSTRAINT",
    0, RULE_Y + (P ? 0.68 : 0.48),
    P ? 20 : 22, BLUE,
    RULE_W - 0.65
  );

  const ruleEquation = equation(
    [
      ["u", BLUE],
      ["+", INK],
      ["w", PURPLE],
      ["≥", GREEN],
      ["3", GOLD]
    ],
    0, RULE_Y - (P ? 0.26 : 0.22),
    P ? 54 : 58,
    RULE_W - 0.95
  );

  const rule = group(ruleFrame, ruleCaption, ruleEquation);

  await add(productLabel, rule);

  // 17 — One product in the primal gives one constraint in the dual.
  await until(S(17));

  const arrowTop = FINAL_TRAY_Y - FINAL_TRAY_K * 0.77 - 0.13;
  const arrowBottom = RULE_Y + RULE_H / 2 + 0.13;

  const connection = arrow(
    0, arrowTop,
    0, arrowBottom,
    BLUE
  );

  const relationship = equation(
    [
      ["One tray type", BLUE],
      ["→", MUTED],
      ["one dual rule", PURPLE]
    ],
    0, P ? -3.12 : -2.29,
    P ? 25 : 28,
    P ? 6.6 : 8.3
  );

  await add(connection, relationship);

  // 18 — Prepare for the corresponding rich-tray constraint.
  await until(S(18));

  await remove(relationship);

  const next = tag(
    "NEXT: RICH TRAYS",
    0, P ? -3.20 : -2.34,
    ORANGE, 22
  );

  await add(next);

  // End with an empty stage, preserving the engine's title and captions.
  await until(Math.max(S(18), E(18) - 0.55));
  await clear();
}
