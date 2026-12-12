// STEP 03
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Find the Leaving Variable
  // Sentence beats: 0–29.
  // Landscape and portrait layouts.
  // Preserves the approved resource meters, ratio cards and tableau.
  // Integration note: browser rendering and audio synchronization
  // require verification in the supplied live engine.

  const CYAN = C.cyan;
  const PINK = C.pink || '#F472B6';
  const GOLD = C.amber;
  const GREEN = C.green;
  const PURPLE = C.violet || '#A78BFA';
  const ORANGE = '#FB923C';
  const RED = '#F87171';
  const WHITE = C.ink;
  const MUTED = C.muted;

  const pt = (x, y) => [x, y, 0];

  function txt(s, size, color, x, y, maxW = 20) {
    const t = T(s, size, color, true);

    if (t.getWidth() > maxW) {
      t.scale(maxW / t.getWidth());
    }

    t.moveTo(pt(x, y));
    return t;
  }

  function box(x, y, w, h, color, opacity = 0.08, sw = 1.5) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.13,
      color,
      strokeWidth: sw
    });

    r.setFill(color, opacity);
    r.moveTo(pt(x, y));

    return r;
  }

  function line(x1, y1, x2, y2, color, sw = 1.5) {
    return new M.Line({
      start: pt(x1, y1),
      end: pt(x2, y2),
      color,
      strokeWidth: sw
    });
  }

  const fadeIn = (m, rt = 0.4) =>
    new M.FadeIn(m, { runTime: rt });

  const fadeOut = (m, rt = 0.35) =>
    new M.FadeOut(m, { runTime: rt });

  const indicate = (m, color = GOLD, rt = 0.65) =>
    new M.Indicate(m, { color, runTime: rt });

  const create = (m, rt = 0.4) =>
    new M.Create(m, { runTime: rt });

  // ============================================================
  // RESOURCE DEFINITIONS
  // ============================================================

  const resources = [
    {
      name: 'Standard dough',
      variable: 's₁',
      capacity: 4,
      entry: 1,
      color: CYAN
    },
    {
      name: 'Rich dough',
      variable: 's₂',
      capacity: 3,
      entry: 0,
      color: ORANGE
    },
    {
      name: 'Mixer space',
      variable: 's₃',
      capacity: 5,
      entry: 1,
      color: PURPLE
    }
  ];

  // ============================================================
  // STANDARD TRAY ICON
  // ============================================================

  function trayIcon(x, y, scale = 1, color = CYAN, opacity = 0.82) {
    const base = box(
      x,
      y,
      0.64 * scale,
      0.37 * scale,
      color,
      0.13,
      1.7
    );

    const pieces = [];

    for (let j = 0; j < 3; j++) {
      pieces.push(
        box(
          x + (j - 1) * 0.16 * scale,
          y,
          0.12 * scale,
          0.19 * scale,
          color,
          opacity,
          0.8
        )
      );
    }

    return new M.VGroup(base, ...pieces);
  }

  // ============================================================
  // RESOURCE METERS
  // ============================================================

  function makeResourcePanel(full = false) {
    const centerX = full || P ? 0 : 3.30;

    const RW = full
      ? (P ? 7.05 : 11.60)
      : (P ? 7.05 : 6.05);

    const RH = full
      ? (P ? 1.42 : 1.02)
      : (P ? 1.04 : 0.94);

    const ROW_Y = full
      ? (P ? [2.9, 1.05, -0.8] : [1.15, -0.10, -1.35])
      : (P ? [-0.05, -1.30, -2.55] : [1.15, 0, -1.15]);

    const HEADER_Y = full
      ? (P ? 4.6 : 2.42)
      : (P ? 0.91 : 2.43);

    const TRAY_Y = full
      ? (P ? -2.35 : -2.35)
      : (P ? -3.65 : -1.94);

    const NAME_X = centerX + (
      full
        ? (P ? -2.35 : -4.35)
        : (P ? -2.35 : -1.95)
    );

    const SLOT_X = centerX + (
      full
        ? (P ? 0.55 : 0.25)
        : (P ? 0.45 : 0.12)
    );

    const ENTRY_X = centerX + (
      full
        ? (P ? 2.8 : 4.65)
        : (P ? 2.8 : 2.40)
    );

    const SLOT_W = full
      ? (P ? 0.43 : 0.61)
      : (P ? 0.43 : 0.39);

    const SLOT_H = full
      ? (P ? 0.46 : 0.49)
      : (P ? 0.44 : 0.43);

    const SLOT_GAP = full
      ? (P ? 0.52 : 0.76)
      : (P ? 0.52 : 0.49);

    const rowCards = [];
    const rowLabels = [];
    const entries = [];
    const outlines = [];
    const slotOutlines = [[], [], []];

    function slotX(r, j) {
      return SLOT_X +
        (j - (resources[r].capacity - 1) / 2) * SLOT_GAP;
    }

    function slotOutline(r, j) {
      return box(
        slotX(r, j),
        ROW_Y[r],
        SLOT_W,
        SLOT_H,
        resources[r].color,
        0.035,
        1.5
      );
    }

    function doughPortion(r, j) {
      return box(
        slotX(r, j),
        ROW_Y[r],
        SLOT_W - 0.09,
        SLOT_H - 0.09,
        resources[r].color,
        0.88,
        1
      );
    }

    function mixerTray(j) {
      return box(
        slotX(2, j),
        ROW_Y[2],
        SLOT_W - 0.09,
        SLOT_H - 0.09,
        CYAN,
        0.90,
        1.5
      );
    }

    resources.forEach((r, i) => {
      const row = box(
        centerX,
        ROW_Y[i],
        RW,
        RH,
        r.color,
        0.035,
        1.2
      );

      rowCards.push(row);

      const labelWidth = full
        ? (P ? 2.15 : 2.7)
        : (P ? 2.15 : 1.83);

      const name = txt(
        r.name,
        full ? (P ? 20 : 23) : (P ? 19 : 18),
        WHITE,
        NAME_X,
        ROW_Y[i] + 0.15,
        labelWidth
      );

      const sub = txt(
        `${r.variable} · ${r.capacity} total`,
        full ? 17 : 15,
        r.color,
        NAME_X,
        ROW_Y[i] - 0.20,
        labelWidth
      );

      rowLabels.push(new M.VGroup(name, sub));

      if (!full) {
        entries.push(
          txt(
            String(r.entry),
            P ? 28 : 27,
            CYAN,
            ENTRY_X,
            ROW_Y[i],
            0.65
          )
        );
      }

      for (let j = 0; j < r.capacity; j++) {
        const slot = slotOutline(i, j);

        outlines.push(slot);
        slotOutlines[i].push(slot);
      }
    });

    const heading = txt(
      full ? 'Standard dough runs out first' : 'Standard trays · Resources',
      full ? (P ? 29 : 30) : (P ? 25 : 23),
      full ? GOLD : WHITE,
      centerX,
      HEADER_Y,
      RW - 0.25
    );

    const baseParts = [
      heading,
      ...rowCards,
      ...rowLabels,
      ...outlines,
      ...entries
    ];

    let columnOutline = null;

    if (!full) {
      const entryHeading = txt(
        'x',
        P ? 22 : 23,
        CYAN,
        ENTRY_X,
        ROW_Y[0] + RH / 2 + 0.18,
        0.65
      );

      columnOutline = box(
        ENTRY_X,
        (ROW_Y[0] + ROW_Y[2]) / 2,
        P ? 0.90 : 0.75,
        ROW_Y[0] - ROW_Y[2] + RH - 0.09,
        CYAN,
        0,
        2.2
      );

      baseParts.push(entryHeading, columnOutline);
    }

    const base = new M.VGroup(...baseParts);

    const standard = Array.from(
      { length: 4 },
      (_, j) => doughPortion(0, j)
    );

    const rich = Array.from(
      { length: 3 },
      (_, j) => doughPortion(1, j)
    );

    return {
      full,
      centerX,
      RW,
      RH,
      ROW_Y,
      HEADER_Y,
      TRAY_Y,
      NAME_X,
      SLOT_X,
      ENTRY_X,
      SLOT_W,
      SLOT_H,
      SLOT_GAP,
      base,
      heading,
      rowCards,
      rowLabels,
      entries,
      columnOutline,
      slotOutlines,
      slotX,
      doughPortion,
      mixerTray,
      standard,
      rich,
      mixer: [],
      made: 0,
      strip: null
    };
  }

  // ============================================================
  // CHANGING TRAY STRIP
  // ============================================================

  function trayStrip(panel, count) {
    const parts = [];

    const scale = panel.full
      ? (P ? 0.98 : 1.12)
      : (P ? 0.92 : 0.82);

    const gap = panel.full
      ? (P ? 0.79 : 1.02)
      : (P ? 0.76 : 0.69);

    const labelX = panel.centerX + (
      panel.full
        ? (P ? -2.65 : -4.65)
        : (P ? -2.35 : -2.25)
    );

    const startX = panel.centerX + (
      panel.full
        ? (P ? -1.15 : -2.60)
        : (P ? -0.90 : -0.76)
    );

    parts.push(
      txt(
        `x = ${count}`,
        panel.full ? 28 : 23,
        CYAN,
        labelX,
        panel.TRAY_Y,
        panel.full ? 1.65 : 1.25
      )
    );

    for (let j = 0; j < 4; j++) {
      const x = startX + j * gap;

      if (j < count) {
        parts.push(
          trayIcon(x, panel.TRAY_Y, scale)
        );
      } else {
        parts.push(
          box(
            x,
            panel.TRAY_Y,
            0.64 * scale,
            0.37 * scale,
            MUTED,
            0.02,
            1
          )
        );
      }
    }

    return new M.VGroup(...parts);
  }

  async function showTrayStrip(panel, count) {
    const next = trayStrip(panel, count);
    const animations = [];

    if (panel.strip) {
      animations.push(fadeOut(panel.strip, 0.20));
    }

    animations.push(fadeIn(next, 0.25));

    await play(...animations);

    panel.strip = next;
  }

  async function addStandardTray(panel, rt = 0.45) {
    if (panel.made >= 4) return;

    const j = panel.made;
    const usedDough = panel.standard[panel.standard.length - 1];
    const newTray = panel.mixerTray(j);
    const nextStrip = trayStrip(panel, j + 1);

    const animations = [
      fadeOut(usedDough, rt),
      fadeIn(newTray, rt),
      fadeIn(nextStrip, rt)
    ];

    if (panel.strip) {
      animations.push(fadeOut(panel.strip, rt));
    }

    await play(...animations);

    panel.standard.pop();
    panel.mixer.push(newTray);
    panel.made++;
    panel.strip = nextStrip;
  }

  async function resetResources(panel) {
    const restored = [];

    for (let j = panel.standard.length; j < 4; j++) {
      restored.push(panel.doughPortion(0, j));
    }

    const nextStrip = trayStrip(panel, 0);

    const animations = [
      ...panel.mixer.map(m => fadeOut(m, 0.30)),
      ...restored.map(m => fadeIn(m, 0.35)),
      fadeIn(nextStrip, 0.30)
    ];

    if (panel.strip) {
      animations.push(fadeOut(panel.strip, 0.25));
    }

    await play(...animations);

    panel.standard.push(...restored);
    panel.mixer = [];
    panel.made = 0;
    panel.strip = nextStrip;
  }

  function visibleResourceObjects(panel) {
    return [
      panel.base,
      ...panel.standard,
      ...panel.rich,
      ...panel.mixer,
      ...(panel.strip ? [panel.strip] : [])
    ];
  }

  // ============================================================
  // SIMPLEX TABLEAU
  // ============================================================

  const columnNames = ['x', 'y', 's₁', 's₂', 's₃', 'RHS'];

  const columnColors = [
    CYAN,
    PINK,
    MUTED,
    MUTED,
    MUTED,
    GOLD
  ];

  const data = [
    [1, 0, 1, 0, 0, 4],
    [0, 1, 0, 1, 0, 3],
    [1, 1, 0, 0, 1, 5],
    [3, 2, 0, 0, 0, 0]
  ];

  const rowNames = ['s₁', 's₂', 's₃', 'cⱼ − zⱼ'];

  function makeTableau(full = false) {
    const centerX = full || P ? 0 : -3.30;

    const TW = full
      ? (P ? 7.10 : 11.90)
      : (P ? 7.10 : 6.15);

    const TH = full
      ? (P ? 5.65 : 3.75)
      : (P ? 3.23 : 3.55);

    const TCY = full
      ? (P ? 1.05 : 0.35)
      : (P ? 2.93 : 0.30);

    const LEFT = centerX - TW / 2;
    const RIGHT = centerX + TW / 2;
    const TOP = TCY + TH / 2;
    const BOTTOM = TCY - TH / 2;

    const LABEL_W = full
      ? (P ? 1.10 : 1.75)
      : (P ? 1.02 : 0.96);

    const CW = (TW - LABEL_W) / 6;
    const HH = TH / 5;

    const cx = j =>
      LEFT + LABEL_W + (j + 0.5) * CW;

    const ry = i =>
      TOP - (i + 0.5) * HH;

    const parts = [];
    const headers = [];
    const rowLabels = [];
    const numberCells = [];

    parts.push(
      box(centerX, TCY, TW, TH, MUTED, 0.035, 1.5)
    );

    parts.push(
      box(
        centerX,
        ry(0),
        TW - 0.10,
        HH - 0.08,
        MUTED,
        0.10,
        0.7
      )
    );

    parts.push(
      box(
        centerX,
        ry(4),
        TW - 0.10,
        HH - 0.08,
        GREEN,
        0.045,
        0.7
      )
    );

    parts.push(
      txt(
        'Basic',
        full ? 22 : 17,
        MUTED,
        LEFT + LABEL_W / 2,
        ry(0),
        LABEL_W - 0.12
      )
    );

    columnNames.forEach((name, j) => {
      const header = txt(
        name,
        full ? (P ? 24 : 27) : (P ? 22 : 19),
        columnColors[j],
        cx(j),
        ry(0),
        CW - 0.08
      );

      headers.push(header);
      parts.push(header);
    });

    for (let i = 1; i <= 4; i++) {
      parts.push(
        line(
          LEFT + 0.08,
          TOP - i * HH,
          RIGHT - 0.08,
          TOP - i * HH,
          MUTED,
          i === 4 ? 2 : 0.8
        )
      );
    }

    parts.push(
      line(
        LEFT + LABEL_W,
        BOTTOM + 0.08,
        LEFT + LABEL_W,
        TOP - 0.08,
        MUTED,
        1.4
      )
    );

    parts.push(
      line(
        cx(5) - CW / 2,
        BOTTOM + 0.08,
        cx(5) - CW / 2,
        TOP - 0.08,
        MUTED,
        2
      )
    );

    data.forEach((row, i) => {
      const rowLabel = txt(
        rowNames[i],
        full ? (P ? 23 : 25) : (P ? 20 : 18),
        MUTED,
        LEFT + LABEL_W / 2,
        ry(i + 1),
        LABEL_W - 0.12
      );

      rowLabels.push(rowLabel);
      parts.push(rowLabel);

      const cells = [];

      row.forEach((n, j) => {
        const value = txt(
          String(n),
          full ? (P ? 30 : 32) : (P ? 26 : 25),
          j === 0 ? CYAN : j === 1 ? PINK : WHITE,
          cx(j),
          ry(i + 1),
          CW - 0.10
        );

        cells.push(value);
        parts.push(value);
      });

      numberCells.push(cells);
    });

    const group = new M.VGroup(...parts);

    // Highlight the entering column without including the gain row.

    const constraintColumnY = (ry(0) + ry(3)) / 2;

    const xColumn = box(
      cx(0),
      constraintColumnY,
      CW - 0.09,
      4 * HH - 0.09,
      CYAN,
      0,
      2.5
    );

    const leavingRow = box(
      centerX,
      ry(1),
      TW - 0.12,
      HH - 0.09,
      GOLD,
      0,
      2.8
    );

    return {
      group,
      headers,
      rowLabels,
      numberCells,
      xColumn,
      leavingRow,
      centerX,
      TW,
      TH,
      TCY,
      CW,
      HH,
      LEFT,
      RIGHT,
      TOP,
      BOTTOM,
      cx,
      ry
    };
  }

  // ============================================================
  // CALCULATION CARDS
  // ============================================================

  const CALC_Y = P ? -4.77 : -2.61;

  let calculation = null;

  function calcCard(label, formula, color) {
    const w = P ? 6.95 : 11.90;
    const h = P ? 1.18 : 0.53;

    const bg = box(
      0,
      CALC_Y,
      w,
      h,
      color,
      0.07,
      1.5
    );

    const heading = txt(
      label,
      P ? 18 : 19,
      color,
      P ? 0 : -3.85,
      CALC_Y + (P ? 0.29 : 0),
      P ? 6.45 : 3.55
    );

    const equation = txt(
      formula,
      P ? 28 : 24,
      WHITE,
      P ? 0 : 1.85,
      CALC_Y - (P ? 0.18 : 0),
      P ? 6.45 : 7.10
    );

    return new M.VGroup(bg, heading, equation);
  }

  async function changeCalc(label, formula, color, extra = []) {
    const next = calcCard(label, formula, color);

    const animations = [
      ...(calculation ? [fadeOut(calculation, 0.22)] : []),
      fadeIn(next, 0.35),
      ...extra
    ];

    await play(...animations);

    calculation = next;
  }

  async function clearCalc() {
    if (!calculation) return;

    await play(fadeOut(calculation, 0.25));
    calculation = null;
  }

  // ============================================================
  // INITIAL COMBINED VIEW
  // ============================================================

  const meter = makeResourcePanel(false);
  const initialTable = makeTableau(false);

  const tableHeading = txt(
    'Entering variable: x',
    P ? 25 : 24,
    CYAN,
    initialTable.centerX,
    P ? 4.77 : 2.43,
    initialTable.TW - 0.20
  );

  // 0 — We have chosen standard trays.
  // How many can we make?

  await until(S(0));

  await play(
    fadeIn(initialTable.group, 0.65),
    fadeIn(tableHeading, 0.55),
    fadeIn(meter.base, 0.65),
    new M.LaggedStart(
      [...meter.standard, ...meter.rich].map(
        m => fadeIn(m, 0.35)
      ),
      {
        lagRatio: 0.07,
        runTime: 0.85
      }
    )
  );

  // 1 — One limit will stop us.

  await until(S(1));

  await play(
    new M.LaggedStart(
      [
        indicate(meter.rowCards[0], CYAN),
        indicate(meter.rowCards[1], ORANGE),
        indicate(meter.rowCards[2], PURPLE)
      ],
      {
        lagRatio: 0.25,
        runTime: 1.30
      }
    )
  );

  // 2 — Imagine adding standard trays one at a time.

  await until(S(2));

  await showTrayStrip(meter, 0);

  // 3 — Look at the x column: one, zero, one.

  await until(S(3));

  await play(
    create(initialTable.xColumn, 0.50),
    indicate(initialTable.headers[0], CYAN)
  );

  await play(
    new M.LaggedStart(
      [
        indicate(initialTable.numberCells[0][0], CYAN),
        indicate(initialTable.numberCells[1][0], CYAN),
        indicate(initialTable.numberCells[2][0], CYAN)
      ],
      {
        lagRatio: 0.35,
        runTime: 1.45
      }
    )
  );

  // 4 — These numbers are the resource use of one tray.

  await until(S(4));

  await changeCalc(
    'For one standard tray',
    'Resource used per tray',
    CYAN,
    [
      indicate(initialTable.xColumn, CYAN),
      indicate(meter.columnOutline, CYAN)
    ]
  );

  // 5 — One portion of standard dough and one mixer slot.

  await until(S(5));

  await clearCalc();
  await addStandardTray(meter, 0.65);

  await play(
    indicate(meter.rowCards[0], CYAN),
    indicate(meter.rowCards[2], PURPLE),
    indicate(initialTable.numberCells[0][0], CYAN),
    indicate(initialTable.numberCells[2][0], CYAN)
  );

  // 6 — No rich dough is used.

  await until(S(6));

  await play(
    indicate(initialTable.numberCells[1][0], CYAN),
    indicate(meter.entries[1], CYAN),
    new M.LaggedStart(
      meter.rich.map(m => indicate(m, ORANGE)),
      {
        lagRatio: 0.12,
        runTime: 0.85
      }
    )
  );

  // ============================================================
  // CALCULATE EACH RESOURCE LIMIT
  // ============================================================

  // 7 — Four portions, one per standard tray.

  await until(S(7));

  await resetResources(meter);

  await play(
    indicate(initialTable.numberCells[0][5], GOLD),
    indicate(initialTable.numberCells[0][0], CYAN),
    new M.LaggedStart(
      meter.standard.map(m => indicate(m, CYAN)),
      {
        lagRatio: 0.10,
        runTime: 0.85
      }
    )
  );

  // 8 — Four divided by one equals four.

  await until(S(8));

  await changeCalc(
    'Standard dough',
    '4 ÷ 1 = 4 trays',
    CYAN,
    [
      indicate(initialTable.numberCells[0][5], GOLD),
      indicate(initialTable.numberCells[0][0], CYAN)
    ]
  );

  // 9 — Five mixer slots, one per tray.

  await until(S(9));

  await play(
    indicate(initialTable.numberCells[2][5], GOLD),
    indicate(initialTable.numberCells[2][0], CYAN),
    new M.LaggedStart(
      meter.slotOutlines[2].map(m => indicate(m, PURPLE)),
      {
        lagRatio: 0.09,
        runTime: 1.0
      }
    )
  );

  // 10 — Five divided by one equals five.

  await until(S(10));

  await changeCalc(
    'Mixer space',
    '5 ÷ 1 = 5 trays',
    PURPLE,
    [
      indicate(initialTable.numberCells[2][5], GOLD),
      indicate(initialTable.numberCells[2][0], CYAN)
    ]
  );

  // 11 — Look at the zero in the rich-dough row.

  await until(S(11));

  const zeroOutline = box(
    initialTable.cx(0),
    initialTable.ry(2),
    initialTable.CW - 0.15,
    initialTable.HH - 0.14,
    GOLD,
    0,
    2.7
  );

  await play(
    ...(calculation ? [fadeOut(calculation, 0.25)] : []),
    create(zeroOutline, 0.40),
    indicate(initialTable.numberCells[1][0], GOLD),
    indicate(meter.entries[1], GOLD)
  );

  calculation = null;

  // 12 — This resource never stops standard trays.

  await until(S(12));

  await play(
    indicate(meter.rowCards[1], ORANGE),
    new M.LaggedStart(
      meter.rich.map(m => indicate(m, ORANGE)),
      {
        lagRatio: 0.12,
        runTime: 0.9
      }
    )
  );

  // 13 — Never divide by zero.

  await until(S(13));

  await changeCalc(
    'Rich dough',
    'No ratio · zero entry',
    ORANGE,
    [
      indicate(initialTable.numberCells[1][0], GOLD)
    ]
  );

  // ============================================================
  // EXPLAIN THE RATIO TEST
  // ============================================================

  // 14 — Ratio test: RHS divided by the entering-column number.

  await until(S(14));

  await changeCalc(
    'Ratio test',
    'RHS ÷ entering-column number',
    GREEN,
    [
      fadeOut(zeroOutline, 0.30),
      indicate(initialTable.headers[5], GOLD),
      indicate(initialTable.headers[0], CYAN)
    ]
  );

  // 15 — Only divide by a number above zero.

  await until(S(15));

  await changeCalc(
    'Only divide when',
    'Entering-column number > 0',
    GREEN,
    [
      indicate(initialTable.numberCells[0][0], GREEN),
      indicate(initialTable.numberCells[2][0], GREEN)
    ]
  );

  // 16 — Skip zero and negative entries.

  await until(S(16));

  await changeCalc(
    'Skip the row',
    'Entering-column number ≤ 0',
    MUTED,
    [
      indicate(initialTable.numberCells[1][0], MUTED),
      indicate(meter.entries[1], MUTED)
    ]
  );

  // ============================================================
  // COMPARE THE TWO VALID RATIOS
  // ============================================================

  const COMP_Y = P ? 0.75 : 0.10;
  const COMP_X = P ? 1.78 : 2.65;
  const COMP_W = P ? 3.22 : 4.70;
  const COMP_H = P ? 4.70 : 3.50;

  const compareHeading = txt(
    'Valid ratios',
    P ? 34 : 33,
    WHITE,
    0,
    P ? 4.15 : 2.40
  );

  function ratioPanel(x, title, equation, value, color) {
    const bg = box(
      x,
      COMP_Y,
      COMP_W,
      COMP_H,
      color,
      0.055,
      1.8
    );

    const label = txt(
      title,
      P ? 23 : 25,
      color,
      x,
      COMP_Y + COMP_H / 2 - 0.55,
      COMP_W - 0.42
    );

    const result = txt(
      String(value),
      P ? 82 : 88,
      WHITE,
      x,
      COMP_Y + 0.10,
      COMP_W - 0.55
    );

    const formula = txt(
      equation,
      P ? 27 : 29,
      color,
      x,
      COMP_Y - COMP_H / 2 + 0.65,
      COMP_W - 0.40
    );

    return new M.VGroup(bg, label, result, formula);
  }

  const ratioFour = ratioPanel(
    -COMP_X,
    'Standard dough',
    '4 ÷ 1',
    4,
    CYAN
  );

  const ratioFive = ratioPanel(
    COMP_X,
    'Mixer space',
    '5 ÷ 1',
    5,
    PURPLE
  );

  // 17 — The two valid ratios are four and five.

  await until(S(17));

  await play(
    fadeOut(initialTable.group, 0.35),
    fadeOut(initialTable.xColumn, 0.35),
    fadeOut(tableHeading, 0.35),
    ...visibleResourceObjects(meter).map(
      m => fadeOut(m, 0.35)
    ),
    ...(calculation ? [fadeOut(calculation, 0.35)] : [])
  );

  calculation = null;

  await play(
    fadeIn(compareHeading, 0.40),
    new M.LaggedStart(
      [
        fadeIn(ratioFour, 0.45),
        fadeIn(ratioFive, 0.45)
      ],
      {
        lagRatio: 0.25,
        runTime: 0.90
      }
    )
  );

  // 18 — Four is smaller. Standard dough runs out first.

  await until(S(18));

  const winner = box(
    -COMP_X,
    COMP_Y,
    COMP_W + 0.12,
    COMP_H + 0.12,
    GOLD,
    0,
    3.2
  );

  const smaller = pill(
    '4 < 5  ·  SMALLEST RATIO',
    GOLD,
    P ? 21 : 23
  );

  if (smaller.getWidth() > FW - 1.1) {
    smaller.scale((FW - 1.1) / smaller.getWidth());
  }

  smaller.moveTo(
    pt(0, P ? -2.55 : -2.35)
  );

  await play(
    create(winner, 0.50),
    indicate(ratioFour, GOLD),
    fadeIn(smaller, 0.50)
  );

  // ============================================================
  // SHOW WHY A FIFTH TRAY IS IMPOSSIBLE
  // ============================================================

  const finalMeter = makeResourcePanel(true);

  // 19 — Five trays would need five portions.
  // We have only four.

  await until(S(19));

  await play(
    fadeOut(compareHeading, 0.30),
    fadeOut(ratioFour, 0.30),
    fadeOut(ratioFive, 0.30),
    fadeOut(winner, 0.30),
    fadeOut(smaller, 0.30)
  );

  finalMeter.strip = trayStrip(finalMeter, 0);

  await play(
    fadeIn(finalMeter.base, 0.45),
    ...finalMeter.standard.map(m => fadeIn(m, 0.35)),
    ...finalMeter.rich.map(m => fadeIn(m, 0.35)),
    fadeIn(finalMeter.strip, 0.35)
  );

  // Every new tray consumes one portion of standard dough
  // and occupies exactly one mixer slot.

  const transferBudget = Math.max(
    1.0,
    S(20) - S(19) - 2.35
  );

  const transferTime = Math.min(
    0.48,
    Math.max(0.20, transferBudget / 4)
  );

  for (let j = 0; j < 4; j++) {
    await addStandardTray(finalMeter, transferTime);
  }

  // A fifth tray is only a hypothetical attempt.
  // It does not change the tray count or occupy the free slot.

  const ghostX = P ? 2.25 : 1.48;
  const ghostY = finalMeter.TRAY_Y;
  const ghostScale = P ? 0.98 : 1.12;

  const ghostTray = trayIcon(
    ghostX,
    ghostY,
    ghostScale,
    MUTED,
    0.18
  );

  const crossSize = 0.25 * ghostScale;

  const crossA = line(
    ghostX - crossSize,
    ghostY - crossSize,
    ghostX + crossSize,
    ghostY + crossSize,
    RED,
    3.2
  );

  const crossB = line(
    ghostX - crossSize,
    ghostY + crossSize,
    ghostX + crossSize,
    ghostY - crossSize,
    RED,
    3.2
  );

  const ghostLabel = txt(
    P ? 'Tray 5: no dough' : 'Tray 5 · No dough',
    P ? 23 : 21,
    RED,
    P ? 0 : 3.85,
    P ? -3.35 : ghostY,
    P ? 5.85 : 3.25
  );

  const blockedTray = new M.VGroup(
    ghostTray,
    crossA,
    crossB,
    ghostLabel
  );

  await play(
    fadeIn(blockedTray, 0.40),
    indicate(finalMeter.rowCards[0], GOLD)
  );

  // 20 — Four trays. No standard dough remains.

  await until(S(20));

  const unusedStandard = txt(
    '0 left',
    P ? 24 : 26,
    GOLD,
    finalMeter.ENTRY_X,
    finalMeter.ROW_Y[0],
    P ? 1.25 : 1.75
  );

  const unusedRich = txt(
    '3 left',
    P ? 24 : 26,
    ORANGE,
    finalMeter.ENTRY_X,
    finalMeter.ROW_Y[1],
    P ? 1.25 : 1.75
  );

  await play(
    fadeOut(blockedTray, 0.35),
    fadeIn(unusedStandard, 0.40),
    fadeIn(unusedRich, 0.40),
    new M.LaggedStart(
      finalMeter.slotOutlines[0].map(
        m => indicate(m, GOLD)
      ),
      {
        lagRatio: 0.10,
        runTime: 0.9
      }
    )
  );

  // 21 — One mixer slot is still free.

  await until(S(21));

  const unusedMixer = txt(
    '1 free',
    P ? 24 : 26,
    GREEN,
    finalMeter.ENTRY_X,
    finalMeter.ROW_Y[2],
    P ? 1.25 : 1.75
  );

  const freeSlot = box(
    finalMeter.slotX(2, 4),
    finalMeter.ROW_Y[2],
    finalMeter.SLOT_W + 0.12,
    finalMeter.SLOT_H + 0.12,
    GREEN,
    0,
    3.0
  );

  await play(
    fadeIn(unusedMixer, 0.35),
    create(freeSlot, 0.45),
    indicate(finalMeter.slotOutlines[2][4], GREEN)
  );

  // ============================================================
  // IDENTIFY THE LEAVING VARIABLE
  // ============================================================

  const finalTable = makeTableau(true);

  const leavingHeading = txt(
    'Leaving variable: s₁',
    P ? 31 : 32,
    GOLD,
    0,
    P ? 4.55 : 2.55,
    FW - 1.10
  );

  const slackBadge = pill(
    's₁ = 0  ·  No standard dough left',
    GOLD,
    P ? 23 : 24
  );

  if (slackBadge.getWidth() > FW - 1.15) {
    slackBadge.scale((FW - 1.15) / slackBadge.getWidth());
  }

  slackBadge.moveTo(
    pt(0, P ? -2.65 : -1.96)
  );

  // 22 — Standard dough is used up.
  // s₁ becomes zero and leaves the basic variables.

  await until(S(22));

  await play(
    indicate(unusedStandard, GOLD),
    indicate(finalMeter.rowLabels[0], GOLD)
  );

  await play(
    ...visibleResourceObjects(finalMeter).map(
      m => fadeOut(m, 0.35)
    ),
    fadeOut(unusedStandard, 0.35),
    fadeOut(unusedRich, 0.35),
    fadeOut(unusedMixer, 0.35),
    fadeOut(freeSlot, 0.35)
  );

  await play(
    fadeIn(finalTable.group, 0.55),
    create(finalTable.xColumn, 0.50),
    create(finalTable.leavingRow, 0.50),
    fadeIn(slackBadge, 0.45),
    indicate(finalTable.rowLabels[0], GOLD)
  );

  // 23 — We call s₁ the leaving variable.

  await until(S(23));

  await play(
    fadeIn(leavingHeading, 0.45),
    indicate(finalTable.rowLabels[0], GOLD),
    indicate(finalTable.leavingRow, GOLD)
  );

  // ============================================================
  // IDENTIFY THE PIVOT
  // ============================================================

  const pivotRadius = Math.min(
    P ? 0.32 : 0.29,
    finalTable.CW * 0.34,
    finalTable.HH * 0.38
  );

  const pivotRing = new M.Circle({
    radius: pivotRadius,
    color: GOLD,
    strokeWidth: 3.5
  });

  pivotRing.moveTo(
    pt(finalTable.cx(0), finalTable.ry(1))
  );

  const pivotGold = txt(
    '1',
    P ? 30 : 32,
    GOLD,
    finalTable.cx(0),
    finalTable.ry(1),
    finalTable.CW - 0.10
  );

  // 24 — The x column meets the s₁ row.

  await until(S(24));

  await play(
    indicate(finalTable.headers[0], CYAN),
    indicate(finalTable.rowLabels[0], GOLD),
    create(pivotRing, 0.55),
    new M.Transform(
      finalTable.numberCells[0][0],
      pivotGold,
      {
        runTime: 0.45
      }
    )
  );

  await play(
    new M.Indicate(
      finalTable.numberCells[0][0],
      {
        color: GOLD,
        runTime: 0.65
      }
    )
  );

  // 25 — This number is called the pivot.
  // Here, the pivot is one.

  await until(S(25));

  const pivotBadge = pill(
    'PIVOT = 1',
    GOLD,
    P ? 30 : 28
  );

  pivotBadge.moveTo(
    pt(0, P ? -2.65 : -1.96)
  );

  await play(
    fadeOut(slackBadge, 0.25),
    fadeIn(pivotBadge, 0.45),
    indicate(pivotRing, GOLD),
    indicate(finalTable.numberCells[0][0], GOLD)
  );

  // 26 — The pivot tells us where to start updating.

  await until(S(26));

  const updateLabel = txt(
    'Begin the tableau update here',
    P ? 23 : 20,
    MUTED,
    0,
    P ? -3.60 : -2.65,
    FW - 1.20
  );

  await play(
    fadeIn(updateLabel, 0.35),
    indicate(pivotRing, GOLD),
    indicate(finalTable.leavingRow, GOLD)
  );

  // ============================================================
  // RECAP THE RATIO TEST
  // ============================================================

  // 27 — Divide, skip zeros and negatives, take the smallest.

  await until(S(27));

  const RULE_Y = P ? -3.85 : -2.59;
  const RULE_W = P ? 6.95 : 11.90;
  const RULE_GAP = P ? 0.13 : 0.22;
  const RULE_CARD_W = (RULE_W - 2 * RULE_GAP) / 3;
  const RULE_H = P ? 1.15 : 0.65;

  function recapCard(index, title, detail, color) {
    const x =
      (index - 1) * (RULE_CARD_W + RULE_GAP);

    const bg = box(
      x,
      RULE_Y,
      RULE_CARD_W,
      RULE_H,
      color,
      0.07,
      1.5
    );

    const heading = txt(
      title,
      P ? 21 : 21,
      color,
      x,
      RULE_Y + (P ? 0.25 : 0.12),
      RULE_CARD_W - 0.16
    );

    const sub = txt(
      detail,
      P ? 18 : 16,
      WHITE,
      x,
      RULE_Y - (P ? 0.22 : 0.15),
      RULE_CARD_W - 0.16
    );

    return new M.VGroup(bg, heading, sub);
  }

  const divideRule = recapCard(
    0,
    'Divide',
    'RHS ÷ entry',
    CYAN
  );

  const skipRule = recapCard(
    1,
    'Skip',
    'Entries ≤ 0',
    MUTED
  );

  const smallestRule = recapCard(
    2,
    'Take smallest',
    '4 < 5',
    GOLD
  );

  await play(
    fadeOut(updateLabel, 0.25),
    new M.LaggedStart(
      [
        fadeIn(divideRule, 0.40),
        fadeIn(skipRule, 0.40),
        fadeIn(smallestRule, 0.40)
      ],
      {
        lagRatio: 0.45,
        runTime: 1.45
      }
    )
  );

  // 28 — x enters, s₁ leaves, and the pivot is one.

  await until(S(28));

  const SUMMARY_Y = P ? -3.85 : -2.59;

  const summaryBg = box(
    0,
    SUMMARY_Y,
    RULE_W,
    P ? 1.12 : 0.63,
    GOLD,
    0.06,
    1.5
  );

  const summaryEnter = txt(
    'x enters',
    P ? 25 : 26,
    CYAN,
    -RULE_W / 3,
    SUMMARY_Y,
    RULE_W / 3 - 0.30
  );

  const summaryLeave = txt(
    's₁ leaves',
    P ? 25 : 26,
    GOLD,
    0,
    SUMMARY_Y,
    RULE_W / 3 - 0.30
  );

  const summaryPivot = txt(
    'Pivot = 1',
    P ? 25 : 26,
    GOLD,
    RULE_W / 3,
    SUMMARY_Y,
    RULE_W / 3 - 0.30
  );

  const separatorA = line(
    -RULE_W / 6,
    SUMMARY_Y - (P ? 0.34 : 0.20),
    -RULE_W / 6,
    SUMMARY_Y + (P ? 0.34 : 0.20),
    MUTED,
    1
  );

  const separatorB = line(
    RULE_W / 6,
    SUMMARY_Y - (P ? 0.34 : 0.20),
    RULE_W / 6,
    SUMMARY_Y + (P ? 0.34 : 0.20),
    MUTED,
    1
  );

  const summary = new M.VGroup(
    summaryBg,
    summaryEnter,
    summaryLeave,
    summaryPivot,
    separatorA,
    separatorB
  );

  await play(
    fadeOut(divideRule, 0.25),
    fadeOut(skipRule, 0.25),
    fadeOut(smallestRule, 0.25),
    fadeIn(summary, 0.45)
  );

  await play(
    new M.LaggedStart(
      [
        indicate(finalTable.headers[0], CYAN),
        indicate(finalTable.rowLabels[0], GOLD),
        indicate(finalTable.numberCells[0][0], GOLD)
      ],
      {
        lagRatio: 0.35,
        runTime: 1.35
      }
    )
  );

  // ============================================================
  // TRANSITION TO THE GRAPH
  // ============================================================

  // 29 — Next, let us see this move on a graph.

  await until(S(29));

  const nextHeading = txt(
    'Next: See the move on a graph',
    P ? 29 : 28,
    WHITE,
    0,
    P ? 4.55 : 2.55,
    FW - 1.10
  );

  await play(
    fadeOut(leavingHeading, 0.25),
    fadeIn(nextHeading, 0.40),
    indicate(pivotRing, GOLD, 0.60)
  );

  // Leave the stage empty for Step 04.

  await until(
    Math.max(S(29), E(29) - 0.45)
  );

  await play(
    fadeOut(finalTable.group, 0.40),
    fadeOut(finalTable.xColumn, 0.40),
    fadeOut(finalTable.leavingRow, 0.40),
    fadeOut(pivotRing, 0.40),
    fadeOut(pivotBadge, 0.40),
    fadeOut(summary, 0.40),
    fadeOut(nextHeading, 0.40)
  );
}
