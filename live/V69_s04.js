// STEP 04
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const sound = C.cyan;
  const worn = C.amber;
  const win = C.green;
  const violet = C.violet;
  const ink = C.ink;
  const muted = C.muted;

  const stage = new Set();

  const X = P ? 1.77 : 3.05;
  const CW = P ? 3.26 : 5.30;
  const TOP = P ? 4.05 : 1.70;
  const MID = P ? 0.85 : -0.28;
  const LOW = P ? -2.00 : -2.04;
  const HEAD = P ? 2.48 : 0.72;

  // Keep full precision internally.
  // Round only when producing text for the screen.

  const oldS = 15 / 0.55;
  const oldW = 20;

  const firstFuture = 0.45 * (oldS + oldW);

  const firstS = Math.max(
    6 + firstFuture,
    1 + firstFuture
  );

  const firstW = Math.max(
    2 + 0.9 * oldW,
    1 + firstFuture
  );

  const secondSum = firstS + firstW;
  const secondFuture = 0.45 * secondSum;

  const soundKeep = 6 + secondFuture;
  const soundReplace = 1 + secondFuture;

  const wornKeepFuture = 0.9 * firstW;
  const wornKeep = 2 + wornKeepFuture;
  const wornReplace = 1 + secondFuture;

  const secondS = Math.max(soundKeep, soundReplace);
  const secondW = Math.max(wornKeep, wornReplace);

  const f2 = n => n.toFixed(2);
  const f3 = n => n.toFixed(3);

  // ---------- Layout primitives ----------

  function txt(s, size, color, x, y, maxW = FW - 1.1, bold = false) {
    const t = T(s, size, color, bold);
    const width = t.getWidth();

    if (width > maxW) t.scale(maxW / width);

    t.moveTo([x, y, 0]);
    return t;
  }

  function panel(x, y, w, h, color, opacity = 0.95) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.18,
      color,
      strokeWidth: 2
    });

    r.setFill(C.card, opacity);
    r.moveTo([x, y, 0]);
    return r;
  }

  function rect(x, y, w, h, color, opacity = 1, radius = 0.07) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth: 1.5
    });

    r.setFill(color, opacity);
    r.moveTo([x, y, 0]);
    return r;
  }

  function line(x1, y1, x2, y2, color, width = 2.5) {
    return new M.Line({
      start: [x1, y1, 0],
      end: [x2, y2, 0],
      color,
      strokeWidth: width
    });
  }

  function arrow(x1, y1, x2, y2, color, width = 3) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const h = 0.18;

    return new M.VGroup(
      line(x1, y1, x2, y2, color, width),
      line(
        x2, y2,
        x2 - h * Math.cos(a - Math.PI / 6),
        y2 - h * Math.sin(a - Math.PI / 6),
        color, width
      ),
      line(
        x2, y2,
        x2 - h * Math.cos(a + Math.PI / 6),
        y2 - h * Math.sin(a + Math.PI / 6),
        color, width
      )
    );
  }

  async function enter(...items) {
    if (!items.length) return;

    await play(
      ...items.map(o => new M.FadeIn(o, { runTime: 0.65 }))
    );

    items.forEach(o => stage.add(o));
  }

  async function leave(...items) {
    const live = items.filter(o => o && stage.has(o));
    if (!live.length) return;

    await play(
      ...live.map(o => new M.FadeOut(o, { runTime: 0.55 }))
    );

    live.forEach(o => stage.delete(o));
  }

  async function swap(oldItem, newItem) {
    await leave(oldItem);
    await enter(newItem);
    return newItem;
  }

  async function clear() {
    await leave(...Array.from(stage));
  }

  // ---------- Value cards ----------

  function valueCard(x, y, name, value, color, action = "", large = false) {
    const w = P ? 3.26 : large ? 5.30 : 4.75;

    const h = large
      ? (P ? 2.60 : 2.12)
      : (P ? 1.48 : 1.02);

    const objects = [
      panel(x, y, w, h, action ? win : color),

      txt(
        name, large ? 28 : 21, color,
        x, y + h * 0.31, w - 0.36, true
      ),

      txt(
        value, large ? 46 : 32, ink,
        x, y + (action ? 0.02 : -h * 0.15),
        w - 0.38, true
      )
    ];

    if (action) {
      objects.push(
        txt(
          action, 23, win,
          x, y - h * 0.32, w - 0.38, true
        )
      );
    }

    return new M.VGroup(...objects);
  }

  function valuePair(y, s, w, large = false, actions = false) {
    return new M.VGroup(
      valueCard(
        -X, y, "Sound", `≈ ${f2(s)}`,
        sound, actions ? "KEEP" : "", large
      ),

      valueCard(
        X, y, "Worn", `≈ ${f2(w)}`,
        worn, actions ? "REPLACE" : "", large
      )
    );
  }

  function originalPair(y) {
    return new M.VGroup(
      valueCard(-X, y, "Sound", `≈ ${f2(oldS)}`, sound),
      valueCard(X, y, "Worn", "20", worn)
    );
  }

  function pairHeading(s) {
    return txt(
      s, P ? 23 : 21, muted,
      0, TOP + (P ? 1.08 : 0.80),
      FW - 1.0, true
    );
  }

  // ---------- Action comparisons ----------

  function actionCard(x, name, formula, total, color, winner = false) {
    const h = P ? 2.15 : 1.48;
    const edge = winner ? win : color;

    return new M.VGroup(
      panel(x, MID, CW, h, edge),

      txt(name, 25, edge,
        x, MID + h * 0.31, CW - 0.40, true),

      txt(formula, P ? 23 : 27, ink,
        x, MID + 0.02, CW - 0.40, true),

      txt(total, winner ? 35 : 31, edge,
        x, MID - h * 0.29, CW - 0.40, true)
    );
  }

  function comparisonHeading(label, color) {
    return txt(
      label, 26, color,
      0, HEAD, FW - 1.2, true
    );
  }

  function formulaBox(rows, color = violet, y = LOW, width = null) {
    const w = width || (P ? 6.85 : 10.0);
    const h = rows.length === 1
      ? (P ? 1.08 : 0.78)
      : (P ? 1.70 : 1.20);

    const gap = P ? 0.59 : 0.48;
    const objects = [panel(0, y, w, h, color)];

    rows.forEach((r, i) => {
      const row = Array.isArray(r) ? r : [r, ink];

      objects.push(
        txt(
          row[0], P ? 28 : 30, row[1],
          0, y + ((rows.length - 1) / 2 - i) * gap,
          w - 0.48, true
        )
      );
    });

    return new M.VGroup(...objects);
  }

  // ---------- 0: Begin with the old pair ----------

  await until(S(0));

  let oldLabel = pairHeading("OLD VALUES · TODAY'S COINS");
  let oldPair = originalPair(TOP);

  let conditionLabel = comparisonHeading(
    "Compare the two actions", muted
  );

  let left = actionCard(
    -X, "KEEP", "Keep this van", "", sound
  );

  let right = actionCard(
    X, "REPLACE", "Pay for a sound van", "", violet
  );

  let note = formulaBox([
    ["Take the larger value", win]
  ], win);

  await enter(oldLabel, oldPair);
  await enter(conditionLabel, left, right);
  await enter(note);

  // ---------- 1: Sound start, first round ----------

  await until(S(1));

  await leave(conditionLabel, left, right, note);

  conditionLabel = comparisonHeading(
    "Starting sound", sound
  );

  left = actionCard(
    -X, "KEEP",
    "Same wear chances",
    `≈ ${f2(oldS)}`,
    sound, true
  );

  right = actionCard(
    X, "REPLACE",
    "Same wear chances",
    "5 coins less",
    violet
  );

  note = formulaBox([
    ["Same future value", ink],
    ["KEEP saves 5 coins", win]
  ], win);

  // The old pair remains unchanged throughout the comparison.

  await enter(conditionLabel, left, right);
  await enter(note);

  // ---------- 2: Worn start, first round ----------

  await until(S(2));

  await leave(conditionLabel, left, right, note);

  conditionLabel = comparisonHeading(
    "Starting worn", worn
  );

  left = actionCard(
    -X, "KEEP",
    "2 + 0.9 × 20",
    "= 20",
    worn
  );

  right = actionCard(
    X, "REPLACE",
    "1 + discounted future",
    `≈ ${f2(firstW)}`,
    violet, true
  );

  note = formulaBox([
    ["REPLACE wins for a worn van", win]
  ], win);

  await enter(conditionLabel, left, right);
  await enter(note);

  const pairReveal = S(2) + (E(2) - S(2)) * 0.49;
  await until(pairReveal);

  await leave(conditionLabel, left, right, note);

  let newLabel = txt(
    "ROUND 1 · NEW VALUES",
    23, win,
    0, HEAD, FW - 1.1, true
  );

  let nextPair = valuePair(MID, firstS, firstW);

  note = formulaBox([
    ["Both values updated together", win]
  ], win);

  await enter(newLabel, nextPair);
  await enter(note);

  // ---------- 3: Carry the complete pair into round two ----------

  await until(S(3));

  await leave(oldLabel, oldPair, newLabel, note);

  // Both entries travel as one group. Neither entry is updated
  // independently while calculating the next round.

  await play(
    new M.Transform(
      nextPair,
      valuePair(TOP, firstS, firstW),
      { runTime: 1.05 }
    )
  );

  oldPair = nextPair;
  oldLabel = pairHeading("ROUND 2 · INPUT VALUES");

  await enter(oldLabel);

  let sharedLabel = txt(
    "Value of next week's possibilities",
    24, muted, 0, HEAD, FW - 1.1, true
  );

  let shared = formulaBox([
    [`S + W ≈ ${f3(secondSum)}`, ink]
  ], violet, MID);

  note = formulaBox([
    ["Using unrounded values", muted]
  ], muted);

  await enter(sharedLabel, shared, note);

  const discountReveal = S(3) + (E(3) - S(3)) * 0.51;
  await until(discountReveal);

  shared = await swap(
    shared,
    formulaBox([
      [`S + W ≈ ${f3(secondSum)}`, ink],
      [`0.45 × (S + W) ≈ ${f3(secondFuture)}`, violet]
    ], violet, MID)
  );

  // ---------- 4: Sound start, second round ----------

  await until(S(4));

  await leave(sharedLabel, shared, note);

  conditionLabel = comparisonHeading(
    "Starting sound", sound
  );

  left = actionCard(
    -X, "KEEP",
    `6 + ${f3(secondFuture)}…`,
    `≈ ${f2(soundKeep)}`,
    sound, true
  );

  right = actionCard(
    X, "REPLACE",
    `1 + ${f3(secondFuture)}…`,
    `≈ ${f2(soundReplace)}`,
    violet
  );

  note = formulaBox([
    ["KEEP gives 5 coins more", win]
  ], win);

  await enter(conditionLabel, left, right);
  await enter(note);

  // ---------- 5: Worn start, second round ----------
  // The displayed input pair still belongs to round one.

  await until(S(5));

  await leave(conditionLabel, left, right, note);

  conditionLabel = comparisonHeading(
    "Starting worn", worn
  );

  left = actionCard(
    -X, "KEEP",
    "2 + 0.9W",
    "Calculating…",
    worn
  );

  right = actionCard(
    X, "REPLACE",
    `1 + ${f3(secondFuture)}…`,
    `≈ ${f2(wornReplace)}`,
    violet, true
  );

  note = formulaBox([
    [`0.9 × W ≈ ${f2(wornKeepFuture)}`, worn]
  ], worn);

  await enter(conditionLabel, left, right);
  await enter(note);

  const wornReveal = S(5) + (E(5) - S(5)) * 0.53;
  await until(wornReveal);

  left = await swap(
    left,
    actionCard(
      -X, "KEEP",
      `2 + ${f2(wornKeepFuture)}`,
      `≈ ${f2(wornKeep)}`,
      worn
    )
  );

  note = await swap(
    note,
    formulaBox([
      ["REPLACE gives the larger total", win]
    ], win)
  );

  // ---------- 6: The second updated pair ----------

  await until(S(6));

  await clear();

  const finalY = P ? 1.50 : 0.15;

  const finalHeading = txt(
    "ROUND 2 · NEW VALUES",
    27, win,
    0, P ? 3.75 : 1.90,
    FW - 1.15, true
  );

  const finalPair = valuePair(
    finalY, secondS, secondW, true, true
  );

  const finalUnits = txt(
    "Value in today's coins",
    20, muted,
    0, P ? -0.28 : -1.18,
    FW - 1.1
  );

  note = formulaBox([
    ["Keep the better total for each condition", win]
  ], win, P ? -2.0 : -2.02);

  await enter(finalHeading, finalPair, finalUnits);
  await enter(note);

  // ============================================================
  // BATTERY EXAMPLE
  // ============================================================

  // ---------- Battery illustration ----------

  function battery(x, y, k, color, fresh) {
    const w = 1.88 * k;
    const h = 0.94 * k;

    const body = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.12 * k,
      color,
      strokeWidth: 3
    });

    body.setFill(C.card, 0.95);
    body.moveTo([x, y, 0]);

    const terminal = rect(
      x + w / 2 + 0.075 * k,
      y,
      0.15 * k,
      0.36 * k,
      color, 0.95, 0.035 * k
    );

    const cells = [];

    for (let i = 0; i < 4; i++) {
      const cx = x + (i - 1.5) * 0.41 * k;
      const active = fresh || i === 0;

      cells.push(
        rect(
          cx, y,
          0.34 * k,
          0.69 * k,
          active ? color : muted,
          active ? 0.88 : 0.10,
          0.045 * k
        )
      );
    }

    return new M.VGroup(body, terminal, ...cells);
  }

  function batteryState(x, y, fresh, earnings) {
    const color = fresh ? sound : worn;
    const k = P ? 1.14 : 1.52;

    return new M.VGroup(
      txt(
        fresh ? "Fresh" : "Weak",
        29, color,
        x, y + (P ? 0.95 : 1.10),
        P ? 2.8 : 4.0, true
      ),

      battery(x, y, k, color, fresh),

      txt(
        earnings, 25, color,
        x, y - (P ? 0.95 : 1.04),
        P ? 3.0 : 4.0, true
      )
    );
  }

  function batteryFocus(fresh, sub, y) {
    const color = fresh ? sound : worn;
    const w = P ? 5.75 : 5.20;
    const h = P ? 1.60 : 1.36;

    return new M.VGroup(
      panel(0, y, w, h, color),

      battery(-w * 0.25, y, P ? 1.12 : 0.98, color, fresh),

      txt(
        fresh ? "Fresh battery" : "Weak battery",
        25, color,
        w * 0.23, y + 0.23,
        w * 0.43, true
      ),

      txt(
        sub, 20, muted,
        w * 0.23, y - 0.25,
        w * 0.43
      )
    );
  }

  // ---------- 7: Introduce the new example ----------

  await until(S(7));

  await clear();

  const BX = P ? 1.80 : 3.36;
  const BY = P ? 2.00 : 0.40;

  const batteryHeading = txt(
    "Market stall battery",
    29, ink,
    0, P ? 4.20 : 2.13,
    FW - 1.1, true
  );

  const freshState = batteryState(
    -BX, BY, true, "5 coins / day"
  );

  const weakState = batteryState(
    BX, BY, false, "1 coin / day"
  );

  const transition = arrow(
    -BX + (P ? 1.22 : 1.70), BY,
    BX - (P ? 1.22 : 1.70), BY,
    muted, 3
  );

  const transitionLabel = txt(
    "Overnight", P ? 18 : 21, muted,
    0, BY + (P ? 0.43 : 0.49),
    P ? 1.45 : 2.65, true
  );

  const weakNote = txt(
    "Stays weak", 19, worn,
    BX, BY - (P ? 1.48 : 1.60),
    P ? 2.85 : 3.8
  );

  await enter(batteryHeading, freshState);

  await play(
    new M.Create(transition),
    new M.FadeIn(transitionLabel),
    new M.FadeIn(weakState)
  );

  [transition, transitionLabel, weakState]
    .forEach(o => stage.add(o));

  const weakReveal = S(7) + (E(7) - S(7)) * 0.65;
  await until(weakReveal);

  await enter(weakNote);

  // ---------- 8: Replacement cost and discount ----------

  await until(S(8));

  const batteryTerms = formulaBox([
    ["Replacement cost: 3 coins", violet],
    ["Daily discount: 0.5", ink]
  ], violet, P ? -1.00 : -2.04);

  await enter(batteryTerms);

  const weakEquationTime = S(8) + (E(8) - S(8)) * 0.48;
  await until(weakEquationTime);

  await clear();

  const focusY = P ? 3.85 : 1.70;
  const equationY = P ? 0.95 : -0.12;
  const batteryLow = P ? -2.00 : -2.03;

  let focus = batteryFocus(
    false, "Always keep", focusY
  );

  let equation = formulaBox([
    ["V = 1 + 0.5V", ink],
    ["Weak battery value", worn]
  ], worn, equationY);

  let explanation = formulaBox([
    ["Today's earnings + discounted tomorrow", muted]
  ], muted, batteryLow);

  await enter(focus, equation);
  await enter(explanation);

  // ---------- 9: Solve the always-keep value ----------

  await until(S(9));

  await leave(equation, explanation);

  const barY = P ? 1.15 : 0.28;
  const barW = P ? 5.60 : 6.40;
  const barH = P ? 0.72 : 0.55;

  const barTitle = txt(
    "Subtract half the value",
    24, muted,
    0, barY + (P ? 0.95 : 0.79),
    FW - 1.2, true
  );

  const remainingHalf = rect(
    -barW / 4, barY,
    barW / 2 - 0.025, barH,
    worn, 0.72, 0.07
  );

  const removedHalf = rect(
    barW / 4, barY,
    barW / 2 - 0.025, barH,
    violet, 0.66, 0.07
  );

  const firstHalfText = txt(
    "0.5V", 25, ink,
    -barW / 4, barY,
    barW / 2 - 0.30, true
  );

  const secondHalfText = txt(
    "0.5V", 25, ink,
    barW / 4, barY,
    barW / 2 - 0.30, true
  );

  const wholeOutline = new M.RoundedRectangle({
    width: barW + 0.10,
    height: barH + 0.10,
    cornerRadius: 0.10,
    color: muted,
    strokeWidth: 2
  });

  wholeOutline.moveTo([0, barY, 0]);

  await enter(
    barTitle,
    wholeOutline,
    remainingHalf,
    removedHalf,
    firstHalfText,
    secondHalfText
  );

  explanation = formulaBox([
    ["V − 0.5V = 1", ink]
  ], worn, batteryLow);

  await enter(explanation);

  const subtractionTime = S(9) + (E(9) - S(9)) * 0.28;
  await until(subtractionTime);

  await leave(removedHalf, secondHalfText);

  const emptyHalf = new M.RoundedRectangle({
    width: barW / 2 - 0.025,
    height: barH,
    cornerRadius: 0.07,
    color: muted,
    strokeWidth: 1.5
  });

  emptyHalf.setFill(C.card, 0.12);
  emptyHalf.moveTo([barW / 4, barY, 0]);

  const subtractMark = txt(
    "− 0.5V", 23, muted,
    barW / 4, barY,
    barW / 2 - 0.30, true
  );

  await enter(emptyHalf, subtractMark);

  explanation = await swap(
    explanation,
    formulaBox([
      ["0.5V = 1", worn]
    ], worn, batteryLow)
  );

  const divisionTime = S(9) + (E(9) - S(9)) * 0.60;
  await until(divisionTime);

  await leave(
    barTitle,
    wholeOutline,
    remainingHalf,
    firstHalfText,
    emptyHalf,
    subtractMark,
    explanation
  );

  equation = formulaBox([
    ["V = 1 ÷ 0.5", ink],
    ["V = 2 coins", worn]
  ], worn, equationY);

  explanation = formulaBox([
    ["Always keeping a weak battery", muted]
  ], muted, batteryLow);

  await enter(equation, explanation);

  // ---------- 10: Test replacing the weak battery ----------

  await until(S(10));

  await leave(focus, equation, explanation);

  focus = batteryFocus(
    true, "Replacement", focusY
  );

  equation = formulaBox([
    ["5 − 3 = 2", ink],
    ["2 coins today", sound]
  ], sound, equationY);

  await enter(focus, equation);

  const tomorrowTime = S(10) + (E(10) - S(10)) * 0.31;
  await until(tomorrowTime);

  explanation = formulaBox([
    ["Tomorrow: weak battery", worn],
    ["0.5 × 2 = 1", worn]
  ], worn, batteryLow);

  await enter(explanation);

  const totalTime = S(10) + (E(10) - S(10)) * 0.56;
  await until(totalTime);

  equation = await swap(
    equation,
    formulaBox([
      ["2 + 1 = 3", ink],
      ["Replacement value: 3 coins", win]
    ], win, equationY)
  );

  const batteryCompareTime = S(10) + (E(10) - S(10)) * 0.76;
  await until(batteryCompareTime);

  await clear();

  function batteryResultCard(x, y, name, value, color, winner) {
    const w = P ? 3.26 : 5.10;
    const h = P ? 3.30 : 2.45;

    return new M.VGroup(
      panel(x, y, w, h, winner ? win : color),

      txt(
        name, 27, winner ? win : color,
        x, y + h * 0.35,
        w - 0.40, true
      ),

      battery(
        x, y + h * 0.065,
        P ? 0.93 : 1.05,
        color, winner
      ),

      txt(
        value, 45, winner ? win : color,
        x, y - h * 0.22,
        w - 0.42, true
      ),

      txt(
        "Today's coins", 18, muted,
        x, y - h * 0.39,
        w - 0.40
      )
    );
  }

  const resultY = P ? 1.45 : 0.32;

  const resultHeading = txt(
    "Starting with a weak battery",
    27, worn,
    0, P ? 4.05 : 2.04,
    FW - 1.1, true
  );

  const keepBattery = batteryResultCard(
    -X, resultY, "KEEP", "2", worn, false
  );

  const replaceBattery = batteryResultCard(
    X, resultY, "REPLACE", "3", sound, true
  );

  let resultNote = formulaBox([
    ["3 > 2", win],
    ["REPLACE the weak battery", win]
  ], win, P ? -1.85 : -2.0);

  await enter(resultHeading, keepBattery, replaceBattery);
  await enter(resultNote);

  // ---------- 11: The general method ----------

  await until(S(11));

  await clear();

  const methodY = P ? 2.95 : 1.30;
  const totalY = P ? 0.10 : -0.62;
  const methodW = P ? 6.75 : 10.60;

  const policyBox = new M.VGroup(
    panel(0, methodY, methodW, P ? 1.50 : 1.02, violet),

    txt(
      "Value the current policy",
      P ? 31 : 32, violet,
      0, methodY, methodW - 0.55, true
    )
  );

  const down = arrow(
    0, methodY - (P ? 0.85 : 0.58),
    0, totalY + (P ? 1.12 : 0.70),
    muted, 3
  );

  const compareBox = new M.VGroup(
    panel(0, totalY, methodW, P ? 2.00 : 1.30, win),

    txt(
      "Today's money",
      P ? 31 : 32, ink,
      0, totalY + (P ? 0.49 : 0.32),
      methodW - 0.55, true
    ),

    txt(
      "+ discounted future value",
      P ? 30 : 31, violet,
      0, totalY - (P ? 0.40 : 0.29),
      methodW - 0.55, true
    )
  );

  let closing = formulaBox([
    ["Choose the larger total", win]
  ], win, P ? -2.50 : -2.08);

  await enter(policyBox);

  await play(
    new M.Create(down),
    new M.FadeIn(compareBox)
  );

  stage.add(down);
  stage.add(compareBox);

  await enter(closing);

  // Return to the van policy while the narration introduces
  // changing the discount and practising in the application.

  const practiceTime = S(11) + (E(11) - S(11)) * 0.55;
  await until(practiceTime);

  await clear();

  const practiceY = P ? 2.10 : 0.45;
  const practiceH = P ? 2.30 : 1.85;
  const practiceW = P ? 3.26 : 5.20;

  const practiceHeading = txt(
    "Try your own policy",
    31, ink,
    0, P ? 4.25 : 2.10,
    FW - 1.2, true
  );

  const practiceSound = new M.VGroup(
    panel(-X, practiceY, practiceW, practiceH, sound),

    txt(
      "Sound van", 27, sound,
      -X, practiceY + practiceH * 0.27,
      practiceW - 0.40, true
    ),

    txt(
      "KEEP", 34, win,
      -X, practiceY - practiceH * 0.18,
      practiceW - 0.40, true
    )
  );

  const practiceWorn = new M.VGroup(
    panel(X, practiceY, practiceW, practiceH, worn),

    txt(
      "Worn van", 27, worn,
      X, practiceY + practiceH * 0.27,
      practiceW - 0.40, true
    ),

    txt(
      "REPLACE", 34, win,
      X, practiceY - practiceH * 0.18,
      practiceW - 0.40, true
    )
  );

  const discountY = P ? -0.65 : -1.10;

  const discountLabel = txt(
    "Discount: 0.9",
    29, violet,
    0, discountY + 0.48,
    FW - 1.2, true
  );

  // Decorative discount control: no invented scale labels
  // or numerical values beyond the narrated discount.

  const railW = P ? 4.60 : 5.80;

  const rail = line(
    -railW / 2, discountY - 0.10,
    railW / 2, discountY - 0.10,
    muted, 5
  );

  const railFill = line(
    -railW / 2, discountY - 0.10,
    -railW / 2 + railW * 0.9, discountY - 0.10,
    violet, 5
  );

  const knob = new M.Circle({
    radius: 0.13,
    color: violet,
    strokeWidth: 2
  });

  knob.setFill(violet, 1);
  knob.moveTo([
    -railW / 2 + railW * 0.9,
    discountY - 0.10,
    0
  ]);

  const discountControl = new M.VGroup(
    discountLabel, rail, railFill, knob
  );

  const practiceNote = txt(
    "Practise in the application",
    23, win,
    0, P ? -2.10 : -2.24,
    FW - 1.2, true
  );

  await enter(
    practiceHeading,
    practiceSound,
    practiceWorn,
    discountControl
  );

  await enter(practiceNote);

  // Final cleanup: no objects from this module remain on stage.
  await until(Math.max(S(11), E(11) - 0.65));
  await clear();

  // Implementation note:
  // Both scenes use the supplied engine API and adaptive layouts.
  // Browser rendering, font metrics and audio synchronization
  // have not been verified against the actual running engine.
}
