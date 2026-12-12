// STEP 04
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

  const values = [[2, 0, 2], [1, 0, 5], [0, 0, 0]];
  const t = makeTable(values);
  const zeroCells = [[0, 1], [1, 1], [2, 0], [2, 1], [2, 2]].map(([r, c]) => t.nums[r][c]);
  const cC2 = cardShape(2, 1, C.violet, 'C');
  const cC1 = cardShape(2, 0, C.violet, 'C');
  const cA = cardShape(0, 1, C.cyan, 'A');
  const rA = ring(0, 1, C.cyan);
  const rC = ring(2, 0, C.green);
  const x2 = cx(1) + CW / 2 - 0.3;
  const path = [
    arrow(pos(LX + 0.36, cy(0) - 0.34), pos(cx(1) - 0.35, cy(0) - 0.34), C.amber),
    arrow(pos(x2, cy(0) - 0.3), pos(x2, cy(2) + 0.3), C.amber),
    arrow(pos(cx(1) - 0.35, cy(2) - 0.34), pos(cx(0) + 0.35, cy(2) - 0.34), C.amber)
  ];

  await beat(0, () => [...appear(...t.cells, ...t.heads, ...t.nums.flat()), ...say('Reduced table', 'green cells are zeros', C.green)], 1.45, 0.025);
  await beat(1, point(C.green, ...zeroCells), 1.2, 0.1);
  await beat(2, readout('3 cards on zeros', '4 hours in the original bids', C.green));
  await beat(3, readout('Lower bound = 4', 'a plan that reaches it is optimal'));
  await beat(4, point(C.green, ...zeroCells), 1.15, 0.1);
  await beat(5, () => [...pulse(RED, t.nums[0][1], t.nums[1][1]), ...say('Different rows and columns', null, C.ink)]);
  await beat(6, readout('Independent zeros', 'different rows and columns', C.cyan));
  await beat(7, point(C.cyan, t.marks[0], t.marks[2], t.heads[6], t.heads[7]));
  await beat(8, point(C.violet, ...t.nums[2]), 1.0, 0.15);
  await beat(9, readout('Matching', 'cards on independent zeros', C.violet));
  await beat(10, point(C.violet, ...t.marks), 1.05, 0.15);
  await beat(11, () => [...appear(cC2), ...say('C takes repair 2', null, C.violet)]);
  await beat(12, readout('Matching: 1 card', null, C.violet));
  await beat(13, () => [...appear(rA), ...say('A has one zero', 'in repair 2', C.cyan)]);
  await beat(14, point(RED, cC2));
  await beat(15, point(C.violet, t.marks[2]));
  await beat(16, point(C.green, t.nums[2][0], t.nums[2][2]), 1.05, 0.18);
  await until(S(17));
  await run(appear(rC), dur(17, 0.6) * 0.35);
  await play(new M.Transform(cC2, cC1, { runTime: dur(17, 0.9) * 0.65 }));
  await beat(18, () => [...remove(rA, rC), ...appear(cA), ...say('A takes repair 2', 'C now has repair 1', C.cyan)]);
  await beat(19, () => [...appear(...path), ...say('A → 2 → C → 1', 'follow the amber arrows')], 1.55, 0.30);
  await beat(20, readout('Flip path', 'move along the chain'));
  await beat(21, point(C.amber, ...path), 1.1, 0.15);
  await beat(22, () => [...remove(...path), ...pulse(C.green, cA, cC2), ...say('A: repair 2   C: repair 1', null, C.green)]);
  await beat(23, point(C.green, t.nums[0][1], t.nums[2][0]));
  await beat(24, point(C.green, t.marks[0], t.marks[2], t.heads[6], t.heads[7]), 1.05, 0.11);
  await beat(25, point(C.violet, cA, cC2));
  await beat(26, readout('Matching: 2 cards', 'it grew from 1 to 2', C.violet));
  await beat(27, point(C.green, cA, cC2));
  await beat(28, point(C.pink, t.marks[1]));

  await finish(28);
}
