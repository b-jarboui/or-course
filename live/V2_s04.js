// STEP 04
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Meet the Fibre Target and Find a Cost Limit
  // 50 narration sentences, indexed 0–49. Teacher-pass re-timing.
  // Graph geometry matches Step 03.

  const PROTEIN = C.violet || "#a78bfa";
  const FIBRE = C.green || "#4ade80";
  const CYAN = C.cyan || "#22d3ee";
  const PINK = C.pink || "#f472b6";
  const AMBER = C.amber || "#fbbf24";
  const INK = C.ink || "#edf4ff";
  const MUTED = C.muted || "#94a3b8";
  const GRID = C.grid || "#29374e";
  const PANEL = "#111a30";
  const RED = "#fb7185";
  const BOTH = "#65d9c5";
  const LAST = 49;

  const pos = (x, y, z = 0) => [x, y, z];
  const group = (...items) => new M.VGroup(...items.flat());
  const live = new Set();

  // ------------------------------------------------------------
  // Animation scheduling and ownership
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

  function pulse(obj, color = AMBER, d = 0.8) {
    return new M.Indicate(obj, { color, ...options(d) });
  }

  function stagger(animations, d = 1.0, lagRatio = 0.12) {
    return new M.LaggedStart(animations, {
      lagRatio,
      ...options(d)
    });
  }

  async function clear(d = 0.4) {
    const old = [...live];

    if (old.length) {
      await play(...old.map(obj => leave(obj, d)));
    }
  }

  async function transition(i, items, preferred = 1.45) {
    await until(S(i));
    const d = duration(i, preferred);

    await clear(d * 0.36);
    await play(...items.map(obj => enter(obj, d * 0.64)));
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

  function label(text, x, y, size = 26, color = INK, bold = false, maxWidth = FW - 1) {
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

  function slot(color, side, x, y) {
    const obj = new M.RoundedRectangle({
      width: side,
      height: side,
      cornerRadius: 0.09,
      color,
      strokeWidth: 1.6
    });

    obj.setFill(color, 0.035);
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

  function dashed(a, b, color = MUTED, width = 2, dashLength = 0.12) {
    return new M.DashedLine({
      start: a,
      end: b,
      color,
      strokeWidth: width,
      dashLength
    });
  }

  function arrow(a, b, color, width = 3) {
    return new M.Arrow({
      start: a,
      end: b,
      buff: 0,
      color,
      strokeWidth: width,
      tipLength: 0.16
    });
  }

  function badge(text, color, x, y, size = 22, maxWidth = FW - 1) {
    const obj = pill(text, color, size);
    fit(obj, maxWidth);
    obj.moveTo(pos(x, y));
    return obj;
  }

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
      const coefficient = /^\d/.test(tokens[i - 1]) && /^[xy]$/.test(token);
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

  function textBox(rows, x, y, w, h, color = INK, size = 25) {
    const bg = panel(w, h, x, y, color);
    const spacing = rows.length === 1 ? 0 : Math.min(0.46, h / 3.5);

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

  function coin(radius, x, y) {
    const outer = new M.Circle({
      radius,
      color: "#ffe5a0",
      strokeWidth: 2
    });

    outer.setFill(AMBER, 0.96);
    outer.moveTo(pos(x, y));

    const inner = new M.Circle({
      radius: radius * 0.73,
      color: "#b78022",
      strokeWidth: 1.2
    });

    inner.setFill(AMBER, 0);
    inner.moveTo(pos(x, y));

    const mark = line(
      pos(x, y - radius * 0.34),
      pos(x, y + radius * 0.34),
      "#926118",
      2.5
    );

    return group(outer, inner, mark);
  }

  function neutralScoop(radius, x, y, color = INK) {
    const handle = new M.RoundedRectangle({
      width: radius * 1.05,
      height: radius * 0.48,
      cornerRadius: radius * 0.16,
      color,
      strokeWidth: 1.5
    });

    handle.setFill(color, 0.12);
    handle.moveTo(pos(x + radius * 1.08, y));

    const cup = new M.Circle({
      radius,
      color,
      strokeWidth: 2
    });

    cup.setFill(color, 0.12);
    cup.moveTo(pos(x, y));

    const obj = group(handle, cup);
    obj.moveTo(pos(x, y));
    return obj;
  }

  function release(sources, destinations, d = 1.15) {
    const animations = destinations.map((dest, i) => {
      live.add(dest);

      if (M.TransformFromCopy && sources[i]) {
        return new M.TransformFromCopy(sources[i], dest, options(d * 0.68));
      }

      return new M.FadeIn(dest, options(d * 0.68));
    });

    return stagger(animations, d, 0.12);
  }

  // ------------------------------------------------------------
  // Food artwork
  // ------------------------------------------------------------

  function scoop(kind, x, y, scale = 1, showNutrients = true) {
    const lentil = kind === "lentil";
    const color = lentil ? CYAN : PINK;
    const food = lentil ? "#d99054" : "#e8d5a3";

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
      ellipse(0.16 * scale, 0.11 * scale, x, y + 0.09 * scale, food, food, 1, 0)
    );

    const colors = lentil
      ? [PROTEIN, PROTEIN, FIBRE]
      : [PROTEIN, FIBRE, FIBRE];

    const tiles = colors.map((c, i) =>
      block(c, 0.17 * scale, x + (i - 1) * 0.207 * scale, y - 0.22 * scale)
    );

    const protein = tiles.slice(0, lentil ? 2 : 1);
    const fibre = tiles.slice(lentil ? 2 : 1);

    return {
      art: group(rim, grains, showNutrients ? tiles : []),
      protein,
      fibre
    };
  }

  // ------------------------------------------------------------
  // 00–05: Fibre on the food labels
  // ------------------------------------------------------------

  function nutrientCard(kind, x, y) {
    const lentil = kind === "lentil";
    const color = lentil ? CYAN : PINK;
    const nProtein = lentil ? 2 : 1;
    const nFibre = lentil ? 1 : 2;
    const w = P ? 6.65 : 5.65;

    const bg = panel(w, 3.18, x, y, color);

    const heading = label(lentil ? "Lentils  ·  x" : "Oats  ·  y", x, y + 1.17, 31, color, true);
    const perScoop = label("Per scoop", x, y + 0.70, 22, MUTED);
    const proteinHeading = label("Protein", x - 1.35, y + 0.18, 26, PROTEIN, true);
    const fibreHeading = label("Fibre", x + 1.35, y + 0.18, 26, FIBRE, true);

    const divider = line(pos(x, y + 0.38), pos(x, y - 1.32), GRID, 1.5);

    const proteins = Array.from({ length: nProtein }, (_, i) =>
      block(PROTEIN, 0.58, x - 1.35 + (i - (nProtein - 1) / 2) * 0.72, y - 0.49)
    );

    const fibres = Array.from({ length: nFibre }, (_, i) =>
      block(FIBRE, 0.58, x + 1.35 + (i - (nFibre - 1) / 2) * 0.72, y - 0.49)
    );

    const fibreCaption = label(
      `${nFibre} fibre unit${nFibre === 1 ? "" : "s"}`,
      x + 1.35,
      y - 1.12,
      23,
      FIBRE,
      true,
      2.55
    );

    return {
      base: group(bg, heading, perScoop, proteinHeading, fibreHeading, divider, proteins),
      reveal: group(fibres, fibreCaption),
      fibreHeading,
      proteins,
      fibres
    };
  }

  const leftCardX = P ? 0 : -3.02;
  const rightCardX = P ? 0 : 3.02;

  const lentils = nutrientCard("lentil", leftCardX, P ? 2.55 : -0.10);
  const oats = nutrientCard("oat", rightCardX, P ? -1.00 : -0.10);

  const intro = label("Fibre on the food labels", 0, P ? 4.68 : 1.95, 30, FIBRE, true);

  // 0: the food labels, fibre column still empty.
  await until(S(0));
  await play(
    enter(intro, duration(0)),
    stagger([enter(lentils.base), enter(oats.base)], duration(0, 1.3))
  );

  // 1: why fibre too — point at both fibre columns.
  await until(S(1));
  {
    const d = duration(1, 1.0);
    await play(
      pulse(lentils.fibreHeading, FIBRE, d),
      pulse(oats.fibreHeading, FIBRE, d)
    );
  }

  // 2: one green block = one fibre unit.
  const LEG_Y = P ? -3.55 : -2.25;

  const legend = group(
    block(FIBRE, 0.50, -1.55, LEG_Y),
    label("= 1 fibre unit", 0.35, LEG_Y, 28, FIBRE, true)
  );

  await until(S(2));
  await play(enter(legend, duration(2)));

  // 3: lentils give one fibre unit.
  await until(S(3));
  await play(enter(lentils.reveal, duration(3)));

  // 4: oats give two — the other way round from protein.
  await until(S(4));
  {
    const d = duration(4, 1.8);
    await play(enter(oats.reveal, d * 0.45));
    await play(
      ...oats.fibres.map(b => pulse(b, FIBRE, d * 0.5)),
      ...lentils.proteins.map(b => pulse(b, PROTEIN, d * 0.5))
    );
  }

  // 5: fibre target 6 or more.
  const fibreTarget = badge("FIBRE TARGET: 6 OR MORE", FIBRE, 0, LEG_Y, 23);

  await until(S(5));
  {
    const d = duration(5, 1.0);
    await play(leave(legend, d * 0.35));
    await play(enter(fibreTarget, d * 0.65));
  }

  // ------------------------------------------------------------
  // Bowl (3, 1) and two independent nutrient meters
  // ------------------------------------------------------------

  const BX = P ? 0 : -3.55;
  const BY = P ? 3.15 : 0.03;
  const MX = P ? 0 : 3.40;
  const FY = P ? 0.42 : 0.82;
  const PY = P ? -1.28 : -0.69;
  const CALC_Y = P ? -3.00 : -2.06;

  function bowl() {
    const heading = label("Our new bowl", BX, BY + 1.45, 30, INK, true);

    const body = ellipse(5.55, 2.08, BX, BY, "#a9c2dc", "#c8d9eb", 0.90);
    const inner = ellipse(5.15, 1.70, BX, BY + 0.12, "#93a9c5", "#26364b", 1);

    const kinds = ["lentil", "lentil", "lentil", "oat"];
    const icons = [];

    const sources = {
      lentilProtein: [],
      lentilFibre: [],
      oatProtein: [],
      oatFibre: []
    };

    kinds.forEach((kind, i) => {
      const item = scoop(kind, BX + (i - 1.5) * 1.12, BY + 0.14);
      icons.push(item.art);

      if (kind === "lentil") {
        sources.lentilProtein.push(...item.protein);
        sources.lentilFibre.push(...item.fibre);
      } else {
        sources.oatProtein.push(...item.protein);
        sources.oatFibre.push(...item.fibre);
      }
    });

    const amounts = group(
      label("x = 3 lentil scoops", BX, BY - 1.37, 24, CYAN, true),
      label("y = 1 oat scoop", BX, BY - 1.81, 24, PINK, true)
    );

    return {
      art: group(heading, body, inner, icons, amounts),
      amounts,
      sources
    };
  }

  function meter(name, color, y) {
    const pitch = P ? 0.76 : 0.66;
    const side = P ? 0.64 : 0.56;
    const start = P ? -2.28 : 1.25;

    const xs = Array.from({ length: 7 }, (_, i) => start + i * pitch);
    const slots = xs.slice(0, 6).map(x => slot(color, side, x, y));
    const fills = xs.map(x => block(color, side * 0.82, x, y));

    const heading = label(
      `${name}  ·  target 6`,
      P ? -0.78 : 2.55,
      y + 0.66,
      25,
      color,
      true,
      P ? 3.6 : 3.5
    );

    return {
      base: group(heading, slots),
      xs,
      fills,
      side
    };
  }

  const newBowl = bowl();
  const src = newBowl.sources;

  const fibreMeter = meter("Fibre", FIBRE, FY);
  const proteinMeter = meter("Protein", PROTEIN, PY);

  let calculation = null;

  function calcBox(rows, color, x = MX, y = CALC_Y, w = null, size = 25) {
    return textBox(rows, x, y, w || (P ? 6.35 : 5.55), 1.30, color, size);
  }

  async function updateCalculation(rows, color, d, extra = [], x = MX, y = CALC_Y, w = null, size = 25) {
    const next = calcBox(rows, color, x, y, w, size);

    if (calculation && live.has(calculation)) {
      await play(leave(calculation, d * 0.30));
    }

    await play(enter(next, d * 0.70), ...extra);
    calculation = next;
  }

  // 6: the new bowl (3, 1) and the fibre meter.
  await transition(6, [newBowl.art, fibreMeter.base]);

  // 7: the task, written under the meter.
  await until(S(7));
  {
    const d = duration(7, 1.2);
    await updateCalculation(
      [
        ["Bowl (3, 1): fibre units?", FIBRE],
        ["3 × 1 + 1 × 2 = ?", INK]
      ],
      FIBRE,
      d * 0.6
    );
    await play(pulse(newBowl.amounts, AMBER, d * 0.4));
  }

  // 8: YOUR TURN — 7 s of silence with a countdown ring.
  const YT_X = P ? 0 : MX;
  const YT_Y = P ? -2.30 : -1.32;
  const YT_W = P ? 6.60 : 5.55;
  const YT_H = 2.70;
  const TXT_X = YT_X + 0.55;
  const TXT_W = YT_W - 2.2;

  const yourTurn = group(
    panel(YT_W, YT_H, YT_X, YT_Y, AMBER),
    label("YOUR TURN", TXT_X, YT_Y + 0.80, 34, AMBER, true, TXT_W),
    label("Fibre of bowl (3, 1)", TXT_X, YT_Y + 0.18, 24, FIBRE, true, TXT_W),
    label("3 × 1 + 1 × 2 = ?", TXT_X, YT_Y - 0.55, 36, INK, true, TXT_W)
  );

  const ringX = YT_X - YT_W / 2 + 0.95;
  const ringDots = Array.from({ length: 12 }, (_, k) => {
    const a = Math.PI / 2 - 2 * Math.PI * k / 12;
    const dot = new M.Dot({
      point: pos(ringX + 0.55 * Math.cos(a), YT_Y + 0.55 * Math.sin(a)),
      radius: 0.075,
      color: AMBER
    });
    dot.setFill(AMBER, 1);
    return dot;
  });

  await until(S(8));
  {
    const span = E(8) - S(8);
    const d = Math.min(0.6, span * 0.08);

    if (calculation && live.has(calculation)) {
      await play(leave(calculation, d * 0.4));
    }
    calculation = null;

    await play(enter(yourTurn, d), ...ringDots.map(dot => enter(dot, d)));

    const fade = Math.max(0.05, Math.min(0.35, span / 13 * 0.8));

    for (let k = 0; k < ringDots.length; k++) {
      await until(S(8) + span * (k + 1) / 13);
      await play(leave(ringDots[k], fade));
    }
  }

  // 9: lentil fibre 3 × 1 = 3.
  await until(S(9));
  {
    const d = duration(9, 1.40);

    await play(leave(yourTurn, d * 0.25));

    await updateCalculation(
      [
        ["Lentils", CYAN],
        ["3 × 1 = 3", INK]
      ],
      FIBRE,
      d * 0.75,
      [release(src.lentilFibre, fibreMeter.fills.slice(0, 3), d * 0.75)]
    );
  }

  // 10: oat fibre 1 × 2 = 2.
  await until(S(10));
  {
    const d = duration(10, 1.25);

    await updateCalculation(
      [
        ["3 × 1 = 3", CYAN],
        ["1 × 2 = 2", PINK]
      ],
      FIBRE,
      d,
      [release(src.oatFibre, fibreMeter.fills.slice(3, 5), d * 0.70)]
    );
  }

  // 11: 3 + 2 = 5 < 6, fibre not met.
  const fibreFail = badge("NOT MET", RED, P ? 2.35 : 5.55, FY + 0.66, 19, 1.90);

  const missing = new M.RoundedRectangle({
    width: fibreMeter.side + 0.09,
    height: fibreMeter.side + 0.09,
    cornerRadius: 0.09,
    color: RED,
    strokeWidth: 2.4
  });

  missing.setFill(RED, 0);
  missing.moveTo(pos(fibreMeter.xs[5], FY));

  await until(S(11));
  {
    const d = duration(11, 1.20);

    await updateCalculation(
      [
        ["3 × 1 = 3", CYAN],
        ["1 × 2 = 2", PINK],
        ["3 + 2 = 5 < 6", RED]
      ],
      FIBRE,
      d,
      [draw(missing, d * 0.70), enter(fibreFail, d * 0.70)]
    );
  }

  // 12: look at the protein meter.
  await until(S(12));
  {
    const d = duration(12);

    if (calculation) {
      await play(leave(calculation, d * 0.35));
      calculation = null;
    }

    await play(enter(proteinMeter.base, d * 0.65));
  }

  // 13: protein 3 × 2 = 6 and 1 × 1 = 1.
  await until(S(13));
  {
    const d = duration(13, 1.85);

    calculation = calcBox(
      [
        ["3 × 2 = 6", CYAN],
        ["1 × 1 = 1", PINK]
      ],
      PROTEIN
    );

    await play(
      enter(calculation, d),
      stagger([
        release(src.lentilProtein, proteinMeter.fills.slice(0, 6), d * 0.74),
        release(src.oatProtein, proteinMeter.fills.slice(6, 7), d * 0.35)
      ], d, 0.75)
    );
  }

  // 14: 6 + 1 = 7, protein met.
  const proteinPass = badge("MET", FIBRE, P ? 2.35 : 5.55, PY + 0.66, 19, 1.90);

  await until(S(14));
  {
    const d = duration(14, 1.15);

    await updateCalculation(
      [
        ["3 × 2 = 6", CYAN],
        ["1 × 1 = 1", PINK],
        ["6 + 1 = 7 > 6", PROTEIN]
      ],
      PROTEIN,
      d,
      [enter(proteinPass, d * 0.70)]
    );
  }

  // 15: passing one test is not enough.
  const bothRequired = badge(
    "BOTH TARGETS MUST BE MET",
    AMBER,
    MX,
    CALC_Y,
    22,
    P ? 6.5 : 5.65
  );

  await until(S(15));
  {
    const d = duration(15, 1.40);

    if (calculation) {
      await play(leave(calculation, d * 0.25));
      calculation = null;
    }

    await play(enter(bothRequired, d * 0.45));
    await play(
      pulse(proteinPass, FIBRE, d * 0.30),
      pulse(fibreFail, RED, d * 0.30)
    );
  }

  // ------------------------------------------------------------
  // 16–17: The fibre constraint, large
  // ------------------------------------------------------------

  const RC_Y = P ? 0.50 : -0.20;
  const RC_W = P ? 6.80 : 8.00;

  const ruleCard = group(
    panel(RC_W, 3.60, 0, RC_Y, FIBRE),
    label("Fibre total for any bowl", 0, RC_Y + 1.25, 30, FIBRE, true, RC_W - 0.6)
  );

  const ruleEq = equation("x + 2y ≥ 6", 0, RC_Y + 0.25, 66, FIBRE, RC_W - 1.0);

  const ruleBadge = badge("SECOND CONSTRAINT", FIBRE, 0, RC_Y - 1.05, 24, RC_W - 0.8);

  await transition(16, [ruleCard, ruleEq], 1.50);

  await until(S(17));
  {
    const d = duration(17, 1.20);
    await play(enter(ruleBadge, d * 0.6), pulse(ruleEq, FIBRE, d));
  }

  // ------------------------------------------------------------
  // Graph geometry — identical mapping to Step 03
  // ------------------------------------------------------------

  const OX = P ? -2.70 : -5.45;
  const OY = P ? -0.65 : -2.05;
  const SX = P ? 0.80 : 1.10;
  const SY = P ? 0.65 : 0.56;
  const HI = 7;

  const p = (x, y, z = 0) => pos(OX + SX * x, OY + SY * y, z);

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
      arrow(p(0, 0), pos(OX + SX * HI + 0.13, OY), CYAN),
      arrow(p(0, 0), pos(OX, OY + SY * HI + 0.14), PINK)
    ];

    marks.push(label("0", OX - 0.19, OY - 0.23, 18, MUTED, true));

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

    const xName = label("Lentils, x (scoops)", OX + SX * HI / 2, OY - 0.66, 23, CYAN, true);

    let yName;

    if (P) {
      yName = label("Oats, y (scoops)", OX + SX * HI / 2, OY + SY * HI + 0.50, 24, PINK, true);
    } else {
      yName = label("Oats, y (scoops)", OX - 0.91, OY + SY * HI / 2, 23, PINK, true);
      yName.rotate(Math.PI / 2);
    }

    return group(grid, axes, marks, xName, yName);
  }

  function graphArea(vertices, color, opacity, depth = -0.35) {
    const obj = new M.Polygon({
      vertices: vertices.map(([x, y]) => p(x, y, depth)),
      color,
      strokeWidth: 0
    });

    obj.setFill(color, opacity);

    if (typeof obj.setZIndex === "function") {
      obj.setZIndex(depth < -0.3 ? -3 : -2);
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

    const outer = new M.Dot({ point: center, radius: radius * 2.45, color });
    outer.setFill(color, 0.10);

    const halo = new M.Dot({ point: center, radius: radius * 1.65, color });
    halo.setFill(color, 0.22);

    const dot = new M.Dot({ point: center, radius, color });
    dot.setFill(color, 1);

    const coord = label(`(${x}, ${y})`, center[0] + dx, center[1] + dy, 19, color, true, 1.45);

    return group(outer, halo, dot, coord);
  }

  function sidebar(rows, color = FIBRE) {
    const h = P ? 1.72 : 2.30;
    const spacing = P ? 0.50 : 0.61;

    const items = rows.map(([text, c, isEquation], i) => {
      const y = NOTE_Y + ((rows.length - 1) / 2 - i) * spacing;

      return isEquation
        ? equation(text, NOTE_X, y, 32, c, NOTE_W - 0.55)
        : label(text, NOTE_X, y, 24, c, true, NOTE_W - 0.45);
    });

    return group(panel(NOTE_W, h, NOTE_X, NOTE_Y, color), items);
  }

  async function swapNote(rows, color, d) {
    if (graphNote && live.has(graphNote)) {
      await play(leave(graphNote, d * 0.30));
    }
    graphNote = sidebar(rows, color);
    return graphNote;
  }

  const ax = graph();

  // Protein boundary: 2x + y = 6.
  const proteinLine = line(p(0, 6), p(3, 0), PROTEIN, 4.6);

  const proteinEqX = P ? 0.17 : -3.05;
  const proteinEqY = P ? 2.48 : 0.94;

  const proteinEq = lineLabel("2x + y = 6", PROTEIN, proteinEqX, proteinEqY);

  const proteinLeader = line(
    p(0.75, 4.5),
    pos(proteinEqX - proteinEq.getWidth() / 2, proteinEqY),
    PROTEIN,
    1.6
  );

  const proteinArea = graphArea(
    [[0, 6], [3, 0], [7, 0], [7, 7], [0, 7]],
    PROTEIN,
    0.17,
    -0.45
  );

  // Fibre boundary: x + 2y = 6.
  const fibreLine = line(p(0, 3), p(6, 0), FIBRE, 4.6);

  const fibreEqX = P ? 1.78 : 0.75;
  const fibreEqY = P ? 0.85 : -0.55;

  const fibreEq = lineLabel("x + 2y = 6", FIBRE, fibreEqX, fibreEqY);

  const fibreLeader = line(
    p(4.65, 0.675),
    pos(fibreEqX, fibreEqY - fibreEq.getHeight() / 2),
    FIBRE,
    1.6
  );

  const fibreArea = graphArea(
    [[0, 3], [6, 0], [7, 0], [7, 7], [0, 7]],
    FIBRE,
    0.17,
    -0.40
  );

  const feasibleArea = graphArea(
    [[0, 6], [2, 2], [6, 0], [7, 0], [7, 7], [0, 7]],
    BOTH,
    0.28,
    -0.25
  );

  const feasibleProteinEdge = line(p(0, 6), p(2, 2), PROTEIN, 6.4);
  const feasibleFibreEdge = line(p(2, 2), p(6, 0), FIBRE, 6.4);

  const feasibleAxisEdges = group(
    line(p(0, 6), p(0, 7), BOTH, 4.5),
    line(p(6, 0), p(7, 0), BOTH, 4.5)
  );

  let graphNote = null;

  // 18: graph with protein side, then the green line.
  await until(S(18));
  {
    const d = duration(18, 2.4);

    await clear(d * 0.15);
    await play(
      enter(proteinArea, d * 0.35),
      enter(ax, d * 0.35),
      enter(proteinLine, d * 0.35),
      enter(proteinLeader, d * 0.35),
      enter(proteinEq, d * 0.35)
    );

    graphNote = sidebar([
      ["On the green line", FIBRE, false],
      ["x + 2y = 6", FIBRE, true],
      ["Exactly six fibre units", INK, false]
    ]);

    await play(
      draw(fibreLine, d * 0.50),
      draw(fibreLeader, d * 0.50),
      enter(fibreEq, d * 0.50),
      enter(graphNote, d * 0.50)
    );
  }

  // 19: green shading above the line.
  await until(S(19));
  {
    const d = duration(19, 1.20);

    await swapNote([
      ["Green shading", FIBRE, false],
      ["x + 2y ≥ 6", FIBRE, true],
      ["More than six units", INK, false]
    ], FIBRE, d);

    await play(enter(fibreArea, d * 0.70), enter(graphNote, d * 0.70));
  }

  // 20: (3, 1) is protein-only.
  const rejected = point(3, 1, RED, 0.40, -0.34, 0.09);

  const rejectNote = badge(
    "(3, 1)  ·  PROTEIN YES, FIBRE NO",
    RED,
    NOTE_X,
    P ? -4.12 : -1.15,
    19,
    NOTE_W
  );

  await until(S(20));
  {
    const d = duration(20, 1.40);
    await play(enter(rejected, d * 0.6));
    await play(enter(rejectNote, d * 0.4));
  }

  // 21: both sides, or on a line.
  await until(S(21));
  {
    const d = duration(21, 1.60);

    await swapNote([
      ["Both constraints", INK, false],
      ["2x + y ≥ 6", PROTEIN, true],
      ["x + 2y ≥ 6", FIBRE, true]
    ], BOTH, d * 0.6);

    await play(enter(graphNote, d * 0.40));
    await play(
      pulse(proteinLine, PROTEIN, d * 0.40),
      pulse(fibreLine, FIBRE, d * 0.40)
    );
  }

  // 22: the overlap, boundary included.
  const feasibleTagPosition = P ? p(4.85, 6.25) : p(4.85, 4.80);

  const feasibleTag = badge(
    "BOTH TARGETS MET",
    BOTH,
    feasibleTagPosition[0],
    feasibleTagPosition[1],
    19,
    P ? 3.05 : 3.75
  );

  await until(S(22));
  {
    const d = duration(22, 1.70);

    await play(
      enter(feasibleArea, d),
      draw(feasibleProteinEdge, d),
      draw(feasibleFibreEdge, d),
      draw(feasibleAxisEdges, d),
      enter(feasibleTag, d)
    );
  }

  // 23: could any of them cost less than ten?
  const objectiveLine = dashed(p(0, 5), p(10 / 3, 0), AMBER, 3.5, 0.12);
  const improvementArrow = arrow(p(1.10, 3.35), p(0.48, 2.42), AMBER, 4);

  await until(S(23));
  {
    const d = duration(23, 1.35);

    await swapNote([
      ["Less than 10 coins?", AMBER, false],
      ["3x + 2y = 10", AMBER, true],
      ["Arrow: lower cost", INK, false]
    ], AMBER, d);

    await play(
      draw(objectiveLine, d * 0.70),
      draw(improvementArrow, d * 0.70),
      enter(graphNote, d * 0.70)
    );
  }

  // 24: too many bowls — we need a clever count.
  await until(S(24));
  {
    const d = duration(24, 1.20);

    await swapNote([
      ["Too many bowls", AMBER, false],
      ["to test one by one", INK, false],
      ["We need a clever count", AMBER, false]
    ], AMBER, d);

    await play(enter(graphNote, d * 0.70));
  }

  // ------------------------------------------------------------
  // 25: The important part marker
  // ------------------------------------------------------------

  const MK_Y = P ? 0.50 : -0.15;
  const MK_W = P ? 6.60 : 8.00;

  const marker = group(
    panel(MK_W, 2.60, 0, MK_Y, AMBER),
    badge("THE KEY IDEA", AMBER, 0, MK_Y + 0.50, 30, MK_W - 0.8),
    label("Let us go slowly, one step at a time", 0, MK_Y - 0.45, 28, INK, true, MK_W - 0.6)
  );

  await transition(25, [marker], 1.60);

  // ------------------------------------------------------------
  // 26–28: Count all required nutrient blocks
  // ------------------------------------------------------------

  const proofTitle = label(
    "Count all the required nutrient blocks",
    0,
    P ? 4.25 : 1.95,
    30,
    INK,
    true,
    P ? 6.75 : 11.5
  );

  const ROW_CX = P ? -0.30 : -0.25;
  const ROW_PY = P ? 2.05 : 0.78;
  const ROW_FY = P ? -0.15 : -0.57;
  const ROW_PITCH = P ? 0.76 : 0.80;
  const ROW_SIDE = 0.65;

  function requiredRow(name, color, y) {
    const xs = Array.from({ length: 6 }, (_, i) => ROW_CX + (i - 2.5) * ROW_PITCH);

    const heading = label(name, P ? ROW_CX : -4.65, P ? y + 0.79 : y, 30, color, true);
    const slots = xs.map(x => slot(color, ROW_SIDE, x, y));
    const fills = xs.map(x => block(color, 0.52, x, y));

    return {
      base: group(heading, slots),
      fills,
      xs
    };
  }

  const proteinRow = requiredRow("Protein", PROTEIN, ROW_PY);
  const fibreRow = requiredRow("Fibre", FIBRE, ROW_FY);

  // 26: look at the two rows.
  await transition(26, [proofTitle, proteinRow.base, fibreRow.base], 1.60);

  // 27: at least six of each.
  const sixProtein = label("At least 6", P ? ROW_CX : 4.18, P ? ROW_PY - 0.72 : ROW_PY, 28, PROTEIN, true);
  const sixFibre = label("At least 6", P ? ROW_CX : 4.18, P ? ROW_FY - 0.72 : ROW_FY, 28, FIBRE, true);

  await until(S(27));
  {
    const d = duration(27, 1.65);

    await play(
      stagger([
        stagger(proteinRow.fills.map(b => enter(b, d * 0.45)), d * 0.72, 0.10),
        stagger(fibreRow.fills.map(b => enter(b, d * 0.45)), d * 0.72, 0.10)
      ], d, 0.55),
      enter(sixProtein, d),
      enter(sixFibre, d)
    );
  }

  // 28: 6 + 6 = 12 blocks.
  const bracketX = proteinRow.xs[5] + ROW_SIDE / 2 + 0.25;
  const bracketTop = ROW_PY + ROW_SIDE / 2;
  const bracketBottom = ROW_FY - ROW_SIDE / 2;
  const bracketMid = (bracketTop + bracketBottom) / 2;

  const bracket = group(
    line(pos(bracketX - 0.17, bracketTop), pos(bracketX, bracketTop), AMBER, 2.6),
    line(pos(bracketX, bracketTop), pos(bracketX, bracketBottom), AMBER, 2.6),
    line(pos(bracketX - 0.17, bracketBottom), pos(bracketX, bracketBottom), AMBER, 2.6),
    line(pos(bracketX, bracketMid), pos(bracketX + 0.18, bracketMid), AMBER, 2.6)
  );

  const totalX = P ? 0 : 4.37;
  const totalY = P ? -2.35 : 0.10;

  const totalBlocks = group(
    label("6 + 6 = 12", totalX, totalY + 0.50, 38, AMBER, true),
    label("At least 12 blocks", totalX, totalY - 0.10, 26, INK, true),
    label("altogether", totalX, totalY - 0.54, 25, INK)
  );

  await until(S(28));
  {
    const d = duration(28, 1.40);

    await play(leave(sixProtein, d * 0.33), leave(sixFibre, d * 0.33));
    await play(enter(bracket, d * 0.67), enter(totalBlocks, d * 0.67));
  }

  // ------------------------------------------------------------
  // 29–35: Every scoop supplies three blocks, so at least 4 scoops
  // ------------------------------------------------------------

  function scoopCard(kind, x, y) {
    const lentil = kind === "lentil";
    const color = lentil ? CYAN : PINK;
    const w = P ? 6.60 : 5.60;

    const bg = panel(w, 2.66, x, y, color);
    const heading = label(lentil ? "Lentil scoop" : "Oat scoop", x, y + 0.91, 30, color, true);

    const colors = lentil ? [PROTEIN, PROTEIN, FIBRE] : [PROTEIN, FIBRE, FIBRE];
    const blocks = colors.map((c, i) => block(c, 0.64, x + (i - 1) * 0.82, y));

    const sum = label(
      lentil ? "2 + 1 = 3 blocks" : "1 + 2 = 3 blocks",
      x,
      y - 0.85,
      28,
      INK,
      true
    );

    return {
      base: group(bg, heading),
      reveal: group(blocks, sum)
    };
  }

  const lCard = scoopCard("lentil", leftCardX, P ? 2.55 : 0.32);
  const oCard = scoopCard("oat", rightCardX, P ? -0.60 : 0.32);

  const scoopTitle = badge("AT LEAST 12 BLOCKS NEEDED", AMBER, 0, P ? 4.55 : 2.10, 22);

  // 29: lentil scoop = 3 blocks.
  await transition(29, [scoopTitle, lCard.base, oCard.base, lCard.reveal], 1.50);

  // 30: oat scoop = 3 blocks.
  await until(S(30));
  await play(enter(oCard.reveal, duration(30, 1.10)));

  const PROOF_Y = P ? -3.10 : -1.96;
  const PROOF_W = P ? 6.65 : 9.00;

  calculation = null;

  // 31: every scoop gives three blocks.
  await until(S(31));
  await updateCalculation(
    [["Every scoop = 3 blocks", AMBER]],
    AMBER,
    duration(31, 1.10),
    [],
    0,
    PROOF_Y,
    PROOF_W,
    34
  );

  // 32: 12 ÷ 3 = 4.
  await until(S(32));
  await updateCalculation(
    [["12 ÷ 3 = 4", AMBER]],
    AMBER,
    duration(32, 1.20),
    [],
    0,
    PROOF_Y,
    PROOF_W,
    39
  );

  // 33: at least four scoops.
  await until(S(33));
  await updateCalculation(
    [
      ["12 ÷ 3 = 4", AMBER],
      ["At least 4 scoops", INK]
    ],
    AMBER,
    duration(33, 1.10),
    [],
    0,
    PROOF_Y,
    PROOF_W,
    29
  );

  // 34: four scoops alone are no guarantee.
  await until(S(34));
  await updateCalculation(
    [
      ["At least 4 scoops", AMBER],
      ["Not a guarantee: both tests still needed", INK]
    ],
    AMBER,
    duration(34, 1.10),
    [],
    0,
    PROOF_Y,
    P ? 6.65 : 10.70,
    26
  );

  // 35: example — four oat scoops give only four protein units.
  const EX_SY = P ? 2.55 : 0.95;
  const EX_RY = P ? 0.80 : -0.45;
  const EX_PITCH = P ? 0.85 : 0.80;
  const EX_SCALE = P ? 1.25 : 1.15;

  const exTitle = label("Example: 4 oat scoops", 0, P ? 4.45 : 1.95, 30, PINK, true);

  const exScoops = [0, 1, 2, 3].map(i =>
    scoop("oat", (i - 1.5) * (P ? 1.65 : 1.55), EX_SY, EX_SCALE)
  );

  const exXs = Array.from({ length: 6 }, (_, i) => (i - 2.5) * EX_PITCH);
  const exSlots = exXs.map(x => slot(PROTEIN, 0.65, x, EX_RY));
  const exFills = exXs.slice(0, 4).map(x => block(PROTEIN, 0.52, x, EX_RY));

  const exGaps = exXs.slice(4).map(x => {
    const r = new M.RoundedRectangle({
      width: 0.74,
      height: 0.74,
      cornerRadius: 0.09,
      color: RED,
      strokeWidth: 2.4
    });
    r.setFill(RED, 0);
    r.moveTo(pos(x, EX_RY));
    return r;
  });

  const exHeading = label(
    "Protein",
    P ? 0 : -3.45,
    P ? EX_RY + 0.70 : EX_RY,
    28,
    PROTEIN,
    true
  );

  const exVerdict = badge(
    "ONLY 4 PROTEIN UNITS  ·  4 < 6",
    RED,
    0,
    P ? -0.55 : -1.40,
    22,
    P ? 6.6 : 9.0
  );

  const exNote = label(
    "So 4 is only the smallest count",
    0,
    P ? -1.35 : -2.08,
    28,
    AMBER,
    true,
    P ? 6.6 : 10.0
  );

  await until(S(35));
  {
    const d = duration(35, 3.2);

    await clear(d * 0.12);
    calculation = null;

    await play(
      enter(exTitle, d * 0.22),
      enter(exHeading, d * 0.22),
      ...exScoops.map(s => enter(s.art, d * 0.22)),
      ...exSlots.map(s => enter(s, d * 0.22))
    );

    await play(release(exScoops.map(s => s.protein[0]), exFills, d * 0.30));

    await play(
      enter(exVerdict, d * 0.18),
      ...exGaps.map(g => draw(g, d * 0.18))
    );

    await until(S(35) + (E(35) - S(35)) * 0.6);
    await play(enter(exNote, Math.min(0.6, (E(35) - S(35)) * 0.15)));
  }

  // ------------------------------------------------------------
  // 36–42: Recount the same price in two parts
  // ------------------------------------------------------------

  function priceCard(kind, x, y) {
    const lentil = kind === "lentil";
    const color = lentil ? CYAN : PINK;
    const w = P ? 6.65 : 5.65;

    const bg = panel(w, 3.54, x, y, color);
    const heading = label(lentil ? "Lentil scoop" : "Oat scoop", x, y + 1.34, 30, color, true);

    const price = label(
      lentil ? "3 coins = 2 + 1" : "2 coins = 1 + 1",
      x,
      y + 0.69,
      29,
      AMBER,
      true
    );

    const pxs = lentil ? [x - 1.67, x - 0.77] : [x - 1.22];

    const scoopX = x + 1.43;
    const coinY = y + 0.08;
    const objectY = y - 0.67;

    const pCoins = pxs.map(px => coin(0.27, px, coinY));
    const scoopCoin = coin(0.27, scoopX, coinY);
    const pBlocks = pxs.map(px => block(PROTEIN, 0.48, px, objectY));
    const scoopIcon = neutralScoop(0.24, scoopX, objectY, color);

    const divider = dashed(
      pos(x + 0.28, y + 0.36),
      pos(x + 0.28, y - 1.39),
      MUTED,
      1.5,
      0.065
    );

    const proteinCaption = label("Protein blocks", x - 1.22, y - 1.30, 20, PROTEIN, true, 2.45);
    const scoopCaption = label("Scoop itself", scoopX, y - 1.30, 20, color, true, 2.30);

    const proteinLinks = pxs.map(px =>
      line(pos(px, coinY - 0.27), pos(px, objectY + 0.24), PROTEIN, 1.8)
    );

    const scoopLink = line(
      pos(scoopX, coinY - 0.27),
      pos(scoopX, objectY + 0.24),
      color,
      1.8
    );

    return {
      base: group(bg, heading),
      split: group(price, divider, pCoins, scoopCoin, pBlocks, scoopIcon),
      proteinAlignment: group(proteinCaption, proteinLinks),
      scoopAlignment: group(scoopCaption, scoopLink),
      pCoins,
      scoopCoin
    };
  }

  const lp = priceCard("lentil", leftCardX, P ? 2.65 : -0.13);
  const op = priceCard("oat", rightCardX, P ? -1.23 : -0.13);

  const priceTitle = label("Split the price of each scoop", 0, P ? 4.85 : 1.99, 30, AMBER, true);

  // 36: two price cards.
  await transition(36, [priceTitle, lp.base, op.base], 1.40);

  // 37: 3 = 2 + 1.
  await until(S(37));
  await play(enter(lp.split, duration(37, 1.15)));

  // 38: 2 = 1 + 1.
  await until(S(38));
  await play(enter(op.split, duration(38, 1.15)));

  // 39: first part — one coin per protein block.
  await until(S(39));
  await play(
    enter(lp.proteinAlignment, duration(39, 1.20)),
    enter(op.proteinAlignment, duration(39, 1.20))
  );

  // 40: lentil two coins, oat one coin.
  await until(S(40));
  {
    const d = duration(40, 2.2);
    await play(...lp.pCoins.map(c => pulse(c, AMBER, d * 0.45)));
    await play(...op.pCoins.map(c => pulse(c, AMBER, d * 0.45)));
  }

  // 41: second part — one coin for the scoop itself.
  await until(S(41));
  await play(
    enter(lp.scoopAlignment, duration(41, 1.15)),
    enter(op.scoopAlignment, duration(41, 1.15))
  );

  // 42: same price, new way to count.
  const samePrice = badge(
    "SAME PRICE  ·  DIFFERENT WAY TO COUNT",
    AMBER,
    0,
    P ? -3.63 : -2.38,
    21,
    P ? 6.70 : 11.50
  );

  await until(S(42));
  await play(enter(samePrice, duration(42)));

  // ------------------------------------------------------------
  // 43–49: Combine the two minimum counts on one receipt
  // ------------------------------------------------------------

  const receiptW = P ? 6.80 : 11.75;
  const receiptH = P ? 8.30 : 4.72;
  const receiptY = P ? 0.20 : -0.24;

  const receipt = panel(receiptW, receiptH, 0, receiptY, AMBER);

  const receiptTitle = label(
    "Minimum possible cost",
    0,
    P ? 3.85 : 1.75,
    34,
    AMBER,
    true,
    receiptW - 0.65
  );

  const P_ROW = P ? 2.10 : 0.77;
  const S_ROW = P ? -0.62 : -0.76;

  const pHeading = label(
    "Protein units",
    P ? -1.65 : -4.30,
    P ? P_ROW + 0.77 : P_ROW,
    27,
    PROTEIN,
    true,
    P ? 3.0 : 2.65
  );

  const sHeading = label(
    "Scoops",
    P ? -1.65 : -4.30,
    P ? S_ROW + 0.77 : S_ROW,
    27,
    INK,
    true
  );

  const dividerY = P ? 0.48 : -0.11;

  const receiptDivider = line(
    pos(-receiptW / 2 + 0.40, dividerY),
    pos(receiptW / 2 - 0.40, dividerY),
    GRID,
    1.8
  );

  const proteinPitch = P ? 0.72 : 0.62;
  const scoopPitch = P ? 0.89 : 0.85;

  const proteinXs = Array.from({ length: 6 }, (_, i) => (i - 2.5) * proteinPitch);
  const scoopXs = Array.from({ length: 4 }, (_, i) => (i - 1.5) * scoopPitch);

  const proteinIcons = proteinXs.map(x => block(PROTEIN, P ? 0.54 : 0.43, x, P_ROW));
  const scoopIcons = scoopXs.map(x => neutralScoop(P ? 0.25 : 0.21, x, S_ROW, INK));

  const pCountX = P ? 1.88 : 4.24;
  const sCountX = P ? 1.88 : 4.24;

  const proteinCount = label(
    "At least 6",
    pCountX,
    P ? P_ROW + 0.77 : P_ROW,
    27,
    PROTEIN,
    true,
    P ? 2.55 : 3.0
  );

  const scoopCount = label(
    "At least 4",
    sCountX,
    P ? S_ROW + 0.77 : S_ROW,
    27,
    INK,
    true,
    P ? 2.55 : 3.0
  );

  const receiptFrame = group(receipt, receiptTitle, pHeading, sHeading, receiptDivider);

  const pCoinY = P ? P_ROW - 0.66 : 0.26;
  const sCoinY = P ? S_ROW - 0.66 : -1.30;

  const proteinCoins = proteinXs.map(x => coin(P ? 0.23 : 0.19, x, pCoinY));
  const scoopCoins = scoopXs.map(x => coin(P ? 0.23 : 0.19, x, sCoinY));

  const proteinCost = label("≥ 6 coins", P ? 0 : 4.24, P ? pCoinY - 0.51 : pCoinY, 25, AMBER, true);
  const scoopCost = label("≥ 4 coins", P ? 0 : 4.24, P ? sCoinY - 0.51 : sCoinY, 25, AMBER, true);

  // 43: put the two counts together — empty receipt.
  await transition(43, [receiptFrame], 1.50);

  // 44: at least 6 protein units -> at least 6 coins.
  await until(S(44));
  {
    const d = duration(44, 1.90);

    await play(
      stagger([
        stagger(proteinIcons.map(b => enter(b, d * 0.42)), d * 0.65, 0.10),
        stagger(proteinCoins.map(c => enter(c, d * 0.42)), d * 0.65, 0.10)
      ], d, 0.50),
      enter(proteinCount, d * 0.6),
      enter(proteinCost, d)
    );
  }

  // 45: at least 4 scoops -> at least 4 coins.
  await until(S(45));
  {
    const d = duration(45, 1.80);

    await play(
      stagger([
        stagger(scoopIcons.map(s => enter(s, d * 0.42)), d * 0.65, 0.12),
        stagger(scoopCoins.map(c => enter(c, d * 0.42)), d * 0.65, 0.12)
      ], d, 0.50),
      enter(scoopCount, d * 0.6),
      enter(scoopCost, d)
    );
  }

  // 46: 6 + 4 = 10 coins minimum.
  const resultY = P ? -2.94 : -2.03;
  const resultW = P ? 6.20 : 10.65;
  const resultH = P ? 1.12 : 0.77;

  const resultBg = new M.RoundedRectangle({
    width: resultW,
    height: resultH,
    cornerRadius: 0.16,
    color: AMBER,
    strokeWidth: 2.3
  });

  resultBg.setFill(AMBER, 0.075);
  resultBg.moveTo(pos(0, resultY));

  let result;

  if (P) {
    result = group(
      resultBg,
      label("6 + 4 = 10", 0, resultY + 0.22, 37, AMBER, true, resultW - 0.45),
      label("coins minimum", 0, resultY - 0.28, 26, AMBER, true)
    );
  } else {
    result = group(
      resultBg,
      label("6 + 4 = 10 coins minimum", 0, resultY, 36, AMBER, true, resultW - 0.55)
    );
  }

  await until(S(46));
  await play(enter(result, duration(46, 1.40)));

  // 47: ten coins is the floor.
  const FLOOR_Y = P ? -3.40 : -2.33;
  const FLOOR_HALF = P ? 3.00 : 5.20;

  const floorLine = line(pos(-FLOOR_HALF, FLOOR_Y), pos(FLOOR_HALF, FLOOR_Y), AMBER, 5);

  const hatch = Array.from({ length: P ? 10 : 16 }, (_, k) => {
    const n = P ? 10 : 16;
    const hx = -FLOOR_HALF + 0.25 + k * (2 * FLOOR_HALF - 0.30) / (n - 1);
    return line(pos(hx, FLOOR_Y), pos(hx - 0.17, FLOOR_Y - 0.18), AMBER, 1.6);
  });

  let floorText;

  if (P) {
    floorText = group(
      label("Floor: 10 coins", 0, FLOOR_Y + 0.85, 34, AMBER, true, 6.2),
      label("6 + 4 = 10 · no bowl goes below", 0, FLOOR_Y + 0.38, 23, INK, true, 6.2)
    );
  } else {
    floorText = label(
      "Floor: 6 + 4 = 10 coins  ·  no bowl goes below",
      0,
      FLOOR_Y + 0.40,
      30,
      AMBER,
      true,
      10.6
    );
  }

  const floorDrawing = group(floorLine, hatch);

  await until(S(47));
  {
    const d = duration(47, 1.50);
    await play(leave(result, d * 0.30));
    await play(draw(floorDrawing, d * 0.70), enter(floorText, d * 0.70));
  }

  // 48: recap — 6 coins, 4 coins, at least 10.
  await until(S(48));
  {
    const d = duration(48, 3.0);
    await play(
      stagger([
        pulse(proteinCost, AMBER, d * 0.4),
        pulse(scoopCost, AMBER, d * 0.4),
        pulse(floorText, AMBER, d * 0.4)
      ], d, 0.45)
    );
  }

  // 49: next — a bowl that costs exactly ten.
  await until(S(LAST));
  {
    const d = duration(LAST, 1.0);
    await play(pulse(floorLine, AMBER, d));
  }

  // Every scene-owned object is removed before Step 05.
  const finishDuration = Math.max(0.05, Math.min(0.55, (E(LAST) - S(LAST)) * 0.15));

  await until(E(LAST) - finishDuration);
  await clear(finishDuration);
  await until(E(LAST));
}
