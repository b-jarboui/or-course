// STEP 06
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Responsive layout. All positions are inside the title/caption safe area.
  // Tableau convention: c_j - z_j.
  // The tableau is derived from the original bakery constraints.

  const X = C.cyan;
  const Y = '#F472B6';
  const G = C.green;
  const A = C.amber;
  const V = C.violet;
  const RED = '#FB7185';
  const STD = '#2DD4BF';
  const RICH = Y;
  const MIX = '#A78BFA';
  const INK = C.ink;
  const MUT = C.muted;
  const CARD = C.card;

  const p = (x, y) => [x, y, 0];
  const group = (...items) => new M.VGroup(...items.flat(Infinity));

  const fi = (o, t = 0.42) => new M.FadeIn(o, { runTime: t });
  const fo = (o, t = 0.28) => new M.FadeOut(o, { runTime: t });

  function txt(s, size, color, x, y, bold = false, maxW = FW - 1) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxW) t.scale(maxW / t.getWidth());
    t.moveTo(p(x, y));
    return t;
  }

  function rect(x, y, w, h, color, opacity = 0.9, sw = 1.5) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.16,
      color,
      strokeWidth: sw
    });
    r.setFill(CARD, opacity);
    r.moveTo(p(x, y));
    return r;
  }

  function line(x1, y1, x2, y2, color = MUT, sw = 1.5) {
    return new M.Line({
      start: p(x1, y1),
      end: p(x2, y2),
      color,
      strokeWidth: sw
    });
  }

  function outline(x, y, w, h, color = A) {
    const r = rect(x, y, w, h, color, 0, 3);
    return r;
  }

  function dot(x, y, color, radius = 0.085) {
    const d = new M.Dot({ point: p(x, y), radius, color });
    d.setFill(color, 1);
    return d;
  }

  function glow(x, y, color, radius = 0.19) {
    const h = new M.Dot({ point: p(x, y), radius, color });
    h.setFill(color, 0.12);
    const h2 = new M.Dot({
      point: p(x, y),
      radius: radius * 0.72,
      color
    });
    h2.setFill(color, 0.25);
    return group(h, h2, dot(x, y, color));
  }

  function badge(s, color, x, y, size = 20, maxW = FW - 1) {
    const q = pill(s, color, size);
    if (q.getWidth() > maxW) q.scale(maxW / q.getWidth());
    q.moveTo(p(x, y));
    return q;
  }

  function arrow(x1, y1, x2, y2, color, sw = 3) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const h = 0.15;
    return group(
      line(x1, y1, x2, y2, color, sw),
      line(x2, y2,
        x2 - h * Math.cos(a - 0.55),
        y2 - h * Math.sin(a - 0.55), color, sw),
      line(x2, y2,
        x2 - h * Math.cos(a + 0.55),
        y2 - h * Math.sin(a + 0.55), color, sw)
    );
  }

  let note = null;

  async function setNote(next, ...animations) {
    if (note) await play(fo(note));
    note = next;
    await play(...animations, fi(note));
  }

  const NY = P ? -3.65 : -2.79;

  // ─────────────────────────────────────────────────────────
  // FINAL SIMPLEX TABLEAU
  //
  // Basic variables: x, y, s₂.
  // x  = 4 − s₁
  // y  = 1 + s₁ − s₃
  // s₂ = 2 − s₁ + s₃
  // Profit = 14 − s₁ − 2s₃
  // ─────────────────────────────────────────────────────────

  const TW = P ? 7.05 : 11.95;
  const TY = P ? 1.35 : -0.12;
  const RH = P ? 0.79 : 0.69;
  const HH = P ? 0.94 : 0.84;
  const TH = HH + 4 * RH;
  const LEFT = -TW / 2;
  const TOP = TY + TH / 2;

  const weights = [1.30, 0.83, 0.83, 1.12, 1.12, 1.12, 1.04];
  const weightTotal = weights.reduce((a, b) => a + b, 0);
  const widths = weights.map(v => TW * v / weightTotal);

  const edges = [LEFT];
  widths.forEach(w => edges.push(edges[edges.length - 1] + w));

  const cx = j => (edges[j] + edges[j + 1]) / 2;
  const ry = i => TOP - HH - (i + 0.5) * RH;
  const HY = TOP - HH / 2;
  const NETY = ry(3);

  const tableTitle = txt(
    'Final simplex tableau',
    P ? 29 : 32,
    INK, 0, TOP + 0.51, true
  );

  const tableFrame = rect(0, TY, TW, TH, '#53647A', 0.95, 1.8);

  const netBackground = new M.Rectangle({
    width: TW - 0.06,
    height: RH - 0.04,
    color: G,
    strokeWidth: 0
  });
  netBackground.setFill(G, 0.075);
  netBackground.moveTo(p(0, NETY));

  const rules = [];

  for (let j = 1; j < edges.length - 1; j++) {
    rules.push(
      line(edges[j], TOP, edges[j], TOP - TH, '#475569', 1)
    );
  }

  for (let i = 0; i < 4; i++) {
    const yy = TOP - HH - i * RH;
    rules.push(line(LEFT, yy, -LEFT, yy, '#475569', 1));
  }

  const headerSpec = [
    ['Basic', 'variable', MUT],
    ['x', '', X],
    ['y', '', Y],
    ['Standard', 'slack', STD],
    ['Rich', 'slack', RICH],
    ['Mixer', 'slack', MIX],
    ['Right', 'side', INK]
  ];

  const headers = headerSpec.map(([a, b, color], j) => {
    const size = P ? 15 : 20;
    const w = widths[j] - 0.12;

    if (!b) {
      return txt(a, size + 6, color, cx(j), HY, true, w);
    }

    return group(
      txt(a, size, color, cx(j), HY + 0.14, true, w),
      txt(b, size - 2, color, cx(j), HY - 0.17, false, w)
    );
  });

  const values = [
    ['x', '1', '0', '1', '0', '0', '4'],
    ['y', '0', '1', '−1', '0', '1', '1'],
    ['s₂', '0', '0', '1', '1', '−1', '2'],
    ['Net gain', '0', '0', '−1', '0', '−2', '—']
  ];

  const cells = values.map((row, i) => row.map((v, j) => {
    let color = INK;

    if (i === 0 && (j === 0 || j === 6)) color = X;
    if (i === 1 && (j === 0 || j === 6)) color = Y;
    if (i === 2 && j === 0) color = RICH;

    if (i === 3) {
      color = j === 0 ? G
        : j === 3 || j === 5 ? RED
        : MUT;
    }

    return txt(
      v,
      i === 3 && j === 0 ? (P ? 15 : 20) : (P ? 23 : 27),
      color,
      cx(j), ry(i),
      i === 3 || j === 6 || j === 0,
      widths[j] - 0.16
    );
  }));

  const table = group(
    tableFrame,
    netBackground,
    rules,
    headers,
    cells
  );

  // The row convention is explicit. The objective value is shown
  // separately rather than being assigned an ambiguous RHS sign.
  const convention = badge(
    'Net gain: cⱼ − zⱼ',
    G, P ? 0 : 4.35, P ? TOP - TH - 0.39 : TOP + 0.51, P ? 18 : 20
  );

  const tableauScene = group(tableTitle, table, convention);

  const rowFocus = outline(
    0, NETY, TW - 0.06, RH - 0.04, G
  );

  const planFocus = outline(
    cx(6),
    (ry(0) + ry(1)) / 2,
    widths[6] - 0.13,
    RH * 2 - 0.06,
    A
  );

  const slackFocus = outline(
    (edges[3] + edges[6]) / 2,
    TY,
    edges[6] - edges[3] - 0.06,
    TH - 0.06,
    V
  );

  const mixerFocus = outline(
    cx(5), NETY,
    widths[5] - 0.09,
    RH - 0.06,
    MIX
  );

  const initialPlan = badge(
    'Best plan: (4, 1)',
    A, 0, NY, P ? 23 : 24
  );

  // Introduce the tableau.

  await until(S(0));
  await play(fi(tableauScene, 0.75));

  // Final bakery tableau.

  await until(S(3));
  await play(new M.Indicate(tableTitle, {
    color: A,
    runTime: 0.7
  }));

  // Read the optimal plan.

  await until(S(4));
  note = initialPlan;
  await play(fi(planFocus), fi(note));

  // Locate the net gain row.

  await until(S(5));
  await play(fo(planFocus), fo(note));
  note = null;
  await play(fi(rowFocus));

  // Name the row.

  await until(S(6));
  await setNote(badge(
    'Net gain = profit change',
    G, 0, NY, P ? 21 : 24
  ));

  // Positive gain.

  await until(S(7));
  await setNote(badge(
    'Positive gain  ↑  More profit',
    G, 0, NY, P ? 20 : 23
  ));

  // Negative gain.

  await until(S(8));
  await setNote(badge(
    'Negative gain  ↓  Less profit',
    RED, 0, NY, P ? 20 : 23
  ));

  // Slack columns.

  await until(S(9));
  await play(fo(rowFocus), fo(note));
  note = null;
  await play(fi(slackFocus));

  // Their physical meaning.

  await until(S(10));
  await setNote(badge(
    'Slack = unused resources',
    V, 0, NY, P ? 21 : 23
  ));

  // Read the three entries.

  await until(S(11));
  await setNote(group(
    txt('−1', 34, STD, P ? -1.9 : -2.5, NY, true),
    txt('0', 34, RICH, 0, NY, true),
    txt('−2', 34, MIX, P ? 1.9 : 2.5, NY, true)
  ));

  // Focus on the mixer entry.

  await until(S(12));
  await play(fo(slackFocus), fo(note));
  note = null;
  await play(fi(mixerFocus));

  // ─────────────────────────────────────────────────────────
  // GRAPH: KEEP x = 4, REDUCE y FROM 1 TO 0
  // ─────────────────────────────────────────────────────────

  const GX = P ? -2.85 : -5.95;
  const GY = P ? 0.15 : -1.91;
  const DX = P ? 1.06 : 1.12;
  const DY = P ? 1.00 : 0.94;
  const AX = 5.25;
  const AY = 3.65;

  const gp = (x, y) => p(GX + x * DX, GY + y * DY);

  function gl(x1, y1, x2, y2, color, sw = 2) {
    return new M.Line({
      start: gp(x1, y1),
      end: gp(x2, y2),
      color,
      strokeWidth: sw
    });
  }

  function gt(s, x, y, color = MUT, size = 19, bold = false) {
    const q = gp(x, y);
    return txt(s, size, color, q[0], q[1], bold);
  }

  const feasible = new M.Polygon({
    vertices: [
      gp(0, 0),
      gp(4, 0),
      gp(4, 1),
      gp(2, 3),
      gp(0, 3)
    ],
    color: G,
    strokeWidth: 0
  });
  feasible.setFill(G, 0.16);

  const gridLines = [];

  for (let x = 1; x <= 5; x++) {
    gridLines.push(gl(x, 0, x, AY, '#334155', 0.8));
  }

  for (let y = 1; y <= 3; y++) {
    gridLines.push(gl(0, y, AX, y, '#334155', 0.8));
  }

  const axes = group(
    arrow(...gp(0, 0).slice(0, 2),
      ...gp(AX, 0).slice(0, 2), X, 2.6),
    arrow(...gp(0, 0).slice(0, 2),
      ...gp(0, AY).slice(0, 2), Y, 2.6)
  );

  const ticks = [];

  for (let x = 0; x <= 5; x++) {
    const q = gp(x, 0);

    ticks.push(
      line(q[0], q[1] - 0.05, q[0], q[1] + 0.05, X),
      gt(String(x), x, -0.24, X, 16)
    );
  }

  for (let y = 1; y <= 3; y++) {
    const q = gp(0, y);

    ticks.push(
      line(q[0] - 0.05, q[1], q[0] + 0.05, q[1], Y),
      gt(String(y), -0.20, y, Y, 16)
    );
  }

  const axisLabels = group(
    gt('x · Standard trays', 2.65, -0.60, X, 19, true),
    gt('y · Rich trays', 0.9, AY + 0.30, Y, 19, true)
  );

  const boundaries = group(
    gl(4, 0, 4, AY, STD, 2.5),
    gl(0, 3, AX, 3, RICH, 2.5),
    gl(1.35, AY, 5, 0, MIX, 2.5),

    gt('x = 4', 4.45, 2.28, STD, 16, true),
    gt('y = 3', 0.88, 3.23, RICH, 16, true),
    gt('x + y = 5', 2.83, 2.68, MIX, 16, true)
  );

  const corners = group(
    [[0, 0], [4, 0], [4, 1], [2, 3], [0, 3]].map(([x, y]) => {
      const q = gp(x, y);
      return glow(q[0], q[1], G, 0.11);
    }),

    gt('(0,0)', 0.38, 0.23, G, 13),
    gt('(2,3)', 1.93, 3.25, G, 13),
    gt('(0,3)', 0.42, 2.78, G, 13)
  );

  const objective = new M.DashedLine({
    start: gp(2.23, AY),
    end: gp(14 / 3, 0),
    color: A,
    strokeWidth: 2.3
  });

  const improvement = arrow(
    ...gp(3.15, 2.22).slice(0, 2),
    ...gp(3.80, 2.65).slice(0, 2),
    A, 2.4
  );

  const objectiveLabel = gt(
    '3x + 2y = 14', 3.60, AY + 0.04, A, 15, true
  );

  const graph = group(
    feasible,
    gridLines,
    axes,
    ticks,
    axisLabels,
    boundaries,
    corners,
    objective,
    improvement,
    objectiveLabel
  );

  let planPoint = glow(...gp(4, 1).slice(0, 2), A, 0.23);

  let planLabel = gt('(4, 1)', 3.45, 1.23, A, 19, true);

  const fixedX = new M.DashedLine({
    start: gp(4, 0),
    end: gp(4, 1),
    color: A,
    strokeWidth: 4
  });

  const PX = P ? 0 : 3.95;
  const PY = P ? -2.30 : 0.08;
  const PW = P ? 6.8 : 4.65;
  const PH = P ? 2.95 : 4.75;

  const panelFrame = rect(PX, PY, PW, PH, '#53647A');

  const panelTitle = txt(
    'Bakery production',
    P ? 22 : 25,
    INK, PX, PY + PH / 2 - 0.36, true
  );

  function tray(x, y, color, w = 0.61, h = 0.36) {
    const rim = rect(x, y, w, h, color, 0.9, 1.5);

    const base = new M.RoundedRectangle({
      width: w - 0.10,
      height: h - 0.10,
      cornerRadius: 0.07,
      color,
      strokeWidth: 0
    });

    base.setFill(color, 0.34);
    base.moveTo(p(x, y));

    const pastries = [];

    for (let i = -1; i <= 1; i++) {
      const b = new M.Circle({
        radius: 0.055,
        color: '#F8D49A',
        strokeWidth: 0.8
      });

      b.setFill('#D7A86E', 0.95);
      b.moveTo(p(x + i * 0.13, y));
      pastries.push(b);
    }

    return group(rim, base, pastries);
  }

  const SY = PY + (P ? 0.42 : 0.84);
  const RY = PY + (P ? -0.32 : -0.17);
  const MY = PY + (P ? -0.88 : -0.92);

  const standardLabel = txt(
    'Standard trays', 18, X,
    PX, SY + 0.34, true
  );

  const standardTrays = group(
    Array.from({ length: 4 }, (_, i) =>
      tray(PX + (i - 1.5) * 0.76, SY, X))
  );

  const richLabel = txt(
    'Rich trays', 18, Y,
    PX - 0.67, RY, true
  );

  const richTray = tray(PX + 0.97, RY, Y);

  const slots = [];

  for (let i = 0; i < 5; i++) {
    const xx = PX + (i - 2) * 0.49;

    const slot = rect(xx, MY, 0.39, 0.28, MIX, 0.65);
    slot.setFill(MIX, 0.42);
    slots.push(slot);
  }

  const mixerLabel = txt(
    'Mixer', 15, MIX,
    PX - 1.75, MY, true
  );

  const slotGroup = group(slots);

  const productionPanel = group(
    panelFrame,
    panelTitle,
    standardLabel,
    standardTrays,
    richLabel,
    mixerLabel,
    slotGroup
  );

  const profitY = P ? -4.35 : -1.70;

  let profit = badge(
    'Profit: 14 coins',
    A, PX, profitY, 24
  );

  // Switch to the physical interpretation.

  await until(S(13));
  await play(fo(tableauScene), fo(mixerFocus));

  await play(
    fi(graph, 0.55),
    fi(planPoint),
    fi(planLabel),
    fi(productionPanel),
    fi(richTray),
    fi(profit)
  );

  await until(S(14));
  await setNote(badge('One extra mixer slot left empty', MIX, PX, P ? -5.02 : -2.67, 20));

  // Move down to (4, 0) along the fixed standard-production line.

  await until(S(15));

  const target = glow(...gp(4, 0).slice(0, 2), A, 0.23);
  const newPlanLabel = gt('(4, 0)', 3.48, 0.30, A, 19, true);

  const emptySlot = rect(
    PX + 2 * 0.49, MY,
    0.39, 0.28, MIX, 0.15, 2
  );

  await play(
    fo(note),
    new M.Create(fixedX, { runTime: 0.35 }),
    fo(planLabel),
    fo(richTray),
    new M.Transform(planPoint, target, { runTime: 0.85 }),
    new M.Transform(slots[4], emptySlot, { runTime: 0.85 })
  );

  planLabel = newPlanLabel;
  await play(fi(planLabel));

  // The lost rich tray was worth two coins.

  await until(S(16));

  const lostProfit = badge(
    'Profit: 12 coins',
    A, PX, profitY, 24
  );

  await play(new M.Transform(profit, lostProfit, {
    runTime: 0.65
  }));

  const calcY = P ? -5.02 : -2.67;

  note = txt(
    '14 − 12 = 2 coins lost',
    P ? 24 : 22,
    RED, PX, calcY, true,
    P ? 6.8 : 5.1
  );

  await until(S(17));
  await play(fi(note));

  // The net gain is negative two.

  await until(S(18));
  await setNote(badge(
    'Net gain = −2',
    RED, PX, calcY, P ? 23 : 22
  ));

  // ─────────────────────────────────────────────────────────
  // RETURN TO THE TABLEAU AND REVERSE THE SLACK SIGNS
  // ─────────────────────────────────────────────────────────

  const priceY = P ? -2.30 : -2.56;
  const priceXs = P ? [-2.17, 0, 2.17] : [-3.50, 0, 3.50];
  const priceColors = [STD, RICH, MIX];

  function miniPrice(index, value) {
    const names = ['Standard stock', 'Rich stock', 'Mixer space'];
    const xx = priceXs[index];
    const ww = P ? 1.96 : 2.85;

    return group(
      rect(xx, priceY, ww, P ? 1.37 : 1.25, priceColors[index]),
      txt(names[index], P ? 14 : 18,
        priceColors[index], xx, priceY + 0.31, true, ww - 0.15),
      txt(value, 32, A, xx, priceY - 0.22, true)
    );
  }

  const signCards = [
    miniPrice(0, '−1 → 1'),
    miniPrice(1, '0 → 0'),
    miniPrice(2, '−2 → 2')
  ];


  await until(S(19));
  await play(fo(productionPanel), fo(profit), fo(note), fo(fixedX), fo(planLabel), fo(planPoint));
  note = null;
  const mixedPlan = glow(...gp(3, 2).slice(0, 2), A, 0.23);
  const mixedLabel = gt('(3, 2)', 2.54, 1.77, A, 19, true);
  await play(fi(mixedPlan), fi(mixedLabel));

  function calculationCard(title, middle, bottom, color = A) {
    return group(
      rect(PX, PY, PW, PH, color),
      txt(title, 23, color, PX, PY + PH * 0.31, true, PW - 0.34),
      txt(middle, 25, INK, PX, PY, true, PW - 0.34),
      txt(bottom, 21, color, PX, PY - PH * 0.29, true, PW - 0.34)
    );
  }

  await until(S(20));
  await setNote(calculationCard('YOUR TURN', '3 × 3 + 2 × 2 = ?', 'Keep the mixer full'));
  await until(E(21));
  await setNote(calculationCard('Plan (3, 2)', '3 × 3 = 9', '2 × 2 = 4'));
  await until(S(23));
  await setNote(calculationCard('Plan (3, 2)', '9 + 4 = 13', '13 coins'));
  await until(S(24));
  await setNote(calculationCard('Standard-stock slack', '13 − 14 = −1', '1 coin lost', STD));
  await until(S(25));
  await play(fo(graph), fo(mixedPlan), fo(mixedLabel), fo(note), fi(tableauScene), fi(rowFocus));
  note = null;
  await setNote(badge('Rich stock: 2 unused units', RICH, 0, NY, 20));
  await until(S(26));
  await setNote(badge('Rich-stock net gain = 0', RICH, 0, NY, 20));

  // Reverse signs while preserving the tableau entries.

  await until(S(27));
  await play(fo(note));
  note = null;

  const instruction = txt(
    'Reverse the slack-entry signs',
    P ? 24 : 23,
    A, 0, P ? -2.30 : -2.77, true
  );

  // In landscape, use a narrow lower strip for the sign cards.
  // The instruction moves out before the first card appears.
  await play(fi(instruction));

  let signFocus = outline(
    cx(3), NETY,
    widths[3] - 0.08,
    RH - 0.07,
    STD
  );

  // Minus one becomes one.

  await until(S(28));
  await play(fo(instruction), fo(rowFocus));
  await play(fi(signFocus), fi(signCards[0]));

  // Zero stays zero.

  await until(S(29));

  const zeroFocus = outline(
    cx(4), NETY,
    widths[4] - 0.08,
    RH - 0.07,
    RICH
  );

  await play(
    new M.Transform(signFocus, zeroFocus, { runTime: 0.45 }),
    fi(signCards[1])
  );

  // Minus two becomes positive two.

  await until(S(30));

  const twoFocus = outline(
    cx(5), NETY,
    widths[5] - 0.08,
    RH - 0.07,
    MIX
  );

  await play(
    new M.Transform(signFocus, twoFocus, { runTime: 0.45 }),
    fi(signCards[2])
  );

  // The prices match our previous calculation.

  await until(S(31));
  await play(
    fo(tableauScene),
    fo(signFocus),
    ...signCards.map(o => fo(o))
  );

  const RX = P ? 0 : -2.3;
  const RYY = P ? 0.45 : 0.0;

  const receiptW = P ? 6.75 : 7.45;
  const receiptH = P ? 4.9 : 4.5;

  const receiptFrame = rect(
    RX, RYY, receiptW, receiptH, G, 0.96, 2.2
  );

  const receiptTitle = txt(
    'Matching resource prices',
    P ? 27 : 29,
    INK, RX, RYY + receiptH / 2 - 0.48, true,
    receiptW - 0.45
  );

  const receipt = group(receiptFrame, receiptTitle);

  const priceRows = [
    ['Standard stock', 'u = 1', STD],
    ['Rich stock', 'v = 0', RICH],
    ['Mixer space', 'w = 2', MIX]
  ].map(([name, equation, color], i) => {
    const yy = RYY + 0.83 - i * 0.88;

    return group(
      rect(RX, yy, receiptW - 0.65, 0.74, color, 0.35),
      txt(name, P ? 20 : 22, color,
        RX - receiptW * 0.20, yy, true, receiptW * 0.51),
      txt(equation, 29, A,
        RX + receiptW * 0.31, yy, true)
    );
  });

  await play(
    fi(receipt),
    new M.LaggedStart(
      priceRows.map(o => fi(o)),
      { lagRatio: 0.17, runTime: 0.9 }
    )
  );

  // Verify the full matching bid.

  await until(S(34));

  const receiptTotal = txt(
    'Coins per resource unit',
    P ? 24 : 25,
    A,
    RX, RYY - receiptH / 2 + 0.48,
    true, receiptW - 0.48
  );

  const totalBadge = badge(
    'Price = −net gain',
    G,
    P ? 0 : 3.85,
    P ? -2.83 : 0.5,
    P ? 30 : 33
  );

  await play(fi(receiptTotal), fi(totalBadge));

  // Always check the row label.

  await until(S(35));

  const signNote = group(
    txt('Check the sign convention',
      P ? 24 : 20, A,
      P ? 0 : 3.85,
      P ? -3.80 : -0.48,
      true, P ? 6.8 : 4.3),

    txt('cⱼ − zⱼ', 30, G,
      P ? 0 : 3.85,
      P ? -4.35 : -1.05, true)
  );

  await play(fi(signNote));

  // The opposite convention already gives positive prices.

  await until(S(36));

  const oppositeNote = group(
    txt('zⱼ − cⱼ', 29, G,
      P ? 0 : 3.85,
      P ? -3.83 : -0.50, true),

    txt('Already reversed',
      P ? 19 : 20, MUT,
      P ? 0 : 3.85,
      P ? -4.35 : -1.07, false)
  );

  await play(fo(signNote));
  await play(fi(oppositeNote));

  // Transition to the next lesson step.

  await until(S(38));

  await play(
    fo(receipt),
    ...priceRows.map(o => fo(o)),
    fo(receiptTotal),
    fo(totalBadge),
    fo(oppositeNote)
  );

  const transition = group(
    txt('What if the limits disappear?',
      P ? 30 : 37, INK, 0, 0.38, true),

    txt('Can profit still have a ceiling?',
      P ? 22 : 25, A, 0, -0.45)
  );

  await play(fi(transition, 0.55));

  await until(Math.max(S(38), E(38) - 0.55));
  await play(fo(transition, 0.45));
}
