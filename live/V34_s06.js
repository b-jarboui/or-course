// STEP 06
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Responsive network and Gantt chart.
  // Browser playback has not been verified in the local lesson engine.

  const BLUE = "#38BDF8";
  const ORANGE = "#FB923C";
  const GOLD = "#FACC15";
  const GREEN = "#4ADE80";
  const RED = "#FB7185";
  const WHITE = "#F1F5F9";
  const MUTED = "#94A3B8";
  const GRID = "#334155";
  const NEUTRAL = "#64748B";

  const active = new Set();

  function text(str, x, y, size = 30, color = WHITE) {
    const t = new M.Text({
      text: str,
      fontSize: size,
      color
    });
    t.moveTo([x, y, 0]);
    return t;
  }

  function rect(x, y, w, h, color, opacity = 0.12, stroke = 2) {
    const r = new M.Rectangle({
      width: w,
      height: h,
      color,
      strokeWidth: stroke
    });
    r.setFill(color, opacity);
    r.moveTo([x, y, 0]);
    return r;
  }

  function line(x1, y1, x2, y2, color = GRID, width = 2) {
    return new M.Line({
      start: [x1, y1, 0],
      end: [x2, y2, 0],
      color,
      strokeWidth: width
    });
  }

  function arrow(x1, y1, x2, y2, color) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const h = 0.18;

    return [
      line(x1, y1, x2, y2, color, 3),
      line(
        x2, y2,
        x2 - h * Math.cos(a - 0.48),
        y2 - h * Math.sin(a - 0.48),
        color, 3
      ),
      line(
        x2, y2,
        x2 - h * Math.cos(a + 0.48),
        y2 - h * Math.sin(a + 0.48),
        color, 3
      )
    ];
  }

  function appear(...objects) {
    return objects.flat().map(o => {
      active.add(o);
      return new M.FadeIn(o);
    });
  }

  function disappear(...objects) {
    return objects.flat()
      .filter(o => active.has(o))
      .map(o => {
        active.delete(o);
        return new M.FadeOut(o);
      });
  }

  function pulse(o, color = GOLD) {
    return new M.Indicate(o, {
      color,
      scaleFactor: 1.035
    });
  }

  // ------------------------------------------------------------
  // Responsive stage geometry
  // ------------------------------------------------------------

  const topY = P ? 4.85 : 2.70;
  const statusY = P ? -4.80 : -2.75;
  const secondaryY = P ? -5.45 : -3.13;

  let statusObjects = [];

  function status(lines, color = WHITE, size = 32) {
    const strings = Array.isArray(lines) ? lines : [lines];

    const next = strings.map((s, i) =>
      text(
        s,
        0,
        i === 0 ? statusY : secondaryY,
        i === 0 ? size : Math.min(size - 5, 25),
        color
      )
    );

    const animations = [
      ...disappear(statusObjects),
      ...appear(next)
    ];

    statusObjects = next;
    return animations;
  }

  let heading = null;

  function title(str, color = WHITE) {
    const next = text(str, 0, topY, P ? 33 : 36, color);

    const animations = [
      ...(heading ? disappear(heading) : []),
      ...appear(next)
    ];

    heading = next;
    return animations;
  }

  // ------------------------------------------------------------
  // Opening workshop network
  // ------------------------------------------------------------

  const nw = P ? 2.65 : 2.95;
  const nh = P ? 1.42 : 1.45;

  const lp = P ? [0, 3.05] : [-4.70, 0.25];
  const wp = P ? [-1.78, 0.05] : [0, 1.35];
  const bp = P ? [1.78, 0.05] : [0, -1.15];
  const ip = P ? [0, -3.00] : [4.70, 0.25];

  function node(pos, name, duration, color) {
    const [x, y] = pos;

    const box = rect(x, y, nw, nh, color, 0.14, 3);
    const label = text(name, x, y + 0.24, P ? 27 : 31, color);
    const value = text(duration, x, y - 0.27, P ? 25 : 28);

    return { box, label, value, all: [box, label, value] };
  }

  function connect(a, b, color) {
    if (P) {
      return arrow(
        a[0], a[1] - nh / 2,
        b[0], b[1] + nh / 2,
        color
      );
    }

    return arrow(
      a[0] + nw / 2, a[1],
      b[0] - nw / 2, b[1],
      color
    );
  }

  const layoutNode = node(lp, "Layout", "2 days", NEUTRAL);
  const wiringNode = node(wp, "Wiring", "Mean: 4 days", BLUE);
  const benchesNode = node(bp, "Benches", "3 days", ORANGE);
  const inspectionNode = node(ip, "Inspection", "1 day", NEUTRAL);

  const wiringLinks = [
    ...connect(lp, wp, BLUE),
    ...connect(wp, ip, BLUE)
  ];

  const benchesLinks = [
    ...connect(lp, bp, ORANGE),
    ...connect(bp, ip, ORANGE)
  ];

  // 0: Our calculation used the wiring path...
  await until(S(0));
  await play(
    ...title("The workshop network"),
    ...appear(
      wiringLinks,
      layoutNode.all,
      wiringNode.all,
      inspectionNode.all
    ),
    ...status("Selected wiring path: 7 days", BLUE)
  );

  // 1: The actual wiring time can change.
  await until(S(1));
  await play(
    pulse(wiringNode.box, BLUE),
    pulse(wiringNode.value, BLUE),
    ...status("Wiring time is uncertain", BLUE)
  );

  // 2: Does wiring always finish last?
  await until(S(2));
  await play(
    ...appear(benchesLinks, benchesNode.all),
    ...status("Which activity finishes last?", GOLD)
  );

  // 3: Look at the workshop network again.
  await until(S(3));
  await play(
    pulse(wiringNode.box, BLUE),
    pulse(benchesNode.box, ORANGE),
    ...status("Inspection must wait for both")
  );

  // ------------------------------------------------------------
  // Main visual: large responsive Gantt chart
  // ------------------------------------------------------------

  const x0 = P ? -1.75 : -3.80;
  const x8 = P ? 3.45 : 5.95;
  const unit = (x8 - x0) / 8;

  const X = day => x0 + day * unit;

  const ys = P
    ? [3.05, 1.20, -0.65, -2.50]
    : [1.63, 0.63, -0.37, -1.37];

  const rowH = P ? 0.83 : 0.57;
  const labelX = P ? -2.85 : -5.42;
  const gridTop = ys[0] + rowH / 2 + 0.20;
  const axisY = P ? -3.47 : -1.96;
  const labelSize = P ? 23 : 28;
  const numberSize = P ? 23 : 27;

  const rowNames = [
    "Layout",
    "Wiring",
    "Benches",
    "Inspection"
  ];

  const rowColors = [
    MUTED,
    BLUE,
    ORANGE,
    MUTED
  ];

  const rowLabels = rowNames.map((s, i) =>
    text(s, labelX, ys[i], labelSize, rowColors[i])
  );

  const tracks = ys.map(y =>
    rect(
      (x0 + x8) / 2,
      y,
      x8 - x0,
      rowH,
      GRID,
      0.08,
      1
    )
  );

  const gridLines = [];
  const ticks = [];
  const dayLabels = [];

  for (let d = 0; d <= 8; d++) {
    gridLines.push(
      line(X(d), gridTop, X(d), axisY, GRID, 1)
    );

    ticks.push(
      line(X(d), axisY, X(d), axisY - 0.10, MUTED, 2)
    );

    dayLabels.push(
      text(
        String(d),
        X(d),
        axisY - (P ? 0.33 : 0.28),
        numberSize,
        WHITE
      )
    );
  }

  const axis = line(x0, axisY, x8, axisY, MUTED, 2);

  const chartObjects = [
    ...gridLines,
    ...tracks,
    ...rowLabels,
    axis,
    ...ticks,
    ...dayLabels
  ];

  function bar(row, start, end, color, fill = 0.75) {
    const left = X(start);
    const right = X(end);

    return rect(
      (left + right) / 2,
      ys[row],
      right - left - 0.035,
      rowH,
      color,
      fill,
      2
    );
  }

  function barValue(row, start, end, value, color = WHITE) {
    return text(
      String(value),
      (X(start) + X(end)) / 2,
      ys[row],
      P ? 24 : 29,
      color
    );
  }

  function endpoint(row, day, color) {
    const x = X(day);
    const y = ys[row];

    return line(
      x,
      y - rowH / 2 - 0.09,
      x,
      y + rowH / 2 + 0.09,
      color,
      5
    );
  }

  function verticalMarker(day, color, dashed = false) {
    if (!dashed) {
      return [
        line(X(day), gridTop, X(day), axisY, color, 3)
      ];
    }

    const pieces = [];
    const dash = P ? 0.20 : 0.13;
    const gap = P ? 0.13 : 0.10;

    for (let y = axisY; y < gridTop; y += dash + gap) {
      pieces.push(
        line(
          X(day), y,
          X(day), Math.min(y + dash, gridTop),
          color, 3
        )
      );
    }

    return pieces;
  }

  function controlOutline(row, start, end, color) {
    return rect(
      (X(start) + X(end)) / 2,
      ys[row],
      X(end) - X(start) + 0.14,
      rowH + 0.19,
      color,
      0,
      4
    );
  }

  const layoutBar = bar(0, 0, 2, NEUTRAL);
  const layoutValue = barValue(0, 0, 2, 2);

  const wiringBar = bar(1, 2, 6, BLUE);
  const wiringValue = barValue(1, 2, 6, 4);

  const benchesBar = bar(2, 2, 5, ORANGE);
  const benchesValue = barValue(2, 2, 5, 3);

  const inspectionBar = bar(3, 6, 7, GREEN);
  const inspectionValue = barValue(3, 6, 7, 1);

  let wiringEnd = endpoint(1, 6, BLUE);
  const benchesEnd = endpoint(2, 5, ORANGE);

  let inspectionStart = [];
  let finishMarker = [];
  let controlObjects = [];

  // 4: Suppose wiring takes four days.
  await until(S(4));

  const previous = [...active];

  heading = null;
  statusObjects = [];

  await play(
    ...disappear(previous),
    ...title("Project time (days)"),
    ...appear(chartObjects),
    ...appear(wiringBar, wiringValue),
    ...status("Wiring duration: 4 days", BLUE)
  );

  // 5: Layout takes two days.
  await until(S(5));
  await play(
    ...appear(layoutBar, layoutValue),
    pulse(dayLabels[2]),
    ...status("Wiring starts at day 2")
  );

  // 6: Two plus four equals six.
  await until(S(6));
  await play(
    pulse(wiringValue, BLUE),
    ...status("2 + 4 = 6", BLUE, 43)
  );

  // 7: Wiring finishes at day six.
  await until(S(7));
  await play(
    ...appear(wiringEnd),
    pulse(dayLabels[6], BLUE),
    ...status("Wiring finishes at day 6", BLUE)
  );

  // 8: Benches also start at day two.
  await until(S(8));
  await play(
    ...appear(benchesBar, benchesValue),
    pulse(dayLabels[2], ORANGE),
    ...status("Benches also start at day 2", ORANGE)
  );

  // 9: Two plus three equals five.
  await until(S(9));
  await play(
    pulse(benchesValue, ORANGE),
    ...status("2 + 3 = 5", ORANGE, 43)
  );

  // 10: Benches finish at day five.
  await until(S(10));
  await play(
    ...appear(benchesEnd),
    pulse(dayLabels[5], ORANGE),
    ...status("Benches finish at day 5", ORANGE)
  );

  // 11: Both activities must finish before inspection.
  await until(S(11));
  await play(
    pulse(wiringEnd, BLUE),
    pulse(benchesEnd, ORANGE),
    pulse(rowLabels[3]),
    ...status("Wait for both activities", GOLD)
  );

  // 12: Inspection begins at day six.
  await until(S(12));
  inspectionStart = verticalMarker(6, GOLD, true);

  await play(
    ...appear(inspectionStart),
    pulse(dayLabels[6]),
    ...status("Inspection starts at day 6", GOLD)
  );

  // 13: Six plus one equals seven.
  await until(S(13));
  await play(
    ...appear(inspectionBar, inspectionValue),
    ...status("6 + 1 = 7", GREEN, 43)
  );

  // 14: The project finishes at day seven.
  await until(S(14));
  finishMarker = verticalMarker(7, GREEN);

  await play(
    ...appear(finishMarker),
    pulse(dayLabels[7], GREEN),
    ...status("Project finishes at day 7", GREEN, 36)
  );

  // 15: Wiring controls the completion time.
  await until(S(15));

  controlObjects = [
    controlOutline(0, 0, 2, BLUE),
    controlOutline(1, 2, 6, BLUE),
    controlOutline(3, 6, 7, BLUE)
  ];

  await play(
    ...disappear(inspectionStart),
    ...appear(controlObjects),
    ...status("Controlling path: Wiring", BLUE, 36)
  );

  inspectionStart = [];

  // ------------------------------------------------------------
  // Second scenario: faster wiring
  // ------------------------------------------------------------

  // 16: The electrician finishes earlier.
  await until(S(16));
  await play(
    ...disappear(controlObjects, finishMarker, inspectionValue),
    new M.Transform(
      inspectionBar,
      bar(3, 6, 7, NEUTRAL, 0.06)
    ),
    pulse(wiringBar, BLUE),
    ...title("Project time (days)"),
    ...status("Now wiring becomes faster", BLUE)
  );

  controlObjects = [];
  finishMarker = [];

  // 17: Wiring takes only two days.
  await until(S(17));
  await play(
    new M.Transform(wiringBar, bar(1, 2, 4, BLUE)),
    new M.Transform(wiringValue, barValue(1, 2, 4, 2)),
    new M.Transform(wiringEnd, endpoint(1, 4, BLUE)),
    ...status("New wiring duration: 2 days", BLUE)
  );

  // 18: Two days plus two days equals four.
  await until(S(18));
  await play(
    pulse(layoutValue, BLUE),
    pulse(wiringValue, BLUE),
    ...status("2 + 2 = 4", BLUE, 43)
  );

  // 19: Wiring finishes at day four.
  await until(S(19));
  await play(
    pulse(wiringEnd, BLUE),
    pulse(dayLabels[4], BLUE),
    ...status("Wiring finishes at day 4", BLUE)
  );

  // 20: Look at the orange benches activity.
  await until(S(20));
  await play(
    pulse(benchesBar, ORANGE),
    pulse(rowLabels[2], ORANGE),
    ...status("Benches have not changed", ORANGE)
  );

  // 21: Benches still finish at day five.
  await until(S(21));
  await play(
    pulse(benchesEnd, ORANGE),
    pulse(dayLabels[5], ORANGE),
    ...status("Benches still finish at day 5", ORANGE)
  );

  // 22: Can inspection begin at day four?
  await until(S(22));

  const candidateStart = verticalMarker(4, GOLD, true);

  await play(
    ...appear(candidateStart),
    pulse(dayLabels[4]),
    ...status("Inspection at day 4?", GOLD, 36)
  );

  // 23: No, the benches are not ready.
  await until(S(23));

  const remainingBenches = controlOutline(2, 4, 5, ORANGE);

  await play(
    ...appear(remainingBenches),
    pulse(benchesEnd, ORANGE),
    ...status("No. Benches are still unfinished.", RED, P ? 27 : 32)
  );

  // 24: Inspection must wait until day five.
  await until(S(24));

  inspectionStart = verticalMarker(5, GOLD, true);

  await play(
    ...disappear(candidateStart, remainingBenches),
    ...appear(inspectionStart),
    new M.Transform(
      inspectionBar,
      bar(3, 5, 6, GREEN)
    ),
    pulse(dayLabels[5]),
    ...status("Inspection starts at day 5", GOLD)
  );

  // 25: Five plus one equals six.
  await until(S(25));

  const inspectionValueNew = barValue(3, 5, 6, 1);

  await play(
    ...appear(inspectionValueNew),
    ...status("5 + 1 = 6", GREEN, 43)
  );

  // 26: The project finishes at day six.
  await until(S(26));

  finishMarker = verticalMarker(6, GREEN);

  await play(
    ...appear(finishMarker),
    pulse(dayLabels[6], GREEN),
    ...status("Project finishes at day 6", GREEN, 36)
  );

  // 27: Which path now controls the project?
  await until(S(27));
  await play(
    pulse(wiringBar, BLUE),
    pulse(benchesBar, ORANGE),
    ...status("Which path controls the project?", GOLD, P ? 28 : 34)
  );

  // 28: The benches path controls it.
  await until(S(28));

  controlObjects = [
    controlOutline(0, 0, 2, ORANGE),
    controlOutline(2, 2, 5, ORANGE),
    controlOutline(3, 5, 6, ORANGE)
  ];

  await play(
    ...disappear(inspectionStart),
    ...appear(controlObjects),
    ...status("Controlling path: Benches", ORANGE, 36)
  );

  inspectionStart = [];

  // 29: Define the critical path.
  await until(S(29));
  await play(
    pulse(controlObjects[1], ORANGE),
    ...status(
      ["CRITICAL PATH", "The path controlling completion time"],
      ORANGE,
      39
    )
  );

  // 30: The critical path changes.
  await until(S(30));
  await play(
    pulse(wiringBar, BLUE),
    pulse(controlObjects[1], ORANGE),
    ...status("Wiring → Benches", ORANGE, 40)
  );

  // ------------------------------------------------------------
  // Why a fixed-path calculation can be misleading
  // ------------------------------------------------------------

  // 31: This is the important warning.
  await until(S(31));
  await play(
    ...disappear(controlObjects),
    pulse(benchesEnd, ORANGE),
    ...status("A critical path can change", GOLD, 36)
  );

  controlObjects = [];

  // 32: A fixed path may miss another longer path.
  await until(S(32));
  await play(
    pulse(wiringEnd, BLUE),
    pulse(benchesEnd, ORANGE),
    ...status(
      P
        ? ["Checking wiring alone", "can miss the benches path."]
        : ["Checking wiring alone can miss the longer path."],
      GOLD,
      P ? 31 : 34
    )
  );

  // 33: Wiring alone suggests five days.
  await until(S(33));

  const wrongFinish = verticalMarker(5, RED, true);

  const falseInspection = rect(
    (X(4) + X(5)) / 2,
    ys[3],
    unit - 0.07,
    rowH,
    RED,
    0.10,
    2
  );

  const falseValue = barValue(3, 4, 5, 1, RED);

  await play(
    ...appear(falseInspection, falseValue, wrongFinish),
    ...status(
      ["Wiring alone: 2 + 2 + 1 = 5", "Incorrect project finish"],
      RED,
      P ? 31 : 37
    )
  );

  // 34: The actual project still needs six days.
  await until(S(34));
  await play(
    pulse(inspectionBar, GREEN),
    pulse(dayLabels[6], GREEN),
    ...status(
      ["Wiring alone: 5 days", "Actual project: 6 days"],
      GREEN,
      36
    )
  );

  // 35: Project cannot finish by day five.
  await until(S(35));

  const deadline5 = verticalMarker(5, GOLD);

  await play(
    ...disappear(falseInspection, falseValue, wrongFinish),
    ...appear(deadline5),
    pulse(benchesBar, ORANGE),
    ...status(
      ["Deadline: day 5", "The project needs at least 6 days."],
      RED,
      35
    )
  );

  // 36: For day eight, benches are already short enough.
  await until(S(36));

  const deadline8 = verticalMarker(8, GOLD);

  const benchesPath = [
    controlOutline(0, 0, 2, ORANGE),
    controlOutline(2, 2, 5, ORANGE),
    controlOutline(3, 5, 6, ORANGE)
  ];

  await play(
    ...disappear(deadline5),
    ...appear(deadline8, benchesPath),
    pulse(dayLabels[8], GOLD),
    ...status(
      ["Deadline: day 8", "Fixed benches path: 6 days"],
      GOLD,
      35
    )
  );

  // 37: Benches do not create an additional day-eight problem.
  await until(S(37));

  const marginY = ys[3];

  const marginLine = line(
    X(6) + 0.09, marginY,
    X(8) - 0.09, marginY,
    GREEN, 3
  );

  const marginLeft = line(
    X(6) + 0.09, marginY - 0.12,
    X(6) + 0.09, marginY + 0.12,
    GREEN, 3
  );

  const marginRight = line(
    X(8) - 0.09, marginY - 0.12,
    X(8) - 0.09, marginY + 0.12,
    GREEN, 3
  );

  const marginValue = text(
    "2 days",
    (X(6) + X(8)) / 2,
    marginY + (P ? 0.43 : 0.42),
    P ? 20 : 24,
    GREEN
  );

  const marginObjects = [
    marginLine,
    marginLeft,
    marginRight,
    marginValue
  ];

  await play(
    ...appear(marginObjects),
    ...status("Benches path meets day 8", GREEN, 35)
  );

  // 38: Earlier deadlines can give misleading answers.
  await until(S(38));

  const earlyDeadline = verticalMarker(5, GOLD);

  await play(
    ...disappear(deadline8, marginObjects, benchesPath),
    ...appear(earlyDeadline),
    pulse(dayLabels[5], GOLD),
    pulse(dayLabels[6], GREEN),
    ...status(
      ["Earlier deadline: day 5", "Ignoring benches gives the wrong answer."],
      RED,
      32
    )
  );

  // ------------------------------------------------------------
  // Final rule: take the maximum parallel duration
  // ------------------------------------------------------------

  const formulaY = P ? -3.85 : -2.62;

  // 39: Layout + longer parallel activity + inspection.
  await until(S(39));

  const formulaObjects = [
    text(
      "Project duration",
      0,
      P ? -3.75 : -2.51,
      P ? 30 : 27,
      WHITE
    ),
    text(
      "2 + max(wiring time, 3) + 1",
      0,
      P ? -4.45 : -2.99,
      P ? 34 : 39,
      GOLD
    )
  ];

  await play(
    ...disappear(earlyDeadline, finishMarker, statusObjects),
    ...appear(formulaObjects),
    pulse(layoutBar),
    pulse(benchesBar, ORANGE),
    pulse(inspectionBar, GREEN)
  );

  statusObjects = [];

  // 40: Wait for both parallel activities.
  await until(S(40));

  const parallelFrame = rect(
    (X(2) + X(5)) / 2,
    (ys[1] + ys[2]) / 2,
    X(5) - X(2) + 0.24,
    Math.abs(ys[1] - ys[2]) + rowH + 0.26,
    GOLD,
    0,
    3
  );

  await play(
    ...appear(parallelFrame),
    pulse(wiringEnd, BLUE),
    pulse(benchesEnd, ORANGE),
    pulse(formulaObjects[1], GOLD)
  );

  // 41: Different activity times can change the critical path.
  await until(S(41));

  const caseA = text(
    "Wiring: 4 days → Project: 7 days",
    0,
    P ? 1.80 : 1.28,
    P ? 31 : 42,
    BLUE
  );

  const caseB = text(
    "Wiring: 2 days → Project: 6 days",
    0,
    P ? -0.55 : -0.48,
    P ? 31 : 42,
    ORANGE
  );

  const cardW = P ? 7.05 : 11.30;
  const cardH = P ? 1.85 : 1.30;

  const caseABox = rect(
    0,
    P ? 1.80 : 1.28,
    cardW,
    cardH,
    BLUE,
    0.12,
    3
  );

  const caseBBox = rect(
    0,
    P ? -0.55 : -0.48,
    cardW,
    cardH,
    ORANGE,
    0.12,
    3
  );

  const recap = text(
    "Different times. Different critical paths.",
    0,
    P ? -2.35 : -1.70,
    P ? 28 : 33,
    WHITE
  );

  const finalFormula = text(
    "2 + max(wiring time, 3) + 1",
    0,
    P ? -4.10 : -2.70,
    P ? 35 : 40,
    GOLD
  );

  await play(
    ...disappear(
      chartObjects,
      layoutBar,
      layoutValue,
      wiringBar,
      wiringValue,
      wiringEnd,
      benchesBar,
      benchesValue,
      benchesEnd,
      inspectionBar,
      inspectionValueNew,
      parallelFrame,
      formulaObjects
    ),
    ...title("The critical path can change", GOLD),
    ...appear(
      caseABox,
      caseA,
      caseBBox,
      caseB,
      recap,
      finalFormula
    )
  );

  // 42: Transition to another project.
  await until(S(42));
  await play(
    pulse(finalFormula, GOLD)
  );

  // Fade out every remaining object before the next step.
  await until(Math.max(S(42), E(42) - 0.60));

  const remaining = [...active];

  if (remaining.length) {
    await play(
      ...disappear(remaining)
    );
  }
}
