// STEP 01
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Procedural bakery artwork: layered vector shapes, warm lighting,
  // wooden counters and illustrated trays. No external image assets.
  // Designed against the supplied engine API; browser rendering not tested.

  const X = C.cyan;
  const Y = C.pink || "#F472B6";
  const V = C.violet;
  const G = C.green;
  const A = C.amber;
  const INK = C.ink;
  const MUT = C.muted;
  const CARD = C.card;

  const GOLD = "#F6C879";
  const WOOD = "#79503A";
  const WOOD_LIGHT = "#B98559";
  const CREAM = "#F8DFB5";
  const DARK = "#35251F";

  const W = P ? 6.8 : 12.5;
  const H = P ? 9.5 : 4.76;

  const pt = (x, y) => [x, y, 0];
  const group = (...items) => new M.VGroup(...items.flat(Infinity));

  function text(s, size, color, x, y, maxWidth = W - 0.4, bold = false) {
    const t = T(s, size, color, bold);
    const w = t.getWidth();
    if (w > maxWidth) t.scale(maxWidth / w);
    t.moveTo(pt(x, y));
    return t;
  }

  function rect(w, h, x, y, fill, stroke = fill, opacity = 1, sw = 1, r = 0.16) {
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

  function tag(s, color, x, y, size = 22, maxWidth = W - 0.5) {
    const q = pill(s, color, size);
    if (q.getWidth() > maxWidth) q.scale(maxWidth / q.getWidth());
    q.moveTo(pt(x, y));
    return q;
  }

  function coin(x, y, k = 1) {
    return group(
      circle(0.22 * k, x + 0.025 * k, y - 0.035 * k, "#8E572D"),
      circle(0.22 * k, x, y, GOLD, 1, "#DFA34E", 2),
      circle(0.15 * k, x, y, GOLD, 0.15, "#FFF0BC", 1.3),
      line(
        x - 0.065 * k, y + 0.075 * k,
        x + 0.065 * k, y + 0.075 * k,
        "#FFF0BC", 1.6
      ),
      line(
        x - 0.065 * k, y - 0.075 * k,
        x + 0.065 * k, y - 0.075 * k,
        "#C0873D", 1.6
      )
    );
  }

  // A bakery tray viewed slightly from above.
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
      const base = rich ? "#885033" : "#C88C47";
      const top = rich ? "#BD7952" : "#F2C477";

      parts.push(
        circle(
          0.176 * k, bx, y - 0.012 * k,
          "#452C23", 0.8
        ),
        circle(
          0.163 * k, bx, y + 0.028 * k,
          base, 1, "#71482F", 0.8
        ),
        circle(
          0.133 * k, bx - 0.018 * k, y + 0.061 * k,
          top
        ),
        line(
          bx - 0.064 * k, y + 0.092 * k,
          bx + 0.043 * k, y + 0.035 * k,
          rich ? "#E2A879" : "#FFF0B9",
          1.4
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

  function stock(x, y, color, k = 1) {
    return group(
      rect(
        0.57 * k, 0.70 * k,
        x, y - 0.05 * k,
        DARK, DARK, 0.5, 0, 0.10 * k
      ),
      rect(
        0.56 * k, 0.68 * k,
        x, y,
        color, color, 0.84, 1.5, 0.10 * k
      ),
      rect(
        0.37 * k, 0.12 * k,
        x, y + 0.37 * k,
        CREAM, color, 1, 1, 0.04 * k
      ),
      rect(
        0.34 * k, 0.25 * k,
        x, y - 0.015 * k,
        "#FFF0D6", "#FFF0D6", 0.85, 0, 0.04 * k
      ),
      line(
        x - 0.10 * k, y - 0.015 * k,
        x + 0.10 * k, y - 0.015 * k,
        color, 1.5
      )
    );
  }

  function slot(x, y, color = V, k = 1) {
    return group(
      rect(
        0.61 * k, 0.68 * k,
        x, y - 0.035 * k,
        DARK, DARK, 0.65, 0, 0.10 * k
      ),
      rect(
        0.59 * k, 0.66 * k,
        x, y,
        color, color, 0.23, 1.8, 0.10 * k
      ),
      circle(
        0.18 * k, x, y,
        color, 0.22, color, 1.7
      ),
      line(
        x - 0.075 * k, y,
        x + 0.075 * k, y,
        color, 1.6
      )
    );
  }

  function trayRow(n, x, y, color, k = 1, rich = false) {
    const spacing = 1.65 * k;
    return group(
      Array.from({ length: n }, (_, j) =>
        tray(
          x + (j - (n - 1) / 2) * spacing,
          y, color, k, rich
        )
      )
    );
  }

  // Track only top-level scene objects. Never regroup visible objects.
  let active = [];

  async function enter(...items) {
    const q = items.flat().filter(Boolean);
    if (!q.length) return;

    await play(...q.map(m =>
      new M.FadeIn(m, { runTime: 0.42 })
    ));

    active.push(...q);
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
  // Bakery interior
  // ------------------------------------------------------------

  function bakery() {
    const wy = P ? 2.65 : 1.18;
    const ww = P ? 4.65 : 5.6;
    const wh = P ? 2.65 : 1.65;
    const cy = P ? -0.68 : -0.73;
    const top = cy + 0.16;

    const parts = [
      rect(W, H, 0, 0, "#382B28", "#896548", 0.98, 1.7, 0.24),

      // Window frame, warm sky and sunlight.
      rect(ww + 0.19, wh + 0.19, 0, wy, WOOD, WOOD_LIGHT, 1, 2),
      rect(ww, wh, 0, wy, "#D8BA85", CREAM, 1, 1),

      circle(P ? 0.51 : 0.36, ww * 0.29, wy + wh * 0.19, "#FFF0BD"),

      rect(
        ww - 0.04, wh * 0.29,
        0, wy - wh * 0.34,
        "#C5A577", "#C5A577", 1, 0, 0.03
      ),

      line(0, wy - wh / 2, 0, wy + wh / 2, WOOD, 4),
      line(-ww / 2, wy, ww / 2, wy, WOOD, 4),

      // Counter front and polished wooden top.
      rect(
        W - 0.45, P ? 2.35 : 1.55,
        0, P ? -1.88 : -1.58,
        WOOD, WOOD_LIGHT, 1, 1.4
      ),

      rect(
        W - 0.22, 0.38,
        0, cy,
        WOOD_LIGHT, "#D2A275", 1, 1.8, 0.10
      ),

      line(
        -W / 2 + 0.28, top,
        W / 2 - 0.28, top,
        "#EDC49A", 2.3
      )
    ];

    const panelCount = P ? 3 : 5;
    const panelW = (W - 0.9) / panelCount;

    for (let i = 0; i < panelCount; i++) {
      const px = (i - (panelCount - 1) / 2) * panelW;

      parts.push(
        rect(
          panelW - 0.13, P ? 1.72 : 0.93,
          px, P ? -1.98 : -1.72,
          "#6D4735", "#AD7953", 0.8, 1.4, 0.08
        )
      );
    }

    if (!P) {
      for (const sx of [-4.65, 4.65]) {
        parts.push(
          rect(2.65, 0.15, sx, 1.23, WOOD_LIGHT),
          rect(2.65, 0.15, sx, 0.20, WOOD_LIGHT),

          stock(sx - 0.70, 1.62, "#CEAB77", 0.68),
          stock(sx, 1.62, "#A88A62", 0.68),
          stock(sx + 0.70, 1.62, "#CEAB77", 0.68),

          tray(sx - 0.65, 0.53, "#BA9B73", 0.72),
          tray(sx + 0.65, 0.53, "#BA9B73", 0.72, true)
        );
      }
    }

    return group(parts);
  }

  const introX = P ? 1.64 : 2.12;
  const introY = P ? 0.02 : -0.17;
  const introK = P ? 1.32 : 1.20;

  const introTrays = group(
    tray(-introX, introY, X, introK),
    tray(introX, introY, Y, introK, true),

    tag("Standard tray", X, -introX, introY - 1.05, 21, 2.8),
    tag("Rich tray", Y, introX, introY - 1.05, 21, 2.8)
  );

  // Introduce the bakery and the two kinds of trays.
  await until(S(0));
  await enter(bakery(), introTrays);

  // Earnings per tray.
  await until(S(5));

  const introEarnings = group(
    rect(2.40, 0.50, -introX, introY + 1.05, DARK, WOOD_LIGHT, 0.95, 1.1),
    rect(2.40, 0.50, introX, introY + 1.05, DARK, WOOD_LIGHT, 0.95, 1.1),
    coin(-introX - 0.82, introY + 1.05, 0.8),
    text("3 coins", 29, GOLD, -introX + 0.17, introY + 1.05, 2.1, true),

    coin(introX - 0.82, introY + 1.05, 0.8),
    text("2 coins", 29, GOLD, introX + 0.17, introY + 1.05, 2.1, true)
  );

  await enter(introEarnings);

  // ------------------------------------------------------------
  // Available resources and their later bid prices
  // ------------------------------------------------------------

  const resources = [
    { name: "Standard stock", count: 4, price: 1, color: X },
    { name: "Rich stock", count: 3, price: 0, color: Y },
    { name: "Mixer slots", count: 5, price: 2, color: V }
  ];

  function resourceCard(index, priced = false) {
    const d = resources[index];

    const cx = P ? 0 : (index - 1) * 4.05;
    const cy = P ? 2.72 - index * 2.72 : 0.05;

    const w = P ? 6.45 : 3.72;
    const h = P ? 2.30 : 3.65;

    const labelY = cy + (P ? 0.79 : 1.29);
    const iconsY = cy + (P ? 0.02 : 0.15);
    const valueY = cy - (P ? 0.80 : 1.18);

    const k = P ? 0.91 : 0.82;
    const spacing = P ? 0.83 : 0.63;

    const parts = [
      rect(w, h, cx, cy, CARD, d.color, 0.96, 1.8, 0.22),

      text(d.name, P ? 26 : 24, d.color, cx, labelY, w - 0.42, true),

      line(
        cx - w / 2 + 0.32, labelY - 0.35,
        cx + w / 2 - 0.32, labelY - 0.35,
        d.color, 1
      )
    ];

    for (let j = 0; j < d.count; j++) {
      const px = cx + (j - (d.count - 1) / 2) * spacing;

      parts.push(
        index === 2
          ? slot(px, iconsY, d.color, k)
          : stock(px, iconsY, d.color, k)
      );
    }

    if (priced) {
      const priceText =
        `${d.price} ${d.price === 1 ? "coin" : "coins"} / ${index === 2 ? "slot" : "unit"}`;

      parts.push(
        tag(priceText, A, cx, valueY, P ? 23 : 21, w - 0.42)
      );
    } else {
      parts.push(
        text(
          index === 2
            ? `At most ${d.count} trays`
            : `${d.count} units available`,
          P ? 24 : 22,
          INK, cx, valueY, w - 0.40, true
        )
      );
    }

    return group(parts);
  }

  // Four standard-stock units; three rich-stock units.
  await until(S(7));

  const stockCards = [
    resourceCard(0),
    resourceCard(1)
  ];

  await replace(stockCards[0]);
  await until(S(8));
  await enter(stockCards[1]);

  // Five mixer slots.
  await until(S(9));
  await enter(resourceCard(2));

  const modelY = P ? 3.14 : 1.77;
  const modelGap = P ? 1.18 : 0.73;
  const model = group(
    rect(P ? 6.7 : 9.6, P ? 8.65 : 4.7, 0, 0, CARD, V, 0.97, 1.8),
    text("Bakery production model", 30, V, 0, modelY + (P ? 0.51 : 0.20), W - 1.1, true)
  );
  const modelRow = (label, i, color) =>
    text(label, 27, color, 0, modelY - modelGap * (i + 1), P ? 6.0 : 8.7, true);

  await until(S(11));
  await replace(model);
  await until(S(12));
  await enter(modelRow("x = standard trays · y = rich trays", 0, INK));
  await until(S(13));
  await enter(modelRow("Maximize profit · 3x + 2y", 1, G));
  await until(S(14));
  await enter(modelRow("Standard stock · x ≤ 4", 2, X));
  await until(S(15));
  await enter(modelRow("Rich stock · y ≤ 3", 3, Y));
  await until(S(16));
  await enter(modelRow("Mixer slots · x + y ≤ 5", 4, V));
  await until(S(17));
  await enter(modelRow("Nonnegative trays · x ≥ 0 and y ≥ 0", 5, INK));

  // ------------------------------------------------------------
  // First production plan: two standard and two rich trays
  // ------------------------------------------------------------

  const planW = P ? 6.3 : 5.55;
  const planH = P ? 2.65 : 3.80;

  const planCenter = i =>
    P
      ? pt(0, i === 0 ? 2.05 : -0.95)
      : pt(i === 0 ? -3.02 : 3.02, 0.30);

  const planFormulaY = i =>
    planCenter(i)[1] - (P ? 0.93 : 1.20);

  function planCard(i) {
    const [cx, cy] = planCenter(i);
    const color = i === 0 ? X : Y;

    return group(
      rect(planW, planH, cx, cy, CARD, color, 0.97, 1.8, 0.22),

      text(
        i === 0 ? "2 standard trays" : "2 rich trays",
        27, color,
        cx, cy + (P ? 0.87 : 1.30),
        planW - 0.4, true
      ),

      trayRow(2, cx, cy + 0.05, color, P ? 1.02 : 1.12, i === 1)
    );
  }

  // Show the first plan.
  await until(S(18));
  await replace(planCard(0), planCard(1));

  // Calculate the earnings separately.
  await until(S(19));

  const firstStandard = text(
    "2 × 3 = 6", 35, X,
    planCenter(0)[0], planFormulaY(0),
    planW - 0.6, true
  );

  const firstRich = text(
    "2 × 2 = 4", 35, Y,
    planCenter(1)[0], planFormulaY(1),
    planW - 0.6, true
  );

  await enter(firstStandard);
  await until(S(20));
  await enter(firstRich);

  // Total profit: ten coins.
  await until(S(21));
  await enter(
    tag(
      "6 + 4 = 10 coins",
      G, 0, P ? -3.30 : -2.25,
      32, W - 0.7
    )
  );

  // ------------------------------------------------------------
  // Introduce the buyer
  // ------------------------------------------------------------

  function buyer() {
    const y = P ? 1.80 : 0.85;
    const k = P ? 1.28 : 1;

    return group(
      circle(1.08 * k, 0, y, V, 0.08, V, 1.4),

      // Jacket and shirt.
      rect(
        1.12 * k, 0.79 * k,
        0, y - 0.30 * k,
        "#435A6D", "#71889A", 1, 1.4, 0.23 * k
      ),

      rect(
        0.31 * k, 0.52 * k,
        0, y - 0.29 * k,
        CREAM, CREAM, 1, 0, 0.07 * k
      ),

      // Head and hair.
      circle(0.40 * k, 0, y + 0.38 * k, "#D8A37B"),
      rect(
        0.67 * k, 0.22 * k,
        0, y + 0.67 * k,
        "#4B352B", "#4B352B", 1, 0, 0.08 * k
      ),

      // Offer envelope.
      rect(
        0.65 * k, 0.43 * k,
        0.73 * k, y - 0.35 * k,
        "#F2DDB3", "#BA935E", 1, 1.5, 0.05 * k
      ),

      line(
        0.43 * k, y - 0.16 * k,
        0.73 * k, y - 0.39 * k,
        "#BA935E", 1.4
      ),

      line(
        1.03 * k, y - 0.16 * k,
        0.73 * k, y - 0.39 * k,
        "#BA935E", 1.4
      ),

      text("Buyer", 32, INK, 0, y - 1.38 * k, 3.6, true)
    );
  }

  // A buyer wants the available resources.
  await until(S(25));
  await replace(buyer());

  // Define the bid.
  await until(S(26));

  await enter(
    group(
      tag("BID", A, 0, P ? -0.60 : -1.25, 26),

      text(
        "An offer of resource prices",
        P ? 27 : 30,
        INK, 0, P ? -1.65 : -2.12,
        W - 0.8
      )
    )
  );

  // Prices: standard 1, rich 0, mixer 2.
  await until(S(28));

  await replace(
    resourceCard(0, true),
    resourceCard(1, true),
    resourceCard(2, true)
  );

  // ------------------------------------------------------------
  // How the resource charge of each tray is calculated
  // ------------------------------------------------------------

  function chargePicture(rich = false) {
    const color = rich ? Y : X;

    const a = P ? -2.20 : -4.05;
    const b = P ? 0 : -0.70;
    const c = P ? 2.20 : 3.25;

    const y = P ? 1.10 : 0.52;
    const iconK = P ? 1.28 : 1.56;

    const plusX = (a + b) / 2;
    const arrowX = (b + c) / 2;
    const nameW = P ? 1.95 : 3.05;
    const trayK = P ? 1.05 : 1.42;

    const parts = [
      rect(
        W, P ? 6.30 : 4.62,
        0, P ? 0.32 : 0,
        CARD, color, 0.94, 1.8, 0.23
      ),

      text(
        rich ? "One rich tray" : "One standard tray",
        32, color, 0, P ? 2.97 : 1.90,
        W - 0.75, true
      ),

      text(
        rich ? "Rich stock" : "Standard stock",
        23, color, a, y + 0.91,
        nameW, true
      ),

      text("Mixer slot", 23, V, b, y + 0.91, nameW, true),

      text(
        rich ? "Rich tray" : "Standard tray",
        23, color, c, y + 0.91, nameW, true
      ),

      stock(a, y, color, iconK),
      slot(b, y, V, iconK),

      tray(c, y, color, trayK, rich),

      text("+", 32, MUT, plusX, y, 0.55, true),
      text("→", 31, A, arrowX, y, 0.65, true),

      text(
        rich ? "0 coins" : "1 coin",
        27, color, a, y - 0.91, nameW, true
      ),

      text("2 coins", 27, V, b, y - 0.91, nameW, true),

      text(
        rich ? "Earns 2" : "Earns 3",
        25, color, c, y - 0.91, nameW, true
      )
    ];

    return group(parts);
  }

  function chargeResult(rich = false) {
    const y = P ? -1.60 : -1.48;

    return group(
      text("Resource charge", 21, MUT, 0, y + 0.48, 4.7),

      tag(
        rich ? "0 + 2 = 2 coins" : "1 + 2 = 3 coins",
        G, 0, y - 0.06, 30, W - 0.8
      )
    );
  }

  // One standard-stock unit and one mixer slot.
  await until(S(31));
  await replace(chargePicture(false));

  // The standard tray's charge equals its earnings.
  await until(S(32));
  await enter(chargeResult(false));

  // One rich-stock unit and one mixer slot.
  await until(S(34));
  await replace(chargePicture(true));

  // The rich tray's charge equals its earnings.
  await until(S(35));
  await enter(chargeResult(true));

  // ------------------------------------------------------------
  // The two requirements of an allowed bid
  // ------------------------------------------------------------

  function check(x, y, color = G, k = 1) {
    return group(
      circle(0.29 * k, x, y, color, 0.12, color, 1.8),

      line(
        x - 0.13 * k, y,
        x - 0.035 * k, y - 0.095 * k,
        color, 3.2
      ),

      line(
        x - 0.035 * k, y - 0.095 * k,
        x + 0.15 * k, y + 0.13 * k,
        color, 3.2
      )
    );
  }

  function ruleCard(index) {
    const cy = P
      ? (index === 0 ? 1.25 : -0.95)
      : (index === 0 ? 0.64 : -0.93);

    const w = P ? 6.45 : 9.7;
    const h = P ? 1.86 : 1.32;

    return group(
      rect(w, h, 0, cy, CARD, G, 0.96, 1.7, 0.20),

      check(-w / 2 + 0.58, cy),

      text(
        index === 0 ? "Charge covers profit" : "No negative resource prices",
        P ? 25 : 28,
        INK, 0.29, cy + 0.28,
        w - 1.60, true
      ),

      text(
        index === 0 ? "Resource charge ≥ earnings" : "Every price ≥ 0",
        P ? 24 : 23,
        G, 0.29, cy - 0.35,
        w - 1.60, true
      )
    );
  }

  // Introduce the rules.
  await until(S(36));

  await replace(
    text(
      "Two rules for a bid",
      34, INK, 0, P ? 3.25 : 2.05,
      W - 0.6, true
    )
  );

  // Each tray's charge must cover its profit.
  await until(S(37));
  await enter(ruleCard(0));

  // Resource prices must be nonnegative.
  await until(S(39));
  await enter(ruleCard(1));

  await until(S(40));
  const bidQuestion = tag("YOUR TURN · Does the bid follow both rules?", A, 0, P ? -2.95 : -2.22, 23);
  await enter(bidQuestion);

  // Both rules are satisfied.
  await until(S(41));
  await play(new M.FadeOut(bidQuestion, { runTime: 0.25 }));
  active.splice(active.indexOf(bidQuestion), 1);

  await enter(
    tag(
      "FEASIBLE BID",
      G, 0, P ? -2.95 : -2.22,
      28
    )
  );

  // ------------------------------------------------------------
  // Full resource receipt
  // ------------------------------------------------------------

  function receiptBase() {
    const h = P ? 8.95 : 4.92;

    return group(
      rect(
        P ? 6.68 : 10.25, h,
        0, 0, CARD, "#B5A38C", 0.97, 1.5, 0.23
      ),

      text(
        "Full resource bid",
        33, INK, 0, P ? 3.80 : 2.17,
        W - 1.2, true
      ),

      line(
        P ? -2.96 : -4.67,
        P ? 3.15 : 1.68,
        P ? 2.96 : 4.67,
        P ? 3.15 : 1.68,
        MUT, 1.5
      )
    );
  }

  function receiptRow(i) {
    const d = resources[i];
    const cy = P ? 2.13 - i * 1.51 : 1.04 - i * 1.02;

    const w = P ? 6.08 : 9.35;
    const labelX = P ? -1.40 : -2.48;
    const equationX = P ? 1.45 : 2.35;

    const iconX = -w / 2 + 0.43;

    const label = i === 2 ? "Mixer slots" : d.name;

    return group(
      rect(
        w, P ? 1.22 : 0.83,
        0, cy, d.color, d.color, 0.065, 1.1, 0.11
      ),

      i === 2
        ? slot(iconX, cy, d.color, 0.65)
        : stock(iconX, cy, d.color, 0.65),

      text(
        label, P ? 21 : 25,
        d.color, labelX, cy,
        P ? 2.25 : 3.35, true
      ),

      text(
        `${d.count} × ${d.price} = ${d.count * d.price}`,
        P ? 30 : 33,
        INK, equationX, cy,
        P ? 2.70 : 4.05, true
      )
    );
  }

  // Price everything the bakery has.
  await until(S(43));
  await replace(receiptBase());

  // Standard stock: 4 × 1 = 4.
  await until(S(44));
  await enter(receiptRow(0));

  // Rich stock: 3 × 0 = 0.
  await until(S(45));
  await enter(receiptRow(1));

  // Mixer slots: 5 × 2 = 10.
  await until(S(46));
  await enter(receiptRow(2));

  // Total bid: fourteen coins.
  await until(S(47));

  await enter(
    group(
      line(
        P ? -2.95 : -4.62,
        P ? -1.67 : -1.51,
        P ? 2.95 : 4.62,
        P ? -1.67 : -1.51,
        GOLD, 2.1
      ),

      text(
        "4 + 0 + 10 = 14 coins",
        P ? 35 : 37, A,
        0, P ? -2.77 : -2.12,
        P ? 5.85 : 8.8, true
      )
    )
  );

  // ------------------------------------------------------------
  // Compare the current plan and the full bid
  // ------------------------------------------------------------

  function valueCard(label, value, color, x, y, isBid) {
    const w = P ? 6.15 : 5.30;
    const h = P ? 2.75 : 3.32;

    return group(
      rect(w, h, x, y, CARD, color, 0.97, 2, 0.24),

      text(
        label, 27, color,
        x, y + (P ? 0.88 : 1.06),
        w - 0.6, true
      ),

      text(
        String(value), P ? 65 : 72,
        color, x, y - 0.03,
        w - 1.1, true
      ),

      text(
        "coins", 24, INK,
        x, y - (P ? 0.88 : 1.03),
        w - 0.6
      ),

      coin(x + w / 2 - 0.47, y + h / 2 - 0.43, 0.75)
    );
  }

  // Full bid 14; current plan 10.
  await until(S(48));

  await replace(
    valueCard(
      "Current plan", 10, MUT,
      P ? 0 : -3.02,
      P ? 1.78 : 0.38,
      false
    ),

    valueCard(
      "Full bid", 14, A,
      P ? 0 : 3.02,
      P ? -1.35 : 0.38,
      true
    )
  );

  // Can an allowed plan earn the full fourteen coins?
  await until(S(51));

  const question = group(
    rect(P ? 6.7 : 9.6, P ? 7.6 : 4.6, 0, 0, CARD, A, 0.97, 1.8),
    text(
      "Can the plan reach 14 coins?",
      P ? 30 : 34,
      A, 0, P ? -3.62 : -2.18,
      W - 0.55, true
    )
  );

  await enter(question);

  // Preserve the final question until the narration is almost over.
  await until(Math.max(S(51), E(51) - 0.55));
  await clear();
}
