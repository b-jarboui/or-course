// STEP 05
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

  const lower = () => card(b, 0.65, "20TH PERCENTILE · POSITION 2", "−2 parts", pink);
  const upper = value => card(b, -0.81, "80TH PERCENTILE", value, green);
  const pair = () => rows(a, ["NEW FORECAST", "12 parts", blue], ["HISTORICAL ERRORS", "−2 and +4 parts", gold]);
  await beat(0, { boards: boards(), left: range(a, false), rightTitle: label(b, "FORECAST UNCERTAINTY", gold) });
  await beat(1, {}, ["left"]);
  await beat(2, { right: card(b, 0, "ACTUAL DEMAND", "How far from 12?", gold) });
  await beat(3, { left: null, right: card(b, 0, "EARLIER TWO-WEEK BACKTESTS", "10 errors", blue) });
  await beat(4, {}, ["right"]);
  await beat(5, { left: ordered(10, [], "", true) });
  await beat(6, { left: ordered(0), rightTitle: label(b, "SMALLEST TO LARGEST", gold) });
  await beat(7, { left: ordered(1) });
  await beat(8, { left: ordered(4) });
  await beat(9, { left: ordered(7) });
  await beat(10, { left: ordered() });
  await beat(11, { left: ordered(10, [], "negative"), right: card(b, 0, "NEGATIVE ERRORS", "Forecast too high", pink) });
  await beat(12, { left: ordered(10, [], "positive"), right: card(b, 0, "POSITIVE ERRORS", "Forecast too low", blue) });
  await beat(13, { left: ordered(), right: null });
  await beat(14, { rightTitle: label(b, "QUANTILES", green) });
  await beat(15, { right: card(b, 0, "QUANTILE", "A chosen position", green) });
  await beat(16, {}, ["rightTitle"]);
  await beat(17, {}, ["left", "right"]);
  await beat(18, { right: card(b, 0.65, "LOWER POSITION", "20%", pink) });
  await beat(19, { right: card(b, 0.65, "LOWER POSITION", "0.2 × 10", pink) });
  await beat(20, { right: card(b, 0.65, "LOWER POSITION", "0.2 × 10 = 2", pink) });
  await beat(21, { left: ordered(10, [2]) });
  await beat(22, { right: lower() });
  await beat(23, { top: upper("80%") });
  await beat(24, { top: upper("0.8 × 10") });
  await beat(25, { top: upper("0.8 × 10 = 8") });
  await beat(26, { left: ordered(10, [2, 8]) });
  await beat(27, { top: upper("+4 parts") });
  await beat(28, {}, ["right", "top"]);
  await beat(29, { leftTitle: label(a, "BUILD A DEMAND RANGE"), left: pair(), top: null });
  await beat(30, { rightTitle: label(b, "ADD EACH ERROR TO 12"), right: card(b, 0, "SHIFT THE FORECAST", "12 + error", blue) });
  await yourTurn(31, "12 − 2 = ?", "12 + 4 = ?");
  await beat(32, { rightTitle: label(b, "CHECK THE ENDPOINTS", green) });
  await beat(33, { right: card(b, 0.65, "LOWER END", "12 − 2 = 10", green) });
  await beat(34, { top: card(b, -0.81, "UPPER END", "12 + 4 = 16", green) });
  await beat(35, { leftTitle: null, left: range(a) });
  await beat(36, {}, ["left"]);
  await beat(37, {}, ["left"]);
  await beat(38, {}, ["right", "top"]);
  await beat(39, { rightTitle: label(b, "ESTIMATED RANGE", gold), top: null,
    right: card(b, 0, "FUTURE DEMAND", "Can fall outside", gold) });
  await beat(40, {}, ["right"]);
  await beat(41, {}, ["left"]);
  await beat(42, { rightTitle: label(b, "FORECAST + HISTORICAL ERROR"),
    right: rows(b, ["FORECAST − 2", "10 parts", pink], ["FORECAST + 4", "16 parts", green]) });
  await beat(43, {}, ["left"]);
  await beat(44, {}, ["rightTitle"]);
  await finish(44);
}
