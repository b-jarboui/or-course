// STEP 05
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

  // ---- the three stock ranges on one big line of b values
  const RW = P ? 7.0 : 11.6, RY = P ? 0.2 : -0.35, RB = 7;
  const rx = v => -RW / 2 + v * RW / RB;
  function rangeBand(a, b, color) {
    const r = new M.Rectangle({ width: rx(b) - rx(a), height: P ? 0.8 : 0.7, color, strokeWidth: 0 });
    r.setFill(color, 0.28);
    return r.moveTo(pt((rx(a) + rx(b)) / 2, RY, -0.01));
  }
  function rangeParts() {
    const axis = [line(pt(rx(0), RY), pt(rx(RB), RY), muted, 2.6), line(pt(rx(RB) - 0.2, RY + 0.14), pt(rx(RB), RY), muted, 2.6),
      line(pt(rx(RB) - 0.2, RY - 0.14), pt(rx(RB), RY), muted, 2.6)];
    for (let v = 0; v <= 6; v++) {
      axis.push(line(pt(rx(v), RY - 0.1), pt(rx(v), RY + 0.1), muted, 2));
      axis.push(label(String(v), pt(rx(v), RY - (P ? 0.72 : 0.62)), 26, (v === 2 || v === 5) ? amber : ink, 0.5, 0.44, true));
    }
    axis.push(label('b = standard stock (units)', pt(0, RY - (P ? 1.4 : 1.25)), 26, teal, RW, 0.48));
    const head = label('Extra profit from one more unit', pt(0, P ? 3.95 : 1.8), 32, ink, FW - 1.2, 0.6);
    const segs = [
      { band: rangeBand(0, 2, cyan), text: label('3 coins', pt(rx(1), RY + (P ? 0.95 : 0.85)), 32, cyan, rx(2) - rx(0) - 0.15, 0.56, true) },
      { band: rangeBand(2, 5, amber), text: label('1 coin', pt(rx(3.5), RY + (P ? 0.95 : 0.85)), 32, amber, rx(5) - rx(2) - 0.15, 0.56, true) },
      { band: rangeBand(5, RB, muted), text: label('0 coins', pt(rx(6), RY + (P ? 0.95 : 0.85)), 32, muted, rx(7) - rx(5) - 0.15, 0.56, true) }
    ];
    const turns = [ring(pt(rx(2), RY, 0.02), amber, 0.17), ring(pt(rx(5), RY, 0.02), amber, 0.17)];
    return { axis: group(...axis), head, segs, turns };
  }

  const base = axes();
  let reg = region(5);
  const rl = richLine(), rt = richTag(), ml = mixLine(), mt = mixTag();
  const sl = stdLine(5);
  let st = stdTag(5);
  const best = dot(5, 0);
  let bestLab = coord('(5, 0)', 5, 0, 0.5, 0.95);
  const frame = mixerFrame();
  function relabel(s, x, y, dx, dy, color = amber) {
    const l = coord(s, x, y, dx, dy, color), a = [outA(bestLab, 0.3), inA(l, 0.6)];
    bestLab = l;
    return a;
  }

  // Brief pulses keep the teacher's prompts tied to the current picture.
  const pulse = (object, color = amber) =>
    new M.Indicate(object, { color, scaleFactor: 1.04, runTime: 0.52 });

  // The V1 practice card, with its twelve dots removed by the narration clock.
  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: C.amber, strokeWidth: 2.2 });
    bg.setFill(C.card, 0.96);
    bg.moveTo([cx, cy, 0]);
    const head = T('YOUR TURN', 30, C.amber);
    head.moveTo([cx, cy + h / 2 - 0.48, 0]);
    const row = (s, y) => {
      const m = T(s, 44, C.ink, true);
      if (m.getWidth() > w - 0.65) m.scale((w - 0.65) / m.getWidth());
      m.moveTo([cx, y, 0]);
      return m;
    };
    const a = row(line1, cy + 0.38);
    const b = row(line2, cy - 0.34);
    const r = 0.30, ry = cy - h / 2 + 0.57;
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

  async function countdown(turn, i) {
    const fades = turn.dots.map(d => outA(d));
    await play(new M.LaggedStart(fades, { lagRatio: 1, runTime: E(i) - S(i) }));
  }

  const turn = turnCard(0, -0.15, P ? 6.9 : 7.0, 3.75,
    '2 standard + 3 rich', 'Profit?  Gain over 9?');
  const r1 = region(1), st1 = stdTag(1);
  const r2 = region(2), st2 = stdTag(2);
  const st6 = stdTag(6);
  const R = rangeParts();
  const knobAt = v => glow(pt(rx(v), RY, 0.05), green, 0.13);
  const knob = knobAt(4);
  let rangeNote;
  function rangeText(s, color) {
    const next = label(s, pt(0, P ? -3.2 : -2.18), 30, color, FW - 1.4, 0.46);
    const animations = [outA(rangeNote), inA(next)];
    rangeNote = next;
    return animations;
  }

  await until(S(0));
  await go(inA(base), inA(reg), inA(rl), inA(rt), inA(ml), inA(mt), inA(sl), inA(st), inA(best), inA(bestLab), inA(frame), ...mix('SSSSS'), ...say('b = 5', '5 standard + 0 rich', teal));

  await until(S(1));
  await go(pulse(sl, teal), pulse(best));

  await until(S(2));
  await go(move(sl, stdLine(6), 1.1), outA(st), inA(st6), ...say('5 → 6', 'standard-stock limit', teal));
  st = st6;

  await until(S(3));
  await go(pulse(ml, violet), pulse(frame, violet));

  await until(S(4));
  await go(...say('5 standard + 0 rich', 'the best plan stays', amber));

  await until(S(5));
  await go(pulse(best), pulse(bestLab));

  await until(S(6));
  await go(...say('Stock: 6    Space: 5', '', ink));

  await until(S(7));
  await go(...say('6 − 5 = 1', 'unused unit of standard stock', muted));

  await until(S(8));
  await go(...say('Standard-stock slack', 'one unused unit', muted));

  await until(S(9));
  await go(...say('5 × 3 = 15', 'coins', teal));

  await until(S(10));
  await go(pulse(note.submobjects[0], amber));

  await until(S(11));
  await go(...say('15 − 15 = 0', '', ink));

  await until(S(12));
  await go(...say('+0 coins', 'from the sixth unit', muted));

  await until(S(13));
  await go(...say('Shadow price = 0', 'above 5 units of stock', muted));

  await until(S(14));
  await go(pulse(sl, teal), pulse(note.submobjects[0], muted));

  await until(S(15));
  await go(pulse(st, teal));

  await until(S(16));
  await go(move(sl, stdLine(1), 1.05), outA(st), inA(st1), outA(reg), inA(r1), outA(best), outA(bestLab), ...say('b = 1', 'standard stock', teal));
  reg = r1; st = st1; bestLab = null;

  await until(S(17));
  const newBest = dot(1, 3);
  await go(inA(newBest), ...relabel('(1, 3)', 1, 3, 0.7, -0.48), ...mix('SRRR.'), ...say('1 standard + 3 rich', '', ink));

  await until(S(18));
  await go(...say('1 + 3 = 4', 'spaces used', violet));

  await until(S(19));
  await go(pulse(frame, violet), ...say('1 space empty', '', violet));

  await until(S(20));
  await go(pulse(sl, teal), pulse(rl, pink));

  await until(S(21));
  await go(...say('1 × 3 = 3', 'coins from standard trays', teal));

  await until(S(22));
  await go(...say('3 × 2 = 6', 'coins from rich trays', pink));

  await until(S(23));
  await go(...say('3 + 6 = 9', 'coins', amber));

  await until(S(24));
  await go(pulse(newBest), pulse(note.submobjects[0]));

  await until(S(25));
  await go(move(sl, stdLine(2), 1), outA(st), inA(st2), outA(reg), inA(r2), ...say('1 → 2', 'standard-stock units', teal));
  reg = r2; st = st2;

  await until(S(26));
  await go(outA(note));
  note = null;
  const backdrop = [...visible];
  await go(...backdrop.map(m => outA(m, 0.35)));
  await go(...turn.parts.map(m => inA(m, 0.35)), ...turn.dots.map(m => inA(m, 0.35)));

  await until(S(27));
  await countdown(turn, 27);

  await until(S(28));
  await go(...turn.parts.map(m => outA(m)));
  await go(...backdrop.map(m => inA(m, 0.35)));
  await go(move(newBest, dot(2, 3), 0.85), ...relabel('(2, 3)', 2, 3, -0.75, -0.45), ...mix('SRRRS'), ...say('2 + 3 = 5', 'the mixer is full', violet));

  await until(S(29));
  await go(...say('6 + 6', '2 × 3 coins and 3 × 2 coins', ink));

  await until(S(30));
  await go(...say('6 + 6 = 12', 'coins', amber));

  await until(S(31));
  await go(...change('Before: 9', 'After: 12', '+3 coins'));

  await until(S(32));
  await go(pulse(note.submobjects[2], green));

  await until(S(33));
  await go(pulse(slot[4], teal), ...say('Fills the empty space', '', teal));

  await until(S(34));
  await go(pulse(slot[1], pink), pulse(slot[2], pink), pulse(slot[3], pink));

  await until(S(35));
  await go(...say('Middle range: +1', 'one rich tray leaves', amber));

  await until(S(36));
  await go(pulse(rl, pink), pulse(ml, violet));

  await until(S(37));
  await go(pulse(slot[4], teal));

  await until(S(38));
  await go(...say('Value = add − give up', 'extra profit from more stock', green));

  await until(S(39));
  await clear(0.46);
  await go(inA(R.head), inA(R.axis), ...R.segs.map(s => inA(s.band)));

  await until(S(40));
  await go(inA(R.segs[0].text));

  await until(S(41));
  await go(inA(R.segs[1].text));

  await until(S(42));
  await go(inA(R.segs[2].text));

  await until(S(43));
  await go(...R.turns.map(t => inA(t)));

  await until(S(44));
  await go(pulse(R.turns[0]), ...rangeText('At 2: add earns 1 · remove costs 3', amber));

  await until(S(45));
  await go(pulse(R.turns[1]), ...rangeText('At 5: add earns 0 · remove costs 1', amber));

  await until(S(46));
  await go(outA(rangeNote), inA(knob));
  rangeNote = null;

  await until(S(47));
  await go(pulse(knob, green), pulse(R.segs[1].text, amber));

  await until(S(48));
  await go(pulse(R.segs[0].text, cyan), pulse(R.segs[1].text, amber), pulse(R.segs[2].text, muted));

  await until(S(49));
  await go(pulse(knob, green));

  await until(S(50));
  await go(pulse(R.head, ink));

  await until(E(50) - 0.55);
  await clear(0.55);
}

