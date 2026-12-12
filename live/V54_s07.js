// STEP 07
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // V54 - Price the Wait
  // Layouts are adapted independently for landscape and portrait.
  // Runtime rendering has not been tested against the local engine.

  const BLUE = "#38BDF8";
  const TEAL = "#2DD4BF";
  const AMBER = "#FBBF24";
  const GOLD = "#FCD34D";
  const WHITE = "#F1F5F9";
  const MUTED = "#94A3B8";
  const GREEN = "#4ADE80";
  const RED = "#FB7185";
  const DARK = "#101D30";
  const PANEL = "#17263B";
  const BORDER = "#334155";

  const W = P ? 7.0 : 12.0;
  const K = P ? 0.76 : 1.0;
  const pictureY = P ? 3.05 : 1.05;
  const formulaY = P ? -0.65 : -1.55;

  const visible = new Set();

  const group = (...items) => new M.VGroup(...items.flat());

  function text(value, x, y, size = 36, color = WHITE, maxWidth = W - 0.4) {
    const t = new M.Text({
      text: String(value),
      fontSize: size,
      color
    });

    const width = t.getWidth();

    if (width > maxWidth && width > 0) {
      t.scale(maxWidth / width);
    }

    t.moveTo([x, y, 0]);
    return t;
  }

  function rect(x, y, w, h, color = BORDER, fill = DARK, opacity = 1) {
    const r = new M.Rectangle({
      width: w,
      height: h,
      color,
      strokeWidth: 2
    });

    r.setFill(fill, opacity);
    r.moveTo([x, y, 0]);
    return r;
  }

  function circle(x, y, r, color, opacity = 1) {
    const c = new M.Circle({
      radius: r,
      color,
      strokeWidth: 2
    });

    c.setFill(color, opacity);
    c.moveTo([x, y, 0]);
    return c;
  }

  function line(x1, y1, x2, y2, color = MUTED, width = 3) {
    return new M.Line({
      start: [x1, y1, 0],
      end: [x2, y2, 0],
      color,
      strokeWidth: width
    });
  }

  function arrow(x1, y1, x2, y2, color = BLUE) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const d = 0.19 * K;

    return group(
      line(x1, y1, x2, y2, color, 3),
      line(
        x2, y2,
        x2 - d * Math.cos(angle - Math.PI / 5),
        y2 - d * Math.sin(angle - Math.PI / 5),
        color, 3
      ),
      line(
        x2, y2,
        x2 - d * Math.cos(angle + Math.PI / 5),
        y2 - d * Math.sin(angle + Math.PI / 5),
        color, 3
      )
    );
  }

  function person(x, y, color = AMBER, scale = 1) {
    const s = scale;

    return group(
      circle(x, y + 0.40 * s, 0.15 * s, color),
      rect(x, y + 0.04 * s, 0.29 * s, 0.43 * s, color, color),
      line(x - 0.13 * s, y + 0.15 * s,
           x - 0.27 * s, y - 0.10 * s, color, 4),
      line(x + 0.13 * s, y + 0.15 * s,
           x + 0.27 * s, y - 0.10 * s, color, 4),
      line(x - 0.08 * s, y - 0.16 * s,
           x - 0.13 * s, y - 0.43 * s, color, 5),
      line(x + 0.08 * s, y - 0.16 * s,
           x + 0.13 * s, y - 0.43 * s, color, 5)
    );
  }

  function coin(x, y, radius = 0.24) {
    return group(
      circle(x, y, radius, GOLD, 0.95),
      text("$", x, y, 22, DARK, radius * 1.4)
    );
  }

  function card(label, value, x, y, width, color, height = 1.02) {
    return group(
      rect(x, y, width, height, color, PANEL),
      text(label, x, y + height * 0.25, 23, MUTED, width - 0.25),
      text(value, x, y - height * 0.15, 37, color, width - 0.25)
    );
  }

  function formula(label, expression, result, color = AMBER) {
    const h = P ? 2.75 : 2.0;

    return group(
      rect(0, formulaY, W - 0.1, h, color, DARK),
      text(label, 0, formulaY + h * 0.34, 27, MUTED),
      text(expression, 0, formulaY + 0.04, P ? 47 : 48, WHITE),
      text(result, 0, formulaY - h * 0.31, 34, color)
    );
  }

  async function change(remove = [], add = [], duration = 0.48) {
    const oldItems = remove.filter(m => m && visible.has(m));
    const newItems = add.filter(m => m && !visible.has(m));

    const animations = [
      ...oldItems.map(m => new M.FadeOut(m, { duration })),
      ...newItems.map(m => new M.FadeIn(m, { duration }))
    ];

    if (animations.length) {
      await play(...animations);
    }

    oldItems.forEach(m => visible.delete(m));
    newItems.forEach(m => visible.add(m));
  }

  // ------------------------------------------------------------
  // ONE-CLERK DESK
  // ------------------------------------------------------------

  const laneX = P ? -1.10 : -1.85;
  const laneWidth = P ? 4.25 : 7.0;
  const laneHeight = P ? 1.85 : 1.70;
  const deskX = P ? 2.15 : 3.95;
  const personScale = P ? 0.77 : 1.05;

  function deskPicture() {
    const y = pictureY;

    return group(
      text("ONE-CLERK DESK", 0, y + 1.90, 32, WHITE),

      text(
        "6 arrivals / hour",
        P ? -1.65 : -3.3,
        y + 1.30,
        27,
        BLUE,
        P ? 3.1 : 5.5
      ),

      text(
        "8 services / busy hour",
        P ? 1.65 : 3.3,
        y + 1.30,
        27,
        TEAL,
        P ? 3.1 : 5.5
      ),

      rect(laneX, y, laneWidth, laneHeight, AMBER, DARK),
      text("WAITING LANE", laneX, y + 0.61, 22, AMBER, laneWidth - 0.3),

      person(deskX, y + 0.20, TEAL, personScale),
      rect(
        deskX,
        y - 0.43,
        P ? 1.65 : 2.3,
        0.56,
        TEAL,
        PANEL
      ),

      text(
        "CLERK",
        deskX,
        y - 0.43,
        24,
        TEAL,
        P ? 1.45 : 2.0
      ),

      arrow(
        laneX + laneWidth / 2 + 0.06,
        y,
        deskX - (P ? 0.85 : 1.2),
        y,
        TEAL
      ),

      text(
        "Waiting ends when service starts",
        0,
        y - 1.12,
        26,
        MUTED
      )
    );
  }

  function waitingPeople(count, y = pictureY - 0.10) {
    const people = [];
    const spacing = P ? 0.68 : 1.0;
    const right = laneX + laneWidth / 2 - 0.48;

    for (let i = 0; i < count; i++) {
      people.push(
        person(right - i * spacing, y, AMBER, personScale)
      );
    }

    return group(...people);
  }

  function currentCount(count) {
    const y = P ? 0.85 : -0.83;

    return card(
      "WAITING RIGHT NOW",
      `${count} customers`,
      0,
      y,
      P ? 5.9 : 5.7,
      AMBER,
      P ? 1.08 : 0.96
    );
  }

  const desk = deskPicture();

  let queue = waitingPeople(2);
  let count = currentCount(2);

  // ============================================================
  // Sentence 0
  // The number waiting rises and falls.
  // ============================================================

  await until(S(0));

  await change([], [desk, queue, count]);

  await until(S(0) + (E(0) - S(0)) * 0.32);

  let nextQueue = waitingPeople(3);
  let nextCount = currentCount(3);

  await change([queue, count], [nextQueue, nextCount], 0.35);

  queue = nextQueue;
  count = nextCount;

  await until(S(0) + (E(0) - S(0)) * 0.68);

  nextQueue = waitingPeople(2);
  nextCount = currentCount(2);

  await change([queue, count], [nextQueue, nextCount], 0.35);

  queue = nextQueue;
  count = nextCount;

  // ============================================================
  // Sentence 1
  // Little's law: arrival rate times mean waiting time.
  // ============================================================

  await until(S(1));

  let calculation = group(
    rect(0, formulaY, W - 0.1, P ? 2.75 : 2.0, BLUE, DARK),

    text(
      "LITTLE'S LAW",
      0,
      formulaY + (P ? 0.94 : 0.68),
      31,
      BLUE
    ),

    text(
      "Average number waiting",
      0,
      formulaY + 0.20,
      35,
      WHITE
    ),

    text(
      "Arrival rate × Mean wait",
      0,
      formulaY - 0.56,
      P ? 35 : 42,
      AMBER
    )
  );

  await change([count], [calculation]);

  // ============================================================
  // Sentence 2
  // 6 × 0.375 = 2.25 customers waiting.
  // ============================================================

  await until(S(2));

  const deskAverage = formula(
    "ARRIVALS / HOUR × HOURS WAITING",
    "6 × 0.375 = 2.25",
    "2.25 customers waiting on average",
    AMBER
  );

  await change([calculation], [deskAverage]);
  calculation = deskAverage;

  // ============================================================
  // Sentence 3
  // Whole people now, fractional average over time.
  // ============================================================

  await until(S(3));

  function snapshot(x, y, n, width) {
    const s = P ? 0.55 : 0.63;
    const spacing = P ? 0.38 : 0.50;
    const items = [
      rect(x, y, width, 0.98, BORDER, PANEL)
    ];

    for (let j = 0; j < n; j++) {
      items.push(
        person(
          x + (j - (n - 1) / 2) * spacing,
          y,
          AMBER,
          s
        )
      );
    }

    return group(...items);
  }

  const sampleY = P ? 2.95 : 1.40;
  const snapWidth = P ? 1.38 : 2.20;
  const snapSpacing = P ? 1.63 : 2.65;

  const timeAverage = group(
    text(
      "Whole people at each moment",
      0,
      sampleY + 1.20,
      36,
      WHITE
    ),

    snapshot(-1.5 * snapSpacing, sampleY, 2, snapWidth),
    snapshot(-0.5 * snapSpacing, sampleY, 3, snapWidth),
    snapshot( 0.5 * snapSpacing, sampleY, 2, snapWidth),
    snapshot( 1.5 * snapSpacing, sampleY, 2, snapWidth),

    arrow(
      -W / 2 + 0.5,
      sampleY - 0.87,
       W / 2 - 0.5,
      sampleY - 0.87,
      MUTED
    ),

    text(
      "Time",
      0,
      sampleY - 1.12,
      25,
      MUTED
    ),

    text(
      "An illustrative sequence of queue counts",
      0,
      sampleY - 1.52,
      23,
      MUTED
    )
  );

  await change([desk, queue], [timeAverage]);

  await play(
    new M.Indicate(calculation, {
      color: AMBER,
      duration: 0.85
    })
  );

  // ============================================================
  // Sentence 4
  // 2.25 × 4 = 9 coins/hour.
  // ============================================================

  await until(S(4));

  const priceY = P ? 2.85 : 1.25;

  const pricePicture = group(
    text("THE PRICE OF WAITING", 0, priceY + 1.45, 32, GOLD),

    coin(-0.69, priceY + 0.60, 0.27),
    coin(-0.23, priceY + 0.60, 0.27),
    coin( 0.23, priceY + 0.60, 0.27),
    coin( 0.69, priceY + 0.60, 0.27),

    card(
      "WAITING COST",
      "4 coins / customer-hour",
      0,
      priceY - 0.34,
      P ? 6.7 : 8.1,
      GOLD,
      1.20
    )
  );

  const deskCost = formula(
    "AVERAGE QUEUE × COST PER CUSTOMER-HOUR",
    "2.25 × 4 = 9",
    "9 coins per hour",
    GOLD
  );

  await change(
    [timeAverage, calculation],
    [pricePicture, deskCost]
  );

  // ------------------------------------------------------------
  // BIKE REPAIR SHOP
  // ------------------------------------------------------------

  function bicycle(x, y, s = 1, color = BLUE) {
    const r = 0.33 * s;

    const rearX = x - 0.60 * s;
    const frontX = x + 0.60 * s;
    const hubY = y;
    const crankX = x - 0.05 * s;
    const seatX = x - 0.24 * s;
    const seatY = y + 0.57 * s;
    const headX = x + 0.42 * s;
    const headY = y + 0.48 * s;

    const rearWheel = circle(rearX, hubY, r, MUTED, 0);
    const frontWheel = circle(frontX, hubY, r, MUTED, 0);

    return group(
      rearWheel,
      frontWheel,

      circle(rearX, hubY, 0.035 * s, MUTED),
      circle(frontX, hubY, 0.035 * s, MUTED),

      line(rearX, hubY, seatX, seatY, color, 4),
      line(seatX, seatY, crankX, hubY, color, 4),
      line(crankX, hubY, rearX, hubY, color, 4),
      line(seatX, seatY, headX, headY, color, 4),
      line(crankX, hubY, headX, headY, color, 4),
      line(headX, headY, frontX, hubY, color, 4),

      line(seatX - 0.13 * s, seatY + 0.05 * s,
           seatX + 0.13 * s, seatY + 0.05 * s, WHITE, 5),

      line(headX, headY,
           headX - 0.03 * s, headY + 0.19 * s, WHITE, 3),

      line(headX - 0.03 * s, headY + 0.19 * s,
           headX + 0.19 * s, headY + 0.19 * s, WHITE, 3),

      circle(crankX, hubY, 0.09 * s, GOLD, 0)
    );
  }

  const shopY = P ? 2.90 : 1.22;

  function bikeShop() {
    const y = shopY;
    const leftX = P ? -1.7 : -3.5;
    const rightX = P ? 1.65 : 3.0;
    const shopWidth = P ? 2.85 : 4.55;
    const shopHeight = P ? 2.15 : 1.94;
    const s = P ? 0.80 : 1.05;

    return group(
      text(
        "BIKE REPAIR SHOP",
        0,
        y + (P ? 2.05 : 1.60),
        37,
        WHITE
      ),

      // Riders arrive outside the repair shop.
      person(leftX - 0.60 * s, y + 0.05, BLUE, s),

      bicycle(leftX + 0.37 * s, y - 0.35, s, BLUE),

      text(
        "Riders arrive",
        leftX,
        y - 0.94,
        26,
        BLUE,
        P ? 2.7 : 4.0
      ),

      arrow(
        P ? -0.63 : -1.40,
        y,
        P ? 0.09 : 0.60,
        y,
        BLUE
      ),

      // Repair workshop and mechanic.
      rect(rightX, y + 0.13, shopWidth, shopHeight, TEAL, DARK),

      rect(
        rightX,
        y + shopHeight / 2 + 0.13,
        shopWidth + 0.15,
        0.30,
        TEAL,
        PANEL
      ),

      person(
        rightX + 0.56 * s,
        y + 0.33,
        TEAL,
        s
      ),

      bicycle(
        rightX - 0.32 * s,
        y - 0.24,
        s * 0.92,
        AMBER
      ),

      line(
        rightX - 0.32 * s,
        y - 0.20,
        rightX - 0.32 * s,
        y - 0.72,
        MUTED,
        4
      ),

      line(
        rightX - 0.59 * s,
        y - 0.72,
        rightX - 0.05 * s,
        y - 0.72,
        MUTED,
        4
      ),

      text(
        "ONE MECHANIC",
        rightX,
        y - 0.66,
        21,
        TEAL,
        shopWidth - 0.30
      )
    );
  }

  const shop = bikeShop();

  const rateY = P ? 0.82 : -0.15;
  const rateWidth = P ? 3.28 : 4.85;
  const rateX = P ? 1.76 : 2.65;

  const arrivalRate = card(
    "ARRIVAL RATE",
    "2 riders / hour",
    -rateX,
    rateY,
    rateWidth,
    BLUE
  );

  const serviceRate = card(
    "SERVICE RATE",
    "4 riders / busy hour",
    rateX,
    rateY,
    rateWidth,
    TEAL
  );

  const shopRateY = P ? -0.68 : -1.38;

  const shopPrice = card(
    "WAITING COST",
    "4 coins / rider-hour",
    0,
    shopRateY,
    P ? 6.7 : 8.4,
    GOLD,
    1.17
  );

  // ============================================================
  // Sentence 5
  // Present the bike repair shop and its rates.
  // ============================================================

  await until(S(5));

  await change([pricePicture, deskCost], [shop]);

  await until(S(5) + (E(5) - S(5)) * 0.34);
  await change([], [arrivalRate], 0.38);

  await until(S(5) + (E(5) - S(5)) * 0.68);
  await change([], [serviceRate], 0.38);

  // ============================================================
  // Sentence 6
  // The same timing assumptions and waiting-cost rule.
  // ============================================================

  await until(S(6));

  await change([], [shopPrice]);

  const assumptions = text(
    "Same M/M/1 timing rules",
    0,
    P ? -2.0 : -2.43,
    28,
    MUTED
  );

  await change([], [assumptions], 0.35);

  // ------------------------------------------------------------
  // SHOP CALCULATIONS
  // ------------------------------------------------------------

  const calcTop = P ? 4.05 : 2.15;

  function compactShopHeader() {
    const smallRateWidth = P ? 3.25 : 3.65;
    const rateOffset = P ? 1.75 : 4.05;

    if (P) {
      return group(
        text("BIKE REPAIR SHOP", 0, calcTop + 0.48, 34, WHITE),

        card(
          "ARRIVALS / HOUR",
          "2 riders",
          -rateOffset,
          calcTop - 0.55,
          smallRateWidth,
          BLUE
        ),

        card(
          "SERVICES / BUSY HOUR",
          "4 riders",
          rateOffset,
          calcTop - 0.55,
          smallRateWidth,
          TEAL
        )
      );
    }

    return group(
      card(
        "ARRIVALS / HOUR",
        "2 riders",
        -rateOffset,
        calcTop,
        smallRateWidth,
        BLUE
      ),

      text("BIKE REPAIR SHOP", 0, calcTop, 28, WHITE, 3.7),

      card(
        "SERVICES / BUSY HOUR",
        "4 riders",
        rateOffset,
        calcTop,
        smallRateWidth,
        TEAL
      )
    );
  }

  const compactShop = compactShopHeader();

  const shopCalcY = P ? 0.90 : 0.26;

  function calculationPanel(label, expression, result, color) {
    const h = P ? 2.65 : 2.15;

    return group(
      rect(0, shopCalcY, W - 0.2, h, color, DARK),

      text(label, 0, shopCalcY + h * 0.34, 30, color),

      text(
        expression,
        0,
        shopCalcY + 0.02,
        P ? 43 : 48,
        WHITE
      ),

      text(
        result,
        0,
        shopCalcY - h * 0.31,
        34,
        color
      )
    );
  }

  function visitBar(waitLabel, serviceLabel, fullLabel, highlightWait) {
    const y = P ? -1.85 : -1.56;
    const width = P ? 6.25 : 8.8;
    const h = P ? 0.88 : 0.64;

    return group(
      text(fullLabel, 0, y + 0.84, 29, WHITE),

      rect(
        -width / 4,
        y,
        width / 2,
        h,
        AMBER,
        AMBER,
        highlightWait ? 0.80 : 0.26
      ),

      rect(
        width / 4,
        y,
        width / 2,
        h,
        TEAL,
        TEAL,
        0.70
      ),

      text(
        waitLabel,
        -width / 4,
        y,
        27,
        highlightWait ? DARK : AMBER,
        width / 2 - 0.18
      ),

      text(
        serviceLabel,
        width / 4,
        y,
        27,
        DARK,
        width / 2 - 0.18
      ),

      text("Waiting", -width / 4, y - 0.62, 25, AMBER),
      text("Service", width / 4, y - 0.62, 25, TEAL),

      line(-width / 2, y - 0.32, -width / 2, y - 0.51, MUTED, 2),
      line(width / 2, y - 0.32, width / 2, y - 0.51, MUTED, 2)
    );
  }

  // ============================================================
  // Sentence 7
  // Mean visit = 1 ÷ (4 − 2) = 0.5 hour.
  // ============================================================

  await until(S(7));

  let shopCalculation = calculationPanel(
    "MEAN VISIT",
    "4 − 2 = 2",
    "Spare capacity: 2 riders / hour",
    BLUE
  );

  await change(
    [shop, arrivalRate, serviceRate, shopPrice, assumptions],
    [compactShop, shopCalculation]
  );

  await until(S(7) + (E(7) - S(7)) * 0.48);

  const meanVisit = calculationPanel(
    "MEAN VISIT",
    "1 ÷ 2 = 0.5",
    "0.5 hour",
    WHITE
  );

  const completeVisit = group(
    text(
      "Arrival → Departure",
      0,
      P ? -1.02 : -1.05,
      27,
      MUTED
    ),

    rect(
      0,
      P ? -1.78 : -1.66,
      P ? 6.25 : 8.8,
      P ? 0.88 : 0.64,
      WHITE,
      PANEL
    ),

    text(
      "Mean visit = 0.5 hour",
      0,
      P ? -1.78 : -1.66,
      34,
      WHITE
    )
  );

  await change(
    [shopCalculation],
    [meanVisit, completeVisit]
  );

  shopCalculation = meanVisit;

  // ============================================================
  // Sentence 8
  // Service is 0.25 hour.
  // Wait = 0.5 − 0.25 = 0.25 hour.
  // ============================================================

  await until(S(8));

  const meanService = calculationPanel(
    "MEAN SERVICE",
    "1 ÷ 4 = 0.25",
    "0.25 hour of service",
    TEAL
  );

  let bar = visitBar(
    "?",
    "0.25 h",
    "Mean visit = 0.5 hour",
    false
  );

  await change(
    [shopCalculation, completeVisit],
    [meanService, bar]
  );

  shopCalculation = meanService;

  await until(S(8) + (E(8) - S(8)) * 0.49);

  const meanWait = calculationPanel(
    "MEAN WAIT = VISIT − SERVICE",
    "0.5 − 0.25 = 0.25",
    "0.25 hour waiting",
    AMBER
  );

  const completedBar = visitBar(
    "0.25 h",
    "0.25 h",
    "Mean visit = 0.5 hour",
    true
  );

  await change(
    [shopCalculation, bar],
    [meanWait, completedBar]
  );

  shopCalculation = meanWait;
  bar = completedBar;

  // ============================================================
  // Sentence 9
  // Average waiting = 2 × 0.25 = 0.5 rider.
  // Waiting cost = 0.5 × 4 = 2 coins/hour.
  // ============================================================

  await until(S(9));

  const shopAverage = calculationPanel(
    "LITTLE'S LAW",
    "2 × 0.25 = 0.5",
    "0.5 rider waiting on average",
    AMBER
  );

  await change([shopCalculation], [shopAverage]);
  shopCalculation = shopAverage;

  await until(S(9) + (E(9) - S(9)) * 0.51);

  const finalShopCost = calculationPanel(
    "HOURLY WAITING COST",
    "0.5 × 4 = 2",
    "2 coins per hour",
    GOLD
  );

  const shopSummaryY = P ? -1.90 : -1.70;

  const shopSummary = group(
    coin(P ? -2.05 : -3.75, shopSummaryY, 0.29),
    coin(P ? -1.56 : -3.25, shopSummaryY, 0.29),

    text(
      "4 coins / rider-hour",
      P ? 0.83 : 0.80,
      shopSummaryY + 0.25,
      29,
      MUTED,
      P ? 4.2 : 6.5
    ),

    text(
      "0.5 rider waiting on average",
      P ? 0.83 : 0.80,
      shopSummaryY - 0.35,
      29,
      AMBER,
      P ? 4.2 : 6.5
    )
  );

  await change(
    [shopCalculation, bar],
    [finalShopCost, shopSummary]
  );

  // ------------------------------------------------------------
  // RETURN TO THE ORIGINAL DESK
  // ------------------------------------------------------------

  const comparisonTop = P ? 4.50 : 2.34;
  const sliderY = P ? 3.15 : 1.49;

  const sliderLeft = P ? -2.80 : -4.85;
  const sliderRight = P ? 2.80 : 4.85;
  const sliderWidth = sliderRight - sliderLeft;

  function sliderPosition(rate) {
    return sliderLeft + sliderWidth * (rate / 8);
  }

  function comparisonBase() {
    return group(
      text(
        "BACK TO THE ONE-CLERK DESK",
        0,
        comparisonTop,
        32,
        WHITE
      ),

      text(
        "Service rate stays at 8 / busy hour",
        0,
        comparisonTop - 0.57,
        27,
        TEAL
      ),

      line(
        sliderLeft, sliderY,
        sliderRight, sliderY,
        BORDER, 8
      ),

      line(
        sliderRight, sliderY - 0.20,
        sliderRight, sliderY + 0.20,
        RED, 4
      ),

      text("0", sliderLeft, sliderY - 0.42, 22, MUTED),
      text("8", sliderRight, sliderY - 0.42, 25, RED),

      text(
        "Arrivals must remain below 8",
        0,
        P ? -4.0 : -2.48,
        27,
        MUTED
      )
    );
  }

  const comparison = comparisonBase();

  function rateControl(rate) {
    const x = sliderPosition(rate);

    return group(
      line(
        sliderLeft, sliderY,
        x, sliderY,
        BLUE, 8
      ),

      circle(x, sliderY, 0.13, BLUE),

      text(
        `${rate} arrivals / hour`,
        0,
        sliderY - (P ? 0.77 : 0.62),
        31,
        BLUE
      )
    );
  }

  function metricCard(label, value, x, y, width, color, fraction) {
    const h = P ? 1.50 : 1.69;
    const innerWidth = width - 0.42;
    const barWidth = innerWidth * Math.max(0, Math.min(1, fraction));

    const items = [
      rect(x, y, width, h, BORDER, DARK),

      text(
        label,
        x,
        y + 0.50,
        25,
        MUTED,
        width - 0.2
      ),

      text(
        value,
        x,
        y - 0.03,
        P ? 40 : 39,
        color,
        width - 0.2
      ),

      rect(
        x,
        y - 0.53,
        innerWidth,
        0.12,
        BORDER,
        BORDER
      )
    ];

    if (barWidth > 0.001) {
      items.push(
        rect(
          x - innerWidth / 2 + barWidth / 2,
          y - 0.53,
          barWidth,
          0.12,
          color,
          color
        )
      );
    }

    return group(...items);
  }

  function metrics(rate) {
    const mu = 8;
    const rho = rate / mu;
    const lq = rate * rate / (mu * (mu - rate));
    const cost = 4 * lq;

    const utilization = `${+(rho * 100).toFixed(2)}%`;
    const queueValue = `${+lq.toFixed(4)}`;
    const costValue = `${+cost.toFixed(2)}`;

    const width = P ? 6.65 : 3.80;

    if (P) {
      return group(
        metricCard(
          "UTILIZATION",
          utilization,
          0, 1.05,
          width,
          rho >= 0.90 ? RED : TEAL,
          rho
        ),

        metricCard(
          "AVERAGE QUEUE LENGTH",
          queueValue,
          0, -0.70,
          width,
          AMBER,
          lq / 15
        ),

        metricCard(
          "WAITING COST / HOUR",
          `${costValue} coins`,
          0, -2.45,
          width,
          GOLD,
          cost / 60
        )
      );
    }

    return group(
      metricCard(
        "UTILIZATION",
        utilization,
        -4.0, -0.54,
        width,
        rho >= 0.90 ? RED : TEAL,
        rho
      ),

      metricCard(
        "AVERAGE QUEUE LENGTH",
        queueValue,
        0, -0.54,
        width,
        AMBER,
        lq / 15
      ),

      metricCard(
        "WAITING COST / HOUR",
        `${costValue} coins`,
        4.0, -0.54,
        width,
        GOLD,
        cost / 60
      )
    );
  }

  // ============================================================
  // Sentence 10
  // Raise arrivals toward 8 and compare the consequences.
  // Illustrative rates: 6, 7, and 7.5 arrivals/hour.
  // All metrics are calculated using the stable M/M/1 formulas.
  // ============================================================

  await until(S(10));

  let control = rateControl(6);
  let results = metrics(6);

  await change(
    [compactShop, finalShopCost, shopSummary],
    [comparison, control, results]
  );

  await until(S(10) + (E(10) - S(10)) * 0.31);

  let newControl = rateControl(7);
  let newResults = metrics(7);

  await change(
    [control, results],
    [newControl, newResults],
    0.38
  );

  control = newControl;
  results = newResults;

  await until(S(10) + (E(10) - S(10)) * 0.63);

  newControl = rateControl(7.5);
  newResults = metrics(7.5);

  await change(
    [control, results],
    [newControl, newResults],
    0.38
  );

  control = newControl;
  results = newResults;

  const comparisonMessage = text(
    "Less spare capacity → more waiting",
    0,
    P ? -3.40 : -1.87,
    30,
    AMBER
  );

  await change([], [comparisonMessage], 0.32);

  // ============================================================
  // Sentence 11
  // Application invitation.
  // ============================================================

  await until(S(11));

  const closingY = P ? -3.78 : -2.06;

  const applicationCard = group(
    rect(
      0,
      closingY,
      P ? 6.75 : 10.2,
      P ? 1.65 : 1.16,
      BLUE,
      PANEL
    ),

    text(
      "YOUR NEXT STEP",
      0,
      closingY + 0.29,
      23,
      BLUE
    ),

    text(
      "Practise in the application",
      0,
      closingY - 0.12,
      34,
      WHITE
    ),

    text(
      "Link in the description",
      0,
      closingY - (P ? 0.52 : 0.40),
      22,
      MUTED
    )
  );

  // Remove the bottom comparison text before the closing card
  // occupies that space.

  await change(
    [comparisonMessage, comparison],
    [applicationCard]
  );

  // Preserve the arrival control and the final comparison values.
  await play(
    new M.Indicate(results, {
      color: GOLD,
      duration: 0.75
    })
  );

  // Fade every remaining on-screen object before the step ends.
  await until(Math.max(S(11), E(11) - 0.48));

  await change([...visible], [], 0.45);
}
