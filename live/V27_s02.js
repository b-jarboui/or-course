// STEP 02
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;

  // ---- shared kit (same in every V27 step) ----
  const BLUE = '#60a5fa', GOLD = '#fcd78a', RED = '#f87171', TEAL = '#46e2be', GREY = '#94a3b8', MUTED = '#b4c2db';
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

  const tb = table(P ? { nr: 4, nc: 4, cx: 0, cy: 1.91, cw: 1.4, ch: 1.20, lw: 1.1, hh: 0.7 }
                     : { nr: 4, nc: 4, cx: -3.25, cy: -0.1, cw: 1.25, ch: 1.02, lw: 1.1, hh: 0.62 });
  // short one-line readouts sit above the bars
  RX = P ? 0 : 3.9; RY = P ? -1.30 : 1.45; RW = P ? 7.0 : 4.6;
  const BID = [[4, 1, 3, 2], [2, 0, 5, 4], [3, 2, 2, 3], [6, 6, 6, 6]];
  const NAMES = ['A', 'B', 'C'];
  const cells = [], rowLabs = [], colLabs = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) cells.push(tb.cell(r, c));
  for (let r = 0; r < 3; r++) rowLabs.push(tb.rowLab(r, NAMES[r]));
  for (let c = 0; c < 3; c++) colLabs.push(tb.colLab(c, 'Job ' + (c + 1)));


  const reveal = (...objects) => objects.flat().map(o => enter(o));
  const pulse = (color, ...objects) => objects.flat().map(o => new M.Indicate(o, {
    color, scaleFactor: 1.035, runTime: 0.62
  }));
  const rowNums = (r, n = 3) => Array.from({ length: n }, (_, c) => tb.num[r + ',' + c]);
  const rowPut = (r, vals, color) => vals.map((v, c) => tb.put(r, c, v, color));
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
  const BW = P ? 0.85 : 0.72, HS = P ? 0.14 : 0.17, BASE = P ? -4.18 : -1.75;
  const bx = k => P ? -2.55 + k * 1.7 : 1.95 + k * 1.3;
  const bars = [];
  function bar(k, v) {
    const h = v * HS;
    const b = box(BW, h, bx(k), BASE + h / 2, GOLD, 0.7, GOLD, 0, 0.06);
    const val = label(String(v), bx(k), BASE + h + 0.25, P ? 26 : 25, GOLD, 1.0);
    const name = label('Job ' + (k + 1), bx(k), BASE - 0.24, P ? 19 : 18, MUTED, 1.2);
    const g = new M.VGroup(b, val, name);
    bars.push(g);
    return enter(g, 0.7);
  }
  const floor = line(bx(0) - BW / 2 - 0.2, BASE, bx(3) + BW / 2 + 0.2, BASE, EDGE, 2);
  // plan for each waiting job: [cells used by A, B, C], plan cost, total
  const CASES = [
    { cells: [[0, 3], [1, 1], [2, 2]], wait: 0, sum: '2 + 0 + 2 = 4', tot: 10 },
    { cells: [[0, 3], [1, 0], [2, 2]], wait: 1, sum: '2 + 2 + 2 = 6', tot: 12 },
    { cells: [[0, 3], [1, 1], [2, 0]], wait: 2, sum: '2 + 0 + 3 = 5', tot: 11 },
    { cells: [[0, 1], [1, 0], [2, 2]], wait: 3, sum: '1 + 2 + 2 = 5', tot: 11 },
  ];
  const caseMarks = k => [...CASES[k].cells.map(([r, c]) => [r, c, C.green]), [3, CASES[k].wait, GREY, 0.35]];
  const shop = place(0, 0, P ? 7.05 : 10.5, P ? 7.5 : 4.75, 'REPAIR SHOP', BLUE);
  const technicians = NAMES.map((name, i) => person((i - 1) * (P ? 2.04 : 2.63), P ? 1.1 : 0.37, name, BLUE));
  const job4 = repair(0, P ? -1.77 : -1.19, 4, P ? 1.3 : 0.77);
  const j4 = [0, 1, 2].map(r => tb.cell(r, 3, PANEL, GOLD));
  const j4Head = tb.colLab(3, 'Job 4', GOLD);
  const dCells = [0, 1, 2, 3].map(c => tb.cell(3, c, '#1a2238', GREY, 0.95));
  const dashes = dCells.map((_, c) => dashedCell(3, c));
  const dLab = tb.rowLab(3, 'Dummy', GREY);
  const turn = turnCard(P ? 0 : 3.87, P ? -2.68 : 0.35, P ? 6.84 : 5.2, 3.35, 'A4 + B2 + C3', 'Then add 6 hours');
  const best = box(BW + 0.24, 10 * HS + 0.93, bx(0), BASE + (10 * HS + 0.13) / 2, C.green, 0.06, C.green, 3);

  await until(S(0));
  await play(...reveal(shop, technicians));

  await until(S(1));
  await play(...pulse(BLUE, technicians));

  await until(S(2));
  await play(...reveal(job4));

  await until(S(3));
  await play(...exits([shop, ...technicians, job4]));
  await play(...reveal(cells, rowLabs, colLabs, j4Head, j4), ...BID.slice(0, 3).flatMap((row, r) => [...rowPut(r, row.slice(0, 3)), tb.put(r, 3, row[3], GOLD)]));

  await until(S(4));
  await play(...pulse(BLUE, rowLabs), ...pulse(GOLD, ...colLabs, j4Head));

  await until(S(5));
  await play(...say('3 TECHNICIANS · 4 JOBS', RED));

  await until(S(6));
  await play(...pulse(RED, note));

  await until(S(7));
  await play(...reveal(dLab, dCells, dashes), ...say('ADD A DUMMY WORKER', GREY));

  await until(S(8));
  await play(...pulse(GREY, dLab));

  await until(S(9));
  await play(...pulse(GREY, dashes));

  await until(S(10));
  await play(...say('DEFERRAL COST', GREY));

  await until(S(11));
  await play(...amounts('Waiting costs 6 hours', GREY));

  await until(S(12));
  await play(...rowPut(3, BID[3], GREY));

  await until(S(13));
  await play(...pulse(GREY, dLab, rowNums(3, 4)));

  await until(S(14));
  await play(...say('WHICH JOB SHOULD WAIT?', GOLD), ...unread());

  await until(S(15));
  await play(...setMarks(tb, [[3, 0, GREY]]), ...amounts('Job 1 waits', GREY));

  await until(S(16));
  await play(...setMarks(tb, caseMarks(0)));

  await until(S(17));
  await play(...unread());
  await play(...reveal(turn.parts, turn.dots));

  await until(S(18));
  await countdown(turn, 18);

  await until(S(19));
  await play(...exits(turn.parts), ...pulse(C.green, tb.num['0,3']));

  await until(S(20));
  await play(...pulse(C.green, tb.num['1,1'], tb.num['2,2']));

  await until(S(21));
  await play(...read([['2 + 0 + 2 = 4'], ['4 + 6 = 10 hours', C.green]], C.green));

  await until(S(22));
  await play(...reveal(floor), bar(0, 10));

  await until(S(23));
  await play(...setMarks(tb, caseMarks(1)), ...amounts('Job 2 waits · 6 hours'));

  await until(S(24));
  await play(...amounts('2 + 2 + 2 = 6'));

  await until(S(25));
  await play(...amounts('6 + 6 = 12 hours'), bar(1, 12));

  await until(S(26));
  await play(...setMarks(tb, caseMarks(2)), ...amounts('Job 3 waits'));

  await until(S(27));
  await play(...read([['2 + 0 + 3 = 5'], ['5 + 6 = 11 hours', GOLD]], GOLD), bar(2, 11));

  await until(S(28));
  await play(...setMarks(tb, caseMarks(3)), ...amounts('Job 4 waits · 5 hours'));

  await until(S(29));
  await play(...amounts('5 + 6 = 11 hours'), bar(3, 11));

  await until(S(30));
  await play(...unread(), ...pulse(GOLD, bars));

  await until(S(31));
  await play(...setMarks(tb, caseMarks(0)), ...reveal(best), ...amounts('Job 1 waits · 10 hours', C.green));

  await until(S(32));
  await play(...pulse(RED, j4Head));

  await until(S(33));
  await play(...pulse(RED, bars[3]), ...amounts('11 − 10 = 1 extra hour', RED));

  await until(S(34));
  await play(...pulse(C.green, ...marks.slice(0, 3)));

  await until(S(35));
  await play(...amounts('2 + 0 + 2 = 4 hours', C.green));

  await until(S(36));
  await play(...amounts('4 + 6 = 10 hours', TEAL));

  await until(S(37));
  await play(...pulse(TEAL, best));

  await until(S(38));
  await play(...say('EXTRA JOB → DUMMY WORKER', GREY), ...pulse(GREY, dLab));

  await until(S(39));
  await play(...pulse(GREY, rowNums(3, 4)));

  await until(S(40));
  await play(...pulse(GOLD, cells.slice(0, 3)));

  await finish(40);
}
