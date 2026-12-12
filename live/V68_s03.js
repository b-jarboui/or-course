// STEP 03
export default async function (L) {
  const {
    M, S, E, until, play, show, showA, T, pill, P, FW, FH, C
  } = L;

  // V68 — Find the Average Resale
  // Blue = sound. Amber = worn. Green = calculated average.
  // Uses the supplied engine API; runtime rendering has not been tested.

  const BLUE = C.cyan;
  const AMBER = C.amber;
  const GREEN = C.green;
  const INK = C.ink;
  const MUTED = C.muted;

  const live = new Set();
  const pt = (x, y) => [x, y, 0];

  function text(s, size, color, x, y, maxW = FW - 1) {
    const t = T(s, size, color, true);
    if (t.getWidth() > maxW) t.scale(maxW / t.getWidth());
    t.moveTo(pt(x, y));
    return t;
  }

  function panel(x, y, w, h, color, opacity = 0.94) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.18,
      color,
      strokeWidth: 2
    });
    r.setFill(C.card, opacity);
    r.moveTo(pt(x, y));
    return r;
  }

  function line(a, b, color, width = 3) {
    return new M.Line({
      start: a,
      end: b,
      color,
      strokeWidth: width
    });
  }

  function arrow(a, b, color) {
    const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const len = 0.21;
    const spread = 0.48;

    const u = pt(
      b[0] - len * Math.cos(angle - spread),
      b[1] - len * Math.sin(angle - spread)
    );

    const v = pt(
      b[0] - len * Math.cos(angle + spread),
      b[1] - len * Math.sin(angle + spread)
    );

    return new M.VGroup(
      line(a, b, color),
      line(b, u, color),
      line(b, v, color)
    );
  }

  async function appear(...objects) {
    const items = objects.filter(Boolean);
    if (!items.length) return;

    items.forEach(o => live.add(o));

    await play(...items.map(o =>
      new M.FadeIn(o, { runTime: 0.55 })
    ));
  }

  async function disappear(...objects) {
    const items = objects.filter(o => o && live.has(o));
    if (!items.length) return;

    await play(...items.map(o =>
      new M.FadeOut(o, { runTime: 0.35 })
    ));

    items.forEach(o => live.delete(o));
  }

  async function emphasize(...objects) {
    await play(...objects.map(o =>
      new M.Indicate(o, { runTime: 0.85 })
    ));
  }

  // ----------------------------------------------------------
  // Responsive layout.
  // Landscape: work on the left, resale on the right.
  // Portrait: work above, resale below.
  // ----------------------------------------------------------

  const BW = P ? 3.15 : 2.85;
  const BH = P ? 1.32 : 1.08;

  const soundStart = P ? pt(-1.85, 3.75) : pt(-4.25, 1.20);
  const wornStart  = P ? pt( 1.85, 3.75) : pt(-4.25, -0.70);

  const soundEnd = P ? pt(-1.85, 0.65) : pt(4.25, 1.20);
  const wornEnd  = P ? pt( 1.85, 0.65) : pt(4.25, -0.70);

  const FY = P ? -2.15 : -2.13;
  const FWIDTH = P ? 6.65 : 9.60;
  const FHEIGHT = P ? 1.66 : 1.12;

  const workHeading = text(
    "WEEK 2 WORK",
    19, MUTED,
    P ? 0 : -4.25,
    P ? 4.88 : 2.08
  );

  const resaleHeading = text(
    "FINAL SALE",
    19, MUTED,
    P ? 0 : 4.25,
    P ? -0.38 : 2.08
  );

  function startCard(pos, name, color) {
    const [x, y] = pos;

    return new M.VGroup(
      panel(x, y, BW, BH, color),
      text(name, 27, color, x, y + 0.17, BW - 0.30),
      text("Starts work", 17, MUTED, x, y - 0.22, BW - 0.30)
    );
  }

  function saleTag(pos, name, color) {
    const [x, y] = pos;

    return new M.VGroup(
      panel(x, y, BW, BH, color),
      text(name, 19, color, x, y + 0.27, BW - 0.30)
    );
  }

  function saleAmount(pos, amount, color) {
    return text(
      `${amount} coins`,
      33, color,
      pos[0], pos[1] - 0.16,
      BW - 0.30
    );
  }

  const soundCard = startCard(soundStart, "Sound", BLUE);
  const wornCard = startCard(wornStart, "Worn", AMBER);

  const soundTag = saleTag(soundEnd, "Sound resale", BLUE);
  const wornTag = saleTag(wornEnd, "Worn resale", AMBER);

  const three = saleAmount(soundEnd, 3, BLUE);
  const zero = saleAmount(wornEnd, 0, AMBER);

  let ss, sw, ww;
  let halfSound, halfWorn, certain;

  if (P) {
    const sourceBottom = soundStart[1] - BH / 2;
    const targetTop = soundEnd[1] + BH / 2;

    ss = arrow(
      pt(-2.08, sourceBottom - 0.04),
      pt(-2.08, targetTop + 0.06),
      BLUE
    );

    sw = arrow(
      pt(-1.22, sourceBottom - 0.04),
      pt(1.22, targetTop + 0.06),
      AMBER
    );

    ww = arrow(
      pt(2.08, sourceBottom - 0.04),
      pt(2.08, targetTop + 0.06),
      AMBER
    );

    halfSound = text("½", 26, BLUE, -2.55, 2.18);
    halfWorn = text("½", 26, AMBER, 0.05, 2.64);
    certain = text("Certain", 16, AMBER, 2.91, 2.18, 1.55);
  } else {
    const left = soundStart[0] + BW / 2 + 0.06;
    const right = soundEnd[0] - BW / 2 - 0.06;

    ss = arrow(
      pt(left, 1.38),
      pt(right, 1.38),
      BLUE
    );

    sw = arrow(
      pt(left, 0.99),
      pt(right, -0.49),
      AMBER
    );

    ww = arrow(
      pt(left, -0.88),
      pt(right, -0.88),
      AMBER
    );

    halfSound = text("½", 25, BLUE, 0, 1.76);
    halfWorn = text("½", 25, AMBER, -0.40, 0.01);
    certain = text("Certain", 17, AMBER, 0, -1.26);
  }

  // ----------------------------------------------------------
  // Lower calculation area. Never covers the fork.
  // ----------------------------------------------------------

  let footer = [];

  async function clearFooter() {
    await disappear(...footer);
    footer = [];
  }

  async function setFooter(objects) {
    await clearFooter();
    footer = objects;
    await appear(...footer);
  }

  function messageCard(message, color = INK, size = 26) {
    return [
      panel(0, FY, FWIDTH, FHEIGHT, color),
      text(message, size, color, 0, FY, FWIDTH - 0.65)
    ];
  }

  function questionCard() {
    const tx = P ? -0.48 : -0.62;

    return [
      panel(0, FY, FWIDTH, FHEIGHT, AMBER),
      text(
        "YOUR TURN",
        17, AMBER,
        tx, FY + (P ? 0.40 : 0.27),
        FWIDTH - 2.0
      ),
      text(
        "Find the average resale",
        P ? 25 : 28, INK,
        tx, FY - (P ? 0.20 : 0.19),
        FWIDTH - 2.0
      )
    ];
  }

  // A segmented ring gives a readable seven-second countdown.
  // If the actual narration pause is shorter, timing is capped
  // at the next sentence so that the animation stays synchronized.

  async function countdown(start, next) {
    const duration = Math.min(
      7,
      Math.max(0, next - start - 0.25)
    );

    const cx = FWIDTH / 2 - 0.73;
    const cy = FY;
    const radius = P ? 0.45 : 0.36;

    const background = new M.Circle({
      radius,
      color: MUTED,
      strokeWidth: 2
    });

    background.moveTo(pt(cx, cy));

    const segments = [];

    for (let i = 0; i < 7; i++) {
      const parts = [];
      const begin = Math.PI / 2 - i * 2 * Math.PI / 7;
      const sweep = 2 * Math.PI / 7 - 0.07;

      for (let j = 0; j < 6; j++) {
        const a = begin - sweep * j / 6;
        const b = begin - sweep * (j + 1) / 6;

        parts.push(line(
          pt(cx + radius * Math.cos(a), cy + radius * Math.sin(a)),
          pt(cx + radius * Math.cos(b), cy + radius * Math.sin(b)),
          AMBER, 4
        ));
      }

      segments.push(new M.VGroup(...parts));
    }

    let numeral = text("7", 24, AMBER, cx, cy);

    const timerObjects = [background, ...segments, numeral];
    timerObjects.forEach(o => live.add(o));

    await play(...timerObjects.map(o =>
      new M.FadeIn(o, { runTime: 0.18 })
    ));

    for (let k = 1; k <= 6; k++) {
      await until(start + duration * k / 7);

      await play(
        new M.FadeOut(segments[k - 1], { runTime: 0.12 }),
        new M.FadeOut(numeral, { runTime: 0.12 })
      );

      live.delete(segments[k - 1]);
      live.delete(numeral);

      numeral = text(String(7 - k), 24, AMBER, cx, cy);
      live.add(numeral);

      await play(new M.FadeIn(numeral, { runTime: 0.12 }));
    }

    await until(start + duration);

    await disappear(background, segments[6], numeral);
  }

  // ==========================================================
  // Beat 0 — Look beyond week two.
  // ==========================================================

  await until(S(0));

  await appear(workHeading, resaleHeading, soundCard);

  await appear(ss, sw, soundTag, wornTag);

  // ==========================================================
  // Beat 1 — Sound resale = 3 coins.
  // ==========================================================

  await until(S(1));

  await appear(three);
  await emphasize(three);

  // ==========================================================
  // Beat 2 — Worn resale = 0; kept worn is certain.
  // ==========================================================

  await until(S(2));

  await appear(zero);
  await appear(wornCard, ww, certain);
  await emphasize(zero);

  // ==========================================================
  // Beat 3 — A sound start does not guarantee a sound sale.
  // ==========================================================

  await until(S(3));

  await emphasize(soundCard);
  await emphasize(ss, sw);

  // ==========================================================
  // Beat 4 — Equal probabilities.
  // ==========================================================

  await until(S(4));

  await appear(halfSound, halfWorn);

  await setFooter(
    messageCard("Add the sale amounts, then divide by 2", GREEN, 25)
  );

  // ==========================================================
  // Beat 5 — Your turn.
  // ==========================================================

  await until(S(5));

  await setFooter(questionCard());

  // ==========================================================
  // Beat 6 — Seven-second thinking pause.
  // ==========================================================

  await until(S(6));

  await countdown(S(6), S(7));

  // ==========================================================
  // Beat 7 — Reveal the calculation in two stages.
  // ==========================================================

  await until(S(7));

  await clearFooter();

  const equationPanel = panel(
    0, FY, FWIDTH, FHEIGHT, GREEN
  );

  const addition = text(
    "3 + 0 = 3",
    P ? 32 : 35, INK,
    P ? 0 : -2.25,
    P ? FY + 0.39 : FY,
    P ? FWIDTH - 0.6 : 4.1
  );

  const division = text(
    "3 ÷ 2 = 1.5",
    P ? 37 : 39, GREEN,
    P ? 0 : 2.25,
    P ? FY - 0.37 : FY,
    P ? FWIDTH - 0.6 : 4.1
  );

  footer = [equationPanel, addition];

  await appear(equationPanel, addition);

  await until(
    S(7) + Math.min(2.0, (E(7) - S(7)) * 0.32)
  );

  footer.push(division);

  await appear(division);
  await emphasize(division);

  // ==========================================================
  // Beat 8 — Actual resale versus average resale.
  // ==========================================================

  await until(S(8));

  await setFooter([
    panel(0, FY, FWIDTH, FHEIGHT, GREEN),

    text(
      "Actual sale: 3 or 0 coins",
      P ? 25 : 26, INK,
      0, FY + (P ? 0.37 : 0.24),
      FWIDTH - 0.6
    ),

    text(
      "Average: 1.5 coins",
      P ? 31 : 32, GREEN,
      0, FY - (P ? 0.36 : 0.26),
      FWIDTH - 0.6
    )
  ]);

  await emphasize(three, zero);

  // ==========================================================
  // Beat 9 — The long-run average.
  // ==========================================================

  await until(S(9));

  await setFooter([
    panel(0, FY, FWIDTH, FHEIGHT, GREEN),

    text(
      "Repeat the final week many times",
      P ? 22 : 24, MUTED,
      0, FY + (P ? 0.38 : 0.24),
      FWIDTH - 0.6
    ),

    text(
      "Average approaches 1.5 coins",
      P ? 29 : 33, GREEN,
      0, FY - (P ? 0.33 : 0.25),
      FWIDTH - 0.6
    )
  ]);

  // ==========================================================
  // Beat 10 — Average resale for each work-start condition.
  // ==========================================================

  await until(S(10));

  await clearFooter();

  const gap = P ? 0.26 : 0.34;
  const w = (FWIDTH - gap) / 2;
  const lx = -(w + gap) / 2;
  const rx = (w + gap) / 2;

  function averageCard(x, name, amount, color) {
    return new M.VGroup(
      panel(x, FY, w, FHEIGHT, color),

      text(
        name,
        P ? 17 : 19, color,
        x, FY + (P ? 0.39 : 0.26),
        w - 0.35
      ),

      text(
        `${amount} coins`,
        P ? 32 : 35, color,
        x, FY - (P ? 0.27 : 0.23),
        w - 0.35
      )
    );
  }

  const soundAverage = averageCard(
    lx, "Sound start: average", 1.5, BLUE
  );

  const wornAverage = averageCard(
    rx, "Kept worn: average", 0, AMBER
  );

  footer = [soundAverage, wornAverage];

  await appear(soundAverage, wornAverage);

  // ==========================================================
  // Beat 11 — Carry the resale values into the next step.
  // ==========================================================

  await until(S(11));

  await emphasize(soundAverage, wornAverage);

  // Clear the complete stage before step 04.

  await until(Math.max(S(11), E(11) - 0.65));

  await disappear(...Array.from(live));
}
