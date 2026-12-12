// STEP 02
export default async function (L) {
  const { M, S, E, until, play, T, P, FW, FH, C } = L;

  // V67 — Buy Only What Is Missing
  // Standalone reconstruction of the STEP 01 decision tree.
  // The seven-second countdown assumes the narration pause
  // between S(7) and S(8) is at least seven seconds.
  // Runtime rendering has not been verified.

  const BLUE = C.cyan;
  const GOLD = C.amber;
  const ORANGE = '#FFA35C';
  const INK = C.ink;
  const MUTED = C.muted;
  const GREEN = C.green;

  const pt = (x, y) => [x, y, 0];

  const text = (s, size, color, x, y, maxW = 10) => {
    const t = T(s, size, color, true);
    if (t.getWidth() > maxW) t.scale(maxW / t.getWidth());
    t.moveTo(pt(x, y));
    return t;
  };

  const rect = (x, y, w, h, color, fill = C.card,
                opacity = 0.95, radius = 0.16, sw = 2) => {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth: sw
    });
    r.setFill(fill, opacity);
    r.moveTo(pt(x, y));
    return r;
  };

  const line = (x1, y1, x2, y2, color = MUTED, sw = 2) =>
    new M.Line({
      start: pt(x1, y1),
      end: pt(x2, y2),
      color,
      strokeWidth: sw
    });

  const fi = (o, runTime = 0.65) =>
    new M.FadeIn(o, { runTime });

  const fo = (o, runTime = 0.55) =>
    new M.FadeOut(o, { runTime });

  const indicate = (o, color = BLUE) =>
    new M.Indicate(o, { color, runTime: 1.1 });

  // Track visible top-level objects. Objects that have been
  // faded out are removed from this set.
  const live = new Set();

  async function enter(...objects) {
    objects.forEach(o => live.add(o));
    await play(...objects.map(o => fi(o)));
  }

  async function leave(...objects) {
    const visible = objects.filter(o => live.has(o));
    if (!visible.length) return;

    await play(...visible.map(o => fo(o)));
    visible.forEach(o => live.delete(o));
  }

  async function replace(oldObject, newObject) {
    if (oldObject) await leave(oldObject);
    await enter(newObject);
    return newObject;
  }

  // --------------------------------------------------
  // Workshop artwork — identical to STEP 01.
  // --------------------------------------------------

  function kit(x, y, s = 1, color = BLUE) {
    const body = rect(
      x, y, 1.12 * s, 0.90 * s,
      color, color, 0.20, 0.09 * s, 2.5
    );

    const lid = rect(
      x, y + 0.35 * s, 1.20 * s, 0.23 * s,
      color, color, 0.52, 0.06 * s, 1.5
    );

    const tape = rect(
      x, y + 0.30 * s, 0.17 * s, 0.31 * s,
      INK, INK, 0.72, 0.025 * s, 0
    );

    const label = rect(
      x, y - 0.10 * s, 0.63 * s, 0.28 * s,
      color, C.card, 0.95, 0.035 * s, 1
    );

    const word = text(
      'KIT', 17 * s, color,
      x, y - 0.10 * s, 0.52 * s
    );

    return new M.VGroup(body, lid, tape, label, word);
  }

  function shelf(x, y, w, depth = 0.48) {
    return new M.VGroup(
      rect(
        x, y, w, 0.17,
        MUTED, MUTED, 0.44, 0.035, 1.5
      ),
      line(
        x - w * 0.43, y - 0.08,
        x - w * 0.43, y - depth,
        MUTED, 4
      ),
      line(
        x + w * 0.43, y - 0.08,
        x + w * 0.43, y - depth,
        MUTED, 4
      )
    );
  }

  function envelope(x, y, s = 1, open = false) {
    const w = 1.62 * s;
    const h = 1.02 * s;
    const parts = [];

    if (open) {
      parts.push(
        line(
          x - w / 2, y + h / 2,
          x, y + 0.96 * s,
          GOLD, 2.2
        ),
        line(
          x, y + 0.96 * s,
          x + w / 2, y + h / 2,
          GOLD, 2.2
        ),
        rect(
          x, y + 0.45 * s,
          1.10 * s, 0.68 * s,
          INK, C.card, 1, 0.04 * s, 1.5
        )
      );
    }

    parts.push(
      rect(
        x, y, w, h,
        GOLD, C.card, 1, 0.08 * s, 2.2
      )
    );

    const foldY = open ? y - 0.36 * s : y - 0.10 * s;

    parts.push(
      line(
        x - w / 2 + 0.08 * s,
        y + h / 2 - 0.06 * s,
        x, foldY, GOLD, 2
      ),
      line(
        x, foldY,
        x + w / 2 - 0.08 * s,
        y + h / 2 - 0.06 * s,
        GOLD, 2
      )
    );

    if (!open) {
      const seal = new M.Circle({
        radius: 0.11 * s,
        color: GOLD
      });
      seal.setFill(GOLD, 0.95);
      seal.moveTo(pt(x, foldY));
      parts.push(seal);
    }

    return new M.VGroup(...parts);
  }

  function bill(x, y) {
    return new M.VGroup(
      rect(x, y, 1.76, 0.69, BLUE, BLUE, 0.10, 0.12, 2),
      text('4 coins', 25, BLUE, x, y + 0.10, 1.54),
      text('PAID TODAY', 11, BLUE, x, y - 0.19, 1.54)
    );
  }

  function slot(x, y, color = MUTED) {
    return rect(
      x, y, 0.96, 0.88,
      color, color, 0.045, 0.10, 1.8
    );
  }

  function customer(x, y, s = 1) {
    const head = new M.Circle({
      radius: 0.14 * s,
      color: GREEN
    });
    head.setFill(GREEN, 0.90);
    head.moveTo(pt(x, y + 0.22 * s));

    const body = new M.Arc({
      radius: 0.26 * s,
      startAngle: 0,
      angle: Math.PI,
      color: GREEN
    });
    body.setFill(GREEN, 0.80);
    body.moveTo(pt(x, y - 0.04 * s));

    return new M.VGroup(head, body);
  }

  // --------------------------------------------------
  // Shared decision-tree layout.
  // --------------------------------------------------

  const RX = P ? 0 : -4.65;
  const RY = P ? 3.70 : 0;
  const RW = P ? 4.50 : 3.30;
  const RH = P ? 2.55 : 3.45;

  const BX = P ? 0.35 : 2.30;
  const BW = P ? 6.10 : 7.40;
  const BH = P ? 2.75 : 2.40;

  const UY = P ? 0.35 : 1.43;
  const DY = P ? -3.12 : -1.43;

  const rootKitY = RY + (P ? 0.17 : 0.47);
  const rootBillY = RY + (P ? -0.83 : -1.03);
  const rootOffset = P ? 0.67 : 0.66;
  const rootScale = P ? 0.78 : 0.91;

  const billX = BX - (P ? 1.94 : 2.43);
  const envX = BX + (P ? 1.63 : 2.00);
  const workX = BX + (P ? 0.99 : 1.03);

  const billW = P ? 1.95 : 2.45;
  const workW = P ? 3.70 : 4.40;

  const root = new M.VGroup(
    rect(
      RX, RY, RW, RH,
      BLUE, C.card, 0.72, 0.20, 2
    ),

    text(
      'RESERVE TODAY', 20, BLUE,
      RX, RY + RH / 2 - 0.31, RW - 0.42
    ),

    shelf(
      RX, rootKitY - 0.46 * rootScale - 0.07,
      P ? 2.76 : 2.82, 0.17
    ),

    kit(RX - rootOffset, rootKitY, rootScale),
    kit(RX + rootOffset, rootKitY, rootScale)
  );

  const rootBill = bill(RX, rootBillY);

  const rootNote = text(
    'ONE RESERVATION', 19, BLUE,
    RX, RY - RH / 2 - 0.28,
    P ? 4.5 : 3.7
  );

  const leftEdge = BX - BW / 2;
  const rootPort = P ? RX - RW / 2 : RX + RW / 2;
  const forkX = P ? -3.38 : -2.23;

  const trunk = line(rootPort, RY, forkX, RY, BLUE, 3);

  const branchStem = P
    ? new M.VGroup(
        trunk,
        line(forkX, RY, forkX, UY, MUTED, 2.7),
        line(forkX, UY, forkX, DY, MUTED, 2.7)
      )
    : new M.VGroup(
        trunk,
        line(forkX, RY, forkX, UY, MUTED, 2.7),
        line(forkX, RY, forkX, DY, MUTED, 2.7)
      );

  const upperLink = line(
    forkX, UY, leftEdge, UY, MUTED, 2.7
  );

  const lowerLink = line(
    forkX, DY, leftEdge, DY, MUTED, 2.7
  );

  const forkDot = new M.Circle({
    radius: 0.085,
    color: BLUE
  });
  forkDot.setFill(BLUE, 1);
  forkDot.moveTo(pt(forkX, P ? UY : RY));

  const tree = new M.VGroup(
    branchStem, upperLink, lowerLink, forkDot
  );

  function branch(y) {
    const dividerX = BX - (P ? 0.85 : 1.00);

    return {
      y,

      frame: rect(
        BX, y, BW, BH,
        MUTED, C.card, 0.66, 0.19, 1.7
      ),

      divider: line(
        dividerX, y + BH / 2 - 0.35,
        dividerX, y - BH / 2 + 0.35,
        MUTED, 1.5
      ),

      bill: bill(billX, y),

      env: envelope(envX, y - 0.10, 0.83, false),

      chance: text(
        '½ chance', 19, GOLD,
        envX, y + BH / 2 - 0.29, 2.4
      )
    };
  }

  const upper = branch(UY);
  const lower = branch(DY);

  let focus = null;
  let focusLink = null;

  async function focusOn(y) {
    if (focus) await leave(focus, focusLink);

    focus = rect(
      BX, y, BW, BH,
      BLUE, C.card, 0, 0.19, 3
    );

    focusLink = line(
      forkX, y, leftEdge, y, BLUE, 3.4
    );

    await enter(focus, focusLink);
  }

  function heading(s, y, color = INK) {
    return text(
      s, P ? 23 : 25, color,
      workX, y + BH / 2 - 0.34, workW - 0.15
    );
  }

  function arithmetic(s, y, color = INK, dy = -0.70) {
    return text(
      s, 23, color,
      billX, y + dy, billW
    );
  }

  // --------------------------------------------------
  // 0 — Open the upper envelope: one order.
  // --------------------------------------------------

  await until(S(0));

  await enter(
    root, rootBill, rootNote, tree,
    upper.frame, upper.divider, upper.bill,
    upper.env, upper.chance,
    lower.frame, lower.divider, lower.bill,
    lower.env, lower.chance
  );

  await focusOn(UY);

  await play(
    new M.Transform(
      upper.env,
      envelope(envX, UY - 0.10, 0.83, true),
      { runTime: 0.80 }
    )
  );

  const upperOrder = text(
    '1 order', 26, INK,
    BX + (P ? 0.10 : 0.20),
    UY - 0.10,
    P ? 1.65 : 2.05
  );

  await enter(upperOrder);

  // --------------------------------------------------
  // 1 — Move one reserved kit to the customer.
  // Keep the other kit physically on the shelf.
  // --------------------------------------------------

  const customerX = workX - (P ? 1.04 : 1.12);
  const spareX = workX + (P ? 0.97 : 1.05);
  const supplyX = workX + (P ? 0.51 : 0.56);
  const upperKitY = UY - 0.08;
  const upperScale = 0.66;

  let upperHead = heading('1 order', UY);

  const customerSlot = slot(
    customerX, upperKitY, GREEN
  );

  const customerIcon = customer(
    customerX - 0.61,
    upperKitY + 0.03,
    0.72
  );

  const supplyShelf = shelf(
    supplyX, upperKitY - 0.36, 1.91, 0.18
  );

  const usedKit = kit(
    supplyX - 0.44, upperKitY, upperScale
  );

  const spareKit = kit(
    supplyX + 0.44, upperKitY, upperScale
  );

  const customerLabel = text(
    'FILLED', 15, GREEN,
    customerX, UY - 0.84, 1.70
  );

  let spareLabel = text(
    'RESERVED', 15, BLUE,
    supplyX, UY - 0.84, 1.80
  );

  await until(S(1));

  await leave(
    upper.env, upper.chance, upperOrder
  );

  await enter(
    upperHead, customerSlot,
    customerIcon, supplyShelf,
    usedKit, spareKit, spareLabel
  );

  await play(
    new M.Transform(
      usedKit,
      kit(customerX, upperKitY, upperScale),
      { pathArc: 0.42, runTime: 1.45 }
    )
  );

  await enter(customerLabel);

  // 2 — One spare kit. It produces no refund.
  await until(S(2));

  upperHead = await replace(
    upperHead,
    heading('2 − 1 = 1 spare', UY, BLUE)
  );

  spareLabel = await replace(
    spareLabel,
    text(
      'NO VALUE', 16, GOLD,
      spareX, UY - 0.84, 1.70
    )
  );

  await play(indicate(spareKit, GOLD));

  // 3 — No extra purchase is necessary.
  await until(S(3));

  await play(
    new M.Transform(
      upper.bill,
      bill(billX, UY + 0.40),
      { runTime: 0.65 }
    )
  );

  let upperExtra = arithmetic(
    '0 extra kits', UY, GREEN, -0.33
  );

  await enter(upperExtra);

  // 4 — Zero extra cost. The total remains four coins.
  await until(S(4));

  upperExtra = await replace(
    upperExtra,
    arithmetic('0 × 5 = 0', UY, GREEN, -0.33)
  );

  let upperTotal = arithmetic(
    '4 + 0 = 4', UY, INK, -0.82
  );

  await enter(upperTotal);
  await play(indicate(upperTotal, GREEN));

  // --------------------------------------------------
  // 5 — Lower path: three orders, two reserved kits.
  // --------------------------------------------------

  await until(S(5));

  await focusOn(DY);

  await play(
    new M.Transform(
      lower.env,
      envelope(envX, DY - 0.10, 0.83, true),
      { runTime: 0.80 }
    )
  );

  const lowerOrder = text(
    '3 orders', 26, INK,
    BX + (P ? 0.10 : 0.20),
    DY - 0.10,
    P ? 1.65 : 2.05
  );

  await enter(lowerOrder);

  const pitch = P ? 0.99 : 1.14;
  const slotY = DY - 0.03;
  const slotXs = [
    workX - pitch,
    workX,
    workX + pitch
  ];

  const lowerSlots = slotXs.map(
    (x, i) => slot(x, slotY, i < 2 ? BLUE : MUTED)
  );

  const lowerKit1 = kit(
    slotXs[0], slotY, 0.67, BLUE
  );

  const lowerKit2 = kit(
    slotXs[1], slotY, 0.67, BLUE
  );

  let lowerHead = heading('3 orders', DY);

  let lowerStatus = text(
    '2 reserved kits', 18, BLUE,
    workX, DY - 0.86, workW - 0.20
  );

  await until(S(5) + 2.1);

  await leave(
    lower.env, lower.chance, lowerOrder
  );

  await enter(lowerHead, ...lowerSlots);

  live.add(lowerKit1);
  live.add(lowerKit2);

  await play(
    new M.LaggedStart(
      [fi(lowerKit1), fi(lowerKit2)],
      { lagRatio: 0.24, runTime: 1.05 }
    )
  );

  await enter(lowerStatus);

  // --------------------------------------------------
  // 6–7 — Learner task and seven-second countdown.
  //
  // Temporarily use the upper branch as the task-card area.
  // The lower branch remains visible: two blue kits and
  // three order spaces. No answer is revealed.
  // --------------------------------------------------

  const upperContents = [
    upper.divider,
    upper.bill,
    upperHead,
    customerSlot,
    customerIcon,
    supplyShelf,
    usedKit,
    spareKit,
    customerLabel,
    spareLabel,
    upperExtra,
    upperTotal
  ];

  const ringX = BX + BW / 2 - 0.96;
  const ringY = UY - 0.04;

  const taskTextX = BX - 0.72;
  const taskTextW = BW - 2.15;

  const task = new M.VGroup(
    rect(
      BX, UY,
      BW - 0.20, BH - 0.20,
      GOLD, C.card, 1, 0.18, 2.4
    ),

    text(
      'YOUR TURN', 19, GOLD,
      taskTextX, UY + 0.74,
      taskTextW
    ),

    text(
      'How many kits are missing?',
      P ? 25 : 28, INK,
      taskTextX, UY + 0.24,
      taskTextW
    ),

    text(
      'What is the total bill?',
      P ? 25 : 28, INK,
      taskTextX, UY - 0.23,
      taskTextW
    ),

    text(
      '5 coins per missing kit',
      18, ORANGE,
      taskTextX, UY - 0.77,
      taskTextW
    )
  );

  await until(S(6));

  await leave(...upperContents);
  await enter(task);

  // Countdown ring built from seven equal arc-like segments.
  // Each segment consists of short line chords.
  // This avoids relying on undocumented angle trackers,
  // updaters, or asynchronous browser timers.

  const R = 0.61;
  const N = 7;
  const GAP = 0.065;
  const CHORDS = 10;

  const countdownTrack = new M.Circle({
    radius: R,
    color: MUTED,
    strokeWidth: 3
  });
  countdownTrack.setFill(C.card, 0);
  countdownTrack.moveTo(pt(ringX, ringY));

  function ringSegment(k) {
    const span = 2 * Math.PI / N;

    const a0 = Math.PI / 2 - k * span - GAP / 2;
    const a1 = Math.PI / 2 - (k + 1) * span + GAP / 2;

    const chords = [];

    for (let j = 0; j < CHORDS; j++) {
      const a = a0 + (a1 - a0) * j / CHORDS;
      const b = a0 + (a1 - a0) * (j + 1) / CHORDS;

      chords.push(
        line(
          ringX + R * Math.cos(a),
          ringY + R * Math.sin(a),
          ringX + R * Math.cos(b),
          ringY + R * Math.sin(b),
          GOLD, 6
        )
      );
    }

    return new M.VGroup(...chords);
  }

  const ringSegments = Array.from(
    { length: N },
    (_, k) => ringSegment(k)
  );

  const timerLabel = text(
    'SECONDS', 12, MUTED,
    ringX, ringY - 0.86, 1.40
  );

  const timerNumber = text(
    '7', 36, GOLD,
    ringX, ringY, 0.85
  );

  // 7 — Seven seconds of learner thinking time.
  await until(S(7));

  const pauseStart = S(7);

  [
    countdownTrack,
    timerLabel,
    timerNumber,
    ...ringSegments
  ].forEach(o => live.add(o));

  await play(
    fi(countdownTrack, 0.20),
    fi(timerLabel, 0.20),
    fi(timerNumber, 0.20),
    ...ringSegments.map(o => fi(o, 0.20))
  );

  // All seven ticks are tied to the narration clock.
  // No concurrent play() calls.
  for (let elapsed = 1; elapsed <= 7; elapsed++) {
    await until(pauseStart + elapsed - 0.20);

    const segment = ringSegments[elapsed - 1];
    const remaining = 7 - elapsed;

    const nextNumber = text(
      String(remaining), 36, GOLD,
      ringX, ringY, 0.85
    );

    await play(
      fo(segment, 0.20),
      new M.Transform(
        timerNumber,
        nextNumber,
        { runTime: 0.20 }
      )
    );

    live.delete(segment);
  }

  // --------------------------------------------------
  // 8 — Reveal the missing kit.
  // 3 − 2 = 1, followed by one orange purchase.
  // --------------------------------------------------

  await until(S(8));

  await leave(
    task,
    countdownTrack,
    timerNumber,
    timerLabel
  );

  // Restore the completed upper branch.
  await enter(...upperContents);

  lowerHead = await replace(
    lowerHead,
    heading('3 − 2 = 1 missing', DY, ORANGE)
  );

  await play(
    indicate(lowerSlots[2], ORANGE)
  );

  // The orange kit enters the third space smoothly.
  const purchaseStartX = slotXs[2];
  const purchaseStartY = slotY + 0.29;

  const purchasedKit = kit(
    purchaseStartX,
    purchaseStartY,
    0.67,
    ORANGE
  );

  await leave(lowerStatus);

  await play(
    new M.Transform(
      lowerSlots[2],
      slot(slotXs[2], slotY, ORANGE),
      { runTime: 0.55 }
    )
  );

  await enter(purchasedKit);

  await play(
    new M.Transform(
      purchasedKit,
      kit(slotXs[2], slotY, 0.67, ORANGE),
      { runTime: 0.75 }
    )
  );

  const reservedLabel = text(
    '2 reserved',
    17, BLUE,
    (slotXs[0] + slotXs[1]) / 2,
    DY - 0.86,
    P ? 1.90 : 2.20
  );

  const purchasedLabel = text(
    '1 extra',
    17, ORANGE,
    slotXs[2],
    DY - 0.86,
    1.15
  );

  await enter(reservedLabel, purchasedLabel);

  // --------------------------------------------------
  // 9 — One extra kit costs five coins.
  // Four already paid plus five gives nine.
  // --------------------------------------------------

  await until(S(9));

  await play(
    new M.Transform(
      lower.bill,
      bill(billX, DY + 0.40),
      { runTime: 0.65 }
    )
  );

  let lowerExtra = arithmetic(
    '1 × 5 = 5', DY, ORANGE, -0.33
  );

  await enter(lowerExtra);

  await play(indicate(purchasedKit, ORANGE));

  let lowerTotal = arithmetic(
    '4 + 5 = 9', DY, INK, -0.82
  );

  await enter(lowerTotal);
  await play(indicate(lowerTotal, ORANGE));

  // --------------------------------------------------
  // 10 — Both paths share the same initial payment.
  // Only the three-order path adds a purchase.
  // --------------------------------------------------

  await until(S(10));

  await leave(focus, focusLink);
  focus = null;
  focusLink = null;

  await play(
    indicate(rootBill, BLUE),
    indicate(upper.bill, BLUE),
    indicate(lower.bill, BLUE)
  );

  // Replace the multiplication with direct extra-cost labels.
  upperExtra = await replace(
    upperExtra,
    arithmetic('+ 0 coins', UY, GREEN, -0.33)
  );

  lowerExtra = await replace(
    lowerExtra,
    arithmetic('+ 5 coins', DY, ORANGE, -0.33)
  );

  await play(
    indicate(lowerExtra, ORANGE),
    indicate(purchasedKit, ORANGE)
  );

  // --------------------------------------------------
  // 11 — Two possible bills, four and nine coins.
  // Leave expected cost for STEP 03.
  // --------------------------------------------------

  function totalBadge(x, y, amount, color) {
    const w = P ? 1.98 : 2.34;

    return new M.VGroup(
      rect(
        x, y, w, 0.71,
        color, color, 0.09, 0.12, 2.3
      ),

      text(
        amount, 29, color,
        x, y + 0.10, w - 0.16
      ),

      text(
        'TOTAL BILL', 11, color,
        x, y - 0.20, w - 0.16
      )
    );
  }

  const finalUpper = totalBadge(
    billX, UY - 0.64,
    '4 coins', BLUE
  );

  const finalLower = totalBadge(
    billX, DY - 0.64,
    '9 coins', ORANGE
  );

  await until(S(11));

  await leave(
    upperExtra, lowerExtra,
    upperTotal, lowerTotal
  );

  await enter(finalUpper, finalLower);

  const upperOutline = rect(
    BX, UY, BW, BH,
    BLUE, C.card, 0, 0.19, 2
  );

  const lowerOutline = rect(
    BX, DY, BW, BH,
    ORANGE, C.card, 0, 0.19, 2
  );

  await enter(upperOutline, lowerOutline);

  await play(
    indicate(finalUpper, BLUE),
    indicate(finalLower, ORANGE)
  );

  // Hold the final two bills long enough to read.
  // Fade everything out before the expected-cost scene.
  await until(Math.max(S(11), E(11) - 0.85));

  const remainingObjects = [...live];

  if (remainingObjects.length) {
    await play(
      ...remainingObjects.map(o => fo(o, 0.70))
    );
  }

  live.clear();
}
