// STEP 05
export default async function (L) {
  const { M, S, E, until, play, T, P, FW, C } = L;
  const early = "#60a5fa";
  const late = "#fb923c";
  const gold = "#fcd78a";
  const muted = "#b4c2db";
  const edge = "#415173";
  const panel = "#111a30";
  const red = "#f87171";

  const boardW = P ? FW - 0.84 : 8.08;
  const boardX = P ? 0 : -2.49;
  const boardTop = P ? 4.16 : 2.30;
  const boardBase = P ? -1.77 : -2.61;
  const receiptX = P ? 0 : 4.14;
  const receiptW = P ? boardW : 4.68;
  const receiptTop = P ? -2.03 : boardTop;
  const receiptBase = P ? -5.22 : boardBase;
  const receiptH = receiptTop - receiptBase;
  const receiptMid = (receiptTop + receiptBase) / 2;
  const columnW = (boardW - 0.56) / 3;
  const guides = Array.from({ length: 4 }, (_, k) => boardX + (k - 1.5) * columnW);
  const centers = guides.slice(0, 3).map(x => x + columnW / 2);
  const headerY = P ? 2.91 : 1.33;
  const rulerY = P ? 2.51 : 1.07;
  const rowY = i => (P ? 2.07 : 0.77) - i * (P ? 0.58 : 0.485);
  const floorY = P ? -1.16 : -1.94;
  const pos = (x, y) => [x, y, 0];
  const group = (...items) => new M.VGroup(...items);

  function box(w, h, x, y, fill, color = fill, opacity = 1, radius = 0.15, strokeWidth = 1.5) {
    const shape = new M.RoundedRectangle({ width: w, height: h, cornerRadius: radius, color, strokeWidth });
    shape.setFill(fill, opacity);
    return shape.moveTo(pos(x, y));
  }

  function line(x1, y1, x2, y2, color = edge, strokeWidth = 1.5) {
    return new M.Line({ start: pos(x1, y1), end: pos(x2, y2), color, strokeWidth });
  }

  function text(value, size, color, x, y, width, mono = false) {
    const label = T(value, size, color, mono, true);
    if (label.getWidth() > width) label.scale(width / label.getWidth());
    return label.moveTo(pos(x, y));
  }

  function circle(radius, x, y, color, opacity = 1) {
    const shape = new M.Circle({ radius, color, strokeWidth: 0 });
    shape.setFill(color, opacity);
    return shape.moveTo(pos(x, y));
  }

  function worker(x, y, color) {
    const r = P ? 0.16 : 0.13;
    return group(
      circle(r, x, y, color, 0.24),
      circle(r * 0.31, x, y + r * 0.31, color),
      box(r, r * 0.64, x, y - r * 0.29, color, color, 1, 0.045, 0)
    );
  }

  const board = group(
    box(boardW, boardTop - boardBase, boardX, (boardTop + boardBase) / 2, panel, edge),
    text("Help desk roster", 37, C.ink, boardX, boardTop - (P ? 0.55 : 0.40), boardW - 0.6),
    ...guides.map(x => line(x, rulerY, x, floorY)),
    line(guides[0], rulerY, guides[3], rulerY),
    line(guides[0], floorY, guides[3], floorY)
  );
  const blockLabels = centers.map((x, k) => text(`Block ${k + 1}`, 26, muted, x, headerY, columnW - 0.20));

  function shift(row, team, ghost = false) {
    const color = team === 0 ? early : late;
    const left = guides[team] + 0.055;
    const right = guides[team + 2] - 0.055;
    const y = rowY(row);
    const h = P ? 0.43 : 0.35;
    const x = (left + right) / 2;
    return {
      x, y, w: right - left, h,
      bar: group(
        box(right - left, h, x, y, color, color, ghost ? 0.10 : 0.26, 0.075),
        worker(left + 0.24, y, color),
        text(ghost ? "Extra early shift" : team === 0 ? "Early" : "Late",
          P ? 25 : 23, color, left + (ghost ? 1.14 : 0.83), y, ghost ? 1.65 : 0.79)
      )
    };
  }

  // Tag sits in the middle of the bar, across both blocks (one price for the whole shift).
  function price(shift, value, color, dx = 0) {
    const x = shift.x + dx;
    const w = P ? 1.48 : 1.51;
    return group(
      box(w, P ? 0.40 : 0.33, x, shift.y, "#17233a", color, 1, 0.10),
      text(`${value} coins`, 23, color, x, shift.y, w - 0.14, true)
    );
  }

  function outline(row, color = gold) {
    return box(row.w + 0.12, row.h + 0.14, row.x, row.y, panel, color, 0, 0.10, 2.5);
  }

  const earlyRows = [shift(0, 0), shift(1, 0)];
  const lateRows = [shift(2, 1), shift(3, 1), shift(4, 1)];
  const earlyTags = earlyRows.map(row => price(row, 6, early));
  const lateTags = lateRows.map(row => price(row, 5, late));
  const extra = shift(5, 0, true);
  const extraTag = price(extra, 6, early, P ? 0.82 : 0.78);
  const trial = shift(5, 0);
  const trialTag = price(trial, 6, early);

  const ruleY = receiptTop - (P ? 0.84 : 0.90);
  const firstY = ruleY - (P ? 0.36 : 0.56);
  const secondY = ruleY - (P ? 0.91 : 1.38);
  const totalY = receiptBase + (P ? 0.46 : 0.60);
  const receipt = group(
    box(receiptW, receiptH, receiptX, receiptMid, panel, edge),
    text("Shift receipt", 32, C.ink, receiptX, receiptTop - (P ? 0.40 : 0.45), receiptW - 0.60),
    line(receiptX - receiptW / 2 + 0.28, ruleY, receiptX + receiptW / 2 - 0.28, ruleY),
    line(receiptX - receiptW / 2 + 0.28, totalY + (P ? 0.45 : 0.59),
      receiptX + receiptW / 2 - 0.28, totalY + (P ? 0.45 : 0.59))
  );

  function receiptRow(name, value, y, color) {
    const left = receiptX - receiptW / 2 + 0.38;
    const right = receiptX + receiptW / 2 - 0.38;
    return group(
      text(name, 25, color, left + 0.64, y, 1.25),
      text(value, P ? 36 : 31, C.ink, right - (P ? 1.42 : 1.19), y, P ? 2.82 : 2.35, true)
    );
  }

  function total(value, color = gold) {
    return text(value, 40, color, receiptX, totalY, receiptW - 0.60, true);
  }

  // cost formula line: [Cost = | Minimise] 6E + 5L, colour-coded
  const fSize = P ? 40 : 38;
  const costLabel = T("Cost =", 30, muted, false, true);
  const minLabel = T("Minimise", 30, C.green, false, true);
  const fE = T("6E", fSize, early, true, true);
  const fPlus = T("+", fSize, C.ink, true, true);
  const fL = T("5L", fSize, late, true, true);
  {
    const gap = 0.22;
    const slotW = Math.max(costLabel.getWidth(), minLabel.getWidth());
    let widths = [slotW, fE.getWidth(), fPlus.getWidth(), fL.getWidth()];
    let sumW = widths.reduce((a, b) => a + b, 0) + gap * 3;
    const maxW = receiptW - 0.60;
    const k = sumW > maxW ? maxW / sumW : 1;
    if (k < 1) [costLabel, minLabel, fE, fPlus, fL].forEach(m => m.scale(k));
    widths = widths.map(w => w * k);
    sumW *= k;
    const g = gap * k;
    let cur = receiptX - sumW / 2;
    const xs = widths.map(w => { const c = cur + w / 2; cur += w + g; return c; });
    costLabel.moveTo(pos(xs[0], totalY));
    minLabel.moveTo(pos(xs[0], totalY));
    fE.moveTo(pos(xs[1], totalY));
    fPlus.moveTo(pos(xs[2], totalY));
    fL.moveTo(pos(xs[3], totalY));
  }
  const formula = [fE, fPlus, fL];

  // "pay per block" mistake, shown in the empty receipt
  const wrongTitle = text("Pay per block?", 27, red, receiptX, firstY, receiptW - 0.80);
  const wrongSum = text("6 + 6 = 12 coins", 31, C.ink, receiptX, secondY, receiptW - 0.80, true);
  const crossW = wrongSum.getWidth() / 2 + 0.12;
  const crossA = line(receiptX - crossW, secondY - 0.20, receiptX + crossW, secondY + 0.20, red, 3);
  const crossB = line(receiptX - crossW, secondY + 0.20, receiptX + crossW, secondY - 0.20, red, 3);
  const wrongNote = text("One worker paid twice", 26, red, receiptX, totalY, receiptW - 0.60);
  const wrong = [wrongTitle, wrongSum, crossA, crossB, wrongNote];

  // block 3 check box for the (3, 2) roster
  const block3Box = box(columnW - 0.08, rulerY - floorY - 0.06, centers[2], (rulerY + floorY) / 2,
    panel, red, 0, 0.08, 3);

  // YOUR TURN card (same footprint as the receipt)
  const card = box(receiptW, receiptH, receiptX, receiptMid, panel, gold, 1, 0.15, 2.5);
  const cardTitle = text("YOUR TURN", 36, gold, receiptX, P ? -2.45 : 1.80, receiptW - 0.8);
  const cardE = text("E = 3", 36, early, P ? -2.6 : receiptX - 0.95, P ? -3.20 : 0.95, 1.7, true);
  const cardL = text("L = 2", 36, late, P ? -0.6 : receiptX + 0.95, P ? -3.20 : 0.95, 1.7, true);
  const cardTask = text("6E + 5L = ?", 42, C.ink, P ? -1.6 : receiptX, P ? -4.15 : 0.10, P ? 3.8 : 4.0, true);
  const ringX = P ? 2.35 : receiptX;
  const ringY = P ? -3.75 : -1.35;
  const ringR = P ? 0.80 : 0.70;
  const dotCount = 12;
  const dots = Array.from({ length: dotCount }, (_, k) => {
    const a = Math.PI / 2 - (2 * Math.PI * k) / dotCount;
    return circle(P ? 0.08 : 0.075, ringX + ringR * Math.cos(a), ringY + ringR * Math.sin(a), gold);
  });
  const cardParts = [card, cardTitle, cardE, cardL, cardTask];

  const boardNote = (value, color) => text(value, 26, color, boardX,
    (boardBase + floorY) / 2, boardW - 0.50);

  const live = new Set();
  const appear = (objects, runTime = 0.55) => objects.map(object => {
    live.add(object);
    return new M.FadeIn(object, { runTime });
  });
  const remove = (objects, runTime = 0.30) => objects.map(object => {
    live.delete(object);
    return new M.FadeOut(object, { runTime });
  });
  const fadeIn = (objects, time = 0.55) => play(...appear(objects, time));
  const fadeOut = (objects, time = 0.30) => play(...remove(objects, time));
  const pulse = (object, color) => new M.Indicate(object, { color, scaleFactor: 1, runTime: 0.62 });

  let note;
  async function annotate(value, color) {
    if (note) await fadeOut([note], 0.22);
    note = boardNote(value, color);
    await fadeIn([note], 0.43);
  }

  // 0: why the cost
  await until(S(0));
  await fadeIn([board, ...blockLabels, receipt,
    ...earlyRows.map(row => row.bar), ...lateRows.map(row => row.bar)], 0.75);
  await annotate("Many rosters work · we want the cheapest", muted);

  // 1: price tags
  await until(S(1));
  await fadeIn([...earlyTags, ...lateTags]);
  await annotate("Price per shift", muted);

  // 2: early 6 (also written on the receipt, so it is never empty)
  const priceE = receiptRow("Early", "6 coins", firstY, early);
  const priceL = receiptRow("Late", "5 coins", secondY, late);
  await until(S(2));
  await play(...appear([priceE]));
  await annotate("Early shift: 6 coins", early);
  await play(...earlyTags.map(tag => pulse(tag, early)));

  // 3: late 5
  await until(S(3));
  await play(...appear([priceL]));
  await annotate("Late shift: 5 coins", late);
  await play(...lateTags.map(tag => pulse(tag, late)));

  // 4: tag covers the whole bar
  const outlines = [outline(earlyRows[0]), outline(lateRows[0])];
  await until(S(4));
  await fadeIn(outlines);
  await annotate("One tag for the whole bar", gold);

  // 5: one price, two blocks
  await until(S(5));
  await annotate("One price · both blocks", gold);
  await play(pulse(earlyRows[0].bar, early), pulse(lateRows[0].bar, late));

  // 6: pay once
  await until(S(6));
  await fadeOut(outlines);
  await annotate("Pay each worker once", gold);
  await play(...earlyTags.map(tag => pulse(tag, early)), ...lateTags.map(tag => pulse(tag, late)));

  // 7: the per-block mistake
  await until(S(7));
  await fadeOut([priceE, priceL], 0.25);
  await fadeIn(wrong);
  await annotate("Per block = paid twice · wrong", red);

  // 8: compute our roster
  await until(S(8));
  await fadeOut(wrong);
  await annotate("Our roster · one shift type at a time", muted);

  // 9: two early workers
  let earlyRow = receiptRow("Early", "2 workers", firstY, early);
  await until(S(9));
  await play(...appear([earlyRow]), ...earlyRows.map(row => pulse(row.bar, early)));

  // 10: 2 x 6 = 12
  await until(S(10));
  await fadeOut([earlyRow]);
  earlyRow = receiptRow("Early", "2 × 6 = 12", firstY, early);
  await play(...appear([earlyRow]), ...earlyTags.map(tag => pulse(tag, early)));

  // 11: three late workers
  let lateRow = receiptRow("Late", "3 workers", secondY, late);
  await until(S(11));
  await play(...appear([lateRow]), ...lateRows.map(row => pulse(row.bar, late)));

  // 12: 3 x 5 = 15
  await until(S(12));
  await fadeOut([lateRow]);
  lateRow = receiptRow("Late", "3 × 5 = 15", secondY, late);
  await play(...appear([lateRow]), ...lateTags.map(tag => pulse(tag, late)));

  // 13: 12 + 15 = 27
  const rosterTotal = total("12 + 15 = 27");
  await until(S(13));
  await fadeIn([rosterTotal]);

  // 14: 27 coins a day
  await until(S(14));
  await annotate("27 coins for the day", gold);
  await play(pulse(rosterTotal, gold));

  // 15: we need one rule
  await until(S(15));
  await fadeOut([earlyRow, lateRow, rosterTotal]);
  await annotate("One rule for every roster", muted);

  // 16: 6E
  const earlyTerm = receiptRow("Early", "6 × E", firstY, early);
  await until(S(16));
  await play(...appear([earlyTerm]), ...earlyTags.map(tag => pulse(tag, early)));

  // 17: 5L
  const lateTerm = receiptRow("Late", "5 × L", secondY, late);
  await until(S(17));
  await play(...appear([lateTerm]), ...lateTags.map(tag => pulse(tag, late)));

  // 18: 6E + 5L
  await until(S(18));
  await fadeIn([costLabel, ...formula]);
  await annotate("Total cost in coins per day", gold);

  // 19: six with E, five with L
  await until(S(19));
  await annotate("6 goes with E · 5 goes with L", gold);
  await play(pulse(fE, early), pulse(earlyTerm, early), pulse(fL, late), pulse(lateTerm, late));

  // 20: objective function
  await until(S(20));
  await annotate("Objective function", gold);
  await play(...formula.map(part => pulse(part, gold)));

  // 21: objective = goal
  await until(S(21));
  await annotate("Objective = goal · the lowest cost", gold);

  // 22: minimise
  await until(S(22));
  await play(...remove([costLabel]), ...appear([minLabel]));
  await annotate("Minimise = make it as small as possible", C.green);

  // 23: still cover every block
  await until(S(23));
  await annotate("But every block must stay covered", C.green);
  await play(...blockLabels.map(label => pulse(label, C.green)));

  // 24: lowest price that covers
  await until(S(24));
  await annotate("Lowest cost that covers every block", C.green);
  await play(pulse(minLabel, C.green), ...formula.map(part => pulse(part, C.green)));

  // 25: the task roster E = 3, L = 2
  await until(S(25));
  await fadeOut([earlyTerm, lateTerm, minLabel, ...formula, lateRows[2].bar, lateTags[2]]);
  await fadeIn([trial.bar, trialTag], 0.6);
  await annotate("Try E = 3, L = 2", gold);

  // 26: YOUR TURN pause with countdown ring
  await until(S(26));
  await play(...remove([receipt]), ...appear([...cardParts, ...dots], 0.45));
  {
    const t0 = S(26) + 0.6;
    const step = Math.max(0.05, (E(26) - 0.25 - t0) / dotCount);
    for (let k = 0; k < dotCount; k++) {
      await until(t0 + (k + 1) * step - 0.28);
      await play(...remove([dots[k]], 0.26));
    }
  }

  // 27: 6 x 3 = 18
  const row18 = receiptRow("Early", "6 × 3 = 18", firstY, early);
  await until(S(27));
  await play(...remove([...cardParts, ...dots.filter(d => live.has(d))], 0.35),
    ...appear([receipt, row18], 0.5),
    ...[...earlyRows.map(row => row.bar), trial.bar].map(bar => pulse(bar, early)));

  // 28: 5 x 2 = 10
  const row10 = receiptRow("Late", "5 × 2 = 10", secondY, late);
  await until(S(28));
  await play(...appear([row10]), pulse(lateRows[0].bar, late), pulse(lateRows[1].bar, late));

  // 29: 18 + 10 = 28
  const total28 = total("18 + 10 = 28");
  await until(S(29));
  await fadeIn([total28]);
  await annotate("28 coins · 1 more than 27", gold);

  // 30: block 3 fails
  await until(S(30));
  await fadeIn([block3Box]);
  await annotate("Block 3: only 2 of 3 workers", red);

  // 31: costs more and fails
  await until(S(31));
  await annotate("Costs more and fails block 3", red);
  await play(pulse(total28, red), pulse(block3Box, red));

  // 32: back to our roster, add one early worker
  await until(S(32));
  await play(...remove([block3Box, trial.bar, trialTag, row18, row10, total28]),
    ...appear([lateRows[2].bar, lateTags[2], earlyRow, lateRow, rosterTotal], 0.5));
  await fadeIn([extra.bar, extraTag], 0.65);
  await annotate("Add one extra early shift", early);

  // 33: 27 + 6 = 33
  const extraTotal = total("27 + 6 = 33", early);
  await until(S(33));
  await play(...remove([rosterTotal]), ...appear([extraTotal]));
  await annotate("33 coins in total", early);

  // 34: already covered
  await until(S(34));
  await annotate("Desk already covered · only more cost", gold);
  await play(pulse(extra.bar, early), pulse(extraTag, early));

  // 35: recap formula
  await until(S(35));
  await play(...remove([extra.bar, extraTag, extraTotal, earlyRow, lateRow]),
    ...appear([earlyTerm, lateTerm, minLabel, ...formula], 0.5));
  await annotate("Total cost 6E + 5L · as small as possible", C.green);

  // 36: our roster costs 27
  await until(S(36));
  await play(...remove([earlyTerm, lateTerm, minLabel, ...formula]),
    ...appear([earlyRow, lateRow, rosterTotal], 0.5));
  await annotate("E = 2, L = 3 · 27 coins", gold);

  // 37: lead to the next step
  await until(S(37));
  await annotate("Is 27 coins the cheapest?", gold);
  await play(pulse(rosterTotal, gold));

  const endFade = 0.45;
  await until(Math.max(S(37), E(37) - endFade));
  await fadeOut([...live], endFade);
}
