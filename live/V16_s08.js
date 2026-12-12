// STEP 08
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // V16 — Check and Practise
  // Sentence-synchronised teacher pass: 26 beats.
  // The closing application is a native vector mock-up.

  const X = C.cyan || '#39DDF5';
  const Y = C.pink || '#FF79BC';
  const U = '#649CFF';
  const V = '#FFAA69';
  const W = C.violet || '#AA91FF';
  const GOLD = C.amber || '#FFD16A';
  const GREEN = C.green || '#65E6A5';
  const RED = C.red || '#FF727F';
  const INK = C.ink || '#EEF5FF';
  const MUTED = C.muted || '#A4B5CB';
  const CARD = C.card || '#152236';

  const BW = P ? 6.85 : 12.0;
  const BH = P ? 9.30 : 5.10;
  const BC = -0.12;
  const H = P ? 3.95 : 2.03;
  const F = P ? -3.95 : -2.12;

  const POS = (x, y) => [x, y, 0];
  const active = new Map();

  // ------------------------------------------------------------
  // Drawing helpers
  // ------------------------------------------------------------

  function text(s, size, color, x, y,
                maxw = BW - 0.7, bold = true) {
    const t = T(s, size, color, bold);

    if (t.getWidth() > maxw) {
      t.scale(maxw / t.getWidth());
    }

    t.moveTo(POS(x, y));
    return t;
  }

  function box(x, y, width, height, color = MUTED,
               fill = CARD, opacity = 0.94,
               stroke = 1.5, radius = 0.18) {
    const r = new M.RoundedRectangle({
      width,
      height,
      cornerRadius: radius,
      color,
      strokeWidth: stroke
    });

    r.setFill(fill, opacity);
    r.moveTo(POS(x, y));

    return r;
  }

  function line(x1, y1, x2, y2, color = MUTED, width = 2) {
    return new M.Line({
      start: POS(x1, y1),
      end: POS(x2, y2),
      color,
      strokeWidth: width
    });
  }

  function dot(x, y, radius, color, opacity = 1) {
    const d = new M.Circle({
      radius,
      color,
      strokeWidth: 0
    });

    d.setFill(color, opacity);
    d.moveTo(POS(x, y));

    return d;
  }

  function eq(parts, x, y, size = 31,
              maxw = BW - 0.85) {
    const items = parts.map(p =>
      T(
        typeof p === 'string' ? p : p[0],
        size,
        typeof p === 'string' ? INK : p[1],
        true
      )
    );

    const gap = 0.065;

    const total =
      items.reduce((n, t) => n + t.getWidth(), 0)
      + gap * Math.max(0, items.length - 1);

    let left = x - total / 2;

    items.forEach(t => {
      const width = t.getWidth();

      t.moveTo(POS(left + width / 2, y));
      left += width + gap;
    });

    const g = new M.VGroup(...items);

    if (total > maxw) {
      g.scale(maxw / total);
      g.moveTo(POS(x, y));
    }

    return g;
  }

  function panel(title, accent = X) {
    return new M.VGroup(
      box(0, BC, BW, BH,
          accent, CARD, 0.96, 1.5, 0.22),

      line(
        -BW / 2 + 0.35, H - 0.38,
         BW / 2 - 0.35, H - 0.38,
         accent, 1.3
      ),

      text(title, P ? 25 : 25, accent, 0, H)
    );
  }

  function tag(label, color, x, y, width = 2.0) {
    return new M.VGroup(
      box(x, y, width, P ? 0.72 : 0.56,
          color, color, 0.09, 1.5),

      text(label, P ? 22 : 21, color,
           x, y, width - 0.22)
    );
  }

  function checkMark(x, y, color = GREEN, scale = 1) {
    return new M.VGroup(
      dot(x, y, 0.20 * scale, color, 0.14),

      line(
        x - 0.095 * scale, y,
        x - 0.025 * scale, y - 0.075 * scale,
        color, 3
      ),

      line(
        x - 0.025 * scale, y - 0.075 * scale,
        x + 0.115 * scale, y + 0.095 * scale,
        color, 3
      )
    );
  }

  function arrow(x1, y1, x2, y2, color = GOLD) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const head = 0.19;

    return new M.VGroup(
      line(x1, y1, x2, y2, color, 2.5),

      line(
        x2, y2,
        x2 - head * Math.cos(angle - Math.PI / 5),
        y2 - head * Math.sin(angle - Math.PI / 5),
        color, 2.5
      ),

      line(
        x2, y2,
        x2 - head * Math.cos(angle + Math.PI / 5),
        y2 - head * Math.sin(angle + Math.PI / 5),
        color, 2.5
      )
    );
  }

  // ------------------------------------------------------------
  // Animation helpers
  // Every animation is awaited. No concurrent play() calls.
  // ------------------------------------------------------------

  async function add(key, obj, duration = 0.48) {
    active.set(key, obj);

    await play(
      new M.FadeIn(obj, { runTime: duration })
    );

    return obj;
  }

  async function enter(entries, duration = 0.48) {
    entries.forEach(([key, obj]) => {
      active.set(key, obj);
    });

    if (entries.length) {
      await play(
        ...entries.map(([, obj]) =>
          new M.FadeIn(obj, { runTime: duration })
        )
      );
    }
  }

  async function remove(...keys) {
    const anims = [];

    for (const key of keys) {
      if (!active.has(key)) continue;

      anims.push(
        new M.FadeOut(active.get(key), {
          runTime: 0.25
        })
      );

      active.delete(key);
    }

    if (anims.length) {
      await play(...anims);
    }
  }

  async function replace(key, obj, duration = 0.38) {
    await remove(key);
    return add(key, obj, duration);
  }

  async function clear() {
    const objects = [...active.values()];
    active.clear();

    if (objects.length) {
      await play(
        ...objects.map(obj =>
          new M.FadeOut(obj, { runTime: 0.32 })
        )
      );
    }
  }

  async function pulse(keys, color = GOLD, duration = 0.80) {
    const objects = keys
      .map(key => active.get(key))
      .filter(Boolean);

    if (objects.length) {
      await play(
        ...objects.map(obj =>
          new M.Indicate(obj, {
            color,
            runTime: duration
          })
        )
      );
    }
  }

  // ------------------------------------------------------------
  // Product illustrations
  // ------------------------------------------------------------

  function poster(x, y, scale = 1) {
    const a = scale;
    const q = (dx, dy) => [x + dx * a, y + dy * a];

    return new M.VGroup(
      box(
        x + 0.07 * a, y - 0.08 * a,
        1.45 * a, 1.83 * a,
        X, '#111B2E', 0.45, 0
      ),

      box(
        x, y, 1.45 * a, 1.83 * a,
        X, '#F0F7FF', 1, 1.6, 0.045 * a
      ),

      box(
        ...q(0, 0.15),
        1.20 * a, 1.18 * a,
        '#253E76', '#253E76',
        1, 0, 0.045 * a
      ),

      dot(...q(0.26, 0.43), 0.24 * a, GOLD),

      box(
        ...q(-0.30, -0.06),
        0.49 * a, 0.49 * a,
        '#53D7E8', '#53D7E8',
        1, 0, 0.045 * a
      ),

      box(
        ...q(0.23, -0.15),
        0.50 * a, 0.34 * a,
        '#8B7DE8', '#8B7DE8',
        1, 0, 0.045 * a
      ),

      line(
        ...q(-0.46, -0.59),
        ...q(0.46, -0.59),
        '#47617F', 2
      ),

      line(
        ...q(-0.34, -0.71),
        ...q(0.34, -0.71),
        '#95A8C1', 1.5
      )
    );
  }

  function greetingCard(x, y, scale = 1) {
    const a = scale;
    const q = (dx, dy) => [x + dx * a, y + dy * a];

    return new M.VGroup(
      box(
        x + 0.065 * a, y - 0.075 * a,
        1.55 * a, 1.20 * a,
        Y, '#172035', 0.50, 0
      ),

      box(
        x, y, 1.55 * a, 1.20 * a,
        Y, '#FFF0E6', 1, 1.5, 0.07 * a
      ),

      box(
        ...q(0, 0),
        1.30 * a, 0.95 * a,
        '#F9B7CF', '#F9B7CF',
        0.65, 0, 0.07 * a
      ),

      dot(...q(-0.30, 0.12), 0.24 * a, '#EA719D'),
      dot(...q(0.02, 0.12), 0.24 * a, '#EA719D'),
      dot(...q(-0.14, -0.09), 0.24 * a, '#EA719D'),

      line(
        ...q(0.26, 0.18),
        ...q(0.51, 0.18),
        '#B9527C', 1.8
      ),

      line(
        ...q(0.26, 0.02),
        ...q(0.51, 0.02),
        '#B9527C', 1.8
      )
    );
  }

  function coin(x, y, radius = 0.22) {
    const outer = new M.Circle({
      radius,
      color: GOLD,
      strokeWidth: 2.2
    });

    outer.setFill('#C48B31', 1);
    outer.moveTo(POS(x, y));

    const inner = new M.Circle({
      radius: radius * 0.76,
      color: '#FFE5A1',
      strokeWidth: 1.2
    });

    inner.setFill(GOLD, 0.86);
    inner.moveTo(POS(x, y));

    return new M.VGroup(
      outer,
      inner,

      line(
        x, y - radius * 0.34,
        x, y + radius * 0.34,
        '#A46D21', 2
      )
    );
  }

  // ------------------------------------------------------------
  // 00: Weak duality — reconnect to the completed buyer receipt.
  // ------------------------------------------------------------

  await until(S(0));

  const receiptW = P ? 6.25 : 10.4;
  const receiptY = P
    ? [1.85, 0.40, -1.05]
    : [0.82, -0.08, -0.98];

  function completedReceiptLine(
    name, amount, price, value, color, y
  ) {
    return new M.VGroup(
      text(
        name, P ? 21 : 25, color,
        P ? -1.60 : -2.75,
        y,
        P ? 2.45 : 3.85
      ),

      eq([
        String(amount),
        '×',
        [String(price), color],
        '=',
        [String(value), GOLD]
      ],
        P ? 1.40 : 2.00,
        y,
        P ? 30 : 34,
        P ? 2.95 : 4.7
      ),

      line(
        -receiptW / 2 + 0.35,
        y - (P ? 0.52 : 0.36),
         receiptW / 2 - 0.35,
        y - (P ? 0.52 : 0.36),
        MUTED, 0.8
      )
    );
  }

  await enter([
    ['board', panel('RESOURCE PURCHASE', GOLD)],

    ['receiptValid', text(
      'Valid buyer offer',
      P ? 27 : 25,
      GREEN,
      0,
      P ? 2.92 : 1.40
    )],

    ['receiptA', completedReceiptLine(
      'Poster stock', 2, 2, 4, U, receiptY[0]
    )],

    ['receiptB', completedReceiptLine(
      'Card stock', 4, 0, 0, V, receiptY[1]
    )],

    ['receiptC', completedReceiptLine(
      'Printer slots', 3, 2, 6, W, receiptY[2]
    )],

    ['receiptTotal', new M.VGroup(
      box(
        0, P ? -2.48 : -1.92,
        receiptW - 0.30,
        P ? 1.10 : 0.72,
        GOLD, GOLD, 0.10, 2
      ),

      eq([
        ['4', U], '+',
        ['0', V], '+',
        ['6', W], '=',
        ['10 coins', GOLD]
      ],
        0, P ? -2.48 : -1.92,
        P ? 36 : 40,
        receiptW - 0.70
      )
    )]
  ]);

  const weakBeat =
    S(0) + (E(0) - S(0)) * 0.64;

  await until(weakBeat);

  if (P) {
    await add('upperBound', text(
      'Shop earnings ≤ 10 coins',
      30, GOLD, 0, -3.75,
      BW - 0.7
    ), 0.35);
  } else {
    await pulse(['receiptTotal'], GOLD, 0.70);
  }

  // ------------------------------------------------------------
  // 01: State the optimality test, without solving the plan yet.
  // ------------------------------------------------------------

  await until(S(1));

  await clear();

  await enter([
    ['board', panel('CAN THE SHOP REACH THE LIMIT?', GOLD)],

    ['conditional', new M.VGroup(
      text(
        'If an allowed plan earns',
        P ? 32 : 38,
        INK,
        0,
        P ? 2.05 : 0.98
      ),

      text(
        '10 coins',
        P ? 68 : 74,
        GOLD,
        0,
        P ? 0.55 : -0.02
      ),

      arrow(
        0, P ? -0.40 : -0.65,
        0, P ? -1.15 : -1.08,
        GOLD
      ),

      box(
        0, P ? -2.30 : -1.65,
        P ? 5.85 : 8.0,
        P ? 1.40 : 0.95,
        GREEN, GREEN, 0.07, 1.5
      ),

      text(
        'Both sides are at their best',
        P ? 27 : 34,
        GREEN,
        0,
        P ? -2.30 : -1.65,
        P ? 5.40 : 7.55
      )
    )]
  ]);

  // ------------------------------------------------------------
  // 02–06: Production counter and resource checks.
  // ------------------------------------------------------------

  const PRODUCT_Y = P ? 2.25 : 0.98;

  const POSTER_1 = P ? -2.05 : -3.15;
  const POSTER_2 = P ? -0.48 : -1.35;
  const CARD_X = P ? 1.95 : 2.65;

  const RY = P
    ? [0.02, -1.40, -2.82]
    : [-0.28, -1.08, -1.88];

  function resourceRow(
    name, capacity, used, color, y,
    comparison, productColors = []
  ) {
    const width = BW - 0.8;
    const height = P ? 1.12 : 0.70;

    const labelX = P ? -2.02 : -3.80;
    const slotsX = P ? -0.04 : -0.60;
    const pitch = P ? 0.39 : 0.62;
    const unitW = P ? 0.31 : 0.48;
    const unitH = P ? 0.45 : 0.36;

    const slots = Array.from(
      { length: capacity },
      (_, k) => {
        const ux =
          slotsX + (k - (capacity - 1) / 2) * pitch;

        const filled = k < used;
        const fillColor = productColors[k] || color;

        const b = box(
          ux, y, unitW, unitH,
          filled ? fillColor : color,
          filled ? fillColor : CARD,
          filled ? 0.86 : 0.20,
          filled ? 1.3 : 1.0,
          0.045
        );

        if (!filled) return b;

        return new M.VGroup(
          b,

          line(
            ux - unitW * 0.24,
            y + unitH * 0.20,
            ux + unitW * 0.24,
            y + unitH * 0.20,
            '#E2F3FF', 1
          )
        );
      }
    );

    const comparisonX = P ? 1.76 : 2.65;

    return new M.VGroup(
      box(
        0, y, width, height,
        color, color, 0.035, 1.1
      ),

      text(
        name, P ? 20 : 25, color,
        labelX, y,
        P ? 1.65 : 2.65
      ),

      ...slots,

      text(
        comparison, P ? 25 : 30, INK,
        comparisonX, y,
        P ? 1.75 : 3.70
      ),

      checkMark(
        width / 2 - 0.30,
        y, GREEN, 0.80
      )
    );
  }

  // 02: Show the actual products on the production counter.

  await until(S(2));

  await clear();

  const productScale = P ? 0.85 : 0.67;

  await enter([
    ['board', panel('THE SHOP’S PRODUCTION PLAN', X)],

    ['counter', new M.VGroup(
      box(
        0,
        PRODUCT_Y - (P ? 0.94 : 0.66),
        BW - 1.1,
        P ? 0.20 : 0.13,
        '#B58F70', '#B58F70',
        0.95, 0, 0.04
      ),

      text(
        '2 posters',
        P ? 25 : 24,
        X,
        P ? -1.25 : -4.75,
        PRODUCT_Y + (P ? 1.05 : 0),
        P ? 3.0 : 1.45
      ),

      text(
        '1 card',
        P ? 25 : 24,
        Y,
        P ? CARD_X : 4.35,
        PRODUCT_Y + (P ? 1.05 : 0),
        P ? 2.3 : 1.35
      )
    )]
  ]);

  const products = [
    poster(POSTER_1, PRODUCT_Y, productScale),
    poster(POSTER_2, PRODUCT_Y, productScale),
    greetingCard(CARD_X, PRODUCT_Y, P ? 1.0 : 0.88)
  ];

  products.forEach((obj, i) => {
    active.set('product' + i, obj);
  });

  await play(
    new M.LaggedStart(
      products.map(obj =>
        new M.FadeIn(obj, { runTime: 0.45 })
      ),
      {
        lagRatio: 0.20,
        runTime: 0.95
      }
    )
  );

  // 03: Both poster-stock units are used.

  await until(S(3));

  await add('posterStock', resourceRow(
    'Poster stock',
    2, 2, U,
    RY[0],
    '2 ≤ 2',
    [X, X]
  ));

  await pulse(['product0', 'product1'], X, 0.70);

  // 04: One of four card-stock units is used.

  await until(S(4));

  await add('cardStock', resourceRow(
    'Card stock',
    4, 1, V,
    RY[1],
    '1 ≤ 4',
    [Y]
  ));

  await pulse(['product2'], Y, 0.70);

  // 05: All three printer slots are used.

  await until(S(5));

  await add('printerSlots', resourceRow(
    'Printer slots',
    3, 3, W,
    RY[2],
    '2 + 1 = 3 ≤ 3',
    [X, X, Y]
  ));

  await pulse(['printerSlots'], W, 0.70);

  // 06: All three limits are satisfied.

  await until(S(6));

  await play(
    new M.LaggedStart([
      new M.Indicate(active.get('posterStock'), {
        color: GREEN
      }),

      new M.Indicate(active.get('cardStock'), {
        color: GREEN
      }),

      new M.Indicate(active.get('printerSlots'), {
        color: GREEN
      })
    ], {
      lagRatio: 0.20,
      runTime: 1.25
    })
  );

  if (P) {
    await add('feasible', tag(
      'All limits satisfied',
      GREEN, 0, F, 5.7
    ));
  }

  // ------------------------------------------------------------
  // 07: Set the exercise.
  // Keep the production counter visible.
  // No earnings calculation or answer yet.
  // ------------------------------------------------------------

  await until(S(7));

  await remove(
    'posterStock',
    'cardStock',
    'printerSlots',
    'feasible'
  );

  const PRICE_Y = P ? 0.42 : -0.28;

  await enter([
    ['posterPrice', tag(
      '4 coins per poster',
      X,
      P ? -1.48 : -2.85,
      PRICE_Y,
      P ? 2.85 : 4.5
    )],

    ['cardPrice', tag(
      '2 coins per card',
      Y,
      P ? 1.48 : 2.85,
      PRICE_Y,
      P ? 2.85 : 4.5
    )],

    ['exerciseQuestion', new M.VGroup(
      text(
        'How much does this plan earn?',
        P ? 29 : 33,
        INK,
        0,
        P ? -1.40 : -1.08,
        BW - 0.85
      ),

      eq([
        ['4x', X], '+', ['2y', Y]
      ],
        0,
        P ? -2.65 : -1.92,
        P ? 49 : 49
      )
    )]
  ]);

  // ------------------------------------------------------------
  // 08: YOUR TURN — seven seconds of silent calculation.
  // Fourteen dots disappear over the full sentence interval.
  // The production counter and products remain visible.
  // ------------------------------------------------------------

  await until(S(8));

  await remove(
    'posterPrice',
    'cardPrice',
    'exerciseQuestion'
  );

  const turnY = P ? -1.75 : -1.04;
  const turnW = BW - 0.9;
  const turnH = P ? 4.30 : 2.36;

  const ringX = P ? 0 : 4.30;
  const ringY = P ? -3.15 : -1.10;
  const ringR = P ? 0.48 : 0.72;

  const questionX = P ? 0 : -0.65;
  const N = 14;

  const turnCard = new M.VGroup(
    box(
      0, turnY, turnW, turnH,
      GOLD, CARD, 0.98, 1.6, 0.22
    ),

    text(
      'YOUR TURN',
      P ? 29 : 27,
      GOLD,
      questionX,
      P ? -0.12 : -0.24,
      P ? 5.4 : 7.6
    ),

    eq([
      ['4x', X], '+', ['2y', Y], '= ?'
    ],
      questionX,
      P ? -1.10 : -0.92,
      P ? 48 : 49,
      P ? 5.5 : 7.6
    ),

    eq([
      ['x = 2', X],
      '     ',
      ['y = 1', Y]
    ],
      questionX,
      P ? -1.93 : -1.52,
      P ? 27 : 29,
      P ? 5.3 : 7.6
    ),

    text(
      'Work it out on paper',
      P ? 20 : 21,
      MUTED,
      questionX,
      P ? -2.47 : -1.97,
      P ? 5.3 : 7.6,
      false
    ),

    text(
      'Think',
      P ? 14 : 20,
      MUTED,
      ringX,
      ringY,
      P ? 0.70 : 1.05,
      false
    )
  );

  const countdown = [];

  for (let k = 0; k < N; k++) {
    const angle =
      Math.PI / 2 - 2 * Math.PI * k / N;

    const d = dot(
      ringX + ringR * Math.cos(angle),
      ringY + ringR * Math.sin(angle),
      P ? 0.060 : 0.083,
      GOLD,
      0.95
    );

    countdown.push(['countdown' + k, d]);
  }

  await enter([
    ['yourTurn', turnCard],
    ...countdown
  ], 0.30);

  const pauseStart = S(8);
  const pauseEnd = E(8);
  const pauseDuration = pauseEnd - pauseStart;

  // The first dot disappears after the learner has seen the task.
  // Subsequent dots follow the actual sentence timing.

  const ringStart = Math.min(
    pauseStart + 0.70,
    pauseStart + pauseDuration * 0.18
  );

  const ringEnd = Math.max(
    ringStart,
    pauseEnd - 0.16
  );

  for (let k = 0; k < N; k++) {
    const fraction = (k + 1) / N;

    await until(
      ringStart + (ringEnd - ringStart) * fraction
    );

    const key = 'countdown' + k;
    const d = active.get(key);

    if (d) {
      active.delete(key);

      await play(
        new M.FadeOut(d, { runTime: 0.10 })
      );
    }
  }

  await until(E(8));

  // ------------------------------------------------------------
  // 09–11: Reveal the earnings one calculation at a time.
  // ------------------------------------------------------------

  const EY1 = P ? 1.75 : 0.83;
  const EY2 = P ? -0.62 : -0.58;
  const TOTAL_Y = P ? -2.98 : -1.93;

  function earningsRow(
    name, count, price, result, color, y
  ) {
    const width = BW - 0.95;
    const height = P ? 1.95 : 1.16;

    const iconX =
      -width / 2 + (P ? 0.73 : 0.97);

    const iconScale = P ? 0.47 : 0.43;

    const parts = [
      box(
        0, y, width, height,
        color, color, 0.055, 1.2
      ),

      color === X
        ? poster(iconX, y, iconScale)
        : greetingCard(iconX, y, iconScale),

      text(
        name,
        P ? 23 : 25,
        color,
        P ? -0.15 : -1.65,
        y + (P ? 0.50 : 0.27),
        P ? 3.50 : 4.20
      ),

      eq([
        [String(count), color],
        '×',
        String(price),
        '=',
        [String(result) + ' coins', GOLD]
      ],
        P ? 0.02 : -0.65,
        y - (P ? 0.24 : 0.20),
        P ? 29 : 36,
        P ? 3.60 : 5.80
      )
    ];

    if (P) {
      const cols = 2;
      const rows = Math.ceil(result / cols);
      const pitch = 0.30;
      const startX = 2.24;

      for (let k = 0; k < result; k++) {
        const cx = startX + (k % cols) * pitch;

        const cy =
          y + (
            (rows - 1) / 2 - Math.floor(k / cols)
          ) * pitch;

        parts.push(coin(cx, cy, 0.13));
      }
    } else {
      const pitch = 0.33;

      const startX =
        width / 2 - 0.42 - (result - 1) * pitch;

      for (let k = 0; k < result; k++) {
        parts.push(
          coin(startX + k * pitch, y, 0.17)
        );
      }
    }

    return new M.VGroup(...parts);
  }

  // 09: First calculation — posters.

  await until(S(9));

  await clear();

  await enter([
    ['board', panel('THE SHOP’S EARNINGS', X)],

    ['earningA', earningsRow(
      'Posters',
      2, 4, 8,
      X, EY1
    )]
  ]);

  await pulse(['earningA'], X, 0.75);

  // 10: Second calculation — card.

  await until(S(10));

  await add('earningB', earningsRow(
    'Card',
    1, 2, 2,
    Y, EY2
  ));

  await pulse(['earningB'], Y, 0.75);

  // 11: Add both earnings.

  await until(S(11));

  await add('earningsTotal', new M.VGroup(
    box(
      0, TOTAL_Y,
      BW - 1.05,
      P ? 1.30 : 0.80,
      GOLD, GOLD, 0.11, 2
    ),

    eq([
      ['8', X], '+',
      ['2', Y], '=',
      ['10 coins', GOLD]
    ],
      0, TOTAL_Y,
      P ? 39 : 44
    )
  ));

  await pulse(['earningsTotal'], GOLD, 0.85);

  // ------------------------------------------------------------
  // 12–15: Matching values and strong duality.
  // ------------------------------------------------------------

  const BADGE_W = P ? 5.90 : 4.85;
  const BADGE_H = P ? 2.55 : 2.65;

  const A = P
    ? POS(0, 1.68)
    : POS(-3.02, -0.02);

  const B = P
    ? POS(0, -1.68)
    : POS(3.02, -0.02);

  function valueBadge(
    name, color, position, optimal = false
  ) {
    const [x, y] = position;

    const items = [
      box(
        x, y, BADGE_W, BADGE_H,
        GOLD, CARD, 0.98,
        optimal ? 2.7 : 1.7,
        0.24
      ),

      text(
        name,
        P ? 29 : 29,
        color,
        x, y + 0.80,
        BADGE_W - 0.4
      ),

      text(
        '10',
        P ? 67 : 71,
        GOLD,
        x, y - 0.02
      ),

      text(
        'coins',
        24,
        GOLD,
        x, y - 0.78
      )
    ];

    if (optimal) {
      items.unshift(
        box(
          x, y,
          BADGE_W + 0.15,
          BADGE_H + 0.15,
          GOLD, GOLD, 0.045, 2.8, 0.27
        )
      );
    }

    return new M.VGroup(...items);
  }

  // 12: Feasible earnings and valid offer have the same value.

  await until(S(12));

  await clear();

  await enter([
    ['board', panel('COMPARE THE TWO VALUES', GOLD)],

    ['shopValue', valueBadge(
      'Shop earns', X, A
    )],

    ['buyerValue', valueBadge(
      'Buyer pays', W, B
    )],

    ['equals', text(
      '=',
      P ? 44 : 50,
      GOLD,
      0, 0,
      P ? 0.65 : 0.9
    )]
  ]);

  // 13: Give the eye time to compare the two gold badges.

  await until(S(13));

  await pulse(
    ['shopValue', 'buyerValue'],
    GOLD,
    1.05
  );

  await pulse(['equals'], GOLD, 0.65);

  // 14: Equality proves both solutions optimal.

  await until(S(14));

  await remove('shopValue', 'buyerValue');

  await enter([
    ['shopValue', valueBadge(
      'Shop maximum', X, A, true
    )],

    ['buyerValue', valueBadge(
      'Buyer minimum', W, B, true
    )]
  ]);

  const proofBeat =
    S(14) + (E(14) - S(14)) * 0.46;

  await until(proofBeat);

  await add('proof', text(
    'No higher earnings. No cheaper valid offer.',
    P ? 25 : 29,
    GREEN,
    0,
    P ? -3.76 : -1.93,
    BW - 0.8
  ));

  // 15: Name strong duality while preserving the two badges.

  await until(S(15));

  await remove('proof');

  await add('strongLabel', tag(
    'STRONG DUALITY',
    GOLD,
    0,
    P ? -3.76 : -1.95,
    P ? 5.75 : 5.90
  ));

  await pulse(
    ['shopValue', 'buyerValue'],
    GOLD,
    0.90
  );

  // ------------------------------------------------------------
  // Recap drawing helpers
  // ------------------------------------------------------------

  function recapMapping(
    title,
    leftLabel, rightLabel,
    leftSymbol, rightSymbol,
    leftColor, rightColor,
    footer
  ) {
    const aX = P ? 0 : -3.0;
    const bX = P ? 0 : 3.0;

    const aY = P ? 1.62 : 0.04;
    const bY = P ? -1.42 : 0.04;

    const cardWidth = P ? 5.50 : 4.65;
    const cardHeight = P ? 2.18 : 2.48;

    return new M.VGroup(
      panel(title, leftColor),

      box(
        aX, aY,
        cardWidth, cardHeight,
        leftColor, leftColor, 0.055, 1.5
      ),

      text(
        leftLabel,
        P ? 26 : 28,
        MUTED,
        aX,
        aY + (P ? 0.60 : 0.72),
        cardWidth - 0.3
      ),

      text(
        leftSymbol,
        P ? 53 : 59,
        leftColor,
        aX,
        aY - 0.30,
        cardWidth - 0.4
      ),

      P
        ? arrow(0, 0.43, 0, -0.22, GOLD)
        : arrow(-0.52, 0.04, 0.52, 0.04, GOLD),

      box(
        bX, bY,
        cardWidth, cardHeight,
        rightColor, rightColor, 0.055, 1.5
      ),

      text(
        rightLabel,
        P ? 26 : 28,
        MUTED,
        bX,
        bY + (P ? 0.60 : 0.72),
        cardWidth - 0.3
      ),

      text(
        rightSymbol,
        P ? 53 : 59,
        rightColor,
        bX,
        bY - 0.30,
        cardWidth - 0.4
      ),

      text(
        footer,
        P ? 25 : 29,
        INK,
        0,
        P ? -3.60 : -1.92,
        BW - 0.85
      )
    );
  }

  function directionRow(original, direction, y, color) {
    const width = BW - 1.0;

    return new M.VGroup(
      box(
        0, y,
        width,
        P ? 1.30 : 0.81,
        color, color, 0.045, 1.2
      ),

      eq(
        original,
        -width * 0.26,
        y,
        P ? 33 : 40,
        width * 0.36
      ),

      arrow(-0.40, y, 0.40, y, GOLD),

      text(
        direction,
        P ? 42 : 46,
        color,
        width * 0.27,
        y,
        width * 0.30
      )
    );
  }

  // ------------------------------------------------------------
  // 16: Introduce the lesson recap.
  // ------------------------------------------------------------

  await until(S(16));

  await clear();

  await add('recap', new M.VGroup(
    panel('REMEMBER THE CONNECTION', GOLD),

    box(
      P ? 0 : -3.0,
      P ? 1.65 : 0.05,
      P ? 5.5 : 4.65,
      P ? 1.90 : 2.20,
      X, X, 0.06, 1.6
    ),

    text(
      'Primal',
      P ? 45 : 53,
      X,
      P ? 0 : -3.0,
      P ? 1.65 : 0.05
    ),

    text(
      P ? '↕' : '↔',
      P ? 45 : 51,
      GOLD,
      0,
      P ? 0.10 : 0.05
    ),

    box(
      P ? 0 : 3.0,
      P ? -1.45 : 0.05,
      P ? 5.5 : 4.65,
      P ? 1.90 : 2.20,
      W, W, 0.06, 1.6
    ),

    text(
      'Dual',
      P ? 45 : 53,
      W,
      P ? 0 : 3.0,
      P ? -1.45 : 0.05
    ),

    text(
      'Two partner problems',
      P ? 28 : 31,
      MUTED,
      0,
      P ? -3.55 : -1.92
    )
  ));

  // ------------------------------------------------------------
  // 17: One resource gives one price.
  // One product column gives one dual constraint.
  // ------------------------------------------------------------

  await until(S(17));

  await replace('recap', recapMapping(
    'ONE RESOURCE, ONE PRICE',
    'Resource',
    'Dual price',
    'Stock',
    'u',
    U,
    U,
    'Each resource receives its own price.'
  ));

  const split17 =
    S(17) + (E(17) - S(17)) * 0.48;

  await until(split17);

  await replace('recap', recapMapping(
    'ONE PRODUCT COLUMN, ONE RULE',
    'Product column',
    'Dual constraint',
    'Poster',
    'u + w ≥ 4',
    X,
    W,
    'Read down the product column.'
  ));

  // ------------------------------------------------------------
  // 18: Cap and floor price signs.
  // These rules refer to a maximization primal.
  // ------------------------------------------------------------

  await until(S(18));

  await replace('recap', recapMapping(
    'CAP — MAXIMIZATION',
    'Upper limit',
    'Dual price',
    '≤',
    '≥ 0',
    U,
    U,
    'A cap gives a nonnegative price.'
  ));

  const split18 =
    S(18) + (E(18) - S(18)) * 0.50;

  await until(split18);

  await replace('recap', recapMapping(
    'FLOOR — MAXIMIZATION',
    'Lower limit',
    'Dual price',
    '≥',
    '≤ 0',
    V,
    V,
    'A floor gives a nonpositive price.'
  ));

  // ------------------------------------------------------------
  // 19: Equality permits any price sign.
  // ------------------------------------------------------------

  await until(S(19));

  await replace('recap', recapMapping(
    'EXACT RESOURCE RULE',
    'Exact limit',
    'Dual price',
    '=',
    'Free',
    W,
    W,
    'Positive, negative, or zero.'
  ));

  // ------------------------------------------------------------
  // 20: Original variable signs determine dual rule directions.
  // ------------------------------------------------------------

  await until(S(20));

  await replace('recap', new M.VGroup(
    panel('VARIABLE SIGN → RULE DIRECTION', X),

    text(
      'Original variable',
      P ? 23 : 25,
      MUTED,
      P ? -1.55 : -2.85,
      P ? 3.02 : 1.40,
      P ? 2.75 : 4.0
    ),

    text(
      'Dual constraint',
      P ? 23 : 25,
      MUTED,
      P ? 1.55 : 2.85,
      P ? 3.02 : 1.40,
      P ? 2.75 : 4.0
    ),

    directionRow(
      [['x', X], '≥ 0'],
      '≥',
      P ? 1.88 : 0.71,
      X
    ),

    directionRow(
      [['x', X], '≤ 0'],
      '≤',
      P ? 0.02 : -0.34,
      V
    ),

    directionRow(
      [['x', X], 'free'],
      '=',
      P ? -1.84 : -1.39,
      W
    ),

    P
      ? text(
          'For a maximization primal',
          25, MUTED, 0, -3.62
        )
      : text(
          'Maximization primal',
          19, MUTED, 0, -2.09
        )
  ));

  // ------------------------------------------------------------
  // 21: Weak duality.
  // Any valid offer bounds every allowed plan.
  // ------------------------------------------------------------

  await until(S(21));

  await replace('recap', new M.VGroup(
    panel('WEAK DUALITY', GOLD),

    box(
      P ? 0 : -3.0,
      P ? 1.60 : 0.05,
      P ? 5.60 : 4.80,
      P ? 2.00 : 2.35,
      W, W, 0.06, 1.6
    ),

    text(
      'Any valid offer',
      P ? 31 : 34,
      W,
      P ? 0 : -3.0,
      P ? 1.60 : 0.05,
      P ? 5.20 : 4.40
    ),

    text(
      '≥',
      P ? 49 : 54,
      GOLD,
      0,
      P ? 0.05 : 0.05,
      P ? 1.00 : 0.90
    ),

    box(
      P ? 0 : 3.0,
      P ? -1.50 : 0.05,
      P ? 5.60 : 4.80,
      P ? 2.00 : 2.35,
      X, X, 0.06, 1.6
    ),

    text(
      'Any allowed plan',
      P ? 31 : 34,
      X,
      P ? 0 : 3.0,
      P ? -1.50 : 0.05,
      P ? 5.20 : 4.40
    ),

    text(
      'Offer cost ≥ Plan earnings',
      P ? 27 : 32,
      GOLD,
      0,
      P ? -3.65 : -1.92,
      BW - 0.85
    )
  ));

  // ------------------------------------------------------------
  // 22: Equal optimal values in both narrated examples.
  // ------------------------------------------------------------

  function exampleCard(name, x, y, value, color) {
    const width = P ? 5.90 : 5.0;
    const height = P ? 2.55 : 2.85;

    return new M.VGroup(
      box(
        x, y,
        width, height,
        GOLD, CARD, 0.98, 1.9, 0.23
      ),

      text(
        name,
        P ? 29 : 31,
        color,
        x, y + 0.80,
        width - 0.4
      ),

      eq([
        [String(value), X],
        '=',
        [String(value), W]
      ],
        x, y + 0.01,
        P ? 48 : 56,
        width - 0.5
      ),

      text(
        'coins',
        22,
        GOLD,
        x, y - 0.55
      ),

      text(
        'Primal = Dual',
        P ? 19 : 22,
        GREEN,
        x, y - 0.98
      )
    );
  }

  await until(S(22));

  await clear();

  await add('board', panel(
    'EQUAL VALUES AT THE BEST SOLUTION',
    GOLD
  ));

  await add('bakery', exampleCard(
    'Bakery',
    P ? 0 : -3.0,
    P ? 1.75 : -0.02,
    14,
    X
  ));

  const split22 =
    S(22) + (E(22) - S(22)) * 0.66;

  await until(split22);

  await add('printing', exampleCard(
    'Printing shop',
    P ? 0 : 3.0,
    P ? -1.65 : -0.02,
    10,
    W
  ));

  // ------------------------------------------------------------
  // 23: The best plan and cheapest valid offer meet.
  // ------------------------------------------------------------

  await until(S(23));

  await clear();

  const bestAX = P ? 0 : -3.0;
  const bestBX = P ? 0 : 3.0;

  const bestAY = P ? 1.65 : 0.12;
  const bestBY = P ? -1.42 : 0.12;

  const bestW = P ? 5.55 : 4.75;
  const bestH = P ? 1.85 : 2.25;

  await enter([
    ['board', panel('STRONG DUALITY', GOLD)],

    ['bestPlan', new M.VGroup(
      box(
        bestAX, bestAY,
        bestW, bestH,
        X, X, 0.065, 1.8
      ),

      text(
        'Best plan',
        P ? 34 : 40,
        X,
        bestAX,
        bestAY + 0.26,
        bestW - 0.4
      ),

      text(
        'Maximum earnings',
        P ? 22 : 25,
        MUTED,
        bestAX,
        bestAY - 0.43,
        bestW - 0.4
      )
    )],

    ['bestOffer', new M.VGroup(
      box(
        bestBX, bestBY,
        bestW, bestH,
        W, W, 0.065, 1.8
      ),

      text(
        'Cheapest valid offer',
        P ? 31 : 35,
        W,
        bestBX,
        bestBY + 0.26,
        bestW - 0.4
      ),

      text(
        'Minimum cost',
        P ? 22 : 25,
        MUTED,
        bestBX,
        bestBY - 0.43,
        bestW - 0.4
      )
    )],

    ['meeting', text(
      '=',
      P ? 46 : 54,
      GOLD,
      0,
      P ? 0.12 : 0.12,
      P ? 1.0 : 0.9
    )],

    ['condition', text(
      'When both have optimal solutions',
      P ? 25 : 27,
      INK,
      0,
      P ? -3.65 : -1.92,
      BW - 0.8
    )]
  ]);

  // ------------------------------------------------------------
  // 24: Emphasize the central idea, without adding another model.
  // ------------------------------------------------------------

  await until(S(24));

  await pulse(
    ['bestPlan', 'bestOffer'],
    GOLD,
    0.90
  );

  await pulse(['meeting'], GOLD, 0.85);

  await replace('condition', text(
    'Matching optimal values',
    P ? 29 : 32,
    GOLD,
    0,
    P ? -3.65 : -1.92,
    BW - 0.8
  ));

  // ------------------------------------------------------------
  // Application mock-up helpers
  // No external screenshot, invented URL, or embedded application.
  // All numbers are taken from the printing-shop example.
  // ------------------------------------------------------------

  function field(label, value, color, x, y, width,
                 height = 0.59) {
    return new M.VGroup(
      box(
        x, y, width, height,
        color, '#18263A', 1, 1.1, 0.09
      ),

      text(
        label,
        P ? 19 : 20,
        MUTED,
        x - width * 0.23,
        y,
        width * 0.42,
        false
      ),

      text(
        value,
        P ? 24 : 25,
        color,
        x + width * 0.16,
        y,
        width * 0.30
      ),

      text(
        '↕',
        15,
        color,
        x + width * 0.42,
        y,
        width * 0.11
      )
    );
  }

  function selector(label, value, color, x, y, width) {
    return new M.VGroup(
      box(
        x, y, width,
        P ? 0.62 : 0.52,
        color, '#18263A', 1, 1.0, 0.075
      ),

      text(
        label,
        P ? 18 : 18,
        MUTED,
        x - width * 0.23,
        y,
        width * 0.41,
        false
      ),

      text(
        value,
        P ? 24 : 23,
        color,
        x + width * 0.18,
        y,
        width * 0.31
      ),

      text(
        '⌄',
        17,
        MUTED,
        x + width * 0.43,
        y,
        width * 0.11
      )
    );
  }

  function appRule(parts, x, y, width) {
    return new M.VGroup(
      box(
        x, y, width,
        P ? 0.66 : 0.58,
        GREEN, GREEN, 0.055, 1.0, 0.09
      ),

      eq(
        parts,
        x - 0.20,
        y,
        P ? 25 : 25,
        width - 0.88
      ),

      checkMark(
        x + width / 2 - 0.30,
        y,
        GREEN,
        0.85
      )
    );
  }

  function application() {
    const aw = P ? 6.90 : 12.15;
    const ah = P ? 9.40 : 5.20;
    const top = ah / 2;
    const headerY = top - 0.32;

    const items = [
      box(
        0, 0, aw, ah,
        '#7796B6', '#111C2C',
        1, 1.7, 0.20
      ),

      box(
        0, headerY,
        aw - 0.10, 0.52,
        '#25384F', '#25384F',
        1, 0, 0.12
      ),

      dot(
        -aw / 2 + 0.30,
        headerY, 0.055, RED
      ),

      dot(
        -aw / 2 + 0.49,
        headerY, 0.055, GOLD
      ),

      dot(
        -aw / 2 + 0.68,
        headerY, 0.055, GREEN
      ),

      text(
        'Duality Practice',
        P ? 25 : 26,
        '#E5F0FF',
        0, headerY
      ),

      text(
        'Printing shop',
        P ? 22 : 21,
        '#A9C2DC',
        0, top - 0.91
      )
    ];

    const limits = [
      ['Poster stock', '2', U],
      ['Card stock', '4', V],
      ['Printer slots', '3', W]
    ];

    const prices = [
      ['u', '2', U],
      ['v', '0', V],
      ['w', '2', W]
    ];

    if (!P) {
      const LX = -2.95;
      const RX = 2.95;
      const PW = 5.45;

      items.push(
        box(
          LX, 0.12, PW, 2.97,
          '#3A526F', '#152236',
          1, 1.0
        ),

        box(
          RX, 0.12, PW, 2.97,
          '#3A526F', '#152236',
          1, 1.0
        ),

        text(
          'Resource limits',
          23, INK, LX, 1.31
        ),

        text(
          'Resource prices',
          23, INK, RX, 1.31
        )
      );

      const ys = [0.80, 0.20, -0.40];

      limits.forEach(([name, value, color], i) => {
        items.push(
          field(name, value, color,
                LX, ys[i], 4.95, 0.51)
        );
      });

      prices.forEach(([name, value, color], i) => {
        items.push(
          field(name, value, color,
                RX, ys[i], 4.95, 0.51)
        );
      });

      items.push(
        selector(
          'x sign', '≥ 0', X,
          LX - 1.27, -1.04, 2.37
        ),

        selector(
          'y sign', '≥ 0', Y,
          LX + 1.27, -1.04, 2.37
        ),

        selector(
          'x rule', '≥', X,
          RX - 1.27, -1.04, 2.37
        ),

        selector(
          'y rule', '≥', Y,
          RX + 1.27, -1.04, 2.37
        ),

        appRule([
          ['u', U], '+',
          ['w', W], '≥ 4'
        ], -3.72, -1.76, 3.85),

        appRule([
          ['v', V], '+',
          ['w', W], '≥ 2'
        ], 0.30, -1.76, 3.85),

        box(
          4.15, -1.76, 3.46, 0.60,
          GOLD, GOLD, 0.07, 1.2, 0.08
        ),

        eq([
          ['10', X], '=',
          ['10', W], 'coins'
        ],
          4.15, -1.76,
          28, 3.10
        ),

        text(
          'Open the application — link in the description',
          21,
          MUTED,
          0, -2.29,
          aw - 0.7
        )
      );
    } else {
      items.push(
        text(
          'Resource limits',
          22, INK, -1.63, 3.05, 3.0
        ),

        text(
          'Resource prices',
          22, INK, 1.63, 3.05, 3.0
        ),

        line(
          -2.99, 2.76,
           2.99, 2.76,
          '#3C5674', 1.1
        )
      );

      const ys = [2.29, 1.54, 0.79];

      const shortLimits = [
        ['Poster', '2', U],
        ['Card', '4', V],
        ['Printer', '3', W]
      ];

      shortLimits.forEach(([name, value, color], i) => {
        items.push(
          field(name, value, color,
                -1.63, ys[i], 3.02)
        );
      });

      prices.forEach(([name, value, color], i) => {
        items.push(
          field(name, value, color,
                1.63, ys[i], 3.02)
        );
      });

      items.push(
        text(
          'Variable signs',
          21, MUTED, -1.63, 0.13, 2.95
        ),

        text(
          'Rule directions',
          21, MUTED, 1.63, 0.13, 2.95
        ),

        selector(
          'x', '≥ 0', X,
          -1.63, -0.47, 3.02
        ),

        selector(
          'y', '≥ 0', Y,
          -1.63, -1.18, 3.02
        ),

        selector(
          'x', '≥', X,
          1.63, -0.47, 3.02
        ),

        selector(
          'y', '≥', Y,
          1.63, -1.18, 3.02
        ),

        appRule([
          ['u', U], '+',
          ['w', W], '≥ 4'
        ], 0, -1.97, 6.12),

        appRule([
          ['v', V], '+',
          ['w', W], '≥ 2'
        ], 0, -2.73, 6.12),

        box(
          0, -3.62, 6.12, 0.94,
          GOLD, GOLD, 0.075, 1.4, 0.12
        ),

        text(
          'Primal',
          18, X, -2.02, -3.39
        ),

        text(
          'Dual',
          18, W, 2.02, -3.39
        ),

        eq([
          ['10', X], '=',
          ['10', W], 'coins'
        ],
          0, -3.75,
          32, 5.6
        ),

        text(
          'Link in the description',
          22,
          MUTED,
          0, -4.38,
          6.10
        )
      );
    }

    return new M.VGroup(...items);
  }

  // ------------------------------------------------------------
  // 25: Practice invitation.
  // Keep the application preview visible until narration ends.
  // ------------------------------------------------------------

  await until(S(25));

  await clear();

  const app = application();

  await add('application', app, 0.65);

  await until(
    Math.max(
      S(25) + 0.70,
      E(25) - 0.35
    )
  );

  // Fade everything out inside the final sentence interval.

  await clear();

  await until(E(25));
}
