// STEP 04
export default async function (L) {
  const {
    M, S, E, until, play, show, showA, T, pill, P, FW, FH, C
  } = L;

  // V68 — Solve the Last Week
  // Responsive comparison board with progressive calculations.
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

  async function appear(...objects) {
    const items = objects.filter(Boolean);
    if (!items.length) return;

    items.forEach(o => live.add(o));

    await play(...items.map(o =>
      new M.FadeIn(o, { runTime: 0.50 })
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
    const items = objects.filter(Boolean);
    if (!items.length) return;

    await play(...items.map(o =>
      new M.Indicate(o, { runTime: 0.80 })
    ));
  }

  // ----------------------------------------------------------
  // Responsive layout.
  // One centered Week 2 comparison board.
  // Rows = observed van condition.
  // Columns = available action.
  // ----------------------------------------------------------

  const SX = -4.25;

  const KX = P ? -1.75 : -1.05;
  const RX = P ?  1.75 :  3.25;

  const SY = P ?  2.10 :  0.95;
  const WY = P ? -1.00 : -0.95;

  const CW = P ? 3.25 : 3.90;
  const CH = P ? 1.72 : 1.58;

  const HY = P ? 4.14 : 2.21;

  const FY = P ? -3.25 : -2.45;
  const FWID = P ? 6.75 : 10.50;
  const FHT = P ? 1.35 : 0.92;

  const weekLabel = text(
    "WEEK 2",
    P ? 30 : 24, BLUE,
    P ? 0 : SX,
    P ? 4.92 : HY,
    P ? 5.5 : 2.1
  );

  const keepHeading = text(
    "KEEP",
    25, INK,
    KX, HY, CW
  );

  const replaceHeading = text(
    "REPLACE",
    25, INK,
    RX, HY, CW
  );

  function conditionLabel(y, name, color) {
    if (P) {
      return new M.VGroup(
        panel(0, y + 1.27, 6.75, 0.60, color, 0.88),

        text(
          `${name} van`,
          23, color,
          0, y + 1.27,
          6.0
        )
      );
    }

    return new M.VGroup(
      panel(SX, y, 2.10, CH, color),

      text(name, 26, color, SX, y + 0.17, 1.85),
      text("van", 19, color, SX, y - 0.24, 1.85)
    );
  }

  const soundLabel = conditionLabel(SY, "Sound", BLUE);
  const wornLabel = conditionLabel(WY, "Worn", AMBER);

  // All cell backgrounds are independent objects.
  // Calculation text can be changed without disturbing the board.

  function makeCell(x, y, color) {
    return {
      x,
      y,
      color,

      background: panel(
        x, y, CW, CH, color, 0.85
      ),

      content: null,
      result: null,
      winner: null
    };
  }

  const SK = makeCell(KX, SY, BLUE);
  const SR = makeCell(RX, SY, BLUE);
  const WK = makeCell(KX, WY, AMBER);
  const WR = makeCell(RX, WY, AMBER);

  const cells = [SK, SR, WK, WR];

  // ----------------------------------------------------------
  // Cell calculation helpers.
  // Each cell has a small descriptive line and a large equation.
  // Text widths are checked against the cell's available space.
  // ----------------------------------------------------------

  async function clearCell(cell) {
    await disappear(cell.content, cell.result);
    cell.content = null;
    cell.result = null;
  }

  async function fillCell(
    cell,
    upper,
    lower,
    upperColor = MUTED,
    lowerColor = INK,
    upperSize = 19,
    lowerSize = 30
  ) {
    await clearCell(cell);

    cell.content = text(
      upper, upperSize, upperColor,
      cell.x, cell.y + 0.33,
      CW - 0.40
    );

    cell.result = text(
      lower, lowerSize, lowerColor,
      cell.x, cell.y - 0.24,
      CW - 0.35
    );

    await appear(cell.content, cell.result);
  }

  async function markWinner(cell) {
    if (cell.winner) return;

    const outline = new M.RoundedRectangle({
      width: CW + 0.08,
      height: CH + 0.08,
      cornerRadius: 0.20,
      color: GREEN,
      strokeWidth: 4
    });

    outline.setFill(GREEN, 0);
    outline.moveTo(pt(cell.x, cell.y));

    cell.winner = outline;

    await appear(outline);

    if (cell.result) {
      cell.result.setColor(GREEN);
      await emphasize(cell.result);
    }
  }

  // ----------------------------------------------------------
  // Adjacent lower teaching area.
  // Leaves the comparison board completely visible.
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

  function footerMessage(message, color = GREEN, size = 27) {
    return [
      panel(0, FY, FWID, FHT, color),

      text(
        message, size, color,
        0, FY, FWID - 0.65
      )
    ];
  }

  function questionCard() {
    const tx = P ? -0.43 : -0.60;

    return [
      panel(0, FY, FWID, FHT, AMBER),

      text(
        "YOUR TURN",
        17, AMBER,
        tx, FY + (P ? 0.30 : 0.20),
        FWID - 2.0
      ),

      text(
        "Keep or replace the worn van?",
        P ? 24 : 27, INK,
        tx, FY - (P ? 0.23 : 0.20),
        FWID - 2.0
      )
    ];
  }

  // ----------------------------------------------------------
  // Seven-second countdown ring.
  // The interval is capped at the next sentence boundary if
  // the supplied narration timing provides a shorter pause.
  // ----------------------------------------------------------

  async function countdown(start, next) {
    const duration = Math.min(
      7,
      Math.max(0, next - start - 0.25)
    );

    const cx = FWID / 2 - 0.67;
    const cy = FY;
    const radius = P ? 0.43 : 0.31;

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

    let numeral = text("7", 23, AMBER, cx, cy);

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

      numeral = text(String(7 - k), 23, AMBER, cx, cy);
      live.add(numeral);

      await play(new M.FadeIn(numeral, { runTime: 0.12 }));
    }

    await until(start + duration);

    await disappear(background, segments[6], numeral);
  }

  // ==========================================================
  // Beat 0 — Begin with the Week 2 column.
  // ==========================================================

  await until(S(0));

  await appear(weekLabel, keepHeading, replaceHeading);

  await play(
    new M.LaggedStart(
      [
        soundLabel,
        SK.background,
        SR.background,
        wornLabel,
        WK.background,
        WR.background
      ].map(o => {
        live.add(o);
        return new M.FadeIn(o);
      }),
      {
        lagRatio: 0.12,
        runTime: 1.50
      }
    )
  );

  // ==========================================================
  // Beat 1 — Working backward.
  // ==========================================================

  await until(S(1));

  await setFooter([
    panel(0, FY, FWID, FHT, BLUE),

    text(
      "WORKING BACKWARD",
      16, MUTED,
      0, FY + (P ? 0.31 : 0.22),
      FWID - 0.6
    ),

    text(
      "Week 1  ←  Week 2",
      P ? 30 : 28, BLUE,
      0, FY - (P ? 0.22 : 0.20),
      FWID - 0.6
    )
  ]);

  await emphasize(weekLabel);

  // ==========================================================
  // Beat 2 — Keep a sound van.
  // Work earns 6; average resale adds 1.5.
  // ==========================================================

  await until(S(2));

  await clearFooter();
  await emphasize(soundLabel);

  await fillCell(
    SK,
    "Work earnings",
    "6 coins",
    MUTED,
    BLUE,
    19,
    35
  );

  await until(
    S(2) + Math.min(2.5, (E(2) - S(2)) * 0.40)
  );

  await fillCell(
    SK,
    "6 work + 1.5 resale",
    "6 + 1.5",
    MUTED,
    BLUE,
    19,
    34
  );

  // ==========================================================
  // Beat 3 — Keeping a sound van gives 7.5 coins.
  // ==========================================================

  await until(S(3));

  await fillCell(
    SK,
    "Work + average resale",
    "6 + 1.5 = 7.5",
    MUTED,
    BLUE,
    18,
    33
  );

  await emphasize(SK.result);

  // ==========================================================
  // Beat 4 — Replacement rejoins the sound-work path.
  // ==========================================================

  await until(S(4));

  await fillCell(
    SR,
    "Sound work: 6 coins",
    "Resale: 1.5",
    BLUE,
    BLUE,
    20,
    29
  );

  await setFooter(
    footerMessage(
      "Replace → same sound work and resale",
      BLUE,
      24
    )
  );

  await emphasize(SK.content, SR.content);

  // ==========================================================
  // Beat 5 — Subtract the replacement payment.
  // ==========================================================

  await until(S(5));

  await clearFooter();

  await fillCell(
    SR,
    "Work after payment",
    "6 − 5 = 1",
    MUTED,
    AMBER,
    19,
    34
  );

  await until(
    S(5) + Math.min(2.5, (E(5) - S(5)) * 0.38)
  );

  await fillCell(
    SR,
    "6 − 5 = 1",
    "1 + 1.5 = 2.5",
    AMBER,
    BLUE,
    23,
    32
  );

  await emphasize(SR.result);

  // ==========================================================
  // Beat 6 — Sound van: keeping wins.
  // ==========================================================

  await until(S(6));

  await setFooter(
    footerMessage("7.5 > 2.5   →   KEEP", GREEN, 32)
  );

  await markWinner(SK);

  // ==========================================================
  // Beat 7 — Keep a worn van.
  // ==========================================================

  await until(S(7));

  await clearFooter();
  await emphasize(wornLabel);

  await fillCell(
    WK,
    "2 work + 0 resale",
    "2 + 0 = 2",
    MUTED,
    AMBER,
    19,
    35
  );

  await emphasize(WK.result);

  // ==========================================================
  // Beat 8 — Both worn-row choices are now visible.
  // Replacement has the same sound-work calculation as above.
  // ==========================================================

  await until(S(8));

  await fillCell(
    WR,
    "6 − 5 = 1",
    "1 + 1.5 = 2.5",
    AMBER,
    BLUE,
    23,
    32
  );

  await setFooter(questionCard());

  // ==========================================================
  // Beat 9 — Seven-second thinking pause.
  // Neither worn-row choice is marked as the winner yet.
  // ==========================================================

  await until(S(9));

  await countdown(S(9), S(10));

  // ==========================================================
  // Beat 10 — Worn van: replacing wins.
  // ==========================================================

  await until(S(10));

  await setFooter(
    footerMessage("2.5 > 2   →   REPLACE", GREEN, 31)
  );

  await markWinner(WR);

  // ==========================================================
  // Beat 11 — Retain only the optimal last-week values as
  // the visual focus, ready to carry them into Week 1.
  // ==========================================================

  await until(S(11));

  await clearFooter();

  // Simplify the two winning cells without moving their frames.

  await clearCell(SK);
  await clearCell(WR);

  SK.content = text(
    "KEEP",
    19, GREEN,
    SK.x, SK.y + 0.35,
    CW - 0.4
  );

  SK.result = text(
    "7.5 coins",
    P ? 37 : 42, GREEN,
    SK.x, SK.y - 0.20,
    CW - 0.35
  );

  WR.content = text(
    "REPLACE",
    19, GREEN,
    WR.x, WR.y + 0.35,
    CW - 0.4
  );

  WR.result = text(
    "2.5 coins",
    P ? 37 : 42, GREEN,
    WR.x, WR.y - 0.20,
    CW - 0.35
  );

  await appear(
    SK.content,
    SK.result,
    WR.content,
    WR.result
  );

  // Remove the losing calculations to focus attention on
  // the values that will be used in the preceding week.

  await clearCell(SR);
  await clearCell(WK);

  await disappear(SR.background, WK.background);

  await setFooter([
    panel(0, FY, FWID, FHT, BLUE),

    text(
      "CARRY THE BEST TOTALS BACK",
      16, MUTED,
      0, FY + (P ? 0.31 : 0.21),
      FWID - 0.6
    ),

    text(
      "Week 1  ←  Week 2",
      P ? 30 : 29, BLUE,
      0, FY - (P ? 0.23 : 0.20),
      FWID - 0.6
    )
  ]);

  await emphasize(SK.result, WR.result);

  // Complete cleanup: the next step starts on an empty stage.

  await until(Math.max(S(11), E(11) - 0.65));

  await disappear(...Array.from(live));
}
