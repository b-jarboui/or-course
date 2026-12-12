// STEP 03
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
  // Keep all geometry within the title and caption safe area.

  const active = new Set();

  async function enter(...objects) {
    objects.forEach(o => active.add(o));
    if (objects.length) {
      await play(...objects.map(o =>
        new M.FadeIn(o, { runTime: 0.65 })
      ));
    }
  }

  async function leave(...objects) {
    const visible = objects.filter(o => active.has(o));
    if (visible.length) {
      await play(...visible.map(o =>
        new M.FadeOut(o, { runTime: 0.40 })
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

  function dot(x, y, r, color) {
    const d = new M.Circle({ radius: r, color });
    d.setFill(color, 1);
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

  // Smooth cubic return path constructed from short connected segments.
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

    const angle = Math.atan2(d[1] - c[1], d[0] - c[0]);

    pieces.push(
      arrowHead(d[0], d[1], angle, color)
    );

    return GROUP(...pieces);
  }

  // Clean line-art bicycle.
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

  function stand(x, y, w = 1.95, label = 'Inspection') {
    const h = 1.36;

    return GROUP(
      panel(x, y, w, h, BLUE),
      bike(x, y + 0.07, 0.90, INK),
      line(x - 0.63, y - 0.27, x + 0.63, y - 0.27, MUTED, 2),
      text(label, P ? 17 : 20, INK, x, y - 0.46, w - 0.16)
    );
  }

  function state(label, x, y, color, w = 1.8) {
    return GROUP(
      panel(x, y, w, 0.67, color),
      text(label, P ? 19 : 23, color, x, y, w - 0.22)
    );
  }

  function badge(label, x, y, color, size = 23) {
    const t = pill(label, color, size);
    t.moveTo(V(x, y));
    return t;
  }

  // Stacked mathematical fractions.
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

  function mathScene(heading, items, note = '', accent = GREEN) {
    const w = P ? 6.85 : 11.9;
    const h = P ? 3.5 : 3.1;

    const parts = [
      panel(0, 0, w, h, accent, 0.76),

      text(
        heading,
        P ? 25 : 29,
        accent,
        0, h/2 - 0.47,
        w - 0.65
      ),

      equation(items, 0.02, w - 0.75)
    ];

    if (note) {
      parts.push(
        text(
          note,
          P ? 20 : 23,
          MUTED,
          0, -h/2 + 0.43,
          w - 0.6
        )
      );
    }

    return GROUP(...parts);
  }

  // ------------------------------------------------------------
  // 0–2: Immediate clearance and clearance on the second round.
  // ------------------------------------------------------------

  const X0 = P ? -2.48 : -4.30;
  const X1 = 0;
  const X2 = P ? 2.48 : 4.30;

  const Y0 = -0.05;
  const YPASS = P ? 1.95 : 1.48;

  const SW = P ? 1.72 : 2.15;
  const CW = P ? 1.66 : 2.00;

  const root = stand(X0, Y0, SW);

  const pass1 = state(
    'Cleared', X1, YPASS, GREEN, CW
  );

  const firstPath = GROUP(
    arrow(
      X0 + SW/2,
      Y0 + 0.34,
      X1 - CW/2,
      YPASS - 0.08,
      GREEN
    ),

    text(
      '½', P ? 28 : 32, GREEN,
      (X0 + X1)/2 - 0.04,
      (Y0 + YPASS)/2 + 0.37
    ),

    pass1,

    text(
      'First inspection',
      P ? 19 : 23,
      MUTED,
      X1, YPASS + 0.61,
      P ? 2.45 : 3.6
    )
  );

  await until(S(0));
  await enter(root);
  await enter(firstPath);

  const retest = state(
    'Retest', X1, Y0, BLUE, CW
  );

  const returnPath = GROUP(
    arrow(
      X0 + SW/2,
      Y0,
      X1 - CW/2,
      Y0,
      BLUE
    ),

    text(
      '¼', P ? 27 : 32, BLUE,
      (X0 + X1)/2,
      Y0 - 0.37
    ),

    retest
  );

  const pass2 = state(
    'Cleared', X2, YPASS, GREEN, CW
  );

  const secondPath = GROUP(
    arrow(
      X1 + CW/2 - 0.02,
      Y0 + 0.12,
      X2 - CW/2,
      YPASS - 0.08,
      GREEN
    ),

    text(
      '½', P ? 28 : 32, GREEN,
      (X1 + X2)/2 + 0.04,
      (Y0 + YPASS)/2 + 0.37
    ),

    pass2,

    text(
      'Second inspection',
      P ? 19 : 23,
      MUTED,
      X2, YPASS + 0.61,
      P ? 2.35 : 3.7
    )
  );

  await until(S(1));
  await play(new M.Indicate(pass1, { color: GREEN }));

  await at(1, 0.35);
  await enter(returnPath);

  await at(1, 0.70);
  await enter(secondPath);

  const calcY = P ? -2.25 : -1.85;

  const multiplication = equation([
    fraction(1, 4, BLUE),
    sym('×', MUTED),
    fraction(1, 2, GREEN),
    sym('=', MUTED),
    fraction(1, 8, GREEN)
  ], calcY, P ? 5.7 : 7.2);

  const calc = GROUP(
    panel(
      0, calcY,
      P ? 6.4 : 7.9,
      1.42,
      GREEN, 0.88
    ),
    multiplication
  );

  await until(S(2));
  await enter(calc);

  // ------------------------------------------------------------
  // 3–5: Fold the return branch back to the original state.
  // ------------------------------------------------------------

  const BX = P ? -0.45 : -0.90;
  const BY = 0.12;
  const RX = P ? 2.33 : 3.60;
  const EY = P ? 1.48 : 1.12;

  const foldedStand = stand(BX, BY, SW);

  const upperExit = GROUP(
    arrow(
      BX + SW/2, BY + 0.31,
      RX - CW/2, BY + EY,
      GREEN
    ),

    state('Cleared', RX, BY + EY, GREEN, CW),

    text(
      '½', 30, GREEN,
      (BX + RX)/2,
      BY + EY/2 + 0.42
    )
  );

  const lowerExit = GROUP(
    arrow(
      BX + SW/2, BY - 0.31,
      RX - CW/2, BY - EY,
      RED
    ),

    state('Scrapped', RX, BY - EY, RED, CW),

    text(
      '¼', 29, RED,
      (BX + RX)/2,
      BY - EY/2 - 0.42
    )
  );

  const leftEdge = BX - SW/2;
  const loopReach = P ? 2.1 : 2.95;

  const returnLoop = GROUP(
    curvedArrow(
      [leftEdge, BY + 0.40],
      [leftEdge - loopReach, BY + 1.37],
      [leftEdge - loopReach, BY - 1.37],
      [leftEdge, BY - 0.40],
      BLUE
    ),

    text(
      '¼', 34, BLUE,
      leftEdge - loopReach * 0.64,
      BY + 0.08
    ),

    text(
      'Retest', P ? 18 : 22, BLUE,
      leftEdge - loopReach * 0.64,
      BY - 0.34
    )
  );

  await until(S(3));
  await replace(foldedStand, returnLoop);
  await enter(upperExit);

  const pLabel = badge(
    'p', BX, BY + 1.13, GREEN, 29
  );

  const sameP = text(
    'Same stand. Same chance p.',
    P ? 25 : 29,
    GREEN,
    0, P ? -2.60 : -2.03
  );

  await until(S(4));
  await enter(pLabel, sameP);

  await at(4, 0.50);
  await play(new M.Indicate(returnLoop, { color: BLUE }));

  const immediate = badge(
    '½', RX, BY + EY + 0.63, GREEN, 25
  );

  const later = badge(
    '¼ × p',
    leftEdge - loopReach * 0.55,
    BY - 1.35,
    BLUE, P ? 22 : 25
  );

  const zero = text(
    '0 clearance',
    P ? 18 : 22,
    MUTED,
    RX, BY - EY - 0.61,
    P ? 2.2 : 3.6
  );

  await until(S(5));
  await leave(sameP);
  await enter(immediate);

  await at(5, 0.32);
  await enter(later);

  await at(5, 0.68);
  await enter(lowerExit, zero);

  // ------------------------------------------------------------
  // 6: First-step equation.
  // ------------------------------------------------------------

  await until(S(6));

  await replace(
    mathScene(
      'Eventual clearance',
      [
        sym('p', GREEN),
        sym('='),
        fraction(1, 2, GREEN),
        sym('+', MUTED),
        fraction('p', 4, BLUE)
      ],
      'Immediate pass + every later pass'
    )
  );

  // ------------------------------------------------------------
  // 7: Subtract p/4 from both sides.
  // ------------------------------------------------------------

  await until(S(7));

  await replace(
    mathScene(
      'Subtract p/4 from both sides',
      [
        sym('p', GREEN),
        sym('−', MUTED),
        fraction('p', 4, BLUE),
        sym('='),
        fraction(1, 2, GREEN)
      ],
      'Collect the p terms'
    )
  );

  await at(7, 0.45);

  await replace(
    mathScene(
      'Collect the quarters',
      [
        fraction('4p', 4, GREEN),
        sym('−', MUTED),
        fraction('p', 4, BLUE),
        sym('='),
        fraction('3p', 4, GREEN)
      ],
      'Four quarters minus one quarter'
    )
  );

  // ------------------------------------------------------------
  // 8: Multiply both sides by 4/3.
  // ------------------------------------------------------------

  await until(S(8));

  await replace(
    mathScene(
      'Simplify',
      [
        fraction('3p', 4, GREEN),
        sym('='),
        fraction(1, 2, INK)
      ]
    )
  );

  await at(8, 0.31);

  await replace(
    mathScene(
      'Multiply both sides by 4/3',
      [
        fraction('3p', 4, GREEN),
        sym('×', MUTED),
        fraction(4, 3, GOLD),
        sym('='),
        fraction(1, 2, INK),
        sym('×', MUTED),
        fraction(4, 3, GOLD)
      ],
      '',
      GOLD
    )
  );

  await at(8, 0.72);

  await replace(
    mathScene(
      'The left side becomes p',
      [
        fraction(12, 12, GOLD),
        sym('×', MUTED),
        sym('p', GREEN),
        sym('='),
        sym('p', GREEN)
      ],
      'Twelve twelfths = one',
      GOLD
    )
  );

  // ------------------------------------------------------------
  // 9: Simplify the right side and reveal the answer.
  // ------------------------------------------------------------

  await until(S(9));

  await replace(
    mathScene(
      'Simplify the right side',
      [
        fraction(1, 2, INK),
        sym('×', MUTED),
        fraction(4, 3, GOLD),
        sym('='),
        fraction(4, 6, GREEN)
      ]
    )
  );

  await at(9, 0.43);

  await replace(
    mathScene(
      'Divide both numbers by two',
      [
        fraction('4 ÷ 2', '6 ÷ 2', GREEN, 28),
        sym('='),
        fraction(2, 3, GREEN, 38)
      ]
    )
  );

  await at(9, 0.78);

  const answer = mathScene(
    'Eventual clearance chance',
    [
      sym('p', GREEN, 55),
      sym('=', INK, 52),
      fraction(2, 3, GREEN, 48)
    ],
    'Includes all later passes'
  );

  await replace(answer);

  // ------------------------------------------------------------
  // 10: Compare first-inspection and eventual clearance.
  // ------------------------------------------------------------

  function comparisonCard(x, y, w, h, heading, n, d, color, note) {
    const f = fraction(n, d, color, P ? 43 : 49);
    f.moveTo(V(x, y + 0.03));

    return GROUP(
      panel(x, y, w, h, color, 0.88),

      text(
        heading, P ? 24 : 26,
        color, x, y + h/2 - 0.47,
        w - 0.42
      ),

      f,

      text(
        note, P ? 18 : 21,
        MUTED, x, y - h/2 + 0.43,
        w - 0.45
      )
    );
  }

  const firstOnly = comparisonCard(
    P ? 0 : -3.05,
    P ? 1.70 : 0,
    P ? 6.35 : 5.45,
    P ? 2.75 : 3.55,
    'First inspection',
    1, 2, MUTED,
    'Pass immediately'
  );

  const allPasses = comparisonCard(
    P ? 0 : 3.05,
    P ? -1.60 : 0,
    P ? 6.35 : 5.45,
    P ? 2.75 : 3.55,
    'Eventual clearance',
    2, 3, GREEN,
    'Immediate and later passes'
  );

  await until(S(10));
  await replace(firstOnly, allPasses);

  await at(10, 0.20);
  await play(new M.Indicate(allPasses, { color: GREEN }));

  // ------------------------------------------------------------
  // 11: Reinforce the reusable first-step method.
  // ------------------------------------------------------------

  await until(S(11));

  await replace(
    mathScene(
      'The first-step method',
      [
        sym('p', GREEN),
        sym('='),
        fraction(1, 2, GREEN),
        sym('+', MUTED),
        fraction(1, 4, BLUE),
        sym('×', MUTED),
        sym('p', GREEN)
      ],
      'Returning means starting from the same state'
    )
  );

  await at(11, 0.68);

  const next = text(
    'Next: count the inspections',
    P ? 24 : 28,
    GOLD,
    0, P ? -2.60 : -2.18
  );

  await enter(next);

  // Leave an empty stage for Step 04.
  await until(Math.max(S(11), E(11) - 0.85));
  await clear();
}
