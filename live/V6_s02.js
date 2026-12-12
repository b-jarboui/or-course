// STEP 02
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // V6 — Draw the Mixer Boundary
  // Procedural vector illustration using the supplied engine API.
  // The five illuminated spaces represent daily mixer capacity.
  // Preserve Step 01's cyan/pink convention and exact graph geometry.

  const X = C.cyan || '#38D9F5';
  const Y = '#FB923C'; // orange: the narration says orange
  const VIOLET = '#B69AFF';
  const GOLD = '#F8CC79';
  const WHITE = C.ink;
  const MUTED = C.muted;
  const DARK = '#172333';
  const STEEL = '#829BAF';
  const GRID = '#334557';

  const v = (x, y) => [x, y, 0];

  function rr(x, y, w, h, fill, stroke = fill, sw = 1, r = 0.12, opacity = 1) {
    const a = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: r,
      color: stroke,
      strokeWidth: sw
    });

    a.setFill(fill, opacity);
    a.moveTo(v(x, y));
    return a;
  }

  function disk(x, y, r, color, opacity = 1) {
    const a = new M.Dot({
      point: v(x, y),
      radius: r,
      color
    });

    a.setFill(color, opacity);
    return a;
  }

  function line(a, b, color, width = 2) {
    return new M.Line({
      start: a,
      end: b,
      color,
      strokeWidth: width
    });
  }

  function txt(s, x, y, size = 23, color = WHITE, bold = false, maxw = Infinity) {
    const a = T(s, size, color, bold);

    if (a.getWidth() > maxw) a.scale(maxw / a.getWidth());

    a.moveTo(v(x, y));
    return a;
  }

  const group = (...a) => new M.VGroup(...a);
  const fadeIn = (a, t = 0.7) => new M.FadeIn(a, { runTime: t });
  const fadeOut = (a, t = 0.6) => new M.FadeOut(a, { runTime: t });

  // ------------------------------------------------------------
  // ARTWORK: same baking trays as Step 01
  // ------------------------------------------------------------

  function tray(x, y, color, k = 1, rich = false) {
    const a = [
      rr(x, y - 0.07 * k, 1.34 * k, 0.78 * k,
        '#09111B', '#09111B', 0, 0.12 * k, 0.50),

      rr(x, y, 1.34 * k, 0.78 * k,
        color, color, 1.5, 0.12 * k, 0.95),

      rr(x, y + 0.025 * k, 1.15 * k, 0.59 * k,
        rich ? '#623B3D' : '#31566B',
        '#E1E9EF', 0.8, 0.08 * k),

      line(
        v(x - 0.51 * k, y + 0.33 * k),
        v(x + 0.51 * k, y + 0.33 * k),
        '#E8F7FC', 1.4
      ),

      rr(x - 0.73 * k, y, 0.18 * k, 0.24 * k,
        color, color, 1, 0.04 * k),

      rr(x + 0.73 * k, y, 0.18 * k, 0.24 * k,
        color, color, 1, 0.04 * k)
    ];

    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        const bx = x + (c - 1) * 0.32 * k;
        const by = y + (0.5 - r) * 0.25 * k;

        a.push(
          rr(bx, by, 0.265 * k, 0.195 * k,
            rich ? '#AE7150' : '#DB9F51',
            rich ? '#DDA17A' : '#F5CD89',
            0.75, 0.06 * k),

          line(
            v(bx - 0.065 * k, by + 0.035 * k),
            v(bx + 0.055 * k, by + 0.035 * k),
            rich ? '#EAB18B' : '#FFE4AF', 0.9
          )
        );

        if (rich) {
          a.push(
            disk(bx - 0.035 * k, by - 0.025 * k,
              0.025 * k, '#57352A'),

            disk(bx + 0.055 * k, by + 0.015 * k,
              0.025 * k, '#57352A')
          );
        }
      }
    }

    return group(...a);
  }

  // ------------------------------------------------------------
  // ARTWORK: commercial bakery mixer
  // ------------------------------------------------------------

  function mixer(x, y, k = 1) {
    return group(
      // Cast-metal base.
      rr(x, y - 1.01 * k, 3.10 * k, 0.30 * k,
        '#354655', '#A0B3C0', 1.5, 0.08 * k),

      rr(x, y - 0.94 * k, 2.96 * k, 0.08 * k,
        '#B5C5D0', '#B5C5D0', 0, 0.025 * k),

      // Upright motor support.
      rr(x + 0.91 * k, y, 0.53 * k, 1.85 * k,
        STEEL, '#DBE7EE', 1.8, 0.13 * k),

      rr(x + 1.05 * k, y + 0.02 * k, 0.10 * k, 1.48 * k,
        '#B7C9D6', '#B7C9D6', 0, 0.04 * k),

      // Motor head.
      rr(x, y + 0.91 * k, 2.44 * k, 0.57 * k,
        '#9AB0C2', '#E1EDF5', 2, 0.18 * k),

      rr(x - 0.08 * k, y + 1.08 * k, 1.90 * k, 0.09 * k,
        '#D9E5EE', '#D9E5EE', 0, 0.035 * k),

      // Control display.
      rr(x - 0.68 * k, y + 0.91 * k, 0.48 * k, 0.24 * k,
        '#263848', '#B9D0DF', 1.2, 0.06 * k),

      line(
        v(x - 0.81 * k, y + 0.91 * k),
        v(x - 0.56 * k, y + 0.91 * k),
        '#7DCEAC', 2
      ),

      disk(x + 0.87 * k, y + 0.90 * k,
        0.075 * k, '#9EE6BB'),

      disk(x + 0.62 * k, y + 0.90 * k,
        0.09 * k, '#465B6D'),

      // Mixing attachment.
      line(
        v(x - 0.45 * k, y + 0.62 * k),
        v(x - 0.45 * k, y + 0.03 * k),
        '#DCE6ED', 5
      ),

      new M.Arc({
        radius: 0.23 * k,
        startAngle: Math.PI,
        angle: Math.PI,
        color: '#DCE6ED',
        strokeWidth: 3
      }).moveTo(v(x - 0.45 * k, y + 0.04 * k)),

      // Brushed stainless-steel bowl.
      rr(x - 0.40 * k, y - 0.43 * k, 1.76 * k, 0.83 * k,
        '#98ABBA', '#E3EDF4', 2, 0.24 * k),

      rr(x - 0.40 * k, y - 0.09 * k, 1.80 * k, 0.17 * k,
        '#CFDEE8', '#F1F7FA', 1.5, 0.06 * k),

      rr(x - 0.40 * k, y - 0.08 * k, 1.44 * k, 0.07 * k,
        '#647B8E', '#647B8E', 0, 0.03 * k),

      // Bowl reflections.
      line(
        v(x - 1.02 * k, y - 0.30 * k),
        v(x - 0.82 * k, y - 0.66 * k),
        '#E7EFF5', 2.5
      ),

      line(
        v(x - 0.88 * k, y - 0.33 * k),
        v(x - 0.72 * k, y - 0.57 * k),
        '#C8D8E3', 1.4
      ),

      // Mechanical bowl support.
      rr(x + 0.53 * k, y - 0.45 * k, 0.39 * k, 0.19 * k,
        '#526777', '#BCCCD7', 1, 0.04 * k)
    );
  }

  // ------------------------------------------------------------
  // RESPONSIVE MIXER CAPACITY DISPLAY
  // ------------------------------------------------------------

  const GX = P ? 0 : 3.35;
  const GY = P ? 3.00 : 0.10;

  const LARGE = {
    x: 0,
    y: P ? 0.20 : -0.12,
    w: P ? 6.80 : 8.70,
    h: P ? 6.00 : 4.40
  };

  const SMALL = {
    x: GX,
    y: GY,
    w: P ? 6.25 : 4.70,
    h: P ? 2.70 : 3.65
  };

  function geometry(d) {
    const pitch = (d.w - 0.90) / 5;
    const slotW = pitch * 0.89;
    const slotH = Math.min(0.87, slotW * 0.83);
    const rowY = d.y - d.h * 0.20;

    return {
      pitch,
      slotW,
      slotH,
      rowY,
      statusY: d.y - d.h / 2 + 0.32,
      trayScale: Math.min(
        slotW * 0.87 / 1.64,
        slotH * 0.85 / 0.85
      ),

      slot: i => v(d.x + (i - 2) * pitch, rowY)
    };
  }

  function capacityRig(d) {
    const g = geometry(d);

    const k = Math.min(
      d.w / 5.20,
      d.h / 4.35
    );

    const machineY = d.y + d.h * 0.13;

    const a = [
      // Framed, softly illuminated workstation.
      rr(d.x, d.y - 0.045, d.w, d.h,
        '#09131E', '#09131E', 0, 0.25, 0.5),

      rr(d.x, d.y, d.w, d.h,
        '#1A2937', '#536A7C', 1.7, 0.24),

      rr(
        d.x,
        d.y + d.h * 0.10,
        d.w - 0.30,
        d.h * 0.47,
        '#243747', '#304759', 0.8, 0.18
      ),

      mixer(d.x, machineY, k),

      txt(
        'Mixer · 5 trays per day',
        d.x,
        d.y + d.h / 2 - 0.29,
        d === LARGE ? 30 : 23,
        WHITE, true,
        d.w - 0.50
      ),

      // Capacity rack.
      rr(
        d.x, g.rowY,
        d.w - 0.40, g.slotH + 0.23,
        '#101E2B', '#627B8D', 1.4, 0.12
      )
    ];

    // Exactly five distinct, illuminated capacity spaces.
    for (let i = 0; i < 5; i++) {
      const p = g.slot(i);

      a.push(
        rr(
          p[0], p[1],
          g.slotW, g.slotH,
          '#213646', '#98BBCD', 1.5, 0.08
        ),

        rr(
          p[0], p[1],
          g.slotW * 0.83, g.slotH * 0.75,
          '#182936', '#3D586B', 0.8, 0.06
        ),

        line(
          v(p[0] - g.slotW * 0.29,
            p[1] + g.slotH * 0.40),
          v(p[0] + g.slotW * 0.29,
            p[1] + g.slotH * 0.40),
          '#C6DFE9', 1.8
        )
      );
    }

    return group(...a);
  }

  function loadedTray(d, i, color) {
    const g = geometry(d);
    const p = g.slot(i);

    return tray(
      p[0], p[1],
      color, g.trayScale,
      color === Y
    );
  }

  function status(d, s, color = WHITE, size = 25) {
    return txt(
      s,
      d.x, geometry(d).statusY,
      size, color, true,
      d.w - 0.45
    );
  }

  function fillCapacity(d, colors) {
    return colors.map((color, i) => loadedTray(d, i, color));
  }

  function fillAnimation(items, duration = 1.45) {
    return new M.LaggedStart(
      items.map(a => fadeIn(a, 0.55)),
      {
        lagRatio: 0.14,
        runTime: duration
      }
    );
  }

  const rig = capacityRig(LARGE);

  let note = status(
    LARGE,
    'At most 5 trays',
    GOLD,
    30
  );

  let contents = [];

  // ------------------------------------------------------------
  // GRAPH: exact continuation of Step 01
  // ------------------------------------------------------------

  const U = P ? 0.90 : 0.76;
  const OX = P ? -2.65 : -5.35;
  const OY = P ? -3.55 : -1.95;
  const LIMIT = 5.5;

  const q = (x, y) => v(OX + U * x, OY + U * y);

  const horizontal = line(q(0, 0), q(LIMIT, 0), X, 3.5);
  const vertical = line(q(0, 0), q(0, LIMIT), Y, 3.5);

  const xArrow = group(
    line(q(LIMIT, 0), q(LIMIT - 0.16, 0.11), X, 3),
    line(q(LIMIT, 0), q(LIMIT - 0.16, -0.11), X, 3)
  );

  const yArrow = group(
    line(q(0, LIMIT), q(-0.11, LIMIT - 0.16), Y, 3),
    line(q(0, LIMIT), q(0.11, LIMIT - 0.16), Y, 3)
  );

  const xTicks = [];
  const yTicks = [];
  const gridLines = [];

  for (let i = 1; i <= 5; i++) {
    xTicks.push(
      line(q(i, -0.075), q(i, 0.075), X, 1.8),

      txt(
        String(i),
        q(i, 0)[0], OY - 0.25,
        P ? 23 : 21, X, true
      )
    );

    yTicks.push(
      line(q(-0.075, i), q(0.075, i), Y, 1.8),

      txt(
        String(i),
        OX - 0.29, q(0, i)[1],
        P ? 23 : 21, Y, true
      )
    );

    gridLines.push(
      line(q(i, 0.10), q(i, 5.38), GRID, 1.2),
      line(q(0.10, i), q(5.38, i), GRID, 1.2)
    );
  }

  const zero = txt(
    '0', OX - 0.24, OY - 0.25,
    P ? 23 : 21, WHITE, true
  );

  const xTitle = txt(
    'x = Standard trays per day',
    OX + 2.75 * U,
    OY - 0.72,
    P ? 25 : 22, X, true,
    P ? 5.70 : 4.70
  );

  const yTitle = txt(
    'y = Rich trays per day',
    OX - 0.72,
    OY + 2.75 * U,
    P ? 25 : 22, Y, true,
    P ? 5.70 : 4.70
  );
  // y title stands beside the y axis (rotated), never in the title band
  if (yTitle.getWidth() > 5.2 * U) yTitle.scale(5.2 * U / yTitle.getWidth());
  yTitle.rotate(Math.PI / 2);
  yTitle.moveTo(v(OX - 0.72, OY + 2.75 * U));

  const graph = group(
    ...gridLines,
    horizontal, vertical,
    xArrow, yArrow,
    ...xTicks, ...yTicks,
    zero, xTitle, yTitle
  );

  function glowPoint(x, y, color = GOLD, k = 1) {
    const p = q(x, y);

    return group(
      disk(p[0], p[1], 0.28 * k, color, 0.06),
      disk(p[0], p[1], 0.20 * k, color, 0.13),
      disk(p[0], p[1], 0.135 * k, color, 0.28),
      disk(p[0], p[1], 0.090 * k, color, 1),

      disk(
        p[0] - 0.022 * k,
        p[1] + 0.023 * k,
        0.025 * k,
        '#FFF9E9', 1
      )
    );
  }

  function coordinateLabel(s, x, y, dx, dy, color) {
    const p = q(x, y);

    const text = T(s, P ? 26 : 24, color, true);
    const w = text.getWidth() + 0.25;

    const cx = p[0] + dx;
    const cy = p[1] + dy;

    text.moveTo(v(cx, cy));

    return group(
      rr(cx, cy, w, 0.44,
        DARK, color, 0.8, 0.08, 0.96),

      text
    );
  }

  const point50 = glowPoint(5, 0, X, 1.10);
  const point05 = glowPoint(0, 5, Y, 1.10);
  const point32 = glowPoint(3, 2, GOLD, 1.15);

  const label50 = coordinateLabel(
    '(5, 0)', 5, 0,
    P ? 0.65 : 0.56,
    0.38,
    X
  );

  const label05 = coordinateLabel(
    '(0, 5)', 0, 5,
    0.76,
    0.16,
    Y
  );

  const label32 = coordinateLabel(
    '(3, 2)', 3, 2,
    0.82,
    0.25,
    GOLD
  );

  // ------------------------------------------------------------
  // MIXER BOUNDARY: a single elegant, luminous purple line
  // ------------------------------------------------------------

  // The small endpoint insets keep the glowing dot centres unobscured.
  // The visible boundary still connects the exact intercepts.
  const boundaryGlow = line(
    q(0.055, 4.945),
    q(4.945, 0.055),
    '#514675',
    10
  );

  const boundaryCore = line(
    q(0.055, 4.945),
    q(4.945, 0.055),
    VIOLET,
    4.2
  );

  function equationCard() {
    // Place the equation in the unoccupied upper-right side
    // of the graph, immediately above the diagonal boundary.
    const p = q(3.75, 3.90);

    const parts = [
      T('x', P ? 32 : 30, X, true),
      T('+', P ? 30 : 28, WHITE, true),
      T('y', P ? 32 : 30, Y, true),
      T('=', P ? 30 : 28, WHITE, true),
      T('5', P ? 32 : 30, VIOLET, true)
    ];

    const gap = 0.13;
    const widths = parts.map(a => a.getWidth());

    const total =
      widths.reduce((sum, w) => sum + w, 0) +
      gap * (parts.length - 1);

    const width = total + 0.43;
    const height = 0.68;

    let left = p[0] - total / 2;

    parts.forEach((a, i) => {
      a.moveTo(v(left + widths[i] / 2, p[1]));
      left += widths[i] + gap;
    });

    return group(
      rr(
        p[0], p[1],
        width + 0.12, height + 0.10,
        '#554678', '#554678',
        0, 0.15, 0.23
      ),

      rr(
        p[0], p[1],
        width, height,
        DARK, VIOLET,
        1.8, 0.12, 0.98
      ),

      ...parts
    );
  }

  const equation = equationCard();

  // A restrained physical-to-graph correspondence:
  // dashed guide segments identify the mixed example without shading.
  function dashed(a, b, color, width = 1.8) {
    return new M.DashedLine({
      start: a,
      end: b,
      color,
      strokeWidth: width
    });
  }

  const guideX = dashed(q(3, 0.10), q(3, 1.91), X);
  const guideY = dashed(q(0.10, 2), q(2.91, 2), Y);

  // ------------------------------------------------------------
  // SENTENCE-SYNCHRONISED ANIMATION (re-synced to script.v5)
  // ------------------------------------------------------------

  async function calm(i, targets, color = GOLD, cap = 1.1, k = 1.04) {
    await until(S(i));
    const list = targets.filter(Boolean);
    if (!list.length) return;
    const t = Math.max(0.3, Math.min(cap, (E(i) - S(i)) * 0.6));
    await play(new M.LaggedStart(
      list.map(o => new M.Indicate(o, { color, scaleFactor: k })),
      { lagRatio: 0.2, runTime: t }
    ));
  }

  const say = (d, s, color, size, t = 0.8) =>
    new M.Transform(note, status(d, s, color, size), { runTime: t });

  // 0 — Why limits? Some points are plans we cannot make.
  const why = txt('Some plans cannot be made', 0, 0.2, P ? 34 : 38, GOLD, true, FW - 1.4);
  await until(S(0));
  await play(fadeIn(why, 0.9));

  // 1 — The mixer: at most five trays each day.
  await until(S(1));
  await play(fadeOut(why, 0.5));
  await play(fadeIn(rig, 1.10), fadeIn(note, 0.9));

  // 2 — One space per tray, standard or rich.
  const oneX = loadedTray(LARGE, 0, X);
  const oneY = loadedTray(LARGE, 1, Y);
  await until(S(2));
  await play(fadeIn(oneX, 0.6), fadeIn(oneY, 0.6), say(LARGE, '1 tray = 1 space', WHITE, 30));

  // 3 — The mixer counts all trays together.
  await until(S(3));
  await play(say(LARGE, 'Standard + rich together', GOLD, 30, 0.7));
  await play(
    new M.Indicate(oneX, { color: X, scaleFactor: 1.08, runTime: 0.7 }),
    new M.Indicate(oneY, { color: Y, scaleFactor: 1.08, runTime: 0.7 })
  );

  // 4 — Plans that fill the mixer exactly.
  await until(S(4));
  await play(fadeOut(oneX, 0.5), fadeOut(oneY, 0.5), say(LARGE, 'Fill exactly 5 spaces', GOLD, 30));

  // 5 — Imagine making only standard trays.
  await until(S(5));
  await play(say(LARGE, 'Standard trays only', X, 30));

  // 6 — Five standard trays and zero rich trays.
  contents = fillCapacity(LARGE, [X, X, X, X, X]);
  await until(S(6));
  await play(fillAnimation(contents, 1.55), say(LARGE, '5 standard + 0 rich', X, 31, 0.85));

  // 7 — The point (5, 0): five right, no steps up.
  await until(S(7));
  await play(
    new M.Transform(rig, capacityRig(SMALL), { runTime: 1.10 }),
    new M.Transform(note, status(SMALL, '5 standard + 0 rich', X, 24), { runTime: 1.10 }),
    ...contents.map((a, i) =>
      new M.Transform(a, loadedTray(SMALL, i, X), { runTime: 1.10 }))
  );
  await play(fadeIn(graph, 0.90), fadeIn(point50, 0.70), fadeIn(label50, 0.70));

  // 8 — Imagine making only rich trays.
  await until(S(8));
  await play(...contents.map(a => fadeOut(a, 0.55)), say(SMALL, 'Rich trays only', Y, 25, 0.75));
  contents = [];

  // 9 — Zero standard trays and five rich trays.
  contents = fillCapacity(SMALL, [Y, Y, Y, Y, Y]);
  await until(S(9));
  await play(fillAnimation(contents, 1.50), say(SMALL, '0 standard + 5 rich', Y, 24));

  // 10 — The point (0, 5).
  await until(S(10));
  await play(fadeIn(point05, 0.85), fadeIn(label05, 0.85));

  // 11 — Connect the two points: the purple line.
  await until(S(11));
  await play(
    new M.Create(boundaryGlow, { runTime: 1.45 }),
    new M.Create(boundaryCore, { runTime: 1.45 })
  );

  // 12 — Every point on this line uses exactly five trays.
  await until(S(12));
  await play(
    say(SMALL, 'Exactly 5 trays', VIOLET, 27),
    new M.Indicate(boundaryCore, { color: VIOLET, scaleFactor: 1.015, runTime: 1.10 })
  );

  // 13 — Check a middle point: three standard, two rich.
  await until(S(13));
  const replaced = contents.slice(0, 3);
  const retained = contents.slice(3);
  await play(new M.LaggedStart(replaced.map(a => fadeOut(a, 0.35)), { lagRatio: 0.10, runTime: 0.65 }));
  const standardThree = [0, 1, 2].map(i => loadedTray(SMALL, i, X));
  await play(fillAnimation(standardThree, 0.95), say(SMALL, '3 standard + 2 rich', WHITE, 24));
  contents = [...standardThree, ...retained];

  // 14 — Three plus two equals five: exactly full.
  await until(S(14));
  await play(say(SMALL, '3 + 2 = 5', GOLD, 32, 0.85));

  // 15 — The point (3, 2) sits on the purple line.
  await until(S(15));
  await play(
    new M.Create(guideX, { runTime: 0.65 }),
    new M.Create(guideY, { runTime: 0.65 }),
    fadeIn(point32, 0.65),
    fadeIn(label32, 0.65)
  );

  // 16 — x + y = 5.
  await until(S(16));
  await play(fadeOut(guideX, 0.45), fadeOut(guideY, 0.45), fadeIn(equation, 0.95));

  // 17 — In words: standard plus rich make exactly five.
  await until(S(17));
  await play(say(SMALL, 'standard + rich = 5', WHITE, 25));
  await play(new M.Indicate(equation, { color: VIOLET, scaleFactor: 1.06, runTime: 0.8 }));

  // 18 — This line is called the mixer boundary.
  await until(S(18));
  await play(
    say(SMALL, 'Mixer boundary', VIOLET, 28),
    new M.Indicate(boundaryCore, { color: VIOLET, scaleFactor: 1.015, runTime: 0.9 })
  );

  // 19 — A boundary is an edge: the mixer is completely full.
  await until(S(19));
  await play(say(SMALL, 'Edge: mixer full', VIOLET, 27));
  await play(new M.LaggedStart(contents.map(a => new M.Indicate(a, { color: VIOLET, scaleFactor: 1.06 })), { lagRatio: 0.15, runTime: 1.0 }));

  // 20 — Ask yourself: is (1, 4) on the boundary?
  const point14 = glowPoint(1, 4, '#A6BBCB', 1.05);
  const label14q = coordinateLabel('(1, 4) ?', 1, 4, 0, 0.55, '#A6BBCB');
  await until(S(20));
  await play(fadeOut(point32, 0.45), fadeOut(label32, 0.45), say(SMALL, 'Is (1, 4) on the line?', GOLD, 25));
  await play(fadeIn(point14, 0.6), fadeIn(label14q, 0.6));

  // 21 — Yes: one plus four equals five.
  const point14g = glowPoint(1, 4, GOLD, 1.15);
  const label14 = coordinateLabel('(1, 4)', 1, 4, 0, 0.55, GOLD);
  const swap = [1, 2].map(i => loadedTray(SMALL, i, Y));
  await until(S(21));
  await play(
    new M.Transform(point14, point14g, { runTime: 0.7 }),
    new M.Transform(label14q, label14, { runTime: 0.7 }),
    fadeOut(contents[1], 0.5), fadeOut(contents[2], 0.5)
  );
  await play(fillAnimation(swap, 0.7), say(SMALL, '1 + 4 = 5', GOLD, 32, 0.7));
  contents = [contents[0], ...swap, contents[3], contents[4]];

  // 22 — Remember: the purple line = every plan that fills the mixer exactly.
  await until(S(22));
  await play(
    say(SMALL, 'Purple line = mixer full', VIOLET, 25),
    new M.Indicate(boundaryCore, { color: VIOLET, scaleFactor: 1.015, runTime: 1.0 })
  );

  // 23 — We may also make fewer than five trays. Next: that part of the graph.
  await until(S(23));
  const removed = contents.slice(4);
  contents = contents.slice(0, 4);
  await play(
    ...removed.map(a => fadeOut(a, 0.70)),
    say(SMALL, 'Fewer than 5 trays?', GOLD, 26, 0.85),
    fadeOut(point14, 0.6),
    fadeOut(label14q, 0.6)
  );

  // Leave the feasible side undisclosed for Step 03; clear the stage.
  await until(Math.max(S(23), E(23) - 0.80));
  await play(
    ...[
      rig, note, ...contents, graph,
      point50, point05, label50, label05,
      boundaryGlow, boundaryCore, equation
    ].map(a => fadeOut(a, 0.72))
  );
}
