// STEP 04
export default async function (L) {
  const {
    M, S, E, until, play, show, showA, T, pill, P, FW, FH, C
  } = L;

  // V67 — Compare the Four Reservations
  // One persistent comparison table, a calculation panel,
  // a seven-second learner challenge, and a final comparison.
  // Layout follows the supplied engine API; browser rendering
  // and narration timing have not been runtime-tested.

  const BLUE = C.cyan;
  const ORANGE = "#F59E42";
  const GOLD = C.amber;
  const GREEN = C.green;

  const W = P ? FW - 0.65 : 11.80;
  const TOP = P ? 4.85 : 2.55;
  const HH = P ? 1.00 : 0.69;
  const RH = P ? 0.94 : 0.62;
  const BOTTOM = TOP - HH - 4 * RH;

  const CALC_Y = P ? -1.90 : -1.76;
  const CALC_W = W;
  const CALC_H = P ? 2.10 : 1.25;

  const widths = [
    W * 0.23,
    W * 0.25,
    W * 0.25,
    W * 0.27
  ];

  const edges = [-W / 2];

  widths.forEach(w => {
    edges.push(edges[edges.length - 1] + w);
  });

  const X = widths.map(
    (w, j) => edges[j] + w / 2
  );

  const headerY = TOP - HH / 2;
  const rowY = r => TOP - HH - (r + 0.5) * RH;
  const point = (x, y) => [x, y, 0];

  function text(s, size, color, x, y, bold = true, maxW = W) {
    const t = T(s, size, color, bold);

    if (t.getWidth() > maxW) {
      t.scale(maxW / t.getWidth());
    }

    t.moveTo(point(x, y));
    return t;
  }

  function rect(w, h, x, y, color, fill, opacity = 1, sw = 1) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: Math.min(0.14, h * 0.18),
      color,
      strokeWidth: sw
    });

    r.setFill(fill, opacity);
    r.moveTo(point(x, y));
    return r;
  }

  function line(x1, y1, x2, y2, color, sw = 1) {
    return new M.Line({
      start: point(x1, y1),
      end: point(x2, y2),
      color,
      strokeWidth: sw
    });
  }

  async function fade(...objects) {
    const items = objects.filter(Boolean);

    if (items.length) {
      await play(
        ...items.map(
          o => new M.FadeOut(o, { runTime: 0.27 })
        )
      );
    }
  }

  async function appear(...objects) {
    const items = objects.filter(Boolean);

    if (items.length) {
      await play(
        ...items.map(
          o => new M.FadeIn(o, { runTime: 0.38 })
        )
      );
    }
  }

  // Place intermediate reveals within a long narration sentence.

  async function within(i, fraction) {
    await until(
      S(i) + fraction * (E(i) - S(i))
    );
  }

  // ---------------------------------------------------------
  // TABLE
  // ---------------------------------------------------------

  const tableH = HH + 4 * RH;

  const tableBackground = rect(
    W,
    tableH,
    0,
    (TOP + BOTTOM) / 2,
    C.muted,
    C.card,
    0.95,
    1.4
  );

  const headerBackground = rect(
    W - 0.06,
    HH - 0.045,
    0,
    headerY,
    BLUE,
    BLUE,
    0.085,
    0
  );

  const averageBackground = rect(
    widths[3] - 0.08,
    4 * RH - 0.07,
    X[3],
    TOP - HH - 2 * RH,
    GREEN,
    GREEN,
    0.045,
    0
  );

  const rowBackgrounds = [1, 3].map(r =>
    rect(
      W - 0.08,
      RH - 0.055,
      0,
      rowY(r),
      C.muted,
      C.muted,
      0.045,
      0
    )
  );

  const gridLines = [];

  for (let j = 1; j < 4; j++) {
    gridLines.push(
      line(
        edges[j],
        BOTTOM + 0.08,
        edges[j],
        TOP - 0.08,
        C.muted,
        j === 3 ? 1.5 : 0.8
      )
    );
  }

  gridLines.push(
    line(
      -W / 2 + 0.06,
      TOP - HH,
      W / 2 - 0.06,
      TOP - HH,
      C.muted,
      1.5
    )
  );

  for (let r = 1; r < 4; r++) {
    const y = TOP - HH - r * RH;

    gridLines.push(
      line(
        -W / 2 + 0.06,
        y,
        W / 2 - 0.06,
        y,
        C.muted,
        0.8
      )
    );
  }

  const headings = [
    ["Reserved", "kits"],
    ["1 order", "bill"],
    ["3 orders", "bill"],
    ["Average", "bill"]
  ];

  const headingColors = [
    BLUE,
    C.ink,
    C.ink,
    GREEN
  ];

  const headingObjects = headings.map(([a, b], j) => {
    const dy = P ? 0.19 : 0.135;
    const maxW = widths[j] - 0.18;

    return new M.VGroup(
      text(
        a,
        P ? 20 : 22,
        headingColors[j],
        X[j],
        headerY + dy,
        true,
        maxW
      ),
      text(
        b,
        P ? 17 : 17,
        C.muted,
        X[j],
        headerY - dy,
        true,
        maxW
      )
    );
  });

  const reservationLabels = Array.from(
    { length: 4 },
    (_, r) => {
      const count = text(
        String(r),
        P ? 32 : 29,
        BLUE,
        X[0],
        rowY(r),
        true,
        widths[0] - 0.30
      );

      return count;
    }
  );

  const unitLabel = text(
    "All bills in coins",
    P ? 18 : 15,
    C.muted,
    W / 2 - 0.08,
    BOTTOM - (P ? 0.32 : 0.22),
    false,
    W - 0.30
  );

  unitLabel.moveTo(point(
    W / 2 - unitLabel.getWidth() / 2 - 0.10,
    BOTTOM - (P ? 0.32 : 0.22)
  ));

  const table = new M.VGroup(
    tableBackground,
    headerBackground,
    averageBackground,
    ...rowBackgrounds,
    ...gridLines,
    ...headingObjects,
    ...reservationLabels,
    unitLabel
  );

  const values = [
    [null, null, null],
    [null, null, null],
    [null, null, null],
    [null, null, null]
  ];

  function makeValue(row, col, n, color = null) {
    return text(
      String(n),
      P ? 32 : 29,
      color || (col === 3 ? GOLD : C.ink),
      X[col],
      rowY(row),
      true,
      widths[col] - 0.25
    );
  }

  async function reveal(row, col, n, color = null) {
    const previous = values[row][col - 1];

    if (previous) await fade(previous);

    const v = makeValue(row, col, n, color);
    values[row][col - 1] = v;

    await appear(v);
  }

  function outline(row, color = BLUE) {
    const r = new M.RoundedRectangle({
      width: W + 0.035,
      height: RH - 0.035,
      cornerRadius: 0.12,
      color,
      strokeWidth: 2.5
    });

    r.setFill(color, 0);
    r.moveTo(point(0, rowY(row)));

    return r;
  }

  let spot = null;

  async function spotlight(row, color = BLUE) {
    if (spot) await fade(spot);

    spot = outline(row, color);
    await play(new M.Create(spot));
  }

  async function clearSpotlight() {
    if (spot) await fade(spot);
    spot = null;
  }

  // ---------------------------------------------------------
  // CALCULATION PANEL
  // ---------------------------------------------------------

  function calculation(heading, equation, color = GOLD) {
    const bg = rect(
      CALC_W,
      CALC_H,
      0,
      CALC_Y,
      color,
      C.card,
      0.97,
      1.7
    );

    const h = text(
      heading,
      P ? 19 : 17,
      C.muted,
      0,
      CALC_Y + CALC_H * 0.29,
      true,
      CALC_W - 0.45
    );

    const eq = text(
      equation,
      P ? 30 : 31,
      color,
      0,
      CALC_Y - CALC_H * 0.13,
      true,
      CALC_W - 0.55
    );

    return new M.VGroup(bg, h, eq);
  }

  let panel = null;

  async function setPanel(next) {
    if (panel) await fade(panel);

    panel = next;

    if (panel) await appear(panel);
  }

  async function calc(heading, equation, color = GOLD) {
    await setPanel(
      calculation(heading, equation, color)
    );
  }

  // ---------------------------------------------------------
  // LEARNER TASK AND COUNTDOWN
  // ---------------------------------------------------------

  const taskRingX = W / 2 - (P ? 1.12 : 1.22);
  const taskRingY = CALC_Y;
  const taskTextX = -(P ? 1.00 : 1.10);
  const ringRadius = P ? 0.69 : 0.46;

  function taskCard() {
    const bg = rect(
      CALC_W,
      CALC_H,
      0,
      CALC_Y,
      GOLD,
      C.card,
      0.98,
      2
    );

    const availableW = CALC_W - (P ? 2.65 : 2.90);

    const title = text(
      "YOUR TURN · 3 RESERVED KITS",
      P ? 19 : 20,
      GOLD,
      taskTextX,
      CALC_Y + CALC_H * 0.29,
      true,
      availableW
    );

    const q1 = text(
      "Both possible bills?",
      P ? 25 : 23,
      C.ink,
      taskTextX,
      CALC_Y + CALC_H * 0.015,
      true,
      availableW
    );

    const q2 = text(
      "Average bill?",
      P ? 25 : 23,
      C.ink,
      taskTextX,
      CALC_Y - CALC_H * 0.25,
      true,
      availableW
    );

    return new M.VGroup(bg, title, q1, q2);
  }

  const ringBase = new M.Circle({
    radius: ringRadius,
    color: C.muted,
    strokeWidth: 2
  });

  ringBase.setFill(C.card, 0.95);
  ringBase.moveTo(point(taskRingX, taskRingY));

  // Seven luminous markers form a countdown ring.
  // One disappears after each elapsed second.

  const ringDots = Array.from({ length: 7 }, (_, j) => {
    const a = Math.PI / 2 - j * 2 * Math.PI / 7;

    const d = new M.Circle({
      radius: P ? 0.076 : 0.058,
      color: GOLD,
      strokeWidth: 1
    });

    d.setFill(GOLD, 1);

    d.moveTo(point(
      taskRingX + ringRadius * Math.cos(a),
      taskRingY + ringRadius * Math.sin(a)
    ));

    return d;
  });

  function timerNumber(n) {
    return text(
      String(n),
      P ? 35 : 28,
      GOLD,
      taskRingX,
      taskRingY,
      true,
      ringRadius * 1.45
    );
  }

  let timer = timerNumber(7);

  // ---------------------------------------------------------
  // HORIZONTAL AVERAGES STRIP
  // ---------------------------------------------------------

  function averageTile(k, n, x, w, color, selected = false) {
    const h = CALC_H * 0.65;
    const y = CALC_Y - CALC_H * 0.12;

    const bg = rect(
      w,
      h,
      x,
      y,
      selected ? GREEN : C.muted,
      selected ? GREEN : C.card,
      selected ? 0.12 : 0.92,
      selected ? 2.2 : 0.9
    );

    const label = text(
      `${k} ${k === 1 ? "kit" : "kits"}`,
      P ? 17 : 16,
      C.muted,
      x,
      y + h * 0.26,
      true,
      w - 0.16
    );

    const number = text(
      String(n),
      P ? 30 : 28,
      color,
      x,
      y - h * 0.14,
      true,
      w - 0.16
    );

    return new M.VGroup(bg, label, number);
  }

  function averagesStrip() {
    const bg = rect(
      CALC_W,
      CALC_H,
      0,
      CALC_Y,
      C.muted,
      C.card,
      0.97,
      1.2
    );

    const title = text(
      "AVERAGE COST · COINS",
      P ? 19 : 17,
      C.muted,
      0,
      CALC_Y + CALC_H * 0.35
    );

    const results = [10, 7, 6.5, 6];
    const gap = P ? 0.10 : 0.18;
    const tw = (CALC_W - 0.44 - gap * 3) / 4;

    const tiles = results.map((v, k) =>
      averageTile(
        k,
        v,
        (k - 1.5) * (tw + gap),
        tw,
        k === 3 ? GREEN : GOLD,
        k === 3
      )
    );

    return {
      group: new M.VGroup(bg, title, ...tiles),
      tiles
    };
  }

  function finalComparison() {
    const bg = rect(
      CALC_W,
      CALC_H,
      0,
      CALC_Y,
      GREEN,
      C.card,
      0.98,
      2
    );

    const title = text(
      "LOWEST EXPECTED COST",
      P ? 20 : 18,
      GREEN,
      0,
      CALC_Y + CALC_H * 0.34
    );

    const gap = P ? 0.19 : 0.32;
    const tw = Math.min(
      P ? 3.05 : 3.90,
      (CALC_W - 0.65 - gap) / 2
    );

    const a = averageTile(
      2, "6.5 coins",
      -(tw + gap) / 2,
      tw,
      GOLD,
      false
    );

    const b = averageTile(
      3, "6 coins",
      (tw + gap) / 2,
      tw,
      GREEN,
      true
    );

    return {
      group: new M.VGroup(bg, title, a, b),
      winner: b
    };
  }

  // ---------------------------------------------------------
  // NARRATION BEATS
  // ---------------------------------------------------------

  // 00 — Show all four reservation choices.
  // The two-kit row carries forward the preceding step's result.

  await until(S(0));

  await appear(table);

  values[2][0] = makeValue(2, 1, 4);
  values[2][1] = makeValue(2, 2, 9);
  values[2][2] = makeValue(2, 3, 6.5, GOLD);

  await play(
    new M.LaggedStart(
      values[2].map(v => new M.FadeIn(v)),
      { lagRatio: 0.20, runTime: 0.9 }
    )
  );

  await calc(
    "TWO EQUALLY LIKELY BILLS",
    "Average = (small bill + large bill) ÷ 2",
    C.ink
  );

  // 01 — Zero reservations: no advance payment.

  await until(S(1));

  await spotlight(0);

  await calc(
    "RESERVE 0 KITS",
    "0 × 2 = 0 coins",
    BLUE
  );

  // 02 — Zero reserved: calculate both bills and their average.

  await until(S(2));

  await calc(
    "1 ORDER",
    "1 × 5 = 5 coins",
    ORANGE
  );

  await reveal(0, 1, 5);

  await within(2, 0.24);

  await calc(
    "3 ORDERS",
    "3 × 5 = 15 coins",
    ORANGE
  );

  await reveal(0, 2, 15);

  await within(2, 0.53);

  await calc(
    "ADD THE BILLS",
    "5 + 15 = 20",
    GOLD
  );

  await within(2, 0.77);

  await calc(
    "AVERAGE BILL",
    "20 ÷ 2 = 10 coins",
    GOLD
  );

  await reveal(0, 3, 10, GOLD);

  // 03 — One reserved kit: the small order is fully covered.

  await until(S(3));

  await spotlight(1);

  await calc(
    "RESERVE 1 KIT",
    "1 × 2 = 2 coins",
    BLUE
  );

  await within(3, 0.51);

  await calc(
    "1 ORDER · NOTHING EXTRA TO BUY",
    "2 + 0 = 2 coins",
    BLUE
  );

  await reveal(1, 1, 2);

  // 04 — One reserved kit: calculate the large bill and average.

  await until(S(4));

  await calc(
    "KITS STILL NEEDED",
    "3 − 1 = 2 kits",
    ORANGE
  );

  await within(4, 0.21);

  await calc(
    "BUY THE TWO MISSING KITS",
    "2 × 5 = 10 coins",
    ORANGE
  );

  await within(4, 0.42);

  await calc(
    "3 ORDERS · TOTAL BILL",
    "2 + 10 = 12 coins",
    ORANGE
  );

  await reveal(1, 2, 12);

  await within(4, 0.66);

  await calc(
    "ADD THE TWO BILLS",
    "2 + 12 = 14",
    GOLD
  );

  await within(4, 0.84);

  await calc(
    "AVERAGE BILL",
    "14 ÷ 2 = 7 coins",
    GOLD
  );

  await reveal(1, 3, 7, GOLD);

  // 05 — Challenge: keep every three-kit answer unrevealed.

  await until(S(5));

  await spotlight(3, GOLD);
  await setPanel(taskCard());

  // 06 — Seven-second learner countdown.
  // The countdown is anchored to the pause sentence's start.

  await until(S(6));

  await play(
    new M.FadeIn(ringBase, { runTime: 0.20 }),
    new M.FadeIn(timer, { runTime: 0.20 }),
    ...ringDots.map(
      d => new M.FadeIn(d, { runTime: 0.20 })
    )
  );

  for (let elapsed = 1; elapsed <= 6; elapsed++) {
    await until(S(6) + elapsed);

    await play(
      new M.FadeOut(
        ringDots[elapsed - 1],
        { runTime: 0.18 }
      ),

      new M.Transform(
        timer,
        timerNumber(7 - elapsed),
        { runTime: 0.22 }
      )
    );
  }

  await until(S(6) + 7);

  await play(
    new M.FadeOut(ringDots[6], { runTime: 0.18 }),
    new M.FadeOut(timer, { runTime: 0.18 }),
    new M.FadeOut(ringBase, { runTime: 0.18 })
  );

  timer = null;

  // 07 — Reveal the three-kit calculation.

  await until(S(7));

  await spotlight(3, BLUE);

  await calc(
    "RESERVE 3 KITS",
    "3 × 2 = 6 coins",
    BLUE
  );

  await within(7, 0.29);

  await calc(
    "BOTH ORDERS ARE FULLY COVERED",
    "6 + 0 = 6 coins",
    BLUE
  );

  values[3][0] = makeValue(3, 1, 6, BLUE);
  values[3][1] = makeValue(3, 2, 6, BLUE);

  await play(
    new M.LaggedStart(
      [
        new M.FadeIn(values[3][0]),
        new M.FadeIn(values[3][1])
      ],
      { lagRatio: 0.35, runTime: 0.75 }
    )
  );

  await within(7, 0.60);

  await calc(
    "ADD THE TWO BILLS",
    "6 + 6 = 12",
    GOLD
  );

  await within(7, 0.81);

  await calc(
    "AVERAGE BILL",
    "12 ÷ 2 = 6 coins",
    GREEN
  );

  await reveal(3, 3, 6, GREEN);

  // 08 — Read all four averages from left to right.
  // The horizontal strip follows the narration while preserving
  // the original four-column comparison table.

  await until(S(8));

  await clearSpotlight();

  const strip = averagesStrip();
  await setPanel(strip.group);

  await play(
    new M.LaggedStart(
      strip.tiles.map((tile, j) =>
        new M.Indicate(
          tile.submobjects[2],
          { color: j === 3 ? GREEN : GOLD }
        )
      ),
      {
        lagRatio: 0.80,
        runTime: Math.max(1.8, E(8) - S(8) - 1.35)
      }
    )
  );

  // 09 — Reserving beyond three cannot save another purchase.

  await until(S(9));

  await spotlight(3, GREEN);

  await calc(
    "THREE KITS COVER EVERY ORDER",
    "No extra purchases",
    GREEN
  );

  await within(9, 0.50);

  await calc(
    "RESERVING MORE THAN THREE",
    "Each extra kit adds 2 coins",
    ORANGE
  );

  // 10 — Average demand is not the optimal reservation.

  await until(S(10));

  const comparisonOutline = outline(2, GOLD);
  await play(new M.Create(comparisonOutline));

  await calc(
    "AVERAGE ORDER SIZE",
    "(1 + 3) ÷ 2 = 2 kits",
    GOLD
  );

  await within(10, 0.55);

  await calc(
    "THREE KITS COST LESS ON AVERAGE",
    "6.5 − 6 = 0.5 coins",
    GREEN
  );

  await play(
    new M.LaggedStart(
      [
        new M.Indicate(values[2][2], { color: GOLD }),
        new M.Indicate(values[3][2], { color: GREEN })
      ],
      { lagRatio: 0.65, runTime: 1.35 }
    )
  );

  // 11 — Final result: three reserved kits, six coins on average.

  await until(S(11));

  await fade(comparisonOutline);

  const best = finalComparison();
  await setPanel(best.group);

  const winnerHalo = new M.RoundedRectangle({
    width: widths[3] - 0.17,
    height: RH - 0.15,
    cornerRadius: 0.13,
    color: GREEN,
    strokeWidth: 3
  });

  winnerHalo.setFill(GREEN, 0.045);
  winnerHalo.moveTo(point(X[3], rowY(3)));

  await play(
    new M.Create(winnerHalo),
    new M.Indicate(values[3][2], {
      color: GREEN,
      runTime: 1.2
    }),
    new M.Indicate(best.winner.submobjects[2], {
      color: GREEN,
      runTime: 1.2
    })
  );

  // Clear the stage before the perfect-foresight lesson.

  await until(Math.max(S(11), E(11) - 0.55));

  await fade(
    table,
    ...values.flat().filter(Boolean),
    spot,
    winnerHalo,
    panel
  );
}
