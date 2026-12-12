// STEP 03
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

  function quantity(p, n, title, color) {
    return group(
      text(String(n), at(p, 0, 0.98), 55, color),
      text(title, at(p, 0, 0.32), 21, C.ink),
      ...Array.from({ length: n }, (_, k) => {
        const pt = at(p, (k % 5 - 2) * 0.69, -0.34 - Math.floor(k / 5) * 0.55);
        return group(box(pt, 0.49, 0.39, color, color, 0.24, 0.08), dot(pt, color, 0.067));
      })
    );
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

  const signed = () => rows(a, ["WEEK 4", "+3 parts", green], ["WEEK 5", "−3 parts", pink]);
  const work = (title, value, color = green) => card(b, 0.45, title, value, color);
  await beat(0, { boards: boards(), leftTitle: label(a, "ANOTHER TWO-WEEK FORECAST") });
  await beat(1, { left: calendar(a, "WEEK 3", "WEEK 5") });
  await beat(2, { left: quantity(a, 12, "FORECAST PARTS", blue), leftTitle: label(a, "WEEK 5 ESTIMATE") });
  await beat(3, { right: quantity(b, 9, "ACTUAL PARTS", gold), rightTitle: label(b, "WEEK 5 OBSERVED", gold) });
  await beat(4, {}, ["left", "right"]);
  await beat(5, {}, ["leftTitle", "rightTitle"]);
  await beat(6, {}, ["left"]);
  await beat(7, { rightTitle: label(b, "ACTUAL DEMAND − FORECAST", green) });
  await yourTurn(8, "9 − 12", "Forecast error = ?");
  await beat(9, {}, ["right"]);
  await beat(10, { right: work("WEEK 5 · FORECAST ERROR", "9 − 12 = −3", pink) });
  await beat(11, { hint: card(b, -1.00, "FORECAST", "3 parts too high", pink) });
  await beat(12, { leftTitle: label(a, "TWO FORECAST ERRORS"), left: null, rightTitle: label(b, "SIGNED ERRORS", green) });
  await beat(13, { left: card(a, 0.65, "WEEK 4", "+3 parts", green) });
  await beat(14, { second: card(a, -0.81, "WEEK 5", "−3 parts", pink) });
  await beat(15, {}, ["left", "second"]);
  await beat(16, { rightTitle: label(b, "MEAN ERROR", green), right: null, hint: null });
  await beat(17, { right: work("AVERAGE", "Sum ÷ Count") });
  await beat(18, { right: work("ADD THE SIGNED ERRORS", "(+3) + (−3)") });
  await beat(19, { right: work("ADD THE SIGNED ERRORS", "(+3) + (−3) = 0") });
  await beat(20, { hint: card(b, -1.00, "DIVIDE BY 2 ERRORS", "0 ÷ 2", blue) });
  await beat(21, { hint: card(b, -1.00, "DIVIDE BY 2 ERRORS", "0 ÷ 2 = 0", blue) });
  await beat(22, { right: work("MEAN ERROR", "0 parts") });
  await beat(23, {}, ["right"]);
  await beat(24, {}, ["left", "second"]);
  await beat(25, {}, ["left", "second"]);
  await beat(26, {}, ["hint"]);
  await beat(27, { rightTitle: label(b, "SIZE OF THE MISSES", gold), right: null, hint: null });
  await beat(28, {}, ["left", "second"]);
  await beat(29, { leftTitle: label(a, "ABSOLUTE ERRORS", gold),
    left: card(a, 0.65, "WEEK 4", "|+3| = 3", gold), second: card(a, -0.81, "WEEK 5", "|−3| = 3", gold) });
  await beat(30, { right: work("ADD THE SIZES", "3 + 3 = 6", gold) });
  await beat(31, { hint: card(b, -1.00, "DIVIDE BY 2 ERRORS", "6 ÷ 2 = 3", blue) });
  await beat(32, { rightTitle: label(b, "MEAN ABSOLUTE ERROR · MAE", gold) });
  await beat(33, {}, ["left", "second"]);
  await beat(34, { right: work("MEAN ABSOLUTE ERROR", "3 parts", gold) });
  await beat(35, {}, ["right"]);
  await beat(36, { second: null, left: signed(), leftTitle: label(a, "SIGNED ERRORS"),
    rightTitle: label(b, "TWO DIFFERENT AVERAGES", gold),
    right: work("MEAN SIGNED ERROR", "0 parts"), hint: card(b, -1.00, "MEAN ABSOLUTE ERROR", "3 parts", gold) });
  await beat(37, {}, ["hint"]);
  await beat(38, {}, ["leftTitle"]);
  await finish(38);
}
