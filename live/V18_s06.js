// STEP 06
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
    calc = null; rnote = null;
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

  // ---- part A: the print shop with three printing spaces
  const PR = P ? { c: [-0.85, 2.4], w: 1.6, h: 1.75, pw: 1.15 } : { c: [-0.9, 0.72], w: 1.9, h: 1.55, pw: 1.25 };
  const printer = (() => {
    const W = 3 * PR.w + 0.24, H = PR.h + 0.24;
    const parts = [box(W, H, pt(PR.c[0], PR.c[1], -0.01), cyan, card, 0.92, 0.16, 3)];
    for (let k = 1; k <= 2; k++) {
      const x = PR.c[0] + (k - 1.5) * PR.w;
      parts.push(line(pt(x, PR.c[1] - PR.h / 2), pt(x, PR.c[1] + PR.h / 2), grid, 1.6));
    }
    parts.push(label('Printer', pt(PR.c[0], PR.c[1] + H / 2 + 0.32), 30, cyan, 4.5, 0.52));
    return group(...parts);
  })();
  const slotX = i => PR.c[0] + (i - 1) * PR.w;
  function poster(kind, x, y, ghost = false) {
    const w = PR.pw, h = PR.h * 0.86;
    if (kind === 'plain') {
      const r = box(w, h, pt(x, y, 0.01), '#cbd5e1', '#94a3b8', 0.75, 0.08, 1.5);
      return group(r, line(pt(x - w * 0.3, y + 0.15, 0.02), pt(x + w * 0.3, y + 0.15, 0.02), '#e2e8f0', 2),
        line(pt(x - w * 0.3, y - 0.12, 0.02), pt(x + w * 0.2, y - 0.12, 0.02), '#e2e8f0', 2));
    }
    const r = box(w, h, pt(x, y, 0.01), ghost ? coral : amber, pink, ghost ? 0.3 : 0.85, 0.08, ghost ? 2.6 : 1.5);
    const sun = new M.Circle({ radius: w * 0.2, color: amber, strokeWidth: 0 });
    sun.setFill(amber, ghost ? 0.35 : 0.95);
    sun.moveTo(pt(x, y + h * 0.15, 0.02));
    const band = box(w * 0.7, h * 0.12, pt(x, y - h * 0.25, 0.02), cyan, cyan, ghost ? 0.35 : 0.9, 0.03, 0);
    return group(r, sun, band);
  }
  const calcY = P ? -2.0 : -2.1;
  let calc = null;
  function calcA(s, color = ink) {
    const a = [];
    if (calc) a.push(outA(calc, 0.3));
    calc = s ? label(s, pt(0, calcY), 44, color, FW - 1.6, 0.72, true) : null;
    if (calc) a.push(inA(calc, 0.5));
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

  const turn = turnCard(0, P ? -2.35 : -0.03, P ? 6.9 : 7.1, 3.75,
    'What is the profit?', '2 × 4 + 1 × 3');
  const wall = '#47435e', timber = '#a88065';
  const shopY = P ? 1.15 : 0.05, shopH = P ? 7.0 : 4.7;
  const shelfY = PR.c[1] - PR.h / 2 - 0.35;
  const extraX = P ? 2.75 : 3.75;
  const room = group(
    box(FW - 0.76, shopH, pt(0, shopY, -0.03), timber, wall, 0.82),
    box(FW - 1.15, 0.26, pt(0, shelfY, -0.02), timber, timber, 0.92),
    box(P ? 1.7 : 2.15, P ? 1.24 : 1.45, pt(extraX, PR.c[1] + 0.65, -0.02), '#a6a9d9', '#b9c5eb', 0.22),
    label('Print shop', pt(extraX, PR.c[1] + 0.65), 26, ink, P ? 1.60 : 2.0, 0.44)
  );
  function paperStack(y, color) {
    return group(...[0, 1, 2].map(k =>
      box(0.86, 0.115, pt(extraX + k * 0.06 - 0.06, y + k * 0.079, 0.01),
        color, card, 0.92, 0.04, 1.45)));
  }
  const sampleY = P ? 0.45 : -1.01;
  const sampleX = P ? -0.78 : -4.95;
  const colourSample = poster('colour', sampleX, sampleY);
  const plainSample = poster('plain', sampleX + 1.55, sampleY);
  const papersPlain = paperStack(PR.c[1] - 0.15, pink);
  const papersColour = paperStack(PR.c[1] - 0.55, cyan);
  const priceC = tag('Colour: 4 coins', pt(P ? -0.83 : -4.95, P ? -0.85 : -1.98), cyan, P ? 1.60 : 1.72);
  const priceP = tag('Plain: 3 coins', pt(P ? 0.83 : -3.35, P ? -0.85 : -1.98), pink, P ? 1.60 : 1.55);
  const plainPaper = tag('Plain paper: 3', pt(P ? 1.64 : 4.65, P ? -1.58 : -0.82), pink, 2.95);
  let colourPaper = tag('Colour paper: 2', pt(P ? -1.64 : 4.65, P ? -1.58 : -1.52), cyan, 2.95);
  const printerLimit = tag('Printer: 3 total', pt(0, P ? -2.29 : -1.52), violet, 3.2);
  const m = model('x = colour posters per day', 'y = plain posters per day', 4, 3, 2, 3, 3);
  const posters = [poster('colour', slotX(0), PR.c[1]), poster('colour', slotX(1), PR.c[1]), poster('plain', slotX(2), PR.c[1])];
  const changePaper = n => {
    const next = tag('Colour paper: ' + n, pt(P ? 0 : 4.65, P ? -0.84 : -1.52), cyan, 3.2);
    const animations = [outA(colourPaper), inA(next)];
    colourPaper = next;
    return animations;
  };
  const extra = poster('colour', extraX, PR.c[1], true);
  const unused = label('On the shelf', pt(extraX, shelfY - 0.28), 22, coral, 2.0, 0.40);
  const R = rangeParts();
  const knobAt = b => glow(pt(rx(b), RY, 0.05), green, 0.16);
  const knob = knobAt(1);
  let rnote;
  function rsay(s, color = ink) {
    const next = label(s, pt(0, P ? -3.2 : -2.15), 30, color, FW - 1.35, 0.49);
    const animations = [outA(rnote), inA(next)];
    rnote = next;
    return animations;
  }

  await until(S(0));
  await go(inA(room));

  await until(S(1));
  await go(pulse(room, cyan));

  await until(S(2));
  await go(inA(printer));

  await until(S(3));
  await go(inA(printerLimit), pulse(printer, violet));

  await until(S(4));
  await go(pulse(printer, violet));

  await until(S(5));
  await go(inA(colourSample), inA(plainSample));

  await until(S(6));
  await go(inA(priceC));

  await until(S(7));
  await go(inA(priceP));

  await until(S(8));
  await go(pulse(priceC, cyan), pulse(priceP, pink));

  await until(S(9));
  await go(inA(papersPlain), inA(plainPaper));

  await until(S(10));
  await go(inA(papersColour), inA(colourPaper));

  await until(S(11));
  await go(pulse(printerLimit, violet), pulse(plainPaper, pink), pulse(colourPaper, cyan));

  await until(S(12));
  await go(pulse(priceC, cyan), pulse(priceP, pink));

  await until(S(13));
  await go(pulse(colourSample, cyan), pulse(plainSample, pink));

  await until(S(14));
  await clear(0.45);
  await go(inA(m.shell, 0.48));

  await until(S(15));
  await go(inA(m.x));

  await until(S(16));
  await go(inA(m.y));

  await until(S(17));
  await go(inA(m.earnsX));

  await until(S(18));
  await go(inA(m.earnsY));

  await until(S(19));
  await go(outA(m.earnsX), outA(m.earnsY), inA(m.objective));

  await until(S(20));
  await go(pulse(m.shell, violet));

  await until(S(21));
  await go(inA(m.limits[0]));

  await until(S(22));
  await go(inA(m.limits[1]));

  await until(S(23));
  await go(inA(m.limits[2]));

  await until(S(24));
  await go(inA(m.limits[3]));

  await until(S(25));
  await go(pulse(m.objective), pulse(m.limits[2], violet));

  await until(S(26));
  await go(pulse(m.shell, violet));

  await until(S(27));
  await go(pulse(m.limits[0], cyan));

  await until(S(28));
  await go(pulse(m.limits[2], violet));

  await until(S(29));
  await clear(0.45);
  await go(inA(room), inA(printer), ...calcA('4 > 3: colour first', cyan));

  await until(S(30));
  await go(inA(posters[0]), inA(posters[1]), ...calcA('Use the colour paper first', cyan));

  await until(S(31));
  await go(inA(posters[2]), ...calcA('2 colour + 1 plain', ink));

  await until(S(32));
  await clear(0.42);
  calc = null;
  await go(...turn.parts.map(m => inA(m, 0.35)), ...turn.dots.map(m => inA(m, 0.35)));

  await until(S(33));
  await countdown(turn, 33);

  await until(S(34));
  await go(...turn.parts.map(m => outA(m)));
  await go(inA(room), inA(printer), ...posters.map(p => inA(p)), ...calcA('2 × 4 = 8', cyan));

  await until(S(35));
  await go(...calcA('1 × 3 = 3', pink));

  await until(S(36));
  await go(...calcA('8 + 3 = 11 coins', amber));

  await until(S(37));
  await go(pulse(calc, amber));

  await until(S(38));
  await go(...changePaper(3), ...calcA('One more colour sheet', cyan));

  await until(S(39));
  const third = poster('colour', slotX(2), PR.c[1]);
  await go(outA(posters[2]), inA(third));
  posters[2] = third;

  await until(S(40));
  await go(...posters.map(p => pulse(p, cyan)));

  await until(S(41));
  await go(...calcA('3 × 4 = 12 coins', amber));

  await until(S(42));
  await go(...calcA('12 − 11 = 1 coin', green));

  await until(S(43));
  await go(pulse(colourPaper, cyan), pulse(calc, green));

  await until(S(44));
  await go(...calcA('+4 colour   −3 plain', ink));

  await until(S(45));
  await go(...calcA('4 − 3 = 1 coin', green));

  await until(S(46));
  await go(...changePaper(4));

  await until(S(47));
  await go(pulse(printer, violet));

  await until(S(48));
  await go(inA(extra), inA(unused), ...calcA('The fourth sheet waits', coral));

  await until(S(49));
  await go(...calcA('12 − 12 = 0', muted));

  await until(S(50));
  await go(...calcA('Shadow price = 0', muted));

  await until(S(51));
  await go(pulse(printer, violet), pulse(calc, muted));

  await until(S(52));
  await go(...calcA('Replace the lower-profit poster', green));

  await until(S(53));
  await go(pulse(printer, violet), pulse(extra, coral));

  await until(S(54));
  await clear(0.46);
  calc = null;
  await go(inA(R.head), inA(R.axis), ...R.segs.map(s => inA(s.band)), ...R.segs.map(s => inA(s.text)));

  await until(S(55));
  await go(...R.turns.map(t => inA(t)));

  await until(S(56));
  await go(inA(knob), ...rsay('b = 1 · 1 standard + 3 rich · 9 coins', cyan));

  await until(S(57));
  await go(move(knob, knobAt(4), 0.93), ...rsay('b = 4 · 4 standard + 1 rich · 14 coins', amber));

  await until(S(58));
  await go(move(knob, knobAt(6), 0.93), ...rsay('b = 6 · 5 standard + 0 rich · 15 coins', muted));

  await until(S(59));
  await go(pulse(R.segs[0].text, cyan));

  await until(S(60));
  await go(...rsay('An empty mixer space adds 3 coins', cyan));

  await until(S(61));
  await go(pulse(R.head, ink));

  await until(S(62));
  await go(...rsay('Extra profit from one more unit of stock', green));

  await until(S(63));
  await go(...rsay('What can we add?  What must we give up?', ink));

  await until(S(64));
  await go(pulse(R.segs[0].text, cyan), pulse(R.segs[1].text, amber), pulse(R.segs[2].text, muted));

  await until(S(65));
  await go(pulse(R.turns[0]), pulse(R.turns[1]));

  await until(S(66));
  await go(...rsay('Buy when the supplier price is below the value', green));

  await until(S(67));
  await go(outA(rnote), move(knob, knobAt(1), 0.55));
  rnote = null;
  await go(move(knob, knobAt(4), 0.55));
  await go(move(knob, knobAt(6), 0.55));

  await until(S(68));
  await go(pulse(R.segs[0].text, cyan), pulse(R.segs[1].text, amber), pulse(R.segs[2].text, muted));

  await until(S(69));
  await go(...rsay('Practise in the application', green));

  await until(E(69) - 0.55);
  await clear(0.55);
}

