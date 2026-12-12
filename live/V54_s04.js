// STEP 04
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const BLUE = C.cyan;
  const TEAL = C.teal || "#2DD4BF";
  const AMBER = C.amber;
  const GREEN = C.green;
  const INK = C.ink;
  const MUTED = C.muted;

  const v = (x, y) => [x, y, 0];

  // One central state diagram, with a fixed calculation area below.
  const Y = P ? 0.85 : 0.25;
  const LEGEND_Y = P ? 3.20 : 2.12;
  const FY = P ? -2.65 : -2.05;

  const X = P
    ? [-2.65, -0.18, 2.29]
    : [-4.30, -0.20, 3.90];

  const R = P ? 0.84 : 1.06;
  const PAIR_X = P ? 2.43 : 3.45;
  const PAIR_R = P ? 1.03 : 1.20;

  function text(s, size, color, x, y, maxw = FW - 1.2, bold = false) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxw) t.scale(maxw / t.getWidth());
    t.moveTo(v(x, y));
    return t;
  }

  function line(x1, y1, x2, y2, color, sw = 2) {
    return new M.Line({
      start: v(x1, y1),
      end: v(x2, y2),
      color,
      strokeWidth: sw
    });
  }

  function circle(x, y, r, color, opacity = 1, sw = 1.5) {
    const c = new M.Circle({
      radius: r,
      color,
      strokeWidth: sw
    });
    c.setFill(color, opacity);
    c.moveTo(v(x, y));
    return c;
  }

  function person(x, y, color, k = 1) {
    const head = circle(
      x, y + 0.22 * k, 0.13 * k, color
    );

    const body = new M.RoundedRectangle({
      width: 0.33 * k,
      height: 0.34 * k,
      cornerRadius: 0.10 * k,
      color,
      strokeWidth: 1
    });
    body.setFill(color, 0.92);
    body.moveTo(v(x, y - 0.045 * k));

    return new M.VGroup(head, body);
  }

  // Arrow constructed from documented Line primitives.
  function arrow(x1, x2, y, color, sw = 2.6) {
    const d = Math.sign(x2 - x1);
    const head = P ? 0.12 : 0.17;
    const h = head * 0.61;

    return new M.VGroup(
      line(x1, y, x2, y, color, sw),
      line(x2, y, x2 - d * head, y + h, color, sw),
      line(x2, y, x2 - d * head, y - h, color, sw)
    );
  }

  // The number is the total customer count, not just the queue.
  // The first customer is in service; any others are waiting.
  function state(n, x, y, r) {
    const color = n === 0 ? MUTED : BLUE;

    const halo = circle(x, y, r + 0.09, color, 0.045, 0.7);

    const ring = new M.Circle({
      radius: r,
      color,
      strokeWidth: 2.3
    });
    ring.setFill(C.card, 0.94);
    ring.moveTo(v(x, y));

    const count = text(
      String(n), r > 1 ? 53 : 45, INK,
      x, y + r * 0.37, r * 1.30, true
    );

    const content = [];

    if (n === 0) {
      content.push(
        text("Empty", 18, MUTED, x, y - r * 0.35, r * 1.55)
      );
    } else {
      const pitch = r * 0.53;
      const k = r * 0.97;

      for (let i = 0; i < n; i++) {
        const px = x + (i - (n - 1) / 2) * pitch;
        content.push(
          person(px, y - r * 0.29, i === 0 ? TEAL : AMBER, k)
        );
      }
    }

    return new M.VGroup(halo, ring, count, ...content);
  }

  function legendItem(s, color, x, y, maxw) {
    const label = text(s, 19, color, 0, 0, maxw - 0.35);
    const w = label.getWidth();
    const total = w + 0.36;

    const dot = circle(x - total / 2 + 0.09, y, 0.085, color);
    label.moveTo(v(x - total / 2 + 0.36 + w / 2, y));

    return new M.VGroup(dot, label);
  }

  const legend = new M.VGroup(
    legendItem("In service", TEAL, P ? -1.37 : -1.65, LEGEND_Y, 2.6),
    legendItem("Waiting", AMBER, P ? 1.37 : 1.65, LEGEND_Y, 2.6)
  );

  function neighboringArrows(a, b, r, y) {
    const left = a + r + 0.13;
    const right = b - r - 0.13;
    const dy = P ? 0.16 : 0.20;

    return new M.VGroup(
      arrow(left, right, y + dy, BLUE, 2),
      arrow(right, left, y - dy, TEAL, 2)
    );
  }

  const states = X.map((x, i) => state(i, x, Y, R));

  const moreX = P ? 3.54 : 5.68;
  const more = text("…", 29, MUTED, moreX, Y, P ? 0.48 : 0.8, true);

  const initialLinks = [
    neighboringArrows(X[0], X[1], R, Y),
    neighboringArrows(X[1], X[2], R, Y)
  ];

  const chain = new M.VGroup(...states, ...initialLinks, more);

  // Formula transitions always remove the previous expression first.
  let formula = null;

  async function replaceFormula(next) {
    if (formula) {
      await play(new M.FadeOut(formula, { runTime: 0.25 }));
    }

    formula = next;

    if (formula) {
      await play(new M.FadeIn(formula, { runTime: 0.45 }));
    }
  }

  function message(s, color = INK) {
    return text(
      s, P ? 26 : 29, color,
      0, FY, FW - 1.2, true
    );
  }

  function calculation(s, caption, color = INK, size = 40) {
    const main = text(
      s, size, color,
      0, FY + 0.17, FW - 1.2, true
    );

    if (!caption) return main;

    const sub = text(
      caption, P ? 21 : 20, MUTED,
      0, FY - 0.47, FW - 1.2
    );

    return new M.VGroup(main, sub);
  }

  // Independently coloured mathematical terms, laid out as one line.
  function equation(parts, y, size = 39, maxw = FW - 1.2) {
    const gap = 0.13;

    const items = parts.map(([s, color]) =>
      T(s, size, color, true)
    );

    const widths = items.map(t => t.getWidth());
    const width = widths.reduce((a, b) => a + b, 0)
      + gap * (items.length - 1);

    let cursor = -width / 2;

    items.forEach((t, i) => {
      t.moveTo(v(cursor + widths[i] / 2, y));
      cursor += widths[i] + gap;
    });

    const g = new M.VGroup(...items);

    if (width > maxw) {
      g.scale(maxw / width);
      g.moveTo(v(0, y));
    }

    return g;
  }

  // 0 — Three possible customer counts.
  await until(S(0));

  await play(
    new M.FadeIn(chain, { runTime: 1.0 })
  );

  // 1 — Count the customer in service as well as those waiting.
  await until(S(1));

  await play(
    new M.FadeIn(legend),
    new M.Indicate(states[2], { color: BLUE })
  );

  await replaceFormula(
    message("Customer count = waiting + in service")
  );

  // 2 — State zero: the desk is empty and the clerk is idle.
  await until(S(2));

  const idle = text(
    "Clerk idle", 20, MUTED,
    X[0], Y - R - 0.43, P ? 2.0 : 2.7, true
  );

  await play(
    new M.FadeIn(idle),
    new M.Indicate(states[0], { color: MUTED })
  );

  await replaceFormula(
    message("No customers at the desk", MUTED)
  );

  // 3 — The empty probability is one minus utilization.
  await until(S(3));

  const emptyProbability = new M.VGroup(
    equation([
      ["P₀", BLUE],
      ["=", INK],
      ["1", INK],
      ["−", INK],
      ["0.75", TEAL],
      ["=", INK],
      ["0.25", GREEN]
    ], FY + 0.19, P ? 38 : 43),

    text(
      "One quarter", 22, GREEN,
      0, FY - 0.47, FW - 1.2, true
    )
  );

  await replaceFormula(emptyProbability);

  // 4 — Enlarge the neighboring states zero and one.
  await until(S(4));

  await play(
    new M.FadeOut(chain, { runTime: 0.40 }),
    new M.FadeOut(idle, { runTime: 0.40 }),
    new M.FadeOut(formula, { runTime: 0.40 })
  );

  formula = null;

  const zero = state(0, -PAIR_X, Y, PAIR_R);
  const one = state(1, PAIR_X, Y, PAIR_R);

  const edgeL = -PAIR_X + PAIR_R + 0.16;
  const edgeR = PAIR_X - PAIR_R - 0.16;
  const edgeWidth = edgeR - edgeL;

  const upY = Y + 0.30;
  const downY = Y - 0.30;

  const arrivalArrow = arrow(edgeL, edgeR, upY, BLUE, 3);
  const serviceArrow = arrow(edgeR, edgeL, downY, TEAL, 3);

  const arrivalLabel = text(
    "6 arrivals/hour", P ? 22 : 25, BLUE,
    0, Y + 0.77, edgeWidth + 0.15, true
  );

  const serviceLabel = text(
    "8 services/busy hour", P ? 20 : 23, TEAL,
    0, Y - 0.77, edgeWidth + 0.15, true
  );

  const p0 = text(
    "P₀ = 0.25", P ? 24 : 27, GREEN,
    -PAIR_X, Y - PAIR_R - 0.43, P ? 2.5 : 3.1, true
  );

  const p1 = text(
    "P₁", P ? 24 : 27, BLUE,
    PAIR_X, Y - PAIR_R - 0.43, P ? 2.5 : 3.1, true
  );

  await play(
    new M.FadeIn(zero, { runTime: 0.45 }),
    new M.FadeIn(one, { runTime: 0.45 }),
    new M.FadeIn(p0, { runTime: 0.45 }),
    new M.FadeIn(p1, { runTime: 0.45 })
  );

  await play(
    new M.Create(arrivalArrow, { runTime: 0.65 }),
    new M.FadeIn(arrivalLabel, { runTime: 0.65 })
  );

  await play(
    new M.Create(serviceArrow, { runTime: 0.65 }),
    new M.FadeIn(serviceLabel, { runTime: 0.65 })
  );

  // Small crossing lights travel along each arrow without
  // touching the states or their equation labels.
  async function crossing(from, to, y, color) {
    const light = circle(from, y, 0.095, color);
    const glow = circle(from, y, 0.19, color, 0.15);
    const marker = new M.VGroup(glow, light);

    const target = new M.VGroup(
      circle(to, y, 0.19, color, 0.15),
      circle(to, y, 0.095, color)
    );

    await play(new M.FadeIn(marker, { runTime: 0.20 }));

    await play(
      new M.Transform(marker, target, { runTime: 0.70 })
    );

    await play(new M.FadeOut(marker, { runTime: 0.20 }));
  }

  // 5 — In the long run the crossing counts balance.
  await until(S(5));

  await crossing(edgeL, edgeR, upY, BLUE);
  await crossing(edgeR, edgeL, downY, TEAL);

  await replaceFormula(
    message("Equal crossings on average", GREEN)
  );

  // 6 — Distinguish conditional rates from long-run crossing rates.
  await until(S(6));

  const crossingTitle = text(
    "LONG-RUN CROSSING RATES", 18, MUTED,
    0, FY + 0.63, FW - 1.2, true
  );

  const termX = P ? 1.68 : 2.08;

  const crossingRates = new M.VGroup(
    crossingTitle,

    text(
      "6P₀", 43, BLUE,
      -termX, FY - 0.03, P ? 2.5 : 3.1, true
    ),

    text(
      "0 → 1", 18, BLUE,
      -termX, FY - 0.59, P ? 2.5 : 3.1
    ),

    text(
      "8P₁", 43, TEAL,
      termX, FY - 0.03, P ? 2.5 : 3.1, true
    ),

    text(
      "1 → 0", 18, TEAL,
      termX, FY - 0.59, P ? 2.5 : 3.1
    )
  );

  await replaceFormula(crossingRates);

  // 7 — Balance the rates, then divide both sides by eight.
  await until(S(7));

  await replaceFormula(
    new M.VGroup(
      equation([
        ["6P₀", BLUE],
        ["=", INK],
        ["8P₁", TEAL]
      ], FY + 0.17, 47),

      text(
        "Equal crossing rates", 21, MUTED,
        0, FY - 0.47, FW - 1.2
      )
    )
  );

  const divideAt = S(7) + (E(7) - S(7)) * 0.48;

  await until(divideAt);

  await replaceFormula(
    new M.VGroup(
      equation([
        ["P₁", BLUE],
        ["=", INK],
        ["(6 ÷ 8)", TEAL],
        ["×", INK],
        ["P₀", BLUE]
      ], FY + 0.17, P ? 37 : 43),

      text(
        "Divide both sides by 8", 21, MUTED,
        0, FY - 0.47, FW - 1.2
      )
    )
  );

  // 8 — Substitute the known empty probability.
  await until(S(8));

  const substitution = new M.VGroup(
    equation([
      ["6 ÷ 8", TEAL],
      ["=", INK],
      ["0.75", TEAL]
    ], FY + 0.53, P ? 34 : 35),

    equation([
      ["P₁", BLUE],
      ["=", INK],
      ["0.25", GREEN],
      ["×", INK],
      ["0.75", TEAL]
    ], FY - 0.29, P ? 38 : 43)
  );

  await replaceFormula(substitution);

  // 9 — One quarter times three quarters.
  await until(S(9));

  const fractionResult = new M.VGroup(
    equation([
      ["1/4", GREEN],
      ["×", INK],
      ["3/4", TEAL],
      ["=", INK],
      ["3/16", BLUE]
    ], FY + 0.53, P ? 34 : 36),

    equation([
      ["P₁", BLUE],
      ["=", INK],
      ["0.1875", GREEN]
    ], FY - 0.30, P ? 43 : 46)
  );

  await replaceFormula(fractionResult);

  const p1Value = text(
    "P₁ = 0.1875", P ? 23 : 27, GREEN,
    PAIR_X, Y - PAIR_R - 0.43,
    P ? 2.70 : 3.30, true
  );

  await play(
    new M.FadeOut(p1, { runTime: 0.25 })
  );

  await play(
    new M.FadeIn(p1Value, { runTime: 0.45 })
  );

  // 10 — Pull back to the complete neighboring-state pattern.
  await until(S(10));

  await play(
    new M.FadeOut(zero, { runTime: 0.45 }),
    new M.FadeOut(one, { runTime: 0.45 }),
    new M.FadeOut(p0, { runTime: 0.45 }),
    new M.FadeOut(p1Value, { runTime: 0.45 }),
    new M.FadeOut(arrivalArrow, { runTime: 0.45 }),
    new M.FadeOut(serviceArrow, { runTime: 0.45 }),
    new M.FadeOut(arrivalLabel, { runTime: 0.45 }),
    new M.FadeOut(serviceLabel, { runTime: 0.45 }),
    new M.FadeOut(formula, { runTime: 0.45 })
  );

  formula = null;

  const finalStates = X.map((x, i) => state(i, x, Y, R));

  const finalMore = text(
    "…", 29, MUTED,
    moreX, Y, P ? 0.48 : 0.8, true
  );

  function multiplier(a, b) {
    const x = (a + b) / 2;
    const left = a + R + 0.11;
    const right = b - R - 0.11;
    const width = b - a - 2 * R - 0.08;

    const connector = arrow(left, right, Y - 0.08, TEAL, 2.4);

    const label = text(
      "×0.75", P ? 23 : 28, TEAL,
      x, Y + 0.40, width, true
    );

    return new M.VGroup(connector, label);
  }

  const factors = [
    multiplier(X[0], X[1]),
    multiplier(X[1], X[2])
  ];

  const probabilityY = Y - R - 0.52;

  const probabilities = [
    text(
      "P₀ = 0.25", P ? 22 : 27, GREEN,
      X[0], probabilityY, P ? 2.15 : 3.35, true
    ),

    text(
      "P₁ = 0.1875", P ? 22 : 27, GREEN,
      X[1], probabilityY, P ? 2.15 : 3.35, true
    ),

    text(
      "P₂", P ? 25 : 29, BLUE,
      X[2], probabilityY, P ? 2.15 : 3.35, true
    )
  ];

  const finalChain = new M.VGroup(
    ...finalStates,
    ...factors,
    ...probabilities,
    finalMore
  );

  await play(
    new M.FadeIn(finalChain, { runTime: 0.85 })
  );

  await replaceFormula(
    new M.VGroup(
      equation([
        ["Pₙ₊₁", BLUE],
        ["=", INK],
        ["0.75", TEAL],
        ["×", INK],
        ["Pₙ", BLUE]
      ], FY + 0.17, P ? 38 : 43),

      text(
        "Three quarters of the previous probability",
        P ? 20 : 22, MUTED,
        0, FY - 0.47, FW - 1.2
      )
    )
  );

  // 11 — Start at one quarter and multiply repeatedly.
  await until(S(11));

  await replaceFormula(
    message("Start at 0.25. Multiply by 0.75 each time.", GREEN)
  );

  await play(
    new M.LaggedStart([
      new M.Indicate(probabilities[0], { color: GREEN }),
      new M.Indicate(factors[0], { color: TEAL }),
      new M.Indicate(probabilities[1], { color: GREEN }),
      new M.Indicate(factors[1], { color: TEAL }),
      new M.Indicate(probabilities[2], { color: BLUE })
    ], {
      lagRatio: 0.60,
      runTime: 3.0
    })
  );

  // Hold the completed diagram, then clear the stage.
  await until(Math.max(S(11), E(11) - 0.65));

  await play(
    new M.FadeOut(finalChain, { runTime: 0.60 }),
    new M.FadeOut(legend, { runTime: 0.60 }),
    new M.FadeOut(formula, { runTime: 0.60 })
  );

  // Both modules use the supplied engine's documented primitives.
  // Browser rendering and narration-synchronized playback have
  // not been visually tested against the actual lesson engine.
}
