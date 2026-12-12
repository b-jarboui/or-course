// STEP 02
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;

  const EARLY = "#60a5fa";
  const LATE = "#fb923c";
  const GOLD = "#fcd78a";
  const PANEL = "#111a30";
  const EDGE = "#415173";
  const MUTED = "#b4c2db";
  const pos = (x, y) => [x, y, 0];
  const group = (...objects) => new M.VGroup(...objects);
  const live = new Set();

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
  const allTokens = [...early.tokens, ...late.tokens];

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

  const LAST = 31;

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

  const barHeight = P ? 0.57 : 0.35;
  const BLUE_TRACE = "#e0f0ff";
  const ORANGE_TRACE = "#fff0dc";

  function shiftBar(left, right, y, color) {
    return group(
      box(right - left, barHeight, (left + right) / 2, y, color,
        { color, strokeWidth: 1.6, opacity: 0.74, radius: 0.055 }),
      line(left + 0.045, y + barHeight * 0.27, right - 0.045, y + barHeight * 0.27, "#ffffff", 1.3, 0.36)
    );
  }

  const bars = [];
  function grow(row, team) {
    const left = edges[team.col];
    const source = shiftBar(left, left + 0.16, rows[row], team.color);
    const target = shiftBar(left, edges[team.col + 2], rows[row], team.color);
    live.add(source);
    bars[row] = source;
    return new M.Transform(source, target);
  }

  function draw(object) {
    live.add(object);
    return new M.Create(object);
  }

  async function trace(row, columns, color, seconds, message, teamColor) {
    const portion = seconds / columns.length;
    for (const [k, [start, end]] of columns.entries()) {
      const y = rows[row];
      const streak = line(edges[start] + 0.09, y, edges[end] - 0.09, y, color, 4);
      if (k === 0 && message) {
        await annotate(message, teamColor, portion * 0.74, [draw(streak)]);
      } else {
        await run([draw(streak)], portion * 0.74);
      }
      await run(remove(streak), portion * 0.26);
    }
  }

  function outline(row, col, color) {
    return box(blockWidth - 0.16, barHeight + 0.095, centers[col], rows[row], C.bg,
      { color, opacity: 0, strokeWidth: 2.4, radius: 0.065 });
  }

  const washBounds = [headerBottom - 0.04, ...rows.flatMap(y =>
    [y + barHeight / 2 + 0.012, y - barHeight / 2 - 0.012]), base];
  const wash = group(
    ...Array.from({ length: rows.length + 1 }, (_, k) => {
      const top = washBounds[2 * k];
      const bottom = washBounds[2 * k + 1];
      const band = new M.Rectangle({ width: blockWidth, height: top - bottom, color: GOLD, strokeWidth: 0 });
      band.setFill(GOLD, 0.13);
      return band.moveTo(pos(centers[1], (top + bottom) / 2));
    }),
    line(edges[1], washBounds[0], edges[2], washBounds[0], GOLD, 2.2, 0.88),
    line(edges[1], base, edges[2], base, GOLD, 2.2, 0.88),
    line(edges[1], base, edges[1], washBounds[0], GOLD, 2.2, 0.88),
    line(edges[2], base, edges[2], washBounds[0], GOLD, 2.2, 0.88)
  );
  const startMark = group(
    line(edges[0], rows[0] - barHeight * 0.72, edges[0], rows[0] + barHeight * 0.72, BLUE_TRACE, 3),
    circle(0.049, edges[0], rows[0], BLUE_TRACE)
  );
  const stop = group(
    line(edges[2], rows[0] - barHeight * 0.72, edges[2], rows[0] + barHeight * 0.72, BLUE_TRACE, 3),
    circle(0.049, edges[2], rows[0], BLUE_TRACE)
  );

  // S0: the board comes in; the reason for the picture.
  await until(S(0));
  {
    const time = duration(0, 2.4);
    await run(appear(
      ...headings, ...blocks.map(({ minimum }) => minimum), guides,
      early.start, late.start, early.label, late.label, ...early.tokens, ...late.tokens,
      counterFrame, counterTitle, counterRule, ...counts
    ), time * 0.45);
    await annotate("A shift is longer than one block", C.ink, time * 0.55);
  }

  // S1: first blue bar grows.
  await until(S(1));
  await annotate("Watch the first blue token", EARLY, duration(1, 2.0), [grow(0, early)]);

  // S2: bar = time on duty.
  await until(S(2));
  await trace(0, [[0, 2]], BLUE_TRACE, duration(2, 1.8), "Bar = time on duty", EARLY);

  // S3: where it starts.
  await until(S(3));
  await annotate("Starts at the beginning of Block 1", EARLY, duration(3, 1.4), [
    ...appear(startMark),
    new M.Indicate(blocks[0].title, { color: EARLY, scaleFactor: 1.08 })
  ]);

  // S4: keeps working through block 2.
  await until(S(4));
  await trace(0, [[1, 2]], BLUE_TRACE, duration(4, 1.8), "Keeps working through Block 2", EARLY);

  // S5: the end of the bar.
  await until(S(5));
  await annotate("Stops before Block 3 begins", EARLY, duration(5, 1.4), appear(stop));

  // S6: one early shift covers two blocks.
  await until(S(6));
  await trace(0, [[0, 1], [1, 2]], BLUE_TRACE, duration(6, 2.25), "Early shift covers Blocks 1 and 2", EARLY);

  // S7: second blue bar.
  await until(S(7));
  await annotate("Same early shift", EARLY, duration(7, 1.8),
    [...remove(startMark, stop, early.start), grow(1, early)]);

  // S8: first orange bar.
  await until(S(8));
  await annotate("Watch the first orange token", LATE, duration(8, 1.8), [grow(2, late)]);

  // S9: starts in block 2, through block 3.
  await until(S(9));
  await trace(2, [[1, 2], [2, 3]], ORANGE_TRACE, duration(9, 2.25), "Starts in Block 2, works through Block 3", LATE);

  // S10: late shift covers two blocks.
  await until(S(10));
  await annotate("Late shift covers Blocks 2 and 3", LATE, duration(10, 1.5), [
    new M.Indicate(blocks[1].title, { color: LATE, scaleFactor: 1.08 }),
    new M.Indicate(blocks[2].title, { color: LATE, scaleFactor: 1.08 })
  ], 0.3);

  // S11: two more orange bars.
  await until(S(11));
  await annotate("Same late shift", LATE, duration(11, 2.05),
    [...remove(late.start), grow(3, late), grow(4, late)], 0.22);

  // S12: the middle block shines gold.
  await until(S(12));
  await annotate("Look at Block 2", GOLD, duration(12, 1.4), [
    ...appear(wash),
    new M.Indicate(blocks[1].shell, { color: GOLD, scaleFactor: 1 })
  ]);

  // S13: both colours there.
  await until(S(13));
  await annotate("Both shifts are working", GOLD, duration(13, 1.6), [
    new M.Indicate(early.tokens[0], { color: BLUE_TRACE, scaleFactor: 1.1 }),
    new M.Indicate(late.tokens[0], { color: ORANGE_TRACE, scaleFactor: 1.1 })
  ], 0.3);

  // S14: overlap.
  await until(S(14));
  await annotate("Overlap = shifts share the same time", GOLD, duration(14, 1.3));

  // S15: overlap = same block.
  await until(S(15));
  await annotate("Overlap = shifts cover the same block", GOLD, duration(15, 1.4), [
    new M.Indicate(blocks[1].title, { color: GOLD, scaleFactor: 1.1 })
  ]);

  // S16: the overlap is block 2.
  await until(S(16));
  await annotate("Overlap: Block 2", GOLD, duration(16, 1.4), [
    new M.Indicate(blocks[1].shell, { color: GOLD, scaleFactor: 1.03 })
  ]);

  // S17: count the rows.
  await until(S(17));
  await annotate("How many rows?", C.ink, duration(17, 2.0),
    allTokens.map(token => new M.Indicate(token, { color: C.ink, scaleFactor: 1.12 })), 0.2);

  const equation = ["2", "+", "3", "=", "5"].map((value, k) =>
    text(value, P ? 39 : 30, [EARLY, MUTED, LATE, MUTED, C.green][k],
      counterX + (P ? -0.84 : 0) + (k - 2) * (P ? 0.55 : 0.33),
      counterY + (P ? -0.24 : 0.16), P ? 0.54 : 0.36, true)
  );
  const totalTitle = text("Total", P ? 27 : 23, MUTED, counterX,
    counterY + (P ? 0.34 : 0.83), counterWidth - 0.22);
  const workersWord = text("workers", P ? 33 : 27, C.green, counterX + (P ? 1.51 : 0),
    counterY + (P ? -0.24 : -0.49), P ? 2.15 : counterWidth - 0.22);

  // S18: 2 + 3 = 5 people.
  await until(S(18));
  {
    const time = duration(18, 1.8);
    await run(remove(counterTitle, ...counts), time * 0.25);
    await annotate("Five different people", C.green, time * 0.75, appear(totalTitle, ...equation, workersWord));
  }

  // S19: five rows, five bars.
  await until(S(19));
  await annotate("5 people · 5 rows · 5 bars", C.green, duration(19, 1.8),
    bars.map(bar => new M.Indicate(bar, { color: C.ink, scaleFactor: 1.03 })), 0.2);

  // S20: one shift, two blocks.
  await until(S(20));
  await annotate("One person, one shift, two blocks", C.ink, duration(20, 1.4), [
    new M.Indicate(early.tokens[0], { color: BLUE_TRACE, scaleFactor: 1.1 })
  ]);

  // S21: trace one blue bar.
  await until(S(21));
  await trace(0, [[0, 1], [1, 2]], BLUE_TRACE, duration(21, 2.2), "One blue bar: Block 1 and Block 2", EARLY);

  const firstOutline = outline(0, 0, BLUE_TRACE);
  const middleOutline = outline(0, 1, BLUE_TRACE);

  // S22: counts in both blocks.
  await until(S(22));
  {
    const time = duration(22, 1.9);
    await annotate("Counts in Block 1 and in Block 2", EARLY, time * 0.55, [draw(firstOutline)]);
    await run([draw(middleOutline)], time * 0.45);
  }

  // S23: once per block.
  await until(S(23));
  await annotate("Count each person once per block", C.green, duration(23, 1.5), [
    ...remove(firstOutline),
    new M.Indicate(early.tokens[0], { color: BLUE_TRACE, scaleFactor: 1.07 }),
    new M.Indicate(middleOutline, { color: C.green, scaleFactor: 1 })
  ]);

  // S24: coverage.
  await until(S(24));
  await annotate("Coverage = people working in a block", GOLD, duration(24, 1.4), remove(middleOutline));

  // S25: in other words.
  await until(S(25));
  await annotate("Coverage = workers present in the block", GOLD, duration(25, 1.4));

  // S26: count the bars through a block.
  const midOutlines = rows.map((_, row) => outline(row, 1, GOLD));
  await until(S(26));
  await annotate("Count the bars that pass through the block", GOLD, duration(26, 2.0),
    midOutlines.map(o => draw(o)), 0.25);

  // S27: self-check on block 1.
  const frameHeight = headerBottom - 0.04 - base;
  const frame1 = box(blockWidth - 0.06, frameHeight, centers[0], base + frameHeight / 2, C.bg,
    { color: GOLD, opacity: 0, strokeWidth: 3, radius: 0.08 });
  await until(S(27));
  {
    const time = duration(27, 1.8);
    await run(remove(...midOutlines), time * 0.3);
    await annotate("How many bars pass through Block 1?", GOLD, time * 0.7, [draw(frame1)]);
  }

  // S28: the answer: two.
  const blockOneOutlines = [0, 1].map(row => outline(row, 0, BLUE_TRACE));
  await until(S(28));
  await annotate("Coverage of Block 1 = 2", EARLY, duration(28, 1.8),
    blockOneOutlines.map(o => draw(o)), 0.3);

  // S29: recap part 1.
  await until(S(29));
  {
    const time = duration(29, 1.8);
    await run(remove(frame1, ...blockOneOutlines), time * 0.3);
    await annotate("Each shift covers 2 blocks · overlap in Block 2", GOLD, time * 0.7, [
      new M.Indicate(blocks[1].shell, { color: GOLD, scaleFactor: 1.03 })
    ]);
  }

  // S30: recap part 2.
  await until(S(30));
  await annotate("Coverage = bars inside one block", GOLD, duration(30, 1.4));

  // S31: lead to next step.
  await until(S(31));
  await annotate("Next: the coverage of Block 2", GOLD, duration(31, 1.3), [
    new M.Indicate(blocks[1].title, { color: GOLD, scaleFactor: 1.1 })
  ]);

  await finish();
}
