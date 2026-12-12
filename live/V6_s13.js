// STEP 13
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // MAKE THE BEST DECISION
  // Bakery conclusion -> shop example -> graphical-method recap.
  //
  // The shop and bakery use detailed vector illustrations.
  // The final application is an animated visual preview, not an
  // embedded interactive application: no application URL or UI
  // integration was supplied.
  // Runtime rendering should be checked against the installed engine.

  const CYAN = C.cyan;
  const PINK = '#FB923C'; // orange: the narration says orange
  const GOLD = C.amber || '#FBBF24';
  const MINT = '#6EE7B7';
  const PURPLE = C.violet || '#A78BFA';
  const GRID = '#26374B';
  const CARD = C.card || '#101D2E';
  const WOOD = '#805C42';
  const INK = C.ink;
  const MUTED = C.muted;

  const live = new Set();

  async function enter(...objects) {
    if (!objects.length) return;

    await play(...objects.map(o =>
      new M.FadeIn(o, { runTime: 0.48 })
    ));

    objects.forEach(o => live.add(o));
  }

  async function leave(...objects) {
    const visible = objects.filter(o => o && live.has(o));
    if (!visible.length) return;

    await play(...visible.map(o =>
      new M.FadeOut(o, { runTime: 0.30 })
    ));

    visible.forEach(o => live.delete(o));
  }

  async function clear() {
    await leave(...Array.from(live));
  }

  function txt(s, size, color, pos, bold = true, maxw = Infinity) {
    const t = T(s, size, color, bold);

    if (t.getWidth() > maxw) {
      t.scale(maxw / t.getWidth());
    }

    t.moveTo(pos);
    return t;
  }

  function line(a, b, color, strokeWidth = 2) {
    return new M.Line({
      start: a,
      end: b,
      color,
      strokeWidth
    });
  }

  function rounded(w, h, pos, stroke, fill = CARD, opacity = 0.96) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: Math.min(0.17, h * 0.22),
      color: stroke,
      strokeWidth: 1.5
    });

    r.setFill(fill, opacity);
    r.moveTo(pos);
    return r;
  }

  function rectangle(w, h, pos, stroke, fill, opacity = 1) {
    const r = new M.Rectangle({
      width: w,
      height: h,
      color: stroke,
      strokeWidth: 1
    });

    r.setFill(fill, opacity);
    r.moveTo(pos);
    return r;
  }

  function disk(pos, radius, color, opacity = 1) {
    const d = new M.Dot({
      point: pos,
      radius,
      color
    });
    d.setFill(color, opacity);
    return d;
  }

  function poly(points, color, opacity = 1, strokeWidth = 0) {
    const p = new M.Polygon({
      vertices: points,
      color,
      strokeWidth
    });
    p.setFill(color, opacity);
    return p;
  }

  function coloredRow(parts, size, center, maxw = Infinity) {
    const ts = parts.map(([s, c]) => T(s, size, c, true));
    const gap = 0.065;
    // scale and place each part on its own: a VGroup scale/moveTo misplaces text in the browser
    const raw = ts.reduce((sum, t) => sum + t.getWidth(), 0) + gap * (ts.length - 1);
    const k = Math.min(1, maxw / raw);
    if (k < 1) ts.forEach(t => t.scale(k));
    const width = ts.reduce((sum, t) => sum + t.getWidth(), 0) + gap * k * (ts.length - 1);

    let x = center[0] - width / 2;

    ts.forEach(t => {
      const w = t.getWidth();
      t.moveTo([x + w / 2, center[1], 0]);
      x += w + gap * k;
    });

    return new M.VGroup(...ts);
  }

  function glow(pos, color, large = false) {
    const radius = large ? 0.125 : 0.070;

    return new M.VGroup(
      disk(pos, radius * 2.9, color, 0.065),
      disk(pos, radius * 1.8, color, 0.20),
      disk(pos, radius, color, 1)
    );
  }

  function coin(pos, radius = 0.18) {
    const [x, y] = pos;

    const shadow = disk(
      [x, y - 0.025, 0],
      radius,
      '#92601E'
    );

    const face = disk(
      [x, y, 0],
      radius * 0.91,
      GOLD
    );

    const ring = new M.Circle({
      radius: radius * 0.68,
      color: '#FFF0B3',
      strokeWidth: 1.2
    });

    ring.moveTo([x, y, 0]);

    const shine = disk(
      [x - radius * 0.29, y + radius * 0.30, 0],
      radius * 0.16,
      '#FFF6D0',
      0.9
    );

    return new M.VGroup(shadow, face, ring, shine);
  }

  function coins(count, center, columns, radius = 0.18) {
    const rows = Math.ceil(count / columns);
    const spacing = radius * 2.6;
    const parts = [];

    for (let r = 0; r < rows; r++) {
      const n = Math.min(columns, count - r * columns);

      for (let i = 0; i < n; i++) {
        parts.push(coin([
          center[0] + (i - (n - 1) / 2) * spacing,
          center[1] + ((rows - 1) / 2 - r) * spacing,
          0
        ], radius));
      }
    }

    return new M.VGroup(...parts);
  }

  // ------------------------------------------------------------
  // PRODUCT ILLUSTRATIONS
  // Cyan always represents x. Pink always represents y.
  // ------------------------------------------------------------

  function tray(pos, color, rich = false, k = 1) {
    const [x, y] = pos;

    const at = (dx, dy) => [x + dx * k, y + dy * k, 0];

    const shadow = rounded(
      0.86 * k, 0.55 * k,
      at(0, -0.045),
      '#07111D', '#07111D', 0.70
    );

    const rim = rounded(
      0.86 * k, 0.55 * k,
      at(0, 0),
      color, color, 0.24
    );

    const inside = rounded(
      0.70 * k, 0.40 * k,
      at(0, 0.02),
      color, '#17283A', 1
    );

    const pastry = [];

    for (let i = 0; i < 3; i++) {
      const px = (i - 1) * 0.20;

      pastry.push(
        disk(
          at(px, 0.02),
          0.083 * k,
          rich ? '#C17D53' : '#E8C38C'
        ),
        line(
          at(px - 0.035, 0.045),
          at(px + 0.035, 0.075),
          rich ? '#F2BE8C' : '#FFF0CA',
          1.1
        )
      );
    }

    return new M.VGroup(
      shadow,
      rim,
      inside,
      ...pastry
    );
  }

  function produceBox(pos, fruit, k = 1) {
    const [x, y] = pos;
    const color = fruit ? CYAN : PINK;

    const at = (dx, dy) => [x + dx * k, y + dy * k, 0];

    const back = rounded(
      1.02 * k, 0.73 * k,
      at(0, 0.06),
      color, '#263E4A', 1
    );

    const items = [];

    if (fruit) {
      const fruitColors = [
        '#F87171',
        '#FBBF24',
        '#FB923C'
      ];

      for (let i = 0; i < 3; i++) {
        const dx = (i - 1) * 0.27;

        items.push(
          disk(at(dx, 0.17), 0.145 * k, fruitColors[i]),

          disk(
            at(dx - 0.04, 0.22),
            0.035 * k,
            '#FFF2D6',
            0.8
          ),

          line(
            at(dx, 0.28),
            at(dx + 0.035, 0.36),
            '#755238',
            1.5
          ),

          disk(
            at(dx + 0.075, 0.32),
            0.045 * k,
            '#6DD58C'
          )
        );
      }
    } else {
      for (let i = 0; i < 3; i++) {
        const dx = (i - 1) * 0.27;

        items.push(
          disk(at(dx, 0.15), 0.14 * k, '#379D69'),
          disk(at(dx - 0.07, 0.24), 0.10 * k, '#64D58D'),
          disk(at(dx + 0.07, 0.25), 0.095 * k, '#8BE1A1'),

          line(
            at(dx, 0.04),
            at(dx, 0.24),
            '#D0F6D6',
            1.1
          )
        );
      }
    }

    const front = rounded(
      1.04 * k, 0.34 * k,
      at(0, -0.19),
      color, color, 0.92
    );

    const slats = [-0.30, 0, 0.30].map(dx =>
      line(at(dx, -0.31), at(dx, -0.09), '#17283A', 1.3)
    );

    return new M.VGroup(back, ...items, front, ...slats);
  }

  function capacitySlots(center, count, spacing, w, h) {
    const slots = [];

    for (let i = 0; i < count; i++) {
      const x = center[0] + (i - (count - 1) / 2) * spacing;

      slots.push(rounded(
        w, h,
        [x, center[1], 0],
        MUTED, CARD, 0.90
      ));
    }

    return new M.VGroup(...slots);
  }

  // ------------------------------------------------------------
  // BAKERY CONCLUSION
  // ------------------------------------------------------------

  const BC = P ? [0, 2.35, 0] : [-3.15, 0.05, 0];
  const RC = P ? [0, -2.30, 0] : [3.65, 0.05, 0];

  const bakeryW = P ? 6.65 : 6.45;
  const bakeryH = P ? 3.45 : 3.65;

  const bakeryBackground = new M.VGroup(
    rounded(
      bakeryW,
      bakeryH,
      BC,
      '#456079',
      CARD
    ),

    txt(
      'The best bakery plan',
      P ? 30 : 28,
      INK,
      [BC[0], BC[1] + 1.34, 0],
      true,
      bakeryW - 0.5
    ),

    rounded(
      bakeryW - 0.55,
      0.20,
      [BC[0], BC[1] - 0.74, 0],
      '#BA9672',
      WOOD,
      1
    ),

    txt(
      'Mixer capacity',
      20,
      MUTED,
      [BC[0], BC[1] + 0.77, 0]
    )
  );

  const mixerCenter = [BC[0], BC[1] - 0.05, 0];
  const traySpacing = P ? 1.13 : 1.10;

  const mixerSlots = capacitySlots(
    mixerCenter,
    5,
    traySpacing,
    0.96,
    0.73
  );

  const bakeryTrays = Array.from({ length: 5 }, (_, i) =>
    tray(
      [
        BC[0] + (i - 2) * traySpacing,
        mixerCenter[1],
        0
      ],
      i < 4 ? CYAN : PINK,
      i === 4
    )
  );

  const trayCounts = coloredRow(
    [['4 standard', CYAN], ['+', INK], ['1 rich', PINK]],
    24,
    [BC[0], BC[1] - 1.17, 0],
    bakeryW - 0.6
  );

  const resultW = P ? 6.3 : 5.20;

  const bakeryResult = new M.VGroup(
    rounded(
      resultW,
      3.55,
      RC,
      GOLD,
      CARD
    ),

    coloredRow(
      [['4', CYAN], ['+', INK], ['1', PINK], ['= 5 trays', INK]],
      29,
      [RC[0], RC[1] + 1.29, 0],
      resultW - 0.55
    ),

    coins(
      14,
      [RC[0], RC[1] + 0.25, 0],
      7,
      P ? 0.21 : 0.19
    ),

    coloredRow(
      [
        ['4', CYAN],
        ['× 3 +', INK],
        ['1', PINK],
        ['× 2 = 14', GOLD]
      ],
      27,
      [RC[0], RC[1] - 0.60, 0],
      resultW - 0.45
    ),

    txt(
      '14 coins',
      43,
      GOLD,
      [RC[0], RC[1] - 1.22, 0],
      true,
      resultW - 0.5
    )
  );

  // ============================================================
  // SENTENCE BEATS (re-synced to script.v5)
  // ============================================================

  // 0 — The bakery problem is solved. Read the answer twice.
  await until(S(0));
  await enter(bakeryBackground, mixerSlots);

  // 1 — Four standard trays and one rich tray.
  await until(S(1));
  await play(new M.LaggedStart(
    bakeryTrays.map(t => new M.FadeIn(t, { runTime: 0.45 })),
    { lagRatio: 0.12, runTime: 1.15 }
  ));
  bakeryTrays.forEach(t => live.add(t));
  await enter(trayCounts);

  // 2 — All five mixer spaces, all the standard dough.
  await until(S(2));
  await play(new M.LaggedStart(
    bakeryTrays.map((t, i) => new M.Indicate(t, { color: i < 4 ? CYAN : PINK, scaleFactor: 1.1 })),
    { lagRatio: 0.15, runTime: 1.2 }
  ));

  // 3 — Fourteen coins each day. No allowed plan earns more.
  await until(S(3));
  await enter(bakeryResult);

  // 4 — Once more: four standard, one rich, fourteen coins.
  await until(S(4));
  await play(
    new M.Indicate(trayCounts, { color: GOLD, scaleFactor: 1.08, runTime: 0.8 }),
    new M.Indicate(bakeryResult, { color: GOLD, scaleFactor: 1.03, runTime: 0.8 })
  );

  // ------------------------------------------------------------
  // THE FRUIT-AND-VEGETABLE SHOP
  // ------------------------------------------------------------

  const SC = P ? [0, 1.85, 0] : [-2.75, 0.0, 0];
  const INFO = P ? [0, -2.55, 0] : [3.85, 0.0, 0];

  const SW = P ? 6.65 : 6.65;
  const SH = P ? 4.55 : 4.35;
  const IW = P ? 6.35 : 4.80;

  function shopInterior() {
    const [x, y] = SC;

    const at = (dx, dy) => [x + dx, y + dy, 0];
    const parts = [];

    parts.push(
      rounded(SW, SH, SC, '#647B8D', '#243644', 1),

      rectangle(
        SW - 0.30,
        SH - 0.30,
        SC,
        '#52636F',
        '#293C49'
      ),

      // Softly illuminated shop window.
      rounded(
        2.25, 1.72,
        at(0, 0.86),
        '#B4B49C',
        '#D7D9C2',
        0.92
      ),

      rectangle(
        1.88, 1.35,
        at(0, 0.86),
        '#E8E9D5',
        '#A9CCCE',
        1
      ),

      poly([
        at(-0.87, 1.50),
        at(-0.22, 1.50),
        at(0.85, 0.20),
        at(0.21, 0.20)
      ], '#FFF4D2', 0.24),

      line(at(0, 0.20), at(0, 1.53), '#D8D6BD', 2.4),
      line(at(-0.94, 0.86), at(0.94, 0.86), '#D8D6BD', 2.4)
    );

    // Wooden shelving on either side.
    [-2.12, 2.12].forEach(dx => {
      parts.push(
        rounded(
          1.65, 2.17,
          at(dx, 0.30),
          '#967657',
          '#604C3C',
          1
        ),

        rectangle(
          1.55, 0.12,
          at(dx, 0.94),
          '#AB8965',
          WOOD
        ),

        rectangle(
          1.55, 0.12,
          at(dx, 0.12),
          '#AB8965',
          WOOD
        ),

        rectangle(
          1.55, 0.12,
          at(dx, -0.70),
          '#AB8965',
          WOOD
        )
      );

      for (let j = 0; j < 2; j++) {
        for (let i = 0; i < 3; i++) {
          parts.push(
            disk(
              at(dx + (i - 1) * 0.38, 1.18 - j * 0.82),
              0.11,
              dx < 0
                ? ['#FB923C', '#FBBF24', '#F87171'][i]
                : ['#65C98C', '#98C877', '#4FAE75'][i]
            )
          );
        }
      }
    });

    // Shop sign and main counter.
    parts.push(
      rounded(
        2.94, 0.39,
        at(0, 1.86),
        '#CAA877',
        '#493B31',
        1
      ),

      txt(
        'Fresh produce',
        20,
        '#F7E9C7',
        at(0, 1.86),
        true,
        2.62
      ),

      rounded(
        SW - 0.70,
        0.22,
        at(0, -0.71),
        '#C3A17B',
        '#B0865F',
        1
      ),

      rectangle(
        SW - 1.00,
        0.66,
        at(0, -1.15),
        '#816348',
        '#73553E'
      )
    );

    for (let i = -4; i <= 4; i++) {
      parts.push(
        line(
          at(i * 0.55, -1.45),
          at(i * 0.55, -0.84),
          '#A17D59',
          1
        )
      );
    }

    parts.push(
      txt(
        'Fruit and vegetable boxes',
        21,
        '#F6E9D1',
        at(0, -1.79),
        true,
        SW - 0.6
      )
    );

    return new M.VGroup(...parts);
  }

  function infoCard(title, rows, color = MINT, height = 2.85) {
    const [x, y] = INFO;

    const parts = [
      rounded(IW, height, INFO, color, CARD),

      txt(
        title,
        25,
        color,
        [x, y + height / 2 - 0.36, 0],
        true,
        IW - 0.46
      )
    ];

    const start = y + 0.10 + (rows.length - 1) * 0.30;

    rows.forEach((r, i) => {
      const pos = [x, start - i * 0.60, 0];

      if (Array.isArray(r[0])) {
        parts.push(coloredRow(r, 24, pos, IW - 0.40));
      } else {
        parts.push(txt(
          r[0], r[2] || 24, r[1] || INK,
          pos, true, IW - 0.40
        ));
      }
    });

    return new M.VGroup(...parts);
  }

  const shop = shopInterior();

  let shopInfo = null;
  let products = [];

  async function setShopInfo(next) {
    await leave(shopInfo);
    shopInfo = next;
    await enter(shopInfo);
  }

  function earningsCard() {
    const [x, y] = INFO;
    const h = 3.35;

    return new M.VGroup(
      rounded(IW, h, INFO, GOLD, CARD),

      txt(
        'Profit per box',
        27,
        GOLD,
        [x, y + 1.26, 0]
      ),

      txt(
        'Fruit',
        24,
        CYAN,
        [x - IW * 0.25, y + 0.50, 0]
      ),

      coins(3, [x + 0.61, y + 0.50, 0], 3, 0.17),

      txt(
        '3 coins',
        23,
        GOLD,
        [x + 0.61, y + 0.01, 0]
      ),

      line(
        [x - IW / 2 + 0.35, y - 0.31, 0],
        [x + IW / 2 - 0.35, y - 0.31, 0],
        GRID,
        1.2
      ),

      txt(
        'Vegetable',
        23,
        PINK,
        [x - IW * 0.25, y - 0.85, 0],
        true,
        IW * 0.43
      ),

      coin([x + 0.61, y - 0.69, 0], 0.19),

      txt(
        '1 coin',
        23,
        GOLD,
        [x + 0.61, y - 1.17, 0]
      )
    );
  }

  // ------------------------------------------------------------
  // THE SHOP CASE AS A PICTURE (before any maths)
  // farm in the window, boxes, price cards, packing table, crate
  // ------------------------------------------------------------

  const RED = '#ff827f';

  function farmView() {
    const [x, y] = SC;
    const at = (dx, dy) => [x + dx, y + dy, 0];
    const roof = poly([at(0.20, 0.78), at(0.70, 0.78), at(0.45, 0.99)], '#8E3B32', 1);
    return new M.VGroup(
      rounded(1.80, 0.36, at(0, 0.38), '#7FB77E', '#7FB77E', 1),
      rectangle(0.42, 0.32, at(0.45, 0.62), '#D9D2C0', '#B5473A', 1),
      roof,
      rectangle(0.12, 0.18, at(0.45, 0.55), '#5B2A24', '#5B2A24', 1),
      line(at(-0.45, 0.46), at(-0.45, 0.62), '#6B4A2E', 3),
      disk(at(-0.45, 0.72), 0.16, '#4FAE75'),
      disk(at(-0.62, 0.62), 0.11, '#65C98C')
    );
  }

  function emptyBox(c) {
    return new M.VGroup(
      rounded(1.25, 0.62, c, '#C9A27A', '#5B4634', 1),
      line([c[0] - 0.62, c[1] + 0.31, 0], [c[0] - 0.85, c[1] + 0.52, 0], '#C9A27A', 2.5),
      line([c[0] + 0.62, c[1] + 0.31, 0], [c[0] + 0.85, c[1] + 0.52, 0], '#C9A27A', 2.5)
    );
  }

  const TB = P ? [0, 3.05, 0] : [SC[0], 1.05, 0];
  const CR = P ? [-1.55, 0.55, 0] : [SC[0] - 1.6, -1.55, 0];
  const VG = P ? [1.55, 0.55, 0] : [SC[0] + 1.6, -1.55, 0];
  const SLOT = 1.34;
  const slotAt = i => [TB[0] + (i - 1.5) * SLOT, TB[1], 0];

  function packingTable() {
    const [x, y] = TB;
    return new M.VGroup(
      txt('Packing table', 22, INK, [x, y + 0.86, 0]),
      rounded(5.9, 0.24, [x, y - 0.66, 0], '#C3A17B', '#B0865F', 1),
      line([x - 2.55, y - 0.80, 0], [x - 2.55, y - 1.22, 0], '#816348', 5),
      line([x + 2.55, y - 0.80, 0], [x + 2.55, y - 1.22, 0], '#816348', 5),
      capacitySlots([x, y, 0], 4, SLOT, 1.24, 1.03)
    );
  }

  function fruitPortion(c) {
    const [x, y] = c;
    return new M.VGroup(
      disk([x, y, 0], 0.36, GOLD, 0.14),
      disk([x - 0.13, y - 0.05, 0], 0.13, '#F87171'),
      disk([x + 0.13, y - 0.05, 0], 0.13, '#FBBF24'),
      disk([x, y + 0.12, 0], 0.13, '#FB923C')
    );
  }

  function fruitCrate() {
    const [x, y] = CR;
    return new M.VGroup(
      txt('Fruit crate', 21, INK, [x, y + 0.86, 0]),
      rounded(2.10, 1.10, [x, y, 0], '#C9A27A', '#7A5A3E', 1),
      line([x - 0.95, y - 0.18, 0], [x + 0.95, y - 0.18, 0], '#5B4634', 2),
      line([x - 0.95, y - 0.36, 0], [x + 0.95, y - 0.36, 0], '#5B4634', 2)
    );
  }
  const portions = [fruitPortion([CR[0] - 0.45, CR[1] + 0.12]), fruitPortion([CR[0] + 0.45, CR[1] + 0.12])];
  const crateLimit = txt('At most 2 fruit boxes', 20, CYAN, [CR[0], CR[1] - 0.86, 0], true, 3.0);

  function vegetablePile() {
    const [x, y] = VG;
    const parts = [txt('Vegetables', 21, INK, [x, y + 0.86, 0])];
    const rows = [5, 4, 3];
    const greens = ['#379D69', '#64D58D', '#8BE1A1', '#4FAE75', '#98C877'];
    rows.forEach((n, r) => {
      for (let i = 0; i < n; i++) {
        parts.push(disk([x + (i - (n - 1) / 2) * 0.36, y - 0.38 + r * 0.30, 0], 0.17, greens[(i + r) % 5]));
      }
    });
    return new M.VGroup(...parts);
  }

  function bigLine(parts) {
    const c = P ? [0, 0.5, 0] : [0, 0.2, 0];
    return coloredRow(parts, P ? 38 : 44, c, FW - 1.2);
  }

  // ---- the model card: one line at a time
  const MC = P ? [0, 0.4, 0] : [0, -0.1, 0];
  const MW = P ? 7.3 : 8.0;
  const MH = 5.0;
  const mRowY = i => MC[1] + 1.35 - i * 0.68;
  const mRow = (parts, i) => coloredRow(parts, P ? 28 : 30, [MC[0], mRowY(i), 0], MW - 0.8);
  const modelShell = new M.VGroup(
    rounded(MW, MH, MC, PURPLE, CARD),
    txt('The shop model', 26, PURPLE, [MC[0], MC[1] + 2.08, 0], true, MW - 0.6)
  );

  // 5 — The same method in a new place: a small shop.
  await until(S(5));
  await clear();
  await enter(shop);

  // 6 — Meet this shop and its story.
  await until(S(6));
  await play(new M.Indicate(shop, { color: GOLD, scaleFactor: 1.02, runTime: 0.9 }));

  // 7 — It sells fresh food from a farm nearby.
  const farm = farmView();
  await until(S(7));
  await enter(farm);

  // 8 — Every morning the shopkeeper packs boxes.
  const morningBox = emptyBox([SC[0], SC[1] - 0.30, 0]);
  await until(S(8));
  await enter(morningBox);
  await play(new M.Indicate(morningBox, { color: GOLD, scaleFactor: 1.1, runTime: 0.8 }));

  // 9 — Fruit boxes and vegetable boxes.
  await until(S(9));
  await leave(morningBox);
  products = [
    produceBox([SC[0] - 0.85, SC[1] - 0.17, 0], true, 1.25),
    produceBox([SC[0] + 0.85, SC[1] - 0.17, 0], false, 1.25)
  ];
  await enter(...products);
  await setShopInfo(infoCard('Two products', [['Fruit boxes', CYAN, 30], ['Vegetable boxes', PINK, 30]], CYAN));

  // 10 — Blue boxes hold fruit, orange boxes hold vegetables.
  await until(S(10));
  await play(new M.Indicate(products[0], { color: CYAN, scaleFactor: 1.12, runTime: 0.8 }));
  await play(new M.Indicate(products[1], { color: PINK, scaleFactor: 1.12, runTime: 0.8 }));

  // 11 — The decision: how many boxes of each kind today?
  await until(S(11));
  await setShopInfo(infoCard('Today’s decision', [['How many of each?', GOLD, 30], ['?', GOLD, 44]], GOLD, 3.0));

  // 12 — The two boxes do not earn the same money.
  await until(S(12));
  await setShopInfo(infoCard('Why it matters', [['Different money', INK, 30], ['per box', INK, 28]], GOLD));

  // 13 — Fruit box: three coins. Vegetable box: one coin.
  await until(S(13));
  await setShopInfo(earningsCard());

  // 14 — The fruit box earns more, by two coins.
  await until(S(14));
  await play(new M.Indicate(shopInfo.submobjects[3], { color: GOLD, scaleFactor: 1.15, runTime: 0.9 }));

  // 15 — Why not only fruit boxes? Limits, like the bakery.
  await until(S(15));
  await setShopInfo(infoCard('Why not only fruit?', [['The shop has limits', INK, 28]], RED));

  // 16 — The packing table: space for only four boxes.
  const table = packingTable();
  await until(S(16));
  await leave(shop, farm, ...products);
  await enter(table);

  // 17 — At most four boxes a day, in total.
  await until(S(17));
  await setShopInfo(infoCard('Packing table', [['At most 4 boxes', INK, 30], ['in total', MUTED, 24]], MINT));

  // 18 — Both kinds share the table; each box takes one space.
  const tableBoxes = [true, false, true, false].map((f, i) => produceBox(slotAt(i), f, 0.98));
  await until(S(18));
  await enter(tableBoxes[0], tableBoxes[1]);
  await setShopInfo(infoCard('Shared table', [['1 box = 1 space', INK, 30]], MINT));
  await enter(tableBoxes[2], tableBoxes[3]);

  // 19 — The fruit crate: enough fruit for only two boxes.
  const crate = fruitCrate();
  await until(S(19));
  await enter(crate);
  await enter(...portions);

  // 20 — At most two of them can be fruit boxes.
  await until(S(20));
  await enter(crateLimit);
  await setShopInfo(infoCard('Fruit crate', [['At most 2', CYAN, 32], ['fruit boxes', CYAN, 26]], CYAN));

  // 21 — Vegetables are plentiful: the table is their only limit.
  const pile = vegetablePile();
  await until(S(21));
  await enter(pile);
  await setShopInfo(infoCard('Vegetables', [['Plenty', PINK, 32], ['Only the table limits them', INK, 22]], PINK));

  // 22 — Two limits: the packing table and the fruit crate.
  await until(S(22));
  await setShopInfo(infoCard('Two limits', [['Packing table', INK, 28], ['Fruit crate', CYAN, 28]], MINT));
  await play(
    new M.Indicate(table, { color: MINT, scaleFactor: 1.02, runTime: 0.8 }),
    new M.Indicate(crate, { color: CYAN, scaleFactor: 1.04, runTime: 0.8 })
  );

  // 23 — The whole case once more, in short.
  let summary = bigLine([['The case, in short', INK]]);
  await until(S(23));
  await clear();
  shopInfo = null;
  await enter(summary);

  // 24 — Fruit 3 coins. Vegetable 1 coin.
  await until(S(24));
  await leave(summary);
  summary = bigLine([['Fruit 3 coins', CYAN], ['  ·  ', MUTED], ['Vegetable 1 coin', PINK]]);
  await enter(summary);

  // 25 — At most four boxes, at most two fruit boxes.
  await until(S(25));
  await leave(summary);
  summary = bigLine([['At most 4 boxes', INK], ['  ·  ', MUTED], ['at most 2 fruit', CYAN]]);
  await enter(summary);

  // 26 — Now we write this case in maths, step by step.
  await until(S(26));
  await leave(summary);
  await enter(modelShell);

  // 27 — First, the amounts we choose.
  await until(S(27));
  await play(new M.Indicate(modelShell, { color: PURPLE, scaleFactor: 1.02, runTime: 0.8 }));

  // 28 — x = fruit boxes, y = vegetable boxes.
  const r0 = mRow([['x', CYAN], ['= fruit boxes / day', INK]], 0);
  const r1 = mRow([['y', PINK], ['= vegetable boxes / day', INK]], 1);
  await until(S(28));
  await enter(r0);
  await enter(r1);

  // 29 — Both letters count boxes per day.
  await until(S(29));
  await play(
    new M.Indicate(r0, { color: CYAN, scaleFactor: 1.05, runTime: 0.8 }),
    new M.Indicate(r1, { color: PINK, scaleFactor: 1.05, runTime: 0.8 })
  );

  // 30 — The goal: x fruit boxes earn 3 × x coins.
  let r2 = mRow([['3 ×', GOLD], ['x', CYAN]], 2);
  await until(S(30));
  await enter(r2);

  // 31 — y vegetable boxes earn 1 × y coins.
  await until(S(31));
  await leave(r2);
  r2 = mRow([['3 ×', GOLD], ['x', CYAN], ['+  1 ×', GOLD], ['y', PINK]], 2);
  await enter(r2);

  // 32 — Profit = 3x + y, as large as possible.
  await until(S(32));
  await leave(r2);
  r2 = mRow([['Maximize   3', GOLD], ['x', CYAN], ['+', INK], ['y', PINK]], 2);
  await enter(r2);

  // 33 — The table: x + y ≤ 4.
  const r3 = mRow([['x', CYAN], ['+', INK], ['y', PINK], ['≤ 4', PURPLE], ['   table', MUTED]], 3);
  await until(S(33));
  await enter(r3);

  // 34 — The fruit crate: x ≤ 2.
  const r4 = mRow([['x', CYAN], ['≤ 2', CYAN], ['   fruit crate', MUTED]], 4);
  await until(S(34));
  await enter(r4);

  // 35 — The rules: x + y ≤ 4 and x ≤ 2.
  await until(S(35));
  await play(
    new M.Indicate(r3, { color: PURPLE, scaleFactor: 1.05, runTime: 0.8 }),
    new M.Indicate(r4, { color: CYAN, scaleFactor: 1.05, runTime: 0.8 })
  );

  // 36 — Both amounts zero or more.
  const r5 = mRow([['x ≥ 0', CYAN], ['    ', INK], ['y ≥ 0', PINK]], 5);
  await until(S(36));
  await enter(r5);

  // 37 — Ask yourself: three fruit boxes and one vegetable box?
  const table2 = packingTable();
  const checkBoxes = [true, true, true, false].map((f, i) => produceBox(slotAt(i), f, 0.98));
  const crate2 = fruitCrate();
  const portions2 = [fruitPortion([CR[0] - 0.45, CR[1] + 0.12]), fruitPortion([CR[0] + 0.45, CR[1] + 0.12])];
  await until(S(37));
  await clear();
  await enter(table2, crate2);
  await enter(...checkBoxes, ...portions2);
  await setShopInfo(infoCard('Ask yourself', [['3 fruit + 1 vegetable?', INK, 26]], GOLD));

  // 38 — No: 3 + 1 = 4, the table is fine. But 3 > 2.
  const crossC = [CR[0] + 1.25, CR[1] + 0.55];
  const crossMark = new M.VGroup(
    line([crossC[0] - 0.16, crossC[1] - 0.16, 0], [crossC[0] + 0.16, crossC[1] + 0.16, 0], RED, 5),
    line([crossC[0] - 0.16, crossC[1] + 0.16, 0], [crossC[0] + 0.16, crossC[1] - 0.16, 0], RED, 5)
  );
  const tooMany = txt('3 > 2', 26, RED, [CR[0], CR[1] - 0.86, 0], true, 3.0);
  await until(S(38));
  await setShopInfo(infoCard('Check', [['3 + 1 = 4 ≤ 4', MINT, 28], ['3 > 2', RED, 34]], RED));
  await enter(crossMark, tooMany);

  // 39 — The fruit crate is too small: one broken rule rejects the plan.
  await until(S(39));
  await play(new M.Indicate(crate2, { color: RED, scaleFactor: 1.05, runTime: 0.8 }));
  await setShopInfo(infoCard('One broken rule', [['Reject the plan', RED, 30]], RED));

  // ------------------------------------------------------------
  // REUSABLE GRAPH
  // Graph coordinates are mathematical, not approximate.
  // ------------------------------------------------------------

  const GP = P ? [0, -3.62, 0] : [3.65, 0.05, 0];
  const GW = P ? 6.45 : 5.10;

  function makeGraph(bakery = false) {
    const max = bakery ? 5 : 4;

    const unit = bakery
      ? (P ? 0.90 : 0.74)
      : (P ? 1.04 : 0.86);

    const ox = P ? -2.65 : -5.55;
    const oy = P ? -0.70 : -1.95;

    const q = (x, y) => [
      ox + unit * x,
      oy + unit * y,
      0
    ];

    const limit = max + 0.40;
    const gridParts = [];

    for (let n = 1; n <= max; n++) {
      gridParts.push(
        line(q(n, 0), q(n, limit), GRID, 0.9),
        line(q(0, n), q(limit, n), GRID, 0.9)
      );
    }

    const grid = new M.VGroup(...gridParts);

    const vertices = bakery
      ? [[0, 0], [4, 0], [4, 1], [2, 3], [0, 3]]
      : [[0, 0], [2, 0], [2, 2], [0, 4]];

    const region = poly(
      vertices.map(([x, y]) => q(x, y)),
      MINT,
      0.21
    );

    const axesParts = [
      line(q(0, 0), q(max + 0.59, 0), CYAN, 2.8),
      line(q(0, 0), q(0, max + 0.59), PINK, 2.8),

      poly([
        q(max + 0.72, 0),
        q(max + 0.48, 0.095),
        q(max + 0.48, -0.095)
      ], CYAN),

      poly([
        q(0, max + 0.72),
        q(-0.095, max + 0.48),
        q(0.095, max + 0.48)
      ], PINK),

      txt(
        '0',
        16,
        MUTED,
        [ox - 0.25, oy - 0.25, 0]
      )
    ];

    for (let n = 1; n <= max; n++) {
      axesParts.push(
        line(q(n, -0.055), q(n, 0.055), CYAN, 1.4),
        line(q(-0.055, n), q(0.055, n), PINK, 1.4),

        txt(
          String(n),
          17,
          CYAN,
          [ox + n * unit, oy - 0.27, 0]
        ),

        txt(
          String(n),
          17,
          PINK,
          [ox - 0.27, oy + n * unit, 0]
        )
      );
    }

    axesParts.push(
      txt(
        bakery
          ? 'x = Standard trays / day'
          : 'x = Fruit boxes / day',
        P ? 21 : 19,
        CYAN,
        q(max * 0.53, -0.86),
        true,
        (max + 0.35) * unit
      ),

      // y title beside the y axis (rotated): the title band stays empty
      (() => {
        const t = txt(
          bakery
            ? 'y = Rich trays / day'
            : 'y = Vegetable boxes / day',
          P ? 21 : 19,
          PINK,
          q(0, 0),
          true,
          (max + 0.3) * unit
        );
        t.rotate(Math.PI / 2);
        t.moveTo(q(-0.95, (max + 0.4) / 2));
        return t;
      })()
    );

    const axes = new M.VGroup(...axesParts);

    const mix = new M.VGroup(
      line(q(0, max), q(max, 0), PURPLE, 3.0),

      coloredRow(
        [
          ['x', CYAN],
          ['+', INK],
          ['y', PINK],
          [`= ${max}`, PURPLE]
        ],
        19,
        q(1.15, max + 0.34),
        2.0 * unit
      )
    );

    const cap = bakery ? 4 : 2;

    const vertical = new M.VGroup(
      line(q(cap, 0), q(cap, max + 0.38), CYAN, 2.6),

      txt(
        `x = ${cap}`,
        19,
        CYAN,
        q(cap + 0.37, max + 0.50)
      )
    );

    const horizontal = bakery
      ? new M.VGroup(
          line(q(0, 3), q(5.40, 3), PINK, 2.5),
          txt('y = 3', 18, PINK, q(4.92, 3.28))
        )
      : null;

    return {
      q,
      unit,
      max,
      limit,
      vertices,
      grid,
      axes,
      region,
      mix,
      vertical,
      horizontal
    };
  }

  let G = makeGraph(false);
  let graphCard = null;
  let active = null;

  function graphPanel(title, rows, color = MINT, h = 2.70) {
    const [x, y] = GP;

    const parts = [
      rounded(GW, h, GP, color, CARD),

      txt(
        title,
        P ? 26 : 25,
        color,
        [x, y + h / 2 - 0.37, 0],
        true,
        GW - 0.50
      ),

      line(
        [x - GW / 2 + 0.33, y + h / 2 - 0.68, 0],
        [x + GW / 2 - 0.33, y + h / 2 - 0.68, 0],
        GRID,
        1.2
      )
    ];

    const step = rows.length > 3 ? 0.43 : 0.54;
    const start = y - 0.18 + (rows.length - 1) * step / 2;

    rows.forEach((r, i) => {
      const pos = [x, start - i * step, 0];

      if (Array.isArray(r[0])) {
        parts.push(coloredRow(
          r,
          P ? 26 : 25,
          pos,
          GW - 0.47
        ));
      } else {
        parts.push(txt(
          r[0],
          r[2] || 26,
          r[1] || INK,
          pos,
          true,
          GW - 0.47
        ));
      }
    });

    return new M.VGroup(...parts);
  }

  async function setGraphCard(next) {
    await leave(graphCard);
    graphCard = next;
    await enter(graphCard);
  }

  function shopConstraints() {
    return [
      [
        ['x', CYAN],
        ['+', INK],
        ['y', PINK],
        ['≤ 4', PURPLE]
      ],
      [['x', CYAN], ['≤ 2', CYAN]]
    ];
  }

  function nonnegative() {
    return [
      ['x ≥ 0', CYAN],
      ['    ', INK],
      ['y ≥ 0', PINK]
    ];
  }

  function shopObjective() {
    return [
      ['Profit = 3', INK],
      ['x', CYAN],
      ['+ 1', INK],
      ['y', PINK]
    ];
  }

  // ------------------------------------------------------------
  // EVALUATE THE SHOP CORNERS
  // ------------------------------------------------------------

  const shopProfits = [0, 6, 8, 4];

  const shopOffsets = [
    [0.65, 0.40],
    [0.66, 0.40],
    [0.82, 0.18],
    [0.67, -0.28]
  ];

  const cornerBadges = [];

  function shopBadge(i, winner = false) {
    const [x, y] = G.vertices[i];
    const [dx, dy] = shopOffsets[i];

    const p = G.q(x, y);
    const center = G.q(x + dx, y + dy);

    const w = P ? 1.25 : 1.18;
    const color = winner ? GOLD : MINT;

    return new M.VGroup(
      line(p, center, color, 1.0),

      rounded(w, 0.65, center, color, CARD),

      txt(
        `(${x}, ${y})`,
        17,
        INK,
        [center[0], center[1] + 0.14, 0],
        true,
        w - 0.12
      ),

      txt(
        `${shopProfits[i]} coins`,
        19,
        color,
        [center[0], center[1] - 0.14, 0],
        true,
        w - 0.10
      )
    );
  }

  function shopCalculation(i) {
    const [x, y] = G.vertices[i];
    const a = 3 * x;
    const b = y;

    return graphPanel(
      `Corner (${x}, ${y})`,
      [
        [
          ['3 ×', INK],
          [String(x), CYAN],
          ['+ 1 ×', INK],
          [String(y), PINK]
        ],
        [`${a} + ${b}`, INK, 28],
        [`= ${a + b} coins`, GOLD, 34]
      ],
      GOLD
    );
  }

  async function evaluate(i) {
    await leave(active, graphCard);

    const [x, y] = G.vertices[i];

    active = glow(G.q(x, y), GOLD, true);
    graphCard = shopCalculation(i);

    await enter(active, graphCard);
  }

  async function saveCorner(i) {
    cornerBadges[i] = shopBadge(i);
    await enter(cornerBadges[i]);
  }

  // ------------------------------------------------------------
  // PROFIT LINE
  // Compute intersections with the actual visible graph bounds.
  // ------------------------------------------------------------

  function objectiveLine(graph, a, b, z) {
    const max = graph.limit;
    const candidates = [
      [0, z / b],
      [z / a, 0],
      [max, (z - a * max) / b],
      [(z - b * max) / a, max]
    ];

    const points = [];

    candidates.forEach(([x, y]) => {
      if (
        x >= -1e-7 && x <= max + 1e-7 &&
        y >= -1e-7 && y <= max + 1e-7
      ) {
        const duplicate = points.some(
          p => Math.hypot(p[0] - x, p[1] - y) < 1e-6
        );

        if (!duplicate) points.push([x, y]);
      }
    });

    if (points.length < 2) {
      points.push([0, 0], [0.001, 0.001]);
    }

    return new M.DashedLine({
      start: graph.q(points[0][0], points[0][1]),
      end: graph.q(points[1][0], points[1][1]),
      color: GOLD,
      strokeWidth: 2.8
    });
  }

  function improvementArrow(graph, start, end) {
    const a = graph.q(start[0], start[1]);
    const b = graph.q(end[0], end[1]);

    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const length = Math.hypot(dx, dy);

    const ux = dx / length;
    const uy = dy / length;
    const head = 0.19;
    const half = 0.075;

    return new M.VGroup(
      line(a, b, GOLD, 2.8),

      poly([
        b,
        [
          b[0] - head * ux - half * uy,
          b[1] - head * uy + half * ux,
          0
        ],
        [
          b[0] - head * ux + half * uy,
          b[1] - head * uy - half * ux,
          0
        ]
      ], GOLD)
    );
  }

  const PLAN = P ? [0, 1.70, 0] : [-2.80, 0.05, 0];
  const PLANR = P ? [0, -2.35, 0] : [3.80, 0.05, 0];

  const planW = P ? 6.65 : 6.45;
  const planH = 3.25;

  const planBackground = new M.VGroup(
    rounded(planW, planH, PLAN, MINT, CARD),

    txt(
      'The best shop plan',
      29,
      INK,
      [PLAN[0], PLAN[1] + 1.21, 0],
      true,
      planW - 0.50
    ),

    txt(
      'Daily preparation spaces',
      19,
      MUTED,
      [PLAN[0], PLAN[1] + 0.66, 0]
    )
  );

  const slotSpacing = P ? 1.38 : 1.34;
  const planSlots = capacitySlots(
    [PLAN[0], PLAN[1] - 0.12, 0],
    4,
    slotSpacing,
    1.24,
    1.03
  );

  const planBoxes = Array.from({ length: 4 }, (_, i) =>
    produceBox(
      [
        PLAN[0] + (i - 1.5) * slotSpacing,
        PLAN[1] - 0.12,
        0
      ],
      i < 2,
      0.98
    )
  );

  const planLabel = coloredRow(
    [
      ['2 fruit', CYAN],
      ['+', INK],
      ['2 vegetable', PINK]
    ],
    26,
    [PLAN[0], PLAN[1] - 1.16, 0],
    planW - 0.50
  );

  const resultWidth = P ? 6.25 : 4.90;

  const shopResult = new M.VGroup(
    rounded(resultWidth, 3.10, PLANR, GOLD, CARD),

    coloredRow(
      [
        ['2', CYAN],
        ['+', INK],
        ['2', PINK],
        ['= 4 boxes', INK]
      ],
      28,
      [PLANR[0], PLANR[1] + 1.09, 0],
      resultWidth - 0.45
    ),

    coins(
      8,
      [PLANR[0], PLANR[1] + 0.20, 0],
      4,
      0.20
    ),

    coloredRow(
      [
        ['2', CYAN],
        ['× 3 +', INK],
        ['2', PINK],
        ['× 1 = 8', GOLD]
      ],
      26,
      [PLANR[0], PLANR[1] - 0.65, 0],
      resultWidth - 0.45
    ),

    txt(
      '8 coins',
      39,
      GOLD,
      [PLANR[0], PLANR[1] - 1.14, 0]
    )
  );

  // ------------------------------------------------------------
  // FIVE-PART VISUAL RECAP
  // One large visual per action, not a list.
  // ------------------------------------------------------------

  const recapPosition = P ? [0, -3.35, 0] : [3.70, 0.0, 0];
  const recapW = P ? 6.45 : 5.00;

  let recapCard = null;

  const recapGraph = makeGraph(false);

  function recapProgress(current, center) {
    const dots = [];

    for (let i = 0; i < 5; i++) {
      const p = [
        center[0] + (i - 2) * 0.39,
        center[1],
        0
      ];

      dots.push(disk(
        p,
        i === current ? 0.085 : 0.055,
        i === current ? GOLD : MINT,
        i <= current ? 1 : 0.22
      ));
    }

    return new M.VGroup(...dots);
  }

  function recap(title, rows, current, color = MINT) {
    const [x, y] = recapPosition;

    const parts = [
      rounded(recapW, 2.95, recapPosition, color, CARD),

      txt(
        title,
        P ? 29 : 27,
        color,
        [x, y + 0.91, 0],
        true,
        recapW - 0.42
      ),

      recapProgress(
        current,
        [x, y - 1.12, 0]
      )
    ];

    const start = y - 0.04 + (rows.length - 1) * 0.29;

    rows.forEach((r, i) => {
      const pos = [x, start - i * 0.58, 0];

      if (Array.isArray(r[0])) {
        parts.push(coloredRow(
          r,
          26,
          pos,
          recapW - 0.42
        ));
      } else {
        parts.push(txt(
          r[0],
          r[2] || 27,
          r[1] || INK,
          pos,
          true,
          recapW - 0.42
        ));
      }
    });

    return new M.VGroup(...parts);
  }

  async function setRecap(next) {
    await leave(recapCard);
    recapCard = next;
    await enter(recapCard);
  }

  // ------------------------------------------------------------
  // FINAL APPLICATION PREVIEW
  // A Manim representation of a draggable point and sliding
  // profit line. All displayed values are mathematically linked.
  // ------------------------------------------------------------

  const app = makeGraph(true);

  const APP_PANEL = P ? [0, -3.48, 0] : [3.65, 0.0, 0];
  const APP_W = P ? 6.50 : 5.10;

  function appCard(x, y) {
    const [cx, cy] = APP_PANEL;

    const profit = 3 * x + 2 * y;
    const slack = 5 - x - y;

    const parts = [
      rounded(APP_W, 3.70, APP_PANEL, '#648097', CARD),

      txt(
        'Linear programming lab',
        25,
        INK,
        [cx, cy + 1.46, 0],
        true,
        APP_W - 0.35
      ),

      txt(
        'Drag the point',
        19,
        MUTED,
        [cx, cy + 1.03, 0]
      ),

      coloredRow(
        [
          [`x = ${x}`, CYAN],
          ['     ', INK],
          [`y = ${y}`, PINK]
        ],
        29,
        [cx, cy + 0.61, 0],
        APP_W - 0.4
      ),

      line(
        [cx - APP_W / 2 + 0.32, cy + 0.29, 0],
        [cx + APP_W / 2 - 0.32, cy + 0.29, 0],
        GRID,
        1.1
      ),

      txt(
        'Mixer slack',
        21,
        MUTED,
        [cx - APP_W * 0.23, cy - 0.14, 0]
      ),

      txt(
        `${slack} trays`,
        27,
        MINT,
        [cx + APP_W * 0.25, cy - 0.14, 0]
      ),

      txt(
        'Profit',
        21,
        MUTED,
        [cx - APP_W * 0.23, cy - 0.65, 0]
      ),

      txt(
        `${profit} coins`,
        31,
        GOLD,
        [cx + APP_W * 0.25, cy - 0.65, 0]
      )
    ];

    // Capacity meter: exactly five mixer spaces.
    const barSpacing = (APP_W - 0.85) / 5;

    for (let i = 0; i < 5; i++) {
      const color = i < x
        ? CYAN
        : i < x + y
          ? PINK
          : GRID;

      parts.push(rounded(
        barSpacing * 0.84,
        0.29,
        [
          cx + (i - 2) * barSpacing,
          cy - 1.17,
          0
        ],
        color,
        color,
        i < x + y ? 0.90 : 0.30
      ));
    }

    parts.push(txt(
      '5 mixer spaces',
      17,
      MUTED,
      [cx, cy - 1.54, 0]
    ));

    return new M.VGroup(...parts);
  }

  function draggablePoint(x, y) {
    const p = app.q(x, y);

    const ring = new M.Circle({
      radius: 0.18,
      color: GOLD,
      strokeWidth: 1.8
    });
    ring.moveTo(p);

    const center = glow(p, GOLD, true);

    const [px, py] = p;

    // Small cursor conveys the drag affordance visually.
    const cursor = poly([
      [px + 0.15, py - 0.10, 0],
      [px + 0.15, py - 0.40, 0],
      [px + 0.23, py - 0.31, 0],
      [px + 0.31, py - 0.43, 0],
      [px + 0.37, py - 0.39, 0],
      [px + 0.29, py - 0.27, 0],
      [px + 0.41, py - 0.27, 0]
    ], INK, 1);

    return new M.VGroup(ring, center, cursor);
  }

  function pointGuides(x, y) {
    const p = app.q(x, y);

    return new M.VGroup(
      new M.DashedLine({
        start: app.q(x, 0),
        end: p,
        color: CYAN,
        strokeWidth: 1.5
      }),

      new M.DashedLine({
        start: app.q(0, y),
        end: p,
        color: PINK,
        strokeWidth: 1.5
      })
    );
  }

  // YOUR TURN card (as in V1): task written big + a countdown ring of dots.
  function turnCard(cx0, cy0, w, h, line1, line2) {
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: GOLD, strokeWidth: 2.2 });
    bg.setFill(CARD, 0.96);
    bg.moveTo([cx0, cy0, 0]);
    const head = T('YOUR TURN', 30, GOLD);
    head.moveTo([cx0, cy0 + h / 2 - 0.42, 0]);
    const lineAt = (s, y, color = INK) => txt(s, 40, color, [cx0, y, 0], true, w - 0.5);
    const y2 = cy0 - 0.32;
    const a = lineAt(line1, cy0 + 0.38);
    const b = lineAt(line2, y2);
    const r = 0.28, ry = cy0 - h / 2 + 0.52;
    const track = new M.Circle({ radius: r, color: GRID, strokeWidth: 1.5 });
    track.moveTo([cx0, ry, 0]);
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.05, color: GOLD, strokeWidth: 0 });
      d.setFill(GOLD, 1);
      d.moveTo([cx0 + r * Math.cos(ang), ry + r * Math.sin(ang), 0]);
      return d;
    });
    return { parts: [bg, head, a, track], b, dots, lineAt, y2 };
  }

  // 40 — The model is ready. Let us draw it.
  await until(S(40));
  await clear();
  shopInfo = null;
  await enter(G.grid, G.axes);
  await setGraphCard(graphPanel('The shop model', [shopObjective(), ...shopConstraints()], PURPLE));

  // 41 — x + y = 4 goes from (4,0) to (0,4).
  await until(S(41));
  await play(new M.Create(G.mix, { runTime: 0.9 }));
  live.add(G.mix);

  // 42 — x = 2 goes straight up through two.
  await until(S(42));
  await play(new M.Create(G.vertical, { runTime: 0.8 }));
  live.add(G.vertical);

  // 43 — Keep the area below the first line and left of the second.
  await until(S(43));
  await leave(G.axes, G.mix, G.vertical);
  await enter(G.region);
  await enter(G.axes, G.mix, G.vertical);

  // 44 — Four corners: (0,0), (2,0), (2,2), (0,4).
  const shopDots = G.vertices.map(([x, y]) => glow(G.q(x, y), MINT));
  await until(S(44));
  await play(new M.LaggedStart(
    shopDots.map(d => new M.FadeIn(d, { runTime: 0.30 })),
    { lagRatio: 0.25, runTime: 1.2 }
  ));
  shopDots.forEach(d => live.add(d));
  await setGraphCard(graphPanel('Four corners', [['(0, 0)   (2, 0)', MINT, 28], ['(2, 2)   (0, 4)', MINT, 28]], MINT));

  // 45 — Where the lines meet: x = 2, y = 4 − 2 = 2.
  await until(S(45));
  await setGraphCard(graphPanel('Where the lines meet',
    [[['x', CYAN], ['= 2', INK]], [['y', PINK], ['= 4 − 2 = 2', INK]]], PURPLE));
  await play(new M.Indicate(shopDots[2], { color: GOLD, scaleFactor: 1.5, runTime: 0.8 }));

  // 46 — At (0,0) the profit is zero.
  await until(S(46));
  await evaluate(0);
  await saveCorner(0);

  // 47 — At (2,0): 3 × 2 + 1 × 0 = 6 coins.
  await until(S(47));
  await evaluate(1);
  await saveCorner(1);

  // 48 — At (0,4): 3 × 0 + 1 × 4 = 4 coins.
  await until(S(48));
  await evaluate(3);
  await saveCorner(3);

  // 49 — YOUR TURN: the profit at the last corner (2,2).
  const card = P
    ? turnCard(GP[0], GP[1], GW, 3.0, '(2, 2):  3x + y', '= ?')
    : turnCard(GP[0], GP[1], GW, 3.3, '(2, 2):  3x + y', '= ?');
  await until(S(49));
  await leave(active, graphCard);
  active = null;
  graphCard = null;
  await enter(...card.parts, card.b, ...card.dots);

  // 50 — ⏸ silent pause: the ring of dots empties.
  await until(S(50));
  {
    const t = Math.max(0.5, E(50) - S(50) - 0.15);
    await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), { lagRatio: 1, runTime: t }));
    card.dots.forEach(d => live.delete(d));
  }

  // 51 — Together: 3 × 2 = 6, 1 × 2 = 2.
  await until(S(51));
  {
    const next = card.lineAt('= 6 + 2', card.y2, INK);
    await leave(card.b);
    await enter(next);
    card.b = next;
    active = glow(G.q(2, 2), GOLD, true);
    await enter(active);
  }

  // 52 — Six plus two equals eight coins.
  await until(S(52));
  {
    const next = card.lineAt('= 8 coins', card.y2, GOLD);
    await leave(card.b);
    await enter(next);
    card.b = next;
  }

  // 53 — Corner profits 0, 6, 8 and 4: the largest is 8, at (2,2).
  await until(S(53));
  await leave(...card.parts, card.b, active, shopDots[2]);
  active = null;
  const winningShopDot = glow(G.q(2, 2), GOLD, true);
  const winningShopBadge = shopBadge(2, true);
  cornerBadges[2] = winningShopBadge;
  const shopProfitLine = objectiveLine(G, 3, 1, 8);
  await enter(winningShopDot, winningShopBadge, shopProfitLine);
  await setGraphCard(graphPanel('Largest profit',
    [['0   6   8   4', MINT, 30], [['x = 2', CYAN], ['    ', INK], ['y = 2', PINK]], ['8 coins', GOLD, 34]], GOLD));

  // 54 — Two fruit boxes and two vegetable boxes: eight coins.
  await until(S(54));
  await clear();
  graphCard = null;
  await enter(planBackground, planSlots);
  await play(new M.LaggedStart(
    planBoxes.map(b => new M.FadeIn(b, { runTime: 0.40 })),
    { lagRatio: 0.10, runTime: 0.85 }
  ));
  planBoxes.forEach(b => live.add(b));
  await enter(planLabel, shopResult);

  // 55 — Check every rule: 2 + 2 = 4, the box limit is met.
  await until(S(55));
  await play(
    new M.LaggedStart(planBoxes.map(b => new M.Indicate(b, { color: MINT, scaleFactor: 1.08 })), { lagRatio: 0.15, runTime: 1.0 }),
    new M.Indicate(shopResult.submobjects[1], { color: MINT, scaleFactor: 1.1, runTime: 1.0 })
  );

  // 56 — Two fruit boxes ≤ 2, both amounts above zero: allowed.
  await until(S(56));
  await play(
    new M.Indicate(planBoxes[0], { color: CYAN, scaleFactor: 1.1, runTime: 0.8 }),
    new M.Indicate(planBoxes[1], { color: CYAN, scaleFactor: 1.1, runTime: 0.8 }),
    new M.Indicate(planLabel, { color: MINT, scaleFactor: 1.08, runTime: 0.8 })
  );

  // 57 — The same method in both examples.
  await until(S(57));
  await clear();
  await enter(recapGraph.grid, recapGraph.axes);
  await setRecap(recap('One graphical method', [['Bakery', CYAN, 28], ['Shop', PINK, 28]], 0, MINT));

  // 58 — Recap the whole method.
  await until(S(58));
  await play(new M.Indicate(recapCard, { color: MINT, scaleFactor: 1.03, runTime: 0.8 }));

  // 59 — First, name the two amounts, x and y.
  await until(S(59));
  await setRecap(recap('Name the amounts', [['x = Fruit boxes', CYAN], ['y = Vegetable boxes', PINK]], 0, CYAN));

  // 60 — Write every rule and draw its boundary line.
  await until(S(60));
  await setRecap(recap('Draw the rules', shopConstraints(), 1, PURPLE));
  await enter(recapGraph.mix, recapGraph.vertical);

  // 61 — Keep only the area that follows all the rules.
  await until(S(61));
  await leave(recapGraph.axes, recapGraph.mix, recapGraph.vertical);
  await enter(recapGraph.region);
  await enter(recapGraph.axes, recapGraph.mix, recapGraph.vertical);
  await setRecap(recap('Find the feasible region', [['Every rule is followed', MINT, 27]], 2, MINT));

  // 62 — The profit formula: check the corners, or slide a profit line.
  const recapCorners = recapGraph.vertices.map(([x, y], i) => glow(recapGraph.q(x, y), i === 2 ? GOLD : MINT));
  const recapProfit = objectiveLine(recapGraph, 3, 1, 8);
  await until(S(62));
  await enter(...recapCorners, recapProfit);
  await setRecap(recap('Compare corner profits', [shopObjective(), ['8 coins at (2, 2)', GOLD, 30]], 3, GOLD));

  // 63 — Check that the winning plan obeys every rule.
  await until(S(63));
  await setRecap(recap('Check the answer',
    [[['2', CYAN], ['+', INK], ['2', PINK], ['= 4 ≤ 4', MINT]], [['2', CYAN], ['≤ 2', MINT]]], 4, MINT));
  const checkRing = new M.Circle({ radius: 0.26, color: MINT, strokeWidth: 2.6 });
  checkRing.moveTo(recapGraph.q(2, 2));
  await enter(checkRing);

  // 64 — The graphical method of linear programming.
  await until(S(64));
  await setRecap(recap('Graphical linear programming', [['Best allowed plan', MINT, 29], ['with a graph', INK, 24]], 4, GOLD));

  // 65 — Linear: every rule and every profit line is straight.
  await until(S(65));
  await setRecap(recap('Linear', [['Every line is straight', INK, 27]], 4, PURPLE));
  await play(
    new M.Indicate(recapGraph.mix, { color: PURPLE, scaleFactor: 1.03, runTime: 0.8 }),
    new M.Indicate(recapGraph.vertical, { color: CYAN, scaleFactor: 1.03, runTime: 0.8 }),
    new M.Indicate(recapProfit, { color: GOLD, scaleFactor: 1.03, runTime: 0.8 })
  );

  // 66 — The big idea: the best plan sits at a corner.
  await until(S(66));
  await setRecap(recap('Best plan: at a corner', [['of the feasible region', MINT, 26]], 4, GOLD));
  await play(new M.LaggedStart(recapCorners.map(c => new M.Indicate(c, { color: GOLD, scaleFactor: 1.5 })), { lagRatio: 0.25, runTime: 1.2 }));

  // 67 — Practise it yourself in the application.
  await until(S(67));
  await clear();
  await enter(app.grid, app.region, app.axes, app.mix, app.vertical, app.horizontal);

  let appX = 2;
  let appY = 1;
  let appGuides = pointGuides(appX, appY);
  let appPoint = draggablePoint(appX, appY);
  let appProfit = objectiveLine(app, 3, 2, 3 * appX + 2 * appY);
  let appInfo = appCard(appX, appY);
  const appArrow = improvementArrow(app, [2.9, 4.0], [3.8, 4.6]);
  const appArrowLabel = txt('Higher profit', 17, GOLD, app.q(3.42, 4.92), true, 2.0 * app.unit);
  await enter(appGuides, appProfit, appPoint, appInfo, appArrow, appArrowLabel);

  async function moveAppPoint(x, y, duration) {
    const nextGuides = pointGuides(x, y);
    const nextPoint = draggablePoint(x, y);
    const nextProfit = objectiveLine(app, 3, 2, 3 * x + 2 * y);
    const nextInfo = appCard(x, y);
    await play(
      new M.Transform(appGuides, nextGuides, { runTime: duration }),
      new M.Transform(appPoint, nextPoint, { runTime: duration }),
      new M.Transform(appProfit, nextProfit, { runTime: duration })
    );
    await leave(appInfo);
    appInfo = nextInfo;
    await enter(appInfo);
    appX = x;
    appY = y;
  }

  const finalTime = Math.max(0, E(67) - S(67) - 2.0);
  if (finalTime >= 4.5) {
    const duration = Math.min(0.95, Math.max(0.40, (finalTime - 2.5) / 2));
    await moveAppPoint(3, 1, duration);
    await moveAppPoint(4, 1, duration);
  } else if (finalTime >= 2.2) {
    await moveAppPoint(4, 1, Math.min(0.85, Math.max(0.35, finalTime - 1.6)));
  }

  // Last step of the video: the application picture stays on screen to the very end
  // (clearing it left an empty frame while the last words were spoken).
  await until(E(67));
}
