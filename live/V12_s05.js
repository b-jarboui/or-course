// STEP 05
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const { cyan, pink, violet, amber, ink, card } = C;
  const orange = "#f6a354";
  const teal = "#54e4c1";
  const gold = "#fcd34d";
  const red = "#ff7085";
  const grid = "#3b4a70";
  const muted = "#aeb9d4";
  const green = "#86efac";
  const LAST = 85;

  const point = (x, y) => [x, y, 0];
  const offset = ([x, y], dx, dy) => point(x + dx, y + dy);
  const group = (...parts) => new M.VGroup(...parts);
  const live = new Set();
  const enter = (m, runTime = 0.48) => { live.add(m); return new M.FadeIn(m, { runTime }); };
  const leave = (m, runTime = 0.36) => { live.delete(m); return new M.FadeOut(m, { runTime }); };
  const draw = (m, runTime = 0.65) => { live.add(m); return new M.Create(m, { runTime }); };
  const pulse = (m, color) => new M.Indicate(m, { color, scaleFactor: 1.06, runTime: 0.75 });
  const clear = (...objects) => {
    const a = objects.filter(m => m && live.has(m)).map(m => leave(m));
    return a.length ? play(...a) : Promise.resolve();
  };
  async function clearAll(runTime = 0.45) {
    const all = [...live];
    live.clear();
    note = null;
    big = null;
    if (all.length) await play(...all.map(m => new M.FadeOut(m, { runTime })));
  }

  function text(value, at, size, color, maxWidth, maxHeight = 9) {
    const label = T(value, size, color, false, true);
    label.scale(Math.min(1, maxWidth / label.getWidth(), maxHeight / label.getHeight()));
    return label.moveTo(at);
  }
  function tag(value, at, color, maxWidth = 1.55, size = 19) {
    const label = pill(value, color, size);
    if (label.getWidth() > maxWidth) label.scale(maxWidth / label.getWidth());
    return label.moveTo(at);
  }
  function frameBox(w, h, at, color, fill = card, opacity = 0.97, strokeWidth = 2) {
    const r = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.17, color, strokeWidth });
    r.setFill(fill, opacity);
    return r.moveTo(at);
  }
  function ring(w, h, at, color) {
    const r = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.12, color, strokeWidth: 3.5 });
    r.setFill(card, 0);
    return r.moveTo(at);
  }
  const line = (start, end, color, strokeWidth = 3) => new M.Line({ start, end, color, strokeWidth });
  const arrow = (start, end, color) => new M.Arrow({ start, end, color, strokeWidth: 2.8, buff: 0, tipLength: 0.16 });
  function glow(at, color = teal, radius = 0.1) {
    const dot = (r, opacity) => { const d = new M.Dot({ point: at, radius: r, color }); d.setStrokeWidth(0); d.setFill(color, opacity); return d; };
    return group(dot(radius * 2.5, 0.15), dot(radius * 1.65, 0.26), dot(radius, 1));
  }

  // ---------- The bakery graph (same scale and layout as before) ----------
  const xmax = 5.2, ymax = 4;
  const left = P ? -3.14 : -FW / 2 + 1.12;
  const bottom = P ? -2.45 : -1.77;
  const width = P ? 6.05 : 7.62;
  const height = P ? 5.78 : 3.32;
  const at = (x, y) => point(left + width * x / xmax, bottom + height * y / ymax);
  const guideLines = [], labels = [];
  for (let x = 1; x <= xmax; x++) {
    guideLines.push(line(at(x, 0), at(x, ymax), grid, 1));
    labels.push(line(at(x, 0), offset(at(x, 0), 0, -0.09), cyan, 2));
    labels.push(text(String(x), offset(at(x, 0), 0, -0.27), 19, cyan, 0.4));
  }
  for (let y = 1; y <= ymax; y++) {
    guideLines.push(line(at(0, y), at(xmax, y), grid, 1));
    labels.push(line(at(0, y), offset(at(0, y), -0.09, 0), pink, 2));
    labels.push(text(String(y), offset(at(0, y), -0.26, 0), 19, pink, 0.4));
  }
  labels.push(text("0", offset(at(0, 0), -0.24, -0.27), 19, muted, 0.4));
  const guides = group(...guideLines);
  const axes = group(arrow(at(0, 0), offset(at(xmax, 0), 0.18, 0), cyan), arrow(at(0, 0), offset(at(0, ymax), 0, 0.15), pink), ...labels,
    text("Standard trays, x (trays)", offset(at(xmax / 2, 0), 0, -0.68), 25, cyan, width - 0.2),
    text("Rich trays, y (trays)", offset(at(0, ymax), 1.34, P ? 0.46 : 0.4), 24, pink, 2.9));

  const region = new M.Polygon({ vertices: [[0, 0], [4, 0], [4, 1], [2, 3], [0, 3]].map(([x, y]) => at(x, y)), color: teal, strokeWidth: 0 });
  region.setFill(teal, 0.2);
  const xLine = line(at(4, 0), at(4, ymax), cyan);
  const yLine = line(at(0, 3), at(xmax, 3), orange);
  const mixer = line(at(1, 4), at(5, 0), violet);
  const xRule = tag("x = 4", offset(at(4, ymax), -0.52, -0.16), cyan, 0.95);
  const yRule = tag("y = 3", offset(at(xmax, 3), -0.53, 0.27), orange, 0.95);
  const mixerRule = tag("x + y = 5", offset(at(1, ymax), 1.36, -0.11), violet, 1.62);
  const edge = line(at(4, 1), at(2, 3), gold, 7);
  const start = glow(at(4, 1), gold);
  const startLabel = tag("(4, 1)", offset(at(4, 1), 0.62, -0.05), teal, 1.06);
  const endLabel = tag("(2, 3)", offset(at(2, 3), -0.66, -0.3), teal, 1.06);
  const marker = glow(at(4, 1), teal, 0.12);
  const endGlow = glow(at(2, 3), gold);
  const graphParts = [guides, region, axes, xLine, yLine, mixer, xRule, yRule, mixerRule];

  // ---------- Side readout (same style as before) ----------
  const NX = P ? 0 : 4.37, NY = P ? -4.28 : -0.02, NW = P ? 6.1 : 4.22;
  let note = null;
  async function explain(value, color, detail, extra = []) {
    const out = note ? [leave(note)] : [];
    note = null;
    if (value) {
      const frame = frameBox(NW, detail ? 1.47 : 0.9, point(NX, NY), color);
      const headline = text(value, point(NX, NY + (detail ? 0.26 : 0)), 33, color, NW - 0.45);
      note = detail ? group(frame, headline, text(detail, point(NX, NY - 0.3), 23, ink, NW - 0.54)) : group(frame, headline);
      out.push(enter(note));
    }
    await play(...out, ...extra);
  }
  async function setNote(next, ...extra) {
    const out = note ? [leave(note)] : [];
    note = next;
    await play(...out, enter(next), ...extra);
  }

  // ---------- Big centred cards ----------
  const bigCard = (title, detail, color) => {
    const x = P ? 0 : -2.25, y = P ? 1.4 : 0.2, w = P ? 7.0 : 8.0;
    const frame = frameBox(w, 2.2, point(x, y), color, card, 0.97, 2.5);
    return group(frame, text(title, point(x, y + 0.42), 46, color, w - 0.6), text(detail, point(x, y - 0.42), 26, ink, w - 0.6));
  };
  let big = null;
  async function showCard(title, detail, color) {
    const next = bigCard(title, detail, color);
    const out = big ? [leave(big)] : [];
    big = next;
    await play(...out, enter(next));
  }

  // ---------- Centred model card ----------
  function modelCard(title, rows, color = teal) {
    const w = P ? 7.0 : 10.2;
    const pitch = P ? 1.05 : 0.78;
    const h = 1.25 + rows.length * pitch;
    const cy = P ? 0.6 : 0.1;
    const frame = frameBox(w, h, point(0, cy), color);
    const head = text(title, point(0, cy + h / 2 - 0.45), 30, color, w - 0.6);
    const lines = rows.map(([s, c], i) => text(s, point(0, cy + h / 2 - 1.2 - i * pitch), 34, c, w - 0.7, 0.55));
    return { frame, head, lines };
  }

  // ============================================================
  // 0–4: restore the bakery; equal profits
  // ============================================================
  await until(S(0));
  await play(enter(guides), enter(region), enter(axes));
  await play(draw(xLine, 0.6), draw(yLine, 0.6), draw(mixer, 0.6));

  await until(S(1));
  await play(enter(xRule), pulse(xLine, cyan));
  await play(enter(yRule), pulse(yLine, orange));
  await play(enter(mixerRule), pulse(mixer, violet));

  await until(S(2));
  await play(pulse(region, teal));
  await play(draw(edge, 0.9));
  await explain("Gold edge", gold, "the mixer is full");

  await until(S(3));
  await explain("3 coins per tray", amber, "for both tray types");

  await until(S(4));
  await explain("Same profit per tray", amber, "only the total number counts", [pulse(edge, gold)]);

  // ============================================================
  // 5–9: the model, step by step
  // ============================================================
  const model = modelCard("The bakery model", [
    ["x = standard trays,  y = rich trays  (per day)", ink],
    ["Maximize  3x + 3y", amber],
    ["x ≤ 4     y ≤ 3     x + y ≤ 5", violet],
    ["x ≥ 0     y ≥ 0", ink]
  ]);

  await until(S(5));
  await play(...graphParts.concat([edge]).filter(m => live.has(m)).map(m => leave(m, 0.35)), ...(note ? [leave(note)] : []));
  note = null;
  await play(enter(model.frame), enter(model.head));
  await until(S(6));
  await play(enter(model.lines[0]));
  await until(S(7));
  await play(enter(model.lines[1]), pulse(model.lines[1], amber));
  await until(S(8));
  await play(enter(model.lines[2]));
  await until(S(9));
  await play(enter(model.lines[3]));

  // ============================================================
  // 10–15: the full-mixer plan (4, 1)
  // ============================================================
  await until(S(10));
  await play(leave(model.frame), leave(model.head), ...model.lines.map(m => leave(m)));
  await play(...graphParts.map(m => enter(m, 0.5)), enter(edge, 0.5));
  await explain("Full mixer", gold, "5 × 3 = 15 coins", [pulse(edge, gold)]);

  await until(S(11));
  await play(enter(marker), enter(startLabel));
  await explain("Start: (4, 1)", teal, "4 standard, 1 rich");

  await until(S(12));
  await play(pulse(mixer, violet), pulse(mixerRule, violet));
  await explain("4 + 1 = 5", violet, "the mixer is full");

  await until(S(13));
  await explain("Standard trays", cyan, "4 × 3 = 12 coins");
  await until(S(14));
  await explain("Rich trays", pink, "1 × 3 = 3 coins");
  await until(S(15));
  await explain("Profit", amber, "12 + 3 = 15 coins");

  // ============================================================
  // 16–19: the profit row of the tableau at (4, 1)
  // ============================================================
  function gainTable() {
    const h = P ? 1.85 : 2.3;
    const cy = P ? -4.3 : NY;
    const parts = [frameBox(NW, h, point(NX, cy), amber)];
    parts.push(text("Profit row (gains)", point(NX, cy + h / 2 - 0.3), 22, muted, NW - 0.5, 0.3));
    const cols = [[NX - NW / 4, "s1", "standard slack", "0", cyan, gold], [NX + NW / 4, "s3", "mixer slack", "−3", violet, red]];
    const vy = P ? cy - 0.45 : cy - 0.72;
    cols.forEach(([x, n, sub, v, c, vc]) => {
      if (P) {
        parts.push(text(n, point(x - 0.95, cy + 0.15), 28, c, 0.6, 0.4));
        parts.push(text(sub, point(x + 0.35, cy + 0.15), 19, ink, 1.6, 0.28));
      } else {
        parts.push(text(n, point(x, cy + 0.3), 30, c, 1.2, 0.42));
        parts.push(text(sub, point(x, cy - 0.06), 19, ink, NW / 2 - 0.3, 0.28));
      }
      parts.push(text(v, point(x, vy), 40, vc, 1.2, 0.5));
    });
    const rings = cols.map(([x]) => ring(1.25, 0.62, point(x, vy), amber));
    return { body: group(...parts), rings };
  }

  await until(S(16));
  const gt = gainTable();
  await setNote(gt.body);

  await until(S(17));
  await play(enter(gt.rings[0]));
  await play(pulse(gt.rings[0], gold));

  await until(S(18));
  await play(pulse(gt.rings[0], gold), pulse(marker, teal));

  await until(S(19));
  await play(leave(gt.rings[0], 0.3), enter(gt.rings[1]));
  await play(pulse(gt.rings[1], red));
  await until(S(19) + Math.max(0.5, (E(19) - S(19)) * 0.55));
  await play(leave(gt.rings[1], 0.3));
  await explain("No positive gain", green, "15 coins is the best");
  // ============================================================
  // 20–29: standard dough slack enters; ratio test
  // ============================================================
  const slide = arrow(offset(at(3.85, 1.15), -0.05, 0.05), offset(at(2.25, 2.75), 0.05, -0.05), gold);

  await until(S(20));
  await play(pulse(xLine, cyan), pulse(xRule, cyan));
  await explain("Standard slack enters", teal, "s1 becomes basic");

  await until(S(21));
  await explain("Fewer standard trays", cyan, "some standard dough unused");

  await until(S(22));
  await play(draw(slide, 0.8));
  await explain("Mixer stays full", violet, "−1 standard, +1 rich");

  await until(S(23));
  await explain("Gain = 0", amber, "3 − 3 = 0, profit stays 15");

  await until(S(24));
  await explain("Ratio test", amber, "how far can we go?");

  await until(S(25));
  await play(pulse(yLine, orange), pulse(yRule, orange));
  await explain("Rich dough left", orange, "3 − 1 = 2");

  await until(S(26));
  await explain("Rich dough ratio", orange, "2 ÷ 1 = 2");

  await until(S(27));
  await play(pulse(xLine, cyan));
  await explain("Standard trays", cyan, "can fall by 4");

  await until(S(28));
  await explain("Standard ratio", cyan, "4 ÷ 1 = 4");

  await until(S(29));
  await play(pulse(yRule, orange));
  await explain("2 < 4", orange, "rich dough slack leaves");

  // ============================================================
  // 30–35: glide to (2, 3); YOUR TURN
  // ============================================================
  await until(S(30));
  await explain("Move 2 trays", teal, "from standard to rich");

  await until(S(31));
  await explain("Standard trays", cyan, "4 − 2 = 2");

  await until(S(32));
  await explain("Rich trays", pink, "1 + 2 = 3");

  await until(S(33));
  await play(leave(slide), enter(start));
  await play(new M.Transform(marker, glow(at(2, 3), teal, 0.12), { runTime: Math.min(2.2, Math.max(0.8, (E(33) - S(33)) * 0.6)) }));
  await play(enter(endLabel));
  await explain("(4, 1) → (2, 3)", teal, "along the gold edge");

  await until(S(34));
  await explain("Your turn", amber, "plan (2, 3), 3 coins per tray");

  // 35: seven seconds of silence with a countdown ring.
  await until(S(35));
  const TH = P ? 1.95 : 3.7;
  const TY = P ? -4.3 : NY;
  const tx = P ? -0.85 : NX;
  const turnParts = [frameBox(NW + (P ? 0.4 : 0), TH, point(NX, TY), amber)];
  if (P) {
    turnParts.push(
      text("YOUR TURN", point(tx, TY + 0.58), 30, amber, 4.2, 0.4),
      text("(2, 3) · 3 coins each", point(tx, TY + 0.05), 26, teal, 4.2, 0.36),
      text("Total coins = ?", point(tx, TY - 0.52), 34, ink, 4.2, 0.46)
    );
  } else {
    turnParts.push(
      text("YOUR TURN", point(tx, TY + 1.45), 32, amber, NW - 0.4, 0.44),
      text("Plan (2, 3)", point(tx, TY + 0.86), 30, teal, NW - 0.4, 0.42),
      text("3 coins per tray", point(tx, TY + 0.36), 24, ink, NW - 0.4, 0.34),
      text("Total coins = ?", point(tx, TY - 0.18), 34, ink, NW - 0.4, 0.46)
    );
  }
  const ringC = P ? point(2.35, TY) : point(NX, TY - 1.12);
  const ringR = P ? 0.62 : 0.5;
  turnParts.push(text("Think", ringC, 18, muted, ringR * 1.4, 0.26));
  const turn = group(...turnParts);
  const dots = [];
  for (let k = 0; k < 14; k++) {
    const a = Math.PI / 2 - 2 * Math.PI * k / 14;
    const d = new M.Dot({ point: point(ringC[0] + ringR * Math.cos(a), ringC[1] + ringR * Math.sin(a)), radius: 0.06, color: amber });
    d.setFill(amber, 1);
    dots.push(d);
  }
  await setNote(turn, ...dots.map(d => enter(d, 0.25)));
  {
    const s0 = S(35), span = Math.max(0.5, E(35) - s0), fade = Math.min(0.16, span / 40);
    for (let k = 0; k < dots.length; k++) {
      await until(s0 + span * (k + 1) / dots.length - fade);
      await play(leave(dots[k], fade));
    }
  }

  // ============================================================
  // 36–45: check, both plans best, compare with degeneracy
  // ============================================================
  await until(S(36));
  await explain("Standard trays", cyan, "2 × 3 = 6 coins");
  await until(S(37));
  await explain("Rich trays", pink, "3 × 3 = 9 coins");
  await until(S(38));
  await explain("Profit", amber, "6 + 9 = 15 coins, again");

  await until(S(39));
  await play(enter(endGlow), pulse(start, gold));
  await explain("Two best plans", gold, "(4, 1) and (2, 3): 15 coins");

  await until(S(40));
  const mid = glow(at(3, 2), gold, 0.09);
  const midLabel = tag("(3, 2)", offset(at(3, 2), 0.62, 0.12), gold, 1.06);
  await play(enter(mid), enter(midLabel), pulse(edge, gold));
  await explain("Every gold point: 15", gold, "(3, 2): 9 + 6 = 15");

  await until(S(41));
  await play(leave(mid), leave(midLabel));
  await explain("Zero-gain pivot", gold, "moves to another best plan");

  await until(S(42));
  const degen = glow(at(4, 0), muted, 0.1);
  const degenLabel = tag("(4, 0)", offset(at(4, 0), 0.62, 0.3), muted, 1.06);
  await play(enter(degen), enter(degenLabel));
  await explain("Degenerate pivot", muted, "at (4, 0) the plan did not move");

  await until(S(43));
  await play(pulse(start, gold), pulse(endGlow, gold));
  await explain("Zero gain", gold, "can move between best plans");

  await until(S(44));
  await play(pulse(degen, muted));
  await explain("Degenerate", muted, "table changes, plan stays");

  await until(S(45));
  await play(leave(degen), leave(degenLabel), pulse(edge, gold));
  await explain("Good news", green, "two plans, same best profit");

  // ============================================================
  // 46–56: the print shop, drawn before its model
  // ============================================================
  await until(S(46));
  await clearAll(0.45);
  await showCard("A new place", "a small print shop", orange);

  await until(S(47));
  await showCard("Meet the shop", "before any table", orange);

  const Q = P
    ? { poster: [-2.9, 3.6], posterTag: [-1.45, 3.6], cardI: [0.95, 3.6], cardTag: [2.55, 3.6], nameY: 2.78,
        printer: [-1.7, 0.95], pw: 3.6, ph: 2.0, paper: [1.9, 1.2], paperTop: 2.05, paperBot: 0.32,
        thick: [1.9, -1.15], thickLab: -1.95 }
    : { poster: [-5.3, 1.65], posterTag: [-3.95, 1.65], cardI: [-1.75, 1.65], cardTag: [-0.35, 1.65], nameY: 0.88,
        printer: [-4.5, -0.95], pw: 3.2, ph: 1.9, paper: [-1.2, -0.95], paperTop: -0.2, paperBot: -1.75,
        thick: [0.95, -0.95], thickLab: -1.75 };

  function posterIcon([x, y]) {
    const sheet = frameBox(0.82, 1.08, point(x, y), orange, card, 0.97, 2.5);
    const hill = new M.Polygon({ vertices: [point(x - 0.3, y - 0.36), point(x - 0.05, y + 0.02), point(x + 0.1, y - 0.14), point(x + 0.3, y - 0.36)], color: orange, strokeWidth: 1.5 });
    hill.setFill(orange, 0.55);
    const sun = new M.Dot({ point: point(x + 0.17, y + 0.26), radius: 0.09, color: gold });
    return group(sheet, hill, sun);
  }
  function cardIcon([x, y]) {
    const c = frameBox(0.98, 0.64, point(x, y), teal, card, 0.97, 2.5);
    return group(c, line(point(x - 0.3, y + 0.1), point(x + 0.3, y + 0.1), teal, 2), line(point(x - 0.3, y - 0.1), point(x + 0.15, y - 0.1), teal, 2));
  }
  function printerIcon([x, y], w, h) {
    const body = frameBox(w, h, point(x, y), muted, card, 0.97, 2.5);
    const tray = frameBox(w * 0.6, 0.18, point(x, y + h / 2 + 0.06), muted, card, 1, 1.5);
    const slots = [-1, 1].map(s => frameBox(w * 0.34, 0.5, point(x + s * w * 0.22, y - 0.05), violet, violet, 0.12, 2.5));
    const slotLabels = [-1, 1].map(s => text("free slot", point(x + s * w * 0.22, y - 0.05), 17, violet, w * 0.3, 0.24));
    const name = text("PRINTER", point(x, y + h / 2 - 0.3), 22, muted, w - 0.4, 0.3);
    const light = new M.Dot({ point: point(x + w / 2 - 0.25, y + h / 2 - 0.3), radius: 0.07, color: green });
    return { body: group(body, tray, name, light), slots: group(...slots, ...slotLabels) };
  }
  function sheetStack([x, y], n, color, w = 1.15, h = 0.78) {
    const sheets = [];
    for (let i = 0; i < n; i++) sheets.push(frameBox(w, h, point(x + i * 0.12, y + i * 0.12), color, card, 0.97, 2));
    return group(...sheets);
  }

  const poster = posterIcon(Q.poster);
  const cardI = cardIcon(Q.cardI);
  const posterName = text("Poster", point(Q.poster[0], Q.nameY), 24, orange, 1.6, 0.34);
  const cardName = text("Card", point(Q.cardI[0], Q.nameY), 24, teal, 1.6, 0.34);
  const posterCoin = tag("3 coins", point(...Q.posterTag), gold, 1.5, 20);
  const cardCoin = tag("1 coin", point(...Q.cardTag), gold, 1.5, 20);
  const pr = printerIcon(Q.printer, Q.pw, Q.ph);
  const printerLab = text("2 free slots today", point(Q.printer[0], Q.printer[1] - Q.ph / 2 - 0.32), 22, violet, Q.pw, 0.32);
  const paper = sheetStack(Q.paper, 2, orange);
  const paperLab = text("Poster paper", point(Q.paper[0] + 0.06, Q.paperTop), 22, orange, P ? 3.2 : 2.0, 0.32);
  const paperCount = text("2 sheets", point(Q.paper[0] + 0.06, Q.paperBot), 24, ink, 2.0, 0.34);
  const thick = sheetStack(Q.thick, 4, teal, 0.9, 0.6);
  const thickLab = text("Thick card: plenty", point(Q.thick[0] + 0.15, Q.thickLab), 21, teal, P ? 3.3 : 1.8, 0.3);

  await until(S(48));
  await clear(big);
  big = null;
  await play(enter(pr.body, 0.6), enter(pr.slots, 0.6), enter(paper, 0.6), enter(paperLab, 0.6));
  await explain("A small print shop", orange, "one printer, a stack of paper");

  await until(S(49));
  await play(enter(poster), enter(posterName), enter(cardI), enter(cardName));
  await explain("Each day", ink, "how many posters? how many cards?");

  await until(S(50));
  await play(enter(posterCoin), pulse(poster, orange));
  await play(enter(cardCoin), pulse(cardI, teal));
  await explain("Profit", gold, "poster 3 coins, card 1 coin");

  await until(S(51));
  await play(enter(paperCount), pulse(paper, orange));
  await explain("Poster paper", orange, "only 2 sheets today");

  await until(S(52));
  await play(pulse(poster, orange), pulse(paper, orange));
  await explain("1 sheet per poster", orange, "enough for 2 posters");

  await until(S(53));
  await play(enter(thick), enter(thickLab));
  await explain("Cards", teal, "thick card, no poster paper");

  await until(S(54));
  await play(enter(printerLab), pulse(pr.slots, violet));
  await explain("The printer", violet, "2 free slots today");

  await until(S(55));
  await play(pulse(poster, violet), pulse(cardI, violet));
  await explain("1 slot each", violet, "a poster or a card");

  await until(S(56));
  await play(pulse(paper, orange), pulse(pr.body, violet));
  await explain("Two limits", amber, "the paper and the printer");

  // ============================================================
  // 57–63: the print-shop model
  // ============================================================
  const shopModel = modelCard("The print-shop model", [
    ["x = posters,  y = cards  (per day)", ink],
    ["Maximize  3x + y", amber],
    ["Paper:  x ≤ 2", orange],
    ["Printer:  x + y ≤ 2", violet],
    ["x ≥ 0     y ≥ 0", ink]
  ], orange);

  await until(S(57));
  await clearAll(0.45);
  await play(enter(shopModel.frame), enter(shopModel.head));
  await until(S(58));
  await play(enter(shopModel.lines[0]));
  await until(S(59));
  await play(enter(shopModel.lines[1]));
  await until(S(60));
  await play(enter(shopModel.lines[2]));
  await until(S(61));
  await play(enter(shopModel.lines[3]));
  await until(S(62));
  await play(enter(shopModel.lines[4]));
  await until(S(63));
  await play(...shopModel.lines.slice(1, 4).map((m, i) => pulse(m, [amber, orange, violet][i])));

  // ============================================================
  // 64–77: Bland's rule in the print shop
  // ============================================================
  const TX = P ? 0 : -2.3, TYc = P ? 0.7 : 0.25;
  const CW = P ? 1.4 : 1.5, RH = P ? 0.95 : 0.8;
  const colX = j => TX - 2.5 * CW + (j + 0.5) * CW;
  const rowY = i => TYc + 2 * RH - (i + 0.5) * RH;
  const tFrame = frameBox(5 * CW + 0.2, 4 * RH + 0.2, point(TX, TYc), grid, card, 0.97, 2);
  const tRules = [
    line(point(TX - 2.5 * CW, rowY(0) - RH / 2), point(TX + 2.5 * CW, rowY(0) - RH / 2), grid, 2),
    line(point(TX - 2.5 * CW, rowY(3) + RH / 2), point(TX + 2.5 * CW, rowY(3) + RH / 2), grid, 2),
    line(point(colX(0) + CW / 2, rowY(0) + RH / 2), point(colX(0) + CW / 2, rowY(3) - RH / 2), grid, 2)
  ];
  const cell = (i, j, s, c, size = 34) => text(s, point(colX(j), rowY(i)), size, c, CW - 0.18, RH * 0.6);
  const heads = [cell(0, 1, "posters #1", cyan, 22), cell(0, 2, "cards #2", pink, 22), cell(0, 3, "RHS", ink, 24), cell(0, 4, "ratio", amber, 24)];
  const rowNames = [cell(1, 0, "paper #3", orange, 22), cell(2, 0, "printer #4", violet, 22), cell(3, 0, "gain", gold, 24)];
  const body = [
    cell(1, 1, "1", ink), cell(1, 2, "0", ink), cell(1, 3, "2", ink),
    cell(2, 1, "1", ink), cell(2, 2, "1", ink), cell(2, 3, "2", ink),
    cell(3, 1, "+3", gold), cell(3, 2, "+1", gold)
  ];
  const cellRing = (i, j, c) => ring(CW - 0.12, RH - 0.1, point(colX(j), rowY(i)), c);
  const rowRing = (i, c) => ring(5 * CW - 0.06, RH - 0.08, point(TX, rowY(i)), c);
  const colRing = (j, c) => ring(CW - 0.08, 4 * RH - 0.06, point(colX(j), TYc), c);

  await until(S(64));
  await clearAll(0.45);
  await play(enter(tFrame), ...tRules.map(m => enter(m)), enter(heads[0]), enter(heads[1]));
  await explain("Numbers", ink, "posters #1, cards #2", [pulse(heads[0], cyan), pulse(heads[1], pink)]);

  await until(S(65));
  await play(enter(heads[2]), enter(rowNames[0]), enter(rowNames[1]), enter(body[2]), enter(body[5]));
  await explain("Right side", ink, "paper 2, printer 2");

  await until(S(66));
  await play(enter(body[0]), enter(body[1]), enter(body[3]), enter(body[4]));
  const posterCol = colRing(1, cyan);
  await play(enter(posterCol));
  await explain("One poster uses", cyan, "1 sheet and 1 slot");

  await until(S(67));
  await play(leave(posterCol), pulse(rowNames[0], orange), pulse(rowNames[1], violet));
  await explain("Slack numbers", ink, "paper #3, printer #4");

  await until(S(68));
  await play(enter(rowNames[2]), enter(body[6]), enter(body[7]));
  await explain("Both gains positive", gold, "+3 and +1");

  await until(S(69));
  const enterRing = cellRing(0, 1, cyan);
  await play(enter(enterRing), pulse(heads[0], cyan));
  await explain("Bland: smallest number", cyan, "#1 posters enter");

  await until(S(70));
  await play(enter(heads[3]));
  await explain("Ratio test", amber, "more posters: how far?");

  await until(S(71));
  const ratio1 = cell(1, 4, "2", amber);
  await play(enter(ratio1), pulse(body[2], amber));
  await explain("Paper", orange, "2 ÷ 1 = 2");

  await until(S(72));
  const ratio2 = cell(2, 4, "2", amber);
  await play(enter(ratio2), pulse(body[5], amber));
  await explain("Printer", violet, "2 ÷ 1 = 2");

  await until(S(73));
  await play(pulse(ratio1, amber), pulse(ratio2, amber));
  await explain("A tie", amber, "which row leaves?");

  await until(S(74));
  await play(pulse(rowNames[0], orange), pulse(rowNames[1], violet));
  await explain("Bland: smallest number", orange, "#3 is smaller than #4");

  await until(S(75));
  const leaveRing = rowRing(1, orange);
  await play(enter(leaveRing));
  await explain("Paper slack leaves", orange, "same rule, same simple choice");

  await until(S(76));
  await explain("After 2 posters", ink, "paper used up, printer full");

  await until(S(77));
  const zeroNote = cell(2, 3, "0", red);
  await play(leave(body[5]), enter(zeroNote), enter(rowRing(2, violet)));
  await explain("Printer slack = 0", violet, "still basic: degeneracy again");

  // ============================================================
  // 78–85: recap, one card at a time
  // ============================================================
  await until(S(78));
  await clearAll(0.45);
  await showCard("Recap", "the whole lesson", amber);

  await until(S(79));
  await showCard("1. Unbounded", "positive gain, no positive number below", red);

  await until(S(80));
  await showCard("2. Degeneracy", "a ratio tie leaves a basic variable at 0", violet);

  await until(S(81));
  await showCard("3. Cycling", "table changes, plan stays, repeated", orange);

  await until(S(82));
  await showCard("Bland's rule", "smallest number first", orange);

  await until(S(83));
  await showCard("4. Zero-gain move", "maybe another best plan", gold);

  await until(S(84));
  await explain("Try it", teal, "change a limit or a profit");

  await until(S(85));
  await explain("Practise", teal, "link in the description");

  await until(Math.max(S(LAST), E(LAST) - 0.6));
  await clearAll(0.5);
}
