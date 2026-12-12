// STEP 01
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // V6 — Turn Plans into Points
  // Self-contained vector artwork using the supplied engine API.
  // Bakery scenery is illustrated procedurally rather than photorealistic.
  // The global cyan/pink variable convention takes priority over the
  // blue/orange colours suggested in the individual picture description.

  const X = C.cyan || '#38D9F5';
  const Y = '#FB923C'; // orange: the narration says orange
  const GOLD = '#F8CC79';
  const WHITE = C.ink;
  const MUTED = C.muted;
  const DARK = '#172333';
  const STEEL = '#829BAF';
  const WOOD = '#92603C';
  const LIGHTWOOD = '#D5A477';
  const GRID = '#334557';

  const v = (x, y) => [x, y, 0];

  function rr(x, y, w, h, fill, stroke = fill, sw = 1, r = 0.12, opacity = 1) {
    const a = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: r,
      color: stroke,
      strokeWidth: sw
    });
    a.setFill(fill, opacity);
    a.moveTo(v(x, y));
    return a;
  }

  function disk(x, y, r, color, opacity = 1) {
    const a = new M.Dot({
      point: v(x, y),
      radius: r,
      color
    });
    a.setFill(color, opacity);
    return a;
  }

  function line(a, b, color, width = 2) {
    return new M.Line({
      start: a,
      end: b,
      color,
      strokeWidth: width
    });
  }

  function dash(a, b, color, width = 2) {
    return new M.DashedLine({
      start: a,
      end: b,
      color,
      strokeWidth: width
    });
  }

  function txt(s, x, y, size = 23, color = WHITE, bold = false, maxw = Infinity) {
    const a = T(s, size, color, bold);
    if (a.getWidth() > maxw) a.scale(maxw / a.getWidth());
    a.moveTo(v(x, y));
    return a;
  }

  const group = (...a) => new M.VGroup(...a);
  const fadeIn = (a, t = 0.7) => new M.FadeIn(a, { runTime: t });
  const fadeOut = (a, t = 0.6) => new M.FadeOut(a, { runTime: t });

  // ------------------------------------------------------------
  // ARTWORK: polished baking trays
  // ------------------------------------------------------------

  function tray(x, y, color, k = 1, rich = false) {
    const a = [
      // Soft shadow.
      rr(x, y - 0.07 * k, 1.34 * k, 0.78 * k,
        '#09111B', '#09111B', 0, 0.12 * k, 0.50),

      // Outer coloured enamel and inset baking surface.
      rr(x, y, 1.34 * k, 0.78 * k,
        color, color, 1.5, 0.12 * k, 0.95),

      rr(x, y + 0.025 * k, 1.15 * k, 0.59 * k,
        rich ? '#623B3D' : '#31566B',
        '#E1E9EF', 0.8, 0.08 * k),

      // Metallic highlights.
      line(
        v(x - 0.51 * k, y + 0.33 * k),
        v(x + 0.51 * k, y + 0.33 * k),
        '#E8F7FC', 1.4
      ),

      // Handles.
      rr(x - 0.73 * k, y, 0.18 * k, 0.24 * k,
        color, color, 1, 0.04 * k),

      rr(x + 0.73 * k, y, 0.18 * k, 0.24 * k,
        color, color, 1, 0.04 * k)
    ];

    // Golden baked portions with subtle highlights and crust.
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        const bx = x + (c - 1) * 0.32 * k;
        const by = y + (0.5 - r) * 0.25 * k;

        a.push(
          rr(bx, by, 0.265 * k, 0.195 * k,
            rich ? '#AE7150' : '#DB9F51',
            rich ? '#DDA17A' : '#F5CD89',
            0.75, 0.06 * k),

          line(
            v(bx - 0.065 * k, by + 0.035 * k),
            v(bx + 0.055 * k, by + 0.035 * k),
            rich ? '#EAB18B' : '#FFE4AF', 0.9
          )
        );

        if (rich) {
          a.push(
            disk(bx - 0.035 * k, by - 0.025 * k,
              0.025 * k, '#57352A'),
            disk(bx + 0.055 * k, by + 0.015 * k,
              0.025 * k, '#57352A')
          );
        }
      }
    }

    return group(...a);
  }

  function coin(x, y, k = 1) {
    return group(
      disk(x, y - 0.025 * k, 0.15 * k, '#9D692C'),
      disk(x, y, 0.15 * k, GOLD),
      disk(x, y, 0.109 * k, '#EAB460'),
      disk(x - 0.035 * k, y + 0.045 * k,
        0.028 * k, '#FFF0BE')
    );
  }

  // ------------------------------------------------------------
  // ARTWORK: warm bakery interior
  // ------------------------------------------------------------

  function bakery() {
    const W = P ? 7.05 : 12.45;
    const H = P ? 8.80 : 4.90;
    const cy = P ? -0.10 : -0.25;

    const wx = P ? -1.65 : -3.65;
    const wy = P ? 2.10 : 0.80;
    const ww = P ? 2.65 : 3.45;
    const wh = P ? 3.20 : 2.30;

    const sx = P ? 1.65 : 3.65;
    const sy = P ? 2.10 : 0.80;

    const counterY = P ? -2.25 : -1.55;
    const counterH = P ? 1.30 : 0.85;

    const a = [
      // Warm plaster interior.
      rr(0, cy, W, H, '#D6BE9F', '#E6D0B6',
        1.5, 0.22),

      rr(0, cy + H / 2 - 0.25, W - 0.12, 0.35,
        '#E9D5BC', '#E9D5BC', 0, 0.10),

      // Sunlit window with sky and distant greenery.
      rr(wx, wy, ww + 0.20, wh + 0.20,
        '#9C795C', '#F7E4C8', 2, 0.16),

      rr(wx, wy, ww, wh,
        '#C9E6EB', '#F6E7D1', 1.5, 0.10),

      disk(wx - ww * 0.23, wy + wh * 0.25,
        0.34, '#FFF1BA', 0.95),

      rr(wx, wy - wh * 0.36, ww - 0.10, wh * 0.22,
        '#91B5A1', '#91B5A1', 0, 0.06),

      rr(wx, wy - wh * 0.17, ww - 0.10, wh * 0.16,
        '#B0CBB6', '#B0CBB6', 0, 0.06),

      // Window mullions.
      line(v(wx, wy - wh / 2), v(wx, wy + wh / 2),
        '#F8EAD6', 6),

      line(v(wx - ww / 2, wy), v(wx + ww / 2, wy),
        '#F8EAD6', 6),

      // Recessed wooden shelving.
      rr(sx, sy, ww + 0.22, wh + 0.20,
        '#70513F', '#A27A57', 2, 0.12),

      rr(sx, sy, ww, wh,
        '#A98565', '#A98565', 0, 0.06)
    ];

    // Ingredient jars on the upper shelf.
    for (let i = 0; i < 3; i++) {
      const jx = sx + (i - 1) * ww * 0.27;
      const jy = sy + wh * 0.19;

      a.push(
        rr(jx, jy, 0.43, 0.62,
          '#F3E4CD', '#FFF0D8', 1.2, 0.09),

        rr(jx, jy + 0.32, 0.48, 0.12,
          '#8A6546', '#8A6546', 1, 0.03),

        rr(jx, jy - 0.02, 0.31, 0.20,
          '#E5CBA4', '#E5CBA4', 0, 0.02)
      );
    }

    // Crockery on the lower shelf.
    for (let i = 0; i < 3; i++) {
      a.push(
        rr(sx + (i - 1) * ww * 0.24,
          sy - wh * 0.27, 0.53, 0.31,
          '#F2E7D5', '#FFF4E2', 1.2, 0.10)
      );
    }

    a.push(
      rr(sx, sy - wh * 0.02, ww + 0.10, 0.12,
        '#79543D', '#C7A17D', 1.5, 0.025),

      rr(sx, sy - wh * 0.40, ww + 0.10, 0.12,
        '#79543D', '#C7A17D', 1.5, 0.025),

      // Counter base and polished wooden worktop.
      rr(0, counterY - counterH / 2, W - 0.12, counterH,
        WOOD, '#AD815C', 1.5, 0.12),

      rr(0, counterY + 0.05, W - 0.02, 0.30,
        LIGHTWOOD, '#FFE2B9', 2, 0.07),

      line(
        v(-W / 2 + 0.24, counterY - 0.08),
        v(W / 2 - 0.24, counterY - 0.08),
        '#70492E', 2
      )
    );

    // Fine cabinetry detailing.
    for (let i = 1; i < 6; i++) {
      const x = -W / 2 + i * W / 6;

      a.push(
        line(
          v(x, counterY - 0.18),
          v(x, counterY - counterH + 0.14),
          '#775036', 1.4
        )
      );
    }

    return group(...a);
  }

  // ------------------------------------------------------------
  // ARTWORK: product and earnings cards
  // ------------------------------------------------------------

  const cardX = P ? 1.66 : 2.15;
  const cardY = P ? -1.18 : -0.77;
  const cardW = P ? 2.95 : 3.65;

  function productCard(x, color, name, rich) {
    return group(
      rr(x, cardY - 0.04, cardW, 1.86,
        '#0B1420', '#0B1420', 0, 0.20, 0.45),

      rr(x, cardY, cardW, 1.86,
        DARK, color, 1.8, 0.20, 0.98),

      tray(x, cardY + 0.25, color, P ? 0.92 : 1.03, rich),

      txt(name, x, cardY - 0.60, P ? 24 : 27,
        color, true, cardW - 0.35)
    );
  }

  function earnings(x, amount, color) {
    const ey = P ? -3.10 : -2.13;
    const a = [
      rr(x, ey, cardW, 0.72,
        DARK, color, 1.4, 0.13),

      txt(`${amount} coins / tray`, x + 0.38, ey,
        P ? 21 : 24, GOLD, true, cardW - 0.95)
    ];

    for (let i = 0; i < amount; i++) {
      a.push(
        coin(
          x - cardW / 2 + 0.22 + i * 0.19,
          ey,
          0.74
        )
      );
    }

    return group(...a);
  }

  const room = bakery();
  const standard = productCard(-cardX, X, 'Standard trays', false);
  const rich = productCard(cardX, Y, 'Rich trays', true);
  const standardPay = earnings(-cardX, 3, X);
  const richPay = earnings(cardX, 2, Y);

  // ------------------------------------------------------------
  // ARTWORK: ingredients and mixer
  // ------------------------------------------------------------

  function ingredientJar(x, y, color, label) {
    return group(
      rr(x, y - 0.03, 1.10, 1.47,
        '#16212D', '#16212D', 0, 0.18, 0.5),

      rr(x, y, 1.10, 1.47,
        '#E7D3B4', '#FFF1D9', 1.8, 0.18),

      rr(x, y - 0.13, 0.88, 0.96,
        '#DFC29B', '#DFC29B', 0, 0.09),

      rr(x, y + 0.77, 1.18, 0.21,
        '#9A7656', '#D7B08D', 1.5, 0.05),

      rr(x, y, 0.98, 0.45,
        DARK, color, 1.3, 0.08),

      txt(label, x, y, 17, color, true, 0.86)
    );
  }

  function mixer(x, y, k = 1) {
    return group(
      rr(x, y - 1.01 * k, 3.10 * k, 0.30 * k,
        '#354655', '#A0B3C0', 1.5, 0.08 * k),

      rr(x + 0.91 * k, y, 0.53 * k, 1.85 * k,
        STEEL, '#DBE7EE', 1.8, 0.13 * k),

      rr(x, y + 0.91 * k, 2.44 * k, 0.57 * k,
        '#9AB0C2', '#E1EDF5', 2, 0.18 * k),

      rr(x - 0.68 * k, y + 0.91 * k, 0.48 * k, 0.24 * k,
        '#263848', '#B9D0DF', 1.2, 0.06 * k),

      disk(x + 0.87 * k, y + 0.90 * k,
        0.075 * k, '#9EE6BB'),

      line(
        v(x - 0.45 * k, y + 0.62 * k),
        v(x - 0.45 * k, y + 0.03 * k),
        '#DCE6ED', 5
      ),

      new M.Arc({
        radius: 0.23 * k,
        startAngle: Math.PI,
        angle: Math.PI,
        color: '#DCE6ED',
        strokeWidth: 3
      }).moveTo(v(x - 0.45 * k, y + 0.04 * k)),

      rr(x - 0.40 * k, y - 0.43 * k, 1.76 * k, 0.83 * k,
        '#98ABBA', '#E3EDF4', 2, 0.24 * k),

      rr(x - 0.40 * k, y - 0.09 * k, 1.80 * k, 0.17 * k,
        '#CFDEE8', '#F1F7FA', 1.5, 0.06 * k),

      line(
        v(x - 1.02 * k, y - 0.30 * k),
        v(x - 0.82 * k, y - 0.66 * k),
        '#E7EFF5', 2
      )
    );
  }

  const equipment = group(
    rr(0, P ? 0.1 : -0.15,
      P ? 6.70 : 9.10, P ? 4.70 : 4.00,
      '#1C2B39', '#475C6C', 1.5, 0.24),

    ingredientJar(P ? -2.35 : -3.05, -0.32, X, 'Standard'),
    ingredientJar(P ? 2.35 : 3.05, -0.32, Y, 'Rich'),

    mixer(0, 0.23, P ? 0.98 : 1.22),

    txt('Ingredients', P ? -2.35 : -3.05, -1.37,
      19, MUTED, true, 1.55),

    txt('Ingredients', P ? 2.35 : 3.05, -1.37,
      19, MUTED, true, 1.55),

    txt('Mixer', 0, -1.63, 24, WHITE, true)
  );

  const goal = txt(
    'Most coins possible',
    0, P ? 3.05 : 2.08,
    P ? 34 : 30, GOLD, true,
    FW - 1.30
  );

  // ------------------------------------------------------------
  // GRAPH: identical coordinate system to Step 02
  // ------------------------------------------------------------

  const U = P ? 0.90 : 0.76;
  const OX = P ? -2.65 : -5.35;
  const OY = P ? -3.55 : -1.95;
  const LIMIT = 5.5;

  const q = (x, y) => v(OX + U * x, OY + U * y);

  const GX = P ? 0 : 3.35;
  const GY = P ? 3.25 : 0.08;

  const horizontal = line(q(0, 0), q(LIMIT, 0), X, 3.5);
  const vertical = line(q(0, 0), q(0, LIMIT), Y, 3.5);

  const xArrow = group(
    line(q(LIMIT, 0), q(LIMIT - 0.16, 0.11), X, 3),
    line(q(LIMIT, 0), q(LIMIT - 0.16, -0.11), X, 3)
  );

  const yArrow = group(
    line(q(0, LIMIT), q(-0.11, LIMIT - 0.16), Y, 3),
    line(q(0, LIMIT), q(0.11, LIMIT - 0.16), Y, 3)
  );

  const xTicks = [];
  const yTicks = [];
  const gridLines = [];

  for (let i = 1; i <= 5; i++) {
    xTicks.push(
      line(q(i, -0.075), q(i, 0.075), X, 1.8),
      txt(String(i), q(i, 0)[0], OY - 0.25,
        P ? 23 : 21, X, true)
    );

    yTicks.push(
      line(q(-0.075, i), q(0.075, i), Y, 1.8),
      txt(String(i), OX - 0.29, q(0, i)[1],
        P ? 23 : 21, Y, true)
    );

    gridLines.push(
      line(q(i, 0.10), q(i, 5.38), GRID, 1.2),
      line(q(0.10, i), q(5.38, i), GRID, 1.2)
    );
  }

  const xMarks = group(...xTicks);
  const yMarks = group(...yTicks);
  const grid = group(...gridLines);

  const zero = txt('0', OX - 0.24, OY - 0.25,
    P ? 23 : 21, WHITE, true);

  const xTitlePos = v(OX + 2.75 * U, OY - 0.72);
  // y title stands beside the y axis (rotated), never in the title band
  const yTitlePos = v(OX - 0.72, OY + 2.75 * U);

  const xTitlePlain = txt(
    'Standard trays per day',
    xTitlePos[0], xTitlePos[1],
    P ? 25 : 22, X, true, P ? 5.70 : 4.70
  );

  const yTitlePlain = txt(
    'Rich trays per day',
    yTitlePos[0], yTitlePos[1],
    P ? 25 : 22, Y, true, P ? 5.70 : 4.70
  );

  const xTitle = txt(
    'x = Standard trays per day',
    xTitlePos[0], xTitlePos[1],
    P ? 25 : 22, X, true, P ? 5.70 : 4.70
  );

  const yTitle = txt(
    'y = Rich trays per day',
    yTitlePos[0], yTitlePos[1],
    P ? 25 : 22, Y, true, P ? 5.70 : 4.70
  );

  for (const t of [yTitlePlain, yTitle]) {
    if (t.getWidth() > 5.2 * U) t.scale(5.2 * U / t.getWidth());
    t.rotate(Math.PI / 2);
    t.moveTo(yTitlePos);
  }

  function glowPoint(x, y, color = GOLD, k = 1) {
    const p = q(x, y);

    return group(
      disk(p[0], p[1], 0.25 * k, color, 0.07),
      disk(p[0], p[1], 0.18 * k, color, 0.15),
      disk(p[0], p[1], 0.125 * k, color, 0.32),
      disk(p[0], p[1], 0.085 * k, color, 1),
      disk(p[0] - 0.020 * k, p[1] + 0.023 * k,
        0.024 * k, '#FFF9E9', 1)
    );
  }

  function planCard() {
    const w = P ? 5.80 : 4.65;
    const h = P ? 2.20 : 2.65;

    return group(
      rr(GX, GY, w, h,
        DARK, GOLD, 1.8, 0.22, 0.98),

      txt('Daily plan', GX, GY + h / 2 - 0.32,
        20, MUTED, true),

      txt('(2, 1)', GX, GY + 0.34,
        P ? 42 : 44, GOLD, true),

      tray(GX - 1.10, GY - 0.48, X, 0.68, false),
      tray(GX - 0.02, GY - 0.48, X, 0.68, false),
      tray(GX + 1.10, GY - 0.48, Y, 0.68, true),

      txt('2 standard', GX - 0.56, GY - 0.97,
        19, X, true, 2.10),

      txt('1 rich', GX + 1.10, GY - 0.97,
        19, Y, true, 1.05)
    );
  }

  // ------------------------------------------------------------
  // SENTENCE-SYNCHRONISED ANIMATION (re-synced to script.v5)
  // ------------------------------------------------------------

  // Teacher beat: a calm pulse on items that are already on screen.
  async function calm(i, targets, color = GOLD, cap = 1.1, k = 1.04) {
    await until(S(i));
    const list = targets.filter(Boolean);
    if (!list.length) return;
    const t = Math.max(0.3, Math.min(cap, (E(i) - S(i)) * 0.6));
    await play(new M.LaggedStart(
      list.map(o => new M.Indicate(o, { color, scaleFactor: k })),
      { lagRatio: 0.2, runTime: t }
    ));
  }

  function card(lines, color = GOLD) {
    const w = P ? 5.80 : 4.60;
    const h = 0.55 + lines.length * 0.50;
    const top = GY + h / 2 - 0.52;
    return group(
      rr(GX, GY, w, h, DARK, color, 1.5, 0.19),
      ...lines.map(([s, c], j) =>
        txt(s, GX, top - j * 0.50, P ? 29 : 28, c, true, w - 0.4))
    );
  }

  // 0 — Imagine that you own a small bakery.
  await until(S(0));
  await play(fadeIn(room, 1.5));

  // 1-2 — Today: the best daily plan; draw plans, limits, best plan.
  await calm(1, [room], GOLD, 1.0, 1.02);
  await calm(2, [room], WHITE, 1.0, 1.02);

  // 3 — Two products: standard trays and rich trays.
  await until(S(3));
  await play(
    new M.LaggedStart(
      [fadeIn(standard), fadeIn(rich)],
      { lagRatio: 0.22, runTime: 1.35 }
    )
  );

  // 4 — Look at the cards: blue = standard, orange = rich.
  await until(S(4));
  await calm(4, [standard], X, 0.8);
  await play(new M.Indicate(rich, { color: Y, scaleFactor: 1.04, runTime: 0.8 }));

  // 5 — Three coins and two coins.
  await until(S(5));
  await play(
    new M.LaggedStart(
      [fadeIn(standardPay), fadeIn(richPay)],
      { lagRatio: 0.23, runTime: 1.20 }
    )
  );

  // 6 — Which one earns more? The standard tray.
  await calm(6, [standardPay], GOLD, 1.0, 1.08);

  // 7 — Why not only standard trays? Limits.
  await calm(7, [standard], X, 0.9);

  // 8 — Ingredients and mixer limit production.
  await until(S(8));
  await play(
    fadeOut(room),
    fadeOut(standard),
    fadeOut(rich),
    fadeOut(standardPay),
    fadeOut(richPay)
  );
  await play(fadeIn(equipment, 0.85));

  // 9 — One limit at a time, in the next steps.
  await calm(9, [equipment], WHITE, 1.0, 1.02);

  // 10 — Goal: most coins.
  await until(S(10));
  await play(fadeIn(goal, 0.75));

  // 11 — Turn a plan into a picture: the graph.
  await until(S(11));
  await play(fadeOut(equipment), fadeOut(goal));
  await play(fadeIn(grid, 0.9), fadeIn(zero, 0.9));

  // 12 — Across the bottom: standard trays.
  await until(S(12));
  await play(
    new M.Create(horizontal, { runTime: 0.85 }),
    fadeIn(xArrow),
    fadeIn(xMarks),
    fadeIn(xTitlePlain)
  );

  // 13 — Up the side: rich trays.
  await until(S(13));
  await play(
    new M.Create(vertical, { runTime: 0.90 }),
    fadeIn(yArrow),
    fadeIn(yMarks),
    fadeIn(yTitlePlain)
  );

  // 14 — Name the two variables.
  await until(S(14));
  await play(
    new M.Transform(xTitlePlain, xTitle, { runTime: 0.8 }),
    new M.Transform(yTitlePlain, yTitle, { runTime: 0.8 })
  );

  // 15 — x goes across, y goes up.
  await calm(15, [horizontal, xTitlePlain], X, 1.0);
  await play(new M.Indicate(yTitlePlain, { color: Y, scaleFactor: 1.04, runTime: 0.7 }));

  // 16 — One plan: two standard trays and one rich tray.
  const planAsk = card([['2 standard', X], ['1 rich', Y]]);
  await until(S(16));
  await play(fadeIn(planAsk, 0.7));

  // 17 — Start at zero.
  const origin = glowPoint(0, 0, WHITE, 0.75);
  const cursor = glowPoint(0, 0, X);
  await until(S(17));
  await play(fadeIn(origin, 0.5), fadeIn(cursor, 0.5));
  await play(new M.Indicate(origin, { color: WHITE, scaleFactor: 1.5, runTime: 0.7 }));

  // 18 — Two steps right.
  const xWalk = line(q(0, 0), q(2, 0), X, 7);
  const t1 = tray(OX + 0.17, OY + 0.29, X, 0.36, false);
  const t2 = tray(OX + 0.17, OY + 0.29, X, 0.36, false);
  const xCount = txt('2 standard trays', GX, GY, P ? 31 : 29, X, true, P ? 5.70 : 4.40);

  await until(S(18));
  await play(fadeOut(planAsk, 0.3), fadeIn(t1, 0.3));
  await play(
    new M.Transform(t1, tray(q(1, 0)[0], OY + 0.30, X, 0.36, false), { runTime: 0.62 }),
    new M.Transform(cursor, glowPoint(1, 0, X), { runTime: 0.62 })
  );
  await play(fadeIn(t2, 0.25));
  await play(
    new M.Transform(t2, tray(q(2, 0)[0], OY + 0.30, X, 0.36, false), { runTime: 0.62 }),
    new M.Transform(cursor, glowPoint(2, 0, X), { runTime: 0.62 }),
    new M.Create(xWalk, { runTime: 0.62 }),
    fadeIn(xCount, 0.55)
  );

  // 19 — One step up.
  const yWalk = line(q(2, 0), q(2, 1), Y, 5);
  const ty = tray(q(2, 0)[0] + 0.40, q(2, 0)[1] + 0.12, Y, 0.36, true);
  const yCount = txt('1 rich tray', GX, GY, P ? 31 : 29, Y, true, P ? 5.70 : 4.40);

  await until(S(19));
  await play(fadeOut(t1, 0.35), fadeOut(t2, 0.35), fadeOut(xCount, 0.35), fadeIn(ty, 0.35));
  await play(
    new M.Create(yWalk, { runTime: 1.00 }),
    new M.Transform(cursor, glowPoint(2, 1, Y), { runTime: 1.00 }),
    new M.Transform(ty, tray(q(2, 1)[0] + 0.40, q(2, 1)[1], Y, 0.36, true), { runTime: 1.00 }),
    fadeIn(yCount)
  );

  // 20 — The glowing point (2, 1).
  const xGuide = dash(q(2, 0), q(2, 1), X, 2.2);
  const yGuide = dash(q(0, 1), q(2, 1), Y, 2.2);
  const pointLabel = txt('(2, 1)', q(2, 1)[0] + 0.78, q(2, 1)[1] + 0.38, P ? 29 : 27, GOLD, true);
  const finalPoint = glowPoint(2, 1, GOLD, 1.18);

  await until(S(20));
  await play(
    fadeOut(ty, 0.35), fadeOut(yWalk, 0.35), fadeOut(xWalk, 0.35),
    fadeOut(origin, 0.35), fadeOut(yCount, 0.35)
  );
  await play(
    new M.Create(xGuide, { runTime: 0.8 }),
    new M.Create(yGuide, { runTime: 0.8 }),
    new M.Transform(cursor, finalPoint, { runTime: 0.8 }),
    fadeIn(pointLabel)
  );

  // 21 — First number x, second number y.
  await calm(21, [xGuide], X, 0.8);
  await play(new M.Indicate(yGuide, { color: Y, scaleFactor: 1.04, runTime: 0.8 }));

  // 22 — So this point means two standard and one rich.
  const plan = planCard();
  await until(S(22));
  await play(fadeIn(plan, 0.95));

  // 23 — Ask yourself: what plan is the point (1, 2)?
  const ask = card([['(1, 2)  =  ?', GOLD]]);
  await until(S(23));
  await play(fadeOut(plan, 0.45));
  await play(fadeIn(ask, 0.6));

  // 24 — One standard, two rich: one right, two up.
  const p12 = glowPoint(1, 2, '#A6BBCB', 1.0);
  const g12x = dash(q(1, 0), q(1, 2), X, 2.2);
  const g12y = dash(q(0, 2), q(1, 2), Y, 2.2);
  const l12 = txt('(1, 2)', q(1, 2)[0] - 0.05, q(1, 2)[1] + 0.45, P ? 27 : 25, '#C9D6E0', true);
  const answer = card([['1 standard', X], ['2 rich', Y]], '#A6BBCB');
  await until(S(24));
  await play(fadeOut(ask, 0.4), fadeIn(answer, 0.6));
  await play(
    new M.Create(g12x, { runTime: 0.8 }),
    new M.Create(g12y, { runTime: 0.8 }),
    fadeIn(p12, 0.8), fadeIn(l12, 0.8)
  );

  // 25 — Every point on the graph is a different daily plan.
  const samples = [
    [0.8, 2.4],
    [1.8, 3.4],
    [3.2, 1.8],
    [3.8, 3.5],
    [4.5, 2.6]
  ].map(([x, y]) => glowPoint(x, y, '#A6BBCB', 0.54));
  const everyPoint = txt('Every point is a plan', GX, GY, P ? 30 : 28, WHITE, true, P ? 5.85 : 4.45);

  await until(S(25));
  await play(
    fadeOut(answer, 0.45), fadeOut(p12, 0.45), fadeOut(g12x, 0.45),
    fadeOut(g12y, 0.45), fadeOut(l12, 0.45)
  );
  await play(
    new M.LaggedStart(samples.map(a => fadeIn(a, 0.55)), { lagRatio: 0.15, runTime: 1.45 }),
    fadeIn(everyPoint, 0.75)
  );

  // 26 — Remember: a point is a plan. Across is x, up is y.
  await calm(26, [cursor, everyPoint], GOLD, 0.9);
  await play(
    new M.Indicate(horizontal, { color: X, scaleFactor: 1.02, runTime: 0.6 }),
    new M.Indicate(vertical, { color: Y, scaleFactor: 1.02, runTime: 0.6 })
  );

  // 27 — Not every point is possible. Next: the first limit.
  const question = group(
    rr(GX, GY, P ? 5.80 : 4.60, 1.40, DARK, GOLD, 1.5, 0.19),
    txt('Which plans', GX, GY + 0.23, P ? 30 : 29, GOLD, true),
    txt('are possible?', GX, GY - 0.24, P ? 30 : 29, WHITE, true)
  );

  await until(S(27));
  await play(fadeOut(everyPoint, 0.45), ...samples.map(a => fadeOut(a, 0.55)));
  await play(fadeIn(question, 0.75));

  // Leave a completely empty stage for Step 02.
  await until(Math.max(S(27), E(27) - 0.80));
  await play(
    ...[
      horizontal, vertical, xArrow, yArrow,
      xMarks, yMarks, zero, grid,
      xTitlePlain, yTitlePlain,
      xGuide, yGuide, cursor, pointLabel,
      question
    ].map(a => fadeOut(a, 0.72))
  );
}
