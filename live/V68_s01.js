// STEP 01
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const BLUE = "#60B5FA";
  const AMBER = C.amber;
  const GOLD = "#F5CF73";
  const GREEN = C.green;
  const BORDER = "#64748B";

  // ---------- Drawing helpers ----------

  const live = new Set();
  const pos = (x, y) => [x, y, 0];

  function txt(s, size, color, x, y, bold = false, maxW = FW - 1) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxW) t.scale(maxW / t.getWidth());
    t.moveTo(pos(x, y));
    return t;
  }

  function panel(x, y, w, h, color, opacity = 0.07) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.18,
      color,
      strokeWidth: 1.8
    });
    r.setFill(color, opacity);
    r.moveTo(pos(x, y));
    return r;
  }

  function rect(x, y, w, h, color, opacity = 1, radius = 0.07) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth: 1
    });
    r.setFill(color, opacity);
    r.moveTo(pos(x, y));
    return r;
  }

  function circle(x, y, radius, color, opacity = 1) {
    const c = new M.Circle({
      radius,
      color,
      strokeWidth: 1.5
    });
    c.setFill(color, opacity);
    c.moveTo(pos(x, y));
    return c;
  }

  function segment(a, b, color, width = 2.5) {
    return new M.Line({
      start: a,
      end: b,
      color,
      strokeWidth: width
    });
  }

  function arrow(a, b, color) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const d = Math.hypot(dx, dy);
    const ux = dx / d;
    const uy = dy / d;
    const h = 0.14;
    const w = 0.075;

    const l = [
      b[0] - h * ux - w * uy,
      b[1] - h * uy + w * ux,
      0
    ];

    const r = [
      b[0] - h * ux + w * uy,
      b[1] - h * uy - w * ux,
      0
    ];

    return new M.VGroup(
      segment(a, b, color),
      segment(l, b, color),
      segment(r, b, color)
    );
  }

  function enter(...objects) {
    return objects.map(o => {
      live.add(o);
      return new M.FadeIn(o);
    });
  }

  function leave(...objects) {
    return objects.filter(o => live.has(o)).map(o => {
      live.delete(o);
      return new M.FadeOut(o);
    });
  }

  function grow(o) {
    live.add(o);
    return new M.Create(o);
  }

  function coin(x, y, radius = 0.15) {
    return new M.VGroup(
      circle(x, y, radius, GOLD, 0.24),
      circle(x, y, radius * 0.73, GOLD, 0.15),
      segment(
        pos(x, y - radius * 0.38),
        pos(x, y + radius * 0.38),
        GOLD,
        2
      )
    );
  }

  function money(s, x, y, color = GOLD, size = 21) {
    const t = txt(s, size, color, 0, 0, true);
    const r = 0.135;
    const total = t.getWidth() + 2 * r + 0.15;
    const left = x - total / 2;

    t.moveTo(pos(left + 2 * r + 0.15 + t.getWidth() / 2, y));

    return new M.VGroup(
      coin(left + r, y, r),
      t
    );
  }

  // A geometric van icon, independent of fonts and external images.
  function van(x, y, color, worn = false, k = 1) {
    const at = (a, b) => pos(x + a * k, y + b * k);

    const cargo = rect(
      x - 0.17 * k, y + 0.09 * k,
      0.78 * k, 0.47 * k,
      color, 0.78, 0.065 * k
    );

    const cab = rect(
      x + 0.35 * k, y + 0.015 * k,
      0.36 * k, 0.32 * k,
      color, 0.88, 0.065 * k
    );

    const chassis = rect(
      x, y - 0.12 * k,
      1.10 * k, 0.10 * k,
      color, 0.85, 0.025 * k
    );

    const window = rect(
      x + 0.37 * k, y + 0.075 * k,
      0.17 * k, 0.115 * k,
      "#DDEEFF", 0.90, 0.025 * k
    );

    const wheelL = circle(
      x - 0.34 * k, y - 0.18 * k,
      0.12 * k, "#17212F", 1
    );

    const wheelR = circle(
      x + 0.34 * k, y - 0.18 * k,
      0.12 * k, "#17212F", 1
    );

    const hubL = circle(
      x - 0.34 * k, y - 0.18 * k,
      0.043 * k, C.ink, 0.8
    );

    const hubR = circle(
      x + 0.34 * k, y - 0.18 * k,
      0.043 * k, C.ink, 0.8
    );

    const detail = worn
      ? [
          segment(at(-0.38, 0.20), at(-0.20, 0.04), GOLD, 2),
          segment(at(-0.32, 0.04), at(-0.14, 0.20), GOLD, 2)
        ]
      : [
          segment(
            at(-0.43, 0.23),
            at(0.08, 0.23),
            "#E4F4FF",
            2
          )
        ];

    return new M.VGroup(
      cargo, cab, chassis, window,
      ...detail,
      wheelL, wheelR, hubL, hubR
    );
  }

  function kit(x, y, color, k = 1) {
    const body = rect(
      x, y,
      0.55 * k, 0.44 * k,
      color, 0.18, 0.055 * k
    );

    const band = rect(
      x, y,
      0.115 * k, 0.44 * k,
      color, 0.72, 0.02 * k
    );

    const seam = segment(
      pos(x - 0.275 * k, y + 0.10 * k),
      pos(x + 0.275 * k, y + 0.10 * k),
      color,
      1.5
    );

    return new M.VGroup(body, band, seam);
  }

  // ============================================================
  // RECAP: the previous kit-order decision
  // ============================================================

  const rootY = P ? 3.65 : 1.85;
  const forkY = P ? 1.45 : 0.22;
  const forkX = P ? 1.80 : 2.70;
  const forkW = P ? 3.20 : 4.10;
  const forkH = P ? 1.55 : 1.48;

  const root = new M.VGroup(
    panel(0, rootY, P ? 3.60 : 3.90, 0.95, C.cyan, 0.09),
    kit(-1.13, rootY, C.cyan, 1.05),
    txt("Kit order", 28, C.ink, 0.33, rootY, true, 2.25)
  );

  const reserve = new M.VGroup(
    panel(-forkX, forkY, forkW, forkH, C.cyan),
    txt(
      "Reserve now", 25, C.cyan,
      -forkX, forkY + 0.34, true, forkW - 0.35
    )
  );

  const extra = new M.VGroup(
    panel(forkX, forkY, forkW, forkH, AMBER),
    txt(
      "Buy extra later", 25, AMBER,
      forkX, forkY + 0.34, true, forkW - 0.35
    )
  );

  const reserveArrow = arrow(
    pos(-0.48, rootY - 0.48),
    pos(-forkX, forkY + forkH / 2 + 0.08),
    C.cyan
  );

  const extraArrow = arrow(
    pos(0.48, rootY - 0.48),
    pos(forkX, forkY + forkH / 2 + 0.08),
    AMBER
  );

  // Sentence 0: Remember our case.
  await until(S(0));
  await play(...enter(root));

  // Sentence 1: Connect this lesson to part 1.
  const recapLabel = txt(
    "Previously: sequential decisions",
    P ? 23 : 22,
    C.muted,
    0,
    P ? -0.05 : -1.02,
    false
  );

  await until(S(1));
  await play(...enter(recapLabel));

  // Sentence 2: The two ways to order kits.
  const reservePrice = money(
    "2 / kit",
    -forkX, forkY - 0.27,
    GOLD, 25
  );

  const extraPrice = money(
    "5 / kit",
    forkX, forkY - 0.27,
    GOLD, 25
  );

  await until(S(2));
  await play(...leave(recapLabel));

  await play(
    grow(reserveArrow),
    grow(extraArrow),
    ...enter(reserve, extra)
  );

  await play(...enter(reservePrice, extraPrice));

  // Sentence 3: Equal demand chances, zero leftovers,
  // and the previously established best order.

  const demandY = P ? -0.62 : -1.14;
  const demandX = P ? 1.65 : 2.05;

  const demandOne = new M.VGroup(
    kit(-demandX, demandY, C.cyan, 0.72),
    txt(
      "1 kit · ½",
      21, C.ink,
      -demandX, demandY - 0.43, true
    )
  );

  const demandThree = new M.VGroup(
    kit(demandX - 0.43, demandY, C.cyan, 0.72),
    kit(demandX, demandY, C.cyan, 0.72),
    kit(demandX + 0.43, demandY, C.cyan, 0.72),
    txt(
      "3 kits · ½",
      21, C.ink,
      demandX, demandY - 0.43, true
    )
  );

  const leftover = txt(
    "Leftover value = 0",
    18, C.muted,
    0, P ? -1.72 : -1.99
  );

  const bestOrder = new M.VGroup(
    panel(
      0, P ? -2.70 : -2.60,
      P ? 5.95 : 6.30, 0.65,
      GREEN, 0.12
    ),
    txt(
      "Best average bill: reserve 3",
      P ? 25 : 24,
      GREEN,
      0, P ? -2.70 : -2.60,
      true, P ? 5.60 : 5.95
    )
  );

  await until(S(3));
  await play(...enter(demandOne, demandThree));

  await play(...enter(leftover));

  await play(
    ...enter(bestOrder),
    new M.Indicate(reserve, { color: GREEN })
  );

  // ============================================================
  // MAIN VISUAL: two-week delivery-van calendar
  // ============================================================

  const weeks = P ? [-1.82, 1.82] : [-4.05, -0.12];
  const rowY = P ? [1.63, -0.73] : [0.94, -1.10];

  const cellW = P ? 3.35 : 3.55;
  const cellH = P ? 2.02 : 1.80;
  const headY = P ? 3.20 : 2.17;

  const saleX = P ? weeks : [4.20, 4.20];
  const saleY = P ? [-3.54, -3.54] : rowY;
  const saleW = P ? 3.35 : 2.85;
  const saleH = P ? 1.55 : 1.80;

  const feeY = P ? 4.30 : 2.88;
  const goalY = P ? -5.02 : -2.56;

  const weekHeaders = weeks.map((x, i) =>
    new M.VGroup(
      panel(x, headY, cellW, 0.58, BORDER, 0.10),
      txt(
        `WEEK ${i + 1}`,
        23, C.ink,
        x, headY, true
      )
    )
  );

  const cells = [];
  const identities = [];
  const actions = [];
  const earnings = [];

  for (let w = 0; w < 2; w++) {
    for (let r = 0; r < 2; r++) {
      const x = weeks[w];
      const y = rowY[r];
      const sound = r === 0;
      const color = sound ? BLUE : AMBER;
      const name = sound ? "Sound" : "Worn";

      cells.push(panel(x, y, cellW, cellH, color, 0.065));

      const idY = y + (P ? 0.58 : 0.51);

      identities.push(
        new M.VGroup(
          van(
            x - cellW / 2 + 0.72,
            idY,
            color,
            !sound,
            0.81
          ),
          txt(
            name, 27, color,
            x + 0.34, idY, true,
            cellW - 1.50
          )
        )
      );

      const actionY = y + 0.02;
      const buttonW = (cellW - 0.51) / 2;

      const keepX = x - buttonW / 2 - 0.065;
      const replaceX = x + buttonW / 2 + 0.065;

      actions.push(
        new M.VGroup(
          panel(
            keepX, actionY,
            buttonW, 0.43,
            color, 0.12
          ),
          txt(
            "Keep", 19, C.ink,
            keepX, actionY, true,
            buttonW - 0.15
          ),
          panel(
            replaceX, actionY,
            buttonW, 0.43,
            C.violet, 0.10
          ),
          txt(
            "Replace", 19, C.violet,
            replaceX, actionY, true,
            buttonW - 0.15
          )
        )
      );

      const earnY = y - (P ? 0.57 : 0.53);

      earnings.push(
        money(
          sound ? "Sound work +6" : "Worn work +2",
          x, earnY,
          GOLD, P ? 18 : 19
        )
      );
    }
  }

  // Sentence 4: Dissolve the recap completely.
  // The empty calendar becomes the single main visual.

  await until(S(4));
  await play(...leave(...Array.from(live)));

  await play(
    new M.LaggedStart(
      enter(...weekHeaders),
      { lagRatio: 0.15, runTime: 0.9 }
    )
  );

  await play(...enter(...cells));

  // Sentence 5: Reveal the sound and worn rows in both weeks.

  await until(S(5));
  await play(
    new M.LaggedStart(
      enter(identities[0], identities[2]),
      { lagRatio: 0.12, runTime: 0.9 }
    )
  );

  await play(
    new M.LaggedStart(
      enter(identities[1], identities[3]),
      { lagRatio: 0.12, runTime: 0.9 }
    )
  );

  // Sentence 6: Both conditions allow keep or replace.

  const replacementFee = new M.VGroup(
    panel(
      P ? 0 : -2.08, feeY,
      P ? 6.35 : 7.35, 0.58,
      C.violet, 0.08
    ),
    txt(
      "Replace: pay 5 coins before work",
      P ? 22 : 23,
      C.violet,
      P ? 0 : -2.08,
      feeY, true,
      P ? 6.00 : 7.00
    )
  );

  await until(S(6));
  await play(
    new M.LaggedStart(
      enter(...actions),
      { lagRatio: 0.10, runTime: 1.15 }
    )
  );

  await play(...enter(replacementFee));

  // Sentence 7: Work earnings depend on the condition
  // at the start of work, not the end of the week.

  await until(S(7));
  await play(...enter(earnings[0], earnings[2]));

  await play(...enter(earnings[1], earnings[3]));

  // Sentence 8: Sell the van after week two.

  const saleHeaderY = P ? -2.40 : headY;
  const saleHeaderX = P ? 0 : 4.20;

  const saleHeader = new M.VGroup(
    panel(
      saleHeaderX, saleHeaderY,
      P ? 6.99 : saleW,
      0.58, BORDER, 0.10
    ),
    txt(
      "SALE AFTER WEEK 2",
      P ? 23 : 20,
      C.ink,
      saleHeaderX, saleHeaderY,
      true,
      P ? 6.60 : saleW - 0.20
    )
  );

  function saleCard(r) {
    const sound = r === 0;
    const color = sound ? BLUE : AMBER;
    const x = saleX[r];
    const y = saleY[r];

    return new M.VGroup(
      panel(x, y, saleW, saleH, color, 0.08),
      van(
        x - 0.67,
        y + 0.37,
        color,
        !sound,
        0.72
      ),
      txt(
        sound ? "Sound" : "Worn",
        22, color,
        x + 0.35, y + 0.37,
        true, saleW - 1.20
      ),
      money(
        sound ? "3 coins" : "0 coins",
        x, y - 0.30,
        GOLD, 27
      )
    );
  }

  const saleSound = saleCard(0);
  const saleWorn = saleCard(1);

  await until(S(8));
  await play(...enter(saleHeader));

  await play(...enter(saleSound));
  await play(...enter(saleWorn));

  // Sentence 9: A new decision is made after observing
  // the condition at the start of each week.

  const observe = txt(
    "See the condition, then choose",
    P ? 23 : 25,
    C.cyan,
    0, goalY,
    true, FW - 1.0
  );

  await until(S(9));
  await play(
    ...enter(observe),
    new M.LaggedStart(
      identities.map(o =>
        new M.Indicate(o, { color: C.cyan })
      ),
      { lagRatio: 0.22, runTime: 2.0 }
    )
  );

  // Sentence 10: State the objective without introducing
  // any premature numerical totals.

  const objective = new M.VGroup(
    panel(
      0, goalY,
      P ? 7.0 : 11.9,
      P ? 1.02 : 0.70,
      GREEN, 0.075
    ),

    txt(
      "Highest average total",
      P ? 23 : 24,
      GREEN,
      P ? 0 : -3.68,
      P ? goalY + 0.24 : goalY,
      true,
      P ? 6.60 : 4.0
    ),

    txt(
      "Work earnings + sale − replacement payments",
      P ? 19 : 22,
      C.ink,
      P ? 0 : 2.04,
      P ? goalY - 0.23 : goalY,
      false,
      P ? 6.55 : 7.20
    )
  );

  await until(S(10));
  await play(...leave(observe));

  await play(...enter(objective));

  // Sentence 11: Reinforce the four decision positions.

  await until(S(11));
  await play(
    new M.LaggedStart(
      [
        actions[0],
        actions[1],
        actions[2],
        actions[3]
      ].map(o =>
        new M.Indicate(o, { color: C.ink })
      ),
      { lagRatio: 0.25, runTime: 2.0 }
    )
  );

  // Clear the stage immediately before the step ends.
  await until(Math.max(S(11), E(11) - 0.85));

  await play(
    ...Array.from(live).map(o =>
      new M.FadeOut(o, { runTime: 0.75 })
    )
  );

  live.clear();
}
