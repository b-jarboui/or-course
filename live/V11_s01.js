// STEP 01
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // ── Visual language ──────────────────────────────────────────
  const X = C.cyan || '#38D9F5';
  const Y = C.pink || '#F472B6';
  const ORANGE = '#F5A65B';
  const GOLD = C.amber || '#F6C66B';
  const GREEN = C.green || '#62E6AD';
  const VIOLET = C.violet || '#A78BFA';
  const SLACK = '#91BFF5';
  const INK = C.ink;
  const MUTED = C.muted;
  const CARD = C.card;

  const WOOD = '#946044';
  const WOOD_LIGHT = '#D4A477';
  const BREAD = '#E7B577';
  const CRUST = '#AF7546';

  const pt = (x, y) => [x, y, 0];
  const active = new Set();

  let note = null;
  let focusItems = [];

  // ── Safe scene primitives ────────────────────────────────────

  function txt(s, size, color, x, y, maxW = FW - 1.2, bold = false) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxW) {
      t.scale(maxW / t.getWidth());
    }
    t.moveTo(pt(x, y));
    return t;
  }

  function panel(x, y, w, h, color, opacity = 0.95, stroke = 1.5, r = 0.20) {
    const b = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: r,
      color,
      strokeWidth: stroke
    });
    b.setFill(CARD, opacity);
    b.moveTo(pt(x, y));
    return b;
  }

  function rect(x, y, w, h, color, opacity = 1, stroke = 0) {
    const r = new M.Rectangle({
      width: w,
      height: h,
      color,
      strokeWidth: stroke
    });
    r.setFill(color, opacity);
    r.moveTo(pt(x, y));
    return r;
  }

  function line(x1, y1, x2, y2, color = MUTED, width = 2) {
    return new M.Line({
      start: pt(x1, y1),
      end: pt(x2, y2),
      color,
      strokeWidth: width
    });
  }

  function circle(x, y, radius, color, opacity = 1, stroke = 1) {
    const c = new M.Circle({
      radius,
      color,
      strokeWidth: stroke
    });
    c.setFill(color, opacity);
    c.moveTo(pt(x, y));
    return c;
  }

  function group(...items) {
    return new M.VGroup(...items);
  }

  function outline(x, y, w, h, color, stroke = 2.5) {
    return panel(x, y, w, h, color, 0, stroke, 0.13);
  }

  async function enter(...items) {
    const fresh = items.filter(o => o && !active.has(o));
    if (!fresh.length) return;

    fresh.forEach(o => active.add(o));

    await play(...fresh.map(o =>
      new M.FadeIn(o, { runTime: 0.48 })
    ));
  }

  async function leave(...items) {
    const visible = items.filter(o => o && active.has(o));
    if (!visible.length) return;

    await play(...visible.map(o =>
      new M.FadeOut(o, { runTime: 0.35 })
    ));

    visible.forEach(o => active.delete(o));
  }

  async function stagger(items, duration = 0.90) {
    const fresh = items.filter(o => o && !active.has(o));
    if (!fresh.length) return;

    fresh.forEach(o => active.add(o));

    await play(new M.LaggedStart(
      fresh.map(o => new M.FadeIn(o)),
      { lagRatio: 0.16, runTime: duration }
    ));
  }

  async function clear() {
    await leave(...Array.from(active));
    note = null;
    focusItems = [];
  }

  async function unfocus() {
    await leave(...focusItems);
    focusItems = [];
  }

  async function focus(...items) {
    await unfocus();
    focusItems = items;
    await enter(...items);
  }

  async function pulse(item, color = GOLD, duration = 0.65) {
    await play(new M.Indicate(item, {
      color,
      runTime: duration
    }));
  }

  async function caption(
    s,
    color = INK,
    size = 26,
    y = P ? -4.95 : -2.40
  ) {
    if (note) await leave(note);

    note = txt(
      s, size, color,
      0, y,
      FW - 1.15, true
    );

    await enter(note);
  }

  function expression(parts, x, y, size, maxW) {
    const pieces = parts.map(([s, color]) =>
      T(s, size, color, true)
    );

    const gap = P ? 0.10 : 0.14;

    let widths = pieces.map(t => t.getWidth());
    let total = widths.reduce((a, b) => a + b, 0)
      + gap * (pieces.length - 1);

    const factor = Math.min(1, maxW / total);

    if (factor < 1) {
      pieces.forEach(t => t.scale(factor));
      widths = pieces.map(t => t.getWidth());

      total = widths.reduce((a, b) => a + b, 0)
        + gap * factor * (pieces.length - 1);
    }

    let left = x - total / 2;

    pieces.forEach((t, i) => {
      t.moveTo(pt(left + widths[i] / 2, y));
      left += widths[i] + gap * factor;
    });

    return group(...pieces);
  }

  // ── Bakery artwork ───────────────────────────────────────────

  function bread(x, y, w, h, rich = false) {
    const crust = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: Math.min(w, h) * 0.27,
      color: rich ? '#875042' : CRUST,
      strokeWidth: 1.5
    });

    crust.setFill(rich ? '#BA795F' : BREAD, 1);
    crust.moveTo(pt(x, y));

    const marks = [-0.22, 0, 0.22].map(k =>
      line(
        x + w * k - 0.045,
        y + h * 0.21,
        x + w * k + 0.045,
        y - h * 0.16,
        rich ? '#EBC0A8' : '#FCE1B3',
        2
      )
    );

    return group(crust, ...marks);
  }

  function tray(x, y, w, h, color, rich = false, empty = false) {
    const base = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.16,
      color,
      strokeWidth: 2.4
    });

    base.setFill(color, 0.14);
    base.moveTo(pt(x, y));

    if (empty) return base;

    const loaves = Array.from({ length: 3 }, (_, i) =>
      bread(
        x + (i - 1) * w * 0.285,
        y,
        w * 0.245,
        h * 0.66,
        rich
      )
    );

    return group(base, ...loaves);
  }

  function coin(x, y, radius = 0.20) {
    return group(
      circle(x, y, radius * 1.35, GOLD, 0.09, 0),
      circle(x, y, radius, GOLD, 0.98, 1.5),
      circle(x, y, radius * 0.73, '#A66D24', 0, 1.5),
      line(
        x - radius * 0.48,
        y + radius * 0.28,
        x - radius * 0.10,
        y + radius * 0.65,
        '#FFF1B9',
        2
      )
    );
  }

  function bowl(x, y, w, h, color) {
    const tub = new M.RoundedRectangle({
      width: w * 0.86,
      height: h * 0.76,
      cornerRadius: h * 0.23,
      color,
      strokeWidth: 2
    });

    tub.setFill('#607987', 0.85);
    tub.moveTo(pt(x, y - h * 0.10));

    const rim = new M.RoundedRectangle({
      width: w,
      height: h * 0.35,
      cornerRadius: h * 0.16,
      color,
      strokeWidth: 2
    });

    rim.setFill('#293B47', 1);
    rim.moveTo(pt(x, y + h * 0.26));

    return group(
      tub,
      rim,
      line(
        x - w * 0.26,
        y + h * 0.03,
        x - w * 0.26,
        y - h * 0.24,
        '#C3D5DF',
        2.4
      )
    );
  }

  function bakery() {
    const w = P ? 6.55 : 11.9;
    const h = P ? 8.65 : 4.30;
    const cy = P ? 0.15 : 0.05;

    const room = panel(
      0, cy, w, h,
      '#A68765', 1, 1.8, 0.26
    );
    room.setFill('#393633', 1);

    const winY = cy + h * 0.18;
    const winW = w * 0.36;
    const winH = h * 0.43;

    const window = panel(
      0, winY, winW, winH,
      '#BCA887', 1, 2, 0.16
    );
    window.setFill('#E5C796', 1);

    const windowLight = rect(
      0,
      winY + winH * 0.10,
      winW * 0.90,
      winH * 0.61,
      '#FFF1CD',
      0.72
    );

    const mullions = group(
      line(
        0, winY - winH / 2,
        0, winY + winH / 2,
        WOOD, 4
      ),
      line(
        -winW / 2, winY,
        winW / 2, winY,
        WOOD, 4
      )
    );

    const shelfY = cy + h * 0.10;
    const sideX = w * 0.365;
    const shelfW = w * 0.19;

    const shelves = group(
      rect(-sideX, shelfY, shelfW, 0.10, WOOD_LIGHT),
      rect(sideX, shelfY, shelfW, 0.10, WOOD_LIGHT),
      rect(-sideX, shelfY - 0.65, shelfW, 0.10, WOOD),
      rect(sideX, shelfY - 0.65, shelfW, 0.10, WOOD),
      ...[-1, 1].flatMap(sign =>
        [-1, 0, 1].map(k =>
          panel(
            sign * sideX + k * shelfW * 0.26,
            shelfY + 0.23,
            shelfW * 0.20,
            0.36,
            '#D7C4A4',
            0.95,
            1.2,
            0.07
          )
        )
      )
    );

    const counterY = cy - h * 0.30;

    const counter = group(
      rect(0, counterY - 0.33, w * 0.94, 0.60, WOOD),
      rect(0, counterY, w * 0.96, 0.17, WOOD_LIGHT),
      line(
        -w * 0.44, counterY + 0.04,
        w * 0.44, counterY + 0.04,
        '#F3D4AD', 2
      ),
      ...[-0.30, -0.10, 0.10, 0.30].map(k =>
        line(
          w * k, counterY - 0.13,
          w * k, counterY - 0.56,
          '#70452F', 1.5
        )
      )
    );

    const bw = P ? 1.48 : 2.05;

    const tubs = group(
      bowl(-w * 0.28, counterY + 0.43, bw, 0.83, X),
      bowl(0, counterY + 0.43, bw, 0.83, ORANGE),
      bowl(w * 0.28, counterY + 0.43, bw, 0.83, VIOLET)
    );

    const sunlight = circle(
      0,
      cy + h * 0.39,
      0.14,
      '#FFE2A4',
      1,
      0
    );

    return group(
      room,
      window,
      windowLight,
      mullions,
      shelves,
      counter,
      tubs,
      sunlight
    );
  }

  // ── Opening lesson roadmap ───────────────────────────────────

  function roadmap() {
    const w = P ? 6.55 : 11.9;
    const h = P ? 8.65 : 4.30;

    const positions = P
      ? [[0, 2.40], [0, 0], [0, -2.40]]
      : [[-3.80, 0], [0, 0], [3.80, 0]];

    const cw = P ? 5.40 : 3.18;
    const ch = P ? 1.92 : 2.65;

    const [a, b, c] = positions;

    const tableIcon = [
      rect(a[0], a[1] + 0.28, 1.68, 0.82, X, 0.08, 1.6),
      ...[-0.42, 0, 0.42].map(dx =>
        line(
          a[0] + dx, a[1] - 0.13,
          a[0] + dx, a[1] + 0.69,
          X, 1.5
        )
      ),
      line(
        a[0] - 0.84, a[1] + 0.14,
        a[0] + 0.84, a[1] + 0.14,
        X, 1.5
      ),
      line(
        a[0] - 0.84, a[1] + 0.42,
        a[0] + 0.84, a[1] + 0.42,
        X, 1.5
      )
    ];

    const pivotIcon = [
      circle(b[0] - 0.69, b[1] + 0.28, 0.12, MUTED, 1, 0),
      circle(b[0], b[1] + 0.28, 0.12, X, 1, 0),
      circle(b[0] + 0.69, b[1] + 0.28, 0.16, GOLD, 1, 0),
      line(
        b[0] - 0.52, b[1] + 0.28,
        b[0] - 0.16, b[1] + 0.28,
        GREEN, 2.5
      ),
      line(
        b[0] + 0.16, b[1] + 0.28,
        b[0] + 0.49, b[1] + 0.28,
        GREEN, 2.5
      )
    ];

    const bestIcon = [
      circle(c[0], c[1] + 0.28, 0.44, GREEN, 0.12, 2.5),
      line(
        c[0] - 0.23, c[1] + 0.28,
        c[0] - 0.06, c[1] + 0.09,
        GREEN, 4
      ),
      line(
        c[0] - 0.06, c[1] + 0.09,
        c[0] + 0.27, c[1] + 0.47,
        GREEN, 4
      )
    ];

    const names = ['First tableau', 'Improve the plan', 'Best plan'];
    const colors = [X, GOLD, GREEN];
    const icons = [tableIcon, pivotIcon, bestIcon];

    const cards = positions.map(([x, y], i) =>
      group(
        panel(x, y, cw, ch, colors[i], 0.97, 2),
        ...icons[i],
        txt(
          names[i],
          P ? 30 : 27,
          colors[i],
          x, y - (P ? 0.55 : 0.70),
          cw - 0.35, true
        )
      )
    );

    const connectors = P
      ? [
          line(0, 1.40, 0, 1.00, MUTED, 2),
          line(0, -1.00, 0, -1.40, MUTED, 2)
        ]
      : [
          line(-2.16, 0, -1.64, 0, MUTED, 2),
          line(1.64, 0, 2.16, 0, MUTED, 2)
        ];

    return {
      frame: panel(0, 0, w, h, '#536478', 0.35, 1.2),
      cards,
      connectors: group(...connectors)
    };
  }

  // ── Product cards ────────────────────────────────────────────

  const PW = P ? 6.25 : 5.35;
  const PH = P ? 4.10 : 4.00;

  const productPositions = P
    ? [[0, 2.33], [0, -2.33]]
    : [[-3.15, 0.15], [3.15, 0.15]];

  function product(i, color, variable, name, rich) {
    const [cx, cy] = productPositions[i];

    return group(
      panel(cx, cy, PW, PH, color, 0.97, 2),
      txt(
        variable, 48, color,
        cx, cy + PH * 0.36,
        PW - 0.45, true
      ),
      txt(
        name, P ? 31 : 30, INK,
        cx, cy + PH * 0.19,
        PW - 0.45, true
      ),
      tray(
        cx, cy - PH * 0.025,
        PW * 0.66, 0.86,
        color, rich
      )
    );
  }

  function dailyLabel(i, variable, name, color) {
    const [cx, cy] = productPositions[i];

    return expression(
      [
        [variable, color],
        ['=', MUTED],
        [name + ' per day', INK]
      ],
      cx,
      cy - PH * 0.40,
      P ? 23 : 22,
      PW - 0.50
    );
  }

  function earnings(i, amount) {
    const [cx, cy] = productPositions[i];
    const spacing = P ? 0.47 : 0.49;
    const coinY = cy - PH * 0.22;

    const coins = group(
      ...Array.from({ length: amount }, (_, j) =>
        coin(
          cx + (j - (amount - 1) / 2) * spacing,
          coinY,
          0.17
        )
      )
    );

    const label = txt(
      `${amount} coins per tray`,
      P ? 24 : 23,
      GOLD,
      cx, coinY - 0.39,
      PW - 0.45, true
    );

    return { coins, label };
  }

  function productOutline(i, color) {
    const [x, y] = productPositions[i];
    return outline(
      x, y, PW - 0.10, PH - 0.10,
      color, 2.7
    );
  }

  // ── Three resource meters ────────────────────────────────────
  // Resource colours follow the spoken narration.
  // The mathematical variable y remains pink throughout.

  const resources = [
    {
      title: 'Standard dough',
      n: 4,
      color: X,
      slack: 's₁',
      unit: 'portions'
    },
    {
      title: 'Rich dough',
      n: 3,
      color: ORANGE,
      slack: 's₂',
      unit: 'portions'
    },
    {
      title: 'Mixer space',
      n: 5,
      color: VIOLET,
      slack: 's₃',
      unit: 'slots'
    }
  ];

  const RW = P ? 6.30 : 3.95;
  const RH = P ? 2.48 : 3.30;

  const resourcePositions = P
    ? [[0, 3.30], [0, 0.40], [0, -2.50]]
    : [[-4.25, 0.25], [0, 0.25], [4.25, 0.25]];

  function resourceShell(d, i) {
    const [x, y] = resourcePositions[i];

    return group(
      panel(x, y, RW, RH, d.color, 0.96, 1.8),
      txt(
        d.title,
        P ? 29 : 25,
        d.color,
        x, y + RH * 0.31,
        RW - 0.38, true
      )
    );
  }

  function resourceContents(d, i) {
    const [x, y] = resourcePositions[i];

    const slotW = Math.min(
      P ? 0.84 : 0.57,
      (RW - 0.65) / d.n - 0.08
    );

    const gap = slotW + 0.10;
    const sy = y + 0.06;

    const slots = Array.from({ length: d.n }, (_, j) => {
      const sx = x + (j - (d.n - 1) / 2) * gap;

      if (i === 2) {
        const slot = outline(
          sx, sy,
          slotW, 0.62,
          VIOLET, 2
        );
        slot.setFill(VIOLET, 0.05);
        return slot;
      }

      return group(
        circle(sx, sy, slotW * 0.43, d.color, 0.24, 1.5),
        circle(sx, sy + 0.035, slotW * 0.29, d.color, 0.84, 0)
      );
    });

    const amount = txt(
      `${d.n} ${d.unit}`,
      P ? 27 : 26,
      INK,
      x, y - RH * 0.25,
      RW - 0.55, true
    );

    return group(...slots, amount);
  }

  function resourceOutline(i, color = resources[i].color) {
    const [x, y] = resourcePositions[i];

    return outline(
      x, y,
      RW - 0.10,
      RH - 0.10,
      color, 2.5
    );
  }

  function slackTag(i) {
    const [x, y] = resourcePositions[i];

    return group(
      panel(
        x + RW / 2 - 0.52,
        y - RH * 0.25,
        0.73, 0.52,
        SLACK, 0.98, 1.6, 0.10
      ),
      txt(
        resources[i].slack,
        24, SLACK,
        x + RW / 2 - 0.52,
        y - RH * 0.25,
        0.60, true
      )
    );
  }

  // ── Mathematical model card ──────────────────────────────────

  const MW = P ? 6.75 : 12.05;
  const MH = P ? 9.30 : 4.95;
  const MCY = P ? 0.02 : 0.03;
  const MTOP = MCY + MH / 2;

  const modelYs = P
    ? [2.95, 1.45, 0.10, -1.25, -2.85]
    : [1.23, 0.32, -0.46, -1.24, -2.00];

  const modelRowH = P ? 1.18 : 0.68;

  function modelShell() {
    return group(
      panel(0, MCY, MW, MH, '#64748B', 0.97, 1.8),
      txt(
        'Bakery model',
        P ? 34 : 30,
        INK,
        0, MTOP - (P ? 0.52 : 0.35),
        MW - 0.65, true
      ),
      line(
        -MW / 2 + 0.40,
        MTOP - (P ? 1.02 : 0.69),
        MW / 2 - 0.40,
        MTOP - (P ? 1.02 : 0.69),
        '#536478', 1.4
      )
    );
  }

  function smallMeter(d, i, x, y, availableW) {
    const step = Math.min(
      P ? 0.28 : 0.32,
      availableW / d.n
    );

    return group(
      ...Array.from({ length: d.n }, (_, j) => {
        const xx = x + (j - (d.n - 1) / 2) * step;

        if (i === 2) {
          return outline(
            xx, y, step * 0.77, 0.25,
            d.color, 1.5
          );
        }

        return circle(
          xx, y, step * 0.32,
          d.color, 0.80, 1
        );
      })
    );
  }

  function modelConstraint(i, parts) {
    const d = resources[i];
    const y = modelYs[i + 1];

    const leftX = P ? -1.77 : -3.72;
    const rightX = P ? 1.38 : 2.10;

    const labelY = y + (P ? 0.20 : 0.12);
    const meterY = y - (P ? 0.22 : 0.17);

    const bg = panel(
      0, y,
      MW - 0.62, modelRowH,
      d.color, 0.45, 1.2, 0.12
    );

    const label = txt(
      d.title,
      P ? 21 : 20,
      d.color,
      leftX, labelY,
      P ? 2.50 : 3.75, true
    );

    const meter = smallMeter(
      d, i,
      leftX, meterY,
      P ? 2.0 : 2.8
    );

    const link = line(
      P ? -0.30 : -1.55,
      y,
      P ? 0.13 : -0.78,
      y,
      d.color, 2
    );

    const formula = expression(
      parts,
      rightX, y,
      P ? 35 : 34,
      P ? 2.85 : 5.10
    );

    return group(bg, label, meter, link, formula);
  }

  function modelOutline(i, color) {
    return outline(
      0, modelYs[i],
      MW - 0.70,
      modelRowH + 0.02,
      color, 2.5
    );
  }

  // ── Slack equations ──────────────────────────────────────────

  const eqW = P ? 6.55 : 10.55;
  const eqH = P ? 2.05 : 1.32;

  const eqYs = P
    ? [3.15, 0.63, -1.89]
    : [1.57, 0.05, -1.47];

  const equations = [
    [
      ['x', X],
      ['+', MUTED],
      ['s₁', SLACK],
      ['=', MUTED],
      ['4', INK]
    ],
    [
      ['y', Y],
      ['+', MUTED],
      ['s₂', SLACK],
      ['=', MUTED],
      ['3', INK]
    ],
    [
      ['x', X],
      ['+', MUTED],
      ['y', Y],
      ['+', MUTED],
      ['s₃', SLACK],
      ['=', MUTED],
      ['5', INK]
    ]
  ];

  function equationCard(i) {
    const y = eqYs[i];

    const body = group(
      panel(
        0, y, eqW, eqH,
        resources[i].color,
        0.96, 1.7
      ),
      txt(
        resources[i].title,
        P ? 23 : 20,
        resources[i].color,
        0, y + eqH * 0.29,
        eqW - 0.50, true
      )
    );

    const formula = expression(
      equations[i],
      0, y - eqH * 0.13,
      P ? 44 : 40,
      eqW - 0.75
    );

    return { body, formula };
  }

  function equationOutline(i, color = SLACK) {
    return outline(
      0, eqYs[i],
      eqW - 0.11,
      eqH - 0.11,
      color, 2.5
    );
  }

  // ── Illustrated slack self-check ─────────────────────────────

  function slackExercise() {
    const w = P ? 6.55 : 11.15;
    const h = P ? 8.50 : 4.35;
    const cy = P ? 0.15 : 0.12;

    const headingY = P ? 3.65 : 1.79;
    const equationY = P ? 2.50 : 1.16;
    const portionY = P ? 0.70 : 0.16;
    const labelY = P ? -0.42 : -0.67;
    const taskY = P ? -2.23 : -1.42;

    const spacing = P ? 1.26 : 1.85;
    const radius = P ? 0.43 : 0.37;

    const portions = Array.from({ length: 4 }, (_, i) => {
      const xx = (i - 1.5) * spacing;
      const used = i < 2;

      const portion = circle(
        xx, portionY,
        radius,
        used ? X : SLACK,
        used ? 0.13 : 0.68,
        2.5
      );

      if (used) {
        return group(
          portion,
          line(
            xx - radius * 0.48,
            portionY - radius * 0.48,
            xx + radius * 0.48,
            portionY + radius * 0.48,
            X, 2.5
          )
        );
      }

      return portion;
    });

    const usedX = -spacing;
    const unusedX = spacing;

    const frame = group(
      panel(0, cy, w, h, X, 0.96, 1.8),
      txt(
        'Check your understanding',
        P ? 32 : 29,
        GOLD,
        0, headingY,
        w - 0.60, true
      ),
      expression(
        equations[0],
        0, equationY,
        P ? 45 : 39,
        w - 0.70
      ),
      ...portions,
      line(
        usedX - spacing * 0.72, labelY + 0.24,
        usedX + spacing * 0.72, labelY + 0.24,
        X, 1.7
      ),
      line(
        unusedX - spacing * 0.72, labelY + 0.24,
        unusedX + spacing * 0.72, labelY + 0.24,
        SLACK, 1.7
      ),
      txt(
        '2 portions used',
        P ? 22 : 24,
        X,
        usedX, labelY - 0.04,
        P ? 2.70 : 3.70, true
      ),
      txt(
        'Unused dough',
        P ? 22 : 24,
        SLACK,
        unusedX, labelY - 0.04,
        P ? 2.70 : 3.70, true
      )
    );

    const question = expression(
      [
        ['x = 2', X],
        ['→', MUTED],
        ['s₁ = ?', SLACK]
      ],
      0, taskY,
      P ? 45 : 40,
      w - 0.70
    );

    const answer = expression(
      [
        ['4', INK],
        ['−', MUTED],
        ['2', X],
        ['=', MUTED],
        ['2', SLACK]
      ],
      0, taskY,
      P ? 49 : 43,
      w - 0.70
    );

    const result = txt(
      's₁ = 2 portions unused',
      P ? 28 : 25,
      SLACK,
      0, P ? -3.52 : -1.98,
      w - 0.70, true
    );

    return { frame, question, answer, result };
  }

  // ── Initial simplex tableau ──────────────────────────────────

  const TCX = P ? 0 : -1.89;
  const TCY = P ? 2.10 : 0.12;
  const TW = P ? 7.00 : 8.90;
  const TH = P ? 5.20 : 4.38;

  const LEFT = TCX - TW / 2;
  const RIGHT = TCX + TW / 2;
  const TOP = TCY + TH / 2;
  const BOTTOM = TCY - TH / 2;

  const basicW = P ? 1.20 : 1.50;
  const cellW = (TW - basicW) / 6;
  const rowH = TH / 5;

  const colX = j => j === 0
    ? LEFT + basicW / 2
    : LEFT + basicW + (j - 0.5) * cellW;

  const rowY = i => TOP - (i + 0.5) * rowH;

  const headers = ['Basic', 'x', 'y', 's₁', 's₂', 's₃', 'RHS'];
  const headerColors = [MUTED, X, Y, SLACK, SLACK, SLACK, GOLD];

  const data = [
    ['s₁', '1', '0', '1', '0', '0', '4'],
    ['s₂', '0', '1', '0', '1', '0', '3'],
    ['s₃', '1', '1', '0', '0', '1', '5']
  ];

  const gain = ['cⱼ−zⱼ', '+3', '+2', '0', '0', '0', ''];

  function tableShell() {
    const parts = [
      panel(TCX, TCY, TW, TH, '#64748B', 0.98, 1.8, 0.20),
      rect(
        TCX, rowY(0),
        TW - 0.08, rowH - 0.06,
        X, 0.055
      ),
      rect(
        TCX, rowY(4),
        TW - 0.08, rowH - 0.06,
        GREEN, 0.075
      )
    ];

    for (let i = 1; i < 5; i++) {
      parts.push(line(
        LEFT + 0.06,
        TOP - i * rowH,
        RIGHT - 0.06,
        TOP - i * rowH,
        i === 4 ? GREEN : '#566274',
        i === 4 ? 2.5 : 1
      ));
    }

    for (let j = 0; j < 6; j++) {
      const x = LEFT + basicW + j * cellW;

      parts.push(line(
        x, BOTTOM + 0.08,
        x, TOP - 0.08,
        j === 5 ? GOLD : '#465264',
        j === 5 ? 2.3 : 1
      ));
    }

    return group(...parts);
  }

  function tableHeader(j) {
    return txt(
      headers[j],
      P ? 25 : 27,
      headerColors[j],
      colX(j), rowY(0),
      (j === 0 ? basicW : cellW) - 0.12,
      true
    );
  }

  function tableCell(s, j, i, isGain = false) {
    let color = INK;

    if (j === 0) {
      color = isGain ? GREEN : SLACK;
    } else if (j === 6) {
      color = GOLD;
    } else if (s === '0') {
      color = MUTED;
    } else if (j === 1) {
      color = X;
    } else if (j === 2) {
      color = Y;
    } else {
      color = SLACK;
    }

    return txt(
      s,
      j === 0 ? (P ? 22 : 24) : (P ? 32 : 34),
      color,
      colX(j), rowY(i),
      (j === 0 ? basicW : cellW) - 0.12,
      true
    );
  }

  function constraintRow(i) {
    return data[i].slice(1).map((s, j) =>
      tableCell(s, j + 1, i + 1)
    );
  }

  function rowOutline(i, color, includeBasic = true) {
    const start = includeBasic ? LEFT : LEFT + basicW;
    const width = RIGHT - start;

    return outline(
      start + width / 2,
      rowY(i),
      width - 0.10,
      rowH - 0.10,
      color, 2.5
    );
  }

  function columnOutline(j, color, firstRow = 0, lastRow = 4) {
    return outline(
      colX(j),
      (rowY(firstRow) + rowY(lastRow)) / 2,
      (j === 0 ? basicW : cellW) - 0.09,
      (lastRow - firstRow + 1) * rowH - 0.10,
      color, 2.5
    );
  }

  function cellOutline(j, i, color) {
    return outline(
      colX(j), rowY(i),
      (j === 0 ? basicW : cellW) - 0.10,
      rowH - 0.10,
      color, 2.4
    );
  }

  // ── Tableau companion panel ──────────────────────────────────

  const AX = P ? 0 : 4.57;
  const AY = P ? -2.48 : 0.12;
  const AW = P ? 6.65 : 3.60;
  const AH = P ? 3.62 : 4.38;

  function equationReference() {
    const frame = group(
      panel(AX, AY, AW, AH, '#64748B', 0.95, 1.5),
      txt(
        'From equations',
        P ? 27 : 23,
        INK,
        AX, AY + AH * 0.39,
        AW - 0.35, true
      )
    );

    const ys = [
      AY + AH * 0.17,
      AY - AH * 0.10,
      AY - AH * 0.37
    ];

    const refs = equations.map((parts, i) =>
      group(
        panel(
          AX, ys[i],
          AW - 0.35,
          AH * 0.21,
          resources[i].color,
          0.55, 1.3, 0.10
        ),
        expression(
          parts,
          AX, ys[i],
          P ? 30 : 25,
          AW - 0.60
        )
      )
    );

    return { frame, refs, ys };
  }

  function referenceOutline(ref, i) {
    return outline(
      AX, ref.ys[i],
      AW - 0.43,
      AH * 0.21 - 0.07,
      resources[i].color,
      2.5
    );
  }

  // ── Starting-plan graph ──────────────────────────────────────

  function originGraph() {
    const gx = AX;
    const gy = AY;
    const gw = AW;
    const gh = AH;

    const ox = gx - gw * 0.29;
    const oy = gy - gh * 0.25;

    const sx = gw * 0.64 / 4.45;
    const sy = gh * 0.51 / 3.45;

    const parts = [
      panel(gx, gy, gw, gh, '#64748B', 0.95, 1.5),
      txt(
        'Starting plan',
        P ? 28 : 23,
        INK,
        gx, gy + gh * 0.40,
        gw - 0.35, true
      ),
      txt(
        'y · Rich trays',
        P ? 20 : 17,
        Y,
        gx, gy + gh * 0.28,
        gw - 0.40, true
      )
    ];

    for (let i = 1; i <= 4; i++) {
      const xx = ox + i * sx;

      parts.push(
        line(xx, oy, xx, oy + 3 * sy, '#415161', 1),
        line(xx, oy - 0.045, xx, oy + 0.045, X, 1.6),
        txt(
          String(i),
          P ? 17 : 15,
          MUTED,
          xx, oy - 0.20,
          sx * 0.80
        )
      );
    }

    for (let i = 1; i <= 3; i++) {
      const yy = oy + i * sy;

      parts.push(
        line(ox, yy, ox + 4 * sx, yy, '#415161', 1),
        line(ox - 0.045, yy, ox + 0.045, yy, Y, 1.6),
        txt(
          String(i),
          P ? 17 : 15,
          MUTED,
          ox - 0.22, yy, 0.35
        )
      );
    }

    parts.push(
      line(ox, oy, ox + 4.45 * sx, oy, X, 2.5),
      line(ox, oy, ox, oy + 3.45 * sy, Y, 2.5),

      line(
        ox + 4.45 * sx, oy,
        ox + 4.45 * sx - 0.11, oy + 0.075,
        X, 2
      ),
      line(
        ox + 4.45 * sx, oy,
        ox + 4.45 * sx - 0.11, oy - 0.075,
        X, 2
      ),
      line(
        ox, oy + 3.45 * sy,
        ox - 0.075, oy + 3.45 * sy - 0.11,
        Y, 2
      ),
      line(
        ox, oy + 3.45 * sy,
        ox + 0.075, oy + 3.45 * sy - 0.11,
        Y, 2
      ),

      txt(
        '0', 15, MUTED,
        ox - 0.17, oy - 0.20,
        0.30
      ),

      txt(
        'x · Standard trays',
        P ? 21 : 17,
        X,
        gx, gy - gh * 0.41,
        gw - 0.35, true
      )
    );

    const halo = circle(
      ox, oy, 0.23,
      GOLD, 0.13, 0
    );

    const dot = new M.Dot({
      point: pt(ox, oy),
      radius: 0.095,
      color: GOLD
    });

    const originLabel = txt(
      '(0, 0)',
      P ? 21 : 19,
      GOLD,
      ox + (P ? 0.62 : 0.44),
      oy + 0.28,
      P ? 1.15 : 0.85,
      true
    );

    return {
      body: group(...parts),
      halo,
      dot,
      label: originLabel
    };
  }

  // ════════════════════════════════════════════════════════════
  // SENTENCE-SYNCHRONIZED SCENE — 57 BEATS
  // ════════════════════════════════════════════════════════════

  // 00 — One full simplex problem, from first tableau to best plan.
  await until(S(0));

  const intro = roadmap();

  await enter(intro.frame);
  await stagger(intro.cards, 1.05);
  await enter(intro.connectors);

  // 01 — This is part 3 of the simplex method.
  await until(S(1));

  await caption(
    'Simplex method · Part 3',
    GOLD,
    P ? 29 : 30
  );

  // 02 — Let us remember our case.
  await until(S(2));

  await clear();

  const opening = bakery();

  await enter(opening);
  await caption('Our bakery', GOLD, 31);

  // 03 — Look at the bakery at the beginning of the day.
  await until(S(3));

  await caption(
    'A new day at the bakery',
    GOLD,
    P ? 29 : 31
  );

  // 04 — Two products: standard trays x, rich trays y.
  await until(S(4));

  await clear();

  const standard = product(
    0, X, 'x', 'Standard trays', false
  );

  const rich = product(
    1, Y, 'y', 'Rich trays', true
  );

  await stagger([standard, rich], 0.90);

  // 05 — The baker decides how many trays of each kind to make.
  await until(S(5));

  const decisionMark = txt(
    '?',
    P ? 38 : 48,
    GOLD,
    0, P ? 0 : 0.38,
    P ? 0.45 : 0.75,
    true
  );

  await enter(decisionMark);

  await caption(
    'How many trays today?',
    GOLD,
    P ? 28 : 29
  );

  // 06 — x is the number of standard trays per day.
  await until(S(6));

  await leave(decisionMark);

  const standardDaily = dailyLabel(
    0, 'x', 'Standard trays', X
  );

  await enter(standardDaily);
  await focus(productOutline(0, X));

  // 07 — y is the number of rich trays per day.
  await until(S(7));

  const richDaily = dailyLabel(
    1, 'y', 'Rich trays', Y
  );

  await enter(richDaily);
  await focus(productOutline(1, Y));

  // 08 — Standard earns three coins, rich earns two coins.
  await until(S(8));

  await unfocus();

  if (note) {
    await leave(note);
    note = null;
  }

  const standardProfit = earnings(0, 3);
  const richProfit = earnings(1, 2);

  await enter(standardProfit.coins, standardProfit.label);
  await enter(richProfit.coins, richProfit.label);

  // 09 — A standard tray earns one coin more.
  await until(S(9));

  await pulse(standardProfit.label, GOLD);

  await caption(
    'One extra coin per standard tray',
    GOLD,
    P ? 25 : 27
  );

  // 10 — The bakery has three resource limits.
  await until(S(10));

  await clear();

  const meterShells = resources.map(resourceShell);
  const meterContents = resources.map(resourceContents);

  await stagger(meterShells, 0.90);

  await caption(
    'Three limits on production',
    INK,
    P ? 28 : 29
  );

  // 11 — Four portions of standard dough.
  await until(S(11));

  await enter(meterContents[0]);
  await focus(resourceOutline(0));

  // 12 — Three portions of rich dough.
  await until(S(12));

  await enter(meterContents[1]);
  await focus(resourceOutline(1));

  // 13 — Five mixer slots, shared by both products.
  await until(S(13));

  await enter(meterContents[2]);
  await focus(resourceOutline(2));

  // 14 — Largest possible profit without breaking the limits.
  await until(S(14));

  await unfocus();

  await caption(
    'Goal: largest possible profit',
    GOLD,
    P ? 30 : 32
  );

  // 15 — One goal and three limits.
  await until(S(15));

  await focus(
    resourceOutline(0),
    resourceOutline(1),
    resourceOutline(2)
  );

  await caption(
    'One goal · Three limits',
    GOLD,
    P ? 30 : 32
  );

  // 16 — Build the mathematical model.
  await until(S(16));

  await clear();

  const model = modelShell();

  await enter(model);

  // 17 — Standard trays earn three times x.
  await until(S(17));

  const xContribution = expression(
    [
      ['Standard:', X],
      ['3x', X]
    ],
    P ? -1.55 : -3.00,
    modelYs[0],
    P ? 32 : 37,
    P ? 2.80 : 4.75
  );

  await enter(xContribution);

  // 18 — Rich trays earn two times y.
  await until(S(18));

  const yContribution = expression(
    [
      ['Rich:', Y],
      ['2y', Y]
    ],
    P ? 1.55 : 3.00,
    modelYs[0],
    P ? 32 : 37,
    P ? 2.80 : 4.75
  );

  await enter(yContribution);

  // 19 — Maximize 3x + 2y.
  await until(S(19));

  await leave(xContribution, yContribution);

  const objective = expression(
    [
      ['Maximize', GOLD],
      ['3x', X],
      ['+', MUTED],
      ['2y', Y]
    ],
    0, modelYs[0],
    P ? 40 : 43,
    MW - 0.85
  );

  await enter(objective);

  // 20 — Now build the limits one at a time.
  await until(S(20));

  const constraintDivider = line(
    -MW / 2 + 0.40,
    P ? 2.22 : 0.80,
    MW / 2 - 0.40,
    P ? 2.22 : 0.80,
    '#536478', 1.3
  );

  await enter(constraintDivider);

  // 21 — Standard dough: x ≤ 4.
  await until(S(21));

  const limit1 = modelConstraint(0, [
    ['x', X],
    ['≤', MUTED],
    ['4', INK]
  ]);

  await enter(limit1);

  // 22 — Rich dough: y ≤ 3.
  await until(S(22));

  const limit2 = modelConstraint(1, [
    ['y', Y],
    ['≤', MUTED],
    ['3', INK]
  ]);

  await enter(limit2);

  // 23 — Mixer: x + y ≤ 5.
  await until(S(23));

  const limit3 = modelConstraint(2, [
    ['x', X],
    ['+', MUTED],
    ['y', Y],
    ['≤', MUTED],
    ['5', INK]
  ]);

  await enter(limit3);

  // 24 — Read the three limits together.
  await until(S(24));

  const allLimitsHeight =
    modelYs[1] - modelYs[3] + modelRowH + 0.08;

  await focus(outline(
    0,
    (modelYs[1] + modelYs[3]) / 2,
    MW - 0.54,
    allLimitsHeight,
    GREEN, 2.5
  ));

  // 25 — Repeat x ≤ 4, y ≤ 3, x + y ≤ 5.
  await until(S(25));

  await unfocus();

  const limitHighlights = [
    modelOutline(1, X),
    modelOutline(2, ORANGE),
    modelOutline(3, VIOLET)
  ];

  focusItems = limitHighlights;

  await stagger(limitHighlights, 1.25);

  // 26 — x and y cannot be negative.
  await until(S(26));

  await unfocus();

  const nonnegative = expression(
    [
      ['x', X],
      ['≥ 0', INK],
      ['   ', MUTED],
      ['y', Y],
      ['≥ 0', INK]
    ],
    0, modelYs[4],
    P ? 36 : 32,
    MW - 0.85
  );

  await enter(nonnegative);

  // 27 — Simplex finds the best plan step by step.
  await until(S(27));

  await focus(modelOutline(0, GREEN));

  // 28 — Now we start.
  await until(S(28));

  await clear();

  const compactModel = expression(
    [
      ['Maximize', GOLD],
      ['3x', X],
      ['+', MUTED],
      ['2y', Y]
    ],
    P ? 0 : -4.03,
    P ? 4.98 : 2.40,
    P ? 25 : 23,
    P ? 5.90 : 4.70
  );

  const slackMeterShells = resources.map(resourceShell);
  const slackMeterContents = resources.map(resourceContents);

  await enter(compactModel);

  await stagger(
    slackMeterShells.map((shell, i) =>
      group(shell, slackMeterContents[i])
    ),
    0.90
  );

  // 29 — Why do we need another kind of variable?
  await until(S(29));

  await caption(
    'How do we turn limits into equations?',
    GOLD,
    P ? 26 : 28
  );

  // 30 — Simplex works with equations and equals signs.
  await until(S(30));

  await caption(
    'A limit becomes an equation',
    INK,
    P ? 28 : 29
  );

  const equalityReminder = expression(
    [
      ['≤', MUTED],
      ['→', GOLD],
      ['=', GREEN]
    ],
    P ? 0 : 3.75,
    P ? -4.15 : 2.39,
    P ? 39 : 35,
    P ? 4.40 : 3.50
  );

  await enter(equalityReminder);

  // 31 — Add one slack variable for each limit.
  await until(S(31));

  await leave(equalityReminder);

  await focus(
    resourceOutline(0, SLACK),
    resourceOutline(1, SLACK),
    resourceOutline(2, SLACK)
  );

  await caption(
    'One slack variable per limit',
    SLACK,
    P ? 28 : 29
  );

  // 32 — Slack is the amount left unused.
  await until(S(32));

  await caption(
    'Slack = amount left unused',
    SLACK,
    P ? 29 : 31
  );

  // 33 — Name the unused amounts s₁, s₂ and s₃.
  await until(S(33));

  await unfocus();

  const tags = resources.map((_, i) => slackTag(i));

  await stagger(tags, 1.05);

  // 34 — Standard trays plus unused standard dough equal four.
  await until(S(34));

  await clear();

  const eqCards = equations.map((_, i) => equationCard(i));

  await enter(eqCards[0].body, eqCards[0].formula);

  await caption(
    'Used dough + unused dough = total dough',
    INK,
    P ? 24 : 25
  );

  // 35 — x + s₁ = 4.
  await until(S(35));

  await focus(equationOutline(0, X));

  await pulse(eqCards[0].formula, SLACK, 0.65);

  // 36 — y + s₂ = 3.
  await until(S(36));

  await unfocus();

  await enter(eqCards[1].body, eqCards[1].formula);

  await focus(equationOutline(1, ORANGE));

  await caption(
    'Used rich dough + unused rich dough',
    INK,
    P ? 25 : 26
  );

  // 37 — x + y + s₃ = 5.
  await until(S(37));

  await unfocus();

  await enter(eqCards[2].body, eqCards[2].formula);

  await focus(equationOutline(2, VIOLET));

  await caption(
    'Used mixer slots + empty mixer slots',
    INK,
    P ? 25 : 26
  );

  // 38 — Self-check: when x = 2, what is s₁?
  await until(S(38));

  await clear();

  const exercise = slackExercise();

  await enter(exercise.frame);
  await enter(exercise.question);

  // 39 — Four minus two leaves two portions unused.
  await until(S(39));

  await leave(exercise.question);

  await enter(exercise.answer);
  await enter(exercise.result);

  await pulse(exercise.answer, SLACK, 0.70);

  // 40 — Put the equations into the simplex tableau.
  await until(S(40));

  await clear();

  const shell = tableShell();
  const reference = equationReference();

  await enter(shell, reference.frame);
  await stagger(reference.refs, 0.80);

  await caption(
    'Simplex tableau',
    INK,
    P ? 29 : 30
  );

  // 41 — Column names: x, y, s₁, s₂, s₃ and RHS.
  await until(S(41));

  const tableHeadings = headers.map((_, j) => tableHeader(j));

  await stagger(tableHeadings.slice(1), 1.30);

  // 42 — RHS means right-hand side.
  await until(S(42));

  await focus(columnOutline(6, GOLD, 0, 3));

  await caption(
    'RHS = right-hand side',
    GOLD,
    P ? 28 : 30
  );

  // 43 — First row: 1, 0, 1, 0, 0, 4.
  await until(S(43));

  await unfocus();

  const rows = data.map((_, i) => constraintRow(i));

  await focus(referenceOutline(reference, 0));

  await stagger(rows[0], 1.05);

  // 44 — One x plus one s₁ equals four.
  await until(S(44));

  await focus(
    cellOutline(1, 1, X),
    cellOutline(3, 1, SLACK),
    cellOutline(6, 1, GOLD)
  );

  await caption(
    '1x + 1s₁ = 4',
    INK,
    P ? 34 : 35
  );

  // 45 — Second row: 0, 1, 0, 1, 0, 3.
  await until(S(45));

  await focus(referenceOutline(reference, 1));

  await stagger(rows[1], 1.05);

  await caption(
    '1y + 1s₂ = 3',
    INK,
    P ? 34 : 35
  );

  // 46 — Third row: 1, 1, 0, 0, 1, 5.
  await until(S(46));

  await focus(referenceOutline(reference, 2));

  await stagger(rows[2], 1.05);

  await caption(
    '1x + 1y + 1s₃ = 5',
    INK,
    P ? 31 : 34
  );

  // 47 — The bottom row shows the possible gain.
  await until(S(47));

  await focus(rowOutline(4, GREEN));

  const gainLabel = tableCell(gain[0], 0, 4, true);

  await enter(gainLabel);

  await caption(
    'Possible gain from each column',
    GREEN,
    P ? 26 : 28
  );

  // 48 — Initial gains: 3, 2, 0, 0, 0 coins per unit.
  await until(S(48));

  const gainCells = gain.slice(1, 6).map((s, j) =>
    tableCell(s, j + 1, 4, true)
  );

  await stagger(gainCells, 1.10);

  await caption(
    'Gain in coins per unit',
    GREEN,
    P ? 27 : 29
  );

  // 49 — Initially no trays: x = 0 and y = 0.
  await until(S(49));

  await unfocus();

  await leave(reference.frame, ...reference.refs);

  const startPlan = expression(
    [
      ['x = 0', X],
      ['   ', MUTED],
      ['y = 0', Y]
    ],
    AX, AY,
    P ? 42 : 30,
    AW - 0.45
  );

  const startPlanCard = group(
    panel(
      AX, AY, AW, AH,
      '#64748B', 0.95, 1.5
    ),
    txt(
      'Nothing made yet',
      P ? 30 : 24,
      INK,
      AX, AY + AH * 0.35,
      AW - 0.40, true
    ),
    tray(
      AX - AW * 0.22,
      AY - AH * 0.27,
      AW * 0.38,
      P ? 0.65 : 0.58,
      X, false, true
    ),
    tray(
      AX + AW * 0.22,
      AY - AH * 0.27,
      AW * 0.38,
      P ? 0.65 : 0.58,
      Y, true, true
    )
  );

  await enter(startPlanCard, startPlan);

  await caption(
    'Starting plan: no production',
    INK,
    P ? 26 : 28
  );

  // 50 — Our starting plan is the graph point (0, 0).
  await until(S(50));

  await leave(startPlanCard, startPlan);

  const graph = originGraph();

  await enter(graph.body);
  await enter(graph.halo, graph.dot, graph.label);

  await caption(
    'Starting point: (0, 0)',
    GOLD,
    P ? 29 : 30
  );

  // 51 — The full unused amounts are four, three and five.
  await until(S(51));

  await focus(columnOutline(6, GOLD, 1, 3));

  await caption(
    's₁ = 4     s₂ = 3     s₃ = 5',
    SLACK,
    P ? 28 : 32
  );

  // 52 — The three slack variables are the basic variables.
  await until(S(52));

  await unfocus();

  await enter(tableHeadings[0]);

  const basicLabels = data.map((r, i) =>
    tableCell(r[0], 0, i + 1)
  );

  await stagger(basicLabels, 0.85);

  await caption(
    'Basic variables: s₁, s₂, s₃',
    SLACK,
    P ? 26 : 28
  );

  // 53 — Each row has one basic variable.
  await until(S(53));

  await focus(columnOutline(0, SLACK, 1, 3));

  // 54 — Starting profit is zero coins.
  await until(S(54));

  await unfocus();

  const profitBadge = group(
    panel(
      AX,
      P ? -4.55 : -2.40,
      P ? 3.85 : 3.42,
      P ? 0.55 : 0.49,
      GOLD,
      0.98,
      1.7,
      0.11
    ),
    txt(
      'Profit = 0 coins',
      P ? 24 : 23,
      GOLD,
      AX,
      P ? -4.55 : -2.40,
      P ? 3.55 : 3.12,
      true
    )
  );

  if (note) {
    await leave(note);
    note = null;
  }

  await enter(profitBadge);

  await pulse(graph.dot, GOLD, 0.65);

  // 55 — Recap: slack variables, tableau, starting point (0, 0).
  await until(S(55));

  await focus(
    columnOutline(0, SLACK, 1, 3),
    columnOutline(6, GOLD, 1, 3)
  );

  const recap = txt(
    P ? 'Three slack variables · Start at (0, 0)'
      : 'Three slack variables · First tableau · Start at (0, 0)',
    P ? 23 : 23,
    INK,
    P ? 0 : TCX,
    P ? -5.05 : -2.40,
    P ? 6.65 : TW - 0.20,
    true
  );

  await enter(recap);

  // 56 — Next, choose the first product using the bottom row.
  await until(S(56));

  await leave(recap);

  await focus(outline(
    (colX(1) + colX(2)) / 2,
    rowY(4),
    2 * cellW - 0.10,
    rowH - 0.10,
    GREEN, 2.7
  ));

  const nextPrompt = txt(
    'Which product should we make first?',
    P ? 25 : 25,
    GREEN,
    P ? 0 : TCX,
    P ? -5.05 : -2.40,
    P ? 6.65 : TW - 0.25,
    true
  );

  await enter(nextPrompt);

  // Finish gently, leaving an empty stage for STEP 02.
  await until(Math.max(S(56), E(56) - 0.50));

  await clear();
}
