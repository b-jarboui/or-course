// STEP 01
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const { cyan, pink, violet, amber, ink, muted, grid } = C;

  const teal = "#46e2be";
  const coral = "#ff827f";
  const orange = "#ffad63";
  const green = "#79dc94";
  const gold = "#f5cd72";
  const panel = "#182536";
  const wood = "#a77b50";

  const pt = (x, y, z = 0) => [x, y, z];
  const group = (...objects) => new M.VGroup(...objects);
  const enter = (object, runTime = 0.55) =>
    new M.FadeIn(object, { runTime });
  const exit = (object, runTime = 0.35) =>
    new M.FadeOut(object, { runTime });
  const draw = (object, runTime = 0.65) =>
    new M.Create(object, { runTime });

  function line(start, end, color, strokeWidth = 2) {
    return new M.Line({ start, end, color, strokeWidth });
  }

  function label(value, position, size, color, width, height = 0.5, mono = false) {
    const text = T(value, size, color, mono, true);
    text.scale(Math.min(
      1,
      width / Math.max(0.001, text.getWidth()),
      height / Math.max(0.001, text.getHeight())
    ));
    return text.moveTo(position);
  }

  function tag(value, position, color, width, maxHeight = 0.52) {
    const object = pill(value, color, P ? 23 : 21);
    object.scale(Math.min(
      1,
      width / Math.max(0.001, object.getWidth()),
      maxHeight / Math.max(0.001, object.getHeight())
    ));
    return object.moveTo(position);
  }

  function rect(position, width, height, color, opacity = 0.12, strokeWidth = 2) {
    const object = new M.Rectangle({
      width, height, color, strokeWidth
    });
    object.setFill(color, opacity);
    return object.moveTo(position);
  }

  function polygon(vertices, color, opacity = 0.2, strokeWidth = 2) {
    const object = new M.Polygon({
      vertices, color, strokeWidth
    });
    object.setFill(color, opacity);
    return object;
  }

  function disk(position, radius, color, opacity = 1) {
    const object = new M.Dot({
      point: position, radius, color
    });
    object.setFill(color, opacity);
    object.setStrokeOpacity(0);
    return object;
  }

  function glow(position, color, radius = 0.09) {
    return group(
      disk(position, radius * 2.2, color, 0.19),
      disk(position, radius, color)
    );
  }

  function outline(position, width, height, color) {
    return rect(position, width, height, color, 0, 3.2);
  }

  function arrow(start, end, color, strokeWidth = 3) {
    const dx = end[0] - start[0];
    const dy = end[1] - start[1];
    const angle = Math.atan2(dy, dx);
    const head = 0.17;
    return group(
      line(start, end, color, strokeWidth),
      line(
        end,
        pt(
          end[0] - head * Math.cos(angle - 0.55),
          end[1] - head * Math.sin(angle - 0.55)
        ),
        color, strokeWidth
      ),
      line(
        end,
        pt(
          end[0] - head * Math.cos(angle + 0.55),
          end[1] - head * Math.sin(angle + 0.55)
        ),
        color, strokeWidth
      )
    );
  }

  function check(position, color = green, size = 0.15) {
    const [x, y] = position;
    return group(
      line(pt(x - size, y), pt(x - size * 0.25, y - size * 0.7), color, 4),
      line(pt(x - size * 0.25, y - size * 0.7),
        pt(x + size, y + size), color, 4)
    );
  }

  function cross(position, color = coral, size = 0.14) {
    const [x, y] = position;
    return group(
      line(pt(x - size, y - size), pt(x + size, y + size), color, 4),
      line(pt(x - size, y + size), pt(x + size, y - size), color, 4)
    );
  }

  // All visible objects are tracked individually.
  // No already-visible object is reparented into another VGroup.
  const visible = new Set();

  async function add(...objects) {
    const fresh = objects.filter(o => o && !visible.has(o));
    if (!fresh.length) return;
    await play(...fresh.map(o => enter(o)));
    fresh.forEach(o => visible.add(o));
  }

  async function remove(...objects) {
    const present = objects.filter(o => o && visible.has(o));
    if (!present.length) return;
    await play(...present.map(o => exit(o)));
    present.forEach(o => visible.delete(o));
  }

  async function replace(oldObject, newObject) {
    const animations = [];
    if (oldObject && visible.has(oldObject)) {
      animations.push(exit(oldObject, 0.28));
      visible.delete(oldObject);
    }
    if (newObject) {
      animations.push(enter(newObject, 0.42));
      visible.add(newObject);
    }
    if (animations.length) await play(...animations);
    return newObject;
  }

  async function create(...objects) {
    const fresh = objects.filter(o => o && !visible.has(o));
    if (!fresh.length) return;
    await play(...fresh.map(o => draw(o)));
    fresh.forEach(o => visible.add(o));
  }

  async function pulse(object) {
    await play(enter(object, 0.30));
    await play(exit(object, 0.45));
  }

  async function clear() {
    const objects = [...visible];
    if (objects.length) {
      await play(...objects.map(o => exit(o, 0.48)));
    }
    visible.clear();
  }

  // ---------------------------------------------------------
  // THE BAKERY
  // ---------------------------------------------------------

  const bakeryY = P ? 3.65 : 1.60;
  const bakeryScale = P ? 1.15 : 1;
  const B = (x, y) =>
    pt(x * bakeryScale, bakeryY + y * bakeryScale);

  const bakery = group(
    rect(B(0, -0.15), 4.1 * bakeryScale, 1.35 * bakeryScale, wood, 0.18),
    polygon([
      B(-2.25, 0.53),
      B(0, 1.12),
      B(2.25, 0.53)
    ], orange, 0.38, 2.5),
    rect(B(0, 0.17), 2.55 * bakeryScale, 0.47 * bakeryScale, panel, 1),
    label("BAKERY", B(0, 0.17), 34, ink, 2.35 * bakeryScale, 0.37),
    rect(B(-1.27, -0.35), 0.79 * bakeryScale, 0.62 * bakeryScale, cyan, 0.12),
    rect(B(1.27, -0.35), 0.79 * bakeryScale, 0.62 * bakeryScale, orange, 0.12),
    rect(B(0, -0.47), 0.69 * bakeryScale, 0.76 * bakeryScale, wood, 0.44),
    disk(B(0.20, -0.47), 0.045, gold),
    line(B(-1.66, -0.35), B(-0.88, -0.35), cyan),
    line(B(-1.27, -0.66), B(-1.27, -0.04), cyan),
    line(B(0.88, -0.35), B(1.66, -0.35), orange),
    line(B(1.27, -0.66), B(1.27, -0.04), orange)
  );

  function tray(position, color, scale = 1) {
    const [x, y] = position;
    const q = (a, b) => pt(x + a * scale, y + b * scale);

    return group(
      rect(q(0, 0), 0.74 * scale, 0.40 * scale, color, 0.18, 2),
      rect(q(0, -0.14), 0.64 * scale, 0.055 * scale, color, 0.8, 0),
      disk(q(-0.19, 0.03), 0.09 * scale, gold, 0.9),
      disk(q(0, 0.03), 0.09 * scale, gold, 0.9),
      disk(q(0.19, 0.03), 0.09 * scale, gold, 0.9)
    );
  }

  const productX = P ? 1.75 : 3.85;
  const productY = P ? 1.82 : 1.58;

  const standardProduct = group(
    tray(pt(-productX, productY), cyan, P ? 1.65 : 1.95),
    label(
      "Standard trays",
      pt(-productX, productY - 0.68),
      31, cyan, P ? 3.1 : 3.3, 0.48
    )
  );

  const richProduct = group(
    tray(pt(productX, productY), orange, P ? 1.65 : 1.95),
    label(
      "Rich trays",
      pt(productX, productY - 0.68),
      31, orange, P ? 3.1 : 3.3, 0.48
    )
  );

  const sunCenter = pt(P ? -2.92 : -2.95, P ? 4.45 : 2.35);
  const sunRays = [];
  for (let i = 0; i < 8; i++) {
    const a = 2 * Math.PI * i / 8;
    sunRays.push(line(
      pt(sunCenter[0] + 0.21 * Math.cos(a), sunCenter[1] + 0.21 * Math.sin(a)),
      pt(sunCenter[0] + 0.32 * Math.cos(a), sunCenter[1] + 0.32 * Math.sin(a)),
      gold, 2.5
    ));
  }

  const morning = group(
    disk(sunCenter, 0.15, gold),
    ...sunRays,
    tag("How many of each?", pt(0, P ? 0.62 : 0.43), gold, P ? 4.9 : 4.1)
  );

  const resourceX = P ? 2.40 : 4.12;
  const resourceY = P ? -1.45 : -0.92;
  const resourceW = P ? 2.24 : 3.78;
  const resourceH = P ? 3.08 : 2.18;

  const leftResource = -resourceX;
  const middleResource = 0;
  const rightResource = resourceX;

  const cardFrame = (x, color) =>
    rect(pt(x, resourceY), resourceW, resourceH, color, 0.075, 2);

  function containerIcon(x, y, color, divisions) {
    const w = P ? 1.10 : 1.38;
    const h = P ? 0.72 : 0.57;
    const parts = [
      rect(pt(x, y), w, h, color, 0.12, 2.5),
      rect(pt(x, y + h / 2 + 0.05), w + 0.13, 0.10, color, 0.35, 2),
      rect(pt(x, y - h * 0.13), w * 0.87, h * 0.57, color, 0.42, 0)
    ];

    for (let i = 1; i < divisions; i++) {
      const xx = x - w / 2 + w * i / divisions;
      parts.push(line(
        pt(xx, y - h * 0.42),
        pt(xx, y + h * 0.40),
        color, 1.3
      ));
    }
    return group(...parts);
  }

  const resourceTitleY = resourceY + resourceH / 2 - 0.27;
  const resourceIconY = resourceY + (P ? 0.61 : 0.20);
  const numberY = resourceY + (P ? -0.08 : -0.33);
  const resourceUnitY = numberY - 0.33;

  const standardCard = group(
    cardFrame(leftResource, cyan),
    label("Standard dough", pt(leftResource, resourceTitleY), 29,
      cyan, resourceW - 0.25, 0.36),
    containerIcon(leftResource, resourceIconY, cyan, 4)
  );

  const richCard = group(
    cardFrame(middleResource, orange),
    label("Rich dough", pt(middleResource, resourceTitleY), 29,
      orange, resourceW - 0.25, 0.36),
    containerIcon(middleResource, resourceIconY, orange, 3)
  );

  function mixerIcon(x, y) {
    const s = P ? 0.92 : 1;
    const q = (a, b) => pt(x + a * s, y + b * s);
    return group(
      rect(q(-0.48, 0), 0.16 * s, 0.65 * s, green, 0.34),
      rect(q(-0.07, 0.27), 0.91 * s, 0.18 * s, green, 0.36),
      rect(q(0.14, 0.06), 0.075 * s, 0.25 * s, green, 0.72, 0),
      polygon([
        q(-0.30, 0.01),
        q(0.58, 0.01),
        q(0.39, -0.31),
        q(-0.12, -0.31)
      ], green, 0.27, 2.5),
      rect(q(0, -0.37), 1.17 * s, 0.12 * s, green, 0.40)
    );
  }

  const mixerCard = group(
    cardFrame(rightResource, green),
    label("Mixer", pt(rightResource, resourceTitleY), 31,
      green, resourceW - 0.25, 0.36),
    mixerIcon(rightResource, resourceIconY)
  );

  const standardNumber = group(
    label("4", pt(leftResource, numberY), 43, cyan, 0.75, 0.43, true),
    label("standard trays", pt(leftResource, resourceUnitY),
      23, ink, resourceW - 0.22, 0.31)
  );

  const richNumber = group(
    label("3", pt(middleResource, numberY), 43, orange, 0.75, 0.43, true),
    label("rich trays", pt(middleResource, resourceUnitY),
      23, ink, resourceW - 0.22, 0.31)
  );

  const mixerNumber = group(
    label("5", pt(rightResource, numberY), 43, green, 0.75, 0.43, true),
    label("trays in total", pt(rightResource, resourceUnitY),
      23, ink, resourceW - 0.22, 0.31)
  );

  const statusY = P ? -4.30 : -2.53;
  let status = null;

  async function sayCase(heading, detail, color = ink) {
    const next = group(
      label(heading, pt(0, statusY + 0.15),
        P ? 40 : 36, color, FW - 1.1, 0.50),
      label(detail, pt(0, statusY - 0.36),
        25, ink, FW - 1.1, 0.37)
    );
    status = await replace(status, next);
  }

  const slotScale = P ? 0.55 : 0.65;
  const slotPositions = [];
  for (let i = 0; i < 5; i++) {
    slotPositions.push(pt(
      rightResource + (i % 3 - (i < 3 ? 1 : 0.5)) * (P ? 0.55 : 0.70),
      resourceY - (P ? 0.41 : 0.29) - Math.floor(i / 3) * 0.35
    ));
  }

  const mixerSlots = group(...slotPositions.map(pos =>
    rect(pos, 0.79 * slotScale, 0.45 * slotScale, green, 0.035, 1.8)
  ));

  const standardTrays = [];
  const richTrays = [];

  for (let i = 0; i < 4; i++) {
    standardTrays.push(tray(
      pt(
        leftResource + (i % 2 - 0.5) * (P ? 0.80 : 0.95),
        resourceY - 0.30 - Math.floor(i / 2) * 0.39
      ),
      cyan, slotScale
    ));
  }

  for (let i = 0; i < 3; i++) {
    richTrays.push(tray(
      pt(
        middleResource + (i - 1) * (P ? 0.56 : 0.73),
        resourceY - 0.45
      ),
      orange, slotScale
    ));
  }

  const doughChecks = group(
    check(pt(leftResource + resourceW / 2 - 0.23, resourceTitleY - 0.39)),
    check(pt(middleResource + resourceW / 2 - 0.23, resourceTitleY - 0.39))
  );

  const overflowPositions = [
    pt(rightResource - 0.38, resourceY - resourceH / 2 - 0.25),
    pt(rightResource + 0.38, resourceY - resourceH / 2 - 0.25)
  ];

  const overflowCross = cross(
    pt(rightResource + resourceW / 2 - 0.16,
      resourceY - resourceH / 2 - 0.25),
    coral, 0.12
  );

  // 0 — Introduce the seven special results.
  await until(S(0));
  const intro = group(
    label("7", pt(0, P ? 1.10 : 0.70),
      126, teal, 2.7, P ? 2.5 : 1.65, true),
    label("Special results", pt(0, P ? -0.65 : -0.68),
      48, ink, FW - 1.4, 0.82),
    label("Linear programming", pt(0, P ? -1.48 : -1.35),
      31, muted, FW - 1.5, 0.52)
  );
  await add(intro);

  // 1 — Identify the part of the series.
  await until(S(1));
  const part = tag(
    "PART 3 · TWO DIMENSIONS",
    pt(0, P ? -2.45 : -2.18),
    violet, FW - 1.5
  );
  await add(part);

  // 2 — Return to the bakery case.
  await until(S(2));
  await clear();
  await add(bakery);

  // 3 — Present both products before the mathematical model.
  await until(S(3));
  await add(standardProduct, richProduct);

  // 4 — The daily production decision.
  await until(S(4));
  await add(morning);

  // 5 — Introduce the idea of limited resources.
  await until(S(5));
  await remove(morning);
  await sayCase("Three limits", "The baker cannot make unlimited trays.", gold);

  // 6 — Standard dough.
  await until(S(6));
  await add(standardCard, standardNumber);

  // 7 — Rich dough.
  await until(S(7));
  await add(richCard, richNumber);

  // 8 — Mixer capacity.
  await until(S(8));
  await add(mixerCard, mixerNumber);

  // 9 — Both products share the mixer.
  await until(S(9));
  await sayCase("5 trays in total", "Standard and rich trays together.", green);
  await pulse(outline(
    pt(rightResource, resourceY),
    resourceW + 0.08, resourceH + 0.08, green
  ));

  // 10 — Recap the three resource limits.
  await until(S(10));
  await sayCase("4 · 3 · 5", "Standard dough · Rich dough · Mixer", ink);
  await pulse(group(
    outline(pt(leftResource, numberY), 0.86, 0.53, cyan),
    outline(pt(middleResource, numberY), 0.86, 0.53, orange),
    outline(pt(rightResource, numberY), 0.86, 0.53, green)
  ));

  // 11 — Test four standard trays and three rich trays.
  await until(S(11));
  await remove(standardNumber, richNumber, mixerNumber);
  await add(...standardTrays, ...richTrays, mixerSlots);
  await sayCase("Test plan: 4 + 3", "Four standard trays and three rich trays.", ink);

  // 12 — Both dough limits are respected.
  await until(S(12));
  await add(doughChecks);
  await sayCase("Enough dough", "Both containers can supply this plan.", green);

  // 13 — Seven trays cannot fit into five mixer slots.
  await until(S(13));
  const allTrays = [...standardTrays, ...richTrays];

  await play(...allTrays.map((object, i) =>
    new M.Transform(
      object,
      tray(
        i < 5 ? slotPositions[i] : overflowPositions[i - 5],
        i < 4 ? cyan : i === 4 ? orange : coral,
        slotScale
      ),
      { runTime: 1.45 }
    )
  ));

  await sayCase("4 + 3 = 7", "The mixer has only 5 slots.", coral);

  // 14 — Reject the test plan.
  await until(S(14));
  await add(overflowCross);
  await sayCase("7 > 5", "This plan does not fit.", coral);
  await pulse(outline(
    pt(rightResource, overflowPositions[0][1]),
    1.47, 0.43, coral
  ));

  // 15 — Restore the concise resource picture.
  await until(S(15));
  await remove(...allTrays, mixerSlots, doughChecks, overflowCross);
  await add(standardNumber, richNumber, mixerNumber);
  await sayCase("Two products · Three limits", "4 standard, 3 rich, 5 total.", ink);

  // ---------------------------------------------------------
  // THE MATHEMATICAL MODEL
  // ---------------------------------------------------------

  const left = P ? -2.78 : -5.85;
  const bottom = P ? -3.72 : -2.04;
  const width = P ? 6.10 : 8.55;
  const height = P ? 7.85 : 4.40;
  const limit = 7.15;

  const p = (x, y, z = 0) =>
    pt(
      left + x * width / limit,
      bottom + y * height / limit,
      z
    );

  const xAxis = line(p(0, 0), p(limit, 0), cyan, 3.2);
  const yAxis = line(p(0, 0), p(0, limit), pink, 3.2);

  const guides = [];
  const xTicks = [];
  const yTicks = [];

  for (let n = 1; n <= 7; n++) {
    const vertical = line(p(n, 0, -0.006), p(n, limit, -0.006), grid);
    const horizontal = line(p(0, n, -0.006), p(limit, n, -0.006), grid);

    vertical.setStrokeOpacity(0.78);
    horizontal.setStrokeOpacity(0.78);

    guides.push(vertical, horizontal);

    xTicks.push(line(p(n, -0.10), p(n, 0.10), cyan));
    xTicks.push(label(
      String(n), pt(p(n, 0)[0], bottom - 0.25),
      22, cyan, 0.42, 0.34, true
    ));

    yTicks.push(line(p(-0.07, n), p(0.07, n), pink));
    yTicks.push(label(
      String(n), pt(left - 0.25, p(0, n)[1]),
      22, pink, 0.40, 0.34, true
    ));
  }

  const base = group(
    ...guides,
    xAxis,
    yAxis,
    label("0", pt(left - 0.23, bottom - 0.25),
      22, muted, 0.4, 0.34, true)
  );

  const standard = group(
    ...xTicks,
    label(
      "Standard trays, x (trays)",
      pt(left + width / 2, bottom - 0.70),
      28, cyan, width, 0.52
    )
  );

  const richLabel = label(
    "Rich trays, y (trays)",
    pt(0, 0), 28, pink, height - 0.35, 0.52
  );
  richLabel.rotate(Math.PI / 2);
  richLabel.moveTo(pt(left - 0.80, bottom + height / 2));

  const rich = group(...yTicks, richLabel);

  function shade(vertices, color, opacity) {
    const region = new M.Polygon({
      vertices: vertices.map(([x, y]) => p(x, y, -0.012)),
      color,
      strokeWidth: 0
    });
    region.setFill(color, opacity);
    return region;
  }

  const corners = [[0, 0], [4, 0], [4, 1], [2, 3], [0, 3]];

  const feasible = shade(corners, teal, 0.29);

  const order = shade([
    [0, 6],
    [6, 0],
    [limit, 0],
    [limit, limit],
    [0, limit]
  ], coral, 0.26);

  const standardLimit = line(p(4, 0), p(4, limit), cyan, 3.5);
  const richLimit = line(p(0, 3), p(limit, 3), orange, 3.5);
  const mixer = line(p(0, 5), p(5, 0), green, 3.8);
  const orderLine = line(p(0, 6), p(6, 0), coral, 3.8);

  const standardTag = tag("x = 4", p(4, 6.64), cyan, 1.20, 0.42);
  const richTag = tag("y = 3", p(6.22, 3.48), orange, 1.12, 0.42);
  const mixerTag = tag("x + y = 5", p(1.15, 4.85), green,
    P ? 1.75 : 1.90, 0.42);
  const orderTag = tag("x + y = 6", p(5.30, 1.55), coral,
    P ? 1.75 : 1.90, 0.42);

  const cornerDots = group(...corners.map(([x, y]) =>
    glow(p(x, y), teal, 0.072)
  ));

  const regionOutline = group(...corners.map(([x, y], i) => {
    const next = corners[(i + 1) % corners.length];
    return line(p(x, y), p(next[0], next[1]), teal, 5.5);
  }));

  const readoutX = P ? 0 : 4.92;
  const readoutY = P ? -5.10 : 0.15;
  const readoutWidth = P ? 6.85 : 3.78;

  let readout = null;

  function readoutObject(heading, detail, color, secondDetail = "") {
    return group(
      label(
        heading,
        pt(readoutX, readoutY + (secondDetail ? 0.39 : 0.30)),
        P ? 39 : 37,
        color, readoutWidth - 0.12, 0.61
      ),
      label(
        detail,
        pt(readoutX, readoutY - (secondDetail ? 0.12 : 0.34)),
        26, ink, readoutWidth - 0.12, 0.40
      ),
      ...(secondDetail ? [
        label(
          secondDetail,
          pt(readoutX, readoutY - 0.58),
          24, muted, readoutWidth - 0.12, 0.36
        )
      ] : [])
    );
  }

  async function explain(heading, detail, color = ink, secondDetail = "") {
    readout = await replace(
      readout,
      readoutObject(heading, detail, color, secondDetail)
    );
  }

  async function clearReadout() {
    await remove(readout);
    readout = null;
  }

  const examplePoint = glow(p(2, 1), gold, 0.10);
  const exampleTag = tag("(2, 1)", p(2.75, 1.48), gold, 1.26, 0.42);

  const fractionPoint = glow(p(0.5, 0.5), cyan, 0.095);
  const fractionTag = tag("(0.5, 0.5)", p(1.33, 1.04), cyan,
    P ? 1.57 : 1.85, 0.44);

  const fractionPath = line(p(0, 0.5), p(0.5, 0.5), cyan, 3.5);

  const standardPrice = group(
    disk(p(6.38, 0.77), 0.19, gold, 0.90),
    label("?", p(6.38, 0.77), 25, panel, 0.30, 0.29, true)
  );

  const richPrice = group(
    disk(p(0.65, 6.50), 0.19, gold, 0.90),
    label("?", p(0.65, 6.50), 25, panel, 0.30, 0.29, true)
  );

  // 16 — Transition from the bakery to mathematics.
  await until(S(16));
  await clear();
  status = null;

  const modelIntro = group(
    label("From bakery to graph", pt(0, 0.55),
      44, ink, FW - 1.2, 0.78),
    label("A production plan is a point.", pt(0, -0.35),
      31, teal, FW - 1.3, 0.55)
  );
  await add(modelIntro);

  // 17 — Draw the coordinate system.
  await until(S(17));
  await remove(modelIntro);
  await add(base);

  // 18 — Standard trays on the horizontal axis.
  await until(S(18));
  await add(standard);
  await explain("x", "Number of standard trays", cyan);
  await pulse(line(p(0, 0), p(limit, 0), cyan, 6));

  // 19 — Rich trays on the vertical axis.
  await until(S(19));
  await add(rich);
  await explain("y", "Number of rich trays", pink);
  await pulse(line(p(0, 0), p(0, limit), pink, 6));

  // 20 — One point represents one daily plan.
  await until(S(20));
  await add(examplePoint, exampleTag);
  await explain("(x, y)", "One point = one daily plan", gold);

  // 21 — Fractional amounts are allowed.
  await until(S(21));
  await remove(examplePoint, exampleTag);
  await add(fractionPoint, fractionTag);
  await create(fractionPath);
  await explain("0.5 tray", "Smaller batches are allowed.", cyan);

  // 22 — Earnings exist, but prices are not yet specified.
  await until(S(22));
  await remove(fractionPoint, fractionTag, fractionPath);
  await add(standardPrice, richPrice);
  await explain("Coins per tray", "We will give the prices later.", gold);

  // 23 — First boundary: x = 4.
  await until(S(23));
  await remove(standardPrice, richPrice);
  await create(standardLimit);
  await add(standardTag);
  await explain("x = 4", "Standard dough boundary", cyan);

  // 24 — First inequality: x ≤ 4.
  await until(S(24));
  await explain("x ≤ 4", "At most 4 standard trays", cyan);
  await pulse(arrow(p(3.85, 5.76), p(2.65, 5.76), cyan));

  // 25 — Second boundary: y = 3.
  await until(S(25));
  await create(richLimit);
  await add(richTag);
  await explain("y = 3", "Rich dough boundary", orange);

  // 26 — Second inequality: y ≤ 3.
  await until(S(26));
  await explain("y ≤ 3", "At most 3 rich trays", orange);
  await pulse(arrow(p(6.30, 2.85), p(6.30, 1.82), orange));

  // 27 — Third boundary: the mixer line.
  await until(S(27));
  await create(mixer);
  await add(mixerTag);
  await explain("x + y = 5", "The mixer boundary", green);

  // 28 — Third inequality: the shared capacity.
  await until(S(28));
  await explain("x + y ≤ 5", "At most 5 trays in total", green);
  await pulse(arrow(p(2.52, 2.32), p(1.62, 1.42), green));

  // 29 — Define a constraint.
  await until(S(29));
  await explain(
    "Constraint",
    "A rule every plan",
    ink,
    "must follow."
  );

  // 30 — Nonnegative production.
  await until(S(30));
  await explain("x ≥ 0, y ≥ 0", "No negative production", ink);
  await pulse(group(
    line(p(0, 0), p(limit, 0), cyan, 5.5),
    line(p(0, 0), p(0, limit), pink, 5.5)
  ));

  // 31 — Reveal the original feasible region.
  await until(S(31));
  await add(feasible);
  await explain("Feasible region", "All the allowed plans", teal);

  // 32 — All constraints must hold simultaneously.
  await until(S(32));
  await pulse(regionOutline);
  await explain(
    "Every constraint",
    "All rules must hold",
    teal,
    "at the same time."
  );

  // 33 — Identify the five corners.
  await until(S(33));
  const cornerLabels = group(
    tag("(0, 0)", p(0.62, 0.46), teal, 1.08, 0.34),
    tag("(4, 0)", p(4.62, 0.40), teal, 1.08, 0.34),
    tag("(4, 1)", p(4.65, 1.40), teal, 1.08, 0.34),
    tag("(2, 3)", p(1.53, 2.48), teal, 1.08, 0.34),
    tag("(0, 3)", p(0.68, 3.48), teal, 1.08, 0.34)
  );

  await add(cornerDots, cornerLabels);
  await explain("5 corners", "Five important boundary points", teal);

  // 34 — Focus on the endpoints of the mixer edge.
  await until(S(34));
  await remove(cornerLabels);

  const mixerEdge = line(p(2, 3), p(4, 1), green, 6);

  const mixerEnds = group(
    glow(p(4, 1), gold, 0.10),
    glow(p(2, 3), gold, 0.10),
    tag("(4, 1)", p(4.70, 1.22), gold, 1.20, 0.40),
    tag("(2, 3)", p(1.49, 2.48), gold, 1.20, 0.40)
  );

  await create(mixerEdge);
  await add(mixerEnds);
  await explain("Mixer edge", "From (2, 3) to (4, 1)", green);

  // 35 — Verify the totals at both endpoints.
  await until(S(35));
  const sums = group(
    label("4 + 1 = 5", pt(readoutX, readoutY + 0.34),
      39, green, readoutWidth, 0.59, true),
    label("2 + 3 = 5", pt(readoutX, readoutY - 0.34),
      39, green, readoutWidth, 0.59, true)
  );
  readout = await replace(readout, sums);

  // 36 — Explain what the calculations mean.
  await until(S(36));
  await explain("Exactly 5 trays", "The mixer is full on this edge.", green);
  await pulse(line(p(2, 3), p(4, 1), gold, 8));

  // 37 — The normal bounded region.
  await until(S(37));
  await remove(mixerEdge, mixerEnds);
  await explain(
    "Closed shape",
    "A best plan can be",
    teal,
    "found at a corner."
  );
  await pulse(regionOutline);

  // 38 — Introduce special outcomes.
  await until(S(38));
  await explain("7 special cases", "Not every problem behaves this way.", violet);

  // 39 — Begin the first special case.
  await until(S(39));
  await explain("CASE 1", "A new constraint", gold);

  // ---------------------------------------------------------
  // CASE 1: NO FEASIBLE SOLUTION
  // ---------------------------------------------------------

  function orderSlip(includeQuantity) {
    const w = P ? 6.20 : 3.35;
    const h = P ? 1.28 : 2.18;
    const x = readoutX;
    const y = readoutY;

    return group(
      rect(pt(x, y), w, h, coral, 0.075, 2.5),
      label(
        "CUSTOMER ORDER",
        pt(x, y + (P ? 0.35 : 0.71)),
        27, coral, w - 0.3, 0.38
      ),
      ...(includeQuantity ? [
        label(
          "At least 6 trays",
          pt(x, y + (P ? -0.12 : 0.04)),
          40, ink, w - 0.3, 0.57
        ),
        ...(P ? [] : [
          label("Standard + rich",
            pt(x, y - 0.57), 25, muted, w - 0.3, 0.42)
        ])
      ] : [
        ...[-0.02, -0.40].slice(0, P ? 1 : 2).map(dy =>
          line(pt(x - w * 0.30, y + dy),
            pt(x + w * 0.30, y + dy), muted, 2)
        )
      ])
    );
  }

  // 40 — A customer sends an order.
  await until(S(40));
  readout = await replace(readout, orderSlip(false));

  // 41 — Reveal the minimum required quantity.
  await until(S(41));
  readout = await replace(readout, orderSlip(true));

  // 42 — Convert the order into mathematics.
  await until(S(42));
  await explain("x + y ≥ 6", "At least 6 trays in total", coral);

  // 43 — Draw the red line through the two intercepts.
  await until(S(43));
  await create(orderLine);
  await add(orderTag);

  const intercepts = group(
    glow(p(6, 0), coral, 0.095),
    glow(p(0, 6), coral, 0.095),
    tag("(6, 0)", p(6.03, 0.53), coral, 1.15, 0.38),
    tag("(0, 6)", p(0.72, 6.20), coral, 1.15, 0.38)
  );

  await add(intercepts);
  await explain("x + y = 6", "Through (6, 0) and (0, 6)", coral);

  // 44 — Shade the side away from the origin.
  await until(S(44));
  await add(order);
  await remove(intercepts);
  await explain("6 trays or more", "The red side meets the order.", coral);
  await pulse(arrow(p(4.15, 2.25), p(5.00, 3.10), coral, 3.5));

  // 45 — Ask the learner to test the corner (2, 3).
  await until(S(45));
  const chosenPoint = glow(p(2, 3), gold, 0.115);
  const chosenTag = tag("(2, 3)", p(1.42, 2.48), gold, 1.30, 0.42);

  await add(chosenPoint, chosenTag);
  await explain(
    "Plan (2, 3)",
    "Does it meet the order",
    gold,
    "for at least 6 trays?"
  );

  // 46 — Seven seconds of silent individual practice.
  await until(S(46));
  await clearReadout();

  const turnX = readoutX;
  const turnY = P ? -5.11 : 0.15;
  const turnW = P ? 6.72 : 3.78;
  const turnH = P ? 1.40 : 3.15;

  const textX = P ? -0.80 : turnX;
  const ringX = P ? 2.60 : turnX;
  const ringY = P ? turnY : turnY - 0.88;
  const ringRadius = P ? 0.45 : 0.49;

  const turnCard = group(
    rect(pt(turnX, turnY), turnW, turnH, gold, 0.08, 2),
    label(
      "YOUR TURN",
      pt(textX, turnY + (P ? 0.40 : 1.14)),
      31, gold, P ? 4.6 : turnW - 0.30, 0.38
    ),
    label(
      "Plan (2, 3)",
      pt(textX, turnY + (P ? 0.02 : 0.58)),
      39, ink, P ? 4.6 : turnW - 0.30, 0.48
    ),
    label(
      "Is x + y ≥ 6?",
      pt(textX, turnY - (P ? 0.39 : 0.03)),
      35, gold, P ? 4.6 : turnW - 0.30, 0.45
    ),
    label("THINK", pt(ringX, ringY), 17, muted, 0.72, 0.22)
  );

  const countdown = [];
  const countdownCount = 12;

  for (let i = 0; i < countdownCount; i++) {
    const a = Math.PI / 2 - 2 * Math.PI * i / countdownCount;
    countdown.push(disk(
      pt(
        ringX + ringRadius * Math.cos(a),
        ringY + ringRadius * Math.sin(a)
      ),
      0.051, gold, 0.95
    ));
  }

  await play(
    enter(turnCard, 0.23),
    ...countdown.map(o => enter(o, 0.23))
  );

  visible.add(turnCard);
  countdown.forEach(o => visible.add(o));

  const pauseDuration = Math.max(0, E(46) - S(46));

  for (let i = 0; i < countdownCount; i++) {
    const fraction = (i + 1) / countdownCount;
    const fadeAt = S(46) + Math.max(
      0.30,
      (pauseDuration - 0.18) * fraction
    );

    await until(fadeAt);
    await play(exit(countdown[i], 0.13));
    visible.delete(countdown[i]);
  }

  // 47 — Reveal the calculation only after the pause.
  await until(S(47));
  await remove(turnCard, ...countdown);
  await explain("2 + 3 = 5", "This plan makes 5 trays.", ink);

  // 48 — Compare the result with the order.
  await until(S(48));
  await explain("5 < 6", "One tray short of the order.", coral);

  const rejectedPoint = cross(
    pt(p(2, 3)[0] + 0.25, p(2, 3)[1] + 0.23),
    coral, 0.115
  );
  await add(rejectedPoint);

  // 49 — The mixer is full, but the order is not met.
  await until(S(49));
  await explain(
    "Mixer: yes",
    "Customer order: no",
    coral
  );
  await pulse(glow(p(2, 3), gold, 0.15));

  // 50 — Every original feasible point has a total of at most 5.
  await until(S(50));
  await remove(chosenPoint, chosenTag, rejectedPoint);
  await explain("x + y ≤ 5", "Every plan in the teal region.", teal);
  await pulse(regionOutline);

  // 51 — Every point on the red side requires at least 6.
  await until(S(51));
  await explain("x + y ≥ 6", "Every plan in the red region.", coral);
  await pulse(line(p(0, 6), p(6, 0), coral, 6.5));

  // 52 — Mark the gap between the parallel boundaries.
  await until(S(52));

  const gapStart = p(2.82, 2.18);
  const gapEnd = p(3.32, 2.68);

  const gapDX = gapEnd[0] - gapStart[0];
  const gapDY = gapEnd[1] - gapStart[1];
  const gapLength = Math.sqrt(gapDX * gapDX + gapDY * gapDY);

  const capX = -gapDY / gapLength * 0.10;
  const capY = gapDX / gapLength * 0.10;

  const gap = group(
    line(gapStart, gapEnd, ink, 3.2),
    line(
      pt(gapStart[0] - capX, gapStart[1] - capY),
      pt(gapStart[0] + capX, gapStart[1] + capY),
      ink, 3.2
    ),
    line(
      pt(gapEnd[0] - capX, gapEnd[1] - capY),
      pt(gapEnd[0] + capX, gapEnd[1] + capY),
      ink, 3.2
    )
  );

  const gapLabel = tag("GAP", p(3.88, 2.62), ink, 0.91, 0.35);

  await add(gap, gapLabel);
  await explain("No overlap", "The shaded areas never touch.", ink);

  // 53 — Display the two incompatible conditions.
  await until(S(53));

  const contradiction = group(
    label(
      "x + y ≤ 5",
      pt(readoutX, readoutY + 0.38),
      37, green, readoutWidth, 0.50, true
    ),
    label(
      "x + y ≥ 6",
      pt(readoutX, readoutY - 0.14),
      37, coral, readoutWidth, 0.50, true
    ),
    label(
      "Cannot both be true",
      pt(readoutX, readoutY - 0.63),
      24, ink, readoutWidth, 0.34
    )
  );

  readout = await replace(readout, contradiction);

  // 54 — Introduce the mathematical term.
  await until(S(54));
  await explain(
    "INFEASIBLE",
    "No plan follows all the rules.",
    coral
  );

  // 55 — The region satisfying every constraint is empty.
  await until(S(55));
  await explain(
    "Empty feasible region",
    "No feasible solution",
    coral
  );
  await pulse(line(gapStart, gapEnd, gold, 5.5));

  // 56 — Relate the mathematical result to the bakery.
  await until(S(56));
  await explain(
    "Order impossible",
    "Mixer: at most 5",
    coral,
    "Order: at least 6"
  );

  // 57 — Show practical responses without changing the graph.
  await until(S(57));

  const choices = group(
    label(
      "Change something",
      pt(readoutX, readoutY + 0.47),
      30, gold, readoutWidth, 0.40
    ),
    label(
      "Use a bigger mixer",
      pt(readoutX, readoutY - 0.02),
      28, green, readoutWidth, 0.39
    ),
    label(
      "or refuse the order",
      pt(readoutX, readoutY - 0.52),
      27, ink, readoutWidth, 0.38
    )
  );

  readout = await replace(readout, choices);

  // 58 — Infeasibility is a valid mathematical result.
  await until(S(58));
  await explain(
    "A real answer",
    "Not a mistake in the graph.",
    gold
  );
  await pulse(line(gapStart, gapEnd, ink, 5.5));

  // 59 — Final recap: no common feasible point.
  await until(S(59));
  await remove(gapLabel);
  await explain(
    "INFEASIBLE",
    "No feasible solution",
    coral
  );
  await pulse(line(gapStart, gapEnd, gold, 5.5));

  // 60 — Prepare the transition to the unbounded case.
  await until(S(60));
  await explain(
    "Next: Unbounded",
    "What if there is too much freedom?",
    violet
  );

  await until(Math.max(S(60), E(60) - 0.55));
  await clear();
}
