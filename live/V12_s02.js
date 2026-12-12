// STEP 02
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const { cyan, pink, violet, amber, ink, muted, grid, green } = C;

  const teal = '#46e2be';
  const coral = '#ff827f';
  const SOFT = '#b4c2db';
  const EDGE = '#415173';
  const PANEL = '#111a30';
  const BLUE = '#38bdf8';

  const pos = (x, y, z = 0) => [x, y, z];
  const group = (...o) => new M.VGroup(...o);
  const live = new Set();
  const LAST = 53;

  // ------------------------------------------------------------
  // Shared helpers
  // ------------------------------------------------------------

  function line(a, b, color, w = 2, op = 1) {
    const l = new M.Line({
      start: a,
      end: b,
      color,
      strokeWidth: w
    });
    if (op < 1) l.setStrokeOpacity(op);
    return l;
  }

  function lab(s, x, y, size, color, w, h = 0.5, mono = false) {
    const t = T(s, size, color, mono, true);
    t.scale(Math.min(1, w / t.getWidth(), h / t.getHeight()));
    return t.moveTo(pos(x, y));
  }

  function tag(s, position, color, w) {
    const o = pill(s, color, P ? 23 : 21);
    o.scale(Math.min(1, w / o.getWidth(), 0.54 / o.getHeight()));
    return o.moveTo(position);
  }

  function panel(x, y, w, h, color = EDGE, fill = PANEL, opacity = 0.96) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.16,
      color,
      strokeWidth: 2
    });
    r.setFill(fill, opacity);
    r.moveTo(pos(x, y, -0.025));
    return r;
  }

  function outline(x, y, w, h, color, opacity = 0.07) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.10,
      color,
      strokeWidth: 3
    });
    r.setFill(color, opacity);
    r.moveTo(pos(x, y, -0.012));
    return r;
  }

  function glow(position, color = BLUE, radius = 0.11) {
    const halo = new M.Dot({
      point: position,
      radius: radius * 2.25,
      color
    });
    halo.setFill(color, 0.20);
    halo.setStrokeOpacity(0);

    const dot = new M.Dot({
      point: position,
      radius,
      color
    });

    return group(halo, dot);
  }

  function indicate(obj, color = amber, scaleFactor = 1.08) {
    return new M.Indicate(obj, { color, scaleFactor });
  }

  const span = i => Math.max(0.3, E(i) - S(i));
  const dur = (i, s) => Math.min(s, span(i) * 0.78);
  const part = (i, f, cap = 1.0) => Math.min(cap, span(i) * f);

  function appear(...objs) {
    return objs.filter(Boolean).map(o => {
      live.add(o);
      return new M.FadeIn(o);
    });
  }

  function remove(...objs) {
    return objs.filter(Boolean).flatMap(o => {
      if (!live.delete(o)) return [];
      return [new M.FadeOut(o)];
    });
  }

  async function run(anims, t, lag = 0) {
    if (!anims.length) return;
    await play(new M.LaggedStart(anims, {
      runTime: t,
      lagRatio: lag
    }));
  }

  async function finish(last) {
    const fade = Math.min(0.75, span(last) * 0.24);
    await until(Math.max(S(last), E(last) - fade));
    await run(remove(...live), fade);
  }

  // ------------------------------------------------------------
  // Side readout: approved V8-style layout
  // ------------------------------------------------------------

  const RX = P ? 0 : 4.93;
  const RY = P ? -5.12 : 0.10;
  const RW = P ? 7.0 : 3.8;

  let note = null;

  function replaceNote(g) {
    const a = [...remove(note), ...appear(g)];
    note = g;
    return a;
  }

  function clearNote() {
    const a = remove(note);
    note = null;
    return a;
  }

  function say(head, detail, color = amber) {
    const parts = [
      lab(
        head,
        RX,
        detail ? RY + 0.31 : RY,
        37,
        color,
        RW,
        0.66,
        true
      )
    ];

    if (detail) {
      parts.push(lab(
        detail, RX, RY - 0.34, 25, ink, RW, 0.48
      ));
    }

    return replaceNote(group(...parts));
  }

  function readout3(head, middle, foot, color = amber) {
    const dy = P ? 0.40 : 0.63;

    return replaceNote(group(
      lab(head, RX, RY + dy, 34, color, RW, 0.50),
      lab(middle, RX, RY, 31, ink, RW, 0.44, true),
      lab(foot, RX, RY - dy, 23, SOFT, RW, 0.38)
    ));
  }

  // ------------------------------------------------------------
  // Bakery resource pictures
  // ------------------------------------------------------------

  function doughPortion(x, y, r, color) {
    const base = new M.Dot({
      point: pos(x, y),
      radius: r,
      color
    });
    base.setFill(color, 0.24);

    const centre = new M.Dot({
      point: pos(x, y),
      radius: r * 0.60,
      color
    });
    centre.setFill(color, 0.70);

    const crease = line(
      pos(x - r * 0.35, y + r * 0.12),
      pos(x + r * 0.27, y - r * 0.13),
      '#f8e6bf',
      1.4,
      0.8
    );

    return group(base, centre, crease);
  }

  function tray(x, y, w, h, color) {
    const base = panel(x, y, w, h, color, color, 0.19);

    const parts = [base];

    for (const dx of [-0.22, 0.22]) {
      const bread = new M.Dot({
        point: pos(x + dx * w, y),
        radius: Math.min(w * 0.16, h * 0.29),
        color: '#e8bc78'
      });
      bread.setFill('#e8bc78', 0.92);
      parts.push(bread);
    }

    return group(...parts);
  }

  function resourcePicture() {
    const parts = [];

    if (P) {
      const centers = [-2.35, 0, 2.35];

      const labels = [
        ['Standard dough', cyan, 4],
        ['Rich dough', pink, 3],
        ['Mixer places', violet, 4]
      ];

      labels.forEach(([title, color, count], i) => {
        const x = centers[i];
        parts.push(panel(x, RY, 2.18, 1.22));
        parts.push(lab(
          title, x, RY + 0.36, 24, color, 1.98, 0.28
        ));

        for (let j = 0; j < count; j++) {
          const xx = x + (j - (count - 1) / 2) * 0.39;

          if (i < 2) {
            parts.push(doughPortion(xx, RY - 0.02, 0.12, color));
          } else {
            parts.push(outline(xx, RY - 0.02, 0.30, 0.27, color));
          }
        }

        parts.push(lab(
          String(count), x, RY - 0.37, 27, color, 1.6, 0.28, true
        ));
      });
    } else {
      const labels = [
        ['Standard dough', cyan, 4],
        ['Rich dough', pink, 3],
        ['Mixer places', violet, 4]
      ];

      labels.forEach(([title, color, count], i) => {
        const yy = RY + (1 - i) * 1.30;

        parts.push(panel(RX, yy, RW - 0.12, 1.13));
        parts.push(lab(
          title, RX, yy + 0.30, 25, color, RW - 0.45, 0.30
        ));

        for (let j = 0; j < count; j++) {
          const xx = RX - 0.43 + (j - (count - 1) / 2) * 0.48;

          if (i < 2) {
            parts.push(doughPortion(xx, yy - 0.15, 0.15, color));
          } else {
            parts.push(outline(xx, yy - 0.15, 0.37, 0.31, color));
          }
        }

        parts.push(lab(
          String(count), RX + 1.28, yy - 0.15,
          31, color, 0.50, 0.37, true
        ));
      });
    }

    return group(...parts);
  }

  function filledMixer(compact = false) {
    const parts = [];

    const cy = P ? (compact ? RY : -4.75) : RY;
    const w = P ? 5.75 : RW - 0.15;
    const h = P ? (compact ? 1.30 : 2.10) : 2.48;

    const slotW = P ? 1.02 : 0.70;
    const slotH = compact ? 0.43 : 0.58;
    const spacing = P ? 1.23 : 0.82;

    parts.push(panel(RX, cy, w, h, violet));

    parts.push(lab(
      'Mixer: all 4 places filled',
      RX,
      cy + h * 0.33,
      30,
      violet,
      w - 0.34,
      0.40
    ));

    for (let j = 0; j < 4; j++) {
      const xx = RX + (j - 1.5) * spacing;
      const yy = cy + (compact ? 0.01 : 0.06);

      parts.push(outline(
        xx, yy, slotW + 0.10, slotH + 0.12, violet, 0.10
      ));

      parts.push(tray(
        xx, yy, slotW - 0.06, slotH - 0.05, cyan
      ));
    }

    parts.push(lab(
      '4 standard trays · 0 rich trays',
      RX,
      cy - h * 0.32,
      25,
      cyan,
      w - 0.28,
      0.35
    ));

    if (!compact) {
      parts.push(lab(
        'Standard dough used up',
        RX,
        cy - h / 2 - 0.35,
        25,
        cyan,
        RW,
        0.36
      ));
    }

    return group(...parts);
  }

  // ------------------------------------------------------------
  // Large bakery graph
  // x = cyan, y = pink
  // ------------------------------------------------------------

  const GL = P ? -2.78 : -5.85;
  const GB = P ? -3.72 : -2.04;
  const GW = P ? 6.10 : 8.55;
  const GH = P ? 7.85 : 4.20;

  function makeGraph(maxX, maxY, xTicks, yTicks) {
    const p = (x, y, z = 0) => pos(
      GL + x * GW / maxX,
      GB + y * GH / maxY,
      z
    );

    const parts = [];

    for (const n of xTicks) {
      parts.push(line(
        p(n, 0, -0.006),
        p(n, maxY, -0.006),
        grid, 1.5, 0.78
      ));

      parts.push(line(
        pos(p(n, 0)[0], GB - 0.07),
        pos(p(n, 0)[0], GB + 0.07),
        cyan, 2
      ));

      parts.push(lab(
        String(n), p(n, 0)[0], GB - 0.25,
        22, cyan, 0.47, 0.34, true
      ));
    }

    for (const n of yTicks) {
      parts.push(line(
        p(0, n, -0.006),
        p(maxX, n, -0.006),
        grid, 1.5, 0.78
      ));

      parts.push(lab(
        String(n), GL - 0.25, p(0, n)[1],
        22, pink, 0.40, 0.34, true
      ));
    }

    const yName = lab(
      'Rich trays, y', 0, 0,
      28, pink, GH - 0.35, 0.55
    );
    yName.rotate(Math.PI / 2);
    yName.moveTo(pos(GL - 0.81, GB + GH / 2));

    const bottom = line(p(0, 0), p(maxX, 0), cyan, 3.2);

    parts.push(
      yName,
      line(p(0, 0), p(0, maxY), pink, 3.2),
      lab('0', GL - 0.23, GB - 0.25,
        22, muted, 0.4, 0.34, true),
      lab('Standard trays, x', GL + GW / 2, GB - 0.70,
        28, cyan, GW, 0.52)
    );

    return {
      p,
      axes: group(...parts),
      bottom,
      maxX,
      maxY
    };
  }

  function shade(G, verts, color = teal, opacity = 0.29) {
    const r = new M.Polygon({
      vertices: verts.map(([x, y]) => G.p(x, y, -0.012)),
      color,
      strokeWidth: 0
    });
    r.setFill(color, opacity);
    return r;
  }

  function limit(G, a, b, color, s, at, w) {
    return group(
      line(G.p(...a), G.p(...b), color, 3.6),
      tag(s, G.p(...at), color, w)
    );
  }

  const G = makeGraph(
    5.6, 4.2,
    [1, 2, 3, 4, 5],
    [1, 2, 3, 4]
  );

  const { p } = G;

  const region = shade(G, [
    [0, 0],
    [4, 0],
    [1, 3],
    [0, 3]
  ]);

  const stockX = limit(
    G, [4, 0], [4, 4.2],
    cyan, 'x = 4', [4, 3.95], 1.35
  );

  const stockY = limit(
    G, [0, 3], [5.6, 3],
    pink, 'y = 3', [5.0, 3.35], 1.30
  );

  const oldMixer = limit(
    G, [0.8, 4.2], [5, 0],
    violet, 'x + y = 5', [2.55, 2.93],
    P ? 1.60 : 1.90
  );

  const mixer = limit(
    G, [0, 4], [4, 0],
    violet, 'x + y = 4', [2.75, 1.76],
    P ? 1.62 : 1.86
  );

  const graphParts = [
    G.axes, G.bottom, region, stockX, stockY, mixer
  ];

  const corners = [
    [0, 0],
    [4, 0],
    [1, 3],
    [0, 3]
  ];

  const cornerDots = corners.map(([x, y]) =>
    glow(p(x, y, 0.025), amber, 0.075)
  );

  const meeting = glow(p(4, 0, 0.025), amber, 0.115);
  const originDot = glow(p(0, 0, 0.035), BLUE, 0.11);

  // ------------------------------------------------------------
  // Centred mathematical model
  // ------------------------------------------------------------

  const MW = P ? 7.0 : 10.2;
  const MH = P ? 8.8 : 5.35;
  const MY = P ? 0.30 : 0.05;
  const MS = P ? 1.34 : 0.83;

  const modelFrame = panel(0, MY, MW, MH);
  const modelTitle = lab(
    'The bakery model',
    0,
    MY + MH / 2 - (P ? 0.72 : 0.45),
    43,
    ink,
    MW - 0.65,
    0.65
  );

  const modelTop = MY + MH / 2 - (P ? 1.95 : 1.25);
  const modelRows = [];

  function modelLine(i, content, color, size = 39) {
    return lab(
      content,
      0,
      modelTop - i * MS,
      size,
      color,
      MW - 0.65,
      P ? 0.65 : 0.56
    );
  }

  const variables = group(
    lab(
      'x = standard trays per day',
      0,
      modelTop + (P ? 0.28 : 0.22),
      32, cyan, MW - 0.65, P ? 0.45 : 0.33
    ),
    lab(
      'y = rich trays per day',
      0,
      modelTop - (P ? 0.28 : 0.22),
      32, pink, MW - 0.65, P ? 0.45 : 0.33
    )
  );

  const objective = modelLine(
    1, 'Maximize  3x + 2y', amber, 43
  );

  const doughLimits = group(
    lab(
      'Standard dough:  x ≤ 4',
      0,
      modelTop - 2 * MS + (P ? 0.27 : 0.19),
      33, cyan, MW - 0.65, P ? 0.44 : 0.33
    ),
    lab(
      'Rich dough:  y ≤ 3',
      0,
      modelTop - 2 * MS - (P ? 0.27 : 0.19),
      33, pink, MW - 0.65, P ? 0.44 : 0.33
    )
  );

  const changedMixer = modelLine(
    3, 'Mixer:  x + y ≤ 4', violet, 40
  );

  const nonnegative = modelLine(
    4, 'x ≥ 0     y ≥ 0', ink, 38
  );

  modelRows.push(
    variables, objective, doughLimits,
    changedMixer, nonnegative
  );

  const changedBox = outline(
    0,
    modelTop - 3 * MS,
    P ? 6.35 : 7.8,
    P ? 0.96 : 0.72,
    violet
  );

  // ------------------------------------------------------------
  // Simplex tableau
  // Selected columns: basic, x, y, RHS, ratio
  // ------------------------------------------------------------

  const TX = P ? 0 : -1.75;
  const TY = P ? 0.80 : -0.45;
  const TCW = P ? 1.42 : 1.55;
  const TRH = P ? 1.10 : 0.95;

  const COLS = ['basic', 'x', 'y', 'RHS', 'ratio'];
  const COLC = [SOFT, cyan, pink, ink, amber];

  function num(tb, v, r, j, color = ink) {
    return lab(
      String(v),
      tb.colX(j),
      tb.rowY(r + 1),
      40,
      color,
      TCW - 0.24,
      0.62,
      true
    );
  }

  function makeTab(rows) {
    const n = rows.length + 1;
    const W = COLS.length * TCW;
    const H = n * TRH;

    const colX = j => TX - W / 2 + (j + 0.5) * TCW;
    const rowY = i => TY + H / 2 - (i + 0.5) * TRH;

    const frame = panel(TX, TY, W + 0.20, H + 0.20);

    const yHead = TY + H / 2 - TRH;
    const yGain = TY - H / 2 + TRH;
    const xBasic = TX - W / 2 + TCW;

    const rules = [
      line(
        pos(TX - W / 2, yHead),
        pos(TX + W / 2, yHead),
        EDGE, 2
      ),
      line(
        pos(TX - W / 2, yGain),
        pos(TX + W / 2, yGain),
        EDGE, 2
      ),
      line(
        pos(xBasic, TY + H / 2),
        pos(xBasic, TY - H / 2),
        EDGE, 2
      )
    ];

    const head = COLS.map((s, j) => lab(
      s, colX(j), rowY(0),
      32, COLC[j], TCW - 0.20, 0.55
    ));

    const title = lab(
      'Simplex tableau',
      TX,
      TY + H / 2 + 0.39,
      30,
      SOFT,
      W,
      0.38
    );

    const tb = {
      frame, rules, head, title,
      colX, rowY, W, H, cells: []
    };

    tb.cells = rows.map((rw, i) => [
      lab(
        rw.name,
        colX(0),
        rowY(i + 1),
        34,
        rw.color,
        TCW - 0.22,
        0.60
      ),
      ...rw.vals.map((v, j) => (
        v === '' ? null : num(tb, v, i, j + 1)
      ))
    ]);

    return tb;
  }

  function setCell(tb, r, j, v, color = ink) {
    const old = tb.cells[r][j];

    const n = j === 0
      ? lab(
          String(v), tb.colX(0), tb.rowY(r + 1),
          34, color, TCW - 0.22, 0.60
        )
      : num(tb, v, r, j, color);

    tb.cells[r][j] = n;

    return [...remove(old), ...appear(n)];
  }

  function rowBox(tb, r, color) {
    return outline(
      TX, tb.rowY(r + 1),
      tb.W - 0.04, TRH - 0.06,
      color, 0.07
    );
  }

  function colBox(tb, j, color) {
    return outline(
      tb.colX(j), TY,
      TCW - 0.06, tb.H - 0.04,
      color, 0.05
    );
  }

  function cellRing(tb, r, j, color) {
    return outline(
      tb.colX(j), tb.rowY(r + 1),
      TCW - 0.16, TRH - 0.14,
      color, 0.08
    );
  }

  const tabParts = tb => [
    tb.frame,
    tb.title,
    ...tb.rules,
    ...tb.head,
    ...tb.cells.flat().filter(Boolean)
  ];

  const tb = makeTab([
    { name: 's₁', color: cyan, vals: [1, 0, 4, ''] },
    { name: 's₂', color: pink, vals: [0, 1, 3, ''] },
    { name: 's₃', color: violet, vals: [1, 1, 4, ''] },
    { name: 'gain', color: amber, vals: ['+3', '+2', '', ''] }
  ]);

  const names = tb.cells.slice(0, 3).map(r => r[0]);
  const rhs = tb.cells.slice(0, 3).map(r => r[3]);

  const entries = tb.cells.flatMap(r => [r[1], r[2]]);

  const xCol = colBox(tb, 1, cyan);
  const basicCol = colBox(tb, 0, green);
  const rhsCol = colBox(tb, 3, green);

  // ------------------------------------------------------------
  // Ratio calculation cards
  // ------------------------------------------------------------

  function ratioCard(x, y, w, h, title, value, color) {
    return group(
      panel(x, y, w, h, color),
      lab(
        title, x, y + h * 0.25,
        27, color, w - 0.22, h * 0.27
      ),
      lab(
        value, x, y - h * 0.14,
        42, ink, w - 0.22, h * 0.43, true
      )
    );
  }

  function ratioPair(a, b, tied = false) {
    const parts = [];

    if (P) {
      const w = 2.80;
      const h = 1.18;
      const y = -4.80;

      parts.push(
        ratioCard(-1.78, y, w, h, 'Standard dough', a, cyan),
        ratioCard(1.78, y, w, h, 'Mixer', b, violet)
      );

      if (tied) {
        parts.push(tag('TIE', pos(0, -5.75), amber, 2.1));
      }
    } else {
      const w = RW - 0.10;
      const h = 1.32;

      parts.push(
        ratioCard(RX, RY + 0.88, w, h, 'Standard dough', a, cyan),
        ratioCard(RX, RY - 0.88, w, h, 'Mixer', b, violet)
      );

      if (tied) {
        parts.push(tag('TIE', pos(RX, RY - 1.95), amber, 2.1));
      }
    }

    return group(...parts);
  }

  // ------------------------------------------------------------
  // YOUR TURN card with timed countdown ring
  // No answer appears before the following narration beat.
  // ------------------------------------------------------------

  function makeQuiz() {
    const parts = [];
    const dots = [];

    const qx = RX;
    const qy = P ? -4.72 : 0.10;
    const qw = P ? 7.05 : 3.78;
    const qh = P ? 2.45 : 4.72;

    parts.push(panel(qx, qy, qw, qh, amber));

    let cx;
    let cy;
    let radius;

    if (P) {
      cx = -2.38;
      cy = qy - 0.14;
      radius = 0.65;

      parts.push(
        lab('YOUR TURN', 0, qy + 0.87,
          36, amber, qw - 0.42, 0.40),

        lab('Standard dough', 0.97, qy + 0.37,
          26, cyan, 4.25, 0.31),

        lab('4 ÷ 1 = ?', 0.97, qy - 0.02,
          40, ink, 4.25, 0.44, true),

        lab('Mixer', 0.97, qy - 0.47,
          26, violet, 4.25, 0.31),

        lab('4 ÷ 1 = ?', 0.97, qy - 0.85,
          40, ink, 4.25, 0.44, true)
      );
    } else {
      cx = qx;
      cy = qy + 0.85;
      radius = 0.58;

      parts.push(
        lab('YOUR TURN', qx, qy + 1.94,
          39, amber, qw - 0.34, 0.50),

        lab('Standard dough', qx, qy - 0.15,
          27, cyan, qw - 0.30, 0.37),

        lab('4 ÷ 1 = ?', qx, qy - 0.65,
          43, ink, qw - 0.32, 0.57, true),

        lab('Mixer', qx, qy - 1.25,
          27, violet, qw - 0.30, 0.37),

        lab('4 ÷ 1 = ?', qx, qy - 1.77,
          43, ink, qw - 0.32, 0.57, true)
      );
    }

    parts.push(lab(
      'Think', cx, cy, 23, SOFT, radius * 1.5, 0.26
    ));

    const N = 14;

    for (let j = 0; j < N; j++) {
      const theta = Math.PI / 2 - j * 2 * Math.PI / N;

      const d = new M.Dot({
        point: pos(
          cx + radius * Math.cos(theta),
          cy + radius * Math.sin(theta),
          0.03
        ),
        radius: P ? 0.064 : 0.057,
        color: amber
      });

      d.setFill(amber, 0.95);
      dots.push(d);
    }

    return { body: group(...parts), dots };
  }

  async function countdown(i, dots) {
    const total = E(i) - S(i);
    const intro = Math.min(0.38, total * 0.08);
    const start = S(i) + intro;
    const interval = Math.max(0.05, (total - intro) / dots.length);

    for (let j = 0; j < dots.length; j++) {
      await until(start + j * interval);
      await run(
        remove(dots[j]),
        Math.min(0.28, interval * 0.72)
      );
    }

    await until(E(i));
  }

  // ============================================================
  // SENTENCES 0–2: Restore the bakery limits and change the mixer
  // ============================================================

  // 0: Now both removed limits come back to the graph.
  await until(S(0));
  await run([
    ...appear(G.axes, G.bottom, stockY, stockX, oldMixer),
    ...say('The limits return', 'Standard dough and mixer', ink)
  ], dur(0, 1.45), 0.10);

  // 1: The mixer now holds four trays, not five.
  await until(S(1));
  await run([
    ...remove(oldMixer),
    ...say('5 → 4', 'New mixer capacity', violet)
  ], part(1, 0.24, 0.55));

  await run([
    ...appear(mixer)
  ], part(1, 0.40, 1.0));

  // 2: Standard dough 4, rich dough 3, mixer 4.
  await until(S(2));
  const resources = resourcePicture();

  await run([
    ...clearNote(),
    ...replaceNote(resources)
  ], dur(2, 1.15));

  // ============================================================
  // SENTENCES 3–8: Build the mathematical model
  // ============================================================

  // 3: Let us write this new case as a model.
  await until(S(3));
  await run([
    ...remove(G.axes, G.bottom, stockX, stockY, mixer),
    ...clearNote()
  ], part(3, 0.23, 0.55));

  await run(
    appear(modelFrame, modelTitle),
    part(3, 0.40, 0.95)
  );

  // 4: x and y count standard and rich trays per day.
  await until(S(4));
  await run(appear(variables), dur(4, 1.0));

  // 5: Maximize three x plus two y.
  await until(S(5));
  await run(appear(objective), dur(5, 0.95));

  // 6: Standard dough x ≤ 4. Rich dough y ≤ 3.
  await until(S(6));
  await run(appear(doughLimits), dur(6, 1.10));

  // 7: The new mixer: x + y ≤ 4.
  await until(S(7));
  await run([
    ...appear(changedMixer, changedBox)
  ], dur(7, 1.0));

  // 8: x and y are at least zero.
  await until(S(8));
  await run([
    ...remove(changedBox),
    ...appear(nonnegative)
  ], dur(8, 0.95));

  // ============================================================
  // SENTENCES 9–15: Feasible region, corners and unused resources
  // ============================================================

  // 9: Two limits meet the bottom axis at the same point.
  await until(S(9));
  await run(remove(
    modelFrame,
    modelTitle,
    ...modelRows,
    changedBox
  ), part(9, 0.18, 0.55));

  await run([
    ...appear(G.axes, G.bottom, stockX, stockY, mixer)
  ], part(9, 0.25, 0.85));

  await run([
    ...appear(meeting),
    ...say('Same meeting point', 'x = 4 and x + y = 4', amber)
  ], part(9, 0.25, 0.95));

  // 10: The new green area has four corners.
  await until(S(10));
  await run([
    ...appear(region),
    ...say('4 corners', 'The new feasible region', teal)
  ], dur(10, 1.05));

  // 11: (0,0), (4,0), (1,3), (0,3).
  await until(S(11));
  await run([
    ...remove(meeting),
    ...appear(...cornerDots),
    ...readout3(
      'Four allowed corners',
      '(0,0)   (4,0)',
      '(1,3)   (0,3)',
      amber
    )
  ], dur(11, 1.80), 0.14);

  // 12: The blue point starts at zero, zero.
  await until(S(12));
  await run([
    ...remove(...cornerDots),
    ...appear(originDot),
    ...say('(0, 0)', 'No trays yet', BLUE)
  ], dur(12, 0.95));

  // 13: Four standard dough portions and four mixer places left.
  await until(S(13));
  await run([
    indicate(stockX, cyan, 1.02),
    indicate(mixer, violet, 1.02),
    ...readout3(
      'Nothing used yet',
      '4 dough · 4 places',
      'Standard dough and mixer',
      cyan
    )
  ], dur(13, 1.25), 0.10);

  // 14: Three rich dough portions are also left.
  await until(S(14));
  await run([
    indicate(stockY, pink, 1.02),
    ...say('3 rich dough', 'Standard trays use none', pink)
  ], dur(14, 1.0));

  // 15: Slack is the unused amount in a limit row.
  await until(S(15));
  await run([
    indicate(originDot, BLUE, 1.16),
    ...readout3(
      'Slack',
      '4, 3, 4',
      'The unused amounts',
      green
    )
  ], dur(15, 1.0));

  // ============================================================
  // SENTENCES 16–22: Starting tableau and entering variable
  // ============================================================

  // 16: The tableau starts with three slack variables.
  await until(S(16));
  await run([
    ...remove(...graphParts, originDot),
    ...clearNote()
  ], part(16, 0.20, 0.55));

  await run([
    ...appear(tb.frame, tb.title, ...tb.rules, ...tb.head),
    ...appear(...names, tb.cells[3][0]),
    ...say('3 slack variables', 'One per limit row', green)
  ], part(16, 0.46, 1.25), 0.055);

  // 17: Name s₁, s₂ and s₃.
  await until(S(17));

  const slackNames = P
    ? group(
        lab('s₁: Standard dough', RX - 2.31, RY,
          27, cyan, 2.20, 0.60),
        lab('s₂: Rich dough', RX, RY,
          27, pink, 2.20, 0.60),
        lab('s₃: Mixer', RX + 2.31, RY,
          27, violet, 2.20, 0.60)
      )
    : group(
        lab('s₁: Standard dough', RX, RY + 0.78,
          31, cyan, RW, 0.48),
        lab('s₂: Rich dough', RX, RY,
          31, pink, RW, 0.48),
        lab('s₃: Mixer', RX, RY - 0.78,
          31, violet, RW, 0.48)
      );

  await run([
    ...replaceNote(slackNames),
    indicate(names[0], cyan, 1.20),
    indicate(names[1], pink, 1.20),
    indicate(names[2], violet, 1.20)
  ], dur(17, 1.65), 0.18);

  // 18: Their starting values are 4, 3 and 4.
  await until(S(18));
  await run([
    ...appear(...rhs),
    ...say('4, 3, 4', 'Starting slack values', green)
  ], dur(18, 1.45), 0.20);

  // 19: Increase standard trays. Their gain is +3.
  await until(S(19));
  const gainRing = cellRing(tb, 3, 1, amber);

  await run([
    ...appear(...entries, gainRing),
    ...say('+3 coins', 'For one more standard tray', cyan)
  ], dur(19, 1.15), 0.04);

  // 20: The x column contains 1, 0, 1.
  await until(S(20));
  await run([
    ...remove(gainRing),
    ...appear(xCol),
    indicate(tb.cells[0][1], cyan, 1.20),
    indicate(tb.cells[1][1], pink, 1.20),
    indicate(tb.cells[2][1], violet, 1.20),
    ...say('1 · 0 · 1', 'Read down the x column', cyan)
  ], dur(20, 1.45), 0.12);

  // 21: One standard dough portion and one mixer place.
  await until(S(21));
  await run([
    indicate(tb.cells[0][1], cyan, 1.30),
    indicate(tb.cells[2][1], violet, 1.30),
    ...say('1 dough + 1 place', 'Per standard tray', cyan)
  ], dur(21, 1.15), 0.22);

  // 22: No rich dough. That is the zero.
  await until(S(22));
  await run([
    indicate(tb.cells[1][1], pink, 1.32),
    ...say('0 rich dough', 'Standard trays use none', pink)
  ], dur(22, 0.95));

  // ============================================================
  // SENTENCES 23–26: Explain the ratio test and student exercise
  // ============================================================

  // 23: Divide each slack by the amount one tray uses.
  await until(S(23));
  await run([
    indicate(tb.head[3], green, 1.10),
    indicate(tb.head[1], cyan, 1.10),
    ...readout3(
      'Ratio test',
      'Slack ÷ use',
      'For each eligible row',
      amber
    )
  ], dur(23, 1.25), 0.12);

  // 24: The ratio tells how far that row lets x grow.
  await until(S(24));
  await run([
    indicate(tb.head[4], amber, 1.13),
    ...say('Ratio', 'How far x may grow', amber)
  ], dur(24, 0.95));

  // 25: Find both ratios yourself.
  await until(S(25));
  const taskRing1 = cellRing(tb, 0, 3, cyan);
  const taskRing3 = cellRing(tb, 2, 3, violet);

  await run([
    ...appear(taskRing1, taskRing3),
    ...replaceNote(ratioPair('4 ÷ 1 = ?', '4 ÷ 1 = ?'))
  ], dur(25, 1.20));

  // 26: Seven seconds of silence. No solutions yet.
  await until(S(26));
  const quiz = makeQuiz();
  const quizIntro = Math.min(0.38, span(26) * 0.08);

  await run([
    ...clearNote(),
    ...appear(quiz.body, ...quiz.dots)
  ], quizIntro);

  await countdown(26, quiz.dots);

  // ============================================================
  // SENTENCES 27–33: Reveal and interpret the ratio tie
  // ============================================================

  // 27: Standard dough: four divided by one equals four.
  await until(S(27));
  await run([
    ...remove(quiz.body, ...quiz.dots, taskRing1),
    ...setCell(tb, 0, 4, 4, amber),
    ...replaceNote(ratioPair('4 ÷ 1 = 4', '4 ÷ 1 = ?'))
  ], dur(27, 1.15));

  // 28: Mixer: four divided by one also equals four.
  await until(S(28));
  await run([
    ...remove(taskRing3),
    ...setCell(tb, 2, 4, 4, amber),
    ...replaceNote(ratioPair('4 ÷ 1 = 4', '4 ÷ 1 = 4'))
  ], dur(28, 1.10));

  // 29: Skip the rich dough row because its x entry is zero.
  await until(S(29));
  const skipRow = rowBox(tb, 1, muted);

  await run([
    ...appear(skipRow),
    ...setCell(tb, 1, 4, '—', muted),
    indicate(tb.cells[1][1], pink, 1.25),
    ...say('Skip s₂', 'Its x entry is zero', muted)
  ], dur(29, 1.10));

  // 30: Both valid ratios are four.
  await until(S(30));
  const t1 = cellRing(tb, 0, 4, amber);
  const t3 = cellRing(tb, 2, 4, amber);

  await run([
    ...remove(skipRow),
    ...appear(t1, t3),
    ...replaceNote(ratioPair('4 ÷ 1 = 4', '4 ÷ 1 = 4'))
  ], dur(30, 1.15));

  // 31: Equal smallest ratios are called a tie.
  await until(S(31));
  await run([
    indicate(tb.cells[0][4], amber, 1.18),
    indicate(tb.cells[2][4], amber, 1.18),
    ...replaceNote(ratioPair('4 ÷ 1 = 4', '4 ÷ 1 = 4', true))
  ], dur(31, 1.15), 0.10);

  // 32: Two limits are reached at the same moment.
  await until(S(32));
  await run([
    indicate(t1, cyan, 1.025),
    indicate(t3, violet, 1.025),
    ...readout3(
      'Tie',
      'Two limits reached',
      'At the same moment',
      amber
    )
  ], dur(32, 1.0));

  // 33: Four standard trays use all the dough and mixer places.
  await until(S(33));
  await run([
    ...replaceNote(filledMixer(false))
  ], dur(33, 1.25));

  // ============================================================
  // SENTENCES 34–38: Choose the leaving basic variable
  // ============================================================

  // 34: Choose one row to leave.
  await until(S(34));
  await run([
    ...remove(xCol, t1, t3),
    ...appear(basicCol),
    ...say('Choose one row', 'One variable must leave', amber)
  ], dur(34, 1.0));

  // 35: Basic variables are tracked in rows; values are on the RHS.
  await until(S(35));
  await run([
    ...appear(rhsCol),
    indicate(tb.head[0], green, 1.12),
    indicate(tb.head[3], green, 1.12),
    ...readout3(
      'Basic variables',
      'Their values → RHS',
      'One basic variable per limit row',
      green
    )
  ], dur(35, 1.2), 0.12);

  // 36: The three slacks are initially basic.
  await until(S(36));
  await run([
    indicate(names[0], cyan, 1.18),
    indicate(names[1], pink, 1.18),
    indicate(names[2], violet, 1.18),
    ...say('s₁ · s₂ · s₃', 'The starting basic variables', green)
  ], dur(36, 1.35), 0.18);

  // 37: x becomes basic. Standard dough slack s₁ leaves.
  await until(S(37));
  const leave = rowBox(tb, 0, amber);

  await run([
    ...remove(basicCol, rhsCol),
    ...appear(leave),
    indicate(tb.head[1], cyan, 1.18),
    indicate(tb.cells[0][0], amber, 1.20),
    ...readout3(
      'Our pivot choice',
      'x enters',
      's₁ leaves',
      amber
    )
  ], dur(37, 1.20), 0.08);

  // 38: A clear rule for this choice comes later.
  await until(S(38));
  await run([
    indicate(leave, amber, 1.025),
    ...say('Tie-breaking rule', 'We will meet it later', amber)
  ], dur(38, 0.90));

  // ============================================================
  // SENTENCES 39–41: Move to (4,0) and calculate zero slacks
  // ============================================================

  // 39: Make four standard trays and no rich trays.
  await until(S(39));
  await run([
    ...remove(...tabParts(tb), leave),
    ...clearNote()
  ], part(39, 0.16, 0.50));

  const moveDot = glow(p(0, 0, 0.035), BLUE, 0.11);

  await run([
    ...appear(...graphParts, moveDot)
  ], part(39, 0.22, 0.75));

  await play(new M.Transform(
    moveDot,
    glow(p(4, 0, 0.035), BLUE, 0.11),
    { runTime: part(39, 0.34, 1.65) }
  ));

  await run([
    ...replaceNote(filledMixer(true))
  ], part(39, 0.16, 0.65));

  // 40: Standard dough slack = 4 − 4 = 0.
  await until(S(40));
  await run([
    indicate(stockX, cyan, 1.025),
    ...readout3(
      'Standard dough slack',
      's₁ = 4 − 4 = 0',
      'No standard dough left',
      cyan
    )
  ], dur(40, 1.05));

  // 41: Mixer slack = 4 − 4 − 0 = 0.
  await until(S(41));
  await run([
    indicate(mixer, violet, 1.025),
    ...readout3(
      'Mixer slack',
      's₃ = 4 − 4 − 0 = 0',
      'No mixer places left',
      violet
    )
  ], dur(41, 1.05));

  // ============================================================
  // SENTENCES 42–45: Show the degenerate basic variable
  // The post-pivot tableau shows selected columns only.
  // Full row operations are explained in the following step.
  // ============================================================

  const post = makeTab([
    { name: 'x', color: cyan, vals: [1, 0, 4, ''] },
    { name: 's₂', color: pink, vals: [0, 1, 3, ''] },
    { name: 's₃', color: violet, vals: [0, 1, 0, ''] },
    { name: 'gain', color: amber, vals: ['0', '+2', '', ''] }
  ]);

  const postTitle = lab(
    'After the pivot · selected columns',
    TX,
    TY + post.H / 2 + 0.39,
    29,
    SOFT,
    post.W,
    0.38
  );

  const postParts = [
    post.frame,
    postTitle,
    ...post.rules,
    ...post.head,
    ...post.cells.flat().filter(Boolean)
  ];

  const zeroRow = rowBox(post, 2, violet);
  const zeroRing = cellRing(post, 2, 3, coral);

  // 42: Is the mixer slack still basic? Yes.
  await until(S(42));
  await run([
    ...remove(...graphParts, moveDot),
    ...clearNote()
  ], part(42, 0.19, 0.50));

  await run([
    ...appear(...postParts, zeroRow),
    ...say('s₃ is still basic', 'It still has its own row', violet)
  ], part(42, 0.48, 1.35), 0.025);

  // 43: Mixer slack is basic, but its value is zero.
  await until(S(43));
  await run([
    ...appear(zeroRing),
    indicate(post.cells[2][0], violet, 1.20),
    indicate(post.cells[2][3], coral, 1.25),
    ...readout3(
      'Still basic',
      's₃ = 0',
      'The mixer row remains',
      violet
    )
  ], dur(43, 1.20), 0.10);

  // 44: A basic variable equal to zero is called degeneracy.
  await until(S(44));
  await run([
    indicate(post.cells[2][3], coral, 1.25),
    ...say('Degeneracy', 'A basic variable equals zero', coral)
  ], dur(44, 1.10));

  // 45: A row variable holds the value zero.
  await until(S(45));
  await run([
    indicate(zeroRow, violet, 1.025),
    ...readout3(
      'Degeneracy',
      'Basic variable = 0',
      'Here, the variable is s₃',
      coral
    )
  ], dur(45, 1.0));

  // ============================================================
  // SENTENCES 46–49: Geometric interpretation of degeneracy
  // ============================================================

  // 46: Count the lines through (4,0).
  await until(S(46));
  await run([
    ...remove(...postParts, zeroRow, zeroRing),
    ...clearNote()
  ], part(46, 0.18, 0.50));

  const endDot = glow(p(4, 0, 0.035), BLUE, 0.11);

  await run([
    ...appear(...graphParts, endDot),
    ...say('(4, 0)', 'Count the lines through this point', BLUE)
  ], part(46, 0.48, 1.25));

  const countX = line(
    p(4, 0, 0.015),
    p(4, 4.2, 0.015),
    cyan, 6, 0.90
  );

  const countMixer = line(
    p(0, 4, 0.017),
    p(4, 0, 0.017),
    violet, 6, 0.90
  );

  const countBottom = line(
    p(0, 0, 0.019),
    p(5.6, 0, 0.019),
    amber, 5.5, 0.90
  );

  // 47: Standard dough line, mixer line, bottom axis.
  await until(S(47));

  await run([
    ...appear(countX),
    ...say('1', 'Standard dough: x = 4', cyan)
  ], part(47, 0.23, 1.25));

  await until(S(47) + span(47) * 0.29);
  await run([
    ...appear(countMixer),
    ...say('2', 'Mixer: x + y = 4', violet)
  ], part(47, 0.23, 1.25));

  await until(S(47) + span(47) * 0.59);
  await run([
    ...appear(countBottom),
    ...say('3', 'Bottom axis: y = 0', amber)
  ], part(47, 0.23, 1.25));

  // 48: Two lines are enough, but here there are three.
  await until(S(48));
  await run([
    ...readout3(
      'Two lines are enough',
      '3 lines meet here',
      'At the same corner',
      coral
    )
  ], dur(48, 1.0));

  // 49: More limits meet than we need to make the corner.
  await until(S(49));
  const intersectionHalo = glow(p(4, 0, 0.045), amber, 0.15);

  await run([
    ...appear(intersectionHalo),
    ...say('More limits meet', 'Than this corner needs', coral)
  ], dur(49, 1.0));

  // ============================================================
  // SENTENCES 50–53: Recap and transition
  // ============================================================

  // 50: The plan is still allowed.
  await until(S(50));
  await run([
    ...remove(countX, countMixer, countBottom, intersectionHalo),
    indicate(endDot, green, 1.12),
    ...readout3(
      'Still feasible',
      '(4, 0)',
      'All limits are obeyed',
      green
    )
  ], dur(50, 1.05));

  // 51: The next pivot may behave in a surprising way.
  await until(S(51));
  await run([
    indicate(endDot, BLUE, 1.12),
    ...say('Next pivot', 'What happens from this corner?', amber)
  ], dur(51, 0.95));

  // 52: A ratio tie leaves a basic variable at zero.
  await until(S(52));

  const recap = P
    ? group(
        lab('TIE', RX - 2.35, RY + 0.25,
          34, amber, 2.0, 0.45),

        lab('4 = 4', RX - 2.35, RY - 0.30,
          32, ink, 2.0, 0.40, true),

        lab('→', RX - 0.83, RY,
          36, muted, 0.65, 0.48),

        lab('Basic s₃ = 0', RX + 0.48, RY,
          31, violet, 2.0, 0.45, true),

        lab('→', RX + 1.72, RY,
          34, muted, 0.58, 0.45),

        lab('Degeneracy', RX + 2.73, RY,
          29, coral, 1.85, 0.52)
      )
    : group(
        panel(RX, RY + 0.95, RW - 0.10, 1.0, amber),

        lab('Ratio tie: 4 = 4', RX, RY + 0.95,
          32, amber, RW - 0.34, 0.52, true),

        lab('↓', RX, RY + 0.20,
          34, muted, 0.60, 0.42),

        panel(RX, RY - 0.55, RW - 0.10, 1.0, violet),

        lab('Basic s₃ = 0', RX, RY - 0.55,
          35, violet, RW - 0.34, 0.52, true),

        lab('↓', RX, RY - 1.30,
          34, muted, 0.60, 0.42),

        lab('Degeneracy', RX, RY - 1.95,
          40, coral, RW - 0.10, 0.55)
      );

  await run([
    ...replaceNote(recap),
    indicate(endDot, amber, 1.12)
  ], dur(52, 1.30));

  // 53: Next, pivot again from this corner.
  await until(S(53));
  await run([
    ...say('Next: another pivot', 'Starting from (4, 0)', cyan)
  ], dur(53, 0.90));

  await finish(LAST);
}
