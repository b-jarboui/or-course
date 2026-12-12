// STEP 03
export default async function (L) {
  const {
    M, S, E, until, play, show, showA, T, pill, P, FW, FH, C
  } = L;

  // V67 — Average the Possible Bills
  // Two equal-width coin stacks, with a common reservation cost
  // and a separately coloured additional purchase.

  const BLUE = C.cyan;
  const ORANGE = "#F59E42";
  const GOLD = C.amber;
  const GREEN = C.green;

  const X = P ? 1.65 : 2.45;
  const BASE = P ? -1.45 : -0.95;
  const PITCH = P ? 0.50 : 0.29;
  const BW = P ? 2.15 : 2.75;
  const GAP = P ? 0.055 : 0.035;

  const CHANCE_Y = P ? 4.25 : 2.48;
  const ORDER_Y = BASE - (P ? 0.48 : 0.36);
  const FORM_Y = P ? -3.55 : -2.10;
  const FORM_W = P ? FW - 0.85 : 9.70;
  const FORM_H = P ? 1.65 : 1.02;

  const point = (x, y) => [x, y, 0];

  function text(s, size, color, x, y, bold = true, maxW = FW - 1) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxW) t.scale(maxW / t.getWidth());
    t.moveTo(point(x, y));
    return t;
  }

  function rect(w, h, x, y, color, fill, opacity = 1, sw = 1.5) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: Math.min(0.12, h * 0.23),
      color,
      strokeWidth: sw
    });
    r.setFill(fill, opacity);
    r.moveTo(point(x, y));
    return r;
  }

  function coin(x, j, color, factor = 1) {
    const h = PITCH * factor;
    return rect(
      BW,
      h - GAP * factor,
      x,
      BASE + (j + 0.5) * h,
      color,
      color,
      0.85,
      1
    );
  }

  function stackFrame(x, low, high, color) {
    const h = (high - low) * PITCH + 0.16;
    const r = new M.RoundedRectangle({
      width: BW + 0.22,
      height: h,
      cornerRadius: 0.12,
      color,
      strokeWidth: 2.5
    });
    r.setFill(color, 0.035);
    r.moveTo(point(x, BASE + (low + high) * PITCH / 2));
    return r;
  }

  function chance(x) {
    const w = P ? 2.65 : 2.95;
    const h = P ? 0.66 : 0.43;

    const bg = rect(
      w, h, x, CHANCE_Y,
      C.muted, C.card, 0.95, 1
    );

    const t = text(
      "½ chance",
      P ? 24 : 20,
      C.ink,
      x,
      CHANCE_Y,
      true,
      w - 0.25
    );

    return new M.VGroup(bg, t);
  }

  function total(s, x, units, color = C.ink) {
    return text(
      s,
      P ? 35 : 28,
      color,
      x,
      BASE + units * PITCH + (P ? 0.43 : 0.27),
      true,
      P ? 3.3 : 4.0
    );
  }

  function formula(heading, equation, color = GOLD) {
    const bg = rect(
      FORM_W, FORM_H, 0, FORM_Y,
      color, C.card, 0.97, 1.8
    );

    const title = text(
      heading,
      P ? 20 : 17,
      C.muted,
      0,
      FORM_Y + FORM_H * 0.29,
      true,
      FORM_W - 0.50
    );

    const eq = text(
      equation,
      P ? 34 : 32,
      color,
      0,
      FORM_Y - FORM_H * 0.15,
      true,
      FORM_W - 0.65
    );

    return new M.VGroup(bg, title, eq);
  }

  async function fade(...objects) {
    const items = objects.filter(Boolean);
    if (items.length) {
      await play(
        ...items.map(o => new M.FadeOut(o, { runTime: 0.32 }))
      );
    }
  }

  async function appear(...objects) {
    const items = objects.filter(Boolean);
    if (items.length) {
      await play(
        ...items.map(o => new M.FadeIn(o, { runTime: 0.42 }))
      );
    }
  }

  let formulaNow = null;

  async function setFormula(heading, equation, color = GOLD) {
    const next = formula(heading, equation, color);

    if (formulaNow) await fade(formulaNow);

    formulaNow = next;
    await appear(formulaNow);
  }

  let leftTotal = total("4 coins", -X, 4, BLUE);
  let rightTotal = total("9 coins", X, 9, C.ink);

  async function replaceTotals(left, right) {
    await fade(leftTotal, rightTotal);
    leftTotal = left;
    rightTotal = right;
    await appear(leftTotal, rightTotal);
  }

  const left = Array.from(
    { length: 4 },
    (_, j) => coin(-X, j, BLUE)
  );

  const right = Array.from(
    { length: 9 },
    (_, j) => coin(X, j, j < 4 ? BLUE : ORANGE)
  );

  const leftChance = chance(-X);
  const rightChance = chance(X);

  const leftOrder = text(
    "1 order",
    P ? 24 : 21,
    C.muted,
    -X,
    ORDER_Y
  );

  const rightOrder = text(
    "3 orders",
    P ? 24 : 21,
    C.muted,
    X,
    ORDER_Y
  );

  const floor = new M.Line({
    start: point(-X - BW / 2 - 0.35, BASE),
    end: point(X + BW / 2 + 0.35, BASE),
    color: C.muted,
    strokeWidth: 2
  });

  const commonLeft = stackFrame(-X, 0, 4, BLUE);
  const commonRight = stackFrame(X, 0, 4, BLUE);
  const extraFrame = stackFrame(X, 4, 9, ORANGE);

  const guide = new M.DashedLine({
    start: point(-X + BW / 2 + 0.13, BASE + 4 * PITCH),
    end: point(X - BW / 2 - 0.13, BASE + 4 * PITCH),
    color: BLUE,
    strokeWidth: 2
  });

  // 00 — Two possible bills, with equal probabilities.

  await until(S(0));

  await play(
    new M.Create(floor),
    new M.FadeIn(leftOrder),
    new M.FadeIn(rightOrder)
  );

  await play(
    new M.LaggedStart(
      [
        ...left.map(b => new M.FadeIn(b)),
        ...right.map(b => new M.FadeIn(b))
      ],
      { lagRatio: 0.07, runTime: 1.5 }
    )
  );

  await appear(
    leftTotal,
    rightTotal,
    leftChance,
    rightChance
  );

  await setFormula(
    "EQUALLY LIKELY",
    "½  +  ½",
    C.ink
  );

  // 01 — Add the two bills.

  await until(S(1));

  await play(
    new M.Indicate(leftTotal, { color: GOLD }),
    new M.Indicate(rightTotal, { color: GOLD })
  );

  await setFormula(
    "ADD THE TWO BILLS",
    "4 + 9 = 13 coins",
    GOLD
  );

  // 02 — Divide the sum by two.

  await until(S(2));

  await setFormula(
    "DIVIDE BY TWO",
    "13 ÷ 2 = 6.5 coins",
    GOLD
  );

  // 03 — Name the expected cost.

  await until(S(3));

  await setFormula(
    "EXPECTED COST",
    "6.5 coins",
    GREEN
  );

  await play(
    new M.Indicate(formulaNow.submobjects[2], {
      color: GREEN,
      runTime: 1.1
    })
  );

  // 04 — The average is not a possible individual bill.

  await until(S(4));

  await setFormula(
    "ONE DAY'S ACTUAL BILL",
    "4 coins  or  9 coins",
    C.ink
  );

  await play(
    new M.LaggedStart(
      [
        new M.Indicate(leftTotal, { color: BLUE }),
        new M.Indicate(rightTotal, { color: ORANGE })
      ],
      { lagRatio: 0.65, runTime: 1.5 }
    )
  );

  // 05 — Reveal the matching four-coin parts.

  await until(S(5));

  await play(
    new M.Create(commonLeft),
    new M.Create(commonRight),
    new M.Create(guide)
  );

  await setFormula(
    "PAID BEFORE THE ORDER ARRIVES",
    "4 coins on both paths",
    BLUE
  );

  // 06 — The additional five coins occur on only one path.

  await until(S(6));

  await play(new M.Create(extraFrame));

  await setFormula(
    "EXTRA PURCHASE",
    "5 coins  ×  ½ chance",
    ORANGE
  );

  await play(
    new M.Indicate(rightChance, {
      color: ORANGE,
      runTime: 1.0
    })
  );

  // 07 — Halve the orange contribution.
  // Each orange unit smoothly becomes half a coin.

  await until(S(7));

  await fade(extraFrame, rightTotal);
  rightTotal = null;

  await play(
    new M.LaggedStart(
      right.slice(4).map((b, k) => {
        const h = PITCH / 2;

        const target = rect(
          BW,
          h - GAP / 2,
          X,
          BASE + 4 * PITCH + (k + 0.5) * h,
          ORANGE,
          ORANGE,
          0.85,
          1
        );

        return new M.Transform(b, target);
      }),
      { lagRatio: 0.08, runTime: 1.45 }
    )
  );

  rightTotal = total("2.5 extra", X, 6.5, ORANGE);
  await appear(rightTotal);

  await setFormula(
    "AVERAGE EXTRA PURCHASE",
    "0.5 × 5 = 2.5 coins",
    ORANGE
  );

  // 08 — Combine the fixed cost and average additional cost.

  await until(S(8));

  await fade(commonLeft, commonRight, guide, rightTotal);

  rightTotal = total("6.5 coins", X, 6.5, GREEN);
  await appear(rightTotal);

  await setFormula(
    "EXPECTED COST",
    "4 + 0.5 × 5 = 6.5",
    GREEN
  );

  // 09 — Restore the original bills to introduce the general rule.

  await until(S(9));

  await fade(leftTotal, rightTotal, formulaNow);

  leftTotal = null;
  rightTotal = null;
  formulaNow = null;

  await play(
    new M.LaggedStart(
      right.slice(4).map(
        (b, k) => new M.Transform(
          b,
          coin(X, k + 4, ORANGE)
        )
      ),
      { lagRatio: 0.07, runTime: 1.1 }
    )
  );

  leftTotal = total("4 coins", -X, 4, BLUE);
  rightTotal = total("9 coins", X, 9, C.ink);

  await appear(leftTotal, rightTotal);

  await setFormula(
    "THE EXPECTED COST RULE",
    "(bill × chance) + (bill × chance)",
    C.ink
  );

  // 10 — Apply a half-weight to each complete bill.

  await until(S(10));

  await fade(leftTotal, rightTotal, formulaNow);

  leftTotal = null;
  rightTotal = null;
  formulaNow = null;

  await play(
    new M.LaggedStart(
      [
        ...left.map(
          (b, j) => new M.Transform(
            b,
            coin(-X, j, BLUE, 0.5)
          )
        ),

        ...right.map(
          (b, j) => new M.Transform(
            b,
            coin(
              X,
              j,
              j < 4 ? BLUE : ORANGE,
              0.5
            )
          )
        )
      ],
      { lagRatio: 0.045, runTime: 1.55 }
    )
  );

  leftTotal = total("2 coins", -X, 2, BLUE);
  rightTotal = total("4.5 coins", X, 4.5, ORANGE);

  await appear(leftTotal, rightTotal);

  await setFormula(
    "TAKE HALF OF EACH BILL",
    "½ × 4 = 2     ½ × 9 = 4.5",
    GOLD
  );

  // 11 — The two weighted contributions give the same answer.

  await until(S(11));

  await setFormula(
    "EXPECTED COST",
    "2 + 4.5 = 6.5 coins",
    GREEN
  );

  await play(
    new M.Indicate(formulaNow.submobjects[2], {
      color: GREEN,
      runTime: 1.1
    })
  );

  // Leave an empty stage for Step 04.

  await until(Math.max(S(11), E(11) - 0.55));

  await fade(
    floor,
    ...left,
    ...right,
    leftOrder,
    rightOrder,
    leftChance,
    rightChance,
    leftTotal,
    rightTotal,
    formulaNow
  );
}
