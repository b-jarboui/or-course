// STEP 01
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Standalone scene. No previous scene was supplied.
  // Browser rendering has not been tested in the local lesson engine.

  const WHITE = "#F1F5F9";
  const MUTED = "#94A3B8";
  const BLUE = "#38BDF8";
  const ORANGE = "#FB923C";
  const GOLD = "#FACC15";
  const GREEN = "#4ADE80";
  const RED = "#FB7185";
  const BORDER = "#64748B";
  const WALL = "#1E3348";
  const FLOOR = "#17283A";
  const PANEL = "#101E30";

  const active = new Set();

  const rect = (x, y, w, h, color, fill = color, opacity = 0, stroke = 2) => {
    const o = new M.Rectangle({
      width: w,
      height: h,
      color,
      strokeWidth: stroke
    });
    o.setFill(fill, opacity);
    o.moveTo([x, y, 0]);
    return o;
  };

  const line = (x1, y1, x2, y2, color = WHITE, stroke = 2) =>
    new M.Line({
      start: [x1, y1, 0],
      end: [x2, y2, 0],
      color,
      strokeWidth: stroke
    });

  const arrow = (x1, y1, x2, y2, color = WHITE, stroke = 3) =>
    new M.Arrow({
      start: [x1, y1, 0],
      end: [x2, y2, 0],
      color,
      strokeWidth: stroke,
      tipLength: P ? 0.18 : 0.22
    });

  const text = (str, x, y, size = 32, color = WHITE) => {
    const o = new M.Text({
      text: str,
      fontSize: size,
      color
    });
    o.moveTo([x, y, 0]);
    return o;
  };

  const circle = (x, y, r, color, fill = color, opacity = 1) => {
    const o = new M.Circle({
      radius: r,
      color,
      strokeWidth: 2
    });
    o.setFill(fill, opacity);
    o.moveTo([x, y, 0]);
    return o;
  };

  const appear = (...objects) =>
    objects.flat().filter(Boolean).map(o => {
      active.add(o);
      return new M.FadeIn(o, { duration: 0.45 });
    });

  const disappear = (...objects) =>
    objects.flat().filter(o => active.has(o)).map(o => {
      active.delete(o);
      return new M.FadeOut(o, { duration: 0.4 });
    });

  const pulse = (o, color = GOLD) =>
    new M.Indicate(o, {
      color,
      scaleFactor: 1.035,
      duration: 0.75
    });

  // ============================================================
  // LABORATORY PICTURE
  // Adapt the room independently in landscape and portrait.
  // ============================================================

  const sx = P ? 0.56 : 1;
  const sy = P ? 1.68 : 1;

  const rr = (x, y, w, h, color, fill, opacity = 0, stroke = 2) =>
    rect(x * sx, y * sy, w * sx, h * sy,
      color, fill, opacity, stroke);

  const rl = (x1, y1, x2, y2, color, stroke = 2) =>
    line(x1 * sx, y1 * sy, x2 * sx, y2 * sy, color, stroke);

  const rt = (str, x, y, size, color = WHITE) =>
    text(str, x * sx, y * sy, size, color);

  const roomObjects = [];

  const roomWall = rr(
    0, 0.60, 11.8, 4.15,
    BORDER, WALL, 1, 2
  );

  const roomFloor = rr(
    0, -0.91, 11.8, 1.12,
    BORDER, FLOOR, 1, 2
  );

  const floorBoundary = rl(
    -5.9, -0.35, 5.9, -0.35, BORDER, 2
  );

  const ceiling = rl(
    -5.9, 2.675, 5.9, 2.675, WHITE, 2
  );

  roomObjects.push(roomWall, roomFloor, floorBoundary, ceiling);

  // Perspective floor tiles.
  for (const x of [-5.8, -3.9, -1.95, 0, 1.95, 3.9, 5.8]) {
    roomObjects.push(
      rl(x * 0.68, -0.35, x, -1.46, "#34495E", 1)
    );
  }

  for (const y of [-0.62, -0.99]) {
    roomObjects.push(
      rl(-5.88, y, 5.88, y, "#34495E", 1)
    );
  }

  // Windows with glass and frames.
  function makeWindow(x) {
    const y = 1.24;
    const w = 2.15;
    const h = 1.23;

    return [
      rr(x, y, w, h, MUTED, "#285571", 1),
      rr(x, y, w - 0.15, h - 0.15, BLUE, "#326982", 0.45, 1),
      rl(x, y - h / 2, x, y + h / 2, MUTED, 2),
      rl(x - w / 2, y, x + w / 2, y, MUTED, 2),
      rl(x - 0.88, y + 0.13, x - 0.20, y + 0.46, "#70C6E8", 1),
      rl(x + 0.15, y - 0.42, x + 0.88, y - 0.08, "#70C6E8", 1),
      rr(x, y - h / 2 - 0.06, w + 0.20, 0.10,
        MUTED, MUTED, 1)
    ];
  }

  roomObjects.push(...makeWindow(-3.65));
  roomObjects.push(...makeWindow(3.65));

  // Laboratory entrance.
  const door = rr(
    0, 0.68, 1.42, 2.06,
    MUTED, "#31465A", 1
  );

  const doorGlass = rr(
    0, 1.19, 0.92, 0.67,
    BORDER, "#42728C", 0.85
  );

  const doorHandle = rl(
    0.41, 0.37, 0.58, 0.37, GOLD, 3
  );

  const labSign = rr(
    0, 1.96, 2.36, 0.38,
    BORDER, PANEL, 1
  );

  const labSignText = rt(
    "LABORATORY", 0, 1.96, P ? 22 : 26, WHITE
  );

  roomObjects.push(
    door, doorGlass, doorHandle, labSign, labSignText
  );

  // Ceiling lights.
  for (const x of [-3.25, 3.25]) {
    roomObjects.push(
      rr(x, 2.43, 2.3, 0.11, MUTED, WHITE, 0.95, 1),
      rl(x - 0.93, 2.34, x + 0.93, 2.34, "#8FA9BF", 1)
    );
  }

  const university = rt(
    "UNIVERSITY LABORATORY",
    0, 2.30, P ? 27 : 32, WHITE
  );

  const closedSign = rr(
    0, -0.05, 1.04, 0.38,
    RED, "#3B2336", 1
  );

  const closedText = rt(
    "CLOSED", 0, -0.05, P ? 19 : 22, RED
  );

  // ------------------------------------------------------------
  // Layout markings: the first physical job.
  // ------------------------------------------------------------

  const layoutMarks = [];

  for (const x of [-2.75, 2.75]) {
    const left = x - 1.32;
    const right = x + 1.32;
    const bottom = -1.32;
    const top = -0.63;

    layoutMarks.push(
      rl(left, bottom, right, bottom, GOLD, 3),
      rl(left, top, right, top, GOLD, 3),
      rl(left, bottom, left, top, GOLD, 3),
      rl(right, bottom, right, top, GOLD, 3)
    );
  }

  const centreMark = [
    rl(-0.33, -0.94, 0.33, -0.94, GOLD, 2),
    rl(0, -1.17, 0, -0.71, GOLD, 2)
  ];

  layoutMarks.push(...centreMark);

  // ------------------------------------------------------------
  // Wiring: conduits, socket plates and a distribution panel.
  // ------------------------------------------------------------

  const wiring = [
    rl(-5.36, 1.92, -5.36, 0.14, BLUE, 5),
    rl(-5.36, 0.14, -1.30, 0.14, BLUE, 5),
    rl(-4.05, 0.14, -4.05, 0.55, BLUE, 4),
    rl(-2.30, 0.14, -2.30, 0.55, BLUE, 4)
  ];

  const distributionPanel = rr(
    -5.36, 1.96, 0.55, 0.64,
    BLUE, "#163D55", 1
  );

  wiring.push(distributionPanel);

  for (const y of [1.79, 1.96, 2.13]) {
    wiring.push(
      rr(-5.36, y, 0.31, 0.08, BLUE, BLUE, 0.65, 1)
    );
  }

  for (const x of [-4.05, -2.30]) {
    wiring.push(
      rr(x, 0.54, 0.63, 0.37, BLUE, "#DCEBF4", 1),
      rr(x - 0.11, 0.54, 0.055, 0.095,
        WALL, WALL, 1, 1),
      rr(x + 0.11, 0.54, 0.055, 0.095,
        WALL, WALL, 1, 1)
    );
  }

  // ------------------------------------------------------------
  // Laboratory benches: worktops, cabinets and equipment.
  // ------------------------------------------------------------

  function makeBench(x, y, w) {
    const h = 0.52;

    return [
      rr(x, y - 0.10, w - 0.16, h,
        ORANGE, "#9A5429", 1),
      rr(x - w * 0.24, y - 0.10, w * 0.43, h - 0.10,
        "#C67B48", "#703F29", 1),
      rr(x + w * 0.24, y - 0.10, w * 0.43, h - 0.10,
        "#C67B48", "#703F29", 1),
      rr(x, y + 0.23, w, 0.13,
        ORANGE, "#E7C19B", 1),
      rl(x - w * 0.30, y - 0.05,
        x - w * 0.18, y - 0.05, WHITE, 2),
      rl(x + w * 0.18, y - 0.05,
        x + w * 0.30, y - 0.05, WHITE, 2),
      rr(x - w * 0.38, y - 0.41, 0.12, 0.12,
        MUTED, MUTED, 1),
      rr(x + w * 0.38, y - 0.41, 0.12, 0.12,
        MUTED, MUTED, 1)
    ];
  }

  const benches = [
    ...makeBench(3.53, -0.20, 3.32),
    ...makeBench(2.73, -0.88, 2.60)
  ];

  const equipment = [
    rr(3.79, 0.28, 0.72, 0.48,
      MUTED, "#CBD5E1", 1),
    rr(3.79, 0.32, 0.47, 0.26,
      BLUE, "#164E63", 1),
    rr(4.61, 0.18, 0.25, 0.29,
      BLUE, "#7DD3FC", 0.9),
    rr(2.75, 0.17, 0.27, 0.28,
      WHITE, "#D1D5DB", 0.9),
    rl(2.61, 0.31, 2.89, 0.31, WHITE, 2)
  ];

  benches.push(...equipment);

  // ------------------------------------------------------------
  // Inspector with a clipboard.
  // ------------------------------------------------------------

  const personX = -0.12 * sx;
  const personY = -0.12 * sy;
  const headRadius = P ? 0.19 : 0.17;

  const inspector = [
    circle(
      personX,
      personY + 0.77 * sy,
      headRadius,
      "#E7C19B"
    ),

    rect(
      personX,
      personY + 0.30 * sy,
      0.50 * sx,
      0.56 * sy,
      GREEN, "#166534", 1
    ),

    line(
      personX - 0.15 * sx,
      personY + 0.03 * sy,
      personX - 0.24 * sx,
      personY - 0.58 * sy,
      MUTED, 5
    ),

    line(
      personX + 0.15 * sx,
      personY + 0.03 * sy,
      personX + 0.24 * sx,
      personY - 0.58 * sy,
      MUTED, 5
    ),

    line(
      personX - 0.24 * sx,
      personY + 0.47 * sy,
      personX - 0.42 * sx,
      personY + 0.10 * sy,
      "#E7C19B", 4
    ),

    line(
      personX + 0.24 * sx,
      personY + 0.46 * sy,
      personX + 0.52 * sx,
      personY + 0.23 * sy,
      "#E7C19B", 4
    )
  ];

  const clipboardX = personX + 0.66 * sx;
  const clipboardY = personY + 0.30 * sy;

  const clipboard = rect(
    clipboardX, clipboardY,
    P ? 0.36 : 0.41,
    P ? 0.69 : 0.54,
    GOLD, "#F5E9BF", 1
  );

  const checkmark = [
    line(
      clipboardX - 0.10, clipboardY,
      clipboardX - 0.025, clipboardY - 0.08,
      "#15803D", 3
    ),
    line(
      clipboardX - 0.025, clipboardY - 0.08,
      clipboardX + 0.13, clipboardY + 0.13,
      "#15803D", 3
    )
  ];

  inspector.push(clipboard, ...checkmark);

  // ------------------------------------------------------------
  // Four physical-job cards.
  // Landscape: one row. Portrait: two rows.
  // ------------------------------------------------------------

  function makeJobCard(index, name, letter, duration, color) {
    const landscapeX = [-4.5, -1.5, 1.5, 4.5];
    const portraitX = [-1.78, 1.78, -1.78, 1.78];
    const portraitY = [-3.35, -3.35, -4.92, -4.92];

    const x = P ? portraitX[index] : landscapeX[index];
    const y = P ? portraitY[index] : -2.26;
    const w = P ? 3.28 : 2.76;
    const h = P ? 1.30 : 0.98;

    const body = rect(x, y, w, h, color, PANEL, 1, 2);

    const stripe = rect(
      x - w / 2 + 0.055, y,
      0.075, h - 0.14,
      color, color, 1, 1
    );

    const heading = text(
      name, x, y + (P ? 0.30 : 0.20),
      P ? 27 : 25, color
    );

    const detail = text(
      `${letter}  ·  ${duration}`,
      x, y - (P ? 0.25 : 0.22),
      P ? 28 : 25, WHITE
    );

    return {
      body,
      stripe,
      heading,
      detail,
      all: [body, stripe, heading, detail]
    };
  }

  const cardL = makeJobCard(0, "Layout", "L", "2 days", WHITE);
  const cardW = makeJobCard(1, "Wiring", "W", "4 days", BLUE);
  const cardB = makeJobCard(2, "Benches", "B", "3 days", ORANGE);
  const cardI = makeJobCard(3, "Inspection", "I", "1 day", WHITE);

  const fourJobs = rt(
    "Four jobs before opening",
    0, -1.95, P ? 30 : 33, WHITE
  );

  const wiringZone = rr(
    -3.42, -0.87, 3.55, 0.98,
    BLUE, BLUE, 0.07, 2
  );

  const benchZone = rr(
    3.42, -0.87, 3.55, 0.98,
    ORANGE, ORANGE, 0.07, 2
  );

  const parallelText = rt(
    "Working at the same time",
    0, 2.30, P ? 28 : 32, GOLD
  );

  // ============================================================
  // OPENING AND CASE PRESENTATION
  // ============================================================

  // 0: Let us remember our case.
  await until(S(0));

  const intro = text(
    "Our laboratory project",
    0, P ? 0.65 : 0.42,
    P ? 43 : 52, WHITE
  );

  const introRule = rect(
    0, P ? -0.05 : -0.18,
    P ? 4.9 : 6.5, 0.045,
    BLUE, BLUE, 1, 1
  );

  await play(...appear(intro, introRule));

  // 1: This is part 2 of project scheduling.
  await until(S(1));

  const partLabel = text(
    "Project scheduling · Part 2",
    0, P ? -0.80 : -0.80,
    P ? 30 : 34, BLUE
  );

  const previousPart = text(
    "Part 1: link in the description",
    0, P ? -1.65 : -1.46,
    P ? 23 : 27, MUTED
  );

  await play(...appear(partLabel, previousPart));

  // 2: Look at this empty laboratory.
  await until(S(2));

  await play(
    ...disappear(intro, introRule, partLabel, previousPart),
    ...appear(roomObjects, closedSign, closedText)
  );

  // 3: A university wants to prepare this room for its students.
  await until(S(3));

  await play(
    ...appear(university),
    pulse(labSignText, BLUE)
  );

  // 4: Four jobs must be completed before the laboratory can open.
  await until(S(4));

  await play(
    ...appear(fourJobs),
    pulse(closedText, RED)
  );

  // 5: First, the team prepares the layout of the room.
  await until(S(5));

  await play(
    ...disappear(fourJobs),
    ...appear(layoutMarks)
  );

  // 6: This job takes two days, and we call it L.
  await until(S(6));

  await play(...appear(cardL.all));

  // 7: After the layout, two different teams can start working.
  await until(S(7));

  await play(
    ...appear(wiringZone, benchZone),
    pulse(cardL.detail, GOLD)
  );

  // 8: The wiring team needs four days, and we call its job W.
  await until(S(8));

  await play(
    ...disappear(wiringZone),
    ...appear(wiring, cardW.all)
  );

  // 9: The bench team needs three days, and we call its job B.
  await until(S(9));

  await play(
    ...disappear(benchZone),
    ...appear(benches, cardB.all)
  );

  // 10: These two teams can work at the same time.
  await until(S(10));

  await play(
    ...disappear(university),
    ...appear(parallelText),
    pulse(cardW.heading, BLUE),
    pulse(cardB.heading, ORANGE)
  );

  // 11: Finally, an inspector checks the laboratory in one day.
  await until(S(11));

  await play(
    ...disappear(parallelText),
    ...appear(inspector, cardI.body, cardI.stripe, cardI.heading)
  );

  // 12: We call this last job I.
  await until(S(12));

  await play(
    ...appear(cardI.detail),
    pulse(cardI.heading, GOLD)
  );

  // ============================================================
  // LARGE PROJECT NETWORK
  // ============================================================

  const sideX = P ? 2.55 : 4.84;
  const branchY = P ? 3.48 : 1.70;

  const nodeW = P ? 2.04 : 3.02;
  const nodeH = P ? 2.10 : 1.77;

  const nameSize = P ? 24 : 30;
  const letterSize = P ? 43 : 43;
  const durationSize = P ? 26 : 28;

  function makeNode(x, y, letter, name, duration, color) {
    const body = rect(
      x, y, nodeW, nodeH,
      color, PANEL, 1, 3
    );

    const topBar = rect(
      x,
      y + nodeH / 2 - 0.055,
      nodeW - 0.14,
      0.065,
      color, color, 1, 1
    );

    const id = text(
      letter,
      x, y + nodeH * 0.28,
      letterSize, color
    );

    const label = text(
      name,
      x, y + nodeH * 0.035,
      nameSize, WHITE
    );

    const divider = line(
      x - nodeW / 2 + 0.19,
      y - nodeH * 0.11,
      x + nodeW / 2 - 0.19,
      y - nodeH * 0.11,
      BORDER, 1
    );

    const days = text(
      duration,
      x, y - nodeH * 0.30,
      durationSize, color
    );

    return {
      x,
      y,
      body,
      topBar,
      id,
      label,
      divider,
      days,
      all: [body, topBar, id, label, divider, days]
    };
  }

  const nL = makeNode(
    -sideX, 0, "L", "Layout", "2 days", WHITE
  );

  const nW = makeNode(
    0, branchY, "W", "Wiring", "4 days", BLUE
  );

  const nB = makeNode(
    0, -branchY, "B", "Benches", "3 days", ORANGE
  );

  const nI = makeNode(
    sideX, 0, "I", "Inspection", "1 day", WHITE
  );

  // Calculate rectangle-boundary intersections for the arrows.
  // Every arrow stops outside its destination node.
  function connect(a, b, color, stroke = 4) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;

    const edge = Math.min(
      Math.abs(dx) > 0.0001
        ? (nodeW / 2) / Math.abs(dx)
        : Infinity,

      Math.abs(dy) > 0.0001
        ? (nodeH / 2) / Math.abs(dy)
        : Infinity
    );

    const length = Math.sqrt(dx * dx + dy * dy);
    const gap = P ? 0.09 : 0.12;
    const offset = gap / length;

    return arrow(
      a.x + dx * (edge + offset),
      a.y + dy * (edge + offset),
      b.x - dx * (edge + offset),
      b.y - dy * (edge + offset),
      color,
      stroke
    );
  }

  const aLW = connect(nL, nW, BLUE);
  const aLB = connect(nL, nB, ORANGE);
  const aWI = connect(nW, nI, BLUE);
  const aBI = connect(nB, nI, ORANGE);

  const mergeGold = connect(nW, nI, GOLD, 5);

  const messageY = P ? -5.12 : -2.92;

  const bothRequired = text(
    "Both teams must finish",
    0, messageY,
    P ? 31 : 33, GOLD
  );

  const arrowRule = text(
    "Finish before the next job starts",
    0, messageY,
    P ? 27 : 32, WHITE
  );

  const earlyMessage = text(
    "Start each job as early as possible",
    0, messageY,
    P ? 26 : 31, WHITE
  );

  // Finish-time tags sit beside the middle jobs, outside all arrows.
  const tagX = P ? 2.55 : 3.20;
  const tagW = P ? 2.12 : 2.48;
  const tagH = P ? 1.03 : 0.81;

  function makeFinishTag(y, day, color) {
    const body = rect(
      tagX, y,
      tagW, tagH,
      color, PANEL, 1, 2
    );

    const caption = text(
      "Finishes",
      tagX, y + tagH * 0.24,
      P ? 20 : 21, MUTED
    );

    const value = text(
      `Day ${day}`,
      tagX, y - tagH * 0.19,
      P ? 31 : 32, color
    );

    return {
      body,
      caption,
      value,
      all: [body, caption, value]
    };
  }

  const finishW = makeFinishTag(branchY, 6, BLUE);
  const finishB = makeFinishTag(-branchY, 5, ORANGE);

  // 13: But the inspector must wait until both teams finish.
  // Transition from the completed case picture to its job network.
  await until(S(13));

  await play(
    ...disappear([...active]),
    ...appear(
      nL.all,
      nW.all,
      nB.all,
      nI.all,
      bothRequired
    )
  );

  // 14: Look at the arrows joining the four jobs.
  await until(S(14));

  await play(
    new M.Create(aLW, { duration: 0.65 }),
    new M.Create(aLB, { duration: 0.65 })
  );

  active.add(aLW);
  active.add(aLB);

  // 15: Each arrow tells us that one job must finish
  // before another can start.
  await until(S(15));

  await play(
    new M.Create(aWI, { duration: 0.65 }),
    new M.Create(aBI, { duration: 0.65 }),
    ...disappear(bothRequired),
    ...appear(arrowRule)
  );

  active.add(aWI);
  active.add(aBI);

  // 16: Now we start.
  await until(S(16));

  await play(
    ...disappear(arrowRule),
    pulse(nL.body, WHITE)
  );

  // 17: Suppose everyone begins as early as possible.
  await until(S(17));

  const layoutStart = text(
    "Start",
    nL.x, P ? -1.72 : -1.17,
    P ? 21 : 24, MUTED
  );

  await play(
    ...appear(earlyMessage, layoutStart),
    pulse(nL.days, GOLD)
  );

  // 18: The wiring team finishes on day six.
  await until(S(18));

  await play(
    ...appear(finishW.all),
    pulse(nW.days, BLUE)
  );

  // 19: The bench team finishes on day five.
  await until(S(19));

  await play(
    ...appear(finishB.all),
    pulse(nB.days, ORANGE)
  );

  // 20: Can the inspector start on day five?
  await until(S(20));

  const question = text(
    "Can inspection start on day 5?",
    0, messageY,
    P ? 28 : 35, GOLD
  );

  const proposedStart = text(
    "Day 5?",
    nI.x, P ? -1.72 : -1.18,
    P ? 29 : 31, GOLD
  );

  await play(
    ...disappear(earlyMessage),
    ...appear(question, proposedStart),
    pulse(finishB.value, ORANGE)
  );

  // 21: No, because the wiring is not finished.
  await until(S(21));

  const notYet = text(
    "Wiring is not finished on day 5",
    0, messageY,
    P ? 27 : 32, RED
  );

  const waiting = text(
    "Must wait",
    nI.x, P ? -1.72 : -1.18,
    P ? 23 : 27, RED
  );

  await play(
    ...disappear(question, proposedStart),
    ...appear(notYet, waiting),
    pulse(finishW.value, BLUE)
  );

  // 22: So inspection must wait until day six.
  await until(S(22));

  const controllingTime = rect(
    tagX, branchY,
    tagW + 0.12, tagH + 0.12,
    GOLD, GOLD, 0, 3
  );

  const startDay = text(
    "Starts: day 6",
    nI.x, P ? -1.72 : -1.18,
    P ? 23 : 28, GOLD
  );

  const waitRule = text(
    "Wait for both teams",
    0, messageY,
    P ? 30 : 34, GOLD
  );

  await play(
    ...disappear(aWI, notYet, waiting),
    ...appear(
      mergeGold,
      controllingTime,
      startDay,
      waitRule
    ),
    pulse(finishW.value, GOLD)
  );

  // 23: Today we will find the opening day
  // and the spare time of each team.
  await until(S(23));

  const goalOpening = text(
    "Opening day?",
    P ? -1.73 : -2.45,
    messageY,
    P ? 27 : 32, WHITE
  );

  const goalSeparator = circle(
    0, messageY,
    0.055, GOLD
  );

  const goalSpare = text(
    "Spare time?",
    P ? 1.73 : 2.45,
    messageY,
    P ? 27 : 32, WHITE
  );

  await play(
    ...disappear(waitRule),
    ...appear(goalOpening, goalSeparator, goalSpare),
    pulse(nI.body, GOLD)
  );

  // Hold the completed network while the teacher finishes.
  // The opening day and spare times are deliberately not revealed:
  // these are calculated in the following steps.

  await until(Math.max(S(23), E(23) - 0.45));

  // Remove every remaining scene object without reparenting.
  await play(...disappear([...active]));
}
