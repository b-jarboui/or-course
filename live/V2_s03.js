// STEP 03
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Meet the Protein Target
  // 36 narration sentences, indexed 0–35.
  // Standalone scene; no dependencies on previous steps.

  const LAST = 35;

  const PROTEIN = C.violet || "#a78bfa";
  const CYAN = C.cyan || "#22d3ee";
  const PINK = C.pink || "#f472b6";
  const GREEN = C.green || "#4ade80";
  const AMBER = C.amber || "#fbbf24";
  const INK = C.ink || "#edf4ff";
  const MUTED = C.muted || "#94a3b8";
  const GRID = C.grid || "#29374e";
  const PANEL = "#111a30";
  const RED = "#fb7185";

  const pos = (x, y, z = 0) => [x, y, z];
  const group = (...items) => new M.VGroup(...items.flat());
  const live = new Set();

  // ------------------------------------------------------------
  // Animation scheduling and scene ownership
  // ------------------------------------------------------------

  function duration(i, preferred = 0.85) {
    const end = i < LAST ? Math.min(E(i), S(i + 1)) : E(i);
    return Math.max(0.05, Math.min(preferred, (end - S(i)) * 0.82));
  }

  const options = d => ({ duration: d, runTime: d });

  function enter(obj, d = 0.65) {
    live.add(obj);
    return new M.FadeIn(obj, options(d));
  }

  function leave(obj, d = 0.4) {
    live.delete(obj);
    return new M.FadeOut(obj, options(d));
  }

  function draw(obj, d = 0.7) {
    live.add(obj);
    return new M.Create(obj, options(d));
  }

  function stagger(animations, d = 1.0, lagRatio = 0.12) {
    return new M.LaggedStart(animations, {
      lagRatio,
      ...options(d)
    });
  }

  function pulse(objs, d, color = null) {
    if (!M.Indicate) return [];
    return objs
      .filter(o => o && live.has(o))
      .map(o => new M.Indicate(o, {
        ...options(d),
        ...(color ? { color } : {})
      }));
  }

  async function pulseBeat(i, objs, preferred = 1.0, color = null) {
    await until(S(i));
    const anims = pulse(objs, duration(i, preferred), color);
    if (anims.length) await play(...anims);
  }

  async function clear(d = 0.4) {
    const old = [...live];
    if (old.length) {
      await play(...old.map(obj => leave(obj, d)));
    }
  }

  async function transition(i, items, preferred = 1.4) {
    await until(S(i));
    const d = duration(i, preferred);
    await clear(d * 0.36);
    await play(...items.map(obj => enter(obj, d * 0.64)));
  }

  async function replace(old, next, d = 0.75) {
    if (old) {
      await play(leave(old, d * 0.36));
    }
    await play(enter(next, old ? d * 0.64 : d));
    return next;
  }

  // ------------------------------------------------------------
  // Visual primitives
  // ------------------------------------------------------------

  function fit(obj, maxWidth, maxHeight = Infinity) {
    const w = obj.getWidth();
    const h = obj.getHeight();
    const scale = Math.min(
      1,
      w > 0 ? maxWidth / w : 1,
      h > 0 ? maxHeight / h : 1
    );

    if (scale < 1) obj.scale(scale);
    return obj;
  }

  function label(
    text,
    x,
    y,
    size = 26,
    color = INK,
    bold = false,
    maxWidth = FW - 1
  ) {
    const obj = T(text, size, color, bold);
    fit(obj, maxWidth);
    obj.moveTo(pos(x, y));
    return obj;
  }

  function panel(w, h, x, y, color = GRID, opacity = 0.96) {
    const obj = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.20,
      color,
      strokeWidth: 1.8
    });

    obj.setFill(PANEL, opacity);
    obj.moveTo(pos(x, y));
    return obj;
  }

  function block(color, side, x, y, opacity = 0.90) {
    const obj = new M.RoundedRectangle({
      width: side,
      height: side,
      cornerRadius: side * 0.17,
      color,
      strokeWidth: 1.4
    });

    obj.setFill(color, opacity);
    obj.moveTo(pos(x, y));
    return obj;
  }

  function slot(side, x, y) {
    const obj = new M.RoundedRectangle({
      width: side,
      height: side,
      cornerRadius: 0.09,
      color: PROTEIN,
      strokeWidth: 1.6
    });

    obj.setFill(PROTEIN, 0.035);
    obj.moveTo(pos(x, y));
    return obj;
  }

  function ellipse(w, h, x, y, color, fill, opacity, strokeWidth = 2) {
    const obj = new M.Ellipse({
      width: w,
      height: h,
      color,
      strokeWidth
    });

    obj.setFill(fill, opacity);
    obj.moveTo(pos(x, y));
    return obj;
  }

  function line(a, b, color = GRID, width = 2) {
    return new M.Line({
      start: a,
      end: b,
      color,
      strokeWidth: width
    });
  }

  function arrow(a, b, color, width = 3) {
    return new M.Arrow({
      start: a,
      end: b,
      buff: 0,
      color,
      strokeWidth: width,
      tipLength: 0.14
    });
  }

  function badge(text, color, x, y, size = 22, maxWidth = FW - 1) {
    const obj = pill(text, color, size);
    fit(obj, maxWidth);
    obj.moveTo(pos(x, y));
    return obj;
  }

  // Individually coloured tokens preserve x = cyan and y = pink.
  function equation(text, x, y, size = 36, color = INK, maxWidth = 6) {
    const tokens = text.match(/\d+(?:\.\d+)?|[xy]|[^\s]/g) || [];

    const parts = tokens.map(token =>
      T(
        token,
        size,
        token === "x" ? CYAN : token === "y" ? PINK : color,
        true
      )
    );

    const gaps = tokens.map((token, i) => {
      if (i === 0) return 0;
      const coefficient =
        /^\d/.test(tokens[i - 1]) && /^[xy]$/.test(token);

      return coefficient ? 0.025 : 0.12 * size / 30;
    });

    const totalWidth = parts.reduce(
      (sum, obj, i) => sum + obj.getWidth() + gaps[i],
      0
    );

    let cursor = -totalWidth / 2;

    parts.forEach((obj, i) => {
      cursor += gaps[i];
      obj.moveTo(pos(cursor + obj.getWidth() / 2, 0));
      cursor += obj.getWidth();
    });

    const obj = group(parts);
    fit(obj, maxWidth);
    obj.moveTo(pos(x, y));
    return obj;
  }

  function textBox(rows, x, y, w, h, color = PROTEIN, size = 25) {
    const bg = panel(w, h, x, y, color);
    const spacing = rows.length === 1 ? 0 : Math.min(0.48, h / 3.5);

    const texts = rows.map(([text, c], i) =>
      label(
        text,
        x,
        y + ((rows.length - 1) / 2 - i) * spacing,
        size,
        c,
        true,
        w - 0.45
      )
    );

    return group(bg, texts);
  }

  // ------------------------------------------------------------
  // Food artwork
  // ------------------------------------------------------------

  function scoop(kind, x, y, scale = 1, showProtein = true) {
    const lentil = kind === "lentil";
    const color = lentil ? CYAN : PINK;
    const food = lentil ? "#d99054" : "#e8d5a3";
    const count = lentil ? 2 : 1;

    const rim = new M.Circle({
      radius: 0.43 * scale,
      color,
      strokeWidth: 2.4
    });

    rim.setFill(color, 0.12);
    rim.moveTo(pos(x, y));

    const grains = [];

    for (let j = 0; j < 7; j++) {
      const a = 2 * Math.PI * j / 7;

      const grain = ellipse(
        (lentil ? 0.15 : 0.19) * scale,
        0.10 * scale,
        x + 0.22 * scale * Math.cos(a),
        y + scale * (0.12 * Math.sin(a) + 0.09),
        food,
        food,
        0.95,
        0
      );

      grain.rotate(a * 0.55);
      grains.push(grain);
    }

    grains.push(
      ellipse(
        0.16 * scale,
        0.11 * scale,
        x,
        y + 0.09 * scale,
        food,
        food,
        1,
        0
      )
    );

    const tiles = Array.from({ length: count }, (_, i) =>
      block(
        PROTEIN,
        0.19 * scale,
        x + (i - (count - 1) / 2) * 0.245 * scale,
        y - 0.22 * scale
      )
    );

    const art = group(
      rim,
      grains,
      showProtein ? tiles : []
    );

    return { art, tiles };
  }

  function foodCard(kind, x, y) {
    const lentil = kind === "lentil";
    const color = lentil ? CYAN : PINK;
    const n = lentil ? 2 : 1;
    const w = P ? 6.65 : 5.65;

    const bg = panel(w, 3.12, x, y, color);

    const heading = label(
      lentil ? "Lentils  ·  x" : "Oats  ·  y",
      x,
      y + 1.10,
      31,
      color,
      true
    );

    const icon = scoop(kind, x - 1.43, y + 0.04, 1.45, false).art;

    const scoopLabel = label(
      "1 scoop",
      x - 1.43,
      y - 0.94,
      23,
      color
    );

    const tiles = Array.from({ length: n }, (_, i) =>
      block(
        PROTEIN,
        0.63,
        x + 1.20 + (i - (n - 1) / 2) * 0.80,
        y + 0.04
      )
    );

    const units = label(
      `${n} protein unit${n === 1 ? "" : "s"}`,
      x + 1.20,
      y - 0.94,
      23,
      PROTEIN,
      true,
      2.55
    );

    return {
      base: group(bg, heading, icon, scoopLabel),
      reveal: group(tiles, units)
    };
  }

  // ------------------------------------------------------------
  // 00–06: Read the food labels
  // ------------------------------------------------------------

  const lentils = foodCard(
    "lentil",
    P ? 0 : -3.02,
    P ? 2.55 : -0.10
  );

  const oats = foodCard(
    "oat",
    P ? 0 : 3.02,
    P ? -1.00 : -0.10
  );

  const introY = P ? 4.65 : 1.94;
  const targetY = P ? -3.55 : -2.24;

  let intro = label(
    "Protein on the food labels",
    0,
    introY,
    29,
    PROTEIN,
    true
  );

  // 0: the two food labels
  await until(S(0));
  await play(
    enter(intro, duration(0)),
    stagger([
      enter(lentils.base, 0.65),
      enter(oats.base, 0.65)
    ], duration(0, 1.3))
  );

  // 1: why protein matters — calm pulse on the heading
  await pulseBeat(1, [intro], 1.0, PROTEIN);

  // 2: legend, 1 block = 1 protein unit
  const legendText = T("1 block = 1 protein unit", 27, PROTEIN, true);
  fit(legendText, P ? 5.55 : 8.5);

  const legendW = legendText.getWidth();
  legendText.moveTo(pos(0.28, introY));

  const legend = group(
    block(PROTEIN, 0.36, -legendW / 2 - 0.08, introY),
    legendText
  );

  await until(S(2));
  intro = await replace(intro, legend, duration(2));

  // 3: lentil label, two blocks
  await until(S(3));
  await play(enter(lentils.reveal, duration(3)));

  // 4: oat label, one block
  await until(S(4));
  await play(enter(oats.reveal, duration(4)));

  // 5: target
  let target = badge(
    "TARGET: AT LEAST 6 PROTEIN UNITS",
    PROTEIN,
    0,
    targetY,
    23,
    P ? 7.2 : 10
  );

  await until(S(5));
  await play(enter(target, duration(5)));

  // 6: at least six = six or more
  await until(S(6));
  target = await replace(
    target,
    badge("6 IS ENOUGH  ·  MORE IS FINE", PROTEIN, 0, targetY, 25, P ? 7.2 : 10),
    duration(6)
  );

  // ------------------------------------------------------------
  // Bowl and six-slot protein meter
  // ------------------------------------------------------------

  const BX = P ? 0 : -3.55;
  const BY = P ? 2.65 : 0.03;
  const MX = P ? 0 : 3.40;
  const MY = P ? -0.48 : 0.70;
  const FORMULA_Y = P ? -2.10 : -1.17;
  const RESULT_Y = P ? -3.65 : -2.39;

  function bowl(nx, ny) {
    const heading = label("Our bowl", BX, BY + 1.43, 31, INK, true);

    const body = ellipse(
      5.55, 2.08,
      BX, BY,
      "#a9c2dc", "#c8d9eb", 0.90
    );

    const inner = ellipse(
      5.15, 1.70,
      BX, BY + 0.12,
      "#93a9c5", "#26364b", 1
    );

    const kinds = [
      ...Array(nx).fill("lentil"),
      ...Array(ny).fill("oat")
    ];

    const icons = [];
    const sources = { lentil: [], oat: [] };

    kinds.forEach((kind, i) => {
      const item = scoop(
        kind,
        BX + (i - (kinds.length - 1) / 2) * 1.12,
        BY + 0.14
      );

      icons.push(item.art);
      sources[kind].push(...item.tiles);
    });

    const amounts = group(
      label(
        `x = ${nx} lentil scoop${nx === 1 ? "" : "s"}`,
        BX,
        BY - 1.38,
        24,
        CYAN,
        true
      ),
      label(
        `y = ${ny} oat scoop${ny === 1 ? "" : "s"}`,
        BX,
        BY - 1.84,
        24,
        PINK,
        true
      )
    );

    return {
      art: group(heading, body, inner, icons, amounts),
      sources
    };
  }

  function meter() {
    const pitch = P ? 0.85 : 0.79;
    const side = P ? 0.72 : 0.66;

    const xs = Array.from(
      { length: 6 },
      (_, i) => MX + (i - 2.5) * pitch
    );

    const slots = xs.map(x => slot(side, x, MY));

    const fills = xs.map(x =>
      block(PROTEIN, side * 0.80, x, MY)
    );

    const heading = label(
      "Protein",
      MX,
      MY + 0.87,
      32,
      PROTEIN,
      true
    );

    const targetLabel = label(
      "Target: at least 6 units",
      MX,
      MY - 0.58,
      23,
      MUTED
    );

    return {
      base: group(heading, slots, targetLabel),
      fills,
      xs,
      side
    };
  }

  function release(sources, destinations, d = 1.15) {
    const animations = destinations.map((dest, i) => {
      live.add(dest);

      if (M.TransformFromCopy && sources[i]) {
        return new M.TransformFromCopy(
          sources[i],
          dest,
          options(d * 0.68)
        );
      }

      return new M.FadeIn(dest, options(d * 0.68));
    });

    return stagger(animations, d, 0.14);
  }

  let calculation = null;

  function calcBox(rows) {
    return textBox(
      rows,
      MX,
      FORMULA_Y,
      P ? 6.25 : 5.55,
      1.34,
      PROTEIN,
      26
    );
  }

  async function updateCalculation(rows, d, extra = []) {
    const next = calcBox(rows);

    if (calculation && live.has(calculation)) {
      await play(leave(calculation, d * 0.30));
    }

    await play(
      enter(next, d * 0.70),
      ...extra
    );

    calculation = next;
  }

  // ------------------------------------------------------------
  // 07–11: First bowl — (2, 2)
  // ------------------------------------------------------------

  const bowlA = bowl(2, 2);
  const meterA = meter();

  await transition(7, [bowlA.art, meterA.base]);
  calculation = null;

  await until(S(8));
  {
    const d = duration(8, 1.45);

    await updateCalculation(
      [
        ["Lentils", CYAN],
        ["2 × 2 = 4", INK]
      ],
      d,
      [release(bowlA.sources.lentil, meterA.fills.slice(0, 4), d)]
    );
  }

  await until(S(9));
  {
    const d = duration(9, 1.35);

    await updateCalculation(
      [
        ["2 × 2 = 4", CYAN],
        ["2 × 1 = 2", PINK]
      ],
      d,
      [release(bowlA.sources.oat, meterA.fills.slice(4, 6), d * 0.70)]
    );
  }

  // 10: 4 + 2 = 6, all six slots full
  await until(S(10));
  {
    const d = duration(10, 1.25);

    await updateCalculation(
      [
        ["2 × 2 = 4", CYAN],
        ["2 × 1 = 2", PINK],
        ["4 + 2 = 6", PROTEIN]
      ],
      d * 0.55
    );

    const anims = pulse(meterA.fills, d * 0.45, PROTEIN);
    if (anims.length) await play(...anims);
  }

  // 11: the ten-coin bowl meets the target
  const passA = badge(
    "10 COINS  ·  TARGET MET",
    GREEN,
    MX,
    RESULT_Y,
    22,
    P ? 6.4 : 5.65
  );

  await until(S(11));
  await play(enter(passA, duration(11)));

  // ------------------------------------------------------------
  // 12–20: Cheaper bowl — (1, 3), with a YOUR TURN pause
  // ------------------------------------------------------------

  const bowlB = bowl(1, 3);
  const meterB = meter();

  const priceB = badge(
    "9 COINS",
    AMBER,
    P ? 2.40 : BX,
    P ? BY + 1.43 : -2.40,
    21,
    P ? 2.0 : 4.5
  );

  await transition(12, [bowlB.art, meterB.base, priceB]);
  calculation = null;

  // 13: the task
  await until(S(13));
  await updateCalculation(
    [
      ["Your turn", AMBER],
      ["Bowl (1, 3): protein = ?", INK]
    ],
    duration(13, 1.0)
  );

  // 14: ⏸ YOUR TURN card with countdown ring
  function yourTurnCard() {
    const cx = P ? 0 : MX;
    const cy = P ? -2.85 : -1.55;
    const w = P ? 6.5 : 5.55;
    const h = 2.3;
    const tx = cx - (P ? 0.8 : 0.75);
    const tw = P ? 4.2 : 3.7;

    const bg = panel(w, h, cx, cy, AMBER);
    const title = label("YOUR TURN", tx, cy + 0.70, 30, AMBER, true, tw);
    const task = label("Bowl (1, 3): protein = ?", tx, cy + 0.12, 22, INK, true, tw);
    const eq = equation("1 × 2 + 3 × 1 = ?", tx, cy - 0.58, 34, INK, tw);

    const rx = cx + (P ? 2.2 : 1.95);
    const dots = Array.from({ length: 12 }, (_, k) => {
      const a = Math.PI / 2 - 2 * Math.PI * k / 12;
      const dot = new M.Dot({
        point: pos(rx + 0.48 * Math.cos(a), cy + 0.48 * Math.sin(a)),
        radius: 0.075,
        color: AMBER
      });
      dot.setFill(AMBER, 1);
      return dot;
    });

    return { card: group(bg, title, task, eq), dots };
  }

  const yt = yourTurnCard();

  await until(S(14));
  {
    const T0 = S(14);
    const T1 = E(14);
    const d = Math.max(0.2, Math.min(0.8, (T1 - T0) * 0.12));

    if (calculation && live.has(calculation)) {
      await play(leave(calculation, d * 0.4));
    }
    calculation = null;

    live.add(yt.card);
    yt.dots.forEach(o => live.add(o));

    await play(
      new M.FadeIn(yt.card, options(d)),
      stagger(yt.dots.map(o => new M.FadeIn(o, options(d * 0.5))), d, 0.05)
    );

    const start = T0 + d + 0.2;
    const step = Math.max(0.08, (T1 - 0.25 - start) / yt.dots.length);

    for (let k = 0; k < yt.dots.length; k++) {
      await until(start + k * step);
      await play(leave(yt.dots[k], Math.max(0.05, step * 0.7)));
    }
  }

  // 15: answer, lentils
  await until(S(15));
  {
    const d = duration(15, 1.45);

    const leftover = [yt.card, ...yt.dots].filter(o => live.has(o));
    if (leftover.length) {
      await play(...leftover.map(o => leave(o, 0.3)));
    }

    await updateCalculation(
      [
        ["Lentils", CYAN],
        ["1 × 2 = 2", INK]
      ],
      d,
      [release(bowlB.sources.lentil, meterB.fills.slice(0, 2), d)]
    );
  }

  // 16: oats
  await until(S(16));
  {
    const d = duration(16, 1.35);

    await updateCalculation(
      [
        ["1 × 2 = 2", CYAN],
        ["3 × 1 = 3", PINK]
      ],
      d,
      [release(bowlB.sources.oat, meterB.fills.slice(2, 5), d * 0.70)]
    );
  }

  // 17: 2 + 3 = 5, one empty slot
  const missing = new M.RoundedRectangle({
    width: meterB.side + 0.09,
    height: meterB.side + 0.09,
    cornerRadius: 0.10,
    color: RED,
    strokeWidth: 2.5
  });

  missing.setFill(RED, 0);
  missing.moveTo(pos(meterB.xs[5], MY));

  await until(S(17));
  {
    const d = duration(17, 1.3);

    await updateCalculation(
      [
        ["1 × 2 = 2", CYAN],
        ["3 × 1 = 3", PINK],
        ["2 + 3 = 5", PROTEIN]
      ],
      d * 0.55
    );

    await play(draw(missing, d * 0.45));
  }

  // 18: 5 < 6
  let failB = badge(
    "5 < 6  ·  NOT AT LEAST 6",
    RED,
    MX,
    RESULT_Y,
    21,
    P ? 6.4 : 5.65
  );

  await until(S(18));
  await play(enter(failB, duration(18)));

  // 19: cheaper, but fails
  await until(S(19));
  failB = await replace(
    failB,
    badge(
      "9 COINS  ·  CHEAPER, BUT FAILS",
      RED,
      MX,
      RESULT_Y,
      21,
      P ? 6.4 : 5.65
    ),
    duration(19)
  );

  // 20: why we could not call it better — pulse the price and the verdict
  await pulseBeat(20, [priceB, failB], 1.0, AMBER);

  // ------------------------------------------------------------
  // 21–28: From nutrient count to constraint
  // ------------------------------------------------------------

  const RW = P ? 6.70 : 8.65;

  function ruleBox(formula, caption = null) {
    return group(
      panel(RW, 2.65, 0, 0, PROTEIN),
      label(
        "Protein total",
        0,
        0.79,
        30,
        PROTEIN,
        true
      ),
      equation(
        formula,
        0,
        caption ? 0 : -0.35,
        P ? 49 : 55,
        INK,
        RW - 0.65
      ),
      caption
        ? label(caption, 0, -0.88, 25, MUTED, false, RW - 0.45)
        : []
    );
  }

  // 21: one rule for any bowl
  let rule = group(
    panel(RW, 2.65, 0, 0, PROTEIN),
    label("One rule for any bowl", 0, 0.79, 30, PROTEIN, true, RW - 0.45),
    label("x = lentil scoops", 0, 0.0, 28, CYAN, true, RW - 0.6),
    label("y = oat scoops", 0, -0.66, 28, PINK, true, RW - 0.6)
  );

  await transition(21, [rule]);
  calculation = null;

  // 22: 2x units and y units
  const LX = P ? -2.15 : -2.6;
  const EX = P ? 0.85 : 1.0;
  const EW = P ? 3.6 : 4.8;

  await until(S(22));
  rule = await replace(
    rule,
    group(
      panel(RW, 2.65, 0, 0, PROTEIN),
      label("Protein from each food", 0, 0.79, 30, PROTEIN, true, RW - 0.45),
      label("Lentils", LX, 0.0, 27, CYAN, true, 2.0),
      equation("2 × x = 2x", EX, 0.0, 36, INK, EW),
      label("Oats", LX, -0.72, 27, PINK, true, 2.0),
      equation("1 × y = y", EX, -0.72, 36, INK, EW)
    ),
    duration(22, 1.1)
  );

  // 23: protein total 2x + y
  await until(S(23));
  rule = await replace(rule, ruleBox("2x + y"), duration(23, 1.1));

  // 24: 2x + y ≥ 6
  await until(S(24));
  rule = await replace(
    rule,
    ruleBox("2x + y ≥ 6", "At least six protein units"),
    duration(24, 1.1)
  );

  // 25: the name
  const constraintName = badge(
    "CONSTRAINT",
    PROTEIN,
    0,
    P ? 2.12 : 1.83,
    25
  );

  await until(S(25));
  await play(enter(constraintName, duration(25)));

  // 26: in other words
  const LOW_Y = P ? -2.10 : -1.90;

  let lowNote = label(
    "A rule that every bowl must obey",
    0,
    LOW_Y,
    27,
    INK,
    true,
    P ? 6.65 : 10.5
  );

  await until(S(26));
  await play(enter(lowNote, duration(26)));

  // 27: why at least, not exactly?
  await until(S(27));
  lowNote = await replace(
    lowNote,
    label(
      "Why at least 6, and not exactly 6?",
      0,
      LOW_Y,
      27,
      AMBER,
      true,
      P ? 6.65 : 10.5
    ),
    duration(27)
  );

  // 28: equality would leave bowls out
  const equality = equation(
    "2x + y = 6",
    0,
    LOW_Y,
    32,
    MUTED
  );

  const equalityNote = label(
    "Exactly six leaves out bowls with more than six",
    0,
    P ? -2.80 : -2.46,
    23,
    MUTED,
    false,
    P ? 6.65 : 10.5
  );

  await until(S(28));
  {
    const d = duration(28, 1.0);
    await play(leave(lowNote, d * 0.35));
    await play(
      enter(equality, d * 0.65),
      enter(equalityNote, d * 0.65)
    );
  }

  // ------------------------------------------------------------
  // Graph geometry
  // The same mapping is used in Step 04.
  // ------------------------------------------------------------

  const OX = P ? -2.70 : -5.45;
  const OY = P ? -0.65 : -2.05;
  const SX = P ? 0.80 : 1.10;
  const SY = P ? 0.65 : 0.56;
  const HI = 7;

  const p = (x, y, z = 0) =>
    pos(OX + SX * x, OY + SY * y, z);

  const NOTE_X = P ? 0 : 4.56;
  const NOTE_Y = P ? -2.83 : 0.65;
  const NOTE_W = P ? 6.50 : 4.05;

  function graph() {
    const grid = [];
    const marks = [];

    for (let k = 1; k <= HI; k++) {
      grid.push(
        line(p(k, 0), p(k, HI), GRID, 1),
        line(p(0, k), p(HI, k), GRID, 1)
      );
    }

    const axes = [
      arrow(
        p(0, 0),
        pos(OX + SX * HI + 0.13, OY),
        CYAN
      ),
      arrow(
        p(0, 0),
        pos(OX, OY + SY * HI + 0.14),
        PINK
      )
    ];

    marks.push(
      label("0", OX - 0.19, OY - 0.23, 18, MUTED, true)
    );

    for (let k = 1; k <= HI; k++) {
      const px = OX + SX * k;
      const py = OY + SY * k;

      marks.push(
        line(pos(px, OY - 0.055), pos(px, OY + 0.055), CYAN),
        line(pos(OX - 0.055, py), pos(OX + 0.055, py), PINK),
        label(String(k), px, OY - 0.23, 18, CYAN, true),
        label(String(k), OX - 0.24, py, 18, PINK, true)
      );
    }

    const xName = label(
      "Lentils, x (scoops)",
      OX + SX * HI / 2,
      OY - 0.66,
      23,
      CYAN,
      true
    );

    let yName;

    if (P) {
      yName = label(
        "Oats, y (scoops)",
        OX + SX * HI / 2,
        OY + SY * HI + 0.50,
        24,
        PINK,
        true
      );
    } else {
      yName = label(
        "Oats, y (scoops)",
        OX - 0.91,
        OY + SY * HI / 2,
        23,
        PINK,
        true
      );

      yName.rotate(Math.PI / 2);
    }

    return group(grid, axes, marks, xName, yName);
  }

  function graphArea(vertices, color, opacity) {
    const obj = new M.Polygon({
      vertices: vertices.map(([x, y]) => p(x, y, -0.35)),
      color,
      strokeWidth: 0
    });

    obj.setFill(color, opacity);

    if (typeof obj.setZIndex === "function") {
      obj.setZIndex(-2);
    }

    return obj;
  }

  function lineLabel(formula, color, x, y) {
    const eq = equation(formula, x, y, P ? 21 : 23, color, 2.55);

    const bg = panel(
      eq.getWidth() + 0.32,
      Math.max(0.44, eq.getHeight() + 0.22),
      x,
      y,
      color
    );

    return group(bg, eq);
  }

  function point(x, y, color, dx, dy, radius = 0.09) {
    const center = p(x, y);

    const outer = new M.Dot({
      point: center,
      radius: radius * 2.45,
      color
    });

    outer.setFill(color, 0.10);

    const halo = new M.Dot({
      point: center,
      radius: radius * 1.65,
      color
    });

    halo.setFill(color, 0.22);

    const dot = new M.Dot({ point: center, radius, color });
    dot.setFill(color, 1);

    const coord = label(
      `(${x}, ${y})`,
      center[0] + dx,
      center[1] + dy,
      19,
      color,
      true,
      1.45
    );

    return group(outer, halo, dot, coord);
  }

  function sidebar(title, formula, detail, color = PROTEIN) {
    const h = P ? 1.72 : 2.10;

    return group(
      panel(NOTE_W, h, NOTE_X, NOTE_Y, color),
      label(
        title,
        NOTE_X,
        NOTE_Y + h * 0.29,
        25,
        color,
        true,
        NOTE_W - 0.45
      ),
      equation(
        formula,
        NOTE_X,
        NOTE_Y,
        33,
        color,
        NOTE_W - 0.55
      ),
      label(
        detail,
        NOTE_X,
        NOTE_Y - h * 0.29,
        22,
        INK,
        false,
        NOTE_W - 0.45
      )
    );
  }

  const ax = graph();

  const proteinLine = line(p(0, 6), p(3, 0), PROTEIN, 4.6);

  const eqX = P ? 0.17 : -3.05;
  const eqY = P ? 2.48 : 0.94;

  const proteinEq = lineLabel(
    "2x + y = 6",
    PROTEIN,
    eqX,
    eqY
  );

  const proteinLeader = line(
    p(0.75, 4.5),
    pos(
      eqX - proteinEq.getWidth() / 2,
      eqY
    ),
    PROTEIN,
    1.6
  );

  const proteinSide = graphArea(
    [
      [0, 6],
      [3, 0],
      [7, 0],
      [7, 7],
      [0, 7]
    ],
    PROTEIN,
    0.22
  );

  let graphNote = sidebar(
    "On the purple line",
    "2x + y = 6",
    "Exactly six units"
  );

  const c06 = point(0, 6, PROTEIN, 0.53, 0.25, 0.065);
  const c30 = point(3, 0, PROTEIN, 0.53, 0.28, 0.065);

  // ------------------------------------------------------------
  // 29: the purple line, exactly six
  // ------------------------------------------------------------

  await until(S(29));
  {
    const d = duration(29, 1.65);

    await clear(d * 0.36);

    await play(
      enter(ax, d * 0.64),
      draw(proteinLine, d * 0.64),
      draw(proteinLeader, d * 0.64),
      enter(proteinEq, d * 0.64),
      enter(c06, d * 0.64),
      enter(c30, d * 0.64),
      enter(graphNote, d * 0.64)
    );
  }

  // ------------------------------------------------------------
  // 30: (2, 2) on the line
  // ------------------------------------------------------------

  const goodPoint = point(2, 2, GREEN, 0.51, -0.33, 0.105);
  const badPoint = point(1, 3, RED, -0.08, -0.37, 0.105);

  const goodY = P ? -4.02 : -0.88;
  const badY = P ? -4.70 : -1.59;

  const goodLabel = badge(
    "(2, 2)  ·  ON THE LINE  ·  6 UNITS",
    GREEN,
    NOTE_X,
    goodY,
    19,
    NOTE_W
  );

  const badLabel = badge(
    "(1, 3)  ·  BELOW  ·  5 UNITS",
    RED,
    NOTE_X,
    badY,
    19,
    NOTE_W
  );

  await until(S(30));
  {
    const d = duration(30, 1.1);
    await play(
      enter(goodPoint, d),
      enter(goodLabel, d)
    );
  }

  // ------------------------------------------------------------
  // 31: shaded side, more than six
  // ------------------------------------------------------------

  const regionLabel = badge(
    "MORE PROTEIN",
    PROTEIN,
    p(5.0, 5.1)[0],
    p(5.0, 5.1)[1],
    18,
    P ? 2.7 : 3.35
  );

  await until(S(31));
  {
    const d = duration(31, 1.35);
    await play(leave(graphNote, d * 0.30));

    graphNote = sidebar(
      "Purple shaded side",
      "2x + y > 6",
      "More than six units"
    );

    await play(
      enter(proteinSide, d * 0.70),
      enter(regionLabel, d * 0.70),
      enter(graphNote, d * 0.70)
    );
  }

  // ------------------------------------------------------------
  // 32: (1, 3) below the line
  // ------------------------------------------------------------

  await until(S(32));
  {
    const d = duration(32, 1.1);
    await play(
      enter(badPoint, d),
      enter(badLabel, d)
    );
  }

  // ------------------------------------------------------------
  // 33: line and shaded side both obey the rule
  // ------------------------------------------------------------

  await until(S(33));
  {
    const d = duration(33, 1.40);
    await play(leave(graphNote, d * 0.30));

    graphNote = sidebar(
      "Protein constraint",
      "2x + y ≥ 6",
      "Line and shaded side"
    );

    await play(enter(graphNote, d * 0.70));
  }

  // 34: recap — pulse the rule and the line
  await pulseBeat(34, [graphNote, proteinLine], 1.2, PROTEIN);

  // 35: next, fibre
  const nextBadge = badge(
    "NEXT: FIBRE",
    GREEN,
    NOTE_X,
    goodY,
    21,
    NOTE_W
  );

  await until(S(35));
  {
    const d = duration(35, 1.0);
    await play(
      leave(goodLabel, d * 0.35),
      leave(badLabel, d * 0.35)
    );
    await play(enter(nextBadge, d * 0.65));
  }

  // Fade every owned scene object before Step 04 begins.

  const finishDuration = Math.max(
    0.05,
    Math.min(0.55, (E(LAST) - S(LAST)) * 0.15)
  );

  await until(E(LAST) - finishDuration);
  await clear(finishDuration);
  await until(E(LAST));
}
