// STEP 05
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Responsive scene, using the supplied engine API.
  // Browser rendering requires verification in the course's live engine.

  const BLUE = C.cyan || '#38BDF8';
  const ORANGE = '#FB923C';
  const PURPLE = C.violet || '#A78BFA';
  const GREEN = C.green || '#4ADE80';
  const RED = C.red || '#FB7185';
  const GOLD = C.amber || '#FBBF24';
  const INK = C.ink;
  const MUTED = C.muted;
  const CARD = C.card;

  const W = Math.min(FW - 1.0, P ? 6.9 : 11.8);
  const live = new Map();

  const pos = (x, y) => [x, y, 0];

  function txt(s, size, color, x, y, maxWidth = W, bold = true) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxWidth) {
      t.scale(maxWidth / t.getWidth());
    }
    t.moveTo(pos(x, y));
    return t;
  }

  function rect(w, h, x, y, color, opacity = 0.08, stroke = 1.5) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.16,
      color,
      strokeWidth: stroke
    });
    r.setFill(color, opacity);
    r.moveTo(pos(x, y));
    return r;
  }

  function line(x1, y1, x2, y2, color, width = 2) {
    return new M.Line({
      start: pos(x1, y1),
      end: pos(x2, y2),
      color,
      strokeWidth: width
    });
  }

  function tag(s, color, x, y, size = 23) {
    const t = pill(s, color, size);
    if (t.getWidth() > W - 0.4) {
      t.scale((W - 0.4) / t.getWidth());
    }
    t.moveTo(pos(x, y));
    return t;
  }

  async function remove(...keys) {
    const animations = [];

    for (const key of keys) {
      if (!live.has(key)) continue;

      animations.push(
        new M.FadeOut(live.get(key), { runTime: 0.30 })
      );

      live.delete(key);
    }

    if (animations.length) await play(...animations);
  }

  async function put(key, object, duration = 0.42) {
    await remove(key);

    live.set(key, object);

    await play(
      new M.FadeIn(object, { runTime: duration })
    );
  }

  async function clear() {
    await remove(...Array.from(live.keys()));
  }

  // A polished blue resource unit.
  // Construct every group before adding it to the stage.

  function stockUnit(x, y, size, active = true, color = BLUE) {
    const body = rect(
      size,
      size * 0.82,
      x,
      y,
      active ? color : MUTED,
      active ? 0.20 : 0.025,
      active ? 2 : 1
    );

    const shine = line(
      x - size * 0.29,
      y + size * 0.23,
      x + size * 0.29,
      y + size * 0.23,
      active ? color : MUTED,
      1.4
    );

    const seam = line(
      x - size * 0.26,
      y - size * 0.15,
      x + size * 0.26,
      y - size * 0.15,
      active ? color : MUTED,
      1
    );

    return new M.VGroup(body, shine, seam);
  }

  // ─────────────────────────────────────────────
  // RESOURCE COMPARISON
  // ─────────────────────────────────────────────

  const HEADER_Y = P ? 4.75 : 2.25;
  const USED_Y = P ? 2.75 : 0.95;
  const AVAILABLE_Y = P ? 0.25 : -0.55;
  const COMPARE_Y = P ? -2.55 : -2.10;

  const UNIT_SIZE = P ? 0.82 : 0.70;
  const UNIT_PITCH = P ? 1.04 : 0.86;

  function stockRow(label, count, y) {
    const parts = [];
    const cx = P ? 0 : -0.95;

    const background = rect(
      P ? W : W - 0.3,
      P ? 2.05 : 1.22,
      0,
      y,
      BLUE,
      0.035,
      1
    );

    parts.push(background);

    parts.push(
      txt(
        label,
        P ? 23 : 21,
        INK,
        P ? 0 : -4.0,
        P ? y + 0.63 : y,
        P ? W - 0.5 : 2.5
      )
    );

    for (let i = 0; i < 4; i++) {
      parts.push(
        stockUnit(
          cx + (i - 1.5) * UNIT_PITCH,
          P ? y - 0.13 : y,
          UNIT_SIZE,
          i < count
        )
      );
    }

    return new M.VGroup(...parts);
  }

  function rowEquation(s, y, color = INK) {
    return txt(
      s,
      P ? 34 : 31,
      color,
      P ? 0 : 3.55,
      P ? y - 0.77 : y,
      P ? W - 0.6 : 4.15
    );
  }

  function comparison(s, color) {
    return new M.VGroup(
      rect(
        P ? 5.9 : 5.2,
        P ? 1.30 : 0.95,
        0,
        COMPARE_Y,
        color,
        0.09,
        2
      ),
      txt(
        s,
        P ? 46 : 40,
        color,
        0,
        COMPARE_Y,
        P ? 5.4 : 4.7
      )
    );
  }

  // 0 — Why must prices be nonnegative?

  await until(S(0));

  await put(
    'heading',
    txt(
      'Can a resource price be negative?',
      P ? 32 : 32,
      INK,
      0,
      HEADER_Y
    )
  );

  await put(
    'stock',
    new M.VGroup(
      stockRow('Stock used', 3, USED_Y),
      stockRow('Stock available', 4, AVAILABLE_Y)
    ),
    0.65
  );

  // 1 — Three of four units.

  await until(S(1));

  await put(
    'usedEquation',
    rowEquation('3 units', USED_Y, BLUE)
  );

  await put(
    'availableEquation',
    rowEquation('4 units', AVAILABLE_Y, BLUE)
  );

  // 2 — 3 ≤ 4.

  await until(S(2));

  await put(
    'comparison',
    comparison('3 ≤ 4', GREEN)
  );

  // 3 — Positive price: one coin.

  await until(S(3));

  await remove('heading', 'comparison');

  await put(
    'heading',
    tag(
      'Price = +1 coin per unit',
      BLUE,
      0,
      HEADER_Y,
      P ? 23 : 22
    )
  );

  await put(
    'usedEquation',
    rowEquation('3 × 1 = 3', USED_Y, BLUE)
  );

  // 4 — Available stock is worth four coins.

  await until(S(4));

  await put(
    'availableEquation',
    rowEquation('4 × 1 = 4', AVAILABLE_Y, BLUE)
  );

  // 5 — Positive multiplication preserves the comparison.

  await until(S(5));

  await put(
    'comparison',
    comparison('3 < 4   ✓', GREEN)
  );

  // 6 — Change the resource price to −1.

  await until(S(6));

  await remove(
    'heading',
    'comparison',
    'usedEquation',
    'availableEquation'
  );

  await put(
    'heading',
    tag(
      'Price = −1 coin per unit',
      ORANGE,
      0,
      HEADER_Y,
      P ? 23 : 22
    )
  );

  // 7 — Value of resources used.

  await until(S(7));

  await put(
    'usedEquation',
    rowEquation('3 × (−1) = −3', USED_Y, ORANGE)
  );

  // 8 — Value of available resources.

  await until(S(8));

  await put(
    'availableEquation',
    rowEquation('4 × (−1) = −4', AVAILABLE_Y, ORANGE)
  );

  // ─────────────────────────────────────────────
  // NEGATIVE MULTIPLICATION: NUMBER LINE
  // ─────────────────────────────────────────────

  const NL_Y = P ? 0.45 : 0.15;
  const NL_WIDTH = P ? W - 0.85 : 9.8;
  const NL_LEFT = -NL_WIDTH / 2;
  const n2x = n => NL_LEFT + ((n + 5) / 5) * NL_WIDTH;

  function minusNumberLine() {
    const objects = [
      line(
        NL_LEFT - 0.10,
        NL_Y,
        NL_LEFT + NL_WIDTH + 0.10,
        NL_Y,
        MUTED,
        3
      )
    ];

    for (let n = -5; n <= 0; n++) {
      const x = n2x(n);

      objects.push(
        line(x, NL_Y - 0.11, x, NL_Y + 0.11, MUTED, 2)
      );

      objects.push(
        txt(
          n < 0 ? `−${Math.abs(n)}` : '0',
          P ? 22 : 22,
          MUTED,
          x,
          NL_Y - 0.40,
          1.0
        )
      );
    }

    objects.push(
      txt(
        'Value (coins)',
        P ? 20 : 19,
        MUTED,
        0,
        NL_Y - 0.93,
        W,
        false
      )
    );

    return new M.VGroup(...objects);
  }

  function valueMarker(n, label, color, above = true) {
    const x = n2x(n);
    const dy = above ? 1 : -1;

    const halo = new M.Dot({
      point: pos(x, NL_Y),
      radius: 0.29,
      color
    });
    halo.setFill(color, 0.17);

    const dot = new M.Dot({
      point: pos(x, NL_Y),
      radius: 0.115,
      color
    });

    const labelY = NL_Y + dy * (P ? 1.45 : 1.02);

    const stem = line(
      x,
      NL_Y + dy * 0.20,
      x,
      labelY - dy * 0.36,
      color,
      2
    );

    const name = txt(
      label,
      P ? 19 : 20,
      color,
      x,
      labelY,
      P ? 2.9 : 3.0
    );

    const value = txt(
      `−${Math.abs(n)}`,
      P ? 31 : 28,
      color,
      x,
      labelY + dy * 0.41,
      1.3
    );

    return new M.VGroup(halo, dot, stem, name, value);
  }

  // 9 — The comparison reverses.

  await until(S(9));

  await clear();

  await put(
    'heading',
    tag(
      'Multiplying by −1',
      ORANGE,
      0,
      P ? 4.55 : 2.42
    )
  );

  await put('numberLine', minusNumberLine(), 0.55);

  // Both labels are above the axis, at different heights
  // in portrait to prevent collisions.

  const availableX = n2x(-4);
  const usedX = n2x(-3);

  function highlightedPoint(n, color, label, labelX, labelY) {
    const x = n2x(n);

    const halo = new M.Dot({
      point: pos(x, NL_Y),
      radius: 0.30,
      color
    });
    halo.setFill(color, 0.18);

    const dot = new M.Dot({
      point: pos(x, NL_Y),
      radius: 0.12,
      color
    });

    const connector = line(
      x,
      NL_Y + 0.18,
      labelX,
      labelY - 0.34,
      color,
      1.8
    );

    const title = txt(
      label,
      P ? 19 : 20,
      color,
      labelX,
      labelY,
      P ? 2.8 : 3.4
    );

    return new M.VGroup(halo, dot, connector, title);
  }

  const availableMarker = highlightedPoint(
    -4,
    BLUE,
    'Available: −4',
    P ? -1.95 : availableX - 0.72,
    NL_Y + (P ? 1.30 : 1.15)
  );

  const usedMarker = highlightedPoint(
    -3,
    GOLD,
    'Used: −3',
    P ? 1.10 : usedX + 0.85,
    NL_Y + (P ? 2.10 : 1.15)
  );

  live.set('availableMarker', availableMarker);
  live.set('usedMarker', usedMarker);

  await play(
    new M.LaggedStart(
      [
        new M.FadeIn(availableMarker),
        new M.FadeIn(usedMarker)
      ],
      { lagRatio: 0.18, runTime: 0.65 }
    )
  );

  await put(
    'comparison',
    comparison('−3 > −4', ORANGE)
  );

  // 10 — More stock now has less value.

  await until(S(10));

  await put(
    'heading',
    txt(
      'More stock, less value',
      P ? 35 : 34,
      ORANGE,
      0,
      P ? 4.55 : 2.42
    )
  );

  await play(
    new M.Indicate(availableMarker, {
      color: BLUE,
      runTime: 0.65
    })
  );

  // 11 — Available resources no longer cover usage.

  await until(S(11));

  await put(
    'comparison',
    comparison('−4 < −3   ✕', RED)
  );

  await put(
    'heading',
    txt(
      'Available value must cover used value',
      P ? 28 : 29,
      RED,
      0,
      P ? 4.55 : 2.42
    )
  );

  // ─────────────────────────────────────────────
  // RESOURCE RULE CARDS
  // Maximization convention
  // ─────────────────────────────────────────────

  const RULE_TITLE_Y = P ? 4.45 : 2.25;
  const RULE_VIS_Y = P ? 1.65 : 0.52;
  const RULE_EQ_Y = P ? -0.60 : -0.75;
  const RULE_RESULT_Y = P ? -2.85 : -2.10;

  function limitGraphic(kind, count, color) {
    const parts = [];

    const size = P ? 0.89 : 0.86;
    const pitch = P ? 1.05 : 1.12;
    const capacity = kind === 'floor' ? 5 : 4;
    const x0 = -(capacity - 1) * pitch / 2;

    const frameWidth = capacity * pitch + 0.30;

    parts.push(
      rect(
        frameWidth,
        1.32,
        0,
        RULE_VIS_Y,
        color,
        0.045,
        1.5
      )
    );

    for (let i = 0; i < capacity; i++) {
      parts.push(
        stockUnit(
          x0 + i * pitch,
          RULE_VIS_Y,
          size,
          i < count,
          color
        )
      );
    }

    const markerX = x0 + 3 * pitch + pitch / 2;

    parts.push(
      new M.DashedLine({
        start: pos(markerX, RULE_VIS_Y - 0.81),
        end: pos(markerX, RULE_VIS_Y + 0.83),
        color,
        strokeWidth: 3
      })
    );

    parts.push(
      txt(
        kind === 'cap'
          ? 'Maximum: 4'
          : kind === 'floor'
            ? 'Minimum: 4'
            : 'Exactly 4',
        P ? 23 : 22,
        color,
        P ? Math.min(markerX - 0.25, 1.85) : markerX + 0.25,
        RULE_VIS_Y + 1.16,
        P ? 3.3 : 3.9
      )
    );

    if (kind === 'cap') {
      parts.push(
        line(
          markerX,
          RULE_VIS_Y - 0.66,
          markerX,
          RULE_VIS_Y + 0.66,
          color,
          5
        )
      );
    }

    if (kind === 'floor') {
      const ay = RULE_VIS_Y - 0.89;

      parts.push(
        line(markerX + 0.06, ay, markerX + 0.84, ay, color, 2.5),
        line(markerX + 0.84, ay, markerX + 0.63, ay + 0.14, color, 2.5),
        line(markerX + 0.84, ay, markerX + 0.63, ay - 0.14, color, 2.5)
      );
    }

    if (kind === 'exact') {
      parts.push(
        line(
          markerX - 0.08,
          RULE_VIS_Y - 0.66,
          markerX - 0.08,
          RULE_VIS_Y + 0.66,
          color,
          3
        )
      );
    }

    return new M.VGroup(...parts);
  }

  function ruleResult(s, color) {
    return new M.VGroup(
      rect(
        P ? W - 0.15 : 7.6,
        P ? 1.45 : 0.96,
        0,
        RULE_RESULT_Y,
        color,
        0.10,
        2
      ),
      txt(
        s,
        P ? 36 : 34,
        color,
        0,
        RULE_RESULT_Y,
        P ? W - 0.65 : 7.0
      )
    );
  }

  // 12 — Upper resource limit: cap.

  await until(S(12));

  await clear();

  await put(
    'title',
    txt(
      'Upper limit · Cap',
      P ? 37 : 37,
      BLUE,
      0,
      RULE_TITLE_Y
    )
  );

  await put(
    'graphic',
    limitGraphic('cap', 3, BLUE),
    0.60
  );

  await put(
    'equation',
    txt('3 ≤ 4', 45, BLUE, 0, RULE_EQ_Y)
  );

  // 13 — Nonnegative dual price.

  await until(S(13));

  await put(
    'result',
    ruleResult('Dual price ≥ 0', BLUE)
  );

  // 14 — At least four units.

  await until(S(14));

  await clear();

  await put(
    'title',
    txt(
      'Lower limit',
      P ? 37 : 37,
      ORANGE,
      0,
      RULE_TITLE_Y
    )
  );

  await put(
    'graphic',
    limitGraphic('floor', 4, ORANGE),
    0.55
  );

  await put(
    'equation',
    txt('At least 4 units', 36, ORANGE, 0, RULE_EQ_Y)
  );

  // 15 — Name the floor.

  await until(S(15));

  await put(
    'title',
    txt(
      'Lower limit · Floor',
      P ? 37 : 37,
      ORANGE,
      0,
      RULE_TITLE_Y
    )
  );

  // 16 — Five units satisfy the floor.

  await until(S(16));

  const floorGraphic = live.get('graphic');

  await play(
    new M.Transform(
      floorGraphic,
      limitGraphic('floor', 5, ORANGE),
      { runTime: 0.60 }
    )
  );

  await put(
    'equation',
    txt('5 > 4', 46, ORANGE, 0, RULE_EQ_Y)
  );

  // 17 — Negative multiplication produces the required direction.

  await until(S(17));

  await put(
    'equation',
    new M.VGroup(
      txt(
        '5 × (−1) < 4 × (−1)',
        P ? 30 : 31,
        INK,
        0,
        RULE_EQ_Y + 0.20
      ),
      txt(
        '−5 < −4',
        P ? 37 : 35,
        GREEN,
        0,
        RULE_EQ_Y - 0.52
      )
    )
  );

  // 18 — Nonpositive dual price.

  await until(S(18));

  await put(
    'result',
    ruleResult('Dual price ≤ 0', ORANGE)
  );

  // 19 — Exactly four units.

  await until(S(19));

  await clear();

  await put(
    'title',
    txt(
      'Exact limit · Equality',
      P ? 37 : 37,
      PURPLE,
      0,
      RULE_TITLE_Y
    )
  );

  await put(
    'graphic',
    limitGraphic('exact', 4, PURPLE),
    0.55
  );

  await put(
    'equation',
    txt('4 = 4', 46, PURPLE, 0, RULE_EQ_Y)
  );

  // 20 — An equality stays equal.

  await until(S(20));

  await put(
    'equation',
    new M.VGroup(
      txt(
        '4 × u = 4 × u',
        P ? 39 : 40,
        PURPLE,
        0,
        RULE_EQ_Y + 0.12
      ),
      txt(
        'For any resource price u',
        P ? 21 : 21,
        MUTED,
        0,
        RULE_EQ_Y - 0.56
      )
    )
  );

  // 21 — All price signs work.

  await until(S(21));

  const signY = RULE_RESULT_Y;

  function allSigns() {
    const parts = [];
    const gap = P ? 1.85 : 2.10;

    const items = [
      ['−', 'Negative'],
      ['0', 'Zero'],
      ['+', 'Positive']
    ];

    items.forEach(([symbol, name], i) => {
      const x = (i - 1) * gap;

      parts.push(
        rect(
          P ? 1.68 : 1.92,
          P ? 1.40 : 1.12,
          x,
          signY,
          PURPLE,
          0.09,
          1.5
        )
      );

      parts.push(
        txt(
          symbol,
          P ? 44 : 37,
          PURPLE,
          x,
          signY + 0.20,
          1.30
        )
      );

      parts.push(
        txt(
          name,
          P ? 18 : 17,
          INK,
          x,
          signY - 0.36,
          P ? 1.48 : 1.70
        )
      );
    });

    return new M.VGroup(...parts);
  }

  await put('result', allSigns());

  // 22 — Unrestricted price.

  await until(S(22));

  await put(
    'result',
    ruleResult('Unrestricted price', PURPLE)
  );

  // ─────────────────────────────────────────────
  // 23 — Final visual summary.
  // Only now display all three rules together.
  // ─────────────────────────────────────────────

  await until(S(23));

  await clear();

  await put(
    'summaryTitle',
    txt(
      'Resource limit → Price sign',
      P ? 34 : 37,
      INK,
      0,
      P ? 4.50 : 2.27
    )
  );

  await put(
    'context',
    txt(
      'When maximizing profit',
      P ? 22 : 20,
      MUTED,
      0,
      P ? 3.78 : 1.68,
      W,
      false
    )
  );

  function summaryCard(label, symbol, result, color, x, y) {
    const cw = P ? W - 0.10 : 3.77;
    const ch = P ? 2.02 : 3.48;

    const parts = [
      rect(cw, ch, x, y, color, 0.055, 1.8)
    ];

    if (P) {
      parts.push(
        rect(
          1.15,
          1.22,
          x - cw / 2 + 0.90,
          y,
          color,
          0.15,
          1.5
        ),
        txt(
          symbol,
          49,
          color,
          x - cw / 2 + 0.90,
          y,
          0.90
        ),
        txt(
          label,
          25,
          INK,
          x + 0.75,
          y + 0.47,
          cw - 2.1
        ),
        txt(
          result,
          32,
          color,
          x + 0.75,
          y - 0.36,
          cw - 2.1
        )
      );
    } else {
      parts.push(
        txt(label, 25, INK, x, y + 1.10, cw - 0.35),
        rect(1.38, 1.10, x, y + 0.18, color, 0.14, 1.5),
        txt(symbol, 52, color, x, y + 0.18, 1.0),
        txt('↓', 26, MUTED, x, y - 0.58, 1.0),
        txt(result, 29, color, x, y - 1.17, cw - 0.35)
      );
    }

    return new M.VGroup(...parts);
  }

  const summaryItems = [
    ['Cap', '≤', 'Price ≥ 0', BLUE],
    ['Floor', '≥', 'Price ≤ 0', ORANGE],
    ['Equality', '=', 'Any price allowed', PURPLE]
  ];

  const cards = summaryItems.map(
    ([label, symbol, result, color], i) => summaryCard(
      label,
      symbol,
      result,
      color,
      P ? 0 : (i - 1) * 4.0,
      P ? 2.05 - i * 2.30 : -0.45
    )
  );

  cards.forEach((card, i) => {
    live.set(`summary${i}`, card);
  });

  await play(
    new M.LaggedStart(
      cards.map(card => new M.FadeIn(card)),
      { lagRatio: 0.20, runTime: 0.90 }
    )
  );

  // End on an empty stage.

  await until(Math.max(S(23), E(23) - 0.40));
  await clear();
}
