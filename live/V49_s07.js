// STEP 07
export default async function (L) {
  const { M, S, E, until, play, T, P, C } = L;
  const blue = C.cyan, gold = C.amber, pink = C.pink, green = C.green;
  const a = P ? [0, 2.30, 0] : [-3.30, -0.17, 0];
  const b = P ? [0, -2.42, 0] : [3.30, -0.17, 0];
  const w = P ? 6.78 : 6.28, h = P ? 4.43 : 4.58;
  const at = (p, x, y) => [p[0] + x, p[1] + y, 0];
  const group = (...items) => new M.VGroup(...items);
  const visible = new Map();

  function box(p, width, height, color = C.grid, fill = C.card, opacity = 1, radius = 0.16) {
    const shape = new M.RoundedRectangle({ width, height, color, strokeWidth: 2, cornerRadius: radius });
    shape.setFill(fill, opacity);
    return shape.moveTo(p);
  }

  function text(s, p, size = 30, color = C.ink, width = w - 0.65, mono = false) {
    const label = T(s, size, color, mono, true);
    if (label.getWidth() > width) label.scale(width / label.getWidth());
    return label.moveTo(p);
  }

  function label(p, s, color = blue) {
    return text(s, at(p, 0, 1.79), 23, color);
  }

  function boards() {
    return group(box(a, w, h), box(b, w, h));
  }

  function line(p, q, color = C.grid, strokeWidth = 2) {
    return new M.Line({ start: p, end: q, color, strokeWidth });
  }

  function dot(p, color, radius = 0.09) {
    const shape = new M.Circle({ radius, color, strokeWidth: 0 });
    shape.setFill(color, 1);
    return shape.moveTo(p);
  }

  function card(p, y, title, value, color = blue) {
    const center = at(p, 0, y);
    return group(
      box(center, w - 0.75, 1.08, color, C.bg, 0.88),
      text(title, at(center, 0, 0.27), 19, color),
      text(value, at(center, 0, -0.14), 35, C.ink, w - 1.08, true)
    );
  }

  function rows(p, ...entries) {
    const ys = entries.length === 3 ? [0.98, -0.25, -1.48] : [0.65, -0.81];
    return group(...entries.map(([title, value, color], k) => card(p, ys[k], title, value, color)));
  }

  async function beat(i, updates = {}, focus = []) {
    await until(S(i));
    const duration = Math.min(0.40, (E(i) - S(i)) * 0.37);
    const leaving = [];
    const animations = [];
    for (const [key, next] of Object.entries(updates)) {
      const previous = visible.get(key);
      if (previous) leaving.push(new M.FadeOut(previous, { runTime: duration }));
      if (next) {
        visible.set(key, next);
        animations.push(new M.FadeIn(next, { runTime: duration }));
      } else {
        visible.delete(key);
      }
    }
    for (const key of focus) {
      if (!Object.hasOwn(updates, key) && visible.has(key)) {
        animations.push(new M.Indicate(visible.get(key), {
          color: gold, scaleFactor: 1.025, runTime: duration
        }));
      }
    }
    if (leaving.length) await play(...leaving);
    if (animations.length) await play(...animations);
  }

  async function finish(i) {
    const duration = Math.min(0.40, (E(i) - S(i)) * 0.30);
    await until(E(i) - duration);
    await play(...Array.from(visible.values(), m => new M.FadeOut(m, { runTime: duration })));
  }

  function stock(p, week, reserve, demand, gap = false, clinic = false) {
    const items = [label(p, week, blue)];
    const max = clinic ? 10 : 15;
    const pitch = (w - 1.35) / max;
    const left = -(max - 1) * pitch / 2;
    for (const [name, amount, color, y] of [["RESERVED", reserve, blue, 0.62], ["DEMAND", demand, gold, -0.75]]) {
      const count = amount ?? 0;
      items.push(text(name + (amount === undefined ? "" : "  " + amount), at(p, 0, y + 0.49), 23, color));
      for (let k = 0; k < max; k++) {
        const extra = gap && reserve !== undefined && demand !== undefined && k < count && k >= Math.min(reserve, demand);
        const shade = extra ? pink : k < count ? color : C.grid;
        items.push(box(at(p, left + k * pitch, y), pitch * 0.79, 0.47, shade, shade,
          k < count ? 0.34 : 0.06, 0.05));
      }
    }
    return group(...items);
  }

  function totals(p, first, second, saving) {
    const entries = first && second ? [first, second] : [first || second];
    const height = 0.40;
    const cap = Math.max(...entries.map(([, value]) => value));
    const x = -2.40;
    const items = [label(p, "TOTAL COST · COINS", gold)];
    entries.forEach(([name, value, color], k) => {
      const y = 0.65 - k * 1.10;
      const size = 3.80 * value / cap;
      items.push(text(name, at(p, -0.35, y + 0.38), 21, color, 4.1));
      items.push(box(at(p, x + size / 2, y - 0.06), size, height, color, color, 0.38, 0.08));
      items.push(text(String(value), at(p, x + size + 0.41, y - 0.05), 27, color, 0.70));
    });
    if (saving) items.push(text(saving, at(p, 0, -1.59), 29, green));
    return group(...items);
  }

  // The V1 practice card keeps its ring and prompt separate from the answer.
  async function yourTurn(i, line1, line2) {
    const p = b, height = 3.52;
    const bg = box(p, w - 0.40, height, gold, C.card, 0.96, 0.22);
    const head = text("YOUR TURN", at(p, 0, height / 2 - 0.44), 30, gold);
    const first = text(line1, at(p, 0, 0.42), 37, C.ink, w - 0.92, true);
    const second = text(line2, at(p, 0, -0.34), 34, C.ink, w - 0.92, true);
    const r = 0.30, y = -height / 2 + 0.54;
    const track = new M.Circle({ radius: r, color: C.grid, strokeWidth: 1.5 });
    track.moveTo(at(p, 0, y));
    const dots = Array.from({ length: 12 }, (_, k) => {
      const angle = Math.PI / 2 - k * Math.PI / 6;
      return dot(at(p, r * Math.cos(angle), y + r * Math.sin(angle)), gold, 0.055);
    });
    const rise = Math.min(0.15, (E(i) - S(i)) * 0.09);
    await until(S(i));
    const prompt = group(bg, head, first, second, track);
    const previous = visible.get("right");
    const oldTitle = visible.get("rightTitle");
    visible.set("right", prompt);
    visible.delete("rightTitle");
    await play(new M.FadeOut(previous, { runTime: rise }), new M.FadeOut(oldTitle, { runTime: rise }));
    await play(new M.FadeIn(prompt, { runTime: rise }),
      ...dots.map(d => new M.FadeIn(d, { runTime: rise })));
    await play(new M.LaggedStart(dots.map(d => new M.FadeOut(d)), {
      lagRatio: 1, runTime: E(i) - S(i) - 2 * rise
    }));
  }

  const price = (title, value, color = green) => card(b, 0.65, title, value, color);
  const other = (title, value, color = blue) => card(b, -0.81, title, value, color);
  const rule1 = ["RESERVE 12", 15, blue], rule2 = ["RESERVE 14", 9, green];
  await beat(0, { boards: boards(), leftTitle: label(a, "ADD A RESERVATION BUFFER"),
    rightTitle: label(b, "RULE 2", green) });
  await beat(1, {}, ["leftTitle"]);
  await beat(2, { right: rows(b, ["SHORTAGE", "4 coins per part", pink], ["LEFTOVER", "1 coin per part", blue]) });
  await beat(3, { left: card(a, 0.65, "UNCHANGED FORECAST", "12 parts", blue) });
  await beat(4, {}, ["left"]);
  await beat(5, { buffer: card(a, -0.81, "RESERVATION BUFFER", "+2 parts", green) });
  await beat(6, { right: price("FORECAST + BUFFER", "12 + 2 = 14") });
  await beat(7, { extra: other("NEW RESERVATION", "14 parts", green) });
  await beat(8, { rightTitle: label(b, "SET THE RULE BEFORE TESTING", green) });
  await beat(9, {}, ["extra"]);
  await beat(10, { leftTitle: null, buffer: null, right: null, extra: null, left: stock(a, "WEEK 4") });
  await beat(11, { left: stock(a, "WEEK 4", undefined, 15) });
  await beat(12, { left: stock(a, "WEEK 4", 14, 15) });
  await beat(13, { right: price("DEMAND − RESERVED", "15 − 14 = 1", pink) });
  await beat(14, { left: stock(a, "WEEK 4", 14, 15, true) });
  await beat(15, { right: price("SHORTAGE COST", "1 × 4 = 4 coins", pink) });
  await beat(16, { extra: other("LEFTOVER COST", "0 coins") });
  await beat(17, { right: price("WEEK 4 TOTAL", "4 + 0 = 4 coins") });
  await beat(18, { extra: other("WEEK 4 · RESERVE 12", "12 coins") });
  await beat(19, {}, ["right", "extra"]);
  await beat(20, { left: stock(a, "WEEK 5"), right: null, extra: null });
  await beat(21, { left: stock(a, "WEEK 5", undefined, 9) });
  await beat(22, { left: stock(a, "WEEK 5", 14, 9) });
  await beat(23, { rightTitle: label(b, "PRICE THE LEFTOVERS", gold), right: price("LEFTOVER RATE", "1 coin per part", blue) });
  await yourTurn(24, "14 − 9 = ? parts", "Leftovers × 1 coin = ?");
  await beat(25, { rightTitle: label(b, "CHECK THE LEFTOVERS", green) });
  await beat(26, { right: price("RESERVED − DEMAND", "14 − 9 = 5", pink) });
  await beat(27, { left: stock(a, "WEEK 5", 14, 9, true) });
  await beat(28, { right: price("LEFTOVER COST", "5 × 1 = 5 coins", pink) });
  await beat(29, { extra: other("SHORTAGE COST", "0 coins") });
  await beat(30, { right: price("WEEK 5 TOTAL", "5 coins") });
  await beat(31, { extra: other("WEEK 5 · RESERVE 12", "3 coins") });
  await beat(32, { leftTitle: label(a, "SAME TWO TARGET WEEKS"), left: null });
  await beat(33, { left: rows(a, ["WEEK 4 · RESERVE 14", "4 coins", pink], ["WEEK 5 · RESERVE 14", "5 coins", blue]) });
  await beat(34, { extra: null, right: price("TWO-WEEK TOTAL", "4 + 5 = 9 coins") });
  await beat(35, { rightTitle: null });
  await beat(36, { right: totals(b, rule1) });
  await beat(37, { right: totals(b, rule1, rule2) });
  await beat(38, {}, ["right"]);
  await beat(39, { right: totals(b, rule1, rule2, "15 − 9 = 6 COINS") });
  await beat(40, {}, ["right"]);
  await beat(41, { left: rows(a, ["ACTUAL DEMAND · WEEK 4", "15 parts", gold], ["ACTUAL DEMAND · WEEK 5", "9 parts", gold]) });
  await beat(42, {}, ["left", "right"]);
  await beat(43, { leftTitle: label(a, "RESULT FROM TWO WEEKS", gold) });
  await beat(44, { left: card(a, 0, "LONGER BACKTEST", "Compare more weeks", blue) });
  await beat(45, { left: rows(a, ["FOR EACH RULE", "Same target weeks", blue], ["FOR EACH FORECAST", "Same cutoff", green]) });
  await beat(46, {}, ["left"]);
  await finish(46);
}
