// STEP 06
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const gold = C.amber;
  const blue = "#60a5fa";
  const teal = "#46dbc0";
  const orange = "#fb923c";
  const red = "#f87171";
  const wood = "#a87952";
  const cream = "#e8d5b7";

  const pt = (x, y) => [x, y, 0];
  const group = (...items) => new M.VGroup(...items);
  const line = (start, end, color, strokeWidth = 2) =>
    new M.Line({ start, end, color, strokeWidth });

  const enter = (m, runTime = 0.55) =>
    new M.FadeIn(m, { runTime });

  const exit = (m, runTime = 0.32) =>
    new M.FadeOut(m, { runTime });

  const slide = (m, target, runTime = 0.85) =>
    new M.Transform(m, target, { runTime });

  const pulse = (m, color = gold, runTime = 0.85) =>
    new M.Indicate(m, { color, runTime });

  function fit(m, maxWidth, maxHeight) {
    const w = Math.max(m.getWidth(), 0.001);
    const h = Math.max(m.getHeight(), 0.001);
    const scale = Math.min(1, maxWidth / w, maxHeight / h);
    if (scale < 1) m.scale(scale);
    return m;
  }

  function label(s, size, color, center, width, height = 0.45, mono = false) {
    return fit(
      T(s, size, color, mono, true),
      width,
      height
    ).moveTo(center);
  }

  function tag(s, color, center, width) {
    return fit(pill(s, color, 19), width, 0.42).moveTo(center);
  }

  function rect(w, h, center, color, fill, opacity = 1, radius = 0.08) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth: 1.5
    });
    r.setFill(fill, opacity);
    r.moveTo(center);
    return r;
  }

  function arrow(a, b, color, width = 3, head = 0.16) {
    const length = Math.max(
      Math.hypot(b[0] - a[0], b[1] - a[1]),
      0.001
    );
    const dx = (b[0] - a[0]) / length * head;
    const dy = (b[1] - a[1]) / length * head;

    return group(
      line(a, b, color, width),
      line(
        b,
        pt(b[0] - dx - dy * 0.5, b[1] - dy + dx * 0.5),
        color,
        width
      ),
      line(
        b,
        pt(b[0] - dx + dy * 0.5, b[1] - dy - dx * 0.5),
        color,
        width
      )
    );
  }

  function dot(center, color, radius = 0.1) {
    const halo = new M.Circle({
      radius: radius * 2.1,
      color,
      strokeWidth: 0
    });
    halo.setFill(color, 0.18);
    halo.moveTo(center);

    const core = new M.Circle({
      radius,
      color,
      strokeWidth: 1.5
    });
    core.setFill(color, 1);
    core.moveTo(center);

    return group(halo, core);
  }

  function outline(w, h, center, color, radius = 0.12) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth: 2.5
    });
    r.setFill(C.card, 0);
    r.moveTo(center);
    return r;
  }

  // ------------------------------------------------------------
  // Scene lifecycle: only animate tracked Mobjects.
  // ------------------------------------------------------------

  const shown = new Set();

  function add(...items) {
    return items.filter(Boolean).map(m => {
      shown.add(m);
      return enter(m);
    });
  }

  function drop(...items) {
    return items.filter(m => m && shown.has(m)).map(m => {
      shown.delete(m);
      return exit(m);
    });
  }

  async function clearAll() {
    const animations = drop(...Array.from(shown));
    if (animations.length) await play(...animations);
    readout = null;
    bigNow = null;
  }

  // ------------------------------------------------------------
  // Responsive layout.
  // Landscape: picture or graph left, teaching panel right.
  // Portrait: picture or graph above, teaching panel below.
  // ------------------------------------------------------------

  const panelX = P ? 0 : 4.08;
  const panelY = P ? -3.45 : 0.02;
  const panelW = P ? FW - 1.05 : 5.05;
  const panelH = P ? 3.55 : 4.90;

  let readout = null;
  let bigNow = null;

  function panel(title, rows, color = gold) {
    const top = panelY + panelH / 2;
    const available = panelH - 1.25;
    const rowH = Math.min(
      P ? 0.61 : 0.73,
      available / Math.max(rows.length, 1)
    );

    const firstY =
      panelY - 0.18 + ((rows.length - 1) * rowH) / 2;

    const frame = rect(
      panelW,
      panelH,
      pt(panelX, panelY),
      color,
      C.card,
      0.96,
      0.18
    );

    const heading = label(
      title,
      27,
      color,
      pt(panelX, top - 0.43),
      panelW - 0.55,
      0.43
    );

    const separator = line(
      pt(panelX - panelW / 2 + 0.28, top - 0.82),
      pt(panelX + panelW / 2 - 0.28, top - 0.82),
      C.grid,
      1.5
    );

    return group(
      frame,
      heading,
      separator,
      ...rows.map(([s, ink = C.ink, size = 30], i) =>
        label(
          s,
          size,
          ink,
          pt(panelX, firstY - i * rowH),
          panelW - 0.48,
          Math.min(0.57, rowH * 0.85),
          true
        )
      )
    );
  }

  async function showPanel(title, rows, color = gold, ...animations) {
    const previous = readout;
    const next = panel(title, rows, color);

    if (previous && shown.has(previous)) {
      await play(...drop(previous), ...animations);
      await play(...add(next));
    } else {
      await play(...add(next), ...animations);
    }

    readout = next;
  }

  async function highlightPanel(color = gold) {
    if (readout && shown.has(readout)) {
      await play(pulse(readout, color, 0.72));
    }
  }

  function bigGroup(title, rows, accent = gold) {
    const w = P ? FW - 1.0 : FW - 2.0;
    const h = P ? 8.8 : 5.15;
    const centerY = 0.05;
    const top = centerY + h / 2;
    const gap = P ? 1.27 : 0.94;
    const firstY =
      centerY - 0.35 + ((rows.length - 1) * gap) / 2;

    return group(
      rect(
        w,
        h,
        pt(0, centerY),
        accent,
        C.card,
        0.95,
        0.22
      ),
      label(
        title,
        P ? 34 : 38,
        accent,
        pt(0, top - 0.63),
        w - 0.9,
        0.58
      ),
      line(
        pt(-w / 2 + 0.48, top - 1.14),
        pt(w / 2 - 0.48, top - 1.14),
        C.grid,
        1.7
      ),
      ...rows.map(([s, color = C.ink, size = 48], i) =>
        label(
          s,
          size,
          color,
          pt(0, firstY - i * gap),
          w - 0.8,
          Math.min(0.98, gap * 0.8),
          true
        )
      )
    );
  }

  async function big(title, rows, accent = gold) {
    const previous = bigNow;
    const next = bigGroup(title, rows, accent);

    if (previous && shown.has(previous)) {
      await play(...drop(previous));
    }

    await play(...add(next));
    bigNow = next;
  }

  // ------------------------------------------------------------
  // Library illustration.
  // ------------------------------------------------------------

  const caseX = P ? 0 : -3.05;
  const caseY = P ? 2.10 : 0.10;
  const cp = (x, y) => pt(caseX + x, caseY + y);

  function book(center, color, w = 0.25, h = 0.61) {
    const x = center[0];
    const y = center[1];

    return group(
      rect(w, h, center, color, color, 0.94, 0.035),
      line(
        pt(x - w * 0.29, y - h * 0.31),
        pt(x + w * 0.29, y - h * 0.31),
        cream,
        1.4
      ),
      line(
        pt(x - w * 0.29, y + h * 0.32),
        pt(x + w * 0.29, y + h * 0.32),
        cream,
        1.1
      )
    );
  }

  function building(cx, cy, width, height, name, accent) {
    const top = cy + height / 2;
    const bottom = cy - height / 2;
    const left = cx - width / 2;
    const right = cx + width / 2;

    const body = rect(
      width,
      height,
      pt(cx, cy),
      accent,
      C.card,
      1,
      0.08
    );

    const roof = group(
      line(pt(left - 0.10, top), pt(cx, top + 0.48), accent, 3.5),
      line(pt(cx, top + 0.48), pt(right + 0.10, top), accent, 3.5),
      line(pt(left - 0.10, top), pt(right + 0.10, top), accent, 3.5)
    );

    const door = rect(
      width * 0.25,
      height * 0.39,
      pt(cx, bottom + height * 0.195),
      accent,
      accent,
      0.22,
      0.035
    );

    const windows = [-1, 1].map(sign =>
      rect(
        width * 0.20,
        height * 0.23,
        pt(cx + sign * width * 0.30, cy + height * 0.13),
        blue,
        blue,
        0.23,
        0.04
      )
    );

    return group(
      body,
      roof,
      door,
      ...windows,
      label(
        name,
        23,
        accent,
        pt(cx, bottom - 0.32),
        width + 0.18,
        0.31
      )
    );
  }

  const caseTitle = label(
    "A SMALL LIBRARY",
    34,
    gold,
    cp(0, 2.08),
    6.4,
    0.55
  );

  const shelfX = -1.18;
  const shelfY = -0.03;
  const shelfW = 3.28;
  const shelfH = 2.92;

  const shelfFrame = rect(
    shelfW,
    shelfH,
    cp(shelfX, shelfY),
    wood,
    C.card,
    1,
    0.10
  );

  const shelfParts = [
    shelfFrame,
    rect(
      shelfW - 0.12,
      0.13,
      cp(shelfX, -0.50),
      wood,
      wood,
      1,
      0.025
    ),
    rect(
      shelfW - 0.12,
      0.13,
      cp(shelfX, 0.45),
      wood,
      wood,
      1,
      0.025
    ),
    rect(
      shelfW - 0.12,
      0.13,
      cp(shelfX, -1.35),
      wood,
      wood,
      1,
      0.025
    )
  ];

  const bookColors = [
    blue,
    gold,
    teal,
    C.pink,
    orange,
    "#a78bfa"
  ];

  const missingRow = 1;
  const missingCol = 5;
  let lostBook = null;
  const books = [];

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 8; col++) {
      const x = shelfX - 1.31 + col * 0.365;
      const y = 0.91 - row * 0.94;
      const height = 0.56 + ((row + col) % 3) * 0.09;

      const b = book(
        cp(x, y - (0.70 - height) / 2),
        bookColors[(row * 2 + col) % bookColors.length],
        0.27,
        height
      );

      if (row === missingRow && col === missingCol) {
        lostBook = b;
      } else {
        books.push(b);
      }
    }
  }

  const shelves = group(
    ...shelfParts,
    ...books,
    label(
      "Our library",
      24,
      cream,
      cp(shelfX, -1.79),
      3.0,
      0.34
    )
  );

  const partner = building(
    caseX + 2.25,
    caseY - 0.02,
    1.62,
    1.80,
    "Other libraries",
    gold
  );

  const lossX = shelfX - 1.31 + missingCol * 0.365;
  const lossY = 0.91 - missingRow * 0.94;

  const damage = group(
    line(
      cp(lossX - 0.12, lossY + 0.27),
      cp(lossX + 0.05, lossY + 0.04),
      red,
      3
    ),
    line(
      cp(lossX + 0.05, lossY + 0.04),
      cp(lossX - 0.06, lossY - 0.04),
      red,
      3
    ),
    line(
      cp(lossX - 0.06, lossY - 0.04),
      cp(lossX + 0.13, lossY - 0.28),
      red,
      3
    )
  );

  const lossTag = tag(
    "Lost or damaged",
    red,
    cp(shelfX, -2.30),
    2.8
  );

  const receiveArrow = group(
    arrow(cp(1.39, 0.63), cp(0.55, 0.63), teal, 3.2, 0.15),
    label(
      "Receive",
      19,
      teal,
      cp(0.97, 0.91),
      1.05,
      0.26
    )
  );

  const sendArrow = group(
    arrow(cp(0.55, -0.57), cp(1.39, -0.57), orange, 3.2, 0.15),
    label(
      "Send out",
      19,
      orange,
      cp(0.97, -0.89),
      1.05,
      0.26
    )
  );

  // ------------------------------------------------------------
  // Negative stock-change meter.
  // ------------------------------------------------------------

  const meterX = caseX - 1.76;
  const meterTop = caseY + 1.42;
  const meterStep = 0.69;
  const meterY = n => meterTop - n * meterStep;

  const meterTrack = group(
    rect(
      0.47,
      4 * meterStep + 0.32,
      pt(meterX, meterY(2)),
      blue,
      blue,
      0.12,
      0.13
    ),
    line(
      pt(meterX, meterY(0)),
      pt(meterX, meterY(4)),
      blue,
      4
    )
  );

  const meterTicks = group(
    ...[0, 1, 2, 3, 4].map(n =>
      group(
        line(
          pt(meterX - 0.28, meterY(n)),
          pt(meterX + 0.28, meterY(n)),
          blue,
          2.2
        ),
        label(
          n === 0 ? "0" : "−" + n,
          29,
          blue,
          pt(meterX - 0.67, meterY(n)),
          0.65,
          0.40,
          true
        )
      )
    )
  );

  const meterHeading = label(
    "STOCK CHANGE",
    30,
    blue,
    cp(0, 2.13),
    6.3,
    0.47
  );

  const meterLimit = tag(
    "At most 4 lost",
    blue,
    pt(meterX + 0.15, meterY(4) - 0.47),
    2.35
  );

  const meterZero = outline(
    1.37,
    0.53,
    pt(meterX - 0.30, meterY(0)),
    blue
  );

  const invalidFive = group(
    label(
      "−5",
      28,
      red,
      pt(meterX - 0.60, meterY(5)),
      0.60,
      0.40,
      true
    ),
    line(
      pt(meterX - 0.15, meterY(5) - 0.16),
      pt(meterX + 0.15, meterY(5) + 0.16),
      red,
      3
    ),
    line(
      pt(meterX - 0.15, meterY(5) + 0.16),
      pt(meterX + 0.15, meterY(5) - 0.16),
      red,
      3
    )
  );

  const meterLibrary = building(
    caseX + 1.25,
    caseY + 0.49,
    2.35,
    2.05,
    "Our library",
    cream
  );

  const dailyBooks = [];
  for (let i = 0; i < 4; i++) {
    dailyBooks.push(
      book(
        cp(0.37 + i * 0.57, -1.17),
        bookColors[i],
        0.38,
        0.83
      )
    );
  }

  const dailyBookRow = group(
    label(
      "Possible losses",
      23,
      blue,
      cp(1.22, -0.48),
      2.70,
      0.34
    ),
    ...dailyBooks,
    label(
      "Books per day",
      22,
      C.muted,
      cp(1.22, -1.89),
      2.75,
      0.32
    )
  );

  let meterMarker = null;

  const atMeter = n => dot(
    pt(meterX, meterY(n)),
    C.ink,
    0.135
  );

  const receiveBook = group(
    book(cp(1.22, -1.23), teal, 0.44, 0.91),
    arrow(cp(2.67, -1.23), cp(1.65, -1.23), teal, 3.5),
    tag("Receive 1", teal, cp(1.45, -2.04), 2.40)
  );

  // ------------------------------------------------------------
  // Library graph.
  // ------------------------------------------------------------

  const ox = P ? -2.68 : -5.52;
  const oy = P ? 2.05 : 0.20;
  const dx = P ? 1.16 : 1.30;
  const dy = P ? 0.94 : 0.86;

  const TB = -2.45;
  const TT = 2.45;
  const UR = 4.42;

  const g = (u, t) => pt(
    ox + u * dx,
    oy + t * dy
  );

  const numS = v =>
    v === 0 ? "0" : v > 0 ? "+" + v : "−" + Math.abs(v);

  const grid = group(
    ...[1, 2, 3, 4].map(u =>
      line(g(u, TB), g(u, TT), C.grid, 1.1)
    ),
    ...[-2, -1, 1, 2].map(t =>
      line(g(0, t), g(UR, t), C.grid, 1.1)
    )
  );

  const graphFrame = outline(
    UR * dx + 0.10,
    (TT - TB) * dy + 0.10,
    g(UR / 2, 0),
    C.grid,
    0.07
  );

  const graphCaption = label(
    "LIBRARY PLANS",
    27,
    gold,
    pt(ox + UR * dx / 2, g(0, TT)[1] + 0.48),
    5.2,
    0.39
  );

  const zeroAxis = line(
    g(0, 0),
    g(UR, 0),
    C.muted,
    2.5
  );

  const axes = group(
    arrow(g(0, TB), g(UR, TB), blue, 3),
    arrow(g(0, TB), g(0, TT + 0.05), gold, 3),
    ...[0, 1, 2, 3, 4].map(u =>
      label(
        String(u),
        23,
        blue,
        pt(g(u, TB)[0], g(u, TB)[1] - 0.29),
        0.43,
        0.32,
        true
      )
    ),
    ...[-2, -1, 0, 1, 2].map(t =>
      label(
        numS(t),
        23,
        gold,
        pt(ox - 0.43, g(0, t)[1]),
        0.64,
        0.34,
        true
      )
    ),
    label(
      "u  —  books lost",
      24,
      blue,
      pt(g(UR / 2, TB)[0], g(0, TB)[1] - 0.67),
      4.8,
      0.35
    )
  );

  const transferTitle = label(
    "t  —  book transfer",
    24,
    gold,
    pt(g(UR / 2, TT)[0], g(0, TT)[1] + 0.47),
    4.75,
    0.36
  );

  const incomingIcon = group(
    book(g(3.20, 2.05), teal, 0.20, 0.32),
    label(
      "Receive",
      19,
      teal,
      g(3.69, 2.05),
      1.02,
      0.26
    )
  );

  const outgoingIcon = group(
    book(g(0.65, -2.05), orange, 0.20, 0.32),
    label(
      "Send out",
      19,
      orange,
      g(1.25, -2.05),
      1.18,
      0.26
    )
  );

  const soft = line(g(0, 2), g(4, -2), blue, 14);
  soft.setStrokeOpacity(0.21);

  const balance = group(
    soft,
    line(g(0, 2), g(4, -2), blue, 4.5)
  );

  const balTag = tag(
    "t = 2 − u",
    blue,
    g(2.85, 1.02),
    2.10
  );

  const limit = new M.DashedLine({
    start: g(4, TB),
    end: g(4, TT),
    color: C.pink
  });

  const limTag = tag(
    "u ≤ 4",
    C.pink,
    g(3.78, 1.57),
    1.08
  );

  const zeroCross = new M.Circle({
    radius: 0.20,
    color: gold,
    strokeWidth: 3
  });
  zeroCross.moveTo(g(2, 0));

  const zeroTag = tag(
    "Zero transfer",
    C.muted,
    g(0.85, -0.36),
    1.75
  );

  let marker = null;

  const at = (u, t) => dot(g(u, t), gold, 0.125);

  const limit1 = new M.DashedLine({
    start: g(1, TB),
    end: g(1, TT),
    color: C.pink
  });

  const limTag1 = tag(
    "u ≤ 1",
    C.pink,
    g(1.65, -0.85),
    1.18
  );

  const faint = line(g(0, 2), g(4, -2), blue, 2.2);
  faint.setStrokeOpacity(0.25);

  const shortSoft = line(g(0, 2), g(1, 1), blue, 15);
  shortSoft.setStrokeOpacity(0.24);

  const allowed = group(
    shortSoft,
    line(g(0, 2), g(1, 1), blue, 5)
  );

  // ------------------------------------------------------------
  // Timed exercise card.
  // The graph stays visible. No answer is shown during the pause.
  // ------------------------------------------------------------

  function turnCard() {
    const top = panelY + panelH / 2;
    const ringY = panelY - (P ? 0.94 : 1.36);
    const radius = P ? 0.49 : 0.66;

    const base = group(
      rect(
        panelW,
        panelH,
        pt(panelX, panelY),
        gold,
        C.card,
        0.98,
        0.20
      ),
      label(
        "YOUR TURN",
        34,
        gold,
        pt(panelX, top - 0.46),
        panelW - 0.55,
        0.51
      ),
      label(
        "u = 4",
        48,
        blue,
        pt(panelX, panelY + (P ? 0.62 : 0.92)),
        panelW - 0.65,
        0.68,
        true
      ),
      label(
        "Find t",
        35,
        C.ink,
        pt(panelX, panelY + (P ? 0.09 : 0.18)),
        panelW - 0.65,
        0.48
      ),
      label(
        "Then find u − t",
        31,
        C.ink,
        pt(panelX, panelY - (P ? 0.37 : 0.43)),
        panelW - 0.65,
        0.44,
        true
      ),
      label(
        "Think",
        20,
        C.muted,
        pt(panelX, ringY),
        radius * 1.55,
        0.26
      )
    );

    const dots = [];

    for (let k = 0; k < 12; k++) {
      const angle = Math.PI / 2 - k * Math.PI * 2 / 12;
      const d = new M.Circle({
        radius: P ? 0.045 : 0.057,
        color: gold,
        strokeWidth: 0
      });

      d.setFill(gold, 1);
      d.moveTo(
        pt(
          panelX + Math.cos(angle) * radius,
          ringY + Math.sin(angle) * radius
        )
      );
      dots.push(d);
    }

    return { base, dots };
  }

  // ============================================================
  // 0–21: Present the library case before introducing its model.
  // ============================================================

  await until(S(0));
  await play(...add(caseTitle, shelves, lostBook));

  await until(S(1));
  await play(pulse(caseTitle, gold));

  await until(S(2));
  await showPanel(
    "A new setting",
    [
      ["A small library", cream, 35],
      ["Books and daily decisions", C.ink, 28]
    ],
    gold
  );

  await until(S(3));
  await play(...add(partner));

  await until(S(4));
  await showPanel(
    "First daily change",
    [
      ["Books may be lost", blue, 34],
      ["Stock change", C.ink, 29]
    ],
    blue,
    pulse(lostBook, blue)
  );

  await until(S(5));
  await play(...add(damage));
  await play(...drop(lostBook, damage), ...add(lossTag));

  await until(S(6));
  await showPanel(
    "Second daily change",
    [
      ["Book transfer", gold, 36],
      ["Receive books", teal, 30],
      ["Send books out", orange, 30]
    ],
    gold,
    ...add(receiveArrow, sendArrow)
  );

  await until(S(7));
  await showPanel(
    "Two decisions",
    [
      ["Stock change", blue, 37],
      ["Book transfer", gold, 37]
    ],
    gold
  );

  await until(S(8));
  await play(
    ...drop(
      caseTitle,
      shelves,
      partner,
      lossTag,
      receiveArrow,
      sendArrow
    ),
    ...add(
      meterHeading,
      meterTrack,
      meterLibrary,
      dailyBookRow
    )
  );

  meterMarker = atMeter(0);

  await play(...add(meterMarker));

  await showPanel(
    "Daily stock change",
    [
      ["Books lost", blue, 35],
      ["Measured by the blue meter", C.ink, 26]
    ],
    blue
  );

  await until(S(9));
  await showPanel(
    "First limit",
    [
      ["0 down to −4", blue, 45],
      ["At most 4 books lost", C.ink, 29]
    ],
    blue,
    ...add(meterTicks, meterLimit),
    slide(meterMarker, atMeter(4), 1.10)
  );

  await until(S(10));
  await showPanel(
    "Loss only",
    [
      ["Stock change ≤ 0", blue, 38],
      ["No positive stock change", C.ink, 26]
    ],
    blue,
    ...add(meterZero)
  );

  await until(S(11));
  await showPanel(
    "Check the limit",
    [
      ["Lose 5 books?", red, 37],
      ["Not allowed", red, 34],
      ["Maximum loss: 4", blue, 30]
    ],
    red,
    ...drop(meterZero, meterLimit),
    ...add(invalidFive)
  );

  await until(S(12));
  await showPanel(
    "Second limit",
    [
      ["Transfer", gold, 38],
      ["− Stock change", blue, 38],
      ["= 2", C.ink, 48]
    ],
    gold,
    ...drop(invalidFive),
    ...add(meterLimit)
  );

  await until(S(13));
  await showPanel(
    "Test one plan",
    [
      ["Lose 1 book", blue, 40]
    ],
    blue,
    slide(meterMarker, atMeter(1), 0.95)
  );

  await until(S(14));
  await showPanel(
    "The matching transfer",
    [
      ["Stock change = −1", blue, 34],
      ["Transfer = +1", gold, 34]
    ],
    gold
  );

  await until(S(15));
  await showPanel(
    "Check the balance",
    [
      ["1 − (−1)", C.ink, 43],
      ["= 1 + 1", C.ink, 43],
      ["= 2  ✓", C.green, 48]
    ],
    C.green
  );

  await until(S(16));
  await showPanel(
    "Read the plan",
    [
      ["Lose 1 book", blue, 35],
      ["Receive 1 book", teal, 35]
    ],
    teal,
    ...drop(dailyBookRow),
    ...add(receiveBook)
  );

  await until(S(17));
  await showPanel(
    "Compare plans",
    [
      ["Each plan has a score", C.ink, 31],
      ["Which plan is better?", gold, 31]
    ],
    gold
  );

  await until(S(18));
  await showPanel(
    "The score",
    [
      ["Opposite of stock change", blue, 27],
      ["− Transfer", gold, 36],
      ["Higher is better", C.green, 28]
    ],
    gold
  );

  await until(S(19));
  await showPanel(
    "Score of this plan",
    [
      ["−(−1) − 1", C.ink, 41],
      ["= 1 − 1", C.ink, 41],
      ["= 0", gold, 49]
    ],
    gold
  );

  await until(S(20));
  await showPanel(
    "Our goal",
    [
      ["Current score = 0", gold, 38],
      ["Find the highest score", C.green, 30]
    ],
    gold
  );

  await until(S(21));
  await showPanel(
    "The library case",
    [
      ["Two daily amounts", C.ink, 28],
      ["At most 4 books lost", blue, 28],
      ["Fixed balance = 2", teal, 28],
      ["Maximize the score", gold, 28]
    ],
    gold
  );

  // ============================================================
  // 22–33: Build the mathematical model.
  // ============================================================

  await until(S(22));
  await clearAll();

  await big(
    "FROM STORY TO MODEL",
    [
      ["Stock change", blue, 49],
      ["Book transfer", gold, 49],
      ["Balance, limit and score", C.ink, 37]
    ],
    gold
  );

  await until(S(23));
  await play(
    ...drop(bigNow),
    ...add(grid, graphFrame, graphCaption)
  );
  bigNow = null;

  await showPanel(
    "Library loss limit",
    [
      ["At most 4 books", blue, 40],
      ["Stock change: 0 or less", C.ink, 29]
    ],
    blue
  );

  await until(S(24));
  await showPanel(
    "Name the decisions",
    [
      ["d = stock change", blue, 37],
      ["t = book transfer", gold, 37]
    ],
    gold
  );

  await until(S(25));
  await showPanel(
    "Direction of transfer",
    [
      ["t > 0", teal, 42],
      ["Receive books", teal, 30],
      ["t < 0", orange, 42],
      ["Send books out", orange, 30]
    ],
    gold,
    ...add(zeroAxis, incomingIcon, outgoingIcon)
  );

  await until(S(26));
  await showPanel(
    "Balance rule",
    [
      ["Transfer − stock change", C.ink, 27],
      ["t − d = 2", teal, 49]
    ],
    teal
  );

  await until(S(27));
  await showPanel(
    "Score",
    [
      ["−d − t", gold, 54],
      ["Higher is better", C.green, 30]
    ],
    gold
  );

  await until(S(28));
  await showPanel(
    "The model",
    [
      ["Maximize −d − t", gold, 35],
      ["Subject to", C.muted, 26],
      ["t − d = 2", teal, 40]
    ],
    gold
  );

  await until(S(29));
  await showPanel(
    "Complete model",
    [
      ["Maximize −d − t", gold, 35],
      ["t − d = 2", teal, 35],
      ["−4 ≤ d ≤ 0", blue, 35],
      ["t may have either sign", C.ink, 26]
    ],
    gold
  );

  await until(S(30));
  await showPanel(
    "Change the loss variable",
    [
      ["d = −u", blue, 56],
      ["u measures books lost", C.ink, 28]
    ],
    blue
  );

  await until(S(31));
  await showPanel(
    "Rewrite the balance",
    [
      ["t − (−u) = 2", C.ink, 38],
      ["t + u = 2", teal, 42],
      ["t = 2 − u", blue, 47]
    ],
    blue
  );

  await until(S(32));
  await showPanel(
    "Nonnegative loss",
    [
      ["0 ≤ u ≤ 4", blue, 47],
      ["u = books lost", C.ink, 30]
    ],
    blue,
    ...drop(graphCaption, graphFrame),
    ...add(axes, transferTitle, limit, limTag)
  );

  await until(S(33));
  await showPanel(
    "The balance line",
    [
      ["t = 2 − u", blue, 48],
      ["Every point keeps the balance", C.ink, 25]
    ],
    blue,
    ...add(balance, balTag)
  );

  // ============================================================
  // 34–42: Explore the line and give the student an exercise.
  // ============================================================

  await until(S(34));
  marker = at(0, 2);

  await showPanel(
    "No loss",
    [
      ["u = 0", blue, 42],
      ["t = 2", gold, 42],
      ["Receive 2 books", teal, 31]
    ],
    teal,
    ...add(marker)
  );

  await until(S(35));
  await showPanel(
    "Score at u = 0",
    [
      ["u − t", C.ink, 40],
      ["0 − 2", C.ink, 45],
      ["= −2", gold, 52]
    ],
    gold,
    pulse(marker, gold)
  );

  await until(S(36));
  await showPanel(
    "Zero transfer",
    [
      ["u = 2", blue, 42],
      ["t = 0", gold, 42],
      ["No books exchanged", C.muted, 29]
    ],
    gold,
    slide(marker, at(2, 0), 1.15)
  );

  await play(...add(zeroCross, zeroTag));

  await until(S(37));
  await showPanel(
    "Crossing zero",
    [
      ["At u = 2: t = 0", gold, 34],
      ["Beyond u = 2", blue, 33],
      ["Books are sent out", orange, 30]
    ],
    orange,
    pulse(zeroCross, gold)
  );

  await until(S(38));
  await showPanel(
    "Your turn",
    [
      ["u = 4", blue, 49],
      ["Find t", C.ink, 38],
      ["Find the score u − t", gold, 32]
    ],
    gold,
    pulse(limit, C.pink)
  );

  await until(S(39));

  const exercise = turnCard();
  const previousPanel = readout;

  await play(
    ...drop(previousPanel),
    ...add(exercise.base, ...exercise.dots)
  );

  readout = null;

  const pauseStart = S(39);
  const pauseEnd = E(39);
  const pauseDuration = Math.max(
    pauseEnd - pauseStart,
    0.1
  );

  for (let k = 0; k < exercise.dots.length; k++) {
    const fadeTime =
      pauseStart + pauseDuration * (k + 1) / 12 - 0.14;

    await until(
      Math.max(pauseStart, fadeTime)
    );

    const d = exercise.dots[k];

    if (shown.has(d)) {
      shown.delete(d);
      await play(exit(d, 0.14));
    }
  }

  await until(S(40));
  await play(...drop(exercise.base));

  await showPanel(
    "Let us check",
    [
      ["t = 2 − u", blue, 36],
      ["t = 2 − 4", C.ink, 43],
      ["t = −2", gold, 52]
    ],
    gold,
    slide(marker, at(4, -2), 1.12)
  );

  await until(S(41));
  await showPanel(
    "Read the negative sign",
    [
      ["t = −2", gold, 50],
      ["Send 2 books out", orange, 34]
    ],
    orange,
    pulse(marker, orange)
  );

  await until(S(42));
  await showPanel(
    "Calculate the score",
    [
      ["u − t", C.ink, 33],
      ["4 − (−2)", C.ink, 42],
      ["= 4 + 2", C.ink, 42],
      ["= 6", gold, 54]
    ],
    gold
  );

  // ============================================================
  // 43–49: Prove the maximum and recover the original variables.
  // ============================================================

  await until(S(43));
  await showPanel(
    "Prove the maximum",
    [
      ["Score = u − t", gold, 38],
      ["t = 2 − u", blue, 38]
    ],
    gold
  );

  await until(S(44));
  await showPanel(
    "Score in terms of u",
    [
      ["u − (2 − u)", C.ink, 40],
      ["= u − 2 + u", C.ink, 40],
      ["= 2u − 2", gold, 48]
    ],
    gold
  );

  await until(S(45));
  await showPanel(
    "Why this is the maximum",
    [
      ["Score = 2u − 2", gold, 37],
      ["+2 per extra book lost", C.green, 29],
      ["Largest u = 4", blue, 38]
    ],
    gold,
    pulse(marker, gold, 1.1),
    pulse(limit, C.pink, 1.1)
  );

  await until(S(46));
  await showPanel(
    "Check the maximum",
    [
      ["2 × 4 − 2", C.ink, 43],
      ["= 8 − 2", C.ink, 43],
      ["= 6  ✓", gold, 53]
    ],
    gold
  );

  await until(S(47));
  await showPanel(
    "Original variables",
    [
      ["d = −u", blue, 35],
      ["d = −4", blue, 46],
      ["t = −2", gold, 46]
    ],
    gold
  );

  await until(S(48));
  await showPanel(
    "Check the original balance",
    [
      ["t − d", C.ink, 35],
      ["−2 − (−4)", C.ink, 42],
      ["= −2 + 4", C.ink, 42],
      ["= 2  ✓", C.green, 48]
    ],
    C.green
  );

  await until(S(49));
  await showPanel(
    "Best library plan",
    [
      ["Lose 4 books", blue, 37],
      ["Send 2 books out", orange, 34],
      ["Best score = 6", gold, 44]
    ],
    gold,
    pulse(marker, gold, 1.05)
  );

  // ============================================================
  // 50–57: Contrast with a smaller loss limit.
  // ============================================================

  await until(S(50));
  await showPanel(
    "A different loss limit",
    [
      ["Before: at most 4", C.muted, 30],
      ["Now: at most 1", C.pink, 39]
    ],
    C.pink,
    ...drop(limit, limTag, balance, zeroCross, zeroTag),
    ...add(faint, allowed, limit1, limTag1),
    slide(marker, at(0, 2), 1.0)
  );

  await until(S(51));
  await showPanel(
    "New allowed range",
    [
      ["0 ≤ u ≤ 1", blue, 49],
      ["We must stop at 1", C.pink, 30]
    ],
    C.pink,
    pulse(limit1, C.pink)
  );

  await until(S(52));
  await showPanel(
    "At the new endpoint",
    [
      ["u = 1", blue, 40],
      ["t = 2 − 1", C.ink, 38],
      ["t = +1", gold, 49]
    ],
    gold,
    slide(marker, at(1, 1), 1.1)
  );

  await until(S(53));
  await showPanel(
    "All allowed transfers",
    [
      ["Smaller u gives larger t", C.ink, 27],
      ["Transfer stays positive", teal, 31],
      ["No books sent out", teal, 31]
    ],
    teal,
    pulse(allowed, teal)
  );

  await until(S(54));
  await showPanel(
    "New best score",
    [
      ["u − t", C.ink, 38],
      ["1 − 1", C.ink, 45],
      ["= 0", gold, 54]
    ],
    gold,
    pulse(marker, gold)
  );

  await until(S(55));
  await showPanel(
    "No zero crossing",
    [
      ["Endpoint: (1, 1)", gold, 36],
      ["Still above zero", teal, 32]
    ],
    teal,
    ...add(zeroCross),
    pulse(marker, gold)
  );

  await until(S(56));
  await showPanel(
    "The limit decides",
    [
      ["Limit 4: crosses zero", orange, 30],
      ["Limit 1: no crossing", teal, 30]
    ],
    gold,
    pulse(limit1, C.pink)
  );

  await until(S(57));
  await showPanel(
    "In simplex terms",
    [
      ["q = selling amount", orange, 31],
      ["q = 0", C.green, 54],
      ["No selling is needed", C.ink, 28]
    ],
    C.green
  );

  // ============================================================
  // 58–63: Two common mistakes.
  // ============================================================

  await until(S(58));
  await clearAll();

  await big(
    "COMMON MISTAKE 1",
    [
      ["Rejecting a negative trade", red, 43],
      ["t < 0", gold, 65],
      ["Is it allowed?", C.ink, 40]
    ],
    red
  );

  await until(S(59));
  await big(
    "NEGATIVE TRANSFER IS ALLOWED",
    [
      ["t < 0  ✓", C.green, 63],
      ["Selling or sending books out", orange, 40]
    ],
    C.green
  );

  await until(S(60));
  await big(
    "ONLY THE WORKING VARIABLES",
    [
      ["u, p, q, s ≥ 0", C.green, 62],
      ["The original t may be negative", gold, 35]
    ],
    C.green
  );

  await until(S(61));
  await big(
    "COMMON MISTAKE 2",
    [
      ["Forgetting the original signs", red, 44],
      ["Read the answer correctly", C.ink, 40]
    ],
    red
  );

  await until(S(62));
  await big(
    "RECOVER THE ORIGINAL VARIABLES",
    [
      ["d = −u", blue, 68],
      ["t = p − q", gold, 68]
    ],
    gold
  );

  await until(S(63));
  await big(
    "CHECK THE ORIGINAL MODEL",
    [
      ["Balance  ✓", C.green, 47],
      ["Loss limit  ✓", C.green, 47],
      ["Score  ✓", C.green, 47]
    ],
    C.green
  );

  // ============================================================
  // 64–71: Recap the complete lesson and the store example.
  // ============================================================

  await until(S(64));
  await big(
    "LESSON RECAP",
    [
      ["Signed variables", gold, 53],
      ["Change the variables", blue, 39],
      ["Solve and read back", C.ink, 39]
    ],
    gold
  );

  await until(S(65));
  await big(
    "SIGNED VARIABLES",
    [
      ["May be negative", gold, 51],
      ["Simplex working variables", C.ink, 37],
      ["Must be ≥ 0", C.green, 54]
    ],
    gold
  );

  await until(S(66));
  await big(
    "TRANSFORMATION 1",
    [
      ["d ≤ 0", blue, 51],
      ["d = −u", blue, 72],
      ["u ≥ 0", C.green, 47]
    ],
    blue
  );

  await until(S(67));
  await big(
    "TRANSFORMATION 2",
    [
      ["t may have either sign", gold, 41],
      ["t = p − q", gold, 72],
      ["p ≥ 0, q ≥ 0", C.green, 44]
    ],
    gold
  );

  await until(S(68));

  const recapW = P ? FW - 1.0 : FW - 2.0;
  const recapH = P ? 8.8 : 5.15;
  const recapTop = recapH / 2 + 0.05;

  const pivotFrame = group(
    rect(
      recapW,
      recapH,
      pt(0, 0.05),
      gold,
      C.card,
      0.95,
      0.22
    ),
    label(
      "SIMPLEX WORKS AS USUAL",
      36,
      gold,
      pt(0, recapTop - 0.65),
      recapW - 0.9,
      0.56
    ),
    label(
      "The store's score rises",
      30,
      C.ink,
      pt(0, recapTop - 1.38),
      recapW - 1.0,
      0.43
    )
  );

  await play(...drop(bigNow), ...add(pivotFrame));
  bigNow = null;

  const pivotY = P ? 0.35 : -0.30;
  const pivotGap = P ? 2.00 : 3.55;
  const pivotRadius = P ? 0.63 : 0.78;

  function scoreNode(x, value, caption, color) {
    const halo = new M.Circle({
      radius: pivotRadius,
      color,
      strokeWidth: 2.6
    });
    halo.setFill(color, 0.11);
    halo.moveTo(pt(x, pivotY));

    return group(
      halo,
      label(
        value,
        48,
        color,
        pt(x, pivotY),
        pivotRadius * 1.55,
        0.65,
        true
      ),
      label(
        caption,
        23,
        C.muted,
        pt(x, pivotY - pivotRadius - 0.36),
        P ? 1.9 : 2.8,
        0.34
      )
    );
  }

  const startScore = scoreNode(
    -pivotGap,
    "−1",
    "Start",
    C.muted
  );

  const firstScore = scoreNode(
    0,
    "1",
    "Pivot 1",
    teal
  );

  const finalScore = scoreNode(
    pivotGap,
    "5",
    "Pivot 2",
    gold
  );

  const firstPivot = arrow(
    pt(-pivotGap + pivotRadius + 0.12, pivotY),
    pt(-pivotRadius - 0.12, pivotY),
    teal,
    3.4
  );

  const secondPivot = arrow(
    pt(pivotRadius + 0.12, pivotY),
    pt(pivotGap - pivotRadius - 0.12, pivotY),
    gold,
    3.4
  );

  await play(...add(startScore));

  await until(S(68) + (E(68) - S(68)) * 0.32);
  await play(...add(firstPivot, firstScore));

  await until(S(68) + (E(68) - S(68)) * 0.65);
  await play(...add(secondPivot, finalScore));

  await until(S(69));
  await clearAll();

  await big(
    "THE STORE'S BEST PLAN",
    [
      ["Lose 3 stock units", blue, 48],
      ["Sell 2 stock units", orange, 48],
      ["Best score = 5", gold, 61]
    ],
    gold
  );

  await until(S(70));
  await big(
    "FINAL ANSWER — STORE",
    [
      ["d = −3", blue, 61],
      ["t = −2", gold, 61],
      ["Maximum score = 5", C.green, 56]
    ],
    gold
  );

  await until(S(71));
  await big(
    "PRACTISE IT YOURSELF",
    [
      ["d = −3     t = −2", C.ink, 46],
      ["Best score = 5", gold, 57],
      ["Open the application", C.cyan, 37],
      ["Link in the description", C.muted, 28]
    ],
    C.cyan
  );

  await until(Math.max(S(71), E(71) - 0.55));
  await clearAll();
}
