// STEP 01
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const { cyan, pink, violet, amber, ink, muted, grid, green } = C;

  const teal = '#46e2be';
  const coral = '#ff827f';
  const RED = '#f87171';
  const SOFT = '#b4c2db';
  const EDGE = '#415173';
  const PANEL = '#111a30';
  const BLUE = '#38bdf8';

  const pos = (x, y, z = 0) => [x, y, z];
  const group = (...o) => new M.VGroup(...o);
  const live = new Set();
  const LAST = 78;

  // ------------------------------------------------------------
  // Shared helpers (same as the other steps of this video)
  // ------------------------------------------------------------

  function line(a, b, color, w = 2, op = 1) {
    const l = new M.Line({ start: a, end: b, color, strokeWidth: w });
    if (op < 1) l.setStrokeOpacity(op);
    return l;
  }

  function arrow(a, b, color, w = 3.5, tip = 0.2) {
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const wing = o => pos(b[0] - tip * Math.cos(ang + o), b[1] - tip * Math.sin(ang + o));
    return group(line(a, b, color, w), line(wing(0.62), b, color, w), line(wing(-0.62), b, color, w));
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
    const r = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.16, color, strokeWidth: 2 });
    r.setFill(fill, opacity);
    r.moveTo(pos(x, y, -0.025));
    return r;
  }

  function outline(x, y, w, h, color, opacity = 0.07) {
    const r = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.10, color, strokeWidth: 3 });
    r.setFill(color, opacity);
    r.moveTo(pos(x, y, -0.012));
    return r;
  }

  function glow(position, color = amber, radius = 0.10) {
    const halo = new M.Dot({ point: position, radius: radius * 2.1, color });
    halo.setFill(color, 0.22);
    halo.setStrokeOpacity(0);
    return group(halo, new M.Dot({ point: position, radius, color }));
  }

  const indicate = (obj, color = amber, scaleFactor = 1.08) => new M.Indicate(obj, { color, scaleFactor });

  const span = i => Math.max(0.3, E(i) - S(i));
  const dur = (i, s) => Math.min(s, span(i) * 0.78);
  const part = (i, f, cap = 1.0) => Math.min(cap, span(i) * f);

  function appear(...objs) {
    return objs.filter(Boolean).map(o => { live.add(o); return new M.FadeIn(o); });
  }

  function remove(...objs) {
    return objs.filter(Boolean).flatMap(o => (live.delete(o) ? [new M.FadeOut(o)] : []));
  }

  async function run(anims, t, lag = 0) {
    if (!anims.length) return;
    await play(new M.LaggedStart(anims, { runTime: t, lagRatio: lag }));
  }

  async function finish(last) {
    const fade = Math.min(0.75, span(last) * 0.24);
    await until(Math.max(S(last), E(last) - fade));
    await run(remove(...live), fade);
  }

  // ------------------------------------------------------------
  // Side readout (approved V8-style layout)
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
    const parts = [lab(head, RX, detail ? RY + 0.31 : RY, 37, color, RW, 0.66, true)];
    if (detail) parts.push(lab(detail, RX, RY - 0.34, 25, ink, RW, 0.48));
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
  // Bakery graph: x = standard trays (cyan), y = rich trays (pink)
  // ------------------------------------------------------------

  const GL = P ? -2.78 : -5.85, GB = P ? -3.72 : -2.04, GW = P ? 6.10 : 8.55, GH = P ? 7.85 : 4.20;

  function makeGraph(maxX, maxY, xTicks, yTicks) {
    const p = (x, y, z = 0) => pos(GL + x * GW / maxX, GB + y * GH / maxY, z);
    const parts = [];
    for (const n of xTicks) {
      parts.push(line(p(n, 0, -0.006), p(n, maxY, -0.006), grid, 2, 0.78));
      parts.push(line(p(n, -0.1 * maxY / 6.3), p(n, 0.1 * maxY / 6.3), cyan));
      parts.push(lab(String(n), p(n, 0)[0], GB - 0.25, 22, cyan, 0.47, 0.37, true));
    }
    for (const n of yTicks) {
      parts.push(line(p(0, n, -0.006), p(maxX, n, -0.006), grid, 2, 0.78));
      parts.push(lab(String(n), GL - 0.25, p(0, n)[1], 22, pink, 0.40, 0.37, true));
    }
    const yName = lab('Rich trays, y', 0, 0, 28, pink, GH - 0.35, 0.55);
    yName.rotate(Math.PI / 2);
    yName.moveTo(pos(GL - 0.81, GB + GH / 2));
    const xName = lab('Standard trays, x', GL + GW / 2, GB - 0.70, 28, cyan, GW, 0.55);
    parts.push(line(p(0, 0), p(maxX, 0), cyan, 3.2), line(p(0, 0), p(0, maxY), pink, 3.2),
      lab('0', GL - 0.23, GB - 0.25, 22, muted, 0.4, 0.37, true));
    return { p, axes: group(...parts), xName, yName, maxX, maxY };
  }

  function shade(G, verts, color = teal, op = 0.29) {
    const r = new M.Polygon({ vertices: verts.map(([x, y]) => G.p(x, y, -0.012)), color, strokeWidth: 0 });
    r.setFill(color, op);
    return r;
  }

  function limit(G, a, b, color, s, at, w) {
    return group(line(G.p(...a), G.p(...b), color, 3.6), tag(s, G.p(...at), color, w));
  }

  const G = makeGraph(11.2, 6.3, [1, 2, 4, 6, 8, 10], [1, 2, 3, 4, 5, 6]);
  const { p } = G;
  const closed = shade(G, [[0, 0], [4, 0], [4, 1], [2, 3], [0, 3]]);
  const strip = shade(G, [[0, 0], [11.2, 0], [11.2, 3], [0, 3]]);
  const stockX = limit(G, [4, 0], [4, 6.3], cyan, 'x = 4', [4, 5.72], 1.35);
  const stockY = limit(G, [0, 3], [11.2, 3], pink, 'y = 3', [9.75, 3.57], 1.3);
  const mixer = limit(G, [0, 5], [5, 0], violet, 'x + y = 5', [1.32, 4.78], P ? 1.4 : 1.86);
  const ends = group(...[0.95, 2.05].map(y => arrow(p(10.14, y), p(11.2, y), teal, 2.6)));
  const axesAll = [G.axes, G.xName, G.yName];

  // ------------------------------------------------------------
  // Simplex tableau: basic | x | y | RHS | ratio, last row = gain
  // ------------------------------------------------------------

  const TX = P ? 0 : -1.75, TY = P ? 0.80 : -0.45, TCW = P ? 1.42 : 1.55, TRH = P ? 1.10 : 0.95;
  const COLS = ['basic', 'x', 'y', 'RHS', 'ratio'], COLC = [SOFT, cyan, pink, ink, amber];

  function num(tb, v, r, j, color = ink) {
    return lab(String(v), tb.colX(j), tb.rowY(r + 1), 40, color, TCW - 0.24, 0.62, true);
  }

  function makeTab(rows, title) {
    const n = rows.length + 1, W = COLS.length * TCW, H = n * TRH;
    const colX = j => TX - W / 2 + (j + 0.5) * TCW;
    const rowY = i => TY + H / 2 - (i + 0.5) * TRH;
    const frame = panel(TX, TY, W + 0.20, H + 0.20);
    const yHead = TY + H / 2 - TRH, yGain = TY - H / 2 + TRH, xBasic = TX - W / 2 + TCW;
    const rules = [
      line(pos(TX - W / 2, yHead), pos(TX + W / 2, yHead), EDGE, 2),
      line(pos(TX - W / 2, yGain), pos(TX + W / 2, yGain), EDGE, 2),
      line(pos(xBasic, TY + H / 2), pos(xBasic, TY - H / 2), EDGE, 2)
    ];
    const head = COLS.map((s, j) => lab(s, colX(j), rowY(0), 32, COLC[j], TCW - 0.20, 0.55));
    const ttl = lab(title, TX, TY + H / 2 + 0.39, 30, SOFT, W, 0.38);
    const tb = { frame, rules, head, title: ttl, colX, rowY, W, H, cells: [] };
    tb.cells = rows.map((rw, i) => [
      lab(rw.name, colX(0), rowY(i + 1), 34, rw.color, TCW - 0.22, 0.60),
      ...rw.vals.map((v, j) => (v === '' ? null : num(tb, v, i, j + 1)))
    ]);
    return tb;
  }

  function setCell(tb, r, j, v, color = ink) {
    const old = tb.cells[r][j];
    const n = num(tb, v, r, j, color);
    tb.cells[r][j] = n;
    return [...remove(old), ...appear(n)];
  }

  const rowBox = (tb, r, color) => outline(TX, tb.rowY(r + 1), tb.W - 0.04, TRH - 0.06, color, 0.07);
  const colBox = (tb, j, color) => outline(tb.colX(j), TY, TCW - 0.06, tb.H - 0.04, color, 0.05);
  const cellRing = (tb, r, j, color) => outline(tb.colX(j), tb.rowY(r + 1), TCW - 0.16, TRH - 0.14, color, 0.08);
  const tabParts = tb => [tb.frame, tb.title, ...tb.rules, ...tb.head, ...tb.cells.flat().filter(Boolean)];

  // ------------------------------------------------------------
  // Centred model card
  // ------------------------------------------------------------

  const MW = P ? 7.0 : 10.2, MH = P ? 7.6 : 4.75, MY = P ? 0.30 : 0.05, MS = P ? 1.34 : 0.83;

  function makeModel(title, rows) {
    const frame = panel(0, MY, MW, MH);
    const ttl = lab(title, 0, MY + MH / 2 - (P ? 0.72 : 0.45), 43, ink, MW - 0.65, 0.65);
    const top = MY + MH / 2 - (P ? 1.95 : 1.25);
    const lines = rows.map((r, i) => {
      if (Array.isArray(r[0])) {
        const dy = P ? 0.28 : 0.22;
        return group(
          lab(r[0][0], 0, top - i * MS + dy, 32, r[0][1], MW - 0.65, P ? 0.45 : 0.33),
          lab(r[1][0], 0, top - i * MS - dy, 32, r[1][1], MW - 0.65, P ? 0.45 : 0.33)
        );
      }
      return lab(r[0], 0, top - i * MS, r[2] || 40, r[1], MW - 0.65, P ? 0.65 : 0.56);
    });
    return { frame, title: ttl, lines };
  }

  // ============================================================
  // 0–2: Opening
  // ============================================================

  const introPanel = panel(0, P ? 0.6 : 0.1, P ? 6.9 : 10.8, P ? 6.2 : 4.2, EDGE, PANEL, 0.85);
  const introTopic = lab('SIMPLEX METHOD', 0, P ? 2.9 : 1.45, 34, muted, P ? 6.2 : 9.5, 0.5);
  const introMain = lab('SPECIAL CASES', 0, P ? 1.55 : 0.45, 90, amber, P ? 6.1 : 9.5, P ? 1.1 : 1.0);
  const partTag = tag('PART 4', pos(0, P ? 0.1 : -0.65), amber, 3.0);
  const watchFirst = lab('New here? Watch part 1 first · link in the description', 0, P ? -1.1 : -1.4,
    26, ink, P ? 6.3 : 9.6, 0.4);

  await until(S(0));
  await run(appear(introPanel, introTopic, introMain), dur(0, 1.2), 0.15);

  await until(S(1));
  await run(appear(partTag, watchFirst), dur(1, 1.0), 0.3);

  await until(S(2));
  await run(remove(introPanel, introTopic, introMain, partTag, watchFirst), part(2, 0.3, 0.5));
  const remember = lab('Let us remember our case', 0, P ? 0.6 : 0.2, 44, ink, P ? 6.8 : 10, 0.7);
  await run(appear(remember), part(2, 0.4, 0.8));

  // ============================================================
  // 3–4: The bakery, drawn as a picture
  // ============================================================

  const B = P
    ? { fy: 1.0, fw: 7.0, fh: 4.0, roof: 3.9, sign: 2.45, tx: 1.75, ty: 1.35, tw: 2.9, th: 1.0, ny: 0.4, cy: -0.4 }
    : { fy: 0.35, fw: 10.0, fh: 3.0, roof: 2.45, sign: 1.42, tx: 2.6, ty: 0.42, tw: 2.7, th: 0.8, ny: -0.3, cy: -0.85 };
  const fTop = B.fy + B.fh / 2;
  const facade = panel(0, B.fy, B.fw, B.fh, amber, PANEL, 0.85);
  const roof = group(
    line(pos(-B.fw / 2 - 0.08, fTop), pos(0, B.roof), amber, 3),
    line(pos(0, B.roof), pos(B.fw / 2 + 0.08, fTop), amber, 3)
  );
  const sign = lab('BAKERY', 0, B.sign, 33, amber, 3.0, 0.4);

  function trayPic(cx, cy, color, rich) {
    const parts = [outline(cx, cy, B.tw, B.th, color, 0.18)];
    for (let k = 0; k < 3; k++) {
      const bx = cx + (k - 1) * B.tw * 0.27;
      const loaf = new M.RoundedRectangle({ width: B.tw * 0.22, height: B.th * 0.62, cornerRadius: 0.12,
        color: rich ? amber : '#f5d4a3', strokeWidth: 1.4 });
      loaf.setFill(rich ? '#fbbf24' : '#e8bd83', 0.95);
      loaf.moveTo(pos(bx, cy));
      parts.push(loaf, line(pos(bx - 0.1, cy + B.th * 0.12), pos(bx + 0.08, cy - B.th * 0.12), '#9a632c', 2));
    }
    return group(...parts);
  }

  const stdTray = trayPic(-B.tx, B.ty, cyan, false);
  const richTray = trayPic(B.tx, B.ty, pink, true);
  const stdName = lab('Standard tray', -B.tx, B.ny, 28, cyan, 3.0, 0.4);
  const richName = lab('Rich tray', B.tx, B.ny, 28, pink, 3.0, 0.4);
  const stdCoin = tag('3 coins / tray', pos(-B.tx, B.cy), amber, 2.6);
  const richCoin = tag('2 coins / tray', pos(B.tx, B.cy), amber, 2.6);
  const bakeryParts = [facade, roof, sign, stdTray, richTray, stdName, richName, stdCoin, richCoin];

  await until(S(3));
  await run(remove(remember), part(3, 0.15, 0.4));
  await run(appear(facade, roof, sign), part(3, 0.3, 0.8));
  await run(appear(stdTray, richTray, stdName, richName), part(3, 0.35, 1.0), 0.15);

  await until(S(4));
  await run([...appear(stdCoin), indicate(stdTray, cyan, 1.04)], part(4, 0.4, 0.8));
  await run([...appear(richCoin), indicate(richTray, pink, 1.04)], part(4, 0.4, 0.8));

  // ============================================================
  // 5–11: The graph and its three limits
  // ============================================================

  await until(S(5));
  await run(remove(...bakeryParts), part(5, 0.2, 0.5));
  await run([...appear(G.axes, G.xName), ...say('x = standard trays', 'the horizontal axis', cyan)], part(5, 0.5, 1.3));

  await until(S(6));
  await run([...appear(G.yName), ...say('y = rich trays', 'the vertical axis', pink)], dur(6, 1.0));

  await until(S(7));
  await run(say('Three limits', 'one by one', ink), dur(7, 0.8));

  await until(S(8));
  await run([...appear(stockX), ...say('x ≤ 4', 'standard dough', cyan)], dur(8, 1.0));

  await until(S(9));
  await run([...appear(stockY), ...say('y ≤ 3', 'rich dough', pink)], dur(9, 1.0));

  await until(S(10));
  await run([...appear(mixer), ...say('x + y ≤ 5', 'the mixer', violet)], dur(10, 1.0));

  await until(S(11));
  await run([...appear(closed), ...say('The green area', 'every plan that obeys all three', teal)], dur(11, 1.0));

  // ============================================================
  // 12–16: The model, step by step
  // ============================================================

  const model1 = makeModel('The bakery model', [
    [['x = standard trays per day', cyan], ['y = rich trays per day', pink]],
    ['Maximize  3x + 2y', amber, 43],
    ['x ≤ 4     y ≤ 3     x + y ≤ 5', violet, 38],
    ['x ≥ 0     y ≥ 0', ink, 38]
  ]);

  await until(S(12));
  await run([...remove(...axesAll, stockX, stockY, mixer, closed), ...clearNote()], part(12, 0.25, 0.5));
  await run(appear(model1.frame, model1.title), part(12, 0.4, 0.9));

  for (let k = 0; k < 4; k++) {
    await until(S(13 + k));
    await run(appear(model1.lines[k]), dur(13 + k, 1.0));
  }

  // ============================================================
  // 17–26: The simplex tableau and one pivot, in words
  // ============================================================

  const tb0 = makeTab([
    { name: 's₁', color: cyan, vals: [1, 0, 4, ''] },
    { name: 's₂', color: pink, vals: [0, 1, 3, ''] },
    { name: 's₃', color: violet, vals: [1, 1, 5, ''] },
    { name: 'gain', color: amber, vals: ['+3', '+2', '', ''] }
  ], 'Simplex tableau');

  await until(S(17));
  await run(remove(model1.frame, model1.title, ...model1.lines), part(17, 0.2, 0.5));
  await run([...appear(tb0.frame, tb0.title, ...tb0.rules, ...tb0.head),
    ...say('Simplex tableau', 'the table that finds the best plan', violet)], part(17, 0.5, 1.2), 0.04);

  await until(S(18));
  await run([...appear(...tb0.cells.flat().filter(Boolean)),
    ...say('One row per limit', 'and one row for the profit', ink)], dur(18, 1.4), 0.03);

  await until(S(19));
  const rhsBox = colBox(tb0, 3, green);
  await run([...appear(rhsBox), ...readout3('Slack', '4, 3, 5', 'what is still unused', green)], dur(19, 1.0));

  await until(S(20));
  const gainRow = rowBox(tb0, 3, amber);
  await run([...remove(rhsBox), ...appear(gainRow), ...say('Gain', 'coins for one more unit', amber)], dur(20, 1.0));

  await until(S(21));
  const gainRing = cellRing(tb0, 3, 1, cyan);
  await run([...remove(gainRow), ...appear(gainRing), ...say('+3 > 0', 'x can enter and raise the profit', cyan)], dur(21, 1.0));

  await until(S(22));
  await run([indicate(tb0.head[4], amber, 1.15), ...say('Ratio test', 'how far can x go?', amber)], dur(22, 0.9));

  await until(S(23));
  const xCol0 = colBox(tb0, 1, cyan);
  await run([...remove(gainRing), ...appear(xCol0), ...setCell(tb0, 0, 4, 4, amber), ...setCell(tb0, 1, 4, '—', muted),
    ...setCell(tb0, 2, 4, 5, amber), ...readout3('Ratio', 'slack ÷ use', '4 ÷ 1 = 4    5 ÷ 1 = 5', amber)], dur(23, 1.4), 0.05);

  await until(S(24));
  const winRow = rowBox(tb0, 0, amber);
  await run([...remove(xCol0), ...appear(winRow), indicate(tb0.cells[0][4], amber, 1.25),
    ...say('Smallest ratio wins', 's₁: the first limit we hit', amber)], dur(24, 1.1));

  await until(S(25));
  await run(readout3('Pivot', 'x in · s₁ out', 'one in, one out', violet), dur(25, 0.9));

  await until(S(26));
  await run([indicate(winRow, green, 1.02), ...say('Pivot after pivot', 'up to the best plan', green)], dur(26, 1.0));

  // ============================================================
  // 27–28: What can surprise us?
  // ============================================================

  const startCard = panel(0, P ? 0.6 : 0.1, P ? 6.9 : 10.0, P ? 3.6 : 2.8, coral, PANEL, 0.96);
  const startHead = lab('Now we start', 0, P ? 1.25 : 0.65, 52, ink, P ? 6.2 : 9.0, 0.8);
  const startSub = lab('What can surprise us?', 0, P ? 0.0 : -0.45, 34, coral, P ? 6.2 : 9.0, 0.55);
  const case1 = lab('Case 1: a profit with no end', 0, P ? 0.0 : -0.45, 34, coral, P ? 6.2 : 9.0, 0.55);

  await until(S(27));
  await run([...remove(...tabParts(tb0), winRow), ...clearNote()], part(27, 0.3, 0.5));
  await run(appear(startCard, startHead), part(27, 0.5, 0.8));

  await until(S(28));
  await run(appear(startSub), part(28, 0.3, 0.8));
  await until(S(28) + span(28) * 0.55);
  await run([...remove(startSub), ...appear(case1)], part(28, 0.3, 0.8));

  // ============================================================
  // 29–34: Remove two limits; the area becomes endless
  // ============================================================

  await until(S(29));
  await run(remove(startCard, startHead, case1), part(29, 0.2, 0.5));
  await run([...appear(...axesAll, closed, stockX, stockY, mixer),
    ...say('Edges on every side', 'the green area is closed', teal)], part(29, 0.55, 1.3));

  await until(S(30));
  await run([indicate(closed, teal, 1.02), ...say('A closed area', 'the limits keep plans inside', teal)], dur(30, 1.0));

  await until(S(31));
  await run(say('Remove two limits', 'imagine it', coral), dur(31, 0.8));

  await until(S(32));
  await run([...remove(stockX, mixer), ...say('x ≤ 4 and x + y ≤ 5', 'both removed', coral)], dur(32, 1.0));

  await until(S(33));
  await run([indicate(stockY, pink, 1.03), ...say('y ≤ 3 stays', 'at most 3 rich trays', pink)], dur(33, 1.0));

  await until(S(34));
  await run([...remove(closed), ...appear(strip, ends), ...say('Endless to the right', 'the area never ends', teal)], dur(34, 1.2));

  // ============================================================
  // 35–39: The new model
  // ============================================================

  const model2 = makeModel('The new model', [
    [['x = standard trays per day', cyan], ['y = rich trays per day', pink]],
    ['Maximize  3x + 2y', amber, 43],
    ['Rich dough:  y ≤ 3', pink, 40],
    ['x ≥ 0     y ≥ 0', ink, 38]
  ]);

  await until(S(35));
  await run([...remove(...axesAll, strip, ends, stockY), ...clearNote()], part(35, 0.25, 0.5));
  await run(appear(model2.frame, model2.title), part(35, 0.4, 0.9));

  for (let k = 0; k < 4; k++) {
    await until(S(36 + k));
    await run(appear(model2.lines[k]), dur(36 + k, 1.0));
  }

  // ============================================================
  // 40–51: Follow one plan along the bottom; the coins climb
  // ============================================================

  const dot = glow(p(0, 0), BLUE, 0.11);
  const path = line(p(0, 0), p(0.05, 0), BLUE, 5.4);
  const move = (x, t) => [
    new M.Transform(dot, glow(p(x, 0), BLUE, 0.11), { runTime: t }),
    new M.Transform(path, line(p(0, 0), p(x, 0), BLUE, 5.4), { runTime: t })
  ];

  await until(S(40));
  await run(remove(model2.frame, model2.title, ...model2.lines), part(40, 0.25, 0.5));
  await run([...appear(...axesAll, strip, ends, stockY), ...say('Follow one plan', 'and watch the profit', amber)], part(40, 0.5, 1.2));

  await until(S(41));
  await run([...appear(dot, path), ...readout3('(0, 0)', 'profit = 0', 'coins', amber)], dur(41, 0.9));

  await until(S(42));
  await run([indicate(G.axes, cyan, 1.0), ...say('y = 0', 'move right along the bottom', cyan)], dur(42, 0.9));

  for (const [i, x, s, f] of [[43, 1, '1 × 3', '= 3 coins'], [44, 2, '2 × 3', '= 6 coins'], [45, 10, '10 × 3', '= 30 coins']]) {
    await until(S(i));
    await play(...move(x, dur(i, x === 10 ? 1.4 : 0.7)), ...readout3('Profit', s, f, amber));
  }

  await until(S(46));
  await run([indicate(dot, BLUE, 1.3), ...say('The counter climbs', 'more x, more coins', amber)], dur(46, 1.0));

  await until(S(47));
  await run(say('Your turn', '20 standard trays, 0 rich', amber), dur(47, 0.9));

  // 48: seven seconds of silence with a countdown ring.
  await until(S(48));
  const qx = P ? 0 : RX, qy = P ? 2.55 : 0.10, qw = P ? 6.6 : 3.78, qh = P ? 2.9 : 4.5;
  const qParts = [panel(qx, qy, qw, qh, amber)];
  let rcx, rcy, rr;
  if (P) {
    qParts.push(
      lab('YOUR TURN', -0.95, qy + 0.95, 36, amber, 4.2, 0.42),
      lab('20 standard trays', -0.95, qy + 0.32, 27, cyan, 4.2, 0.34),
      lab('20 × 3 = ?', -0.95, qy - 0.32, 44, ink, 4.2, 0.55, true),
      lab('Take a pen', -0.95, qy - 0.95, 24, SOFT, 4.2, 0.32)
    );
    rcx = 2.25; rcy = qy; rr = 0.66;
  } else {
    qParts.push(
      lab('YOUR TURN', qx, qy + 1.80, 39, amber, qw - 0.34, 0.50),
      lab('20 standard trays', qx, qy + 1.15, 27, cyan, qw - 0.30, 0.37),
      lab('20 × 3 = ?', qx, qy + 0.50, 44, ink, qw - 0.32, 0.58, true),
      lab('Take a pen', qx, qy - 0.08, 23, SOFT, qw - 0.30, 0.32)
    );
    rcx = qx; rcy = qy - 1.20; rr = 0.62;
  }
  qParts.push(lab('Think', rcx, rcy, 23, SOFT, rr * 1.5, 0.26));
  const quiz = group(...qParts);
  const qDots = [];
  for (let j = 0; j < 14; j++) {
    const th = Math.PI / 2 - j * 2 * Math.PI / 14;
    const d = new M.Dot({ point: pos(rcx + rr * Math.cos(th), rcy + rr * Math.sin(th), 0.03), radius: P ? 0.064 : 0.057, color: amber });
    d.setFill(amber, 0.95);
    qDots.push(d);
  }
  await run([...clearNote(), ...appear(quiz, ...qDots)], Math.min(0.38, span(48) * 0.08));
  {
    const total = span(48), intro = Math.min(0.38, total * 0.08);
    const st = S(48) + intro, step = Math.max(0.05, (total - intro) / qDots.length);
    for (let j = 0; j < qDots.length; j++) {
      await until(st + j * step);
      await run(remove(qDots[j]), Math.min(0.28, step * 0.72));
    }
  }

  await until(S(49));
  await run([...remove(quiz, ...qDots), ...readout3('Check', '20 × 3', '= 60 coins', green)], dur(49, 1.0));

  await until(S(50));
  const head = arrow(p(10.35, 0), p(11.2, 0), BLUE, 5.0, 0.23);
  await play(...move(11.0, dur(50, 0.9)), ...readout3('21 trays', '21 × 3', '= 63 coins, and so on', amber));
  await run(appear(head), part(50, 0.2, 0.5));

  await until(S(51));
  await run(say('Profit keeps growing', 'as long as x grows', amber), dur(51, 0.9));

  // ============================================================
  // 52–64: How the tableau shows it
  // ============================================================

  const tb = makeTab([
    { name: 's₂', color: pink, vals: [0, 1, 3, ''] },
    { name: 'gain', color: amber, vals: ['+3', '+2', '', ''] }
  ], 'Tableau of the new case');

  await until(S(52));
  await run([...remove(...axesAll, strip, ends, stockY, dot, path, head), ...clearNote()], part(52, 0.2, 0.5));
  await run([...appear(...tabParts(tb)), ...say('The tableau', 'only one limit row is left', violet)], part(52, 0.55, 1.3), 0.03);

  await until(S(53));
  const xCol = colBox(tb, 1, cyan);
  await run([...appear(xCol), indicate(tb.cells[1][1], amber, 1.3), ...say('gain +3', 'in the x column', cyan)], dur(53, 1.1));

  await until(S(54));
  await run([indicate(tb.cells[1][1], amber, 1.3), ...say('+3 > 0', 'more x, more profit: x can enter', cyan)], dur(54, 1.0));

  await until(S(55));
  const s2Row = rowBox(tb, 0, pink);
  await run([...appear(s2Row), ...say('One limit row', 'rich dough', pink)], dur(55, 1.0));

  await until(S(56));
  const zero = cellRing(tb, 0, 1, pink);
  await run([...remove(s2Row), ...appear(zero), ...say('0 under x', 'in the rich dough row', pink)], dur(56, 0.9));

  await until(S(57));
  await run([indicate(zero, pink, 1.05), ...say('Standard trays', 'use no rich dough', pink)], dur(57, 0.9));

  await until(S(58));
  await run([indicate(tb.head[4], amber, 1.15), ...say('ratio = slack ÷ entry', 'how far the row lets us move', ink)], dur(58, 0.9));

  await until(S(59));
  await run([...setCell(tb, 0, 4, '—', RED), ...say('never ÷ 0', 'only a positive entry stops x', RED)], dur(59, 0.9));

  await until(S(60));
  await run([indicate(xCol, cyan, 1.02), ...say('Look closely', null, ink)], dur(60, 0.8));

  await until(S(61));
  await run(say('No row stops x', 'every tray adds profit', amber), dur(61, 0.9));

  await until(S(62));
  await run(say('Unbounded', 'the profit has no maximum', coral), dur(62, 0.9));

  await until(S(63));
  await run(readout3('Unbounded', 'no limit stops', 'the profit from growing', coral), dur(63, 0.9));

  await until(S(64));
  await run([indicate(tb.cells[1][1], amber, 1.3), indicate(zero, pink, 1.05),
    ...readout3('In the tableau', 'gain > 0', 'no positive number below it', coral)], dur(64, 1.2), 0.15);

  // ============================================================
  // 65–77: Contrast — endless area, fixed best profit
  // ============================================================

  await until(S(65));
  await run([...remove(...tabParts(tb), xCol, zero), ...clearNote()], part(65, 0.2, 0.5));
  await run([...appear(...axesAll, strip, ends, stockY), ...say('Careful', 'endless area ≠ endless profit', teal)], part(65, 0.55, 1.2));

  await until(S(66));
  await run(say('A contrast case', 'in the same bakery', ink), dur(66, 0.8));

  await until(S(67));
  await run(readout3('New profits', 'standard: 0 coins', 'rich: still 2 coins', amber), dur(67, 0.9));

  await until(S(68));
  await run(say('Maximize 0x + 2y', 'the contrast model', amber), dur(68, 0.9));

  await until(S(69));
  await run([indicate(stockY, pink, 1.03), ...say('y ≤ 3,  x, y ≥ 0', 'the limits stay the same', pink)], dur(69, 0.9));

  await until(S(70));
  await run(say('More x: + 0 coins', 'no profit at all', muted), dur(70, 0.8));

  await until(S(71));
  const top = glow(p(0, 3), amber, 0.11);
  await run([...appear(top), ...say('Best: 3 rich trays', 'y = 3', pink)], dur(71, 0.9));

  await until(S(72));
  await run(readout3('Profit', '3 × 2', '= 6 coins', amber), dur(72, 0.8));

  await until(S(73));
  await play(new M.Transform(top, glow(p(10, 3), amber, 0.11), { runTime: dur(73, 1.6) }),
    ...readout3('Profit', '0 × x + 3 × 2', '= 6 coins, still', amber));

  await until(S(74));
  await run(say('Not unbounded', 'the best profit is 6 coins', green), dur(74, 0.9));

  await until(S(75));
  await run(say('gain of x = 0', 'not positive: moving right helps nothing', muted), dur(75, 0.9));

  await until(S(76));
  await run(readout3('Unbounded needs', 'an improving move', '+ no limit that stops it', coral), dur(76, 0.9));

  await until(S(77));
  await run(readout3('Remember', 'gain > 0, nothing > 0 below', '= unbounded profit', coral), dur(77, 0.9));

  await until(S(78));
  await run([...remove(top), ...say('Next: a tie', 'the limits come back', ink)], dur(78, 0.9));

  await finish(LAST);
}
