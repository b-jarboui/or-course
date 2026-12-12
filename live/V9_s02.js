// STEP 02
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // V9: Subtract a Surplus Variable
  // Cyan = x, purple = surplus, blue = slack.
  // Golden trays represent standard bakery trays.
  // All 25 sentences have synchronized visual beats.

  const CYAN = C.cyan;
  const PURPLE = C.violet;
  const GOLD = C.amber;
  const GREEN = C.green;
  const BLUE = C.blue || "#589BEB";
  const RED = C.red || "#F87171";
  const INK = C.ink;
  const MUTED = C.muted;
  const CARD = C.card;

  const trayW = P ? 1.40 : 1.72;
  const trayH = P ? 1.36 : 1.02;
  const pitch = P ? 1.72 : 2.08;

  const rowY = P ? 0.45 : 0.18;
  const headingY = P ? 3.85 : 2.06;
  const formulaY = P ? -3.65 : -2.18;

  const panelW = P ? 6.90 : 9.60;
  const panelH = P ? 5.45 : 2.92;
  const panelY = P ? 0.12 : 0.12;

  const visible = new Set();

  let heading = null;
  let formula = null;
  let extraLabel = null;

  function txt(value, size = 25, color = INK, bold = true, maxW = FW - 0.9) {
    let actualSize = P ? size * 0.87 : size;
    let t = T(value, actualSize, color, bold);

    if (t.getWidth() > maxW) {
      actualSize *= maxW / t.getWidth();
      t = T(value, actualSize, color, bold);
    }

    return t;
  }

  function label(value, x, y, size = 25, color = INK, maxW = FW - 0.9) {
    const t = txt(value, size, color, true, maxW);
    t.moveTo([x, y, 0]);
    return t;
  }

  function card(width, height, color = CYAN, opacity = 0.96) {
    const r = new M.RoundedRectangle({
      width,
      height,
      cornerRadius: 0.18,
      color,
      strokeWidth: 2
    });

    r.setFill(CARD, opacity);
    return r;
  }

  function outline(width, height, x, y, color, opacity = 0.08) {
    const r = new M.RoundedRectangle({
      width,
      height,
      cornerRadius: 0.15,
      color,
      strokeWidth: 2.2
    });

    r.setFill(color, opacity);
    r.moveTo([x, y, 0]);

    return r;
  }

  function line(x1, y1, x2, y2, color, strokeWidth = 2) {
    return new M.Line({
      start: [x1, y1, 0],
      end: [x2, y2, 0],
      color,
      strokeWidth
    });
  }

  function tray(x, y, color = GOLD, width = trayW, height = trayH) {
    const body = new M.RoundedRectangle({
      width,
      height,
      cornerRadius: 0.13,
      color,
      strokeWidth: 2
    });

    body.setFill(color, 0.84);
    body.moveTo([x, y, 0]);

    const rim = line(
      x - width * 0.35,
      y + height * 0.23,
      x + width * 0.35,
      y + height * 0.23,
      INK,
      1.5
    );

    const lowerRim = line(
      x - width * 0.30,
      y - height * 0.25,
      x + width * 0.30,
      y - height * 0.25,
      INK,
      1.0
    );

    return new M.VGroup(body, rim, lowerRim);
  }

  function arrow(x1, y1, x2, y2, color = PURPLE) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const tip = P ? 0.17 : 0.21;

    const shaft = line(x1, y1, x2, y2, color, 3);

    const wingA = line(
      x2,
      y2,
      x2 - tip * Math.cos(angle - Math.PI / 5),
      y2 - tip * Math.sin(angle - Math.PI / 5),
      color,
      3
    );

    const wingB = line(
      x2,
      y2,
      x2 - tip * Math.cos(angle + Math.PI / 5),
      y2 - tip * Math.sin(angle + Math.PI / 5),
      color,
      3
    );

    return new M.VGroup(shaft, wingA, wingB);
  }

  function cross(x, y, size = 0.23) {
    return new M.VGroup(
      line(x - size, y - size, x + size, y + size, RED, 4),
      line(x - size, y + size, x + size, y - size, RED, 4)
    );
  }

  function check(x, y, size = 0.20) {
    return new M.VGroup(
      line(x - size, y, x - size * 0.25, y - size * 0.72, GREEN, 4),
      line(
        x - size * 0.25,
        y - size * 0.72,
        x + size,
        y + size,
        GREEN,
        4
      )
    );
  }

  // Equation tokens remain independent root Mobjects.
  // This allows the minus sign to be highlighted safely.

  function makeEquation(parts, borderColor = CYAN, status = null) {
    const gap = P ? 0.11 : 0.15;
    const statusW = status ? 0.68 : 0;
    const maxContentW = P ? 6.10 : 10.40;

    let size = 37;

    function buildTokens(fontSize) {
      return parts.map(part => txt(part[0], fontSize, part[1] || INK));
    }

    function totalWidth(tokens) {
      return tokens.reduce((sum, t) => sum + t.getWidth(), 0)
        + gap * Math.max(0, tokens.length - 1)
        + statusW;
    }

    let tokens = buildTokens(size);
    let width = totalWidth(tokens);

    if (width > maxContentW) {
      size *= maxContentW / width;
      tokens = buildTokens(size);
      width = totalWidth(tokens);
    }

    const bg = card(
      Math.min(FW - 0.85, Math.max(3.4, width + 0.85)),
      P ? 1.04 : 0.96,
      borderColor
    );

    bg.moveTo([0, formulaY, 0]);

    let cursor = -width / 2;

    for (const token of tokens) {
      const w = token.getWidth();

      token.moveTo([
        cursor + w / 2,
        formulaY,
        0
      ]);

      cursor += w + gap;
    }

    const objects = [bg, ...tokens];

    if (status) {
      const statusX = width / 2 - statusW / 2;

      objects.push(
        status === "wrong"
          ? cross(statusX, formulaY, 0.18)
          : check(statusX, formulaY, 0.18)
      );
    }

    return {
      objects,
      tokens
    };
  }

  function makeHeading(value, color = CYAN) {
    return label(
      value,
      0,
      headingY,
      25,
      color,
      P ? 6.95 : 11.8
    );
  }

  // One animation call per visual transition.
  // No live objects are wrapped in new VGroups.

  async function change(options = {}) {
    const outgoing = new Set(options.remove || []);
    const incoming = new Set(options.add || []);
    const pulses = options.pulse || [];

    if (options.heading !== undefined) {
      if (heading) outgoing.add(heading);

      heading = options.heading === null
        ? null
        : makeHeading(
            options.heading[0],
            options.heading[1] || CYAN
          );

      if (heading) incoming.add(heading);
    }

    if (options.formula !== undefined) {
      if (formula) {
        for (const obj of formula.objects) outgoing.add(obj);
      }

      formula = options.formula === null
        ? null
        : makeEquation(
            options.formula,
            options.formulaColor || CYAN,
            options.status || null
          );

      if (formula) {
        for (const obj of formula.objects) incoming.add(obj);
      }
    }

    const animations = [];

    for (const obj of outgoing) {
      if (visible.has(obj) && !incoming.has(obj)) {
        animations.push(new M.FadeOut(obj));
      }
    }

    for (const obj of incoming) {
      if (!visible.has(obj)) {
        animations.push(new M.FadeIn(obj));
      }
    }

    for (const obj of pulses) {
      if (
        obj &&
        visible.has(obj) &&
        !outgoing.has(obj) &&
        !incoming.has(obj)
      ) {
        animations.push(new M.Indicate(obj));
      }
    }

    if (animations.length) {
      await play(...animations);
    }

    for (const obj of outgoing) {
      if (!incoming.has(obj)) visible.delete(obj);
    }

    for (const obj of incoming) {
      visible.add(obj);
    }
  }

  // ----------------------------------------------------------
  // Bakery picture
  // ----------------------------------------------------------

  const bakeryPanel = card(panelW, panelH, GOLD, 0.45);
  bakeryPanel.moveTo([0, panelY, 0]);

  const counterY = rowY - (P ? 1.08 : 0.78);

  const counter = new M.RoundedRectangle({
    width: panelW - 0.65,
    height: P ? 0.38 : 0.27,
    cornerRadius: 0.08,
    color: GOLD,
    strokeWidth: 1.8
  });

  counter.setFill(GOLD, 0.23);
  counter.moveTo([0, counterY, 0]);

  const counterFront = line(
    -(panelW - 0.85) / 2,
    counterY - (P ? 0.27 : 0.21),
    (panelW - 0.85) / 2,
    counterY - (P ? 0.27 : 0.21),
    GOLD,
    1.2
  );

  const counterLabel = label(
    "STANDARD TRAYS",
    0,
    P ? -1.70 : -1.00,
    20,
    MUTED
  );

  const bakery = new M.VGroup(
    bakeryPanel,
    counter,
    counterFront,
    counterLabel
  );

  const minimumBox = outline(
    pitch + trayW + 0.36,
    trayH + 0.36,
    -pitch / 2,
    rowY,
    GREEN,
    0.08
  );

  const slotA = outline(
    trayW + 0.10,
    trayH + 0.10,
    -pitch,
    rowY,
    GREEN,
    0.04
  );

  const slotB = outline(
    trayW + 0.10,
    trayH + 0.10,
    0,
    rowY,
    GREEN,
    0.04
  );

  const markedSpaces = new M.VGroup(
    minimumBox,
    slotA,
    slotB
  );

  const firstTray = tray(-pitch, rowY, GOLD);
  const secondTray = tray(0, rowY, GOLD);
  const thirdTray = tray(pitch, rowY, PURPLE);

  const labelY = rowY + (P ? 1.48 : 1.02);

  const minimumLabel = label(
    "PROMISED: 2",
    -pitch / 2,
    labelY,
    23,
    GREEN,
    pitch + trayW + 0.20
  );

  function makeExtraLabel(value) {
    return label(
      value,
      pitch,
      labelY,
      21,
      PURPLE,
      P ? 1.85 : 2.45
    );
  }

  const removalArrow = arrow(
    pitch + trayW * 0.54,
    rowY,
    panelW / 2 - 0.30,
    rowY,
    PURPLE
  );

  // ----------------------------------------------------------
  // Comparison picture
  // ----------------------------------------------------------

  const comparisonW = P ? 3.18 : 4.48;
  const comparisonH = P ? 5.42 : 2.92;
  const comparisonX = P ? 1.72 : 2.40;

  const comparisonTitleY = P ? 2.15 : 1.15;
  const comparisonRowY = P ? 0.58 : 0.34;
  const comparisonActionY = P ? -0.83 : -0.49;
  const comparisonDetailY = P ? -1.68 : -1.00;

  function comparisonPanel(side, isSlack) {
    const x = side * comparisonX;
    const color = isSlack ? BLUE : PURPLE;

    const bg = card(
      comparisonW,
      comparisonH,
      color,
      0.90
    );

    bg.moveTo([x, panelY, 0]);

    const title = label(
      isSlack ? "AT MOST" : "AT LEAST",
      x,
      comparisonTitleY,
      24,
      color,
      comparisonW - 0.30
    );

    const miniPitch = P ? 0.69 : 0.92;
    const miniW = P ? 0.53 : 0.72;
    const miniH = P ? 0.88 : 0.64;

    const objects = [bg, title];

    if (isSlack) {
      // Three filled spaces and one unused blue space.

      const allSpaces = outline(
        3 * miniPitch + miniW + 0.18,
        miniH + 0.25,
        x,
        comparisonRowY,
        BLUE,
        0.06
      );

      objects.push(allSpaces);

      for (let i = 0; i < 4; i++) {
        const px = x + (i - 1.5) * miniPitch;

        if (i < 3) {
          objects.push(
            tray(px, comparisonRowY, GOLD, miniW, miniH)
          );
        } else {
          objects.push(
            outline(
              miniW,
              miniH,
              px,
              comparisonRowY,
              BLUE,
              0.28
            )
          );
        }
      }
    } else {
      // Two promised trays and one purple surplus tray.

      const required = outline(
        miniPitch + miniW + 0.17,
        miniH + 0.25,
        x - miniPitch / 2,
        comparisonRowY,
        GREEN,
        0.07
      );

      objects.push(required);

      for (let i = 0; i < 3; i++) {
        const px = x + (i - 1) * miniPitch;

        objects.push(
          tray(
            px,
            comparisonRowY,
            i === 2 ? PURPLE : GOLD,
            miniW,
            miniH
          )
        );
      }
    }

    return new M.VGroup(...objects);
  }

  const slackPanel = comparisonPanel(-1, true);
  const surplusPanel = comparisonPanel(1, false);

  const slackAction = label(
    "+ SLACK",
    -comparisonX,
    comparisonActionY,
    28,
    BLUE,
    comparisonW - 0.35
  );

  const surplusAction = label(
    "− SURPLUS",
    comparisonX,
    comparisonActionY,
    28,
    PURPLE,
    comparisonW - 0.35
  );

  const slackDetail = label(
    "FILL THE GAP",
    -comparisonX,
    comparisonDetailY,
    19,
    BLUE,
    comparisonW - 0.35
  );

  const surplusDetail = label(
    "REMOVE THE EXTRA",
    comparisonX,
    comparisonDetailY,
    19,
    PURPLE,
    comparisonW - 0.35
  );

  // ----------------------------------------------------------
  // Sentence 00
  // Our bakery has a second rule.
  // Why? Because the customer was given a promise.
  // ----------------------------------------------------------

  await until(S(0));

  await change({
    add: [bakery],
    heading: ["THE CUSTOMER'S PROMISE", GOLD]
  });

  // ----------------------------------------------------------
  // Sentence 01
  // The baker promised at least two standard trays.
  // ----------------------------------------------------------

  await until(S(1));

  await change({
    add: [
      markedSpaces,
      firstTray,
      secondTray,
      minimumLabel
    ],
    heading: ["AT LEAST TWO STANDARD TRAYS", GREEN]
  });

  // ----------------------------------------------------------
  // Sentence 02
  // Look at these two marked spaces.
  // They show the minimum: two trays.
  // ----------------------------------------------------------

  await until(S(2));

  await change({
    pulse: [markedSpaces, minimumLabel]
  });

  // ----------------------------------------------------------
  // Sentence 03
  // So we write: x is greater than or equal to two.
  // ----------------------------------------------------------

  await until(S(3));

  await change({
    formula: [
      ["x", CYAN],
      ["≥", GREEN],
      ["2", INK]
    ],
    formulaColor: GREEN
  });

  // ----------------------------------------------------------
  // Sentence 04
  // Again the baker prepares three standard trays.
  // Look at the third tray, in purple.
  // ----------------------------------------------------------

  await until(S(4));

  await change({
    add: [thirdTray],
    formula: [
      ["x", CYAN],
      ["=", INK],
      ["3", CYAN]
    ],
    formulaColor: CYAN
  });

  // ----------------------------------------------------------
  // Sentence 05
  // Is three more than two? Yes, by one tray.
  // ----------------------------------------------------------

  await until(S(5));

  extraLabel = makeExtraLabel("EXTRA");

  await change({
    add: [extraLabel],
    pulse: [thirdTray],
    formula: [
      ["3", CYAN],
      ["−", INK],
      ["2", GOLD],
      ["=", INK],
      ["1", PURPLE]
    ],
    formulaColor: PURPLE
  });

  // ----------------------------------------------------------
  // Sentence 06
  // This extra amount has a name. We call it surplus.
  // ----------------------------------------------------------

  await until(S(6));

  {
    const nextLabel = makeExtraLabel("SURPLUS");

    await change({
      remove: [extraLabel],
      add: [nextLabel],
      heading: ["SURPLUS = EXTRA AMOUNT", PURPLE],
      pulse: [thirdTray]
    });

    extraLabel = nextLabel;
  }

  // ----------------------------------------------------------
  // Sentence 07
  // We write surplus with the letter e, for extra.
  // ----------------------------------------------------------

  await until(S(7));

  {
    const nextLabel = makeExtraLabel("SURPLUS: e");

    await change({
      remove: [extraLabel],
      add: [nextLabel],
      formula: [
        ["e", PURPLE],
        ["=", INK],
        ["EXTRA", PURPLE]
      ],
      formulaColor: PURPLE
    });

    extraLabel = nextLabel;
  }

  // ----------------------------------------------------------
  // Sentence 08
  // How big is the surplus?
  // Three minus two equals one. So e equals one.
  // ----------------------------------------------------------

  await until(S(8));

  {
    const nextLabel = makeExtraLabel("e = 1");

    await change({
      remove: [extraLabel],
      add: [nextLabel],
      formula: [
        ["3", CYAN],
        ["−", INK],
        ["2", GOLD],
        ["=", INK],
        ["1", PURPLE]
      ],
      formulaColor: PURPLE,
      pulse: [thirdTray]
    });

    extraLabel = nextLabel;
  }

  // ----------------------------------------------------------
  // Sentence 09
  // Now a question.
  // How do we get from three trays back to the promised two?
  // ----------------------------------------------------------

  await until(S(9));

  await change({
    heading: ["BACK TO THE PROMISED TWO?", GREEN],
    pulse: [markedSpaces]
  });

  // ----------------------------------------------------------
  // Sentence 10
  // We take the extra tray away.
  // Three minus one equals two.
  // ----------------------------------------------------------

  await until(S(10));

  await change({
    remove: [thirdTray, extraLabel],
    add: [removalArrow],
    heading: ["REMOVE THE EXTRA TRAY", PURPLE],
    formula: [
      ["3", CYAN],
      ["−", PURPLE],
      ["1", PURPLE],
      ["=", INK],
      ["2", GREEN]
    ],
    formulaColor: GREEN,
    status: "correct"
  });

  // ----------------------------------------------------------
  // Sentence 11
  // So we write: x minus e equals two.
  // ----------------------------------------------------------

  await until(S(11));

  await change({
    remove: [removalArrow],
    formula: [
      ["x", CYAN],
      ["−", PURPLE],
      ["e", PURPLE],
      ["=", GREEN],
      ["2", INK]
    ],
    formulaColor: GREEN
  });

  // ----------------------------------------------------------
  // Sentence 12
  // Look at the sign in the middle.
  // This time we subtract. We do not add.
  // ----------------------------------------------------------

  await until(S(12));

  await change({
    heading: ["SUBTRACT, DO NOT ADD", PURPLE],
    pulse: [formula.tokens[1]]
  });

  // ----------------------------------------------------------
  // Sentence 13
  // Why subtract?
  // Because surplus sits above the minimum.
  // We remove it to reach the minimum.
  // ----------------------------------------------------------

  await until(S(13));

  extraLabel = makeExtraLabel("EXTRA: 1");

  await change({
    add: [thirdTray, extraLabel],
    heading: ["SURPLUS IS ABOVE THE MINIMUM", PURPLE],
    pulse: [minimumLabel]
  });

  // Show the conceptual removal once more.
  // Keep the original equation visible.

  await until(S(13) + (E(13) - S(13)) * 0.60);

  await change({
    remove: [thirdTray, extraLabel],
    add: [removalArrow],
    pulse: [formula.tokens[1]]
  });

  // ----------------------------------------------------------
  // Sentence 14
  // Like slack, surplus must be zero or greater.
  // ----------------------------------------------------------

  await until(S(14));

  await change({
    remove: [removalArrow],
    heading: ["SURPLUS IS NEVER NEGATIVE", PURPLE],
    formula: [
      ["e", PURPLE],
      ["≥", GREEN],
      ["0", INK]
    ],
    formulaColor: PURPLE
  });

  // ----------------------------------------------------------
  // Sentence 15
  // If the baker makes exactly two trays, there is no extra.
  // The surplus is zero.
  // ----------------------------------------------------------

  await until(S(15));

  await change({
    heading: ["EXACTLY TWO: NO EXTRA TRAY", GREEN],
    formula: [
      ["e", PURPLE],
      ["=", INK],
      ["0", PURPLE]
    ],
    formulaColor: PURPLE,
    pulse: [markedSpaces]
  });

  // ----------------------------------------------------------
  // Sentence 16
  // Then two minus zero equals two.
  // The equation still works.
  // ----------------------------------------------------------

  await until(S(16));

  await change({
    formula: [
      ["2", CYAN],
      ["−", PURPLE],
      ["0", PURPLE],
      ["=", GREEN],
      ["2", GREEN]
    ],
    formulaColor: GREEN,
    status: "correct"
  });

  // ----------------------------------------------------------
  // Sentence 17
  // Careful: a common mistake is to add surplus
  // instead of subtracting it.
  // ----------------------------------------------------------

  await until(S(17));

  await change({
    heading: ["COMMON MISTAKE: ADDING SURPLUS", RED],
    formula: [
      ["x", CYAN],
      ["+", RED],
      ["e", PURPLE],
      ["=", INK],
      ["2", INK]
    ],
    formulaColor: RED,
    status: "wrong"
  });

  // ----------------------------------------------------------
  // Sentence 18
  // If we wrote x plus e equals two,
  // three trays would need e equal to minus one.
  // ----------------------------------------------------------

  await until(S(18));

  extraLabel = makeExtraLabel("EXTRA");

  await change({
    add: [thirdTray, extraLabel],
    formula: [
      ["3", CYAN],
      ["+", RED],
      ["e", PURPLE],
      ["=", INK],
      ["2", INK]
    ],
    formulaColor: RED,
    status: "wrong"
  });

  await until(S(18) + (E(18) - S(18)) * 0.53);

  await change({
    formula: [
      ["e", PURPLE],
      ["=", INK],
      ["−1", RED]
    ],
    formulaColor: RED,
    status: "wrong"
  });

  // ----------------------------------------------------------
  // Sentence 19
  // But e cannot be negative.
  // So adding surplus is wrong.
  // ----------------------------------------------------------

  await until(S(19));

  await change({
    heading: ["INVALID: SURPLUS CANNOT BE NEGATIVE", RED],
    pulse: [formula.tokens[2]]
  });

  // Return calmly to the correct equation.

  await until(S(19) + (E(19) - S(19)) * 0.58);

  await change({
    heading: ["SUBTRACT SURPLUS", GREEN],
    formula: [
      ["x", CYAN],
      ["−", PURPLE],
      ["e", PURPLE],
      ["=", GREEN],
      ["2", INK]
    ],
    formulaColor: GREEN,
    status: "correct"
  });

  // ----------------------------------------------------------
  // Sentence 20
  // Let us compare the two rules side by side.
  // ----------------------------------------------------------

  await until(S(20));

  await change({
    remove: [
      bakery,
      markedSpaces,
      firstTray,
      secondTray,
      thirdTray,
      minimumLabel,
      extraLabel
    ],
    add: [slackPanel, surplusPanel],
    heading: ["THE TWO CONVERSION RULES", GREEN],
    formula: null
  });

  // ----------------------------------------------------------
  // Sentence 21
  // At most means add slack.
  // At least means subtract surplus.
  // ----------------------------------------------------------

  await until(S(21));

  await change({
    add: [slackAction]
  });

  await until(S(21) + (E(21) - S(21)) * 0.48);

  await change({
    add: [surplusAction]
  });

  // ----------------------------------------------------------
  // Sentence 22
  // Said in other words: slack fills the gap up to a limit.
  // Surplus removes the extra above a minimum.
  // ----------------------------------------------------------

  await until(S(22));

  await change({
    add: [slackDetail],
    pulse: [slackAction]
  });

  await until(S(22) + (E(22) - S(22)) * 0.54);

  await change({
    add: [surplusDetail],
    pulse: [surplusAction]
  });

  // ----------------------------------------------------------
  // Sentence 23
  // So, remember: x minus e equals two,
  // with e zero or greater.
  // ----------------------------------------------------------

  await until(S(23));

  await change({
    heading: ["REMEMBER: SUBTRACT SURPLUS", PURPLE],
    formula: [
      ["x", CYAN],
      ["−", PURPLE],
      ["e", PURPLE],
      ["=", GREEN],
      ["2", INK],
      [";", MUTED],
      ["e", PURPLE],
      ["≥", GREEN],
      ["0", INK]
    ],
    formulaColor: GREEN,
    pulse: [surplusAction]
  });

  // ----------------------------------------------------------
  // Sentence 24
  // Next, a rule that already has an equals sign.
  // ----------------------------------------------------------

  await until(S(24));

  await change({
    heading: ["NEXT: AN EXACT EQUALITY", GREEN],
    pulse: [formula.tokens[3]]
  });

  // ----------------------------------------------------------
  // End: fade every remaining root Mobject.
  // ----------------------------------------------------------

  await until(Math.max(S(24), E(24) - 0.60));

  if (visible.size) {
    await play(
      ...Array.from(visible).map(obj => new M.FadeOut(obj))
    );
  }

  visible.clear();
}
