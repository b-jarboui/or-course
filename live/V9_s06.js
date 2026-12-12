// STEP 06
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Split an Unrestricted Variable

  const GREEN = "#58DDB0";
  const GREEN_DARK = "#247D66";
  const ORANGE = "#FFAA61";
  const ORANGE_DARK = "#A35D30";
  const RED = "#FF7388";
  const GOLD = "#F4C47B";
  const VIOLET = C.violet || "#AD9AFF";
  const INK = C.ink || "#F4F7FC";
  const MUTED = C.muted || "#93A4B8";
  const CARD = C.card || "#172337";

  const PW = P ? 6.45 : 5.45;
  const PH = P ? 1.95 : 2.05;

  const IN = P ? [0, 2.95, 0] : [-3.05, 0.65, 0];
  const OUT = P ? [0, 0.05, 0] : [3.05, 0.65, 0];

  const NY = P ? -1.70 : -0.75;
  const FY = P ? -3.45 : -2.10;

  const active = new Set();

  let formulaNow = null;
  let netNow = null;
  let currentGoods = [];
  let countLabels = [];
  let tradeStage = [];
  let mode = "bakery";

  const pos = (x, y) => [x, y, 0];

  function rr(w, h, x, y, stroke, fill, opacity = 1, radius = 0.12) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color: stroke,
      strokeWidth: 2
    });
    r.setFill(fill, opacity);
    r.moveTo(pos(x, y));
    return r;
  }

  function line(x1, y1, x2, y2, color, strokeWidth = 2) {
    return new M.Line({
      start: pos(x1, y1),
      end: pos(x2, y2),
      color,
      strokeWidth
    });
  }

  function dot(x, y, radius, color, opacity = 1) {
    const d = new M.Circle({
      radius,
      color,
      strokeWidth: 0
    });
    d.setFill(color, opacity);
    d.moveTo(pos(x, y));
    return d;
  }

  function label(s, size, color, x, y, maxWidth = FW - 1.0) {
    const t = T(s, size, color, true);

    if (t.getWidth() > maxWidth) {
      t.scale(maxWidth / t.getWidth());
    }

    t.moveTo(pos(x, y));
    return t;
  }

  function arrow(a, b, color, weight = 3) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const length = Math.hypot(dx, dy);

    const ux = dx / length;
    const uy = dy / length;

    const bx = b[0] - ux * 0.18;
    const by = b[1] - uy * 0.18;

    return new M.VGroup(
      line(a[0], a[1], b[0], b[1], color, weight),

      line(
        b[0], b[1],
        bx - uy * 0.115,
        by + ux * 0.115,
        color, weight
      ),

      line(
        b[0], b[1],
        bx + uy * 0.115,
        by - ux * 0.115,
        color, weight
      )
    );
  }

  // Polished tray illustrations.
  // Incoming trays are green; outgoing trays are orange.
  function tray(p, color, scale = 1) {
    const [x, y] = p;
    const incoming = color === GREEN;

    const dark = incoming ? GREEN_DARK : ORANGE_DARK;
    const light = incoming ? "#B5FFE2" : "#FFE0B5";
    const middle = incoming ? "#3DBB94" : "#D88D4F";

    return new M.VGroup(
      rr(0.97 * scale, 0.73 * scale,
        x, y - 0.065 * scale,
        "#101827", "#101827", 0.55, 0.13 * scale),

      rr(1.01 * scale, 0.72 * scale,
        x, y,
        color, dark, 1, 0.13 * scale),

      rr(0.83 * scale, 0.54 * scale,
        x, y + 0.015 * scale,
        light, middle, 1, 0.095 * scale),

      rr(0.65 * scale, 0.36 * scale,
        x, y + 0.02 * scale,
        dark, color, 0.78, 0.065 * scale),

      line(
        x - 0.25 * scale, y + 0.28 * scale,
        x + 0.25 * scale, y + 0.28 * scale,
        light, 2
      ),

      rr(0.12 * scale, 0.20 * scale,
        x - 0.52 * scale, y,
        dark, middle, 1, 0.04 * scale),

      rr(0.12 * scale, 0.20 * scale,
        x + 0.52 * scale, y,
        dark, middle, 1, 0.04 * scale)
    );
  }

  function book(p, color, scale = 1) {
    const [x, y] = p;
    const incoming = color === GREEN;
    const dark = incoming ? GREEN_DARK : ORANGE_DARK;
    const light = incoming ? "#BDFFE8" : "#FFE2BD";

    return new M.VGroup(
      rr(0.65 * scale, 1.00 * scale,
        x + 0.045 * scale, y - 0.045 * scale,
        "#111B27", "#111B27", 0.55, 0.07 * scale),

      rr(0.64 * scale, 1.00 * scale,
        x, y,
        dark, dark, 1, 0.065 * scale),

      rr(0.48 * scale, 0.85 * scale,
        x + 0.075 * scale, y,
        "#DDD3C2", "#F4E8D0", 1, 0.035 * scale),

      rr(0.51 * scale, 0.90 * scale,
        x - 0.055 * scale, y + 0.01 * scale,
        color, color, 1, 0.05 * scale),

      line(
        x - 0.24 * scale, y + 0.36 * scale,
        x - 0.24 * scale, y - 0.36 * scale,
        dark, 2
      ),

      rr(0.30 * scale, 0.12 * scale,
        x - 0.045 * scale, y + 0.21 * scale,
        light, light, 0.85, 0.025 * scale),

      line(
        x - 0.16 * scale, y - 0.29 * scale,
        x + 0.08 * scale, y - 0.29 * scale,
        light, 2
      )
    );
  }

  function goods(p, color, scale = 1) {
    return mode === "library"
      ? book(p, color, scale)
      : tray(p, color, scale);
  }

  function bakeryIcon(x, y, scale = 1) {
    const parts = [
      rr(1.20 * scale, 0.94 * scale,
        x, y - 0.10 * scale,
        GOLD, "#664C34", 1, 0.10 * scale),

      rr(1.44 * scale, 0.28 * scale,
        x, y + 0.46 * scale,
        GOLD, "#DFA858", 1, 0.055 * scale),

      rr(0.28 * scale, 0.53 * scale,
        x, y - 0.30 * scale,
        GOLD, "#B98950", 1, 0.045 * scale),

      rr(0.28 * scale, 0.30 * scale,
        x - 0.36 * scale, y - 0.04 * scale,
        "#A9E8DC", "#3D7775", 1, 0.035 * scale),

      rr(0.28 * scale, 0.30 * scale,
        x + 0.36 * scale, y - 0.04 * scale,
        "#A9E8DC", "#3D7775", 1, 0.035 * scale)
    ];

    for (let k = 0; k < 5; k++) {
      parts.push(rr(
        0.24 * scale, 0.25 * scale,
        x + (k - 2) * 0.265 * scale,
        y + 0.29 * scale,
        k % 2 === 0 ? "#F6D5A2" : "#B87B42",
        k % 2 === 0 ? "#F6D5A2" : "#B87B42",
        1, 0.035 * scale
      ));
    }

    return new M.VGroup(...parts);
  }

  function libraryIcon(x, y, scale = 1) {
    const parts = [
      rr(1.25 * scale, 1.15 * scale,
        x, y,
        GOLD, "#523E2F", 1, 0.09 * scale)
    ];

    const colors = [
      "#74C9DD", "#E6BD7B", "#A99CF0",
      "#75DDBA", "#EC916F"
    ];

    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < colors.length; i++) {
        const bx = x + (i - 2) * 0.19 * scale;
        const by = y + (row === 0 ? 0.28 : -0.24) * scale;

        parts.push(rr(
          0.15 * scale, 0.37 * scale,
          bx, by,
          colors[i], colors[i], 1, 0.025 * scale
        ));
      }

      parts.push(line(
        x - 0.52 * scale,
        y + (row === 0 ? 0.055 : -0.465) * scale,
        x + 0.52 * scale,
        y + (row === 0 ? 0.055 : -0.465) * scale,
        GOLD, 2
      ));
    }

    return new M.VGroup(...parts);
  }

  function equation(tokens, y, size, maxWidth, centerX = 0) {
    const texts = tokens.map(token => {
      const [s, color] = Array.isArray(token)
        ? token
        : [token, INK];

      return T(s, size, color, true);
    });

    const gap = 0.12;
    const width =
      texts.reduce((sum, t) => sum + t.getWidth(), 0) +
      gap * (texts.length - 1);

    let left = centerX - width / 2;

    texts.forEach(t => {
      const w = t.getWidth();
      t.moveTo(pos(left + w / 2, y));
      left += w + gap;
    });

    const g = new M.VGroup(...texts);

    if (width > maxWidth) {
      g.scale(maxWidth / width);
    }

    g.moveTo(pos(centerX, y));
    return g;
  }

  function formula(heading, tokens, accent = VIOLET, options = {}) {
    const width = P ? 6.90 : 9.30;
    const height = options.secondary ? 1.94 : 1.45;
    const cy = options.centerY === undefined ? FY : options.centerY;

    const parts = [
      rr(width + 0.12, height + 0.12, 0, cy,
        accent, accent, 0.035, 0.24),

      rr(width, height, 0, cy,
        accent, CARD, 0.97, 0.20),

      label(
        heading, 17, accent,
        0, cy + height / 2 - 0.27,
        width - 0.50
      ),

      equation(
        tokens,
        cy + (options.secondary ? 0.015 : -0.17),
        options.size || 35,
        width - 0.75
      )
    ];

    if (options.secondary) {
      parts.push(equation(
        options.secondary,
        cy - 0.60,
        23,
        width - 0.70
      ));
    }

    return new M.VGroup(...parts);
  }

  function lane(p, color) {
    const [x, y] = p;

    const dark = color === GREEN
      ? "#183F37"
      : "#493124";

    return new M.VGroup(
      rr(PW + 0.10, PH + 0.10, x, y,
        color, color, 0.035, 0.23),

      rr(PW, PH, x, y,
        color, dark, 0.45, 0.19),

      rr(PW - 0.26, PH - 0.24, x, y,
        color, CARD, 0.55, 0.14),

      line(
        x - PW / 2 + 0.30, y - 0.49,
        x + PW / 2 - 0.30, y - 0.49,
        color, 2
      ),

      line(
        x - PW / 2 + 0.30, y - 0.60,
        x + PW / 2 - 0.30, y - 0.60,
        color, 1
      )
    );
  }

  function laneArrow(p, color, incoming) {
    const [x, y] = p;
    const flowY = y + 0.49;
    const span = PW / 2 - 0.40;

    const a = arrow(
      pos(x - span, flowY),
      pos(x + span, flowY),
      color, 2
    );

    const tag = incoming
      ? "INTO STOCK"
      : "OUT OF STOCK";

    const backing = rr(
      1.75, 0.33,
      x, flowY,
      color, CARD, 1, 0.08
    );

    const text = label(
      tag, 13, color,
      x, flowY, 1.55
    );

    return new M.VGroup(a, backing, text);
  }

  function netCounter(value) {
    const accent = value < 0
      ? RED
      : value > 0
        ? GREEN
        : MUTED;

    const valueText = value > 0
      ? `+${value}`
      : value < 0
        ? `−${Math.abs(value)}`
        : "0";

    const width = P ? 5.50 : 5.75;

    return new M.VGroup(
      rr(width, 0.70, 0, NY,
        accent, CARD, 0.98, 0.16),

      dot(-width / 2 + 0.30, NY,
        0.12, accent, 0.18),

      dot(-width / 2 + 0.30, NY,
        0.055, accent, 1),

      label(
        "NET STOCK CHANGE",
        16, MUTED,
        -0.55, NY,
        width - 2.0
      ),

      label(
        valueText, 29, accent,
        width / 2 - 0.78, NY,
        1.15
      )
    );
  }

  async function enter(...objects) {
    if (!objects.length) return;

    await play(...objects.map(o =>
      new M.FadeIn(o, { runTime: 0.36 })
    ));

    objects.forEach(o => active.add(o));
  }

  async function leave(...objects) {
    const visible = objects.filter(o => o && active.has(o));
    if (!visible.length) return;

    await play(...visible.map(o =>
      new M.FadeOut(o, { runTime: 0.27 })
    ));

    visible.forEach(o => active.delete(o));

    if (visible.includes(formulaNow)) formulaNow = null;
    if (visible.includes(netNow)) netNow = null;
  }

  async function clear() {
    await leave(...Array.from(active));

    formulaNow = null;
    netNow = null;
    currentGoods = [];
    countLabels = [];
    tradeStage = [];
  }

  async function card(heading, tokens, accent = VIOLET, options = {}) {
    if (formulaNow) await leave(formulaNow);

    formulaNow = formula(heading, tokens, accent, options);
    await enter(formulaNow);
  }

  async function setNet(value) {
    if (netNow) await leave(netNow);

    netNow = netCounter(value);
    await enter(netNow);
  }

  async function openTradeStage(kind, showDirections = true) {
    mode = kind;

    const name = kind === "library" ? "LIBRARY" : "BAKERY";

    const leftPanel = lane(IN, GREEN);
    const rightPanel = lane(OUT, ORANGE);

    const leftHeading = label(
      "PURCHASES", 21, GREEN,
      IN[0], IN[1] + PH / 2 + 0.31,
      PW
    );

    const rightHeading = label(
      "SALES", 21, ORANGE,
      OUT[0], OUT[1] + PH / 2 + 0.31,
      PW
    );

    const badgeY = P ? 5.10 : 2.45;

    const placeBadge = new M.VGroup(
      rr(P ? 3.30 : 3.15, 0.63, 0, badgeY,
        GOLD, CARD, 0.95, 0.15),

      kind === "library"
        ? libraryIcon(-1.03, badgeY, 0.35)
        : bakeryIcon(-1.03, badgeY, 0.35),

      label(name, 17, GOLD, 0.35, badgeY, 1.85)
    );

    tradeStage = [
      leftPanel, rightPanel,
      leftHeading, rightHeading, placeBadge
    ];

    if (showDirections) {
      tradeStage.push(
        laneArrow(IN, GREEN, true),
        laneArrow(OUT, ORANGE, false)
      );
    }

    await enter(...tradeStage);
  }

  function goodsPosition(p, i, n) {
    const step = P ? 0.95 : 0.84;

    return pos(
      p[0] + (i - (n - 1) / 2) * step + 0.12,
      p[1] - 0.09
    );
  }

  async function clearExample() {
    await leave(...currentGoods, ...countLabels, netNow);

    currentGoods = [];
    countLabels = [];
    netNow = null;
  }

  async function showCountLabels(p, q, symbolic = false) {
    if (countLabels.length) {
      await leave(...countLabels);
    }

    const unit = mode === "library" ? "book" : "tray";
    const plural = n => `${n} ${unit}${n === 1 ? "" : "s"}`;

    countLabels = [
      label(
        symbolic ? `p = ${p}` : plural(p),
        23, GREEN,
        IN[0], IN[1] - PH / 2 + 0.24,
        PW - 0.50
      ),

      label(
        symbolic ? `q = ${q}` : plural(q),
        23, ORANGE,
        OUT[0], OUT[1] - PH / 2 + 0.24,
        PW - 0.50
      )
    ];

    await enter(...countLabels);
  }

  async function animateTrade(p, q, symbolic = false) {
    const scale = P ? 0.76 : 0.69;
    const objects = [];
    const transforms = [];

    // Green goods travel into stock.
    for (let i = 0; i < p; i++) {
      const destination = goodsPosition(IN, i, p);

      const start = pos(
        destination[0] - 0.47,
        destination[1] - 0.035
      );

      const object = goods(start, GREEN, scale);

      objects.push(object);

      transforms.push(new M.Transform(
        object,
        goods(destination, GREEN, scale),
        { pathArc: 0.16 }
      ));
    }

    // Orange goods travel out of stock.
    for (let i = 0; i < q; i++) {
      const destination = goodsPosition(OUT, i, q);

      const start = pos(
        destination[0] - 0.53,
        destination[1] - 0.035
      );

      const object = goods(start, ORANGE, scale);

      objects.push(object);

      transforms.push(new M.Transform(
        object,
        goods(destination, ORANGE, scale),
        { pathArc: 0.16 }
      ));
    }

    if (objects.length) {
      await play(new M.LaggedStart(
        objects.map(o => new M.FadeIn(o)),
        { lagRatio: 0.07, runTime: 0.48 }
      ));

      objects.forEach(o => active.add(o));

      await play(new M.LaggedStart(
        transforms,
        { lagRatio: 0.10, runTime: 0.90 }
      ));
    }

    currentGoods = objects;

    await showCountLabels(p, q, symbolic);
  }

  // Compact physical comparison of two purchase/sale pairs.
  function pairCard(p, q, center, heading) {
    const [x, y] = center;

    const width = P ? 6.70 : 5.85;
    const height = P ? 2.65 : 3.45;

    const iconScale = P ? 0.54 : 0.60;
    const iconStep = P ? 0.70 : 0.72;

    const rowLeft = x - width / 2 + 1.60;
    const firstY = y + (P ? 0.47 : 0.75);
    const secondY = y + (P ? -0.15 : -0.05);

    const parts = [
      rr(width + 0.10, height + 0.10, x, y,
        VIOLET, VIOLET, 0.04, 0.23),

      rr(width, height, x, y,
        VIOLET, CARD, 0.97, 0.19),

      label(
        heading, 17, MUTED,
        x, y + height / 2 - 0.28,
        width - 0.60
      ),

      label(
        `p = ${p}`, 21, GREEN,
        rowLeft - 0.85, firstY,
        1.10
      ),

      label(
        `q = ${q}`, 21, ORANGE,
        rowLeft - 0.85, secondY,
        1.10
      )
    ];

    for (let i = 0; i < p; i++) {
      parts.push(tray(
        pos(rowLeft + i * iconStep, firstY),
        GREEN, iconScale
      ));
    }

    for (let i = 0; i < q; i++) {
      parts.push(tray(
        pos(rowLeft + i * iconStep, secondY),
        ORANGE, iconScale
      ));
    }

    const dividerY = y - (P ? 0.52 : 0.58);

    parts.push(line(
      x - width / 2 + 0.35, dividerY,
      x + width / 2 - 0.35, dividerY,
      "#657187", 1
    ));

    parts.push(equation(
      [[String(p), GREEN], "−",
        [String(q), ORANGE], "=",
        ["−2", RED]],
      y - (P ? 0.89 : 1.04),
      30,
      width - 0.70,
      x
    ));

    return new M.VGroup(...parts);
  }

  // 00 — Two bakeries trading trays.
  await until(S(0));

  const buildingY = P ? 1.55 : 0.50;

  const leftBakery = bakeryIcon(
    P ? -1.95 : -3.15,
    buildingY,
    P ? 1.48 : 1.75
  );

  const rightBakery = bakeryIcon(
    P ? 1.95 : 3.15,
    buildingY,
    P ? 1.48 : 1.75
  );

  const leftName = label(
    "Our bakery", 22, GOLD,
    P ? -1.95 : -3.15,
    buildingY - 1.30
  );

  const rightName = label(
    "Other bakery", 22, GOLD,
    P ? 1.95 : 3.15,
    buildingY - 1.30
  );

  const leftEdge = P ? -0.78 : -1.63;
  const rightEdge = P ? 0.78 : 1.63;

  const tradeIn = arrow(
    pos(rightEdge, buildingY + 0.30),
    pos(leftEdge, buildingY + 0.30),
    GREEN
  );

  const tradeOut = arrow(
    pos(leftEdge, buildingY - 0.25),
    pos(rightEdge, buildingY - 0.25),
    ORANGE
  );

  await enter(
    leftBakery, rightBakery,
    leftName, rightName,
    tradeIn, tradeOut
  );

  // 01 — Sometimes buy; sometimes sell.
  await until(S(1));

  const buyingTag = label(
    "Buy", 20, GREEN,
    0, buildingY + 0.67
  );

  const sellingTag = label(
    "Sell", 20, ORANGE,
    0, buildingY - 0.66
  );

  await enter(buyingTag, sellingTag);

  // 02 — Incoming and outgoing stock.
  await until(S(2));

  await clear();
  await openTradeStage("bakery");

  await card("TRADING CHANGES STOCK", [
    ["Buying adds", GREEN],
    ["·", MUTED],
    ["Selling removes", ORANGE]
  ], VIOLET, { size: 27 });

  // 03 — The change can have any sign.
  await until(S(3));

  await card("POSSIBLE NET CHANGES", [
    ["Positive", GREEN],
    ["·", MUTED],
    ["Zero", INK],
    ["·", MUTED],
    ["Negative", RED]
  ], VIOLET, { size: 28 });

  // 04 — Define t.
  await until(S(4));

  await card("NET TRADE", [
    ["t", VIOLET], "=",
    ["Purchases", GREEN], "−", ["Sales", ORANGE]
  ], VIOLET, { size: 31 });

  // 05 — Buy one tray and sell three.
  await until(S(5));

  await leave(formulaNow);
  await animateTrade(1, 3);

  // 06 — Calculate the net change.
  await until(S(6));

  await card("PURCHASES MINUS SALES", [
    ["1", GREEN], "−",
    ["3", ORANGE], "=",
    ["−2", RED]
  ], VIOLET, { size: 40 });

  // 07 — Net stock decreases by two.
  await until(S(7));

  await setNet(-2);

  await card("NET TRADE", [
    ["t", VIOLET], "=", ["−2", RED]
  ], RED, { size: 40 });

  // 08 — An unrestricted variable.
  await until(S(8));

  await card("UNRESTRICTED VARIABLE", [
    ["t", VIOLET], "can have any sign"
  ], VIOLET, { size: 29 });

  // 09 — Replace it with non-negative variables.
  await until(S(9));

  await card("SIMPLEX EQUALITY FORM", [
    "Non-negative variables"
  ], GREEN, { size: 29 });

  // 10 — Purchases p, sales q.
  await until(S(10));

  const pLabel = label(
    "p", 30, GREEN,
    IN[0], IN[1] + PH / 2 + 0.72,
    1.0
  );

  const qLabel = label(
    "q", 30, ORANGE,
    OUT[0], OUT[1] + PH / 2 + 0.72,
    1.0
  );

  // The symbols appear in the formula area rather than
  // crowding the lane headings.
  await card("INTRODUCE TWO VARIABLES", [
    ["p", GREEN], "=", ["Purchases", GREEN]
  ], GREEN, {
    secondary: [
      ["q", ORANGE], "=", ["Sales", ORANGE]
    ]
  });

  // 11 — Both variables are non-negative.
  await until(S(11));

  await card("NON-NEGATIVE PARTS", [
    ["p", GREEN], "≥", "0",
    ["     ", MUTED],
    ["q", ORANGE], "≥", "0"
  ], GREEN, { size: 35 });

  // 12 — Split the unrestricted variable.
  await until(S(12));

  await card("THE SUBSTITUTION", [
    ["t", VIOLET], "=",
    ["p", GREEN], "−", ["q", ORANGE]
  ], VIOLET, { size: 43 });

  // 13 — Assign the values.
  await until(S(13));

  await showCountLabels(1, 3, true);

  await card("OUR BAKERY TRADE", [
    ["p", GREEN], "=", ["1", GREEN],
    ["     ", MUTED],
    ["q", ORANGE], "=", ["3", ORANGE]
  ], VIOLET);

  // 14 — The net result stays the same.
  await until(S(14));

  await card("SUBSTITUTE INTO t = p − q", [
    ["1", GREEN], "−",
    ["3", ORANGE], "=",
    ["−2", RED]
  ], VIOLET, { size: 41 });

  // 15 — Positive parts can give a negative difference.
  await until(S(15));

  await card("BOTH PARTS ARE POSITIVE", [
    ["1", GREEN], "−",
    ["3", ORANGE], "=",
    ["−2", RED]
  ], RED, { size: 40 });

  if (netNow) {
    await play(new M.Indicate(netNow, {
      color: RED,
      runTime: 0.65
    }));
  }

  // 16 — Library: five purchases and two sales.
  await until(S(16));

  await clear();
  await openTradeStage("library");
  await animateTrade(5, 2);

  // 17 — Positive net trade.
  await until(S(17));

  await card("LIBRARY NET TRADE", [
    ["5", GREEN], "−",
    ["2", ORANGE], "=",
    ["3", GREEN]
  ], GREEN, { size: 40 });

  await setNet(3);

  // 18 — Different pairs can give the same answer.
  await until(S(18));

  await clear();
  await openTradeStage("bakery");

  await card("DIFFERENT PURCHASE AND SALE AMOUNTS", [
    "Same net change"
  ], VIOLET, { size: 31 });

  // 19 — Another bakery trade: three bought, five sold.
  await until(S(19));

  await leave(formulaNow);
  await animateTrade(3, 5, true);

  await card("ANOTHER POSSIBLE TRADE", [
    ["3", GREEN], "−",
    ["5", ORANGE], "=",
    ["−2", RED]
  ], VIOLET, { size: 40 });

  await setNet(-2);

  // 20 — Compare the two pairs.
  await until(S(20));

  await clear();

  const firstCenter = P
    ? pos(0, 2.05)
    : pos(-3.22, 0.30);

  const secondCenter = P
    ? pos(0, -1.00)
    : pos(3.22, 0.30);

  const firstPair = pairCard(
    1, 3, firstCenter, "FIRST TRADE"
  );

  const secondPair = pairCard(
    3, 5, secondCenter, "ANOTHER TRADE"
  );

  const comparisonTitle = label(
    "Different pairs",
    29, VIOLET,
    0, P ? 4.25 : 2.55
  );

  const resultY = P ? -3.45 : -2.15;
  const resultWidth = P ? 6.70 : 8.40;

  const sameResult = new M.VGroup(
    rr(resultWidth, 0.92, 0, resultY,
      RED, CARD, 0.97, 0.18),

    label(
      "Same net change",
      23, INK,
      -0.80, resultY,
      resultWidth - 2.2
    ),

    label(
      "−2", 34, RED,
      resultWidth / 2 - 0.85, resultY,
      1.0
    )
  );

  await enter(comparisonTitle);

  await play(new M.LaggedStart(
    [
      new M.FadeIn(firstPair),
      new M.FadeIn(secondPair)
    ],
    { lagRatio: 0.24, runTime: 0.80 }
  ));

  active.add(firstPair);
  active.add(secondPair);

  await enter(sameResult);

  // 21 — The variables are mathematical parts.
  await until(S(21));

  await clear();

  const CY = P ? 0.65 : 0.45;
  const PX = P ? -1.85 : -3.05;
  const QX = P ? 1.85 : 3.05;
  const partWidth = P ? 2.70 : 3.65;

  function partCard(x, color, symbol) {
    return new M.VGroup(
      rr(
        partWidth, 1.78,
        x, CY + 1.15,
        color, CARD, 0.96, 0.20
      ),

      label(
        symbol, 49, color,
        x, CY + 1.39,
        partWidth - 0.60
      ),

      label(
        "Non-negative", 19, color,
        x, CY + 0.72,
        partWidth - 0.35
      )
    );
  }

  const positivePart = partCard(PX, GREEN, "p");
  const negativePart = partCard(QX, ORANGE, "q");

  const minus = label(
    "−", 47, INK,
    0, CY + 1.15
  );

  const leftConnector = arrow(
    pos(PX, CY + 0.13),
    pos(-0.80, CY - 0.77),
    GREEN
  );

  const rightConnector = arrow(
    pos(QX, CY + 0.13),
    pos(0.80, CY - 0.77),
    ORANGE
  );

  const netPart = new M.VGroup(
    rr(P ? 4.25 : 5.15, 1.58,
      0, CY - 1.67,
      VIOLET, CARD, 0.97, 0.20),

    equation(
      [["t", VIOLET], "=",
        ["p", GREEN], "−", ["q", ORANGE]],
      CY - 1.46,
      37,
      P ? 3.65 : 4.55
    ),

    label(
      "Net change",
      19, VIOLET,
      0, CY - 2.02,
      P ? 3.65 : 4.55
    )
  );

  await enter(positivePart, negativePart, minus);
  await enter(leftConnector, rightConnector, netPart);

  // 22 — These need not be actual purchases and sales.
  await until(S(22));

  const mathematicalNote = label(
    "Mathematical parts of the net change",
    23, MUTED,
    0, P ? -3.40 : -2.50,
    FW - 1.0
  );

  await enter(mathematicalNote);

  // 23 — Final general rule.
  await until(S(23));

  await clear();

  const finalY = P ? 0.35 : 0.15;
  const finalWidth = P ? 6.90 : 9.40;
  const finalHeight = P ? 4.45 : 3.90;

  const finalGlow = rr(
    finalWidth + 0.14, finalHeight + 0.14,
    0, finalY,
    VIOLET, VIOLET, 0.045, 0.29
  );

  const finalPanel = rr(
    finalWidth, finalHeight,
    0, finalY,
    VIOLET, CARD, 0.97, 0.24
  );

  const finalTitle = label(
    "UNRESTRICTED VARIABLE",
    22, VIOLET,
    0, finalY + finalHeight / 2 - 0.48,
    finalWidth - 0.75
  );

  const finalEquation = equation(
    [["t", VIOLET], "=",
      ["p", GREEN], "−", ["q", ORANGE]],
    finalY + 0.48,
    53,
    finalWidth - 0.85
  );

  const finalDivider = line(
    -finalWidth / 2 + 0.60, finalY - 0.22,
    finalWidth / 2 - 0.60, finalY - 0.22,
    "#626D87", 1
  );

  const domainX = P ? 1.45 : 1.92;
  const domainWidth = P ? 2.55 : 3.40;

  const positiveDomain = new M.VGroup(
    rr(domainWidth, 0.85,
      -domainX, finalY - 0.92,
      GREEN, "#183F37", 0.60, 0.14),

    equation(
      [["p", GREEN], "≥", "0"],
      finalY - 0.92,
      32,
      domainWidth - 0.30,
      -domainX
    )
  );

  const negativeDomain = new M.VGroup(
    rr(domainWidth, 0.85,
      domainX, finalY - 0.92,
      ORANGE, "#493124", 0.60, 0.14),

    equation(
      [["q", ORANGE], "≥", "0"],
      finalY - 0.92,
      32,
      domainWidth - 0.30,
      domainX
    )
  );

  const finalNote = label(
    "Difference of two non-negative variables",
    19, MUTED,
    0, finalY - finalHeight / 2 + 0.30,
    finalWidth - 0.70
  );

  await enter(finalGlow, finalPanel, finalTitle);
  await enter(finalEquation);
  await enter(
    finalDivider,
    positiveDomain,
    negativeDomain,
    finalNote
  );

  // Fade every visible object before the following step.
  await until(Math.max(S(23), E(23) - 0.50));
  await clear();
  await until(E(23));

  // Both modules follow the supplied engine API.
  // Browser rendering and narration-timing verification
  // have not been performed against the live engine.
}
