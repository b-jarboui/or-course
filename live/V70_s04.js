// STEP 04
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // V70 — Replay and Check the Draws
  // The narration supplies no numerical seed, so the seed field is symbolic.
  // The final application is an illustrated interface, not a working generator.
  // Browser rendering and narration synchronisation have not been runtime-tested.

  const CYAN = C.cyan;
  const PINK = C.pink || "#F28AB2";
  const GOLD = C.amber;
  const GREEN = C.green;
  const VIOLET = C.violet;
  const INK = C.ink;
  const MUTED = C.muted;
  const CARD = C.card;

  const DRAWS = [0.10, 0.40, 0.82];
  const REPAIR = [0, 0, 4];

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

  function rect(x, y, w, h, color, opacity = 0.20) {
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
        { lagRatio: 0.22, runTime: duration }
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

  async function create(...objects) {
    if (!objects.length) return;

    objects.forEach(o => live.add(o));

    await play(
      ...objects.map(o => new M.Create(o))
    );
  }

  // ------------------------------------------------------------
  // Replay track
  // ------------------------------------------------------------

  const TRACK_Y = P ? 0.95 : -0.20;
  const TRACK_W = P ? 1.95 : 3.00;
  const TRACK_H = P ? 1.50 : 1.40;
  const TRACK_SP = P ? 2.28 : 3.50;

  const dayX = i => (i - 1) * TRACK_SP;

  function replayCard(i) {
    const x = dayX(i);

    return new M.VGroup(
      box(x, TRACK_Y, TRACK_W, TRACK_H, MUTED),
      txt(
        `DAY ${i + 1}`,
        P ? 18 : 21,
        MUTED,
        x,
        TRACK_Y + 0.43,
        TRACK_W - 0.25
      )
    );
  }

  function replayValue(i) {
    return txt(
      DRAWS[i].toFixed(2),
      P ? 36 : 46,
      GOLD,
      dayX(i),
      TRACK_Y - 0.15,
      TRACK_W - 0.28,
      true
    );
  }

  const replayCards = DRAWS.map((_, i) => replayCard(i));

  const connectors = [0, 1].map(i => {
    const left = dayX(i) + TRACK_W / 2 + 0.05;
    const right = dayX(i + 1) - TRACK_W / 2 - 0.05;

    return line(left, TRACK_Y, right, TRACK_Y, MUTED, 2);
  });

  let replayValues = DRAWS.map((_, i) => replayValue(i));

  const REPLAY_TITLE_Y = P ? 2.45 : 1.25;

  const replayTitle = txt(
    "Replay the draws",
    P ? 31 : 39,
    CYAN,
    0,
    REPLAY_TITLE_Y
  );

  // ------------------------------------------------------------
  // 0 — Return to the original sequence
  // ------------------------------------------------------------

  await until(S(0));

  await enter(replayTitle, ...connectors);
  await stagger(replayCards, 1.1);
  await stagger(replayValues, 1.5);

  // ------------------------------------------------------------
  // 1 — Explain the seed
  // ------------------------------------------------------------

  await until(S(1));

  await leave(replayTitle);

  const SEED_Y = P ? 3.55 : 1.87;
  const SEED_W = P ? 6.25 : 6.90;

  const fieldWidth = P ? 3.05 : 3.35;
  const fieldX = P ? -0.20 : -0.28;
  const resetX = P ? 2.20 : 2.45;
  const resetW = P ? 1.25 : 1.45;

  const seedField = new M.VGroup(
    box(0, SEED_Y, SEED_W, 0.94, CYAN),
    txt(
      "Seed",
      P ? 21 : 25,
      CYAN,
      -SEED_W / 2 + 0.65,
      SEED_Y,
      1.05
    ),
    box(fieldX, SEED_Y, fieldWidth, 0.52, MUTED, 1, 0.10),
    txt(
      "Same seed",
      P ? 20 : 24,
      INK,
      fieldX,
      SEED_Y,
      fieldWidth - 0.25
    ),
    box(resetX, SEED_Y, resetW, 0.52, CYAN, 0.90, 0.10),
    txt(
      "Reset",
      P ? 19 : 22,
      CYAN,
      resetX,
      SEED_Y,
      resetW - 0.16
    )
  );

  const seedNote = txt(
    "Starting number",
    P ? 22 : 26,
    MUTED,
    0,
    SEED_Y - 0.80
  );

  await enter(seedField, seedNote);

  // ------------------------------------------------------------
  // 2 — Reset, then replay exactly the same draws
  // ------------------------------------------------------------

  await until(S(2));

  await leave(seedNote, ...replayValues);

  await play(
    new M.Indicate(seedField, {
      color: CYAN,
      runTime: 0.85
    })
  );

  replayValues = DRAWS.map((_, i) => replayValue(i));

  await stagger(replayValues, 2.0);

  const sameOrder = txt(
    "Same seed → same draws",
    P ? 25 : 30,
    GREEN,
    0,
    P ? -0.85 : -1.75
  );

  await enter(sameOrder);

  // ------------------------------------------------------------
  // Roll-stall details
  // ------------------------------------------------------------

  const STALL_Y = P ? 0.30 : -0.15;
  const ZONE_W = P ? 2.04 : 3.04;
  const ZONE_H = P ? 2.10 : 1.90;
  const ZONE_SP = P ? 2.27 : 3.42;

  const BUYER_X = -ZONE_SP;
  const STOCK_X = 0;
  const CLOSING_X = ZONE_SP;

  const ROLL_Y = STALL_Y - 0.35;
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
      radius: 0.13,
      color: INK,
      strokeWidth: 1
    });

    head.setFill(INK, 0.86);
    head.moveTo(at(x, y + 0.14));

    const body = new M.RoundedRectangle({
      width: 0.37,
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
        box(x, STALL_Y, ZONE_W, ZONE_H, colors[i]),
        txt(
          names[i],
          P ? 18 : 23,
          colors[i],
          x,
          STALL_Y + 0.66,
          ZONE_W - 0.25
        ),
        tray(x, ROLL_Y - 0.29, colors[i])
      )
    );

    return new M.VGroup(
      ...zones,
      buyerIcon(BUYER_X, STALL_Y + 0.08)
    );
  }

  function coinMarker(x, y) {
    const radius = P ? 0.18 : 0.23;

    const ring = new M.Circle({
      radius,
      color: GOLD,
      strokeWidth: 2
    });

    ring.setFill(GOLD, 0.20);
    ring.moveTo(at(x, y));

    return new M.VGroup(
      ring,
      txt(
        "1",
        P ? 17 : 21,
        GOLD,
        x,
        y,
        radius * 1.45,
        true
      ),
      txt(
        "+1 coin",
        P ? 14 : 18,
        GOLD,
        x,
        y - 0.43,
        P ? 0.90 : 1.30,
        true
      )
    );
  }

  // ------------------------------------------------------------
  // 3 — Replay day one closely
  // ------------------------------------------------------------

  await until(S(3));

  await clear();

  const FOCUS_Y = P ? 3.10 : 1.90;

  const focusDraw = new M.VGroup(
    box(0, FOCUS_Y, P ? 5.50 : 6.25, 0.90, CYAN),
    txt(
      "DAY 1",
      P ? 18 : 22,
      MUTED,
      P ? -1.83 : -2.13,
      FOCUS_Y,
      1.25
    ),
    txt(
      "0.10",
      P ? 37 : 44,
      GOLD,
      0,
      FOCUS_Y,
      1.65,
      true
    ),
    txt(
      "Demand 1",
      P ? 20 : 24,
      CYAN,
      P ? 1.78 : 2.00,
      FOCUS_Y,
      1.65
    )
  );

  const counter = stall();

  const rolls = [-1, 0, 1].map(i =>
    roll(STOCK_X + i * ROLL_SP, ROLL_Y)
  );

  await enter(focusDraw, counter);
  await stagger(rolls, 1.0);

  await play(
    new M.Transform(
      rolls[0],
      roll(BUYER_X, ROLL_Y),
      { pathArc: -0.75, runTime: 1.3 }
    )
  );

  // ------------------------------------------------------------
  // 4 — Each remaining roll earns one coin
  // ------------------------------------------------------------

  await until(S(4));

  const closingPositions = [
    CLOSING_X - ROLL_SP / 2,
    CLOSING_X + ROLL_SP / 2
  ];

  const COIN_Y = P ? -1.45 : -1.55;
  const COIN_SP = P ? 0.95 : 1.23;

  const markers = [
    coinMarker(CLOSING_X - COIN_SP / 2, COIN_Y),
    coinMarker(CLOSING_X + COIN_SP / 2, COIN_Y)
  ];

  // Separate transfers make both leftover receipts visible.
  for (let i = 0; i < 2; i++) {
    await play(
      new M.Transform(
        rolls[i + 1],
        roll(closingPositions[i], ROLL_Y),
        { pathArc: 0.70, runTime: 1.05 }
      )
    );

    await enter(markers[i]);

    await play(
      new M.Indicate(markers[i], {
        color: GOLD,
        runTime: 0.55
      })
    );
  }

  // ------------------------------------------------------------
  // Café blender illustration
  // ------------------------------------------------------------

  function blender(x, y, scale = 1) {
    const glass = new M.RoundedRectangle({
      width: 1.45,
      height: 1.68,
      cornerRadius: 0.20,
      color: CYAN,
      strokeWidth: 2.4
    });

    glass.setFill(CYAN, 0.09);
    glass.moveTo(at(x, y + 0.36));

    const liquid = new M.RoundedRectangle({
      width: 1.22,
      height: 0.58,
      cornerRadius: 0.12,
      color: GREEN,
      strokeWidth: 1.2
    });

    liquid.setFill(GREEN, 0.31);
    liquid.moveTo(at(x, y - 0.10));

    const lid = new M.RoundedRectangle({
      width: 1.65,
      height: 0.18,
      cornerRadius: 0.08,
      color: MUTED,
      strokeWidth: 1.5
    });

    lid.setFill(MUTED, 0.85);
    lid.moveTo(at(x, y + 1.25));

    const cap = new M.RoundedRectangle({
      width: 0.52,
      height: 0.19,
      cornerRadius: 0.08,
      color: MUTED,
      strokeWidth: 1.5
    });

    cap.setFill(MUTED, 0.85);
    cap.moveTo(at(x, y + 1.40));

    const handle = new M.VGroup(
      line(x + 0.76, y + 0.96, x + 1.12, y + 0.96, CYAN, 3.2),
      line(x + 1.12, y + 0.96, x + 1.12, y - 0.06, CYAN, 3.2),
      line(x + 1.12, y - 0.06, x + 0.76, y - 0.06, CYAN, 3.2)
    );

    const base = new M.RoundedRectangle({
      width: 1.78,
      height: 0.79,
      cornerRadius: 0.18,
      color: MUTED,
      strokeWidth: 2.2
    });

    base.setFill(CARD, 1);
    base.moveTo(at(x, y - 0.87));

    const dial = new M.Circle({
      radius: 0.21,
      color: CYAN,
      strokeWidth: 2
    });

    dial.setFill(CYAN, 0.17);
    dial.moveTo(at(x, y - 0.87));

    const dialMark = line(
      x,
      y - 0.87,
      x + 0.09,
      y - 0.73,
      CYAN,
      2
    );

    const feet = [-0.61, 0.61].map(dx =>
      rect(x + dx, y - 1.31, 0.30, 0.13, MUTED, 0.85)
    );

    const blade = new M.VGroup(
      line(x - 0.32, y - 0.24, x + 0.32, y - 0.03, INK, 2),
      line(x - 0.32, y - 0.03, x + 0.32, y - 0.24, INK, 2)
    );

    const g = new M.VGroup(
      handle,
      glass,
      liquid,
      blade,
      lid,
      cap,
      base,
      dial,
      dialMark,
      ...feet
    );

    g.scale(scale);
    g.moveTo(at(x, y));

    return g;
  }

  function outcome(x, y, text, cost, color) {
    const w = P ? 2.90 : 4.10;

    return new M.VGroup(
      box(x, y, w, 1.16, color),
      txt(
        text,
        P ? 19 : 23,
        color,
        x,
        y + 0.29,
        w - 0.25
      ),
      txt(
        cost,
        P ? 28 : 36,
        color,
        x,
        y - 0.19,
        w - 0.30,
        true
      )
    );
  }

  // ------------------------------------------------------------
  // 5 — A new example: the café blender
  // ------------------------------------------------------------

  await until(S(5));

  await clear();

  const BLENDER_Y = P ? 1.95 : 0.72;
  const OUTCOME_Y = P ? -0.70 : -1.65;
  const OUTCOME_X = P ? 1.66 : 2.35;

  const machine = blender(0, BLENDER_Y, P ? 1.32 : 1.04);

  const smooth = outcome(
    -OUTCOME_X,
    OUTCOME_Y,
    "Runs smoothly",
    "0 coins",
    GREEN
  );

  const repair = outcome(
    OUTCOME_X,
    OUTCOME_Y,
    "Needs repair",
    "4 coins",
    PINK
  );

  const equalChance = txt(
    "Equal chances",
    P ? 24 : 27,
    MUTED,
    0,
    OUTCOME_Y - 0.92
  );

  await enter(machine);
  await enter(smooth, repair);
  await enter(equalChance);

  // ------------------------------------------------------------
  // 6 — Two equally wide repair-cost bands
  // ------------------------------------------------------------

  await until(S(6));

  await clear();

  const STRIP_W = P ? 6.35 : 10.40;
  const STRIP_H = P ? 1.45 : 1.22;
  const STRIP_Y = P ? 2.45 : 1.05;
  const LEFT = -STRIP_W / 2;
  const rx = v => LEFT + v * STRIP_W;

  const halfW = STRIP_W / 2;

  const repairBands = [
    new M.VGroup(
      rect(rx(0.25), STRIP_Y, halfW, STRIP_H, GREEN, 0.22),
      txt(
        "0 coins",
        P ? 34 : 46,
        GREEN,
        rx(0.25),
        STRIP_Y - 0.13,
        halfW - 0.30,
        true
      )
    ),
    new M.VGroup(
      rect(rx(0.75), STRIP_Y, halfW, STRIP_H, PINK, 0.22),
      txt(
        "4 coins",
        P ? 34 : 46,
        PINK,
        rx(0.75),
        STRIP_Y - 0.13,
        halfW - 0.30,
        true
      )
    )
  ];

  const repairTicks = [0, 0.50, 1].map((v, i) => {
    const x = rx(v);
    const bottom = STRIP_Y - STRIP_H / 2;
    const label = ["0", "0.50", "1"][i];

    return new M.VGroup(
      line(x, bottom, x, bottom - 0.14, MUTED, 2),
      txt(
        label,
        P ? 18 : 22,
        MUTED,
        x,
        bottom - 0.40,
        0.95,
        true
      )
    );
  });

  const midpoint = line(
    0,
    STRIP_Y - STRIP_H / 2,
    0,
    STRIP_Y + STRIP_H / 2,
    INK,
    2.4
  );

  await stagger(repairBands, 1.2);
  await enter(midpoint, ...repairTicks);

  // ------------------------------------------------------------
  // 7 — Replay 0.10, 0.40 and 0.82 on the repair strip
  // ------------------------------------------------------------

  await until(S(7));

  const COST_Y = P ? 0.18 : -0.79;
  const COST_W = P ? 1.95 : 2.90;
  const COST_SP = P ? 2.25 : 3.40;

  function drawMarker(i) {
    const x = rx(DRAWS[i]);
    const y = STRIP_Y + STRIP_H / 2;
    const labelY = y + 0.46;

    return new M.VGroup(
      line(x, y, x, y + 0.20, GOLD, 1.5),
      dot(x, y, 0.19, GOLD, 0.18),
      dot(x, y, 0.085, GOLD),
      txt(
        DRAWS[i].toFixed(2),
        P ? 23 : 27,
        GOLD,
        x,
        labelY,
        P ? 1.15 : 1.40,
        true
      )
    );
  }

  function costCard(i) {
    const x = (i - 1) * COST_SP;
    const color = REPAIR[i] === 0 ? GREEN : PINK;

    return new M.VGroup(
      box(x, COST_Y, COST_W, 0.95, color),
      txt(
        `DAY ${i + 1}`,
        P ? 16 : 18,
        MUTED,
        x,
        COST_Y + 0.27,
        COST_W - 0.25
      ),
      txt(
        `${REPAIR[i]} coins`,
        P ? 25 : 33,
        color,
        x,
        COST_Y - 0.14,
        COST_W - 0.25,
        true
      )
    );
  }

  const markersOnStrip = DRAWS.map((_, i) => drawMarker(i));
  const costs = REPAIR.map((_, i) => costCard(i));

  for (let i = 0; i < DRAWS.length; i++) {
    await enter(markersOnStrip[i]);
    await enter(costs[i]);
  }

  // ------------------------------------------------------------
  // Calculation panel
  // ------------------------------------------------------------

  const EQ_Y = P ? -1.70 : -2.10;
  let equationNow = null;

  function equation(s, color, y = EQ_Y, label = "") {
    const w = P ? 6.45 : 9.30;
    const h = label ? 1.14 : 0.88;

    const parts = [
      box(0, y, w, h, color)
    ];

    if (label) {
      parts.push(
        txt(label, P ? 18 : 21, MUTED, 0, y + 0.30, w - 0.4)
      );
    }

    parts.push(
      txt(
        s,
        P ? 32 : 39,
        color,
        0,
        y - (label ? 0.17 : 0),
        w - 0.50,
        true
      )
    );

    return new M.VGroup(...parts);
  }

  async function eq(s, color, y = EQ_Y, label = "") {
    if (equationNow) await leave(equationNow);

    equationNow = equation(s, color, y, label);

    await enter(equationNow);
  }

  // ------------------------------------------------------------
  // 8 — Monte Carlo estimate of the repair cost
  // ------------------------------------------------------------

  await until(S(8));

  await eq("0 + 0 + 4 = 4", GOLD);

  await until(S(8) + (E(8) - S(8)) * 0.48);

  await eq("4 ÷ 3 ≈ 1.33", CYAN);

  // ------------------------------------------------------------
  // 9 — Exact expected repair cost
  // ------------------------------------------------------------

  await until(S(9));

  await leave(
    ...costs,
    ...markersOnStrip,
    equationNow
  );

  equationNow = null;

  const EXACT_Y = P ? -0.18 : -0.70;

  await eq(
    "(0 + 4) ÷ 2 = 2",
    GREEN,
    EXACT_Y,
    "Exact average"
  );

  const repairComparison = new M.VGroup(
    txt(
      "Three-draw estimate: 1.33",
      P ? 25 : 30,
      GOLD,
      0,
      EXACT_Y - 0.98
    ),
    txt(
      "coins per day",
      P ? 20 : 23,
      MUTED,
      0,
      EXACT_Y - 1.40
    )
  );

  await enter(repairComparison);

  // ------------------------------------------------------------
  // Application preview: controls and revealed draws
  // ------------------------------------------------------------

  const CONTROL_Y = P ? 4.70 : 2.30;
  const CONTROL_W = P ? 2.04 : 3.25;
  const CONTROL_SP = P ? 2.25 : 3.57;

  const APP_DRAW_Y = P ? 3.47 : 1.41;
  const APP_DRAW_W = P ? 1.85 : 2.55;
  const APP_DRAW_SP = P ? 2.12 : 2.90;

  function control(i, label, value, color) {
    const x = (i - 1) * CONTROL_SP;

    return new M.VGroup(
      box(x, CONTROL_Y, CONTROL_W, 0.86, color),
      txt(
        label,
        P ? 17 : 19,
        MUTED,
        x,
        CONTROL_Y + 0.23,
        CONTROL_W - 0.25
      ),
      txt(
        value,
        P ? 21 : 26,
        color,
        x,
        CONTROL_Y - 0.13,
        CONTROL_W - 0.24
      )
    );
  }

  function appDraw(i) {
    const x = (i - 1) * APP_DRAW_SP;

    return new M.VGroup(
      box(x, APP_DRAW_Y, APP_DRAW_W, 0.48, MUTED, 0.90, 0.12),
      txt(
        DRAWS[i].toFixed(2),
        P ? 24 : 28,
        GOLD,
        x,
        APP_DRAW_Y,
        APP_DRAW_W - 0.26,
        true
      )
    );
  }

  // ------------------------------------------------------------
  // Running-average graph
  // ------------------------------------------------------------

  // Profits from the supplied original draws: 1, 9, 9.
  // Their cumulative means are calculated without new random draws.

  const dailyProfits = [1, 9, 9];

  const running = dailyProfits.map((_, i) =>
    dailyProfits.slice(0, i + 1).reduce((a, b) => a + b, 0)
      / (i + 1)
  );

  const exactAverage = 7;

  const GX0 = P ? -2.85 : -4.80;
  const GX1 = P ? 2.95 : 5.10;
  const GY0 = P ? -3.60 : -2.08;
  const GY1 = P ? 2.10 : 0.63;

  const YMAX = 8;

  const gy = value =>
    GY0 + value / YMAX * (GY1 - GY0);

  const gx = i => {
    const first = GX0 + (P ? 0.68 : 0.92);
    const last = GX1 - (P ? 0.40 : 0.58);

    return first + i / 2 * (last - first);
  };

  function graphAxes() {
    const axes = [
      line(GX0, GY0, GX1, GY0, MUTED, 2.6),
      line(GX0, GY0, GX0, GY1, MUTED, 2.6)
    ];

    const yTicks = [0, 7].map(v =>
      new M.VGroup(
        line(GX0 - 0.09, gy(v), GX0 + 0.09, gy(v), MUTED, 2),
        txt(
          String(v),
          P ? 19 : 21,
          MUTED,
          GX0 - 0.31,
          gy(v),
          0.42,
          true
        )
      )
    );

    const xTicks = [1, 2, 3].map((v, i) =>
      new M.VGroup(
        line(gx(i), GY0 - 0.09, gx(i), GY0 + 0.09, MUTED, 2),
        txt(
          String(v),
          P ? 21 : 22,
          MUTED,
          gx(i),
          GY0 - 0.31,
          0.55,
          true
        )
      )
    );

    const yTitle = txt(
      "Average profit in coins per day",
      P ? 23 : 25,
      INK,
      (GX0 + GX1) / 2,
      GY1 + (P ? 0.53 : 0.25),
      P ? 6.45 : 10.40
    );

    const xTitle = txt(
      "Days",
      P ? 23 : 22,
      INK,
      (GX0 + GX1) / 2,
      GY0 - 0.67
    );

    return new M.VGroup(
      ...axes,
      ...yTicks,
      ...xTicks,
      yTitle,
      xTitle
    );
  }

  function averagePoint(i) {
    const x = gx(i);
    const y = gy(running[i]);

    return new M.VGroup(
      dot(x, y, P ? 0.20 : 0.16, CYAN, 0.18),
      dot(x, y, P ? 0.095 : 0.085, CYAN)
    );
  }

  const exactLine = new M.DashedLine({
    start: at(GX0, gy(exactAverage)),
    end: at(GX1, gy(exactAverage)),
    color: GOLD,
    strokeWidth: 2.4
  });

  const exactLabel = txt(
    "Exact: 7",
    P ? 22 : 23,
    GOLD,
    GX0 + (P ? 1.00 : 1.20),
    gy(exactAverage) + (P ? 0.30 : 0.24),
    P ? 1.85 : 2.25,
    true
  );

  const averageSegments = [0, 1].map(i =>
    line(
      gx(i),
      gy(running[i]),
      gx(i + 1),
      gy(running[i + 1]),
      CYAN,
      3.5
    )
  );

  const averagePoints = running.map((_, i) => averagePoint(i));

  const firstValue = txt(
    "1",
    P ? 22 : 23,
    CYAN,
    gx(0) + 0.21,
    gy(running[0]) + 0.30,
    0.50,
    true
  );

  const lastValue = txt(
    "6.33",
    P ? 27 : 29,
    CYAN,
    gx(2) - 0.18,
    gy(running[2]) - 0.37,
    1.30,
    true
  );

  const runningLabel = txt(
    "Running average",
    P ? 20 : 23,
    CYAN,
    gx(1) + (P ? 0.20 : 0.55),
    gy(running[1]) - (P ? 0.69 : 0.48),
    P ? 2.55 : 3.40
  );

  // ------------------------------------------------------------
  // 10 — Return to the roll-stall application
  // ------------------------------------------------------------

  await until(S(10));

  await clear();
  equationNow = null;

  const orderControl = control(
    0,
    "Order",
    "−  3 rolls  +",
    CYAN
  );

  const seedControl = control(
    1,
    "Seed",
    "Same seed",
    VIOLET
  );

  const revealControl = control(
    2,
    "Draws",
    "Reveal draws",
    GOLD
  );

  await enter(orderControl, seedControl, revealControl);

  // Highlight the editable controls without inventing a new seed,
  // stock level or sequence of random outcomes.
  await play(
    new M.Indicate(orderControl, {
      color: CYAN,
      runTime: 0.60
    }),
    new M.Indicate(seedControl, {
      color: VIOLET,
      runTime: 0.60
    })
  );

  const appDraws = DRAWS.map((_, i) => appDraw(i));

  await play(
    new M.Indicate(revealControl, {
      color: GOLD,
      runTime: 0.55
    })
  );

  await stagger(appDraws, 1.05);

  // The chart grows from the observed daily profits.
  const axes = graphAxes();

  await enter(axes);

  await create(exactLine);
  await enter(exactLabel);

  await enter(averagePoints[0], firstValue);

  for (let i = 0; i < averageSegments.length; i++) {
    await create(averageSegments[i]);
    await enter(averagePoints[i + 1]);
  }

  await enter(lastValue, runningLabel);

  // ------------------------------------------------------------
  // 11 — Invite the learner to practise in the application
  // ------------------------------------------------------------

  await until(S(11));

  // Keep the graph, original draws, order and seed controls visible.
  // Replace only the reveal button with the practice invitation.

  await leave(revealControl);

  const practiceControl = control(
    2,
    "Open application",
    "Link in description",
    GREEN
  );

  await enter(practiceControl);

  await play(
    new M.Indicate(practiceControl, {
      color: GREEN,
      runTime: 0.85
    })
  );

  // ------------------------------------------------------------
  // End with a completely empty stage.
  // ------------------------------------------------------------

  await until(Math.max(S(11), E(11) - 0.65));

  await clear();
}
