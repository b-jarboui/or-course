// STEP 07
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;

  // ---- shared kit (same in every V27 step) ----
  const BLUE = '#60a5fa', GOLD = '#fcd78a', RED = '#f87171', TEAL = '#46e2be', GREY = '#94a3b8', MUTED = '#b4c2db';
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

  const tb = table(P ? { nr: 4, nc: 4, cx: 0.45, cy: 1.88, cw: 1.35, ch: 1.22, lw: 1.1, hh: 0.72 }
                     : { nr: 4, nc: 4, cx: 0.6, cy: -0.1, cw: 1.3, ch: 0.99, lw: 1.1, hh: 0.62 });
  const BID = [[4, 1, 3], [2, 0, 5], [3, 2, 2]];
  const cells = [], heads = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) cells.push(tb.cell(r, c));
  ['A', 'B', 'C'].forEach((s, r) => heads.push(tb.rowLab(r, s)));
  for (let c = 0; c < 3; c++) heads.push(tb.colLab(c, 'Job ' + (c + 1)));
  function padlock(x, y) {
    const body = box(0.26, 0.2, x, y - 0.06, RED, 1, RED, 0, 0.04);
    return new M.VGroup(body, line(x - 0.075, y + 0.04, x - 0.075, y + 0.14, RED, 3),
      line(x + 0.075, y + 0.04, x + 0.075, y + 0.14, RED, 3), line(x - 0.075, y + 0.14, x + 0.075, y + 0.14, RED, 3));
  }
  const all9 = (vals, color) => [0, 1, 2].flatMap(r => [0, 1, 2].flatMap(c => tb.set(r, c, vals[r][c], color)));


  const reveal = (...objects) => objects.flat().map(o => enter(o));
  const pulse = (color, ...objects) => objects.flat().map(o => new M.Indicate(o, {
    color, scaleFactor: 1.035, runTime: 0.62
  }));
  const rowPut = (r, vals, color) => vals.map((v, c) => tb.put(r, c, v, color));
  const rowSet = (r, vals, color) => vals.flatMap((v, c) => tb.set(r, c, v, color));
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
  function place(x, y, w, h, title, accent) {
    return new M.VGroup(
      box(w, h, x, y, PANEL, 0.96, EDGE, 2, 0.2),
      box(w - 0.24, 0.65, x, y + h / 2 - 0.44, accent, 0.13, accent, 1.1),
      label(title, x, y + h / 2 - 0.43, 28, accent, w - 0.55, false)
    );
  }
  function pictureTag(s, x, y, w, color) {
    return new M.VGroup(
      box(w, 0.62, x, y, C.card, 0.97, color, 1.45),
      label(s, x, y + 0.02, 23, color, w - 0.28)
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
  const nb = table(P ? { nr: 2, nc: 2, cx: 0, cy: 1.9, cw: 2.2, ch: 1.8, lw: 1.6, hh: 0.8 }
                     : { nr: 2, nc: 2, cx: -2.5, cy: -0.05, cw: 1.9, ch: 1.7, lw: 1.5, hh: 0.75 });
  const nCells = [], nHeads = [];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) nCells.push(nb.cell(r, c));
  ['Nurse X', 'Nurse Y'].forEach((s, r) => nHeads.push(nb.rowLab(r, s, r ? C.pink : C.cyan)));
  ['Shift 1', 'Shift 2'].forEach((s, c) => nHeads.push(nb.colLab(c, s, GOLD)));
  const NP = [[5, 3], [4, 1]];
  const nurseRow = (r, scores, color) => scores.flatMap((v, c) => nb.set(r, c, v, color));
  const ward = place(0, 0, P ? 7.1 : 10.7, P ? 8.45 : 4.65, 'HOSPITAL WARD', TEAL);
  const nurseX = P ? 1.63 : 2.56;
  const staff = ['X', 'Y'].map((v, i) => person(i ? nurseX : -nurseX, P ? 1.58 : 0.8, v, i ? C.pink : C.cyan, P ? 1.29 : 0.68));
  function bed(x, y, shift) {
    return new M.VGroup(
      box(1.45, 0.4, x, y, '#1c4760', 1, TEAL, 1.8),
      box(0.35, 0.24, x - 0.45, y + 0.03, C.ink, 0.85),
      line(x - 0.74, y + 0.35, x - 0.74, y - 0.34, TEAL, 3),
      line(x + 0.73, y + 0.09, x + 0.73, y - 0.34, TEAL, 3),
      label('SHIFT ' + shift, x, y - 0.59, 21, GOLD, 1.6)
    );
  }
  const beds = [bed(-nurseX, P ? -0.73 : -0.46, 1), bed(nurseX, P ? -0.73 : -0.46, 2)];
  const scoreTag = pictureTag('FIT SCORE · 0–5 POINTS', 0, P ? -2.85 : -1.68, 4.1, C.green);
  const school = place(0, 0, P ? 7.1 : 10.7, P ? 8.45 : 4.65, 'EVENING SCHOOL', BLUE);
  const classX = P ? 1.77 : 2.82, classY = P ? -1.48 : -0.67;
  const teacherY = P ? 1.62 : 0.63;
  function chalkboard(x, n) {
    return new M.VGroup(
      box(2.18, 0.92, x, classY, '#174b42', 1, TEAL, 2),
      line(x - 0.87, classY - 0.30, x + 0.87, classY - 0.30, GOLD, 1.8),
      label('CLASS ' + n, x, classY + 0.035, 24, C.ink, 1.85)
    );
  }
  const classrooms = [chalkboard(-classX, 1), chalkboard(classX, 2)];
  const teacher = person(0, teacherY, 'T', BLUE, P ? 1.22 : 0.76);
  const links = [-1, 1].map(side => line(side * 0.39, teacherY - 0.42, side * (classX - 0.24), classY + 0.51, GOLD, 3));
  const constraint = pictureTag('2 classes · 1 eligible teacher', 0, P ? -3.09 : -1.69, 5.12, RED);
  const nurseScene = [...nCells, ...nHeads];
  const newWorker = [tb.rowLab(3, 'D', C.violet), ...[0, 1, 2].map(c => tb.cell(3, c)), ...[1, 3, 3].map((v, c) => tb.n(3, c, v, C.violet))];
  const dummyJob = [tb.colLab(3, 'Dummy', GREY), ...[0, 1, 2, 3].flatMap(r => [tb.cell(r, 3, '#1a2238', GREY), dashedCell(r, 3), tb.n(r, 3, 0, GREY)])];
  const extraJob = [tb.colLab(3, 'Job 4'), ...[2, 4, 3].flatMap((v, r) => [tb.cell(r, 3), tb.n(r, 3, v, GOLD)])];
  const dummyWorker = [tb.rowLab(3, 'Dummy', GREY), ...[0, 1, 2, 3].flatMap(c => [tb.cell(3, c, '#1a2238', GREY), dashedCell(3, c), tb.n(3, c, 6, GREY)])];
  const forbidden = [[0, 0], [0, 1], [2, 0], [2, 1]];
  const lockAt = (r, c) => padlock(tb.xs[c] + tb.cw / 2 - 0.26, tb.ys[r] + tb.ch / 2 - 0.26);
  const mask = [tb.mark(1, 0, RED, 0.3), lockAt(1, 0)];
  const masks = forbidden.flatMap(([r, c]) => [tb.mark(r, c, RED, 0.3), lockAt(r, c)]);
  const blocked = BID.map((row, r) => row.map((v, c) => forbidden.some(([a, b]) => a === r && b === c) ? 100 : v));
  const tie = box(2 * tb.cw - 0.02, 2 * tb.ch - 0.02, (tb.xs[0] + tb.xs[1]) / 2, (tb.ys[0] + tb.ys[1]) / 2, C.green, 0.12, C.green, 4, 0.14);

  await until(S(0));
  await play(...reveal(ward));

  await until(S(1));
  await play(...reveal(staff));

  await until(S(2));
  await play(...reveal(beds));

  await until(S(3));
  await play(...reveal(scoreTag));

  await until(S(4));
  await play(...exits([ward, ...staff, ...beds, scoreTag]));
  await play(...reveal(nurseScene), ...nurseRow(0, NP[0], C.green), ...say('SERVICE FIT · POINTS', C.green));

  await until(S(5));
  await play(...nurseRow(1, NP[1], C.green));

  await until(S(6));
  await play(...say('MAXIMIZE TOTAL POINTS', C.green), ...pulse(GOLD, nHeads.slice(2)));

  await until(S(7));
  await play(...setMarks(nb, [[0, 0, C.amber]]));

  await until(S(8));
  await play(...setMarks(nb, [[0, 0, C.amber], [1, 1, C.amber]]), ...amounts('5 + 1 = 6 points', C.amber));

  await until(S(9));
  await play(...setMarks(nb, []), ...amounts('Cost = 5 − s', TEAL));

  await until(S(10));
  await play(...nurseRow(0, [0, 2], TEAL));

  await until(S(11));
  await play(...nurseRow(1, [1, 4], TEAL));

  await until(S(12));
  await play(...setMarks(nb, [[0, 0, GOLD], [1, 1, GOLD]]), ...amounts('0 + 4 = 4 cost'));

  await until(S(13));
  await play(...setMarks(nb, [[0, 1, C.green], [1, 0, C.green]]), ...amounts('2 + 1 = 3 cost', TEAL));

  await until(S(14));
  await play(...pulse(C.green, marks), ...say('X TAKES SHIFT 2 · Y TAKES SHIFT 1', C.green));

  await until(S(15));
  await play(...nurseRow(0, NP[0], C.green), ...nurseRow(1, NP[1], C.green), ...amounts('3 + 4 = 7 points', C.green));

  await until(S(16));
  await play(...read([['Quick plan: 6 points', MUTED], ['Best plan: 7 points', C.green]], C.green));

  await until(S(17));
  await play(...read([['2 × 5 = 10'], ['10 − 3 = 7 points', C.green]], C.green));

  await until(S(18));
  await play(...setMarks(nb, []), ...unread(), ...exits([...nurseScene, ...Object.values(nb.num), note]));
  await play(...reveal(school, classrooms));

  await until(S(19));
  await play(...reveal(links, teacher));

  await until(S(20));
  await play(...reveal(constraint));

  await until(S(21));
  await play(...pulse(RED, constraint), ...say('INFEASIBLE WITH ONE ELIGIBLE TEACHER', RED));

  await until(S(22));
  await play(...exits([school, ...classrooms, ...links, teacher, constraint]));
  await play(...reveal(cells, heads), ...BID.flatMap((row, r) => rowPut(r, row)), ...say('REPAIR SHOP ASSIGNMENTS', BLUE));

  await until(S(23));
  await play(...reveal(newWorker, dummyJob), ...say('EXTRA WORKER → DUMMY JOB, COST 0', GREY));

  await until(S(24));
  await play(...exits([...newWorker, ...dummyJob]));
  await play(...reveal(extraJob, dummyWorker), ...say('EXTRA JOB → DUMMY WORKER, DEFERRAL COST', GREY));

  await until(S(25));
  await play(...exits([...extraJob, ...dummyWorker]));
  await play(...all9(BID.map(row => row.map(s => 5 - s)), TEAL), ...say('MAXIMIZE POINTS: MINIMIZE 5 − s', TEAL));

  await until(S(26));
  await play(...rowSet(0, BID[0]), ...tb.set(1, 0, 100, RED), ...tb.set(1, 1, 0), ...tb.set(1, 2, 5), ...rowSet(2, BID[2]), ...reveal(mask), ...say('MASK THE FORBIDDEN PAIR AND RECHECK IT', RED));

  await until(S(27));
  await play(...exits(mask));
  await play(...reveal(masks), ...blocked.flatMap((row, r) => row.flatMap((v, c) => tb.set(r, c, v, v === 100 ? RED : C.ink))), ...setMarks(tb, [[0, 0, RED], [1, 1, GOLD], [2, 2, GOLD]]), ...say('MASK IN THE BEST RESULT → INFEASIBLE', RED));

  await until(S(28));
  await play(...exits(masks), ...setMarks(tb, []));
  await play(...all9([[0, 0, 1], [0, 0, 4], [0, 1, 0]], C.ink), ...reveal(tie), ...say('CHECK BOTH MATCHINGS IN A TIE', C.green));

  await until(S(29));
  await play(...exits([tie]), ...all9(BID, C.ink));

  await until(S(30));
  await play(...say('CHANGE THE TABLE · KEEP THE METHOD', BLUE), ...pulse(BLUE, heads));

  await until(S(31));
  await play(...pulse(GOLD, cells));

  await until(S(32));
  await play(...say('PRACTISE IN THE APP', C.cyan));

  await finish(32);
}
