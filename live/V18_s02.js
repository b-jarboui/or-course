// STEP 02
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

  const base = axes();
  let reg = region(4);
  const rl = richLine(), rt = richTag(), ml = mixLine(), mt = mixTag();
  const sl = stdLine(4);
  let st = stdTag(4);
  const start = dot(4, 1);
  const startLab = coord('(4, 1)', 4, 1, -0.75, -0.45);
  const frame = mixerFrame();

  // Brief pulses keep the teacher's prompts tied to the current picture.
  const pulse = (object, color = amber) =>
    new M.Indicate(object, { color, scaleFactor: 1.04, runTime: 0.52 });

  const c30 = dot(3, 0, ink, 0.09);
  const c30Lab = coord('(3, 0)', 3, 0, -0.68, 0.45, ink);
  const runner = dot(3, 0);
  const lab32 = coord('(3, 2)', 3, 2, 0.62, 0.44);
  const c23 = dot(2, 3, muted, 0.085);
  const lab23 = coord('(2, 3)', 2, 3, -0.63, -0.46, ink);
  const reg3 = region(3), st3 = stdTag(3);
  const tag13 = tag('13 coins', p(4.5, 2.28), amber, 1.55);
  const tag12 = tag('12 coins', p(2.0, 4.0), muted, 1.4);
  const stb = stdTag(3, 'x = b');
  const labB = coord('(b, 5 − b)', 3, 2, 1.02, 0.48);

  await until(S(0));
  await go(inA(base), inA(reg), inA(rl), inA(rt), inA(ml), inA(mt), inA(sl), inA(st), inA(start), inA(startLab), inA(frame), ...mix('SSSSR'), ...say('14 coins', '4 standard + 1 rich', amber));

  await until(S(1));
  await go(pulse(start), pulse(sl, teal));

  await until(S(2));
  await go(...say('4 → 3', 'standard stock', teal));

  await until(S(3));
  await go(move(sl, stdLine(3), 1), outA(st), inA(st3), outA(reg), inA(reg3), outA(start), outA(startLab));
  reg = reg3; st = st3;

  await until(S(4));
  await go(pulse(reg, blue));

  await until(S(5));
  await go(inA(c30), inA(c30Lab), ...mix('SSS..'), ...say('(3, 0)', '3 standard, 0 rich', ink));

  await until(S(6));
  await go(pulse(c30), pulse(frame, violet));

  await until(S(7));
  await go(outA(c30), outA(c30Lab), inA(runner, 0.22));
  await go(move(runner, dot(3, 2), span(7, 0.5, 0.55, 1.4)));

  await until(S(8));
  await go(pulse(runner), pulse(ml, violet));

  await until(S(9));
  await go(...say('3 spaces used', 'by 3 standard trays', teal));

  await until(S(10));
  await go(...say('5 − 3 = 2', 'spaces for rich trays', pink));

  await until(S(11));
  await go(inA(lab32), ...mix('SSSRR'), ...say('(3, 2)', '3 standard + 2 rich', amber));

  await until(S(12));
  await go(pulse(frame, violet));

  await until(S(13));
  await go(inA(c23), inA(lab23));

  await until(S(14));
  await go(pulse(rl, pink), pulse(ml, violet));

  await until(S(15));
  await go(...mix('..RRR'), ...say('3 rich trays', 'all rich stock used', pink));

  await until(S(16));
  await go(...mix('SSRRR'), ...say('5 − 3 = 2', 'spaces for standard trays', teal));

  await until(S(17));
  await go(pulse(c23, ink), pulse(rl, pink));

  await until(S(18));
  await go(pulse(lab32), pulse(lab23, ink));

  await until(S(19));
  await go(...mix('SSSRR'), ...say('3 × 3 = 9', 'coins at (3, 2)', teal));

  await until(S(20));
  await go(...say('2 × 2 = 4', 'coins at (3, 2)', pink));

  await until(S(21));
  await go(inA(tag13), ...say('9 + 4 = 13', 'coins at (3, 2)', amber));

  await until(S(22));
  await go(pulse(c23, ink), ...mix('SSRRR'));

  await until(S(23));
  await go(...say('2 × 3 = 6', 'coins at (2, 3)', teal));

  await until(S(24));
  await go(...say('3 × 2 = 6', 'coins at (2, 3)', pink));

  await until(S(25));
  await go(inA(tag12), ...say('6 + 6 = 12', 'coins at (2, 3)', muted));

  await until(S(26));
  await go(pulse(tag13), ...mix('SSSRR'), ...say('13 > 12', 'best plan: (3, 2)', amber));

  await until(S(27));
  await go(...say('14 coins', 'with 4 stock units', amber));

  await until(S(28));
  await go(...say('13 coins', 'with 3 stock units', amber));

  await until(S(29));
  await go(...change('Before: 14', 'After: 13', '−1 coin', coral));

  await until(S(30));
  await go(pulse(note.submobjects[2], coral));

  await until(S(31));
  await go(pulse(frame, violet), pulse(sl, teal));

  await until(S(32));
  await go(pulse(slot[0], teal), pulse(slot[1], teal), pulse(slot[2], teal));

  await until(S(33));
  await go(...say('3 − 2 = 1 coin', 'lost for each swap', coral));

  await until(S(34));
  await go(pulse(runner), ...say('Moving corner', '(3, 2)', amber));

  await until(S(35));
  await go(pulse(sl, teal), pulse(runner));

  await until(S(36));
  await go(...say('b', '', teal));

  await until(S(37));
  await go(...say('b', 'standard-stock limit', teal));

  await until(S(38));
  await go(...say('4 → 5 → 3', 'values of b so far', teal));

  await until(S(39));
  await go(outA(tag13), outA(tag12), outA(st), inA(stb), pulse(sl, teal));
  st = stb;

  await until(S(40));
  await go(...say('b', 'standard trays used', teal));

  await until(S(41));
  await go(...say('5 − b', 'rich trays in the spaces left', pink));

  await until(S(42));
  await go(outA(lab32), inA(labB), ...say('(b, 5 − b)', 'moving corner', amber));

  await until(S(43));
  await go(...say('5 − 3 = 2', 'test with b = 3', pink));

  await until(S(44));
  await go(pulse(runner), ...say('(3, 2)', 'matches the graph', green));

  await until(S(45));
  await go(pulse(reg, blue));

  await until(S(46));
  await go(pulse(labB), pulse(sl, teal));

  await until(S(47));
  await go(...say('+1 standard', '−1 rich', teal, pink), pulse(frame, violet));

  await until(S(48));
  await go(pulse(labB));

  await until(E(48) - 0.55);
  await clear(0.55);
}

