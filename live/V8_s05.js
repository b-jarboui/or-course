// STEP 05
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const { cyan, pink, amber, ink, card } = C;

  const orange = "#f6a354";
  const green = "#79d98b";
  const teal = "#54e4c1";
  const grid = "#3b4a70";
  const muted = "#aeb9d4";
  const red = "#ff7085";

  const point = (x, y) => [x, y, 0];
  const offset = ([x, y], dx, dy) => point(x + dx, y + dy);
  const group = (...parts) => new M.VGroup(...parts);

  const enter = (m, runTime = 0.48) =>
    new M.FadeIn(m, { runTime });

  const leave = (m, runTime = 0.36) =>
    new M.FadeOut(m, { runTime });

  const draw = (m, runTime = 0.65) =>
    new M.Create(m, { runTime });

  const morph = (m, target, runTime = 0.9) =>
    new M.Transform(m, target, { runTime });

  const pulse = (m, color, scaleFactor = 1.06) =>
    new M.Indicate(m, {
      color,
      scaleFactor,
      runTime: 0.85
    });

  const clear = (...objects) =>
    play(...objects.filter(Boolean).map(m => leave(m)));

  function text(value, at, size, color, maxWidth) {
    const label = T(value, size, color, false, true);

    if (label.getWidth() > maxWidth) {
      label.scale(maxWidth / label.getWidth());
    }

    return label.moveTo(at);
  }

  function tag(value, at, color, maxWidth = 1.55, size = 19) {
    const label = pill(value, color, size);

    if (label.getWidth() > maxWidth) {
      label.scale(maxWidth / label.getWidth());
    }

    return label.moveTo(at);
  }

  function line(start, end, color, strokeWidth = 3) {
    return new M.Line({ start, end, color, strokeWidth });
  }

  function arrow(start, end, color) {
    return new M.Arrow({
      start,
      end,
      color,
      strokeWidth: 2.8,
      buff: 0,
      tipLength: 0.16
    });
  }

  function glow(at, color = teal, radius = 0.10) {
    function dot(r, opacity) {
      const disc = new M.Dot({
        point: at,
        radius: r,
        color
      });

      disc.setStrokeWidth(0);
      disc.setFill(color, opacity);

      return disc;
    }

    return group(
      dot(radius * 2.5, 0.13),
      dot(radius * 1.65, 0.28),
      dot(radius, 1)
    );
  }

  function chart({ xmin = 0, xmax = 5.2, ymax = 4 } = {}) {
    const left = P ? -3.14 : -FW / 2 + 1.12;
    const bottom = P ? -3.02 : -2.03;
    const width = P ? 6.05 : 7.62;
    const height = P ? 7.02 : 4.18;

    const at = (x, y) => point(
      left + width * (x - xmin) / (xmax - xmin),
      bottom + height * y / ymax
    );

    const gridLines = [];
    const labels = [];

    for (let x = Math.floor(xmin) + 1; x <= xmax; x++) {
      gridLines.push(
        line(at(x, 0), at(x, ymax), grid, 1)
      );

      labels.push(
        line(at(x, 0), offset(at(x, 0), 0, -0.09), cyan, 2),
        text(String(x), offset(at(x, 0), 0, -0.27), 19, cyan, 0.40)
      );
    }

    for (let y = 1; y <= ymax; y++) {
      gridLines.push(
        line(at(xmin, y), at(xmax, y), grid, 1)
      );

      labels.push(
        line(at(xmin, y), offset(at(xmin, y), -0.09, 0), pink, 2),
        text(String(y), offset(at(xmin, y), -0.26, 0), 19, pink, 0.40)
      );
    }

    labels.push(
      text(
        String(xmin),
        offset(at(xmin, 0), xmin === 0 ? -0.24 : 0, -0.27),
        19,
        xmin === 0 ? muted : cyan,
        0.40
      )
    );

    const xAxis = arrow(
      at(xmin, 0),
      offset(at(xmax, 0), 0.18, 0),
      cyan
    );

    const yAxis = xmin === 0
      ? arrow(
          at(0, 0),
          offset(at(0, ymax), 0, 0.15),
          pink
        )
      : line(
          at(xmin, 0),
          at(xmin, ymax),
          grid,
          1.5
        );

    const names = [
      text(
        "Standard trays, x (trays)",
        offset(at((xmin + xmax) / 2, 0), 0, -0.68),
        25,
        cyan,
        width - 0.2
      ),
      text(
        "Rich trays, y (trays)",
        offset(at(xmin, ymax), 1.34, 0.39),
        24,
        pink,
        2.9
      )
    ];

    return {
      at,
      right: xmax,
      ymax,
      xmin,
      guides: group(...gridLines),
      axes: group(xAxis, yAxis, ...labels, ...names)
    };
  }

  function fill(g, vertices) {
    const region = new M.Polygon({
      vertices: vertices.map(([x, y]) => g.at(x, y)),
      color: teal,
      strokeWidth: 0
    });

    region.setFill(teal, 0.20);

    return region;
  }

  function diagonal(g, total, color = green, strokeWidth = 3.4) {
    const x0 = Math.max(g.xmin, total - g.ymax);
    const x1 = Math.min(g.right, total);

    return line(
      g.at(x0, total - x0),
      g.at(x1, total - x1),
      color,
      strokeWidth
    );
  }

  function stocks(g, x, y) {
    return [
      line(g.at(x, 0), g.at(x, g.ymax), cyan, 3.4),
      line(g.at(g.xmin, y), g.at(g.right, y), orange, 3.4)
    ];
  }

  function equations(g, x, y, total) {
    return [
      tag(
        `x = ${x}`,
        offset(g.at(x, g.ymax), 0.53, -0.18),
        cyan,
        0.95
      ),

      tag(
        `y = ${y}`,
        offset(g.at(g.right, y), -0.52, 0.30),
        orange,
        0.95
      ),

      tag(
        `x + y = ${total}`,
        offset(g.at(total - g.ymax, g.ymax), 0.94, -0.19),
        green,
        1.60
      )
    ];
  }

  function coordinate(g, x, y, dx = -0.70, dy = -0.36) {
    return tag(
      `(${x}, ${y})`,
      offset(g.at(x, y), dx, dy),
      teal,
      1.12,
      21
    );
  }

  // A separate teaching area: beside the graph in landscape,
  // beneath the graph in portrait.
  let note = null;

  function makeNote(value, color, detail = null, options = {}) {
    const x = P ? 0 : 4.37;
    const y = P ? -4.88 : 0.05;
    const width = P ? 6.10 : 4.22;
    const height = options.count
      ? 2.10
      : detail ? 1.55 : 1.18;

    const frame = new M.RoundedRectangle({
      width,
      height,
      cornerRadius: 0.17,
      color,
      strokeWidth: 2
    });

    frame.setFill(card, 0.97);
    frame.moveTo(point(x, y));

    if (options.count) {
      return group(
        frame,
        text(
          "LINES COUNTED",
          point(x, y + 0.69),
          19,
          muted,
          width - 0.45
        ),
        text(
          value,
          point(x, y + 0.05),
          76,
          color,
          width - 0.60
        ),
        text(
          detail,
          point(x, y - 0.69),
          26,
          ink,
          width - 0.45
        )
      );
    }

    const headline = text(
      value,
      point(x, y + (detail ? 0.27 : 0)),
      options.size || 33,
      color,
      width - 0.42
    );

    return detail
      ? group(
          frame,
          headline,
          text(
            detail,
            point(x, y - 0.31),
            23,
            ink,
            width - 0.48
          )
        )
      : group(frame, headline);
  }

  async function explain(value, color, detail = null, options = {}) {
    if (note) {
      await clear(note);
      note = null;
    }

    if (!value) return;

    note = makeNote(value, color, detail, options);
    await play(enter(note));
  }

  async function count(value, color, detail) {
    await explain(String(value), color, detail, { count: true });
  }

  // Original bakery graph.
  const bakery = chart();

  const clipped = [
    [0, 0],
    [4, 0],
    [2.5, 1.5],
    [1, 3],
    [0, 3]
  ];

  const original = [
    [0, 0],
    [4, 0],
    [4, 1],
    [2, 3],
    [0, 3]
  ];

  const lowered = [
    [0, 0],
    [4, 0],
    [4, 1],
    [2, 1],
    [0, 1]
  ];

  const region = fill(bakery, clipped);

  const extra = diagonal(bakery, 4, red, 3.5);

  const extraRule = tag(
    "x + y = 4",
    offset(bakery.at(2.1, 1.9), 0, -0.60),
    red,
    1.60
  );

  const [xStock, yStock] = stocks(bakery, 4, 3);
  const mixer = diagonal(bakery, 5);

  const [xRule, oldYRule, mixerRule] =
    equations(bakery, 4, 3, 5);

  const loweredYRule = equations(bakery, 4, 1, 5)[1];

  const corner = glow(bakery.at(4, 1));
  const cornerLabel = coordinate(bakery, 4, 1);

  // 0: Clear the four-tray rule and restore the normal region.
  await until(S(0));

  await play(
    enter(bakery.guides, 0.36),
    enter(region, 0.36),
    enter(bakery.axes, 0.36),
    enter(xStock, 0.36),
    enter(yStock, 0.36),
    enter(mixer, 0.36),
    enter(extra, 0.36),
    enter(xRule, 0.36),
    enter(oldYRule, 0.36),
    enter(mixerRule, 0.36),
    enter(extraRule, 0.36)
  );

  await play(
    leave(extra),
    leave(extraRule),
    morph(region, fill(bakery, original), 0.85)
  );

  await play(
    enter(corner),
    enter(cornerLabel)
  );

  // 1: Lower the orange line from three trays to one.
  // The corner remains stationary throughout the change.
  await until(S(1));

  await play(pulse(yStock, orange, 1.015));

  await play(
    morph(yStock, stocks(bakery, 4, 1)[1], 1.85),
    morph(region, fill(bakery, lowered), 1.85),
    leave(oldYRule, 0.45)
  );

  await play(enter(loweredYRule));

  // 2: Relate the new horizontal line to the dough supply.
  await until(S(2));

  await explain(
    "Rich dough",
    orange,
    "Enough for 1 rich tray"
  );

  await play(pulse(loweredYRule, orange));

  // 3: Translate the real-life limit into an inequality.
  await until(S(3));

  await explain(
    "y ≤ 1",
    orange,
    "At most one rich tray",
    { size: 46 }
  );

  await play(pulse(yStock, orange, 1.015));

  // 4: The feasible region shrinks, but (4, 1) stays fixed.
  await until(S(4));

  await explain(
    "(4, 1) stays put",
    teal,
    "A smaller feasible region"
  );

  await play(
    pulse(corner, teal, 1.22),
    pulse(cornerLabel, teal)
  );

  // Prepare a tighter view of the same graph.
  const detail = chart({
    xmin: 2,
    xmax: 5.2,
    ymax: 2.45
  });

  const [zoomX, zoomY] = stocks(detail, 4, 1);

  const [zoomXRule, zoomYRule, zoomMixerRule] =
    equations(detail, 4, 1, 5);

  const zoomCornerLabel = coordinate(detail, 4, 1);

  const zoomRegion = fill(detail, [
    [2, 0],
    [4, 0],
    [4, 1],
    [3, 1],
    [2, 1]
  ]);

  // 5: Focus attention on the intersection before counting.
  await until(S(5));

  await clear(
    xRule,
    loweredYRule,
    mixerRule,
    bakery.axes,
    bakery.guides,
    cornerLabel
  );

  await play(
    enter(detail.guides),
    enter(detail.axes),
    morph(region, zoomRegion, 1.30),
    morph(xStock, zoomX, 1.30),
    morph(yStock, zoomY, 1.30),
    morph(mixer, diagonal(detail, 5), 1.30),
    morph(corner, glow(detail.at(4, 1)), 1.30)
  );

  await play(
    enter(zoomCornerLabel),
    enter(zoomXRule),
    enter(zoomYRule),
    enter(zoomMixerRule)
  );

  await explain(
    "How many lines?",
    teal,
    "Look at the corner"
  );

  // 6: First constraint, standard dough.
  await until(S(6));

  await count(1, cyan, "x = 4");

  await play(
    pulse(xStock, cyan, 1.015),
    pulse(zoomXRule, cyan)
  );

  // 7: Second constraint, rich dough.
  await until(S(7));

  await count(2, orange, "y = 1");

  await play(
    pulse(yStock, orange, 1.015),
    pulse(zoomYRule, orange)
  );

  // 8: Third constraint, the mixer.
  await until(S(8));

  await count(3, green, "4 + 1 = 5");

  await play(
    pulse(mixer, green, 1.015),
    pulse(zoomMixerRule, green)
  );

  // 9: All three constraint boundaries meet at one point.
  await until(S(9));

  await explain(
    "3 lines meet",
    teal,
    "At one corner",
    { size: 43 }
  );

  await play(pulse(corner, teal, 1.25));

  // 10: Two independent lines already locate this corner.
  // Temporarily hide the mixer boundary without changing the region.
  await until(S(10));

  await play(
    leave(mixer),
    leave(zoomMixerRule)
  );

  await explain(
    "2 lines are enough",
    teal,
    "One intersection"
  );

  await play(
    pulse(xStock, cyan, 1.012),
    pulse(yStock, orange, 1.012)
  );

  await play(pulse(corner, teal, 1.20));

  // 11: Restore the third line at exactly the same point.
  await until(S(11));

  await play(
    enter(mixer, 0.75),
    enter(zoomMixerRule, 0.55)
  );

  await explain(
    "One extra line",
    green,
    "The corner does not move"
  );

  await play(pulse(mixer, green, 1.015));

  // 12: Introduce the new mathematical term.
  await until(S(12));

  await explain(
    "DEGENERATE CORNER",
    teal,
    null,
    { size: 38 }
  );

  await play(pulse(corner, teal, 1.28));

  // 13: Reinforce the definition without adding new graphics.
  await until(S(13));

  await explain(
    "DEGENERATE CORNER",
    teal,
    "More lines than needed"
  );

  await play(pulse(zoomXRule, cyan));
  await play(pulse(zoomYRule, orange));
  await play(pulse(zoomMixerRule, green));

  // 14: Interpret the coordinates as a real production plan.
  await until(S(14));

  await explain(
    "A feasible plan",
    teal,
    "4 standard + 1 rich tray"
  );

  await play(pulse(zoomCornerLabel, teal));

  // 15: Degeneracy does not mean that the plan is bad.
  await until(S(15));

  await explain(
    "Still a valid plan",
    teal,
    "It can be the best plan"
  );

  await play(pulse(corner, teal, 1.18));

  // A small preview of a corner-to-corner movement.
  const previousCorner = glow(
    detail.at(4, 0),
    teal,
    0.075
  );

  const walkArrow = arrow(
    offset(detail.at(4, 0), -0.22, 0.16),
    offset(detail.at(4, 1), -0.22, -0.15),
    amber
  );

  // 16: Preview methods that move between corners.
  await until(S(16));

  await explain(
    "Corner to corner",
    amber,
    "Important for later methods"
  );

  await play(enter(previousCorner));
  await play(draw(walkArrow, 0.95));
  await play(pulse(corner, teal, 1.18));

  // 17: Clear the preview before distinguishing two concepts.
  await until(S(17));

  await clear(previousCorner, walkArrow);

  await explain(
    "Do not confuse them",
    amber
  );

  // 18: Degeneracy concerns constraint lines.
  await until(S(18));

  await explain(
    "LINES",
    teal,
    null,
    { size: 58 }
  );

  await play(
    pulse(xStock, cyan, 1.012),
    pulse(yStock, orange, 1.012),
    pulse(mixer, green, 1.012)
  );

  await play(pulse(corner, teal, 1.18));

  // 19: Multiple optimal solutions concern equal best profit.
  // Do not draw a best edge on the lowered feasible region:
  // the present example illustrates degeneracy, not a profit tie.
  await until(S(19));

  await explain(
    "PROFIT",
    amber,
    null,
    { size: 58 }
  );

  await play(pulse(note, amber, 1.025));

  // 20: Repeat the distinction one word at a time.
  await until(S(20));

  await explain(
    "LINES",
    teal,
    null,
    { size: 58 }
  );

  await play(pulse(corner, teal, 1.16));

  await explain(
    "PROFIT",
    amber,
    null,
    { size: 58 }
  );

  // 21: Final definition for a two-dimensional graph.
  await until(S(21));

  await explain(
    "DEGENERATE CORNER",
    teal,
    "3 or more lines at one corner"
  );

  await play(
    pulse(zoomXRule, cyan),
    pulse(zoomYRule, orange),
    pulse(zoomMixerRule, green)
  );

  await play(pulse(corner, teal, 1.25));

  // 22: Lead into the next special case.
  // Keep the present region intact until the next scene.
  await until(S(22));

  await explain(
    "Next: a line segment",
    teal,
    "When a region becomes a line"
  );

  await until(Math.max(S(22), E(22) - 0.55));

  await clear(
    detail.guides,
    region,
    detail.axes,
    xStock,
    yStock,
    mixer,
    zoomXRule,
    zoomYRule,
    zoomMixerRule,
    corner,
    zoomCornerLabel,
    note
  );
}
