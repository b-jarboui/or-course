// STEP 06
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;

  // ---- shared kit (same in every V27 step) ----
  const BLUE = '#60a5fa', GOLD = '#fcd78a', MUTED = '#b4c2db';
  const PANEL = '#111a30', EDGE = '#415173';
  const pt = (x, y) => [x, y, 0];
  const live = new Set();
  const enter = (o, rt = 0.6) => { live.add(o); return new M.FadeIn(o, { runTime: rt }); };
  const exits = (objs, rt = 0.45) => objs.filter(o => o && live.has(o)).map(o => { live.delete(o); return new M.FadeOut(o, { runTime: rt }); });
  const lag = (anims, rt = 1.2, lagRatio = 0.15) => new M.LaggedStart(anims, { lagRatio, runTime: rt });
  function label(v, x, y, size, color, maxW = 8, mono = true) {
    const t = T(v, size, color, mono, true);
    if (t.getWidth() > maxW) t.scale(maxW / t.getWidth());
    return t.moveTo(pt(x, y));
  }
  function box(w, h, x, y, fill, op, stroke = fill, sw = 0, r = 0.1) {
    const s = new M.RoundedRectangle({ width: w, height: h, cornerRadius: r, color: stroke, strokeWidth: sw });
    s.setFill(fill, op);
    return s.moveTo(pt(x, y));
  }
  function line(x1, y1, x2, y2, color, sw = 3, op = 1) {
    const s = new M.Line({ start: pt(x1, y1), end: pt(x2, y2), color, strokeWidth: sw });
    s.setStrokeOpacity(op);
    return s;
  }
  function table({ nr, nc, cx, cy, cw, ch, lw, hh }) {
    const W = lw + nc * cw, H = hh + nr * ch;
    const xs = Array.from({ length: nc }, (_, c) => cx - W / 2 + lw + (c + 0.5) * cw);
    const ys = Array.from({ length: nr }, (_, r) => cy + H / 2 - hh - (r + 0.5) * ch);
    const tb = { xs, ys, cw, ch, hh, num: {}, rowX: cx - W / 2 + lw / 2, colY: cy + H / 2 - hh / 2, size: P ? 34 : 32 };
    tb.cell = (r, c, fill = PANEL, stroke = EDGE, op = 0.95) => box(cw - 0.1, ch - 0.1, xs[c], ys[r], fill, op, stroke, 1.6, 0.12);
    tb.n = (r, c, v, color = C.ink) => label(String(v), xs[c], ys[r], tb.size, color, cw - 0.3);
    tb.rowLab = (r, s, color = BLUE) => label(s, tb.rowX, ys[r], P ? 32 : 30, color, lw - 0.12);
    tb.colLab = (c, s, color = GOLD) => label(s, xs[c], tb.colY, P ? 25 : 23, color, cw - 0.12);
    tb.mark = (r, c, color, op = 0.2) => box(cw - 0.1, ch - 0.1, xs[c], ys[r], color, op, color, 4, 0.12);
    tb.put = (r, c, v, color) => { const t = tb.n(r, c, v, color); tb.num[r + ',' + c] = t; return enter(t, 0.5); };
    tb.set = (r, c, v, color = C.ink) => { const old = tb.num[r + ',' + c]; const t = tb.n(r, c, v, color); tb.num[r + ',' + c] = t; return [...exits([old], 0.35), enter(t, 0.55)]; };
    return tb;
  }
  const FOOT = P ? -4.78 : -2.64;
  let note = null;
  function say(v, color = C.ink) {
    const a = exits([note], 0.3);
    note = pill(v, color, P ? 22 : 21);
    if (note.getWidth() > FW - 0.8) note.scale((FW - 0.8) / note.getWidth());
    note.moveTo(pt(0, FOOT));
    a.push(enter(note, 0.5));
    return a;
  }
  let RX = P ? 0 : 4.45, RY = P ? -2.55 : -0.1, RW = P ? 7.0 : 3.9;
  let readout = null;
  function read(lines, color = C.ink) {
    const size = P ? 30 : 27, lh = P ? 0.6 : 0.56, h = lines.length * lh + 0.5;
    const card = box(RW, h, RX, RY, PANEL, 0.95, color, 2, 0.16);
    const ts = lines.map(([s, c], i) => label(s, RX, RY + h / 2 - 0.25 - lh / 2 - i * lh, size, c || C.ink, RW - 0.4));
    const g = new M.VGroup(card, ...ts);
    const a = exits([readout], 0.3);
    readout = g;
    a.push(enter(g, 0.5));
    return a;
  }
  const unread = () => { const a = exits([readout], 0.35); readout = null; return a; };
  let marks = [];
  function setMarks(tb, list) {
    const a = exits(marks, 0.35);
    marks = list.map(([r, c, color, op]) => tb.mark(r, c, color, op));
    return [...a, ...marks.map(m => enter(m, 0.55))];
  }
  async function finish(last) {
    const fade = Math.min(0.55, (E(last) - S(last)) * 0.2);
    await until(E(last) - fade);
    await play(...exits([...live], fade));
  }

  RY = P ? -2.55 : -0.05;
  const tb = table(P ? { nr: 3, nc: 3, cx: 0, cy: 1.87, cw: 1.6, ch: 1.45, lw: 1.1, hh: 0.72 }
                     : { nr: 3, nc: 3, cx: -2.5, cy: -0.05, cw: 1.45, ch: 1.28, lw: 1.0, hh: 0.66 });
  const BID = [[3, 1, 3], [2, 0, 5], [3, 2, 2]];
  const cells = [], heads = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) cells.push(tb.cell(r, c));
  ['A', 'B', 'C'].forEach((s, r) => heads.push(tb.rowLab(r, s)));
  for (let c = 0; c < 3; c++) heads.push(tb.colLab(c, 'Job ' + (c + 1)));


  const reveal = (...objects) => objects.flat().map(o => enter(o));
  const pulse = (color, ...objects) => objects.flat().map(o => new M.Indicate(o, {
    color, scaleFactor: 1.035, runTime: 0.62
  }));
  const rowNums = (r, n = 3) => Array.from({ length: n }, (_, c) => tb.num[r + ',' + c]);
  const colNums = (c, n = 3) => Array.from({ length: n }, (_, r) => tb.num[r + ',' + c]);
  const rowPut = (r, vals, color) => vals.map((v, c) => tb.put(r, c, v, color));
  const rowSet = (r, vals, color) => vals.flatMap((v, c) => tb.set(r, c, v, color));
  const colSet = (c, vals, color) => vals.flatMap((v, r) => tb.set(r, c, v, color));
  const rowFocus = (r, color = GOLD) => pulse(color, rowNums(r));
  const colFocus = (c, color = GOLD) => pulse(color, colNums(c));
  const amounts = (text, color = GOLD) => read([[text, color]], color);
  // Countdown card adapted from V1, step 03.
  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: C.amber, strokeWidth: 2.2 });
    bg.setFill(C.card, 0.96);
    bg.moveTo([cx, cy, 0]);
    const head = T('YOUR TURN', 30, C.amber);
    head.moveTo([cx, cy + h / 2 - 0.42, 0]);
    const a = label(line1, cx, cy + 0.38, 44, C.ink, w - 0.5);
    const b = label(line2, cx, cy - 0.34, 44, C.ink, w - 0.5);
    const r = 0.30, ry = cy - h / 2 + 0.55;
    const track = new M.Circle({ radius: r, color: C.grid, strokeWidth: 1.5 });
    track.moveTo([cx, ry, 0]);
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.055, color: C.amber, strokeWidth: 0 });
      d.setFill(C.amber, 1);
      d.moveTo([cx + r * Math.cos(ang), ry + r * Math.sin(ang), 0]);
      return d;
    });
    return { parts: [bg, head, a, b, track], dots };
  }

  async function countdown(card, i) {
    await play(lag(exits(card.dots), E(i) - S(i), 1));
  }
  const top = tb.ys[0] + tb.ch / 2 - 0.05, bot = tb.ys[2] - tb.ch / 2 + 0.05;
  const left = tb.xs[0] - tb.cw / 2 + 0.05, right = tb.xs[2] + tb.cw / 2 - 0.05;
  const vLine = line(tb.xs[1], top, tb.xs[1], bot, BLUE, 9, 0.55);
  const hLine = line(left, tb.ys[2], right, tb.ys[2], BLUE, 9, 0.55);
  const HS = P ? 0.42 : 0.48, BW = P ? 0.55 : 0.42, BASE = P ? -3.55 : -1.15;
  const gx = g => P ? (g ? 1.9 : -1.9) : (g ? 5.48 : 2.95);
  const plans = [[3, 0, 2], [1, 2, 2]];
  const groups = plans.map((hrs, g) => {
    const col = g ? C.pink : C.cyan, parts = [];
    hrs.forEach((h, k) => {
      const x = gx(g) + (k - 1) * (BW + 0.2);
      if (h > 0) parts.push(box(BW, h * HS, x, BASE + h * HS / 2, col, 0.75, col, 0, 0.05));
      parts.push(label(String(h), x, BASE + h * HS + 0.24, P ? 24 : 23, col, 0.6));
      parts.push(label('ABC'[k], x, BASE - 0.24, P ? 20 : 19, MUTED, 0.5));
    });
    parts.push(line(gx(g) - 1.5 * BW - 0.3, BASE, gx(g) + 1.5 * BW + 0.3, BASE, EDGE, 2));
    parts.push(label('plan ' + (g + 1), gx(g), BASE - 0.62, P ? 22 : 21, col, 1.6));
    return new M.VGroup(...parts);
  });
  const turn = turnCard(P ? 0 : RX, P ? -2.72 : 0.12, P ? 6.84 : 4.65, 3.35, 'A2 + B1 + C3', 'Use the real hours');
  const square = box(2 * tb.cw - 0.02, 2 * tb.ch - 0.02, (tb.xs[0] + tb.xs[1]) / 2, (tb.ys[0] + tb.ys[1]) / 2, C.green, 0.12, C.green, 5, 0.16);
  const fair = box(3 * BW + 0.95, 3 * HS + 1.22, gx(1), BASE + (3 * HS) / 2 - 0.27, C.green, 0.06, C.green, 3, 0.14);
  const p1 = [[0, 0, C.cyan], [1, 1, C.cyan], [2, 2, C.cyan]];
  const p2 = [[0, 1, C.pink], [1, 0, C.pink], [2, 2, C.pink]];

  await until(S(0));
  await play(...reveal(cells, heads), ...rowPut(0, [4, 1, 3]), ...rowPut(1, BID[1]), ...rowPut(2, BID[2]), ...say('ALL PAIRS ALLOWED', C.green));

  await until(S(1));
  await play(...tb.set(0, 0, 3, GOLD), ...amounts('A1: 4 → 3 hours'));

  await until(S(2));
  await play(...pulse(GOLD, tb.num['0,0']));

  await until(S(3));
  await play(...pulse(GOLD, rowNums(0), rowNums(1), rowNums(2)));

  await until(S(4));
  await play(...say('ROW REDUCTION', BLUE));

  await until(S(5));
  await play(...rowSet(0, [2, 0, 2]), ...amounts('Row A: subtract 1', BLUE));

  await until(S(6));
  await play(...rowFocus(1, BLUE), ...amounts('Row B: subtract 0', BLUE));

  await until(S(7));
  await play(...rowSet(2, [1, 0, 0]), ...amounts('Row C: subtract 2', BLUE));

  await until(S(8));
  await play(...colFocus(0), ...amounts('Column 1 minimum = 1'));

  await until(S(9));
  await play(...colSet(0, [1, 1, 0], GOLD));

  await until(S(10));
  await play(...pulse(GOLD, colNums(1), colNums(2)));

  await until(S(11));
  await play(...setMarks(tb, [[0, 1, GOLD], [1, 1, GOLD]]), ...say('A AND B SHARE THE SAME ZERO COLUMN', GOLD));

  await until(S(12));
  await play(...setMarks(tb, []), ...reveal(vLine, hLine), ...amounts('2 cover lines', BLUE));

  await until(S(13));
  await play(...setMarks(tb, [[0, 0, GOLD], [1, 0, GOLD]]), ...amounts('Smallest uncovered value = 1'));

  await until(S(14));
  await play(...setMarks(tb, []), ...tb.set(0, 0, 0, GOLD), ...tb.set(0, 2, 1, GOLD), ...tb.set(1, 0, 0, GOLD), ...tb.set(1, 2, 4, GOLD), ...tb.set(2, 1, 1, GOLD), ...read([['Uncovered: subtract 1'], ['Crossing: add 1']], GOLD));

  await until(S(15));
  await play(...exits([vLine, hLine]), ...reveal(square), ...say('A SQUARE OF ZEROS', C.green));

  await until(S(16));
  await play(...setMarks(tb, [[2, 2, C.green]]), ...amounts('C must take job 3', C.green));

  await until(S(17));
  await play(...pulse(C.green, square));

  await until(S(18));
  await play(...exits([square]), ...BID.flatMap((row, r) => rowSet(r, row)), ...setMarks(tb, p1), ...amounts('3 + 0 + 2 = 5 hours', C.cyan));

  await until(S(19));
  await play(...unread(), ...setMarks(tb, p2));
  await play(...reveal(turn.parts, turn.dots));

  await until(S(20));
  await countdown(turn, 20);

  await until(S(21));
  await play(...exits(turn.parts), ...pulse(C.pink, tb.num['0,1'], tb.num['1,0']), ...amounts('1 + 2 + …', C.pink));

  await until(S(22));
  await play(...pulse(C.pink, tb.num['2,2']), ...amounts('1 + 2 + 2 = 5 hours', C.pink));

  await until(S(23));
  await play(...read([['Plan 1: 5 hours', C.cyan], ['Plan 2: 5 hours', C.pink]], C.green));

  await until(S(24));
  await play(...say('BOTH PLANS ARE OPTIMAL', C.green));

  await until(S(25));
  await play(...pulse(C.green, readout), ...say('TIE', GOLD));

  await until(S(26));
  await play(...amounts('Earlier tie: 6 hours each'));

  await until(S(27));
  await play(...read([['Plan 1: 5 hours', C.cyan], ['Plan 2: 5 hours', C.pink]], C.green));

  await until(S(28));
  await play(...setMarks(tb, []), ...unread(), ...say('SECOND RULE: SHARE WORK FAIRLY', C.green));

  await until(S(29));
  await play(...reveal(groups[0]));

  await until(S(30));
  await play(...reveal(groups[1]));

  await until(S(31));
  await play(...pulse(C.pink, groups[1]));

  await until(S(32));
  await play(...reveal(fair), ...setMarks(tb, p2));

  await until(S(33));
  await play(...pulse(C.cyan, groups[0]));

  await until(S(34));
  await play(...exits([...groups, fair]), ...setMarks(tb, []));
  await play(...rowSet(0, [0, 0, 1]), ...rowSet(1, [0, 0, 4]), ...rowSet(2, [0, 1, 0]), ...reveal(square), ...say('CHECK BOTH MATCHINGS IN THE ZERO SQUARE', C.green));

  await until(S(35));
  await play(...pulse(C.green, square), ...say('A SECOND RULE CAN BREAK A TIE', C.green));

  await until(S(36));
  await play(...pulse(GOLD, heads.slice(3)));

  await finish(36);
}
