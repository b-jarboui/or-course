// STEP 09
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Read and Verify the Optimum — V11.
  // All 70 beats are synchronized to this step's narration.
  // The bakery, printing shop and application preview are drawn as vector
  // illustrations because external assets and the live application URL
  // were not supplied. Runtime playback has not been independently tested.

  const X = C.cyan || '#38D9F5';
  const Y = C.pink || '#F472B6';
  const GOLD = C.amber || '#F6C96B';
  const GREEN = C.green || '#55DDA2';
  const VIOLET = C.violet || '#A78BFA';
  const RED = C.red || '#F08080';
  const INK = C.ink || '#F1F5F9';
  const MUTED = C.muted || '#94A3B8';
  const CARD = C.card || '#152238';

  const POSTER = '#65D99B';
  const GREETING = '#41C9BE';
  const PAPER = '#F5F2E9';
  const WOOD = '#A87851';
  const WARM = '#EAC59A';
  const DARK = '#26384A';

  const W = FW - (P ? 0.9 : 1.6);
  const TOP = P ? 4.7 : 2.37;
  const LOW = P ? -4.65 : -2.55;

  const scene = new Map();

  // ------------------------------------------------------------
  // Drawing primitives
  // ------------------------------------------------------------

  const pt = (x, y) => [x, y, 0];
  const group = (...objects) => new M.VGroup(...objects.flat());

  function text(s, size, color, x, y, maxW = W - 0.4, bold = true) {
    const t = T(String(s), size, color, bold);
    const width = t.getWidth();

    if (width > maxW && width > 0) {
      t.scale(maxW / width);
    }

    t.moveTo(pt(x, y));
    return t;
  }

  function rect(x, y, w, h, color, fill = color,
                opacity = 0.12, radius = 0.14, strokeWidth = 1.5) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: Math.min(radius, w / 4, h / 4),
      color,
      strokeWidth
    });

    r.setFill(fill, opacity);
    r.moveTo(pt(x, y));
    return r;
  }

  function line(x1, y1, x2, y2, color = MUTED, strokeWidth = 2) {
    return new M.Line({
      start: pt(x1, y1),
      end: pt(x2, y2),
      color,
      strokeWidth
    });
  }

  function circle(x, y, radius, color, opacity = 1) {
    const c = new M.Circle({
      radius,
      color,
      strokeWidth: 1.2
    });

    c.setFill(color, opacity);
    c.moveTo(pt(x, y));
    return c;
  }

  function glow(x, y, radius, color) {
    return group(
      circle(x, y, radius * 1.8, color, 0.06),
      circle(x, y, radius * 1.35, color, 0.13),
      circle(x, y, radius, color, 1)
    );
  }

  function outline(x, y, w, h, color = GOLD) {
    return rect(x, y, w, h, color, color, 0.045, 0.12, 2.6);
  }

  function arrow(x1, y1, x2, y2, color = GOLD) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const d = 0.17;

    return group(
      line(x1, y1, x2, y2, color, 2.5),
      line(
        x2, y2,
        x2 - d * Math.cos(a - Math.PI / 6),
        y2 - d * Math.sin(a - Math.PI / 6),
        color, 2.5
      ),
      line(
        x2, y2,
        x2 - d * Math.cos(a + Math.PI / 6),
        y2 - d * Math.sin(a + Math.PI / 6),
        color, 2.5
      )
    );
  }

  function heading(s, color = MUTED) {
    return text(s, P ? 19 : 22, color, 0, TOP, W - 0.5);
  }

  function badge(s, color = GREEN, x = 0, y = LOW, width = W * 0.88) {
    const t = text(s, P ? 22 : 25, color, x, y, width - 0.45);
    const actualWidth = Math.min(width, t.getWidth() + 0.65);

    return group(
      rect(x, y, actualWidth, 0.65, color, color, 0.09, 0.2, 1.5),
      t
    );
  }

  function equation(label, formula, color = GOLD, y = LOW + 0.65) {
    const w = P ? W - 0.1 : Math.min(W - 0.2, 9.4);
    const h = P ? 1.65 : 1.4;

    return group(
      rect(0, y, w, h, color, CARD, 0.98, 0.2, 1.6),
      text(label, P ? 18 : 18, MUTED, 0, y + h * 0.28, w - 0.5),
      text(formula, P ? 31 : 36, color, 0, y - h * 0.12, w - 0.5)
    );
  }

  // Only one play() is ever active.
  // Every visible object is registered and removed before the next scene.
  // Groups are constructed only from objects that are not yet on screen.

  async function clear(...keys) {
    const names = keys.length ? keys : [...scene.keys()];
    const objects = [];

    for (const key of names) {
      if (scene.has(key)) {
        objects.push(scene.get(key));
        scene.delete(key);
      }
    }

    if (objects.length) {
      await play(
        ...objects.map(o => new M.FadeOut(o, { runTime: 0.34 }))
      );
    }
  }

  async function put(entries, runTime = 0.55) {
    await clear(...entries.map(([key]) => key));

    for (const [key, object] of entries) {
      scene.set(key, object);
    }

    if (entries.length) {
      await play(
        ...entries.map(([, o]) => new M.FadeIn(o, { runTime }))
      );
    }
  }

  async function set(key, object, runTime = 0.55) {
    await put([[key, object]], runTime);
  }

  async function pulse(key, color = GOLD) {
    if (scene.has(key)) {
      await play(
        new M.Indicate(scene.get(key), {
          color,
          runTime: 0.85
        })
      );
    }
  }

  async function fresh(entries) {
    await clear();
    await put(entries);
  }

  // ------------------------------------------------------------
  // Tableau component
  // ------------------------------------------------------------

  function tableau(headers, rows, values, options = {}) {
    const w = options.width || W;
    const cy = options.cy === undefined ? 0.3 : options.cy;
    const pitch = options.pitch || 0.73;
    const gainLabel = options.gainLabel || 'cⱼ − zⱼ';
    const rowCount = rows.length;

    const n = headers.length;
    const labelW = w * 0.19;
    const cellW = (w - labelW - 0.32) / n;
    const left = -w / 2;
    const labelX = left + labelW / 2 + 0.05;
    const cx = j => left + labelW + (j + 0.5) * cellW + 0.08;

    const height = pitch * (rowCount + 2) + 0.35;
    const hy = cy + height / 2 - pitch * 0.62;
    const ry = i => hy - (i + 1) * pitch;
    const gy = ry(rowCount - 1) - pitch;
    const base = [];

    const colorFor = v => {
      if (v === 'x') return X;
      if (v === 'y') return Y;
      if (v === 'a') return POSTER;
      if (v === 'b') return GREETING;
      return MUTED;
    };

    base.push(
      rect(0, cy, w, height, MUTED, CARD, 0.97, 0.2, 1.2),
      rect(
        0, hy, w - 0.12, pitch * 0.84,
        MUTED, MUTED, 0.075, 0.08, 0.5
      )
    );

    base.push(
      text('Basic', P ? 15 : 20, MUTED, labelX, hy, labelW - 0.18)
    );

    headers.forEach((h, j) => {
      base.push(
        text(
          h, P ? 19 : 24,
          h === 'RHS' ? GOLD : colorFor(h),
          cx(j), hy, cellW * 0.83
        )
      );
    });

    base.push(
      line(
        left + labelW, cy - height / 2 + 0.13,
        left + labelW, cy + height / 2 - 0.13,
        MUTED, 1.3
      ),
      line(
        cx(n - 1) - cellW / 2, cy - height / 2 + 0.13,
        cx(n - 1) - cellW / 2, cy + height / 2 - 0.13,
        GOLD, 1.3
      )
    );

    values.forEach((row, i) => {
      if (i % 2 === 0) {
        base.push(
          rect(
            0, ry(i), w - 0.14, pitch * 0.88,
            MUTED, MUTED, 0.035, 0.06, 0.5
          )
        );
      }

      row.forEach((v, j) => {
        base.push(
          text(
            String(v).replace('-', '−'),
            P ? 25 : 29,
            j === n - 1 ? GOLD : INK,
            cx(j), ry(i), cellW * 0.82
          )
        );
      });
    });

    base.push(
      line(
        left + 0.15, gy + pitch / 2,
        -left - 0.15, gy + pitch / 2,
        MUTED, 1.6
      ),
      text(gainLabel, P ? 14 : 18, MUTED, labelX, gy, labelW - 0.15)
    );

    function rowLabels(names) {
      return group(
        names.map((name, i) =>
          text(name, P ? 23 : 28, colorFor(name),
            labelX, ry(i), labelW - 0.2)
        )
      );
    }

    function gains(nums) {
      return group(
        nums.map((v, j) => {
          const c = v > 0 ? GREEN : v < 0 ? RED : MUTED;

          return text(
            v > 0 ? '+' + v : String(v).replace('-', '−'),
            P ? 23 : 27, c, cx(j), gy, cellW * 0.8
          );
        })
      );
    }

    function cell(i, j, color = GOLD) {
      return outline(cx(j), ry(i), cellW * 0.88, pitch * 0.84, color);
    }

    function column(j, color = GOLD) {
      const top = hy + pitch * 0.43;
      const bottom = gy - pitch * 0.43;

      return outline(
        cx(j), (top + bottom) / 2,
        cellW * 0.92, top - bottom, color
      );
    }

    function basic(i, color = GOLD) {
      return outline(labelX, ry(i), labelW - 0.17, pitch * 0.82, color);
    }

    return {
      base: group(base),
      labels: rowLabels(rows),
      rowLabels,
      gains,
      cell,
      column,
      basic,
      cx,
      ry,
      gy,
      hy,
      pitch,
      cellW,
      labelX
    };
  }

  // ------------------------------------------------------------
  // Bakery illustration
  // ------------------------------------------------------------

  function tray(x, y, w, color, rich = false) {
    const h = w * 0.53;
    const parts = [
      rect(x + 0.035, y - 0.065, w, h, DARK, DARK, 0.35, 0.12, 0.5),
      rect(x, y, w, h, color, color, 0.19, 0.12, 2),
      rect(x, y + 0.015, w * 0.87, h * 0.72,
        color, DARK, 0.78, 0.1, 0.8)
    ];

    // Stylized baked goods on the tray.
    for (let k = 0; k < 3; k++) {
      const bx = x + (k - 1) * w * 0.25;

      parts.push(
        rect(bx, y + h * 0.02, w * 0.18, h * 0.49,
          rich ? '#AA674B' : '#D39A58',
          rich ? '#BB785C' : '#E8B678',
          1, 0.075, 0.8),
        line(
          bx - w * 0.045, y + h * 0.08,
          bx + w * 0.045, y - h * 0.035,
          '#8B593B', 1.2
        )
      );

      if (rich) {
        parts.push(
          circle(bx - w * 0.025, y + h * 0.095, w * 0.019, '#704530'),
          circle(bx + w * 0.033, y - h * 0.06, w * 0.016, '#704530')
        );
      }
    }

    return group(parts);
  }

  const BY = P ? 2.35 : 0.95;
  const BW = P ? W - 0.05 : W - 0.1;
  const BH = P ? 3.3 : 2.48;

  function bakeryBackdrop() {
    const parts = [
      rect(0, BY, BW, BH, WARM, CARD, 0.97, 0.23, 1.2),
      rect(0, BY + BH * 0.17, BW - 0.13, BH * 0.61,
        WOOD, WARM, 0.095, 0.16, 0.5)
    ];

    // Warm window and bakery shelves.
    const wx = -BW * 0.35;
    const wy = BY + BH * 0.23;
    const ww = BW * 0.18;
    const wh = BH * 0.34;

    parts.push(
      rect(wx, wy, ww, wh, WARM, '#F5DBB1', 0.35, 0.1, 1.4),
      line(wx, wy - wh / 2, wx, wy + wh / 2, WARM, 1.5),
      line(wx - ww / 2, wy, wx + ww / 2, wy, WARM, 1.5)
    );

    for (let row = 0; row < 2; row++) {
      const sy = BY + BH * 0.32 - row * BH * 0.19;
      const sx = BW * 0.32;

      parts.push(
        line(sx - BW * 0.11, sy - 0.12,
          sx + BW * 0.11, sy - 0.12, WOOD, 3)
      );

      for (let k = 0; k < 3; k++) {
        parts.push(
          rect(sx + (k - 1) * BW * 0.06, sy + 0.025,
            BW * 0.043, BH * 0.1,
            WARM, WARM, 0.27, 0.04, 0.7)
        );
      }
    }

    // Polished wooden counter.
    const counterY = BY - BH * 0.23;

    parts.push(
      rect(0, counterY - 0.08, BW - 0.13, BH * 0.38,
        WOOD, WOOD, 0.65, 0.13, 1.1),
      rect(0, counterY + BH * 0.12, BW - 0.13, BH * 0.085,
        WARM, WARM, 0.8, 0.04, 0.8),
      line(-BW * 0.43, counterY - 0.15,
        BW * 0.43, counterY - 0.15, '#D5A578', 1),
      line(-BW * 0.42, counterY - 0.29,
        BW * 0.42, counterY - 0.29, '#815C40', 1)
    );

    parts.push(
      text('BAKERY', P ? 18 : 21, WARM,
        0, BY + BH * 0.33, BW * 0.32)
    );

    return group(parts);
  }

  function bakeryTrays() {
    const gap = BW / 5.8;
    const tw = gap * 0.86;
    const ty = BY - BH * 0.08;

    return Array.from({ length: 5 }, (_, i) =>
      tray((i - 2) * gap, ty, tw, i === 4 ? Y : X, i === 4)
    );
  }

  function bakeryLabels() {
    const gap = BW / 5.8;
    const y = BY - BH * 0.38;

    return group(
      text('4 standard trays', P ? 19 : 24, X,
        -gap * 0.5, y, gap * 3.7),
      text('1 rich tray', P ? 17 : 22, Y,
        gap * 2, y, gap * 1.6)
    );
  }

  function resourceMeter(label, total, used, color, formula, caption) {
    const y = P ? -0.85 : -1.45;
    const w = P ? W - 0.1 : Math.min(W - 0.1, 9.5);
    const h = P ? 2.7 : 2.05;
    const parts = [
      rect(0, y, w, h, color, CARD, 0.98, 0.2, 1.6),
      text(label, P ? 21 : 22, color,
        0, y + h * 0.36, w - 0.4),
      text(formula, P ? 29 : 33, INK,
        0, y + h * 0.1, w - 0.5)
    ];

    const spacing = Math.min(P ? 0.95 : 1.12, (w - 0.6) / total);
    const sy = y - h * 0.13;

    for (let i = 0; i < total; i++) {
      const x = (i - (total - 1) / 2) * spacing;
      const active = i < used;
      const isMixer = label === 'Mixer';
      const fillColor = isMixer
        ? (i < 4 ? X : Y)
        : color;

      parts.push(
        rect(x, sy, spacing * 0.81, P ? 0.55 : 0.43,
          active && isMixer ? fillColor : color,
          active ? (isMixer ? fillColor : MUTED) : color,
          active ? (isMixer ? 0.72 : 0.045) : 0.65,
          0.08, 1.5)
      );

      if (active) {
        parts.push(
          text('✓', P ? 16 : 17,
            isMixer ? INK : MUTED,
            x, sy, spacing * 0.55)
        );
      }
    }

    parts.push(
      text(caption, P ? 17 : 19, color,
        0, y - h * 0.36, w - 0.45)
    );

    return group(parts);
  }

  // Countdown ring with no numeric timer.
  // Its segments disappear across the duration of the pause sentence.

  function questionCard(formula) {
    const y = P ? -1.55 : -1.45;
    const w = P ? W - 0.1 : 10;
    const h = P ? 2.1 : 1.9;
    const ringX = w / 2 - 0.85;
    const formulaX = -0.55;

    return {
      card: group(
        rect(0, y, w, h, GOLD, CARD, 0.98, 0.2, 1.8),
        text('YOUR TURN', P ? 19 : 21, GOLD,
          formulaX, y + 0.46, w - 2.1),
        text(formula, P ? 32 : 39, INK,
          formulaX, y - 0.16, w - 2.1),
        circle(ringX, y, 0.39, MUTED, 0.035)
      ),
      segments: Array.from({ length: 24 }, (_, i) => {
        const a = new M.Arc({
          radius: 0.39,
          startAngle: Math.PI / 2 + i * Math.PI * 2 / 24,
          angle: Math.PI * 2 / 24 * 0.76,
          color: GOLD,
          strokeWidth: 4
        });

        a.moveTo(
          pt(
            ringX + 0.39 * Math.cos(
              Math.PI / 2 + (i + 0.38) * Math.PI * 2 / 24
            ),
            y + 0.39 * Math.sin(
              Math.PI / 2 + (i + 0.38) * Math.PI * 2 / 24
            )
          )
        );

        return a;
      })
    };
  }

  async function countdown(i, formula) {
    const q = questionCard(formula);
    await set('calculation', q.card, 0.3);

    await play(
      ...q.segments.map(a => new M.FadeIn(a, { runTime: 0.22 }))
    );

    await play(
      new M.LaggedStart(
        [...q.segments].reverse().map(a => new M.FadeOut(a)),
        {
          lagRatio: 0.8,
          runTime: Math.max(0.25, E(i) - S(i) - 0.9)
        }
      )
    );
  }

  // ============================================================
  // 00–08: Read the final bakery tableau
  // ============================================================

  const bakeryTable = tableau(
    ['x', 'y', 's₁', 's₂', 's₃', 'RHS'],
    ['x', 'y', 's₂'],
    [
      [1, 0, 1, 0, 0, 4],
      [0, 1, -1, 0, 1, 1],
      [0, 0, 1, 1, -1, 2]
    ],
    {
      cy: P ? 1.25 : 0.25,
      pitch: P ? 0.92 : 0.76
    }
  );

  await until(S(0));
  await put([
    ['heading', heading('VERIFY THE SOLUTION', GOLD)],
    ['table', bakeryTable.base],
    ['labels', bakeryTable.labels],
    ['gains', bakeryTable.gains([0, 0, -1, 0, -2])]
  ]);

  await until(S(1));
  await set('note', badge('Final simplex tableau', GREEN));

  await until(S(2));
  await set('highlight', bakeryTable.column(5, GOLD));

  await until(S(3));
  await set('highlight', group(
    bakeryTable.cell(0, 5, X),
    bakeryTable.cell(1, 5, Y),
    bakeryTable.basic(0, X),
    bakeryTable.basic(1, Y)
  ));

  await until(S(4));
  await set('note', group(
    text('x = 4', P ? 36 : 41, X, -W * 0.22, LOW, W * 0.4),
    text('y = 1', P ? 36 : 41, Y, W * 0.22, LOW, W * 0.4)
  ));

  await until(S(5));
  await set('note', group(
    text('4 standard trays', P ? 24 : 30, X,
      -W * 0.24, LOW, W * 0.46),
    text('1 rich tray', P ? 24 : 30, Y,
      W * 0.24, LOW, W * 0.46)
  ));

  await until(S(6));
  await put([
    ['highlight', group(
      bakeryTable.cell(2, 5, GREEN),
      bakeryTable.basic(2, GREEN)
    )],
    ['note', badge('s₂ = 2  ·  Rich dough left unused', GREEN)]
  ]);

  await until(S(7));
  await put([
    ['highlight', group(
      bakeryTable.column(2, MUTED),
      bakeryTable.column(4, MUTED)
    )],
    ['note', group(
      text('s₁ = 0', P ? 30 : 35, MUTED,
        -W * 0.23, LOW, W * 0.42),
      text('s₃ = 0', P ? 30 : 35, MUTED,
        W * 0.23, LOW, W * 0.42)
    )]
  ]);

  await until(S(8));
  await clear();

  const trays = bakeryTrays();

  await put([
    ['bakery', bakeryBackdrop()],
    ['trays', group(trays)],
    ['trayLabels', bakeryLabels()],
    ['heading', heading('THE BAKER’S PLAN', GREEN)],
    ['resource', resourceMeter(
      'Standard dough', 4, 4, X,
      's₁ = 0', 'All standard dough used'
    )]
  ]);

  // ============================================================
  // 09–13: Verify the three physical resource limits
  // ============================================================

  await until(S(9));
  await set('heading', heading('CHECK EACH LIMIT', GOLD));

  await until(S(10));
  await set('resource', resourceMeter(
    'Mixer', 5, 5, VIOLET,
    '4 + 1 = 5', 'All mixer slots used'
  ));

  await until(S(11));
  await set('resource', resourceMeter(
    'Standard dough', 4, 4, X,
    '4 ≤ 4', 'No standard dough remains'
  ));

  await until(S(12));
  await set('resource', resourceMeter(
    'Rich dough', 3, 1, Y,
    '3 − 1 = 2', 'Two portions remain'
  ));

  await until(S(13));
  await set('note', badge(
    '✓  Matches s₂ = 2 in the tableau',
    GREEN, 0, P ? -3.0 : -2.83
  ));

  // ============================================================
  // 14–21: Calculate and celebrate the optimum
  // ============================================================

  await until(S(14));
  await clear('resource', 'note');
  await put([
    ['heading', heading('NOW CHECK THE PROFIT', GOLD)],
    ['calculation', equation(
      'How many coins?', '3 × 4 + 2 × 1 = ?', GOLD,
      P ? -1.25 : -1.45
    )]
  ]);

  await until(S(15));
  await countdown(15, '3 × 4 + 2 × 1 = ?');

  await until(S(16));
  await set('calculation', equation(
    'Standard trays', '4 × 3 = 12 coins', X,
    P ? -1.25 : -1.45
  ));

  await until(S(17));
  await set('calculation', equation(
    'Rich trays', '1 × 2 = 2 coins', Y,
    P ? -1.25 : -1.45
  ));

  await until(S(18));
  await set('calculation', equation(
    'Total profit', '12 + 2 = 14 coins', GOLD,
    P ? -1.25 : -1.45
  ));

  function resultBadge(value, label, color, index) {
    const x = P ? 0 : (index - 1) * W / 3;
    const y = P ? -0.35 - index * 1.5 : -1.48;
    const w = P ? W - 0.4 : W / 3 - 0.25;
    const h = P ? 1.3 : 1.85;

    return group(
      rect(x, y, w, h, color, CARD, 0.97, 0.2, 1.8),
      text(value, P ? 35 : 47, color,
        x, y + h * 0.16, w - 0.4),
      text(label, P ? 18 : 21, INK,
        x, y - h * 0.25, w - 0.35)
    );
  }

  await until(S(19));
  await clear('calculation');
  await set('heading', heading('THE OPTIMAL PLAN', GREEN));

  const resultBadges = [
    resultBadge('4', 'Standard trays', X, 0),
    resultBadge('1', 'Rich tray', Y, 1),
    resultBadge('14', 'Coins of profit', GOLD, 2)
  ];

  resultBadges.forEach((b, i) => scene.set('result' + i, b));

  await play(
    new M.LaggedStart(
      resultBadges.map(b => new M.FadeIn(b)),
      { lagRatio: 0.35, runTime: 1.5 }
    )
  );

  await until(S(20));
  await pulse('result2', GOLD);

  await until(S(21));
  await play(
    new M.LaggedStart(
      [0, 1, 2].map(i =>
        new M.Indicate(scene.get('result' + i), {
          color: [X, Y, GOLD][i]
        })
      ),
      { lagRatio: 0.3, runTime: 1.5 }
    )
  );

  // ------------------------------------------------------------
  // Printing-shop drawing components
  // ------------------------------------------------------------

  function poster(x, y, w = 1.5) {
    const h = w * 1.24;

    return group(
      rect(x + 0.045, y - 0.05, w, h,
        DARK, DARK, 0.4, 0.08, 0.5),
      rect(x, y, w, h, POSTER, PAPER, 1, 0.07, 1.5),
      rect(x, y + h * 0.045, w * 0.87, h * 0.76,
        POSTER, '#164B3D', 1, 0.035, 0.6),
      circle(x + w * 0.21, y + h * 0.22, w * 0.105,
        GOLD, 0.95),
      rect(x - w * 0.13, y - h * 0.07, w * 0.26, h * 0.37,
        POSTER, POSTER, 0.75, 0.11, 0.5),
      rect(x + w * 0.12, y - h * 0.1, w * 0.24, h * 0.31,
        '#A5E7B1', '#A5E7B1', 0.9, 0.11, 0.5),
      line(x - w * 0.28, y - h * 0.42,
        x + w * 0.28, y - h * 0.42, POSTER, 2)
    );
  }

  function greeting(x, y, w = 1.3) {
    const h = w * 0.86;

    return group(
      rect(x + 0.055, y - 0.045, w, h,
        DARK, DARK, 0.4, 0.08, 0.5),
      rect(x, y, w, h, GREETING, PAPER, 1, 0.06, 1.4),
      rect(x, y, w * 0.87, h * 0.83,
        GREETING, '#1B7775', 0.98, 0.05, 0.8),
      circle(x, y + h * 0.07, h * 0.27, GREETING, 0.25),
      circle(x, y + h * 0.09, h * 0.15, PAPER, 0.95),
      text('HELLO', 14, PAPER, x, y - h * 0.27, w * 0.69)
    );
  }

  function sheet(x, y, w = 0.92) {
    const h = w * 1.27;

    return group(
      rect(x + 0.035, y - 0.045, w, h,
        DARK, DARK, 0.4, 0.06, 0.5),
      rect(x, y, w, h, '#CFD8E0', PAPER, 1, 0.045, 1),
      line(x - w * 0.29, y + h * 0.24,
        x + w * 0.23, y + h * 0.24, '#D7D9D6', 1),
      line(x - w * 0.29, y + h * 0.12,
        x + w * 0.29, y + h * 0.12, '#D7D9D6', 1)
    );
  }

  function printer(x, y, w = 2.6) {
    return group(
      rect(x, y + w * 0.23, w * 0.48, w * 0.47,
        MUTED, PAPER, 0.95, 0.04, 0.7),
      rect(x, y, w, w * 0.51,
        '#8CA2B7', '#61768B', 1, 0.12, 1.5),
      rect(x, y + w * 0.17, w * 0.92, w * 0.17,
        '#CAD6E0', '#ADBCCB', 1, 0.05, 0.6),
      rect(x, y - w * 0.065, w * 0.7, w * 0.13,
        DARK, DARK, 1, 0.04, 0.5),
      rect(x, y - w * 0.25, w * 0.72, w * 0.21,
        MUTED, '#8195A7', 1, 0.06, 0.8),
      rect(x, y - w * 0.15, w * 0.5, w * 0.22,
        PAPER, PAPER, 0.98, 0.025, 0.5),
      glow(x + w * 0.36, y + w * 0.15, w * 0.025, GREEN)
    );
  }

  function shopFront() {
    const cy = P ? 0.35 : 0.05;
    const w = W - 0.12;
    const h = P ? 7.2 : 4.9;
    const parts = [
      rect(0, cy, w, h, WARM, CARD, 0.99, 0.24, 1.3),
      rect(0, cy + h * 0.2, w - 0.14, h * 0.57,
        WARM, '#AE8966', 0.2, 0.12, 0.5)
    ];

    // Street-facing windows.
    for (const side of [-1, 1]) {
      const x = side * w * 0.34;
      const wy = cy + h * 0.07;
      const ww = w * 0.22;
      const wh = h * 0.41;

      parts.push(
        rect(x, wy, ww, wh, WARM, '#B6D3D9', 0.18, 0.08, 1.2),
        rect(x - ww * 0.23, wy - wh * 0.1,
          ww * 0.27, wh * 0.51, MUTED, MUTED, 0.3, 0.04, 0.5),
        rect(x + ww * 0.14, wy - wh * 0.18,
          ww * 0.26, wh * 0.35, MUTED, MUTED, 0.21, 0.04, 0.5),
        line(x, wy - wh / 2, x, wy + wh / 2, WARM, 1.5),
        line(x - ww / 2, wy, x + ww / 2, wy, WARM, 1.5)
      );
    }

    const awningY = cy + h * 0.27;

    for (let i = 0; i < 9; i++) {
      const aw = (w - 0.2) / 9;

      parts.push(
        rect((i - 4) * aw, awningY, aw + 0.015, h * 0.1,
          i % 2 ? WARM : POSTER,
          i % 2 ? WARM : '#337E64',
          0.94, 0.025, 0.5)
      );
    }

    parts.push(
      rect(0, cy + h * 0.405, w * 0.65, h * 0.13,
        POSTER, '#173F35', 1, 0.11, 1.5),
      text('PRINT SHOP', P ? 27 : 34, PAPER,
        0, cy + h * 0.405, w * 0.59)
    );

    const counterY = cy - h * 0.25;

    parts.push(
      rect(0, counterY, w * 0.83, h * 0.23,
        WOOD, WOOD, 0.83, 0.13, 1.3),
      rect(0, counterY + h * 0.105, w * 0.87, h * 0.055,
        WARM, WARM, 0.92, 0.05, 0.8),
      printer(0, counterY + h * 0.22, P ? 2.65 : 2.85),
      line(-w * 0.4, counterY - h * 0.035,
        w * 0.4, counterY - h * 0.035, WARM, 1.2)
    );

    return group(parts);
  }

  const PROD_X = W * 0.265;
  const PROD_Y = P ? 1.1 : 0.55;
  const PROD_W = P ? W * 0.43 : W * 0.385;
  const PROD_H = P ? 4.8 : 3.9;

  function productCard(isPoster) {
    const x = isPoster ? -PROD_X : PROD_X;
    const color = isPoster ? POSTER : GREETING;

    return group(
      rect(x, PROD_Y, PROD_W, PROD_H,
        color, CARD, 0.98, 0.21, 1.5),
      isPoster
        ? poster(x, PROD_Y + 0.3, P ? 1.63 : 1.77)
        : greeting(x, PROD_Y + 0.15, P ? 1.78 : 2.0),
      text(isPoster ? 'Poster' : 'Greeting card',
        P ? 24 : 28, color,
        x, PROD_Y - PROD_H * 0.36, PROD_W - 0.3)
    );
  }

  function priceTag(isPoster) {
    const x = isPoster ? -PROD_X : PROD_X;
    const color = isPoster ? POSTER : GREETING;
    const y = P ? -2.12 : -1.95;
    const w = PROD_W - 0.12;

    return group(
      rect(x, y, w, 0.82, color, CARD, 0.98, 0.16, 1.4),
      circle(x - w * 0.31, y, 0.13, GOLD, 0.95),
      text(isPoster ? '5 coins' : '3 coins',
        P ? 26 : 32, GOLD,
        x + 0.18, y, w - 0.6)
    );
  }

  // ============================================================
  // 22–30: Introduce the printing shop and its products
  // ============================================================

  await until(S(22));
  await fresh([
    ['shop', shopFront()]
  ]);

  await until(S(23));
  await set('heading', heading('A SMALLER SIMPLEX EXAMPLE', POSTER));

  await until(S(24));
  await pulse('shop', WARM);

  await until(S(25));
  await fresh([
    ['heading', heading('TWO PRODUCTS', POSTER)],
    ['poster', productCard(true)],
    ['greeting', productCard(false)]
  ]);

  await until(S(26));
  await set('decision', text(
    '?', P ? 66 : 58, GOLD,
    0, P ? -2.0 : -2.05, 0.8
  ));

  await until(S(27));
  await set('decision', badge(
    'How many of each today?', GOLD,
    0, P ? -3.5 : -2.56
  ));

  await until(S(28));
  await clear('decision');
  await set('priceA', priceTag(true));

  await until(S(29));
  await set('priceB', priceTag(false));

  await until(S(30));
  await pulse('priceA', GOLD);

  await set('comparison', badge(
    'Poster earns 2 more coins',
    POSTER, 0, P ? -3.5 : -2.8
  ));

  // ------------------------------------------------------------
  // Paper shelf
  // ------------------------------------------------------------

  const SHELF_Y = P ? 2.05 : 0.8;
  const SHEET_W = P ? 1.04 : 1.15;
  const SHEET_GAP = P ? 1.47 : 1.9;

  function paperShelf() {
    const w = P ? W - 0.2 : 9.6;
    const h = P ? 2.7 : 2.5;

    return group(
      rect(0, SHELF_Y, w, h, WARM, CARD, 0.97, 0.2, 1.5),
      rect(0, SHELF_Y - h * 0.31, w - 0.12, 0.2,
        WARM, WOOD, 0.9, 0.04, 1),
      text('Paper shelf', P ? 22 : 24, WARM,
        0, SHELF_Y + h * 0.36, w - 0.5)
    );
  }

  const sheetX = i => (i - 1.5) * SHEET_GAP;

  function sharedPaper() {
    const y = P ? 0.4 : 0.35;
    const parts = [
      rect(0, y, W - 0.3, P ? 3.5 : 3.15,
        POSTER, CARD, 0.97, 0.2, 1.6),
      text('Shared paper supply', P ? 23 : 26, MUTED,
        0, y + 1.12, W - 0.7)
    ];

    for (let i = 0; i < 4; i++) {
      parts.push(sheet(sheetX(i), y - 0.1, SHEET_W));
    }

    parts.push(
      text('At most 4 products', P ? 25 : 29, GREEN,
        0, y - 1.18, W - 0.6)
    );

    return group(parts);
  }

  // ============================================================
  // 31–35: Establish the one shared constraint
  // ============================================================

  await until(S(31));
  await fresh([
    ['heading', heading('THE PAPER LIMIT', GOLD)],
    ['shelf', paperShelf()]
  ]);

  await until(S(32));
  const sheets = Array.from({ length: 4 }, (_, i) =>
    sheet(sheetX(i), SHELF_Y - 0.1, SHEET_W)
  );

  sheets.forEach((s, i) => scene.set('sheet' + i, s));

  await play(
    new M.LaggedStart(
      sheets.map(s => new M.FadeIn(s)),
      { lagRatio: 0.22, runTime: 1.45 }
    )
  );

  await set('note', badge(
    '4 sheets available', GOLD, 0, P ? -0.05 : -1.25
  ));

  await until(S(33));

  const useY = P ? -1.9 : -1.8;
  const useX = P ? 1.85 : 2.7;
  const destW = P ? 0.9 : 0.86;

  await clear('note');

  await put([
    ['sampleA', group(
      poster(-useX + 0.65, useY + 0.12, destW),
      text('Poster', P ? 18 : 19, POSTER,
        -useX, useY - 0.82, 2.8)
    )],
    ['sampleB', group(
      greeting(useX + 0.65, useY + 0.12, destW),
      text('Card', P ? 18 : 19, GREETING,
        useX, useY - 0.82, 2.8)
    )]
  ]);

  await play(
    new M.Transform(
      sheets[0],
      sheet(-useX - 0.65, useY + 0.12, destW * 0.8),
      { pathArc: 0.25, runTime: 0.9 }
    ),
    new M.Transform(
      sheets[3],
      sheet(useX - 0.65, useY + 0.12, destW * 0.8),
      { pathArc: -0.25, runTime: 0.9 }
    )
  );

  await put([
    ['useArrowA', arrow(
      -useX - 0.23, useY + 0.12,
      -useX + 0.14, useY + 0.12, POSTER
    )],
    ['useArrowB', arrow(
      useX - 0.23, useY + 0.12,
      useX + 0.14, useY + 0.12, GREETING
    )]
  ], 0.3);

  await until(S(34));
  await fresh([
    ['heading', heading('ONE SHARED LIMIT', GOLD)],
    ['paperSupply', sharedPaper()]
  ]);

  await until(S(35));
  await set('note', badge(
    'Largest profit  ·  4 sheets',
    GOLD, 0, P ? -2.45 : -2.2
  ));

  // ------------------------------------------------------------
  // Mathematical model card
  // ------------------------------------------------------------

  const MODEL_CY = P ? 0.25 : 0.05;
  const MODEL_W = P ? W - 0.12 : Math.min(W - 0.12, 10.6);
  const MODEL_H = P ? 7.15 : 4.95;

  const MY = P
    ? [2.75, 1.5, 0.2, -0.98, -2.15, -2.72]
    : [1.64, 0.91, 0.11, -0.65, -1.35, -1.9];

  function modelBackground() {
    return group(
      rect(0, MODEL_CY, MODEL_W, MODEL_H,
        POSTER, CARD, 0.99, 0.23, 1.5),
      text('PRINTING SHOP MODEL', P ? 21 : 23, MUTED,
        0, MODEL_CY + MODEL_H / 2 - 0.33, MODEL_W - 0.5)
    );
  }

  function modelRow(label, formula, y, color = INK) {
    if (P) {
      return group(
        text(label, 16, MUTED, 0, y + 0.31, MODEL_W - 0.5),
        text(formula, 30, color, 0, y - 0.12, MODEL_W - 0.5)
      );
    }

    return group(
      text(label, 18, MUTED, -MODEL_W * 0.3, y, MODEL_W * 0.32),
      text(formula, 30, color, MODEL_W * 0.14, y, MODEL_W * 0.64)
    );
  }

  // ============================================================
  // 36–43: Build the printing-shop model
  // ============================================================

  await until(S(36));
  await fresh([
    ['model', modelBackground()]
  ]);

  await until(S(37));
  await set('modelA', modelRow(
    'Poster', 'a = number of posters', MY[0], POSTER
  ));

  await until(S(38));
  await set('modelB', modelRow(
    'Greeting card', 'b = number of cards', MY[1], GREETING
  ));

  await until(S(39));
  await set('objective', modelRow(
    'Maximize', '5a + 3b', MY[2], GOLD
  ));

  await until(S(40));
  await set('limit', modelRow(
    'Paper available', '4 sheets', MY[3], INK
  ));

  await until(S(41));
  await set('limit', modelRow(
    'Paper limit', 'a + b ≤ 4', MY[3], VIOLET
  ));

  await set('slack', text(
    's = unused sheets',
    P ? 19 : 21, X,
    0, MY[3] - (P ? 0.55 : 0.38), MODEL_W - 0.45
  ));

  await until(S(42));
  await set('nonnegative', modelRow(
    'Nonnegative', 'a ≥ 0,  b ≥ 0', MY[4], MUTED
  ));

  await until(S(43));
  await clear('slack');

  await set('limit', modelRow(
    'Constraint equation', 'a + b + s = 4', MY[3], GREEN
  ));

  await set('slack', text(
    's = unused sheets', P ? 18 : 17, X,
    0, MY[5], MODEL_W - 0.4
  ));

  // ============================================================
  // 44–49: Build the tableau and select the pivot
  // ============================================================

  const PT_Y = P ? 1.9 : 0.77;
  const PT_PITCH = P ? 0.91 : 0.77;

  const printTable = tableau(
    ['a', 'b', 's', 'RHS'],
    ['s'],
    [[1, 1, 1, 4]],
    {
      width: P ? W : Math.min(W, 10.5),
      cy: PT_Y,
      pitch: PT_PITCH
    }
  );

  const CALC_Y = P ? -1.3 : -1.57;

  await until(S(44));
  await fresh([
    ['heading', heading('MAXIMIZE 5a + 3b', GOLD)],
    ['table', printTable.base],
    ['labels', printTable.labels],
    ['note', badge(
      'a + b + s = 4', VIOLET,
      0, P ? -2.8 : -2.48
    )]
  ]);

  await until(S(45));
  await put([
    ['highlight', printTable.basic(0, X)],
    ['calculation', equation(
      'Starting plan', 's = 4', X, CALC_Y
    )]
  ]);

  await until(S(46));
  await clear('note', 'highlight');

  await set('calculation', equation(
    'Initial reduced costs', '5 − 0      3 − 0', GOLD, CALC_Y
  ));

  await until(S(47));
  await set('gains', printTable.gains([5, 3, 0]));

  await set('calculation', group(
    equation('Reduced costs', '+5       +3', GREEN, CALC_Y)
  ));

  await until(S(48));
  await put([
    ['highlight', printTable.column(0, POSTER)],
    ['calculation', equation(
      'Entering variable', 'a  ·  Posters', POSTER, CALC_Y
    )]
  ]);

  await until(S(49));
  await put([
    ['highlight', group(
      printTable.cell(0, 0, GOLD),
      printTable.cell(0, 3, GOLD)
    )],
    ['calculation', equation(
      'Ratio test', '4 ÷ 1 = 4', GOLD, CALC_Y
    )]
  ]);

  // ------------------------------------------------------------
  // Poster output and pivot
  // ------------------------------------------------------------

  function posterOutput() {
    const y = P ? -1.3 : -1.55;
    const w = P ? W - 0.1 : 9.7;
    const h = P ? 2.65 : 1.95;

    return group(
      rect(0, y, w, h, POSTER, CARD, 0.98, 0.18, 1.4),
      text('All paper is used', P ? 19 : 21, MUTED,
        0, y - h * 0.36, w - 0.45)
    );
  }

  await until(S(50));
  await clear('calculation', 'highlight', 'gains');

  await put([
    ['highlight', group(
      printTable.basic(0, X),
      printTable.cell(0, 0, GOLD)
    )],
    ['output', posterOutput()]
  ]);

  const outputY = P ? -1.15 : -1.46;
  const outputGap = P ? 1.33 : 1.55;
  const outputW = P ? 0.83 : 0.8;

  const printed = Array.from({ length: 4 }, (_, i) =>
    sheet((i - 1.5) * outputGap, outputY, outputW)
  );

  printed.forEach((p, i) => scene.set('printed' + i, p));

  await play(
    new M.LaggedStart(
      printed.map(p => new M.FadeIn(p)),
      { lagRatio: 0.13, runTime: 0.85 }
    )
  );

  await play(
    new M.LaggedStart(
      printed.map((p, i) =>
        new M.Transform(
          p,
          poster((i - 1.5) * outputGap, outputY, outputW),
          { runTime: 0.65 }
        )
      ),
      { lagRatio: 0.23, runTime: 1.35 }
    )
  );

  await set('note', badge(
    's leaves the basis', X,
    0, P ? -3.4 : -2.82
  ));

  await until(S(51));
  await clear(
    'output', 'printed0', 'printed1', 'printed2', 'printed3', 'note'
  );

  await put([
    ['highlight', printTable.cell(0, 0, GOLD)],
    ['calculation', equation(
      'Divide the pivot row by 1',
      '1     1     1   |   4', INK, CALC_Y
    )]
  ]);

  await until(S(52));
  await put([
    ['labels', printTable.rowLabels(['a'])],
    ['highlight', printTable.basic(0, POSTER)],
    ['calculation', equation(
      'New basic variable', 'a + b + s = 4', POSTER, CALC_Y
    )]
  ]);

  // ============================================================
  // 53–56: Test optimality
  // ============================================================

  await until(S(53));
  await put([
    ['heading', heading('RECALCULATE THE REDUCED COSTS', GOLD)],
    ['highlight', printTable.basic(0, POSTER)],
    ['calculation', equation(
      'Profit of the basic variable',
      'a: 5 coins per poster', GOLD, CALC_Y
    )]
  ]);

  await until(S(54));
  await put([
    ['highlight', printTable.column(1, GREETING)],
    ['calculation', equation(
      'Reduced cost of b', '3 − 5 × 1 = −2', RED, CALC_Y
    )]
  ]);

  await set('gainB', text(
    '−2', P ? 24 : 28, RED,
    printTable.cx(1), printTable.gy, printTable.cellW * 0.8
  ));

  await until(S(55));
  await put([
    ['highlight', printTable.column(2, X)],
    ['calculation', equation(
      'Reduced cost of s', '0 − 5 × 1 = −5', RED, CALC_Y
    )]
  ]);

  await set('gainS', text(
    '−5', P ? 24 : 28, RED,
    printTable.cx(2), printTable.gy, printTable.cellW * 0.8
  ));

  await until(S(56));
  await clear('gainB', 'gainS');

  await put([
    ['gains', printTable.gains([0, -2, -5])],
    ['highlight', group(
      outline(
        printTable.cx(1), printTable.gy,
        printTable.cellW * 0.88, printTable.pitch * 0.8, GREEN
      ),
      outline(
        printTable.cx(2), printTable.gy,
        printTable.cellW * 0.88, printTable.pitch * 0.8, GREEN
      )
    )],
    ['calculation', equation(
      'Stopping test', 'No positive gain', GREEN, CALC_Y
    )]
  ]);

  await set('note', badge(
    '✓  OPTIMAL', GREEN, 0, P ? -3.4 : -2.78
  ));

  // ============================================================
  // 57: Why replacing a poster with a card loses profit
  // ============================================================

  function exchangeCard() {
    const y = P ? 0.95 : 0.5;
    const x = P ? 1.95 : 3.2;
    const w = P ? 2.8 : 4.1;
    const h = P ? 3.8 : 3.2;

    return group(
      rect(-x, y, w, h, POSTER, CARD, 0.99, 0.2, 1.6),
      rect(x, y, w, h, GREETING, CARD, 0.99, 0.2, 1.6),
      poster(-x, y + 0.35, P ? 1.35 : 1.4),
      greeting(x, y + 0.35, P ? 1.45 : 1.65),
      text('Poster', P ? 20 : 24, POSTER,
        -x, y - 0.62, w - 0.3),
      text('Card', P ? 20 : 24, GREETING,
        x, y - 0.62, w - 0.3),
      text('−5 coins', P ? 24 : 30, RED,
        -x, y - 1.12, w - 0.3),
      text('+3 coins', P ? 24 : 30, GREEN,
        x, y - 1.12, w - 0.3),
      arrow(-x + w / 2 + 0.06, y + 0.25,
        x - w / 2 - 0.06, y + 0.25, GOLD)
    );
  }

  await until(S(57));
  await fresh([
    ['heading', heading('WHY THE GAIN IS NEGATIVE', GOLD)],
    ['exchange', exchangeCard()]
  ]);

  const exchangeX = P ? 1.95 : 3.2;
  const exchangeY = P ? 0.95 : 0.5;
  const movingSheet = sheet(
    -exchangeX, exchangeY + (P ? 2.45 : 1.85), 0.53
  );

  await set('movingSheet', movingSheet, 0.3);

  await play(
    new M.Transform(
      movingSheet,
      sheet(exchangeX, exchangeY + (P ? 2.45 : 1.85), 0.53),
      { pathArc: -0.25, runTime: 1.3 }
    )
  );

  await set('calculation', equation(
    'Net change in profit', '3 − 5 = −2 coins', RED,
    P ? -2.5 : -1.95
  ));

  // ------------------------------------------------------------
  // Receipt illustration
  // ------------------------------------------------------------

  const RECEIPT_Y = P ? -1.35 : -0.15;
  const RECEIPT_X = P ? 0 : 2.6;
  const RECEIPT_W = P ? W - 0.6 : W * 0.48;
  const RECEIPT_H = P ? 4.9 : 4.65;

  function receiptBackground() {
    const x = RECEIPT_X;
    const y = RECEIPT_Y;
    const w = RECEIPT_W;
    const h = RECEIPT_H;

    return group(
      rect(x + 0.065, y - 0.07, w, h,
        DARK, DARK, 0.3, 0.17, 0.5),
      rect(x, y, w, h, WARM, CARD, 0.99, 0.17, 1.5),
      text('PRINT SHOP RECEIPT', P ? 21 : 22, WARM,
        x, y + h * 0.39, w - 0.4),
      line(x - w * 0.42, y + h * 0.25,
        x + w * 0.42, y + h * 0.25, MUTED, 1.1),
      line(x - w * 0.42, y - h * 0.16,
        x + w * 0.42, y - h * 0.16, MUTED, 1.1)
    );
  }

  function receiptRow(label, formula, offset, color) {
    const x = RECEIPT_X;
    const y = RECEIPT_Y + offset;

    return group(
      text(label, P ? 18 : 19, MUTED,
        x, y + 0.29, RECEIPT_W - 0.45),
      text(formula, P ? 30 : 31, color,
        x, y - 0.12, RECEIPT_W - 0.45)
    );
  }

  function finalPosterDisplay() {
    const parts = [];
    const cx = P ? 0 : -3.45;
    const cy = P ? 2.65 : 0.25;

    if (P) {
      for (let i = 0; i < 4; i++) {
        parts.push(
          poster(cx + (i - 1.5) * 1.43, cy, 1.16)
        );
      }
    } else {
      for (let i = 0; i < 4; i++) {
        const col = i % 2;
        const row = Math.floor(i / 2);

        parts.push(
          poster(
            cx + (col - 0.5) * 1.75,
            cy + (0.5 - row) * 1.91,
            1.4
          )
        );
      }
    }

    parts.push(
      text('4 posters', P ? 24 : 26, POSTER,
        cx, P ? 1.55 : -1.98, P ? W - 0.6 : 4.6)
    );

    return group(parts);
  }

  // ============================================================
  // 58–61: Read the printing shop's optimal result
  // ============================================================

  await until(S(58));
  await fresh([
    ['heading', heading('THE PRINTING SHOP’S BEST PLAN', GREEN)],
    ['posters', finalPosterDisplay()],
    ['receipt', receiptBackground()],
    ['receiptA', receiptRow(
      'Posters', '4 × 5 = 20', 0.66, POSTER
    )]
  ]);

  await until(S(59));
  await set('receiptB', receiptRow(
    'Greeting cards', '0 × 3 = 0', -0.37, GREETING
  ));

  await until(S(60));
  await set('total', group(
    text('20 + 0', P ? 22 : 24, MUTED,
      RECEIPT_X, RECEIPT_Y - 1.1, RECEIPT_W - 0.5),
    text('20 coins', P ? 42 : 46, GOLD,
      RECEIPT_X, RECEIPT_Y - 1.7, RECEIPT_W - 0.5)
  ));

  await until(S(61));
  await set('note', badge(
    '4 posters  ·  0 cards  ·  20 coins',
    GREEN, 0, P ? -4.65 : -2.83
  ));

  // ------------------------------------------------------------
  // Recap cards — one large visual at a time
  // ------------------------------------------------------------

  function recapCard(title, formula, color, iconBuilder) {
    const w = P ? W - 0.12 : Math.min(W, 10.8);
    const h = P ? 7.3 : 4.95;
    const cy = 0.1;
    const iy = P ? 1.0 : 0.55;

    return group(
      rect(0, cy, w, h, color, CARD, 0.99, 0.25, 1.8),
      text(title, P ? 30 : 38, color,
        0, cy + h * 0.37, w - 0.5),
      iconBuilder(iy),
      text(formula, P ? 27 : 32, INK,
        0, cy - h * 0.36, w - 0.6)
    );
  }

  function chooseIcon(y) {
    const parts = [];
    const baseline = y - 0.95;
    const hs = [1.9, 1.14];
    const gap = P ? 1.7 : 2.2;
    const bw = P ? 1.0 : 1.2;

    for (let i = 0; i < 2; i++) {
      const x = (i - 0.5) * gap;
      const h = hs[i];
      const c = i === 0 ? POSTER : GREETING;

      parts.push(
        rect(x, baseline + h / 2, bw, h,
          c, c, 0.65, 0.13, 1.6),
        text(i === 0 ? '+5' : '+3', 30, c,
          x, baseline + h + 0.3, bw + 0.4)
      );
    }

    parts.push(
      line(-gap, baseline, gap, baseline, MUTED, 1.5),
      outline(
        -gap / 2, baseline + hs[0] / 2,
        bw + 0.17, hs[0] + 0.18, GOLD
      )
    );

    return group(parts);
  }

  function ratioIcon(y) {
    return group(
      circle(0, y, P ? 1.15 : 1.05, GOLD, 0.055),
      text('4 ÷ 1', 39, INK, 0, y + 0.32, 2.3),
      line(-0.8, y - 0.02, 0.8, y - 0.02, GOLD, 2),
      text('4', 43, GOLD, 0, y - 0.49, 1.5)
    );
  }

  function pivotIcon(y) {
    const parts = [];
    const sz = P ? 0.72 : 0.74;
    const values = [
      ['1', '0', '0'],
      ['0', '1', '0'],
      ['0', '0', '1']
    ];

    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const x = (j - 1) * (sz + 0.13);
        const py = y + (1 - i) * (sz + 0.13);
        const isPivot = i === 1 && j === 1;
        const color = isPivot ? GOLD : j === 1 ? GREEN : MUTED;

        parts.push(
          rect(x, py, sz, sz, color, color,
            isPivot ? 0.18 : 0.055, 0.1, 1.3),
          text(values[i][j], 30,
            isPivot ? GOLD : j === 1 ? GREEN : MUTED,
            x, py, sz * 0.7)
        );
      }
    }

    return group(parts);
  }

  function stopIcon(y) {
    const gap = P ? 1.55 : 1.85;

    return group(
      [-1, 0, 1].map((k, i) =>
        group(
          rect(k * gap, y, gap * 0.85, 1.0,
            GREEN, GREEN, 0.07, 0.13, 1.4),
          text(['0', '−2', '−5'][i], 35,
            i === 0 ? MUTED : RED,
            k * gap, y, gap * 0.72)
        )
      ),
      text('✓', 46, GREEN, 0, y - 1.03, 1.3)
    );
  }

  // ============================================================
  // 62–68: Recap the complete primal simplex method
  // ============================================================

  await until(S(62));
  await fresh([
    ['intro', group(
      text('THE SIMPLEX METHOD', P ? 31 : 40, GREEN,
        0, P ? 1.2 : 0.8, W - 0.5),
      text('Different problems. Same method.',
        P ? 22 : 29, INK, 0, -0.35, W - 0.5)
    )]
  ]);

  await until(S(63));
  await fresh([
    ['recap', recapCard(
      'Choose the entering variable',
      'Biggest positive gain',
      POSTER, chooseIcon
    )]
  ]);

  await until(S(64));
  await set('recap', recapCard(
    'Find the leaving variable',
    'Smallest valid ratio',
    GOLD, ratioIcon
  ));

  await until(S(65));
  await set('recap', recapCard(
    'Pivot',
    'Make the pivot 1 and clear its column',
    VIOLET, pivotIcon
  ));

  await until(S(66));
  await set('recap', recapCard(
    'Test optimality',
    'Stop when no gain is above zero',
    GREEN, stopIcon
  ));

  await until(S(67));
  await fresh([
    ['method', group(
      rect(0, 0.1, W - 0.25, P ? 5.2 : 3.65,
        GREEN, CARD, 0.98, 0.25, 1.6),
      text('PRIMAL SIMPLEX METHOD',
        P ? 33 : 44, GREEN,
        0, P ? 0.9 : 0.65, W - 0.7),
      text('Work directly with the original problem',
        P ? 22 : 27, INK,
        0, P ? -0.55 : -0.5, W - 0.7)
    )]
  ]);

  function journey() {
    const parts = [];
    const gap = P ? 1.75 : 3.3;
    const y = P ? 0.55 : 0.45;
    const radius = P ? 0.72 : 0.9;

    parts.push(
      text('PRIMAL SIMPLEX', P ? 28 : 34, GREEN,
        0, P ? 3.1 : 2.2, W - 0.5),

      arrow(-gap + radius + 0.12, y,
        -radius - 0.13, y, MUTED),

      arrow(radius + 0.13, y,
        gap - radius - 0.12, y, GOLD)
    );

    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * gap;
      const color = [MUTED, VIOLET, GREEN][i];

      parts.push(
        circle(x, y, radius, color, 0.085),
        circle(x, y, radius * 0.79, color, 0.12),
        text(['Start', 'Pivot', '✓'][i],
          P ? 22 : 29, color,
          x, y, radius * 1.5)
      );
    }

    parts.push(
      text('Starting plan', P ? 17 : 22, MUTED,
        -gap, y - radius - 0.48, P ? 2.5 : 3.0),
      text('Better plan', P ? 17 : 22, VIOLET,
        0, y - radius - 0.48, P ? 2.4 : 3.0),
      text('Optimal solution', P ? 17 : 22, GREEN,
        gap, y - radius - 0.48, P ? 2.5 : 3.0)
    );

    return group(parts);
  }

  await until(S(68));
  await fresh([
    ['journey', journey()]
  ]);

  // ------------------------------------------------------------
  // Application preview
  // Vector illustration of the completed printing-shop example.
  // ------------------------------------------------------------

  function applicationPreview() {
    const w = W - 0.08;
    const h = P ? 9.7 : 5.65;
    const cy = 0.05;
    const tableCY = P ? 1.0 : 0.15;

    const uiTable = tableau(
      ['a', 'b', 's', 'RHS'],
      ['a'],
      [[1, 1, 1, 4]],
      {
        width: w - 0.52,
        cy: tableCY,
        pitch: P ? 0.78 : 0.59
      }
    );

    const parts = [
      rect(0, cy, w, h, MUTED, CARD, 1, 0.24, 1.5),
      rect(0, cy + h / 2 - 0.33, w - 0.12, 0.54,
        MUTED, MUTED, 0.12, 0.13, 0.5)
    ];

    // Quiet browser-style frame.
    [RED, GOLD, GREEN].forEach((c, i) => {
      parts.push(
        circle(-w / 2 + 0.31 + i * 0.22,
          cy + h / 2 - 0.33, 0.057, c, 0.9)
      );
    });

    parts.push(
      text('Simplex application', P ? 18 : 20, INK,
        0.35, cy + h / 2 - 0.33, w - 1.9)
    );

    const topY = P ? 3.12 : 1.68;
    const topW = (w - 0.78) / 2;

    parts.push(
      rect(-topW / 2 - 0.1, topY, topW, P ? 1.6 : 1.03,
        POSTER, POSTER, 0.07, 0.15, 1.2),
      rect(topW / 2 + 0.1, topY, topW, P ? 1.6 : 1.03,
        GOLD, GOLD, 0.075, 0.15, 1.2),

      text('Optimal plan', P ? 16 : 17, MUTED,
        -topW / 2 - 0.1, topY + (P ? 0.43 : 0.26), topW - 0.3),

      text('a = 4, b = 0', P ? 27 : 28, POSTER,
        -topW / 2 - 0.1, topY - (P ? 0.18 : 0.13), topW - 0.25),

      text('Maximum profit', P ? 16 : 17, MUTED,
        topW / 2 + 0.1, topY + (P ? 0.43 : 0.26), topW - 0.3),

      text('20 coins', P ? 30 : 32, GOLD,
        topW / 2 + 0.1, topY - (P ? 0.18 : 0.13), topW - 0.25),

      uiTable.base,
      uiTable.labels,
      uiTable.gains([0, -2, -5]),
      uiTable.cell(0, 0, GOLD)
    );

    const infoY = P ? -1.35 : -1.4;
    const infoW = P ? w - 0.6 : (w - 0.8) / 3;
    const infoH = P ? 0.89 : 0.76;

    const history = [
      ['Entered: a', POSTER],
      ['Left: s', X],
      ['Ratio: 4 ÷ 1 = 4', GOLD]
    ];

    history.forEach(([label, color], i) => {
      const x = P ? 0 : (i - 1) * (infoW + 0.1);
      const y = P ? infoY - i * 1.03 : infoY;

      parts.push(
        rect(x, y, infoW, infoH,
          color, color, 0.065, 0.11, 1.1),
        text(label, P ? 21 : 19, color,
          x, y, infoW - 0.25)
      );
    });

    const stopY = P ? -4.27 : -2.3;

    parts.push(
      rect(0, stopY, w - 0.6, 0.65,
        GREEN, GREEN, 0.095, 0.13, 1.3),
      text('✓  Optimal — no positive reduced cost',
        P ? 20 : 23, GREEN,
        0, stopY, w - 0.95)
    );

    return group(parts);
  }

  // ============================================================
  // 69: Invite the learner to practise in the application
  // ============================================================

  await until(S(69));
  await clear();

  const preview = applicationPreview();
  if (!P) preview.scale(0.86);
  await play(new M.FadeIn(preview, { runTime: 0.35 }));
  await until(E(69));
}
