// STEP 02
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Choose the Decision Variables
  // Faithful conversion of the supplied Manim scene.
  // Portrait stations are stacked to preserve their visual size.
  // Browser rendering still needs verification against the installed engine.

  const BLUE = "#60a5fa";
  const ORANGE = "#fb923c";
  const APPLE = "#b6df78";
  const JUICE = "#ffb74d";
  const GLASS = "#a9c5dc";
  const PANEL = "#131c30";
  const WHITE = "#ffffff";
  const BLACK = "#000000";

  const INK = C.ink || "#eef4ff";
  const MUTED = C.muted || "#94a3b8";
  const CYAN = C.cyan || "#22d3ee";
  const PINK = C.pink || "#f472b6";
  const VIOLET = C.violet || "#a78bfa";
  const AMBER = C.amber || "#fbbf24";
  const GREEN = C.green || "#4ade80";

  const p = (x, y) => [x, y, 0];
  const G = (...objects) => new M.VGroup(...objects);
  const live = new Set();

  const BASE = -1.48;
  const PITCH = 0.72;

  // Landscape: large stations side by side.
  // Portrait: large stations arranged vertically.

  const LEFT = P
    ? { x: 0, y: 2.40 }
    : { x: -3.35, y: 0 };

  const RIGHT = P
    ? { x: 0, y: -2.00 }
    : { x: 3.35, y: 0 };

  const TAG_Y = P ? -4.83 : -2.52;

  // ------------------------------------------------------------
  // Timeline and scene ownership
  // ------------------------------------------------------------

  function duration(i, preferred) {
    const end = i < 20 ? Math.min(E(i), S(i + 1)) : E(i);
    return Math.min(preferred, Math.max(0.05, (end - S(i)) * 0.90));
  }

  function on(...objects) {
    return objects.map(o => {
      live.add(o);
      return new M.FadeIn(o);
    });
  }

  function off(...objects) {
    return objects.filter(o => live.has(o)).map(o => {
      live.delete(o);
      return new M.FadeOut(o);
    });
  }

  async function run(anims, seconds = 1.0, lagRatio = 0) {
    if (!anims.length) return;

    await play(
      new M.LaggedStart(anims, {
        lagRatio,
        runTime: seconds
      })
    );
  }

  // Teacher beat: a calm pulse on items that are already on screen.
  async function calm(i, targets, color = AMBER, cap = 1.1) {
    await until(S(i));
    const list = targets.filter(o => o && live.has(o));
    if (!list.length) return;
    const t = Math.max(0.3, Math.min(cap, (E(i) - S(i)) * 0.6));
    await play(new M.LaggedStart(
      list.map(o => new M.Indicate(o, { color, scaleFactor: 1.06 })),
      { lagRatio: 0.2, runTime: t }
    ));
  }

  // ------------------------------------------------------------
  // Drawing primitives
  // ------------------------------------------------------------

  function rr(w, h, r, fill, stroke, opacity = 1, sw = 2, x = 0, y = 0) {
    const o = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: r,
      color: stroke,
      strokeWidth: sw
    });

    o.setFill(fill, opacity);
    o.moveTo(p(x, y));
    return o;
  }

  function rect(w, h, fill, opacity = 1, x = 0, y = 0) {
    const o = new M.Rectangle({
      width: w,
      height: h,
      color: fill,
      strokeWidth: 0
    });

    o.setFill(fill, opacity);
    o.moveTo(p(x, y));
    return o;
  }

  function ellipse(w, h, fill, opacity = 1, stroke = fill, sw = 0, x = 0, y = 0) {
    const o = new M.Ellipse({
      width: w,
      height: h,
      color: stroke,
      strokeWidth: sw
    });

    o.setFill(fill, opacity);
    o.moveTo(p(x, y));
    return o;
  }

  function circle(r, fill, opacity = 1, stroke = fill, sw = 0, x = 0, y = 0) {
    const o = new M.Circle({
      radius: r,
      color: stroke,
      strokeWidth: sw
    });

    o.setFill(fill, opacity);
    o.moveTo(p(x, y));
    return o;
  }

  function polygon(vertices, fill, opacity = 1, stroke = fill, sw = 0) {
    const o = new M.Polygon({
      vertices: vertices.map(([x, y]) => p(x, y)),
      color: stroke,
      strokeWidth: sw
    });

    o.setFill(fill, opacity);
    return o;
  }

  function line(x1, y1, x2, y2, color, sw = 2) {
    return new M.Line({
      start: p(x1, y1),
      end: p(x2, y2),
      color,
      strokeWidth: sw
    });
  }

  function fit(o, maxWidth) {
    const width = o.getWidth();

    if (width > maxWidth) {
      o.scale(maxWidth / width);
    }

    return o;
  }

  function text(s, size, color, x, y, maxWidth = FW - 1.0, mono = false) {
    const o = T(s, size, color, mono);
    fit(o, maxWidth);
    o.moveTo(p(x, y));
    return o;
  }

  function tag(s, color, size, x, y, maxWidth = FW - 1.0) {
    const o = pill(s, color, size);
    fit(o, maxWidth);
    o.moveTo(p(x, y));
    return o;
  }

  function glowDot(x, y, color, r = 0.07) {
    return G(
      circle(r * 2.6, color, 0.10, color, 0, x, y),
      circle(r * 1.8, color, 0.20, color, 0, x, y),
      circle(r, color, 1, WHITE, 0.8, x, y)
    );
  }

  // ------------------------------------------------------------
  // ART DIRECTION
  //
  // Product colours:
  //   Standard trays = blue
  //   Rich trays     = orange
  //
  // Variable colours:
  //   x = cyan, always
  //   y = pink, always
  // ------------------------------------------------------------

  function stationGlow(x, y, color) {
    return G(
      ...Array.from({ length: 5 }, (_, j) =>
        ellipse(
          5.70 - j * 0.50,
          4.00 - j * 0.35,
          color,
          0.018,
          color,
          0,
          x,
          y - 0.18
        )
      )
    );
  }

  function platform(x, y) {
    return rr(
      5.25, 0.14, 0.065,
      "#283950", "#53647d", 1, 1.3,
      x, y - 1.89
    );
  }

  // ------------------------------------------------------------
  // Small physical trays
  //
  // Each full measuring-tub level corresponds to one tray.
  // The pastries are decorative; the tray itself is the unit.
  // ------------------------------------------------------------

  function smallTray(color, rich, x, y) {
    const breadColor = rich ? "#df985b" : "#f3ca87";
    const crustColor = rich ? "#a75b35" : "#c78d49";

    return G(
      rr(
        1.49, 0.49, 0.12,
        BLACK, BLACK, 0.20, 0,
        x, y - 0.06
      ),

      rr(
        1.46, 0.46, 0.11,
        "#26374d", color, 1, 2.2,
        x, y
      ),

      rr(
        1.29, 0.32, 0.075,
        color, color, 0.27, 1,
        x, y
      ),

      ...[-0.39, 0, 0.39].map(dx =>
        G(
          ellipse(
            0.30, 0.22,
            breadColor, 1, crustColor, 1.2,
            x + dx, y
          ),

          line(
            x + dx - 0.035, y - 0.035,
            x + dx + 0.035, y + 0.065,
            "#fff0c6", 1.6
          )
        )
      ),

      line(
        x - 0.56, y + 0.18,
        x + 0.56, y + 0.18,
        "#ccdeef", 1.4
      )
    );
  }

  // ------------------------------------------------------------
  // Up/down controls
  // ------------------------------------------------------------

  function arrowButton(color, upward, x, y) {
    const points = upward
      ? [
          [x, y + 0.12],
          [x - 0.14, y - 0.10],
          [x + 0.14, y - 0.10]
        ]
      : [
          [x, y - 0.12],
          [x - 0.14, y + 0.10],
          [x + 0.14, y + 0.10]
        ];

    return G(
      rr(
        0.57, 0.57, 0.15,
        PANEL, color, 1, 1.8,
        x, y
      ),

      polygon(points, color)
    );
  }

  // ------------------------------------------------------------
  // Liquid level
  //
  // All three positive levels are exactly 0.72 units apart.
  // The fill, surface and marker transform together.
  // ------------------------------------------------------------

  function liquid(cx, oy, amount, color) {
    const bottom = oy + BASE;
    const height = PITCH * amount;
    const levelY = bottom + height;

    const fill = rr(
      1.94,
      height,
      Math.min(0.105, height / 3),
      color,
      color,
      0.53,
      0,
      cx,
      bottom + height / 2
    );

    const lowerLight = rect(
      1.72,
      height * 0.80,
      color,
      0.12,
      cx,
      bottom + height * 0.42
    );

    const surface = line(
      cx - 0.88, levelY,
      cx + 0.88, levelY,
      color, 4
    );

    const surfaceHighlight = line(
      cx - 0.77, levelY - 0.045,
      cx + 0.77, levelY - 0.045,
      "#e0edf8", 1.4
    );

    const marker = glowDot(
      cx + 1.07,
      levelY,
      color,
      0.07
    );

    return G(
      fill,
      lowerLight,
      surface,
      surfaceHighlight,
      marker
    );
  }

  // ------------------------------------------------------------
  // Oversized transparent measuring tubs
  // ------------------------------------------------------------

  function measuringTub(cx, oy, color) {
    const scaleParts = [];

    for (let n = 1; n <= 3; n++) {
      const yy = oy + BASE + n * PITCH;

      const tick = line(
        cx - 1.25, yy,
        cx - 1.10, yy,
        INK, 2.6
      );

      const number = text(
        String(n),
        23,
        INK,
        cx - 1.49,
        yy,
        0.29,
        true
      );

      const guide = new M.DashedLine({
        start: p(cx - 0.89, yy),
        end: p(cx + 0.89, yy),
        color: "#40556e",
        strokeWidth: 1.1
      });

      scaleParts.push(tick, number, guide);
    }

    const shell = G(
      rr(
        2.31, 0.19, 0.085,
        BLACK, BLACK, 0.17, 0,
        cx, oy - 1.67
      ),

      rr(
        2.20, 2.70, 0.22,
        color, GLASS, 0.065, 2.4,
        cx, oy - 0.30
      ),

      rr(
        2.00, 2.48, 0.14,
        color, color, 0.025, 1.2,
        cx, oy - 0.30
      ),

      ...scaleParts
    );

    // Separate glass highlights so they can be revealed above
    // the liquid without reparenting any on-screen object.

    const glassFront = G(
      line(
        cx - 0.95, oy - 1.26,
        cx - 0.95, oy + 0.84,
        "#7f97b1", 2.7
      ),

      rr(
        2.37, 0.17, 0.075,
        "#36495d", GLASS, 1, 1.8,
        cx, oy + 1.04
      ),

      rr(
        2.27, 0.16, 0.07,
        "#304259", GLASS, 1, 1.4,
        cx, oy - 1.59
      )
    );

    return { shell, glassFront };
  }

  function trayPosition(station, j) {
    return [
      station.x + 1.53,
      station.y - 1.33 + j * 0.59
    ];
  }

  function makeTray(station, j) {
    const [x, y] = trayPosition(station, j);

    return smallTray(
      station.color,
      station.rich,
      x,
      y
    );
  }

  // ------------------------------------------------------------
  // Complete production station
  // ------------------------------------------------------------

  function makeStation(position, name, variable, color, varColor, rich = false) {
    const { x, y } = position;
    const cx = x - 0.73;

    const tub = measuringTub(cx, y, color);
    const level = liquid(cx, y, 1, color);

    const nameLabel = text(
      name,
      29,
      color,
      x + 0.48,
      y + 1.91,
      3.10
    );

    const variableLabel = text(
      `${variable} =`,
      42,
      varColor,
      x - 1.70,
      y + 1.91,
      1.10,
      true
    );

    const unitLabel = text(
      "trays per day",
      22,
      INK,
      x + 0.05,
      y + 1.39,
      3.50
    );

    const increase = arrowButton(
      color,
      true,
      x + 1.165,
      y + 0.82
    );

    const decrease = arrowButton(
      color,
      false,
      x + 1.895,
      y + 0.82
    );

    const station = {
      x,
      y,
      cx,
      color,
      varColor,
      rich,
      shell: tub.shell,
      glassFront: tub.glassFront,
      level,
      name: nameLabel,
      variable: variableLabel,
      units: unitLabel,
      increase,
      decrease,
      amount: 1,
      trays: []
    };

    station.trays.push(makeTray(station, 0));

    return station;
  }

  // ------------------------------------------------------------
  // Synchronized amount changes
  //
  // Every visible tray is individually owned by the scene.
  // No on-screen objects are wrapped into new VGroups.
  // ------------------------------------------------------------

  function changeAmount(station, target) {
    const old = station.amount;

    if (old === target) return [];

    const anims = [
      new M.Transform(
        station.level,
        liquid(
          station.cx,
          station.y,
          target,
          station.color
        )
      )
    ];

    if (target > old) {
      const added = [];

      for (let j = old; j < target; j++) {
        const item = makeTray(station, j);

        station.trays.push(item);
        added.push(item);
      }

      anims.push(...on(...added));
    } else {
      const removed = station.trays.slice(target).reverse();

      station.trays = station.trays.slice(0, target);

      anims.push(...off(...removed));
    }

    station.amount = target;

    return anims;
  }

  // ------------------------------------------------------------
  // Example formula box
  // x is cyan and y is pink, including their values.
  // ------------------------------------------------------------

  function exampleBox(xValue, yValue) {
    const tx = T(`x = ${xValue}`, 35, CYAN, true);
    const ty = T(`y = ${yValue}`, 35, PINK, true);

    const gap = P ? 0.72 : 1.05;
    const rowWidth = tx.getWidth() + ty.getWidth() + gap;
    const rowHeight = Math.max(tx.getHeight(), ty.getHeight());

    tx.moveTo(
      p(-rowWidth / 2 + tx.getWidth() / 2, 0)
    );

    ty.moveTo(
      p(rowWidth / 2 - ty.getWidth() / 2, 0)
    );

    const background = rr(
      rowWidth + 0.94,
      rowHeight + 0.36,
      0.18,
      "#10192d",
      "#526987",
      0.98,
      2
    );

    const box = G(background, tx, ty);

    fit(box, P ? 6.8 : 8.5);
    box.moveTo(p(0, TAG_Y));

    return box;
  }

  // ------------------------------------------------------------
  // Initial bakery scene
  // ------------------------------------------------------------

  const xStation = makeStation(
    LEFT,
    "Standard trays",
    "x",
    BLUE,
    CYAN
  );

  const yStation = makeStation(
    RIGHT,
    "Rich trays",
    "y",
    ORANGE,
    PINK,
    true
  );

  const ambient = G(
    stationGlow(LEFT.x, LEFT.y, BLUE),
    stationGlow(RIGHT.x, RIGHT.y, ORANGE)
  );

  const platforms = G(
    platform(LEFT.x, LEFT.y),
    platform(RIGHT.x, RIGHT.y)
  );

  // ------------------------------------------------------------
  // 0 — Introduce the two adjustable measuring tubs.
  // ------------------------------------------------------------

  await until(S(0));

  {
    const d = duration(0, 2.0);

    await run(
      on(
        ambient,
        platforms,
        xStation.shell,
        yStation.shell
      ),
      d * 0.44,
      0.08
    );

    await run(
      on(
        xStation.level,
        yStation.level,
        xStation.glassFront,
        yStation.glassFront,
        xStation.trays[0],
        yStation.trays[0]
      ),
      d * 0.56,
      0.08
    );
  }

  // ------------------------------------------------------------
  // 1 — Identify standard and rich trays.
  // ------------------------------------------------------------

  await until(S(1));

  await run(
    on(xStation.name, yStation.name),
    duration(1, 1.2),
    0.24
  );

  // ------------------------------------------------------------
  // 2 — Demonstrate that both amounts are adjustable.
  //
  // Begin with one tray each.
  // Raise both levels to two, then return to one.
  // The physical trays follow their respective liquid levels.
  // ------------------------------------------------------------

  await until(S(2));

  {
    const d = duration(2, 3.6);

    await run(
      on(
        xStation.increase,
        xStation.decrease,
        yStation.increase,
        yStation.decrease
      ),
      d * 0.20
    );

    await run(
      [
        ...changeAmount(xStation, 2),
        ...changeAmount(yStation, 2),

        new M.Indicate(xStation.increase, {
          color: BLUE,
          scaleFactor: 1.08
        }),

        new M.Indicate(yStation.increase, {
          color: ORANGE,
          scaleFactor: 1.08
        })
      ],
      d * 0.40
    );

    await run(
      [
        ...changeAmount(xStation, 1),
        ...changeAmount(yStation, 1),

        new M.Indicate(xStation.decrease, {
          color: BLUE,
          scaleFactor: 1.08
        }),

        new M.Indicate(yStation.decrease, {
          color: ORANGE,
          scaleFactor: 1.08
        })
      ],
      d * 0.40
    );
  }

  // Why letters: the amounts are not fixed yet.
  await calm(3, [xStation.level, yStation.level], AMBER);

  // ------------------------------------------------------------
  // 3 — Define x: number of standard trays.
  // ------------------------------------------------------------

  await until(S(5));

  await run(
    [
      ...on(xStation.variable),

      new M.Indicate(xStation.name, {
        color: BLUE,
        scaleFactor: 1.045
      })
    ],
    duration(5, 1.3)
  );

  // ------------------------------------------------------------
  // 4 — Define y: number of rich trays.
  // ------------------------------------------------------------

  await until(S(6));

  await run(
    [
      ...on(yStation.variable),

      new M.Indicate(yStation.name, {
        color: ORANGE,
        scaleFactor: 1.045
      })
    ],
    duration(6, 1.3)
  );

  await calm(7, [xStation.variable], CYAN);
  await calm(7, [yStation.variable], PINK);

  // ------------------------------------------------------------
  // 5 — First narrated example: x = 2, y = 1.
  // ------------------------------------------------------------

  const firstExample = exampleBox(2, 1);

  await until(S(9));

  await run(
    [
      ...changeAmount(xStation, 2),
      ...changeAmount(yStation, 1),
      ...on(firstExample)
    ],
    duration(9, 1.9)
  );

  // ------------------------------------------------------------
  // 6 — Second narrated example: x = 1, y = 3.
  //
  // Remove the old formula before revealing the new one.
  // Both liquid levels change simultaneously.
  // ------------------------------------------------------------

  const secondExample = exampleBox(1, 3);

  await until(S(10));

  {
    const d = duration(10, 2.0);

    await run(
      off(firstExample),
      d * 0.23
    );

    await run(
      [
        ...changeAmount(xStation, 1),
        ...changeAmount(yStation, 3),
        ...on(secondExample),

        new M.Indicate(xStation.decrease, {
          color: BLUE,
          scaleFactor: 1.08
        }),

        new M.Indicate(yStation.increase, {
          color: ORANGE,
          scaleFactor: 1.08
        })
      ],
      d * 0.77
    );
  }

  // Letters change, the plan changes; self-check on x = 0.
  await calm(11, [xStation.variable, yStation.variable], AMBER);
  await calm(12, [xStation.variable], CYAN);
  await calm(13, [xStation.shell], BLUE);

  // ------------------------------------------------------------
  // 7 — Introduce the term "decision variables".
  // ------------------------------------------------------------

  const decisionTag = tag(
    "DECISION VARIABLES",
    VIOLET,
    26,
    0,
    TAG_Y,
    P ? 6.8 : 8.5
  );

  await until(S(14));

  {
    const d = duration(14, 1.8);

    await run(
      off(secondExample),
      d * 0.30
    );

    await run(
      [
        ...on(decisionTag),

        new M.Indicate(xStation.variable, {
          color: CYAN,
          scaleFactor: 1.12
        }),

        new M.Indicate(yStation.variable, {
          color: PINK,
          scaleFactor: 1.12
        })
      ],
      d * 0.70
    );
  }

  // Same rule in plain words: the label becomes the meaning.
  const finalTag = tag(
    "DECISION VARIABLES = AMOUNTS WE CAN CHANGE",
    VIOLET,
    P ? 22 : 24,
    0,
    TAG_Y,
    P ? 7.0 : 12.5
  );

  await until(S(15));

  {
    const d = Math.min(1.4, Math.max(0.3, (E(15) - S(15)) * 0.5));

    await run(off(decisionTag), d * 0.35);
    await run(on(finalTag), d * 0.65);
  }

  // ------------------------------------------------------------
  // 8 — Emphasize the importance of units.
  // ------------------------------------------------------------

  const unitsTag = tag(
    "ALWAYS INCLUDE THE UNITS",
    AMBER,
    25,
    0,
    TAG_Y,
    P ? 6.8 : 9.0
  );

  await until(S(16));

  {
    const d = duration(16, 1.3);

    await run(
      off(decisionTag, finalTag),
      d * 0.34
    );

    await run(
      on(unitsTag),
      d * 0.66
    );
  }

  // ------------------------------------------------------------
  // 9 — Both bakery variables use trays per day.
  // ------------------------------------------------------------

  await until(S(17));

  await run(
    on(xStation.units, yStation.units),
    duration(17, 1.4),
    0.22
  );

  // ------------------------------------------------------------
  // Teacher beats: units matter, recap, lead to Step 03.
  // (The juice-shop example now lives in Step 07.)
  // ------------------------------------------------------------

  await calm(18, [xStation.units, yStation.units], AMBER);
  await calm(19, [xStation.variable], CYAN);
  await calm(19, [yStation.variable], PINK);
  await calm(20, [xStation.name, yStation.name], AMBER);

  // ------------------------------------------------------------
  // END — Clean stage for Step 03.
  // ------------------------------------------------------------

  const fadeTime = Math.min(
    0.75,
    Math.max(0.05, (E(20) - S(20)) * 0.22)
  );

  await until(Math.max(S(20), E(20) - fadeTime));

  await run(
    off(...Array.from(live)),
    fadeTime
  );

  await until(E(20));
}
