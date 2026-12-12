// STEP 05
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const CY = C.cyan;
  const GOLD = C.amber;
  const GREEN = C.green;
  const MUTED = C.muted;
  const INK = C.ink;
  const VIOLET = C.violet;

  const pt = (x, y) => [x, y, 0];

  function txt(s, size, color, x, y, bold = false, maxW = FW - 1.2) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxW) t.scale(maxW / t.getWidth());
    t.moveTo(pt(x, y));
    return t;
  }

  function line(x1, y1, x2, y2, color = MUTED, width = 2) {
    return new M.Line({
      start: pt(x1, y1),
      end: pt(x2, y2),
      color,
      strokeWidth: width
    });
  }

  function rect(w, h, x, y, color, opacity = 0.95) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.18,
      color,
      strokeWidth: 1.7
    });
    r.setFill(C.card, opacity);
    r.moveTo(pt(x, y));
    return r;
  }

  function glow(x, y, color, radius = 0.12) {
    const halo = new M.Dot({
      point: pt(x, y),
      radius: radius * 2.55,
      color
    });
    halo.setFill(color, 0.14);

    const inner = new M.Dot({
      point: pt(x, y),
      radius: radius * 1.65,
      color
    });
    inner.setFill(color, 0.24);

    const dot = new M.Dot({
      point: pt(x, y),
      radius,
      color
    });
    dot.setFill(color, 1);

    return new M.VGroup(halo, inner, dot);
  }

  const fade = g => new M.FadeIn(g, { runTime: 0.65 });
  const out = g => new M.FadeOut(g, { runTime: 0.45 });

  // A large, fixed number line.
  // The scale accommodates both the observations and the final interval.

  const AX = P ? 2.05 : 0.98;
  const AW = FW - (P ? 1.55 : 3.25);
  const X0 = -AW / 2;
  const X1 = AW / 2;
  const nx = v => X0 + (v - 4) / 6 * AW;

  const DOTY = AX + 0.46;
  const FY = P ? -1.75 : -1.12;

  const axisLine = line(X0, AX, X1, AX, MUTED, 3);

  const ticks = [];
  for (let v = 4; v <= 10; v++) {
    ticks.push(
      line(nx(v), AX - 0.085, nx(v), AX + 0.085, MUTED, 2),
      txt(String(v), P ? 20 : 21, MUTED, nx(v), AX - 0.34, true)
    );
  }

  const axisTitle = txt(
    "Mean wait per run (minutes)",
    P ? 23 : 24,
    INK,
    0,
    AX - 0.83
  );

  const axis = new M.VGroup(axisLine, ...ticks, axisTitle);

  const dots = [6, 7, 8].map(v => {
    const stem = line(nx(v), AX + 0.07, nx(v), DOTY - 0.1, CY, 2);
    const d = glow(nx(v), DOTY, CY, 0.135);
    const label = txt(
      String(v),
      P ? 31 : 33,
      CY,
      nx(v),
      DOTY + 0.46,
      true
    );
    return new M.VGroup(stem, d, label);
  });

  // One changing calculation card.
  // Old calculations disappear before the next calculation enters.

  let formulaNow = null;

  function formula(label, equation, note = "", color = GOLD) {
    const width = P ? FW - 1.15 : 8.85;
    const height = P ? 2.15 : 1.72;
    const back = rect(width, height, 0, FY, color);

    const heading = txt(
      label,
      P ? 21 : 20,
      MUTED,
      0,
      FY + (P ? 0.72 : 0.55),
      true,
      width - 0.5
    );

    const main = txt(
      equation,
      P ? 39 : 40,
      color,
      0,
      FY + 0.03,
      true,
      width - 0.65
    );

    const pieces = [back, heading, main];

    if (note) {
      pieces.push(txt(
        note,
        P ? 20 : 19,
        INK,
        0,
        FY - (P ? 0.69 : 0.55),
        false,
        width - 0.55
      ));
    }

    return new M.VGroup(...pieces);
  }

  async function replaceFormula(next) {
    if (formulaNow) await play(out(formulaNow));
    formulaNow = next;
    await play(fade(formulaNow));
  }

  // Mean marker appears underneath the three observations,
  // so that the observation at 7 remains visible.

  const meanMarker = new M.VGroup(
    glow(nx(7), AX, GOLD, 0.115),
    line(nx(7), AX + 0.04, nx(7), DOTY - 0.16, GOLD, 3)
  );

  // 0 — Recover the three independent run means.

  await until(S(0));

  await play(
    new M.Create(axisLine, { runTime: 0.8 }),
    new M.FadeIn(new M.VGroup(...ticks, axisTitle), { runTime: 0.8 }),
    new M.LaggedStart(
      dots.map(d => new M.FadeIn(d)),
      { lagRatio: 0.22, runTime: 1.6 }
    )
  );

  // 1 — Arithmetic mean.

  await until(S(1));

  await play(
    fade(meanMarker),
    new M.LaggedStart(
      dots.map(d => new M.Indicate(d, { color: GOLD })),
      { lagRatio: 0.2, runTime: 1.6 }
    )
  );

  await replaceFormula(formula(
    "Add the three run means",
    "6 + 7 = 13",
    "13 + 8 = 21"
  ));

  await play(
    new M.Transform(
      formulaNow,
      formula(
        "Divide by the number of runs",
        "21 ÷ 3 = 7",
        "Mean = 7 minutes"
      ),
      { runTime: 1.05 }
    )
  );

  // 2 — Signed differences from the mean.
  // The observations stay fixed while their deviations appear above them.

  await until(S(2));

  await play(out(formulaNow));
  formulaNow = null;

  const devY = DOTY + (P ? 1.45 : 1.10);

  const devLeft = new M.DashedLine({
    start: pt(nx(6), devY - 0.27),
    end: pt(nx(7), devY - 0.27),
    color: VIOLET,
    strokeWidth: 2
  });

  const devRight = new M.DashedLine({
    start: pt(nx(7), devY - 0.27),
    end: pt(nx(8), devY - 0.27),
    color: VIOLET,
    strokeWidth: 2
  });

  const devLabels = [
    txt("−1", 26, VIOLET, nx(6), devY, true),
    txt("0", 26, VIOLET, nx(7), devY, true),
    txt("+1", 26, VIOLET, nx(8), devY, true)
  ];

  const deviations = new M.VGroup(devLeft, devRight, ...devLabels);

  formulaNow = formula(
    "Subtract the mean from each observation",
    "−1     0     +1",
    "6 − 7     7 − 7     8 − 7",
    VIOLET
  );

  await play(
    new M.Create(devLeft),
    new M.Create(devRight),
    new M.LaggedStart(
      devLabels.map(t => new M.FadeIn(t)),
      { lagRatio: 0.17, runTime: 1.2 }
    ),
    fade(formulaNow)
  );

  // 3 — Squared deviations and their sum.

  await until(S(3));

  const squareLabels = [
    txt("1", 26, GOLD, nx(6), devY, true),
    txt("0", 26, GOLD, nx(7), devY, true),
    txt("1", 26, GOLD, nx(8), devY, true)
  ];

  await play(
    out(formulaNow),
    ...devLabels.map((d, i) =>
      new M.Transform(d, squareLabels[i], { runTime: 0.7 })
    )
  );

  formulaNow = formula(
    "Square each difference",
    "1 + 0 + 1 = 2",
    "(−1)² = 1     0² = 0     1² = 1"
  );

  await play(fade(formulaNow));

  // 4 — Two differences determine the remaining difference.

  await until(S(4));

  await play(out(deviations), out(formulaNow));
  formulaNow = null;

  const dw = P ? 1.68 : 1.86;
  const gap = P ? 0.34 : 0.60;
  const centers = [-(dw + gap), 0, dw + gap];

  function diffTile(x, val, color, note) {
    return new M.VGroup(
      rect(dw, 1.12, x, FY, color),
      txt(val, 37, color, x, FY + 0.14, true, dw - 0.22),
      txt(note, 15, MUTED, x, FY - 0.35, false, dw - 0.20)
    );
  }

  const fixedTiles = [
    diffTile(centers[0], "−1", CY, "Known"),
    diffTile(centers[1], "0", CY, "Known")
  ];

  const unknown = diffTile(centers[2], "?", GOLD, "Determined");

  const sumRule = txt(
    "The differences must add to zero",
    P ? 22 : 23,
    INK,
    0,
    FY - 0.91
  );

  await play(
    new M.LaggedStart(
      [...fixedTiles, unknown].map(g => new M.FadeIn(g)),
      { lagRatio: 0.18, runTime: 1.25 }
    ),
    fade(sumRule)
  );

  await play(
    new M.Transform(
      unknown,
      diffTile(centers[2], "+1", GOLD, "Determined"),
      { runTime: 0.85 }
    )
  );

  // 5 — Degrees of freedom and sample variance.

  await until(S(5));

  await play(
    ...fixedTiles.map(out),
    out(unknown),
    out(sumRule)
  );

  await replaceFormula(formula(
    "Degrees of freedom",
    "3 − 1 = 2",
    "Divide the sum of squared differences by 2"
  ));

  await play(
    new M.Transform(
      formulaNow,
      formula(
        "Sample variance",
        "2 ÷ 2 = 1",
        "Variance of the run means"
      ),
      { runTime: 0.85 }
    )
  );

  // 6 — Standard deviation.

  await until(S(6));

  await replaceFormula(formula(
    "Standard deviation",
    "√1 = 1 minute",
    "Spread among the individual run means",
    CY
  ));

  await play(
    new M.Indicate(dots[0], { color: CY }),
    new M.Indicate(dots[2], { color: CY })
  );

  // 7 — Standard error.

  await until(S(7));

  await replaceFormula(formula(
    "Standard error",
    "SE = 1 / √3",
    "Spread of the estimated average",
    VIOLET
  ));

  // 8 — Critical value for the t interval.

  await until(S(8));

  await replaceFormula(formula(
    "95% t interval · 2 degrees of freedom",
    "4.303 × (1 / √3)",
    "t multiplier × standard error",
    GOLD
  ));

  // 9 — Margin of error and the confidence interval.

  await until(S(9));

  await replaceFormula(formula(
    "Margin of error",
    "≈ 2.484 minutes",
    "Subtract and add the margin to 7",
    GOLD
  ));

  // The interval sits above the observations.
  // Each half grows outward from the central estimate.

  const IY = DOTY + (P ? 1.68 : 1.32);
  const lo = nx(4.52);
  const hi = nx(9.48);
  const mid = nx(7);

  const intervalBand = new M.RoundedRectangle({
    width: hi - lo,
    height: 0.28,
    cornerRadius: 0.12,
    color: GOLD,
    strokeWidth: 0
  });
  intervalBand.setFill(GOLD, 0.15);
  intervalBand.moveTo(pt(mid, IY));

  const leftHalf = line(mid, IY, lo, IY, GOLD, 7);
  const rightHalf = line(mid, IY, hi, IY, GOLD, 7);

  const leftCap = line(lo, IY - 0.17, lo, IY + 0.17, GOLD, 3);
  const rightCap = line(hi, IY - 0.17, hi, IY + 0.17, GOLD, 3);

  const intervalCenter = glow(mid, IY, GOLD, 0.105);

  const intervalLabels = [
    txt("4.52", P ? 24 : 25, GOLD, lo, IY + 0.43, true),
    txt("7", P ? 24 : 25, GOLD, mid, IY + 0.43, true),
    txt("9.48", P ? 24 : 25, GOLD, hi, IY + 0.43, true)
  ];

  const guideL = new M.DashedLine({
    start: pt(lo, IY - 0.21),
    end: pt(lo, AX + 0.09),
    color: MUTED,
    strokeWidth: 1.4
  });

  const guideR = new M.DashedLine({
    start: pt(hi, IY - 0.21),
    end: pt(hi, AX + 0.09),
    color: MUTED,
    strokeWidth: 1.4
  });

  const guideM = new M.DashedLine({
    start: pt(mid, IY - 0.19),
    end: pt(mid, DOTY + 0.82),
    color: GOLD,
    strokeWidth: 1.4
  });

  await play(fade(intervalCenter));

  await play(
    new M.Create(leftHalf, { runTime: 1.4 }),
    new M.Create(rightHalf, { runTime: 1.4 })
  );

  await play(
    fade(intervalBand),
    new M.Create(leftCap),
    new M.Create(rightCap),
    new M.Create(guideL),
    new M.Create(guideR),
    new M.Create(guideM),
    ...intervalLabels.map(fade)
  );

  await replaceFormula(formula(
    "95% confidence interval",
    "4.52 to 9.48",
    "Minutes · one clerk",
    GOLD
  ));

  // 10 — Correct repeated-sampling interpretation.

  await until(S(10));

  await replaceFormula(formula(
    "Across repeated sets of runs",
    "About 95% coverage",
    "Under the interval's assumptions",
    GREEN
  ));

  // 11 — Finish with the estimated range, ready for paired savings.

  await until(S(11));

  await replaceFormula(formula(
    "Estimated mean wait · one clerk",
    "4.52 to 9.48 minutes",
    "95% t confidence interval",
    GOLD
  ));

  await until(Math.max(S(11), E(11) - 0.85));

  // Clear every remaining scene object.

  await play(
    new M.FadeOut(
      new M.VGroup(
        axisLine,
        ...ticks,
        axisTitle,
        ...dots,
        meanMarker,
        intervalBand,
        leftHalf,
        rightHalf,
        leftCap,
        rightCap,
        intervalCenter,
        guideL,
        guideR,
        guideM,
        ...intervalLabels,
        formulaNow
      ),
      { runTime: 0.7 }
    )
  );
}
