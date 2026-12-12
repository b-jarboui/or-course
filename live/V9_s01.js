// STEP 01
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // V9 - Simplex Method, Part 1
  // STEP 01: Add a Slack Variable
  // Cyan: x. Pink: rich trays. Gold: filled standard trays.
  // Blue: unused spaces and slack. Green: valid equalities.

  const CYAN = C.cyan || "#48D9EB";
  const PINK = C.pink || "#F28AB8";
  const BLUE = C.blue || "#589BEB";
  const GOLD = C.amber || "#F2BD64";
  const GREEN = C.green || "#65D99A";
  const RED = C.red || "#F07878";
  const INK = C.ink || "#F1F5F9";
  const MUTED = C.muted || "#94A3B8";
  const CARD = C.card || "#192638";
  const WOOD = "#A97648";

  const noteY = P ? 3.85 : 2.12;
  const formulaY = P ? -3.20 : -2.02;
  const rowY = P ? 0.65 : 0.38;

  const trayW = P ? 1.35 : 1.75;
  const trayH = P ? 1.18 : 1.28;
  const pitch = P ? 1.57 : 2.05;

  const counterW = P ? 6.65 : 9.55;
  const stageW = P ? 6.85 : 10.20;

  const layers = new Map();

  let signX = 0;
  let signW = 0.6;

  function text(value, size = 28, color = INK, bold = true) {
    return T(value, P ? size * 0.88 : size, color, bold);
  }

  function fittedText(value, size, color, maxWidth, bold = true) {
    let actualSize = size;
    let t = text(value, actualSize, color, bold);

    while (t.getWidth() > maxWidth && actualSize > 14) {
      actualSize -= 2;
      t = text(value, actualSize, color, bold);
    }

    return t;
  }

  function label(value, x, y, size = 25, color = INK, maxWidth = stageW) {
    const t = fittedText(value, size, color, maxWidth);
    t.moveTo([x, y, 0]);
    return t;
  }

  function rectangle(w, h, x, y, stroke, fill, opacity = 1, radius = 0.16) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color: stroke,
      strokeWidth: 2
    });

    r.setFill(fill, opacity);
    r.moveTo([x, y, 0]);

    return r;
  }

  function line(x1, y1, x2, y2, color = INK, width = 2) {
    return new M.Line({
      start: [x1, y1, 0],
      end: [x2, y2, 0],
      color,
      strokeWidth: width
    });
  }

  function arrow(x1, y1, x2, y2, color = MUTED) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const head = 0.18;

    return new M.VGroup(
      line(x1, y1, x2, y2, color, 3),
      line(
        x2, y2,
        x2 - head * Math.cos(angle - Math.PI / 5),
        y2 - head * Math.sin(angle - Math.PI / 5),
        color, 3
      ),
      line(
        x2, y2,
        x2 - head * Math.cos(angle + Math.PI / 5),
        y2 - head * Math.sin(angle + Math.PI / 5),
        color, 3
      )
    );
  }

  function heading(value, color = CYAN) {
    return label(value, 0, noteY, 29, color, stageW);
  }

  function outline(x, y, w, h, color = GOLD) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.16,
      color,
      strokeWidth: 3.5
    });

    r.setFill(CARD, 0);
    r.moveTo([x, y, 0]);

    return r;
  }

  function slotX(i) {
    return (i - 1.5) * pitch;
  }

  function slotFocus(i, color = BLUE) {
    return outline(
      slotX(i),
      rowY,
      trayW + 0.19,
      trayH + 0.19,
      color
    );
  }

  function rangeFocus(first, last, color = GOLD) {
    const x = (slotX(first) + slotX(last)) / 2;
    const w = (last - first) * pitch + trayW + 0.22;

    return outline(x, rowY, w, trayH + 0.24, color);
  }

  function counterFocus(color = CYAN) {
    return outline(
      0,
      rowY,
      3 * pitch + trayW + 0.30,
      trayH + 0.30,
      color
    );
  }

  function formulaFocus(color = GREEN) {
    return outline(
      signX,
      formulaY,
      signW + 0.30,
      P ? 0.79 : 0.82,
      color
    );
  }

  async function change(updates) {
    const animations = [];

    for (const [key, next] of Object.entries(updates)) {
      const previous = layers.get(key);

      if (previous && previous !== next) {
        animations.push(new M.FadeOut(previous));
      }

      if (next && next !== previous) {
        animations.push(new M.FadeIn(next));
      }

      if (next) {
        layers.set(key, next);
      } else {
        layers.delete(key);
      }
    }

    if (animations.length) {
      await play(...animations);
    }
  }

  function equation(parts, accent = GREEN, size = 40) {
    const tokens = Array.isArray(parts)
      ? parts
      : [[parts, accent]];

    let actualSize = size;
    let objects = [];
    let widths = [];
    let total = 0;
    const gap = P ? 0.12 : 0.15;

    do {
      objects = tokens.map(([value, color]) =>
        text(value, actualSize, color || INK)
      );

      widths = objects.map(obj => obj.getWidth());

      total = widths.reduce((a, b) => a + b, 0)
        + gap * Math.max(0, objects.length - 1);

      if (total <= stageW - 0.9 || actualSize <= 16) {
        break;
      }

      actualSize -= 2;
    } while (true);

    const w = Math.min(
      stageW,
      Math.max(total + 0.85, P ? 4.3 : 4.6)
    );

    const background = rectangle(
      w,
      P ? 1.12 : 1.03,
      0,
      formulaY,
      accent,
      CARD,
      0.98
    );

    let cursor = -total / 2;

    signX = 0;
    signW = 0.6;

    objects.forEach((obj, i) => {
      const x = cursor + widths[i] / 2;

      obj.moveTo([x, formulaY, 0]);

      if (tokens[i][0] === "=") {
        signX = x;
        signW = widths[i];
      }

      cursor += widths[i] + gap;
    });

    return new M.VGroup(background, ...objects);
  }

  function equalityFormula() {
    return equation([
      ["x", CYAN],
      ["+", INK],
      ["s", BLUE],
      ["=", GREEN],
      ["4", GOLD]
    ], GREEN, 45);
  }

  function inequalityFormula() {
    return equation([
      ["x", CYAN],
      ["≤", GOLD],
      ["4", GOLD]
    ], CYAN, 45);
  }

  function introCard(mode) {
    const items = [];
    const centerY = P ? 0.38 : 0.12;
    const height = P ? 5.30 : 2.95;

    items.push(
      rectangle(
        stageW,
        height,
        0,
        centerY,
        CYAN,
        CARD,
        0.80,
        0.24
      )
    );

    if (mode === "welcome") {
      const titleY = P ? 1.72 : 0.92;
      const subY = P ? 0.88 : 0.22;
      const iconY = P ? -0.62 : -0.68;

      items.push(
        label("SIMPLEX METHOD", 0, titleY, 43, CYAN, stageW - 0.6),
        label("Part 1", 0, subY, 29, MUTED)
      );

      const widths = P ? [0.45, 0.86, 1.27] : [0.55, 1.05, 1.55];

      for (let i = 0; i < 3; i++) {
        const x = (i - 1) * (P ? 1.1 : 1.45);

        items.push(
          rectangle(
            widths[i],
            0.32,
            x,
            iconY,
            i === 2 ? GREEN : CYAN,
            i === 2 ? GREEN : CYAN,
            0.75,
            0.12
          )
        );
      }

      return new M.VGroup(...items);
    }

    if (mode === "plans") {
      if (P) {
        const ys = [1.68, 0.24, -1.20];

        ["Possible plans", "Check the rules", "Best plan"].forEach((v, i) => {
          const color = i === 2 ? GREEN : CYAN;

          items.push(
            rectangle(5.15, 0.90, 0, ys[i], color, CARD, 1),
            label(v, 0, ys[i], 29, color, 4.8)
          );

          if (i < 2) {
            items.push(
              arrow(0, ys[i] - 0.48, 0, ys[i + 1] + 0.48, MUTED)
            );
          }
        });
      } else {
        const xs = [-3.25, 0, 3.25];

        ["Possible plans", "Check the rules", "Best plan"].forEach((v, i) => {
          const color = i === 2 ? GREEN : CYAN;

          items.push(
            rectangle(2.76, 1.30, xs[i], 0.12, color, CARD, 1),
            label(v, xs[i], 0.12, 26, color, 2.46)
          );

          if (i < 2) {
            items.push(
              arrow(xs[i] + 1.42, 0.12, xs[i + 1] - 1.42, 0.12, MUTED)
            );
          }
        });
      }

      return new M.VGroup(...items);
    }

    if (mode === "prepare") {
      items.push(
        label("Our rules", 0, centerY + 0.66, 36, INK),
        arrow(0, centerY + 0.24, 0, centerY - 0.25, GOLD),
        label("Prepare for simplex", 0, centerY - 0.73, 32, GOLD)
      );

      return new M.VGroup(...items);
    }

    if (mode === "signs") {
      const top = P ? 1.68 : 0.85;
      const bottom = P ? -1.05 : -0.70;

      items.push(
        label("At most     At least", 0, top, 27, MUTED),
        label("≤          ≥", 0, top - 0.62, 47, GOLD),
        arrow(0, centerY + 0.06, 0, centerY - 0.40, MUTED),
        label("=", 0, bottom, 58, GREEN)
      );

      return new M.VGroup(...items);
    }

    const equalityY = P ? 1.38 : 0.83;
    const nonnegativeY = P ? -0.84 : -0.63;
    const rowH = P ? 1.55 : 1.05;

    items.push(
      rectangle(
        stageW - 0.60,
        rowH,
        0,
        equalityY,
        GREEN,
        CARD,
        1
      ),
      label(
        "Every rule uses",
        P ? -0.62 : -1.05,
        equalityY,
        29,
        INK,
        P ? 3.65 : 5.4
      ),
      label(
        "=",
        P ? 1.92 : 2.65,
        equalityY,
        49,
        GREEN
      )
    );

    if (mode === "complete") {
      items.push(
        rectangle(
          stageW - 0.60,
          rowH,
          0,
          nonnegativeY,
          CYAN,
          CARD,
          1
        ),
        label(
          "Every variable",
          P ? -0.77 : -1.08,
          nonnegativeY,
          29,
          INK,
          P ? 3.55 : 5.4
        ),
        label(
          "≥ 0",
          P ? 1.95 : 2.65,
          nonnegativeY,
          43,
          CYAN
        )
      );
    }

    return new M.VGroup(...items);
  }

  function breadTray(x, y, w, h, color, rich = false) {
    const parts = [];

    parts.push(
      rectangle(w, h, x, y, color, color, 0.80, 0.15)
    );

    parts.push(
      rectangle(
        w * 0.83,
        h * 0.74,
        x,
        y,
        color,
        WOOD,
        0.42,
        0.12
      )
    );

    for (let i = 0; i < 3; i++) {
      const bx = x + (i - 1) * w * 0.235;

      parts.push(
        rectangle(
          w * 0.18,
          h * 0.45,
          bx,
          y + h * 0.015,
          rich ? PINK : GOLD,
          rich ? PINK : "#EAC38B",
          0.96,
          w * 0.075
        ),
        line(
          bx - w * 0.045,
          y + h * 0.07,
          bx + w * 0.045,
          y - h * 0.015,
          rich ? INK : WOOD,
          1.5
        )
      );
    }

    parts.push(
      line(
        x - w * 0.35,
        y - h * 0.38,
        x + w * 0.35,
        y - h * 0.38,
        color,
        2
      )
    );

    return new M.VGroup(...parts);
  }

  function bakeryInterior(withProducts = false) {
    const items = [];
    const w = P ? 6.55 : 9.65;
    const h = P ? 5.40 : 3.02;
    const cy = P ? 0.35 : 0.15;

    items.push(
      rectangle(w, h, 0, cy, WOOD, CARD, 0.95, 0.22)
    );

    const awningY = cy + h / 2 - 0.39;
    const stripeCount = P ? 8 : 10;
    const stripeW = (w - 0.30) / stripeCount;

    for (let i = 0; i < stripeCount; i++) {
      items.push(
        rectangle(
          stripeW + 0.005,
          0.52,
          (i - (stripeCount - 1) / 2) * stripeW,
          awningY,
          i % 2 === 0 ? GOLD : WOOD,
          i % 2 === 0 ? GOLD : WOOD,
          0.72,
          0.055
        )
      );
    }

    const backY = P ? 1.05 : 0.50;

    items.push(
      rectangle(
        P ? 2.65 : 3.15,
        P ? 1.70 : 1.28,
        P ? -1.48 : -2.30,
        backY,
        WOOD,
        CARD,
        1
      )
    );

    for (let i = 0; i < 2; i++) {
      const y = backY + (i ? -0.30 : 0.30);
      const cx = P ? -1.48 : -2.30;

      items.push(
        line(cx - 1.1, y - 0.16, cx + 1.1, y - 0.16, WOOD, 3)
      );

      for (let j = 0; j < 3; j++) {
        items.push(
          rectangle(
            0.40,
            0.29,
            cx + (j - 1) * 0.64,
            y + 0.015,
            GOLD,
            GOLD,
            0.65,
            0.12
          )
        );
      }
    }

    const ovenX = P ? 1.60 : 2.35;

    items.push(
      rectangle(
        P ? 2.0 : 2.55,
        P ? 1.65 : 1.25,
        ovenX,
        backY,
        MUTED,
        CARD,
        0.98
      ),
      rectangle(
        P ? 1.60 : 2.10,
        P ? 0.95 : 0.78,
        ovenX,
        backY - 0.08,
        GOLD,
        WOOD,
        0.24
      ),
      line(
        ovenX - 0.45,
        backY + 0.43,
        ovenX + 0.45,
        backY + 0.43,
        MUTED,
        3
      )
    );

    const deskY = P ? -1.12 : -0.65;

    items.push(
      rectangle(
        w - 0.44,
        P ? 1.18 : 0.70,
        0,
        deskY - 0.19,
        WOOD,
        WOOD,
        0.49
      ),
      rectangle(
        w - 0.25,
        0.19,
        0,
        deskY + (P ? 0.45 : 0.24),
        GOLD,
        WOOD,
        0.95,
        0.08
      )
    );

    if (withProducts) {
      const tx = P ? 1.50 : 2.05;
      const ty = P ? -0.26 : -0.10;
      const tw = P ? 1.78 : 1.94;
      const th = P ? 0.98 : 0.82;

      items.push(
        breadTray(-tx, ty, tw, th, GOLD, false),
        breadTray(tx, ty, tw, th, PINK, true),
        label(
          "Standard trays",
          -tx,
          P ? -1.45 : -0.84,
          24,
          CYAN,
          P ? 2.75 : 3.6
        ),
        label(
          "Rich trays",
          tx,
          P ? -1.45 : -0.84,
          24,
          PINK,
          P ? 2.75 : 3.6
        )
      );
    } else {
      items.push(
        label("BAKERY", 0, deskY - 0.19, 31, GOLD)
      );
    }

    return new M.VGroup(...items);
  }

  function emptySlot(x, y) {
    const outer = rectangle(
      trayW,
      trayH,
      x,
      y,
      BLUE,
      BLUE,
      0.12,
      0.15
    );

    const inner = rectangle(
      trayW * 0.80,
      trayH * 0.73,
      x,
      y,
      BLUE,
      CARD,
      0.38,
      0.12
    );

    const rim = line(
      x - trayW * 0.30,
      y + trayH * 0.27,
      x + trayW * 0.30,
      y + trayH * 0.27,
      BLUE,
      2
    );

    return new M.VGroup(outer, inner, rim);
  }

  function neutralSlot(x, y) {
    return new M.VGroup(
      rectangle(
        trayW,
        trayH,
        x,
        y,
        MUTED,
        CARD,
        0.53,
        0.15
      ),
      line(
        x - trayW * 0.30,
        y + trayH * 0.27,
        x + trayW * 0.30,
        y + trayH * 0.27,
        MUTED,
        1.6
      )
    );
  }

  function counterScene(filled, neutralEmpty = false) {
    const items = [];
    const bodyY = P ? 0.40 : 0.34;
    const bodyH = P ? 4.50 : 2.72;

    items.push(
      rectangle(
        counterW,
        bodyH,
        0,
        bodyY,
        WOOD,
        CARD,
        0.78,
        0.22
      )
    );

    items.push(
      rectangle(
        counterW - 0.27,
        P ? 0.47 : 0.34,
        0,
        rowY - trayH / 2 - 0.31,
        GOLD,
        WOOD,
        0.80,
        0.10
      )
    );

    items.push(
      rectangle(
        counterW - 0.55,
        P ? 0.92 : 0.48,
        0,
        rowY - trayH / 2 - (P ? 0.96 : 0.74),
        WOOD,
        WOOD,
        0.33,
        0.10
      )
    );

    items.push(
      label(
        "STANDARD TRAYS",
        0,
        P ? 2.01 : 1.34,
        26,
        CYAN,
        counterW - 0.6
      )
    );

    for (let i = 0; i < 4; i++) {
      const x = slotX(i);

      items.push(
        i < filled
          ? breadTray(x, rowY, trayW, trayH, GOLD)
          : neutralEmpty
            ? neutralSlot(x, rowY)
            : emptySlot(x, rowY)
      );
    }

    if (P) {
      items.push(
        label("COUNTER", 0, -0.93, 23, GOLD)
      );
    }

    return new M.VGroup(...items);
  }

  function unusedPointer(i) {
    const x = slotX(i);
    const y = rowY + trayH / 2;

    return new M.VGroup(
      arrow(x + 0.12, y + 0.58, x, y + 0.09, BLUE)
    );
  }

  function countBrackets(filled) {
    const parts = [];
    const y = rowY + trayH / 2 + 0.17;

    function bracket(first, last, color) {
      const left = slotX(first) - trayW / 2;
      const right = slotX(last) + trayW / 2;

      parts.push(
        line(left, y, right, y, color, 3),
        line(left, y, left, y - 0.11, color, 3),
        line(right, y, right, y - 0.11, color, 3)
      );
    }

    if (filled > 0) {
      bracket(0, filled - 1, GOLD);
    }

    if (filled < 4) {
      bracket(filled, 3, BLUE);
    }

    return new M.VGroup(...parts);
  }

  function turnCard() {
    const w = P ? 6.65 : 9.15;
    const h = P ? 2.35 : 1.30;
    const cy = P ? -3.53 : -2.02;
    const tx = P ? -0.80 : -1.12;

    const parts = [
      rectangle(w, h, 0, cy, GOLD, CARD, 0.99, 0.22),

      label(
        "YOUR TURN",
        tx,
        cy + (P ? 0.69 : 0.39),
        27,
        GOLD,
        w - 2.4
      ),

      label(
        "x = 2. Find s.",
        tx,
        cy + (P ? 0.04 : 0.00),
        35,
        CYAN,
        w - 2.4
      ),

      label(
        "Check: x + s = 4",
        tx,
        cy - (P ? 0.65 : 0.39),
        27,
        INK,
        w - 2.4
      )
    ];

    return new M.VGroup(...parts);
  }

  function countdownDot(i, count) {
    const cx = P ? 2.28 : 3.37;
    const cy = P ? -3.53 : -2.02;
    const radius = P ? 0.57 : 0.43;
    const diameter = P ? 0.18 : 0.15;

    const a = Math.PI / 2 - 2 * Math.PI * i / count;

    return rectangle(
      diameter,
      diameter,
      cx + radius * Math.cos(a),
      cy + radius * Math.sin(a),
      GOLD,
      GOLD,
      0.96,
      diameter / 2
    );
  }

  function negativeWarning() {
    const w = P ? 5.9 : 6.8;
    const x = w / 2 - 0.60;

    return new M.VGroup(
      rectangle(
        w,
        P ? 1.12 : 1.03,
        0,
        formulaY,
        RED,
        CARD,
        0.98
      ),
      label(
        "−1 empty space",
        -0.34,
        formulaY,
        34,
        RED,
        w - 1.65
      ),
      line(x - 0.15, formulaY - 0.15, x + 0.15, formulaY + 0.15, RED, 4),
      line(x - 0.15, formulaY + 0.15, x + 0.15, formulaY - 0.15, RED, 4)
    );
  }

  // 00: Welcome to part 1 of the simplex method.
  await until(S(0));

  await change({
    main: introCard("welcome")
  });

  // 01: The simplex method finds the best plan, step by step.
  await until(S(1));

  await change({
    main: introCard("plans"),
    note: heading("FIND THE BEST PLAN", GREEN)
  });

  // 02: The rules need to be written in a special form.
  await until(S(2));

  await change({
    main: introCard("prepare"),
    note: heading("PREPARE THE RULES", GOLD)
  });

  // 03: Simplex works with equations rather than inequalities.
  await until(S(3));

  await change({
    main: introCard("signs"),
    note: heading("FROM INEQUALITIES TO EQUATIONS", GREEN)
  });

  // 04: Each rule must use an equals sign.
  await until(S(4));

  await change({
    main: introCard("equal"),
    note: heading("EVERY RULE USES EQUALS", GREEN)
  });

  // 05: Every variable must be zero or greater.
  await until(S(5));

  await change({
    main: introCard("complete"),
    note: heading("ZERO OR GREATER", CYAN)
  });

  // 06: Name the equality form.
  await until(S(6));

  await change({
    note: heading("EQUALITY FORM", GREEN),
    focus: outline(
      0,
      P ? 0.27 : 0.10,
      stageW - 0.34,
      P ? 4.12 : 2.64,
      GREEN
    )
  });

  // 07: Introduce the bakery before presenting its model.
  await until(S(7));

  await change({
    main: bakeryInterior(false),
    note: heading("THE BAKERY", GOLD),
    focus: null
  });

  // 08: Five trays in the order, standard and rich.
  await until(S(8));

  await change({
    main: bakeryInterior(true),
    note: heading("TWO TYPES OF TRAYS", GOLD),
    formula: equation([
      ["Order:", MUTED],
      ["5 trays", GOLD]
    ], GOLD, 36)
  });

  // 09: The counter has four standard-tray spaces.
  await until(S(9));

  await change({
    main: counterScene(0),
    note: heading("THE STANDARD-TRAY COUNTER", CYAN),
    formula: equation([
      ["4", GOLD],
      ["spaces", INK]
    ], CYAN, 39)
  });

  // 10: At most four standard trays.
  await until(S(10));

  await change({
    note: heading("AT MOST FOUR STANDARD TRAYS", GOLD),
    focus: counterFocus(GOLD)
  });

  // 11: Define x as the amount of standard trays.
  await until(S(11));

  await change({
    note: heading("CHOOSE THE NUMBER OF TRAYS", CYAN),
    formula: equation([
      ["x", CYAN],
      ["=", INK],
      ["number of standard trays", INK]
    ], CYAN, 32),
    focus: null
  });

  // 12: Write the original inequality.
  await until(S(12));

  await change({
    note: heading("THE COUNTER LIMIT", CYAN),
    formula: inequalityFormula()
  });

  // 13: Inequality means at most, not exactly.
  await until(S(13));

  await change({
    note: heading("AT MOST, NOT EXACTLY", GOLD),
    focus: outline(
      0,
      formulaY,
      P ? 4.55 : 4.85,
      P ? 1.30 : 1.20,
      GOLD
    )
  });

  // 14: The baker prepares three standard trays.
  await until(S(14));

  await change({
    main: counterScene(3),
    note: heading("THE BAKER PREPARES THREE", GOLD),
    formula: equation([
      ["x", CYAN],
      ["=", INK],
      ["3", GOLD]
    ], CYAN, 45),
    focus: null
  });

  // 15: Three filled spaces and one blue empty space.
  await until(S(15));

  await change({
    note: heading("THREE FILLED, ONE EMPTY", BLUE),
    focus: slotFocus(3, BLUE),
    pointer: unusedPointer(3)
  });

  // 16: Four minus three equals one.
  await until(S(16));

  await change({
    note: heading("COUNT THE EMPTY SPACES", BLUE),
    formula: equation([
      ["4", INK],
      ["−", INK],
      ["3", GOLD],
      ["=", GREEN],
      ["1", BLUE]
    ], BLUE, 45),
    pointer: null
  });

  // 17: Introduce the name and symbol for slack.
  await until(S(17));

  await change({
    note: heading("THIS UNUSED SPACE IS SLACK", BLUE),
    formula: equation([
      ["s", BLUE],
      ["=", INK],
      ["unused space", BLUE]
    ], BLUE, 36)
  });

  // 18: Here s equals one.
  await until(S(18));

  await change({
    formula: equation([
      ["s", BLUE],
      ["=", INK],
      ["1", BLUE]
    ], BLUE, 45),
    pointer: unusedPointer(3)
  });

  // 19: Count the filled and empty spaces together.
  await until(S(19));

  await change({
    note: heading("FILLED SPACES + EMPTY SPACES", INK),
    formula: equation([
      ["3", GOLD],
      ["+", INK],
      ["1", BLUE]
    ], GREEN, 43),
    focus: null,
    pointer: null,
    brackets: countBrackets(3)
  });

  // 20: Three plus one equals four, the full capacity.
  await until(S(20));

  await change({
    note: heading("ALL THE COUNTER SPACES", GREEN),
    formula: equation([
      ["3", GOLD],
      ["+", INK],
      ["1", BLUE],
      ["=", GREEN],
      ["4", INK]
    ], GREEN, 45),
    brackets: null,
    focus: counterFocus(GREEN)
  });

  // 21: Replace the numerical example with x + s = 4.
  await until(S(21));

  await change({
    note: heading("FILLED + UNUSED = CAPACITY", GREEN),
    formula: equalityFormula(),
    focus: null
  });

  // 22: Point specifically at the equals sign.
  await until(S(22));

  await change({
    focus: formulaFocus(GREEN)
  });

  // 23: Adding slack converts an at-most rule into an equation.
  await until(S(23));

  await change({
    note: heading("AT MOST → ADD SLACK", GREEN),
    focus: null,
    brackets: countBrackets(3)
  });

  // 24: Negative slack is impossible.
  await until(S(24));

  await change({
    note: heading("EMPTY SPACE CANNOT BE NEGATIVE", RED),
    formula: negativeWarning(),
    brackets: null,
    focus: slotFocus(3, BLUE)
  });

  // 25: Both s and x must be nonnegative.
  await until(S(25));

  await change({
    note: heading("ZERO OR GREATER", GREEN),
    formula: equation([
      ["x", CYAN],
      ["≥ 0", INK],
      [",", MUTED],
      ["s", BLUE],
      ["≥ 0", INK]
    ], GREEN, 40),
    focus: null
  });

  // 26: Set the student's task without displaying its answer.
  await until(S(26));

  await change({
    main: counterScene(2, true),
    note: heading("NOW THE BAKER MAKES TWO", CYAN),
    formula: equation([
      ["x", CYAN],
      ["=", INK],
      ["2", GOLD],
      ["     s = ?", BLUE]
    ], CYAN, 38)
  });

  // 27: Seven seconds of silence.
  // Keep the counter visible. Let the student count independently.
  await until(S(27));

  const dotCount = 7;

  const pauseUpdates = {
    formula: null,
    focus: null,
    note: heading("WORK IT OUT ON PAPER", GOLD),
    pause: turnCard()
  };

  for (let i = 0; i < dotCount; i++) {
    pauseUpdates["dot" + i] = countdownDot(i, dotCount);
  }

  await change(pauseUpdates);

  const pauseStart = S(27);
  const pauseEnd = E(27);
  const pauseDuration = pauseEnd - pauseStart;

  for (let i = 0; i < dotCount; i++) {
    await until(
      pauseStart + pauseDuration * (i + 1) / (dotCount + 1)
    );

    await change({
      ["dot" + i]: null
    });
  }

  // 28: Reveal the calculation and the answer.
  await until(S(28));

  const answerUpdates = {
    pause: null,
    main: counterScene(2),
    note: heading("LET US CHECK TOGETHER", GREEN),
    formula: equation([
      ["4", INK],
      ["−", INK],
      ["2", GOLD],
      ["=", GREEN],
      ["2", BLUE]
    ], BLUE, 45),
    focus: rangeFocus(2, 3, BLUE)
  };

  for (let i = 0; i < dotCount; i++) {
    answerUpdates["dot" + i] = null;
  }

  await change(answerUpdates);

  await until(
    S(28) + (E(28) - S(28)) * 0.70
  );

  await change({
    formula: equation([
      ["s", BLUE],
      ["=", INK],
      ["2", BLUE]
    ], BLUE, 45)
  });

  // 29: Verify that two filled plus two empty equals four.
  await until(S(29));

  await change({
    note: heading("TWO FILLED + TWO EMPTY", GREEN),
    formula: equation([
      ["2", GOLD],
      ["+", INK],
      ["2", BLUE],
      ["=", GREEN],
      ["4", INK]
    ], GREEN, 45),
    focus: null,
    brackets: countBrackets(2)
  });

  // 30: When every space is filled, slack is zero.
  await until(S(30));

  await change({
    main: counterScene(4),
    note: heading("THE COUNTER IS FULL", GOLD),
    formula: equation([
      ["4", INK],
      ["−", INK],
      ["4", GOLD],
      ["=", GREEN],
      ["0", BLUE]
    ], BLUE, 45),
    brackets: null,
    focus: counterFocus(GOLD)
  });

  await until(
    S(30) + (E(30) - S(30)) * 0.73
  );

  await change({
    formula: equation([
      ["s", BLUE],
      ["=", INK],
      ["0", BLUE]
    ], BLUE, 45),
    focus: null
  });

  // 31: Recap the conversion rule.
  await until(S(31));

  await change({
    main: counterScene(3),
    note: heading("AT MOST → ADD SLACK", GREEN),
    formula: equalityFormula(),
    focus: slotFocus(3, BLUE)
  });

  // 32: Slack is unused capacity and is never negative.
  await until(S(32));

  await change({
    note: heading("SLACK COUNTS WHAT IS UNUSED", BLUE),
    formula: equation([
      ["s", BLUE],
      ["≥", GREEN],
      ["0", INK]
    ], BLUE, 45),
    pointer: unusedPointer(3)
  });

  // 33: Transition to the opposite kind of inequality.
  await until(S(33));

  await change({
    note: heading("NEXT: AN AT-LEAST RULE", GOLD),
    formula: equation([
      ["At least", GOLD],
      ["→", MUTED],
      ["≥", GOLD]
    ], GOLD, 39),
    focus: null,
    pointer: null
  });

  // Clean the stage completely before Step 02.
  await until(Math.max(S(33), E(33) - 0.65));

  const remaining = Array.from(layers.values());

  if (remaining.length) {
    await play(
      ...remaining.map(obj => new M.FadeOut(obj))
    );
  }

  layers.clear();
}
