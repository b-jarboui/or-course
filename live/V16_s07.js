// STEP 07
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // V16 — Build the Dual Again
  // All 62 narration sentences have their own synchronized beat.
  // Native Manim objects only; no external image assets.

  const X = C.cyan || '#39DDF5';
  const Y = C.pink || '#FF79BC';
  const U = '#649CFF';
  const V = '#FFAA69';
  const W = C.violet || '#AA91FF';
  const GOLD = C.amber || '#FFD16A';
  const GREEN = C.green || '#65E6A5';
  const RED = '#F47788';
  const INK = C.ink;
  const MUTED = C.muted;
  const CARD = C.card;

  const BW = P ? 6.85 : 11.8;
  const BH = P ? 9.3 : 4.86;
  const BC = P ? 0 : -0.12;
  const H = P ? 3.95 : 2.03;
  const O = P ? 2.65 : 1.18;
  const R = P ? [1.15, -0.25, -1.65] : [0.25, -0.63, -1.51];
  const F = P ? -3.65 : -2.15;

  const POS = (x, y) => [x, y, 0];
  const active = new Map();

  // ============================================================
  // Native drawing and animation helpers
  // ============================================================

  function text(s, size, color, x, y, maxw = BW - 0.7, bold = true) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxw) {
      t.scale(maxw / t.getWidth());
    }
    t.moveTo(POS(x, y));
    return t;
  }

  function box(x, y, width, height, color = MUTED, fill = CARD,
               opacity = 0.94, stroke = 1.5, radius = 0.18) {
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

  function arrow(x1, y1, x2, y2, color = GOLD, width = 2.5) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const h = 0.16;

    return new M.VGroup(
      line(x1, y1, x2, y2, color, width),
      line(
        x2, y2,
        x2 - h * Math.cos(a - 0.52),
        y2 - h * Math.sin(a - 0.52),
        color, width
      ),
      line(
        x2, y2,
        x2 - h * Math.cos(a + 0.52),
        y2 - h * Math.sin(a + 0.52),
        color, width
      )
    );
  }

  function eq(parts, x, y, size = 31, maxw = BW - 0.85) {
    const items = parts.map(p =>
      T(
        typeof p === 'string' ? p : p[0],
        size,
        typeof p === 'string' ? INK : p[1],
        true
      )
    );

    const gap = 0.065;
    const total = items.reduce((n, t) => n + t.getWidth(), 0)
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
      box(0, BC, BW, BH, accent, CARD, 0.96, 1.5, 0.22),
      line(
        -BW / 2 + 0.35, H - 0.38,
         BW / 2 - 0.35, H - 0.38,
        accent, 1.3
      ),
      text(title, P ? 24 : 23, accent, 0, H)
    );
  }

  function tag(label, color, x, y, width = 2.0) {
    return new M.VGroup(
      box(
        x, y, width, P ? 0.77 : 0.58,
        color, color, 0.10, 1.6
      ),
      text(label, P ? 22 : 19, color, x, y, width - 0.22)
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

  function dualRule(parts, y, color, width = BW - 1.1) {
    return new M.VGroup(
      box(
        0, y, width, P ? 1.02 : 0.70,
        color, color, 0.055, 1.2
      ),
      eq(parts, 0, y, P ? 32 : 29, width - 0.4)
    );
  }

  function columnStrip(price, color, a, b, limit) {
    const width = BW - 1.0;
    const height = P ? 1.35 : 0.72;
    const dx = P ? -0.25 : -0.55;
    const dy = P ? 0.25 : 0.14;

    return new M.VGroup(
      box(0, F, width, height, color, color, 0.09, 1.5),

      text(
        price + ' column',
        P ? 21 : 22,
        color, -width * 0.32, F,
        width * 0.31
      ),

      text(String(a), P ? 23 : 16, X, dx, F + dy),
      text(String(b), P ? 23 : 16, Y, dx, F - dy),

      arrow(
        dx + 0.38, F + dy,
        dx + 0.38, F - dy,
        color, 2
      ),

      eq(
        ['Cost', [String(limit), GOLD]],
        width * 0.30, F,
        P ? 23 : 23,
        width * 0.35
      )
    );
  }

  async function add(key, obj, duration = 0.42) {
    active.set(key, obj);
    await play(new M.FadeIn(obj, { runTime: duration }));
    return obj;
  }

  async function enter(entries, duration = 0.45) {
    entries.forEach(([key, obj]) => active.set(key, obj));

    if (entries.length) {
      await play(...entries.map(
        ([key, obj]) => new M.FadeIn(obj, { runTime: duration })
      ));
    }
  }

  async function remove(...keys) {
    const anims = [];

    for (const key of keys) {
      if (!active.has(key)) continue;

      anims.push(new M.FadeOut(
        active.get(key),
        { runTime: 0.25 }
      ));

      active.delete(key);
    }

    if (anims.length) await play(...anims);
  }

  async function replace(key, obj, duration = 0.38) {
    const anims = [];

    if (active.has(key)) {
      anims.push(new M.FadeOut(
        active.get(key),
        { runTime: duration }
      ));
    }

    active.set(key, obj);

    anims.push(new M.FadeIn(
      obj,
      { runTime: duration }
    ));

    await play(...anims);
    return obj;
  }

  async function clear() {
    const objects = [...active.values()];
    active.clear();

    if (objects.length) {
      await play(...objects.map(
        obj => new M.FadeOut(obj, { runTime: 0.38 })
      ));
    }
  }

  async function pulse(keys, color = GOLD, duration = 0.75) {
    const objects = keys
      .filter(key => active.has(key))
      .map(key => active.get(key));

    if (objects.length) {
      await play(...objects.map(
        obj => new M.Indicate(obj, {
          color,
          scaleFactor: 1.025,
          runTime: duration
        })
      ));
    }
  }

  async function outline(x, y, width, height, color = GOLD,
                         duration = 0.65) {
    const marker = box(
      x, y, width, height,
      color, color, 0, 2.2, 0.12
    );

    await play(new M.FadeIn(marker, {
      runTime: duration * 0.4
    }));

    await play(new M.FadeOut(marker, {
      runTime: duration * 0.6
    }));
  }

  function partnerDiagram(recovered = false) {
    const ay = P ? 1.65 : 0.72;
    const by = P ? -1.55 : -0.72;
    const width = P ? 5.65 : 7.8;
    const height = P ? 1.65 : 0.95;

    return new M.VGroup(
      box(
        0, ay, width, height,
        X, X, 0.08, 1.7
      ),
      text(
        recovered ? 'Original primal' : 'Primal',
        P ? 34 : 35, X, 0, ay
      ),

      box(
        0, by, width, height,
        W, W, 0.08, 1.7
      ),
      text('Dual', P ? 34 : 35, W, 0, by),

      arrow(
        -0.45,
        ay - height / 2 - 0.09,
        -0.45,
        by + height / 2 + 0.09,
        GOLD
      ),

      arrow(
        0.45,
        by + height / 2 + 0.09,
        0.45,
        ay - height / 2 - 0.09,
        GOLD
      )
    );
  }

  // ============================================================
  // 00–08: The buyer's problem becomes a new primal.
  // ============================================================

  await until(S(0));

  await enter([
    ['board', panel('TWO PARTNER PROBLEMS', GOLD)],
    ['partners', partnerDiagram()]
  ]);

  await until(S(1));

  await clear();

  await add('board', panel('THE BUYER’S PROBLEM', W));

  await until(S(2));

  await add('objective', eq([
    'Minimise',
    ['4u', U], '+',
    ['3v', V], '+',
    ['5w', W]
  ], 0, O, P ? 35 : 32));

  await until(S(3));

  await add('ruleA', dualRule([
    ['u', U], '+', ['w', W],
    '≥', ['3', GOLD]
  ], R[0], X));

  await add('ruleB', dualRule([
    ['v', V], '+', ['w', W],
    '≥', ['2', GOLD]
  ], R[1], Y));

  await add('signs', eq([
    ['u', U], ',',
    ['v', V], ',',
    ['w', W], '≥ 0'
  ], 0, R[2], 24));

  await until(S(4));

  await add('mapping', tag(
    'Treat this as the new primal',
    GOLD, 0, F, P ? 5.65 : 6.9
  ));

  await until(S(5));

  await pulse(['ruleA', 'ruleB'], GOLD);

  await replace('mapping', text(
    'Two constraints → Two variables',
    P ? 25 : 25,
    GOLD, 0, F
  ));

  await until(S(6));

  await replace('mapping', new M.VGroup(
    tag('x', X, -1.1, F, 1.7),
    tag('y', Y, 1.1, F, 1.7)
  ));

  await until(S(7));

  await pulse(['ruleA', 'ruleB'], GOLD);

  await replace('mapping', new M.VGroup(
    tag('3', X, -1.1, F, 1.7),
    tag('2', Y, 1.1, F, 1.7)
  ));

  await until(S(8));

  await replace('mapping', eq([
    ['3x', X], '+', ['2y', Y]
  ], 0, F, 32));

  await clear();

  await enter([
    ['board', panel('BUILD THE DUAL AGAIN', X)],

    ['objective', eq([
      'Maximise', ['3x', X], '+', ['2y', Y]
    ], 0, O, P ? 39 : 37)]
  ]);

  // ============================================================
  // 09–18: Recover the original bakery model.
  // ============================================================

  await until(S(9));

  await add('column', new M.VGroup(
    tag('u ↓', U, -1.85, F, 1.55),
    tag('v ↓', V, 0, F, 1.55),
    tag('w ↓', W, 1.85, F, 1.55)
  ));

  await until(S(10));

  await replace('column', columnStrip('u', U, 1, 0, 4));

  await until(S(11));

  await add('recoveredA', dualRule([
    ['1x', X], '+', ['0y', Y], '≤', ['4', U]
  ], R[0], U));

  await until(
    S(11) + Math.max(0, (E(11) - S(11)) * 0.55)
  );

  await replace('recoveredA', dualRule([
    ['x', X], '≤', ['4', U]
  ], R[0], U));

  await until(S(12));

  await replace('column', columnStrip('v', V, 0, 1, 3));

  await until(S(13));

  await add('recoveredB', dualRule([
    ['y', Y], '≤', ['3', V]
  ], R[1], V));

  await until(S(14));

  await replace('column', columnStrip('w', W, 1, 1, 5));

  await add('recoveredC', dualRule([
    ['x', X], '+', ['y', Y], '≤', ['5', W]
  ], R[2], W));

  await until(S(15));

  await replace('column', eq([
    ['x', X], ',', ['y', Y], '≥ 0'
  ], 0, F, 25));

  await pulse(['objective'], GOLD);

  await until(S(16));

  await replace('column', new M.VGroup(
    eq([
      ['x', X], ',', ['y', Y], '≥ 0'
    ], P ? -1.35 : -2.7, F, P ? 22 : 24,
       P ? 2.6 : 4.0),

    tag(
      'Bakery again!',
      GREEN, P ? 1.45 : 2.7, F,
      P ? 2.65 : 3.7
    )
  ));

  await until(S(17));

  await clear();

  await enter([
    ['board', panel('THE TWO-WAY PARTNERSHIP', GOLD)],
    ['partners', partnerDiagram(true)],

    ['identity', eq([
      ['Dual of the dual', W],
      '=',
      ['Primal', X]
    ], 0, F, P ? 28 : 31)]
  ]);

  await until(S(18));

  await pulse(['identity'], GOLD);

  // ============================================================
  // Printing-shop vector illustrations
  // ============================================================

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
        ...q(0, 0.15), 1.20 * a, 1.18 * a,
        '#253E76', '#253E76', 1, 0, 0.045 * a
      ),

      dot(...q(0.26, 0.43), 0.24 * a, GOLD),

      box(
        ...q(-0.30, -0.06), 0.49 * a, 0.49 * a,
        '#53D7E8', '#53D7E8', 1, 0, 0.045 * a
      ),

      box(
        ...q(0.23, -0.15), 0.50 * a, 0.34 * a,
        '#8B7DE8', '#8B7DE8', 1, 0, 0.045 * a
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
        ...q(0, 0), 1.30 * a, 0.95 * a,
        '#F9B7CF', '#F9B7CF', 0.65, 0, 0.07 * a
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

  function printer(x, y, scale = 1) {
    const a = scale;
    const q = (dx, dy) => [x + dx * a, y + dy * a];

    return new M.VGroup(
      box(
        ...q(0, -0.92), 3.02 * a, 0.22 * a,
        '#101725', '#101725', 0.68, 0
      ),

      box(
        ...q(0, 0.60), 1.55 * a, 0.90 * a,
        '#CED9E8', '#E7EDF5', 1, 1.2, 0.06 * a
      ),

      line(
        ...q(-0.55, 0.81),
        ...q(0.55, 0.81),
        '#8394AB', 1.5
      ),

      line(
        ...q(-0.55, 0.64),
        ...q(0.55, 0.64),
        '#8394AB', 1.5
      ),

      box(
        ...q(0, 0), 3.05 * a, 1.30 * a,
        '#B5C5DA', '#65788D', 1, 1.6, 0.15 * a
      ),

      box(
        ...q(0, 0.29), 2.91 * a, 0.54 * a,
        '#C5D3E4', '#CFDBE9', 1, 0.5, 0.10 * a
      ),

      box(
        ...q(0.80, 0.28), 0.76 * a, 0.28 * a,
        '#203044', '#203044', 1, 0, 0.04 * a
      ),

      dot(...q(0.80, 0.28), 0.055 * a, GREEN),
      dot(...q(1.02, 0.28), 0.035 * a, '#DCE8FA'),

      box(
        ...q(0, -0.28), 2.35 * a, 0.40 * a,
        '#223044', '#182536', 1, 0, 0.04 * a
      ),

      box(
        ...q(0, -0.63), 1.74 * a, 0.65 * a,
        '#CAD7E6', '#F0F6FC', 1, 0.7, 0.035 * a
      ),

      line(
        ...q(-0.63, -0.55),
        ...q(0.63, -0.55),
        '#66C5DC', 2.5
      ),

      line(
        ...q(-0.63, -0.73),
        ...q(0.25, -0.73),
        '#A5B6C8', 1.5
      )
    );
  }

  function paperStack(x, y, scale = 1) {
    const layers = [];

    for (let k = 0; k < 4; k++) {
      layers.push(box(
        x + 0.025 * k * scale,
        y + 0.09 * k * scale,
        1.25 * scale,
        0.15 * scale,
        '#9CAFC6', '#D9E7F4', 1, 0.65, 0.025
      ));
    }

    return new M.VGroup(...layers);
  }

  function buyer(x, y, scale = 1) {
    const a = scale;

    return new M.VGroup(
      box(
        x, y - 0.23 * a,
        0.74 * a, 0.68 * a,
        W, '#536B96', 1, 1.1, 0.14 * a
      ),

      dot(x, y + 0.37 * a, 0.26 * a, '#E7B99A'),

      line(
        x - 0.25 * a, y + 0.51 * a,
        x + 0.19 * a, y + 0.51 * a,
        '#293649', 4
      ),

      dot(
        x - 0.09 * a, y + 0.38 * a,
        0.022 * a, '#263247'
      ),

      dot(
        x + 0.09 * a, y + 0.38 * a,
        0.022 * a, '#263247'
      ),

      line(
        x - 0.36 * a, y - 0.08 * a,
        x - 0.54 * a, y - 0.35 * a,
        '#536B96', 5
      ),

      line(
        x + 0.36 * a, y - 0.08 * a,
        x + 0.56 * a, y - 0.16 * a,
        '#536B96', 5
      ),

      box(
        x + 0.56 * a, y - 0.17 * a,
        0.42 * a, 0.28 * a,
        GOLD, '#8D6B35', 1, 1.1, 0.045 * a
      ),

      dot(
        x + 0.68 * a, y - 0.17 * a,
        0.045 * a, GOLD
      )
    );
  }

  // ============================================================
  // 19–23: Present the printing shop before its mathematics.
  // ============================================================

  const SX = P ? -1.65 : -3.95;
  const CX = P ? 1.65 : 3.95;
  const SY = P ? 1.85 : 0.10;
  const CY = SY;
  const PY = P ? -1.60 : -0.08;
  const PRICE_Y = P ? 0.20 : -1.38;

  await until(S(19));

  await clear();

  const shop = new M.VGroup(
    box(
      0, BC, BW, BH,
      '#7395B8', '#1B2B40', 0.96, 1.4, 0.22
    ),

    text(
      'THE PRINTING SHOP',
      24, '#C5D9F0', 0, H
    ),

    line(
      -BW / 2 + 0.35, H - 0.38,
       BW / 2 - 0.35, H - 0.38,
      '#7395B8', 1.2
    ),

    box(
      0, P ? -3.0 : -1.77,
      BW - 0.70, 0.27,
      '#9B7659', '#B78D69', 1, 0.8
    ),

    box(
      0, P ? -3.27 : -2.00,
      BW - 1.0, 0.27,
      '#6E523C', '#6E523C', 0.85, 0
    ),

    printer(0, PY, P ? 1.12 : 1.16),

    paperStack(
      P ? -2.35 : -1.95,
      P ? -2.62 : -1.34,
      P ? 0.72 : 0.78
    )
  );

  await add('shop', shop, 0.65);

  await until(S(20));

  await enter([
    ['poster', poster(SX, SY, P ? 1.18 : 1.12)],

    ['card', greetingCard(CX, CY, P ? 1.18 : 1.12)],

    ['posterLabel', text(
      'Posters', 23, X,
      SX, SY + (P ? 1.43 : 1.35), 2.65
    )],

    ['cardLabel', text(
      'Cards', 23, Y,
      CX, CY + (P ? 1.43 : 1.35), 2.65
    )]
  ]);

  await until(S(21));

  await add('dailyPlan', text(
    'How many posters? How many cards?',
    P ? 22 : 21,
    INK, 0, P ? -3.94 : -2.32,
    BW - 1.1
  ));

  await until(S(22));

  await enter([
    ['posterPrice', tag(
      '4 coins', X, SX, PRICE_Y, 2.35
    )],

    ['cardPrice', tag(
      '2 coins', Y, CX, PRICE_Y, 2.35
    )]
  ]);

  await until(S(23));

  await pulse(['posterPrice'], GOLD);

  await replace('dailyPlan', text(
    'A poster earns 2 coins more',
    P ? 23 : 22, GOLD,
    0, P ? -3.94 : -2.32
  ));

  // ============================================================
  // 24–28: Reveal the three separate resource limits.
  // ============================================================

  function resourceRow(name, count, color, y, variable = null) {
    const width = BW - 0.85;
    const height = P ? 1.20 : 0.78;
    const left = -width / 2;
    const labelX = left + (P ? 1.05 : 1.75);
    const unitsX = P ? 0.15 : 0.40;
    const pitch = P ? 0.43 : 0.65;
    const unitW = P ? 0.34 : 0.49;
    const unitH = P ? 0.48 : 0.42;

    const units = Array.from({ length: count }, (_, k) => {
      const ux = unitsX + (k - (count - 1) / 2) * pitch;

      return new M.VGroup(
        box(
          ux, y, unitW, unitH,
          color, color, 0.72, 1.1, 0.045
        ),

        line(
          ux - unitW * 0.26,
          y + unitH * 0.22,
          ux + unitW * 0.26,
          y + unitH * 0.22,
          '#E3EEFF', 1
        )
      );
    });

    return new M.VGroup(
      box(
        0, y, width, height,
        color, color, 0.045, 1.1
      ),

      text(
        name, P ? 19 : 22,
        color, labelX, y,
        P ? 1.85 : 3.0
      ),

      ...units,

      text(
        String(count), 28, INK,
        width / 2 - (variable ? 1.20 : 0.48), y,
        0.55
      ),

      ...(variable ? [
        tag(
          variable, color,
          width / 2 - 0.40, y,
          P ? 0.62 : 0.70
        )
      ] : [])
    );
  }

  await until(S(24));

  await clear();

  await enter([
    ['board', panel('THREE RESOURCE LIMITS', W)],

    ['intro', text(
      'Available each day',
      P ? 24 : 23, MUTED, 0, O
    )]
  ]);

  await until(S(25));

  await add('stockA', resourceRow(
    'Poster stock', 2, U, R[0]
  ));

  await until(S(26));

  await add('stockB', resourceRow(
    'Card stock', 4, V, R[1]
  ));

  await until(S(27));

  await add('stockC', resourceRow(
    'Printer slots', 3, W, R[2]
  ));

  await replace('intro', text(
    'One slot per poster or card',
    P ? 24 : 23, W, 0, O
  ));

  await until(S(28));

  await pulse(['stockA', 'stockB'], GOLD);

  const warningX = P ? -1.65 : -2.55;
  const warningW = P ? 1.75 : 2.2;

  await add('warning', new M.VGroup(
    text('6 items', 21, RED, warningX, F, warningW),

    line(
      warningX - warningW * 0.43, F + 0.13,
      warningX + warningW * 0.43, F - 0.13,
      RED, 2.6
    ),

    tag(
      '3 items in total',
      GREEN, P ? 1.15 : 1.75, F,
      P ? 3.15 : 4.1
    )
  ));

  await pulse(['stockC'], W);

  // ============================================================
  // 29–37: Build the printing-shop primal, one line at a time.
  // ============================================================

  await until(S(29));

  await clear();

  await add('board', panel('THE OWNER’S MODEL', X));

  await until(S(30));

  await add('variables', new M.VGroup(
    tag(
      'x = posters',
      X, P ? -1.48 : -2.15, F,
      P ? 2.75 : 3.6
    ),

    tag(
      'y = cards',
      Y, P ? 1.48 : 2.15, F,
      P ? 2.75 : 3.6
    )
  ));

  await until(S(31));

  await add('objective', new M.VGroup(
    tag(
      'Poster: 4 coins',
      X, P ? -1.48 : -2.45, O,
      P ? 2.75 : 4.1
    ),

    tag(
      'Card: 2 coins',
      Y, P ? 1.48 : 2.45, O,
      P ? 2.75 : 4.1
    )
  ));

  await until(S(32));

  await replace('objective', eq([
    'Maximise',
    ['4x', X], '+', ['2y', Y]
  ], 0, O, P ? 39 : 37));

  await until(S(33));

  await add('primalA', dualRule([
    ['x', X], '≤', ['2', U]
  ], R[0], U));

  await until(S(34));

  await add('primalB', dualRule([
    ['y', Y], '≤', ['4', V]
  ], R[1], V));

  await until(S(35));

  await add('primalC', dualRule([
    ['x', X], '+', ['y', Y], '≤', ['3', W]
  ], R[2], W));

  await until(S(36));

  await replace('variables', eq([
    ['x', X], ',', ['y', Y], '≥ 0'
  ], 0, F, 26));

  await until(S(37));

  await pulse(['objective'], X);

  await replace('variables', new M.VGroup(
    eq([
      ['x', X], ',', ['y', Y], '≥ 0'
    ], P ? -1.40 : -2.65, F, 23,
       P ? 2.6 : 4.0),

    tag(
      'Primal',
      X, P ? 1.45 : 2.65, F,
      P ? 2.55 : 3.45
    )
  ));

  // ============================================================
  // 38–42: Introduce the buyer and price the resources.
  // ============================================================

  await until(S(38));

  await clear();

  await enter([
    ['board', panel('THE RESOURCE BUYER', W)],

    ['buyer', new M.VGroup(
      buyer(
        P ? -2.30 : -3.25,
        O,
        P ? 0.82 : 0.57
      ),

      text(
        'Buy all the resources',
        P ? 23 : 25, GOLD,
        P ? 0.65 : 0.55, O,
        P ? 4.3 : 6.0
      )
    )],

    ['stockA', resourceRow('Poster stock', 2, U, R[0])],

    ['stockB', resourceRow('Card stock', 4, V, R[1])],

    ['stockC', resourceRow('Printer slots', 3, W, R[2])]
  ]);

  await until(S(39));

  await add('fairOffer', text(
    'The offer must cover the earnings',
    P ? 23 : 24, GOLD, 0, F
  ));

  await pulse(['buyer'], GOLD);

  await until(S(40));

  await remove('stockA', 'stockB', 'stockC');

  await enter([
    ['stockA', resourceRow(
      'Poster stock', 2, U, R[0], 'u'
    )],

    ['stockB', resourceRow(
      'Card stock', 4, V, R[1], 'v'
    )],

    ['stockC', resourceRow(
      'Printer slots', 3, W, R[2], 'w'
    )]
  ]);

  await replace('fairOffer', text(
    'Prices in coins per resource unit',
    P ? 22 : 22, MUTED, 0, F
  ));

  await until(S(41));

  await pulse(['stockA', 'stockB', 'stockC'], GOLD);

  await replace('fairOffer', eq([
    ['2u', U], '+',
    ['4v', V], '+',
    ['3w', W]
  ], 0, F, 30));

  await until(S(42));

  await clear();

  await enter([
    ['board', panel('THE BUYER’S GOAL', W)],

    ['objective', eq([
      'Minimise',
      ['2u', U], '+',
      ['4v', V], '+',
      ['3w', W]
    ], 0, P ? 1.60 : 0.40, P ? 37 : 39)],

    ['goalCaption', text(
      'Total payment for all resources',
      P ? 24 : 25,
      MUTED, 0, P ? -1.15 : -0.80
    )]
  ]);

  // ============================================================
  // 43–50: Read the product columns and build the dual.
  // ============================================================

  const TABLE_W = BW - 1.0;
  const TABLE_X = P ? [-0.25, 1.70] : [0.65, 3.55];
  const LABEL_X = P ? -1.92 : -3.60;

  const TABLE_HEADER = P ? 2.65 : 1.20;

  const TABLE_ROWS = P
    ? [1.05, -0.40, -1.85]
    : [0.38, -0.45, -1.28];

  const CELL_W = P ? 1.58 : 2.25;
  const CELL_H = P ? 1.13 : 0.65;

  function tableRow(name, variable, color, a, b, y) {
    return new M.VGroup(
      box(
        0, y, TABLE_W, CELL_H,
        color, color, 0.045, 1.0, 0.075
      ),

      text(
        name + ' (' + variable + ')',
        P ? 18 : 22, color,
        LABEL_X, y,
        P ? 2.03 : 3.20
      ),

      text(String(a), 31, X, TABLE_X[0], y),
      text(String(b), 31, Y, TABLE_X[1], y)
    );
  }

  function columnHighlight(index, color) {
    const x = TABLE_X[index];
    const top = TABLE_HEADER + (P ? 0.47 : 0.32);
    const bottom = TABLE_ROWS[2] - CELL_H / 2 - 0.04;

    return new M.VGroup(
      box(
        x, (top + bottom) / 2,
        CELL_W, top - bottom,
        color, color, 0.035, 2, 0.09
      ),

      arrow(
        x + CELL_W / 2 - 0.15,
        TABLE_ROWS[0] + CELL_H * 0.28,
        x + CELL_W / 2 - 0.15,
        TABLE_ROWS[2] - CELL_H * 0.28,
        color, 2
      )
    );
  }

  await until(S(43));

  await clear();

  await enter([
    ['board', panel('READ DOWN EACH PRODUCT COLUMN', W)],

    ['tableHeader', new M.VGroup(
      text(
        'Resource',
        P ? 19 : 22, MUTED,
        LABEL_X, TABLE_HEADER,
        P ? 1.95 : 3.0
      ),

      text(
        'x · Poster',
        P ? 20 : 24, X,
        TABLE_X[0], TABLE_HEADER,
        CELL_W - 0.15
      ),

      text(
        'y · Card',
        P ? 20 : 24, Y,
        TABLE_X[1], TABLE_HEADER,
        CELL_W - 0.15
      )
    )]
  ]);

  await until(S(44));

  await enter([
    ['rowU', tableRow(
      'Poster stock', 'u', U,
      1, 0, TABLE_ROWS[0]
    )],

    ['rowV', tableRow(
      'Card stock', 'v', V,
      0, 1, TABLE_ROWS[1]
    )],

    ['rowW', tableRow(
      'Printer', 'w', W,
      1, 1, TABLE_ROWS[2]
    )]
  ]);

  await until(S(45));

  await enter([
    ['columnX', columnHighlight(0, X)],
    ['columnY', columnHighlight(1, Y)]
  ]);

  await until(S(46));

  await remove('columnY');

  await add('tableResult', eq([
    ['Poster', X], ':',
    ['1u', U], '+',
    ['1w', W]
  ], 0, F, P ? 26 : 27));

  await until(S(47));

  await replace('tableResult', dualRule([
    ['u', U], '+',
    ['w', W], '≥', ['4', X]
  ], F, X));

  await until(S(48));

  await remove('columnX');

  await add('columnY', columnHighlight(1, Y));

  await replace('tableResult', eq([
    ['Card', Y], ':',
    ['1v', V], '+',
    ['1w', W]
  ], 0, F, P ? 26 : 27));

  await until(S(49));

  await replace('tableResult', dualRule([
    ['v', V], '+',
    ['w', W], '≥', ['2', Y]
  ], F, Y));

  await until(S(50));

  await clear();

  await enter([
    ['board', panel('PRINTING-SHOP DUAL', W)],

    ['objective', eq([
      'Minimise',
      ['2u', U], '+',
      ['4v', V], '+',
      ['3w', W]
    ], 0, O, P ? 36 : 36)],

    ['dualA', dualRule([
      ['u', U], '+',
      ['w', W], '≥', ['4', X]
    ], R[0], X)],

    ['dualB', dualRule([
      ['v', V], '+',
      ['w', W], '≥', ['2', Y]
    ], R[1], Y)],

    ['signs', eq([
      ['u', U], ',',
      ['v', V], ',',
      ['w', W], '≥ 0'
    ], 0, R[2], 26)],

    ['reason', text(
      'Caps → Non-negative prices',
      P ? 23 : 24, GOLD, 0, F
    )]
  ]);

  // ============================================================
  // 51–54: Test the offer without revealing its total cost.
  // ============================================================

  const TX = P ? 1.85 : 2.70;
  const priceY = P ? 2.65 : 1.18;

  function ruleCheck(parts, y, color) {
    return new M.VGroup(
      box(
        0, y, BW - 1.3, P ? 1.10 : 0.75,
        color, color, 0.06, 1.1
      ),

      eq(parts, -0.28, y, 31, BW - 2.5),

      checkMark(BW / 2 - 1.13, y, GREEN, 1.05)
    );
  }

  await until(S(51));

  await clear();

  await enter([
    ['board', panel('TRY THESE RESOURCE PRICES', W)],

    ['priceU', tag(
      'u = 2', U, -TX, priceY,
      P ? 1.65 : 2.25
    )],

    ['priceV', tag(
      'v = 0', V, 0, priceY,
      P ? 1.65 : 2.25
    )],

    ['priceW', tag(
      'w = 2', W, TX, priceY,
      P ? 1.65 : 2.25
    )]
  ]);

  await until(S(52));

  await add('checkA', ruleCheck([
    ['2', U], '+',
    ['2', W], '=',
    ['4', X], '≥',
    ['4', X]
  ], R[0], X));

  await until(S(53));

  await add('checkB', ruleCheck([
    ['0', V], '+',
    ['2', W], '=',
    ['2', Y], '≥',
    ['2', Y]
  ], R[1], Y));

  await until(S(54));

  await enter([
    ['valid', new M.VGroup(
      checkMark(
        P ? -2.15 : -2.25,
        R[2], GREEN, 1.0
      ),

      text(
        'Both rules are met',
        P ? 23 : 25, GREEN,
        0.25, R[2], BW - 2.1
      )
    )],

    ['question', text(
      'What is the total payment?',
      P ? 25 : 26, GOLD, 0, F
    )]
  ]);

  // ============================================================
  // 55: YOUR TURN — seven seconds of silent calculation.
  // Keep the price tags and both completed checks visible.
  // No answer is drawn until the next sentence.
  // ============================================================

  await until(S(55));

  await remove('valid', 'question');

  const turnY = P ? -2.85 : -1.79;
  const turnW = BW - 0.85;
  const turnH = P ? 2.65 : 1.34;

  const ringX = P ? 2.00 : 4.35;
  const ringY = turnY;
  const ringR = P ? 0.59 : 0.44;

  const taskX = P ? -0.77 : -0.63;
  const taskW = P ? 4.0 : 8.0;

  const turnCard = new M.VGroup(
    box(
      0, turnY, turnW, turnH,
      GOLD, CARD, 0.99, 1.8, 0.17
    ),

    text(
      'YOUR TURN',
      P ? 28 : 23, GOLD,
      taskX, turnY + (P ? 0.79 : 0.39),
      taskW
    ),

    eq([
      ['2u', U], '+',
      ['4v', V], '+',
      ['3w', W], '= ?'
    ], taskX, turnY + (P ? 0.12 : -0.02),
       P ? 30 : 31, taskW),

    text(
      'Work it out on paper',
      P ? 19 : 17, MUTED,
      taskX, turnY - (P ? 0.68 : 0.43),
      taskW
    ),

    new M.VGroup(
      dot(ringX, ringY, ringR * 0.70, GOLD, 0.045),

      text(
        'Think',
        P ? 15 : 13,
        GOLD, ringX, ringY,
        ringR * 1.40
      )
    )
  );

  const COUNT = 12;
  const turnEntries = [['turnCard', turnCard]];

  for (let k = 0; k < COUNT; k++) {
    const angle = Math.PI / 2 - 2 * Math.PI * k / COUNT;

    turnEntries.push([
      'turnDot' + k,

      dot(
        ringX + ringR * Math.cos(angle),
        ringY + ringR * Math.sin(angle),
        P ? 0.065 : 0.048,
        GOLD, 0.95
      )
    ]);
  }

  await enter(turnEntries, 0.25);

  const turnStart = S(55);
  const turnEnd = E(55);
  const turnDuration = Math.max(0.1, turnEnd - turnStart);

  // Schedule every dot against the absolute sentence time.
  // This prevents cumulative timing drift during the silence.

  for (let k = 0; k < COUNT; k++) {
    const target = turnStart
      + (k + 1) * Math.max(0, turnDuration - 0.20) / COUNT;

    await until(target);

    const key = 'turnDot' + k;
    const d = active.get(key);

    if (d) {
      await play(new M.FadeOut(d, {
        runTime: 0.12
      }));

      active.delete(key);
    }
  }

  // ============================================================
  // 56–58: Solve the calculation together, line by line.
  // ============================================================

  const receiptW = P ? 6.60 : 9.40;
  const receiptH = BH;

  const receiptRows = P
    ? [1.48, -0.08, -1.64]
    : [0.63, -0.32, -1.27];

  function receiptLine(name, amount, price, value, color, y) {
    const labelX = -receiptW / 2 + (P ? 1.30 : 2.03);
    const valueX = P ? 1.30 : 1.60;

    return new M.VGroup(
      text(
        name, P ? 19 : 23,
        color, labelX, y,
        P ? 2.15 : 3.20
      ),

      eq([
        String(amount),
        '×',
        [String(price), color],
        '=',
        [String(value), GOLD]
      ], valueX, y,
         P ? 28 : 31,
         P ? 3.35 : 4.70),

      line(
        -receiptW / 2 + 0.35,
        y - (P ? 0.55 : 0.35),
         receiptW / 2 - 0.35,
        y - (P ? 0.55 : 0.35),
        MUTED, 0.8
      )
    );
  }

  await until(S(56));

  await clear();

  await enter([
    ['receipt', new M.VGroup(
      box(
        0, BC, receiptW, receiptH,
        GOLD, CARD, 0.97, 1.8, 0.19
      ),

      text(
        'RESOURCE PURCHASE',
        24, GOLD, 0, H
      ),

      line(
        -receiptW / 2 + 0.35, H - 0.40,
         receiptW / 2 - 0.35, H - 0.40,
        GOLD, 1.3
      )
    )],

    ['receiptSubtitle', text(
      'Amount × Price per unit',
      P ? 23 : 22, MUTED,
      0, P ? 2.78 : 1.33,
      receiptW - 0.75
    )],

    ['receiptA', receiptLine(
      'Poster stock',
      2, 2, 4, U, receiptRows[0]
    )]
  ], 0.43);

  await until(S(57));

  await add('receiptB', receiptLine(
    'Card stock',
    4, 0, 0, V, receiptRows[1]
  ), 0.34);

  await until(
    S(57) + Math.max(0, (E(57) - S(57)) * 0.48)
  );

  await add('receiptC', receiptLine(
    'Printer slots',
    3, 2, 6, W, receiptRows[2]
  ), 0.34);

  await until(S(58));

  await add('total', new M.VGroup(
    box(
      0, F, receiptW - 0.65,
      P ? 1.10 : 0.72,
      GOLD, GOLD, 0.11, 2
    ),

    eq([
      ['4', U], '+',
      ['0', V], '+',
      ['6', W], '=',
      ['10 coins', GOLD]
    ], 0, F,
       P ? 34 : 35,
       receiptW - 1.05)
  ));

  // ============================================================
  // 59–61: Interpret, recap, and prepare the next step.
  // ============================================================

  await until(S(59));

  await replace('receiptSubtitle', new M.VGroup(
    checkMark(
      P ? -2.35 : -2.75,
      P ? 2.78 : 1.33,
      GREEN, 0.90
    ),

    text(
      'Valid offer',
      P ? 24 : 25, GREEN,
      0.25, P ? 2.78 : 1.33,
      receiptW - 2.0
    )
  ));

  await pulse(['total'], GOLD);

  await until(S(60));

  await outline(
    0, F,
    receiptW - 0.50,
    P ? 1.22 : 0.81,
    GOLD, 0.8
  );

  await until(S(61));

  await replace('receiptSubtitle', text(
    'Can the shop earn 10 coins?',
    P ? 24 : 25, X,
    0, P ? 2.78 : 1.33,
    receiptW - 0.85
  ));

  // The buyer's valid offer is known.
  // The owner's matching production plan belongs to Step 08.
  // Preserve the completed receipt through the closing sentence.

  await until(Math.max(S(61), E(61) - 0.42));

  await clear();
}
