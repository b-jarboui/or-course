// STEP 03
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;

  const early = "#60a5fa", late = "#fb923c", gold = C.amber, warn = "#fda4af";
  const panel = "#10182d", edge = "#344263";
  const pt = (x, y) => [x, y, 0];
  const group = (...items) => new M.VGroup(...items);
  const time = duration => ({ duration, runTime: duration });
  const enter = (m, t) => new M.FadeIn(m, { ...time(t), shift: pt(0, -0.08) });
  const exit = (m, t) => new M.FadeOut(m, time(t));
  const morph = (a, b, t) => new M.Transform(a, b, time(t));
  const pulse = (m, color, t, scaleFactor = 1.04) =>
    new M.Indicate(m, { color, scaleFactor, ...time(t) });

  let speed = 1;
  async function beat(i) {
    await until(S(i));
    speed = Math.min(1, Math.max(0.05, E(i) - S(i) - 0.16) / 1.85);
  }
  const t = duration => duration * speed;
  const reveal = (...items) => play(...items.map(m => enter(m, t(0.58))));
  const remove = (...items) => play(...items.map(m => exit(m, t(0.34))));

  function box(w, h, x, y, stroke, fill, opacity, strokeWidth = 1.5, cornerRadius = 0.17) {
    const m = new M.RoundedRectangle({ width: w, height: h, color: stroke, strokeWidth, cornerRadius });
    m.setFill(fill, opacity);
    m.moveTo(pt(x, y));
    return m;
  }

  function fit(m, w, h) {
    const scale = Math.min(1, w / m.getWidth(), h / m.getHeight());
    if (scale < 1) m.scale(scale);
    return m;
  }

  function label(s, size, color, x, y, w, h = 0.55) {
    return fit(T(s, size, color, false, true), w, h).moveTo(pt(x, y));
  }

  let eqGlyphs = [];
  function equation(parts, x, y, width, maxH = 0.98) {
    const glyphs = parts.map(([s, color]) => T(s, 54, color, true, true));
    const gap = 0.1;
    const raw = glyphs.reduce((sum, m) => sum + m.getWidth(), gap * (glyphs.length - 1));
    const scale = Math.min(1, width / raw, maxH / Math.max(...glyphs.map(m => m.getHeight())));
    let left = x - (raw * scale) / 2;
    glyphs.forEach(m => {
      if (scale < 1) m.scale(scale);
      m.moveTo(pt(left + m.getWidth() / 2, y));
      left += m.getWidth() + gap * scale;
    });
    eqGlyphs = glyphs;
    return group(...glyphs);
  }

  function checkMark(x, y, s, color) {
    return group(
      new M.Line({ start: pt(x - 0.24 * s, y + 0.02 * s), end: pt(x - 0.07 * s, y - 0.17 * s), color, strokeWidth: 6 }),
      new M.Line({ start: pt(x - 0.07 * s, y - 0.17 * s), end: pt(x + 0.27 * s, y + 0.22 * s), color, strokeWidth: 6 })
    );
  }

  const formulaX = P ? 0 : 3.38, formulaY = P ? -2.80 : -0.40;
  const formulaW = P ? FW - 0.72 : 5.77, formulaH = P ? 2.9 : 3.32;
  let formula, formulaEq = [];
  async function explain(heading, parts, note, accent = gold, animations = [], extras = []) {
    if (formula) await remove(formula);
    const eq = equation(parts, formulaX, formulaY, formulaW - 0.55);
    formulaEq = eqGlyphs;
    formula = group(
      box(formulaW, formulaH, formulaX, formulaY, accent, panel, 0.97, 2),
      label(heading, 29, C.ink, formulaX, formulaY + 0.88, formulaW - 0.55),
      eq,
      label(note, 27, accent, formulaX, formulaY - 0.88, formulaW - 0.55),
      ...extras
    );
    await play(enter(formula, t(0.57)), ...animations);
  }

  const centerY = P ? 1.53 : -0.36;
  const cardH = P ? 5.82 : 4.68;
  const blockW = (FW - (P ? 0.65 : 1.34)) / 3;
  const focusX = P ? 0 : -3.44, focusW = P ? FW - 0.65 : 6.26;
  const headingY = centerY + cardH / 2 - (P ? 0.58 : 0.46);
  const pitch = P ? 0.82 : 0.62;
  const rows = Array.from({ length: 5 }, (_, j) => centerY + (j - 2) * pitch - 0.21);
  const colors = [early, early, late, late, late];
  const names = ["Early", "Early", "Late", "Late", "Late"];
  const barH = P ? 0.54 : 0.42;
  const bar = (left, right, y, color) =>
    box(right - left, barH, (left + right) / 2, y, color, color, 0.79, 0, 0.12);

  // The full timeline, with the middle block framed in gold.
  const outer = group(
    ...[-1, 1].flatMap(k => [
      box(blockW - 0.06, cardH, k * blockW, centerY, edge, panel, 0.9),
      label(k < 0 ? "Block 1" : "Block 3", 31, C.muted, k * blockW, headingY, blockW - 0.28)
    ]),
    ...rows.flatMap((y, j) => j < 2
      ? [
          bar(-1.5 * blockW + 0.12, -0.5 * blockW + 0.07, y, early),
          label("Early", 26, C.bg, -blockW, y, blockW - 0.3, barH)
        ]
      : [bar(0.5 * blockW - 0.07, 1.5 * blockW - 0.12, y, late)])
  );
  const frame = box(blockW - 0.06, cardH, 0, centerY, gold, gold, 0.075, 2.8);
  const header = label("Block 2", 32, gold, 0, headingY, blockW - 0.28);
  const bars = rows.map((y, j) => bar(-blockW / 2, blockW / 2, y, colors[j]));
  const startLabels = rows.slice(2).map(y => label("Late", 26, C.bg, 0, y, blockW - 0.3, barH));
  const tokenX = focusX - (P ? 1.12 : 0.99);
  const markerX = focusX + (P ? 1.91 : 1.62);
  const focusBarW = P ? 2.94 : 2.55;
  const focusLabels = rows.map((y, j) => label(names[j], 28, C.bg, tokenX, y, focusBarW - 0.4, barH));

  // 0: look inside the gold box
  await beat(0);
  await reveal(outer, frame, header, ...bars, ...startLabels);
  await play(pulse(header, gold, t(0.8), 1.12));

  // 1: why start here - zoom into the middle block
  await beat(1);
  await play(
    exit(outer, t(0.82)),
    ...startLabels.map(m => exit(m, t(0.3))),
    morph(frame, box(focusW, cardH, focusX, centerY, gold, panel, 0.94, 2.8), t(0.82)),
    morph(header, label("Block 2", 32, gold, focusX, headingY, focusW - 0.4), t(0.82)),
    ...bars.map((m, j) => morph(m, bar(tokenX - focusBarW / 2, tokenX + focusBarW / 2, rows[j], colors[j]), t(0.82)))
  );
  await play(...focusLabels.map(m => enter(m, t(0.35))));

  const tokenW = P ? 2.38 : 2.10;
  const tokenH = P ? 0.61 : 0.45;
  const needY = (rows[3] + rows[4]) / 2;
  const dashLeft = tokenX - focusBarW / 2 - 0.08;
  const dashRight = tokenX + focusBarW / 2 + 0.08;
  const needLine = group(...Array.from({ length: 14 }, (_, i) => {
    const step = (dashRight - dashLeft) / 14;
    const x = dashLeft + step * i;
    return new M.Line({ start: pt(x, needY), end: pt(x + step * 0.58, needY), color: gold, strokeWidth: 2.5 });
  }));
  const needLabel = fit(pill("Need 4", gold, 25), P ? 1.94 : 1.72, 0.54).moveTo(pt(markerX, needY));

  function person(x, y, color) {
    const head = new M.Circle({ radius: 0.069, color, strokeWidth: 0 });
    head.setFill(color, 1);
    head.moveTo(pt(x, y + 0.090));
    return group(head, box(0.24, 0.13, x, y - 0.045, color, color, 1, 0, 0.06));
  }

  const tokenShell = (j, color, opacity) =>
    box(tokenW, tokenH, tokenX, rows[j], color, color, opacity, 1.7, 0.14);
  const worker = (j, color) => group(
    person(tokenX - tokenW * 0.32, rows[j], color),
    label(names[j], 27, color, tokenX + 0.14, rows[j], tokenW - 0.62, tokenH)
  );
  const people = colors.map((color, j) => worker(j, color));
  const countWorkers = indices => new M.LaggedStart(indices.map(j =>
    morph(bars[j], tokenShell(j, colors[j], 0.14), t(0.55))
  ), { lagRatio: 0.2, ...time(t(0.7)) });
  const plus = ["+", C.ink], equals = ["=", C.ink], minimum = ["4", gold];
  const total = [["2", early], plus, ["3", late], equals, ["5", C.green]];
  const sum = [["E", early], plus, ["L", late]];
  const rule = [...sum, ["≥", gold], minimum];
  const pulseAll = d => new M.LaggedStart(people.map((m, j) => pulse(m, colors[j], t(0.5))),
    { lagRatio: 0.2, ...time(t(d)) });

  // 2: the need is four
  await beat(2);
  await explain("Required coverage", [["≥ 4", gold]], "At least four workers", gold,
    [enter(needLine, t(0.58)), enter(needLabel, t(0.58))]);

  // 3: count colour by colour
  await beat(3);
  await play(pulse(frame, gold, t(0.9), 1.02));

  // 4: blue bars
  await beat(4);
  await remove(...focusLabels.slice(0, 2));
  await explain("Early workers", [["2", early]], "Working in this block", early, [countWorkers([0, 1])]);
  await play(...people.slice(0, 2).map(m => enter(m, t(0.42))));

  // 5: started earlier, still on duty
  await beat(5);
  await explain("Early workers", [["2", early]], "Started in block 1, still on duty", early,
    people.slice(0, 2).map(m => pulse(m, early, t(0.8))));

  // 6: orange bars
  await beat(6);
  await remove(...focusLabels.slice(2));
  await explain("Late workers", [["3", late]], "Working in this block", late, [countWorkers([2, 3, 4])]);
  await play(...people.slice(2).map(m => enter(m, t(0.42))));

  // 7: just started
  await beat(7);
  await explain("Late workers", [["3", late]], "Just started", late,
    people.slice(2).map(m => pulse(m, late, t(0.8))));

  // 8: two early plus three late
  await beat(8);
  await explain("Total coverage", [["2", early], plus, ["3", late], equals, ["?", C.ink]],
    "Two early plus three late", gold);

  // 9: two plus three equals five
  await beat(9);
  await explain("Total coverage", total, "Coverage of block 2 is five", C.green, [pulseAll(1.0)]);

  // 10: is five enough?
  await beat(10);
  await explain("Is it enough?", [["5", C.green], ["≥", gold], minimum], "Yes: five is more than four", C.green,
    [pulse(needLabel, gold, t(0.66))]);

  // 11: five minus four
  await beat(11);
  await explain("Coverage − requirement", [["5", C.green], ["−", C.ink], minimum, equals, ["1", C.green]],
    "One extra worker", C.green);

  const extraOutline = box(tokenW + 0.12, tokenH + 0.07, tokenX, rows[4], C.green, C.green, 0, 2.4);
  const extra = fit(pill("Extra", C.green, 24), 1.58, 0.48).moveTo(pt(markerX, rows[4] + 0.25));

  // 12: one more than needed
  await beat(12);
  await reveal(extraOutline, extra);

  // 13: careful, a common mistake
  await beat(13);
  await remove(extraOutline, extra);
  await explain("A common mistake", [["Careful!", warn]], "Let us look at it", warn);

  // 14: what if we count only the starters?
  await beat(14);
  await explain("What if we count…", [["Starts only?", C.ink]], "Only workers who start in block 2", gold);

  // 15: dim the blue tokens
  await beat(15);
  await explain("Starts only", [["3", late]], "Only the orange workers", late,
    bars.slice(0, 2).map((m, j) => morph(m, tokenShell(j, edge, 0.025), t(0.57)))
      .concat(people.slice(0, 2).map((m, j) => morph(m, worker(j, "#526882"), t(0.57)))));

  const shortPill = fit(pill("Short", warn, 24), 1.58, 0.48)
    .moveTo(pt(markerX, needY - pitch / 2 - 0.25));

  // 16: three is less than four
  await beat(16);
  await explain("Mistaken count", [["3", late], ["<", C.ink], minimum], "Looks short", warn,
    [enter(shortPill, t(0.57))]);

  // 17: that is wrong - restore the early workers
  await beat(17);
  await explain("Still on duty", [["2", early]], "The early workers count too", early,
    [exit(shortPill, t(0.4))]
      .concat(bars.slice(0, 2).map((m, j) => morph(m, tokenShell(j, early, 0.14), t(0.57))))
      .concat(people.slice(0, 2).map((m, j) => morph(m, worker(j, early), t(0.57)))));

  // Beside the stack (right column), well inside the gold box.
  const working = fit(pill("5 working", C.green, 26), P ? 1.94 : 1.72, 0.54)
    .moveTo(pt(markerX, (rows[0] + rows[1]) / 2));

  // 18: the important idea
  await beat(18);
  await explain("Correct coverage", total, "Everyone on duty", C.green, [enter(working, t(0.57))]);

  // 19: count everyone working
  await beat(19);
  await explain("The key idea", [["Count everyone", C.green]], "working in the block, not only who starts there",
    C.green);

  // 20: an earlier starter still counts
  await beat(20);
  await play(...people.slice(0, 2).map(m => pulse(m, early, t(0.9), 1.08)));

  // 21: a rule for any roster
  await beat(21);
  await explain("A rule for any roster", [["E", early], ["and", C.muted], ["L", late]],
    "E early workers, L late workers", gold);

  // 22: everyone is present in the middle
  await beat(22);
  await play(pulseAll(1.2));

  // 23: E plus L
  await beat(23);
  await explain("Middle-block coverage", sum, "Early workers + late workers");

  // 24: must be at least four
  await beat(24);
  await explain("Middle-block rule", rule, "At least four workers", gold, [pulse(needLabel, gold, t(0.66))]);

  // 25: we write it
  await beat(25);
  await play(new M.LaggedStart(formulaEq.map(m => pulse(m, gold, t(0.5), 1.1)),
    { lagRatio: 0.2, ...time(t(1.0)) }));

  // 26: the symbol
  await beat(26);
  await explain("Middle-block rule", rule, "Exactly four is enough, more is allowed");
  await play(pulse(formulaEq[3], gold, t(0.85), 1.5));

  // 27: a constraint
  await beat(27);
  await explain("Constraint", rule, "At least four workers");

  // 28: every roster must follow it
  await beat(28);
  await explain("Constraint", rule, "Every roster we accept must follow it", C.green);

  // 29: your turn - a new roster
  await beat(29);
  await explain("A new roster", [["E = 3", early], [",", C.ink], ["L = 2", late]], "Three early, two late", gold);

  // 30: does it pass?
  await beat(30);
  await explain("Middle block", [["3", early], plus, ["2", late], ["≥", gold], minimum, ["?", C.ink]],
    "How many work here? Does it pass?", gold);

  // 31: pause - YOUR TURN card with a countdown ring
  await beat(31);
  const card = group(
    box(formulaW, formulaH, formulaX, formulaY, gold, panel, 0.98, 2.4),
    label("YOUR TURN", 34, gold, formulaX, formulaY + formulaH / 2 - 0.5, 2.6, 0.55),
    equation([["E = 3", early], [",", C.ink], ["L = 2", late]], formulaX, formulaY + 0.14, formulaW - 1.3, 0.8),
    equation([["E", early], plus, ["L", late], ["≥", gold], minimum, ["?", C.ink]],
      formulaX, formulaY - 0.8, formulaW - 1.3, 0.8)
  );
  const ringX = formulaX + formulaW / 2 - 0.6, ringY = formulaY + formulaH / 2 - 0.55;
  const dotCount = 12;
  const dots = Array.from({ length: dotCount }, (_, k) => {
    const a = Math.PI / 2 - (2 * Math.PI * k) / dotCount;
    const d = new M.Circle({ radius: 0.05, color: gold, strokeWidth: 0 });
    d.setFill(gold, 1);
    d.moveTo(pt(ringX + 0.3 * Math.cos(a), ringY + 0.3 * Math.sin(a)));
    return d;
  });
  await remove(formula);
  formula = card;
  await play(enter(card, 0.5), ...dots.map(d => enter(d, 0.5)));
  const pauseLen = Math.max(1.2, E(31) - S(31));
  for (let k = 0; k < dotCount; k++) {
    await until(S(31) + 0.8 + (k * (pauseLen - 1.1)) / dotCount);
    await play(exit(dots[k], 0.22));
  }

  // 32: check together
  await beat(32);
  await explain("Let us check", [["E = 3", early], [",", C.ink], ["L = 2", late]], "Three early, two late", C.green);

  // 33: three plus two
  await beat(33);
  await explain("Middle coverage", [["3", early], plus, ["2", late], equals, ["5", C.green]],
    "Five is more than four", C.green);

  // 34: it passes
  await beat(34);
  const checkX = formulaX + Math.min(formulaW / 2 - 0.6, 1.8);
  await explain("It passes", [["5", C.green], ["≥", gold], minimum], "Passes, with one extra worker", C.green,
    [], [checkMark(checkX, formulaY, 1.4, C.green)]);

  // 35: recap
  await beat(35);
  await explain("Remember", rule, "Count both groups in the middle", gold, [pulseAll(1.0)]);

  // 36: next, the end blocks
  await beat(36);
  await explain("Next", [["Block 1", C.muted], ["&", C.ink], ["Block 3", C.muted]], "The two end blocks of the day",
    C.muted);

  const endFade = 0.14;
  await until(Math.max(S(36), E(36) - endFade));
  await play(...[frame, header, ...bars, ...people, needLine, needLabel, working, formula]
    .map(m => exit(m, endFade)));
}
