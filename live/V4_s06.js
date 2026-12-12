// STEP 06
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const early = "#60a5fa";
  const late = "#fb923c";
  const gold = "#fcd78a";
  const red = "#fda4af";
  const muted = "#b4c2db";
  const edge = "#415173";
  const bluePanel = "#111a30";

  const width = P ? FW - 0.84 : 8.08;
  const boardX = P ? 0 : -2.49;
  const top = P ? 4.16 : 2.30;
  const bottom = P ? -1.76 : -2.61;
  const sideX = P ? 0 : 4.14;
  const sideW = P ? width : 4.68;
  const sideTop = P ? -2.02 : top;
  const sideBottom = P ? -5.22 : bottom;
  const colW = (width - 0.56) / 3;
  const edges = Array.from({ length: 4 }, (_, k) => boardX + (k - 1.5) * colW);
  const centers = edges.slice(0, 3).map(x => x + colW / 2);
  const nameY = top - (P ? 1.37 : 1.00);
  const needY = top - (P ? 1.98 : 1.45);
  const countY = top - (P ? 2.61 : 1.94);
  const railY = top - (P ? 2.96 : 2.21);
  // phone: tighter rows so the 5th bar stays above the floor line
  const barY = k => railY - (P ? 0.34 : 0.25) - k * (P ? 0.47 : 0.41);
  const floorY = bottom + (P ? 0.39 : 0.28);
  const pos = (x, y) => [x, y, 0];
  const group = (...objects) => new M.VGroup(...objects);

  function box(w, h, x, y, fill, color = fill, opacity = 1, radius = 0.14, strokeWidth = 1.5) {
    const shape = new M.RoundedRectangle({ width: w, height: h, cornerRadius: radius, color, strokeWidth });
    shape.setFill(fill, opacity);
    return shape.moveTo(pos(x, y));
  }

  function line(x1, y1, x2, y2, color = edge, strokeWidth = 1.5) {
    return new M.Line({ start: pos(x1, y1), end: pos(x2, y2), color, strokeWidth });
  }

  function text(value, size, color, x, y, maxWidth, mono = false) {
    const label = T(value, size, color, mono, true);
    if (label.getWidth() > maxWidth) label.scale(maxWidth / label.getWidth());
    return label.moveTo(pos(x, y));
  }

  function circle(radius, x, y, color, opacity) {
    const shape = new M.Circle({ radius, color, strokeWidth: 0 });
    shape.setFill(color, opacity);
    return shape.moveTo(pos(x, y));
  }

  function token(x, y, color) {
    const r = P ? 0.17 : 0.13;
    return group(
      circle(r, x, y, color, 0.28),
      circle(r * 0.32, x, y + r * 0.31, color, 1),
      box(r, 0.62 * r, x, y - r * 0.29, color, color, 1, 0.045, 0)
    );
  }

  function shift(team, row) {
    const y = barY(row);
    const x = edges[team] + 0.055;
    const end = edges[team + 2] - 0.055;
    const color = team === 0 ? early : late;
    return group(
      box(end - x, P ? 0.39 : 0.31, (end + x) / 2, y, color, color, 0.22, 0.065),
      token(x + 0.24, y, color),
      text(team === 0 ? "Early" : "Late", 23, color, x + 0.87, y, 0.84)
    );
  }

  function board(title) {
    const titleY = top - (P ? 0.49 : 0.38);
    return group(
      box(width, top - bottom, boardX, (top + bottom) / 2, bluePanel, edge),
      text(title, 35, C.ink, boardX, titleY, width - 1.90),
      ...centers.map((x, k) => text(`Block ${k + 1}`, 26, muted, x, nameY, colW - 0.20)),
      ...edges.map(x => line(x, nameY + 0.19, x, floorY, edge)),
      line(edges[0], railY, edges[3], railY, edge),
      line(edges[0], floorY, edges[3], floorY, edge)
    );
  }

  function needLabels(values) {
    return values.map((value, k) => text(`Need ${value}`, 27, gold, centers[k], needY, colW - 0.20));
  }

  function coverage(k, working, need) {
    const color = working >= need ? C.green : red;
    return text(`${working} working`, 29, color, centers[k], countY, colW - 0.20);
  }

  function focus(k, color) {
    const h = needY - countY + (P ? 0.55 : 0.38);
    return box(colW - 0.14, h, centers[k], (needY + countY) / 2, C.bg, color, 0, 0.12, 2.3);
  }

  function shortLabel(k, row) {
    return text("Short by 1", 25, red, centers[k], barY(row), colW - 0.24);
  }

  const side = box(sideW, sideTop - sideBottom, sideX, (sideTop + sideBottom) / 2, bluePanel, edge);
  const sideTitleY = sideTop - (P ? 0.44 : 0.50);
  const sideRuleY = sideTop - (P ? 0.80 : 0.95);
  const sideRule = line(sideX - sideW / 2 + 0.29, sideRuleY, sideX + sideW / 2 - 0.29, sideRuleY);

  function message(title, lines) {
    const y = P ? sideRuleY - 0.46 : sideRuleY - 0.72;
    const gap = P ? 0.62 : 0.87;
    return group(
      text(title, 30, muted, sideX, sideTitleY, sideW - 0.54),
      ...lines.map(([value, color], i) => text(value, i === 0 ? 41 : 31,
        color, sideX, y - i * gap, sideW - 0.56))
    );
  }

  const live = new Set();
  const appear = (objects, runTime) => objects.map(object => {
    live.add(object);
    return new M.FadeIn(object, { runTime });
  });
  const remove = (objects, runTime) => objects.map(object => {
    live.delete(object);
    return new M.FadeOut(object, { runTime });
  });
  const fadeIn = (objects, time = 0.55) => play(...appear(objects, time));
  const fadeOut = (objects, time = 0.25) => play(...remove(objects, time));
  const pulse = (object, color) => new M.Indicate(object, { color, scaleFactor: 1, runTime: 0.65 });
  let note;
  let frames = [];

  async function present(title, lines, nextFrames = [], departing = [], arriving = []) {
    await fadeOut([...(note ? [note] : []), ...frames, ...departing]);
    note = message(title, lines);
    frames = nextFrames;
    await fadeIn([note, ...frames, ...arriving]);
  }

  const desk = board("Help desk");
  const deskNeed = needLabels([2, 4, 3]);
  const deskCounts = [coverage(0, 2, 2), coverage(1, 5, 4), coverage(2, 3, 3)];
  const deskBars = [shift(0, 0), shift(0, 1), shift(1, 2), shift(1, 3), shift(1, 4)];
  const shortEarly = [coverage(0, 1, 2), coverage(1, 4, 4)];
  const shortLate = [coverage(1, 4, 4), coverage(2, 2, 3)];
  const shortE = shortLabel(0, 1);
  const shortL = shortLabel(2, 4);
  const allFocus = color => centers.map((_, k) => focus(k, color));

  // 0: coverage 2, 5, 3 and the 27-coin receipt
  await until(S(0));
  note = message("Shift receipt", [["27 coins", gold], ["2 early · 3 late", muted]]);
  frames = allFocus(gold);
  await fadeIn([desk, ...deskNeed, ...deskCounts, ...deskBars, side, sideRule, note, ...frames], 0.80);

  // 1: can we pay less?
  await until(S(1));
  await present("Our question", [["Less than 27?", gold], ["coins", muted]]);

  // 2: to pay less, remove a worker
  await until(S(2));
  await present("To pay less", [["Remove a worker", red], ["Let us try", muted]]);

  // 3: remove one early worker
  await until(S(3));
  // (counts change together with the bar, so the screen never shows "2 working" with one bar)
  await present("Remove one early worker", [["Try 1 early", early]], [focus(0, red)],
    [deskBars[1], ...deskCounts.slice(0, 2)], shortEarly);

  // 4: 2 - 1 = 1
  await until(S(4));
  await present("Early workers left", [["2 − 1 = 1", early]], [focus(0, red)]);

  // 5: block 1 short by one
  await until(S(5));
  await present("Block 1 is short", [["1 working", red], ["Need 2", gold]], [focus(0, red)], [], [shortE]);

  // 6: put the worker back
  await until(S(6));
  await present("Put the worker back", [["2 early again", early], ["Cannot remove", red]], [focus(0, gold)],
    [...shortEarly, shortE], [deskBars[1], ...deskCounts.slice(0, 2)]);

  // 7: remove one late worker
  await until(S(7));
  await present("Remove one late worker", [["Try 2 late", late]], [focus(2, red)],
    [deskBars[4], ...deskCounts.slice(1)], shortLate);

  // 8: 3 - 1 = 2
  await until(S(8));
  await present("Late workers left", [["3 − 1 = 2", late]], [focus(2, red)]);

  // 9: block 3 short too
  await until(S(9));
  await present("Block 3 is short", [["2 working", red], ["Need 3", gold]], [focus(2, red)], [], [shortL]);

  // 10: put the late worker back
  await until(S(10));
  await present("Put the worker back", [["3 late again", late], ["Cannot remove", red]], [focus(2, gold)],
    [...shortLate, shortL], [deskBars[4], ...deskCounts.slice(1)]);

  // 11: something strong
  await until(S(11));
  await present("A strong fact", [["Every roster", C.ink], ["that works...", muted]],
    [focus(0, gold), focus(2, gold)]);

  // 12: at least two early
  await until(S(12));
  await present("Every roster that works", [["E ≥ 2", early], ["At least 2 early", muted]], [focus(0, early)]);
  await play(pulse(deskBars[0], early));

  // 13: at least three late
  await until(S(13));
  await present("Every roster that works", [["E ≥ 2", early], ["L ≥ 3", late]],
    [focus(0, early), focus(2, late)]);
  await play(pulse(deskBars[4], late));

  // 14: middle block 2 + 3 = 5
  await until(S(14));
  await present("Middle block", [["2 + 3 = 5", C.green], ["workers", muted]], [focus(1, gold)]);
  await play(pulse(deskCounts[1], gold));

  // 15: five is at least four
  await until(S(15));
  await present("Middle is covered", [["5 ≥ 4", C.green], ["Need 4", gold]], [focus(1, C.green)]);

  // 16: any other roster adds a paid shift
  await until(S(16));
  await present("Nothing more needed", [["Other rosters", late], ["+ at least 1 paid shift", gold]]);

  // 17: every extra shift costs
  await until(S(17));
  await present("Every extra shift costs", [["+6 or +5 coins", gold], ["Early 6 · Late 5", muted]]);

  // 18: cheapest roster
  await until(S(18));
  await present("Cheapest roster", [["27 coins", gold], ["E = 2 · L = 3", C.green]], allFocus(C.green));

  // 19: read again in real words
  await until(S(19));
  await play(pulse(note, gold));

  // 20: call 2 early and 3 late
  await until(S(20));
  await present("Help desk answer", [["Call 2 early", early], ["Call 3 late", late]]);
  await play(...deskBars.map((bar, k) => pulse(bar, k < 2 ? early : late)));

  // 21: covers every block, lowest cost
  await until(S(21));
  await present("Covers every block", [["27 coins", gold], ["Lowest possible", C.green]], allFocus(C.green));

  // 22: the method
  await until(S(22));
  await present("The method", [["1. End blocks first", muted], ["2. Check the overlap", muted]]);

  // 23: end blocks first
  await until(S(23));
  await present("The method", [["1. End blocks first", gold], ["2. Check the overlap", muted]],
    [focus(0, early), focus(2, late)]);

  // 24: check the middle
  await until(S(24));
  await present("The method", [["1. End blocks first", C.green], ["2. Check the overlap", gold]],
    [focus(1, gold)]);

  // 25: middle already covered
  await until(S(25));
  await present("Middle already covered", [["5 ≥ 4", C.green], ["Finished", C.green]], [focus(1, C.green)]);

  // 26: remember
  await until(S(26));
  await present("Remember", [["1. End blocks first", gold], ["2. Check the overlap", gold]],
    [focus(0, gold), focus(2, gold), focus(1, C.green)]);

  // 27: what if the middle is not covered?
  await until(S(27));
  await present("Middle not covered?", [["Next: a second case", gold]], [focus(1, red)]);

  const endFade = 0.45;
  await until(Math.max(S(27), E(27) - endFade));
  await fadeOut([...live], endFade);
}
