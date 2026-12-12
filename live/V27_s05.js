// STEP 05
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;

  // ---- shared kit (same in every V27 step) ----
  const BLUE = '#60a5fa', GOLD = '#fcd78a', RED = '#f87171', GREY = '#94a3b8', MUTED = '#b4c2db';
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

  const tb = table(P ? { nr: 3, nc: 3, cx: 0, cy: 1.87, cw: 1.6, ch: 1.45, lw: 1.1, hh: 0.72 }
                     : { nr: 3, nc: 3, cx: -2.5, cy: -0.05, cw: 1.45, ch: 1.28, lw: 1.0, hh: 0.66 });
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
  const MASKED = [[0, 0], [0, 1], [2, 0], [2, 1]];
  const covers = MASKED.map(([r, c]) => tb.mark(r, c, RED, 0.3));
  const locks = MASKED.map(([r, c]) => padlock(tb.xs[c] + tb.cw / 2 - 0.26, tb.ys[r] + tb.ch / 2 - 0.26));


  const reveal = (...objects) => objects.flat().map(o => enter(o));
  const pulse = (color, ...objects) => objects.flat().map(o => new M.Indicate(o, {
    color, scaleFactor: 1.035, runTime: 0.62
  }));
  const rowPut = (r, vals, color) => vals.map((v, c) => tb.put(r, c, v, color));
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
  function pictureTag(s, x, y, w, color) {
    return new M.VGroup(
      box(w, 0.62, x, y, C.card, 0.97, color, 1.45),
      label(s, x, y + 0.02, 23, color, w - 0.28)
    );
  }
  const R = P ? 0.5 : 0.45;
  const wPos = k => P ? [-2.3 + k * 2.3, 3.55] : [-5.0, 1.58 - k * 1.58];
  const jPos = k => P ? [-2.3 + k * 2.3, -1.22] : [-0.4, 1.58 - k * 1.58];
  function node(p, s, color) {
    const c = new M.Circle({ radius: R, color, strokeWidth: 3 });
    c.setFill(PANEL, 0.95);
    c.moveTo(pt(p[0], p[1]));
    return new M.VGroup(c, label(s, p[0], p[1], P ? 34 : 32, color, 2 * R - 0.12));
  }
  function edge(a, b, color, sw, op = 1) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
    return line(a[0] + dx / d * R, a[1] + dy / d * R, b[0] - dx / d * R, b[1] - dy / d * R, color, sw, op);
  }
  const workers = ['A', 'B', 'C'].map((s, k) => node(wPos(k), s, BLUE));
  const jobs = ['1', '2', '3'].map((s, k) => node(jPos(k), s, GOLD));
  const quiet = [edge(wPos(0), jPos(2), MUTED, 3, 0.7), edge(wPos(2), jPos(2), MUTED, 3, 0.7), edge(wPos(1), jPos(2), MUTED, 3, 0.7)];
  const hot = [edge(wPos(1), jPos(0), C.amber, 6), edge(wPos(1), jPos(1), C.amber, 6)];
  const tagW = label('workers', P ? 0 : wPos(0)[0], P ? 4.02 : wPos(0)[1] + 0.85, P ? 20 : 19, MUTED, 2);
  const tagJ = label('jobs', P ? 0 : jPos(0)[0], P ? -2.02 : jPos(0)[1] + 0.85, P ? 20 : 19, MUTED, 2);
  const skillBay = place(RX, RY, P ? 6.3 : 4.3, 3.2, 'SPECIALIST BAY', BLUE);
  const specialist = person(RX, RY + 0.2, 'B', BLUE, 0.89);
  const skillJobs = [1, 2].map((j, i) => repair(RX + (i ? 1.30 : -1.30), RY - 0.10, j, 0.64));
  const skillLimit = pictureTag('Only B is qualified', RX, RY - 1.0, P ? 3.4 : 3.65, RED);
  const graph = [...workers, ...jobs, ...quiet, ...hot, tagW, tagJ];
  const trainLine = edge(wPos(0), jPos(0), C.green, 4, 0.9);
  const waitX = P ? 2.27 : 4.2, waitY = P ? -2.02 : -1.35;
  const waiting = pictureTag('One job waits', waitX, waitY, P ? 2.1 : 3.25, GREY);

  await until(S(0));
  await play(...reveal(cells, heads), ...BID.flatMap((row, r) => rowPut(r, row)));

  await until(S(1));
  await play(...reveal(skillBay));

  await until(S(2));
  await play(...reveal(specialist, skillJobs, skillLimit));

  await until(S(3));
  await play(...pulse(RED, skillLimit), ...pulse(RED, heads[0], heads[2]));

  await until(S(4));
  await play(...exits([skillBay, specialist, ...skillJobs, skillLimit]));
  await play(...reveal(covers, locks), ...MASKED.flatMap(([r, c]) => tb.set(r, c, 100, RED)));

  await until(S(5));
  await play(...pulse(RED, locks));

  await until(S(6));
  await play(...setMarks(tb, [[0, 2, C.amber]]));

  await until(S(7));
  await play(...setMarks(tb, [[0, 2, C.amber], [2, 2, C.amber]]));

  await until(S(8));
  await play(...setMarks(tb, [[1, 0, C.amber], [1, 1, C.amber]]));

  await until(S(9));
  await play(...pulse(BLUE, heads[1]));

  await until(S(10));
  await play(...amounts('2 jobs · 1 eligible worker', RED));

  await until(S(11));
  await play(...pulse(RED, heads[3], heads[4]));

  await until(S(12));
  await play(...say('INFEASIBLE', RED));

  await until(S(13));
  await play(...pulse(RED, note));

  await until(S(14));
  await play(...setMarks(tb, [[0, 0, RED], [1, 1, GOLD], [2, 2, GOLD]]), ...amounts('A1   B2   C3', GOLD));

  await until(S(15));
  await play(...amounts('100 + 0 + 2 = 102 hours', RED));

  await until(S(16));
  await play(...pulse(RED, locks[0], tb.num['0,0']));

  await until(S(17));
  await play(...pulse(RED, heads[0], heads[3]));

  await until(S(18));
  await play(...say('MASKED CELL IN THE BEST RESULT → INFEASIBLE', RED));

  await until(S(19));
  await play(...pulse(RED, marks[0]));

  await until(S(20));
  await play(...pulse(RED, readout));

  await until(S(21));
  await play(...amounts('102 hours: warning', RED));

  await until(S(22));
  await play(...say('QUICK CHECK: COUNT ELIGIBLE WORKERS', GOLD));

  await until(S(23));
  await play(...unread(), ...pulse(GOLD, heads[3], heads[4]));

  await until(S(24));
  await play(...pulse(BLUE, heads[1]));

  await until(S(25));
  await play(...setMarks(tb, []), ...exits([...cells, ...heads, ...covers, ...locks, ...Object.values(tb.num)])); if (P) RY = -3.26;
  await play(...reveal(graph));

  await until(S(26));
  await play(...amounts('2 jobs > 1 eligible worker', RED), ...pulse(RED, hot));

  await until(S(27));
  await play(...pulse(GOLD, jobs.slice(0, 2)));

  await until(S(28));
  await play(...reveal(trainLine), ...amounts('Train another technician', C.green));

  await until(S(29));
  await play(...exits([trainLine]), ...reveal(waiting), ...amounts('Dummy worker: defer a job', GREY));

  await until(S(30));
  await play(...say('MASKED CELL IN THE BEST RESULT → INFEASIBLE', RED));

  await until(S(31));
  await play(...pulse(BLUE, workers));

  await finish(31);
}
