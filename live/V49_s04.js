// STEP 04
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

  const forecast = (end, first, second, third) => rows(b, ["CUTOFF · END OF WEEK " + end, first, blue],
    ["TWO-WEEK FORECAST", second, blue], ["TARGET RESULT", third, green]);
  await beat(0, { boards: boards(), rightTitle: label(b, "TEST AT THE RESERVATION HORIZON") });
  await beat(1, { left: calendar(a, "RESERVE", "NEEDED") });
  await beat(2, { right: card(b, 0.63, "FORECAST HORIZON", "2 weeks", blue) });
  await beat(3, {}, ["right"]);
  await beat(4, { late: card(b, -0.80, "LATER FORECAST", "Yesterday", pink) });
  await beat(5, {}, ["late", "left"]);
  await beat(6, { left: history(), late: null, rightTitle: label(b, "HISTORICAL DEMAND", gold), right: null });
  await beat(7, { left: history({ known: 1 }) });
  await beat(8, { left: history({ known: 2 }) });
  await beat(9, { left: history({ known: 3 }) });
  await beat(10, { left: history({ known: 5 }) });
  await beat(11, { rightTitle: label(b, "BACK TO THE END OF WEEK 2") });
  await beat(12, { left: history({ known: 2 }) });
  await beat(13, { left: history({ known: 2, cutoff: 2 }) });
  await beat(14, { right: card(b, 0.60, "INFORMATION CUTOFF", "End of week 2", blue) });
  await beat(15, {}, ["left"]);
  await beat(16, { extra: card(b, -0.82, "FORECAST RULE", "Latest 2 weeks", green) });
  await beat(17, { left: history({ known: 2, cutoff: 2, inputs: [1, 2] }) });
  await beat(18, { extra: card(b, -0.82, "ADD THE KNOWN DEMAND", "10 + 14 = 24", gold) });
  await beat(19, { extra: card(b, -0.82, "AVERAGE THE 2 WEEKS", "24 ÷ 2 = 12", blue) });
  await beat(20, { left: history({ known: 2, cutoff: 2, target: 4, forecast: 12, inputs: [1, 2] }),
    extra: card(b, -0.82, "FORECAST · WEEK 4", "12 parts", blue) });
  await beat(21, {}, ["left", "extra"]);
  await beat(22, { rightTitle: label(b, "CHECK THE TARGET WEEK", gold) });
  await beat(23, { left: history({ known: 2, cutoff: 2, target: 4, forecast: 12, actual: 15, inputs: [1, 2] }) });
  await beat(24, { extra: null, right: forecast(2, "10 and 14", "12 parts · W4", "15 − 12 = +3") });
  await beat(25, {}, ["right"]);
  await beat(26, { left: history({ known: 3, cutoff: 3 }), rightTitle: label(b, "MOVE THE CUTOFF"), right: null });
  await beat(27, { right: card(b, 0.60, "INFORMATION CUTOFF", "End of week 3", blue) });
  await beat(28, {}, ["left"]);
  await beat(29, { left: history({ known: 3, cutoff: 3, inputs: [2, 3] }) });
  await beat(30, { extra: card(b, -0.82, "LATEST AVAILABLE DATA", "14 and 10", green) });
  await beat(31, { extra: card(b, -0.82, "ADD THE KNOWN DEMAND", "14 + 10 = 24", gold) });
  await beat(32, { extra: card(b, -0.82, "AVERAGE THE 2 WEEKS", "24 ÷ 2 = 12", blue) });
  await beat(33, { left: history({ known: 3, cutoff: 3, target: 5, forecast: 12, inputs: [2, 3] }),
    extra: card(b, -0.82, "FORECAST · WEEK 5", "12 parts", blue) });
  await beat(34, { rightTitle: label(b, "CHECK THE TARGET WEEK", gold) });
  await beat(35, { left: history({ known: 3, cutoff: 3, target: 5, forecast: 12, actual: 9, inputs: [2, 3] }) });
  await beat(36, { extra: null, right: forecast(3, "14 and 10", "12 parts · W5", "9 − 12 = −3") });
  await beat(37, {}, ["right"]);
  await beat(38, { rightTitle: label(b, "BACKTESTING", green) });
  await beat(39, {}, ["left", "rightTitle"]);
  await beat(40, { left: history({ known: 3, cutoff: 3, inputs: [2, 3] }),
    right: card(b, 0.60, "AT THE CUTOFF", "Use known data", green) });
  await beat(41, {}, ["left"]);
  await beat(42, { right: rows(b, ["MOVE THE CUTOFF", "Known demand", blue], ["FORECAST", "2 weeks ahead", blue], ["MEASURE", "Actual − forecast", green]) });
  await beat(43, {}, ["left"]);
  await beat(44, { right: rows(b, ["WEEK 4 ERROR", "+3 parts", green], ["WEEK 5 ERROR", "−3 parts", pink]) });
  await beat(45, {}, ["right"]);
  await finish(45);
}
