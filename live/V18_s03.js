// STEP 03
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
  const Y0 = -1.6; // Room below the axis for the impossible point.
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
  const best = dot(4, 1);
  let bestLab = coord('(4, 1)', 4, 1, -0.75, -0.45);
  const frame = mixerFrame();
  async function setB(b, extra = [], runTime = 1.2) {
    const r = region(b), t = stdTag(b);
    const same = (b >= 5 && reg.__b >= 5);
    r.__b = b;
    await go(move(sl, stdLine(b), runTime), outA(st, 0.3), inA(t, 0.6),
      same ? null : outA(reg, 0.8), same ? null : inA(r, 0.9), ...extra);
    st = t;
    if (!same) reg = r;
  }
  reg.__b = 4;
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
    'b = 4', 'Rich trays?  Slack?');
  const returnedCorner = dot(4, 1);
  const ghost6 = ring(p(6, -1, 0.03), coral);
  const ghost14 = ring(p(1, 4, 0.03), coral);
  const ghostLab = coord('(1, 4)', 1, 4, 0.96, 0.14, coral);
  const path = line(p(2, 3, 0.02), p(5, 0, 0.02), amber, 7);
  const ends = [ring(p(2, 3, 0.04), amber, 0.16), ring(p(5, 0, 0.04), amber, 0.16)];

  await until(S(0));
  await go(inA(base), inA(reg), inA(rl), inA(rt), inA(ml), inA(mt), inA(sl), inA(st), inA(best), inA(bestLab), inA(frame), ...mix('SSSSR'), ...say('(b, 5 − b)', 'when does it work?', amber));

  await until(S(1));
  await go(pulse(best), pulse(sl, teal));

  await until(S(2));
  await setB(5, say('b = 5', 'standard stock', teal));

  await until(S(3));
  await go(...say('5 − 5 = 0', 'rich trays', pink));

  await until(S(4));
  await go(move(best, dot(5, 0), 1), ...relabel('(5, 0)', 5, 0, 0.4, 0.76), ...mix('SSSSS'));

  await until(S(5));
  await go(pulse(best), pulse(bestLab));

  await until(S(6));
  await setB(6, say('b = 6 ?', '', teal));

  await until(S(7));
  await go(...say('5 − 6 = −1', '(6, −1)', coral, coral));

  await until(S(8));
  await go(pulse(note.submobjects[0], coral));

  await until(S(9));
  await go(inA(ghost6), pulse(best));

  await until(S(10));
  await go(...say('b ≤ 5', 'upper end of the range', green));

  await until(S(11));
  await go(pulse(frame, violet));

  await until(S(12));
  await setB(2, [outA(ghost6), ...mix('SS...'), ...say('b = 2', 'standard stock', teal)]);

  await until(S(13));
  await go(...say('5 − 2 = 3', 'spaces for rich trays', pink));

  await until(S(14));
  await go(move(best, dot(2, 3), 1), ...relabel('(2, 3)', 2, 3, -0.72, -0.45), ...mix('SSRRR'));

  await until(S(15));
  await go(pulse(rl, pink), pulse(slot[4], pink));

  await until(S(16));
  await go(...say('Slack', 'unused stock', ink));

  await until(S(17));
  await go(pulse(note.submobjects[0], ink));

  await until(S(18));
  await go(...say('3 − 3 = 0', 'rich-stock slack', green));

  await until(S(19));
  await setB(1, [outA(best), outA(bestLab), ...mix('SRRR.'), ...say('b = 1', 'standard stock', teal)]);
  bestLab = null;

  await until(S(20));
  await go(...say('5 − 1 = 4', 'rich trays needed for a full mixer', pink));

  await until(S(21));
  await go(pulse(rl, pink), pulse(rt, pink));

  await until(S(22));
  await go(...say('3 − 4 = −1', 'rich-stock slack', coral, coral));

  await until(S(23));
  await go(pulse(note.submobjects[0], coral));

  await until(S(24));
  await go(inA(ghost14), inA(ghostLab), ...mix('SRRRX'));

  await until(S(25));
  await go(pulse(ghost14, coral), pulse(slot[4], coral));

  await until(S(26));
  await go(outA(ghost14), outA(ghostLab), ...mix('SRRR.'), ...say('Rich-stock slack', '', ink));

  await until(S(27));
  await go(...say('3', 'rich stock available', pink));

  await until(S(28));
  await go(...say('3 − (5 − b)', 'rich-stock slack', pink));

  await until(S(29));
  await go(...say('3 − 5 + b', 'rich-stock slack', pink));

  await until(S(30));
  await go(...say('−2 + b', 'rich-stock slack', pink));

  await until(S(31));
  await go(...say('b − 2', 'rich-stock slack', green));

  await until(S(32));
  await setB(2, [...mix('SSRRR'), ...say('2 − 2 = 0', 'rich-stock slack', green)]);

  await until(S(33));
  await setB(4, [outA(note), ...mix('.....')], 0.75);
  note = null;
  const backdrop = [...visible];
  await go(...backdrop.map(m => outA(m, 0.35)));
  await go(...turn.parts.map(m => inA(m, 0.35)), ...turn.dots.map(m => inA(m, 0.35)));

  await until(S(34));
  await countdown(turn, 34);

  await until(S(35));
  await go(...turn.parts.map(m => outA(m)));
  await go(...backdrop.map(m => inA(m, 0.4)), inA(returnedCorner), ...mix('SSSSR'), ...relabel('(4, 1)', 4, 1, -0.75, -0.42), ...say('5 − 4 = 1', 'rich tray', pink));

  await until(S(36));
  await go(...say('3 − 1 = 2', 'units of rich-stock slack', green));

  await until(S(37));
  await go(...say('4 − 2 = 2', 'same slack from the rule', green));

  await until(S(38));
  await go(...say('b − 2 ≥ 0', 'slack must be nonnegative', green));

  await until(S(39));
  await go(...say('b ≥ 2', 'lower end of the range', green));

  await until(S(40));
  await go(pulse(rl, pink), pulse(ml, violet));

  await until(S(41));
  await go(...say('b ≥ 2', 'rich-stock limit', pink));

  await until(S(42));
  await go(...say('b ≤ 5', 'mixer limit', violet));

  await until(S(43));
  await go(...say('2 ≤ b ≤ 5', 'range of the moving corner', amber));

  await until(S(44));
  await go(drawA(path, 0.9), ...ends.map(e => inA(e)));

  await until(S(45));
  await go(pulse(path));

  await until(S(46));
  await go(...say('+1 standard', '−1 rich', teal, pink));

  await until(S(47));
  await go(...say('3 − 2 = 1 coin', '', green));

  await until(S(48));
  await go(...say('Shadow price', '1 coin per extra unit here', green));

  await until(S(49));
  await go(...say('Extra profit', 'from one more unit of stock', green));

  await until(S(50));
  await go(...say('1 coin per unit', 'while b stays between 2 and 5', green));

  await until(S(51));
  await go(pulse(note.submobjects[0], green));

  await until(S(52));
  await go(pulse(frame, violet));

  await until(S(53));
  await go(pulse(note.submobjects[0], green));

  await until(S(54));
  await go(pulse(ends[0]), pulse(ends[1]));

  await until(S(55));
  await go(...say('At the endpoints', 'adding and removing can differ', amber));

  await until(S(56));
  await go(pulse(ends[0]), pulse(ends[1]));

  await until(S(57));
  await go(...say('1 coin per unit', 'while b stays between 2 and 5', green));

  await until(S(58));
  await go(pulse(path), pulse(returnedCorner));

  await until(E(58) - 0.55);
  await clear(0.55);
}

