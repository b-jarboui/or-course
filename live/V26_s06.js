// STEP 06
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

  const t = makeTable([[2, 0, 2], [1, 0, 5], [0, 0, 0]]);
  const at = (r, c) => t.nums[r][c];
  const lineC = coverRow(2, C.violet);
  const line2 = coverCol(1, C.amber);
  const cells = [[0, 0], [0, 2], [1, 0], [1, 2]];
  const open = cells.map(([r, c]) => ring(r, c, C.amber));
  const cross = ring(2, 1, C.violet, 6);
  const once = () => [at(0, 1), at(1, 1), at(2, 0), at(2, 2)];
  const bA = badge('−1', C.cyan, RBX, cy(0));
  const bB = badge('−1', C.pink, RBX, cy(1));
  const b2 = badge('+1', C.amber, cx(1), CBY);
  const sample = [cardShape(0, 0, C.cyan, 'A'), cardShape(1, 2, C.pink, 'B'), cardShape(2, 1, C.violet, 'C')];
  const change = (r, c, v, equation, label, color) => () => [...setNum(t, r, c, v), ...say(equation, label, color)];

  await beat(0, () => [...appear(...t.cells, ...t.heads, ...t.nums.flat(), lineC, line2), ...say('Make a new zero', 'start with an uncovered cell')], 1.45, 0.022);
  await beat(1, () => appear(...open), 1.05, 0.15);
  await beat(2, point(C.amber, ...open), 1.1, 0.15);
  await beat(3, point(C.amber, ...cells.map(([r, c]) => at(r, c))), 1.15, 0.2);
  await beat(4, () => [...pulse(C.amber, at(1, 0)), ...say('Minimum = 1', 'uncovered cell B1')]);
  await beat(5, readout('Subtract 1', 'from every uncovered cell'));
  await beat(6, change(0, 0, 1, '2 − 1 = 1', 'A1', C.cyan));
  await beat(7, change(0, 2, 1, '2 − 1 = 1', 'A3', C.cyan));
  await beat(8, change(1, 0, 0, '1 − 1 = 0', 'B1: the new zero', C.green));
  await beat(9, change(1, 2, 4, '5 − 1 = 4', 'B3', C.pink));
  await beat(10, () => [...remove(...open), ...pulse(C.violet, lineC, line2)]);
  await beat(11, () => [...appear(cross), ...say('C2: covered twice', 'the intersection', C.violet)]);
  await beat(12, change(2, 1, 1, '0 + 1 = 1', 'C2', C.violet));
  await beat(13, () => [...remove(cross), ...say('Covered once', 'value stays the same', C.ink)]);
  await beat(14, () => pulse(C.green, ...once()), 1.1, 0.18);
  await beat(15, point(C.ink, ...t.marks));
  await beat(16, () => [...remove(lineC, line2), ...appear(bA, bB, b2), ...say('Rows A and B: −1', 'column 2: +1', C.cyan)], 1.15, 0.11);
  await beat(17, point(C.violet, t.marks[2], t.nums[2][1]));
  await beat(18, point(C.amber, b2, t.nums[2][1]));
  await beat(19, () => [...pulse(C.amber, bA, b2, at(0, 1)), ...say('A2: −1 + 1 = 0', 'no change', C.cyan)]);
  await beat(20, () => [...appear(...sample), ...say('Any complete assignment', null, C.ink)], 1.1, 0.16);
  await beat(21, point(C.ink, ...sample), 1.0, 0.14);
  await beat(22, point(C.amber, bA, bB, b2), 1.1, 0.16);
  await beat(23, readout('−1 − 1 + 1 = −1', 'each total drops by one hour'));
  await beat(24, () => pulse(C.amber, ...note));
  await beat(25, () => [...remove(...sample, bA, bB, b2), ...say('4 + 1 = 5', 'hours removed in total')]);
  await beat(26, readout('Lower bound = 5', 'hours'));
  await beat(27, () => [...pulse(C.cyan, ...t.nums[0]), ...say('New table', null, C.green)]);
  await beat(28, () => pulse(C.green, ...t.nums[1], ...t.nums[2]), 1.18, 0.12);
  await beat(29, () => pulse(C.amber, ...cells.map(([r, c]) => at(r, c)), at(2, 1)), 1.25, 0.10);
  await beat(30, () => pulse(C.green, at(0, 1), at(1, 0), at(1, 1), at(2, 0), at(2, 2)), 1.08, 0.12);

  await finish(30);
}
