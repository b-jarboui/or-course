// STEP 01
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, FH, C } = L;
  const { cyan, pink, violet, amber, green, ink, muted, grid, card } = C;
  const teal = '#46e2be', coral = '#ff827f', blue = '#60a5fa';
  const pt = (x, y, z = 0) => [x, y, z];
  const group = (...objects) => new M.VGroup(...objects);
  const fadeIn = (m, runTime = 0.6) => new M.FadeIn(m, { runTime });
  const fadeOut = (m, runTime = 0.4) => new M.FadeOut(m, { runTime });
  const draw = (m, runTime = 0.7) => new M.Create(m, { runTime });
  const move = (m, target, runTime = 0.9) => new M.Transform(m, target, { runTime });
  const span = (i, k = 0.6, lo = 0.4, hi = 1.6) => Math.max(lo, Math.min(hi, (E(i) - S(i)) * k));

  // everything on stage is tracked, so the step can always end on an empty stage
  const visible = new Set();
  const inA = (m, d = 0.6) => { if (!m) return null; visible.add(m); return fadeIn(m, d); };
  const outA = (m, d = 0.4) => { if (!m || !visible.has(m)) return null; visible.delete(m); return fadeOut(m, d); };
  const drawA = (m, d = 0.7) => { visible.add(m); return draw(m, d); };
  async function go(...anims) { const a = anims.flat().filter(Boolean); if (a.length) await play(...a); }
  async function clear(d = 0.5) {
    const all = [...visible]; visible.clear();
    note = null; for (let i = 0; i < 5; i++) { slot[i] = null; kinds[i] = ''; }
    if (all.length) await play(...all.map(m => fadeOut(m, d)));
  }

  function line(start, end, color, strokeWidth = 2, opacity = 1) {
    const m = new M.Line({ start, end, color, strokeWidth });
    if (opacity < 1) m.setStrokeOpacity(opacity);
    return m;
  }
  function arrow(start, end, color, width = 3.4, tip = 0.2) {
    const angle = Math.atan2(end[1] - start[1], end[0] - start[0]);
    const wing = o => pt(end[0] - tip * Math.cos(angle + o), end[1] - tip * Math.sin(angle + o));
    return group(line(start, end, color, width), line(wing(0.6), end, color, width), line(wing(-0.6), end, color, width));
  }
  function label(value, position, size, color, width, height = 0.5, mono = false) {
    const t = T(value, size, color, mono, true);
    t.scale(Math.min(1, width / t.getWidth(), height / t.getHeight()));
    return t.moveTo(position);
  }
  function tag(value, position, color, width, size = 21) {
    const m = pill(value, color, P ? size + 2 : size);
    m.scale(Math.min(1, width / m.getWidth(), 0.54 / m.getHeight()));
    return m.moveTo(position);
  }
  function glow(position, color = amber, radius = 0.1) {
    const halo = new M.Dot({ point: position, radius: radius * 2.2, color });
    halo.setFill(color, 0.2);
    halo.setStrokeOpacity(0);
    const core = new M.Dot({ point: position, radius, color });
    return group(halo, core);
  }
  function ring(position, color = coral, radius = 0.17) {
    const c = new M.Circle({ radius, color, strokeWidth: 3 });
    c.setFill(color, 0.12);
    return c.moveTo(position);
  }
  function box(width, height, center, color, fill = card, opacity = 0.92, radius = 0.12, strokeWidth = 2) {
    const r = new M.RoundedRectangle({ width, height, cornerRadius: radius, color, strokeWidth });
    r.setFill(fill, opacity);
    return r.moveTo(center);
  }

  // ---- the bakery graph: x = standard trays (cyan axis), y = rich trays (pink axis)
  const G = P ? { left: -2.55, bottom: -3.1, w: 5.9, h: 6.05 } : { left: -5.85, bottom: -2.04, w: 7.9, h: 4.2 };
  const X1 = 6.4, Y1 = 5.8;
  const Y0 = 0;
  const p = (x, y, z = 0) => pt(G.left + x * G.w / X1, G.bottom + (y - Y0) * G.h / (Y1 - Y0), z);
  function axes() {
    const parts = [];
    for (let n = 1; n <= 6; n++) {
      parts.push(line(p(n, Y0, -0.01), p(n, Y1, -0.01), grid, 1.3, 0.7));
      parts.push(line(p(n, -0.08), p(n, 0.08), cyan, 2));
      parts.push(label(String(n), pt(p(n, 0)[0], p(0, 0)[1] - 0.26), 22, cyan, 0.45, 0.36, true));
    }
    for (let n = Math.ceil(Y0); n <= 5; n++) {
      if (n === 0) continue;
      parts.push(line(p(0, n, -0.01), p(X1, n, -0.01), grid, 1.3, 0.7));
      parts.push(label(String(n), pt(G.left - 0.25, p(0, n)[1]), 22, pink, 0.45, 0.36, true));
    }
    const yName = label('Rich trays, y', pt(0, 0), 26, pink, G.h - 0.4, 0.5);
    yName.rotate(Math.PI / 2);
    yName.moveTo(pt(G.left - 0.78, G.bottom + G.h / 2));
    parts.push(line(p(0, 0), p(X1, 0), cyan, 3.2), line(p(0, Y0), p(0, Y1), pink, 3.2),
      label('0', pt(G.left - 0.23, p(0, 0)[1] - 0.26), 22, muted, 0.4, 0.36, true),
      label('Standard trays, x', pt(G.left + G.w / 2, G.bottom - 0.66), 26, cyan, G.w, 0.5), yName);
    return group(...parts);
  }
  const num = v => String(v);
  const stdLine = b => line(p(b, Y0, 0.01), p(b, Y1 - 0.12, 0.01), teal, 3.8);
  const stdTag = (b, text) => tag(text || `x ≤ ${num(b)}`, p(b + (b < 1.6 ? (P ? 0.95 : 0.75) : 0), Y1 - 0.33, 0.02), teal, 1.35);
  const richLine = () => line(p(0, 3, 0.01), p(X1, 3, 0.01), pink, 3.6);
  const richTag = () => tag('y ≤ 3', p(0.55, 3.45, 0.02), pink, 0.95);
  const mixLine = () => line(p(0, 5, 0.01), p(5, 0, 0.01), violet, 3.8);
  const mixTag = () => tag('x + y ≤ 5', p(0.62, 5.42, 0.02), violet, 1.15);
  function region(b) {
    let v;
    if (b <= 2) v = [[0, 0], [b, 0], [b, 3], [0, 3]];
    else if (b < 5) v = [[0, 0], [b, 0], [b, 5 - b], [2, 3], [0, 3]];
    else v = [[0, 0], [5, 0], [2, 3], [0, 3]];
    const m = new M.Polygon({ vertices: v.map(([x, y]) => p(x, y, -0.005)), color: blue, strokeWidth: 0 });
    m.setFill(blue, 0.2);
    return m;
  }
  const dot = (x, y, color = amber, r = 0.1) => glow(p(x, y, 0.03), color, r);
  const coord = (s, x, y, dx, dy, color = amber) => label(s, p(x + dx, y + dy, 0.03), 26, color, 1.7, 0.45, true);

  // ---- the small mixer beside the graph: 5 spaces, teal = standard tray, pink = rich tray
  const MX = P ? { c: [0, 4.0], w: 0.92, h: 0.62 } : { c: [4.6, 1.12], w: 0.66, h: 0.82 };
  function mixerFrame() {
    const W = 5 * MX.w + 0.18, H = MX.h + 0.18;
    const parts = [box(W, H, pt(MX.c[0], MX.c[1], -0.01), violet, card, 0.9, 0.12, 2.6)];
    for (let k = 1; k <= 4; k++) {
      const x = MX.c[0] + (k - 2.5) * MX.w;
      parts.push(line(pt(x, MX.c[1] - MX.h / 2), pt(x, MX.c[1] + MX.h / 2), grid, 1.4));
    }
    if (!P) parts.push(label('Mixer: 5 spaces', pt(MX.c[0], MX.c[1] + H / 2 + 0.27), 22, violet, 3, 0.4));
    const y = MX.c[1] - H / 2 - 0.3, x = MX.c[0];
    const sq = (c, at) => box(0.24, 0.24, pt(at, y), c, c, 0.85, 0.04, 1);
    parts.push(sq(teal, x - 1.6), label('standard', pt(x - 0.88, y), 20, teal, 1.15, 0.36),
      sq(pink, x + 0.42), label('rich', pt(x + 0.86, y), 20, pink, 0.7, 0.36));
    return group(...parts);
  }
  const slot = [null, null, null, null, null], kinds = ['', '', '', '', ''];
  function tray(color, i, frac = 1, top = false, ghost = false) {
    const full = MX.h * 0.82, hgt = full * frac - (frac < 1 ? 0.02 : 0);
    const base = MX.c[1] - full / 2;
    const cy = top ? base + full - hgt / 2 : base + hgt / 2;
    const r = new M.RoundedRectangle({ width: MX.w * 0.76, height: hgt, cornerRadius: 0.06, color: ghost ? coral : color, strokeWidth: ghost ? 2.4 : 1.2 });
    r.setFill(color, ghost ? 0.28 : 0.85);
    return r.moveTo(pt(MX.c[0] + (i - 2) * MX.w, cy, 0.01));
  }
  function makeTray(k, i) {
    if (k === 'S') return tray(teal, i);
    if (k === 'R') return tray(pink, i);
    if (k === 'X') return tray(pink, i, 1, false, true);
    if (k === 'H') return group(tray(pink, i, 0.5, false), tray(teal, i, 0.5, true));
    return null;
  }
  // mix('SSSSR') -> animations that change only the spaces that differ
  function mix(code) {
    const a = [];
    for (let i = 0; i < 5; i++) {
      const k = code[i] === '.' ? '' : code[i];
      if (kinds[i] === k) continue;
      if (slot[i]) a.push(outA(slot[i], 0.4));
      slot[i] = makeTray(k, i); kinds[i] = k;
      if (slot[i]) a.push(inA(slot[i], 0.55));
    }
    return a;
  }

  // ---- the calculation spot: right of the graph (laptop) or under it (phone)
  const NX = P ? 0 : 4.6, NY = P ? -4.3 : -0.6, NW = P ? 7.2 : 3.95;
  let note = null;
  function setNote(g) { const a = []; if (note) a.push(outA(note, 0.3)); note = g; a.push(inA(g, 0.5)); return a; }
  function say(big, small, color = ink, smallColor = muted) {
    const parts = [label(big, pt(NX, NY, 0.02), 40, color, NW, 0.7, true)];
    if (small) parts.push(label(small, pt(NX, NY - (P ? 0.68 : 0.66), 0.02), 25, smallColor, NW, 0.46));
    return setNote(group(...parts));
  }
  // before -> after with a gain arrow
  function change(a, b, gain, color = green) {
    if (P) {
      const y = NY - 0.3;
      return setNote(group(tag(a, pt(-2.25, y, 0.02), amber, 2.6, 24), arrow(pt(-0.85, y), pt(0.85, y), color, 3.4, 0.2),
        label(gain, pt(0, y + 0.45, 0.02), 26, color, 1.9, 0.44, true), tag(b, pt(2.25, y, 0.02), amber, 2.6, 24)));
    }
    return setNote(group(tag(a, pt(NX, NY + 0.45, 0.02), amber, 2.6, 24), arrow(pt(NX, NY + 0.05), pt(NX, NY - 0.55), color, 3.4, 0.2),
      label(gain, pt(NX + 1.15, NY - 0.25, 0.02), 26, color, 1.6, 0.44, true), tag(b, pt(NX, NY - 0.95, 0.02), amber, 2.6, 24)));
  }

  // ---- part A: the big mixer in the bakery
  const BM = P ? { c: [0, 2.35], w: 1.3, h: 1.3 } : { c: [0, 0.72], w: 1.3, h: 1.42 };
  const bigFrame = (() => {
    const W = 5 * BM.w + 0.24, H = BM.h + 0.24;
    const parts = [box(W, H, pt(BM.c[0], BM.c[1], -0.01), violet, card, 0.92, 0.16, 3)];
    for (let k = 1; k <= 4; k++) {
      const x = BM.c[0] + (k - 2.5) * BM.w;
      parts.push(line(pt(x, BM.c[1] - BM.h / 2), pt(x, BM.c[1] + BM.h / 2), grid, 1.6));
    }
    parts.push(label('Mixer: 5 trays', pt(BM.c[0], BM.c[1] + H / 2 + 0.32), 30, violet, 4, 0.52));
    return group(...parts);
  })();
  const bigTray = (color, i) => {
    const r = new M.RoundedRectangle({ width: BM.w * 0.78, height: BM.h * 0.84, cornerRadius: 0.1, color, strokeWidth: 1.5 });
    r.setFill(color, 0.85);
    return r.moveTo(pt(BM.c[0] + (i - 2) * BM.w, BM.c[1], 0.01));
  };
  const bigTrays = [0, 1, 2, 3].map(i => bigTray(teal, i)).concat([bigTray(pink, 4)]);
  const under = BM.c[1] - BM.h / 2 - 0.42;
  const trayNames = group(label('standard', pt(BM.c[0] - 0.5 * BM.w, under), 24, teal, 2.4, 0.42),
    label('rich', pt(BM.c[0] + 2 * BM.w, under), 24, pink, 1.2, 0.42));
  const chipY = P ? [0.6, -0.13, -0.86] : [-1.08, -1.08, -1.08];
  const chipX = P ? [0, 0, 0] : [-4.3, 0, 4.3];
  const chipW = P ? 6.4 : 3.9;
  const chip = (s, k, color) => tag(s, pt(chipX[k], chipY[k]), color, chipW, 22);
  const calcY = P ? -2.0 : -1.72;
  let calc = null;
  function calcA(s, color = ink) {
    const a = [];
    if (calc) a.push(outA(calc, 0.3));
    calc = label(s, pt(0, calcY), 44, color, FW - 1.6, 0.72, true);
    a.push(inA(calc, 0.5));
    return a;
  }

  // Brief pulses keep the teacher's prompts tied to the current picture.
  const pulse = (object, color = amber) =>
    new M.Indicate(object, { color, scaleFactor: 1.04, runTime: 0.52 });

  // Keep the two decision labels, objective and constraints independently readable.
  function model(xName, yName, xProfit, yProfit, xLimit, yLimit, capacity) {
    const w = P ? 6.9 : 8.6;
    const h = P ? 7.8 : 4.85;
    const top = P ? 3.55 : 1.75;
    const center = top - h / 2 + 0.58;
    const shell = box(w, h, pt(0, center, -0.01), violet, card, 0.96);
    const row = (s, i, color) => label(s, pt(0, top - i * (P ? 1.1 : 0.58)),
      P ? 35 : 34, color, w - 0.8, 0.49, i >= 3);
    const x = row(xName, 0, cyan);
    const y = row(yName, 1, pink);
    const goalRow = 2.2;
    const earnsX = label(`${xProfit}x`, pt(-w * 0.23, top - goalRow * (P ? 1.1 : 0.58)), 38, cyan, w * 0.28, 0.50, true);
    const earnsY = label(`${yProfit}y`, pt(w * 0.23, top - goalRow * (P ? 1.1 : 0.58)), 38, pink, w * 0.28, 0.50, true);
    const objective = row(`Maximize ${xProfit}x + ${yProfit}y`, goalRow, amber);
    const limits = [
      row(`x ≤ ${xLimit}`, 3.3, cyan), row(`y ≤ ${yLimit}`, 4.2, pink),
      row(`x + y ≤ ${capacity}`, 5.1, violet), row('x ≥ 0,  y ≥ 0', 6.0, ink)
    ];
    return { shell, x, y, earnsX, earnsY, objective, limits };
  }

  // Bakery counter, window and inventory are introduced before the algebra.
  const wood = '#a5714d', wall = '#533f43';
  const roomY = P ? 0.95 : 0.0, roomH = P ? 7.1 : 4.7;
  const counterY = roomY - roomH / 2 + 0.25;
  const windowY = P ? 3.35 : 1.68;
  const windowX = P ? -1.7 : -4.55;
  const room = group(
    box(FW - 0.75, roomH, pt(0, roomY, -0.03), wood, wall, 0.86, 0.2),
    box(FW - 0.95, 0.39, pt(0, counterY, -0.02), wood, wood, 0.92),
    box(P ? 2.25 : 2.5, P ? 1.2 : 1.35, pt(windowX, windowY, -0.02), '#d6ae78', '#e0b689', 0.40),
    line(pt(windowX - 1.05, windowY, -0.01), pt(windowX + 1.05, windowY, -0.01), '#d6ae78', 2),
    line(pt(windowX, windowY - 0.59, -0.01), pt(windowX, windowY + 0.59, -0.01), '#d6ae78', 2)
  );
  function displayTray(x, y, color, name) {
    return group(
      box(2.2, 0.64, pt(x, y), color, color, 0.35, 0.10),
      ...[-0.64, 0, 0.64].map(dx =>
        box(0.42, 0.34, pt(x + dx, y, 0.01), '#f4b577', '#b77741', 0.95, 0.09)),
      label(name, pt(x, y - 0.58), 26, color, 2.45, 0.42)
    );
  }
  const standard = displayTray(P ? -1.65 : -2.2, P ? 1.87 : 0.70, teal, 'Standard trays');
  const rich = displayTray(P ? 1.65 : 2.2, P ? 1.87 : 0.70, pink, 'Rich trays');
  const priceS = tag('3 coins / tray', pt(P ? -1.65 : -2.2, P ? 0.78 : -0.38), teal, 2.8);
  const priceR = tag('2 coins / tray', pt(P ? 1.65 : 2.2, P ? 0.78 : -0.38), pink, 2.8);
  const smallMixerY = P ? -0.14 : -0.15;
  const smallMixerX = P ? 0 : 5.0;
  const smallMixer = group(
    box(2.26, 0.64, pt(smallMixerX, smallMixerY), violet, card),
    ...[-0.66, -0.22, 0.22, 0.66].map(dx =>
      line(pt(smallMixerX + dx, smallMixerY - 0.23), pt(smallMixerX + dx, smallMixerY + 0.23), grid, 1.4)),
    label('Mixer', pt(smallMixerX, smallMixerY + 0.56), 24, violet, 2.1, 0.38)
  );
  const limS = chip('Standard stock: 4 trays', 0, teal);
  const limR = chip('Rich stock: 3 trays', 1, pink);
  const limM = chip('Mixer: 5 trays total', 2, violet);
  const limits = P ? [
    tag('Standard stock: 4 trays', pt(0, -0.91), teal, 6.4),
    tag('Rich stock: 3 trays', pt(0, -1.57), pink, 6.4),
    tag('Mixer: 5 trays total', pt(0, -2.23), violet, 6.4)
  ] : [limS, limR, limM];
  const m = model('x = standard trays per day', 'y = rich trays per day', 3, 2, 4, 3, 5);
  const opener = tag('What is one more stock unit worth?', pt(0, 0), amber, FW - 1.3, 27);
  const base = axes(), reg = region(4), reg5 = region(5);
  const sl = stdLine(4), st = stdTag(4), st5 = stdTag(5);
  const rl = richLine(), rt = richTag(), ml = mixLine(), mt = mixTag();
  const best = dot(4, 1), bestLab = coord('(4, 1)', 4, 1, -0.68, -0.46);
  const lab50 = coord('(5, 0)', 5, 0, 0.62, 0.65);
  const frame = mixerFrame();
  const crateY = P ? -4.55 : -0.49;
  const crate = group(
    box(3.50, 1.32, pt(NX, crateY), wood, '#6a4230', 0.94),
    line(pt(NX - 1.57, crateY + 0.38), pt(NX + 1.57, crateY + 0.38), '#d6ae78', 2),
    label('Supplier stock', pt(NX, crateY + 0.13), 28, '#ffe2b6', 2.95, 0.38)
  );
  const crateUnit = label('+1 standard unit', pt(NX, crateY - 0.32), 25, teal, 3.0, 0.34, true);

  await until(S(0));
  await go(inA(opener));

  await until(S(1));
  await go(pulse(opener));

  await until(S(2));
  await go(outA(opener), inA(room));

  await until(S(3));
  await go(inA(standard), inA(rich));

  await until(S(4));
  await go(pulse(standard, teal), pulse(rich, pink));

  await until(S(5));
  await go(inA(priceS));

  await until(S(6));
  await go(inA(priceR));

  await until(S(7));
  await go(pulse(priceS, teal), pulse(priceR, pink));

  await until(S(8));
  await go(inA(smallMixer));

  await until(S(9));
  await go(inA(limits[0]));

  await until(S(10));
  await go(inA(limits[1]));

  await until(S(11));
  await go(inA(limits[2]), pulse(smallMixer, violet));

  await until(S(12));
  await go(pulse(limits[0], teal), pulse(limits[1], pink));

  await until(S(13));
  await go(pulse(limits[0], teal), pulse(standard, teal));

  await until(S(14));
  await go(pulse(priceS, teal), pulse(priceR, pink));

  await until(S(15));
  await go(pulse(standard, teal), pulse(rich, pink));

  await until(S(16));
  await clear(0.45);
  await go(inA(m.shell, 0.48));

  await until(S(17));
  await go(inA(m.x));

  await until(S(18));
  await go(inA(m.y));

  await until(S(19));
  await go(inA(m.earnsX));

  await until(S(20));
  await go(inA(m.earnsY));

  await until(S(21));
  await go(outA(m.earnsX), outA(m.earnsY), inA(m.objective));

  await until(S(22));
  await go(pulse(m.shell, violet));

  await until(S(23));
  await go(inA(m.limits[0]));

  await until(S(24));
  await go(inA(m.limits[1]));

  await until(S(25));
  await go(inA(m.limits[2]));

  await until(S(26));
  await go(inA(m.limits[3]));

  await until(S(27));
  await go(pulse(m.objective), pulse(m.limits[2], violet));

  await until(S(28));
  await clear(0.45);
  await go(inA(room), inA(bigFrame), inA(trayNames));

  await until(S(29));
  await go(...calcA('3 > 2', amber));

  await until(S(30));
  await go(...bigTrays.slice(0, 4).map(t => inA(t, 0.7)));

  await until(S(31));
  await go(...calcA('5 − 4 = 1 space', violet));

  await until(S(32));
  await go(inA(bigTrays[4]), ...calcA('4 standard + 1 rich'));

  await until(S(33));
  await go(...calcA('4 × 3 = 12', teal));

  await until(S(34));
  await go(...calcA('1 × 2 = 2', pink));

  await until(S(35));
  await go(...calcA('12 + 2 = 14 coins', amber));

  await until(S(36));
  await go(...calcA('Best profit: 14 coins', amber));

  await until(S(37));
  await go(pulse(bigFrame, violet));

  await until(S(38));
  await clear(0.5);
  await go(inA(base, 0.7));

  await until(S(39));
  await go(drawA(sl), inA(st));

  await until(S(40));
  await go(drawA(rl), inA(rt));

  await until(S(41));
  await go(drawA(ml), inA(mt));

  await until(S(42));
  await go(inA(reg));

  await until(S(43));
  await go(inA(best), inA(bestLab), ...say('14 coins', 'best plan: (4, 1)', amber));

  await until(S(44));
  await go(pulse(best));

  await until(S(45));
  await go(outA(note), inA(crate));
  note = null;

  await until(S(46));
  await go(inA(crateUnit));

  await until(S(47));
  await go(pulse(crateUnit, teal));

  await until(S(48));
  await go(pulse(crate, teal));

  await until(S(49));
  await go(move(sl, stdLine(5), 1), outA(st), inA(st5), outA(reg), inA(reg5), outA(crate), outA(crateUnit));

  await until(S(50));
  await go(pulse(ml, violet));

  await until(S(51));
  await go(inA(frame), ...mix('SSSSR'));

  await until(S(52));
  await go(...mix('SSSS.'), ...say('−1 rich tray', 'make room in the mixer', pink));

  await until(S(53));
  await go(...mix('SSSSS'), ...say('4 + 1 = 5', 'standard trays', teal));

  await until(S(54));
  await go(...say('1 − 1 = 0', 'rich trays', pink));

  await until(S(55));
  await go(move(best, dot(5, 0), 1), outA(bestLab), inA(lab50));

  await until(S(56));
  await go(...say('5 × 3 = 15', 'coins', teal));

  await until(S(57));
  await go(...say('0 × 2 = 0', 'coins from rich trays', pink));

  await until(S(58));
  await go(...change('Before: 14', 'After: 15', '+1 coin'));

  await until(S(59));
  await go(...say('15 − 14 = 1', 'extra coin', green));

  await until(S(60));
  await go(pulse(note.submobjects[0], green));

  await until(S(61));
  await go(...say('+3 coins?', 'earnings from the new tray', coral, coral));

  await until(S(62));
  await go(pulse(frame, violet));

  await until(S(63));
  await go(...say('−2 coins', 'earnings lost from the rich tray', pink));

  await until(S(64));
  await go(...say('3 − 2 = 1', 'extra coin', green));

  await until(S(65));
  await go(pulse(note.submobjects[0], green));

  await until(S(66));
  await go(pulse(frame, violet));

  await until(S(67));
  await go(pulse(slot[4], teal), pulse(frame, violet));

  await until(S(68));
  await go(...change('Before: 14', 'After: 15', '+1 coin'));

  await until(S(69));
  await go(...say('+3 − 2 = +1', 'gain from the tray swap', green));

  await until(S(70));
  await go(pulse(best), pulse(sl, teal));

  await until(E(70) - 0.55);
  await clear(0.55);
}

