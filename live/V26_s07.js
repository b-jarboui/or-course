// STEP 07
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, C } = L;
  const pos = (x, y, z = 0) => [x, y, z];
  const group = (...o) => new M.VGroup(...o);
  const EDGE = '#415173', PANEL = '#111a30', SOFT = '#b4c2db', RED = '#f87171';
  const ROWC = [C.cyan, C.pink, C.violet];
  const ORIG = [[4, 1, 3], [2, 0, 5], [3, 2, 2]];
  const ROWS = ['A', 'B', 'C'], COLS = ['Repair 1', 'Repair 2', 'Repair 3'];
  // table geometry: one big 3 x 3 table; readout to the right (landscape) or below (portrait)
  // big table, centred in the free stage between the title band and the caption band
  const CW = P ? 1.85 : 2.25, CH = P ? 2.15 : 1.45;
  const CX = P ? 0.2 : -1.6, CY = P ? 1.10 : -0.42;
  const cx = c => CX + (c - 1) * CW, cy = r => CY - (r - 1) * CH;
  const LX = cx(0) - CW / 2 - 0.5;
  const HY = cy(0) + CH / 2 + 0.32;
  const RBX = cx(2) + CW / 2 + (P ? 0.5 : 0.6), RBW = P ? 0.75 : 0.95;
  const CBY = cy(2) - CH / 2 - 0.42;
  const RX = P ? 0 : 4.75, RY = P ? -4.00 : -0.42, RW = P ? 7.2 : 3.4;
  const live = new Set();

  function fit(o, w, h) { const k = Math.min(1, w / o.getWidth(), h ? h / o.getHeight() : 1); if (k < 1) o.scale(k); return o; }
  function text(s, size, color, x, y, w, mono = false, h) { return fit(T(s, size, color, mono, true), w, h).moveTo(pos(x, y)); }
  function badge(s, color, x, y, w = RBW) { return fit(pill(s, color, P ? 22 : 21), w, 0.5).moveTo(pos(x, y)); }
  function line(a, b, color, w = 3, op = 1) {
    const l = new M.Line({ start: a, end: b, color, strokeWidth: w });
    if (op < 1) l.setStrokeOpacity(op);
    return l;
  }
  function arrow(a, b, color, w = 4.5, tip = 0.22) {
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const wing = o => pos(b[0] - tip * Math.cos(ang + o), b[1] - tip * Math.sin(ang + o), 0.03);
    return group(line(pos(a[0], a[1], 0.03), pos(b[0], b[1], 0.03), color, w), line(wing(0.6), pos(b[0], b[1], 0.03), color, w),
      line(wing(-0.6), pos(b[0], b[1], 0.03), color, w));
  }

  const span = i => Math.max(0.3, E(i) - S(i));
  const dur = (i, s) => Math.min(s, span(i) * 0.8);
  function appear(...objs) { return objs.filter(Boolean).map(o => { live.add(o); return new M.FadeIn(o); }); }
  function remove(...objs) { return objs.filter(Boolean).flatMap(o => (live.delete(o) ? [new M.FadeOut(o)] : [])); }
  async function run(anims, t, lag = 0) { if (anims.length) await play(new M.LaggedStart(anims, { runTime: t, lagRatio: lag })); }

  // numbers: zeros glow green in reduced tables; original bids are plain
  function numAt(r, c, v, color) { return text(String(v), P ? 52 : 58, color || (v === 0 ? C.green : C.ink), cx(c), cy(r), CW - 0.4, true); }
  function makeTable(vals, { rowNames = ROWS, colNames = COLS, rowColors = ROWC, colColor = C.amber, plain = false } = {}) {
    const cells = [], nums = [], heads = [], marks = [];
    for (let r = 0; r < 3; r++) {
      nums.push([]);
      for (let c = 0; c < 3; c++) {
        const b = new M.RoundedRectangle({ width: CW - 0.1, height: CH - 0.1, cornerRadius: 0.12, color: EDGE, strokeWidth: 2 });
        b.setFill(PANEL, 0.96); b.moveTo(pos(cx(c), cy(r), -0.02)); cells.push(b);
        nums[r].push(numAt(r, c, vals[r][c], plain ? C.ink : null));
      }
    }
    rowNames.forEach((n, r) => {
      const ring = new M.Circle({ radius: 0.36, color: rowColors[r], strokeWidth: 3 });
      ring.setFill(rowColors[r], 0.16); ring.moveTo(pos(LX, cy(r)));
      marks.push(ring);
      heads.push(ring, text(n, 36, rowColors[r], LX, cy(r), 0.5));
    });
    colNames.forEach((n, c) => heads.push(text(n, 27, colColor, cx(c), HY, CW - 0.15)));
    return { cells, nums, heads, marks, rowColors };
  }
  function showTable(t, time) { return run([...appear(...t.cells), ...appear(...t.heads), ...appear(...t.nums.flat())], time, 0.02); }
  function setNum(t, r, c, v, color) {
    const o = t.nums[r][c], n = numAt(r, c, v, color);
    t.nums[r][c] = n; live.delete(o); live.add(n);
    return [new M.FadeOut(o), new M.FadeIn(n)];
  }
  // a name card on a cell: coloured frame + the technician's letter in the corner
  function cardShape(r, c, color, letter) {
    const k = new M.RoundedRectangle({ width: CW - 0.24, height: CH - 0.22, cornerRadius: 0.12, color, strokeWidth: 5 });
    k.setFill(color, 0.18); k.moveTo(pos(cx(c), cy(r), -0.01));
    const tag = text(letter, 22, color, cx(c) - CW / 2 + 0.3, cy(r) + CH / 2 - 0.27, 0.3);
    return group(k, tag);
  }
  function ring(r, c, color, w = 5) {
    const k = new M.RoundedRectangle({ width: CW - 0.1, height: CH - 0.1, cornerRadius: 0.12, color, strokeWidth: w });
    k.setFill(color, 0.1); k.moveTo(pos(cx(c), cy(r), -0.015));
    return k;
  }
  function rowBand(r, color) {
    const k = new M.RoundedRectangle({ width: 3 * CW + 0.06, height: CH + 0.02, cornerRadius: 0.16, color, strokeWidth: 4 });
    k.setFill(color, 0.07); k.moveTo(pos(cx(1), cy(r), -0.018));
    return k;
  }
  function colBand(c, color) {
    const k = new M.RoundedRectangle({ width: CW + 0.02, height: 3 * CH + 0.06, cornerRadius: 0.16, color, strokeWidth: 4 });
    k.setFill(color, 0.07); k.moveTo(pos(cx(c), cy(1), -0.018));
    return k;
  }
  // thick cover lines of the Hungarian method
  function coverRow(r, color) { return line(pos(cx(0) - CW / 2 - 0.12, cy(r), 0.02), pos(cx(2) + CW / 2 + 0.12, cy(r), 0.02), color, 9, 0.6); }
  function coverCol(c, color) { return line(pos(cx(c), cy(0) + CH / 2 + 0.08, 0.02), pos(cx(c), cy(2) - CH / 2 - 0.08, 0.02), color, 9, 0.6); }
  function markDot(x, y, color = C.amber) {
    const halo = new M.Dot({ point: pos(x, y), radius: 0.2, color }); halo.setFill(color, 0.22); halo.setStrokeOpacity(0);
    return group(halo, new M.Dot({ point: pos(x, y), radius: 0.09, color }));
  }

  // one readout: a big line (formula) and a small line under it
  let note = [];
  function say(main, sub, color = C.amber) {
    const parts = [text(main, P ? 40 : 38, color, RX, sub ? RY + 0.32 : RY, RW, true, 0.7)];
    if (sub) parts.push(text(sub, P ? 24 : 23, SOFT, RX, RY - 0.36, RW, false, 0.45));
    const a = [...remove(...note), ...appear(...parts)];
    note = parts;
    return a;
  }
  async function finish(last) {
    const fade = Math.min(0.7, span(last) * 0.25);
    await until(Math.max(S(last), E(last) - fade));
    await run(remove(...live), fade);
  }

  // Construct each beat after reaching its sentence, so highlights use the current table.
  const pulse = (color, ...items) => items.map(item =>
    new M.Indicate(item, { color, scaleFactor: 1.06 })
  );
  const readout = (main, sub, color) => () => say(main, sub, color);
  const point = (color, ...items) => () => pulse(color, ...items);

  async function beat(i, action, cap = 0.9, lag = 0) {
    await until(S(i));
    await run(action(), dur(i, cap), lag);
  }

  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: C.amber, strokeWidth: 2.2 });
    bg.setFill(C.card, 0.96);
    bg.moveTo([cx, cy, 0]);
    const head = T("YOUR TURN", 30, C.amber);
    head.moveTo([cx, cy + h / 2 - 0.42, 0]);
    const line = (s, y, color = C.ink) => {
      const m = T(s, 44, color, true);
      if (m.getWidth() > w - 0.5) m.scale((w - 0.5) / m.getWidth());
      m.moveTo([cx, y, 0]);
      return m;
    };
    const a = line(line1, cy + 0.38);
    const b = line(line2, cy - 0.34);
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
    return { bg, head, a, b, track, dots, line, y2: cy - 0.34 };
  }

  function practice(i, prompt, task) {
    const card = turnCard(RX, P ? -3.78 : RY, P ? 7.13 : 3.76, P ? 3.05 : 3.65, prompt, task);
    const parts = [card.bg, card.head, card.a, card.b, card.track];
    return { card, parts, cue: i };
  }

  async function showPractice({ card, parts, cue }) {
    await until(S(cue));
    await run(remove(...note), dur(cue, 0.32) / 2);
    await run(appear(...parts, ...card.dots), dur(cue, 0.55) / 2);
  }

  async function countdown(i, { card }) {
    await until(S(i));
    await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), {
      lagRatio: 1,
      runTime: E(i) - S(i)
    }));
    card.dots.forEach(d => live.delete(d));
  }

  async function resume(i, { parts }, action) {
    await until(S(i));
    await run(remove(...parts), dur(i, 0.32) / 2);
    await run(action(), dur(i, 0.85) / 2);
  }

  const t = makeTable([[1, 0, 1], [0, 0, 4], [0, 1, 0]]);
  const choice = [1, 0, 2];
  const cards = ROWS.map((name, r) => cardShape(r, choice[r], ROWC[r], name));
  const all = () => [...t.cells, ...t.heads, ...t.nums.flat()];
  const selected = () => choice.map((c, r) => t.nums[r][c]);
  const zeros = [[0, 1], [1, 0], [1, 1], [2, 0], [2, 2]].map(([r, c]) => t.nums[r][c]);
  const turn = practice(15, 'A → 2    B → 1    C → 3', 'Add the original bids.');

  await beat(0, () => [...appear(...all()), ...say('Find 3 independent zeros', null, C.green)], 1.45, 0.024);
  await beat(1, point(C.green, ...zeros), 1.25, 0.17);
  await beat(2, point(C.cyan, t.marks[0], zeros[0]));
  await beat(3, point(C.cyan, zeros[0]));
  await beat(4, () => [...appear(cards[0]), ...say('A takes repair 2', 'its only zero', C.cyan)]);
  await beat(5, point(C.pink, zeros[1], zeros[2]), 1.0, 0.17);
  await beat(6, () => [...pulse(RED, cards[0]), ...appear(cards[1]), ...say('B takes repair 1', 'A has repair 2', C.pink)]);
  await beat(7, point(C.violet, zeros[3], zeros[4]), 1.0, 0.17);
  await beat(8, () => [...pulse(RED, cards[1]), ...appear(cards[2]), ...say('C takes repair 3', 'B has repair 1', C.violet)]);
  await beat(9, () => [...pulse(C.green, ...cards), ...say('3 rows, 3 columns', null, C.green)], 1.2, 0.18);
  await beat(10, () => pulse(C.green, ...selected()), 1.05, 0.15);
  await beat(11, point(RED, ...cards));
  await beat(12, () => pulse(RED, ...selected()), 1.05, 0.15);
  await beat(13, readout('0 + 0 + 0', 'reduced bids only', RED));
  await beat(14, () => [
    ...ORIG.flatMap((row, r) => row.flatMap((v, c) => setNum(t, r, c, v, C.ink))),
    ...say('Original bids', 'hours per repair')
  ], 1.35, 0.03);
  await showPractice(turn);
  await countdown(16, turn);
  await resume(17, turn, readout('A: 1 hour', 'repair 2', C.cyan));
  await beat(18, () => [...pulse(C.amber, ...selected().slice(1)), ...say('B: 2 hours   C: 2 hours', 'repairs 1 and 3')]);
  await beat(19, readout('1 + 2 + 2 = 5', 'hours'));
  await beat(20, readout('5 hours', 'total time'));
  await beat(21, readout('5 hours removed', 'row minimums, column minimums and shift'));
  await beat(22, readout('Cost 5 = Lower bound 5', 'the plan reaches the bound', C.green));
  await beat(23, readout('Minimum = 5 hours', null, C.green));
  await beat(24, point(C.green, ...cards));
  await beat(25, point(C.green, ...cards), 1.2, 0.22);
  await beat(26, () => pulse(C.green, ...note));
  await beat(27, readout('6 − 5 = 1', 'one hour saved against the diagonal'));
  await beat(28, () => [...pulse(C.amber, ...selected()), ...say('Add the original bids', 'for the chosen cells')]);
  await beat(29, point(C.green, ...cards));

  await finish(29);
}
