// STEP 09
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

  function history({ known = 0, cutoff = 0, target = 0, forecast, actual, inputs = [] } = {}) {
    const items = [label(a, "DEMAND BY WEEK", gold)];
    const demand = [10, 14, 10, 15, 9];
    const xs = demand.map((_, k) => (k - 2) * 1.10);
    const baseline = -1.15;
    items.push(line(at(a, -2.73, baseline), at(a, 2.73, baseline)));
    if (cutoff) {
      const edge = (xs[cutoff - 1] + xs[cutoff]) / 2;
      const right = 2.75;
      items.push(box(at(a, (edge + right) / 2, 0), right - edge, 2.38, C.grid, C.bg, 0.94, 0.08));
      items.push(line(at(a, edge, -1.44), at(a, edge, 1.23), blue, 3));
    }
    if (target) items.push(box(at(a, xs[target - 1], -0.04), 0.97, 2.20, blue, C.bg, 0.55, 0.09));
    demand.forEach((value, k) => {
      const x = xs[k], week = k + 1;
      const horizon = week === target;
      const revealed = week <= known || (horizon && actual !== undefined);
      const marked = inputs.includes(week);
      if (revealed || (horizon && forecast !== undefined)) {
        if (revealed) {
          const height = value * 0.086, dx = horizon && forecast !== undefined ? 0.20 : 0;
          items.push(box(at(a, x + dx, baseline + height / 2), dx ? 0.32 : 0.58,
            height, marked ? green : gold, marked ? green : gold, 0.36, 0.06));
          items.push(text(String(value), at(a, x + dx, baseline + height + (dx ? 0.43 : 0.28)), dx ? 17 : 21,
            marked ? green : gold, dx ? 0.36 : 0.72));
        }
        if (horizon && forecast !== undefined) {
          const height = forecast * 0.086, dx = revealed ? -0.20 : 0;
          items.push(box(at(a, x + dx, baseline + height / 2), dx ? 0.32 : 0.58,
            height, blue, blue, 0.30, 0.06));
          items.push(text(String(forecast), at(a, x + dx, baseline + height + 0.24), dx ? 17 : 21, blue, dx ? 0.36 : 0.72));
        }
      }
      items.push(text("W" + week, at(a, x, -1.58), 19, horizon ? blue : C.ink, 0.85));
    });
    return group(...items);
  }

  function ordered(count = 10, selected = [], sign = "", unsorted = false) {
    const values = unsorted ? ["+3", "−1", "+5", "0", "−3", "+2", "+6", "−2", "+4", "+1"]
      : ["−3", "−2", "−1", "0", "+1", "+2", "+3", "+4", "+5", "+6"];
    return group(label(a, unsorted ? "RECORDED HISTORICAL ERRORS" : "ORDERED HISTORICAL ERRORS", gold),
      ...values.slice(0, count).map((value, k) => {
        const center = at(a, (k % 5 - 2) * 1.06, k < 5 ? 0.64 : -0.66);
        const active = selected.includes(k + 1);
        const color = active ? green : sign === "negative" && k < 3 ? pink : sign === "positive" && k > 3 ? blue : C.grid;
        const tile = box(center, 0.94, 1.02, color, active ? green : C.bg, active ? 0.18 : 0.90, 0.09);
        const error = text(value, at(center, 0, unsorted ? 0.03 : -0.13), 31, active ? green : C.ink, 0.87, true);
        return unsorted ? group(tile, error) : group(tile, error,
          text(String(k + 1), at(center, 0, 0.29), 17, active ? green : C.muted));
      }));
  }

  function range(p, extended = true) {
    const y = -0.28;
    const toX = n => (n - 13) * 0.68;
    const items = [label(p, "DEMAND ESTIMATE", blue), line(at(p, -2.68, y), at(p, 2.68, y), C.muted)];
    if (extended) {
      items.push(box(at(p, 0, y), toX(16) - toX(10), 0.64, green, green, 0.22));
      for (const n of [10, 16]) {
        items.push(dot(at(p, toX(n), y), green, 0.105), text(String(n), at(p, toX(n), y - 0.53), 31, green));
      }
    }
    items.push(line(at(p, toX(12), y - 0.34), at(p, toX(12), y + 0.44), blue, 3));
    items.push(text("12", at(p, toX(12), y + 0.75), 35, blue), text("PARTS", at(p, 0, -1.53), 18, C.muted));
    return group(...items);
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

  const rule1 = ["RESERVE 12", 15, blue], rule2 = ["RESERVE 14", 9, green];
  await beat(0, { boards: boards(), leftTitle: label(a, "THE PARTS COUNTER"),
    rightTitle: label(b, "THE RESERVATION DECISION", green) });
  await beat(1, { place: building(a), supply: supply(a) });
  await beat(2, { right: calendar(b, "RESERVE", "NEEDED") });
  await beat(3, { leftTitle: null, place: null, supply: null, left: history({ known: 2, cutoff: 2, inputs: [1, 2] }) });
  await beat(4, {}, ["left"]);
  await beat(5, { left: history({ known: 2, cutoff: 2, target: 4, forecast: 12, inputs: [1, 2] }) });
  await beat(6, { rightTitle: label(b, "FORECAST HORIZON", blue) });
  await beat(7, {}, ["right"]);
  await beat(8, {}, ["left", "rightTitle"]);
  await beat(9, { left: history({ known: 2, cutoff: 2, target: 4, forecast: 12, actual: 15 }),
    rightTitle: label(b, "MEASURE THE FORECAST ERROR", green), right: null });
  await beat(10, { right: card(b, 0.65, "ACTUAL DEMAND − FORECAST", "15 − 12 = +3", green) });
  await beat(11, { right: card(b, 0.65, "MEAN ERROR", "Average signed error", blue) });
  await beat(12, { extra: card(b, -0.81, "MEAN ABSOLUTE ERROR", "Average error size", gold) });
  await beat(13, { left: ordered(), rightTitle: label(b, "ESTIMATE THE RANGE", green), right: null, extra: null });
  await beat(14, { left: ordered(10, [2, 8]), right: card(b, 0, "SELECTED ERRORS", "−2 and +4 parts", gold) });
  await beat(15, { rightTitle: null, right: range(b) });
  await beat(16, { leftTitle: label(a, "FUTURE DEMAND", gold), left: card(a, 0, "ESTIMATED RANGE", "Can fall outside", gold) });
  await beat(17, { leftTitle: label(a, "COMPARE RESERVATION RULES"),
    left: rows(a, ["WEEK 4 · ACTUAL DEMAND", "15 parts", gold], ["WEEK 5 · ACTUAL DEMAND", "9 parts", gold]), right: null });
  await beat(18, { right: totals(b, rule1) });
  await beat(19, { right: totals(b, rule1, rule2) });
  await beat(20, {}, ["right"]);
  await beat(21, { leftTitle: label(a, "LONGER BACKTEST"), left: card(a, 0, "TEST THE ADVANTAGE", "Compare more weeks", blue) });
  await beat(22, { leftTitle: label(a, "FORECAST", blue), left: null, rightTitle: label(b, "RESERVE DECISION", green), right: null });
  await beat(23, { left: card(a, 0, "ESTIMATE DEMAND", "What might be needed?", blue) });
  await beat(24, { right: card(b, 0, "CHOOSE THE STOCK", "What will we prepare?", green) });
  await beat(25, { rightTitle: label(b, "BACKTEST THE DECISION", green) });
  await beat(26, { leftTitle: null, left: history({ known: 2, cutoff: 2, target: 4, forecast: 12 }) });
  await beat(27, { rightTitle: label(b, "TRY IT IN THE APPLICATION", green), right: null });
  await beat(28, { left: history({ known: 3, cutoff: 3 }), right: card(b, 0, "MOVE THE CUTOFF", "End of week 3", blue) });
  await beat(29, { left: history({ known: 3, cutoff: 3, target: 5, forecast: 12, actual: 9 }),
    right: card(b, 0, "WEEK 5 · TWO-WEEK ERROR", "9 − 12 = −3", pink) });
  await beat(30, { left: ordered(10, [2, 8]), rightTitle: null, right: range(b) });
  await beat(31, { leftTitle: label(a, "MATCH THE TEST WEEKS"),
    left: rows(a, ["WEEK 4 · ACTUAL DEMAND", "15 parts", gold], ["WEEK 5 · ACTUAL DEMAND", "9 parts", gold]),
    right: totals(b, rule1, rule2) });
  await beat(32, { rightTitle: label(b, "CHANGE THE SHORTAGE COST", gold),
    right: rows(b, ["STARTING SHORTAGE COST", "4 coins / part", pink], ["COMPARE AGAIN", "Preferred rule?", green]) });
  await beat(33, {}, ["left", "right"]);
  await beat(34, { leftTitle: label(a, "FORECASTING FOR DECISIONS"),
    left: rows(a, ["FORECAST", "Estimate demand", blue], ["RANGE", "Measure uncertainty", gold], ["COST", "Compare decisions", green]),
    rightTitle: null, right: null });
  await beat(35, { right: card(b, 0, "OPEN THE APPLICATION", "Link in the description", green) });
  await finish(35);
}
