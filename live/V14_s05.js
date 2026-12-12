// STEP 05
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const { cyan, pink, amber, violet, green, ink, muted, grid, card } = C;

  const X = cyan;
  const Y = pink;
  const KG = '#ff9e64';
  const SC = violet;
  const ART = '#9aa6c8';
  const SL = green;
  const BAD = '#ff827f';

  const pt = (x, y, z = 0) => [x, y, z];
  const group = (...o) => new M.VGroup(...o);

  const fadeIn = (m, d = 0.5) =>
    new M.FadeIn(m, { runTime: d });

  const fadeOut = (m, d = 0.35) =>
    new M.FadeOut(m, { runTime: d });

  const move = (m, target, d = 0.8) =>
    new M.Transform(m, target, { runTime: d });

  const pulse = (m, color = amber, d = 0.8) =>
    new M.Indicate(m, {
      color,
      scaleFactor: 1.06,
      runTime: d
    });

  const time = (i, cap = 0.8) =>
    Math.max(0.12, Math.min(cap, (E(i) - S(i)) * 0.6));

  const visible = new Set();

  async function swap(outs, ins, d = 0.6, extra = []) {
    const o = outs.filter(m => visible.has(m));
    const incoming = ins.filter(m => !visible.has(m));

    if (o.length) {
      await play(...o.map(m => fadeOut(m, d * 0.35)));
      o.forEach(m => visible.delete(m));
    }

    if (incoming.length || extra.length) {
      await play(
        ...incoming.map(m => fadeIn(m, d * 0.65)),
        ...extra
      );
      incoming.forEach(m => visible.add(m));
    }
  }

  const enter = (ins, d = 0.6, extra = []) =>
    swap([], ins, d, extra);

  const leave = (outs, d = 0.5) =>
    swap(outs, [], d);

  const clear = (d = 0.5) =>
    leave([...visible], d);

  function label(s, size, color, center, width, height = 0.6, mono = false) {
    const m = T(s, size, color, mono, true);

    m.scale(Math.min(
      1,
      width / m.getWidth(),
      height / m.getHeight()
    ));

    return m.moveTo(center);
  }

  const tok = s =>
    /^[0-9.]*x$/.test(s) ? X :
    /^[0-9.]*y$/.test(s) ? Y :
    /^[abc]$/.test(s) ? ART :
    /^[0-9.]*s$/.test(s) ? SL :
    ink;

  const Q = (str, over = {}) =>
    str.split(/ +/)
      .filter(Boolean)
      .map((s, i) => [s, over[i] || tok(s)]);

  function parts(tokens, center, width, size = 34, height = 0.66) {
    const ms = tokens.map(([s, color]) =>
      T(s, size, color, true, true)
    );

    const gap = 0.035;

    const total =
      ms.reduce((w, m) => w + m.getWidth(), 0) +
      (ms.length - 1) * gap;

    const k = Math.min(
      1,
      width / total,
      height / Math.max(...ms.map(m => m.getHeight()))
    );

    let left = center[0] - total * k / 2;

    for (const m of ms) {
      const w = m.getWidth() * k;

      if (k < 1) m.scale(k);

      m.moveTo(pt(left + w / 2, center[1]));
      left += w + gap * k;
    }

    return ms;
  }

  const formula = (...a) => group(...parts(...a));

  function panel(width, height, center, color = grid, opacity = 0.96) {
    const m = new M.RoundedRectangle({
      width,
      height,
      cornerRadius: 0.15,
      color,
      strokeWidth: 1.8
    });

    m.setFill(card, opacity);
    return m.moveTo(center);
  }

  function line(start, end, color, strokeWidth = 2, opacity = 1) {
    const m = new M.Line({
      start,
      end,
      color,
      strokeWidth
    });

    m.setStrokeOpacity(opacity);
    return m;
  }

  function arrow(start, end, color, strokeWidth = 2.6, tip = 0.16) {
    const angle = Math.atan2(
      end[1] - start[1],
      end[0] - start[0]
    );

    const wing = o => pt(
      end[0] - tip * Math.cos(angle + o),
      end[1] - tip * Math.sin(angle + o),
      end[2]
    );

    return group(
      line(start, end, color, strokeWidth),
      line(end, wing(0.47), color, strokeWidth),
      line(end, wing(-0.47), color, strokeWidth)
    );
  }

  function glow(point, color = amber, radius = 0.115) {
    const halo = new M.Dot({
      point,
      radius: radius * 2.3,
      color
    });

    halo.setFill(color, 0.2);
    halo.setStrokeOpacity(0);

    const core = new M.Dot({
      point,
      radius,
      color
    });

    core.setFill(color, 1);

    return group(halo, core);
  }

  function check(center, color = green, k = 1) {
    return group(
      line(
        pt(center[0] - 0.15 * k, center[1]),
        pt(center[0] - 0.035 * k, center[1] - 0.12 * k),
        color,
        3.2
      ),
      line(
        pt(center[0] - 0.035 * k, center[1] - 0.12 * k),
        pt(center[0] + 0.20 * k, center[1] + 0.17 * k),
        color,
        3.2
      )
    );
  }

  // ------------------------------------------------------------
  // 1. Present the physical case before introducing equations.
  // ------------------------------------------------------------

  const counterW = P ? FW - 0.8 : 12.1;
  const counterH = P ? 8.8 : 4.75;

  const counter = panel(
    counterW,
    counterH,
    pt(0, 0),
    grid
  );

  const millTitle = label(
    'FLOUR MILL',
    28,
    muted,
    pt(0, P ? 3.93 : 1.99),
    counterW - 0.6,
    0.43
  );

  const counterLine = line(
    pt(-counterW / 2 + 0.35, P ? -2.25 : -1.25),
    pt(counterW / 2 - 0.35, P ? -2.25 : -1.25),
    muted,
    2.8,
    0.55
  );

  const slipW = P ? 5.65 : 4.8;
  const slipH = P ? 2.3 : 2.45;

  const slipAt = k => P
    ? pt(0, k ? -0.85 : 1.92)
    : pt(k ? 2.7 : -2.7, 0.35);

  function orderSlip(k) {
    const c = slipAt(k);

    const paper = panel(
      slipW,
      slipH,
      c,
      SC
    );

    const heading = label(
      k ? 'Order slip (copy)' : 'Customer order',
      27,
      muted,
      pt(c[0], c[1] + slipH / 2 - 0.4),
      slipW - 0.55,
      0.43
    );

    const separator = line(
      pt(c[0] - slipW / 2 + 0.32, c[1] + 0.39),
      pt(c[0] + slipW / 2 - 0.32, c[1] + 0.39),
      SC,
      1.5,
      0.65
    );

    const body = label(
      'Exact score = 5',
      40,
      SC,
      pt(c[0], c[1] - 0.04),
      slipW - 0.55,
      0.66
    );

    const units = label(
      'score units',
      23,
      muted,
      pt(c[0], c[1] - 0.68),
      slipW - 0.55,
      0.38
    );

    return {
      all: [paper, heading, separator, body, units],
      paper,
      heading,
      body
    };
  }

  const originalSlip = orderSlip(0);
  const copiedSlip = orderSlip(1);

  await until(S(0));
  await enter(
    [counter, millTitle, counterLine],
    time(0, 0.8)
  );

  await until(S(1));
  await enter(
    originalSlip.all,
    time(1, 0.55)
  );
  await enter(
    copiedSlip.all,
    time(1, 0.55)
  );

  await until(S(2));
  await play(
    pulse(originalSlip.body, SC, time(2)),
    pulse(copiedSlip.body, SC, time(2))
  );

  await until(S(3));
  const weightTag = pill('Minimum weight: 3 kg', KG, 30);

  weightTag.scale(Math.min(
    1,
    (counterW - 0.65) / weightTag.getWidth(),
    0.65 / weightTag.getHeight()
  ));

  weightTag.moveTo(pt(0, P ? -3.18 : -1.78));

  await enter([weightTag], time(3));

  // ------------------------------------------------------------
  // 2. Turn the three physical rules into three equation rows.
  // ------------------------------------------------------------

  const tableW = P ? FW - 0.75 : 13.05;
  const tableH = P ? 9.0 : 4.85;

  const colW = P ? 0.465 : 0.74;
  const col0 = P ? -2.79 : -3.8;
  const cx = k => col0 + k * colW;

  const rowSize = P ? 35 : 42;

  const yTop = P ? 2.98 : 1.24;
  const yMid = P ? 1.37 : 0.43;
  const yLow = P ? -0.24 : -0.38;
  const yResult = P ? -1.87 : -1.25;
  const yRule = P ? -1.02 : -0.79;

  const titleAt = pt(0, P ? 3.96 : 1.99);
  const footerAt = pt(0, P ? -3.47 : -1.99);
  const footerW = tableW - 0.7;

  let footer = null;
  let heading = null;
  let tableBack = null;

  function makeHeading(s, color = muted) {
    return label(
      s,
      29,
      color,
      titleAt,
      tableW - 0.65,
      0.48
    );
  }

  async function changeHeading(s, color, d) {
    const next = makeHeading(s, color);
    await swap(heading ? [heading] : [], [next], d);
    heading = next;
  }

  function row(cells, y, over = {}) {
    const at = {};

    cells.forEach((s, k) => {
      if (!s) return;

      const m = T(
        s,
        rowSize,
        over[k] || tok(s),
        true,
        true
      );

      m.scale(Math.min(
        1,
        colW * 0.96 / m.getWidth(),
        (P ? 0.58 : 0.61) / m.getHeight()
      ));

      at[k] = m.moveTo(pt(cx(k), y));
    });

    return {
      at,
      g: Object.values(at)
    };
  }

  function rowName(s, y, color) {
    return label(
      s,
      25,
      color,
      P ? pt(0, y + 0.57) : pt(-5.47, y),
      P ? 5.7 : 1.78,
      0.4
    );
  }

  const weightCells = [
    'x', '+', 'y', '−', 's', '+', 'a',
    '', '', '', '', '=', '3'
  ];

  const orderCells = [
    'x', '+', '2y', '', '', '', '',
    '+', 'b', '', '', '=', '5'
  ];

  const copyCells = [
    'x', '+', '2y', '', '', '', '',
    '', '', '+', 'c', '=', '5'
  ];

  const say = (s, color = ink) =>
    label(
      s,
      31,
      color,
      footerAt,
      footerW,
      0.59
    );

  const sayF = (str, over = {}) =>
    formula(
      Q(str, over),
      footerAt,
      footerW,
      39,
      0.65
    );

  async function tell(m, d, extra = []) {
    await swap(
      footer ? [footer] : [],
      [m],
      d,
      extra
    );

    footer = m;
  }

  function footerPill(s, color) {
    const m = pill(s, color, 30);

    m.scale(Math.min(
      1,
      footerW / m.getWidth(),
      0.68 / m.getHeight()
    ));

    return m.moveTo(footerAt);
  }

  function makeTable(title, color = muted) {
    tableBack = panel(
      tableW,
      tableH,
      pt(0, 0),
      grid
    );

    heading = makeHeading(title, color);
    footer = null;

    return [tableBack, heading];
  }

  await until(S(4));
  await clear(time(4, 0.5));

  const initialTable = makeTable('Three constraint rows');

  let rMin = row([
    'x', '+', 'y', '', '', '', '',
    '', '', '', '', '≥', '3'
  ], yTop, { 11: KG, 12: KG });

  let rOrd = row([
    'x', '+', '2y', '', '', '', '',
    '', '', '', '', '=', '5'
  ], yMid, { 12: SC });

  let rCopy = row([
    'x', '+', '2y', '', '', '', '',
    '', '', '', '', '=', '5'
  ], yLow, { 12: SC });

  let nMin = rowName('Weight rule', yTop, KG);
  let nOrd = rowName('Order rule', yMid, SC);
  let nCopy = rowName('Copy', yLow, SC);

  await enter([
    ...initialTable,
    nMin,
    ...rMin.g,
    nOrd,
    ...rOrd.g,
    nCopy,
    ...rCopy.g
  ], time(4, 0.8));

  await until(S(5));

  const nextMin = row(weightCells, yTop);
  const nextOrd = row(orderCells, yMid);
  const nextCopy = row(copyCells, yLow);

  await swap(
    [...rMin.g, ...rOrd.g, ...rCopy.g],
    [...nextMin.g, ...nextOrd.g, ...nextCopy.g],
    time(5, 0.7)
  );

  rMin = nextMin;
  rOrd = nextOrd;
  rCopy = nextCopy;

  await tell(
    say('Each row has its own artificial variable', ART),
    time(5, 0.65),
    [
      pulse(rMin.at[6], ART, time(5, 0.65)),
      pulse(rOrd.at[8], ART, time(5, 0.65)),
      pulse(rCopy.at[10], amber, time(5, 0.65))
    ]
  );

  await until(S(6));
  await tell(
    sayF('x + 2y + b = 5', { 6: SC }),
    time(6),
    [
      pulse(nOrd, SC, time(6)),
      pulse(rOrd.at[8], ART, time(6))
    ]
  );

  await until(S(7));
  await tell(
    sayF('x + 2y + c = 5', { 6: SC }),
    time(7),
    [
      pulse(nCopy, SC, time(7)),
      pulse(rCopy.at[10], amber, time(7))
    ]
  );

  // ------------------------------------------------------------
  // 3. Calculate the new Phase One total at the empty bowl.
  // ------------------------------------------------------------

  const left = P ? -2.74 : -5.86;
  const bottom = P ? -1.50 : -1.87;

  const plotW = P ? 6.12 : 7.95;
  const plotH = P ? 5.65 : 4.02;

  const xMax = 6.6;
  const yMax = 3.6;

  const p = (x, y, z = 0) =>
    pt(
      left + plotW * x / xMax,
      bottom + plotH * y / yMax,
      z
    );

  function graph() {
    const items = [];

    for (let k = 1; k <= 6; k++) {
      items.push(
        line(
          p(k, 0, -0.008),
          p(k, yMax, -0.008),
          grid,
          1.3
        )
      );

      items.push(
        label(
          String(k),
          23,
          X,
          pt(p(k, 0)[0], bottom - 0.26),
          0.42,
          0.36,
          true
        )
      );
    }

    for (let k = 1; k <= 3; k++) {
      items.push(
        line(
          p(0, k, -0.008),
          p(xMax, k, -0.008),
          grid,
          1.3
        )
      );

      items.push(
        label(
          String(k),
          23,
          Y,
          pt(left - 0.25, p(0, k)[1]),
          0.38,
          0.36,
          true
        )
      );
    }

    const yName = label(
      'Gold flour, y (kg)',
      25,
      Y,
      pt(0, 0),
      plotH - 0.25,
      0.43
    );

    yName.rotate(Math.PI / 2);
    yName.moveTo(pt(left - 0.69, bottom + plotH / 2));

    return group(
      ...items,
      arrow(p(0, 0), p(xMax, 0), X),
      arrow(p(0, 0), p(0, yMax), Y),
      label(
        '0',
        22,
        muted,
        pt(left - 0.23, bottom - 0.27),
        0.4,
        0.36,
        true
      ),
      label(
        'Blue flour, x (kg)',
        25,
        X,
        pt(left + plotW / 2, bottom - 0.66),
        plotW,
        0.43
      ),
      yName
    );
  }

  const wLine = () =>
    line(p(0, 3, 0.01), p(3, 0, 0.01), KG, 3.6);

  const sLine = () =>
    line(p(0, 2.5, 0.02), p(5, 0, 0.02), SC, 3.6);

  const wTag = () =>
    formula(
      Q('x + y ≥ 3', { 3: KG, 4: KG }),
      p(1.15, 0.67),
      P ? 1.85 : 2.1,
      26,
      0.42
    );

  const sTag = () =>
    formula(
      Q('x + 2y = 5', { 3: SC, 4: SC }),
      p(2.00, 3.23),
      P ? 1.95 : 2.4,
      26,
      0.42
    );

  const noteW = P ? FW - 1.0 : 4.35;
  const noteC = P ? pt(0, -3.84) : pt(4.57, 0.0);

  let note = [];

  async function readout(title, rows, color, d = 0.7, extra = []) {
    const [x, y] = noteC;
    const spacing = P ? 0.59 : 0.62;

    const h = 0.90 + rows.length * spacing;
    const top = y + h / 2;

    const nn = [
      panel(noteW, h, noteC, color),
      label(
        title,
        28,
        color,
        pt(x, top - 0.35),
        noteW - 0.42,
        0.47
      ),
      line(
        pt(x - noteW / 2 + 0.22, top - 0.67),
        pt(x + noteW / 2 - 0.22, top - 0.67),
        color,
        1.25,
        0.45
      )
    ];

    rows.forEach((r, i) => {
      const c = pt(x, top - 1.04 - i * spacing);

      nn.push(
        typeof r === 'string'
          ? label(r, 26, ink, c, noteW - 0.42, 0.47)
          : formula(r, c, noteW - 0.42, 35, 0.54)
      );
    });

    await swap(note, nn, d, extra);
    note = nn;
  }

  await until(S(8));
  await clear(time(8, 0.5));

  footer = null;
  heading = null;

  const g = graph();
  const wl = wLine();
  const sl = sLine();
  const wt = wTag();
  const st = sTag();

  const marker = glow(p(0, 0));

  await enter(
    [g, wl, sl, wt, st, marker],
    time(8, 0.8)
  );

  await readout(
    'EMPTY BOWL',
    [
      Q('x = 0 , y = 0'),
      Q('a + b + c = ?')
    ],
    amber,
    time(8, 0.65)
  );

  await until(S(9));
  await readout(
    'WEIGHT GAP',
    [
      Q('3 − 0 = 3', { 4: KG }),
      Q('a = 3', { 2: KG })
    ],
    KG,
    time(9),
    [pulse(wt, KG, time(9))]
  );

  await until(S(10));
  await readout(
    'TWO SCORE GAPS',
    [
      Q('5 − 0 = 5', { 4: SC }),
      Q('b = 5', { 2: SC }),
      Q('c = 5', { 2: SC })
    ],
    SC,
    time(10),
    [pulse(st, SC, time(10))]
  );

  await until(S(11));
  await readout(
    'PHASE ONE: START',
    [
      Q('a + b + c'),
      Q('3 + 5 + 5'),
      Q('= 13', { 1: amber }),
      Q('13 , not 8', { 0: amber, 3: muted })
    ],
    amber,
    time(11, 0.9)
  );

  // ------------------------------------------------------------
  // 4. A feasible mix, but an artificial variable remains basic.
  // ------------------------------------------------------------

  await until(S(12));

  const feasible = line(
    p(1, 2, 0.025),
    p(5, 0, 0.025),
    green,
    5.0,
    0.9
  );

  const mixTag = label(
    '(1, 2)',
    25,
    amber,
    pt(p(1, 2)[0] + 0.58, p(1, 2)[1] + 0.39),
    1.0,
    0.38,
    true
  );

  await enter(
    [feasible],
    time(12, 0.55)
  );

  await play(
    move(
      marker,
      glow(p(1, 2)),
      time(12, 0.85)
    )
  );

  await enter([mixTag], time(12, 0.45));

  await readout(
    'FEASIBLE MIX',
    [
      Q('x = 1', { 2: X }),
      Q('y = 2', { 2: Y }),
      Q('a + b + c = 0', { 6: green })
    ],
    green,
    time(12, 0.7)
  );

  await until(S(13));
  await readout(
    'BOTH SCORE RULES PASS',
    [
      Q('1 + 2 × 2 = 5', {
        0: X,
        4: Y,
        6: green
      }),
      'Original order: met',
      'Copied order: met'
    ],
    green,
    time(13),
    [pulse(marker, amber, time(13))]
  );

  await until(S(14));
  await clear(time(14, 0.5));

  note = [];

  const phaseTable = makeTable('Constraint equations');

  rMin = row(weightCells, yTop);
  rOrd = row(orderCells, yMid);
  rCopy = row(copyCells, yLow);

  nMin = rowName('Weight rule', yTop, KG);
  nOrd = rowName('Order rule', yMid, SC);
  nCopy = rowName('Copy', yLow, SC);

  await enter([
    ...phaseTable,
    nMin,
    ...rMin.g,
    nOrd,
    ...rOrd.g,
    nCopy,
    ...rCopy.g
  ], time(14, 0.8));

  await tell(
    say('The copy can still have c as its basic variable', ART),
    time(14, 0.7),
    [pulse(rCopy.at[10], amber, time(14, 0.7))]
  );

  await until(S(15));
  await tell(
    sayF('c = 0 , still basic', {
      0: ART,
      2: green,
      4: amber,
      5: amber
    }),
    time(15),
    [pulse(rCopy.at[10], amber, time(15))]
  );

  await until(S(16));
  await tell(
    footerPill('CLEAN UP BEFORE PHASE TWO', amber),
    time(16),
    [pulse(nCopy, amber, time(16))]
  );

  // ------------------------------------------------------------
  // 5. Subtract the original score row from its duplicate.
  // ------------------------------------------------------------

  await until(S(17));

  await changeHeading(
    'Subtract the two score equations',
    amber,
    time(17, 0.5)
  );

  // Reorder the two score equations for ordinary vertical
  // subtraction: copied row above, original row below.

  const subtractCopy = row(copyCells, yMid);
  const subtractOrd = row(orderCells, yLow);

  const subtractCopyName = rowName('Copy', yMid, SC);
  const subtractOrdName = rowName('Order rule', yLow, SC);

  await swap(
    [...rCopy.g, ...rOrd.g, nCopy, nOrd],
    [
      ...subtractCopy.g,
      ...subtractOrd.g,
      subtractCopyName,
      subtractOrdName
    ],
    time(17, 0.75)
  );

  rCopy = subtractCopy;
  rOrd = subtractOrd;

  nCopy = subtractCopyName;
  nOrd = subtractOrdName;

  await tell(
    say('Copy row minus original order row', amber),
    time(17, 0.5)
  );

  await until(S(18));

  const minus = label(
    '−',
    40,
    amber,
    P ? pt(cx(0) - 0.55, yLow) : pt(-6.26, yLow),
    0.42,
    0.56,
    true
  );

  const subtractionRule = line(
    pt(P ? -3.36 : -4.15, yRule),
    pt(cx(12) + 0.33, yRule),
    muted,
    2.2
  );

  await enter(
    [minus, subtractionRule],
    time(18, 0.65)
  );

  await play(
    pulse(nCopy, SC, time(18, 0.65)),
    pulse(nOrd, SC, time(18, 0.65))
  );

  const result = row([
    '0x', '+', '0y', '+', '0s', '', '',
    '−', 'b', '+', 'c', '=', '0'
  ], yResult, {
    0: X,
    2: Y,
    4: SL,
    8: ART,
    10: ART,
    12: green
  });

  await until(S(19));
  await tell(
    sayF('1x − 1x = 0', {
      0: X,
      2: X,
      4: green
    }),
    time(19, 0.7),
    [
      pulse(rCopy.at[0], X, time(19)),
      pulse(rOrd.at[0], X, time(19))
    ]
  );

  await enter(
    [result.at[0]],
    time(19, 0.45)
  );

  await until(S(20));
  await tell(
    sayF('2y − 2y = 0', {
      0: Y,
      2: Y,
      4: green
    }),
    time(20, 0.7),
    [
      pulse(rCopy.at[2], Y, time(20)),
      pulse(rOrd.at[2], Y, time(20))
    ]
  );

  await enter(
    [result.at[1], result.at[2]],
    time(20, 0.45)
  );

  await until(S(21));
  await tell(
    sayF('5 − 5 = 0', { 4: green }),
    time(21, 0.7),
    [
      pulse(rCopy.at[12], SC, time(21)),
      pulse(rOrd.at[12], SC, time(21))
    ]
  );

  await enter(
    [result.at[11], result.at[12]],
    time(21, 0.45)
  );

  await until(S(22));
  await enter([
    result.at[7],
    result.at[8],
    result.at[9],
    result.at[10]
  ], time(22, 0.55));

  await tell(
    sayF('c − b = 0', {
      0: ART,
      2: ART,
      4: green
    }),
    time(22, 0.75),
    [
      pulse(result.at[8], ART, time(22)),
      pulse(result.at[10], ART, time(22))
    ]
  );

  await until(S(23));
  await enter(
    [result.at[3], result.at[4]],
    time(23, 0.4)
  );

  await tell(
    sayF('0x + 0y + 0s', {
      0: X,
      2: Y,
      4: SL
    }),
    time(23, 0.7),
    [
      pulse(result.at[0], X, time(23)),
      pulse(result.at[2], Y, time(23)),
      pulse(result.at[4], SL, time(23))
    ]
  );

  await until(S(24));
  await tell(
    say('No real coefficient is available for a pivot', amber),
    time(24),
    [
      pulse(result.at[0], X, time(24)),
      pulse(result.at[2], Y, time(24)),
      pulse(result.at[4], SL, time(24))
    ]
  );

  // ------------------------------------------------------------
  // 6. Understand redundancy before removing the copied row.
  // ------------------------------------------------------------

  await until(S(25));
  await tell(
    say('The copied equation adds no new rule', muted),
    time(25),
    [
      pulse(nCopy, SC, time(25)),
      pulse(nOrd, SC, time(25))
    ]
  );

  await until(S(26));
  const redundantBadge = footerPill('REDUNDANT ROW', amber);

  await tell(
    redundantBadge,
    time(26),
    [
      pulse(result.at[12], green, time(26)),
      pulse(result.at[10], ART, time(26))
    ]
  );

  await until(S(27));
  await tell(
    say('Redundant: repeats an existing rule', amber),
    time(27),
    [
      pulse(rCopy.at[0], X, time(27)),
      pulse(rOrd.at[0], X, time(27)),
      pulse(rCopy.at[2], Y, time(27)),
      pulse(rOrd.at[2], Y, time(27))
    ]
  );

  await until(S(28));
  await tell(
    say('Removing the copy leaves the allowed mixes unchanged', green),
    time(28),
    [
      pulse(result.at[0], X, time(28)),
      pulse(result.at[2], Y, time(28)),
      pulse(result.at[4], SL, time(28))
    ]
  );

  await until(S(29));

  // Only the duplicate constraint and its derived subtraction
  // result leave the screen. The original constraints remain.

  const gone = [
    ...rCopy.g,
    nCopy,
    ...result.g,
    minus,
    subtractionRule
  ].filter(m => visible.has(m));

  if (gone.length) {
    await play(
      ...gone.map(m =>
        new M.FadeOut(m, {
          runTime: time(29, 0.85),
          shift: pt(P ? 0.22 : 0.48, 0)
        })
      )
    );

    gone.forEach(m => visible.delete(m));
  }

  await tell(
    say('Remove the copy. Keep the original.', green),
    time(29, 0.6),
    [pulse(nOrd, green, time(29, 0.6))]
  );

  await until(S(30));

  const retainedOrder = row(orderCells, yMid);
  const retainedOrderName = rowName('Order rule', yMid, SC);

  await swap(
    [...rOrd.g, nOrd],
    [...retainedOrder.g, retainedOrderName],
    time(30, 0.65)
  );

  rOrd = retainedOrder;
  nOrd = retainedOrderName;

  await changeHeading(
    'The two original constraints remain',
    green,
    time(30, 0.45)
  );

  await tell(
    say('Keep the weight rule and the original score rule', green),
    time(30, 0.65),
    [
      pulse(nMin, KG, time(30, 0.65)),
      pulse(nOrd, SC, time(30, 0.65))
    ]
  );

  // ------------------------------------------------------------
  // 7. Teach the two possible cleanup operations separately.
  // ------------------------------------------------------------

  const recapW = P ? FW - 0.85 : 12.35;
  const recapH = P ? 9.0 : 4.85;

  const recapTitleAt = pt(0, P ? 3.94 : 1.99);
  const recapFooterAt = pt(0, P ? -3.85 : -2.0);

  let recapFooter = null;

  async function recapTell(s, color, d, extra = []) {
    const next = label(
      s,
      30,
      color,
      recapFooterAt,
      recapW - 0.6,
      0.57
    );

    await swap(
      recapFooter ? [recapFooter] : [],
      [next],
      d,
      extra
    );

    recapFooter = next;
  }

  function cleanupCard(kind, center, width, height, compact = false) {
    const pivot = kind === 'pivot';
    const color = pivot ? SC : green;

    const [x, y] = center;

    const back = panel(
      width,
      height,
      center,
      color
    );

    const title = label(
      pivot ? 'CASE 1' : 'CASE 2',
      27,
      color,
      pt(x, y + height / 2 - 0.38),
      width - 0.45,
      0.42
    );

    const condition = label(
      pivot
        ? 'Nonzero real coefficient'
        : 'All real coefficients are zero',
      compact ? 29 : 36,
      ink,
      pt(x, y + height * 0.14),
      width - 0.48,
      compact ? 0.45 : 0.65
    );

    const math = formula(
      pivot
        ? Q('1y', { 0: Y })
        : Q('0x + 0y + 0s', {
            0: X,
            2: Y,
            4: SL
          }),
      pt(x, y - height * 0.065),
      width - 0.55,
      compact ? 36 : 48,
      compact ? 0.52 : 0.75
    );

    const action = label(
      pivot ? 'PIVOT IT OUT' : 'DELETE THE ROW',
      compact ? 30 : 42,
      color,
      pt(x, y - height * 0.30),
      width - 0.5,
      compact ? 0.48 : 0.68
    );

    return {
      all: [back, title, condition, math, action],
      back,
      title,
      condition,
      math,
      action
    };
  }

  await until(S(31));
  await clear(time(31, 0.55));

  footer = null;
  heading = null;

  const recapBack = panel(
    recapW,
    recapH,
    pt(0, 0),
    grid
  );

  const recapTitle = label(
    'TWO CLEANUP CASES',
    32,
    amber,
    recapTitleAt,
    recapW - 0.55,
    0.49
  );

  const startingQuestion = label(
    'A basic artificial variable has value zero',
    34,
    ink,
    pt(0, P ? 1.6 : 0.45),
    recapW - 0.7,
    0.65
  );

  const startingValue = formula(
    Q('Artificial value = 0', {
      0: ART,
      3: green
    }),
    pt(0, P ? 0.15 : -0.45),
    recapW - 0.8,
    46,
    0.81
  );

  await enter([
    recapBack,
    recapTitle,
    startingQuestion,
    startingValue
  ], time(31, 0.8));

  await recapTell(
    'Look at the real-variable coefficients in its row.',
    muted,
    time(31, 0.5)
  );

  await until(S(32));

  const soloW = P ? 6.6 : 9.6;
  const soloH = P ? 5.9 : 3.0;
  const soloC = pt(0, P ? 0.45 : -0.02);

  const firstCard = cleanupCard(
    'pivot',
    soloC,
    soloW,
    soloH
  );

  await swap(
    [startingQuestion, startingValue],
    firstCard.all,
    time(32, 0.8)
  );

  await recapTell(
    'A real variable enters. The artificial leaves the basis.',
    SC,
    time(32, 0.75),
    [pulse(firstCard.math, Y, time(32, 0.75))]
  );

  await until(S(33));

  const secondCard = cleanupCard(
    'delete',
    soloC,
    soloW,
    soloH
  );

  await swap(
    firstCard.all,
    secondCard.all,
    time(33, 0.8)
  );

  await recapTell(
    'The row adds no constraint. Remove it.',
    green,
    time(33, 0.75),
    [pulse(secondCard.math, green, time(33, 0.75))]
  );

  // ------------------------------------------------------------
  // 8. Self-check and recap the previous pivot case.
  // ------------------------------------------------------------

  await until(S(34));

  const compactW = P ? 6.55 : 5.65;
  const compactH = P ? 2.85 : 2.95;

  const firstAt = P
    ? pt(0, 1.69)
    : pt(-3.0, -0.02);

  const secondAt = P
    ? pt(0, -1.48)
    : pt(3.0, -0.02);

  const choiceOne = cleanupCard(
    'pivot',
    firstAt,
    compactW,
    compactH,
    true
  );

  const choiceTwo = cleanupCard(
    'delete',
    secondAt,
    compactW,
    compactH,
    true
  );

  await swap(
    secondCard.all,
    [...choiceOne.all, ...choiceTwo.all],
    time(34, 0.8)
  );

  await recapTell(
    'Which case did we use before?',
    amber,
    time(34, 0.65)
  );

  await until(S(35));
  await recapTell(
    'We pivoted: the coefficient of y was 1.',
    SC,
    time(35),
    [
      pulse(choiceOne.math, Y, time(35)),
      pulse(choiceOne.action, SC, time(35))
    ]
  );

  await until(S(36));
  await recapTell(
    'Pivot out the artificial, or remove its redundant row.',
    amber,
    time(36),
    [
      pulse(choiceOne.action, SC, time(36)),
      pulse(choiceTwo.action, green, time(36))
    ]
  );

  // ------------------------------------------------------------
  // 9. End with the retained constraints and a clean basis.
  // Artificial columns are removed in the following step.
  // ------------------------------------------------------------

  await until(S(37));
  await clear(time(37, 0.45));

  const finalTable = makeTable('Cleanup complete', green);

  const finalWeight = row(weightCells, yTop);
  const finalOrder = row(orderCells, yMid);

  const finalWeightName = rowName('Weight rule', yTop, KG);
  const finalOrderName = rowName('Order rule', yMid, SC);

  const basisY = P ? -1.05 : -0.70;
  const basisW = P ? 6.25 : 8.65;
  const basisH = P ? 2.50 : 1.35;

  const basisBack = panel(
    basisW,
    basisH,
    pt(0, basisY),
    green
  );

  const basisTitle = label(
    'CURRENT BASIS',
    25,
    green,
    pt(0, basisY + basisH / 2 - 0.29),
    basisW - 0.7,
    0.37
  );

  const basisValues = formula(
    Q('x = 1 , y = 2', {
      0: X,
      2: X,
      4: Y,
      6: Y
    }),
    pt(0, basisY + (P ? 0.05 : -0.12)),
    basisW - 1.65,
    42,
    0.65
  );

  const basisCheck = check(
    pt(basisW / 2 - 0.46, basisY + (P ? 0.05 : -0.12)),
    green,
    1.1
  );

  const noArtificial = label(
    'No basic artificial variables',
    28,
    green,
    pt(0, P ? -1.82 : -1.54),
    basisW - 0.4,
    0.40
  );

  await enter([
    ...finalTable,
    finalWeightName,
    ...finalWeight.g,
    finalOrderName,
    ...finalOrder.g,
    basisBack,
    basisTitle,
    basisValues,
    basisCheck,
    noArtificial
  ], time(37, 0.75));

  await tell(
    footerPill('READY FOR THE REAL PRICES', green),
    time(37, 0.65)
  );

  // Fade every remaining object before the next step.

  const endFade = Math.min(
    0.6,
    Math.max(0.15, (E(37) - S(37)) * 0.12)
  );

  await until(Math.max(S(37), E(37) - endFade));
  await clear(endFade);
}
