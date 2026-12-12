// STEP 03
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

  const t = makeTable(ORIG);
  const all = () => [...t.cells, ...t.heads, ...t.nums.flat()];
  const diag = ROWS.map((name, r) => cardShape(r, r, ROWC[r], name));
  const rows = ROWS.map((_, r) => rowBand(r, ROWC[r]));
  const cols = COLS.map((_, c) => colBand(c, C.amber));
  const mins = [1, 0, 2];
  const rowMins = mins.map((m, r) => badge('−' + m, C.amber, RBX, cy(r)));
  const colMins = [1, 0, 0].map((m, c) => badge('−' + m, C.amber, cx(c), CBY));
  const updateRow = (r, vals) => vals.flatMap((v, c) => setNum(t, r, c, v));
  const turn = practice(26, 'Column 1: 3, 2, 1', 'Subtract the smallest number.');

  await beat(0, () => [...appear(...all()), ...say('Subtract from a row', 'the same number from each cell', C.ink)], 1.4, 0.02);
  await beat(1, point(C.amber, t.marks[0]));
  await beat(2, () => appear(...diag), 1.15, 0.18);
  await beat(3, () => appear(rows[0]));
  await beat(4, () => [...appear(rowMins[0]), ...say('Row A − 1', 'each total loses 1 hour')]);
  await beat(5, readout('Best stays best', 'all totals drop equally', C.green));
  await beat(6, () => pulse(C.green, ...note));
  await beat(7, point(C.amber, rows[0], rowMins[0]));
  await beat(8, () => [...remove(rows[0], rowMins[0], ...diag), ...pulse(C.green, ...note)]);
  await beat(9, readout('Row minimum', 'subtract the smallest bid'));
  await beat(10, () => pulse(C.amber, ...note));
  await beat(11, point(C.green, t.nums[1][1]));
  await beat(12, () => [...appear(rows[0]), ...pulse(C.amber, t.nums[0][1])]);
  await beat(13, () => [...appear(rowMins[0]), ...say('min(4, 1, 3) = 1', 'row A', C.cyan)]);
  await beat(14, () => [...updateRow(0, [3, 0, 2]), ...say('4−1   1−1   3−1', 'row A', C.cyan)], 1.65, 0.17);
  await beat(15, () => pulse(C.cyan, ...t.nums[0]));
  await beat(16, () => [...remove(rows[0]), ...appear(rows[1], rowMins[1]), ...say('min(2, 0, 5) = 0', 'row B', C.pink)]);
  await beat(17, () => pulse(C.pink, ...t.nums[1]));
  await beat(18, () => [...remove(rows[1]), ...appear(rows[2], rowMins[2]), ...say('min(3, 2, 2) = 2', 'row C', C.violet)]);
  await beat(19, () => [...updateRow(2, [1, 0, 0]), ...say('3−2   2−2   2−2', 'row C', C.violet)], 1.65, 0.17);
  await beat(20, () => pulse(C.violet, ...t.nums[2]));
  await beat(21, () => [...remove(rows[2]), ...say('1 + 0 + 2 = 3', 'hours removed from every total')]);
  await beat(22, () => pulse(C.amber, ...rowMins, ...note));
  await beat(23, () => [...remove(...rowMins), ...appear(cols[0]), ...say('Column minimum', 'same rule for columns')]);
  await beat(24, () => appear(...diag), 1.05, 0.18);
  await beat(25, () => [...remove(...diag), ...pulse(C.amber, cols[0])]);
  await showPractice(turn);
  await countdown(27, turn);
  await resume(28, turn, () => [...appear(colMins[0]), ...say('min(3, 2, 1) = 1', 'column 1')]);
  await beat(29, () => [...[2, 1, 0].flatMap((v, r) => setNum(t, r, 0, v)), ...say('3−1   2−1   1−1', 'column 1')], 1.65, 0.17);
  await beat(30, () => pulse(C.amber, ...t.nums.map(row => row[0])));
  await beat(31, () => [...remove(cols[0]), ...pulse(C.green, t.nums[0][1], t.nums[2][2])]);
  await beat(32, () => [...appear(...colMins.slice(1)), ...say('Minimum = 0', 'columns 2 and 3', C.green)]);
  await beat(33, () => [...remove(...colMins), ...say('Reduced table', null, C.green)]);
  await beat(34, point(C.cyan, ...t.marks), 1.05, 0.25);
  await beat(35, () => pulse(C.ink, ...t.nums.flat()), 1.4, 0.14);
  await beat(36, readout('3 from rows + 1 from columns', null));
  await beat(37, readout('3 + 1 = 4', 'hours removed in total'));
  await beat(38, () => [...pulse(C.green, ...t.nums.flat()), ...say('Every cell ≥ 0', null, C.green)], 1.05, 0.03);
  await beat(39, () => pulse(C.green, ...note));
  await beat(40, readout('At least 4 hours', 'in the original table'));
  await beat(41, readout('Lower bound = 4', 'hours'));
  await beat(42, readout('Diagonal: 6 > 4', 'hours'));
  await beat(43, () => [...pulse(C.amber, ...t.marks, ...t.heads.slice(6)), ...say('4 hours removed', 'row and column minimums')]);
  await beat(44, () => pulse(C.green, t.nums[0][1], t.nums[1][1], ...t.nums[2]));

  await finish(44);
}
