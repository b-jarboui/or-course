// STEP 05
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // ============================================================
  // V67 — Price Knowing the Order Early
  // Responsive landscape / portrait composition.
  // Engine API follows the supplied reference; runtime not tested.
  // ============================================================

  const BLUE = C.cyan;
  const ORANGE = C.amber;
  const GREEN = C.green;
  const PINK = '#F497C0';
  const VIOLET = C.violet;
  const INK = C.ink;
  const MUTED = C.muted;

  const at = (x, y) => [x, y, 0];
  const group = (...items) => new M.VGroup(...items);
  const fi = (m, t = 0.55) => new M.FadeIn(m, { runTime: t });
  const fo = (m, t = 0.45) => new M.FadeOut(m, { runTime: t });

  const stage = new Set();

  function text(s, size, color, x, y, bold = false, maxW = FW - 1.2) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxW) t.scale(maxW / t.getWidth());
    t.moveTo(at(x, y));
    return t;
  }

  function rect(x, y, w, h, color, opacity = 0.12, sw = 1.8, radius = 0.16) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth: sw
    });
    r.setFill(color, opacity);
    r.moveTo(at(x, y));
    return r;
  }

  function panel(x, y, w, h, color = MUTED) {
    const r = rect(x, y, w, h, color, 0, 1.5);
    r.setFill(C.card, 0.96);
    return r;
  }

  function line(x1, y1, x2, y2, color = MUTED, sw = 2) {
    return new M.Line({
      start: at(x1, y1),
      end: at(x2, y2),
      color,
      strokeWidth: sw
    });
  }

  function dot(x, y, r, color, opacity = 1) {
    const d = new M.Circle({ radius: r, color, strokeWidth: 1 });
    d.setFill(color, opacity);
    d.moveTo(at(x, y));
    return d;
  }

  function arrow(x1, y1, x2, y2, color = MUTED, sw = 2.5) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const h = 0.15;
    return group(
      line(x1, y1, x2, y2, color, sw),
      line(
        x2, y2,
        x2 - h * Math.cos(a - Math.PI / 6),
        y2 - h * Math.sin(a - Math.PI / 6),
        color, sw
      ),
      line(
        x2, y2,
        x2 - h * Math.cos(a + Math.PI / 6),
        y2 - h * Math.sin(a + Math.PI / 6),
        color, sw
      )
    );
  }

  async function appear(...items) {
    if (!items.length) return;
    items.forEach(m => stage.add(m));
    await play(...items.map(m => fi(m)));
  }

  async function disappear(...items) {
    const live = items.filter(m => m && stage.has(m));
    if (!live.length) return;
    await play(...live.map(m => fo(m)));
    live.forEach(m => stage.delete(m));
  }

  async function clear() {
    await disappear(...Array.from(stage));
  }

  async function fraction(i, f) {
    await until(S(i) + (E(i) - S(i)) * f);
  }

  // ------------------------------------------------------------
  // Workshop kit: a blue box with tape and a front label.
  // ------------------------------------------------------------

  function kit(x, y, scale = 1, color = BLUE) {
    const w = 0.68 * scale;
    const h = 0.55 * scale;

    const body = rect(x, y, w, h, color, 0.25, 1.8, 0.06 * scale);

    const top = rect(
      x, y + 0.18 * scale,
      w, 0.18 * scale,
      color, 0.45, 1.3, 0.035 * scale
    );

    const tape = rect(
      x, y + 0.16 * scale,
      0.13 * scale, 0.22 * scale,
      INK, 0.78, 0.5, 0.018 * scale
    );

    const label = rect(
      x + 0.13 * scale, y - 0.08 * scale,
      0.22 * scale, 0.12 * scale,
      INK, 0.65, 0.6, 0.02 * scale
    );

    return group(body, top, tape, label);
  }

  // ------------------------------------------------------------
  // Flower bunch: hand-tied stems and three soft flower heads.
  // ------------------------------------------------------------

  function flower(x, y, scale = 1, color = PINK) {
    const stem = '#76C69B';
    const wrapColor = color === ORANGE ? ORANGE : BLUE;
    const items = [];

    const stemEnds = [
      [-0.19, 0.15],
      [0, 0.27],
      [0.19, 0.12]
    ];

    stemEnds.forEach(([dx, dy]) => {
      items.push(line(
        x, y - 0.29 * scale,
        x + dx * scale, y + dy * scale,
        stem, 2.3
      ));
    });

    items.push(
      line(
        x - 0.02 * scale, y - 0.10 * scale,
        x - 0.20 * scale, y + 0.01 * scale,
        stem, 2.5
      ),
      line(
        x + 0.02 * scale, y - 0.13 * scale,
        x + 0.21 * scale, y - 0.01 * scale,
        stem, 2.5
      )
    );

    stemEnds.forEach(([dx, dy]) => {
      const cx = x + dx * scale;
      const cy = y + dy * scale;

      for (let k = 0; k < 5; k++) {
        const a = Math.PI / 2 + k * 2 * Math.PI / 5;
        items.push(dot(
          cx + 0.075 * scale * Math.cos(a),
          cy + 0.075 * scale * Math.sin(a),
          0.068 * scale,
          color,
          0.93
        ));
      }

      items.push(dot(cx, cy, 0.047 * scale, '#F7D77D'));
    });

    items.push(rect(
      x, y - 0.23 * scale,
      0.23 * scale, 0.13 * scale,
      wrapColor, 0.75, 1, 0.035 * scale
    ));

    return group(...items);
  }

  // ------------------------------------------------------------
  // Closed / opened order envelope.
  // ------------------------------------------------------------

  function envelope(x, y, scale = 1, opened = false) {
    const w = 1.34 * scale;
    const h = 0.84 * scale;

    const body = rect(x, y, w, h, INK, 0.09, 2, 0.07 * scale);

    const items = [
      body,
      line(
        x - w / 2, y - h / 2,
        x - 0.07 * scale, y + 0.02 * scale,
        MUTED, 1.5
      ),
      line(
        x + w / 2, y - h / 2,
        x + 0.07 * scale, y + 0.02 * scale,
        MUTED, 1.5
      )
    ];

    if (opened) {
      items.push(
        line(
          x - w / 2, y + h / 2,
          x, y + 0.86 * scale,
          VIOLET, 2
        ),
        line(
          x, y + 0.86 * scale,
          x + w / 2, y + h / 2,
          VIOLET, 2
        ),
        rect(
          x, y + 0.31 * scale,
          0.75 * scale, 0.54 * scale,
          INK, 0.92, 1, 0.025 * scale
        ),
        line(
          x - 0.22 * scale, y + 0.43 * scale,
          x + 0.22 * scale, y + 0.43 * scale,
          VIOLET, 2
        ),
        line(
          x - 0.22 * scale, y + 0.30 * scale,
          x + 0.13 * scale, y + 0.30 * scale,
          VIOLET, 2
        )
      );
    } else {
      items.push(
        line(
          x - w / 2, y + h / 2,
          x, y - 0.09 * scale,
          INK, 2
        ),
        line(
          x + w / 2, y + h / 2,
          x, y - 0.09 * scale,
          INK, 2
        ),
        dot(x, y - 0.09 * scale, 0.085 * scale, VIOLET)
      );
    }

    return group(...items);
  }

  // ------------------------------------------------------------
  // Decision-order animation.
  //
  // Before: reserve → read order
  // After:  read order → reserve
  // ------------------------------------------------------------

  const SEQ_X = P ? 1.83 : 3.15;
  const SEQ_Y = P ? 1.35 : 0.40;
  const SEQ_W = P ? 2.95 : 4.35;
  const SEQ_H = P ? 3.15 : 3.35;

  function sequenceCard(kind, x, type, opened = false) {
    const isOrder = kind === 'order';
    const color = isOrder ? VIOLET : BLUE;

    const frame = panel(x, SEQ_Y, SEQ_W, SEQ_H, color);

    const title = text(
      isOrder ? 'READ ORDER' : 'RESERVE',
      P ? 23 : 27,
      color,
      x, SEQ_Y + SEQ_H / 2 - 0.40,
      true, SEQ_W - 0.35
    );

    let icon;

    if (isOrder) {
      icon = envelope(x, SEQ_Y + 0.03, P ? 1.13 : 1.38, opened);
    } else if (type === 'kit') {
      icon = kit(x, SEQ_Y + 0.10, P ? 2.05 : 2.45);
    } else {
      icon = flower(x, SEQ_Y + 0.12, P ? 2.1 : 2.5);
    }

    const sub = text(
      isOrder
        ? (opened ? 'Order known' : 'Order unknown')
        : 'Choose how many',
      P ? 19 : 23,
      INK,
      x, SEQ_Y - SEQ_H / 2 + 0.48,
      false, SEQ_W - 0.30
    );

    return group(frame, title, icon, sub);
  }

  function sequenceConnector() {
    return arrow(
      -SEQ_X + SEQ_W / 2 + 0.07,
      SEQ_Y,
      SEQ_X - SEQ_W / 2 - 0.07,
      SEQ_Y,
      MUTED,
      2.5
    );
  }

  const sequenceCaptionY = P ? -1.25 : -2.02;

  function sequenceCaption(s, color = INK) {
    return text(
      s,
      P ? 27 : 32,
      color,
      0, sequenceCaptionY,
      true, FW - 1.15
    );
  }

  async function reverseDecisionOrder(type, i, f = 0.30) {
    const reserve = sequenceCard('reserve', -SEQ_X, type);
    const order = sequenceCard('order', SEQ_X, type, false);
    const connector = sequenceConnector();

    let caption = sequenceCaption('Choose before knowing', MUTED);

    await appear(reserve, order, connector, caption);

    await fraction(i, f);
    await disappear(connector, caption);

    const reserveTarget = sequenceCard('reserve', SEQ_X, type);
    const orderTarget = sequenceCard('order', -SEQ_X, type, false);

    // Equal arc direction produces opposing curved trajectories.
    await play(
      new M.Transform(reserve, reserveTarget, {
        pathArc: 0.85,
        runTime: 1.35
      }),
      new M.Transform(order, orderTarget, {
        pathArc: 0.85,
        runTime: 1.35
      })
    );

    const openTarget = sequenceCard('order', -SEQ_X, type, true);

    await play(new M.Transform(order, openTarget, { runTime: 0.65 }));

    caption = sequenceCaption('Know before choosing', GREEN);

    await appear(sequenceConnector(), caption);

    return { reserve, order, caption };
  }

  // ------------------------------------------------------------
  // Shared responsive layout for two equally likely paths.
  // ------------------------------------------------------------

  const BRANCH_X = P ? 1.80 : 3.20;
  const CARD_W = P ? 3.35 : 5.85;
  const CARD_H = P ? 4.15 : 2.85;
  const CARD_Y = P ? 0.30 : 0.23;

  const CARD_TOP = CARD_Y + CARD_H / 2;
  const ROOT_Y = P ? 3.82 : 2.48;
  const ROOT_H = P ? 0.83 : 0.62;

  const CALC_Y = P ? -3.23 : -2.08;
  const CALC_W = P ? 6.95 : 10.60;

  let root = null;
  let frameA = null;
  let frameB = null;
  let branches = null;
  let detailA = null;
  let detailB = null;
  let billA = null;
  let billB = null;
  let calc = null;
  let outline = null;

  function resetReferences() {
    root = null;
    frameA = null;
    frameB = null;
    branches = null;
    detailA = null;
    detailB = null;
    billA = null;
    billB = null;
    calc = null;
    outline = null;
  }

  function rootCard(label, color) {
    const t = text(
      label, P ? 25 : 28,
      color, 0, ROOT_Y,
      true, FW - 1.6
    );

    const w = Math.min(FW - 1.0, t.getWidth() + 0.68);

    return group(
      rect(0, ROOT_Y, w, ROOT_H, color, 0.10, 1.8),
      t
    );
  }

  function branchLines() {
    const startY = ROOT_Y - ROOT_H / 2 - 0.015;
    const endY = CARD_TOP + 0.025;
    const splitY = (startY + endY) / 2;

    return group(
      line(0, startY, 0, splitY, MUTED, 2.1),
      line(-BRANCH_X, splitY, BRANCH_X, splitY, MUTED, 2.1),
      arrow(-BRANCH_X, splitY, -BRANCH_X, endY, MUTED, 2.1),
      arrow(BRANCH_X, splitY, BRANCH_X, endY, MUTED, 2.1),
      dot(0, splitY, 0.045, VIOLET)
    );
  }

  function orderLabel(n, type) {
    if (type === 'kit') return n === 1 ? '1 order' : `${n} orders`;
    return n === 1 ? '1 bunch ordered' : `${n} bunches ordered`;
  }

  function pathFrame(x, n, type) {
    const header = text(
      orderLabel(n, type),
      P ? 23 : 27,
      INK,
      x, CARD_TOP - 0.31,
      true, CARD_W - 0.35
    );

    const chance = text(
      '½ chance',
      P ? 17 : 18,
      VIOLET,
      x, CARD_TOP - (P ? 0.65 : 0.66),
      true, CARD_W - 0.45
    );

    const dividerY = CARD_TOP - (P ? 0.86 : 0.88);

    return group(
      panel(x, CARD_Y, CARD_W, CARD_H, MUTED),
      header,
      chance,
      line(
        x - CARD_W / 2 + 0.22,
        dividerY,
        x + CARD_W / 2 - 0.22,
        dividerY,
        MUTED, 1
      )
    );
  }

  function makeItem(type, x, y, color, scale) {
    if (type === 'kit') return kit(x, y, scale, color);

    return flower(
      x, y, scale,
      color === ORANGE ? ORANGE : PINK
    );
  }

  function itemStrip(type, count, x, y, color, scale = 1) {
    if (count === 0) {
      return text(
        'None', P ? 18 : 20,
        MUTED, x, y,
        false, 1.35
      );
    }

    const spacing = (P ? 0.70 : 0.79) * scale;

    return group(...Array.from({ length: count }, (_, k) =>
      makeItem(
        type,
        x + (k - (count - 1) / 2) * spacing,
        y,
        color,
        scale
      )
    ));
  }

  function pathDetails(x, type, reserved, demand, perfect = false) {
    const extra = Math.max(0, demand - reserved);
    const reservedLabel = perfect ? 'Reserve today' : 'Reserved';
    const extraLabel = 'Buy tomorrow';
    const parts = [];

    if (P) {
      parts.push(
        text(
          `${reservedLabel}: ${reserved}`,
          20, BLUE,
          x, CARD_TOP - 1.13,
          true, CARD_W - 0.35
        ),
        itemStrip(type, reserved, x, CARD_TOP - 1.65, BLUE, 0.91),

        text(
          `${extraLabel}: ${extra}`,
          20, extra ? ORANGE : MUTED,
          x, CARD_TOP - 2.20,
          true, CARD_W - 0.35
        ),
        itemStrip(type, extra, x, CARD_TOP - 2.71, ORANGE, 0.91)
      );
    } else {
      const lx = x - 1.54;
      const ix = x + 1.12;

      parts.push(
        text(
          `${reservedLabel}: ${reserved}`,
          21, BLUE,
          lx, CARD_TOP - 1.20,
          true, 2.35
        ),
        itemStrip(type, reserved, ix, CARD_TOP - 1.20, BLUE, 0.92),

        text(
          `${extraLabel}: ${extra}`,
          21, extra ? ORANGE : MUTED,
          lx, CARD_TOP - 1.78,
          true, 2.35
        ),
        itemStrip(type, extra, ix, CARD_TOP - 1.78, ORANGE, 0.92)
      );
    }

    return group(...parts);
  }

  function pathBill(x, expression, color = INK) {
    const y = P ? CARD_TOP - 3.57 : CARD_TOP - 2.38;
    const w = CARD_W - 0.46;
    const h = P ? 0.73 : 0.57;

    return group(
      rect(x, y, w, h, color, 0.10, 1.6, 0.10),
      text(
        expression,
        P ? 25 : 27,
        color,
        x, y,
        true, w - 0.24
      )
    );
  }

  function calculation(lines, color = GREEN) {
    const isDouble = lines.length > 1;
    const h = isDouble ? (P ? 1.40 : 1.04) : (P ? 0.90 : 0.74);

    const r = panel(0, CALC_Y, CALC_W, h, color);
    const parts = [r];

    lines.forEach((entry, k) => {
      const [s, c] = Array.isArray(entry) ? entry : [entry, color];

      const y = isDouble
        ? CALC_Y + (k === 0 ? h * 0.23 : -h * 0.23)
        : CALC_Y;

      parts.push(text(
        s,
        P ? (isDouble ? 24 : 30) : (isDouble ? 27 : 33),
        c,
        0, y,
        true, CALC_W - 0.45
      ));
    });

    return group(...parts);
  }

  async function setCalculation(lines, color = GREEN) {
    await disappear(calc);
    calc = calculation(lines, color);
    await appear(calc);
  }

  async function buildPaths(type, demandA, demandB, rootLabel, rootColor) {
    root = rootCard(rootLabel, rootColor);
    frameA = pathFrame(-BRANCH_X, demandA, type);
    frameB = pathFrame(BRANCH_X, demandB, type);
    branches = branchLines();

    await appear(root);

    stage.add(branches);
    stage.add(frameA);
    stage.add(frameB);

    await play(
      fi(branches),
      new M.LaggedStart(
        [fi(frameA), fi(frameB)],
        { lagRatio: 0.18, runTime: 0.85 }
      )
    );
  }

  async function replaceReservation(
    type, reservedA, reservedB, demandA, demandB,
    label, perfect = false
  ) {
    await disappear(
      root, detailA, detailB,
      billA, billB, calc, outline
    );

    billA = null;
    billB = null;
    calc = null;
    outline = null;

    root = rootCard(label, perfect ? VIOLET : BLUE);

    detailA = pathDetails(
      -BRANCH_X, type, reservedA, demandA, perfect
    );

    detailB = pathDetails(
      BRANCH_X, type, reservedB, demandB, perfect
    );

    await appear(root, detailA, detailB);
  }

  async function revealBill(which, expression, color = INK) {
    const old = which === 'A' ? billA : billB;

    await disappear(old);

    const b = pathBill(
      which === 'A' ? -BRANCH_X : BRANCH_X,
      expression,
      color
    );

    if (which === 'A') billA = b;
    else billB = b;

    await appear(b);
  }

  // ------------------------------------------------------------
  // 0 — Move the envelope before the reservation.
  // ------------------------------------------------------------

  await until(S(0));

  const kitSequence = await reverseDecisionOrder('kit', 0, 0.26);

  // ------------------------------------------------------------
  // 1 — Define perfect foresight.
  // ------------------------------------------------------------

  await until(S(1));

  await disappear(kitSequence.caption);

  const foresightDefinition = group(
    text(
      'PERFECT FORESIGHT',
      P ? 32 : 37,
      GREEN,
      0, sequenceCaptionY + 0.20,
      true
    ),
    text(
      'Know the order before choosing',
      P ? 22 : 25,
      INK,
      0, sequenceCaptionY - 0.37,
      false
    )
  );

  await appear(foresightDefinition);

  // ------------------------------------------------------------
  // 2 — One known order: reserve one kit.
  //     Three known orders: reserve three kits.
  // ------------------------------------------------------------

  await until(S(2));

  await clear();
  resetReferences();

  await buildPaths(
    'kit', 1, 3,
    'ORDER KNOWN FIRST',
    VIOLET
  );

  detailA = pathDetails(-BRANCH_X, 'kit', 1, 1, true);
  detailB = pathDetails(BRANCH_X, 'kit', 3, 3, true);

  await appear(detailA);
  await revealBill('A', '1 × 2 = 2 coins', BLUE);

  await fraction(2, 0.48);

  await appear(detailB);
  await revealBill('B', '3 × 2 = 6 coins', BLUE);

  // ------------------------------------------------------------
  // 3 — Average perfect-foresight cost: four coins.
  // ------------------------------------------------------------

  await until(S(3));

  await setCalculation([
    ['2 + 6 = 8', INK],
    ['8 ÷ 2 = 4 coins', GREEN]
  ]);

  await fraction(3, 0.65);

  await setCalculation([
    ['Average cost = 4 coins', GREEN],
    ['Every reserved kit is used', INK]
  ]);

  // ------------------------------------------------------------
  // 4 — Perfect information saves at most two coins.
  // ------------------------------------------------------------

  await until(S(4));

  await clear();
  resetReferences();

  const CMP_X = P ? 1.80 : 3.05;
  const CMP_W = P ? 3.28 : 5.25;
  const CMP_H = P ? 3.20 : 2.85;
  const CMP_Y = P ? 1.35 : 0.63;

  function costCard(x, label, value, color) {
    const top = CMP_Y + CMP_H / 2;

    return group(
      panel(x, CMP_Y, CMP_W, CMP_H, color),

      text(
        label,
        P ? 22 : 25,
        INK,
        x, top - 0.49,
        true, CMP_W - 0.30
      ),

      text(
        'Average cost',
        P ? 17 : 20,
        MUTED,
        x, CMP_Y + 0.37,
        false, CMP_W - 0.40
      ),

      text(
        value,
        P ? 63 : 72,
        color,
        x, CMP_Y - 0.24,
        true, CMP_W - 0.60
      ),

      text(
        'coins',
        P ? 21 : 24,
        color,
        x, CMP_Y - 0.97,
        true
      )
    );
  }

  const beforeKit = costCard(
    -CMP_X, 'Without foresight', '6', BLUE
  );

  const afterKit = costCard(
    CMP_X, 'Perfect foresight', '4', GREEN
  );

  await appear(beforeKit, afterKit);

  await fraction(4, 0.33);

  const savingY = P ? -1.80 : -1.90;

  const kitSaving = group(
    panel(0, savingY, P ? 6.85 : 9.35, P ? 1.75 : 1.42, GREEN),

    text(
      '6 − 4 = 2 coins',
      P ? 35 : 43,
      GREEN,
      0, savingY + 0.28,
      true
    ),

    text(
      'Maximum average saving per day',
      P ? 20 : 24,
      INK,
      0, savingY - 0.37,
      false, P ? 6.30 : 8.80
    )
  );

  await appear(kitSaving);

  // ------------------------------------------------------------
  // 5 — Introduce the flower stall.
  // ------------------------------------------------------------

  await until(S(5));
  await clear();

  const STALL_X = P ? 0 : -2.70;
  const STALL_Y = P ? 1.32 : 0.32;
  const STALL_W = P ? 5.60 : 5.45;
  const STALL_H = P ? 3.10 : 3.40;

  function flowerStall() {
    const x = STALL_X;
    const y = STALL_Y;
    const w = STALL_W;

    const items = [
      panel(x, y, w, STALL_H, PINK),

      text(
        'FLOWER STALL',
        P ? 27 : 30,
        PINK,
        x, y + STALL_H / 2 - 0.35,
        true, w - 0.4
      )
    ];

    const awningY = y + 0.62;
    const awningW = w - 0.65;

    for (let k = 0; k < 6; k++) {
      items.push(rect(
        x - awningW / 2 + (k + 0.5) * awningW / 6,
        awningY,
        awningW / 6,
        0.32,
        k % 2 ? INK : PINK,
        k % 2 ? 0.22 : 0.72,
        0.5, 0.035
      ));
    }

    const shelfY = y - 0.88;

    items.push(
      line(
        x - w / 2 + 0.40, awningY - 0.16,
        x - w / 2 + 0.40, shelfY,
        MUTED, 2.5
      ),
      line(
        x + w / 2 - 0.40, awningY - 0.16,
        x + w / 2 - 0.40, shelfY,
        MUTED, 2.5
      ),

      flower(x - 0.85, y - 0.18, 1.65, PINK),
      flower(x + 0.85, y - 0.18, 1.65, PINK),

      rect(
        x, shelfY,
        w - 0.50, 0.14,
        '#B48B68', 0.82, 1, 0.025
      ),

      rect(
        x, shelfY - 0.32,
        w - 0.85, 0.50,
        '#B48B68', 0.14, 1.2, 0.06
      )
    );

    return group(...items);
  }

  const stall = flowerStall();

  const ORDER_X = P ? 0 : 3.25;
  const ORDER_Y = P ? -2.04 : 0.32;
  const ORDER_W = P ? 5.65 : 4.85;
  const ORDER_H = P ? 2.65 : 3.40;

  function flowerOrders() {
    const x = ORDER_X;
    const y = ORDER_Y;
    const w = ORDER_W;
    const h = ORDER_H;

    const top = y + h / 2;
    const ax = x - w * 0.24;
    const bx = x + w * 0.24;

    return group(
      panel(x, y, w, h, VIOLET),

      text(
        'TOMORROW’S ORDER',
        P ? 23 : 26,
        VIOLET,
        x, top - 0.32,
        true, w - 0.30
      ),

      envelope(
        x, top - (P ? 0.88 : 1.04),
        P ? 0.65 : 0.90,
        false
      ),

      line(
        x, top - (P ? 1.24 : 1.48),
        x, top - (P ? 1.40 : 1.70),
        VIOLET, 1.6
      ),

      line(
        ax, top - (P ? 1.40 : 1.70),
        bx, top - (P ? 1.40 : 1.70),
        VIOLET, 1.6
      ),

      text(
        '1 bunch',
        P ? 23 : 27,
        INK,
        ax, top - (P ? 1.80 : 2.15),
        true, w * 0.44
      ),

      text(
        '2 bunches',
        P ? 23 : 27,
        INK,
        bx, top - (P ? 1.80 : 2.15),
        true, w * 0.44
      ),

      text(
        '½ chance',
        P ? 18 : 20,
        VIOLET,
        ax, top - (P ? 2.20 : 2.67),
        true
      ),

      text(
        '½ chance',
        P ? 18 : 20,
        VIOLET,
        bx, top - (P ? 2.20 : 2.67),
        true
      )
    );
  }

  await appear(stall);

  await fraction(5, 0.40);

  const tomorrowOrders = flowerOrders();
  await appear(tomorrowOrders);

  // ------------------------------------------------------------
  // 6 — Early and late purchase prices.
  // ------------------------------------------------------------

  await until(S(6));

  const PRICE_Y = P ? -4.38 : -2.23;
  const PRICE_W = P ? 6.90 : 11.05;
  const PRICE_H = P ? 1.20 : 0.91;

  const priceStrip = group(
    panel(0, PRICE_Y, PRICE_W, PRICE_H, MUTED),

    text(
      'Today: 2 coins',
      P ? 23 : 29,
      BLUE,
      -PRICE_W * 0.24, PRICE_Y,
      true, PRICE_W * 0.43
    ),

    line(
      0, PRICE_Y - PRICE_H * 0.31,
      0, PRICE_Y + PRICE_H * 0.31,
      MUTED, 1.5
    ),

    text(
      'Tomorrow: 3 coins',
      P ? 23 : 29,
      ORANGE,
      PRICE_W * 0.24, PRICE_Y,
      true, PRICE_W * 0.45
    )
  );

  await appear(priceStrip);

  await fraction(6, 0.70);

  const leftoverNote = text(
    'Leftover bunches have no value',
    P ? 20 : 20,
    MUTED,
    0, PRICE_Y - (P ? 0.94 : 0.65),
    false, FW - 1.0
  );

  await appear(leftoverNote);

  // ------------------------------------------------------------
  // 7 — Reserve zero bunches.
  //
  // One order:  1 × 3 = 3
  // Two orders: 2 × 3 = 6
  // Average: 4.5
  // ------------------------------------------------------------

  await until(S(7));

  await clear();
  resetReferences();

  await buildPaths(
    'flower', 1, 2,
    'RESERVE 0 BUNCHES',
    BLUE
  );

  detailA = pathDetails(-BRANCH_X, 'flower', 0, 1);
  detailB = pathDetails(BRANCH_X, 'flower', 0, 2);

  await appear(detailA, detailB);

  await revealBill('A', '1 × 3 = 3 coins', ORANGE);

  await fraction(7, 0.43);

  await revealBill('B', '2 × 3 = 6 coins', ORANGE);

  await fraction(7, 0.72);

  await setCalculation([
    ['3 + 6 = 9', INK],
    ['9 ÷ 2 = 4.5 coins', GREEN]
  ]);

  // ------------------------------------------------------------
  // 8 — Reserve one bunch.
  //
  // One order:  2 + 0 = 2
  // Two orders: 2 + 3 = 5
  // Average: 3.5
  // ------------------------------------------------------------

  await until(S(8));

  await replaceReservation(
    'flower',
    1, 1,
    1, 2,
    'RESERVE 1 BUNCH'
  );

  await revealBill('A', '2 coins', BLUE);

  await fraction(8, 0.29);

  await setCalculation([
    ['2 − 1 = 1 extra bunch', ORANGE],
    ['1 × 3 = 3 coins', ORANGE]
  ], ORANGE);

  await fraction(8, 0.58);

  await revealBill('B', '2 + 3 = 5 coins', ORANGE);

  await fraction(8, 0.79);

  await setCalculation([
    ['2 + 5 = 7', INK],
    ['7 ÷ 2 = 3.5 coins', GREEN]
  ]);

  // ------------------------------------------------------------
  // 9 — Reserve two bunches, then compare all choices.
  //
  // One order:  4
  // Two orders: 4
  // Average: 4
  // Best reservation: one bunch, average 3.5.
  // ------------------------------------------------------------

  await until(S(9));

  await replaceReservation(
    'flower',
    2, 2,
    1, 2,
    'RESERVE 2 BUNCHES'
  );

  await fraction(9, 0.18);

  await revealBill('A', '2 × 2 = 4 coins', BLUE);
  await revealBill('B', '4 coins', BLUE);

  await fraction(9, 0.36);

  await setCalculation([
    ['4 + 4 = 8', INK],
    ['8 ÷ 2 = 4 coins', GREEN]
  ]);

  await fraction(9, 0.59);

  // Replace the paths with a single comparison graphic.
  await clear();
  resetReferences();

  const BAR_BASE = P ? -2.10 : -1.38;
  const BAR_X = P ? 2.12 : 3.40;
  const BAR_W = P ? 1.36 : 1.90;
  const UNIT_H = P ? 0.97 : 0.66;

  const chartTitle = text(
    'Average cost in coins',
    P ? 30 : 33,
    INK,
    0, P ? 4.00 : 2.65,
    true
  );

  const xAxis = line(
    -BAR_X - BAR_W * 0.70,
    BAR_BASE,
    BAR_X + BAR_W * 0.70,
    BAR_BASE,
    MUTED, 2.3
  );

  const bars = [];
  const values = [4.5, 3.5, 4];

  for (let k = 0; k < values.length; k++) {
    const x = (k - 1) * BAR_X;
    const val = values[k];
    const h = val * UNIT_H;
    const color = k === 1 ? GREEN : BLUE;

    const bar = rect(
      x, BAR_BASE + h / 2,
      BAR_W, h,
      color, k === 1 ? 0.43 : 0.19,
      k === 1 ? 2.8 : 1.7,
      0.12
    );

    const valueLabel = text(
      String(val),
      P ? 39 : 42,
      color,
      x, BAR_BASE + h + 0.40,
      true
    );

    const label = text(
      k === 1 ? '1 bunch' : `${k} bunches`,
      P ? 21 : 24,
      INK,
      x, BAR_BASE - 0.40,
      true, P ? 2.0 : 3.0
    );

    bars.push(group(bar, valueLabel, label));
  }

  await appear(chartTitle, xAxis);

  bars.forEach(b => stage.add(b));

  await play(new M.LaggedStart(
    bars.map(b => fi(b)),
    { lagRatio: 0.12, runTime: 0.80 }
  ));

  const bestNote = group(
    rect(
      0, P ? -3.68 : -2.43,
      P ? 6.6 : 7.95,
      P ? 0.88 : 0.67,
      GREEN, 0.12, 1.8
    ),

    text(
      'Best: reserve 1 bunch',
      P ? 27 : 30,
      GREEN,
      0, P ? -3.68 : -2.43,
      true
    )
  );

  await appear(bestNote);

  // ------------------------------------------------------------
  // 10 — Flower stall with perfect foresight.
  //
  // Move the envelope before the reservation.
  // One bunch: 2 coins. Two bunches: 4 coins.
  // Perfect-foresight average: 3 coins.
  // Value of information: 0.5 coins.
  // ------------------------------------------------------------

  await until(S(10));

  await clear();
  resetReferences();

  await reverseDecisionOrder('flower', 10, 0.08);

  await fraction(10, 0.25);

  await clear();
  resetReferences();

  await buildPaths(
    'flower', 1, 2,
    'ORDER KNOWN FIRST',
    VIOLET
  );

  detailA = pathDetails(-BRANCH_X, 'flower', 1, 1, true);
  detailB = pathDetails(BRANCH_X, 'flower', 2, 2, true);

  billA = pathBill(-BRANCH_X, '1 × 2 = 2 coins', BLUE);
  billB = pathBill(BRANCH_X, '2 × 2 = 4 coins', BLUE);

  await appear(detailA, detailB, billA, billB);

  await fraction(10, 0.43);

  await setCalculation([
    ['2 + 4 = 6', INK],
    ['6 ÷ 2 = 3 coins', GREEN]
  ]);

  await fraction(10, 0.62);

  await clear();
  resetReferences();

  const beforeFlower = costCard(
    -CMP_X, 'Without foresight', '3.5', BLUE
  );

  const afterFlower = costCard(
    CMP_X, 'Perfect foresight', '3', GREEN
  );

  await appear(beforeFlower, afterFlower);

  const flowerSavingY = P ? -1.65 : -1.94;

  const flowerSaving = group(
    panel(
      0, flowerSavingY,
      P ? 6.85 : 9.35,
      P ? 1.65 : 1.35,
      GREEN
    ),

    text(
      '3.5 − 3 = 0.5 coins',
      P ? 34 : 42,
      GREEN,
      0, flowerSavingY + 0.23,
      true
    ),

    text(
      'Average saving per day',
      P ? 23 : 25,
      INK,
      0, flowerSavingY - 0.36,
      false
    )
  );

  await appear(flowerSaving);

  await fraction(10, 0.87);

  // Final principle, shown without introducing more calculations.
  const rule = text(
    'One reservation unless the order is known first',
    P ? 23 : 25,
    INK,
    0, P ? -3.40 : 2.52,
    true, FW - 1.25
  );

  await appear(rule);

  // ------------------------------------------------------------
  // 11 — Practice invitation.
  // Leave the final saving visible while the narrator directs
  // the learner to the application.
  // ------------------------------------------------------------

  await until(S(11));

  await disappear(rule);

  const practice = text(
    'Try it yourself in the application',
    P ? 24 : 27,
    VIOLET,
    0, P ? -3.40 : 2.52,
    true, FW - 1.25
  );

  await appear(practice);

  // Leave a completely empty stage for the following scene.
  await until(Math.max(S(11), E(11) - 0.65));
  await clear();
}
