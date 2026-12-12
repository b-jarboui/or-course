// STEP 06
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Responsive, sentence-synchronized scene.
  // Browser rendering requires verification in the course's live engine.

  const CYAN = C.cyan || '#38BDF8';
  const GOLD = C.amber || '#FBBF24';
  const PURPLE = C.violet || '#A78BFA';
  const ORANGE = '#FB923C';
  const GREEN = C.green || '#4ADE80';
  const RED = C.red || '#FB7185';
  const INK = C.ink;
  const MUTED = C.muted;
  const CARD = C.card;

  const W = Math.min(FW - 1.0, P ? 6.9 : 12.1);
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
      cornerRadius: 0.15,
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
        new M.FadeOut(live.get(key), { runTime: 0.28 })
      );

      live.delete(key);
    }

    if (animations.length) await play(...animations);
  }

  async function put(key, object, duration = 0.40) {
    await remove(key);

    live.set(key, object);

    await play(
      new M.FadeIn(object, { runTime: duration })
    );
  }

  async function clear() {
    await remove(...Array.from(live.keys()));
  }

  function arrow(x1, y1, x2, y2, color) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const head = 0.18;

    return new M.VGroup(
      line(x1, y1, x2, y2, color, 2.6),
      line(
        x2,
        y2,
        x2 - head * Math.cos(angle - Math.PI / 6),
        y2 - head * Math.sin(angle - Math.PI / 6),
        color,
        2.6
      ),
      line(
        x2,
        y2,
        x2 - head * Math.cos(angle + Math.PI / 6),
        y2 - head * Math.sin(angle + Math.PI / 6),
        color,
        2.6
      )
    );
  }

  // ─────────────────────────────────────────────
  // INTRODUCTION
  // ─────────────────────────────────────────────

  function relationship(a, b, color) {
    const parts = [];

    const cw = P ? W - 0.5 : 4.75;
    const ch = P ? 1.72 : 1.90;

    const ax = P ? 0 : -3.20;
    const ay = P ? 1.62 : 0;

    const bx = P ? 0 : 3.20;
    const by = P ? -1.62 : 0;

    parts.push(
      rect(cw, ch, ax, ay, color, 0.07, 2),
      txt(a, P ? 33 : 30, color, ax, ay, cw - 0.45),
      rect(cw, ch, bx, by, PURPLE, 0.08, 2),
      txt(b, P ? 33 : 30, PURPLE, bx, by, cw - 0.45)
    );

    parts.push(
      P
        ? arrow(0, ay - ch / 2 - 0.13, 0, by + ch / 2 + 0.13, MUTED)
        : arrow(ax + cw / 2 + 0.10, 0, bx - cw / 2 - 0.10, 0, MUTED)
    );

    return new M.VGroup(...parts);
  }

  // 0 — Resource limits determine price signs.

  await until(S(0));

  await put(
    'intro',
    relationship('Resource limits', 'Dual price signs', PURPLE),
    0.65
  );

  // 1 — Original variable signs determine dual rule directions.

  await until(S(1));

  await put(
    'intro',
    relationship('Variable signs', 'Dual rule directions', CYAN),
    0.60
  );

  // ─────────────────────────────────────────────
  // SIGNED QUANTITY SLIDER
  // ─────────────────────────────────────────────

  const SLIDER_Y = P ? 3.83 : 1.80;
  const SLIDER_HALF = P ? 2.65 : 3.20;

  const sliderX = q => (q / 2) * SLIDER_HALF;

  const EARN_Y = P ? 1.32 : 0.50;
  const RESOURCE_Y = P ? -0.72 : -0.55;

  const ZERO_X = P ? 0 : 2.42;
  const HALF_BAR = P ? 2.70 : 3.02;

  const BAR_SCALE = HALF_BAR / 8;
  const BAR_HEIGHT = P ? 0.44 : 0.35;

  const AXIS_Y = P ? -2.00 : -1.32;
  const RESULT_Y = P ? -3.64 : -2.28;

  const FORMULA_X = P ? 0 : -3.64;
  const FORMULA_W = P ? W - 0.55 : 4.75;

  const valueX = value => ZERO_X + value * BAR_SCALE;

  const signed = n => n < 0 ? `−${Math.abs(n)}` : `${n}`;

  const factor = n => n < 0 ? `(−${Math.abs(n)})` : `${n}`;

  function sliderTrack() {
    const parts = [];

    parts.push(
      line(
        -SLIDER_HALF,
        SLIDER_Y,
        SLIDER_HALF,
        SLIDER_Y,
        MUTED,
        4
      )
    );

    parts.push(
      arrow(
        -SLIDER_HALF,
        SLIDER_Y,
        -SLIDER_HALF - 0.23,
        SLIDER_Y,
        MUTED
      ),
      arrow(
        SLIDER_HALF,
        SLIDER_Y,
        SLIDER_HALF + 0.23,
        SLIDER_Y,
        MUTED
      )
    );

    for (const n of [-2, 0, 2]) {
      const x = sliderX(n);

      parts.push(
        line(
          x,
          SLIDER_Y - 0.12,
          x,
          SLIDER_Y + 0.12,
          MUTED,
          2
        ),
        txt(
          signed(n),
          P ? 21 : 19,
          MUTED,
          x,
          SLIDER_Y - 0.34,
          0.9
        )
      );
    }

    parts.push(
      txt(
        'Negative',
        P ? 19 : 18,
        MUTED,
        -SLIDER_HALF / 2,
        SLIDER_Y - 0.74,
        2.3,
        false
      ),
      txt(
        'Positive',
        P ? 19 : 18,
        MUTED,
        SLIDER_HALF / 2,
        SLIDER_Y - 0.74,
        2.3,
        false
      )
    );

    return new M.VGroup(...parts);
  }

  function sliderKnob(q) {
    const x = sliderX(q);

    const halo = new M.Dot({
      point: pos(x, SLIDER_Y),
      radius: P ? 0.32 : 0.25,
      color: CYAN
    });
    halo.setFill(CYAN, 0.19);

    const dot = new M.Dot({
      point: pos(x, SLIDER_Y),
      radius: P ? 0.145 : 0.12,
      color: CYAN
    });

    return new M.VGroup(halo, dot);
  }

  function sliderLabel(q) {
    return tag(
      `x = ${signed(q)}`,
      CYAN,
      sliderX(q),
      SLIDER_Y + (P ? 0.68 : 0.49),
      P ? 27 : 24
    );
  }

  async function moveSlider(q) {
    await remove('sliderLabel');

    const knob = live.get('sliderKnob');

    if (knob) {
      await play(
        new M.Transform(
          knob,
          sliderKnob(q),
          { runTime: 0.70 }
        )
      );
    } else {
      await put('sliderKnob', sliderKnob(q));
    }

    await put('sliderLabel', sliderLabel(q), 0.28);
  }

  // ─────────────────────────────────────────────
  // SHARED VALUE COMPARISON
  // Both bars use the same origin and scale.
  // Negative values extend leftward from zero.
  // ─────────────────────────────────────────────

  function rowLabel(name, rate, color, y, q = null) {
    const parts = [];

    const nameY = P ? y + 0.90 : y + 0.17;
    const formulaY = P ? y + 0.43 : y - 0.25;

    parts.push(
      txt(
        name,
        P ? 23 : 21,
        color,
        FORMULA_X,
        nameY,
        FORMULA_W
      )
    );

    if (q === null) {
      parts.push(
        txt(
          `${rate} coins per unit`,
          P ? 26 : 25,
          INK,
          FORMULA_X,
          formulaY,
          FORMULA_W
        )
      );
    } else {
      parts.push(
        txt(
          `${factor(q)} × ${rate} = ${signed(q * rate)}`,
          P ? 32 : 29,
          INK,
          FORMULA_X,
          formulaY,
          FORMULA_W
        )
      );
    }

    return new M.VGroup(...parts);
  }

  function barTrack(y) {
    return rect(
      HALF_BAR * 2,
      BAR_HEIGHT,
      ZERO_X,
      y,
      MUTED,
      0.045,
      1
    );
  }

  function valueBar(value, y, color) {
    const endpoint = valueX(value);
    const width = Math.max(0.02, Math.abs(value) * BAR_SCALE);

    const bar = new M.RoundedRectangle({
      width,
      height: BAR_HEIGHT,
      cornerRadius: 0.075,
      color,
      strokeWidth: 1.8
    });

    bar.setFill(color, 0.72);
    bar.moveTo(pos((ZERO_X + endpoint) / 2, y));

    const endGlow = new M.Dot({
      point: pos(endpoint, y),
      radius: P ? 0.16 : 0.13,
      color
    });
    endGlow.setFill(color, 0.27);

    const endDot = new M.Dot({
      point: pos(endpoint, y),
      radius: 0.055,
      color
    });

    return new M.VGroup(bar, endGlow, endDot);
  }

  function sharedTracks() {
    return new M.VGroup(
      barTrack(EARN_Y),
      barTrack(RESOURCE_Y),
      new M.DashedLine({
        start: pos(ZERO_X, EARN_Y + BAR_HEIGHT / 2 + 0.10),
        end: pos(ZERO_X, RESOURCE_Y - BAR_HEIGHT / 2 - 0.10),
        color: MUTED,
        strokeWidth: 1.5
      })
    );
  }

  function valueAxis(values) {
    const parts = [
      line(
        valueX(-8) - 0.10,
        AXIS_Y,
        valueX(8) + 0.10,
        AXIS_Y,
        MUTED,
        2.2
      )
    ];

    const ticks = Array.from(new Set([0, ...values]))
      .sort((a, b) => a - b);

    for (const value of ticks) {
      const x = valueX(value);

      parts.push(
        line(
          x,
          AXIS_Y - 0.09,
          x,
          AXIS_Y + 0.09,
          MUTED,
          1.8
        ),
        txt(
          signed(value),
          P ? 20 : 18,
          MUTED,
          x,
          AXIS_Y - 0.30,
          0.68
        )
      );
    }

    parts.push(
      txt(
        'Value (coins)',
        P ? 20 : 17,
        MUTED,
        ZERO_X,
        AXIS_Y - 0.72,
        3.1,
        false
      )
    );

    return new M.VGroup(...parts);
  }

  function axisMarker(value, color) {
    const x = valueX(value);

    const halo = new M.Dot({
      point: pos(x, AXIS_Y),
      radius: P ? 0.20 : 0.17,
      color
    });
    halo.setFill(color, 0.18);

    const dot = new M.Dot({
      point: pos(x, AXIS_Y),
      radius: P ? 0.085 : 0.075,
      color
    });

    return new M.VGroup(halo, dot);
  }

  function resultBox(equation, meaning, color) {
    const cw = P ? W - 0.1 : 5.7;
    const ch = P ? 1.42 : 0.88;
    const x = P ? 0 : -3.05;

    return new M.VGroup(
      rect(cw, ch, x, RESULT_Y, color, 0.09, 1.8),
      txt(
        equation,
        P ? 39 : 30,
        color,
        x,
        RESULT_Y + (P ? 0.25 : 0.15),
        cw - 0.35
      ),
      txt(
        meaning,
        P ? 21 : 17,
        color,
        x,
        RESULT_Y - (P ? 0.37 : 0.25),
        cw - 0.35
      )
    );
  }

  function directionBadge(s, color = CYAN) {
    return tag(
      s,
      color,
      0,
      P ? -5.02 : 2.70,
      P ? 24 : 22
    );
  }

  // 2 — One product earns three coins per unit.

  await until(S(2));

  await clear();

  await put(
    'variableIntro',
    txt(
      'Product x',
      P ? 44 : 43,
      CYAN,
      0,
      P ? 4.52 : 2.32
    )
  );

  await put(
    'tracks',
    sharedTracks(),
    0.50
  );

  await put(
    'earnLabel',
    rowLabel('Earnings', 3, GOLD, EARN_Y)
  );

  // 3 — Its resources are valued at four coins per unit.

  await until(S(3));

  await put(
    'resourceLabel',
    rowLabel('Resource value', 4, PURPLE, RESOURCE_Y)
  );

  // 4 — Set x = 2.

  await until(S(4));

  await remove('variableIntro');

  await put('sliderTrack', sliderTrack(), 0.50);

  const initialKnob = sliderKnob(2);
  const initialLabel = sliderLabel(2);

  live.set('sliderKnob', initialKnob);
  live.set('sliderLabel', initialLabel);

  await play(
    new M.FadeIn(initialKnob, { runTime: 0.40 }),
    new M.FadeIn(initialLabel, { runTime: 0.40 })
  );

  // 5 — Earnings: 2 × 3 = 6.

  await until(S(5));

  await put(
    'earnLabel',
    rowLabel('Earnings', 3, GOLD, EARN_Y, 2)
  );

  await put(
    'earnBar',
    valueBar(6, EARN_Y, GOLD),
    0.55
  );

  // 6 — Resource value: 2 × 4 = 8.

  await until(S(6));

  await put(
    'resourceLabel',
    rowLabel('Resource value', 4, PURPLE, RESOURCE_Y, 2)
  );

  await put(
    'resourceBar',
    valueBar(8, RESOURCE_Y, PURPLE),
    0.55
  );

  await put('axis', valueAxis([6, 8]), 0.30);

  const positiveMarkers = new M.VGroup(
    axisMarker(6, GOLD),
    axisMarker(8, PURPLE)
  );

  await put('markers', positiveMarkers, 0.30);

  // 7 — The resources cover the earnings.

  await until(S(7));

  await put(
    'result',
    resultBox('8 ≥ 6   ✓', 'Resources cover earnings', GREEN)
  );

  // 8 — Nonnegative original variables use at-least rules.

  await until(S(8));

  await put(
    'direction',
    directionBadge('x ≥ 0   →   Dual rule ≥', CYAN)
  );

  // ─────────────────────────────────────────────
  // NEGATIVE QUANTITY
  // ─────────────────────────────────────────────

  // 9 — Consider a variable that is nonpositive.

  await until(S(9));

  await remove(
    'result',
    'direction',
    'earnBar',
    'resourceBar',
    'axis',
    'markers',
    'earnLabel',
    'resourceLabel',
    'sliderLabel'
  );

  await put(
    'direction',
    directionBadge('Now consider x ≤ 0', CYAN)
  );

  // Move to the boundary of the nonpositive domain first.

  await moveSlider(0);

  await put(
    'earnLabel',
    rowLabel('Earnings', 3, GOLD, EARN_Y)
  );

  await put(
    'resourceLabel',
    rowLabel('Resource value', 4, PURPLE, RESOURCE_Y)
  );

  // 10 — A negative quantity can be a signed adjustment.

  await until(S(10));

  await put(
    'result',
    resultBox(
      'Signed adjustment',
      'A reduction, not negative trays',
      CYAN
    )
  );

  // 11 — Set x = −2.

  await until(S(11));

  await remove('result');

  await moveSlider(-2);

  // 12 — Earnings: (−2) × 3 = −6.

  await until(S(12));

  await put(
    'earnLabel',
    rowLabel('Earnings', 3, GOLD, EARN_Y, -2)
  );

  await put(
    'earnBar',
    valueBar(-6, EARN_Y, GOLD),
    0.55
  );

  // 13 — Resource value: (−2) × 4 = −8.

  await until(S(13));

  await put(
    'resourceLabel',
    rowLabel('Resource value', 4, PURPLE, RESOURCE_Y, -2)
  );

  await put(
    'resourceBar',
    valueBar(-8, RESOURCE_Y, PURPLE),
    0.55
  );

  await put(
    'axis',
    valueAxis([-8, -6]),
    0.30
  );

  await put(
    'markers',
    new M.VGroup(
      axisMarker(-6, GOLD),
      axisMarker(-8, PURPLE)
    ),
    0.30
  );

  // 14 — −8 is below −6.

  await until(S(14));

  await put(
    'result',
    resultBox('−8 < −6   ✕', 'Resources do not cover earnings', RED)
  );

  // 15 — The at-least coefficient rule fails.

  await until(S(15));

  await put(
    'direction',
    directionBadge('The at-least rule fails', RED)
  );

  await play(
    new M.Indicate(live.get('result'), {
      color: RED,
      runTime: 0.55
    })
  );

  // ─────────────────────────────────────────────
  // CORRECT THE RESOURCE COEFFICIENT
  // ─────────────────────────────────────────────

  // 16 — Try two coins per unit.

  await until(S(16));

  await remove(
    'result',
    'direction',
    'resourceLabel',
    'markers',
    'axis'
  );

  await put(
    'resourceLabel',
    rowLabel('Resource value', 2, PURPLE, RESOURCE_Y)
  );

  await put(
    'direction',
    directionBadge('Try 2 coins per unit', PURPLE)
  );

  // Fade the old value before revealing its replacement.

  await remove('resourceBar');

  // 17 — (−2) × 2 = −4.

  await until(S(17));

  await put(
    'resourceLabel',
    rowLabel('Resource value', 2, PURPLE, RESOURCE_Y, -2)
  );

  await put(
    'resourceBar',
    valueBar(-4, RESOURCE_Y, PURPLE),
    0.55
  );

  await put(
    'axis',
    valueAxis([-6, -4]),
    0.35
  );

  await put(
    'markers',
    new M.VGroup(
      axisMarker(-6, GOLD),
      axisMarker(-4, PURPLE)
    ),
    0.30
  );

  // 18 — −4 is greater than −6.

  await until(S(18));

  await put(
    'result',
    resultBox('−4 > −6   ✓', 'Resources cover earnings', GREEN)
  );

  // ─────────────────────────────────────────────
  // CONSTRAINT DIRECTION RULES
  // ─────────────────────────────────────────────

  const RULE_TITLE_Y = P ? 4.48 : 2.30;

  function signDiagram(kind, y) {
    const parts = [];
    const h = P ? 2.55 : 3.85;

    parts.push(
      line(-h, y, h, y, MUTED, 2.6),
      line(0, y - 0.14, 0, y + 0.14, MUTED, 2),
      txt('0', 23, MUTED, 0, y - 0.40, 0.6)
    );

    if (kind === 'positive' || kind === 'free') {
      parts.push(
        rect(
          h,
          0.23,
          h / 2,
          y,
          CYAN,
          0.35,
          1
        ),
        arrow(h - 0.45, y, h + 0.12, y, CYAN)
      );
    }

    if (kind === 'negative' || kind === 'free') {
      parts.push(
        rect(
          h,
          0.23,
          -h / 2,
          y,
          CYAN,
          0.35,
          1
        ),
        arrow(-h + 0.45, y, -h - 0.12, y, CYAN)
      );
    }

    parts.push(
      new M.Dot({
        point: pos(0, y),
        radius: 0.10,
        color: CYAN
      })
    );

    return new M.VGroup(...parts);
  }

  function fullRule(kind, revealResult = true) {
    const data = {
      positive: {
        heading: 'Nonnegative variable',
        condition: 'x ≥ 0',
        direction: '≥',
        wording: 'At least',
        color: CYAN
      },

      negative: {
        heading: 'Nonpositive variable',
        condition: 'x ≤ 0',
        direction: '≤',
        wording: 'At most',
        color: ORANGE
      },

      free: {
        heading: 'Free variable',
        condition: 'x is unrestricted',
        direction: '=',
        wording: 'Exactly',
        color: PURPLE
      }
    }[kind];

    const parts = [];

    parts.push(
      txt(
        data.heading,
        P ? 36 : 38,
        INK,
        0,
        RULE_TITLE_Y
      )
    );

    const conditionY = P ? 3.10 : 1.48;
    const diagramY = P ? 1.93 : 0.72;

    parts.push(
      txt(
        data.condition,
        P ? 41 : 37,
        CYAN,
        0,
        conditionY,
        W - 0.5
      ),
      signDiagram(kind, diagramY)
    );

    if (revealResult) {
      const boxY = P ? -1.50 : -1.32;
      const boxW = P ? W - 0.35 : 7.4;
      const boxH = P ? 3.05 : 1.75;

      parts.push(
        arrow(
          0,
          P ? 0.96 : 0.10,
          0,
          P ? 0.28 : -0.33,
          MUTED
        ),
        rect(
          boxW,
          boxH,
          0,
          boxY,
          data.color,
          0.08,
          2
        ),
        txt(
          'Dual constraint',
          P ? 27 : 23,
          INK,
          0,
          boxY + (P ? 1.00 : 0.51),
          boxW - 0.4
        ),
        txt(
          data.direction,
          P ? 75 : 55,
          data.color,
          0,
          boxY + (P ? 0.03 : -0.03),
          2.2
        ),
        txt(
          data.wording,
          P ? 33 : 26,
          data.color,
          0,
          boxY - (P ? 0.99 : 0.57),
          boxW - 0.4
        )
      );
    }

    return new M.VGroup(...parts);
  }

  // 19 — A nonpositive variable gives an at-most rule.

  await until(S(19));

  await clear();

  await put(
    'rule',
    fullRule('negative'),
    0.70
  );

  // 20 — A free variable can have either sign.

  await until(S(20));

  await put(
    'rule',
    fullRule('free', false),
    0.55
  );

  // Show the same cyan variable moving smoothly
  // from the negative side through zero to the positive side.

  const FREE_LINE_Y = P ? 1.93 : 0.72;
  const FREE_HALF = P ? 2.55 : 3.85;

  function freeDot(x) {
    const halo = new M.Dot({
      point: pos(x, FREE_LINE_Y),
      radius: 0.29,
      color: CYAN
    });
    halo.setFill(CYAN, 0.18);

    const dot = new M.Dot({
      point: pos(x, FREE_LINE_Y),
      radius: 0.12,
      color: CYAN
    });

    return new M.VGroup(halo, dot);
  }

  const movingDot = freeDot(-FREE_HALF * 0.72);

  await put('freeDot', movingDot, 0.25);

  await play(
    new M.Transform(
      movingDot,
      freeDot(FREE_HALF * 0.72),
      {
        runTime: Math.max(
          0.55,
          Math.min(1.35, E(20) - S(20) - 1.0)
        )
      }
    )
  );

  // 21 — Only equality works for both signs.

  await until(S(21));

  await remove('freeDot');

  await put(
    'rule',
    fullRule('free'),
    0.60
  );

  // ─────────────────────────────────────────────
  // 22 — Final three-rule summary.
  // ─────────────────────────────────────────────

  await until(S(22));

  await clear();

  await put(
    'summaryTitle',
    txt(
      'Variable sign → Dual rule',
      P ? 36 : 38,
      INK,
      0,
      P ? 4.55 : 2.35
    )
  );

  await put(
    'summaryContext',
    txt(
      'When maximizing profit',
      P ? 22 : 20,
      MUTED,
      0,
      P ? 3.85 : 1.78,
      W,
      false
    )
  );

  function summaryCard(condition, direction, wording, color, x, y) {
    const cw = P ? W - 0.12 : 3.78;
    const ch = P ? 2.10 : 3.55;

    const parts = [
      rect(cw, ch, x, y, color, 0.055, 1.8)
    ];

    if (P) {
      const left = x - cw * 0.24;
      const right = x + cw * 0.24;

      parts.push(
        txt(
          condition,
          29,
          CYAN,
          left,
          y + 0.30,
          cw * 0.44
        ),
        txt(
          'Original variable',
          16,
          MUTED,
          left,
          y - 0.37,
          cw * 0.43,
          false
        ),
        arrow(x - 0.27, y, x + 0.27, y, MUTED),
        txt(
          direction,
          55,
          color,
          right,
          y + 0.26,
          1.3
        ),
        txt(
          wording,
          23,
          color,
          right,
          y - 0.47,
          cw * 0.39
        )
      );
    } else {
      parts.push(
        txt(
          condition,
          34,
          CYAN,
          x,
          y + 1.17,
          cw - 0.38
        ),
        txt(
          'Original variable',
          17,
          MUTED,
          x,
          y + 0.67,
          cw - 0.38,
          false
        ),
        arrow(x, y + 0.36, x, y - 0.07, MUTED),
        txt(
          direction,
          61,
          color,
          x,
          y - 0.59,
          1.6
        ),
        txt(
          wording,
          27,
          color,
          x,
          y - 1.24,
          cw - 0.38
        )
      );
    }

    return new M.VGroup(...parts);
  }

  const ruleData = [
    ['x ≥ 0', '≥', 'At least', CYAN],
    ['x ≤ 0', '≤', 'At most', ORANGE],
    ['x is free', '=', 'Exactly', PURPLE]
  ];

  const summaries = ruleData.map(
    ([condition, direction, wording, color], i) => summaryCard(
      condition,
      direction,
      wording,
      color,
      P ? 0 : (i - 1) * 4.0,
      P ? 2.17 - i * 2.40 : -0.38
    )
  );

  summaries.forEach((object, i) => {
    live.set(`summary${i}`, object);
  });

  await play(
    new M.LaggedStart(
      summaries.map(object => new M.FadeIn(object)),
      {
        lagRatio: 0.22,
        runTime: 1.05
      }
    )
  );

  // Leave the stage completely empty for the next step.

  await until(Math.max(S(22), E(22) - 0.40));
  await clear();
}
