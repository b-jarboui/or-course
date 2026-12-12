// STEP 03
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // V70 — Compare the Two Averages
  // Built against the supplied engine API.
  // Browser rendering and narration synchronisation have not been runtime-tested.

  const CYAN = C.cyan;
  const PINK = C.pink || "#F28AB2";
  const GOLD = C.amber;
  const GREEN = C.green;
  const VIOLET = C.violet;
  const INK = C.ink;
  const MUTED = C.muted;
  const CARD = C.card;

  const BAND = [CYAN, VIOLET, PINK];
  const draws = [0.10, 0.40, 0.82];
  const demands = [1, 3, 5];
  const profits = [1, 9, 9];

  const live = new Set();

  // ------------------------------------------------------------
  // Layout and animation helpers
  // ------------------------------------------------------------

  const at = (x, y) => [x, y, 0];

  function txt(s, size, color, x, y, maxW = FW - 1.2, mono = false) {
    const t = T(String(s), size, color, mono);
    const w = t.getWidth();

    if (w > maxW) t.scale(maxW / w);

    t.moveTo(at(x, y));
    return t;
  }

  function box(x, y, w, h, color, opacity = 0.94, radius = 0.18) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth: 1.6
    });

    r.setFill(CARD, opacity);
    r.moveTo(at(x, y));
    return r;
  }

  function rect(x, y, w, h, color, opacity = 0.22) {
    const r = new M.Rectangle({
      width: w,
      height: h,
      color,
      strokeWidth: 1
    });

    r.setFill(color, opacity);
    r.moveTo(at(x, y));
    return r;
  }

  function line(x1, y1, x2, y2, color = MUTED, sw = 2) {
    return new M.Line({
      start: at(x1, y1),
      end: at(x2, y2),
      color,
      strokeWidth: sw
    });
  }

  function dot(x, y, radius, color, opacity = 1) {
    const d = new M.Dot({
      point: at(x, y),
      radius,
      color
    });

    d.setFill(color, opacity);
    return d;
  }

  async function enter(...objects) {
    if (!objects.length) return;

    objects.forEach(o => live.add(o));

    await play(
      ...objects.map(o => new M.FadeIn(o, { runTime: 0.55 }))
    );
  }

  async function stagger(objects, duration = 1.5) {
    if (!objects.length) return;

    objects.forEach(o => live.add(o));

    await play(
      new M.LaggedStart(
        objects.map(o => new M.FadeIn(o)),
        { lagRatio: 0.20, runTime: duration }
      )
    );
  }

  async function leave(...objects) {
    const visible = [...new Set(objects)].filter(o => live.has(o));

    if (!visible.length) return;

    await play(
      ...visible.map(o => new M.FadeOut(o, { runTime: 0.45 }))
    );

    visible.forEach(o => live.delete(o));
  }

  async function clear() {
    await leave(...live);
  }

  // ------------------------------------------------------------
  // Three-day track
  // ------------------------------------------------------------

  const TRACK_Y = P ? 3.55 : 1.60;
  const CARD_W = P ? 2.12 : 3.38;
  const CARD_H = 2.10;
  const PITCH = P ? 2.32 : 3.66;
  const dayX = i => (i - 1) * PITCH;

  function dayCard(i) {
    const x = dayX(i);

    return new M.VGroup(
      box(x, TRACK_Y, CARD_W, CARD_H, MUTED, 0.97),
      txt(
        `DAY ${i + 1}`,
        P ? 16 : 18,
        MUTED,
        x,
        TRACK_Y + 0.76,
        CARD_W - 0.25
      ),
      txt(
        draws[i].toFixed(2),
        P ? 30 : 36,
        GOLD,
        x,
        TRACK_Y + 0.34,
        CARD_W - 0.25,
        true
      )
    );
  }

  function demandBand(i) {
    const x = dayX(i);
    const y = TRACK_Y - 0.08;
    const w = CARD_W - 0.42;
    const left = x - w / 2;

    const cuts = [0, 0.25, 0.75, 1];

    const segments = BAND.map((color, k) => {
      const a = cuts[k];
      const b = cuts[k + 1];

      return rect(
        left + (a + b) * w / 2,
        y,
        (b - a) * w,
        0.16,
        color,
        k === i ? 0.90 : 0.14
      );
    });

    const px = left + draws[i] * w;

    return new M.VGroup(
      ...segments,
      dot(px, y, 0.13, GOLD, 0.20),
      dot(px, y, 0.065, GOLD),
      txt(
        `Demand ${demands[i]}`,
        P ? 17 : 21,
        BAND[i],
        x,
        TRACK_Y - 0.43,
        CARD_W - 0.24
      )
    );
  }

  function profitTile(i, x, y, large = false) {
    const w = large
      ? (P ? 1.88 : 2.65)
      : CARD_W - 0.40;

    const h = large ? 0.95 : 0.35;

    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: large ? 0.20 : 0.12,
      color: GREEN,
      strokeWidth: large ? 2.2 : 1.1
    });

    r.setFill(GREEN, large ? 0.14 : 0.10);
    r.moveTo(at(x, y));

    const text = profits[i] === 1
      ? "1 coin"
      : `${profits[i]} coins`;

    return new M.VGroup(
      r,
      txt(
        text,
        large ? (P ? 29 : 38) : (P ? 16 : 19),
        GREEN,
        x,
        y,
        w - 0.22,
        true
      )
    );
  }

  const cards = draws.map((_, i) => dayCard(i));
  const bands = draws.map((_, i) => demandBand(i));

  const tiles = profits.map((_, i) =>
    profitTile(i, dayX(i), TRACK_Y - 0.82)
  );

  // ------------------------------------------------------------
  // Roll stall: buyer, stock and closing tray
  // ------------------------------------------------------------

  const STALL_Y = P ? 0.30 : -0.48;
  const ZONE_W = P ? 2.04 : 3.04;
  const ZONE_H = P ? 2.00 : 1.80;
  const ZONE_PITCH = P ? 2.27 : 3.42;

  const BUYER_X = -ZONE_PITCH;
  const STOCK_X = 0;
  const CLOSING_X = ZONE_PITCH;

  const ROLL_Y = STALL_Y - 0.38;
  const ROLL_W = P ? 0.43 : 0.65;
  const ROLL_H = P ? 0.28 : 0.34;
  const ROLL_SP = P ? 0.52 : 0.78;

  function roll(x, y) {
    const body = new M.RoundedRectangle({
      width: ROLL_W,
      height: ROLL_H,
      cornerRadius: ROLL_H * 0.47,
      color: CYAN,
      strokeWidth: 1.8
    });

    body.setFill(CYAN, 0.82);
    body.moveTo(at(x, y));

    const marks = [-0.21, 0, 0.21].map(q => {
      const px = x + q * ROLL_W;

      return line(
        px - ROLL_W * 0.07,
        y - ROLL_H * 0.18,
        px + ROLL_W * 0.07,
        y + ROLL_H * 0.18,
        "#D7FAFF",
        1.3
      );
    });

    return new M.VGroup(body, ...marks);
  }

  function buyerIcon(x, y) {
    const head = new M.Circle({
      radius: 0.12,
      color: INK,
      strokeWidth: 1.2
    });

    head.setFill(INK, 0.88);
    head.moveTo(at(x, y + 0.13));

    const body = new M.RoundedRectangle({
      width: 0.35,
      height: 0.24,
      cornerRadius: 0.10,
      color: INK,
      strokeWidth: 1
    });

    body.setFill(INK, 0.65);
    body.moveTo(at(x, y - 0.11));

    return new M.VGroup(head, body);
  }

  function tray(x, y, color) {
    const w = ZONE_W - 0.35;

    return new M.VGroup(
      line(x - w / 2, y, x + w / 2, y, color, 2.4),
      line(x - w / 2, y, x - w / 2 - 0.08, y + 0.15, color, 2),
      line(x + w / 2, y, x + w / 2 + 0.08, y + 0.15, color, 2)
    );
  }

  function stall() {
    const names = ["Buyer", "Stock", "Closing tray"];
    const xs = [BUYER_X, STOCK_X, CLOSING_X];
    const colors = [GREEN, CYAN, GOLD];

    const zones = xs.map((x, i) =>
      new M.VGroup(
        box(x, STALL_Y, ZONE_W, ZONE_H, colors[i], 0.88),
        txt(
          names[i],
          P ? 18 : 22,
          colors[i],
          x,
          STALL_Y + 0.61,
          ZONE_W - 0.24
        ),
        tray(x, ROLL_Y - 0.27, colors[i])
      )
    );

    return new M.VGroup(
      ...zones,
      buyerIcon(BUYER_X, STALL_Y + 0.05)
    );
  }

  function freshRolls() {
    return [-1, 0, 1].map(i =>
      roll(STOCK_X + i * ROLL_SP, ROLL_Y)
    );
  }

  const counter = stall();
  let rolls = [];

  async function sellAll() {
    await play(
      new M.LaggedStart(
        rolls.map((r, i) =>
          new M.Transform(
            r,
            roll(BUYER_X + (i - 1) * ROLL_SP, ROLL_Y),
            { pathArc: -0.65 }
          )
        ),
        { lagRatio: 0.30, runTime: 1.9 }
      )
    );
  }

  async function restock() {
    await leave(...rolls);

    rolls = freshRolls();

    await stagger(rolls, 0.95);
  }

  // ------------------------------------------------------------
  // Single equation at a time
  // ------------------------------------------------------------

  const EQ_Y = P ? -2.05 : -2.10;
  let currentEquation = null;

  function equation(s, color = GOLD, y = EQ_Y, label = "") {
    const w = P ? 6.55 : 9.35;
    const h = label ? 1.25 : 0.88;

    const parts = [
      box(0, y, w, h, color)
    ];

    if (label) {
      parts.push(
        txt(label, P ? 18 : 21, MUTED, 0, y + 0.35, w - 0.5)
      );
    }

    parts.push(
      txt(
        s,
        P ? 31 : 39,
        color,
        0,
        y - (label ? 0.16 : 0),
        w - 0.55,
        true
      )
    );

    return new M.VGroup(...parts);
  }

  async function eq(s, color = GOLD, y = EQ_Y, label = "") {
    if (currentEquation) await leave(currentEquation);

    currentEquation = equation(s, color, y, label);

    await enter(currentEquation);
  }

  async function removeEquation() {
    if (currentEquation) await leave(currentEquation);
    currentEquation = null;
  }

  // ------------------------------------------------------------
  // 0 — Three draws, in their original order
  // ------------------------------------------------------------

  await until(S(0));

  await stagger(cards, 1.8);

  // ------------------------------------------------------------
  // 1 — One sale; two rolls left
  // ------------------------------------------------------------

  await until(S(1));

  await enter(bands[0], counter);

  rolls = freshRolls();

  await stagger(rolls, 0.95);

  await play(
    new M.Transform(
      rolls[0],
      roll(BUYER_X, ROLL_Y),
      { pathArc: -0.75, runTime: 0.9 }
    )
  );

  await play(
    new M.LaggedStart(
      [
        new M.Transform(
          rolls[1],
          roll(CLOSING_X - ROLL_SP / 2, ROLL_Y),
          { pathArc: 0.65 }
        ),
        new M.Transform(
          rolls[2],
          roll(CLOSING_X + ROLL_SP / 2, ROLL_Y),
          { pathArc: 0.65 }
        )
      ],
      { lagRatio: 0.30, runTime: 1.45 }
    )
  );

  await eq("3 − 1 = 2", CYAN);

  // ------------------------------------------------------------
  // 2 — Five coins from the sale and two leftover coins
  // ------------------------------------------------------------

  await until(S(2));

  await play(
    new M.Indicate(rolls[0], { color: GOLD })
  );

  await eq("5 + 2 × 1", GOLD);

  await play(
    new M.LaggedStart(
      [
        new M.Indicate(rolls[1], { color: GOLD }),
        new M.Indicate(rolls[2], { color: GOLD })
      ],
      { lagRatio: 0.30, runTime: 1.35 }
    )
  );

  // ------------------------------------------------------------
  // 3 — Seven received; one coin of profit
  // ------------------------------------------------------------

  await until(S(3));

  await eq("5 + 2 = 7", GOLD);

  await until(S(3) + (E(3) - S(3)) * 0.43);

  await eq("7 − 6 = 1", GREEN);

  await enter(tiles[0]);

  // ------------------------------------------------------------
  // 4 — Day two: three buyers, three sales
  // ------------------------------------------------------------

  await until(S(4));

  await removeEquation();
  await enter(bands[1]);

  await restock();
  await sellAll();

  await eq("3 × 5 − 6 = 9", GREEN);
  await enter(tiles[1]);

  // ------------------------------------------------------------
  // 5 — Day three: five buyers, still only three rolls
  // ------------------------------------------------------------

  await until(S(5));

  await removeEquation();
  await enter(bands[2]);

  await restock();
  await sellAll();

  await eq("15 − 6 = 9", GREEN);
  await enter(tiles[2]);

  // ------------------------------------------------------------
  // 6 — Gather the three daily profits
  // ------------------------------------------------------------

  await until(S(6));

  await removeEquation();

  await leave(
    ...cards,
    ...bands,
    counter,
    ...rolls
  );

  const SUM_TILE_Y = P ? 1.75 : 1.05;
  const SUM_PITCH = P ? 2.19 : 3.10;
  const SUM_EQ_Y = P ? -0.25 : -0.70;

  await play(
    new M.LaggedStart(
      tiles.map((tile, i) =>
        new M.Transform(
          tile,
          profitTile(
            i,
            (i - 1) * SUM_PITCH,
            SUM_TILE_Y,
            true
          ),
          { pathArc: (i - 1) * 0.18 }
        )
      ),
      { lagRatio: 0.12, runTime: 1.5 }
    )
  );

  const plusSigns = [-0.5, 0.5].map(q =>
    txt(
      "+",
      P ? 28 : 36,
      MUTED,
      q * SUM_PITCH,
      SUM_TILE_Y,
      0.45
    )
  );

  await enter(...plusSigns);

  await eq("1 + 9 = 10", GOLD, SUM_EQ_Y);

  await until(S(6) + (E(6) - S(6)) * 0.52);

  await eq("10 + 9 = 19", GOLD, SUM_EQ_Y);

  // ------------------------------------------------------------
  // 7 — The three-day sample average
  // ------------------------------------------------------------

  await until(S(7));

  const sampleUnit = txt(
    "coins per day",
    P ? 23 : 26,
    MUTED,
    0,
    SUM_EQ_Y - 0.77
  );

  await eq("19 ÷ 3 ≈ 6.33", GREEN, SUM_EQ_Y);
  await enter(sampleUnit);

  // ------------------------------------------------------------
  // 8 — Name the method
  // ------------------------------------------------------------

  await until(S(8));

  const methodY = P ? -3.05 : -2.15;

  const method = new M.VGroup(
    txt(
      "Monte Carlo sampling",
      P ? 29 : 35,
      CYAN,
      0,
      methodY
    ),
    txt(
      "Random draws → average profit",
      P ? 19 : 23,
      MUTED,
      0,
      methodY - 0.52
    )
  );

  await enter(method);

  // ------------------------------------------------------------
  // 9 — Replace the sample with four equally likely quarters
  // ------------------------------------------------------------

  await until(S(9));

  await clear();
  currentEquation = null;

  const STRIP_W = P ? 6.35 : 10.80;
  const STRIP_H = P ? 1.85 : 1.40;
  const STRIP_Y = P ? 2.05 : 1.15;
  const LEFT = -STRIP_W / 2;
  const QW = STRIP_W / 4;

  const quarterColors = [CYAN, VIOLET, VIOLET, PINK];
  const quarterDemand = [1, 3, 3, 5];
  const quarterProfit = [1, 9, 9, 9];

  const qx = i => LEFT + (i + 0.5) * QW;

  const quarterCells = quarterColors.map((color, i) => {
    const r = rect(
      qx(i),
      STRIP_Y,
      QW,
      STRIP_H,
      color,
      0.18
    );

    const demand = txt(
      `Demand ${quarterDemand[i]}`,
      P ? 17 : 24,
      color,
      qx(i),
      STRIP_Y + STRIP_H * 0.23,
      QW - 0.13
    );

    return new M.VGroup(r, demand);
  });

  const cuts = [0, 0.25, 0.50, 0.75, 1];
  const cutLabels = ["0", "0.25", "0.50", "0.75", "1"];

  const ticks = cuts.map((v, i) => {
    const x = LEFT + v * STRIP_W;
    const bottom = STRIP_Y - STRIP_H / 2;

    return new M.VGroup(
      line(x, bottom, x, bottom - 0.15, MUTED, 1.8),
      txt(
        cutLabels[i],
        P ? 17 : 21,
        MUTED,
        x,
        bottom - 0.40,
        0.90,
        true
      )
    );
  });

  // A single bracket joins the middle two quarters.
  const bracketY = STRIP_Y + STRIP_H / 2 + 0.18;
  const middleL = LEFT + QW;
  const middleR = LEFT + 3 * QW;

  const middleBracket = new M.VGroup(
    line(middleL, bracketY, middleR, bracketY, VIOLET, 2),
    line(middleL, bracketY, middleL, bracketY - 0.13, VIOLET, 2),
    line(middleR, bracketY, middleR, bracketY - 0.13, VIOLET, 2),
    txt(
      "Middle demand",
      P ? 18 : 22,
      VIOLET,
      0,
      bracketY + 0.30,
      2 * QW - 0.20
    )
  );

  await stagger(quarterCells, 1.6);
  await enter(...ticks, middleBracket);

  // ------------------------------------------------------------
  // 10 — Stamp the four possible quarter profits
  // ------------------------------------------------------------

  await until(S(10));

  const stamps = quarterProfit.map((v, i) =>
    txt(
      v === 1 ? "1 coin" : "9 coins",
      P ? 27 : 36,
      GREEN,
      qx(i),
      STRIP_Y - STRIP_H * 0.15,
      QW - 0.15,
      true
    )
  );

  await stagger(stamps, 1.4);

  const EXACT_EQ_Y = P ? -0.55 : -1.15;
  const beat10 = E(10) - S(10);

  await eq("1 + 9 = 10", GOLD, EXACT_EQ_Y);

  await until(S(10) + beat10 * 0.46);

  await eq("10 + 9 = 19", GOLD, EXACT_EQ_Y);

  await until(S(10) + beat10 * 0.72);

  await eq("19 + 9 = 28", GOLD, EXACT_EQ_Y);

  // ------------------------------------------------------------
  // 11 — Exact average versus the Monte Carlo estimate
  // ------------------------------------------------------------

  await until(S(11));

  await removeEquation();

  const finalW = P ? 6.50 : 9.60;
  const finalY = P ? -0.75 : -1.18;

  const exact = new M.VGroup(
    box(0, finalY, finalW, 1.12, GREEN),
    txt(
      "Exact average",
      P ? 19 : 22,
      MUTED,
      0,
      finalY + 0.30
    ),
    txt(
      "28 ÷ 4 = 7",
      P ? 37 : 45,
      GREEN,
      0,
      finalY - 0.18,
      finalW - 0.55,
      true
    )
  );

  const comparison = new M.VGroup(
    txt(
      "Three-draw estimate: 6.33",
      P ? 25 : 30,
      GOLD,
      0,
      finalY - 0.91,
      finalW
    ),
    txt(
      "coins per day",
      P ? 19 : 22,
      MUTED,
      0,
      finalY - 1.36
    )
  );

  await enter(exact);
  await enter(comparison);

  // ------------------------------------------------------------
  // Leave a clean stage for STEP 04.
  // ------------------------------------------------------------

  await until(Math.max(S(11), E(11) - 0.65));

  await clear();
}
