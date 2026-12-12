// STEP 05
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Responsive, self-contained scene.
  // No previous-step objects are required.
  // Engine rendering has not been tested in the local project.

  const BLUE = "#38BDF8";
  const AMBER = "#FBBF24";
  const GREEN = "#4ADE80";
  const WHITE = "#F1F5F9";
  const MUTED = "#94A3B8";
  const PINK = "#F472B6";
  const PANEL = "#142238";
  const DARK = "#0D1728";
  const RED = "#FB7185";
  const SOIL = "#926D45";
  const GRASS = "#3E9260";
  const WATER = "#60A5FA";

  const sx = P ? 0.59 : 1.03;
  const sy = P ? 1.85 : 1.0;
  const dy = P ? -0.15 : -0.08;

  const pos = (x, y) => [x * sx, y * sy + dy, 0];
  const live = new Set();

  function text(str, x, y, size = 30, color = WHITE, maxW = 5, maxH = 0.46) {
    const t = new M.Text({
      text: String(str),
      fontSize: size,
      color
    });

    const w = t.getWidth();
    const h = t.getHeight();

    const scale = Math.min(
      1,
      w > 0 ? maxW * sx / w : 1,
      h > 0 ? maxH * sy / h : 1
    );

    if (scale < 1) t.scale(scale);

    t.moveTo(pos(x, y));
    return t;
  }

  function rect(x, y, w, h, color = MUTED, fill = PANEL, opacity = 0.95) {
    const r = new M.Rectangle({
      width: w * sx,
      height: h * sy,
      color,
      strokeWidth: 2
    });

    r.setFill(fill, opacity);
    r.moveTo(pos(x, y));
    return r;
  }

  function circle(x, y, radius, color, fill = color, opacity = 1) {
    const r = new M.Circle({
      radius: radius * sx,
      color,
      strokeWidth: 2
    });

    r.setFill(fill, opacity);
    r.moveTo(pos(x, y));
    return r;
  }

  function line(x1, y1, x2, y2, color = MUTED, width = 3) {
    return new M.Line({
      start: pos(x1, y1),
      end: pos(x2, y2),
      color,
      strokeWidth: width
    });
  }

  function arrow(x1, y1, x2, y2, color = WHITE) {
    return new M.Arrow({
      start: pos(x1, y1),
      end: pos(x2, y2),
      color,
      strokeWidth: 3
    });
  }

  function group(...objects) {
    return new M.VGroup(...objects);
  }

  function labelCard(x, y, w, h, title, value, color) {
    return group(
      rect(x, y, w, h, color),
      text(title, x, y + h * 0.23, 25, color, w - 0.25),
      text(value, x, y - h * 0.12, 42, WHITE, w - 0.25, h * 0.43)
    );
  }

  function banner(title, subtitle = "") {
    if (!subtitle) {
      return group(
        text(title, 0, 2.48, 37, WHITE, 11.3)
      );
    }

    return group(
      text(title, 0, 2.48, 37, WHITE, 11.3),
      text(subtitle, 0, 2.02, 24, MUTED, 11.3)
    );
  }

  function note(title, subtitle, color = GREEN) {
    return group(
      rect(0, -2.12, 11.35, 0.85, color, DARK),
      text(title, 0, -1.99, 30, color, 10.9, 0.30),
      text(subtitle, 0, -2.30, 23, WHITE, 10.9, 0.25)
    );
  }

  function calculation(x, y, w, heading, expression, result, color) {
    return group(
      rect(x, y, w, 1.22, color),
      text(heading, x, y + 0.35, 25, color, w - 0.3),
      text(expression, x, y, 32, WHITE, w - 0.3),
      text(result, x, y - 0.36, 23, MUTED, w - 0.3)
    );
  }

  function outline(x, y, w, h, color = GREEN) {
    const r = rect(x, y, w, h, color, DARK, 0);
    r.setStrokeWidth(4);
    return r;
  }

  async function add(...objects) {
    const items = objects.flat().filter(Boolean);
    if (!items.length) return;

    await play(...items.map(o => new M.FadeIn(o)));
    items.forEach(o => live.add(o));
  }

  async function remove(...objects) {
    const items = objects.flat().filter(o => live.has(o));
    if (!items.length) return;

    await play(...items.map(o => new M.FadeOut(o)));
    items.forEach(o => live.delete(o));
  }

  async function replaceScene(...objects) {
    const old = [...live];
    const incoming = objects.flat().filter(Boolean);

    const animations = [
      ...old.map(o => new M.FadeOut(o)),
      ...incoming.map(o => new M.FadeIn(o))
    ];

    if (animations.length) await play(...animations);

    live.clear();
    incoming.forEach(o => live.add(o));
  }

  async function exchange(oldObjects, newObjects) {
    const old = oldObjects.filter(o => live.has(o));
    const incoming = newObjects.filter(Boolean);

    const animations = [
      ...old.map(o => new M.FadeOut(o)),
      ...incoming.map(o => new M.FadeIn(o))
    ];

    if (animations.length) await play(...animations);

    old.forEach(o => live.delete(o));
    incoming.forEach(o => live.add(o));
  }

  async function indicate(...objects) {
    const items = objects.filter(o => live.has(o));
    if (items.length) {
      await play(...items.map(o => new M.Indicate(o)));
    }
  }

  async function at(i, fraction) {
    await until(S(i) + (E(i) - S(i)) * fraction);
  }

  function fork(title, leftTitle, upperTitle, upperValue,
                lowerTitle, lowerValue) {
    const heading = banner(title, "Follow the possible conditions");

    const source = group(
      rect(-4.0, 0.70, 3.4, 1.58, BLUE),
      text(leftTitle, -4.0, 0.96, 29, BLUE, 3.1),
      text("Starts sound", -4.0, 0.48, 29, WHITE, 3.1)
    );

    const top = labelCard(
      3.85, 1.18, 3.65, 1.17,
      upperTitle, upperValue, BLUE
    );

    const bottom = labelCard(
      3.85, -0.58, 3.65, 1.17,
      lowerTitle, lowerValue, AMBER
    );

    const topArrow = arrow(-2.22, 0.83, 1.98, 1.18, BLUE);
    const bottomArrow = arrow(-2.22, 0.44, 1.98, -0.58, AMBER);

    const upperChance = text("1/2", -0.45, 1.36, 28, BLUE, 1.4);
    const lowerChance = text("1/2", -0.45, -0.48, 28, AMBER, 1.4);

    return {
      heading,
      source,
      top,
      bottom,
      topArrow,
      bottomArrow,
      upperChance,
      lowerChance
    };
  }

  function comparisonBoard(title, subtitle) {
    const heading = banner(title, subtitle);

    const headers = group(
      text("Condition", -4.65, 1.40, 24, MUTED, 2.1),
      text("Keep", -1.75, 1.40, 28, WHITE, 3.3),
      text("Replace", 1.83, 1.40, 28, WHITE, 3.3),
      text("Best", 4.65, 1.40, 26, GREEN, 1.9)
    );

    const rowLabels = group(
      rect(-4.65, 0.55, 2.05, 1.26, BLUE),
      text("SOUND", -4.65, 0.55, 28, BLUE, 1.85),
      rect(-4.65, -0.94, 2.05, 1.26, AMBER),
      text("WORN", -4.65, -0.94, 28, AMBER, 1.85)
    );

    return { heading, headers, rowLabels };
  }

  function comparisonCell(x, y, expression, value, color = MUTED) {
    return group(
      rect(x, y, 3.30, 1.26, color, PANEL),
      text(expression, x, y + 0.23, 27, WHITE, 3.0),
      text(value, x, y - 0.22, 40, color === GREEN ? GREEN : WHITE, 2.9)
    );
  }

  function bestCell(y, action, value) {
    return group(
      rect(4.65, y, 1.95, 1.26, GREEN, DARK),
      text(action, 4.65, y + 0.23, 23, GREEN, 1.75),
      text(value, 4.65, y - 0.22, 40, GREEN, 1.75)
    );
  }

  function policyBoard(name, values) {
    const title = banner(
      name + " policy",
      "Choose after observing the condition"
    );

    const headers = group(
      text("WEEK 1", -1.85, 1.40, 32, WHITE, 3.3),
      text("WEEK 2", 2.52, 1.40, 32, WHITE, 3.3)
    );

    const labels = group(
      rect(-4.75, 0.55, 1.95, 1.34, BLUE),
      text("SOUND", -4.75, 0.55, 27, BLUE, 1.75),
      rect(-4.75, -1.03, 1.95, 1.34, AMBER),
      text("WORN", -4.75, -1.03, 27, AMBER, 1.75)
    );

    function cell(x, y, action, value, stateColor) {
      return group(
        rect(x, y, 3.85, 1.34, stateColor, PANEL),
        text(action, x, y + 0.25, 34, GREEN, 3.55),
        text(value + " coins", x, y - 0.25, 31, WHITE, 3.55)
      );
    }

    const sound1 = cell(-1.85, 0.55, values[0][0], values[0][1], BLUE);
    const sound2 = cell(2.52, 0.55, values[1][0], values[1][1], BLUE);
    const worn1 = cell(-1.85, -1.03, values[2][0], values[2][1], AMBER);
    const worn2 = cell(2.52, -1.03, values[3][0], values[3][1], AMBER);

    return { title, headers, labels, sound1, sound2, worn1, worn2 };
  }

  function vanIcon(x, y, color) {
    return group(
      rect(x - 0.26, y + 0.10, 1.58, 0.73, color, color, 0.75),
      rect(x + 0.76, y - 0.02, 0.52, 0.49, color, color, 0.75),
      rect(x + 0.77, y + 0.07, 0.30, 0.20, WHITE, DARK, 1),
      circle(x - 0.78, y - 0.34, 0.20, MUTED, DARK),
      circle(x + 0.62, y - 0.34, 0.20, MUTED, DARK),
      circle(x - 0.78, y - 0.34, 0.075, WHITE),
      circle(x + 0.62, y - 0.34, 0.075, WHITE)
    );
  }

  function coin(x, y, color = AMBER) {
    return group(
      circle(x, y, 0.24, color, color, 0.22),
      circle(x, y, 0.17, color, color, 0.50),
      text("$", x, y, 23, color, 0.28, 0.24)
    );
  }

  function pumpIcon(x, y, color) {
    return group(
      rect(x, y - 0.47, 2.10, 0.18, MUTED, MUTED),
      rect(x - 0.40, y - 0.13, 0.85, 0.52, color, color, 0.75),
      circle(x + 0.34, y - 0.03, 0.43, color, PANEL),
      circle(x + 0.34, y - 0.03, 0.15, color, color),
      rect(x + 0.34, y + 0.48, 0.25, 0.56, color, color),
      rect(x + 0.88, y + 0.72, 1.30, 0.20, color, color),
      rect(x + 1.48, y + 0.43, 0.20, 0.54, color, color),
      rect(x - 0.65, y + 0.22, 0.35, 0.12, MUTED, MUTED)
    );
  }

  function crop(x, y) {
    return group(
      line(x, y - 0.14, x, y + 0.31, GRASS, 4),
      line(x, y + 0.02, x - 0.19, y + 0.22, GRASS, 4),
      line(x, y + 0.11, x + 0.19, y + 0.30, GRASS, 4)
    );
  }

  function farmPicture() {
    const objects = [
      rect(-3.10, -0.03, 5.10, 3.16, GRASS, DARK),
      rect(-3.10, -1.26, 4.78, 0.50, SOIL, SOIL, 0.60),

      // Farm building.
      rect(-4.54, 0.57, 1.25, 0.92, AMBER, SOIL),
      line(-5.24, 1.02, -4.54, 1.51, AMBER, 5),
      line(-4.54, 1.51, -3.84, 1.02, AMBER, 5),
      rect(-4.54, 0.37, 0.38, 0.50, AMBER, DARK),

      // Irrigation pump and its pipe.
      pumpIcon(-2.65, 0.07, BLUE),

      // Water falling onto the field.
      line(-1.18, 0.17, -1.34, -0.10, WATER, 3),
      line(-1.18, 0.10, -1.03, -0.18, WATER, 3),
      line(-1.18, 0.04, -1.18, -0.32, WATER, 3),

      text("WATER PUMP", -2.65, -0.67, 23, BLUE, 3.5)
    ];

    for (let j = 0; j < 6; j++) {
      objects.push(crop(-5.06 + j * 0.76, -1.19));
    }

    return group(...objects);
  }

  // ------------------------------------------------------------
  // 0. Carry both winning week-two totals back into week one.
  // ------------------------------------------------------------

  await until(S(0));

  const vanFork = fork(
    "From week one to week two",
    "WEEK 1",
    "SOUND",
    "7.5 coins",
    "WORN",
    "2.5 coins"
  );

  const vanDrawing = vanIcon(-4.0, -0.76, BLUE);

  await add(
    vanFork.heading,
    vanFork.source,
    vanDrawing,
    vanFork.top,
    vanFork.bottom
  );

  await at(0, 0.26);

  await add(
    vanFork.topArrow,
    vanFork.bottomArrow
  );

  await at(0, 0.59);

  const chooseLater = note(
    "We choose again in week two",
    "First observe the van's actual condition.",
    BLUE
  );

  await add(chooseLater);

  await at(0, 0.82);
  await indicate(vanFork.top, vanFork.bottom);

  // ------------------------------------------------------------
  // 1. Average the two equally likely winning totals.
  // ------------------------------------------------------------

  await until(S(1));

  await add(vanFork.upperChance, vanFork.lowerChance);

  await at(1, 0.22);

  const vanSum = group(
    rect(0, -1.34, 5.95, 0.62, AMBER, DARK),
    text("7.5 + 2.5 = 10", 0, -1.34, 36, WHITE, 5.6)
  );

  await add(vanSum);

  await at(1, 0.44);

  const vanAverage = group(
    rect(0, -1.34, 5.95, 0.62, GREEN, DARK),
    text("10 ÷ 2 = 5 coins", 0, -1.34, 36, GREEN, 5.6)
  );

  await exchange([vanSum], [vanAverage]);

  await at(1, 0.64);

  const middleFive = group(
    rect(-0.36, 0.37, 1.50, 0.64, GREEN, DARK),
    text("5", -0.36, 0.37, 40, GREEN, 1.25)
  );

  await add(middleFive);

  const futureNote = note(
    "5 coins on average",
    "Week two's best work and final sale are included."
  );

  await exchange([chooseLater], [futureNote]);

  // ------------------------------------------------------------
  // 2. Week one: a sound van.
  // ------------------------------------------------------------

  await until(S(2));

  const vanWeek1 = comparisonBoard(
    "Van: solve week one",
    "A sound start brings 5 coins of later value."
  );

  await replaceScene(
    vanWeek1.heading,
    vanWeek1.headers,
    vanWeek1.rowLabels
  );

  await at(2, 0.13);

  const vSoundKeep = comparisonCell(
    -1.75, 0.55, "6 + 5", "11", BLUE
  );

  await add(vSoundKeep);

  await at(2, 0.33);

  const replacementCost = note(
    "Replacement costs 5 coins",
    "6 − 5 = 1 coin from this week's work.",
    AMBER
  );

  await add(replacementCost);

  await at(2, 0.54);

  const vSoundReplace = comparisonCell(
    1.83, 0.55, "1 + 5", "6", BLUE
  );

  await add(vSoundReplace);

  await at(2, 0.76);

  const vSoundBest = bestCell(0.55, "KEEP", "11");
  const vSoundHighlight = outline(-1.75, 0.55, 3.30, 1.26);

  const soundDecision = note(
    "11 > 6",
    "Keep the sound van."
  );

  await exchange(
    [replacementCost],
    [vSoundBest, vSoundHighlight, soundDecision]
  );

  // ------------------------------------------------------------
  // 3. Week one: a worn van.
  // ------------------------------------------------------------

  await until(S(3));

  await remove(soundDecision);

  const wornFuture = note(
    "Keeping a worn van",
    "It reaches the worn row in week two for sure.",
    AMBER
  );

  await add(wornFuture);

  await at(3, 0.20);

  const vWornKeep = comparisonCell(
    -1.75, -0.94, "2 + 2.5", "4.5", AMBER
  );

  await add(vWornKeep);

  await at(3, 0.49);

  const vWornReplace = comparisonCell(
    1.83, -0.94, "1 + 5", "6", AMBER
  );

  await add(vWornReplace);

  await at(3, 0.77);

  const vWornBest = bestCell(-0.94, "REPLACE", "6");
  const vWornHighlight = outline(1.83, -0.94, 3.30, 1.26);

  const wornDecision = note(
    "6 > 4.5",
    "Replace the worn van."
  );

  await exchange(
    [wornFuture],
    [vWornBest, vWornHighlight, wornDecision]
  );

  // ------------------------------------------------------------
  // 4. Why the immediate reward alone is misleading.
  // ------------------------------------------------------------

  await until(S(4));

  const mistakeTitle = banner(
    "Do not compare only today's money",
    "Start with a worn van."
  );

  const mistakeKeep = labelCard(
    -2.95, 0.95, 5.10, 1.10,
    "KEEP: WORK NOW", "2 coins", AMBER
  );

  const mistakeReplace = labelCard(
    2.95, 0.95, 5.10, 1.10,
    "REPLACE: NET WORK NOW", "1 coin", BLUE
  );

  await replaceScene(
    mistakeTitle,
    mistakeKeep,
    mistakeReplace
  );

  await at(4, 0.18);

  const incomplete = group(
    text("2 > 1", 0, -0.12, 45, RED, 5.1),
    text("Incomplete comparison", 0, -0.59, 28, RED, 9.0)
  );

  await add(incomplete);

  await at(4, 0.36);

  const kArrow = arrow(-2.95, 0.35, -2.95, -0.30, AMBER);
  const kFuture = labelCard(
    -2.95, -0.91, 5.10, 1.10,
    "WEEK 2: WORN FOR SURE", "2.5 coins", AMBER
  );

  await exchange([incomplete], [kArrow, kFuture]);

  await at(4, 0.61);

  const rArrow = arrow(2.95, 0.35, 2.95, -0.30, BLUE);
  const rFuture = labelCard(
    2.95, -0.91, 5.10, 1.10,
    "WEEK 2: AVERAGE", "5 coins", BLUE
  );

  await add(rArrow, rFuture);

  await at(4, 0.84);

  const wholeComparison = note(
    "2 + 2.5 = 4.5     |     1 + 5 = 6",
    "Later money changes the best choice."
  );

  await add(wholeComparison);

  // ------------------------------------------------------------
  // 5. The complete two-week van policy.
  // ------------------------------------------------------------

  await until(S(5));

  const vanPolicy = policyBoard("Delivery van", [
    ["KEEP", "11"],
    ["KEEP", "7.5"],
    ["REPLACE", "6"],
    ["REPLACE", "2.5"]
  ]);

  await replaceScene(
    vanPolicy.title,
    vanPolicy.headers,
    vanPolicy.labels,
    vanPolicy.sound1,
    vanPolicy.sound2,
    vanPolicy.worn1,
    vanPolicy.worn2
  );

  const vP1 = outline(-1.85, 0.55, 3.85, 1.34);
  const vP2 = outline(-1.85, -1.03, 3.85, 1.34);

  await add(vP1, vP2);

  await at(5, 0.42);

  const vP3 = outline(2.52, 0.55, 3.85, 1.34);
  const vP4 = outline(2.52, -1.03, 3.85, 1.34);

  await add(vP3, vP4);

  await at(5, 0.72);

  const policyDefinition = note(
    "POLICY",
    "A rule for each condition in each week."
  );

  await add(policyDefinition);

  // ------------------------------------------------------------
  // 6. Present a new case: the farm and its water pump.
  // ------------------------------------------------------------

  await until(S(6));

  const farmTitle = banner(
    "A different case: the farm",
    "A water pump is needed for two weeks."
  );

  const farm = farmPicture();

  const farmWeeks = group(
    rect(-4.30, -1.86, 2.24, 0.51, MUTED, PANEL),
    rect(-1.87, -1.86, 2.24, 0.51, MUTED, PANEL),
    text("WEEK 1", -4.30, -1.86, 25, WHITE, 2.0),
    text("WEEK 2", -1.87, -1.86, 25, WHITE, 2.0)
  );

  await replaceScene(farmTitle, farm, farmWeeks);

  await at(6, 0.28);

  const pumpSoundCard = group(
    rect(2.88, 1.04, 5.13, 1.06, BLUE),
    text("SOUND PUMP", 2.88, 1.27, 28, BLUE, 4.8),
    coin(1.10, 0.88),
    text("8 coins / week", 3.15, 0.84, 31, WHITE, 3.7)
  );

  await add(pumpSoundCard);

  await at(6, 0.46);

  const pumpWornCard = group(
    rect(2.88, -0.20, 5.13, 1.06, AMBER),
    text("WORN PUMP", 2.88, 0.03, 28, AMBER, 4.8),
    coin(1.10, -0.37),
    text("3 coins / week", 3.15, -0.40, 31, WHITE, 3.7)
  );

  await add(pumpWornCard);

  await at(6, 0.72);

  const pumpCostCard = group(
    rect(2.88, -1.47, 5.13, 1.12, PINK),
    text("KEEP OR REPLACE", 2.88, -1.22, 25, PINK, 4.8),
    text("Replacement: 7 coins", 2.88, -1.64, 29, WHITE, 4.8)
  );

  await add(pumpCostCard);

  // ------------------------------------------------------------
  // 7. Present the pump transitions and final resale prices.
  // ------------------------------------------------------------

  await until(S(7));

  const pumpTransitions = banner(
    "How the pump's condition changes",
    "Replacement always starts work sound."
  );

  const pumpStartSound = group(
    rect(-4.18, 0.85, 3.15, 1.43, BLUE),
    text("SOUND START", -4.18, 1.25, 24, BLUE, 2.9),
    pumpIcon(-4.24, 0.67, BLUE)
  );

  const pumpStartWorn = group(
    rect(-4.18, -1.03, 3.15, 1.43, AMBER),
    text("KEEP WORN", -4.18, -0.63, 24, AMBER, 2.9),
    pumpIcon(-4.24, -1.21, AMBER)
  );

  const pumpEndSound = labelCard(
    3.87, 0.97, 3.67, 1.30,
    "ENDS SOUND", "2 coins", BLUE
  );

  const pumpEndWorn = labelCard(
    3.87, -1.03, 3.67, 1.30,
    "ENDS WORN", "0 coins", AMBER
  );

  const replacementLabel = text(
    "Keep sound or replace", -0.55, 1.54, 24, BLUE, 4.0
  );

  await replaceScene(
    pumpTransitions,
    pumpStartSound,
    pumpStartWorn,
    replacementLabel
  );

  await at(7, 0.19);

  const pSoundArrow = arrow(-2.53, 1.02, 1.96, 0.97, BLUE);
  const pWearArrow = arrow(-2.53, 0.54, 1.96, -0.78, AMBER);

  const pHalf1 = text("1/2", -0.38, 1.16, 28, BLUE, 1.3);
  const pHalf2 = text("1/2", -0.28, -0.48, 28, AMBER, 1.3);

  await add(pSoundArrow, pWearArrow, pHalf1, pHalf2);

  await at(7, 0.49);

  const pCertainArrow = arrow(-2.53, -1.12, 1.96, -1.12, AMBER);
  const pCertain = text("Certain", -0.24, -1.47, 25, AMBER, 3.1);

  await add(pCertainArrow, pCertain);

  await at(7, 0.69);

  await add(pumpEndSound);

  await at(7, 0.83);

  await add(pumpEndWorn);

  const resaleExplanation = note(
    "Sale after week two",
    "Sound: 2 coins     |     Worn: 0 coins",
    BLUE
  );

  await add(resaleExplanation);

  // ------------------------------------------------------------
  // 8. Solve the last week of the pump case.
  // ------------------------------------------------------------

  await until(S(8));

  const pumpResaleTitle = banner(
    "Pump: start with the last week",
    "Average resale after sound work"
  );

  const resale2 = labelCard(
    -3.0, 0.76, 4.75, 1.46,
    "SOUND SALE", "2 coins", BLUE
  );

  const resale0 = labelCard(
    3.0, 0.76, 4.75, 1.46,
    "WORN SALE", "0 coins", AMBER
  );

  await replaceScene(pumpResaleTitle, resale2, resale0);

  await at(8, 0.12);

  const resaleArrows = group(
    arrow(-3.0, -0.03, -0.84, -0.82, BLUE),
    arrow(3.0, -0.03, 0.84, -0.82, AMBER),
    text("1/2", -2.26, -0.59, 25, BLUE, 1.0),
    text("1/2", 2.26, -0.59, 25, AMBER, 1.0)
  );

  const pumpResaleSum = group(
    rect(0, -1.39, 6.55, 0.85, AMBER, PANEL),
    text("2 + 0 = 2", 0, -1.39, 39, WHITE, 6.2)
  );

  await add(resaleArrows, pumpResaleSum);

  await at(8, 0.24);

  const pumpResaleAverage = group(
    rect(0, -1.39, 6.55, 0.85, GREEN, PANEL),
    text("2 ÷ 2 = 1 coin", 0, -1.39, 39, GREEN, 6.2)
  );

  await exchange([pumpResaleSum], [pumpResaleAverage]);

  await at(8, 0.39);

  const pumpWeek2 = comparisonBoard(
    "Pump: week two",
    "Average resale after sound work = 1 coin"
  );

  const pSoundKeep2 = comparisonCell(
    -1.75, 0.55, "8 + 1", "9", BLUE
  );

  await replaceScene(
    pumpWeek2.heading,
    pumpWeek2.headers,
    pumpWeek2.rowLabels,
    pSoundKeep2
  );

  await at(8, 0.62);

  const pumpPayment = note(
    "Replace: 8 − 7 = 1",
    "Add the average resale of 1 coin.",
    PINK
  );

  await add(pumpPayment);

  await at(8, 0.82);

  const pSoundReplace2 = comparisonCell(
    1.83, 0.55, "(8 − 7) + 1", "2", BLUE
  );

  const pWornReplace2 = comparisonCell(
    1.83, -0.94, "(8 − 7) + 1", "2", AMBER
  );

  await add(pSoundReplace2, pWornReplace2);

  // ------------------------------------------------------------
  // 9. Finish week two, then average its winning totals.
  // ------------------------------------------------------------

  await until(S(9));

  const pWornKeep2 = comparisonCell(
    -1.75, -0.94, "3 + 0", "3", AMBER
  );

  await exchange([pumpPayment], [pWornKeep2]);

  await at(9, 0.14);

  const pSoundBest2 = bestCell(0.55, "KEEP", "9");
  const pSoundHighlight2 = outline(-1.75, 0.55, 3.30, 1.26);

  await add(pSoundBest2, pSoundHighlight2);

  await at(9, 0.27);

  const pWornBest2 = bestCell(-0.94, "KEEP", "3");
  const pWornHighlight2 = outline(-1.75, -0.94, 3.30, 1.26);

  await add(pWornBest2, pWornHighlight2);

  const pumpLastWeekNote = note(
    "Keep either pump in week two",
    "9 > 2 in the sound row. 3 > 2 in the worn row."
  );

  await add(pumpLastWeekNote);

  await at(9, 0.48);

  const pumpFork = fork(
    "Carry the best totals back",
    "WEEK 1",
    "SOUND",
    "9 coins",
    "WORN",
    "3 coins"
  );

  const pumpDrawing = pumpIcon(-4.0, -0.78, BLUE);

  await replaceScene(
    pumpFork.heading,
    pumpFork.source,
    pumpFork.top,
    pumpFork.bottom,
    pumpFork.topArrow,
    pumpFork.bottomArrow,
    pumpFork.upperChance,
    pumpFork.lowerChance,
    pumpDrawing
  );

  await at(9, 0.73);

  const pumpSum = group(
    rect(0, -1.35, 6.1, 0.64, AMBER, DARK),
    text("9 + 3 = 12", 0, -1.35, 36, WHITE, 5.8)
  );

  await add(pumpSum);

  await at(9, 0.87);

  const pumpFutureAverage = group(
    rect(0, -1.35, 6.1, 0.64, GREEN, DARK),
    text("12 ÷ 2 = 6 coins", 0, -1.35, 36, GREEN, 5.8)
  );

  const middleSix = group(
    rect(-0.36, 0.37, 1.50, 0.64, GREEN, DARK),
    text("6", -0.36, 0.37, 40, GREEN, 1.25)
  );

  await exchange([pumpSum], [pumpFutureAverage, middleSix]);

  // ------------------------------------------------------------
  // 10. Solve week one and reveal the different pump policy.
  // ------------------------------------------------------------

  await until(S(10));

  const pumpWeek1 = comparisonBoard(
    "Pump: week one",
    "A sound start brings 6 coins of later value."
  );

  const pSoundKeep1 = comparisonCell(
    -1.75, 0.55, "8 + 6", "14", BLUE
  );

  await replaceScene(
    pumpWeek1.heading,
    pumpWeek1.headers,
    pumpWeek1.rowLabels,
    pSoundKeep1
  );

  await at(10, 0.12);

  const pSoundReplace1 = comparisonCell(
    1.83, 0.55, "1 + 6", "7", BLUE
  );

  await add(pSoundReplace1);

  await at(10, 0.24);

  const pSoundBest1 = bestCell(0.55, "KEEP", "14");
  const pSoundHighlight1 = outline(-1.75, 0.55, 3.30, 1.26);

  await add(pSoundBest1, pSoundHighlight1);

  await at(10, 0.38);

  const pWornKeep1 = comparisonCell(
    -1.75, -0.94, "3 + 3", "6", AMBER
  );

  await add(pWornKeep1);

  await at(10, 0.50);

  const pWornReplace1 = comparisonCell(
    1.83, -0.94, "1 + 6", "7", AMBER
  );

  await add(pWornReplace1);

  await at(10, 0.61);

  const pWornBest1 = bestCell(-0.94, "REPLACE", "7");
  const pWornHighlight1 = outline(1.83, -0.94, 3.30, 1.26);

  await add(pWornBest1, pWornHighlight1);

  const pumpFirstWeekNote = note(
    "7 > 6",
    "Replace the worn pump in week one."
  );

  await add(pumpFirstWeekNote);

  await at(10, 0.78);

  const pumpPolicy = policyBoard("Water pump", [
    ["KEEP", "14"],
    ["KEEP", "9"],
    ["REPLACE", "7"],
    ["KEEP", "3"]
  ]);

  const pumpPolicyHighlight1 = outline(
    -1.85, -1.03, 3.85, 1.34, AMBER
  );

  const pumpPolicyHighlight2 = outline(
    2.52, -1.03, 3.85, 1.34, AMBER
  );

  const changingPolicyNote = note(
    "Same condition. Different week. Different choice.",
    "A worn pump is replaced in week one but kept in week two.",
    AMBER
  );

  await replaceScene(
    pumpPolicy.title,
    pumpPolicy.headers,
    pumpPolicy.labels,
    pumpPolicy.sound1,
    pumpPolicy.sound2,
    pumpPolicy.worn1,
    pumpPolicy.worn2,
    pumpPolicyHighlight1,
    pumpPolicyHighlight2,
    changingPolicyNote
  );

  // ------------------------------------------------------------
  // 11. Recap backward reasoning and introduce the practice task.
  // ------------------------------------------------------------

  await until(S(11));

  const recapTitle = banner(
    "The rule: work backward",
    "Solve the final choice before the earlier choice."
  );

  const recapWeek1 = group(
    rect(-3.12, 0.48, 4.65, 1.63, BLUE, PANEL),
    text("WEEK 1", -3.12, 0.98, 34, BLUE, 4.3),
    text("Use later totals", -3.12, 0.42, 28, WHITE, 4.3),
    text("Then choose", -3.12, -0.04, 27, GREEN, 4.3)
  );

  const recapWeek2 = group(
    rect(3.12, 0.48, 4.65, 1.63, AMBER, PANEL),
    text("WEEK 2", 3.12, 0.98, 34, AMBER, 4.3),
    text("Solve first", 3.12, 0.42, 30, WHITE, 4.3),
    text("Find best totals", 3.12, -0.04, 27, GREEN, 4.3)
  );

  const backwardArrow = arrow(0.73, 0.48, -0.73, 0.48, GREEN);

  const recapRule = note(
    "Follow each choice's arrows",
    "Count both the immediate money and the later money."
  );

  await replaceScene(
    recapTitle,
    recapWeek1,
    recapWeek2,
    backwardArrow,
    recapRule
  );

  await indicate(recapWeek2);

  await at(11, 0.19);
  await indicate(backwardArrow, recapWeek1);

  await at(11, 0.33);

  const remainingWork = group(
    rect(0, -0.95, 10.70, 0.72, AMBER, DARK),
    text(
      "The best action can change with the time remaining.",
      0, -0.95, 29, AMBER, 10.3
    )
  );

  await add(remainingWork);

  await at(11, 0.46);

  // Schematic practice controls, not a reproduction of the real UI.

  const appTitle = banner(
    "Practise with the application",
    "Change the van's conditions and solve again."
  );

  const controls = group(
    rect(-3.05, 0.57, 5.30, 2.68, BLUE, PANEL),
    text("VAN SETTINGS", -3.05, 1.58, 28, BLUE, 5.0)
  );

  const wearTrack = group(
    text("Wear chance", -3.05, 1.03, 27, WHITE, 4.7),
    line(-5.02, 0.49, -1.08, 0.49, MUTED, 6),
    line(-5.02, 0.49, -3.05, 0.49, BLUE, 6),
    circle(-3.05, 0.49, 0.16, BLUE),
    text("1/2", -3.05, 0.13, 25, BLUE, 2.5)
  );

  const resaleControl = group(
    text("Sound resale price", -3.05, -0.31, 25, WHITE, 4.7),
    rect(-3.05, -0.65, 2.90, 0.43, AMBER, DARK),
    text("−     3 coins     +", -3.05, -0.65, 25, AMBER, 2.7)
  );

  const appVan = vanIcon(-3.05, -1.34, BLUE);

  const miniBoard = group(
    rect(3.02, 0.57, 5.30, 2.68, MUTED, PANEL),
    text("YOUR POLICY", 3.02, 1.58, 29, WHITE, 5.0),
    text("W1", 2.88, 1.06, 25, MUTED, 1.75),
    text("W2", 4.62, 1.06, 25, MUTED, 1.75),
    text("Sound", 0.99, 0.48, 25, BLUE, 1.4),
    text("Worn", 0.99, -0.36, 25, AMBER, 1.4),

    rect(2.88, 0.48, 1.55, 0.64, BLUE, DARK),
    rect(4.62, 0.48, 1.55, 0.64, BLUE, DARK),
    rect(2.88, -0.36, 1.55, 0.64, AMBER, DARK),
    rect(4.62, -0.36, 1.55, 0.64, AMBER, DARK),

    text("?", 2.88, 0.48, 31, MUTED, 1.2),
    text("?", 4.62, 0.48, 31, MUTED, 1.2),
    text("?", 2.88, -0.36, 31, MUTED, 1.2),
    text("?", 4.62, -0.36, 31, MUTED, 1.2)
  );

  await replaceScene(appTitle, controls, miniBoard, appVan);

  await add(wearTrack);

  await at(11, 0.57);

  await add(resaleControl);

  await at(11, 0.66);

  const appWeek2Highlight = outline(4.62, 0.06, 1.70, 1.64, GREEN);

  const firstInstruction = group(
    text("1. Fill week two first", 3.02, -1.20, 27, GREEN, 5.1),
    text("Find the better action in both rows.", 3.02, -1.58, 23, WHITE, 5.1)
  );

  await add(appWeek2Highlight, firstInstruction);

  await at(11, 0.77);

  const appWeek1Highlight = outline(2.88, 0.06, 1.70, 1.64, GREEN);

  const secondInstruction = group(
    text("2. Complete week one", 3.02, -1.20, 27, GREEN, 5.1),
    text("Use the best week-two totals.", 3.02, -1.58, 23, WHITE, 5.1)
  );

  await exchange(
    [firstInstruction],
    [appWeek1Highlight, secondInstruction]
  );

  await at(11, 0.85);

  const finalCard = group(
    rect(0, -2.17, 11.35, 0.77, GREEN, DARK),
    text("PRACTISE IT YOURSELF", 0, -2.02, 30, GREEN, 10.9),
    text("Application link in the description", 0, -2.33, 25, WHITE, 10.9)
  );

  await add(finalCard);

  // Leave the practice card visible through the closing narration.
  await until(E(11));

  // Remove every remaining Mobject.
  await replaceScene();
}
