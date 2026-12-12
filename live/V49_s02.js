// STEP 02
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

  const formula = () => label(b, "ACTUAL DEMAND − FORECAST", green);
  await beat(0, { boards: boards(), leftTitle: label(a, "WHEN WE FORECAST"), rightTitle: label(b, "WEEK 4", gold) });
  await beat(1, { left: calendar(a, "WEEK 2", "WEEK 4") });
  await beat(2, {}, ["left"]);
  await beat(3, { right: card(b, 0, "WEEK 4 FORECAST", "12 parts", blue) });
  await beat(4, { right: quantity(b, 12, "FORECAST PARTS", blue) });
  await beat(5, { rightTitle: label(b, "WEEK 4 ESTIMATE", blue) });
  await beat(6, {}, ["left"]);
  await beat(7, { leftTitle: label(a, "WEEK 4 ESTIMATE", blue), rightTitle: label(b, "WEEK 4 OBSERVED", gold),
    left: quantity(a, 12, "FORECAST PARTS", blue), right: quantity(b, 15, "ACTUAL PARTS", gold) });
  await beat(8, {}, ["left", "right"]);
  await beat(9, {}, ["leftTitle", "rightTitle"]);
  await beat(10, {}, ["right"]);
  await beat(11, { rightTitle: label(b, "MEASURE THE DIFFERENCE", green) });
  await beat(12, { rightTitle: formula() });
  await beat(13, {}, ["right"]);
  await beat(14, {}, ["left"]);
  await beat(15, { right: card(b, 0.4, "WEEK 4 · DIFFERENCE", "15 − 12 = 3", green) });
  await beat(16, { meaning: card(b, -1.00, "FORECAST", "3 parts too low", gold) });
  await beat(17, { right: card(b, 0.4, "WEEK 4 · SIGNED DIFFERENCE", "15 − 12 = +3", green) });
  await beat(18, { rightTitle: label(b, "FORECAST ERROR", green) });
  await beat(19, {}, ["right"]);
  await beat(20, { leftTitle: label(a, "READ THE SIGN"), left: card(a, 0.65, "+ ERROR", "Actual > forecast", green) });
  await beat(21, { negative: card(a, -0.81, "− ERROR", "Actual < forecast", pink) });
  await beat(22, { rightTitle: formula() });
  await beat(23, {}, ["rightTitle"]);
  await beat(24, {}, ["left", "negative"]);
  await beat(25, {}, ["right"]);
  await beat(26, {}, ["meaning"]);
  await beat(27, {}, ["right", "meaning"]);
  await beat(28, { negative: null, meaning: null, leftTitle: label(a, "WEEK 4 ESTIMATE"), rightTitle: label(b, "WEEK 4 OBSERVED", gold),
    left: quantity(a, 12, "FORECAST PARTS", blue), right: quantity(b, 15, "ACTUAL PARTS", gold) });
  await beat(29, {}, ["leftTitle", "rightTitle"]);
  await finish(29);
}
