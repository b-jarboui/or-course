// STEP 06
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

  function building(p, clinic = false) {
    const trim = clinic ? green : blue;
    const fascia = at(p, 0, 0.83);
    const parts = [
      line(at(p, -2.72, -1.72), at(p, 2.72, -1.72)),
      box(at(p, 0, -0.33), 4.88, 2.72, trim, C.bg, 1),
      box(at(p, -1.43, -0.57), 1.13, 1.90, trim, C.card, 1, 0.09),
      dot(at(p, -1.07, -0.69), gold, 0.055),
      box(at(p, 0.87, -0.48), 2.72, 1.65, trim, C.card, 1, 0.08),
      line(at(p, -0.45, -0.57), at(p, 2.17, -0.57), trim),
      box(fascia, 5.03, 0.63, trim, C.card, 1, 0.12),
      text(clinic ? "CLINIC" : "SPARE PARTS", at(fascia, clinic ? 0.26 : 0, 0.05), 27, C.ink, 3.7),
    ];
    if (clinic) {
      parts.push(line(at(fascia, -1.56, 0), at(fascia, -1.20, 0), green, 5),
        line(at(fascia, -1.38, -0.18), at(fascia, -1.38, 0.18), green, 5));
    }
    return group(...parts);
  }

  function supply(p, clinic = false) {
    const trim = clinic ? green : blue;
    return group(...[-0.12, 0.79, 1.70].flatMap(x => [-0.91, -0.18].map(y => {
      const c = at(p, x, y);
      return group(
        box(c, 0.62, 0.44, trim, C.bg, 1, 0.08),
        clinic ? group(line(at(c, -0.12, 0), at(c, 0.12, 0), trim),
          line(at(c, 0, -0.12), at(c, 0, 0.12), trim)) : dot(c, trim, 0.081)
      );
    })));
  }

  function calendar(p, start = "TODAY", end = "NEEDED") {
    const x = 1.63;
    return group(
      line(at(p, -x, -0.17), at(p, x, -0.17), blue, 3),
      ...[-x, x].map((u, k) => group(
        box(at(p, u, -0.17), 1.83, 1.40, blue, C.bg, 1),
        line(at(p, u - 0.80, 0.16), at(p, u + 0.80, 0.16), blue),
        text(k ? end : start, at(p, u, -0.30), 20, C.ink, 1.62)
      )),
      text("2 WEEKS", at(p, 0, 0.89), 33, blue, 4)
    );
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

  const price = (title, value, color = green) => card(b, 0.65, title, value, color);
  const other = (title, value, color = blue) => card(b, -0.81, title, value, color);
  await beat(0, { boards: boards(), leftTitle: label(a, "THE PARTS COUNTER"), place: building(a), supply: supply(a) });
  await beat(1, { rightTitle: label(b, "PRICE THE RESERVATION", gold) });
  await beat(2, { right: price("GOAL", "Lower total cost") });
  await beat(3, { rightTitle: label(b, "COST PER PART", gold) });
  await beat(4, { right: price("SHORTAGE", "4 coins", pink) });
  await beat(5, { extra: other("LEFTOVER", "1 coin") });
  await beat(6, {}, ["right", "extra"]);
  await beat(7, { rightTitle: label(b, "RULE 1", blue), right: null, extra: null });
  await beat(8, { right: price("RESERVATION RULE", "Reserve the forecast", blue) });
  await beat(9, { extra: other("WEEK 4 AND WEEK 5", "Forecast 12 parts") });
  await beat(10, { leftTitle: null, place: null, supply: null, left: stock(a, "WEEK 4", 12) });
  await beat(11, {}, ["left"]);
  await beat(12, { left: stock(a, "WEEK 4", 12, 15), extra: null, right: null });
  await beat(13, {}, ["left"]);
  await beat(14, { right: price("DEMAND − RESERVED", "15 − 12 = 3", pink) });
  await beat(15, { left: stock(a, "WEEK 4", 12, 15, true) });
  await beat(16, { extra: other("PRICE OF A SHORTAGE", "4 coins per part", pink) });
  await beat(17, { right: price("SHORTAGE COST", "3 × 4 = 12 coins", pink) });
  await beat(18, {}, ["left"]);
  await beat(19, { extra: other("LEFTOVER COST", "0 × 1 = 0 coins") });
  await beat(20, { right: price("WEEK 4 TOTAL", "12 + 0 = 12 coins") });
  await beat(21, { left: stock(a, "WEEK 5"), right: null, extra: null });
  await beat(22, { left: stock(a, "WEEK 5", 12) });
  await beat(23, { left: stock(a, "WEEK 5", 12, 9) });
  await beat(24, { right: price("RESERVED − DEMAND", "12 − 9 = 3", pink) });
  await beat(25, { left: stock(a, "WEEK 5", 12, 9, true) });
  await beat(26, { extra: other("PRICE OF A LEFTOVER", "1 coin per part") });
  await beat(27, { right: price("LEFTOVER COST", "3 × 1 = 3 coins", pink) });
  await beat(28, { extra: other("SHORTAGE COST", "0 coins") });
  await beat(29, { right: price("WEEK 5 TOTAL", "3 + 0 = 3 coins") });
  await beat(30, { leftTitle: label(a, "COST BY WEEK", gold),
    left: rows(a, ["WEEK 4 · SHORTAGE", "12 coins", pink], ["WEEK 5 · LEFTOVER", "3 coins", blue]) });
  await beat(31, { extra: null, right: price("TWO-WEEK TOTAL", "12 + 3 = 15 coins") });
  await beat(32, { rightTitle: label(b, "RESERVE 12 PER WEEK", green) });
  await beat(33, { left: rows(a, ["WEEK 4 · SHORTAGE", "3 parts → 12 coins", pink], ["WEEK 5 · LEFTOVER", "3 parts → 3 coins", blue]) });
  await beat(34, {}, ["left"]);
  await beat(35, {}, ["leftTitle"]);
  await beat(36, { extra: other("SHORTAGE VS. LEFTOVER", "4 coins vs. 1 coin", pink) });
  await beat(37, {}, ["left", "extra"]);
  await beat(38, {}, ["rightTitle"]);
  await finish(38);
}
