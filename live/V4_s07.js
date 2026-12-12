// STEP 07
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const early = "#60a5fa";
  const late = "#fb923c";
  const gold = "#fcd78a";
  const red = "#fda4af";
  const muted = "#b4c2db";
  const edge = "#415173";
  const bluePanel = "#111a30";
  const warmPanel = "#241e27";
  const warmEdge = "#86634d";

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
  const cardY = (barY(3) + barY(4)) / 2 - 0.08;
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

  function loaf(x, y, tint) {
    return group(
      box(0.66, 0.25, x, y, tint, gold, 0.9, 0.115),
      ...[-0.16, 0, 0.16].map(dx => line(x + dx - 0.035, y + 0.067, x + dx + 0.025, y - 0.045, warmPanel, 1.3))
    );
  }

  function cake(x, y) {
    return group(
      box(0.5, 0.26, x, y, "#e9c79a", gold, 0.95, 0.06),
      box(0.5, 0.08, x, y + 0.16, "#fff4e0", "#fff4e0", 1, 0.03, 0),
      circle(0.05, x, y + 0.25, red, 1)
    );
  }

  function person(x, y, color, s = P ? 1.2 : 1) {
    return group(
      circle(0.13 * s, x, y + 0.28 * s, color, 1),
      box(0.36 * s, 0.36 * s, x, y - 0.05 * s, color, color, 1, 0.12 * s, 0)
    );
  }

  function board(title, bakery = false) {
    const border = bakery ? warmEdge : edge;
    const titleY = top - (P ? 0.49 : 0.38);
    return group(
      box(width, top - bottom, boardX, (top + bottom) / 2, bakery ? warmPanel : bluePanel, border),
      text(title, 35, bakery ? gold : C.ink, boardX, titleY, width - 1.90),
      ...(bakery ? [
        loaf(edges[0] + 0.52, titleY, "#c58049"),
        loaf(edges[3] - 0.52, titleY, "#e9ab63")
      ] : []),
      ...centers.map((x, k) => text(`Block ${k + 1}`, 26, muted, x, nameY, colW - 0.20)),
      ...edges.map(x => line(x, nameY + 0.19, x, floorY, border)),
      line(edges[0], railY, edges[3], railY, border),
      line(edges[0], floorY, edges[3], floorY, border)
    );
  }

  function needLabels(values, editable = false) {
    return values.map((value, k) => {
      const x = centers[k];
      if (!editable) return text(`Need ${value}`, 27, gold, x, needY, colW - 0.20);
      const w = colW - 0.24;
      return group(
        box(w, P ? 0.47 : 0.37, x, needY, bluePanel, edge, 1, 0.085),
        text(`Need ${value}`, 25, gold, x - 0.13, needY, w - 0.53),
        line(x + w / 2 - 0.25, needY - 0.06, x + w / 2 - 0.13, needY + 0.06, muted, 2.2),
        line(x + w / 2 - 0.28, needY - 0.07, x + w / 2 - 0.24, needY - 0.07, muted, 1.4)
      );
    });
  }

  function coverage(k, working, need) {
    const color = working >= need ? C.green : red;
    return text(`${working} working`, 29, color, centers[k], countY, colW - 0.20);
  }

  function focus(k, color) {
    const h = needY - countY + (P ? 0.55 : 0.38);
    return box(colW - 0.14, h, centers[k], (needY + countY) / 2, C.bg, color, 0, 0.12, 2.3);
  }

  // ---------- side panel ----------
  const side = box(sideW, sideTop - sideBottom, sideX, (sideTop + sideBottom) / 2, bluePanel, edge);
  const sideTitleY = sideTop - (P ? 0.44 : 0.50);
  const sideRuleY = sideTop - (P ? 0.80 : 0.95);
  const sideRule = line(sideX - sideW / 2 + 0.29, sideRuleY, sideX + sideW / 2 - 0.29, sideRuleY);
  // header kept well inside the panel (big text renders a little low/high of its box)
  const hY1 = sideTop - (P ? 0.42 : 0.45);
  const hY2 = sideTop - (P ? 0.80 : 0.90);
  const cRuleY = sideTop - (P ? 1.04 : 1.19);
  const compactRule = line(sideX - sideW / 2 + 0.29, cRuleY, sideX + sideW / 2 - 0.29, cRuleY);
  const header = [
    text("Minimise 4E + 3L", P ? 28 : 32, gold, sideX, hY1, sideW - 0.6),
    text("E ≥ 1 · E + L ≥ 5 · L ≥ 2", P ? 23 : 24, C.ink, sideX, hY2, sideW - 0.6)
  ];
  let compact = false;

  function message(title, lines) {
    if (compact) {
      const y = cRuleY - (P ? 0.72 : 0.98);
      const gap = P ? 0.46 : 0.68;
      return group(
        text(title, 26, muted, sideX, cRuleY - (P ? 0.28 : 0.38), sideW - 0.54),
        ...lines.map(([value, color], i) => text(value, i === 0 ? (P ? 32 : 36) : (P ? 26 : 28),
          color, sideX, y - i * gap, sideW - 0.56))
      );
    }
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
  const fadeIn = async (objects, time = 0.55) => { if (objects.length) await play(...appear(objects, time)); };
  const fadeOut = async (objects, time = 0.25) => { if (objects.length) await play(...remove(objects, time)); };
  const pulse = (object, color, runTime = 0.65) => new M.Indicate(object, { color, scaleFactor: 1, runTime });
  let note = null;
  let frames = [];

  async function present(title, lines, nextFrames = [], departing = [], arriving = []) {
    const keep = nextFrames === null;
    await fadeOut([...(note ? [note] : []), ...(keep ? [] : frames), ...departing]);
    note = message(title, lines);
    if (!keep) frames = nextFrames;
    await fadeIn([note, ...(keep ? [] : frames), ...arriving]);
  }
  const allFrames = color => centers.map((_, k) => focus(k, color));

  // ---------- story picture ----------
  const storyTitleY = top - (P ? 0.49 : 0.38);
  const storyPanel = group(
    box(width, top - bottom, boardX, (top + bottom) / 2, warmPanel, warmEdge),
    loaf(edges[0] + 0.52, storyTitleY, "#c58049"),
    loaf(edges[3] - 0.52, storyTitleY, "#e9ab63")
  );
  const storyName = text("A small bakery", 35, gold, boardX, storyTitleY, width - 1.90);
  const shelfY = top - (P ? 1.35 : 1.15);
  const shelf = line(boardX - width / 2 + 0.45, shelfY, boardX + width / 2 - 0.45, shelfY, warmEdge, 2.5);
  const goods = [-2.6, -1.3, 0, 1.3, 2.6].map((dx, i) => i % 2 === 0
    ? loaf(boardX + dx, shelfY + 0.17, i === 2 ? "#e9ab63" : "#c58049")
    : cake(boardX + dx, shelfY + 0.17));
  const counterY = top - (P ? 2.85 : 2.45);
  const counterW = P ? 4.6 : 5.2;
  const counterX = boardX - (P ? 0.7 : 0.8);
  const counter = group(
    box(counterW, P ? 0.55 : 0.45, counterX, counterY, "#5b3d2b", warmEdge, 1, 0.08),
    text("Counter", 24, gold, counterX, counterY, 1.6)
  );
  const loneWorker = person(counterX - 0.8, counterY + (P ? 0.62 : 0.55), early);
  const custY = bottom + (P ? 1.35 : 1.05);
  const customers = Array.from({ length: 6 }, (_, i) =>
    person(boardX + (-2.6 + 0.9 * i) * (P ? 0.95 : 1), custY, i % 2 ? "#a7b4cc" : "#cbd5e1"));
  const lineLabel = text("Long line", 26, red, boardX, bottom + (P ? 0.45 : 0.42), 3);
  const ownerX = boardX + (P ? 2.45 : 2.9);
  const ownerY = counterY + (P ? 0.12 : 0.10);
  const s = P ? 1.2 : 1;
  const purseX = ownerX + 0.42 * s;
  const purseY = ownerY - 0.05;
  const owner = group(
    person(ownerX, ownerY, gold),
    box(0.34 * s, 0.28 * s, purseX, purseY, "#8b5a2b", gold, 1, 0.08),
    circle(0.075 * s, purseX, purseY + 0.2 * s, gold, 1),
    text("Owner", 22, gold, ownerX + 0.2, ownerY + (P ? 0.75 : 0.62), 1.2)
  );
  const storyItems = [storyPanel, storyName, shelf, counter, ...goods, loneWorker, ...customers, lineLabel, owner];

  // ---------- case picture ----------
  const bakery = board("Bakery counter", true);
  const caseBars = [shift(0, 0), shift(1, 1)];
  function tag(team, value) {
    const y = barY(team);
    const end = edges[team + 2] - 0.055;
    const w = P ? 1.15 : 1.2;
    const x = end - w / 2 - 0.12;
    return group(
      box(w, P ? 0.31 : 0.25, x, y, gold, gold, 0.95, 0.07, 0),
      text(value, 21, warmPanel, x, y, w - 0.18)
    );
  }
  const tags = [tag(0, "4 coins"), tag(1, "3 coins")];
  function counterCard(k, name, words, color) {
    const x = centers[k];
    const h = P ? 0.84 : 0.78;
    const w = colW - 0.22;
    return group(
      box(w, h, x, cardY, bluePanel, color, 1, 0.1),
      text(name, 29, color, x, cardY + h * 0.19, w - 0.3),
      text(words, 20, muted, x, cardY - h * 0.22, w - 0.3)
    );
  }
  const cardE = counterCard(0, "E = ?", "early workers", early);
  const cardL = counterCard(2, "L = ?", "late workers", late);
  const bakeryNeed = needLabels([1, 5, 2]);
  const openSign = group(
    box(1.0, P ? 0.36 : 0.30, centers[0], barY(1), "#14532d", C.green, 1, 0.08),
    text("Open", 22, C.green, centers[0], barY(1), 0.8)
  );
  const clockX = centers[1] - (P ? 0.62 : 0.70);
  const clockY = barY(2);
  const cr = P ? 0.2 : 0.17;
  const clockFace = new M.Circle({ radius: cr, color: gold, strokeWidth: 2 });
  clockFace.setFill(warmPanel, 1);
  clockFace.moveTo(pos(clockX, clockY));
  const lunchClock = group(
    clockFace,
    line(clockX, clockY, clockX, clockY + cr * 0.7, gold, 2),
    line(clockX, clockY, clockX + cr * 0.5, clockY, gold, 2),
    text("Lunch time", 22, gold, centers[1] + 0.3, clockY, colW - 1.15)
  );

  // ---------- model card ----------
  const modelTitle = text("Bakery model", 30, muted, sideX, sideTitleY, sideW - 0.54);
  const mY = i => sideRuleY - (P ? 0.40 : 0.55) - i * (P ? 0.44 : 0.68);
  const modelLine = (i, value, color) => text(value, P ? 27 : 32, color, sideX, mY(i), sideW - 0.6);
  const m0a = modelLine(0, "E early · L late", C.ink);
  const m0b = modelLine(0, "E, L: whole, ≥ 0", C.ink);
  const m1a = modelLine(1, "4E early · 3L late", gold);
  const m1b = modelLine(1, "Cost = 4E + 3L", gold);
  const m1c = modelLine(1, "Minimise 4E + 3L", gold);
  const m2 = modelLine(2, "E ≥ 1", early);
  const m3 = modelLine(3, "E + L ≥ 5", gold);
  const m4 = modelLine(4, "L ≥ 2", late);
  const cons = (y) => [
    text("E ≥ 1", 28, early, centers[0], y, colW - 0.3),
    text("E + L ≥ 5", 28, gold, centers[1], y, colW - 0.3),
    text("L ≥ 2", 28, late, centers[2], y, colW - 0.3)
  ];
  const [c0, c1, c2] = cons(barY(2));

  // ---------- solving ----------
  const bakeryCounts = [coverage(0, 1, 1), coverage(1, 3, 5), coverage(2, 2, 2)];
  const bakeryBars = [shift(0, 0), shift(1, 1), shift(1, 2), shift(1, 3), shift(1, 4)];
  const finalCounts = [bakeryCounts[0], coverage(1, 5, 5), coverage(2, 4, 2)];
  const gaps = [3, 4].map(row => {
    const y = barY(row);
    const halfW = colW / 2 - 0.14;
    const halfH = P ? 0.19 : 0.15;
    const x = centers[1];
    const corners = [[x - halfW, y - halfH], [x + halfW, y - halfH],
      [x + halfW, y + halfH], [x - halfW, y + halfH]];
    return group(...corners.map(([x1, y1], k) => {
      const [x2, y2] = corners[(k + 1) % corners.length];
      return new M.DashedLine({ start: pos(x1, y1), end: pos(x2, y2), color: gold, strokeWidth: 1.4 });
    }));
  });

  // ---------- YOUR TURN card ----------
  const cTop = cRuleY - 0.12;
  const cBot = sideBottom + 0.14;
  const tcY = (cTop + cBot) / 2;
  const turnBox = box(sideW - 0.36, cTop - cBot, sideX, tcY, warmPanel, gold, 1, 0.14, 2);
  const tx = P ? sideX - 1.25 : sideX;
  const tW = P ? 4.0 : sideW - 0.8;
  const turnTexts = P ? [
    text("YOUR TURN", 28, gold, tx, cTop - 0.32, tW),
    text("E = 1 · L = 4", 30, C.ink, tx, cTop - 0.88, tW),
    text("4E + 3L = ?", 40, gold, tx, cTop - 1.54, tW)
  ] : [
    text("YOUR TURN", 32, gold, tx, cTop - 0.35, tW),
    text("E = 1 · L = 4", 32, C.ink, tx, cTop - 0.93, tW),
    text("4E + 3L = ?", 44, gold, tx, cTop - 1.61, tW)
  ];
  const ringX = P ? sideX + 2.35 : sideX;
  const ringY = P ? tcY : cBot + 0.85;
  const ringR = P ? 0.68 : 0.55;
  const dots = Array.from({ length: 12 }, (_, k) => {
    const a = Math.PI / 2 - (2 * Math.PI * k) / 12;
    return circle(P ? 0.07 : 0.06, ringX + ringR * Math.cos(a), ringY + ringR * Math.sin(a), gold, 1);
  });

  // ---------- recap ----------
  const overlapFrame = box(colW - 0.14, railY - floorY - 0.12, centers[1], (railY + floorY) / 2,
    C.bg, gold, 0, 0.12, 2.3);
  const overlapLabel = text("Overlap", 27, gold, centers[1], barY(2), colW - 0.3);
  const recapCons = cons(cardY);

  // ================= STORY =================
  await until(S(0));
  note = message("A new place", [["A small bakery", gold], ["Same idea", muted]]);
  await fadeIn([storyPanel, storyName, shelf, counter, side, sideRule, note], 0.80);

  await until(S(1));
  await present("First, the story", [["No formula yet", gold], ["Meet the bakery", muted]]);
  await play(pulse(storyName, gold));

  await until(S(2));
  await present("Every day", [["Fresh bread", gold], ["and cakes", muted]], [], [], goods);

  await until(S(3));
  await present("Too few workers", [["Long line", red], ["Customers wait", muted]], [], [],
    [loneWorker, ...customers, lineLabel]);

  await until(S(4));
  await present("The owner pays", [["Pays every worker", gold], ["Spend as little as possible", C.green]],
    [], [], [owner]);

  // ================= CASE =================
  await until(S(5));
  await present("Same three blocks", [["Block 1 · 2 · 3", muted]], allFrames(gold), storyItems, [bakery]);

  await until(S(6));
  await present("Two shifts", [["Early", early], ["Late", late]], [], [], caseBars);

  await until(S(7));
  await present("Two blocks each", [["Early · blocks 1, 2", early], ["Late · blocks 2, 3", late]]);
  await play(pulse(caseBars[0], early));
  await play(pulse(caseBars[1], late));

  await until(S(8));
  await present("The owner decides", [["How many early?", early], ["How many late?", late]],
    [], [], [cardE, cardL]);

  await until(S(9));
  await present("Same form", [["Two counts", gold], ["of workers", muted]]);
  await play(pulse(cardE, early), pulse(cardL, late));

  await until(S(10));
  await present("Bakery needs", [["At least 1 · 5 · 2", gold]], [], [], bakeryNeed);

  await until(S(11));
  await present("One by one", [["Block by block", muted]], null);
  for (const need of bakeryNeed) await play(pulse(need, gold, 0.45));

  await until(S(12));
  await present("Block 1 · just opened", [["Need 1", gold]], [focus(0, gold)], [], [openSign]);

  await until(S(13));
  await present("Block 3 · calmer", [["Need 2", gold]], [focus(2, gold)]);

  await until(S(14));
  await present("Block 2 · very busy", [["Need 5", gold]], [focus(1, gold)]);

  await until(S(15));
  await present("Lunch time", [["Most customers", gold]], null, [], [lunchClock]);

  await until(S(16));
  await present("Price tags", [["Early · 4 coins", early], ["Late · 3 coins", late]], [], [], tags);

  await until(S(17));
  await present("One price per shift", [["Pays both blocks", gold]]);
  await play(pulse(caseBars[0], gold), pulse(caseBars[1], gold));

  await until(S(18));
  await present("The bakery case", [["Needs 1 · 5 · 2", gold], ["Prices 4 · 3", late]], allFrames(gold));
  await play(pulse(tags[0], gold), pulse(tags[1], gold));

  // ================= MODEL =================
  await until(S(19));
  await fadeOut([note, ...frames, openSign, lunchClock]);
  note = null;
  frames = [];
  await fadeIn([modelTitle]);
  await play(pulse(modelTitle, gold));

  await until(S(20));
  await fadeIn([m0a]);
  await play(pulse(cardE, early), pulse(cardL, late));

  await until(S(21));
  await fadeOut([m0a]);
  await fadeIn([m0b]);

  await until(S(22));
  await fadeIn([m1a]);
  await play(pulse(tags[0], gold), pulse(tags[1], gold));

  await until(S(23));
  await fadeOut([m1a]);
  await fadeIn([m1b]);

  await until(S(24));
  await fadeOut([m1b]);
  await fadeIn([m1c]);
  await play(pulse(m1c, gold));

  await until(S(25));
  frames = allFrames(gold);
  await fadeIn(frames);

  await until(S(26));
  await fadeOut(frames);
  frames = [focus(0, early)];
  await fadeIn([m2, c0, ...frames]);

  await until(S(27));
  await fadeOut(frames);
  frames = [focus(1, gold)];
  await fadeIn([m3, c1, ...frames]);

  await until(S(28));
  await fadeOut(frames);
  frames = [focus(2, late)];
  await fadeIn([m4, c2, ...frames]);

  await until(S(29));
  await fadeOut(frames);
  frames = allFrames(gold);
  await fadeIn(frames);
  await play(...[m0b, m1c, m2, m3, m4].map(m => pulse(m, gold)));

  // ================= SOLVE =================
  await until(S(30));
  await fadeOut([modelTitle, m0b, m1c, m2, m3, m4, sideRule, ...frames, ...caseBars, ...tags,
    cardE, cardL, c0, c1, c2], 0.3);
  frames = [];
  compact = true;
  note = message("Now we solve", [["Find E and L", gold], ["Cheapest roster", C.green]]);
  await fadeIn([...header, compactRule, note]);

  await until(S(31));
  await present("Our method", [["1. End blocks first", gold], ["2. Check the overlap", muted]],
    [focus(0, gold), focus(2, gold)]);

  await until(S(32));
  await present("Block 1 needs 1", [["Start E = 1", early]], [focus(0, C.green)], [],
    [bakeryBars[0], bakeryCounts[0]]);

  await until(S(33));
  await present("Block 3 needs 2", [["Start L = 2", late]], [focus(2, C.green)], [],
    [bakeryBars[1], bakeryBars[2], bakeryCounts[2]]);

  await until(S(34));
  await present("Check the overlap", [["Block 2", gold]], [focus(1, gold)]);

  await until(S(35));
  await present("Block 2 coverage", [["1 + 2 = 3", gold], ["workers", muted]], null, [], [bakeryCounts[1]]);

  await until(S(36));
  await present("Block 2 is short", [["5 − 3 = 2", red], ["Need 5", gold]], [focus(1, red)]);

  await until(S(37));
  await present("Short by 2", [["2 empty slots", gold]], null, [], gaps);

  await until(S(38));
  await present("Either shift can help", [["Early", early], ["Late", late]], null);
  await play(...bakeryBars.slice(0, 3).map(bar => pulse(bar, gold)));

  await until(S(39));
  await present("Which shift to add?", [["Compare prices", gold]], null);

  await until(S(40));
  await present("Price per shift", [["Early · 4 coins", early], ["Late · 3 coins", late],
    ["Late: 1 coin cheaper", C.green]], null);

  await until(S(41));
  await present("Each extra shift", [["At least 3 coins", late]], null);

  await until(S(42));
  await present("Both slots", [["2 × 3 = 6", gold], ["coins at least", muted]], null);
  await play(...gaps.map(g => pulse(g, gold)));

  await until(S(43));
  await present("Add two late workers", [["Exactly 6 coins", late]], [focus(1, gold)],
    [...gaps, bakeryCounts[1], bakeryCounts[2]], [bakeryBars[3], bakeryBars[4]]);

  await until(S(44));
  await present("Late workers", [["2 + 2 = 4", late]], null);
  await play(...bakeryBars.slice(1).map(bar => pulse(bar, late)));

  await until(S(45));
  await present("Check every block", [["One by one", muted]], allFrames(gold));

  await until(S(46));
  await present("Block 1", [["1 working", C.green], ["Need 1 · passes", gold]], [focus(0, C.green)]);
  await play(pulse(bakeryCounts[0], C.green));

  await until(S(47));
  await present("Block 2", [["1 + 4 = 5", C.green], ["Need 5 · passes", gold]], [focus(1, C.green)],
    [], [finalCounts[1]]);

  await until(S(48));
  await present("Block 3", [["4 working", C.green], ["Need 2 · enough", gold]], allFrames(C.green),
    [], [finalCounts[2]]);

  await until(S(49));
  await present("Your turn next", [["E = 1 · L = 4", C.green], ["Total cost?", gold]], null);

  await until(S(50));
  await fadeOut([note]);
  note = null;
  await fadeIn([turnBox, ...turnTexts, ...dots], 0.5);
  const dt = (E(50) - S(50)) / dots.length;
  for (let k = 0; k < dots.length; k++) {
    await until(S(50) + (k + 1) * dt - 0.25);
    await fadeOut([dots[k]], 0.22);
  }

  await until(S(51));
  await fadeOut([turnBox, ...turnTexts, ...dots.filter(d => live.has(d))], 0.3);
  await present("Bakery receipt", [["1 × 4 = 4", early], ["early shift", muted]], null);

  await until(S(52));
  await present("Bakery receipt", [["1 × 4 = 4", early], ["4 × 3 = 12", late]], null);

  await until(S(53));
  await present("Bakery receipt", [["1 × 4 = 4", early], ["4 × 3 = 12", late], ["4 + 12 = 16 coins", gold]], null);

  await until(S(54));
  await present("Lowest cost", [["16 coins", gold], ["Cheapest shift for both gaps", late]], null);
  await play(pulse(bakeryBars[3], late), pulse(bakeryBars[4], late));

  await until(S(55));
  await present("What if?", [["Add 2 early instead?", early]], null);

  await until(S(56));
  await present("If 2 early were added", [["3 early · 2 late", muted], ["3 × 4 = 12", muted], ["2 × 3 = 6", muted]], null);

  await until(S(57));
  await present("If 2 early were added", [["12 + 6 = 18 coins", red], ["2 more than 16", gold]], null);

  await until(S(58));
  await present("Cheapest bakery roster", [["16 coins", gold], ["1 early · 4 late", C.green]], allFrames(C.green));

  // ================= RECAP =================
  await until(S(59));
  await fadeOut([note, ...frames, ...header, compactRule, bakeryBars[2], bakeryBars[3], bakeryBars[4],
    bakeryCounts[0], finalCounts[1], finalCounts[2]], 0.3);
  note = null;
  frames = [];
  compact = false;
  note = message("Recap", [["The whole lesson", gold]]);
  await fadeIn([sideRule, note]);

  await until(S(60));
  await present("A shift covers 2 blocks", [["Overlap in the middle", gold]], [], [], [overlapFrame, overlapLabel]);
  await play(pulse(bakeryBars[0], early), pulse(bakeryBars[1], late));

  await until(S(61));
  await present("Key rule", [["Count everyone", C.green], ["working in the block", C.ink]], null);
  await play(pulse(overlapFrame, gold));

  await until(S(62));
  await present("One constraint per block", [["Cost = objective function", gold]], null, [], recapCons);

  await until(S(63));
  await present("Cheapest roster", [["1. End blocks first", gold]], [focus(0, early), focus(2, late)]);

  await until(S(64));
  await present("Cheapest roster", [["1. End blocks first", muted], ["2. Check the overlap", gold],
    ["Fill gaps · cheapest shift", late]], [focus(1, gold)]);

  // ================= APPLICATION =================
  const app = board("Staff scheduling planner");
  const fields = needLabels([1, 5, 2], true);
  const trayY = barY(3);
  const trayX = centers[0] - 0.11;
  const tray = group(
    box(1.31, P ? 1.06 : 0.86, trayX, trayY - 0.13, bluePanel, edge),
    text("Drag shifts", 22, muted, trayX, trayY + (P ? 0.20 : 0.14), 1.14),
    token(trayX - 0.24, trayY - (P ? 0.31 : 0.24), early),
    token(trayX + 0.24, trayY - (P ? 0.31 : 0.24), late)
  );
  const appStart = message("Application preview", [["Edit staffing needs", gold], ["Drag worker tokens", late]]);
  const appResult = message("Live total cost", [["16 coins", gold], ["Open the link to practise", C.ink]]);

  await until(S(65));
  await fadeOut([...live].filter(o => o !== side && o !== sideRule), 0.32);
  note = null;
  frames = [];
  await fadeIn([app, ...fields, ...bakeryBars.slice(0, 3), ...bakeryCounts, tray, appStart], 0.58);
  for (const row of [3, 4]) {
    const dragged = token(trayX + 0.24, trayY - (P ? 0.31 : 0.24), late);
    const dropped = token(edges[1] + 0.295, barY(row), late);
    live.add(dragged);
    await play(new M.Transform(dragged, dropped, { pathArc: 0.12, runTime: 0.52 }));
    await fadeOut([dragged], 0.13);
    await fadeIn([bakeryBars[row]], 0.24);
  }
  await fadeOut([bakeryCounts[1], bakeryCounts[2], appStart], 0.22);
  await fadeIn([finalCounts[1], finalCounts[2], appResult], 0.48);

  const endFade = 0.45;
  await until(Math.max(S(65), E(65) - endFade));
  await fadeOut([...live], endFade);
}
