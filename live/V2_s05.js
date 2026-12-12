// STEP 05
export default async function (L) {
  const {
    M, S, E, until, play, show, showA,
    T, pill, P, FW, FH, C
  } = L;

  const INK = C.ink;
  const MUTED = C.muted;
  const CYAN = C.cyan;
  const PINK = C.pink || '#f58db4';
  const VIOLET = C.violet;
  const GREEN = C.green;
  const AMBER = C.amber;
  const RED = C.red || '#ef4444';

  const PANEL = '#10182e';
  const GRID = '#30405d';
  const CREAM = '#f8f3e8';
  const GOLD = '#f6c453';
  const SOFT_GREEN = '#34d399';

  const PI = Math.PI;
  const pos = (x, y) => [x, y, 0];

  // ============================================================
  // Animation and scene lifecycle
  // ============================================================

  const visible = new Set();

  function duration(i, preferred = 1.0) {
    return Math.min(preferred, Math.max(0.12, (E(i) - S(i)) * 0.80));
  }

  function group(...objects) {
    return new M.VGroup(...objects.flat().filter(Boolean));
  }

  function fadeIn(object, rt = 0.7) {
    visible.add(object);
    return new M.FadeIn(object, { runTime: rt });
  }

  function fadeOut(object, rt = 0.45) {
    visible.delete(object);
    return new M.FadeOut(object, { runTime: rt });
  }

  function indicate(object, color, rt = 0.8, scaleFactor = 1.06) {
    return new M.Indicate(object, { color, scaleFactor, runTime: rt });
  }

  function reveal(objects, rt = 1.0, lag = 0.16) {
    return new M.LaggedStart(
      objects.map(object => fadeIn(object, rt * 0.75)),
      { lagRatio: lag, runTime: rt }
    );
  }

  function emphasize(objects, color, rt = 1.0) {
    return new M.LaggedStart(
      objects.map(object => indicate(object, color, rt, 1.06)),
      { lagRatio: 0.20, runTime: rt }
    );
  }

  async function clear(rt = 0.45) {
    const objects = [...visible];
    if (objects.length) {
      await play(...objects.map(object => fadeOut(object, rt)));
    }
  }

  async function transition(i, objects, preferred = 1.4) {
    await until(S(i));
    const rt = duration(i, preferred);
    await clear(rt * 0.40);
    await play(reveal(objects, rt * 0.60, 0.10));
  }

  async function replace(i, oldObjects, newObjects, preferred = 1.0) {
    await until(S(i));
    const rt = duration(i, preferred);
    if (oldObjects.length) {
      await play(...oldObjects.map(object => fadeOut(object, rt * 0.40)));
    }
    if (newObjects.length) {
      await play(...newObjects.map(object => fadeIn(object, rt * 0.60)));
    }
  }

  // ============================================================
  // Geometry and typography
  // ============================================================

  function fit(object, maxWidth) {
    if (maxWidth && object.getWidth() > maxWidth) {
      object.scale(maxWidth / object.getWidth());
    }
    return object;
  }

  function label(text, x, y, size = 24, color = INK, bold = false, maxWidth = null) {
    const object = T(text, size, color, bold);
    fit(object, maxWidth);
    object.moveTo(pos(x, y));
    return object;
  }

  function formula(parts, x, y, size = 26, maxWidth = 5.0) {
    const texts = parts.map(([text, color]) => T(text, size, color, true));
    const gap = 0.035;
    const widths = texts.map(text => text.getWidth());
    const totalWidth =
      widths.reduce((sum, width) => sum + width, 0) +
      Math.max(0, texts.length - 1) * gap;
    const scale = Math.min(1, maxWidth / Math.max(totalWidth, 0.01));
    let cursor = x - totalWidth * scale / 2;
    texts.forEach((text, i) => {
      if (scale < 1) text.scale(scale);
      const width = widths[i] * scale;
      text.moveTo(pos(cursor + width / 2, y));
      cursor += width + gap * scale;
    });
    return group(...texts);
  }

  function tag(text, color, x, y, size = 20, maxWidth = null) {
    const object = pill(text, color, size);
    fit(object, maxWidth);
    object.moveTo(pos(x, y));
    return object;
  }

  function rectangle(x, y, width, height, color, opacity = 1, stroke = color, sw = 0, radius = 0.06) {
    const object = new M.RoundedRectangle({
      width, height, cornerRadius: radius, color: stroke, strokeWidth: sw
    });
    object.setFill(color, opacity);
    object.moveTo(pos(x, y));
    return object;
  }

  function panel(width, height, x, y, color = GRID) {
    return rectangle(x, y, width, height, PANEL, 0.97, color, 1.8, 0.20);
  }

  function ellipse(x, y, width, height, color, opacity = 1, stroke = color, sw = 0) {
    const object = new M.Ellipse({ width, height, color: stroke, strokeWidth: sw });
    object.setFill(color, opacity);
    object.moveTo(pos(x, y));
    return object;
  }

  function circle(x, y, radius, color, opacity = 1, stroke = color, sw = 0) {
    const object = new M.Circle({ radius, color: stroke, strokeWidth: sw });
    object.setFill(color, opacity);
    object.moveTo(pos(x, y));
    return object;
  }

  function line(a, b, color = GRID, sw = 2) {
    return new M.Line({ start: a, end: b, color, strokeWidth: sw });
  }

  function horizontal(x1, x2, y, color = GRID, sw = 2) {
    return line(pos(x1, y), pos(x2, y), color, sw);
  }

  function polygon(vertices, color, opacity = 1, sw = 0) {
    const object = new M.Polygon({ vertices, color, strokeWidth: sw });
    object.setFill(color, opacity);
    return object;
  }

  function dashed(a, b, color, sw = 2, dash = 0.12) {
    return new M.DashedLine({
      start: a, end: b, color, strokeWidth: sw, dashLength: dash, dashedRatio: 0.60
    });
  }

  function arrow(a, b, color, sw = 3, tip = 0.15) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const length = Math.hypot(dx, dy);
    const ux = dx / length;
    const uy = dy / length;
    const bx = b[0] - ux * tip;
    const by = b[1] - uy * tip;
    const half = tip * 0.43;
    const shaft = line(a, pos(bx, by), color, sw);
    const head = polygon([
      b,
      pos(bx - uy * half, by + ux * half),
      pos(bx + uy * half, by - ux * half)
    ], color);
    return group(shaft, head);
  }

  function glowDot(x, y, color, radius = 0.09) {
    const halo = circle(x, y, radius * 2.8, color, 0.075);
    const inner = circle(x, y, radius * 1.75, color, 0.20);
    const core = new M.Dot({ point: pos(x, y), radius, color });
    return { group: group(halo, inner, core), core };
  }

  function formulaBox(parts, x, y, color = AMBER, size = 28, width = 5.0, height = 0.72) {
    return group(
      panel(width, height, x, y, color),
      formula(parts, x, y, size, width - 0.45)
    );
  }

  function checkMark(x, y, color = GREEN, s = 1) {
    return group(
      line(pos(x - 0.16 * s, y), pos(x - 0.05 * s, y - 0.12 * s), color, 4),
      line(pos(x - 0.05 * s, y - 0.12 * s), pos(x + 0.18 * s, y + 0.16 * s), color, 4)
    );
  }

  function cross(x, y, r) {
    return group(
      line(pos(x - r, y - r), pos(x + r, y + r), RED, 5),
      line(pos(x - r, y + r), pos(x + r, y - r), RED, 5)
    );
  }

  // ============================================================
  // Reusable illustrations
  // ============================================================

  function coin(x, y, scale = 1) {
    const r = 0.25 * scale;
    const outer = circle(x, y, r, GOLD, 1, '#ffe4a0', 2);
    const inner = circle(x, y, r * 0.73, GOLD, 0, '#ca9026', 1.5);
    const shine = new M.Arc({
      radius: r * 0.83, startAngle: PI * 0.62, angle: PI * 0.57, color: CREAM, strokeWidth: 2
    });
    shine.moveTo(pos(x - r * 0.13, y + r * 0.28));
    const mark = line(pos(x, y - 0.065 * scale), pos(x, y + 0.065 * scale), '#b7791f', 2.5);
    return group(outer, inner, shine, mark);
  }

  function nutrientBlock(x, y, color, size = 0.30) {
    return rectangle(x, y, size, size, color, 0.85, color, 1.2, 0.045);
  }

  function pencil(x, y, scale = 1, angle = -PI / 12) {
    const transform = (px, py) => pos(
      x + scale * (px * Math.cos(angle) - py * Math.sin(angle)),
      y + scale * (px * Math.sin(angle) + py * Math.cos(angle))
    );
    function part(px, py, w, h, color, radius = 0.025) {
      const p = transform(px, py);
      const object = rectangle(p[0], p[1], w * scale, h * scale, color, 1, color, 0, radius * scale);
      object.rotate(angle);
      object.moveTo(p);
      return object;
    }
    const body = part(0, 0, 0.21, 0.82, GOLD);
    const stripe = part(-0.047, 0, 0.055, 0.77, '#ffe6a3', 0.005);
    const wood = polygon([transform(-0.105, -0.39), transform(0.105, -0.39), transform(0, -0.62)], '#e4bf90');
    const graphite = polygon([transform(-0.038, -0.535), transform(0.038, -0.535), transform(0, -0.62)], '#394150');
    const ferrule = part(0, 0.39, 0.23, 0.12, '#cbd5e1', 0.008);
    const rubber = part(0, 0.51, 0.21, 0.15, '#fb9bbb', 0.04);
    return group(body, stripe, wood, graphite, ferrule, rubber);
  }

  function eraser(x, y, scale = 1) {
    const base = rectangle(x, y, 0.69 * scale, 0.43 * scale, '#f58db4', 1, '#ffb8d1', 1.2, 0.065 * scale);
    const sleeve = rectangle(x, y, 0.28 * scale, 0.43 * scale, '#f7f1df', 1, '#f7f1df', 0, 0.015 * scale);
    const stripe = horizontal(x - 0.065 * scale, x + 0.065 * scale, y, '#8391a8', 1.8);
    return group(base, sleeve, stripe);
  }

  function packet(x, y, color, scale = 1) {
    const shell = rectangle(x, y, 0.83 * scale, 0.94 * scale, color, 0.18, color, 2, 0.10 * scale);
    const flap = polygon([
      pos(x - 0.415 * scale, y + 0.36 * scale),
      pos(x, y + 0.12 * scale),
      pos(x + 0.415 * scale, y + 0.36 * scale)
    ], color, 0.24, 1.8);
    const seal = circle(x, y + 0.12 * scale, 0.065 * scale, color);
    return group(shell, flap, seal);
  }

  function foodBowl(x, y, scale = 1) {
    const p = (px, py) => pos(x + px * scale, y + py * scale);
    const objects = [];
    objects.push(ellipse(x, y - 0.99 * scale, 3.65 * scale, 0.40 * scale, '#030713', 0.52));

    function cubic(a, b, c, d, n = 24) {
      return Array.from({ length: n + 1 }, (_, i) => {
        const t = i / n;
        const u = 1 - t;
        return [
          u ** 3 * a[0] + 3 * u ** 2 * t * b[0] + 3 * u * t ** 2 * c[0] + t ** 3 * d[0],
          u ** 3 * a[1] + 3 * u ** 2 * t * b[1] + 3 * u * t ** 2 * c[1] + t ** 3 * d[1]
        ];
      });
    }

    const outline = [
      ...cubic([-1.78, 0.35], [-1.60, -0.59], [-0.95, -0.94], [0, -0.94]),
      ...cubic([0, -0.94], [0.95, -0.94], [1.60, -0.59], [1.78, 0.35]),
      ...cubic([1.78, 0.35], [1.15, 0.04], [-1.15, 0.04], [-1.78, 0.35])
    ];
    objects.push(polygon(outline.map(([px, py]) => p(px, py)), CREAM));
    objects.push(ellipse(x, y - 0.82 * scale, 1.80 * scale, 0.19 * scale, '#bdcddd'));
    objects.push(
      ellipse(x, y + 0.35 * scale, 3.62 * scale, 1.16 * scale, '#b8c6d7', 1, CREAM, 2.8),
      ellipse(x, y + 0.35 * scale, 3.23 * scale, 0.91 * scale, '#614b3c')
    );

    let seed = 14;
    function random() {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    const lentilColors = ['#e2a05e', '#bc713e', '#f1bb7b', '#d58a4d'];
    const oatColors = ['#e9d6ac', '#bc9b68', '#f5e4c5', '#d7ba8a'];

    for (let i = 0; i < 390; i++) {
      const gx = random() * 3.04 - 1.52;
      const gy = random() * 0.76 - 0.38;
      if ((gx / 1.48) ** 2 + (gy / 0.36) ** 2 > 0.96) continue;
      const lentil = gx < 0;
      const palette = lentil ? lentilColors : oatColors;
      const grain = ellipse(
        x + gx * scale, y + (gy + 0.35) * scale,
        (lentil ? 0.115 : 0.16) * scale, (lentil ? 0.070 : 0.055) * scale,
        palette[Math.floor(random() * palette.length)]
      );
      grain.rotate(random() * 1.4 - 0.7);
      grain.moveTo(p(gx, gy + 0.35));
      objects.push(grain);
    }

    const reflection = new M.Arc({
      radius: 0.85 * scale, startAngle: PI * 1.08, angle: PI * 0.56, color: '#ffffff', strokeWidth: 1.8
    });
    reflection.moveTo(p(0, -0.42));
    objects.push(reflection);
    return group(...objects);
  }

  function sara(x, y, s = 1) {
    const skin = '#f2c6a0';
    const hair = '#4a2f25';
    const legs = [-0.2, 0.2].map(dx =>
      rectangle(x + dx * s, y - 0.98 * s, 0.24 * s, 0.66 * s, '#334155', 1, '#334155', 0, 0.05 * s));
    const arms = [-0.58, 0.58].map(dx =>
      rectangle(x + dx * s, y - 0.08 * s, 0.2 * s, 1.0 * s, VIOLET, 0.9, VIOLET, 0, 0.09 * s));
    const body = rectangle(x, y - 0.05 * s, 0.95 * s, 1.25 * s, VIOLET, 0.95, VIOLET, 0, 0.22 * s);
    const tail = circle(x + 0.38 * s, y + 0.95 * s, 0.15 * s, hair);
    const hairBack = ellipse(x, y + 0.97 * s, 0.82 * s, 0.56 * s, hair);
    const head = circle(x, y + 0.84 * s, 0.34 * s, skin);
    const eyes = [-0.11, 0.11].map(dx => circle(x + dx * s, y + 0.88 * s, 0.035 * s, '#1f2937'));
    const smile = new M.Arc({
      radius: 0.12 * s, startAngle: PI * 1.15, angle: PI * 0.7, color: '#9a3b3b', strokeWidth: 2
    });
    smile.moveTo(pos(x, y + 0.72 * s));
    return group(...legs, ...arms, body, tail, hairBack, head, ...eyes, smile);
  }

  // ============================================================
  // Main diet graph
  // ============================================================

  function graphComponents(withObjective = false) {
    const GX = P ? -2.78 : 0.24;
    const GY = P ? -4.72 : -2.05;
    const SX = P ? 0.86 : 0.88;
    const SY = P ? 0.77 : 0.59;
    const HI = 6.5;
    const p = (x, y) => pos(GX + SX * x, GY + SY * y);

    function plotLabel(text, gx, gy, size, color, maxWidth = null, bold = true) {
      const q = p(gx, gy);
      return label(text, q[0], q[1], size, color, bold, maxWidth);
    }
    function plotFormula(parts, gx, gy, size, maxWidth) {
      const q = p(gx, gy);
      return formula(parts, q[0], q[1], size, maxWidth);
    }
    function region(vertices, color, opacity) {
      return polygon(vertices.map(([x, y]) => p(x, y)), color, opacity);
    }

    const proteinSide = region([[0, 6], [3, 0], [HI, 0], [HI, HI], [0, HI]], VIOLET, 0.075);
    const fibreSide = region([[0, 3], [6, 0], [HI, 0], [HI, HI], [0, HI]], GREEN, 0.075);
    const feasibleSide = region([[0, 6], [2, 2], [6, 0], [HI, 0], [HI, HI], [0, HI]], SOFT_GREEN, 0.19);

    const mesh = [];
    for (let n = 1; n <= 6; n++) {
      mesh.push(
        line(p(n, 0), p(n, HI), '#273650', 0.85),
        line(p(0, n), p(HI, n), '#273650', 0.85)
      );
    }

    const xAxis = arrow(p(0, 0), p(HI + 0.18, 0), CYAN, 2.8, 0.14);
    const yAxis = arrow(p(0, 0), p(0, HI + 0.18), PINK, 2.8, 0.14);

    const ticks = [];
    const numbers = [];
    numbers.push(label('0', GX - 0.19, GY - 0.24, 17, MUTED, true));
    for (let n = 1; n <= 6; n++) {
      const qx = p(n, 0);
      const qy = p(0, n);
      ticks.push(
        line(pos(qx[0], qx[1] - 0.055), pos(qx[0], qx[1] + 0.055), CYAN, 1.5),
        line(pos(qy[0] - 0.055, qy[1]), pos(qy[0] + 0.055, qy[1]), PINK, 1.5)
      );
      numbers.push(
        label(String(n), qx[0], qx[1] - 0.25, 17, CYAN, true),
        label(String(n), qy[0] - 0.24, qy[1], 17, PINK, true)
      );
    }

    const xLabel = label('Lentils, x (scoops)', GX + SX * 3.3, GY - 0.65, P ? 23 : 22, CYAN, true, 4.8);
    const yLabel = label('Oats, y (scoops)', GX + SX * 1.20, GY + SY * HI + 0.34, P ? 22 : 21, PINK, true, 3.25);

    const proteinLine = line(p(0, 6), p(3, 0), VIOLET, 4.0);
    const fibreLine = line(p(0, 3), p(6, 0), GREEN, 4.0);

    const proteinEq = plotFormula([
      ['2', VIOLET], ['x', CYAN], [' + ', VIOLET], ['y', PINK], [' = 6', VIOLET]
    ], 1.78, 4.92, 23, 1.95);
    const proteinLeader = line(p(1.02, 4.67), p(0.73, 4.54), VIOLET, 1.2);

    const fibreEq = plotFormula([
      ['x', CYAN], [' + 2', GREEN], ['y', PINK], [' = 6', GREEN]
    ], 4.58, 1.85, 23, 1.95);
    const fibreLeader = line(p(4.58, 1.52), p(4.58, 0.71), GREEN, 1.2);

    const qa = p(0, 6);
    const qb = p(6, 0);
    const qo = p(2, 2);
    const cornerA = glowDot(qa[0], qa[1], GREEN, 0.065);
    const cornerB = glowDot(qb[0], qb[1], GREEN, 0.065);
    const optimum = glowDot(qo[0], qo[1], AMBER, 0.105);

    const aLabel = plotLabel('(0, 6)', 0.80, 6.12, 18, GREEN, 1.1);
    const bLabel = plotLabel('(6, 0)', 6.00, 0.67, 18, GREEN, 1.1);
    const optimumLabel = plotFormula([
      ['(', INK], ['2', CYAN], [', ', INK], ['2', PINK], [')', INK]
    ], 2.82, 2.64, 23, 1.10);

    const feasiblePosition = p(4.52, 4.45);
    const feasibleLabel = tag('Both targets met', GREEN, feasiblePosition[0], feasiblePosition[1], 18, 2.90);

    const layers = [
      proteinSide, fibreSide, feasibleSide, ...mesh, xAxis, yAxis, ...ticks, ...numbers,
      xLabel, yLabel, proteinLine, fibreLine, proteinEq, proteinLeader, fibreEq, fibreLeader
    ];

    let objective = null;
    let cheaperArrow = null;

    if (withObjective) {
      objective = dashed(p(0, 5), p(10 / 3, 0), AMBER, 3.0, 0.12);
      const objectiveLabel = plotFormula([
        ['3', AMBER], ['x', CYAN], [' + 2', AMBER], ['y', PINK], [' = 10', AMBER]
      ], 1.42, 0.55, 18, 2.0);
      const objectiveLeader = line(p(2.36, 0.68), p(2.79, 0.815), AMBER, 1.1);
      const arrowStart = p(1.53, 2.70);
      const arrowEnd = pos(arrowStart[0] - 0.67, arrowStart[1] - 0.45);
      cheaperArrow = arrow(arrowStart, arrowEnd, AMBER, 2.5, 0.15);
      const cheaperLabel = plotLabel('Lower cost', 1.17, 1.24, 16, AMBER, 1.50);
      layers.push(objective, objectiveLabel, objectiveLeader, cheaperArrow, cheaperLabel);
    }

    layers.push(cornerA.group, cornerB.group, aLabel, bLabel, feasibleLabel, optimum.group, optimumLabel);

    return { group: group(...layers), optimum, proteinLine, fibreLine, objective, cheaperArrow };
  }

  // ============================================================
  // 00–02: Return to the first bowl and the graph
  // ============================================================

  const BX = P ? 0 : -3.90;
  const BY = P ? 3.00 : 0.02;

  const bowlHeading = label('Our first bowl', BX, BY + 1.52, 29, INK, true, 4.50);
  const bowlArt = foodBowl(BX, BY, 1.00);
  const lentilTag = tag('x = 2 lentil scoops', CYAN, BX, BY - 1.24, 19, 3.85);
  const oatTag = tag('y = 2 oat scoops', PINK, BX, BY - 1.80, 19, 3.85);
  const bowl = group(bowlArt, bowlHeading, lentilTag, oatTag);
  const minimum = tag('10 coins minimum', AMBER, BX, BY - 2.40, 21, 4.10);

  const graph1 = graphComponents();

  await until(S(0));
  await play(reveal([bowl, graph1.group], duration(0, 1.7), 0.24));

  await until(S(1));
  await play(fadeIn(minimum, duration(1, 0.8)));

  await until(S(2));
  await play(indicate(graph1.optimum.group, AMBER, duration(2, 1.0), 1.28));

  // ============================================================
  // 03–10: Verify cost, protein and fibre
  // ============================================================

  const CX = P ? 0 : 3.00;
  const CY = P ? -2.40 : -0.06;
  const CW = P ? 6.80 : 6.45;
  const CH = P ? 4.75 : 4.10;
  const rowPitch = P ? 1.48 : 1.30;

  const calculationPanel = group(
    panel(CW, CH, CX, CY),
    horizontal(CX - CW / 2 + 0.25, CX + CW / 2 - 0.25, CY + rowPitch / 2, GRID, 1.4),
    horizontal(CX - CW / 2 + 0.25, CX + CW / 2 - 0.25, CY - rowPitch / 2, GRID, 1.4)
  );

  function calculationRow(name, row, color, a, b, total) {
    const y = CY + (1 - row) * rowPitch;
    return {
      name: label(name, CX - 0.03, y + 0.35, 23, color, true, CW - 0.6),
      first: formula([[a, CYAN]], CX - CW * 0.32, y - 0.22, 25, CW * 0.29),
      second: formula([[b, PINK]], CX - CW * 0.005, y - 0.22, 25, CW * 0.29),
      result: formula([[total, color]], CX + CW * 0.315, y - 0.22, 26, CW * 0.30),
      check: checkMark(CX + CW / 2 - 0.45, y + 0.35, color === AMBER ? AMBER : GREEN, 1.1)
    };
  }

  const cost = calculationRow('Cost · coins', 0, AMBER, '2 × 3 = 6', '2 × 2 = 4', '6 + 4 = 10');
  const protein = calculationRow('Protein · units', 1, VIOLET, '2 × 2 = 4', '2 × 1 = 2', '4 + 2 = 6');
  const fibre = calculationRow('Fibre · units', 2, GREEN, '2 × 1 = 2', '2 × 2 = 4', '2 + 4 = 6');

  // 03: three rows to check.
  await replace(3, [graph1.group], [calculationPanel, cost.name, protein.name, fibre.name], 1.4);

  // 04: lentil cost.
  await until(S(4));
  await play(
    fadeIn(cost.first, duration(4, 0.8)),
    indicate(lentilTag, CYAN, duration(4, 0.8), 1.04)
  );

  // 05: oat cost and total.
  await until(S(5));
  {
    const rt = duration(5, 1.5);
    await play(
      fadeIn(cost.second, rt * 0.45),
      indicate(oatTag, PINK, rt * 0.45, 1.04)
    );
    await play(
      fadeIn(cost.result, rt * 0.5),
      fadeIn(cost.check, rt * 0.5),
      indicate(minimum, AMBER, rt * 0.5, 1.06)
    );
  }

  // 06: protein products.
  await until(S(6));
  await play(reveal([protein.first, protein.second], duration(6, 1.5), 0.55));

  // 07: protein sum.
  await until(S(7));
  await play(
    fadeIn(protein.result, duration(7, 0.8)),
    fadeIn(protein.check, duration(7, 0.8))
  );

  // 08: fibre products.
  await until(S(8));
  await play(reveal([fibre.first, fibre.second], duration(8, 1.5), 0.55));

  // 09: fibre sum.
  await until(S(9));
  await play(
    fadeIn(fibre.result, duration(9, 0.8)),
    fadeIn(fibre.check, duration(9, 0.8))
  );

  // 10: both amounts are not negative.
  const nonNeg = formulaBox(
    [['x', CYAN], [' = 2 ≥ 0     ', INK], ['y', PINK], [' = 2 ≥ 0', INK]],
    BX, BY - 2.40, GREEN, 22, 4.10, 0.62
  );

  await until(S(10));
  {
    const rt = duration(10, 1.5);
    await play(fadeOut(minimum, rt * 0.30));
    await play(
      fadeIn(nonNeg, rt * 0.70),
      new M.LaggedStart([
        indicate(lentilTag, CYAN, 0.6, 1.04),
        indicate(oatTag, PINK, 0.6, 1.04)
      ], { lagRatio: 0.30, runTime: rt * 0.70 })
    );
  }

  // ============================================================
  // 11–15: Optimal solution on the graph
  // ============================================================

  const graph2 = graphComponents(true);

  const RX = P ? 0 : -4.12;
  const RY = P ? 2.75 : 0.12;
  const RW = P ? 5.65 : 3.90;

  const receiptCost = label('10 coins', RX, RY + 0.25, 51, AMBER, true, RW - 0.60);
  const receiptFloor = label('10 coins minimum', RX, RY - 0.73, 24, GREEN, true, RW - 0.50);

  const receipt = group(
    panel(RW, 2.60, RX, RY, AMBER),
    label('Bowl cost', RX, RY + 0.90, 25, MUTED, false, RW - 0.5),
    receiptCost,
    horizontal(RX - RW / 2 + 0.38, RX + RW / 2 - 0.38, RY - 0.23, GRID, 1.8),
    receiptFloor
  );

  const optimalTag = tag('OPTIMAL SOLUTION', GREEN, RX, P ? 0.99 : -1.72, 22, RW);

  // 11: the point (2, 2) where the two lines meet.
  await transition(11, [graph2.group, receipt], 1.6);
  {
    const rt = Math.max(0.3, Math.min(1.2, E(11) - S(11) - 1.6));
    await play(
      new M.LaggedStart([
        indicate(graph2.proteinLine, VIOLET, 0.7, 1.0),
        indicate(graph2.fibreLine, GREEN, 0.7, 1.0),
        indicate(graph2.optimum.group, AMBER, 0.7, 1.3)
      ], { lagRatio: 0.3, runTime: rt })
    );
  }

  // 12: obeys every constraint, costs ten coins.
  await until(S(12));
  await play(
    new M.LaggedStart([
      indicate(graph2.optimum.group, GREEN, 0.7, 1.25),
      indicate(receiptCost, AMBER, 0.7, 1.08)
    ], { lagRatio: 0.35, runTime: duration(12, 1.2) })
  );

  // 13: nothing below the floor.
  await until(S(13));
  await play(
    indicate(receiptFloor, GREEN, duration(13, 1.0), 1.08),
    indicate(graph2.objective, AMBER, duration(13, 1.0), 1.02)
  );

  // 14: optimal solution.
  await until(S(14));
  await play(
    fadeIn(optimalTag, duration(14, 0.8)),
    new M.Flash(graph2.optimum.core, {
      color: AMBER, flashRadius: 0.29, lineLength: 0.12, numLines: 8, runTime: duration(14, 1.0)
    })
  );

  // 15: what optimal means.
  const defCard = group(
    panel(RW, 2.60, RX, RY, GREEN),
    label('Optimal', RX, RY + 0.75, 40, GREEN, true, RW - 0.5),
    label('the best possible,', RX, RY + 0.02, 25, INK, true, RW - 0.45),
    label('under the rules', RX, RY - 0.60, 25, AMBER, true, RW - 0.45)
  );

  await replace(15, [receipt, optimalTag], [defCard], 1.1);

  // ============================================================
  // 16–18: The answer in real words
  // ============================================================

  const AH = 3.2;
  const answerBase = group(
    panel(RW, AH, RX, RY, AMBER),
    label('The answer', RX, RY + 1.18, 22, MUTED, true, RW - 0.5)
  );
  const answerLentils = label('2 scoops of lentils', RX, RY + 0.62, 25, CYAN, true, RW - 0.4);
  const answerOats = label('2 scoops of oats', RX, RY + 0.08, 25, PINK, true, RW - 0.4);
  const answerRule = horizontal(RX - RW / 2 + 0.38, RX + RW / 2 - 0.38, RY - 0.30, GRID, 1.6);
  const answerCost = label('10 coins', RX, RY - 0.75, 36, AMBER, true, RW - 0.6);
  const answerNutr = label('6 protein · 6 fibre', RX, RY - 1.27, 19, GREEN, true, RW - 0.5);

  await replace(16, [defCard], [answerBase, answerLentils, answerOats], 1.2);

  await until(S(17));
  await play(reveal([answerRule, answerCost, answerNutr], duration(17, 1.2), 0.3));

  await until(S(18));
  await play(
    emphasize([answerLentils, answerOats, answerCost], AMBER, duration(18, 1.4)),
    indicate(graph2.optimum.group, AMBER, duration(18, 1.4), 1.25)
  );

  // ============================================================
  // 19–22: Linear programming and straight lines
  // ============================================================

  const LPY = P ? 2.75 : 0.12;
  const LPW = P ? 6.25 : 4.00;

  const lpBase = group(
    panel(LPW, 3.18, RX, LPY),
    label('Linear programming', RX, LPY + 1.06, 30, INK, true, LPW - 0.4)
  );
  const lpLines = [
    label('Choose amounts', RX, LPY + 0.31, 26, CYAN, true, LPW - 0.45),
    label('Reach a goal', RX, LPY - 0.39, 26, AMBER, true, LPW - 0.45),
    label('Follow the rules', RX, LPY - 1.07, 26, GREEN, true, LPW - 0.45)
  ];

  await replace(
    19,
    [answerBase, answerLentils, answerOats, answerRule, answerCost, answerNutr],
    [lpBase],
    1.15
  );

  await until(S(20));
  await play(reveal(lpLines, duration(20, 1.6), 0.35));

  const FX = RX;
  const FY = LPY;
  const FWidth = LPW;

  function contributions(x, y, nc, np, nf) {
    const pitch = P ? 1.70 : 1.15;
    const xx = [x - pitch, x, x + pitch];
    const objects = [];
    const specifications = [
      { count: nc, text: 'Cost', color: AMBER, make: (px, py) => coin(px, py, 0.49) },
      { count: np, text: 'Protein', color: VIOLET, make: (px, py) => nutrientBlock(px, py, VIOLET, 0.23) },
      { count: nf, text: 'Fibre', color: GREEN, make: (px, py) => nutrientBlock(px, py, GREEN, 0.23) }
    ];
    specifications.forEach((spec, column) => {
      for (let j = 0; j < spec.count; j++) {
        objects.push(spec.make(xx[column] + (j - (spec.count - 1) / 2) * 0.29, y));
      }
      objects.push(label(spec.text, xx[column], y - 0.31, 16, spec.color, true, pitch - 0.10));
    });
    return group(...objects);
  }

  const fixed = group(
    panel(FWidth, 3.45, FX, FY),
    label('Fixed amounts per scoop', FX, FY + 1.37, 22, INK, true, FWidth - 0.35),
    label('Lentils · x', FX, FY + 0.79, 23, CYAN, true, FWidth - 0.5),
    contributions(FX, FY + 0.32, 3, 2, 1),
    horizontal(FX - FWidth / 2 + 0.28, FX + FWidth / 2 - 0.28, FY - 0.24, GRID, 1.1),
    label('Oats · y', FX, FY - 0.62, 23, PINK, true, FWidth - 0.5),
    contributions(FX, FY - 1.10, 2, 1, 2)
  );

  const straightTag = tag(
    'Straight-line rules', VIOLET,
    P ? 1.60 : FX, P ? 0.65 : -2.10,
    19, P ? 2.60 : FWidth
  );

  await replace(21, [lpBase, ...lpLines], [fixed], 1.15);

  await until(S(22));
  await play(
    fadeIn(straightTag, duration(22, 0.8)),
    new M.LaggedStart([
      indicate(graph2.proteinLine, VIOLET, 0.7, 1.0),
      indicate(graph2.fibreLine, GREEN, 0.7, 1.0)
    ], { lagRatio: 0.25, runTime: duration(22, 1.2) })
  );

  // ============================================================
  // 23–26: The school shop and Sara
  // ============================================================

  const SHX = P ? 0 : 1.0;
  const SHW = P ? 7.2 : 8.2;
  const SIGN_Y = P ? 4.35 : 2.08;
  const AWN_Y = P ? 3.74 : 1.47;
  const WALL_Y = P ? 1.95 : 0.0;
  const WALL_H = P ? 3.1 : 2.44;
  const CNT_Y = P ? -0.02 : -1.62;

  const shopWall = rectangle(SHX, WALL_Y, SHW, WALL_H, '#16223d', 1, GRID, 1.5, 0.04);
  const nStripes = P ? 8 : 9;
  const stripeW = SHW / nStripes;
  const awning = group(...Array.from({ length: nStripes }, (_, k) => {
    const col = k % 2 ? CREAM : PINK;
    return rectangle(SHX - SHW / 2 + stripeW * (k + 0.5), AWN_Y, stripeW, 0.48, col, 0.9, col, 0, 0.02);
  }));
  const shopSign = group(
    panel(3.6, 0.62, SHX, SIGN_Y, PINK),
    label('School shop', SHX, SIGN_Y, 26, INK, true, 3.2)
  );
  const counter = group(
    rectangle(SHX, CNT_Y, SHW + 0.3, 0.85, '#8a5a3b', 1, '#b07a52', 1.5, 0.06),
    horizontal(SHX - (SHW + 0.3) / 2 + 0.08, SHX + (SHW + 0.3) / 2 - 0.08, CNT_Y + 0.36, '#d6a77a', 2.5)
  );

  // 23: a new place, the school shop.
  await transition(23, [shopWall, awning, shopSign, counter], 1.5);

  // 24: meet the case from the start.
  await until(S(24));
  await play(indicate(shopSign, PINK, duration(24, 1.0), 1.08));

  // 25: Sara and her art club.
  const SARA_X = P ? -1.5 : -5.3;
  const SARA_Y = P ? -2.6 : -0.5;
  const saraFig = sara(SARA_X, SARA_Y, 1);
  const ACX = P ? 1.5 : -5.3;
  const ACY = P ? -2.0 : 1.45;
  const artSign = group(
    panel(2.3, 0.62, ACX, ACY, AMBER),
    circle(ACX - 0.78, ACY + 0.08, 0.07, CYAN),
    circle(ACX - 0.62, ACY - 0.08, 0.07, PINK),
    circle(ACX - 0.84, ACY - 0.12, 0.07, GREEN),
    label('Art club', ACX + 0.22, ACY, 22, AMBER, true, 1.5)
  );
  const saraTag = tag('Sara', VIOLET, P ? 1.5 : SARA_X, P ? -2.9 : -2.3, 20, 2.0);

  await until(S(25));
  await play(reveal([saraFig, artSign, saraTag], duration(25, 1.4), 0.3));

  // 26: packs only, no single items.
  const shelfTag = tag('Packs only · no single items', AMBER, SHX, WALL_Y + (P ? 0.95 : 0.72), 20, SHW - 0.6);
  const singlePencil = pencil(SHX - 1.5, WALL_Y - 0.35, 0.8, 0);
  const singleEraser = eraser(SHX + 1.5, WALL_Y - 0.35, 1.05);
  const crossP = cross(SHX - 1.5, WALL_Y - 0.35, 0.48);
  const crossE = cross(SHX + 1.5, WALL_Y - 0.35, 0.48);

  await until(S(26));
  {
    const rt = duration(26, 1.6);
    await play(reveal([shelfTag, singlePencil, singleEraser], rt * 0.55, 0.25));
    await play(reveal([crossP, crossE], rt * 0.45, 0.3));
  }

  // ============================================================
  // 27–33: The two packs, the list, the case cards
  // ============================================================

  const PACK_X = P ? 1.82 : 4.37;
  const PACK_Y = P ? 2.34 : -0.16;
  const PACK_W = P ? 3.35 : 3.30;
  const PACK_H = P ? 3.15 : 3.25;
  const HEAD_Y = P ? 4.55 : 2.18;
  const TRAY_Y = P ? -1.48 : -0.16;
  const RESULT_Y = P ? -4.13 : -2.38;

  function schoolPack(name, x, y, color, np, ne) {
    const background = group(
      panel(PACK_W, PACK_H, x, y, color),
      label(name, x, y + 1.19, 29, color, true, PACK_W - 0.35),
      horizontal(x - PACK_W / 2 + 0.35, x + PACK_W / 2 - 0.35, y + 0.79, GRID, 1.4)
    );
    const shell = packet(x, y + 0.10, color, 1.20);
    const pencils = Array.from({ length: np }, (_, k) =>
      pencil(x - 0.68 + (k - (np - 1) / 2) * 0.43, y + 0.12, 0.82));
    const erasers = Array.from({ length: ne }, (_, k) =>
      eraser(x + 0.69, y + 0.12 + ((ne - 1) / 2 - k) * 0.49, 0.76));
    const contents = group(
      ...pencils, ...erasers,
      label(`${np} ${np === 1 ? 'pencil' : 'pencils'}`, x - 0.68, y - 0.65, 17, INK, true, 1.40),
      label(`${ne} ${ne === 1 ? 'eraser' : 'erasers'}`, x + 0.69, y - 0.65, 17, INK, true, 1.40)
    );
    return { background, shell, contents, pencils, erasers };
  }

  const packA = schoolPack('Pack A', -PACK_X, PACK_Y, CYAN, 2, 1);
  const packB = schoolPack('Pack B', PACK_X, PACK_Y, PINK, 1, 2);

  const schoolHeading = label('The school shop: two packs', 0, HEAD_Y, 31, INK, true, P ? 7.0 : 10.0);

  // 27: the two packs.
  await transition(27, [schoolHeading, packA.background, packB.background, packA.shell, packB.shell], 1.5);

  const GOAL_W = P ? 5.65 : 3.75;
  const GOAL_H = P ? 2.75 : 2.45;

  const schoolGoal = group(
    panel(GOAL_W, GOAL_H, 0, TRAY_Y),
    label('We need at least', 0, TRAY_Y + 0.92, 24, INK, true, GOAL_W - 0.40),
    pencil(P ? -1.53 : -1.20, TRAY_Y + 0.31, 0.44),
    eraser(P ? -1.53 : -1.20, TRAY_Y - 0.29, 0.75),
    label('3 pencils', 0.29, TRAY_Y + 0.31, 28, GOLD, true, 2.35),
    label('3 erasers', 0.29, TRAY_Y - 0.29, 28, PINK, true, 2.35),
    label('Lowest possible price', 0, TRAY_Y - 0.92, 19, GREEN, true, GOAL_W - 0.35)
  );

  // 28: Sara's list.
  await until(S(28));
  await play(fadeIn(schoolGoal, duration(28, 1.1)));

  const priceA = tag('3 coins', AMBER, -PACK_X, PACK_Y - 1.19, 21, PACK_W - 0.4);
  const priceB = tag('2 coins', AMBER, PACK_X, PACK_Y - 1.19, 21, PACK_W - 0.4);

  // 29–30: open the packs.
  await replace(29, [packA.shell], [packA.contents, priceA], 1.35);
  await replace(30, [packB.shell], [packB.contents, priceB], 1.35);

  // 31–33: decide, pay, limits.
  const CASE_W = P ? 5.65 : 4.6;
  const CASE_H = P ? 3.3 : 3.25;
  const casePanel = group(
    panel(CASE_W, CASE_H, 0, TRAY_Y, GREEN),
    horizontal(-CASE_W / 2 + 0.3, CASE_W / 2 - 0.3, TRAY_Y + 0.49, GRID, 1.2),
    horizontal(-CASE_W / 2 + 0.3, CASE_W / 2 - 0.3, TRAY_Y - 0.49, GRID, 1.2)
  );

  function caseRow(k, head, detail, color) {
    const y = TRAY_Y + (1 - k) * 0.98;
    return group(
      label(head, 0, y + 0.2, 23, color, true, CASE_W - 0.4),
      label(detail, 0, y - 0.19, 19, INK, true, CASE_W - 0.4)
    );
  }

  const caseDecide = caseRow(0, 'Decide', 'how many A? how many B?', CYAN);
  const casePay = caseRow(1, 'Pay', '3 coins per A, 2 coins per B', AMBER);
  const caseLimits = caseRow(2, 'Limits', 'pencils ≥ 3, erasers ≥ 3', GREEN);

  await until(S(31));
  {
    const rt = duration(31, 1.4);
    await play(fadeOut(schoolGoal, rt * 0.3));
    await play(fadeIn(casePanel, rt * 0.35), fadeIn(caseDecide, rt * 0.35));
    await play(
      indicate(packA.background, CYAN, rt * 0.35, 1.02),
      indicate(packB.background, PINK, rt * 0.35, 1.02)
    );
  }

  await until(S(32));
  await play(
    fadeIn(casePay, duration(32, 0.8)),
    indicate(priceA, AMBER, duration(32, 0.9), 1.1),
    indicate(priceB, AMBER, duration(32, 0.9), 1.1)
  );

  await until(S(33));
  await play(fadeIn(caseLimits, duration(33, 0.9)));

  // ============================================================
  // 34–41: Build the model card
  // ============================================================

  function miniPack(name, x, y, color, contents, price) {
    const icon = packet(x, y, color, 0.8);
    const nameL = label(name, x, y - 0.65, 22, color, true, 2.4);
    const contentL = label(contents, x, y - 1.0, 17, INK, true, 2.5);
    const priceT = tag(price, AMBER, x, y - 1.42, 17, 2.4);
    return { group: group(icon, nameL, contentL, priceT), contentL, priceT };
  }

  const miniA = miniPack('Pack A', P ? -1.8 : -5.2, P ? 3.95 : 1.5, CYAN, '2 pencils, 1 eraser', '3 coins');
  const miniB = miniPack('Pack B', P ? 1.8 : -5.2, P ? 3.95 : -0.75, PINK, '1 pencil, 2 erasers', '2 coins');

  const MCX = P ? 0 : 1.35;
  const MCY = P ? -1.05 : -0.05;
  const MCW = P ? 7.3 : 9.6;
  const MCH = P ? 6.2 : 4.6;

  const modelPanel = panel(MCW, MCH, MCX, MCY, AMBER);
  const modelTitle = group(
    label('Model of the school shop', MCX, P ? 1.55 : 1.72, 26, MUTED, true, MCW - 0.6),
    horizontal(MCX - MCW / 2 + 0.35, MCX + MCW / 2 - 0.35, P ? 1.12 : 1.36, GRID, 1.4)
  );
  const rowY = P ? [0.55, -0.45, -1.45, -2.45, -3.45] : [0.88, 0.16, -0.56, -1.28, -1.98];
  const RS = 30;
  const RMW = MCW - 0.7;

  const mVars = formula([['a', CYAN], [' = packs A,     ', INK], ['b', PINK], [' = packs B', INK]], MCX, rowY[0], RS, RMW);
  const mGoal = formula([['Minimise  3', AMBER], ['a', CYAN], [' + 2', AMBER], ['b', PINK]], MCX, rowY[1], RS, RMW);
  const mPencil = formula([['Pencils:  2', GOLD], ['a', CYAN], [' + ', GOLD], ['b', PINK], [' ≥ 3', GOLD]], MCX, rowY[2], RS, RMW);
  const mEraser = formula([['Erasers:  ', GREEN], ['a', CYAN], [' + 2', GREEN], ['b', PINK], [' ≥ 3', GREEN]], MCX, rowY[3], RS, RMW);
  const mZero = formula([['a', CYAN], [' ≥ 0,     ', INK], ['b', PINK], [' ≥ 0', INK]], MCX, rowY[4], RS, RMW);

  // 34: start the model card.
  await transition(34, [miniA.group, miniB.group, modelPanel, modelTitle], 1.4);

  // 35: the variables.
  await until(S(35));
  await play(fadeIn(mVars, duration(35, 0.9)));

  // 36: decision variables.
  await until(S(36));
  await play(indicate(mVars, CYAN, duration(36, 1.0), 1.08));

  // 37: the cost to minimise.
  await until(S(37));
  await play(
    fadeIn(mGoal, duration(37, 0.9)),
    indicate(miniA.priceT, AMBER, duration(37, 0.9), 1.1),
    indicate(miniB.priceT, AMBER, duration(37, 0.9), 1.1)
  );

  // 38: pencils.
  await until(S(38));
  await play(
    fadeIn(mPencil, duration(38, 0.9)),
    indicate(miniA.contentL, GOLD, duration(38, 0.9), 1.08),
    indicate(miniB.contentL, GOLD, duration(38, 0.9), 1.08)
  );

  // 39: erasers.
  await until(S(39));
  await play(
    fadeIn(mEraser, duration(39, 0.9)),
    indicate(miniA.contentL, GREEN, duration(39, 0.9), 1.08),
    indicate(miniB.contentL, GREEN, duration(39, 0.9), 1.08)
  );

  // 40: not negative.
  await until(S(40));
  await play(fadeIn(mZero, duration(40, 0.9)));

  // 41: pulse the whole card.
  await until(S(41));
  await play(
    new M.LaggedStart([
      indicate(modelPanel, AMBER, 0.8, 1.02),
      indicate(mGoal, AMBER, 0.6, 1.05),
      indicate(mPencil, GOLD, 0.6, 1.05),
      indicate(mEraser, GREEN, 0.6, 1.05)
    ], { lagRatio: 0.2, runTime: duration(41, 1.6) })
  );

  // ============================================================
  // 42–46: YOUR TURN: one pack A + one pack B
  // ============================================================

  const packA2 = schoolPack('Pack A', -PACK_X, PACK_Y, CYAN, 2, 1);
  const packB2 = schoolPack('Pack B', PACK_X, PACK_Y, PINK, 1, 2);
  const priceA2 = tag('3 coins', AMBER, -PACK_X, PACK_Y - 1.19, 21, PACK_W - 0.4);
  const priceB2 = tag('2 coins', AMBER, PACK_X, PACK_Y - 1.19, 21, PACK_W - 0.4);
  const heading2 = label('One pack A + one pack B', 0, HEAD_Y, 31, INK, true, P ? 7.0 : 10.0);

  // 42: set the task.
  await transition(
    42,
    [heading2, packA2.background, packB2.background, packA2.contents, packB2.contents, priceA2, priceB2],
    1.5
  );

  // 43: silent YOUR TURN card with a countdown ring.
  const TW = P ? 5.65 : 4.6;
  const TH = P ? 3.6 : 3.25;
  const turnCard = group(
    panel(TW, TH, 0, TRAY_Y, AMBER),
    label('YOUR TURN', 0, TRAY_Y + (P ? 1.35 : 1.18), 30, AMBER, true, TW - 0.5),
    label('One A + one B:', 0, TRAY_Y + (P ? 0.72 : 0.56), 27, INK, true, TW - 0.5),
    label('pencils? erasers? coins?', 0, TRAY_Y + (P ? 0.18 : 0.04), 25, INK, true, TW - 0.4)
  );
  const ringCY = TRAY_Y - (P ? 0.92 : 0.86);
  const ringR = P ? 0.48 : 0.42;
  const ringDots = Array.from({ length: 12 }, (_, k) => {
    const a = PI / 2 - k * 2 * PI / 12;
    return new M.Dot({
      point: pos(ringR * Math.cos(a), ringCY + ringR * Math.sin(a)),
      radius: 0.065,
      color: AMBER
    });
  });

  await until(S(43));
  await play(fadeIn(turnCard, 0.5), ...ringDots.map(d => fadeIn(d, 0.5)));
  {
    const span = E(43) - S(43);
    const stepT = span / ringDots.length;
    const ft = Math.min(0.3, stepT * 0.7);
    for (let k = 0; k < ringDots.length; k++) {
      await until(S(43) + (k + 1) * stepT - ft);
      await play(fadeOut(ringDots[k], ft));
    }
  }

  // 44–46: solve together.
  const TRAY_W = P ? 5.65 : 3.75;
  const TRAY_H = P ? 3.15 : 3.25;

  const tray = group(
    panel(TRAY_W, TRAY_H, 0, TRAY_Y, GREEN),
    label('One of each', 0, TRAY_Y + 1.20, 26, GREEN, true, TRAY_W - 0.40)
  );

  const resultPencils = Array.from({ length: 3 }, (_, k) =>
    pencil((k - 1) * (P ? 0.76 : 0.57), TRAY_Y + 0.57, P ? 0.61 : 0.49));
  const pencilCount = formula([['2 + 1 = 3 pencils', GOLD]], 0, TRAY_Y + 0.05, 22, TRAY_W - 0.40);
  const resultErasers = Array.from({ length: 3 }, (_, k) =>
    eraser((k - 1) * (P ? 0.83 : 0.67), TRAY_Y - 0.53, P ? 0.91 : 0.76));
  const eraserCount = formula([['1 + 2 = 3 erasers', PINK]], 0, TRAY_Y - 1.10, 22, TRAY_W - 0.40);

  function copyAnimation(source, target, rt) {
    visible.add(target);
    if (M.TransformFromCopy) {
      return new M.TransformFromCopy(source, target, { runTime: rt, pathArc: -0.10 });
    }
    return new M.FadeIn(target, { runTime: rt });
  }

  await until(S(44));
  {
    const rt = duration(44, 1.8);
    await play(fadeOut(turnCard, rt * 0.25));
    await play(fadeIn(tray, rt * 0.25));
    await play(
      new M.LaggedStart([
        copyAnimation(packA2.pencils[0], resultPencils[0], rt * 0.5),
        copyAnimation(packA2.pencils[1], resultPencils[1], rt * 0.5),
        copyAnimation(packB2.pencils[0], resultPencils[2], rt * 0.5)
      ], { lagRatio: 0.18, runTime: rt * 0.50 }),
      fadeIn(pencilCount, rt * 0.50)
    );
  }

  await until(S(45));
  {
    const rt = duration(45, 1.3);
    await play(
      new M.LaggedStart([
        copyAnimation(packA2.erasers[0], resultErasers[0], rt),
        copyAnimation(packB2.erasers[0], resultErasers[1], rt),
        copyAnimation(packB2.erasers[1], resultErasers[2], rt)
      ], { lagRatio: 0.18, runTime: rt }),
      fadeIn(eraserCount, rt * 0.8)
    );
  }

  const schoolCost = formulaBox(
    [['3 + 2 = 5 coins', AMBER]], 0, RESULT_Y, AMBER, 30, P ? 6.15 : 5.35, 0.76
  );

  await until(S(46));
  await play(
    fadeIn(schoolCost, duration(46, 0.9)),
    indicate(priceA2, AMBER, duration(46, 0.9), 1.1),
    indicate(priceB2, AMBER, duration(46, 0.9), 1.1)
  );

  // ============================================================
  // 47–50: At least two packs
  // ============================================================

  const question = label('Can we pay less?', 0, HEAD_Y, 32, AMBER, true, P ? 7.0 : 10.0);
  await replace(47, [heading2], [question], 0.8);

  const sixItems = formulaBox(
    [['3', GOLD], [' + ', INK], ['3', PINK], [' = 6 items', INK]],
    0, RESULT_Y, VIOLET, 30, P ? 6.15 : 5.35, 0.76
  );

  await until(S(48));
  {
    const rt = duration(48, 1.2);
    await play(fadeOut(schoolCost, rt * 0.30));
    await play(
      fadeIn(sixItems, rt * 0.70),
      new M.LaggedStart([
        ...resultPencils.map(o => indicate(o, GOLD, 0.55, 1.08)),
        ...resultErasers.map(o => indicate(o, PINK, 0.55, 1.08))
      ], { lagRatio: 0.12, runTime: rt * 0.70 })
    );
  }

  const perPackY = P ? 0.40 : RESULT_Y;
  const threeA = formula([['2 + 1 = 3 items', CYAN]], -PACK_X, perPackY, 21, PACK_W - 0.05);
  const threeB = formula([['1 + 2 = 3 items', PINK]], PACK_X, perPackY, 21, PACK_W - 0.05);

  await until(S(49));
  await play(reveal([threeA, threeB], duration(49, 1.0), 0.20));

  const packsMinimum = formulaBox(
    [['6 ÷ 3 = 2 packs minimum', GREEN]], 0, RESULT_Y, GREEN, 27, P ? 6.55 : 5.35, 0.76
  );
  await replace(50, [sixItems], [packsMinimum], 0.95);

  // ============================================================
  // 51–54: Split each price
  // ============================================================

  const splitHeading = label('Count the same price differently', 0, P ? 4.73 : 2.14, 30, INK, true, P ? 7.10 : 11.8);
  const SPLIT_W = P ? 6.35 : 5.55;
  const SPLIT_H = 3.25;

  function splitCard(x, y, name, color, pencilN) {
    const pencilCenter = x - 1.08;
    const packCenter = x + 1.45;
    const px = pencilN === 2 ? [pencilCenter - 0.44, pencilCenter + 0.44] : [pencilCenter];
    const pencils = px.map(xx => pencil(xx, y + 0.02, 0.54));
    const icon = packet(packCenter, y + 0.02, color, 0.64);
    const base = group(
      panel(SPLIT_W, SPLIT_H, x, y, color),
      label(name, x, y + 1.22, 29, color, true, SPLIT_W - 0.4),
      horizontal(x - SPLIT_W / 2 + 0.36, x + SPLIT_W / 2 - 0.36, y + 0.87, GRID, 1.3),
      label('Pencils', pencilCenter, y + 0.51, 21, GOLD, true, 2.0),
      label('Pack', packCenter, y + 0.51, 21, color, true, 1.65),
      ...pencils,
      icon,
      label('+', x + 0.31, y - 0.46, 31, MUTED, true)
    );
    const pencilCoins = px.map(xx => coin(xx, y - 0.76, 0.87));
    const packCoin = coin(packCenter, y - 0.76, 0.87);
    const guides = group(
      ...px.map(xx => dashed(pos(xx, y - 0.36), pos(xx, y - 0.52), GOLD, 1.4, 0.04)),
      dashed(pos(packCenter, y - 0.32), pos(packCenter, y - 0.52), color, 1.4, 0.04)
    );
    const equation = formula([
      [String(pencilN), GOLD], [' + ', INK], ['1', color], [' = ', INK], [`${pencilN + 1} coins`, AMBER]
    ], x, y - 1.30, 27, SPLIT_W - 0.55);
    return { base, pencilCoins, packCoin, guides, equation };
  }

  const splitA = splitCard(P ? 0 : -3.05, P ? 2.48 : 0.0, 'Pack A', CYAN, 2);
  const splitB = splitCard(P ? 0 : 3.05, P ? -1.05 : 0.0, 'Pack B', PINK, 1);
  const splitRule = label('One coin per pencil + one coin per pack', 0, P ? -3.66 : -2.35, 26, AMBER, true, P ? 7.0 : 11.50);

  await transition(51, [splitHeading, splitA.base, splitB.base, splitRule], 1.55);

  await until(S(52));
  {
    const rt = duration(52, 1.4);
    await play(
      fadeIn(splitA.guides, rt * 0.45),
      reveal([...splitA.pencilCoins, splitA.packCoin], rt * 0.72, 0.24)
    );
    await play(fadeIn(splitA.equation, rt * 0.28));
  }

  await until(S(53));
  {
    const rt = duration(53, 1.2);
    await play(
      fadeIn(splitB.guides, rt * 0.45),
      reveal([...splitB.pencilCoins, splitB.packCoin], rt * 0.72, 0.30)
    );
    await play(fadeIn(splitB.equation, rt * 0.28));
  }

  const minimumSchool = formulaBox(
    [['3', GOLD], [' + ', INK], ['2', GREEN], [' = 5 coins minimum', AMBER]],
    0, P ? -3.66 : -2.35, AMBER, 30, P ? 6.85 : 7.50, 0.82
  );

  await until(S(54));
  {
    const rt = duration(54, 1.5);
    await play(fadeOut(splitRule, rt * 0.25));
    await play(
      fadeIn(minimumSchool, rt * 0.75),
      new M.LaggedStart([
        ...splitA.pencilCoins.map(o => indicate(o, GOLD, 0.65, 1.08)),
        ...splitB.pencilCoins.map(o => indicate(o, GOLD, 0.65, 1.08)),
        indicate(splitA.packCoin, GREEN, 0.65, 1.10),
        indicate(splitB.packCoin, GREEN, 0.65, 1.10)
      ], { lagRatio: 0.18, runTime: rt * 0.75 })
    );
  }

  // ============================================================
  // 55: One of each is optimal
  // ============================================================

  function finalSchoolLandscape() {
    const objects = [
      label('One of each is optimal', 0, 2.14, 33, GREEN, true, 11.0),
      panel(10.90, 3.80, 0, -0.16, GREEN),
      packet(-4.10, 0.53, CYAN, 1.00),
      packet(-2.58, 0.53, PINK, 1.00),
      label('Pack A', -4.10, -0.22, 22, CYAN, true, 1.35),
      label('Pack B', -2.58, -0.22, 22, PINK, true, 1.35),
      label('+', -3.34, 0.53, 30, MUTED, true),
      arrow(pos(-1.96, 0.53), pos(-1.43, 0.53), MUTED, 1.8, 0.10)
    ];
    for (let k = 0; k < 3; k++) {
      objects.push(pencil(-1.03 + k * 0.53, 0.71, 0.63), eraser(-1.03 + k * 0.58, -0.40, 0.79));
    }
    objects.push(
      label('3 pencils', 1.16, 0.71, 22, GOLD, true, 1.70),
      label('3 erasers', 1.16, -0.40, 22, PINK, true, 1.70),
      panel(2.55, 2.30, 3.82, 0.17, AMBER),
      label('Total cost', 3.82, 0.92, 21, MUTED, false, 2.2),
      label('5 coins', 3.82, 0.23, 39, AMBER, true, 2.15),
      tag('Minimum', GREEN, 3.82, -0.50, 17, 2.15),
      tag('Both targets met', GREEN, -2.05, -1.43, 21, 4.40),
      tag('Lowest possible cost', GREEN, 2.37, -1.43, 21, 4.40)
    );
    return group(...objects);
  }

  function finalSchoolPortrait() {
    const objects = [
      label('One of each is optimal', 0, 4.55, 32, GREEN, true, 7.0),
      panel(6.75, 8.10, 0, -0.03, GREEN),
      packet(-1.45, 2.98, CYAN, 1.22),
      packet(1.45, 2.98, PINK, 1.22),
      label('Pack A', -1.45, 2.10, 24, CYAN, true),
      label('Pack B', 1.45, 2.10, 24, PINK, true),
      label('+', 0, 2.98, 35, MUTED, true),
      arrow(pos(0, 1.84), pos(0, 1.35), MUTED, 2, 0.12)
    ];
    for (let k = 0; k < 3; k++) {
      objects.push(pencil(-2.02 + k * 0.72, 0.75, 0.82), eraser(-2.02 + k * 0.80, -0.40, 1.0));
    }
    objects.push(
      label('3 pencils', 1.59, 0.75, 27, GOLD, true, 2.30),
      label('3 erasers', 1.59, -0.40, 27, PINK, true, 2.30),
      panel(5.75, 1.92, 0, -1.91, AMBER),
      label('Total cost', -1.65, -1.55, 23, MUTED, false, 2.3),
      label('5 coins', 1.00, -1.66, 43, AMBER, true, 2.90),
      tag('Minimum', GREEN, 0, -2.45, 19, 3.40),
      tag('Both targets met', GREEN, 0, -3.25, 21, 5.90),
      tag('Lowest possible cost', GREEN, 0, -3.77, 21, 5.90)
    );
    return group(...objects);
  }

  const finalSchool = P ? finalSchoolPortrait() : finalSchoolLandscape();
  await transition(55, [finalSchool], 1.4);

  // ============================================================
  // 56–60: Recap of the whole lesson, one card at a time
  // ============================================================

  const recapHeading = label('Recap: the cheapest bowl', 0, P ? 3.9 : 2.14, 31, INK, true, P ? 7.0 : 10.0);
  const RCW = P ? 7.3 : 9.6;
  const RCH = P ? 1.45 : 0.86;
  const recapY = P ? [2.5, 0.8, -0.9, -2.6] : [1.30, 0.28, -0.74, -1.76];

  function recapCard(y, name, parts, color) {
    if (P) {
      return group(
        panel(RCW, RCH, 0, y, color),
        label(name, 0, y + 0.38, 21, color, true, RCW - 0.6),
        formula(parts, 0, y - 0.2, 27, RCW - 0.6)
      );
    }
    return group(
      panel(RCW, RCH, 0, y, color),
      label(name, -3.65, y, 22, color, true, 1.9),
      formula(parts, 0.95, y, 28, RCW - 3.0)
    );
  }

  const recap1 = recapCard(recapY[0], 'Variables',
    [['x', CYAN], [' = lentil scoops,   ', INK], ['y', PINK], [' = oat scoops', INK]], CYAN);
  const recap2 = recapCard(recapY[1], 'Objective',
    [['Minimise  3', AMBER], ['x', CYAN], [' + 2', AMBER], ['y', PINK]], AMBER);
  const recap3 = recapCard(recapY[2], 'Constraints', [
    ['2', VIOLET], ['x', CYAN], [' + ', VIOLET], ['y', PINK], [' ≥ 6,   ', VIOLET],
    ['x', CYAN], [' + 2', GREEN], ['y', PINK], [' ≥ 6,   ', GREEN],
    ['x', CYAN], [', ', INK], ['y', PINK], [' ≥ 0', INK]
  ], VIOLET);
  const recap4 = recapCard(recapY[3], 'Answer',
    [['(', INK], ['2', CYAN], [', ', INK], ['2', PINK], [')  →  10 coins, the floor', AMBER]], GREEN);

  await transition(56, [recapHeading], 1.2);

  await until(S(57));
  await play(fadeIn(recap1, duration(57, 0.9)));

  await until(S(58));
  await play(fadeIn(recap2, duration(58, 0.9)));

  await until(S(59));
  await play(fadeIn(recap3, duration(59, 0.9)));

  await until(S(60));
  await play(fadeIn(recap4, duration(60, 0.9)));

  // ============================================================
  // 61: Quiet application preview
  // ============================================================

  function scoopControl(name, value, x, y, color, width) {
    const halfTrack = width / 2 - 0.46;
    const left = x - halfTrack;
    const right = x + halfTrack;
    const knobX = left + (right - left) * (value / 5);
    const title = label(name, x - 0.42, y + 0.36, 23, color, true, width - 1.70);
    const track = horizontal(left, right, y - 0.13, GRID, 6.5);
    const fill = horizontal(left, knobX, y - 0.13, color, 6.5);
    const knob = glowDot(knobX, y - 0.13, color, 0.105);
    const valueTag = tag(String(value), color, right - 0.04, y + 0.36, 20, 0.80);
    return group(title, track, fill, knob.group, valueTag);
  }

  function appMeter(name, x, y, color, width) {
    const blockWidth = (width - 0.90 - 5 * 0.085) / 6;
    const pitch = blockWidth + 0.085;
    const heading = label(name, x - width * 0.23, y + 0.28, 23, color, true, width * 0.47);
    const count = label('6 / 6', x + width * 0.32, y + 0.28, 22, color, true, width * 0.26);
    const blocks = Array.from({ length: 6 }, (_, i) =>
      rectangle(x + (i - 2.5) * pitch, y - 0.12, blockWidth, 0.29, color, 0.83, color, 1.2, 0.055));
    return group(heading, count, ...blocks);
  }

  function browserHeader(x, y, width) {
    return group(
      rectangle(x, y, width, 0.61, '#1b2743', 1, '#1b2743', 0, 0.11),
      ...[PINK, AMBER, GREEN].map((color, k) => circle(x - width / 2 + 0.26 + k * 0.19, y, 0.049, color)),
      label('Linear Programming', x + 0.25, y, 25, INK, true, width - 1.55)
    );
  }

  function appPreviewLandscape() {
    const controlX = -2.72;
    const resultX = 2.43;
    const controlW = 4.66;
    const resultW = 5.17;
    return group(
      rectangle(0, -0.12, 10.85, 4.80, '#10182b', 1, '#34496b', 2, 0.26),
      browserHeader(0, 1.77, 10.45),
      panel(controlW, 2.98, controlX, -0.25),
      label('Choose your scoops', controlX, 0.94, 25, INK, true, controlW - 0.35),
      scoopControl('Lentils · x', 2, controlX, 0.24, CYAN, 4.10),
      scoopControl('Oats · y', 2, controlX, -0.87, PINK, 4.10),
      panel(resultW, 2.98, resultX, -0.25),
      appMeter('Protein', resultX, 0.81, VIOLET, 4.65),
      appMeter('Fibre', resultX, -0.03, GREEN, 4.65),
      horizontal(resultX - 2.03, resultX + 2.03, -0.63, GRID, 1.3),
      label('Total cost', 1.18, -1.05, 24, INK, true, 2.1),
      label('10 coins', 3.63, -1.05, 32, AMBER, true, 2.25),
      tag('Both targets met', GREEN, 0, -2.04, 20, 5.0)
    );
  }

  function appPreviewPortrait() {
    const W = 6.95;
    return group(
      rectangle(0, -0.02, W, 9.20, '#10182b', 1, '#34496b', 2, 0.26),
      browserHeader(0, 4.12, W - 0.38),
      panel(W - 0.65, 3.45, 0, 1.79),
      label('Choose your scoops', 0, 3.11, 28, INK, true, W - 1.0),
      scoopControl('Lentils · x', 2, 0, 2.10, CYAN, W - 1.15),
      scoopControl('Oats · y', 2, 0, 0.84, PINK, W - 1.15),
      panel(W - 0.65, 3.45, 0, -1.91),
      appMeter('Protein', 0, -0.85, VIOLET, W - 1.0),
      appMeter('Fibre', 0, -1.86, GREEN, W - 1.0),
      horizontal(-2.68, 2.68, -2.47, GRID, 1.4),
      label('Total cost', -1.34, -3.04, 26, INK, true, 2.50),
      label('10 coins', 1.41, -3.04, 37, AMBER, true, 2.80),
      tag('Both targets met', GREEN, 0, -4.10, 23, W - 0.80)
    );
  }

  const appPreview = P ? appPreviewPortrait() : appPreviewLandscape();

  await transition(61, [appPreview], 1.4);

  const closingFade = Math.min(0.45, Math.max(0.15, (E(61) - S(61)) * 0.12));
  await until(Math.max(S(61), E(61) - closingFade));
  await clear(closingFade);
}
