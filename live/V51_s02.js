// STEP 02
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const BLUE = '#60A5FA';
  const INK = C.ink;
  const MUTED = C.muted;
  const CARD = C.card;
  const AMBER = C.amber;

  const v = (x, y) => [x, y, 0];

  // Responsive layout: keep title and caption bands clear.
  const W = P ? 6.15 : 10.80;
  const H = P ? 0.82 : 0.70;
  const LEFT = -W / 2;

  const HEAD_Y = P ? 3.75 : 2.14;
  const ROUND_Y = P ? 2.55 : 1.29;
  const BAR_Y = P ? 0.95 : 0.28;
  const VALUE_Y = P ? -0.37 : -0.69;
  const MATH_Y = P ? -2.13 : -1.88;
  const NOTE_Y = P ? -3.75 : -2.72;

  const MATH_W = P ? 6.50 : 10.50;

  let counterNow = null;
  let valueNow = null;
  let formulaNow = null;
  let noteNow = null;

  function txt(s, size, color, pos, maxw = FW - 1.2, bold = true) {
    const t = T(s, size, color, bold);

    if (t.getWidth() > maxw) {
      t.scale(maxw / t.getWidth());
    }

    t.moveTo(pos);
    return t;
  }

  function line(a, b, color, width = 3) {
    return new M.Line({
      start: a,
      end: b,
      color,
      strokeWidth: width
    });
  }

  function circle(x, y, radius, color, strokeWidth = 3, fill = 0) {
    const c = new M.Circle({
      radius,
      color,
      strokeWidth
    });

    c.setFill(color, fill);
    c.moveTo(v(x, y));
    return c;
  }

  function arrowHead(end, tangent, color, size = 0.20) {
    const len = Math.hypot(tangent[0], tangent[1]);
    const ux = tangent[0] / len;
    const uy = tangent[1] / len;

    const bx = end[0] - size * ux;
    const by = end[1] - size * uy;
    const wing = size * 0.48;

    return [
      line(
        end,
        v(bx - uy * wing, by + ux * wing),
        color,
        3.5
      ),
      line(
        end,
        v(bx + uy * wing, by - ux * wing),
        color,
        3.5
      )
    ];
  }

  function curvedArrow(a, b, c, d, color) {
    const parts = [];
    const points = [];
    const N = 42;

    for (let j = 0; j <= N; j++) {
      const t = j / N;
      const u = 1 - t;

      points.push(v(
        u * u * u * a[0] +
        3 * u * u * t * b[0] +
        3 * u * t * t * c[0] +
        t * t * t * d[0],

        u * u * u * a[1] +
        3 * u * u * t * b[1] +
        3 * u * t * t * c[1] +
        t * t * t * d[1]
      ));
    }

    for (let j = 1; j < points.length; j++) {
      parts.push(
        line(points[j - 1], points[j], color, 3.5)
      );
    }

    parts.push(
      ...arrowHead(
        d,
        [d[0] - c[0], d[1] - c[1]],
        color
      )
    );

    return new M.VGroup(...parts);
  }

  // The opening visual recalls the only branch that repeats.
  const introY = P ? 0.60 : -0.20;
  const introW = P ? 3.75 : 4.20;

  const introBox = new M.RoundedRectangle({
    width: introW,
    height: 1.45,
    cornerRadius: 0.24,
    color: BLUE,
    strokeWidth: 3
  });

  introBox.setFill(CARD, 0.95);
  introBox.moveTo(v(0, introY));

  const introLabel = txt(
    'Inspection',
    32,
    BLUE,
    v(0, introY),
    introW - 0.4
  );

  const introNode = new M.VGroup(introBox, introLabel);

  const introTop = introY + 0.725;

  const introLoop = curvedArrow(
    v(-0.91, introTop),
    v(-2.20, introTop + 1.60),
    v(2.20, introTop + 1.60),
    v(0.91, introTop),
    BLUE
  );

  const introProbability = txt(
    'Retest  ¼',
    31,
    BLUE,
    v(0, introTop + 1.55),
    4.3
  );

  const intro = new M.VGroup(
    introNode,
    introLoop,
    introProbability
  );

  // Fixed background track: always the full starting group.
  const track = new M.RoundedRectangle({
    width: W + 0.12,
    height: H + 0.12,
    cornerRadius: 0.085,
    color: MUTED,
    strokeWidth: 2
  });

  track.setFill(CARD, 0.75);
  track.moveTo(v(0, BAR_Y));

  // The remaining share is always anchored to the left edge.
  // Its width is the actual fraction of the starting group.
  // No minimum display width is imposed on small probabilities.
  function makeFill(share) {
    const width = W * share;

    const r = new M.Rectangle({
      width,
      height: H,
      color: BLUE,
      strokeWidth: 0
    });

    r.setFill(BLUE, 0.95);
    r.moveTo(v(LEFT + width / 2, BAR_Y));

    return r;
  }

  const fill = makeFill(1);

  const heading = txt(
    'Share of the starting bikes',
    P ? 28 : 32,
    INK,
    v(0, HEAD_Y),
    FW - 1.2
  );

  // Fixed reference marks for the full original group.
  const leftMark = txt(
    '0',
    17,
    MUTED,
    v(LEFT, BAR_Y - H / 2 - 0.25),
    0.4
  );

  const rightMark = txt(
    '1',
    17,
    MUTED,
    v(LEFT + W, BAR_Y - H / 2 - 0.25),
    0.4
  );

  const referenceMarks = new M.VGroup(leftMark, rightMark);

  function makeCounter(s) {
    const p = pill(s, BLUE, P ? 22 : 21);

    if (p.getWidth() > FW - 1.3) {
      p.scale((FW - 1.3) / p.getWidth());
    }

    p.moveTo(v(0, ROUND_Y));
    return p;
  }

  function makeValue(s) {
    return txt(
      s,
      P ? 47 : 44,
      BLUE,
      v(0, VALUE_Y),
      FW - 1.4
    );
  }

  async function setCounter(s) {
    if (counterNow) {
      await play(
        new M.FadeOut(counterNow, { runTime: 0.22 })
      );
    }

    counterNow = makeCounter(s);

    await play(
      new M.FadeIn(counterNow, { runTime: 0.38 })
    );
  }

  async function setValue(s) {
    if (valueNow) {
      await play(
        new M.FadeOut(valueNow, { runTime: 0.22 })
      );
    }

    valueNow = makeValue(s);

    await play(
      new M.FadeIn(valueNow, { runTime: 0.40 })
    );
  }

  async function clearFormula() {
    if (!formulaNow) return;

    await play(
      new M.FadeOut(formulaNow, { runTime: 0.30 })
    );

    formulaNow = null;
  }

  async function setFormula(s, color = INK, practice = false) {
    await clearFormula();

    const x = practice ? (P ? -0.68 : -0.55) : 0;
    const maxw = practice ? (P ? 4.75 : 7.4) : MATH_W;

    formulaNow = txt(
      s,
      P ? 32 : 34,
      color,
      v(x, MATH_Y),
      maxw
    );

    await play(
      new M.FadeIn(formulaNow, { runTime: 0.45 })
    );
  }

  async function setNote(s, color = MUTED) {
    if (noteNow) {
      await play(
        new M.FadeOut(noteNow, { runTime: 0.25 })
      );

      noteNow = null;
    }

    if (!s) return;

    noteNow = txt(
      s,
      P ? 23 : 22,
      color,
      v(0, NOTE_Y),
      FW - 1.4
    );

    await play(
      new M.FadeIn(noteNow, { runTime: 0.4 })
    );
  }

  // Change the actual width of the blue strip while its origin
  // and the full-group reference track remain stationary.
  async function shrinkTo(share, label, newCounter) {
    const leaving = [];

    if (valueNow) {
      leaving.push(
        new M.FadeOut(valueNow, { runTime: 0.25 })
      );
    }

    if (counterNow && newCounter) {
      leaving.push(
        new M.FadeOut(counterNow, { runTime: 0.25 })
      );
    }

    if (leaving.length) {
      await play(...leaving);
    }

    valueNow = makeValue(label);

    const arrivals = [
      new M.Transform(
        fill,
        makeFill(share),
        { runTime: 1.15 }
      ),
      new M.FadeIn(valueNow, { runTime: 0.85 })
    ];

    if (newCounter) {
      counterNow = makeCounter(newCounter);

      arrivals.push(
        new M.FadeIn(counterNow, { runTime: 0.65 })
      );
    }

    await play(...arrivals);
  }

  // A genuine stacked fraction, with separate numerator
  // and denominator arithmetic.
  function calculation(top, bottom, answer) {
    const size = P ? 26 : 29;
    const cx = P ? -1.02 : -1.12;

    const numerator = txt(
      top,
      size,
      INK,
      v(cx, MATH_Y + 0.25),
      P ? 3.1 : 4.0
    );

    const denominator = txt(
      bottom,
      size,
      INK,
      v(cx, MATH_Y - 0.25),
      P ? 3.1 : 4.0
    );

    const ruleW = Math.max(
      numerator.getWidth(),
      denominator.getWidth()
    ) + 0.34;

    const rule = line(
      v(cx - ruleW / 2, MATH_Y),
      v(cx + ruleW / 2, MATH_Y),
      INK,
      2.5
    );

    const result = txt(
      '= ' + answer,
      P ? 32 : 36,
      BLUE,
      v(cx + ruleW / 2 + 1.35, MATH_Y),
      P ? 2.45 : 3.1
    );

    const g = new M.VGroup(
      numerator,
      rule,
      denominator,
      result
    );

    if (g.getWidth() > MATH_W) {
      g.scale(MATH_W / g.getWidth());
    }

    g.moveTo(v(0, MATH_Y));

    return g;
  }

  async function setCalculation(top, bottom, answer) {
    await clearFormula();

    formulaNow = calculation(top, bottom, answer);

    await play(
      new M.FadeIn(formulaNow, { runTime: 0.7 })
    );
  }

  // Countdown ring: a silent visual timer without invented
  // numerical time labels.
  const RING_X = P ? 2.73 : 4.55;
  const RING_Y = MATH_Y;
  const RING_R = P ? 0.46 : 0.48;
  const RING_SEGMENTS = 16;

  function ringSegment(index) {
    const step = 2 * Math.PI / RING_SEGMENTS;
    const a0 = Math.PI / 2 - index * step;
    const gap = 0.075;

    const start = a0 - gap / 2;
    const end = a0 - step + gap / 2;

    const pieces = [];
    const N = 5;

    for (let j = 0; j < N; j++) {
      const a = start + (end - start) * j / N;
      const b = start + (end - start) * (j + 1) / N;

      pieces.push(
        line(
          v(
            RING_X + RING_R * Math.cos(a),
            RING_Y + RING_R * Math.sin(a)
          ),
          v(
            RING_X + RING_R * Math.cos(b),
            RING_Y + RING_R * Math.sin(b)
          ),
          AMBER,
          4.5
        )
      );
    }

    return new M.VGroup(...pieces);
  }

  const ringBase = circle(
    RING_X,
    RING_Y,
    RING_R,
    MUTED,
    2
  );

  const ringSegments = Array.from(
    { length: RING_SEGMENTS },
    (_, j) => ringSegment(j)
  );

  // 0 — Return briefly to the blue retest loop.
  await until(S(0));

  await play(
    new M.FadeIn(intro, { runTime: 1.1 })
  );

  await play(
    new M.Indicate(introProbability, { color: BLUE })
  );

  // 1 — Every starting bike needs its first inspection.
  await until(S(1));

  await play(
    new M.FadeOut(intro, { runTime: 0.55 })
  );

  counterNow = makeCounter('BEFORE ROUND 1');
  valueNow = makeValue('1');

  await play(
    new M.FadeIn(heading, { runTime: 0.6 }),
    new M.FadeIn(counterNow, { runTime: 0.65 }),
    new M.FadeIn(track, { runTime: 0.7 }),
    new M.FadeIn(fill, { runTime: 1.1 }),
    new M.FadeIn(referenceMarks, { runTime: 0.7 }),
    new M.FadeIn(valueNow, { runTime: 0.9 })
  );

  await setFormula('All starting bikes', MUTED);

  // 2 — Exactly one quarter remains after the first inspection.
  await until(S(2));

  await setFormula('× ¼', BLUE);

  await shrinkTo(
    1 / 4,
    '¼',
    'AFTER ROUND 1'
  );

  // 3 — Only the remaining quarter enters the second round.
  await until(S(3));

  await setCounter('ROUND 2');

  await setFormula('¼ × ¼', INK);

  await play(
    new M.Indicate(fill, { color: BLUE })
  );

  // 4 — Multiply the numerators and denominators.
  await until(S(4));

  await setCalculation(
    '1 × 1',
    '4 × 4',
    '1/16'
  );

  await shrinkTo(
    1 / 16,
    '1/16',
    'AFTER ROUND 2'
  );

  // 5 — Practice question.
  // The strip remains at 1/16 throughout the question and pause.
  await until(S(5));

  await setCounter('ROUND 3');

  await setFormula(
    '1/16 × ¼ = ?',
    AMBER,
    true
  );

  await setNote('Your turn', AMBER);

  // 6 — Silent practice period with a draining countdown ring.
  await until(S(6));

  await play(
    new M.FadeIn(ringBase, { runTime: 0.35 }),
    ...ringSegments.map(
      s => new M.FadeIn(s, { runTime: 0.35 })
    )
  );

  const pauseDuration = Math.max(
    0.25,
    Math.min(E(6), S(7)) - S(6) - 1.15
  );

  await play(
    new M.LaggedStart(
      ringSegments.map(s => new M.FadeOut(s)),
      {
        lagRatio: 0.95,
        runTime: pauseDuration
      }
    )
  );

  // 7 — Reveal the answer only after the practice interval.
  await until(S(7));

  const practiceLeaving = [
    new M.FadeOut(ringBase, { runTime: 0.3 })
  ];

  if (noteNow) {
    practiceLeaving.push(
      new M.FadeOut(noteNow, { runTime: 0.3 })
    );
  }

  if (formulaNow) {
    practiceLeaving.push(
      new M.FadeOut(formulaNow, { runTime: 0.3 })
    );
  }

  await play(...practiceLeaving);

  noteNow = null;
  formulaNow = null;

  await setCalculation(
    '1 × 1',
    '16 × 4',
    '1/64'
  );

  await shrinkTo(
    1 / 64,
    '1/64',
    'AFTER ROUND 3'
  );

  // 8 — Distinguish the conditional retest probability
  // from the proportion of the original starting group.
  await until(S(8));

  await setFormula(
    '¼ of the bikes entering round 3',
    INK
  );

  await setNote(
    'The strip always refers to the starting group',
    BLUE
  );

  // 9 — Repeated quarters approach zero.
  await until(S(9));

  await setNote('');
  await setFormula('× ¼     × ¼     × ¼', BLUE);
  await setCounter('LATER ROUNDS');

  await setValue('→ 0');

  // These are actual successive quarter-widths.
  // Their numerical values are intentionally not displayed.
  const laterShares = [
    1 / 256,
    1 / 1024,
    1 / 4096
  ];

  const shrinkTime = Math.max(
    0.45,
    Math.min(1.1, (E(9) - S(9) - 2.4) / 3)
  );

  for (const share of laterShares) {
    await play(
      new M.Transform(
        fill,
        makeFill(share),
        { runTime: shrinkTime }
      )
    );
  }

  // The limit is zero, not an exact finite-round zero.
  await setNote('Approaches zero', MUTED);

  // 10 — Summarise the first three rounds and the limit.
  await until(S(10));

  await setNote('');
  await clearFormula();

  // A single sequence, rather than a separate table or list.
  const sequenceItems = [
    ['¼', BLUE],
    [' → ', MUTED],
    ['1/16', BLUE],
    [' → ', MUTED],
    ['1/64', BLUE],
    [' → ···', MUTED]
  ];

  const sequenceTexts = sequenceItems.map(([s, color]) =>
    T(s, P ? 30 : 35, color, true)
  );

  const sequenceWidth = sequenceTexts.reduce(
    (sum, t) => sum + t.getWidth(),
    0
  );

  let x = -sequenceWidth / 2;

  sequenceTexts.forEach(t => {
    const w = t.getWidth();
    t.moveTo(v(x + w / 2, MATH_Y));
    x += w;
  });

  formulaNow = new M.VGroup(...sequenceTexts);

  if (sequenceWidth > MATH_W) {
    formulaNow.scale(MATH_W / sequenceWidth);
    formulaNow.moveTo(v(0, MATH_Y));
  }

  await play(
    new M.FadeIn(formulaNow, { runTime: 0.9 })
  );

  await setNote(
    'Chance of staying in inspection forever = 0',
    INK
  );

  // 11 — Transition from remaining bikes to cleared bikes.
  await until(S(11));

  await setNote('');

  await clearFormula();

  await setFormula(
    'Next: count every clearance',
    C.green || '#4ADE80'
  );

  // Fade every visible object before the next scene begins.
  await until(Math.max(S(11), E(11) - 0.85));

  const remaining = [
    heading,
    track,
    fill,
    referenceMarks
  ];

  if (counterNow) remaining.push(counterNow);
  if (valueNow) remaining.push(valueNow);
  if (formulaNow) remaining.push(formulaNow);
  if (noteNow) remaining.push(noteNow);

  await play(
    new M.FadeOut(
      new M.VGroup(...remaining),
      { runTime: 0.75 }
    )
  );

  // Both modules use the supplied engine API and responsive
  // landscape/portrait coordinates. Browser rendering and
  // synchronization with the actual narration audio have
  // not been runtime-tested.
}
