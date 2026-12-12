// STEP 06
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const { cyan, pink, violet, amber, ink, card } = C;

  const orange = "#f6a354";
  const teal = "#54e4c1";
  const grid = "#3b4a70";
  const muted = "#aeb9d4";
  const red = "#f08080";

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

  const pulse = (m, color, runTime = 0.85) =>
    new M.Indicate(m, {
      color,
      scaleFactor: 1.045,
      runTime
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
    return new M.Line({
      start,
      end,
      color,
      strokeWidth
    });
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

  function glow(at, color = teal, radius = 0.09) {
    function dot(r, opacity, tint) {
      const disc = new M.Dot({
        point: at,
        radius: r,
        color: tint
      });
      disc.setStrokeWidth(0);
      disc.setFill(tint, opacity);
      return disc;
    }

    return group(
      dot(radius * 2.5, 0.15, color),
      dot(radius * 1.65, 0.26, color),
      dot(radius, 1, color)
    );
  }

  function chart() {
    const right = 5.2;
    const ymax = 4;

    const left = P ? -3.14 : -FW / 2 + 1.12;
    const bottom = P ? -2.55 : -1.92;
    const width = P ? 6.05 : 7.62;
    const height = P ? 6.18 : 3.68;

    const at = (x, y) =>
      point(
        left + width * x / right,
        bottom + height * y / ymax
      );

    const gridLines = [];
    const labels = [];

    for (let x = 1; x <= right; x++) {
      gridLines.push(
        line(at(x, 0), at(x, ymax), grid, 1)
      );

      labels.push(
        line(
          at(x, 0),
          offset(at(x, 0), 0, -0.09),
          cyan,
          2
        )
      );

      labels.push(
        text(
          String(x),
          offset(at(x, 0), 0, -0.27),
          19,
          cyan,
          0.40
        )
      );
    }

    for (let y = 1; y <= ymax; y++) {
      gridLines.push(
        line(at(0, y), at(right, y), grid, 1)
      );

      labels.push(
        line(
          at(0, y),
          offset(at(0, y), -0.09, 0),
          pink,
          2
        )
      );

      labels.push(
        text(
          String(y),
          offset(at(0, y), -0.26, 0),
          19,
          pink,
          0.40
        )
      );
    }

    labels.push(
      text(
        "0",
        offset(at(0, 0), -0.24, -0.27),
        19,
        muted,
        0.40
      )
    );

    const xAxis = arrow(
      at(0, 0),
      offset(at(right, 0), 0.18, 0),
      cyan
    );

    const yAxis = arrow(
      at(0, 0),
      offset(at(0, ymax), 0, 0.15),
      pink
    );

    const xName = text(
      "Standard trays, x (trays)",
      offset(at(right / 2, 0), 0, -0.68),
      25,
      cyan,
      width - 0.2
    );

    const yName = text(
      "Rich trays, y (trays)",
      offset(at(0, ymax), 1.34, P ? 0.46 : 0.40),
      24,
      pink,
      2.9
    );

    return {
      at,
      right,
      ymax,
      guides: group(...gridLines),
      axes: group(xAxis, yAxis, ...labels, xName, yName)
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

  function diagonal(g, total, color = violet, width = 3) {
    const x0 = Math.max(0, total - g.ymax);
    const x1 = Math.min(g.right, total);

    return line(
      g.at(x0, total - x0),
      g.at(x1, total - x1),
      color,
      width
    );
  }

  function stocks(g, x, y) {
    return [
      line(g.at(x, 0), g.at(x, g.ymax), cyan),
      line(g.at(0, y), g.at(g.right, y), orange)
    ];
  }

  function equations(g, x, y, total) {
    return [
      tag(
        `x = ${x}`,
        offset(g.at(x, g.ymax), -0.52, -0.16),
        cyan,
        0.95
      ),

      tag(
        `y = ${y}`,
        offset(g.at(g.right, y), -0.53, 0.27),
        orange,
        0.95
      ),

      tag(
        `x + y = ${total}`,
        offset(
          g.at(total - g.ymax, g.ymax),
          1.36,
          -0.11
        ),
        violet,
        1.62
      )
    ];
  }

  function coordinate(g, x, y, dx, dy, color = teal) {
    return tag(
      `(${x}, ${y})`,
      offset(g.at(x, y), dx, dy),
      color,
      1.06,
      19
    );
  }

  // A single explanation card occupies the free stage area.
  // Each new card replaces the previous one.

  let note = null;

  const noteX = P ? 0 : 4.37;
  const noteY = P ? -4.48 : -0.02;
  const noteWidth = P ? 6.1 : 4.22;

  function makeNote(value, color, detail) {
    const height = detail ? 1.47 : 0.90;

    const frame = new M.RoundedRectangle({
      width: noteWidth,
      height,
      cornerRadius: 0.17,
      color,
      strokeWidth: 2
    });

    frame.setFill(card, 0.97);
    frame.moveTo(point(noteX, noteY));

    const headline = text(
      value,
      point(noteX, noteY + (detail ? 0.26 : 0)),
      33,
      color,
      noteWidth - 0.45
    );

    if (!detail) {
      return group(frame, headline);
    }

    const subtitle = text(
      detail,
      point(noteX, noteY - 0.30),
      23,
      ink,
      noteWidth - 0.54
    );

    return group(frame, headline, subtitle);
  }

  async function explain(value, color, detail) {
    if (note) {
      await play(leave(note, 0.25));
      note = null;
    }

    if (!value) return;

    note = makeNote(value, color, detail);
    await play(enter(note, 0.42));
  }

  function makeOrderSlip() {
    const width = noteWidth - 0.35;
    const height = 1.82;

    const paper = new M.RoundedRectangle({
      width,
      height,
      cornerRadius: 0.12,
      color: amber,
      strokeWidth: 2.2
    });

    paper.setFill(card, 0.98);
    paper.moveTo(point(noteX, noteY));

    const heading = text(
      "CUSTOMER ORDER",
      point(noteX, noteY + 0.60),
      19,
      muted,
      width - 0.40
    );

    const divider = line(
      point(noteX - width / 2 + 0.25, noteY + 0.33),
      point(noteX + width / 2 - 0.25, noteY + 0.33),
      amber,
      1.4
    );

    const quantity = text(
      "Exactly 5 trays",
      point(noteX, noteY - 0.04),
      35,
      amber,
      width - 0.40
    );

    const detail = text(
      "Standard + rich",
      point(noteX, noteY - 0.53),
      22,
      ink,
      width - 0.45
    );

    return group(paper, heading, divider, quantity, detail);
  }

  // Bakery graph and restored original feasible region.

  const bakery = chart();

  const initialRegion = fill(bakery, [
    [0, 0],
    [4, 0],
    [4, 1],
    [2, 1],
    [0, 1]
  ]);

  const normalRegion = fill(bakery, [
    [0, 0],
    [4, 0],
    [4, 1],
    [2, 3],
    [0, 3]
  ]);

  const [xStock, yStock] = stocks(bakery, 4, 1);
  const restoredYStock = stocks(bakery, 4, 3)[1];

  const [xRule, yRule, orderRule] =
    equations(bakery, 4, 3, 5);

  const oldYRule = equations(bakery, 4, 1, 5)[1];

  const mixer = diagonal(bakery, 5, violet, 3);

  const mixerRule = tag(
    "x + y ≤ 5",
    orderRule.getCenter(),
    violet,
    1.65
  );

  // Soft halo behind the actual feasible segment.

  const segmentHalo = line(
    bakery.at(2, 3),
    bakery.at(4, 1),
    teal,
    13
  );

  segmentHalo.setStrokeWidth(13);

  const allowed = line(
    bakery.at(2, 3),
    bakery.at(4, 1),
    teal,
    7
  );

  // Endpoints and the middle feasible plan.

  const a = glow(bakery.at(2, 3), teal, 0.095);
  const b = glow(bakery.at(4, 1), teal, 0.095);

  const aLabel = coordinate(
    bakery, 2, 3, -0.68, -0.32
  );

  const bLabel = coordinate(
    bakery, 4, 1, 0.68, 0.30
  );

  const middle = glow(
    bakery.at(3, 2),
    ink,
    0.075
  );

  const middleLabel = coordinate(
    bakery, 3, 2, -0.68, -0.32, ink
  );

  // A moving marker demonstrates fractional plans.
  // Its positions always satisfy x + y = 5.

  const markerAt = t =>
    glow(
      bakery.at(2 + 2 * t, 3 - 2 * t),
      amber,
      0.073
    );

  const fractionalMarker = markerAt(0.18);

  // 0: Restore the orange rich dough limit.

  await until(S(0));

  await play(
    enter(bakery.guides, 0.42),
    enter(initialRegion, 0.42),
    enter(bakery.axes, 0.42),
    enter(xStock),
    enter(yStock),
    enter(mixer),
    enter(xRule),
    enter(oldYRule),
    enter(mixerRule)
  );

  await play(
    leave(oldYRule, 0.30),
    morph(yStock, restoredYStock, 1.15),
    morph(initialRegion, normalRegion, 1.15)
  );

  await play(enter(yRule));

  await explain(
    "Normal limits",
    teal,
    "Standard dough, rich dough, mixer"
  );

  // 1: Present the customer's exact order as a physical slip.

  await until(S(1));

  await clear(note);
  note = makeOrderSlip();

  await play(enter(note, 0.60));

  // 2: Recall the original mixer inequality.

  await until(S(2));

  await explain(
    "0 to 5 trays",
    violet,
    "Original mixer allowance"
  );

  await play(
    pulse(mixerRule, violet),
    pulse(initialRegion, teal)
  );

  // 3: Replace the inequality with an equality.

  await until(S(3));

  await play(
    morph(mixerRule, orderRule, 0.85)
  );

  await explain(
    "x + y = 5",
    amber,
    "Exactly five trays"
  );

  await play(pulse(mixerRule, amber));

  // 4: Explain why only exact totals are allowed.

  await until(S(4));

  await explain(
    "Exactly 5",
    amber,
    "No more and no less"
  );

  await play(pulse(mixerRule, violet));

  // 5: Remove the two-dimensional feasible area.
  // Keep its five-tray boundary.

  await until(S(5));

  await play(
    leave(initialRegion, 1.25),
    draw(allowed, 1.25)
  );

  await explain(
    "x + y = 5",
    teal,
    "Only plans on the five-tray line"
  );

  // 6: Name the remaining feasible line segment.

  await until(S(6));

  await explain(
    "LINE SEGMENT",
    teal,
    "The remaining feasible region"
  );

  await play(pulse(allowed, teal, 1.10));

  // 7: A segment has two endpoints.

  await until(S(7));

  await play(
    enter(a),
    enter(b)
  );

  await explain(
    "Two ends",
    teal,
    "One straight piece of line"
  );

  await play(
    pulse(a, teal),
    pulse(b, teal)
  );

  // 8: Find the first endpoint using the rich dough limit.

  await until(S(8));

  await explain(
    "y = 3",
    pink,
    "Use all the rich dough"
  );

  await play(
    pulse(yStock, orange),
    pulse(yRule, orange),
    pulse(a, teal)
  );

  // 9: Calculate and reveal the first endpoint.

  await until(S(9));

  await explain(
    "5 − 3 = 2",
    cyan,
    "2 standard, 3 rich"
  );

  await play(
    enter(aLabel),
    pulse(a, teal)
  );

  // 10: Find the other endpoint using the standard dough limit.

  await until(S(10));

  await explain(
    "x = 4",
    cyan,
    "Use all the standard dough"
  );

  await play(
    pulse(xStock, cyan),
    pulse(xRule, cyan),
    pulse(b, teal)
  );

  // 11: Calculate and reveal the second endpoint.

  await until(S(11));

  await explain(
    "5 − 4 = 1",
    pink,
    "4 standard, 1 rich"
  );

  await play(
    enter(bLabel),
    pulse(b, teal)
  );

  // 12: Introduce a feasible plan between the endpoints.

  await until(S(12));

  await play(enter(middle, 0.55));

  await explain(
    "A middle plan",
    ink,
    "3 standard, 2 rich"
  );

  await play(pulse(middle, ink));

  // 13: Check its total and reveal its coordinate.

  await until(S(13));

  await explain(
    "3 + 2 = 5",
    teal,
    "The middle plan also fits"
  );

  await play(
    enter(middleLabel),
    pulse(middle, teal)
  );

  // 14: Raise the common misconception.
  // Keep the answer visible in the graph itself.

  await until(S(14));

  await explain(
    "No shaded area...",
    amber,
    "Does that mean no solution?"
  );

  // 15: Correct the misconception.

  await until(S(15));

  await explain(
    "Still feasible",
    teal,
    "Every point on the bright segment"
  );

  await play(
    pulse(allowed, teal, 1.15),
    pulse(a, teal),
    pulse(b, teal),
    pulse(middle, teal)
  );

  // 16: Demonstrate infinitely many fractional plans.
  // The marker glides continuously along the segment.

  await until(S(16));

  await explain(
    "Infinitely many plans",
    teal,
    "Fractions are allowed"
  );

  await play(enter(fractionalMarker, 0.28));

  await play(
    morph(fractionalMarker, markerAt(0.88), 2.10)
  );

  await play(
    morph(fractionalMarker, markerAt(0.32), 1.65)
  );

  // 17: Recall the earlier infeasible case.
  // Do not remove or alter the current feasible segment.

  await until(S(17));

  await clear(fractionalMarker);

  await explain(
    "INFEASIBLE",
    red,
    "Earlier case: no feasible plan"
  );

  // 18: Contrast an empty region with a thin region.

  await until(S(18));

  await explain(
    "Thin, but not empty",
    teal,
    "A whole segment of feasible plans"
  );

  await play(pulse(allowed, teal, 1.10));

  // 19: Recap the equality and its geometric result.

  await until(S(19));

  await explain(
    "x + y = 5",
    teal,
    "Feasible region: a line segment"
  );

  await play(
    pulse(mixerRule, violet),
    pulse(allowed, teal, 1.10)
  );

  // 20: Prepare the student for the single-point case.
  // The actual shortening belongs to the next step.

  await until(S(20));

  await explain(
    "Next: a shorter segment",
    amber,
    "How small can the region become?"
  );

  await play(
    pulse(a, teal),
    pulse(b, teal)
  );

  // Fade out all remaining stage objects.

  await until(Math.max(S(20), E(20) - 0.42));

  await clear(
    bakery.guides,
    bakery.axes,
    xStock,
    yStock,
    mixer,
    xRule,
    yRule,
    mixerRule,
    allowed,
    a,
    b,
    aLabel,
    bLabel,
    middle,
    middleLabel,
    note
  );
}
