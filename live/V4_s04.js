// STEP 04
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;

  const early = "#60a5fa", late = "#fb923c", gold = C.amber, red = "#f87171";
  const panel = "#10182d", edge = "#344263";
  const pt = (x, y) => [x, y, 0];
  const group = (...items) => new M.VGroup(...items);
  const time = duration => ({ duration, runTime: duration });
  const enter = (m, t) => new M.FadeIn(m, { ...time(t), shift: pt(0, -0.08) });
  const exit = (m, t) => new M.FadeOut(m, time(t));
  const morph = (a, b, t) => new M.Transform(a, b, time(t));
  const pulse = (m, color, t) =>
    new M.Indicate(m, { color, scaleFactor: 1.05, ...time(t) });

  let speed = 1;
  async function beat(i) {
    await until(S(i));
    speed = Math.min(1, Math.max(0.05, E(i) - S(i) - 0.16) / 1.85);
  }
  const t = duration => duration * speed;
  const reveal = (...items) => play(...items.map(m => enter(m, t(0.58))));
  const remove = (...items) => play(...items.map(m => exit(m, t(0.34))));
  const cascade = (items, duration = 0.87) =>
    new M.LaggedStart(items.map(m => enter(m, t(0.48))), {
      lagRatio: 0.22, ...time(t(duration))
    });
  const pulses = (items, color, duration = 1.0) =>
    new M.LaggedStart(items.map(m => pulse(m, color, t(0.5))), {
      lagRatio: 0.45, ...time(t(duration))
    });

  function box(w, h, x, y, stroke, fill, opacity, strokeWidth = 1.5, cornerRadius = 0.17) {
    const m = new M.RoundedRectangle({ width: w, height: h, color: stroke, strokeWidth, cornerRadius });
    m.setFill(fill, opacity);
    m.moveTo(pt(x, y));
    return m;
  }

  function line(x1, y1, x2, y2, color, strokeWidth) {
    return new M.Line({ start: pt(x1, y1), end: pt(x2, y2), color, strokeWidth });
  }

  function fit(m, w, h) {
    const scale = Math.min(1, w / m.getWidth(), h / m.getHeight());
    if (scale < 1) m.scale(scale);
    return m;
  }

  function label(s, size, color, x, y, w, h = 0.55, mono = false) {
    return fit(T(s, size, color, mono, true), w, h).moveTo(pt(x, y));
  }

  function equation(parts, x, y, width, height, size) {
    const glyphs = parts.map(([s, color]) => T(s, size, color, true, true));
    const gap = size >= 50 ? 0.1 : 0.055;
    const raw = glyphs.reduce((sum, m) => sum + m.getWidth(), gap * (glyphs.length - 1));
    const scale = Math.min(1, width / raw, height / Math.max(...glyphs.map(m => m.getHeight())));
    let left = x - (raw * scale) / 2;
    glyphs.forEach(m => {
      if (scale < 1) m.scale(scale);
      m.moveTo(pt(left + m.getWidth() / 2, y));
      left += m.getWidth() + gap * scale;
    });
    return group(...glyphs);
  }

  function person(x, y, color, scale) {
    const head = new M.Circle({ radius: 0.069 * scale, color, strokeWidth: 0 });
    head.setFill(color, 1);
    head.moveTo(pt(x, y + 0.09 * scale));
    return group(head, box(0.24 * scale, 0.13 * scale, x, y - 0.045 * scale,
      color, color, 1, 0, 0.06 * scale));
  }

  const formulaX = P ? 0 : 4.0, formulaY = P ? -2.80 : -0.4;
  const formulaW = P ? FW - 0.72 : 4.8, formulaH = P ? 2.9 : 3.32;
  let formula, formulaEq;
  async function explain(heading, parts, note, accent = gold, animations = []) {
    if (formula) await remove(formula);
    formulaEq = equation(parts, formulaX, formulaY, formulaW - 0.48, 0.98, 54);
    formula = group(
      box(formulaW, formulaH, formulaX, formulaY, accent, panel, 0.97, 2),
      label(heading, 29, C.ink, formulaX, formulaY + 0.88, formulaW - 0.48),
      formulaEq,
      label(note, 27, accent, formulaX, formulaY - 0.88, formulaW - 0.48)
    );
    await play(enter(formula, t(0.57)), ...animations);
  }

  // Timeline of the three blocks, one continuous shift bar per worker.
  const timelineX = P ? 0 : -2.64, timelineY = P ? 1.53 : -0.36;
  const blockW = P ? (FW - 0.65) / 3 : 2.56;
  const cardH = P ? 5.82 : 4.68, barH = P ? 0.54 : 0.42;
  const centers = [-1, 0, 1].map(k => timelineX + k * blockW);
  const limits = [-1.5, -0.5, 0.5, 1.5].map(k => timelineX + k * blockW);
  const headingY = timelineY + cardH / 2 - (P ? 0.58 : 0.46);
  const pitch = P ? 0.82 : 0.62;
  const rows = Array.from({ length: 5 }, (_, j) => timelineY + (j - 2) * pitch - 0.21);
  const makePanels = () => group(...centers.map(x =>
    box(blockW - 0.06, cardH, x, timelineY, edge, panel, 0.9)));
  const makeHeaders = () => centers.map((x, k) =>
    label(`Block ${k + 1}`, 31, C.ink, x, headingY, blockW - 0.28));
  const makeBars = earlyCount => rows.map((y, j) => {
    const start = j < earlyCount ? 0 : 1;
    const color = j < earlyCount ? early : late;
    const left = limits[start] + 0.10, right = limits[start + 2] - 0.10;
    return group(
      box(right - left, barH, (left + right) / 2, y, color, color, 0.22, 1.5, 0.12),
      label(j < earlyCount ? "Early" : "Late", 25, color, centers[start], y, blockW - 0.42, barH)
    );
  });
  const selection = k => box(blockW - 0.06, cardH, centers[k], timelineY, gold, gold, 0.07, 2.8);

  const panels = makePanels(), headers = makeHeaders(), timelineBars = makeBars(2);
  const frame = selection(1);

  function illuminatedWorker(k, j, color, name) {
    const x = centers[k], y = rows[j];
    return group(
      box(blockW - 0.12, barH + 0.10, x, y, color, color, 0.12, 0),
      box(blockW - 0.24, barH, x, y, color, color, 0.98, 1, 0.12),
      person(x - 0.58, y, C.bg, 0.94),
      label(name, 26, C.bg, x + 0.17, y, blockW - 1.06, barH)
    );
  }

  const earlyHighlights = [0, 1].map(j => illuminatedWorker(0, j, early, "Early"));
  const lateHighlights = [2, 3, 4].map(j => illuminatedWorker(2, j, late, "Late"));
  const tagY = timelineY - cardH / 2 + 0.36;
  const tag = (k, text, color) => fit(pill(text, color, 25), blockW - 0.3, 0.49)
    .moveTo(pt(centers[k], tagY));
  const needTag = (k, count) => tag(k, `Need ${count}`, gold);
  const firstNeed = needTag(0, 2), lastNeed = needTag(2, 3);
  const endX = limits[2] - 0.10;
  const endMarks = group(...rows.slice(0, 2).map(y =>
    line(endX, y - barH * 0.65, endX, y + barH * 0.65, early, 4)));
  const plus = ["+", C.ink], equals = ["=", C.ink], minimum = ["≥", gold];
  const firstPartial = [["2", early], plus, ["0", late]];
  const firstCount = [["2", early], plus, ["0", late], equals, ["2", C.green]];
  const lastPartial = [["0", early], plus, ["3", late]];
  const lastCount = [["0", early], plus, ["3", late], equals, ["3", C.green]];
  const rules = [
    [["E", early], minimum, ["2", gold]],
    [["E", early], plus, ["L", late], minimum, ["4", gold]],
    [["L", late], minimum, ["3", gold]]
  ];

  // ---- Block 1 ----
  await beat(0);
  await reveal(panels, frame, ...headers, ...timelineBars);

  await beat(1);
  await play(morph(frame, selection(0), t(0.96)));

  await beat(2);
  await explain("Early workers", [["2", early]], "On duty in block 1", early, [cascade(earlyHighlights)]);

  await beat(3);
  await explain("Late workers", [["0", late]], "Their shifts start in block 2", late,
    timelineBars.slice(2).map(b => pulse(b, late, t(0.65))));

  await beat(4);
  await explain("Block 1 coverage", firstPartial, "2 early + 0 late", gold);

  await beat(5);
  await explain("Block 1 coverage", firstCount, "Two workers", C.green);

  await beat(6);
  await explain("Block 1 coverage", [["2", C.green], equals, ["2", gold]], "Need 2: exactly enough",
    C.green, [enter(firstNeed, t(0.57))]);

  await beat(7);
  await explain("First-block coverage", [["E", early]], "Early workers only", early,
    earlyHighlights.map(m => pulse(m, early, t(0.65))));

  await beat(8);
  await explain("First-block constraint", rules[0], "At least two early workers", gold,
    [pulse(firstNeed, gold, t(0.68))]);

  await beat(9);
  await play(pulse(formulaEq, gold, t(0.8)));

  // ---- Block 3 ----
  await beat(10);
  await remove(...earlyHighlights, firstNeed, formula);
  formula = undefined;
  await play(morph(frame, selection(2), t(0.97)));

  await beat(11);
  await explain("Early workers", [["0", early]], "Their shifts have finished", early, [enter(endMarks, t(0.58))]);

  await beat(12);
  await remove(endMarks);
  await explain("Late workers", [["3", late]], "On duty in block 3", late, [cascade(lateHighlights)]);

  await beat(13);
  await explain("Block 3 coverage", lastPartial, "0 early + 3 late", gold);

  await beat(14);
  await explain("Block 3 coverage", lastCount, "Three workers", C.green);

  await beat(15);
  await explain("Block 3 coverage", [["3", C.green], equals, ["3", gold]], "Need 3: exactly enough",
    C.green, [enter(lastNeed, t(0.57))]);

  await beat(16);
  await explain("Last-block coverage", [["L", late]], "Late workers only", late,
    lateHighlights.map(m => pulse(m, late, t(0.65))));

  await beat(17);
  await explain("Last-block constraint", rules[2], "At least three late workers", gold,
    [pulse(lastNeed, gold, t(0.68))]);

  await beat(18);
  await play(pulse(formulaEq, gold, t(0.8)));

  // ---- Overview of the three blocks ----
  const cardPitch = P ? (FW - 0.53) / 3 : 4.30;
  const summaryW = cardPitch - (P ? 0.12 : 0.20);
  const summaryH = P ? 8.75 : 4.65, summaryY = P ? 0.04 : -0.34;
  const titleY = P ? 3.66 : 1.66, workingY = P ? 2.80 : 1.20;
  const base = P ? -1.88 : -1.14, slotPitch = P ? 0.83 : 0.48;
  const tokenW = P ? 1.37 : 1.68, tokenH = P ? 0.51 : 0.37;
  const tokenOffset = P ? -0.42 : -0.82, markerOffset = P ? 0.72 : 0.96;
  const stackColors = [[early, early], [early, early, late, late, late], [late, late, late]];
  const needs = [2, 4, 3];
  const card = (x, color = edge, width = 1.6) =>
    box(summaryW, summaryH, x, summaryY, color, panel, 0.96, width);

  const buildOverview = done => stackColors.map((colors, k) => {
    const x = (k - 1) * cardPitch, tokenX = x + tokenOffset;
    const markerX = x + markerOffset, needY = base + (needs[k] - 0.5) * slotPitch;
    const tokenLeft = tokenX - tokenW / 2 - 0.04, dashStep = (tokenW + 0.08) / 9;
    const needText = P
      ? group(
          label("Need", 24, gold, markerX, needY + 0.20, 0.74, 0.30),
          label(String(needs[k]), 32, gold, markerX, needY - 0.20, 0.60, 0.36, true)
        )
      : label(`Need ${needs[k]}`, 25, gold, markerX, needY, 1.37, 0.40, true);
    const dashes = Array.from({ length: 9 }, (_, j) => {
      const left = tokenLeft + dashStep * j;
      return line(left, needY, left + dashStep * 0.62, needY, gold, 2.3);
    });

    return {
      x,
      card: done ? card(x, C.green, 1.9) : card(x),
      header: label(`Block ${k + 1}`, 34, C.ink, x, titleY, summaryW - 0.25),
      stack: group(...colors.map((color, j) => {
        const y = base + j * slotPitch;
        return group(
          box(tokenW, tokenH, tokenX, y, color, color, 0.14, 1.5, 0.12),
          person(tokenX - tokenW * 0.33, y, color, P ? 0.72 : 0.83),
          label(color === early ? "Early" : "Late", P ? 24 : 23, color,
            tokenX + tokenW * 0.12, y, tokenW * 0.69, tokenH)
        );
      })),
      working: label(`Working ${colors.length}`, P ? 27 : 32, C.ink, x, workingY, summaryW - 0.28),
      marker: group(...dashes, needText),
      rule: equation(rules[k], x, P ? -2.78 : -1.73, summaryW - 0.26, P ? 0.61 : 0.49, 33),
      pass: fit(pill("✓ Pass", C.green, 25), summaryW - 0.32, 0.53).moveTo(pt(x, P ? -3.64 : -2.30))
    };
  });
  const overview = buildOverview(false);
  const parts = item => [item.card, item.header, item.stack, item.working, item.marker, item.rule, item.pass];

  await beat(19);
  await remove(panels, frame, ...headers, ...timelineBars, ...lateHighlights, lastNeed, formula);
  formula = undefined;
  await play(
    ...overview.flatMap(item => [enter(item.card, t(0.58)), enter(item.header, t(0.58))]),
    cascade(overview.map(item => item.stack), 1.04)
  );

  await beat(20);
  await play(cascade(overview.map(item => item.working)));

  await beat(21);
  await play(cascade(overview.map(item => item.marker), 1.0));

  await beat(22);
  await play(pulses(overview.flatMap(item => [item.working, item.marker]), gold, 1.6));

  // Outline-only rings (no fill), drawn on top: the cards stay dark and readable.
  const ring = (x, color, width) => box(summaryW, summaryH, x, summaryY, color, panel, 0, width);
  const okRings = overview.map(item => ring(item.x, C.green, 2.6));

  await beat(23);
  await play(
    ...okRings.map(m => enter(m, t(0.7))),
    cascade(overview.map(item => item.pass))
  );

  await beat(24);
  await play(cascade(overview.map(item => item.rule), 1.0));

  await beat(25);
  await play(pulses(overview.map(item => item.rule), gold, 1.6));

  const extraY = base + 4 * slotPitch;
  const extraOutline = box(tokenW + 0.10, tokenH + 0.06, tokenOffset, extraY, gold, gold, 0, 2.3, 0.13);
  const extra = label("Extra", P ? 19 : 24, gold, markerOffset, extraY + (P ? 0.10 : 0),
    P ? 0.65 : 1.36, 0.32);

  await beat(26);
  const goldRing = ring(0, gold, 3.0);
  await play(exit(okRings[1], t(0.3)), enter(goldRing, t(0.65)));

  await beat(27);
  await play(enter(extraOutline, t(0.58)), enter(extra, t(0.58)));
  await play(pulse(overview[0].marker, gold, t(0.64)), pulse(overview[2].marker, gold, t(0.64)));

  // ---- Test roster: E = 1, L = 4 ----
  const panels2 = makePanels(), headers2 = makeHeaders(), testBars = makeBars(1);
  const frame2 = selection(1);
  const testNeed = needTag(0, 2);
  const testHighlight = illuminatedWorker(0, 0, early, "Early");
  const midOk = tag(1, "Need 4 ✓", C.green);

  await beat(28);
  await remove(...overview.flatMap(parts), okRings[0], okRings[2], goldRing, extraOutline, extra);
  await play(...[panels2, frame2, ...headers2, ...testBars].map(m => enter(m, t(0.55))));
  await explain("Test roster", [["E = 1", early], [",", C.ink], ["L = 4", late]], "1 early, 4 late", gold);

  await beat(29);
  await explain("Block 1", [["?", gold]], "Count the bars", gold,
    [morph(frame2, selection(0), t(0.8)), enter(testNeed, t(0.57))]);

  // YOUR TURN card with a countdown ring of dots.
  const turnH = P ? formulaH : 4.2;
  const textX = P ? formulaX - 1.2 : formulaX, textW = P ? 4.4 : formulaW - 0.5;
  const ringX = P ? formulaX + 2.45 : formulaX, ringY = P ? formulaY - 0.05 : formulaY - 1.42;
  const ringR = P ? 0.62 : 0.4, dotR = P ? 0.075 : 0.06;
  const turnParts = [
    box(formulaW, turnH, formulaX, formulaY, gold, panel, 0.97, 2.4),
    fit(pill("YOUR TURN", gold, 30), textW, 0.6).moveTo(pt(textX, formulaY + (P ? 0.95 : 1.6))),
    equation([["E = 1", early], [",", C.ink], ["L = 4", late]], textX,
      formulaY + (P ? 0.2 : 0.8), textW, 0.62, 48),
    label("Block 1: need 2", 40, gold, textX, formulaY + (P ? -0.65 : 0.02), textW, 0.6)
  ];
  if (!P) turnParts.push(label("Does it pass?", 30, C.ink, formulaX, formulaY - 0.62, textW, 0.45));
  const dots = Array.from({ length: 12 }, (_, k) => {
    const a = Math.PI / 2 - (k * 2 * Math.PI) / 12;
    const d = new M.Circle({ radius: dotR, color: gold, strokeWidth: 0 });
    d.setFill(gold, 1);
    d.moveTo(pt(ringX + ringR * Math.cos(a), ringY + ringR * Math.sin(a)));
    return d;
  });

  await until(S(30));
  await play(exit(formula, 0.4), ...[...turnParts, ...dots].map(m => enter(m, 0.5)));
  formula = undefined;
  const span = Math.max(1, E(30) - S(30) - 1.1);
  await play(new M.LaggedStart(dots.map(d => exit(d, span / 12)), { lagRatio: 1, ...time(span) }));

  await beat(31);
  await remove(...turnParts);
  await explain("Block 1 coverage", [["E", early], equals, ["1", early]], "Only early workers here", early,
    [enter(testHighlight, t(0.55))]);

  await beat(32);
  await explain("Block 1 coverage", [["1", early], ["<", red], ["2", gold]], "Short by one: it fails", red,
    [morph(testNeed, tag(0, "Need 2 ✗", red), t(0.6))]);

  await beat(33);
  await explain("Block 2 coverage", [["1", early], plus, ["4", late], equals, ["5", C.green]],
    "Need 4: plenty", C.green, [morph(frame2, selection(1), t(0.7)), enter(midOk, t(0.57))]);

  await beat(34);
  await explain("Block 1 still short", [["1", early], ["<", red], ["2", gold]],
    "Late shifts start in block 2", late,
    [morph(frame2, selection(0), t(0.7)), ...testBars.slice(1).map(b => pulse(b, late, t(0.65)))]);

  await beat(35);
  await explain("Roster E = 1, L = 4", [["Fails", red]], "Every block must pass on its own", red,
    [pulse(testNeed, red, t(0.7))]);

  // ---- Recap: the first roster passes all three blocks ----
  const recap = buildOverview(true);

  await beat(36);
  await remove(panels2, frame2, ...headers2, ...testBars, testHighlight, testNeed, midOk, formula);
  formula = undefined;
  await play(...recap.flatMap(parts).map(m => enter(m, t(0.6))));

  await beat(37);
  await play(pulses(recap.map(item => item.pass), C.green, 1.2));

  const endFade = 0.3;
  await until(Math.max(S(37), E(37) - endFade));
  await play(...recap.flatMap(parts).map(m => exit(m, endFade)));
}
