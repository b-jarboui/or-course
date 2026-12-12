// STEP 01
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const EARLY = "#60a5fa";
  const LATE = "#fb923c";
  const GOLD = "#fcd78a";
  const RED = "#f87171";
  const PANEL = "#111a30";
  const EDGE = "#415173";
  const MUTED = "#b4c2db";
  const pos = (x, y) => [x, y, 0];
  const group = (...objects) => new M.VGroup(...objects);
  const live = new Set();
  const LAST = 33;

  const edges = P ? [-2.40, -0.42, 1.56, 3.54] : [-4.78, -1.59, 1.60, 4.79];
  const blockWidth = edges[1] - edges[0];
  const centers = edges.slice(0, -1).map((left, k) => (left + edges[k + 1]) / 2);
  const rows = P ? [1.58, 0.55, -0.48, -1.51, -2.54] : [0.69, 0.12, -0.45, -1.02, -1.59];
  const headerTop = P ? 4.19 : 2.18;
  const headerBottom = P ? 2.19 : 1.06;
  const base = P ? -3.04 : -1.92;
  const foot = P ? -4.93 : -2.53;
  const labelX = P ? -3.23 : -6.06;
  const counterX = P ? 0.57 : 5.86;
  const counterY = P ? -3.89 : -0.54;
  const counterWidth = P ? 5.94 : 1.94;
  const counterHeight = P ? 1.28 : 2.30;
  const timelineX = (edges[0] + edges[3]) / 2;

  function box(width, height, x, y, fill, {
    color = fill, strokeWidth = 0, opacity = 1, radius = 0.12
  } = {}) {
    const shape = new M.RoundedRectangle({ width, height, cornerRadius: radius, color, strokeWidth });
    shape.setFill(fill, opacity);
    return shape.moveTo(pos(x, y));
  }

  function circle(radius, x, y, fill, opacity = 1, color = fill, strokeWidth = 0) {
    const shape = new M.Circle({ radius, color, strokeWidth });
    shape.setFill(fill, opacity);
    return shape.moveTo(pos(x, y));
  }

  function line(x1, y1, x2, y2, color, strokeWidth = 2, opacity = 1) {
    const shape = new M.Line({ start: pos(x1, y1), end: pos(x2, y2), color, strokeWidth });
    shape.setStrokeOpacity(opacity);
    return shape;
  }

  function fit(object, width) {
    if (object.getWidth() > width) object.scale(width / object.getWidth());
    return object;
  }

  function text(value, size, color, x, y, width, mono = false) {
    return fit(T(value, size, color, mono, true), width).moveTo(pos(x, y));
  }

  function cross(x, y, w, h, color) {
    return group(
      line(x - w / 2, y - h / 2, x + w / 2, y + h / 2, color, 4),
      line(x - w / 2, y + h / 2, x + w / 2, y - h / 2, color, 4)
    );
  }

  // Block cards above the timeline.
  const blocks = [2, 4, 3].map((need, k) => {
    const x = centers[k];
    const width = blockWidth - 0.10;
    const y = (headerTop + headerBottom) / 2;
    const shell = box(width, headerTop - headerBottom, x, y, PANEL, { color: EDGE, strokeWidth: 2 });
    const title = text(`Block ${k + 1}`, P ? 33 : 32, C.ink, x, headerTop - (P ? 0.43 : 0.29), width - 0.16);
    const dividerY = headerTop - (P ? 0.82 : 0.53);
    const divider = line(x - width / 2 + 0.17, dividerY, x + width / 2 - 0.17, dividerY, EDGE, 1.3);
    const minimum = P
      ? group(
          text(`At least ${need}`, 30, GOLD, x, y - 0.20, width - 0.18),
          text("workers", 25, MUTED, x, y - 0.63, width - 0.18)
        )
      : text(`At least ${need} workers`, 25, GOLD, x, y - 0.28, width - 0.18);
    return { shell, title, divider, minimum };
  });
  const headings = blocks.flatMap(({ shell, title, divider }) => [shell, title, divider]);

  const guides = group(
    ...edges.map(x => line(x, headerBottom - 0.04, x, base, EDGE, 1.65, 0.82)),
    line(edges[0], base, edges[3], base, EDGE, 1.65, 0.82)
  );

  function worker(edge, y, color) {
    const r = P ? 0.28 : 0.205;
    const x = edge - r;
    return group(
      circle(r * 1.24, x, y, color, 0.10),
      circle(r, x, y, C.bg, 1, color, 2.5),
      circle(r * 0.79, x, y, color, 0.19),
      circle(r * 0.25, x, y + r * 0.33, color),
      box(r * 0.93, r * 0.60, x, y - r * 0.30, color, { radius: r * 0.28 })
    );
  }

  const teams = [
    { name: "Early", symbol: "E", count: 2, color: EARLY, col: 0, first: 0, last: 1 },
    { name: "Late", symbol: "L", count: 3, color: LATE, col: 1, first: 2, last: 4 }
  ].map(team => {
    const { name, color, col, first, last } = team;
    const edge = edges[col];
    const y = (rows[first] + rows[last]) / 2;
    return {
      ...team,
      label: text(name, P ? 29 : 25, color, labelX, y, P ? 1.05 : 1.30),
      start: line(edge, rows[first] + (P ? 0.40 : 0.24), edge, rows[last] - (P ? 0.41 : 0.24), color, 3, 0.8),
      tokens: rows.slice(first, last + 1).map(row => worker(edge, row, color))
    };
  });
  const [early, late] = teams;

  // Late-start arrow (points down onto the start of block 2).
  const arrowX = edges[1];
  const arrowTop = P ? 1.98 : 0.90;
  const arrowTip = P ? 0.02 : -0.10;
  const arrowShaft = line(arrowX, arrowTop, arrowX, arrowTip + 0.22, LATE, 3.5);
  const arrowHead = new M.Polygon({
    vertices: [[arrowX, arrowTip], [arrowX - 0.13, arrowTip + 0.25], [arrowX + 0.13, arrowTip + 0.25]]
      .map(([x, y]) => pos(x, y)),
    color: LATE,
    strokeWidth: 1
  });
  arrowHead.setFill(LATE, 1);
  const arrow = group(arrowShaft, arrowHead);
  const arrowLabel = text("Late start", P ? 27 : 24, LATE,
    arrowX + (P ? 1.15 : 1.05), P ? 1.20 : 0.50, P ? 2.0 : 1.8);

  // Counter panel.
  const counterFrame = box(counterWidth, counterHeight, counterX, counterY, PANEL, { color: EDGE, strokeWidth: 2 });
  const counterTitle = text("Workers", P ? 27 : 23, MUTED, counterX, counterY + (P ? 0.34 : 0.83), counterWidth - 0.22);
  const counterRuleY = counterY + (P ? 0.12 : 0.59);
  const counterRule = line(counterX - counterWidth / 2 + 0.20, counterRuleY,
    counterX + counterWidth / 2 - 0.20, counterRuleY, EDGE, 1.3);

  function counterLabels(values) {
    return teams.map(({ color }, k) => text(
      values[k], P ? 41 : 35, color,
      counterX + (P ? (k - 0.5) * 2.65 : 0),
      counterY + (P ? -0.24 : 0.20 - 0.78 * k),
      P ? 2.48 : counterWidth - 0.22, true
    ));
  }

  const counts = counterLabels(teams.map(({ symbol, count }) => `${symbol} = ${count}`));
  const definitions = counterLabels(["E Early", "L Late"]);

  // Self-check card in the empty part of the timeline (right of the late start).
  const cardX = P ? 1.60 : 1.65;
  const cardY = P ? -0.42 : -0.45;
  const cardW = P ? 3.66 : 6.00;
  const cardH = P ? 4.70 : 2.76;
  const qY = P ? 1.35 : 0.55;
  const bigY = P ? 0.25 : -0.25;
  const rowY = P ? -1.15 : -1.20;
  const rowGap = P ? 0.60 : 0.85;
  const cardShell = box(cardW, cardH, cardX, cardY, PANEL, { color: GOLD, strokeWidth: 2 });
  const question = text("Can E be two and a half?", P ? 30 : 28, C.ink, cardX, qY, cardW - 0.35);
  const bigE = text("E =", P ? 44 : 44, EARLY, cardX - (P ? 0.72 : 0.78), bigY, P ? 1.3 : 1.5, true);
  const bigV = text("2.5", P ? 44 : 44, GOLD, cardX + (P ? 0.72 : 0.78), bigY, P ? 1.3 : 1.5, true);
  const bigCross = cross(cardX + (P ? 0.72 : 0.78), bigY, bigV.getWidth() + 0.24, 0.62, RED);
  const rowValues = ["-1", "0", "1", "2", "3", "…"];
  const rowItems = rowValues.map((value, k) => text(
    value, P ? 34 : 36, k === 0 ? RED : C.green,
    cardX + (k - 2.5) * rowGap, rowY, rowGap - 0.08, true
  ));
  const minusItem = rowItems[0];
  const wholeItems = rowItems.slice(1);
  const minusCross = cross(cardX - 2.5 * rowGap, rowY, minusItem.getWidth() + 0.22, 0.50, RED);

  function duration(i, seconds) {
    const end = i < LAST ? Math.min(E(i), S(i + 1)) : E(i);
    return Math.min(seconds, Math.max(0.04, (end - S(i)) * 0.85));
  }

  function appear(...objects) {
    return objects.map(object => {
      live.add(object);
      return new M.FadeIn(object);
    });
  }

  function remove(...objects) {
    return objects.flatMap(object => live.delete(object) ? [new M.FadeOut(object)] : []);
  }

  async function run(animations, seconds, lagRatio = 0) {
    if (!animations.length) return;
    await play(new M.LaggedStart(animations, { runTime: seconds, lagRatio }));
  }

  let note;
  async function annotate(value, color, seconds, animations = [], lagRatio = 0) {
    await run(remove(note), seconds * 0.23);
    note = value ? fit(pill(value, color, P ? 25 : 23), FW - 0.65).moveTo(pos(0, foot)) : null;
    await run(note ? [...animations, ...appear(note)] : animations, seconds * 0.77, lagRatio);
  }

  async function finish() {
    const fade = Math.min(0.75, Math.max(0.04, (E(LAST) - S(LAST)) * 0.22));
    await until(Math.max(S(LAST), E(LAST) - fade));
    await run(remove(...live), fade);
    await until(E(LAST));
  }

  let deskSign;
  function helpDesk() {
    const xScale = P ? 1 : 1.77;
    const yScale = P ? 1.74 : 1.04;
    const X = x => timelineX + x * xScale;
    const Y = y => (P ? 0.30 : -0.05) + y * yScale;
    const warm = "#f6c987";
    const wood = "#75503c";

    function panel(w, h, x, y, fill, options) {
      return box(w * xScale, h * yScale, X(x), Y(y), fill, options);
    }

    function detail(x1, y1, x2, y2, color, width, opacity) {
      return line(X(x1), Y(y1), X(x2), Y(y2), color, width, opacity);
    }

    function ellipse(w, h, x, y, color, opacity) {
      const shape = new M.Ellipse({ width: w * xScale, height: h * yScale, color, strokeWidth: 0 });
      shape.setFill(color, opacity);
      return shape.moveTo(pos(X(x), Y(y)));
    }

    const glow = [0, 1, 2].map(k =>
      ellipse(6.66 - k * 0.9, 2.42 - k * 0.28, 0, -0.71, warm, 0.035 + k * 0.015)
    );
    const slats = Array.from({ length: 13 }, (_, k) => {
      const x = (k - 6) * 0.35;
      return detail(x, -1.67, x, -0.80, warm, 1.25, 0.26);
    });
    const screenLines = [0.64, 0.43, 0.54].map((length, k) =>
      detail(-1.17, 0.24 - k * 0.15, -1.17 + length, 0.24 - k * 0.15, "#afdce7", 2.5, 0.60)
    );
    const shade = new M.Polygon({
      vertices: [[1.38, 0.54], [1.86, 0.54], [2.02, 0.16], [1.22, 0.16]].map(([x, y]) => pos(X(x), Y(y))),
      color: "#ffe3ae",
      strokeWidth: 1.7
    });
    shade.setFill("#d3a064", 1);
    deskSign = text("HELP DESK", P ? 43 : 40, "#ffe7bd", X(0), Y(-1.23), (P ? 2.8 : 2.0) * xScale);

    return group(
      ...glow,
      ellipse(5.85, 0.30, 0, -1.92, "#060912", 0.55),
      panel(5.45, 1.29, 0, -1.23, "#372b2c", { color: "#bd9069", strokeWidth: 2 }),
      panel(5.15, 1.03, 0, -1.23, wood, { opacity: 0.82, color: "#95664e", strokeWidth: 1.4 }),
      ...slats,
      panel(P ? 3.15 : 2.35, 0.58, 0, -1.23, "#28212a", { color: "#d6ac79", strokeWidth: 1.7 }),
      deskSign,
      panel(0.15, 0.24, -0.73, -0.33, "#7c8ba3"),
      panel(0.71, 0.075, -0.73, -0.43, "#98a4b8", { radius: 0.03 }),
      panel(1.42, 0.80, -0.73, 0.10, "#121c2b", { color: "#8195b1", strokeWidth: 2.2 }),
      panel(1.22, 0.60, -0.73, 0.10, "#263e56", { radius: 0.07 }),
      ...screenLines,
      ellipse(1.6, 1.12, 1.62, 0.23, GOLD, 0.10),
      ellipse(0.66, 0.12, 1.62, -0.41, "#a67c5d", 1),
      detail(1.62, -0.40, 1.62, 0.19, warm, 4),
      shade,
      detail(1.23, 0.16, 2.01, 0.16, "#fff0cf", 3),
      ellipse(0.40, 0.30, 0.46, -0.37, "#d2a15d", 1),
      circle(0.047, X(0.46), Y(-0.195), GOLD),
      panel(5.82, 0.23, 0, -0.56, "#bf8a61", { color: warm, strokeWidth: 2 }),
      detail(-2.77, -0.48, 2.77, -0.48, "#ffe3ae", 2.1, 0.84)
    );
  }

  const desk = helpDesk();

  // 0: the help desk and the three boxes
  await until(S(0));
  await run(appear(desk, ...headings), duration(0, 1.75), 0.05);

  // 1: part 4 of the series (calm pulse on the sign)
  await until(S(1));
  await run([new M.Indicate(deskSign, { color: GOLD, scaleFactor: 1.05 })], duration(1, 1.3));

  // 2: today's goal
  await until(S(2));
  await annotate("Plan the workers at the lowest cost", C.green, duration(2, 1.1));

  // 3: each box is one block of time
  await until(S(3));
  await run(blocks.map(({ title }) => new M.Indicate(title, { color: C.cyan, scaleFactor: 1.06 })),
    duration(3, 1.55), 0.19);

  // 4: the number inside each box
  await until(S(4));
  await annotate("Number in the box = workers needed", GOLD, duration(4, 1.2),
    blocks.map(({ shell }) => new M.Indicate(shell, { color: GOLD, scaleFactor: 1 })), 0.15);

  // 5-7: needs 2, 4, 3 one at a time
  for (let k = 0; k < blocks.length; k++) {
    await until(S(5 + k));
    const { minimum, shell } = blocks[k];
    await run([
      ...appear(minimum),
      new M.Indicate(shell, { color: GOLD, scaleFactor: 1 })
    ], duration(5 + k, 1.10));
  }

  // 8: the needs are 2, 4 and 3
  await until(S(8));
  await annotate("Needs: 2, 4 and 3 workers", GOLD, duration(8, 1.4),
    blocks.map(({ minimum }) => new M.Indicate(minimum, { color: GOLD, scaleFactor: 1.08 })), 0.2);

  // 9: too few workers
  await until(S(9));
  await annotate("Too few workers: long queues", RED, duration(9, 1.1));

  // 10: too many workers
  await until(S(10));
  await annotate("Too many workers: money wasted", GOLD, duration(10, 1.1));

  // 11: the goal
  await until(S(11));
  await annotate("Cover every block at the lowest cost", C.green, duration(11, 1.3),
    blocks.map(({ shell }) => new M.Indicate(shell, { color: C.green, scaleFactor: 1 })), 0.15);

  // 12: one worker, one shift
  await until(S(12));
  await annotate("One worker, one shift", C.ink, duration(12, 0.9));

  // 13: shift definition
  await until(S(13));
  await annotate("Shift = time on duty from start to finish", C.ink, duration(13, 1.05));

  // 14: two kinds of shift
  await until(S(14));
  {
    const time = duration(14, 1.9);
    await run(remove(desk), time * 0.32);
    await annotate("Two shifts: Early and Late", C.cyan, time * 0.68,
      appear(guides, early.start, late.start, early.label, late.label));
  }

  // 15: we choose how many start early / late
  await until(S(15));
  await annotate("We choose: how many early? how many late?", C.cyan, duration(15, 1.3),
    [new M.Indicate(early.label, { color: EARLY, scaleFactor: 1.12 }),
     new M.Indicate(late.label, { color: LATE, scaleFactor: 1.12 })], 0.3);

  // 16: roster
  await until(S(16));
  await annotate("Roster = a plan of when people work", C.violet, duration(16, 1.05));

  // 17: who works, and when?
  await until(S(17));
  await annotate("Roster: who works, and when?", C.violet, duration(17, 1.2),
    [new M.Indicate(early.start, { color: EARLY, scaleFactor: 1.05 }),
     new M.Indicate(late.start, { color: LATE, scaleFactor: 1.05 })], 0.3);

  // 18: build one roster
  await until(S(18));
  await annotate("Build one roster, then check it", C.green, duration(18, 0.95));

  // 19: two blue tokens
  await until(S(19));
  await annotate("2 early workers", EARLY, duration(19, 1.45), appear(...early.tokens), 0.24);

  // 20: three orange tokens
  await until(S(20));
  await annotate("3 late workers", LATE, duration(20, 1.65), appear(...late.tokens), 0.22);

  // 21: late start = beginning of the middle block
  await until(S(21));
  await annotate("Late start = start of Block 2", LATE, duration(21, 1.4),
    [...appear(arrow, arrowLabel), new M.Indicate(blocks[1].shell, { color: LATE, scaleFactor: 1 })]);

  // 22: short names for the two counts
  await until(S(22));
  {
    const time = duration(22, 1.6);
    await run(remove(arrow, arrowLabel), time * 0.25);
    await annotate("Short names for the two counts", C.ink, time * 0.75,
      appear(counterFrame, counterTitle, counterRule));
  }

  // 23: E
  await until(S(23));
  await annotate("E = number of early workers", EARLY, duration(23, 1.2), appear(definitions[0]));

  // 24: L
  await until(S(24));
  await annotate("L = number of late workers", LATE, duration(24, 1.05), appear(definitions[1]));

  // 25: E = 2, L = 3
  await until(S(25));
  {
    const time = duration(25, 1.8);
    await run(remove(note, ...definitions), time * 0.25);
    note = null;
    await run(appear(...counts), time * 0.40);
    await run(counts.map(c => new M.Indicate(c, { color: GOLD, scaleFactor: 1.1 })), time * 0.35, 0.3);
  }

  // 26: self-check: can E be two and a half?
  await until(S(26));
  await annotate("Ask yourself", GOLD, duration(26, 1.3),
    appear(cardShell, question, bigE, bigV), 0.12);

  // 27: no half person
  await until(S(27));
  await annotate("Half a person cannot come to work", RED, duration(27, 1.1), appear(bigCross));

  // 28: whole numbers
  await until(S(28));
  await annotate("Whole numbers: 0, 1, 2, …", C.green, duration(28, 1.5), appear(...wholeItems), 0.18);

  // 29: zero is allowed
  await until(S(29));
  await annotate("0 = nobody takes that shift", C.green, duration(29, 1.1),
    [new M.Indicate(wholeItems[0], { color: C.green, scaleFactor: 1.3 })]);

  // 30: no negative count
  await until(S(30));
  await annotate("No negative counts", RED, duration(30, 1.3), appear(minusItem, minusCross), 0.3);

  // 31: remember
  await until(S(31));
  {
    const time = duration(31, 1.8);
    await run(remove(cardShell, question, bigE, bigV, bigCross, ...rowItems, minusCross), time * 0.35);
    await annotate("E early · L late · whole numbers", C.ink, time * 0.65,
      counts.map(c => new M.Indicate(c, { color: GOLD, scaleFactor: 1.1 })), 0.3);
  }

  // 32: first roster: 2 early, 3 late
  await until(S(32));
  await annotate("First roster: E = 2, L = 3", GOLD, duration(32, 1.5),
    [...early.tokens, ...late.tokens].map(t => new M.Indicate(t, { color: GOLD, scaleFactor: 1.12 })), 0.12);

  // 33: next question
  await until(S(33));
  await annotate("Which blocks do these 5 workers cover?", GOLD, duration(33, 1.05));

  await finish();
}
