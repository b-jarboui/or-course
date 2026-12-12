// STEP 04
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const GREEN = C.green || '#58D997';
  const BLUE  = C.blue  || '#60A5FA';
  const RED   = C.red   || '#FB7185';
  const GOLD  = C.amber || '#FBBF24';
  const INK   = C.ink;
  const MUTED = C.muted;
  const CARD  = C.card;

  const V = (x, y) => [x, y, 0];
  const GROUP = (...items) => new M.VGroup(...items);
  const at = (i, f) => until(S(i) + (E(i) - S(i)) * f);

  // Uses the supplied engine API. Browser rendering has not been tested.

  const active = new Set();

  async function enter(...objects) {
    objects.forEach(o => active.add(o));
    if (objects.length) {
      await play(...objects.map(o =>
        new M.FadeIn(o, { runTime: 0.60 })
      ));
    }
  }

  async function leave(...objects) {
    const visible = objects.filter(o => active.has(o));

    if (visible.length) {
      await play(...visible.map(o =>
        new M.FadeOut(o, { runTime: 0.35 })
      ));

      visible.forEach(o => active.delete(o));
    }
  }

  async function clear() {
    await leave(...Array.from(active));
  }

  async function replace(...objects) {
    await clear();
    await enter(...objects);
  }

  function text(s, size, color, x = 0, y = 0, maxW = FW - 1.4) {
    const t = T(s, size, color, true);

    if (t.getWidth() > maxW) {
      t.scale(maxW / t.getWidth());
    }

    t.moveTo(V(x, y));
    return t;
  }

  function line(x1, y1, x2, y2, color, sw = 3) {
    return new M.Line({
      start: V(x1, y1),
      end: V(x2, y2),
      color,
      strokeWidth: sw
    });
  }

  function panel(x, y, w, h, color, opacity = 0.88) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.18,
      color,
      strokeWidth: 2
    });

    r.setFill(CARD, opacity);
    r.moveTo(V(x, y));
    return r;
  }

  function dot(x, y, r, color, opacity = 1) {
    const d = new M.Circle({ radius: r, color });
    d.setFill(color, opacity);
    d.moveTo(V(x, y));
    return d;
  }

  function arrowHead(x, y, angle, color, size = 0.19) {
    return GROUP(
      line(
        x, y,
        x - size * Math.cos(angle - 0.48),
        y - size * Math.sin(angle - 0.48),
        color, 4
      ),

      line(
        x, y,
        x - size * Math.cos(angle + 0.48),
        y - size * Math.sin(angle + 0.48),
        color, 4
      )
    );
  }

  function arrow(x1, y1, x2, y2, color) {
    const a = Math.atan2(y2 - y1, x2 - x1);

    return GROUP(
      line(x1, y1, x2, y2, color, 3.5),
      arrowHead(x2, y2, a, color)
    );
  }

  function curvedArrow(a, b, c, d, color) {
    const pieces = [];
    let prev = a;

    for (let j = 1; j <= 40; j++) {
      const t = j / 40;
      const u = 1 - t;

      const q = [
        u*u*u*a[0] + 3*u*u*t*b[0] +
        3*u*t*t*c[0] + t*t*t*d[0],

        u*u*u*a[1] + 3*u*u*t*b[1] +
        3*u*t*t*c[1] + t*t*t*d[1]
      ];

      pieces.push(
        line(prev[0], prev[1], q[0], q[1], color, 3.2)
      );

      prev = q;
    }

    pieces.push(
      arrowHead(
        d[0], d[1],
        Math.atan2(d[1] - c[1], d[0] - c[0]),
        color
      )
    );

    return GROUP(...pieces);
  }

  function bike(x, y, k = 1, color = INK) {
    const parts = [];
    const p = (a, b) => [x + a*k, y + b*k];

    function seg(a, b, c, d) {
      const q = p(a, b);
      const r = p(c, d);
      parts.push(line(q[0], q[1], r[0], r[1], color, 2.7));
    }

    [-0.47, 0.47].forEach(dx => {
      const wheel = new M.Circle({
        radius: 0.27*k,
        color,
        strokeWidth: 2.7
      });

      wheel.setFill(CARD, 0);
      wheel.moveTo(V(x + dx*k, y));
      parts.push(wheel);
    });

    seg(-0.47, 0, -0.17, 0.37);
    seg(-0.17, 0.37, 0.04, 0);
    seg(0.04, 0, -0.47, 0);
    seg(-0.17, 0.37, 0.30, 0.37);
    seg(0.30, 0.37, 0.04, 0);
    seg(0.30, 0.37, 0.47, 0);
    seg(0.30, 0.37, 0.25, 0.55);
    seg(0.25, 0.55, 0.43, 0.55);
    seg(-0.17, 0.37, -0.22, 0.49);
    seg(-0.33, 0.49, -0.10, 0.49);

    return GROUP(...parts);
  }

  // Lamp icon: warm illuminated bulb, filament and screw base.
  function lamp(x, y, k = 1) {
    const bulb = new M.Circle({
      radius: 0.32*k,
      color: GOLD,
      strokeWidth: 3
    });

    bulb.setFill(GOLD, 0.14);
    bulb.moveTo(V(x, y + 0.19*k));

    const base = new M.RoundedRectangle({
      width: 0.33*k,
      height: 0.25*k,
      cornerRadius: 0.05*k,
      color: INK,
      strokeWidth: 2
    });

    base.setFill(CARD, 1);
    base.moveTo(V(x, y - 0.18*k));

    const parts = [
      bulb,

      line(
        x - 0.11*k, y - 0.10*k,
        x - 0.09*k, y + 0.17*k,
        GOLD, 2
      ),

      line(
        x + 0.11*k, y - 0.10*k,
        x + 0.09*k, y + 0.17*k,
        GOLD, 2
      ),

      line(
        x - 0.09*k, y + 0.17*k,
        x, y + 0.08*k,
        GOLD, 2
      ),

      line(
        x, y + 0.08*k,
        x + 0.09*k, y + 0.17*k,
        GOLD, 2
      ),

      base,

      line(
        x - 0.12*k, y - 0.16*k,
        x + 0.12*k, y - 0.16*k,
        MUTED, 2
      ),

      line(
        x - 0.12*k, y - 0.23*k,
        x + 0.12*k, y - 0.23*k,
        MUTED, 2
      )
    ];

    for (let j = 0; j < 5; j++) {
      const a = Math.PI * (0.13 + j * 0.185);

      parts.push(
        line(
          x + 0.43*k*Math.cos(a),
          y + 0.19*k + 0.43*k*Math.sin(a),
          x + 0.55*k*Math.cos(a),
          y + 0.19*k + 0.55*k*Math.sin(a),
          GOLD, 2
        )
      );
    }

    return GROUP(...parts);
  }

  function stand(x, y, w, isLamp = false) {
    return GROUP(
      panel(x, y, w, 1.46, BLUE),

      isLamp
        ? lamp(x, y + 0.14, 0.90)
        : bike(x, y + 0.07, 0.92),

      line(
        x - 0.65, y - 0.32,
        x + 0.65, y - 0.32,
        MUTED, 2
      ),

      text(
        isLamp ? 'Testing bench' : 'Inspection',
        P ? 18 : 21,
        INK,
        x, y - 0.52,
        w - 0.15
      )
    );
  }

  function state(label, x, y, color, w) {
    return GROUP(
      panel(x, y, w, 0.70, color),
      text(label, P ? 19 : 23, color, x, y, w - 0.22)
    );
  }

  function fraction(n, d, color = INK, size = 31) {
    const numerator = text(String(n), size, color, 0, 0.29);
    const denominator = text(String(d), size, color, 0, -0.29);

    const w = Math.max(
      numerator.getWidth(),
      denominator.getWidth()
    ) + 0.16;

    return GROUP(
      numerator,
      line(-w/2, 0, w/2, 0, color, 2.3),
      denominator
    );
  }

  function sym(s, color = INK, size = 43) {
    return text(s, size, color);
  }

  function equation(items, y = 0, maxW = P ? 6.65 : 11.7) {
    const gap = P ? 0.12 : 0.19;
    const widths = items.map(o => o.getWidth());

    const total = widths.reduce((a, b) => a + b, 0)
      + gap * (items.length - 1);

    let cursor = -total / 2;

    items.forEach((o, i) => {
      o.moveTo(V(cursor + widths[i] / 2, 0));
      cursor += widths[i] + gap;
    });

    const g = GROUP(...items);

    if (g.getWidth() > maxW) {
      g.scale(maxW / g.getWidth());
    }

    g.moveTo(V(0, y));
    return g;
  }

  function mathScene(heading, items, note = '', accent = BLUE) {
    const w = P ? 6.85 : 11.9;
    const h = P ? 3.5 : 3.1;

    const parts = [
      panel(0, 0, w, h, accent, 0.76),

      text(
        heading, P ? 25 : 29,
        accent, 0, h/2 - 0.47,
        w - 0.65
      ),

      equation(items, 0.02, w - 0.75)
    ];

    if (note) {
      parts.push(
        text(
          note, P ? 20 : 23,
          MUTED, 0, -h/2 + 0.43,
          w - 0.6
        )
      );
    }

    return GROUP(...parts);
  }

  // A reusable inspection diagram with the return path on the left.
  function diagram(isLamp = false) {
    const bx = P ? -0.42 : -0.92;
    const by = P ? 0.20 : -0.05;
    const rx = P ? 2.30 : 3.72;
    const ey = P ? 1.65 : 1.04;

    const sw = P ? 1.83 : 2.28;
    const ew = P ? 1.82 : 2.30;

    const le = bx - sw/2;
    const reach = P ? 2.12 : 3.0;

    const central = stand(bx, by, sw, isLamp);

    const pass = GROUP(
      arrow(
        bx + sw/2, by + 0.32,
        rx - ew/2, by + ey,
        GREEN
      ),

      state(
        isLamp ? 'Accepted' : 'Cleared',
        rx, by + ey, GREEN, ew
      ),

      text(
        isLamp ? '¼' : '½',
        31, GREEN,
        (bx + rx)/2,
        by + ey/2 + 0.42
      )
    );

    const reject = GROUP(
      arrow(
        bx + sw/2, by - 0.32,
        rx - ew/2, by - ey,
        RED
      ),

      state(
        isLamp ? 'Rejected' : 'Scrapped',
        rx, by - ey, RED, ew
      ),

      text(
        '¼', 30, RED,
        (bx + rx)/2,
        by - ey/2 - 0.42
      )
    );

    const loop = GROUP(
      curvedArrow(
        [le, by + 0.40],
        [le - reach, by + 1.45],
        [le - reach, by - 1.45],
        [le, by - 0.40],
        BLUE
      ),

      text(
        isLamp ? '½' : '¼',
        35, BLUE,
        le - reach*0.65,
        by + 0.08
      ),

      text(
        'Retest', P ? 18 : 22,
        BLUE,
        le - reach*0.65,
        by - 0.34
      )
    );

    return {
      central,
      pass,
      reject,
      loop,
      bx,
      by,
      rx,
      ey
    };
  }

  // ------------------------------------------------------------
  // 0: Every bike uses its first inspection.
  // ------------------------------------------------------------

  const D = diagram(false);

  const counterY = P ? 3.45 : 1.90;
  const counterX = D.bx;

  const counterBox = panel(
    counterX, counterY,
    P ? 3.3 : 3.75,
    1.15,
    GOLD
  );

  const counterLabel = text(
    'INSPECTIONS USED',
    P ? 18 : 21,
    MUTED,
    counterX - 0.27,
    counterY + 0.23,
    P ? 2.43 : 2.9
  );

  const counterValue = text(
    '1', 50, GOLD,
    counterX + (P ? 1.14 : 1.28),
    counterY - 0.01
  );

  const counter = GROUP(
    counterBox,
    counterLabel,
    counterValue
  );

  const sharedFirst = text(
    'Every bike gets its first inspection.',
    P ? 24 : 26,
    GOLD,
    0, P ? -2.65 : -2.10
  );

  await until(S(0));
  await enter(D.central, counter);
  await enter(D.pass, D.reject, D.loop);
  await enter(sharedFirst);

  await at(0, 0.70);
  await play(new M.Indicate(counterValue, { color: GOLD }));

  // ------------------------------------------------------------
  // 1: Define t as the average number of inspections until exit.
  // ------------------------------------------------------------

  const definition = text(
    't = average inspections until exit',
    P ? 27 : 31,
    INK,
    0, P ? -2.65 : -2.10
  );

  await until(S(1));
  await leave(sharedFirst);
  await enter(definition);

  // ------------------------------------------------------------
  // 2: Only the return branch adds further inspections.
  // ------------------------------------------------------------

  const extra = pill(
    't more inspections',
    BLUE,
    P ? 19 : 23
  );

  extra.moveTo(V(
    P ? -2.15 : -3.85,
    P ? 1.85 : 1.23
  ));

  const weightedReturn = equation([
    fraction(1, 4, BLUE, 27),
    sym('×', MUTED, 33),
    sym('t', BLUE, 38)
  ], P ? -2.65 : -2.10, 3.6);

  await until(S(2));
  await leave(definition);
  await enter(extra);

  await at(2, 0.35);
  await play(new M.Indicate(D.loop, { color: BLUE }));

  await at(2, 0.65);
  await enter(weightedReturn);

  // ------------------------------------------------------------
  // 3–4: Practice prompt and non-numeric countdown ring.
  // ------------------------------------------------------------

  const promptY = P ? 0.85 : 0.48;

  const prompt = GROUP(
    text(
      'Your turn',
      P ? 36 : 41,
      GOLD,
      0, promptY + 1.12
    ),

    equation([
      sym('t', BLUE, 55),
      sym('=', INK, 50),
      sym('1', GOLD, 55),
      sym('+', MUTED, 45),
      sym('?', BLUE, 55)
    ], promptY, P ? 6.0 : 8.0),

    text(
      'Add the average contribution from returning.',
      P ? 22 : 25,
      MUTED,
      0, promptY - 0.91,
      P ? 6.4 : 10.6
    )
  );

  await until(S(3));
  await replace(prompt);

  function ringPiece(cx, cy, radius, index, count, color) {
    const gap = 0.035;

    const start =
      Math.PI/2 - index*2*Math.PI/count - gap;

    const end =
      Math.PI/2 - (index + 1)*2*Math.PI/count + gap;

    const pieces = [];

    for (let j = 0; j < 7; j++) {
      const a = start + (end - start)*j/7;
      const b = start + (end - start)*(j + 1)/7;

      pieces.push(
        line(
          cx + radius*Math.cos(a),
          cy + radius*Math.sin(a),
          cx + radius*Math.cos(b),
          cy + radius*Math.sin(b),
          color, 5
        )
      );
    }

    return GROUP(...pieces);
  }

  const ringX = 0;
  const ringY = P ? -1.82 : -1.65;
  const radius = P ? 0.56 : 0.46;
  const pieces = 12;

  const ringTrack = new M.Circle({
    radius,
    color: MUTED,
    strokeWidth: 2
  });

  ringTrack.setFill(CARD, 0);
  ringTrack.moveTo(V(ringX, ringY));

  const ringCore = text(
    '✎',
    P ? 24 : 21,
    GOLD,
    ringX, ringY
  );

  const ringSegments = Array.from(
    { length: pieces },
    (_, i) => ringPiece(
      ringX, ringY, radius, i, pieces, GOLD
    )
  );

  await until(S(4));
  await enter(ringTrack, ringCore, ...ringSegments);

  // Drain the ring in pairs of segments throughout the practice pause.
  for (let j = 0; j < 6; j++) {
    await at(4, (j + 1) / 7);

    await leave(
      ringSegments[2*j],
      ringSegments[2*j + 1]
    );
  }

  // ------------------------------------------------------------
  // 5: Reveal the equation and subtract t/4.
  // ------------------------------------------------------------

  await until(S(5));

  await replace(
    mathScene(
      'Every bike starts with one inspection',
      [
        sym('t', BLUE),
        sym('='),
        sym('1', GOLD),
        sym('+', MUTED),
        fraction(1, 4, BLUE),
        sym('×', MUTED),
        sym('t', BLUE)
      ],
      'First inspection + extra inspections'
    )
  );

  await at(5, 0.36);

  await replace(
    mathScene(
      'The first-step equation',
      [
        sym('t', BLUE),
        sym('='),
        sym('1', GOLD),
        sym('+', MUTED),
        fraction('t', 4, BLUE)
      ]
    )
  );

  await at(5, 0.72);

  await replace(
    mathScene(
      'Subtract t/4 from both sides',
      [
        sym('t', BLUE),
        sym('−', MUTED),
        fraction('t', 4, BLUE),
        sym('='),
        sym('1', GOLD)
      ]
    )
  );

  // ------------------------------------------------------------
  // 6: Collect the quarters and multiply by 4/3.
  // ------------------------------------------------------------

  await until(S(6));

  await replace(
    mathScene(
      'Collect the quarters',
      [
        fraction('4t', 4, BLUE),
        sym('−', MUTED),
        fraction('t', 4, BLUE),
        sym('='),
        fraction('3t', 4, BLUE)
      ],
      'Four quarters minus one quarter'
    )
  );

  await at(6, 0.38);

  await replace(
    mathScene(
      'Simplify',
      [
        fraction('3t', 4, BLUE),
        sym('='),
        sym('1', GOLD)
      ]
    )
  );

  await at(6, 0.70);

  await replace(
    mathScene(
      'Multiply both sides by 4/3',
      [
        fraction('3t', 4, BLUE),
        sym('×', MUTED),
        fraction(4, 3, GOLD),
        sym('='),
        sym('1', INK),
        sym('×', MUTED),
        fraction(4, 3, GOLD)
      ],
      '',
      GOLD
    )
  );

  // ------------------------------------------------------------
  // 7: Reveal four thirds inspections on average.
  // ------------------------------------------------------------

  await until(S(7));

  await replace(
    mathScene(
      'The left side becomes t',
      [
        fraction(12, 12, GOLD),
        sym('×', MUTED),
        sym('t', BLUE),
        sym('='),
        sym('t', BLUE)
      ],
      'Twelve twelfths = one',
      GOLD
    )
  );

  await at(7, 0.40);

  await replace(
    mathScene(
      'Simplify the right side',
      [
        sym('1', INK),
        sym('×', MUTED),
        fraction(4, 3, GOLD),
        sym('='),
        fraction(4, 3, GOLD)
      ],
      '',
      GOLD
    )
  );

  await at(7, 0.73);

  const answer = mathScene(
    'Average inspections per bike',
    [
      sym('t', BLUE, 55),
      sym('=', INK, 52),
      fraction(4, 3, GOLD, 48)
    ],
    'Inspections per bike, on average',
    GOLD
  );

  await replace(answer);

  // ------------------------------------------------------------
  // 8: Whole inspections for individual bikes; fractional average.
  // ------------------------------------------------------------

  function checkMark(x, y) {
    return GROUP(
      dot(x, y, 0.19, GREEN, 0.13),

      line(
        x - 0.10, y,
        x - 0.025, y - 0.075,
        GREEN, 3.2
      ),

      line(
        x - 0.025, y - 0.075,
        x + 0.12, y + 0.105,
        GREEN, 3.2
      )
    );
  }

  function inspectionBlock(x, y, color) {
    const box = new M.RoundedRectangle({
      width: 0.62,
      height: 0.43,
      cornerRadius: 0.08,
      color,
      strokeWidth: 2
    });

    box.setFill(color, 0.35);
    box.moveTo(V(x, y));
    return box;
  }

  const exampleTop = P ? 2.70 : 1.97;
  const exampleY = P ? 1.10 : 0.64;
  const cardW = P ? 1.85 : 2.70;
  const spacing = P ? 2.10 : 3.10;

  const exampleTitle = text(
    'An illustrative group of bikes',
    P ? 26 : 31,
    INK,
    0, exampleTop
  );

  const bikeCards = [];

  [1, 1, 2].forEach((count, i) => {
    const x = (i - 1)*spacing;

    const parts = [
      panel(
        x, exampleY,
        cardW, P ? 2.40 : 1.90,
        MUTED, 0.67
      ),

      bike(
        x, exampleY + 0.30,
        P ? 0.83 : 1.03,
        INK
      ),

      checkMark(
        x + cardW/2 - 0.28,
        exampleY + (P ? 0.90 : 0.69)
      )
    ];

    for (let j = 0; j < count; j++) {
      parts.push(
        inspectionBlock(
          x + (j - (count - 1)/2)*0.72,
          exampleY - 0.55,
          j === 0 ? GOLD : BLUE
        )
      );
    }

    bikeCards.push(GROUP(...parts));
  });

  const blockKey = GROUP(
    inspectionBlock(
      P ? -1.85 : -2.1,
      P ? -0.70 : -0.69,
      GOLD
    ),

    text(
      '= one whole inspection',
      P ? 21 : 24,
      MUTED,
      P ? 0.60 : 0.45,
      P ? -0.70 : -0.69,
      P ? 4.10 : 4.6
    )
  );

  const average = equation([
    sym('Average', INK, P ? 32 : 36),
    sym('=', MUTED, 35),
    fraction(4, 3, GOLD, 39)
  ], P ? -2.12 : -1.80, P ? 6.3 : 8.5);

  await until(S(8));
  await replace(exampleTitle);

  bikeCards.forEach(o => active.add(o));

  await play(
    new M.LaggedStart(
      bikeCards.map(o => new M.FadeIn(o)),
      { lagRatio: 0.18, runTime: 1.30 }
    )
  );

  await enter(blockKey);

  await at(8, 0.60);
  await enter(average);

  // ------------------------------------------------------------
  // 9: Transfer the method to the lamp-testing workshop.
  // ------------------------------------------------------------

  const lamps = diagram(true);

  const lampHeading = text(
    'Returned lamps',
    P ? 34 : 37,
    GOLD,
    0, P ? 3.35 : 2.15
  );

  const lampNote = text(
    'The same chances apply on every repeat.',
    P ? 23 : 27,
    MUTED,
    0, P ? -2.75 : -2.12
  );

  await until(S(9));
  await replace(lampHeading, lamps.central);

  await at(9, 0.22);
  await enter(lamps.pass);

  await at(9, 0.43);
  await enter(lamps.reject);

  await at(9, 0.62);
  await enter(lamps.loop);

  await at(9, 0.82);
  await enter(lampNote);

  // ------------------------------------------------------------
  // 10: Lamp eventual acceptance and expected test count.
  //
  // Sentence 10 contains both derivations. Fractional timing
  // follows their order and approximate spoken lengths.
  // ------------------------------------------------------------

  function lampMath(heading, items, note = '', color = GREEN) {
    return mathScene(
      heading,
      items,
      note,
      color
    );
  }

  await until(S(10));

  await replace(
    lampMath(
      'Lamp eventual acceptance',
      [
        sym('a', GREEN),
        sym('='),
        fraction(1, 4, GREEN),
        sym('+', MUTED),
        fraction('a', 2, BLUE)
      ],
      'Immediate acceptance + later acceptance'
    )
  );

  await at(10, 0.20);

  await replace(
    lampMath(
      'Subtract a/2 from both sides',
      [
        sym('a', GREEN),
        sym('−', MUTED),
        fraction('a', 2, BLUE),
        sym('='),
        fraction(1, 4, GREEN)
      ]
    )
  );

  await at(10, 0.28);

  await replace(
    lampMath(
      'Collect the acceptance terms',
      [
        fraction('a', 2, GREEN),
        sym('='),
        fraction(1, 4, INK)
      ]
    )
  );

  await at(10, 0.34);

  await replace(
    lampMath(
      'Double both sides',
      [
        sym('2', GOLD),
        sym('×', MUTED),
        fraction('a', 2, GREEN),
        sym('='),
        sym('2', GOLD),
        sym('×', MUTED),
        fraction(1, 4, INK)
      ],
      '',
      GOLD
    )
  );

  await at(10, 0.40);

  await replace(
    lampMath(
      'Eventual acceptance',
      [
        sym('a', GREEN),
        sym('='),
        fraction(2, 4, GREEN),
        sym('='),
        fraction(1, 2, GREEN, 38)
      ],
      'Half the lamps eventually get accepted'
    )
  );

  await at(10, 0.55);

  await replace(
    lampMath(
      'Average number of lamp tests',
      [
        sym('t', BLUE),
        sym('='),
        sym('1', GOLD),
        sym('+', MUTED),
        fraction('t', 2, BLUE)
      ],
      'First test + further tests',
      BLUE
    )
  );

  await at(10, 0.68);

  await replace(
    lampMath(
      'Subtract t/2 from both sides',
      [
        sym('t', BLUE),
        sym('−', MUTED),
        fraction('t', 2, BLUE),
        sym('='),
        sym('1', GOLD)
      ],
      '',
      BLUE
    )
  );

  await at(10, 0.77);

  await replace(
    lampMath(
      'Simplify',
      [
        fraction('t', 2, BLUE),
        sym('='),
        sym('1', GOLD)
      ],
      '',
      BLUE
    )
  );

  await at(10, 0.86);

  await replace(
    lampMath(
      'Double both sides',
      [
        sym('2', GOLD),
        sym('×', MUTED),
        fraction('t', 2, BLUE),
        sym('='),
        sym('2', GOLD),
        sym('×', MUTED),
        sym('1', INK)
      ],
      '',
      GOLD
    )
  );

  await at(10, 0.94);

  await replace(
    lampMath(
      'Average number of lamp tests',
      [
        sym('t', BLUE, 54),
        sym('=', INK, 52),
        sym('2', GOLD, 62)
      ],
      'Tests per lamp, on average',
      GOLD
    )
  );

  // ------------------------------------------------------------
  // 11: Recap the method and illustrate the application's controls.
  //
  // The actual application UI was not supplied. The closing
  // visual is a schematic, not a reproduction of its interface.
  // ------------------------------------------------------------

  function methodCard(x, y, w, h, heading, items, color, note) {
    const eq = equation(items, 0, w - 0.70);
    eq.moveTo(V(x, y));

    return GROUP(
      panel(x, y, w, h, color, 0.80),

      text(
        heading,
        P ? 23 : 27,
        color,
        x, y + h/2 - 0.46,
        w - 0.40
      ),

      eq,

      text(
        note,
        P ? 18 : 21,
        MUTED,
        x, y - h/2 + 0.42,
        w - 0.45
      )
    );
  }

  const recapHeading = text(
    'Split the problem at the first inspection',
    P ? 28 : 34,
    INK,
    0, P ? 3.45 : 2.30
  );

  const pRecap = methodCard(
    P ? 0 : -3.0,
    P ? 1.50 : 0.15,
    P ? 6.4 : 5.55,
    P ? 2.8 : 3.20,
    'Eventual clearance',
    [
      sym('p', GREEN),
      sym('='),
      fraction(1, 2, GREEN),
      sym('+', MUTED),
      fraction('p', 4, BLUE)
    ],
    GREEN,
    'Count every route to clearance'
  );

  const tRecap = methodCard(
    P ? 0 : 3.0,
    P ? -1.65 : 0.15,
    P ? 6.4 : 5.55,
    P ? 2.8 : 3.20,
    'Average inspections',
    [
      sym('t', BLUE),
      sym('='),
      sym('1', GOLD),
      sym('+', MUTED),
      fraction('t', 4, BLUE)
    ],
    BLUE,
    'Include the first inspection'
  );

  await until(S(11));
  await replace(recapHeading, pRecap);

  await at(11, 0.14);
  await enter(tRecap);

  // Schematic application demonstration.
  const appW = P ? 6.75 : 11.65;
  const appH = P ? 6.65 : 4.60;
  const appY = P ? 0.15 : 0;

  const appFrame = GROUP(
    panel(0, appY, appW, appH, MUTED, 0.88),

    text(
      'Explore the inspection process',
      P ? 27 : 32,
      INK,
      0, appY + appH/2 - 0.40,
      appW - 0.65
    )
  );

  const ctlX = P ? 0 : -3.05;
  const ctlY = P ? 1.85 : 0.76;
  const trackW = P ? 4.55 : 3.75;

  const sliderLeft = ctlX - trackW/2;
  const sliderRight = ctlX + trackW/2;
  const knobX = sliderLeft + trackW/4;

  const retestControl = GROUP(
    text(
      'Retest chance',
      P ? 24 : 26,
      BLUE,
      ctlX, ctlY + 0.59
    ),

    line(
      sliderLeft, ctlY,
      sliderRight, ctlY,
      MUTED, 6
    ),

    line(
      sliderLeft, ctlY,
      knobX, ctlY,
      BLUE, 6
    ),

    dot(knobX, ctlY, 0.22, BLUE, 0.15),
    dot(knobX, ctlY, 0.12, BLUE),

    text(
      '¼', 33, BLUE,
      ctlX, ctlY - 0.43
    )
  );

  const buttonY = P ? 0.45 : -0.56;

  const advanceButton = GROUP(
    panel(
      ctlX, buttonY,
      P ? 4.70 : 4.10,
      0.72,
      BLUE, 0.95
    ),

    text(
      'Advance round  →',
      P ? 23 : 25,
      BLUE,
      ctlX, buttonY
    )
  );

  const dataX = P ? 0 : 2.95;
  const dataY = P ? -1.00 : 0.72;
  const barW = P ? 5.15 : 4.80;
  const barLeft = dataX - barW/2;

  function shareBar(round, share, label) {
    const track = new M.RoundedRectangle({
      width: barW,
      height: 0.35,
      cornerRadius: 0.10,
      color: MUTED,
      strokeWidth: 2
    });

    track.setFill(CARD, 0.95);
    track.moveTo(V(dataX, dataY - 0.30));

    const fillWidth = barW*share;

    const fill = new M.Rectangle({
      width: fillWidth,
      height: 0.25,
      color: BLUE,
      strokeWidth: 0
    });

    fill.setFill(BLUE, 0.90);
    fill.moveTo(V(
      barLeft + fillWidth/2,
      dataY - 0.30
    ));

    return GROUP(
      text(
        'After round ' + round,
        P ? 24 : 29,
        INK,
        dataX, dataY + 0.66
      ),

      text(
        'Still in inspection',
        P ? 19 : 22,
        MUTED,
        dataX, dataY + 0.24
      ),

      track,
      fill,

      text(
        label,
        P ? 33 : 38,
        BLUE,
        dataX, dataY - 0.82
      )
    );
  }

  const roundOne = shareBar(1, 1/4, '¼');
  const roundTwo = shareBar(2, 1/16, '1/16');

  const resultsY = P ? -2.56 : -1.72;

  const results = GROUP(
    text(
      'First-step answers',
      P ? 20 : 22,
      MUTED,
      0, resultsY + 0.44
    ),

    text(
      'p = ⅔',
      P ? 30 : 34,
      GREEN,
      P ? -1.58 : -2.20,
      resultsY
    ),

    text(
      't = 4/3',
      P ? 30 : 34,
      GOLD,
      P ? 1.58 : 2.20,
      resultsY
    )
  );

  await at(11, 0.32);

  await replace(appFrame);
  await enter(retestControl, advanceButton, roundOne);

  await at(11, 0.47);
  await play(
    new M.Indicate(retestControl, { color: BLUE })
  );

  await at(11, 0.60);
  await play(
    new M.Indicate(advanceButton, { color: BLUE })
  );

  // Smoothly shrink the remaining share while updating the round.
  await play(
    new M.Transform(
      roundOne,
      roundTwo,
      { runTime: 0.9 }
    )
  );

  await at(11, 0.72);
  await enter(results);

  // Final invitation.
  const closing = GROUP(
    bike(0, P ? 1.15 : 0.86, P ? 2.0 : 2.15, INK),

    text(
      'Try it yourself',
      P ? 38 : 43,
      BLUE,
      0, P ? -0.28 : -0.40
    ),

    text(
      'Open the application',
      P ? 26 : 29,
      INK,
      0, P ? -0.98 : -1.05
    ),

    text(
      'Link in the description',
      P ? 21 : 24,
      MUTED,
      0, P ? -1.55 : -1.63
    )
  );

  await at(11, 0.87);
  await replace(closing);

  // Fade every remaining object out before the lesson ends.
  await until(Math.max(S(11), E(11) - 0.85));
  await clear();
}
