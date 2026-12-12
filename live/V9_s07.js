// STEP 07
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Remove a Positive Lower Bound: x = 2 + h
  const X = C.cyan;
  const Y = C.pink;
  const H = C.violet;
  const GOLD = "#F4C47B";
  const GREEN = "#58DDB0";
  const INK = C.ink;
  const MUTED = C.muted;
  const CARD = C.card;
  const LAST = 33;

  const pt = (x, y) => [x, y, 0];
  const group = (...o) => new M.VGroup(...o);
  const live = new Set();

  const enter = (o, runTime = 0.6) => {
    live.add(o);
    return new M.FadeIn(o, { runTime });
  };

  const exit = (o, runTime = 0.4) => {
    live.delete(o);
    return new M.FadeOut(o, { runTime });
  };

  const pulse = (o, color, runTime = 0.8) =>
    new M.Indicate(o, {
      color,
      scaleFactor: 1.06,
      runTime
    });

  const mid = (i, f) => S(i) + (E(i) - S(i)) * f;

  function label(s, size, color, x, y,
    maxWidth = FW - 1.2, maxHeight = 0.9) {
    const t = T(s, size, color, true);
    t.scale(Math.min(
      1,
      maxWidth / Math.max(t.getWidth(), 0.01),
      maxHeight / Math.max(t.getHeight(), 0.01)
    ));
    return t.moveTo(pt(x, y));
  }

  function rr(w, h, x, y, stroke, fill,
    opacity = 1, radius = 0.12, sw = 2) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color: stroke,
      strokeWidth: sw
    });
    r.setFill(fill, opacity);
    return r.moveTo(pt(x, y));
  }

  function line(x1, y1, x2, y2, color, sw = 2) {
    return new M.Line({
      start: pt(x1, y1),
      end: pt(x2, y2),
      color,
      strokeWidth: sw
    });
  }

  function tray(x, y, color = X, s = 1) {
    return group(
      rr(
        1.0 * s, 0.7 * s, x, y,
        color, color, 0.85, 0.12 * s
      ),
      rr(
        0.74 * s, 0.4 * s, x, y,
        "#ffffff", color, 0, 0.08 * s, 1.4
      ),
      rr(
        0.12 * s, 0.2 * s,
        x - 0.56 * s, y,
        color, color, 1, 0.04 * s, 1
      ),
      rr(
        0.12 * s, 0.2 * s,
        x + 0.56 * s, y,
        color, color, 1, 0.04 * s, 1
      )
    );
  }

  function lock(x, y, s = 1) {
    return group(
      line(
        x - 0.10 * s, y,
        x - 0.10 * s, y + 0.13 * s,
        GOLD, 2
      ),
      line(
        x - 0.10 * s, y + 0.13 * s,
        x + 0.10 * s, y + 0.13 * s,
        GOLD, 2
      ),
      line(
        x + 0.10 * s, y + 0.13 * s,
        x + 0.10 * s, y,
        GOLD, 2
      ),
      rr(
        0.32 * s, 0.23 * s,
        x, y - 0.09 * s,
        GOLD, GOLD, 1, 0.04 * s, 1.5
      ),
      line(
        x, y - 0.06 * s,
        x, y - 0.13 * s,
        CARD, 2
      )
    );
  }

  // Keep variable colours consistent, including inside equations.
  function formula(s, size, color, x, y,
    maxWidth = FW - 1.2, maxHeight = 0.85) {

    const tokens = s.trim().split(/\s+/);

    const objects = tokens.map(token => {
      let col = color;

      if (token === "x") col = X;
      if (token === "y") col = Y;
      if (token === "h") col = H;
      if (token === "s") col = MUTED;

      return T(token, size, col, true);
    });

    const gap = P ? 0.12 : 0.16;

    const width =
      objects.reduce((sum, o) => sum + o.getWidth(), 0) +
      gap * Math.max(0, objects.length - 1);

    const height = Math.max(
      ...objects.map(o => o.getHeight()),
      0.01
    );

    const factor = Math.min(
      1,
      maxWidth / Math.max(width, 0.01),
      maxHeight / height
    );

    let cursor = x - width * factor / 2;

    for (const o of objects) {
      o.scale(factor);
      const w = o.getWidth();
      o.moveTo(pt(cursor + w / 2, y));
      cursor += w + gap * factor;
    }

    return group(...objects);
  }

  // Scene transitions remove only objects registered on screen.
  let eqNow = null;
  let noteNow = null;

  function resetA(runTime = 0.4) {
    const animations = [...live].map(o => exit(o, runTime));
    eqNow = null;
    noteNow = null;
    return animations;
  }

  const RY = P ? 2.05 : 0.85;
  const EQY = P ? -3.45 : -1.85;
  const NOTEY = P ? -1.85 : -0.78;

  let eqY = EQY;
  let noteY = NOTEY;

  function eqA(s, color = INK, size = P ? 46 : 50) {
    const animations = [];

    if (eqNow) animations.push(exit(eqNow, 0.3));

    eqNow = s
      ? formula(s, size, color, 0, eqY, FW - 1.1, 0.92)
      : null;

    if (eqNow) animations.push(enter(eqNow, 0.5));

    return animations;
  }

  function noteA(s, color = MUTED) {
    const animations = [];

    if (noteNow) animations.push(exit(noteNow, 0.3));

    noteNow = s
      ? label(s, P ? 30 : 28, color, 0, noteY, FW - 1.0, 0.58)
      : null;

    if (noteNow) animations.push(enter(noteNow, 0.5));

    return animations;
  }

  // A five-space order box or a four-space standard-tray counter.
  // The first two trays always remain visibly reserved.
  function makeBoard(n = 5, y = RY, counter = false) {
    const spacing = P ? 1.32 : 1.65;
    const scale = P ? 0.92 : 1.12;
    const slotW = P ? 1.18 : 1.43;
    const slotH = P ? 1.08 : 1.13;
    const bx = k => (k - (n - 1) / 2) * spacing;

    const slots = Array.from({ length: n }, (_, k) =>
      rr(
        slotW, slotH, bx(k), y,
        MUTED, CARD, 0.65, 0.13, 1.5
      )
    );

    const promisedX = (bx(0) + bx(1)) / 2;
    const promisedW = spacing + slotW + 0.12;
    const extraX = (bx(2) + bx(n - 1)) / 2;
    const extraW = (n - 3) * spacing + slotW + 0.12;

    const promisedBox = rr(
      promisedW, slotH + 0.35,
      promisedX, y,
      GOLD, GOLD, 0.04, 0.18, 2.8
    );

    const extraBox = rr(
      extraW, slotH + 0.35,
      extraX, y,
      H, H, 0.04, 0.18, 2.2
    );

    const promisedName = label(
      "Promised: 2", P ? 29 : 30,
      GOLD, promisedX, y + 1.06,
      promisedW, 0.5
    );

    const extraName = label(
      counter ? "Extra spaces" : "Flexible spaces",
      P ? 27 : 29,
      H, extraX, y + 1.06,
      extraW, 0.5
    );

    const heading = label(
      counter ? "Standard-tray counter" : "Customer's order box",
      P ? 35 : 30,
      INK, 0, y + (P ? 2.15 : 1.8),
      FW - 1.1, 0.58
    );

    const promised = [0, 1].map(k =>
      tray(bx(k), y, X, scale)
    );

    const locks = [0, 1].map(k =>
      lock(bx(k), y + 0.46, 0.82)
    );

    return {
      slots,
      promised,
      locks,
      promisedBox,
      promisedName,
      extraBox,
      extraName,
      heading,
      bx,
      y,
      scale,
      addTray(k, color = X) {
        return tray(bx(k), y, color, scale);
      }
    };
  }

  function boardBaseA(b, reserved = true, flexible = true) {
    const animations = [
      ...b.slots.map(o => enter(o, 0.5)),
      enter(b.heading, 0.5),
      ...b.promised.map(o => enter(o, 0.6))
    ];

    if (reserved) {
      animations.push(
        enter(b.promisedBox, 0.5),
        enter(b.promisedName, 0.5),
        ...b.locks.map(o => enter(o, 0.5))
      );
    }

    if (flexible) {
      animations.push(
        enter(b.extraBox, 0.5),
        enter(b.extraName, 0.5)
      );
    }

    return animations;
  }

  // ============================================================
  // PART 1 — Separate the promised trays from the extra trays.
  // ============================================================

  let board = makeBoard();

  // 0 — Return to the promise.
  await until(S(0));
  await play(
    ...boardBaseA(board, false, false),
    ...noteA("At least 2 standard trays", GOLD)
  );

  // 1 — The original lower bound.
  await until(S(1));
  await play(
    ...eqA("x ≥ 2", X),
    pulse(board.promised[0], X),
    pulse(board.promised[1], X)
  );

  // 2 — Equality form requires non-negative variables.
  await until(S(2));
  await play(
    ...noteA("The new variable should start at zero"),
    pulse(eqNow, GOLD)
  );

  // 3 — Set aside the first two standard trays.
  await until(S(3));
  await play(
    enter(board.promisedBox, 0.6),
    enter(board.promisedName, 0.6),
    ...board.locks.map(o => enter(o, 0.6)),
    ...noteA("Set aside the promised trays first", GOLD)
  );

  // 4 — The locked trays are already promised.
  await until(S(4));
  await play(
    pulse(board.locks[0], GOLD),
    pulse(board.locks[1], GOLD),
    pulse(board.promisedName, GOLD)
  );

  // 5 — Count only the extra standard trays.
  await until(S(5));
  await play(
    enter(board.extraBox, 0.6),
    enter(board.extraName, 0.6),
    ...noteA("Count only the extra standard trays", H),
    ...eqA("Extra count = 0", H)
  );

  // 6 — Introduce h.
  await until(S(6));
  await play(
    ...noteA("h = number of extra standard trays", H),
    ...eqA("h ≥ 0", H),
    pulse(board.extraBox, H)
  );

  // 7 — Three standard trays in total.
  const third = board.addTray(2, X);

  await until(S(7));
  await play(
    enter(third, 0.65),
    ...noteA("3 standard trays in total"),
    ...eqA("x = 3", X)
  );

  // 8 — Three minus two leaves one extra tray.
  await until(S(8));
  await play(
    pulse(third, H),
    ...noteA("Remove the promised amount from the count"),
    ...eqA("3 − 2 = 1", H)
  );

  await until(mid(8, 0.62));
  await play(
    ...noteA("1 extra standard tray", H),
    ...eqA("h = 1", H)
  );

  // 9 — Build the substitution.
  await until(S(9));
  await play(
    pulse(board.promisedBox, GOLD),
    pulse(third, H),
    ...noteA("Promised trays + extra trays"),
    ...eqA("x = 2 + h", INK)
  );

  // 10 — Verify the substitution.
  await until(S(10));
  await play(
    ...noteA("2 promised + 1 extra", H),
    ...eqA("2 + 1 = 3", X)
  );

  // 11 — The lower bound is automatically respected.
  await until(S(11));
  await play(
    pulse(board.promisedBox, GOLD),
    ...noteA("The two promised trays are always there", GREEN),
    ...eqA("x = 2 + h", INK)
  );

  await until(mid(11, 0.65));
  await play(
    ...noteA("Because h ≥ 0, x can never be below 2", GREEN)
  );

  // 12 — The separate lower-bound rule is no longer needed.
  await until(S(12));
  await play(
    pulse(eqNow, GREEN),
    ...noteA("The promise is kept automatically", GREEN)
  );

  // ============================================================
  // PART 2 — Substitute x = 2 + h into the existing equations.
  // ============================================================

  // A compact visual reminder keeps the two locked trays visible
  // while the algebra occupies the centre of the stage.
  function substitutionStrip() {
    const sy = P ? 3.65 : 1.95;
    const a = P ? -2.55 : -2.9;
    const b = P ? -1.72 : -1.93;
    const ts = P ? 0.58 : 0.65;

    const reserved = rr(
      P ? 1.72 : 1.95,
      0.91,
      (a + b) / 2,
      sy,
      GOLD, GOLD, 0.04, 0.13, 2
    );

    const t1 = tray(a, sy, X, ts);
    const t2 = tray(b, sy, X, ts);
    const l1 = lock(a, sy + 0.32, 0.52);
    const l2 = lock(b, sy + 0.32, 0.52);

    const text = label(
      "2 promised trays + extra trays",
      P ? 25 : 28,
      INK,
      P ? 0.85 : 1.2,
      sy,
      P ? 4.05 : 6.1,
      0.55
    );

    return group(reserved, t1, t2, l1, l2, text);
  }

  const strip = substitutionStrip();

  const ALG_EQY = P ? -0.15 : 0.12;
  const ALG_NOTEY = P ? -2.6 : -1.65;

  function algebraFrame(s, color = H) {
    const cy = P ? 1.0 : 0.1;
    return group(
      rr(
        P ? 6.8 : 9.8,
        P ? 5.6 : 3.25,
        0, cy,
        color, CARD, 0.24, 0.23, 1.5
      ),
      label(
        s, P ? 29 : 30,
        color,
        0, P ? 2.65 : 1.23,
        FW - 1.6, 0.55
      )
    );
  }

  const orderFrame = algebraFrame("Exact order", Y);

  // 13 — Prepare to substitute into the exact order.
  await until(S(13));

  {
    const animations = resetA(0.4);
    eqY = ALG_EQY;
    noteY = ALG_NOTEY;

    await play(
      ...animations,
      enter(orderFrame, 0.6),
      enter(strip, 0.6),
      ...noteA("Replace x with 2 + h", H)
    );
  }

  // 14 — Original exact-order equation.
  await until(S(14));
  await play(
    ...eqA("x + y = 5", INK, P ? 49 : 56),
    ...noteA("Exactly 5 trays in the order")
  );

  // 15 — Substitute 2 + h for x.
  await until(S(15));
  await play(
    pulse(strip, GOLD),
    ...eqA("2 + h + y = 5", INK, P ? 49 : 56),
    ...noteA("Use 2 + h instead of x", H)
  );

  // 16 — Subtract two from both sides.
  await until(S(16));
  await play(
    ...eqA(
      "2 + h + y − 2 = 5 − 2",
      INK,
      P ? 43 : 48
    ),
    ...noteA("Subtract 2 from both sides", GOLD)
  );

  await until(mid(16, 0.62));
  await play(
    ...noteA("5 − 2 = 3", GOLD)
  );

  // 17 — Reveal the simplified exact-order equation alone.
  const orderResultBox = rr(
    P ? 5.9 : 6.0,
    P ? 1.55 : 1.25,
    0, ALG_EQY,
    GREEN, GREEN, 0.06, 0.19, 2.5
  );

  await until(S(17));
  await play(
    enter(orderResultBox, 0.5),
    ...eqA("h + y = 3", GREEN, P ? 55 : 62),
    ...noteA("The remaining order needs 3 trays", GREEN)
  );

  // 18 — Now use the standard-tray counter equation.
  const counterFrame = algebraFrame("Standard-tray counter", X);

  await until(S(18));
  await play(
    exit(orderResultBox, 0.3),
    exit(orderFrame, 0.35),
    enter(counterFrame, 0.5),
    ...eqA("x + s = 4", INK, P ? 49 : 56),
    ...noteA("Filled spaces + empty spaces = 4")
  );

  // 19 — Use the same substitution again.
  await until(S(19));
  await play(
    pulse(strip, GOLD),
    ...eqA("2 + h + s = 4", INK, P ? 49 : 56),
    ...noteA("Replace x with 2 + h", H)
  );

  // 20 — Subtract two from both sides.
  await until(S(20));
  await play(
    ...eqA(
      "2 + h + s − 2 = 4 − 2",
      INK,
      P ? 43 : 48
    ),
    ...noteA("Subtract 2 from both sides", GOLD)
  );

  await until(mid(20, 0.62));
  await play(
    ...noteA("4 − 2 = 2", GOLD)
  );

  // 21 — Reveal the simplified counter equation.
  const counterResultBox = rr(
    P ? 5.9 : 6.0,
    P ? 1.55 : 1.25,
    0, ALG_EQY,
    GREEN, GREEN, 0.06, 0.19, 2.5
  );

  await until(S(21));
  await play(
    enter(counterResultBox, 0.5),
    ...eqA("h + s = 2", GREEN, P ? 55 : 62),
    ...noteA("2 counter spaces remain after the promise", GREEN)
  );

  // ============================================================
  // PART 3 — Check the two transformed equations.
  // ============================================================

  // 22 — Return to the plan h = 1, y = 2, s = 1.
  await until(S(22));

  {
    const animations = resetA(0.4);

    eqY = EQY;
    noteY = NOTEY;

    board = makeBoard();

    const extraStandard = board.addTray(2, X);
    const rich1 = board.addTray(3, Y);
    const rich2 = board.addTray(4, Y);

    await play(
      ...animations,
      ...boardBaseA(board),
      enter(extraStandard, 0.6),
      enter(rich1, 0.6),
      enter(rich2, 0.6),
      ...noteA("Test our plan: 3 standard and 2 rich trays"),
      ...eqA("h = 1     y = 2     s = 1", INK, P ? 39 : 45)
    );
  }

  // 23 — Verify the exact-order rule.
  await until(S(23));
  await play(
    ...eqA("h + y = 3", GREEN),
    ...noteA("Check the remaining order", GREEN),
    pulse(board.extraBox, H)
  );

  await until(mid(23, 0.48));
  await play(
    ...eqA("1 + 2 = 3", GREEN),
    ...noteA("Correct: 1 extra standard + 2 rich trays", GREEN)
  );

  // 24 — Verify the counter rule with a four-space counter.
  await until(S(24));

  {
    const animations = resetA(0.4);

    board = makeBoard(4, RY, true);

    const extraStandard = board.addTray(2, X);

    const emptySpace = rr(
      P ? 1.18 : 1.43,
      P ? 1.08 : 1.13,
      board.bx(3), board.y,
      X, X, 0.16, 0.13, 2.5
    );

    const emptyLabel = label(
      "s = 1", 24, X,
      board.bx(3), board.y,
      P ? 1.05 : 1.28, 0.4
    );

    await play(
      ...animations,
      ...boardBaseA(board),
      enter(extraStandard, 0.55),
      enter(emptySpace, 0.55),
      enter(emptyLabel, 0.55),
      ...eqA("h + s = 2", GREEN),
      ...noteA("Check the remaining counter spaces")
    );

    await until(mid(24, 0.52));
    await play(
      ...eqA("1 + 1 = 2", GREEN),
      ...noteA("Correct: 1 extra tray + 1 empty space", GREEN),
      pulse(emptySpace, X)
    );
  }

  // ============================================================
  // PART 4 — YOUR TURN: a new plan with four standard trays.
  // ============================================================

  // 25 — Present the task without revealing h or y.
  let fourth;
  let fifth;

  await until(S(25));

  {
    const animations = resetA(0.4);

    board = makeBoard();

    const thirdStandard = board.addTray(2, X);
    fourth = board.addTray(3, X);

    await play(
      ...animations,
      ...boardBaseA(board),
      enter(thirdStandard, 0.6),
      enter(fourth, 0.6),
      ...noteA("4 standard trays. Find h, then y.", H),
      ...eqA("h + y = 3", INK)
    );
  }

  // 26 — Seven seconds of silence.
  // The task card stays below the visible order box.
  // Fourteen dots disappear at equal intervals.
  const turnY = P ? -2.45 : -1.28;
  const turnW = P ? 6.9 : 10.1;
  const turnH = P ? 3.75 : 2.0;
  const ringX = P ? 2.17 : 3.8;
  const ringY = P ? turnY - 0.45 : turnY;
  const textX = P ? -0.75 : -0.65;
  const ringR = P ? 0.77 : 0.66;

  const turnCard = group(
    rr(
      turnW, turnH,
      0, turnY,
      GOLD, CARD, 1, 0.22, 2.5
    ),
    label(
      "YOUR TURN",
      P ? 35 : 31,
      GOLD, 0,
      turnY + (P ? 1.30 : 0.67),
      turnW - 0.7, 0.5
    ),
    label(
      "x = 4",
      P ? 43 : 38,
      X, textX,
      turnY + (P ? 0.48 : 0.05),
      P ? 4.5 : 6.3, 0.58
    ),
    label(
      "Find h, then y.",
      P ? 32 : 29,
      INK, textX,
      turnY - (P ? 0.25 : 0.43),
      P ? 4.5 : 6.3, 0.48
    ),
    formula(
      "h + y = 3",
      P ? 34 : 30,
      INK, textX,
      turnY - (P ? 1.0 : 0.78),
      P ? 4.5 : 6.3, 0.46
    ),
    label(
      "Think",
      P ? 20 : 19,
      MUTED, ringX, ringY,
      1.05, 0.32
    )
  );

  const DOT_COUNT = 14;

  const dots = Array.from({ length: DOT_COUNT }, (_, k) => {
    const a = Math.PI / 2 - k * 2 * Math.PI / DOT_COUNT;
    const d = P ? 0.115 : 0.10;

    return rr(
      d, d,
      ringX + ringR * Math.cos(a),
      ringY + ringR * Math.sin(a),
      GOLD, GOLD, 1, d * 0.45, 1
    );
  });

  await until(S(26));

  {
    const animations = [];

    if (eqNow) {
      animations.push(exit(eqNow, 0.25));
      eqNow = null;
    }

    if (noteNow) {
      animations.push(exit(noteNow, 0.25));
      noteNow = null;
    }

    await play(
      ...animations,
      enter(turnCard, 0.35),
      ...dots.map(o => enter(o, 0.35))
    );

    const duration = E(26) - S(26);

    for (let k = 0; k < DOT_COUNT; k++) {
      await until(
        S(26) + duration * (k + 0.75) / DOT_COUNT
      );

      await play(exit(dots[k], 0.12));
    }
  }

  // ============================================================
  // PART 5 — Reveal the solution step by step.
  // ============================================================

  // 27 — Four minus two gives h = 2.
  await until(S(27));
  await play(
    exit(turnCard, 0.35),
    pulse(board.promisedBox, GOLD),
    ...noteA("Subtract the 2 promised trays", H),
    ...eqA("4 − 2 = 2", H)
  );

  await until(mid(27, 0.64));
  await play(
    ...noteA("2 extra standard trays", H),
    ...eqA("h = 2", H),
    pulse(board.extraBox, H)
  );

  // 28 — Solve for y.
  fifth = board.addTray(4, Y);

  await until(S(28));
  await play(
    ...noteA("Use h = 2 in the remaining order"),
    ...eqA("2 + y = 3", INK)
  );

  await until(mid(28, 0.50));
  await play(
    ...eqA("y = 3 − 2", Y)
  );

  await until(mid(28, 0.77));
  await play(
    enter(fifth, 0.5),
    ...noteA("1 rich tray", Y),
    ...eqA("y = 1", Y)
  );

  // 29 — Verify the original five-tray order.
  await until(S(29));
  await play(
    pulse(fifth, Y),
    ...eqA("4 + 1 = 5", GREEN),
    ...noteA("4 standard + 1 rich: the exact order", GREEN)
  );

  // 30 — Verify the counter is full.
  await until(S(30));

  {
    const animations = resetA(0.4);

    board = makeBoard(4, RY, true);

    const extra1 = board.addTray(2, X);
    const extra2 = board.addTray(3, X);

    await play(
      ...animations,
      ...boardBaseA(board),
      enter(extra1, 0.55),
      enter(extra2, 0.55),
      ...noteA("Check the remaining counter spaces"),
      ...eqA("2 + s = 2", INK)
    );

    await until(mid(30, 0.52));
    await play(
      ...eqA("s = 0", GREEN),
      ...noteA("All 4 standard-tray spaces are filled", GREEN),
      pulse(extra1, X),
      pulse(extra2, X)
    );
  }

  // ============================================================
  // PART 6 — Calm recap and transition to the cost objective.
  // ============================================================

  // 31 — Remember the meaning of the new variable.
  await until(S(31));
  await play(
    pulse(board.extraBox, H),
    ...noteA("Count only the extra amount", H),
    ...eqA("h = x − 2", INK)
  );

  // 32 — State the general lower-bound substitution.
  await until(S(32));
  await play(
    pulse(board.promisedBox, GOLD),
    ...eqA("x = minimum + h", INK, P ? 43 : 50),
    ...noteA("h ≥ 0 — the new variable starts at zero", GREEN)
  );

  // 33 — Prepare the next step without introducing new numbers.
  await until(S(33));
  await play(
    ...eqA("x = 2 + h", INK),
    ...noteA("Next: the cost of the order", GOLD)
  );

  await until(Math.max(
    S(LAST) + 0.8,
    E(LAST) - 0.55
  ));

  const finalAnimations = resetA(0.5);

  if (finalAnimations.length) {
    await play(...finalAnimations);
  }
}
