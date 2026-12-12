// STEP 01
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

  function panel(w, h, x, y, edge, fill, radius = 0.12) {
    const shape = new M.RoundedRectangle({ width: w, height: h, cornerRadius: radius, color: edge, strokeWidth: 2 });
    shape.setFill(fill, 1);
    shape.moveTo(pos(x, y));
    return shape;
  }

  function disc(radius, x, y, color) {
    const shape = new M.Circle({ radius, color, strokeWidth: 1.5 });
    shape.setFill(color, 1);
    shape.moveTo(pos(x, y));
    return shape;
  }

  function roof(x, y, w, color) {
    const shape = new M.Polygon({ vertices: [pos(x - w / 2, y), pos(x, y + 0.46), pos(x + w / 2, y)], color, strokeWidth: 2 });
    shape.setFill(color, 0.8);
    return shape;
  }

  const t = makeTable(ORIG, { plain: true });
  const columns = t.heads.slice(6);
  const cards = ROWS.map((name, r) => cardShape(r, r, ROWC[r], name));
  const width = P ? 7.15 : 11.8;
  const floorY = P ? -2.28 : -2.05;
  const signY = P ? 3.56 : 1.97;
  const repairY = P ? 1.8 : 0.66;
  const workerY = P ? -0.62 : -0.93;
  const slots = [-1, 0, 1].map(j => j * width / 3.5);
  const shopFrame = panel(width, signY - floorY + 0.65, 0, (signY + floorY) / 2, EDGE, PANEL);
  const sign = text('REPAIR WORKSHOP', 31, C.ink, 0, signY, width - 0.6);
  const floor = line(pos(-width / 2 + 0.3, floorY), pos(width / 2 - 0.3, floorY), EDGE, 2);
  const repairs = slots.map((x, j) => {
    const caseWidth = P ? 1.46 : 2.12;
    const shell = panel(caseWidth, 0.76, x, repairY, SOFT, C.card);
    const dial = disc(0.22, x - caseWidth / 4, repairY, SOFT);
    const center = disc(0.12, x - caseWidth / 4, repairY, C.grid);
    const lights = [0.04, 0.24].map(dx => disc(0.059, x + dx, repairY + 0.15, C.amber));
    const feet = [-0.34, 0.34].map(dx => panel(0.18, 0.14, x + dx, repairY - 0.45, EDGE, EDGE, 0.03));
    const label = text(COLS[j], 22, C.amber, x, repairY + 0.67, caseWidth + 0.15);
    return group(shell, dial, center, ...lights, ...feet, label);
  });
  const workers = slots.map((x, j) => {
    const color = ROWC[j];
    const head = disc(0.21, x, workerY + 0.44, color);
    const torso = panel(0.73, 0.51, x, workerY, color, C.card);
    const name = text(ROWS[j], 20, color, x, workerY, 0.35);
    const legs = [-0.17, 0.17].map(dx => line(pos(x + dx, workerY - 0.24), pos(x + dx, workerY - 0.49), color, 4));
    return group(head, torso, name, ...legs);
  });
  const supplyCase = slots.map(x => badge('1 repair', C.green, x, workerY - 0.85, P ? 1.55 : 2.1));
  const demandCase = slots.map(x => badge('1 technician', C.amber, x, repairY - 0.71, P ? 1.75 : 2.2));
  const rowScans = ROWS.map((_, r) => rowBand(r, ROWC[r]));
  const colScans = COLS.map((_, c) => colBand(c, C.amber));
  const supply = ROWS.map((_, r) => badge('1', C.green, RBX, cy(r)));
  const demand = COLS.map((_, c) => badge('1', C.amber, cx(c), CBY));

  await beat(0, () => appear(shopFrame, floor, sign, ...repairs), 1.6, 0.12);
  await beat(1, () => appear(...workers), 1.15, 0.16);
  await beat(2, point(C.ink, ...workers, ...repairs), 1.05, 0.08);
  await beat(3, point(C.amber, sign));
  await beat(4, () => appear(...supplyCase), 1.0, 0.18);
  await beat(5, () => appear(...demandCase), 1.0, 0.18);
  await beat(6, point(C.green, ...supplyCase, ...demandCase), 1.0, 0.07);
  await beat(7, point(C.amber, ...repairs));
  await beat(8, point(C.amber, ...workers));
  await until(S(9));
  await run(remove(...live), dur(9, 0.4) / 2);
  await run([...appear(...t.cells, ...t.heads), ...say('Bids', 'hours per repair')], dur(9, 1.4) / 2);
  await beat(10, point(C.cyan, ...t.marks), 1.1, 0.2);
  await beat(11, point(C.amber, ...columns), 1.1, 0.2);
  await beat(12, () => appear(rowScans[0]));
  await beat(13, () => [...appear(...t.nums[0]), ...say('4, 1, 3', 'hours for A', ROWC[0])], 1.3, 0.18);
  await beat(14, () => [...remove(rowScans[0]), ...appear(rowScans[1], ...t.nums[1]), ...say('2, 0, 5', 'hours for B', ROWC[1])], 1.3, 0.12);
  await beat(15, point(C.pink, t.nums[1][1]));
  await beat(16, point(C.pink, t.marks[1]));
  await beat(17, () => [...remove(rowScans[1]), ...appear(rowScans[2], ...t.nums[2]), ...say('3, 2, 2', 'hours for C', ROWC[2])], 1.3, 0.12);
  await beat(18, () => [...remove(rowScans[2]), ...pulse(C.ink, ...t.nums.flat())], 1.05, 0.04);
  await beat(19, readout('One technician', 'for each repair', C.green));
  await beat(20, readout('Smallest total time', null, C.amber));
  await beat(21, () => pulse(C.amber, ...note));
  await beat(22, readout('Assignment problem', null, C.green));
  await beat(23, point(C.ink, t.marks[0], columns[0]));
  await beat(24, () => appear(...cards), 1.3, 0.22);
  await beat(25, point(C.cyan, cards[0]));
  await beat(26, readout('Card = 1   Empty = 0', null, C.cyan));
  await beat(27, () => [...appear(...rowScans), ...say('1 card per row', null, C.green)], 1.3, 0.16);
  await beat(28, () => [...remove(...rowScans), ...appear(...colScans), ...say('1 card per column', null, C.green)], 1.3, 0.12);
  await beat(29, () => [...remove(...colScans), ...say('Complete plan', null, C.green)]);
  await beat(30, () => appear(rowScans[0]));
  await beat(31, () => [...remove(rowScans[0]), ...appear(colScans[0])]);
  await beat(32, () => [...remove(colScans[0]), ...appear(rowScans[0])]);
  await beat(33, () => [...remove(rowScans[0]), ...pulse(C.green, cards[0])]);
  await beat(34, () => appear(...supply), 0.9, 0.17);
  await beat(35, () => [...pulse(C.green, ...supply), ...say('Supply = 1', 'for each technician', C.green)]);
  await beat(36, () => [...appear(...demand), ...say('Demand = 1', 'for each repair', C.amber)]);
  await beat(37, readout('Transport problem', 'supply and demand', C.violet));
  await beat(38, point(C.amber, ...supply, ...demand));
  await beat(39, readout('Hungarian method', null, C.amber));
  await beat(40, point(C.green, ...cards), 1.1, 0.18);
  await beat(41, point(C.amber, ...cards.map((_, k) => t.nums[k][k])), 0.78, 0.16);

  await finish(41);
}
