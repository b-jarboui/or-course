// STEP 03
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const sound = C.cyan;
  const worn = C.amber;
  const win = C.green;
  const ink = C.ink;
  const muted = C.muted;
  const violet = C.violet;
  const stage = new Set();

  const X = P ? 1.76 : 3.12;
  const CW = P ? 3.22 : 5.15;
  const ROOT = P ? 4.35 : 1.80;
  const CHILD = P ? 1.30 : -0.20;
  const LOW = P ? -2.20 : -1.98;

  // ---------- Layout primitives ----------

  function txt(s, size, color, x, y, maxW = FW - 1.1, bold = false) {
    const t = T(s, size, color, bold);
    const w = t.getWidth();
    if (w > maxW) t.scale(maxW / w);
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

  function rect(x, y, w, h, color, opacity = 1, radius = 0.08) {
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

  function circle(x, y, radius, color, opacity = 1) {
    const c = new M.Circle({ radius, color, strokeWidth: 2 });
    c.setFill(color, opacity);
    c.moveTo([x, y, 0]);
    return c;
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
    const h = 0.17;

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

  // ---------- Delivery van ----------
  // All parts are positioned independently before grouping.

  function van(x, y, color, k = 1, isWorn = false) {
    const R = (dx, dy, w, h, c, opacity = 1, r = 0.07) =>
      rect(
        x + dx * k, y + dy * k,
        w * k, h * k, c, opacity, r * k
      );

    const D = (dx, dy, r, c, opacity = 1) =>
      circle(x + dx * k, y + dy * k, r * k, c, opacity);

    const parts = [
      R(-0.24, 0.10, 1.35, 0.77, color, 0.85),
      R(0.67, -0.035, 0.60, 0.50, color, 0.85),
      R(0.61, 0.215, 0.39, 0.40, color, 0.85),
      R(0.63, 0.245, 0.25, 0.20, C.card),
      R(0.03, -0.28, 1.86, 0.095, muted, 0.9, 0.025),
      R(0.95, -0.08, 0.075, 0.11, ink, 0.95, 0.02),
      R(-0.91, -0.08, 0.065, 0.11, worn, 0.95, 0.02),

      D(-0.58, -0.32, 0.23, C.card),
      D(0.60, -0.32, 0.23, C.card),
      D(-0.58, -0.32, 0.095, muted),
      D(0.60, -0.32, 0.095, muted)
    ];

    if (isWorn) {
      parts.push(
        line(
          x - 0.67 * k, y + 0.30 * k,
          x - 0.42 * k, y + 0.12 * k,
          C.card, 2
        ),
        line(
          x - 0.55 * k, y + 0.34 * k,
          x - 0.30 * k, y + 0.16 * k,
          C.card, 2
        ),
        line(
          x - 0.20 * k, y - 0.02 * k,
          x - 0.03 * k, y + 0.15 * k,
          C.card, 2
        )
      );
    }

    return new M.VGroup(...parts);
  }

  // ---------- Reusable visual components ----------

  function vanCard(x, y, label, sub, color, isWorn) {
    const w = P ? 5.4 : 4.8;
    const h = P ? 1.40 : 1.18;

    return new M.VGroup(
      panel(x, y, w, h, color),
      van(x - w * 0.26, y + 0.02, P ? 0.78 : 0.70, isWorn),
      txt(label, 25, color, x + w * 0.20, y + 0.18, w * 0.47, true),
      txt(sub, 17, muted, x + w * 0.20, y - 0.27, w * 0.47)
    );
  }

  function actionCard(x, name, expression, result, color) {
    const h = P ? 2.05 : 1.48;

    return new M.VGroup(
      panel(x, CHILD, CW, h, color),
      txt(name, 25, color, x, CHILD + h * 0.30, CW - 0.40, true),
      txt(expression, P ? 23 : 27, ink,
        x, CHILD, CW - 0.38, true),
      txt(result, P ? 23 : 27, color,
        x, CHILD - h * 0.29, CW - 0.38, true)
    );
  }

  function conditionCard(x, y, name, value, probability, color) {
    const h = P ? 1.95 : 1.60;

    return new M.VGroup(
      panel(x, y, CW, h, color),
      txt(name, 24, color, x, y + h * 0.31, CW - 0.45, true),
      txt(value, P ? 31 : 33, ink,
        x, y + 0.01, CW - 0.36, true),
      txt(probability, P ? 19 : 22, color,
        x, y - h * 0.31, CW - 0.35, true)
    );
  }

  function formulaBox(rows, color = violet, y = LOW) {
    const w = P ? 6.85 : 9.90;
    const h = P ? 1.80 : 1.12;
    const gap = P ? 0.58 : 0.48;

    const objects = [panel(0, y, w, h, color)];

    rows.forEach((r, i) => {
      const row = Array.isArray(r) ? r : [r, ink];
      objects.push(
        txt(
          row[0], P ? 27 : 30, row[1],
          0, y + ((rows.length - 1) / 2 - i) * gap,
          w - 0.52, true
        )
      );
    });

    return new M.VGroup(...objects);
  }

  function totalCard(x, y, name, today, future, total, color, winner) {
    const w = P ? 3.25 : 5.45;
    const h = P ? 3.85 : 3.05;

    return new M.VGroup(
      panel(x, y, w, h, color),
      txt(name, 26, color,
        x, y + h * 0.38, w - 0.35, true),

      txt("This week", 18, muted,
        x, y + h * 0.19, w - 0.35),
      txt(today, 28, ink,
        x, y + h * 0.065, w - 0.35, true),

      txt("Discounted future", 18, muted,
        x, y - h * 0.09, w - 0.35),
      txt(future, 28, ink,
        x, y - h * 0.21, w - 0.35, true),

      line(
        x - w / 2 + 0.25, y - h * 0.31,
        x + w / 2 - 0.25, y - h * 0.31,
        color, 2
      ),

      txt(total, winner ? 38 : 34, color,
        x, y - h * 0.405, w - 0.38, true)
    );
  }

  // ---------- 0: The two available actions ----------

  await until(S(0));

  let root = vanCard(0, ROOT, "Worn van", "Start of this week", worn, true);

  let keepCard = actionCard(
    -X, "KEEP", "Keep the van", "", sound
  );

  let replaceCard = actionCard(
    X, "REPLACE", "Get a sound van", "", violet
  );

  const actionH = P ? 2.05 : 1.48;
  const rootH = P ? 1.40 : 1.18;

  const keepArrow = arrow(
    -0.68, ROOT - rootH / 2 - 0.04,
    -X, CHILD + actionH / 2 + 0.08,
    sound
  );

  const replaceArrow = arrow(
    0.68, ROOT - rootH / 2 - 0.04,
    X, CHILD + actionH / 2 + 0.08,
    violet
  );

  await enter(root);

  await play(
    new M.Create(keepArrow),
    new M.Create(replaceArrow),
    new M.FadeIn(keepCard),
    new M.FadeIn(replaceCard)
  );

  [keepArrow, replaceArrow, keepCard, replaceCard]
    .forEach(o => stage.add(o));

  // ---------- 1: The same future policy ----------

  await until(S(1));

  let lower = formulaBox([
    ["Today's decision can change", violet],
    ["Next week onward: always keep", ink]
  ]);

  await enter(lower);

  // ---------- 2: Value keeping the worn van ----------

  await until(S(2));

  await leave(lower);

  keepCard = await swap(
    keepCard,
    actionCard(-X, "KEEP", "0.9 × 20 = 18", "", sound)
  );

  const keepMid = S(2) + (E(2) - S(2)) * 0.52;
  await until(keepMid);

  keepCard = await swap(
    keepCard,
    actionCard(-X, "KEEP", "2 + 18", "= 20 coins", sound)
  );

  lower = formulaBox([
    ["Keeping: 20 coins today", sound]
  ], sound);

  await enter(lower);

  // ---------- 3: The replacement's immediate payment ----------

  await until(S(3));

  await leave(lower);

  replaceCard = await swap(
    replaceCard,
    actionCard(X, "REPLACE", "6 − 5", "= 1 coin", violet)
  );

  lower = formulaBox([
    ["Replacement cost: 5 coins", worn],
    ["This week's net earnings: 1 coin", violet]
  ], violet);

  await enter(lower);

  // ---------- 4: What happens next week? ----------

  await until(S(4));

  await clear();

  root = vanCard(
    0, ROOT,
    "Sound replacement",
    "1 coin this week",
    violet, false
  );

  // The replacement is sound, so its body is cyan.
  // Violet remains the action accent.

  const replacementRoot = new M.VGroup(
    panel(0, ROOT, P ? 5.4 : 4.8, rootH, violet),
    van(P ? -1.42 : -1.24, ROOT + 0.02,
      sound, P ? 0.78 : 0.70, false),
    txt("Sound replacement", 24, sound,
      P ? 1.08 : 0.96, ROOT + 0.18,
      P ? 2.55 : 2.26, true),
    txt("1 coin this week", 19, violet,
      P ? 1.08 : 0.96, ROOT - 0.27,
      P ? 2.55 : 2.26, true)
  );

  const nextH = P ? 1.95 : 1.60;

  let sCard = conditionCard(
    -X, CHILD, "Sound next week", "S", "", sound
  );

  let wCard = conditionCard(
    X, CHILD, "Worn next week", "W", "", worn
  );

  const sArrow = arrow(
    -0.66, ROOT - rootH / 2 - 0.05,
    -X, CHILD + nextH / 2 + 0.08,
    sound
  );

  const wArrow = arrow(
    0.66, ROOT - rootH / 2 - 0.05,
    X, CHILD + nextH / 2 + 0.08,
    worn
  );

  await enter(replacementRoot);

  await play(
    new M.Create(sArrow),
    new M.Create(wArrow),
    new M.FadeIn(sCard),
    new M.FadeIn(wCard)
  );

  [sArrow, wArrow, sCard, wCard]
    .forEach(o => stage.add(o));

  // ---------- 5: Old values and discounted probabilities ----------

  await until(S(5));

  await leave(sCard, wCard);

  sCard = conditionCard(
    -X, CHILD, "Sound next week",
    "S ≈ 27.27", "Chance: 0.5", sound
  );

  wCard = conditionCard(
    X, CHILD, "Worn next week",
    "W = 20", "Chance: 0.5", worn
  );

  await enter(sCard, wCard);

  const branchMid = S(5) + (E(5) - S(5)) * 0.50;
  await until(branchMid);

  await leave(sCard, wCard);

  sCard = conditionCard(
    -X, CHILD, "Sound next week",
    "S ≈ 27.27", "0.5 × 0.9 = 0.45", sound
  );

  wCard = conditionCard(
    X, CHILD, "Worn next week",
    "W = 20", "0.5 × 0.9 = 0.45", worn
  );

  await enter(sCard, wCard);

  // ---------- 6: Your turn ----------

  await until(S(6));

  lower = formulaBox([
    ["1 + 0.45 × (27.27 + 20)", ink],
    ["Does it beat 20?", violet]
  ], violet);

  await enter(lower);

  // ---------- 7: Seven-second countdown ----------
  // Each illuminated dot represents one remaining second.

  await until(S(7));

  await leave(lower);

  const qw = P ? 6.85 : 10.10;
  const qh = P ? 1.85 : 1.35;
  const qx = P ? -0.65 : -0.72;
  const ringX = qw / 2 - (P ? 0.89 : 0.96);
  const radius = P ? 0.53 : 0.46;

  const question = new M.VGroup(
    panel(0, LOW, qw, qh, violet),
    txt("YOUR TURN", 20, violet,
      qx, LOW + (P ? 0.55 : 0.40), qw - 2.0, true),
    txt("1 + 0.45 × (27.27 + 20) = ?", P ? 26 : 29, ink,
      qx, LOW, qw - 2.05, true),
    txt("What is replacing worth today?", 18, muted,
      qx, LOW - (P ? 0.52 : 0.39), qw - 2.0)
  );

  const countdownBase = new M.VGroup(
    circle(ringX, LOW, radius, muted, 0.06),
    txt("7 s", 19, violet, ringX, LOW, radius * 1.6, true)
  );

  const countdownDots = Array.from({ length: 7 }, (_, i) => {
    const a = Math.PI / 2 - i * 2 * Math.PI / 7;
    return circle(
      ringX + radius * Math.cos(a),
      LOW + radius * Math.sin(a),
      P ? 0.073 : 0.065,
      violet
    );
  });

  await enter(question, countdownBase, ...countdownDots);

  const countdownStart = Math.max(S(7) + 0.65, S(7));

  for (let i = 0; i < 7; i++) {
    await until(countdownStart + i + 1);

    const d = countdownDots[i];

    await play(
      new M.FadeOut(d, { runTime: 0.18 })
    );

    stage.delete(d);
  }

  // ---------- 8: Addition, then discounting ----------

  await until(S(8));

  await leave(question, countdownBase);

  lower = formulaBox([
    ["27.27 + 20 = 47.27", ink]
  ], violet);

  await enter(lower);

  const calcMid = S(8) + (E(8) - S(8)) * 0.50;
  await until(calcMid);

  lower = await swap(
    lower,
    formulaBox([
      ["27.27 + 20 = 47.27", ink],
      ["0.45 × 47.27 ≈ 21.27", violet]
    ], violet)
  );

  // ---------- 9: Add the current week's coin ----------

  await until(S(9));

  lower = await swap(
    lower,
    formulaBox([
      ["1 + 21.27 ≈ 22.27", ink],
      ["Replacement value today", violet]
    ], violet)
  );

  const compareTime = S(9) + (E(9) - S(9)) * 0.48;
  await until(compareTime);

  await clear();

  const compareY = P ? 1.45 : 0.35;
  const compareX = P ? 1.78 : 3.10;

  const keepTotal = totalCard(
    -compareX, compareY,
    "KEEP", "2", "18", "= 20", sound, false
  );

  const replaceTotal = totalCard(
    compareX, compareY,
    "REPLACE", "1", "≈ 21.27", "≈ 22.27", win, true
  );

  const heading = txt(
    "Total value in today's coins",
    P ? 27 : 28, muted,
    0, P ? 4.15 : 2.28,
    FW - 1.2, true
  );

  let verdict = formulaBox([
    ["≈ 2.27 coins more", win]
  ], win, P ? -1.85 : -2.00);

  await enter(heading, keepTotal, replaceTotal);
  await enter(verdict);

  // ---------- 10: Compare totals, not immediate earnings ----------

  await until(S(10));

  verdict = await swap(
    verdict,
    formulaBox([
      ["This week's money", ink],
      ["+ discounted future value", violet]
    ], violet, P ? -1.85 : -2.00)
  );

  const h = P ? 3.85 : 3.05;
  const w = P ? 3.25 : 5.45;

  function highlightRow(x, y, rowH, color) {
    const r = new M.RoundedRectangle({
      width: w - 0.30,
      height: rowH,
      cornerRadius: 0.12,
      color,
      strokeWidth: 2
    });
    r.moveTo([x, y, 0]);
    return r;
  }

  const immediateY = compareY + h * 0.125;

  const nowHighlights = [
    highlightRow(-compareX, immediateY, P ? 1.04 : 0.80, worn),
    highlightRow(compareX, immediateY, P ? 1.04 : 0.80, worn)
  ];

  await play(
    ...nowHighlights.map(o => new M.Create(o))
  );

  nowHighlights.forEach(o => stage.add(o));

  await until(S(10) + (E(10) - S(10)) * 0.43);

  await leave(...nowHighlights);

  const totalY = compareY - h * 0.405;

  const totalHighlights = [
    highlightRow(-compareX, totalY, P ? 0.62 : 0.52, sound),
    highlightRow(compareX, totalY, P ? 0.62 : 0.52, win)
  ];

  await play(
    ...totalHighlights.map(o => new M.Create(o))
  );

  totalHighlights.forEach(o => stage.add(o));

  // ---------- 11: Replacement wins the test ----------

  await until(S(11));

  await leave(...totalHighlights);

  verdict = await swap(
    verdict,
    formulaBox([
      ["REPLACE WINS", win],
      ["≈ 22.27 > 20", win]
    ], win, P ? -1.85 : -2.00)
  );

  await play(
    new M.Indicate(replaceTotal, {
      color: win,
      runTime: 0.85
    })
  );

  // Empty the stage before the next module.
  await until(Math.max(S(11), E(11) - 0.65));
  await clear();
}
