// STEP 01
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const { cyan, pink, violet, amber, ink, muted } = C;

  const blue = "#60a5fa";
  const green = "#86efac";
  const PANEL = "#111a30";
  const EDGE = "#415173";

  const pt = (x, y, z = 0) => [x, y, z];
  const group = (...objects) => new M.VGroup(...objects);
  const live = new Set();

  const enter = (o, runTime = 0.55) => {
    live.add(o);
    return new M.FadeIn(o, { runTime });
  };

  const exit = (o, runTime = 0.35) => {
    live.delete(o);
    return new M.FadeOut(o, { runTime });
  };

  const draw = (o, runTime = 0.65) => {
    live.add(o);
    return new M.Create(o, { runTime });
  };

  const pulse = (o, color = ink, scaleFactor = 1.04) =>
    new M.Indicate(o, {
      color,
      scaleFactor,
      runTime: 0.85
    });

  const line = (start, end, color, strokeWidth = 2) =>
    new M.Line({ start, end, color, strokeWidth });

  function label(value, position, size, color, width, height = 0.5, mono = false) {
    const text = T(value, size, color, mono, true);

    text.scale(Math.min(
      1,
      width / Math.max(0.001, text.getWidth()),
      height / Math.max(0.001, text.getHeight())
    ));

    return text.moveTo(position);
  }

  function tag(value, position, color, width, size = P ? 25 : 23) {
    const object = pill(value, color, size);

    object.scale(Math.min(
      1,
      width / Math.max(0.001, object.getWidth()),
      0.55 / Math.max(0.001, object.getHeight())
    ));

    return object.moveTo(position);
  }

  function box(w, h, x, y, fill, {
    color = fill,
    strokeWidth = 0,
    opacity = 1,
    radius = 0.12
  } = {}) {
    const object = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth
    });

    object.setFill(fill, opacity);
    return object.moveTo(pt(x, y));
  }

  function outline(w, h, x, y, color, strokeWidth = 3) {
    return box(w, h, x, y, C.bg, {
      color,
      strokeWidth,
      opacity: 0,
      radius: 0.13
    });
  }

  let note = null;
  const FOOT = P ? -4.7 : -2.48;

  function noteA(value, color = ink, position = pt(0, FOOT)) {
    const animations = [];

    if (note) animations.push(exit(note, 0.25));

    note = value
      ? tag(value, position, color, FW - 0.85, P ? 26 : 24)
      : null;

    if (note) animations.push(enter(note, 0.45));

    return animations;
  }

  async function clear(runTime = 0.45) {
    const animations = [...live].map(
      o => new M.FadeOut(o, { runTime })
    );

    live.clear();
    note = null;

    if (animations.length) await play(...animations);
  }

  const VC = {
    x: cyan,
    y: pink,
    s1: blue,
    s2: amber,
    s3: violet
  };

  const cwCache = {};

  const cw = size => cwCache[size] ??= (
    T("0".repeat(20), size, ink, true, true).getWidth() -
    T("0".repeat(10), size, ink, true, true).getWidth()
  ) / 10;

  function eqn(str, center, size = 48, maxW = 6, maxH = 0.85) {
    const words = str.split(" ");
    const n = str.length;
    const w = cw(size);

    let k = 0;

    const parts = words.map(s => {
      const color = VC[s] || (
        /^[0-9]/.test(s) ? ink : muted
      );

      const t = T(s, size, color, true, true);

      t.moveTo(pt(
        center[0] + (k + s.length / 2 - n / 2) * w,
        center[1]
      ));

      k += s.length + 1;

      return t;
    });

    const g = group(...parts);

    g.scale(Math.min(
      1,
      maxW / Math.max(0.001, g.getWidth()),
      maxH / Math.max(0.001, g.getHeight())
    ));

    return g.moveTo(pt(center[0], center[1]));
  }

  // ------------------------------------------------------------
  // OPENING: THE BASIS
  // ------------------------------------------------------------

  const introPanel = box(
    P ? 6.9 : 10.8,
    P ? 7.5 : 4.35,
    0, 0, PANEL,
    {
      color: EDGE,
      strokeWidth: 2,
      opacity: 0.85,
      radius: 0.25
    }
  );

  const introTopic = label(
    "SIMPLEX METHOD",
    pt(0, P ? 2.7 : 1.45),
    34, muted, P ? 6.2 : 9.5, 0.5
  );

  const introBasis = label(
    "BASIS",
    pt(0, P ? 1.25 : 0.45),
    100, amber, P ? 6.1 : 9.5, P ? 1.4 : 1.1
  );

  const introCols = ["", "", "", "", ""].map((_, k) => {
    const colors = [cyan, pink, blue, amber, violet];
    const dx = P ? 1.03 : 1.45;
    const x = (k - 2) * dx;
    const y = P ? -0.9 : -0.8;

    return box(
      P ? 0.75 : 1.05,
      P ? 1.9 : 1.35,
      x, y, colors[k],
      {
        color: colors[k],
        strokeWidth: 2.5,
        opacity: 0.16,
        radius: 0.12
      }
    );
  });

  const partTag = tag(
    "PART 2",
    pt(0, P ? -2.75 : -1.75),
    amber,
    4
  );

  await until(S(0));
  await play(
    enter(introPanel),
    enter(introTopic),
    enter(introBasis, 0.8),
    ...introCols.map(o => enter(o, 0.8))
  );

  await until(S(1));
  await play(
    enter(partTag),
    pulse(introTopic, ink, 1.02)
  );

  // ------------------------------------------------------------
  // CASE PRESENTATION: THE BAKERY
  // ------------------------------------------------------------

  const B = P
    ? {
        facadeY: 2.65,
        facadeW: 7.0,
        facadeH: 3.95,
        roofY: 4.86,
        productX: [-1.87, 1.87],
        trayY: 2.85,
        nameY: 2.02,
        coinY: 3.78,
        variableY: 1.38,
        centerY: 0.86,
        b1: [-1.85, -0.75],
        b2: [1.85, -0.75],
        bw: 3.3,
        bh: 1.9,
        mx: [0, -3.05],
        mw: 6.8,
        mh: 1.65,
        gap: 1.1,
        sw: 0.84,
        sh: 0.56,
        ruleGap: 0.35
      }
    : {
        facadeY: 1.02,
        facadeW: 11.8,
        facadeH: 2.32,
        roofY: 2.48,
        productX: [-3.65, 3.65],
        trayY: 1.17,
        nameY: 0.56,
        coinY: 1.83,
        variableY: 0.08,
        centerY: 0.89,
        b1: [-4.65, -1.25],
        b2: [-1.65, -1.25],
        bw: 2.65,
        bh: 1.67,
        mx: [3.35, -1.25],
        mw: 5.0,
        mh: 1.67,
        gap: 0.83,
        sw: 0.64,
        sh: 0.6,
        ruleGap: 0.33
      };

  const facadeTop = B.facadeY + B.facadeH / 2;

  const facadeShell = box(
    B.facadeW,
    B.facadeH,
    0, B.facadeY,
    PANEL,
    {
      color: amber,
      strokeWidth: 2,
      opacity: 0.8,
      radius: 0.15
    }
  );

  const roof = group(
    line(
      pt(-B.facadeW / 2 - 0.08, facadeTop),
      pt(0, B.roofY),
      amber, 3
    ),
    line(
      pt(0, B.roofY),
      pt(B.facadeW / 2 + 0.08, facadeTop),
      amber, 3
    )
  );

  const awningY = P ? 4.43 : 2.1;
  const awningW = P ? 6.6 : 11.4;

  const awning = group(
    ...Array.from({ length: 12 }, (_, k) =>
      box(
        awningW / 12 - 0.015,
        P ? 0.22 : 0.17,
        (k - 5.5) * awningW / 12,
        awningY,
        k % 2 === 0 ? amber : PANEL,
        {
          color: amber,
          strokeWidth: 0.7,
          opacity: k % 2 === 0 ? 0.6 : 1,
          radius: 0.025
        }
      )
    )
  );

  const bakerySign = label(
    "BAKERY",
    pt(0, P ? 4.02 : 1.76),
    33, amber,
    P ? 3.0 : 3.5,
    0.38
  );

  function tray(cx, cy, color, rich = false) {
    const tw = P ? 2.78 : 2.85;
    const th = P ? 1.12 : 0.72;

    const parts = [
      box(tw, th, cx, cy, color, {
        color,
        strokeWidth: 3,
        opacity: 0.18,
        radius: 0.12
      })
    ];

    const breadColor = rich ? "#fbbf24" : "#e8bd83";

    for (let k = 0; k < 3; k++) {
      const bx = cx + (k - 1) * tw * 0.27;

      parts.push(
        box(
          tw * 0.22,
          th * 0.66,
          bx, cy,
          breadColor,
          {
            color: rich ? amber : "#f5d4a3",
            strokeWidth: 1.4,
            opacity: 0.95,
            radius: 0.14
          }
        )
      );

      parts.push(
        line(
          pt(bx - 0.11, cy + th * 0.13),
          pt(bx + 0.09, cy - th * 0.13),
          "#9a632c",
          2
        )
      );

      if (rich) {
        parts.push(
          box(
            0.09, 0.09,
            bx, cy + th * 0.22,
            "#fff0b3",
            { radius: 0.025 }
          )
        );
      }
    }

    return group(...parts);
  }

  const standardTray = tray(B.productX[0], B.trayY, blue);
  const richTray = tray(B.productX[1], B.trayY, amber, true);

  const standardName = label(
    "Standard tray",
    pt(B.productX[0], B.nameY),
    28, blue, P ? 3.2 : 3.8, 0.4
  );

  const richName = label(
    "Rich tray",
    pt(B.productX[1], B.nameY),
    28, amber, P ? 3.2 : 3.8, 0.4
  );

  function coinTag(x, y, amount) {
    const w = P ? 2.3 : 2.55;

    const shell = box(w, 0.48, x, y, PANEL, {
      color: amber,
      strokeWidth: 2,
      opacity: 1,
      radius: 0.15
    });

    const text = label(
      amount + " coins / tray",
      pt(x, y),
      25, amber, w - 0.2, 0.32
    );

    return group(shell, text);
  }

  const standardPrice = coinTag(
    B.productX[0], B.coinY, 3
  );

  const richPrice = coinTag(
    B.productX[1], B.coinY, 2
  );

  const decisionQuestion = label(
    "How many of each?",
    pt(0, B.centerY),
    P ? 28 : 31,
    ink,
    P ? 6.3 : 3.9,
    0.5
  );

  await until(S(2));
  await clear();
  await play(
    enter(facadeShell, 0.65),
    draw(roof, 0.7),
    enter(awning),
    enter(bakerySign)
  );

  await until(S(3));
  await play(
    enter(standardTray, 0.7),
    enter(richTray, 0.7)
  );

  await until(S(4));
  await play(
    enter(standardName),
    enter(richName),
    pulse(standardTray, blue),
    pulse(richTray, amber)
  );

  await until(S(5));
  await play(
    enter(decisionQuestion),
    pulse(standardName, blue),
    pulse(richName, amber)
  );

  await until(S(6));
  await play(
    enter(standardPrice, 0.65),
    enter(richPrice, 0.65)
  );

  // ------------------------------------------------------------
  // THREE PHYSICAL CAPACITY LIMITS
  // ------------------------------------------------------------

  function doughBin(position, color, title, capacity) {
    const [x, y] = position;
    const { bw, bh } = B;

    const shell = box(bw, bh, x, y, color, {
      color,
      strokeWidth: 2.5,
      opacity: 0.12,
      radius: 0.16
    });

    const lid = box(
      bw * 0.9, 0.08,
      x, y + bh / 2 - 0.08,
      color,
      { radius: 0.025 }
    );

    const titleText = label(
      title,
      pt(x, y + bh * 0.29),
      25, color, bw - 0.15, 0.35
    );

    const number = label(
      String(capacity),
      pt(x, y - 0.01),
      66, color, bw * 0.5, bh * 0.37, true
    );

    const unit = label(
      "trays of dough",
      pt(x, y - bh * 0.31),
      22, ink, bw - 0.16, 0.28
    );

    return {
      picture: group(shell, lid, titleText, number, unit),
      position,
      color
    };
  }

  const blueBin = doughBin(
    B.b1, blue, "Standard dough", 4
  );

  const goldBin = doughBin(
    B.b2, amber, "Rich dough", 3
  );

  const [mxX, mxY] = B.mx;

  const mixerShell = box(
    B.mw, B.mh, mxX, mxY, violet,
    {
      color: violet,
      strokeWidth: 2.5,
      opacity: 0.12,
      radius: 0.17
    }
  );

  const mixerTitle = label(
    "Mixer",
    pt(mxX, mxY + B.mh * 0.31),
    29, violet, B.mw - 0.5, 0.38
  );

  const mixerSlots = group(
    ...Array.from({ length: 5 }, (_, k) =>
      box(
        B.sw, B.sh,
        mxX + (k - 2) * B.gap,
        mxY - 0.01,
        C.bg,
        {
          color: violet,
          strokeWidth: 2,
          opacity: 0.9,
          radius: 0.065
        }
      )
    )
  );

  const mixerUnit = label(
    "5 trays in total",
    pt(mxX, mxY - B.mh * 0.33),
    24, ink, B.mw - 0.35, 0.3
  );

  const mixer = group(
    mixerShell,
    mixerTitle,
    mixerSlots,
    mixerUnit
  );

  await until(S(7));
  await play(enter(blueBin.picture, 0.7));

  await until(S(8));
  await play(enter(goldBin.picture, 0.7));

  await until(S(9));
  await play(enter(mixer, 0.75));

  await until(S(10));
  await play(
    pulse(blueBin.picture, blue, 1.025),
    pulse(goldBin.picture, amber, 1.025),
    pulse(mixer, violet, 1.025)
  );

  // ------------------------------------------------------------
  // BUILD THE BAKERY MODEL
  // ------------------------------------------------------------

  const xBadge = tag(
    "x = standard trays",
    pt(B.productX[0], B.variableY),
    cyan,
    P ? 3.35 : 4.2
  );

  const yBadge = tag(
    "y = rich trays",
    pt(B.productX[1], B.variableY),
    pink,
    P ? 3.35 : 4.2
  );

  await until(S(11));
  await play(
    exit(decisionQuestion),
    enter(xBadge),
    enter(yBadge)
  );

  const nonnegative = eqn(
    "x ≥ 0     y ≥ 0",
    pt(0, P ? 0.88 : 0.28),
    P ? 33 : 31,
    P ? 5.8 : 3.75,
    0.36
  );

  await until(S(12));
  await play(
    enter(nonnegative),
    pulse(xBadge, cyan),
    pulse(yBadge, pink)
  );

  const goalHeading = label(
    "Maximize earnings",
    pt(0, P ? 4.03 : 1.35),
    29,
    amber,
    P ? 5.8 : 3.75,
    0.4
  );

  await until(S(13));
  await play(
    exit(bakerySign),
    enter(goalHeading),
    pulse(standardPrice, amber),
    pulse(richPrice, amber)
  );

  const goalEquation = group(
    label(
      "Maximize",
      pt(0, P ? 0.98 : 1.28),
      P ? 25 : 26,
      amber,
      P ? 2.9 : 3.2,
      0.3
    ),
    eqn(
      "3 x + 2 y",
      pt(0, P ? 0.53 : 0.77),
      P ? 35 : 42,
      P ? 5.5 : 3.65,
      0.48
    )
  );

  const nonnegativeSmall = eqn(
    "x ≥ 0     y ≥ 0",
    pt(0, P ? -4.48 : 0.22),
    29,
    P ? 4.7 : 3.75,
    0.31
  );

  await until(S(14));
  await play(
    exit(goalHeading),
    exit(nonnegative),
    enter(goalEquation),
    enter(nonnegativeSmall)
  );

  await until(S(15));
  await play(
    pulse(blueBin.picture, blue, 1.025),
    pulse(goldBin.picture, amber, 1.025),
    pulse(mixer, violet, 1.025)
  );

  const ruleAt = (position, h) =>
    pt(position[0], position[1] - h / 2 - B.ruleGap);

  const limit1 = eqn(
    "x ≤ 4",
    ruleAt(B.b1, B.bh),
    39, B.bw, 0.46
  );

  const limit2 = eqn(
    "y ≤ 3",
    ruleAt(B.b2, B.bh),
    39, B.bw, 0.46
  );

  const limit3 = eqn(
    "x + y ≤ 5",
    ruleAt(B.mx, B.mh),
    39, B.mw - 0.2, 0.46
  );

  await until(S(16));
  await play(
    enter(limit1),
    pulse(blueBin.picture, blue, 1.025)
  );

  await until(S(17));
  await play(
    enter(limit2),
    pulse(goldBin.picture, amber, 1.025)
  );

  await until(S(18));
  await play(
    enter(limit3),
    pulse(mixer, violet, 1.025)
  );

  await until(S(19));
  await play(
    pulse(limit1, blue),
    pulse(limit2, amber),
    pulse(limit3, violet)
  );

  // Full model, with a separate clean layout for the recap.

  const modelPanel = box(
    P ? 6.9 : 10.9,
    P ? 8.65 : 4.65,
    0, 0, PANEL,
    {
      color: amber,
      strokeWidth: 2.5,
      opacity: 0.9,
      radius: 0.23
    }
  );

  const modelTitle = label(
    "BAKERY MODEL",
    pt(0, P ? 3.62 : 1.79),
    36, amber, P ? 6.3 : 9.8, 0.55
  );

  const modelGoal = eqn(
    "Maximize 3 x + 2 y",
    pt(0, P ? 2.35 : 0.95),
    49, P ? 6.1 : 9.6, 0.74
  );

  const modelRules = [
    eqn(
      "x ≤ 4",
      pt(0, P ? 0.9 : 0.06),
      47, 6.0, 0.67
    ),
    eqn(
      "y ≤ 3",
      pt(0, P ? -0.45 : -0.73),
      47, 6.0, 0.67
    ),
    eqn(
      "x + y ≤ 5",
      pt(0, P ? -1.8 : -1.5),
      47, 6.0, 0.67
    )
  ];

  const modelNonnegative = eqn(
    "x ≥ 0     y ≥ 0",
    pt(0, P ? -3.2 : -2.0),
    30, P ? 5.7 : 7.5, 0.34
  );

  await until(S(20));
  await clear();
  await play(
    enter(modelPanel),
    enter(modelTitle),
    enter(modelGoal),
    ...modelRules.map(o => enter(o)),
    enter(modelNonnegative)
  );

  // ------------------------------------------------------------
  // FROM UPPER LIMITS TO EXACT EQUATIONS
  // ------------------------------------------------------------

  const startCard = group(
    box(
      P ? 6.8 : 10.5,
      P ? 6.8 : 4.15,
      0, 0, PANEL,
      {
        color: EDGE,
        strokeWidth: 2,
        opacity: 0.85,
        radius: 0.23
      }
    ),
    label(
      "NOW WE START",
      pt(0, P ? 1.65 : 0.93),
      43, amber,
      P ? 6.0 : 8.8,
      0.7
    ),
    label(
      "Build the capacity rows",
      pt(0, P ? 0.25 : -0.2),
      42, ink,
      P ? 6.0 : 9.4,
      0.8
    ),
    label(
      "From limits to equations",
      pt(0, P ? -1.25 : -1.22),
      28, muted,
      P ? 6.0 : 8.8,
      0.5
    )
  );

  await until(S(21));
  await clear();
  await play(enter(startCard, 0.65));

  const atMost = eqn(
    "x ≤ 4",
    pt(0, P ? 2.25 : 1.13),
    76, P ? 6.1 : 9.0, 1.03
  );

  const possibleValues = Array.from({ length: 5 }, (_, k) => {
    const dx = P ? 1.15 : 1.65;
    const x = (k - 2) * dx;
    const y = P ? -0.15 : -0.34;

    return group(
      box(
        P ? 0.96 : 1.35,
        P ? 1.34 : 1.08,
        x, y, PANEL,
        {
          color: cyan,
          strokeWidth: 2,
          opacity: 0.85,
          radius: 0.14
        }
      ),
      label(
        String(k),
        pt(x, y),
        54, cyan,
        P ? 0.78 : 1.12,
        0.65,
        true
      )
    );
  });

  const possibleText = label(
    "Many possible values",
    pt(0, P ? -2.1 : -1.45),
    36, ink, P ? 6.6 : 9.5, 0.65
  );

  await until(S(22));
  await clear();
  await play(
    enter(atMost),
    ...possibleValues.map(o => enter(o, 0.65)),
    enter(possibleText)
  );

  const exactQuestion = eqn(
    "x + ? = 4",
    pt(0, P ? 2.25 : 1.13),
    68, P ? 6.4 : 9.0, 1.05
  );

  const missingText = label(
    "What is still unused?",
    pt(0, P ? -2.1 : -1.45),
    37, amber, P ? 6.6 : 9.5, 0.65
  );

  await until(S(23));
  await play(
    exit(atMost),
    exit(possibleText),
    enter(exactQuestion),
    enter(missingText)
  );

  // ------------------------------------------------------------
  // THREE CAPACITY METERS
  // ------------------------------------------------------------

  const MX = P ? [-2.45, 0, 2.45] : [-4.05, 0, 4.05];
  const MB = P ? -2.55 : -1.72;
  const MH = P ? 5.85 : 3.15;
  const MW = P ? 1.35 : 1.65;

  function meter(cx, cap, color, title, name) {
    const frame = box(
      MW, MH,
      cx, MB + MH / 2,
      PANEL,
      {
        color,
        strokeWidth: 2.8,
        opacity: 1,
        radius: 0.15
      }
    );

    const gap = P ? 0.07 : 0.045;
    const innerH = MH - 0.2;
    const segmentH = innerH / cap;

    const segments = Array.from({ length: cap }, (_, k) =>
      box(
        MW - 0.22,
        segmentH - gap,
        cx,
        MB + 0.1 + (k + 0.5) * segmentH,
        color,
        {
          color,
          strokeWidth: 0,
          opacity: 0.68,
          radius: 0.045
        }
      )
    );

    const capacity = label(
      String(cap),
      pt(cx, MB + MH / 2),
      72, ink, MW - 0.25, P ? 1.05 : 0.83, true
    );

    const word = label(
      title,
      pt(cx, MB + MH + (P ? 0.68 : 0.38)),
      P ? 25 : 27,
      color,
      P ? 2.25 : 3.6,
      0.5
    );

    const variable = label(
      name,
      pt(cx, MB - (P ? 0.55 : 0.35)),
      44, color, 1.7, 0.48, true
    );

    return {
      picture: group(frame, ...segments, capacity),
      word,
      variable,
      color
    };
  }

  const meters = [
    meter(
      MX[0], 4, blue,
      P ? "Standard dough" : "Unused standard dough",
      "s1"
    ),
    meter(
      MX[1], 3, amber,
      P ? "Rich dough" : "Unused rich dough",
      "s2"
    ),
    meter(
      MX[2], 5, violet,
      P ? "Mixer space" : "Empty mixer space",
      "s3"
    )
  ];

  await until(S(24));
  await clear();
  await play(
    ...meters.flatMap(m => [
      enter(m.picture, 0.7),
      enter(m.word, 0.55)
    ])
  );

  await until(S(25));
  await play(
    enter(meters[0].variable),
    pulse(meters[0].picture, blue, 1.035)
  );

  await until(S(26));
  await play(
    enter(meters[1].variable),
    pulse(meters[1].picture, amber, 1.035)
  );

  await until(S(27));
  await play(
    enter(meters[2].variable),
    pulse(meters[2].picture, violet, 1.035)
  );

  const slackNoteY = P ? -4.2 : 2.33;

  await until(S(28));
  await play(
    ...noteA(
      "SLACK = unused capacity",
      amber,
      pt(0, slackNoteY)
    ),
    ...meters.map(m => pulse(m.variable, m.color, 1.09))
  );

  // ------------------------------------------------------------
  // THREE LIMITS BECOME THREE EXACT EQUATIONS
  // ------------------------------------------------------------

  const RY = P ? [2.65, 0.05, -2.55] : [1.47, 0, -1.47];
  const EW = P ? 6.6 : 10.9;
  const RH = P ? 2.03 : 1.16;

  const rowColors = [blue, amber, violet];

  const rowTitles = [
    "Standard dough",
    "Rich dough",
    "Mixer capacity"
  ];

  const rowPanels = rowColors.map((color, k) =>
    box(
      EW, RH,
      0, RY[k],
      PANEL,
      {
        color,
        strokeWidth: 2,
        opacity: 0.85,
        radius: 0.17
      }
    )
  );

  const rowNames = rowTitles.map((title, k) =>
    label(
      title,
      pt(
        P ? 0 : -EW * 0.34,
        P ? RY[k] + 0.61 : RY[k]
      ),
      25,
      rowColors[k],
      P ? 5.9 : 3.0,
      0.35
    )
  );

  const eqCenter = k =>
    pt(
      P ? 0 : 1.25,
      P ? RY[k] - 0.28 : RY[k]
    );

  const inequalities = [
    "x ≤ 4",
    "y ≤ 3",
    "x + y ≤ 5"
  ];

  const exact = [
    "x + s1 = 4",
    "y + s2 = 3",
    "x + y + s3 = 5"
  ];

  const rows = inequalities.map((str, k) =>
    eqn(
      str,
      eqCenter(k),
      P ? 52 : 55,
      P ? 6.0 : 6.6,
      P ? 0.85 : 0.77
    )
  );

  function replaceRow(k, str) {
    const next = eqn(
      str,
      eqCenter(k),
      P ? 52 : 55,
      P ? 6.0 : 6.6,
      P ? 0.85 : 0.77
    );

    const animations = [
      exit(rows[k], 0.3),
      enter(next, 0.65)
    ];

    rows[k] = next;

    return animations;
  }

  await until(S(29));
  await clear();
  await play(
    ...rowPanels.map(o => enter(o)),
    ...rowNames.map(o => enter(o)),
    ...rows.map(o => enter(o)),
    ...noteA("Add the unused amount", amber)
  );

  await until(S(30));
  await play(
    ...noteA(null),
    ...replaceRow(0, exact[0]),
    pulse(rowPanels[0], blue, 1.015)
  );

  await until(S(31));
  await play(pulse(rows[0], blue, 1.06));

  const exampleY = P ? -4.45 : -2.52;

  const example = group(
    box(
      P ? 6.8 : 8.6,
      P ? 0.8 : 0.57,
      0, exampleY,
      PANEL,
      {
        color: blue,
        strokeWidth: 1.7,
        opacity: 1,
        radius: 0.12
      }
    ),
    label(
      "Example: 2 used + 2 unused = 4",
      pt(0, exampleY),
      30, ink,
      P ? 6.4 : 8.15,
      P ? 0.47 : 0.37
    )
  );

  await until(S(32));
  await play(
    enter(example, 0.65),
    pulse(rows[0], blue, 1.035)
  );

  await until(S(33));
  await play(
    exit(example),
    ...replaceRow(1, exact[1]),
    pulse(rowPanels[1], amber, 1.015)
  );

  await until(S(34));
  await play(pulse(rows[1], amber, 1.06));

  await until(S(35));
  await play(
    ...replaceRow(2, exact[2]),
    pulse(rowPanels[2], violet, 1.015)
  );

  await until(S(36));
  await play(pulse(rows[2], violet, 1.06));

  await until(S(37));
  await play(
    ...noteA("Same limits. Exact equations.", green),
    ...rows.map((o, k) =>
      pulse(o, rowColors[k], 1.025)
    )
  );

  // ------------------------------------------------------------
  // THE CAPACITY TABLE
  // ------------------------------------------------------------

  const CX = P
    ? [-3.0, -1.8, -0.6, 0.6, 1.8]
    : [-4.55, -2.72, -0.89, 0.94, 2.77];

  const LX = P ? 3.13 : 4.95;
  const SEP = P ? 2.48 : 3.91;

  const HY = P ? 2.95 : 1.57;

  const TY = P
    ? [1.35, -0.2, -1.75]
    : [0.57, -0.55, -1.67];

  const left = P ? -3.68 : -5.55;
  const right = P ? 3.75 : 5.75;
  const top = P ? 3.47 : 2.0;
  const bottom = P ? -2.53 : -2.14;
  const MG = P ? 0.52 : 0.72;

  const TABLE_NOTE = pt(0, P ? 4.43 : 2.57);
  const TABLE_TAG_Y = P ? -3.22 : -2.67;
  const TABLE_BOTTOM_NOTE = pt(0, P ? -4.38 : 2.57);

  const cols = [
    { n: "x", c: cyan, v: [1, 0, 1] },
    { n: "y", c: pink, v: [0, 1, 1] },
    { n: "s1", c: blue, v: [1, 0, 0] },
    { n: "s2", c: amber, v: [0, 1, 0] },
    { n: "s3", c: violet, v: [0, 0, 1] }
  ];

  const tablePanel = box(
    right - left,
    top - bottom,
    (left + right) / 2,
    (top + bottom) / 2,
    PANEL,
    {
      color: EDGE,
      strokeWidth: 1.8,
      opacity: 0.85,
      radius: 0.17
    }
  );

  const frame = group(
    line(
      pt(left + 0.08, HY - (P ? 0.62 : 0.46)),
      pt(right - 0.08, HY - (P ? 0.62 : 0.46)),
      EDGE, 2
    ),
    line(
      pt(SEP, top - 0.12),
      pt(SEP, bottom + 0.12),
      EDGE, 2
    ),
    line(
      pt(left + 0.12, (TY[0] + TY[1]) / 2),
      pt(right - 0.12, (TY[0] + TY[1]) / 2),
      EDGE, 1.2
    ),
    line(
      pt(left + 0.12, (TY[1] + TY[2]) / 2),
      pt(right - 0.12, (TY[1] + TY[2]) / 2),
      EDGE, 1.2
    )
  );

  const heads = cols.map((c, k) =>
    label(
      c.n,
      pt(CX[k], HY),
      P ? 43 : 48,
      c.c,
      P ? 1.0 : 1.45,
      P ? 0.68 : 0.59,
      true
    )
  );

  const limHead = label(
    "limit",
    pt(LX, HY),
    P ? 23 : 30,
    muted,
    P ? 1.06 : 1.4,
    0.44
  );

  const limCells = [4, 3, 5].map((v, r) =>
    label(
      String(v),
      pt(LX, TY[r]),
      P ? 56 : 54,
      ink,
      P ? 0.87 : 1.4,
      P ? 0.86 : 0.74,
      true
    )
  );

  const cells = cols.map((col, k) =>
    col.v.map((value, r) =>
      label(
        String(value),
        pt(CX[k], TY[r]),
        P ? 56 : 54,
        value ? col.c : muted,
        P ? 0.87 : 1.3,
        P ? 0.86 : 0.74,
        true
      )
    )
  );

  const rowHighlights = TY.map((y, r) =>
    outline(
      right - left - 0.19,
      P ? 1.34 : 0.96,
      (right + left) / 2,
      y,
      rowColors[r],
      2
    )
  );

  const columnHighlights = CX.map((x, k) =>
    outline(
      MG * 2,
      top - bottom - 0.12,
      x,
      (top + bottom) / 2,
      cols[k].c,
      2.4
    )
  );

  let activeColumn = null;
  let activeRows = false;

  function selectColumnA(k) {
    const animations = [];

    if (activeColumn !== null) {
      animations.push(exit(columnHighlights[activeColumn], 0.25));
    }

    activeColumn = k;

    if (k !== null) {
      animations.push(draw(columnHighlights[k], 0.5));
    }

    return animations;
  }

  function revealColumnA(k) {
    return cells[k].map(o => enter(o, 0.55));
  }

  await until(S(38));
  await clear();
  await play(
    enter(tablePanel),
    draw(frame),
    enter(limHead),
    ...limCells.map(o => enter(o))
  );

  await until(S(39));
  activeRows = true;
  await play(
    ...rowHighlights.map(o => draw(o, 0.6)),
    ...noteA("One equation = one row", ink, TABLE_NOTE)
  );

  await until(S(40));
  await play(
    ...rowHighlights.map(o => exit(o, 0.3)),
    new M.LaggedStart(
      heads.map(o => enter(o, 0.45)),
      { lagRatio: 0.18, runTime: 1.05 }
    ),
    ...noteA(
      "3 rows · 5 variable columns",
      ink,
      TABLE_NOTE
    )
  );
  activeRows = false;

  await until(S(41));
  await play(
    ...selectColumnA(0),
    ...noteA(
      "A column records one variable",
      ink,
      TABLE_NOTE
    ),
    pulse(heads[0], cyan, 1.1)
  );

  // x column: 1, 0, 1

  await until(S(42));
  await play(
    ...noteA(null),
    ...revealColumnA(0),
    pulse(heads[0], cyan, 1.1)
  );

  await until(S(43));
  await play(
    pulse(cells[0][0], cyan, 1.1),
    pulse(cells[0][2], cyan, 1.1),
    ...noteA(
      "x appears in rows 1 and 3",
      cyan,
      TABLE_NOTE
    )
  );

  // y column: 0, 1, 1

  await until(S(44));
  await play(
    ...selectColumnA(1),
    ...revealColumnA(1),
    ...noteA(null),
    pulse(heads[1], pink, 1.1)
  );

  await until(S(45));
  await play(
    pulse(cells[1][1], pink, 1.1),
    pulse(cells[1][2], pink, 1.1),
    ...noteA(
      "y appears in rows 2 and 3",
      pink,
      TABLE_NOTE
    )
  );

  // A spoken self-check, not a seven-second pause.
  // Keep the answer hidden until sentence 47.

  const questionCells = TY.map(y =>
    label(
      "?",
      pt(CX[2], y),
      P ? 49 : 48,
      blue,
      0.8,
      0.72,
      true
    )
  );

  await until(S(46));
  await play(
    ...selectColumnA(2),
    ...questionCells.map(o => enter(o)),
    ...noteA(
      "What is in the s1 column?",
      blue,
      TABLE_NOTE
    )
  );

  await until(S(47));
  await play(
    ...questionCells.map(o => exit(o, 0.25)),
    ...revealColumnA(2),
    ...noteA(
      "s1 appears only in row 1",
      blue,
      TABLE_NOTE
    )
  );

  await until(S(48));
  await play(
    ...selectColumnA(null),
    ...noteA(null),
    new M.LaggedStart(
      [
        ...revealColumnA(3),
        ...revealColumnA(4)
      ],
      { lagRatio: 0.17, runTime: 1.4 }
    )
  );

  const diagonalBoxes = [
    outline(
      P ? 0.77 : 0.86,
      P ? 1.02 : 0.84,
      CX[2], TY[0], blue, 2.5
    ),
    outline(
      P ? 0.77 : 0.86,
      P ? 1.02 : 0.84,
      CX[3], TY[1], amber, 2.5
    ),
    outline(
      P ? 0.77 : 0.86,
      P ? 1.02 : 0.84,
      CX[4], TY[2], violet, 2.5
    )
  ];

  await until(S(49));
  await play(
    ...diagonalBoxes.map(o => draw(o)),
    pulse(cells[2][0], blue, 1.1),
    pulse(cells[3][1], amber, 1.1),
    pulse(cells[4][2], violet, 1.1),
    ...noteA(
      "Each slack column: one 1, two 0s",
      amber,
      TABLE_NOTE
    )
  );

  // ------------------------------------------------------------
  // FIVE VARIABLES, THREE EQUATIONS
  // ------------------------------------------------------------

  const countsCard = tag(
    "3 equations · 5 variables",
    TABLE_NOTE,
    amber,
    FW - 0.9,
    P ? 31 : 32
  );

  await until(S(50));
  await play(
    ...diagonalBoxes.map(o => exit(o, 0.3)),
    ...noteA(null),
    enter(countsCard, 0.65),
    ...heads.map((o, k) => pulse(o, cols[k].c, 1.06))
  );

  const sLeft = CX[2] - MG;
  const sRight = CX[4] + MG;
  const slackWidth = sRight - sLeft;

  const basisBox = outline(
    slackWidth,
    top - bottom - 0.09,
    (sLeft + sRight) / 2,
    (top + bottom) / 2,
    amber,
    3
  );

  const chooseTag = tag(
    "Choose 3 columns",
    TABLE_NOTE,
    amber,
    FW - 0.9,
    P ? 29 : 31
  );

  await until(S(51));
  await play(
    exit(countsCard),
    enter(chooseTag),
    draw(basisBox, 0.85)
  );

  await until(S(52));
  await play(
    pulse(basisBox, amber, 1.015),
    pulse(chooseTag, amber, 1.035)
  );

  // ------------------------------------------------------------
  // DEFINE A BASIS AND EXPLAIN INDEPENDENCE
  // ------------------------------------------------------------

  const basisTitle = tag(
    "BASIS = 3 chosen independent columns",
    TABLE_NOTE,
    amber,
    FW - 0.85,
    P ? 28 : 31
  );

  await until(S(53));
  await play(
    exit(chooseTag),
    enter(basisTitle, 0.65),
    pulse(basisBox, amber, 1.015)
  );

  const independenceTag = tag(
    "Independent columns",
    TABLE_NOTE,
    amber,
    FW - 0.85,
    P ? 29 : 31
  );

  await until(S(54));
  await play(
    exit(basisTitle),
    enter(independenceTag),
    ...diagonalBoxes.map(o => draw(o, 0.6)),
    pulse(cells[2][0], blue, 1.1),
    pulse(cells[3][1], amber, 1.1),
    pulse(cells[4][2], violet, 1.1)
  );

  const definiteTag = tag(
    "One definite value for each chosen variable",
    TABLE_NOTE,
    green,
    FW - 0.8,
    P ? 27 : 29
  );

  await until(S(55));
  await play(
    exit(independenceTag),
    enter(definiteTag),
    ...diagonalBoxes.map(o => exit(o, 0.3)),
    pulse(basisBox, amber, 1.015)
  );

  // ------------------------------------------------------------
  // THE RECIPE: CHOOSE, SET TO ZERO, SOLVE
  // ------------------------------------------------------------

  const recipeTag = tag(
    "CHOOSE  →  SET TO 0  →  SOLVE",
    TABLE_NOTE,
    ink,
    FW - 0.85,
    P ? 28 : 31
  );

  await until(S(56));
  await play(
    exit(definiteTag),
    enter(recipeTag, 0.6)
  );

  const xyLeft = CX[0] - MG;
  const xyRight = CX[1] + MG;

  const nonbasicBox = outline(
    xyRight - xyLeft,
    top - bottom - 0.09,
    (xyLeft + xyRight) / 2,
    (top + bottom) / 2,
    muted,
    2
  );

  const zeroX = eqn(
    "x = 0",
    pt(CX[0], TABLE_TAG_Y),
    P ? 29 : 33,
    P ? 1.07 : 1.65,
    0.38
  );

  const zeroY = eqn(
    "y = 0",
    pt(CX[1], TABLE_TAG_Y),
    P ? 29 : 33,
    P ? 1.07 : 1.65,
    0.38
  );

  const solveTag = tag(
    "Keep 3 · Set the other 2 to zero · Solve",
    TABLE_NOTE,
    ink,
    FW - 0.85,
    P ? 27 : 30
  );

  await until(S(57));
  await play(
    exit(recipeTag),
    enter(solveTag),
    draw(nonbasicBox),
    enter(zeroX),
    enter(zeroY),
    pulse(basisBox, amber, 1.015)
  );

  const basicTag = tag(
    "BASIC (3)",
    pt((sLeft + sRight) / 2, TABLE_TAG_Y),
    amber,
    slackWidth - 0.08,
    P ? 28 : 29
  );

  await until(S(58));
  await play(
    enter(basicTag, 0.6),
    pulse(heads[2], blue, 1.09),
    pulse(heads[3], amber, 1.09),
    pulse(heads[4], violet, 1.09)
  );

  const nonbasicTag = tag(
    "NONBASIC (2) = 0",
    pt((xyLeft + xyRight) / 2, TABLE_TAG_Y),
    muted,
    xyRight - xyLeft + 0.08,
    P ? 24 : 25
  );

  await until(S(59));
  await play(
    exit(zeroX, 0.25),
    exit(zeroY, 0.25),
    enter(nonbasicTag),
    pulse(nonbasicBox, muted, 1.015)
  );

  const carefulTag = tag(
    "Basic does not mean positive",
    TABLE_NOTE,
    amber,
    FW - 0.85,
    P ? 29 : 31
  );

  await until(S(60));
  await play(
    exit(solveTag),
    enter(carefulTag),
    pulse(basicTag, amber, 1.04)
  );

  // ------------------------------------------------------------
  // FINAL RECAP
  // ------------------------------------------------------------

  const recapTitle = tag(
    "THE KEY IDEA",
    TABLE_NOTE,
    amber,
    FW - 0.85,
    P ? 31 : 32
  );

  await until(S(61));
  await play(
    exit(carefulTag),
    enter(recapTitle),
    pulse(basisBox, amber, 1.015)
  );

  const recapRule = tag(
    "Calculate the chosen 3. Set the other 2 to 0.",
    TABLE_BOTTOM_NOTE,
    ink,
    FW - 0.85,
    P ? 27 : 29
  );

  await until(S(62));
  await play(
    exit(recapTitle),
    enter(recapRule),
    pulse(basicTag, amber, 1.035),
    pulse(nonbasicTag, muted, 1.035)
  );

  const candidateTag = tag(
    "Basis → one candidate solution",
    TABLE_NOTE,
    green,
    FW - 0.85,
    P ? 30 : 32
  );

  await until(S(63));
  await play(
    exit(recapRule),
    enter(candidateTag, 0.65),
    pulse(basisBox, green, 1.015)
  );

  const finalPanel = box(
    P ? 6.9 : 11.7,
    P ? 8.7 : 4.65,
    0, 0, PANEL,
    {
      color: EDGE,
      strokeWidth: 2,
      opacity: 0.9,
      radius: 0.25
    }
  );

  const finalTitle = label(
    "REMEMBER",
    pt(0, P ? 3.62 : 1.78),
    37, amber,
    P ? 6.2 : 10.0,
    0.56
  );

  function statCard(x, y, number, title, color) {
    const w = P ? 2.95 : 2.62;
    const h = P ? 2.55 : 2.35;

    return group(
      box(
        w, h, x, y, color,
        {
          color,
          strokeWidth: 2.5,
          opacity: 0.1,
          radius: 0.18
        }
      ),
      label(
        String(number),
        pt(x, y + 0.43),
        95, color,
        w - 0.3,
        P ? 1.1 : 1.02,
        true
      ),
      label(
        title,
        pt(x, y - 0.67),
        28, color,
        w - 0.2,
        0.43
      )
    );
  }

  const recapStats = P
    ? [
        statCard(-1.65, 1.75, 3, "Equations", ink),
        statCard(1.65, 1.75, 5, "Variables", ink),
        statCard(-1.65, -1.28, 3, "Basic", amber),
        statCard(1.65, -1.28, 2, "Nonbasic", muted)
      ]
    : [
        statCard(-4.2, 0.05, 3, "Equations", ink),
        statCard(-1.4, 0.05, 5, "Variables", ink),
        statCard(1.4, 0.05, 3, "Basic", amber),
        statCard(4.2, 0.05, 2, "Nonbasic", muted)
      ];

  const finalRule = tag(
    "Basis → one candidate solution",
    pt(0, P ? -3.42 : -1.76),
    green,
    P ? 6.3 : 10.5,
    P ? 28 : 30
  );

  await until(S(64));
  await clear();
  await play(
    enter(finalPanel),
    enter(finalTitle),
    new M.LaggedStart(
      recapStats.map(o => enter(o, 0.55)),
      { lagRatio: 0.2, runTime: 1.35 }
    ),
    enter(finalRule)
  );

  const nextTag = tag(
    "NEXT: Solve our first basis",
    pt(0, P ? -3.42 : -1.76),
    amber,
    P ? 6.3 : 10.5,
    P ? 29 : 31
  );

  await until(S(65));
  await play(
    exit(finalRule),
    enter(nextTag, 0.65),
    pulse(recapStats[2], amber, 1.025)
  );

  await until(Math.max(S(65), E(65) - 0.65));
  await clear(0.6);
}
