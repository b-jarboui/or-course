// STEP 02
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const BLUE = "#60B5FA";
  const AMBER = C.amber;
  const GOLD = "#F5CF73";
  const VIOLET = C.violet;
  const GREEN = C.green;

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

  function arrow(a, b, color, width = 3) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const d = Math.hypot(dx, dy);
    const ux = dx / d;
    const uy = dy / d;
    const h = 0.16;
    const w = 0.085;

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
      segment(a, b, color, width),
      segment(l, b, color, width),
      segment(r, b, color, width)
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

  function money(s, x, y, size = 27) {
    const t = txt(s, size, GOLD, 0, 0, true);
    const r = 0.15;
    const total = t.getWidth() + 2 * r + 0.15;
    const left = x - total / 2;

    t.moveTo(pos(left + 2 * r + 0.15 + t.getWidth() / 2, y));

    return new M.VGroup(
      coin(left + r, y, r),
      t
    );
  }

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

  function probability(s, x, y, color, w = 0.65) {
    return new M.VGroup(
      panel(x, y, w, 0.46, color, 0.09),
      txt(s, 23, color, x, y, true, w - 0.12)
    );
  }

  let footerNow = null;

  async function footer(s, color = C.ink, formula = false) {
    if (footerNow) {
      await play(...leave(footerNow));
    }

    const y = P ? -4.80 : -2.65;
    const w = P ? 7.05 : 10.30;

    footerNow = new M.VGroup(
      panel(xZero(), y, w, P ? 0.80 : 0.62, color, 0.075),
      txt(
        s,
        formula ? (P ? 28 : 29) : (P ? 23 : 24),
        color,
        0, y, true, w - 0.38
      )
    );

    await play(...enter(footerNow));
  }

  function xZero() {
    return 0;
  }

  // ============================================================
  // RESPONSIVE FLOW DIAGRAM
  //
  // Landscape: flow runs from left to right.
  // Portrait: flow runs from top to bottom.
  //
  // Both replacement choices converge on the SAME sound-work
  // node, so they inherit exactly the same two possible endings.
  // ============================================================

  const startS = P ? [-2.00, 4.20] : [-5.35, 1.43];
  const startW = P ? [ 2.00, 4.20] : [-5.35, -1.37];

  const workS = P ? [-2.00, 0.45] : [0.20, 1.43];
  const workW = P ? [ 2.00, 0.45] : [0.20, -1.37];

  const endS = P ? [-2.00, -2.75] : [5.00, 1.43];
  const endW = P ? [ 2.00, -2.75] : [5.00, -1.37];

  const rep = P ? [0, 2.48] : [-2.57, 0.03];

  const startWidth = P ? 2.78 : 2.28;
  const startHeight = P ? 1.10 : 1.23;

  const workWidth = P ? 2.90 : 2.55;
  const workHeight = P ? 1.38 : 1.32;

  const endWidth = P ? 2.78 : 2.40;
  const endHeight = P ? 1.18 : 1.23;

  const repWidth = P ? 2.25 : 2.05;
  const repHeight = P ? 0.96 : 1.02;

  function conditionNode(p, sound, w, h) {
    const [x, y] = p;
    const color = sound ? BLUE : AMBER;

    return new M.VGroup(
      panel(x, y, w, h, color, 0.085),

      van(
        x, y + 0.20,
        color, !sound,
        P ? 0.92 : 1.0
      ),

      txt(
        sound ? "Sound" : "Worn",
        25, color,
        x, y - 0.32,
        true, w - 0.25
      )
    );
  }

  function workNode(p, sound) {
    const [x, y] = p;
    const color = sound ? BLUE : AMBER;

    return new M.VGroup(
      panel(
        x, y,
        workWidth, workHeight,
        color, 0.085
      ),

      txt(
        sound ? "Sound work" : "Worn work",
        22, color,
        x, y + 0.33,
        true, workWidth - 0.25
      )
    );
  }

  const soundStart = conditionNode(
    startS, true, startWidth, startHeight
  );

  const wornStart = conditionNode(
    startW, false, startWidth, startHeight
  );

  const soundWork = workNode(workS, true);
  const wornWork = workNode(workW, false);

  const soundEarn = money(
    "+6 coins", workS[0], workS[1] - 0.23, 27
  );

  const wornEarn = money(
    "+2 coins", workW[0], workW[1] - 0.23, 27
  );

  const soundEnd = conditionNode(
    endS, true, endWidth, endHeight
  );

  const wornEnd = conditionNode(
    endW, false, endWidth, endHeight
  );

  const startHeading = txt(
    "BEFORE THE CHOICE",
    P ? 21 : 19,
    C.muted,
    P ? 0 : startS[0],
    P ? 5.12 : 2.60,
    true,
    P ? 6.6 : 3.0
  );

  const workHeading = txt(
    "DURING WORK",
    P ? 20 : 19,
    C.muted,
    P ? 0 : workS[0],
    P ? 1.51 : 2.60,
    true,
    P ? 2.2 : 3.0
  );

  const endHeading = txt(
    "AFTER WORK",
    P ? 21 : 19,
    C.muted,
    P ? 0 : endS[0],
    P ? -3.77 : 2.60,
    true
  );

  // ---------- Keep paths ----------

  const keepSound = P
    ? arrow(
        pos(-2.00, 3.57),
        pos(-2.00, 1.24),
        BLUE
      )
    : arrow(
        pos(-4.13, 1.43),
        pos(-1.16, 1.43),
        BLUE
      );

  const keepWorn = P
    ? arrow(
        pos(2.00, 3.57),
        pos(2.00, 1.24),
        AMBER
      )
    : arrow(
        pos(-4.13, -1.37),
        pos(-1.16, -1.37),
        AMBER
      );

  const keepSoundLabel = txt(
    "Keep", 22, BLUE,
    P ? -2.76 : -2.65,
    P ? 2.85 : 1.81,
    true,
    P ? 1.15 : 2.0
  );

  const keepWornLabel = txt(
    "Keep", 22, AMBER,
    P ? 2.76 : -2.65,
    P ? 2.85 : -1.75,
    true,
    P ? 1.15 : 2.0
  );

  // ---------- Sound-work outcomes ----------

  const soundToSound = P
    ? arrow(
        pos(-2.00, -0.32),
        pos(-2.00, -2.08),
        BLUE
      )
    : arrow(
        pos(1.56, 1.43),
        pos(3.72, 1.43),
        BLUE
      );

  const soundToWorn = P
    ? arrow(
        pos(-0.92, -0.30),
        pos(1.05, -2.08),
        AMBER
      )
    : arrow(
        pos(1.56, 1.04),
        pos(3.72, -0.99),
        AMBER
      );

  const halfSound = probability(
    "½",
    P ? -2.66 : 2.65,
    P ? -1.20 : 1.84,
    BLUE
  );

  const halfWorn = probability(
    "½",
    P ? 0.46 : 2.98,
    P ? -0.94 : 0.20,
    AMBER
  );

  // ---------- Worn-work outcome ----------

  const wornToWorn = P
    ? arrow(
        pos(2.00, -0.32),
        pos(2.00, -2.08),
        AMBER
      )
    : arrow(
        pos(1.56, -1.37),
        pos(3.72, -1.37),
        AMBER
      );

  const certainWorn = probability(
    "Certain",
    P ? 2.83 : 2.65,
    P ? -1.20 : -1.81,
    AMBER,
    P ? 1.45 : 1.60
  );

  // ---------- Shared replacement route ----------

  const replacement = new M.VGroup(
    panel(
      rep[0], rep[1],
      repWidth, repHeight,
      VIOLET, 0.12
    ),

    txt(
      "Replace", 24, VIOLET,
      rep[0], rep[1] + 0.23,
      true, repWidth - 0.16
    ),

    txt(
      "−5 coins", 22, GOLD,
      rep[0], rep[1] - 0.22,
      true, repWidth - 0.16
    )
  );

  const soundToReplace = P
    ? arrow(
        pos(-1.06, 3.59),
        pos(-0.62, 3.05),
        VIOLET
      )
    : arrow(
        pos(-4.13, 1.08),
        pos(-3.67, 0.30),
        VIOLET
      );

  const wornToReplace = P
    ? arrow(
        pos(1.06, 3.59),
        pos(0.62, 3.05),
        VIOLET
      )
    : arrow(
        pos(-4.13, -1.02),
        pos(-3.67, -0.24),
        VIOLET
      );

  const replaceToSound = P
    ? arrow(
        pos(-0.72, 1.92),
        pos(-1.18, 1.24),
        VIOLET
      )
    : arrow(
        pos(-1.46, 0.25),
        pos(-0.62, 0.70),
        VIOLET
      );

  // ============================================================
  // Sentence 0: Begin with keeping a sound van.
  // ============================================================

  await until(S(0));

  await play(
    ...enter(
      startHeading,
      soundStart,
      wornStart
    )
  );

  await play(
    ...enter(keepSoundLabel),
    new M.Indicate(soundStart, { color: BLUE })
  );

  // ============================================================
  // Sentence 1: Earn six coins before the condition changes.
  // Then reveal the two possible endings.
  // ============================================================

  await until(S(1));

  await play(
    grow(keepSound),
    ...enter(workHeading, soundWork)
  );

  await play(...enter(soundEarn));

  await play(
    ...enter(endHeading, soundEnd, wornEnd)
  );

  await play(
    new M.LaggedStart(
      [
        grow(soundToSound),
        grow(soundToWorn)
      ],
      { lagRatio: 0.18, runTime: 1.35 }
    )
  );

  // ============================================================
  // Sentence 2: Each possible ending has probability one half.
  // ============================================================

  await until(S(2));

  await play(...enter(halfWorn));

  await footer("1 − ½ = ½", C.ink, true);

  await play(...enter(halfSound));

  // ============================================================
  // Sentence 3: A fair coin.
  //
  // Temporarily dissolve the diagram rather than overlaying
  // another large graphic on top of it.
  // ============================================================

  await until(S(3));

  if (footerNow) {
    await play(...leave(footerNow));
    footerNow = null;
  }

  const savedFlow = Array.from(live);

  await play(...leave(...savedFlow));

  const faceX = P ? 1.72 : 2.20;
  const faceY = P ? 0.70 : 0.20;
  const faceR = P ? 1.38 : 1.43;

  function coinFace(x, sound) {
    const color = sound ? BLUE : AMBER;

    return new M.VGroup(
      circle(x, faceY, faceR + 0.12, color, 0.055),
      circle(x, faceY, faceR, color, 0.14),
      circle(x, faceY, faceR - 0.15, color, 0.045),

      van(
        x, faceY + 0.32,
        color, !sound, 1.60
      ),

      txt(
        sound ? "Sound" : "Worn",
        28, color,
        x, faceY - 0.48,
        true, 2.25
      )
    );
  }

  const faceSound = coinFace(-faceX, true);
  const faceWorn = coinFace(faceX, false);

  const fairCoinHeading = txt(
    "A fair coin",
    34, C.ink,
    0, P ? 3.02 : 2.25,
    true
  );

  const faceSoundLabel = txt(
    "½",
    36, BLUE,
    -faceX, faceY - faceR - 0.51,
    true
  );

  const faceWornLabel = txt(
    "½",
    36, AMBER,
    faceX, faceY - faceR - 0.51,
    true
  );

  const equalLabel = txt(
    "Equally likely",
    26, C.muted,
    0, P ? -2.10 : -2.45,
    true
  );

  await play(
    ...enter(
      fairCoinHeading,
      faceSound,
      faceWorn
    )
  );

  await play(
    ...enter(
      faceSoundLabel,
      faceWornLabel,
      equalLabel
    )
  );

  await play(
    new M.LaggedStart(
      [
        new M.Indicate(faceSound, { color: BLUE }),
        new M.Indicate(faceWorn, { color: AMBER })
      ],
      { lagRatio: 0.4, runTime: 1.7 }
    )
  );

  // ============================================================
  // Sentence 4: Becoming worn does not undo the six coins
  // already earned during sound work.
  // ============================================================

  await until(S(4));

  await play(...leave(...Array.from(live)));

  await play(...enter(...savedFlow));

  await play(
    new M.Indicate(soundToWorn, { color: AMBER }),
    new M.Indicate(wornEnd, { color: AMBER })
  );

  await play(
    new M.Indicate(soundEarn, { color: GOLD })
  );

  await footer("The 6 coins are already earned", GOLD);

  // ============================================================
  // Sentence 5: Keeping a worn van earns two coins and has
  // only one possible ending.
  // ============================================================

  await until(S(5));

  if (footerNow) {
    await play(...leave(footerNow));
    footerNow = null;
  }

  await play(
    ...enter(keepWornLabel),
    new M.Indicate(wornStart, { color: AMBER })
  );

  await play(
    grow(keepWorn),
    ...enter(wornWork)
  );

  await play(...enter(wornEarn));

  await play(
    grow(wornToWorn),
    ...enter(certainWorn)
  );

  // ============================================================
  // Sentence 6: Replacement makes the van sound before work.
  // Both initial conditions feed the same replacement node.
  // ============================================================

  await until(S(6));

  await play(...enter(replacement));

  await play(
    new M.LaggedStart(
      [
        grow(soundToReplace),
        grow(wornToReplace)
      ],
      { lagRatio: 0.16, runTime: 1.10 }
    )
  );

  await play(grow(replaceToSound));

  await play(
    new M.Indicate(soundWork, { color: BLUE })
  );

  await footer("A replacement starts work sound", BLUE);

  // ============================================================
  // Sentence 7: Trace replacement from the worn row.
  // The replacement payment precedes work earnings.
  // ============================================================

  await until(S(7));

  if (footerNow) {
    await play(...leave(footerNow));
    footerNow = null;
  }

  await play(
    new M.LaggedStart(
      [
        new M.Indicate(wornToReplace, { color: VIOLET }),
        new M.Indicate(replacement, { color: VIOLET }),
        new M.Indicate(replaceToSound, { color: VIOLET }),
        new M.Indicate(soundEarn, { color: GOLD })
      ],
      { lagRatio: 0.33, runTime: 2.40 }
    )
  );

  await footer("6 − 5 = 1 coin", GOLD, true);

  // ============================================================
  // Sentence 8: The replacement does not stay sound for sure.
  // Trace the existing two branches; do not draw duplicates.
  // ============================================================

  await until(S(8));

  if (footerNow) {
    await play(...leave(footerNow));
    footerNow = null;
  }

  await play(
    new M.Indicate(replaceToSound, { color: VIOLET })
  );

  await play(
    new M.LaggedStart(
      [
        new M.Indicate(soundToSound, { color: BLUE }),
        new M.Indicate(halfSound, { color: BLUE }),
        new M.Indicate(soundToWorn, { color: AMBER }),
        new M.Indicate(halfWorn, { color: AMBER })
      ],
      { lagRatio: 0.22, runTime: 2.15 }
    )
  );

  await footer("The same two equally likely endings", C.ink);

  // ============================================================
  // Sentence 9: Compare keeping a sound van with replacing.
  // Their downstream branches are literally the same objects.
  // ============================================================

  await until(S(9));

  if (footerNow) {
    await play(...leave(footerNow));
    footerNow = null;
  }

  await play(
    new M.LaggedStart(
      [
        new M.Indicate(keepSound, { color: BLUE }),
        new M.Indicate(soundWork, { color: BLUE }),
        new M.Indicate(soundToSound, { color: BLUE }),
        new M.Indicate(soundToWorn, { color: AMBER })
      ],
      { lagRatio: 0.20, runTime: 1.80 }
    )
  );

  await play(
    new M.LaggedStart(
      [
        new M.Indicate(replacement, { color: VIOLET }),
        new M.Indicate(replaceToSound, { color: VIOLET }),
        new M.Indicate(soundToSound, { color: BLUE }),
        new M.Indicate(soundToWorn, { color: AMBER })
      ],
      { lagRatio: 0.20, runTime: 1.80 }
    )
  );

  const compareY = P ? -4.80 : -2.65;

  const compare = new M.VGroup(
    panel(
      0, compareY,
      P ? 7.05 : 10.30,
      P ? 1.20 : 0.68,
      GOLD, 0.07
    ),

    txt(
      "Keep sound: +6",
      P ? 22 : 24, BLUE,
      P ? -1.63 : -2.95,
      compareY + (P ? 0.25 : 0),
      true, P ? 3.15 : 3.7
    ),

    txt(
      "Replace: +1",
      P ? 22 : 24, VIOLET,
      P ? 1.63 : 0.68,
      compareY + (P ? 0.25 : 0),
      true, P ? 3.15 : 3.5
    ),

    txt(
      "Same endings",
      P ? 21 : 22, GOLD,
      P ? 0 : 3.62,
      compareY - (P ? 0.28 : 0),
      true, P ? 6.55 : 2.75
    )
  );

  footerNow = compare;

  await play(...enter(compare));

  // ============================================================
  // Sentence 10: Summarize the two kinds of work start.
  // ============================================================

  await until(S(10));

  if (footerNow) {
    await play(...leave(footerNow));
    footerNow = null;
  }

  const summaryY = P ? -4.80 : -2.65;

  const summary = new M.VGroup(
    panel(
      0, summaryY,
      P ? 7.05 : 11.7,
      P ? 1.15 : 0.68,
      C.muted, 0.055
    ),

    txt(
      "Sound work: two equal chances",
      P ? 22 : 23,
      BLUE,
      P ? 0 : -2.85,
      P ? summaryY + 0.25 : summaryY,
      true,
      P ? 6.55 : 5.55
    ),

    txt(
      "Worn work: worn for sure",
      P ? 22 : 23,
      AMBER,
      P ? 0 : 3.00,
      P ? summaryY - 0.25 : summaryY,
      true,
      P ? 6.55 : 5.10
    )
  );

  footerNow = summary;

  await play(...enter(summary));

  await play(
    new M.LaggedStart(
      [
        new M.Indicate(halfSound, { color: BLUE }),
        new M.Indicate(halfWorn, { color: AMBER }),
        new M.Indicate(certainWorn, { color: AMBER })
      ],
      { lagRatio: 0.30, runTime: 1.9 }
    )
  );

  // ============================================================
  // Sentence 11: The same transition diagram applies in both
  // weeks. Week one ends at a new decision; week two at sale.
  // ============================================================

  await until(S(11));

  if (footerNow) {
    await play(...leave(footerNow));
    footerNow = null;
  }

  const destinationY = P ? -4.80 : -2.65;

  const destinations = new M.VGroup(
    panel(
      0, destinationY,
      P ? 7.05 : 10.6,
      P ? 1.18 : 0.68,
      GREEN, 0.075
    ),

    txt(
      "Week 1 → Week 2 choice",
      P ? 23 : 24,
      C.ink,
      P ? 0 : -2.55,
      P ? destinationY + 0.26 : destinationY,
      true,
      P ? 6.55 : 4.95
    ),

    txt(
      "Week 2 → Final sale",
      P ? 23 : 24,
      GREEN,
      P ? 0 : 2.75,
      P ? destinationY - 0.26 : destinationY,
      true,
      P ? 6.55 : 4.65
    )
  );

  footerNow = destinations;

  await play(...enter(destinations));

  await play(
    new M.LaggedStart(
      [
        new M.Indicate(soundEnd, { color: BLUE }),
        new M.Indicate(wornEnd, { color: AMBER })
      ],
      { lagRatio: 0.25, runTime: 1.5 }
    )
  );

  // Fade everything out before the resale-value step begins.
  await until(Math.max(S(11), E(11) - 0.85));

  await play(
    ...Array.from(live).map(o =>
      new M.FadeOut(o, { runTime: 0.75 })
    )
  );

  live.clear();

  // Both modules follow the supplied engine API.
  // Browser rendering and exact audio synchronization have
  // not been runtime-tested against engine.js.
}
