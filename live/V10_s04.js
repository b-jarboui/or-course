// STEP 04
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const { cyan, pink, violet, amber, ink, muted, grid } = C;
  const blue = "#60a5fa", green = "#86efac", teal = "#46e2be", red = "#ff6b6b", EDGE = "#415173", PANEL = "#111a30";
  const pt = (x, y, z = 0) => [x, y, z];
  const group = (...o) => new M.VGroup(...o);
  const live = new Set();
  const enter = (o, runTime = 0.6) => { live.add(o); return new M.FadeIn(o, { runTime }); };
  const exit = (o, runTime = 0.4) => { live.delete(o); return new M.FadeOut(o, { runTime }); };
  const draw = (o, runTime = 0.65) => { live.add(o); return new M.Create(o, { runTime }); };
  const pulse = (o, color = ink, scaleFactor = 1.04) => new M.Indicate(o, { color, scaleFactor, runTime: 0.85 });
  const line = (start, end, color, strokeWidth = 2) => new M.Line({ start, end, color, strokeWidth });
  function label(value, position, size, color, width, height = 0.5, mono = false) {
    const text = T(value, size, color, mono, true);
    text.scale(Math.min(1, width / text.getWidth(), height / text.getHeight()));
    return text.moveTo(position);
  }
  function tag(value, position, color, width, size = P ? 23 : 21) {
    const object = pill(value, color, size);
    object.scale(Math.min(1, width / object.getWidth(), 0.54 / object.getHeight()));
    return object.moveTo(position);
  }
  function box(w, h, x, y, fill, { color = fill, strokeWidth = 0, opacity = 1, radius = 0.12 } = {}) {
    const object = new M.RoundedRectangle({ width: w, height: h, cornerRadius: radius, color, strokeWidth });
    object.setFill(fill, opacity);
    return object.moveTo(pt(x, y));
  }
  function glow(position, color, radius = 0.1) {
    const halo = new M.Dot({ point: position, radius: radius * 2.2, color });
    halo.setFill(color, 0.22);
    halo.setStrokeOpacity(0);
    return group(halo, new M.Dot({ point: position, radius, color }));
  }
  let note = null, readout = null;
  const FOOT = P ? -4.93 : -2.55;
  async function say(value, color = ink, extra = []) {
    const a = [...extra];
    if (note) a.push(exit(note, 0.25));
    note = value ? tag(value, pt(0, FOOT), color, FW - 0.8, P ? 25 : 23) : null;
    if (note) a.push(enter(note, 0.5));
    if (a.length) await play(...a);
  }
  const RX = P ? 0 : 4.92, RYo = P ? -5.12 : 0.10, RW = P ? 7.0 : 3.80;
  async function explain(head, detail, color, extra = []) {
    const a = [...extra];
    if (readout) a.push(exit(readout, 0.22));
    readout = group(label(head, pt(RX, RYo + 0.31), 37, color, RW, 0.66),
      label(detail, pt(RX, RYo - 0.34), 25, ink, RW, 0.48));
    a.push(enter(readout, 0.5));
    await play(...a);
  }
  async function clear(runTime = 0.45) {
    const a = [...live].map(o => new M.FadeOut(o, { runTime }));
    live.clear(); note = null; readout = null;
    if (a.length) await play(...a);
  }
  const LAST = 40;
  async function finish() {
    await until(Math.max(S(LAST), E(LAST) - 0.6));
    await clear(0.55);
  }

  const VC = { x: cyan, y: pink, s1: blue, s2: amber, s3: violet };
  const cwCache = {};
  const cw = size => cwCache[size] ??= (T("0".repeat(20), size, ink, true, true).getWidth()
    - T("0".repeat(10), size, ink, true, true).getWidth()) / 10;
  function eqn(str, center, size = 44, maxW = 6) {
    const words = str.split(" "), n = str.length;
    const w = cw(size) * Math.min(1, maxW / (n * cw(size)));
    const k = Math.min(1, maxW / (n * cw(size)));
    let c = 0;
    const parts = words.map(s => {
      const color = VC[s] || (s.startsWith("−") && s.length > 1 ? red : /^[0-9]/.test(s) ? ink : muted);
      const t = T(s, size, color, true, true);
      if (k < 1) t.scale(k);
      t.moveTo(pt(center[0] + (c + s.length / 2 - n / 2) * w, center[1]));
      c += s.length + 1;
      return t;
    });
    return group(...parts);
  }

  // ---------- the graph ----------
  const gl = P ? -2.78 : -5.85, gb = P ? -3.72 : -2.04, gw = P ? 6.10 : 8.55, gh = P ? 7.85 : 4.20, lim = 6.3;
  const p = (x, y, z) => pt(gl + x * gw / lim, gb + y * gh / lim, z);
  function axes() {
    const parts = [];
    for (let n = 1; n <= 6; n++) {
      const v = line(p(n, 0, -0.006), p(n, lim, -0.006), grid); v.setStrokeOpacity(0.78);
      const h = line(p(0, n, -0.006), p(lim, n, -0.006), grid); h.setStrokeOpacity(0.78);
      parts.push(v, h, line(p(n, -0.10), p(n, 0.10), cyan),
        label(String(n), pt(p(n, 0)[0], gb - 0.25), 22, cyan, 0.48, 0.37, true),
        line(p(-0.06, n), p(0.06, n), pink),
        label(String(n), pt(gl - 0.25, p(0, n)[1]), 22, pink, 0.40, 0.37, true));
    }
    const rich = label("Rich trays, y (trays)", pt(0, 0), 28, pink, gh - 0.35, 0.55);
    rich.rotate(Math.PI / 2);
    rich.moveTo(pt(gl - 0.81, gb + gh / 2));
    return group(...parts, line(p(0, 0), p(lim, 0), cyan, 3.2), line(p(0, 0), p(0, lim), pink, 3.2),
      label("0", pt(gl - 0.23, gb - 0.25), 22, muted, 0.4, 0.37, true),
      label("Standard trays, x (trays)", pt(gl + gw / 2, gb - 0.70), 28, cyan, gw, 0.55), rich);
  }
  function graphSet() {
    const r = new M.Polygon({ vertices: [[0, 0], [4, 0], [4, 1], [2, 3], [0, 3]].map(([x, y]) => p(x, y, -0.012)),
      color: teal, strokeWidth: 0 });
    r.setFill(teal, 0.27);
    return {
      axes: axes(), zone: r,
      x4: line(p(4, 0), p(4, lim), cyan, 3.5), x4t: tag("x = 4", p(4, 5.72), cyan, 1.42),
      y3: line(p(0, 3), p(lim, 3), pink, 3.5), y3t: tag("y = 3", p(5.75, 2.55), pink, 1.28),
      mx: line(p(0, 5), p(5, 0), violet, 3.8), mxt: tag("x + y = 5", p(1.04, 4.79), violet, P ? 1.9 : 2.12)
    };
  }
  const graphIn = g => [g.zone, g.axes, g.x4, g.x4t, g.y3, g.y3t, g.mx, g.mxt].map(o => enter(o, 0.8));

  // ---------- 0–7: the origin is a safe corner ----------
  let G = graphSet();
  let origin = glow(p(0, 0), green);
  let oTag = tag("(0, 0)", p(0.9, 0.55), green, 1.2);
  await until(S(0));
  await play(...graphIn(G), enter(origin, 0.8), enter(oTag, 0.8));
  await explain("Start: (0, 0)", "This basis is feasible", green);
  await until(S(1));
  await explain("A safe start", "Every limit is obeyed", green, [pulse(origin, green, 1.3)]);
  await until(S(2));
  await explain("Basic: s1, s2, s3", "The three slack variables", amber);
  await until(S(3));
  await explain("x = 0,   y = 0", "No trays yet", ink, [pulse(oTag, green, 1.1)]);
  await until(S(4));
  await explain("4,   3,   5", "Unused dough and mixer space", ink,
    [pulse(G.x4t, cyan, 1.08), pulse(G.y3t, pink, 1.08), pulse(G.mxt, violet, 1.08)]);
  await until(S(5));
  const axX = line(p(0, 0), p(2.2, 0), cyan, 7), axY = line(p(0, 0), p(0, 2.2), pink, 7);
  await play(draw(axX, 0.6), draw(axY, 0.6));
  await explain("The two axes meet", "x = 0 and y = 0", ink);
  await until(S(6));
  await explain("Corner", "The edge changes direction", green, [new M.Flash(origin, { color: green, flashRadius: 0.35 })]);
  await until(S(7));
  await explain("Left edge + bottom edge", "The border turns here", green,
    [pulse(axY, pink, 1.02), pulse(axX, cyan, 1.02)]);

  // ---------- 8–21: the three slack columns ----------
  const CX = P ? [-2.4, -1.2, 0] : [-2.6, -1.0, 0.6];
  const LX = P ? 1.3 : 2.7, SEP = P ? 0.65 : 1.65, OX = P ? 2.9 : 4.7;
  const HY = P ? 2.6 : 1.45, TY = P ? [1.5, 0.5, -0.5] : [0.6, -0.2, -1.0];
  const left = CX[0] - 0.6, right = LX + 0.6;
  const cols = [{ n: "s1", c: blue }, { n: "s2", c: amber }, { n: "s3", c: violet }];
  const frame = group(
    line(pt(left, HY - 0.42), pt(right, HY - 0.42), EDGE, 2),
    line(pt(SEP, HY + 0.4), pt(SEP, TY[2] - 0.42), EDGE, 2)
  );
  const heads = cols.map((c, k) => label(c.n, pt(CX[k], HY), 40, c.c, 1.1, 0.6, true));
  const limHead = label("limit", pt(LX, HY), 26, muted, 1.2, 0.5);
  const zeros = [], ones = [];
  cols.forEach((c, k) => [0, 1, 2].forEach(r => {
    const one = k === r;
    const t = label(one ? "1" : "0", pt(CX[k], TY[r]), 42, one ? c.c : muted, 0.8, 0.62, true);
    (one ? ones : zeros).push(t);
  }));
  const colBoxes = cols.map((c, k) => box(0.95, TY[0] - TY[2] + 0.85, CX[k], (TY[0] + TY[2]) / 2, c.c,
    { color: c.c, strokeWidth: 2.5, opacity: 0.07, radius: 0.12 }));
  const lims = [4, 3, 5].map((v, r) => label(String(v), pt(LX, TY[r]), 42, ink, 0.8, 0.62, true));
  const reads = ["s1 = 4", "s2 = 3", "s3 = 5"].map((s, r) => eqn(s, pt(OX, TY[r]), 38, P ? 2.0 : 2.4));

  await until(S(8));
  await clear(0.45);
  await play(enter(frame), ...heads.map(h => enter(h)), enter(limHead), ...zeros.map(z => enter(z)),
    ...ones.map(o => enter(o)), ...lims.map(o => enter(o)));
  await until(S(9));
  await play(new M.LaggedStart(colBoxes.map(b => enter(b, 0.5)), { lagRatio: 0.35, runTime: 1.4 }));
  await say("Each slack column: one 1, two 0s", ink);
  await until(S(10));
  await play(new M.LaggedStart(ones.map(o => new M.Indicate(o, { color: ink, scaleFactor: 1.35 })),
    { lagRatio: 0.35, runTime: 1.5 }));
  await until(S(11));
  await play(...colBoxes.map(b => exit(b, 0.35)));
  await say("Each row: exactly one slack variable", amber);
  await until(S(12));
  await say("Read each value straight from its row", ink);
  await until(S(13));
  await play(enter(reads[0], 0.5), pulse(lims[0], blue, 1.25));
  await play(enter(reads[1], 0.5), pulse(lims[1], amber, 1.25));
  await until(S(14));
  await play(enter(reads[2], 0.5), pulse(lims[2], violet, 1.25));
  await until(S(15));
  await say("No calculation: the right side is the answer", green,
    lims.map(o => pulse(o, green, 1.25)));
  await until(S(16));
  await say("ALL-SLACK BASIS", amber, ones.map(o => pulse(o, amber, 1.2)));
  await until(S(17));
  await say("Slack = unused capacity  →  everything unused", amber);
  await until(S(18));
  await say("Every rule is an upper limit: at most", ink);
  await until(S(19));
  await say("Capacities 4, 3, 5: zero or more", green, lims.map(o => pulse(o, green, 1.25)));
  await until(S(20));
  await say("Making nothing obeys every rule", green);
  await until(S(21));
  await say("But: the all-slack basis is not always feasible", red);

  // ---------- 22–29: the hotel case, drawn before its model ----------
  const K = P
    ? {
        bk: [0, 3.35], bw: 6.4, bh: 2.0, roof: 4.75, sign: [0, 3.95],
        price: [[-1.6, 3.05], [1.6, 3.05]], priceW: 2.9,
        ht: [0, -0.55], hw: 6.4, hh: 2.2,
        arrow: [[0, 2.28], [0, 0.62]], trays: [[-0.95, 1.45], [0.95, 1.45]], orderLab: [0, 1.45],
        cards: [[-1.85, -2.45], [1.85, -2.45], [-1.85, -3.65], [1.85, -3.65]], cw: 3.45, ch: 1.0
      }
    : {
        bk: [-4.3, 0.85], bw: 3.6, bh: 2.0, roof: 2.35, sign: [-4.3, 1.5],
        price: [[-4.3, 0.75], [-4.3, 0.2]], priceW: 3.2,
        ht: [4.3, 0.95], hw: 3.6, hh: 2.3,
        arrow: [[-2.3, 0.85], [2.3, 0.85]], trays: [[-0.65, 1.3], [0.65, 1.3]], orderLab: [0, 0.3],
        cards: [[-4.65, -1.3], [-1.55, -1.3], [1.55, -1.3], [4.65, -1.3]], cw: 2.9, ch: 1.0
      };

  const bTop = K.bk[1] + K.bh / 2;
  const bakery = group(
    box(K.bw, K.bh, K.bk[0], K.bk[1], PANEL, { color: amber, strokeWidth: 2, opacity: 0.85, radius: 0.15 }),
    line(pt(K.bk[0] - K.bw / 2 - 0.08, bTop), pt(K.bk[0], K.roof), amber, 3),
    line(pt(K.bk[0], K.roof), pt(K.bk[0] + K.bw / 2 + 0.08, bTop), amber, 3),
    label("BAKERY", pt(K.sign[0], K.sign[1]), 30, amber, 2.6, 0.36)
  );

  const hx = K.ht[0], hy = K.ht[1];
  const windows = [];
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 4; c++) {
      windows.push(box(0.42, 0.32, hx + (c - 1.5) * (K.hw / 4.6), hy + 0.2 - r * 0.5, "#fde68a",
        { color: "#fde68a", strokeWidth: 1, opacity: 0.35, radius: 0.04 }));
    }
  }
  const hotel = group(
    box(K.hw, K.hh, hx, hy, PANEL, { color: teal, strokeWidth: 2, opacity: 0.85, radius: 0.12 }),
    box(K.hw * 0.62, 0.34, hx, hy + K.hh / 2 - 0.3, teal, { color: teal, strokeWidth: 1.5, opacity: 0.18, radius: 0.08 }),
    label("HOTEL", pt(hx, hy + K.hh / 2 - 0.3), 26, teal, K.hw * 0.55, 0.3),
    ...windows
  );
  const breakfast = label("Breakfast every morning", pt(hx, hy - K.hh / 2 + 0.3), 23, ink, K.hw - 0.3, 0.32);

  const delivery = new M.Arrow({ start: pt(...K.arrow[0]), end: pt(...K.arrow[1]), color: teal,
    strokeWidth: 4, buff: 0, tipLength: 0.22 });
  const orderTag = tag("At least 2 trays a day", P ? pt(2.05, K.orderLab[1]) : pt(...K.orderLab), teal, P ? 2.9 : 3.7);
  function smallTray(x, y, color) {
    return group(
      box(0.9, 0.44, x, y, color, { color, strokeWidth: 2.5, opacity: 0.2, radius: 0.08 }),
      box(0.22, 0.24, x - 0.2, y, "#e8bd83", { color: "#f5d4a3", strokeWidth: 1, opacity: 0.95, radius: 0.08 }),
      box(0.22, 0.24, x + 0.2, y, "#e8bd83", { color: "#f5d4a3", strokeWidth: 1, opacity: 0.95, radius: 0.08 })
    );
  }
  const trays = P
    ? [smallTray(-1.15, 1.6, blue), smallTray(-2.25, 1.6, amber)]
    : [smallTray(K.trays[0][0], K.trays[0][1], blue), smallTray(K.trays[1][0], K.trays[1][1], amber)];
  const mixTag = tag("Standard or rich: any mix", P ? pt(-1.7, 0.98) : pt(0, 1.95), ink, P ? 3.1 : 3.9);

  const prices = [
    tag("Standard: 3 coins", pt(...K.price[0]), blue, K.priceW),
    tag("Rich: 2 coins", pt(...K.price[1]), amber, K.priceW)
  ];

  function limitCard(k, head, rule, color) {
    const [x, y] = K.cards[k];
    return group(
      box(K.cw, K.ch, x, y, PANEL, { color, strokeWidth: 2.5, opacity: 0.95, radius: 0.12 }),
      label(head, pt(x, y + 0.2), 23, color, K.cw - 0.25, 0.3),
      label(rule, pt(x, y - 0.18), 30, ink, K.cw - 0.25, 0.38, true)
    );
  }
  const limitCards = [
    limitCard(0, "Blue bin", "at most 4", blue),
    limitCard(1, "Gold bin", "at most 3", amber),
    limitCard(2, "Mixer", "at most 5", violet),
    limitCard(3, "Hotel order", "at least 2", teal)
  ];

  await until(S(22));
  await clear(0.45);
  await play(enter(bakery, 0.7));
  await say("A case where it fails", red);
  await until(S(23));
  await play(new M.Create(delivery, { runTime: 0.7 }), enter(orderTag, 0.6));
  live.add(delivery);
  await until(S(24));
  await play(enter(hotel, 0.7));
  await say("A big customer: the hotel next door", teal);
  await until(S(25));
  await play(enter(breakfast, 0.6), pulse(hotel, teal, 1.02));
  await until(S(26));
  await play(...trays.map(t => enter(t, 0.6)), enter(mixTag, 0.6), pulse(orderTag, teal, 1.06));
  await until(S(27));
  await play(...trays.map(t => exit(t, 0.3)), exit(mixTag, 0.3));
  await play(enter(prices[0], 0.5), enter(prices[1], 0.5));
  await say("Same profits: 3 and 2 coins per tray", amber);
  await until(S(28));
  await play(new M.LaggedStart(limitCards.slice(0, 3).map(c => enter(c, 0.5)), { lagRatio: 0.4, runTime: 1.4 }));
  await say("Same capacities: 4, 3 and 5", ink);
  await until(S(29));
  await play(enter(limitCards[3], 0.6), pulse(orderTag, teal, 1.06));
  await say("Four limits now: three old ones + the hotel order", teal);

  // ---------- 30–36: the order rule breaks the origin ----------
  const QY = P ? [2.4, 1.0, -0.4] : [1.0, -0.1, -1.2];
  const slip = group(
    box(P ? 6.6 : 6.4, 1.75, 0, QY[0] + 0.22, PANEL, { color: teal, strokeWidth: 2.5, opacity: 0.95, radius: 0.16 }),
    label("HOTEL ORDER CARD", pt(0, QY[0] + 0.78), 24, teal, 4.5, 0.34)
  );
  const total = eqn("x + y", pt(0, QY[0] - 0.05), 46, P ? 6.0 : 6);
  const rule = eqn("x + y ≥ 2", pt(0, QY[0] - 0.05), 46, P ? 6.0 : 6);
  const sum = eqn("0 + 0 = 0", pt(0, QY[1]), 46, P ? 6.5 : 6);
  const fail = eqn("0 < 2", pt(0, QY[2]), 46, P ? 6.5 : 6);
  const failTag = tag("FAILS", pt(P ? 0 : 2.6, P ? QY[2] - 0.8 : QY[2]), red, 1.8, 24);

  await until(S(30));
  await clear(0.45);
  await play(enter(slip, 0.6), enter(total, 0.6));
  await say("Total number of trays = x + y", ink);
  await until(S(31));
  await play(exit(total, 0.3), enter(rule, 0.6));
  await until(S(32));
  await play(pulse(rule, amber, 1.12));
  await say("At least = a lower limit, not an upper limit", amber);
  await until(S(33));
  await play(enter(sum, 0.6));
  await until(S(34));
  await play(enter(fail, 0.5), enter(failTag, 0.5));
  await until(S(35));
  await say("The origin breaks this rule: making nothing is not allowed", red, [pulse(failTag, red, 1.15)]);
  await until(S(36));
  await say("Always check feasibility after solving a basis", red);

  // ---------- 37–40: back to the bakery ----------
  await until(S(37));
  await clear(0.45);
  G = graphSet();
  origin = glow(p(0, 0), green);
  oTag = tag("(0, 0)", p(0.9, 0.55), green, 1.2);
  await play(...graphIn(G), enter(origin, 0.8), enter(oTag, 0.8));
  await explain("Rule removed", "Three upper limits again", green);
  await until(S(38));
  await explain("All-slack basis", "A feasible starting corner", green, [pulse(origin, green, 1.3)]);
  await until(S(39));
  await explain("Another corner?", "How do we get there?", amber,
    [pulse(G.x4, cyan, 1.0)]);
  await until(S(40));
  const edge = line(p(0, 0), p(4, 0), amber, 7);
  await play(draw(edge, 0.9));
  await explain("Next: exchange", "One basic for one nonbasic", amber);
  await finish();
}
