// STEP 04
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;

  // ---- shared kit (same in every V27 step) ----
  const BLUE = '#60a5fa', GOLD = '#fcd78a', RED = '#f87171', MUTED = '#b4c2db';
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
  const lockAt = (r, c) => padlock(tb.xs[c] + tb.cw / 2 - 0.26, tb.ys[r] + tb.ch / 2 - 0.26);
  // a fixed cover for the masked cell (never removed by setMarks)
  const maskCell = tb.mark(1, 0, RED, 0.3);
  const lockB1 = lockAt(1, 0);


  const reveal = (...objects) => objects.flat().map(o => enter(o));
  const pulse = (color, ...objects) => objects.flat().map(o => new M.Indicate(o, {
    color, scaleFactor: 1.035, runTime: 0.62
  }));
  const rowNums = (r, n = 3) => Array.from({ length: n }, (_, c) => tb.num[r + ',' + c]);
  const colNums = (c, n = 3) => Array.from({ length: n }, (_, r) => tb.num[r + ',' + c]);
  const rowPut = (r, vals, color) => vals.map((v, c) => tb.put(r, c, v, color));
  const rowSet = (r, vals, color) => vals.flatMap((v, c) => tb.set(r, c, v, color));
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
  const top = tb.ys[0] + tb.ch / 2 - 0.05, bot = tb.ys[2] - tb.ch / 2 + 0.05;
  const left = tb.xs[0] - tb.cw / 2 + 0.05, right = tb.xs[2] + tb.cw / 2 - 0.05;
  const vLine = line(tb.xs[1], top, tb.xs[1], bot, BLUE, 9, 0.55);
  const hLine = line(left, tb.ys[2], right, tb.ys[2], BLUE, 9, 0.55);
  const workshop = place(RX, RY, P ? 6.3 : 4.3, P ? 2.9 : 3.32, 'TOOL RULE', RED);
  const technician = person(RX - 0.93, RY + 0.10, 'B', BLUE, 0.8);
  const workOrder = repair(RX + 0.93, RY + 0.12, 1, 0.77);
  const rule = pictureTag('Required tool missing', RX, RY - 0.96, P ? 3.18 : 3.61, RED);
  const turn = turnCard(P ? 0 : RX, P ? -2.72 : 0.12, P ? 6.84 : 4.65, 3.35, 'A3 + B2 + C1', 'Use the real hours');
  const p1 = [[0, 0, C.cyan], [1, 1, C.cyan], [2, 2, C.cyan]];
  const p2 = [[0, 2, C.pink], [1, 1, C.pink], [2, 0, C.pink]];
  const cx = tb.xs[1] + tb.cw / 2 - 0.3, cy = tb.ys[1] + tb.ch / 2 - 0.3;
  const tick = new M.VGroup(line(cx - 0.13, cy, cx - 0.03, cy - 0.11, C.green, 5), line(cx - 0.03, cy - 0.11, cx + 0.16, cy + 0.12, C.green, 5));

  await until(S(0));
  await play(...reveal(cells, heads), ...say('BACK TO HOURS', C.ink));

  await until(S(1));
  await play(...BID.flatMap((row, r) => rowPut(r, row)));

  await until(S(2));
  await play(...reveal(workshop, technician, workOrder));

  await until(S(3));
  await play(...reveal(rule));

  await until(S(4));
  await play(...pulse(RED, rule));

  await until(S(5));
  await play(...pulse(RED, technician, workOrder));

  await until(S(6));
  await play(...exits([workshop, technician, workOrder, rule]));
  await play(...reveal(maskCell, lockB1), ...tb.set(1, 0, '—', RED), ...say('B1 IS BLOCKED', RED));

  await until(S(7));
  await play(...pulse(RED, lockB1));

  await until(S(8));
  await play(...pulse(RED, maskCell));

  await until(S(9));
  await play(...tb.set(1, 0, 100, RED), ...amounts('B1 = 100 hours', RED));

  await until(S(10));
  await play(...say('ROW REDUCTION', BLUE), ...unread());

  await until(S(11));
  await play(...rowSet(0, [3, 0, 2]), ...amounts('Row A: subtract 1', BLUE));

  await until(S(12));
  await play(...rowFocus(1, BLUE), ...amounts('Row B: subtract 0', BLUE));

  await until(S(13));
  await play(...rowSet(2, [1, 0, 0]), ...amounts('Row C: subtract 2', BLUE));

  await until(S(14));
  await play(...colFocus(0), ...amounts('Column 1 minimum = 1'));

  await until(S(15));
  await play(...tb.set(0, 0, 2, GOLD), ...tb.set(1, 0, 99, RED), ...tb.set(2, 0, 0, GOLD), ...amounts('100 − 1 = 99', RED));

  await until(S(16));
  await play(...pulse(GOLD, colNums(1), colNums(2)));

  await until(S(17));
  await play(...unread(), ...say('ONE ZERO IN EACH ROW AND COLUMN', BLUE));

  await until(S(18));
  await play(...setMarks(tb, [[0, 1, C.amber], [1, 1, C.amber]]));

  await until(S(19));
  await play(...pulse(RED, heads[4]));

  await until(S(20));
  await play(...pulse(C.amber, marks));

  await until(S(21));
  await play(...say('COVER ALL ZEROS WITH THE FEWEST LINES', BLUE), ...pulse(BLUE, marks));

  await until(S(22));
  await play(...setMarks(tb, []), ...reveal(vLine, hLine));

  await until(S(23));
  await play(...read([['2 cover lines', BLUE], ['3 needed to finish', MUTED]], BLUE));

  await until(S(24));
  await play(...setMarks(tb, [[0, 0, GOLD], [0, 2, GOLD]]), ...amounts('Smallest uncovered value = 2'));

  await until(S(25));
  await play(...setMarks(tb, []), ...tb.set(0, 0, 0, GOLD), ...tb.set(0, 2, 0, GOLD), ...tb.set(1, 0, 97, RED), ...tb.set(1, 2, 3, GOLD), ...amounts('Uncovered cells: subtract 2'));

  await until(S(26));
  await play(...tb.set(2, 1, 2, GOLD), ...amounts('Crossing at C2: add 2'));

  await until(S(27));
  await play(...pulse(RED, tb.num['1,0']), ...amounts('99 − 2 = 97', RED));

  await until(S(28));
  await play(...pulse(RED, lockB1));

  await until(S(29));
  await play(...exits([vLine, hLine]), ...setMarks(tb, [[1, 1, C.green]]), ...unread(), ...say('B MUST TAKE JOB 2', C.green));

  await until(S(30));
  await play(...pulse(C.green, tb.num['0,0'], tb.num['0,2'], tb.num['2,0'], tb.num['2,2']));

  await until(S(31));
  await play(...rowSet(0, BID[0]), ...rowSet(2, BID[2]), ...tb.set(1, 0, 100, RED), ...tb.set(1, 2, 5), ...setMarks(tb, p1), ...amounts('4 + 0 + 2 = 6 hours', C.cyan));

  await until(S(32));
  await play(...unread(), ...setMarks(tb, p2));
  await play(...reveal(turn.parts, turn.dots));

  await until(S(33));
  await countdown(turn, 33);

  await until(S(34));
  await play(...exits(turn.parts), ...pulse(C.pink, tb.num['0,2'], tb.num['1,1']), ...amounts('3 + 0 + …', C.pink));

  await until(S(35));
  await play(...pulse(C.pink, tb.num['2,0']), ...amounts('3 + 0 + 3 = 6 hours', C.pink));

  await until(S(36));
  await play(...read([['Plan 1: 6 hours', C.cyan], ['Plan 2: 6 hours', C.pink]], C.green));

  await until(S(37));
  await play(...pulse(RED, lockB1));

  await until(S(38));
  await play(...reveal(tick), ...pulse(C.green, tb.num['1,1']), ...say('B HAS AN ALLOWED JOB', C.green));

  await until(S(39));
  await play(...pulse(RED, maskCell, lockB1));

  await until(S(40));
  await play(...pulse(RED, tb.num['1,0']), ...say('RECHECK THE MASK AFTER REDUCTION', RED));

  await until(S(41));
  await play(...exits([tick]), ...setMarks(tb, []), ...amounts('Without the rule: 5 hours'));

  await until(S(42));
  await play(...read([['With the rule: 6 hours', C.amber], ['Extra time: 1 hour', MUTED]], C.amber));

  await until(S(43));
  await play(...pulse(C.amber, readout));

  await until(S(44));
  await play(...pulse(RED, lockB1, tb.num['1,0']));

  await until(S(45));
  await play(...pulse(RED, note));

  await finish(45);
}
