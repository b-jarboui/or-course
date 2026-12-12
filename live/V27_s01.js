// STEP 01
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;

  // ---- shared kit (same in every V27 step) ----
  const BLUE = '#60a5fa', GOLD = '#fcd78a', RED = '#f87171', GREY = '#94a3b8';
  const PANEL = '#111a30', EDGE = '#415173';
  const pt = (x, y) => [x, y, 0];
  const live = new Set();
  const enter = (o, rt = 0.6) => { live.add(o); return new M.FadeIn(o, { runTime: rt }); };
  const exits = (objs, rt = 0.45) => objs.filter(o => o && live.has(o)).map(o => { live.delete(o); return new M.FadeOut(o, { runTime: rt }); });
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
  function dashed(x1, y1, x2, y2, color, sw = 2.5) {
    return new M.DashedLine({ start: pt(x1, y1), end: pt(x2, y2), color, strokeWidth: sw });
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

  const tb = table(P ? { nr: 4, nc: 4, cx: 0, cy: 1.96, cw: 1.4, ch: 1.23, lw: 1.0, hh: 0.7 }
                     : { nr: 4, nc: 4, cx: -2.3, cy: -0.1, cw: 1.25, ch: 1.02, lw: 0.95, hh: 0.62 });
  const BID = [[4, 1, 3], [2, 0, 5], [3, 2, 2], [1, 3, 3]];
  const NAMES = ['A', 'B', 'C', 'D'];
  const cells = [], rowLabs = [], colLabs = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) cells.push(tb.cell(r, c));
  for (let r = 0; r < 3; r++) rowLabs.push(tb.rowLab(r, NAMES[r]));
  for (let c = 0; c < 3; c++) colLabs.push(tb.colLab(c, 'Job ' + (c + 1)));


  const reveal = (...objects) => objects.flat().map(o => enter(o));
  const pulse = (color, ...objects) => objects.flat().map(o => new M.Indicate(o, {
    color, scaleFactor: 1.035, runTime: 0.62
  }));
  const colNums = (c, n = 3) => Array.from({ length: n }, (_, r) => tb.num[r + ',' + c]);
  const rowPut = (r, vals, color) => vals.map((v, c) => tb.put(r, c, v, color));
  const rowSet = (r, vals, color) => vals.flatMap((v, c) => tb.set(r, c, v, color));
  const colSet = (c, vals, color) => vals.flatMap((v, r) => tb.set(r, c, v, color));
  const amounts = (text, color = GOLD) => read([[text, color]], color);
  function circle(r, x, y, color, opacity = 1) {
    const dot = new M.Circle({ radius: r, color, strokeWidth: 1.7 });
    dot.setFill(color, opacity);
    return dot.moveTo(pt(x, y));
  }
  function person(x, y, initial, color, s = 1) {
    return new M.VGroup(
      circle(0.24 * s, x, y + 0.55 * s, color, 0.88),
      box(0.82 * s, 0.83 * s, x, y - 0.11 * s, color, 0.2, color, 2, 0.15),
      label(initial, x, y - 0.04 * s, 26 * s, color, 0.64 * s)
    );
  }
  function repair(x, y, id, s = 1) {
    // Toolbox with a handle and a hanging job ticket.
    return new M.VGroup(
      box(0.38 * s, 0.25 * s, x, y + 0.29 * s, C.card, 0, GOLD, 2, 0.06),
      box(1.02 * s, 0.57 * s, x, y, PANEL, 1, GOLD, 2, 0.09),
      line(x - 0.46 * s, y + 0.08 * s, x + 0.46 * s, y + 0.08 * s, GOLD, 1.3),
      box(0.18 * s, 0.15 * s, x, y + 0.07 * s, GOLD, 1, GOLD, 0, 0.03),
      label('JOB ' + id, x, y - 0.54 * s, 21 * s, GOLD, 1.2 * s)
    );
  }
  function place(x, y, w, h, title, accent) {
    return new M.VGroup(
      box(w, h, x, y, PANEL, 0.96, EDGE, 2, 0.2),
      box(w - 0.24, 0.65, x, y + h / 2 - 0.44, accent, 0.13, accent, 1.1),
      label(title, x, y + h / 2 - 0.43, 28, accent, w - 0.55, false)
    );
  }
  function dashedCell(r, c, color = GREY) {
    const x = tb.xs[c], y = tb.ys[r], w = tb.cw / 2 - 0.055, h = tb.ch / 2 - 0.055;
    return new M.VGroup(
      dashed(x - w, y - h, x + w, y - h, color),
      dashed(x + w, y - h, x + w, y + h, color),
      dashed(x + w, y + h, x - w, y + h, color),
      dashed(x - w, y + h, x - w, y - h, color)
    );
  }
  const top = tb.ys[0] + tb.ch / 2 - 0.05, bot = tb.ys[2] - tb.ch / 2 + 0.05;
  const left = tb.xs[0] - tb.cw / 2 + 0.05, right = tb.xs[2] + tb.cw / 2 - 0.05;
  const vLine = line(tb.xs[1], top, tb.xs[1], bot, BLUE, 9, 0.55);
  const hLine = line(left, tb.ys[2], right, tb.ys[2], BLUE, 9, 0.55);
  const shop = place(0, 0, P ? 7.04 : 10.55, P ? 8.44 : 4.78, 'REPAIR SHOP', BLUE);
  const shopX = k => (k - 1) * (P ? 2.08 : 2.75);
  const technicians = NAMES.slice(0, 3).map((name, k) => person(shopX(k), P ? 1.56 : 0.69, name, BLUE, P ? 1.35 : 0.83));
  const bench = box(P ? 6.2 : 8.65, 0.22, 0, P ? -2.02 : -1.40, '#96634d', 1);
  const jobs = [1, 2, 3].map((j, k) => repair(shopX(k), P ? -1.58 : -1.05, j, P ? 1.23 : 0.73));
  const arrivals = person(RX, RY + 0.25, 'D', C.violet, 1.16);
  const dRow = [0, 1, 2].map(c => tb.cell(3, c));
  const dLab = tb.rowLab(3, 'D', C.violet);
  const dCells = [0, 1, 2, 3].map(r => tb.cell(r, 3, '#1a2238', GREY));
  const outlines = dCells.map((_, r) => dashedCell(r, 3));
  const dHead = tb.colLab(3, 'Dummy', GREY);
  const before = [[0, 1, GOLD], [1, 0, GOLD], [2, 2, GOLD]];
  const after = [[3, 0, C.green], [1, 1, C.green], [2, 2, C.green], [0, 3, GREY, 0.3]];
  const firstRows = [[3, 0, 2], [2, 0, 5], [1, 0, 0]];
  const firstAdjusted = [[1, 0, 1], [0, 0, 4], [0, 1, 0]];

  await until(S(0));
  await play(...say('ASSIGNMENT PROBLEMS · PART 2', BLUE));

  await until(S(1));
  await play(...pulse(BLUE, note));

  await until(S(2));
  await play(...reveal(shop));

  await until(S(3));
  await play(...reveal(technicians));

  await until(S(4));
  await play(...reveal(bench, jobs));

  await until(S(5));
  await play(...exits([shop, bench, ...technicians, ...jobs]));
  await play(...reveal(cells, rowLabs, colLabs), ...say('ROWS = TECHNICIANS   ·   COLUMNS = JOBS', GOLD));

  await until(S(6));
  await play(...pulse(GOLD, cells[0]), ...say('EACH BID IS IN HOURS', GOLD));

  await until(S(7));
  await play(...rowPut(0, BID[0]));

  await until(S(8));
  await play(...rowPut(1, BID[1]));

  await until(S(9));
  await play(...pulse(GOLD, tb.num['1,1']));

  await until(S(10));
  await play(...rowPut(2, BID[2]));

  await until(S(11));
  await play(...pulse(BLUE, rowLabs), ...pulse(GOLD, colLabs), ...say('ONE JOB PER TECHNICIAN · ONE TECHNICIAN PER JOB', GOLD));

  await until(S(12));
  await play(...say('MINIMIZE TOTAL HOURS', C.green));

  await until(S(13));
  await play(...pulse(C.green, note));

  await until(S(14));
  await play(...firstRows.flatMap((vals, r) => rowSet(r, vals)), ...say('SUBTRACT EACH ROW MINIMUM', BLUE));

  await until(S(15));
  await play(...colSet(0, [2, 1, 0], GOLD), ...say('SUBTRACT EACH COLUMN MINIMUM', GOLD));

  await until(S(16));
  await play(...pulse(BLUE, rowLabs));

  await until(S(17));
  await play(...pulse(C.green, tb.num['0,1'], tb.num['1,1'], tb.num['2,2']));

  await until(S(18));
  await play(...reveal(vLine, hLine), ...say('COVER THE ZEROS, THEN ADJUST', BLUE));
  await play(...firstAdjusted.flatMap((vals, r) => rowSet(r, vals)), ...exits([vLine, hLine]));

  await until(S(19));
  await play(...BID.slice(0, 3).flatMap((vals, r) => rowSet(r, vals)), ...setMarks(tb, before));

  await until(S(20));
  await play(...pulse(GOLD, ...marks));

  await until(S(21));
  await play(...amounts('1 + 2 + 2 = 5 hours', C.green));

  await until(S(22));
  await play(...pulse(C.green, readout));

  await until(S(23));
  await play(...pulse(BLUE, rowLabs));

  await until(S(24));
  await play(...pulse(GOLD, colLabs));

  await until(S(25));
  await play(...unread(), ...setMarks(tb, []), ...reveal(arrivals), ...say('NEW TECHNICIAN D', C.violet));

  await until(S(26));
  await play(...exits([arrivals]), ...reveal(dRow, dLab), ...rowPut(3, BID[3], C.violet));

  await until(S(27));
  await play(...pulse(BLUE, ...rowLabs, dLab), ...pulse(GOLD, colLabs));

  await until(S(28));
  await play(...say('4 TECHNICIANS · 3 JOBS', RED));

  await until(S(29));
  await play(...pulse(RED, note));

  await until(S(30));
  await play(...reveal(dCells, dHead, outlines), ...say('DUMMY JOB 4', GREY));

  await until(S(31));
  await play(...pulse(GREY, dHead));

  await until(S(32));
  await play(...colSet(3, [0, 0, 0, 0], GREY));

  await until(S(33));
  await play(...pulse(GREY, outlines));

  await until(S(34));
  await play(...amounts('Dummy job = idle', GREY));

  await until(S(35));
  await play(...say('ROW REDUCTION', BLUE));

  await until(S(36));
  await play(...pulse(GREY, colNums(3, 4)));

  await until(S(37));
  await play(...pulse(BLUE, ...rowLabs, dLab));

  await until(S(38));
  await play(...pulse(GOLD, colNums(0, 4)), ...amounts('Column 1 minimum = 1'));

  await until(S(39));
  await play(...colSet(0, [3, 1, 2, 0], GOLD));

  await until(S(40));
  await play(...pulse(GOLD, tb.num['1,1']));

  await until(S(41));
  await play(...colSet(2, [1, 3, 0, 1], GOLD), ...amounts('Column 3: subtract 2'));

  await until(S(42));
  await play(...pulse(GOLD, tb.num['2,2']));

  await until(S(43));
  await play(...setMarks(tb, after), ...unread());

  await until(S(44));
  await play(...pulse(C.green, marks));

  await until(S(45));
  await play(...read([['D: job 1   B: job 2'], ['C: job 3   A: idle', GREY]], C.green));

  await until(S(46));
  await play(...colSet(0, BID.map(row => row[0])), ...colSet(2, BID.map(row => row[2])), ...say('READ THE ORIGINAL HOURS', GOLD));

  await until(S(47));
  await play(...amounts('1 + 0 + 2 = 3 hours', C.green));

  await until(S(48));
  await play(...read([['5 → 3 hours', C.green], ['A stays idle', GREY]], C.green));

  await until(S(49));
  await play(...pulse(GREY, outlines), ...say('EXTRA WORKER → DUMMY JOB, COST 0', GREY));

  await until(S(50));
  await play(...pulse(GOLD, colLabs));

  await finish(50);
}
