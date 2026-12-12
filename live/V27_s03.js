// STEP 03
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;

  // ---- shared kit (same in every V27 step) ----
  const BLUE = '#60a5fa', GOLD = '#fcd78a', RED = '#f87171', TEAL = '#46e2be', GREY = '#94a3b8';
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

  const LAY = P ? { nr: 3, nc: 3, cx: 0, cy: 1.87, cw: 1.6, ch: 1.45, lw: 1.1, hh: 0.72 }
                : { nr: 3, nc: 3, cx: -2.5, cy: -0.05, cw: 1.45, ch: 1.28, lw: 1.0, hh: 0.66 };
  const tb = table(LAY);
  const PTS = [[4, 1, 3], [2, 0, 5], [3, 2, 2]];
  const COST = PTS.map(row => row.map(s => 5 - s));
  const cells = [], heads = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) cells.push(tb.cell(r, c));
  ['A', 'B', 'C'].forEach((s, r) => heads.push(tb.rowLab(r, s)));
  for (let c = 0; c < 3; c++) heads.push(tb.colLab(c, 'Job ' + (c + 1)));
  const all9 = (vals, color) => [0, 1, 2].flatMap(r => [0, 1, 2].flatMap(c => tb.set(r, c, vals[r][c], color)));


  const reveal = (...objects) => objects.flat().map(o => enter(o));
  const pulse = (color, ...objects) => objects.flat().map(o => new M.Indicate(o, {
    color, scaleFactor: 1.035, runTime: 0.62
  }));
  const rowNums = (r, n = 3) => Array.from({ length: n }, (_, c) => tb.num[r + ',' + c]);
  const rowPut = (r, vals, color) => vals.map((v, c) => tb.put(r, c, v, color));
  const rowSet = (r, vals, color) => vals.flatMap((v, c) => tb.set(r, c, v, color));
  const rowFocus = (r, color = GOLD) => pulse(color, rowNums(r));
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
  function dashedCell(r, c, color = GREY) {
    const x = tb.xs[c], y = tb.ys[r], w = tb.cw / 2 - 0.055, h = tb.ch / 2 - 0.055;
    return new M.VGroup(
      dashed(x - w, y - h, x + w, y - h, color),
      dashed(x + w, y - h, x + w, y + h, color),
      dashed(x + w, y + h, x - w, y + h, color),
      dashed(x - w, y + h, x - w, y - h, color)
    );
  }
  const turn = turnCard(P ? 0 : RX, P ? -2.72 : 0.12, P ? 6.84 : 4.65, 3.35, '5 − s for row C', 'Scores: 3, 2, 2');
  const target = [[0, 0, C.green], [1, 2, C.green], [2, 1, C.green]];
  const mistakes = [[0, 1], [1, 0], [2, 2]].map(([r, c]) => dashedCell(r, c, RED));

  await until(S(0));
  await play(...reveal(cells, heads));

  await until(S(1));
  await play(...PTS.flatMap((row, r) => rowPut(r, row)));

  await until(S(2));
  await play(...all9(PTS, C.green), ...say('SERVICE POINTS · 0 TO 5', C.green));

  await until(S(3));
  await play(...pulse(C.green, tb.num['1,2'], note));

  await until(S(4));
  await play(...say('MAXIMIZE TOTAL POINTS', C.green));

  await until(S(5));
  await play(...amounts('Reduction minimizes cost', TEAL));

  await until(S(6));
  await play(...say('TURN POINTS INTO COSTS', TEAL));

  await until(S(7));
  await play(...pulse(C.green, tb.num['1,2']), ...amounts('Highest score = 5', C.green));

  await until(S(8));
  await play(...amounts('Cost = 5 − s', TEAL));

  await until(S(9));
  await play(...pulse(TEAL, readout));

  await until(S(10));
  await play(...read([['Score 5 → cost 0', TEAL], ['Score 0 → cost 5', TEAL]], TEAL));

  await until(S(11));
  await play(...rowFocus(0, C.green));

  await until(S(12));
  await play(...read([['5 − 4 = 1', TEAL], ['5 − 1 = 4', TEAL], ['5 − 3 = 2', TEAL]], TEAL));

  await until(S(13));
  await play(...rowSet(0, COST[0], TEAL));

  await until(S(14));
  await play(...rowSet(1, COST[1], TEAL), ...amounts('2, 0, 5 → 3, 5, 0', TEAL));

  await until(S(15));
  await play(...unread(), ...pulse(C.green, rowNums(2)));
  await play(...reveal(turn.parts, turn.dots));

  await until(S(16));
  await countdown(turn, 16);

  await until(S(17));
  await play(...exits(turn.parts));
  await play(...tb.set(2, 0, 2, TEAL), ...amounts('5 − 3 = 2', TEAL));

  await until(S(18));
  await play(...tb.set(2, 1, 3, TEAL), ...tb.set(2, 2, 3, TEAL), ...amounts('5 − 2 = 3', TEAL));

  await until(S(19));
  await play(...rowFocus(2, TEAL));

  await until(S(20));
  await play(...unread(), ...pulse(TEAL, cells), ...say('SMALL COST · HIGH SCORE', TEAL));

  await until(S(21));
  await play(...pulse(TEAL, heads));

  await until(S(22));
  await play(...setMarks(tb, target));

  await until(S(23));
  await play(...amounts('1 + 0 + 3 = 4 cost', TEAL));

  await until(S(24));
  await play(...all9(PTS, C.green), ...say('READ THE ORIGINAL SCORES', C.green));

  await until(S(25));
  await play(...pulse(C.green, tb.num['0,0'], tb.num['1,2'], tb.num['2,1']));

  await until(S(26));
  await play(...amounts('4 + 5 + 2 = 11 points', C.green));

  await until(S(27));
  await play(...amounts('Maximum before costs: 3 × 5', GOLD));

  await until(S(28));
  await play(...read([['3 × 5 = 15', GOLD], ['15 − 4 = 11 points', C.green]], C.green));

  await until(S(29));
  await play(...pulse(C.green, readout));

  await until(S(30));
  await play(...setMarks(tb, []), ...unread(), ...say('MINIMIZING POINTS DIRECTLY', RED));

  await until(S(31));
  await play(...reveal(mistakes));

  await until(S(32));
  await play(...amounts('1 + 2 + 2 = 5 points', RED));

  await until(S(33));
  await play(...pulse(RED, mistakes));

  await until(S(34));
  await play(...pulse(RED, readout));

  await until(S(35));
  await play(...exits(mistakes), ...say('MAXIMIZE POINTS: MINIMIZE 5 − s', TEAL), ...amounts('Cost = 5 − s', TEAL));

  await until(S(36));
  await play(...pulse(TEAL, readout));

  await until(S(37));
  await play(...pulse(GOLD, heads.slice(3)));

  await finish(37);
}
