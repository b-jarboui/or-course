// STEP 01
export default async function (L) {
  const { M, S, E, until, play, T, P, FW, FH, C } = L;

  // V67 — Reserve Before Orders Arrive
  // Standalone scene. Uses the supplied engine API.
  // Visual layout is designed for both orientations;
  // runtime rendering has not been verified.

  const BLUE = C.cyan;
  const GOLD = C.amber;
  const ORANGE = '#FFA35C';
  const INK = C.ink;
  const MUTED = C.muted;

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

  // --------------------------------------------------
  // Reusable workshop artwork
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
    const board = rect(
      x, y, w, 0.17,
      MUTED, MUTED, 0.44, 0.035, 1.5
    );

    const left = line(
      x - w * 0.43, y - 0.08,
      x - w * 0.43, y - depth,
      MUTED, 4
    );

    const right = line(
      x + w * 0.43, y - 0.08,
      x + w * 0.43, y - depth,
      MUTED, 4
    );

    return new M.VGroup(board, left, right);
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
        )
      );

      parts.push(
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

  function priceTag(x, y, amount, color = BLUE, w = 1.24) {
    return new M.VGroup(
      rect(x, y, w, 0.43, color, C.card, 1, 0.10, 1.6),
      text(amount, 19, color, x, y, w - 0.14)
    );
  }

  function bill(x, y) {
    return new M.VGroup(
      rect(x, y, 1.76, 0.69, BLUE, BLUE, 0.10, 0.12, 2),
      text('4 coins', 25, BLUE, x, y + 0.10, 1.54),
      text('PAID TODAY', 11, BLUE, x, y - 0.19, 1.54)
    );
  }

  // --------------------------------------------------
  // Opening: one workshop, one visual focus.
  // --------------------------------------------------

  const IX = P ? 0 : -3.15;
  const IY = P ? 2.85 : 0.45;

  const FX = P ? 0 : 3.0;
  const FY = P ? -1.25 : 0.40;
  const INFO_W = P ? 6.60 : 5.55;
  const INFO_H = P ? 3.25 : 3.55;

  const workshop = new M.VGroup(
    text('WORKSHOP', 23, MUTED, IX, IY + 1.47, 4.1),
    kit(IX - 0.84, IY + 0.22, 1.25),
    kit(IX + 0.84, IY + 0.22, 1.25),
    shelf(IX, IY - 0.43, 3.85, 0.54),
    text(
      'One kit for each order',
      23, INK, IX, IY - 1.42, 4.65
    )
  );

  let infoNow = null;

  function infoPanel(parts, color = MUTED) {
    return new M.VGroup(
      rect(
        FX, FY, INFO_W, INFO_H,
        color, C.card, 0.76, 0.22, 1.7
      ),
      ...parts
    );
  }

  async function replaceInfo(next) {
    if (infoNow) await play(fo(infoNow));
    infoNow = next;
    await play(fi(infoNow));
  }

  // 0 — One kit is needed for each order.
  await until(S(0));
  await play(fi(workshop, 1.2));

  // 1 — Tomorrow: one order or three orders.
  // Both possible outcomes have the same probability.
  const dx = P ? 1.50 : 1.27;

  const outcomes = infoPanel([
    text('TOMORROW', 20, MUTED, FX, FY + 1.22, 4.5),

    envelope(FX - dx, FY + 0.31, 0.78, true),
    envelope(FX + dx, FY + 0.31, 0.78, true),

    text('1 order', 26, INK, FX - dx, FY - 0.48, 2.1),
    text('3 orders', 26, INK, FX + dx, FY - 0.48, 2.1),

    text('½', 30, GOLD, FX - dx, FY - 1.04, 1.6),
    text('½', 30, GOLD, FX + dx, FY - 1.04, 1.6),

    line(FX, FY + 0.64, FX, FY - 1.14, MUTED, 1.5)
  ], GOLD);

  await until(S(1));
  await replaceInfo(outcomes);

  // 2 — Early purchase versus tomorrow's purchase.
  const prices = infoPanel([
    text('TODAY', 21, BLUE, FX - dx, FY + 1.16, 2.2),
    text('TOMORROW', 21, ORANGE, FX + dx, FY + 1.16, 2.2),

    kit(FX - dx, FY + 0.25, 1.02, BLUE),
    kit(FX + dx, FY + 0.25, 1.02, ORANGE),

    text('2 coins', 32, BLUE, FX - dx, FY - 0.65, 2.2),
    text('5 coins', 32, ORANGE, FX + dx, FY - 0.65, 2.2),

    text('per kit', 17, MUTED, FX - dx, FY - 1.10, 2.0),
    text('per kit', 17, MUTED, FX + dx, FY - 1.10, 2.0),

    line(FX, FY + 0.71, FX, FY - 1.18, MUTED, 1.5)
  ], BLUE);

  await until(S(2));
  await replaceInfo(prices);

  // 3 — Leftover inventory has no value.
  const leftover = infoPanel([
    text('UNUSED KIT', 21, MUTED, FX, FY + 1.13, 4.2),
    kit(FX, FY + 0.17, 1.16),
    shelf(FX, FY - 0.43, 2.40, 0.25),
    text('0 coins back', 33, GOLD, FX, FY - 1.12, 4.8)
  ], GOLD);

  await until(S(3));
  await replaceInfo(leftover);

  // 4 — A kit that is needed is cheaper to buy early.
  const early = infoPanel([
    text('A KIT WE WILL USE', 20, MUTED, FX, FY + 1.15, 4.7),

    kit(FX - dx, FY + 0.24, 0.94, BLUE),
    kit(FX + dx, FY + 0.24, 0.94, ORANGE),

    text('2', 43, BLUE, FX - dx, FY - 0.65, 1.25),
    text('<', 35, INK, FX, FY - 0.65, 0.80),
    text('5', 43, ORANGE, FX + dx, FY - 0.65, 1.25),

    text('coins today', 17, BLUE, FX - dx, FY - 1.13, 2.15),
    text('coins tomorrow', 17, ORANGE, FX + dx, FY - 1.13, 2.15)
  ], BLUE);

  await until(S(4));
  await replaceInfo(early);

  // 5 — The order is unknown when the reservation is made.
  const unknown = infoPanel([
    text('ORDER UNKNOWN', 23, GOLD, FX, FY + 1.13, 4.8),
    envelope(FX, FY + 0.02, 1.45, false),
    text('Choose before opening', 23, INK, FX, FY - 1.10, 4.9)
  ], GOLD);

  await until(S(5));
  await replaceInfo(unknown);

  // --------------------------------------------------
  // The decision tree.
  // Geometry is shared with STEP 02.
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

  const rootFrame = rect(
    RX, RY, RW, RH,
    BLUE, C.card, 0.72, 0.20, 2
  );

  const rootTitle = text(
    'RESERVE TODAY', 20, BLUE,
    RX, RY + RH / 2 - 0.31, RW - 0.42
  );

  const rootShelf = shelf(
    RX, rootKitY - 0.46 * rootScale - 0.07,
    P ? 2.76 : 2.82, 0.17
  );

  const reserved1 = kit(
    RX - rootOffset, rootKitY, rootScale
  );

  const reserved2 = kit(
    RX + rootOffset, rootKitY, rootScale
  );

  const root = new M.VGroup(
    rootFrame, rootTitle, rootShelf, reserved1, reserved2
  );

  const tagY = rootBillY;

  const tags = new M.VGroup(
    priceTag(RX - rootOffset, tagY, '2 coins', BLUE, 1.22),
    priceTag(RX + rootOffset, tagY, '2 coins', BLUE, 1.22)
  );

  // 6 — Reserve two kits, each costing two coins.
  await until(S(6));
  await play(fo(workshop), fo(infoNow));
  infoNow = null;

  await play(fi(root, 0.85));
  await play(fi(tags));

  // 7 — Combine both price tags into the common bill.
  const rootBill = bill(RX, rootBillY);

  const calculation = text(
    '2 × 2 = 4 coins',
    P ? 28 : 34, BLUE,
    P ? 0 : 2.0,
    P ? 0.90 : 0.25,
    P ? 6.5 : 6.2
  );

  await until(S(7));
  await play(indicate(tags, BLUE));
  await play(fo(tags), fi(calculation));
  await play(fi(rootBill, 0.85));

  // --------------------------------------------------
  // Fork and two possible futures.
  // --------------------------------------------------

  const leftEdge = BX - BW / 2;
  const rootPort = P ? RX - RW / 2 : RX + RW / 2;
  const forkX = P ? -3.38 : -2.23;

  const trunk = line(rootPort, RY, forkX, RY, BLUE, 3);

  const upperStem = line(
    forkX, RY, forkX, UY, MUTED, 2.7
  );

  const lowerStem = line(
    forkX, UY, forkX, DY, MUTED, 2.7
  );

  // In landscape, create independent branches from the
  // central decision. In portrait, use a vertical spine.
  const branchStem = P
    ? new M.VGroup(trunk, upperStem, lowerStem)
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

  const links = new M.VGroup(
    branchStem, upperLink, lowerLink, forkDot
  );

  const billX = BX - (P ? 1.94 : 2.43);
  const envX = BX + (P ? 1.63 : 2.00);

  function branch(y) {
    const frame = rect(
      BX, y, BW, BH,
      MUTED, C.card, 0.66, 0.19, 1.7
    );

    const dividerX = BX - (P ? 0.85 : 1.00);

    const divider = line(
      dividerX, y + BH / 2 - 0.35,
      dividerX, y - BH / 2 + 0.35,
      MUTED, 1.5
    );

    const chance = text(
      '½ chance', 19, GOLD,
      envX, y + BH / 2 - 0.29, 2.4
    );

    const closed = envelope(
      envX, y - 0.10, 0.83, false
    );

    return {
      frame: new M.VGroup(frame, divider, chance),
      env: closed
    };
  }

  const upper = branch(UY);
  const lower = branch(DY);

  // 8 — The one reservation leads to two possible paths.
  await until(S(8));
  await play(fo(calculation));

  await play(
    new M.Create(branchStem, { runTime: 0.85 }),
    new M.Create(upperLink, { runTime: 0.85 }),
    new M.Create(lowerLink, { runTime: 0.85 }),
    fi(forkDot)
  );

  await play(
    fi(upper.frame),
    fi(lower.frame),
    fi(upper.env),
    fi(lower.env)
  );

  // 9 — The same four-coin bill belongs to both paths.
  // Each travelling bill is a separate object.
  const upperBill = bill(RX, rootBillY);
  const lowerBill = bill(RX, rootBillY);

  await until(S(9));
  await play(indicate(rootBill, BLUE));

  await play(fi(upperBill, 0.25));

  await play(
    new M.Transform(
      upperBill,
      bill(billX, UY),
      { pathArc: P ? 0.32 : -0.30, runTime: 1.05 }
    )
  );

  await play(fi(lowerBill, 0.25));

  await play(
    new M.Transform(
      lowerBill,
      bill(billX, DY),
      { pathArc: P ? 0.25 : 0.30, runTime: 1.05 }
    )
  );

  // 10 — One decision, shared by both futures.
  const same = text(
    'ONE RESERVATION',
    19, BLUE,
    RX,
    RY - RH / 2 - 0.28,
    P ? 4.5 : 3.7
  );

  await until(S(10));
  await play(fi(same));
  await play(
    indicate(reserved1, BLUE),
    indicate(reserved2, BLUE)
  );

  await play(
    indicate(upperBill, BLUE),
    indicate(lowerBill, BLUE)
  );

  // 11 — Open the two envelopes.
  const upperOpen = envelope(envX, UY - 0.10, 0.83, true);
  const lowerOpen = envelope(envX, DY - 0.10, 0.83, true);

  const orderX = BX + (P ? 0.10 : 0.20);

  const upperOrder = text(
    '1 order', 25, INK,
    orderX, UY - 0.10,
    P ? 1.65 : 2.05
  );

  const lowerOrder = text(
    '3 orders', 25, INK,
    orderX, DY - 0.10,
    P ? 1.65 : 2.05
  );

  await until(S(11));
  await play(
    new M.Transform(upper.env, upperOpen, { runTime: 0.85 }),
    new M.Transform(lower.env, lowerOpen, { runTime: 0.85 })
  );

  await play(fi(upperOrder), fi(lowerOrder));

  // Clear the scene before STEP 02.
  // No show()/showA() overlays are used, so every visible
  // object is explicitly owned and removed by this module.
  await until(Math.max(S(11), E(11) - 0.85));

  await play(
    fo(root, 0.70),
    fo(rootBill, 0.70),
    fo(same, 0.70),
    fo(branchStem, 0.70),
    fo(upperLink, 0.70),
    fo(lowerLink, 0.70),
    fo(forkDot, 0.70),
    fo(upper.frame, 0.70),
    fo(lower.frame, 0.70),
    fo(upper.env, 0.70),
    fo(lower.env, 0.70),
    fo(upperBill, 0.70),
    fo(lowerBill, 0.70),
    fo(upperOrder, 0.70),
    fo(lowerOrder, 0.70)
  );
}
