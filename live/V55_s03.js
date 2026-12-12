// STEP 03
export default async function (L) {
  const { M, S, E, until, play, T, P } = L;

  // All positions are adapted to the available stage.
  // The application panel is illustrative; the existing wage is excluded
  // from both cost totals because it is common to both plans.

  const WHITE = "#F1F5F9";
  const CYAN = "#38BDF8";
  const PINK = "#F472B6";
  const BLUE = "#3B82F6";
  const GOLD = "#FBBF24";
  const GREEN = "#4ADE80";
  const RED = "#FB7185";
  const MUTED = "#94A3B8";
  const DARK = "#111827";
  const PANEL = "#1E293B";
  const BORDER = "#475569";

  const W = P ? 7.0 : 12.6;
  const H = P ? 10.2 : 5.35;

  const visible = new Set();

  const pt = (x, y) => [x * W / 2, y * H / 2, 0];

  function text(str, x, y, size = 36, color = WHITE, maxW = W * 0.92) {
    const longest = Math.max(...String(str).split("\n").map(s => s.length));
    const safeSize = Math.min(size, 135 * maxW / Math.max(longest, 1));

    const obj = new M.Text({
      text: String(str),
      fontSize: safeSize,
      color
    });

    if (typeof obj.getWidth === "function") {
      const actualWidth = obj.getWidth();
      if (actualWidth > maxW && typeof obj.scale === "function") {
        obj.scale(maxW / actualWidth);
      }
    }

    obj.moveTo(pt(x, y));
    return obj;
  }

  function rect(x, y, w, h, color = BORDER, fill = DARK, opacity = 1) {
    const obj = new M.Rectangle({
      width: w,
      height: h,
      color,
      strokeWidth: 2
    });

    obj.setFill(fill, opacity);
    obj.moveTo(pt(x, y));
    return obj;
  }

  function outline(x, y, w, h, color = GOLD) {
    return rect(x, y, w, h, color, DARK, 0);
  }

  function circle(x, y, radius, color, fill = color, opacity = 0.15) {
    const obj = new M.Circle({
      radius,
      color,
      strokeWidth: 2
    });

    obj.setFill(fill, opacity);
    obj.moveTo(pt(x, y));
    return obj;
  }

  function line(x1, y1, x2, y2, color = MUTED, width = 3) {
    return new M.Line({
      start: pt(x1, y1),
      end: pt(x2, y2),
      color,
      strokeWidth: width
    });
  }

  function arrow(x1, y1, x2, y2, color = GOLD) {
    return new M.Arrow({
      start: pt(x1, y1),
      end: pt(x2, y2),
      color,
      strokeWidth: 3
    });
  }

  function heading(str) {
    return text(str, 0, 0.86, 34, CYAN);
  }

  function result(str, y = -0.79, color = GREEN, size = 42) {
    return text(str, 0, y, size, color);
  }

  function items(objects) {
    return objects.flat(Infinity).filter(Boolean);
  }

  async function add(...objects) {
    const fresh = items(objects).filter(o => !visible.has(o));
    if (!fresh.length) return;

    await play(
      ...fresh.map(o => new M.FadeIn(o, { duration: 0.38 }))
    );

    fresh.forEach(o => visible.add(o));
  }

  async function remove(...objects) {
    const old = items(objects).filter(o => visible.has(o));
    if (!old.length) return;

    await play(
      ...old.map(o => new M.FadeOut(o, { duration: 0.28 }))
    );

    old.forEach(o => visible.delete(o));
  }

  async function clear() {
    await remove(...Array.from(visible));
  }

  async function screen(...objects) {
    await clear();
    await add(...objects);
  }

  async function pulse(...objects) {
    const active = items(objects).filter(o => visible.has(o));
    if (!active.length) return;

    await play(
      ...active.map(o => new M.Indicate(o, { runTime: 0.55, scaleFactor: 1.05 }))
    );
  }

  async function at(i, fraction) {
    await until(S(i) + (E(i) - S(i)) * fraction);
  }

  // The card and dot countdown follow the approved V1 card.
  function turnCard(cx, cy, w, h, task) {
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: GOLD, strokeWidth: 2.2 });
    bg.setFill(PANEL, 0.96);
    bg.moveTo([cx, cy, 0]);
    const head = T('YOUR TURN', 30, GOLD);
    head.moveTo([cx, cy + h / 2 - 0.37, 0]);
    const question = T(task, 44, WHITE, true);
    if (question.getWidth() > w - 0.5) question.scale((w - 0.5) / question.getWidth());
    question.moveTo([cx, cy + 0.02, 0]);
    const r = 0.30, ry = cy - h / 2 + 0.47;
    const track = new M.Circle({ radius: r, color: BORDER, strokeWidth: 1.5 });
    track.moveTo([cx, ry, 0]);
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.055, color: GOLD, strokeWidth: 0 });
      d.setFill(GOLD, 1);
      d.moveTo([cx + r * Math.cos(ang), ry + r * Math.sin(ang), 0]);
      return d;
    });
    return { parts: [bg, head, question, track], dots };
  }

  async function countdown(card, i) {
    await until(S(i));
    const t = Math.max(0.5, E(i) - S(i) - 0.15);
    await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), { lagRatio: 1, runTime: t }));
    card.dots.forEach(d => visible.delete(d));
  }

  function person(x, y, color = CYAN, size = 1) {
    const r = 0.16 * size;
    const dx = 0.22 * size / (W / 2);
    const dy = 0.25 * size / (H / 2);

    return [
      circle(x, y + dy, r, color, color, 0.85),
      line(x, y, x, y - 1.25 * dy, color, 5),
      line(x - dx, y - 0.28 * dy, x + dx, y - 0.28 * dy, color, 4),
      line(x, y - 1.25 * dy, x - dx, y - 2.15 * dy, color, 4),
      line(x, y - 1.25 * dy, x + dx, y - 2.15 * dy, color, 4)
    ];
  }

  function clerk(x, y, label = "Clerk", color = CYAN) {
    return [
      ...person(x, y + 0.13, color, 0.9),
      rect(x, y - 0.04, P ? 1.7 : 2.0, 0.57, color, PANEL),
      text(label, x, y - 0.04, 21, WHITE, 1.6)
    ];
  }

  function counterQueue(ahead = 1, compact = false) {
    const top = compact ? 0.57 : 0.46;
    const queueY = compact ? 0.05 : -0.22;

    const counter1 = clerk(-0.33, top, "Clerk 1");
    const counter2 = clerk(0.33, top, "Clerk 2");

    const serving1 = person(-0.33, top - 0.30, MUTED, 0.85);
    const serving2 = person(0.33, top - 0.30, MUTED, 0.85);

    const queue = [];
    const peopleAhead = ahead > 0
      ? person(-0.25, queueY, MUTED, 0.9)
      : [];

    const arrivalX = ahead > 0 ? -0.68 : -0.28;
    const arriving = person(arrivalX, queueY, GOLD, 1.0);

    queue.push(
      ...peopleAhead,
      ...arriving,
      arrow(arrivalX + 0.14, queueY - 0.23, 0.17, queueY - 0.23, GOLD)
    );

    return {
      objects: [
        ...counter1,
        ...counter2,
        ...serving1,
        ...serving2,
        ...queue
      ],
      arriving,
      peopleAhead,
      counter1,
      counter2
    };
  }

  function strip(x, y, width, height, segments) {
    const objects = [];
    const left = x * W / 2 - width / 2;
    const total = segments.reduce((sum, segment) => sum + segment.value, 0);
    let cursor = left;

    segments.forEach(segment => {
      const sw = width * segment.value / total;
      const center = (cursor + sw / 2) / (W / 2);

      objects.push(
        rect(center, y, sw, height, segment.color, segment.color, 0.75)
      );

      if (segment.label && sw >= 1.05) {
        objects.push(
          text(segment.label, center, y, 26, WHITE, sw * 0.86)
        );
      }

      cursor += sw;
    });

    return objects;
  }

  function stateChain(y = 0.39) {
    const xs = [-0.69, -0.23, 0.23, 0.69];
    const radius = P ? 0.36 : 0.48;

    const nodes = [];
    const links = [];
    const labels = [];

    xs.forEach((x, index) => {
      nodes.push(
        circle(x, y, radius, index === 0 ? CYAN : GOLD, PANEL, 1),
        text(String(index + 2), x, y, 33, WHITE, radius * 1.6)
      );

      labels.push(
        text(
          index === 0 ? "0 ahead" : `${index} ahead`,
          x,
          y - 0.23,
          23,
          index === 0 ? CYAN : MUTED,
          W * 0.21
        )
      );

      if (index < xs.length - 1) {
        const offset = radius / (W / 2) + 0.025;

        links.push(
          arrow(x + offset, y, xs[index + 1] - offset, y, GOLD),
          text("× 3/8", (x + xs[index + 1]) / 2, y + 0.20,
            21, GOLD, W * 0.20)
        );
      }
    });

    return {
      nodes,
      links,
      labels,
      objects: [...nodes, ...links, ...labels]
    };
  }

  function costBar(value, wage, y, name, scaleMax) {
    const fullWidth = W * 0.78;
    const left = -fullWidth / 2;
    const height = P ? 0.63 : 0.48;

    const title = text(name, 0, y + 0.20, 28, WHITE);

    const track = rect(
      0, y, fullWidth, height,
      BORDER, PANEL, 0.8
    );

    const waitWidth = fullWidth * value / scaleMax;
    const wageWidth = fullWidth * wage / scaleMax;

    const waitPart = rect(
      (left + waitWidth / 2) / (W / 2),
      y,
      waitWidth,
      height,
      BLUE,
      BLUE,
      0.95
    );

    const waiting = [waitPart];

    if (waitWidth > 1.3) {
      waiting.push(
        text(
          value.toFixed(2),
          (left + waitWidth / 2) / (W / 2),
          y,
          26,
          WHITE,
          waitWidth * 0.85
        )
      );
    }

    const wages = [];

    if (wage > 0) {
      wages.push(
        rect(
          (left + waitWidth + wageWidth / 2) / (W / 2),
          y,
          wageWidth,
          height,
          GOLD,
          GOLD,
          0.9
        ),
        text(
          `${wage.toFixed(2)} added wage`,
          (left + waitWidth + wageWidth / 2) / (W / 2),
          y,
          25,
          DARK,
          wageWidth * 0.88
        )
      );
    }

    return {
      title,
      track,
      waiting,
      wages,
      objects: [title, track, ...waiting, ...wages]
    };
  }

  function legend(y) {
    return [
      rect(-0.74, y, 0.30, 0.24, BLUE, BLUE),
      text("Waiting cost", -0.41, y, 23, WHITE, W * 0.30),
      rect(0.14, y, 0.30, 0.24, GOLD, GOLD),
      text("Added wage", 0.47, y, 23, WHITE, W * 0.30)
    ];
  }

  function bicycle(x, y, scale = 1) {
    const r = 0.40 * scale;
    const dx = 0.72 * scale / (W / 2);
    const dy = 0.62 * scale / (H / 2);

    const rearX = x - dx;
    const frontX = x + dx;
    const seatX = x - 0.42 * dx;
    const seatY = y + dy;
    const crankX = x + 0.03 * dx;
    const handleX = x + 0.63 * dx;
    const handleY = y + 1.12 * dy;

    return [
      circle(rearX, y, r, MUTED, DARK, 0),
      circle(frontX, y, r, MUTED, DARK, 0),
      circle(crankX, y, r * 0.20, GOLD, GOLD, 0.8),

      line(rearX, y, seatX, seatY, CYAN, 5),
      line(seatX, seatY, crankX, y, CYAN, 5),
      line(crankX, y, rearX, y, CYAN, 5),
      line(seatX, seatY, handleX, handleY, CYAN, 5),
      line(handleX, handleY, crankX, y, CYAN, 5),
      line(handleX, handleY, frontX, y, CYAN, 5),

      line(
        seatX - 0.28 * dx,
        seatY + 0.08 * dy,
        seatX + 0.28 * dx,
        seatY + 0.08 * dy,
        WHITE,
        5
      ),

      line(handleX, handleY, handleX - 0.22 * dx,
        handleY + 0.28 * dy, WHITE, 4),

      line(handleX - 0.22 * dx, handleY + 0.28 * dy,
        handleX + 0.17 * dx, handleY + 0.28 * dy, WHITE, 4)
    ];
  }

  // ------------------------------------------------------------
  // 0 — Recover the original one-clerk waiting time.
  // ------------------------------------------------------------

  await until(S(0));

  const originalClerk = clerk(0, 0.47, "Original clerk");
  const originalRates = text(
    "6 arrivals/hour     •     8 served/hour",
    0, 0.18, 29, WHITE
  );

  await screen(
    heading("One clerk: the original desk"),
    originalClerk,
    originalRates
  );

  await at(0, 0.16);

  const visitFormula = text(
    "Average visit = 1 / (8 − 6)",
    0, -0.07, 37, WHITE
  );

  await add(visitFormula);

  await at(0, 0.30);

  const visitMinutes = text(
    "1/2 hour = 30 minutes",
    0, -0.30, 39, CYAN
  );

  await add(visitMinutes);

  await at(0, 0.48);

  const visitStrip = strip(
    0, -0.52, W * 0.86, 0.48,
    [
      { value: 22.5, color: BLUE, label: "" },
      { value: 7.5, color: GREEN, label: "" }
    ]
  );

  const serviceLabel = text(
    "Service: 60 / 8 = 7.5 min",
    0, -0.71, 27, GREEN
  );

  await add(visitStrip, serviceLabel);

  await at(0, 0.72);

  const waitOriginal = result(
    "30 − 7.5 = 22.5 minutes waiting",
    -0.92,
    CYAN,
    34
  );

  await add(waitOriginal);

  await at(0, 0.90);
  await pulse(waitOriginal);

  // ------------------------------------------------------------
  // 1 — Two busy clerks and customers ahead in the shared line.
  // ------------------------------------------------------------

  await until(S(1));

  const firstQueue = counterQueue(1);

  const firstQueueLabel = text(
    "Both clerks are busy",
    0, 0.78, 33, GOLD
  );

  const arrivalLabel = text(
    "New customer",
    -0.68, -0.54, 26, GOLD, W * 0.33
  );

  const aheadLabel = text(
    "One person ahead",
    0, -0.79, 34, WHITE
  );

  await screen(
    firstQueueLabel,
    firstQueue.objects,
    arrivalLabel,
    aheadLabel
  );

  await at(1, 0.20);
  await pulse(firstQueue.arriving);

  await at(1, 0.32);

  const completionMessage = text(
    "A completion moves the line forward",
    0, -0.79, 32, GREEN
  );

  await remove(aheadLabel);
  await add(completionMessage);

  await at(1, 0.44);

  const secondQueue = counterQueue(0);

  await screen(
    firstQueueLabel,
    secondQueue.objects,
    text("Nobody remains ahead", 0, -0.79, 34, GOLD)
  );

  await at(1, 0.55);

  const chain1 = stateChain();

  await screen(
    heading("States with both clerks busy"),
    chain1.objects
  );

  await at(1, 0.69);

  const stateTwo = text(
    "State 2: nobody waiting ahead",
    0, -0.24, 33, CYAN
  );

  await add(stateTwo);

  await at(1, 0.81);

  const stateThree = text(
    "State 3: one person waiting ahead",
    0, -0.48, 31, WHITE
  );

  await add(stateThree);

  await at(1, 0.90);

  const ratioMessage = result(
    "Each next chance is × 3/8",
    -0.81, GOLD, 37
  );

  await add(ratioMessage);

  // ------------------------------------------------------------
  // 2 — Average number of customers ahead.
  // ------------------------------------------------------------

  await until(S(2));

  const chain2 = stateChain(0.48);

  const tailBox = outline(
    0.23,
    0.46,
    W * 0.64,
    P ? 2.55 : 1.70,
    GOLD
  );

  const tailShare = text(
    "Share with someone ahead: 3/8",
    0, 0.02, 34, GOLD
  );

  await screen(
    heading("Average number ahead"),
    chain2.objects,
    tailBox,
    tailShare
  );

  await at(2, 0.14);

  await pulse(tailShare);

  const shiftedPattern = text(
    "Same pattern, scaled by 3/8",
    0, -0.19, 31, MUTED
  );

  await add(shiftedPattern);

  await at(2, 0.30);

  const meaningA = text(
    "A = average number of people ahead",
    0, -0.42, 33, CYAN
  );

  await add(meaningA);

  await at(2, 0.43);

  const eq1 = text(
    "A = (3/8) × (1 + A)",
    0, -0.73, 44, WHITE
  );

  await add(eq1);

  await at(2, 0.59);

  await screen(
    heading("Solve for A"),
    text("A = (3/8) × (1 + A)", 0, 0.48, 44, WHITE),
    text("8A = 3 + 3A", 0, 0.14, 44, WHITE)
  );

  await at(2, 0.72);

  const eq3 = text(
    "5A = 3",
    0, -0.20, 46, WHITE
  );

  await add(eq3);

  await at(2, 0.85);

  const answerA = result(
    "A = 3/5",
    -0.57, CYAN, 52
  );

  await add(
    answerA,
    text("People ahead, on average", 0, -0.82, 29, MUTED)
  );

  await at(2, 0.94);
  await pulse(answerA);

  // ------------------------------------------------------------
  // 3 — Set the student's exercise without revealing the answer.
  // ------------------------------------------------------------

  await until(S(3));

  const exerciseQueue = counterQueue(1, true);

  const exerciseKnown = text(
    "Average number ahead = 3/5",
    0, -0.20, 32, CYAN
  );

  await screen(
    heading("How many completions are needed?"),
    exerciseQueue.objects,
    exerciseKnown
  );

  await pulse(exerciseKnown);
  await remove(exerciseKnown);
  const exerciseCard = turnCard(0, P ? -2.65 : -1.65, P ? 6.4 : 7.8, P ? 3.25 : 2.05, "1 + 3/5 = ?");
  await add(exerciseCard.parts, exerciseCard.dots);

  // 4 — Keep the queue and question visible through the seven-second pause.
  await countdown(exerciseCard, 4);

  // ------------------------------------------------------------
  // 5 — Solve the exercise and calculate the conditional wait.
  // ------------------------------------------------------------

  await until(S(5));

  await remove(exerciseCard.parts);

  const addFractions = text(
    "1 + 3/5 = 5/5 + 3/5",
    0, -0.50, 40, WHITE
  );

  await add(addFractions);

  await at(5, 0.11);

  const completionsAnswer = result(
    "8/5 completions",
    -0.82, GOLD, 43
  );

  await add(completionsAnswer);

  await at(5, 0.23);

  await pulse(exerciseQueue.counter1, exerciseQueue.counter2);

  await at(5, 0.34);

  const combinedRate = text(
    "8 + 8 = 16 completions/hour",
    0, 0.47, 40, CYAN
  );

  const nextCompletion = text(
    "Time per completion = 1/16 hour",
    0, 0.13, 36, WHITE
  );

  await screen(
    heading("Waiting while both clerks are busy"),
    combinedRate
  );

  await at(5, 0.48);
  await add(nextCompletion);

  await at(5, 0.62);

  const multiplyWait = text(
    "8/5 × 1/16 = 8/80",
    0, -0.22, 42, WHITE
  );

  await add(multiplyWait);

  await at(5, 0.75);

  const tenthHour = text(
    "= 1/10 hour",
    0, -0.48, 41, CYAN
  );

  await add(tenthHour);

  await at(5, 0.87);

  const delayedWait = result(
    "6 minutes if you have to wait",
    -0.83, GOLD, 39
  );

  await add(delayedWait);

  await at(5, 0.95);
  await pulse(delayedWait);

  // ------------------------------------------------------------
  // 6 — Average waiting time across all arrivals.
  // ------------------------------------------------------------

  await until(S(6));

  const allArrivalStrip = strip(
    0, 0.42, W * 0.88, P ? 0.90 : 0.65,
    [
      { value: 35, color: GREEN, label: "35 / 44" },
      { value: 9, color: BLUE, label: "" }
    ]
  );

  const instantLabel = text(
    "Start immediately",
    -0.18, 0.65, 28, GREEN, W * 0.56
  );

  const waitLabel = text(
    "9/44 wait",
    0.69, 0.65, 26, CYAN, W * 0.27
  );

  await screen(
    heading("Include everyone who arrives"),
    allArrivalStrip,
    instantLabel,
    waitLabel
  );

  await at(6, 0.12);

  const zeroMinutes = text(
    "35/44 × 0 minutes",
    0, 0.12, 34, GREEN
  );

  await add(zeroMinutes);

  await at(6, 0.23);

  const sixMinutes = text(
    "9/44 × 6 minutes",
    0, -0.11, 34, CYAN
  );

  await add(sixMinutes);

  await at(6, 0.37);

  const allMinutes = text(
    "54 / 44 ≈ 1.23 minutes",
    0, -0.38, 42, WHITE
  );

  await add(allMinutes);

  await at(6, 0.52);

  const exactHours = text(
    "9/44 × 1/10 = 9/440 hour",
    0, -0.66, 38, GOLD
  );

  await add(exactHours);

  await at(6, 0.68);

  const exactNote = text(
    "Keep the exact fraction for the cost.",
    0, -0.88, 26, MUTED
  );

  await add(exactNote);

  await at(6, 0.80);
  await pulse(zeroMinutes);

  await at(6, 0.90);

  await screen(
    heading("Average wait for every arrival"),

    text("One clerk", 0, 0.56, 30, MUTED),
    text("22.5 minutes", 0, 0.28, 51, WHITE),

    arrow(0, 0.05, 0, -0.20, GREEN),

    text("Two clerks", 0, -0.39, 30, MUTED),
    text("≈ 1.23 minutes", 0, -0.69, 51, GREEN)
  );

  // ------------------------------------------------------------
  // 7 — Convert waiting time into hourly waiting cost.
  // ------------------------------------------------------------

  await until(S(7));

  const costRule = [
    text("Arrivals per hour", 0, 0.49, 34, CYAN),
    text("× Average waiting hours", 0, 0.13, 36, WHITE),
    text("× Cost per waiting hour", 0, -0.23, 36, GOLD),
    text("= Waiting cost per hour", 0, -0.69, 40, GREEN)
  ];

  await screen(
    heading("How much does waiting cost?"),
    costRule
  );

  await at(7, 0.19);

  const oldHour = text(
    "22.5 / 60 = 3/8 hour",
    0, 0.45, 40, WHITE
  );

  await screen(
    heading("One clerk"),
    oldHour
  );

  await at(7, 0.34);

  const oldWork = text(
    "6 × 3/8 = 18/8 = 9/4",
    0, 0.10, 41, CYAN
  );

  await add(
    oldWork,
    text("Customer-hours of waiting per hour",
      0, -0.16, 26, MUTED)
  );

  await at(7, 0.49);

  const oldCost = result(
    "9/4 × 4 = 9 coins/hour",
    -0.66, GREEN, 43
  );

  await add(oldCost);

  await at(7, 0.60);

  const newHour = text(
    "Average wait = 9/440 hour",
    0, 0.45, 38, WHITE
  );

  await screen(
    heading("Two clerks"),
    newHour
  );

  await at(7, 0.73);

  const newWork = text(
    "6 × 9/440 = 54/440",
    0, 0.10, 41, CYAN
  );

  await add(
    newWork,
    text("Customer-hours of waiting per hour",
      0, -0.16, 26, MUTED)
  );

  await at(7, 0.85);

  const newCostFraction = text(
    "54/440 × 4 = 216/440",
    0, -0.44, 38, WHITE
  );

  await add(newCostFraction);

  await at(7, 0.94);

  const newCost = result(
    "≈ 0.49 coins/hour",
    -0.82, GREEN, 43
  );

  await add(newCost);

  // ------------------------------------------------------------
  // 8 — Compare waiting savings with the added wage.
  // ------------------------------------------------------------

  await until(S(8));

  const deskOne = costBar(9, 0, 0.37, "One clerk", 9);
  const deskTwo = costBar(0.49, 8, -0.15, "Two clerks", 9);

  const commonWage = text(
    "Existing clerk's wage is common to both plans.",
    0, -0.85, 24, MUTED
  );

  await screen(
    heading("Hourly costs that change"),
    legend(0.68),
    deskOne.title,
    deskOne.track,
    deskTwo.title,
    deskTwo.track,
    commonWage
  );

  await at(8, 0.22);
  await add(deskOne.waiting);

  await at(8, 0.34);
  await add(deskTwo.waiting);

  const deskWaitLabel = text(
    "Waiting: 0.49",
    -0.52, -0.36, 27, CYAN, W * 0.40
  );

  await add(deskWaitLabel);

  await at(8, 0.43);
  await add(deskTwo.wages);

  const deskTotal = text(
    "Total ≈ 8.49",
    0.49, -0.36, 29, WHITE, W * 0.42
  );

  await add(deskTotal);

  await at(8, 0.56);

  const savingGross = text(
    "Waiting savings: 9 − 0.49 ≈ 8.51",
    0, -0.58, 32, CYAN
  );

  await add(savingGross);

  await at(8, 0.72);

  await remove(commonWage);

  const savingNet = result(
    "8.51 − 8 ≈ 0.51 coins/hour saved",
    -0.85, GREEN, 37
  );

  await add(savingNet);

  await at(8, 0.92);

  await pulse(savingNet);

  // ------------------------------------------------------------
  // 9 — Present the bike rental case before its calculation.
  // ------------------------------------------------------------

  await until(S(9));

  const bike1 = bicycle(-0.55, 0.22, 1.05);

  const shopSign = [
    rect(0, 0.74, W * 0.76, 0.48, CYAN, PANEL),
    text("BIKE RENTAL", 0, 0.74, 32, WHITE)
  ];

  const rentalCounter = [
    ...person(0.36, 0.48, CYAN, 1.0),
    rect(0.36, 0.23, P ? 2.0 : 2.8, 0.64, CYAN, PANEL),
    text("RENTALS", 0.36, 0.23, 26, WHITE, 1.8)
  ];

  const rentalQueue = [
    ...person(-0.08, -0.14, MUTED, 0.8),
    ...person(0.20, -0.14, MUTED, 0.8),
    arrow(-0.33, -0.28, 0.37, -0.28, GOLD)
  ];

  function rentalTag(value, y, color) {
    return [rect(0, y, W * 0.89, P ? 0.68 : 0.42, color, PANEL),
      text(value, 0, y, P ? 28 : 25, color, W * 0.85)];
  }

  await screen(
    shopSign,
    bike1,
    rentalCounter,
    rentalQueue
  );

  await at(9, 0.17);

  const bikeArrival = rentalTag("6 renters arrive / hour", -0.41, CYAN);

  await add(bikeArrival);

  await at(9, 0.32);

  const bikeService = rentalTag("8 served / hour per busy attendant", -0.59, WHITE);

  await add(bikeService);

  await at(9, 0.49);
  await pulse(rentalQueue);

  await at(9, 0.60);

  const secondAttendant = person(0.78, 0.40, GOLD, 0.85);

  const bikeWage = rentalTag("Second attendant • 8 coins / hour", -0.77, GOLD);

  await add(secondAttendant, bikeWage);

  await at(9, 0.78);

  const bikeWaitPrice = rentalTag("Waiting costs 3 coins per renter-hour", -0.95, GREEN);

  await add(bikeWaitPrice);

  await at(9, 0.93);
  await pulse(bikeWage[1], bikeWaitPrice[1]);

  // ------------------------------------------------------------
  // 10 — Repeat the calculation with the new waiting cost.
  // ------------------------------------------------------------

  await until(S(10));

  const sameRates = text(
    "Same arrival and service rates",
    0, 0.53, 33, CYAN
  );

  const bikeOneWork = text(
    "One attendant: 9/4",
    0, 0.18, 39, WHITE
  );

  const bikeTwoWork = text(
    "Two attendants: 54/440",
    0, -0.16, 39, WHITE
  );

  const sameWorkNote = text(
    "Renter-hours of waiting per hour",
    0, -0.53, 29, MUTED
  );

  await screen(
    heading("Carry over the waiting hours"),
    sameRates,
    bikeOneWork,
    bikeTwoWork,
    sameWorkNote
  );

  await at(10, 0.18);

  await screen(
    heading("Bike shop: waiting costs"),
    text("3 coins per waiting hour", 0, 0.58, 36, GOLD),
    text("One attendant", 0, 0.25, 30, MUTED),
    text("9/4 × 3 = 27/4", 0, -0.02, 43, WHITE)
  );

  await at(10, 0.30);

  const bikeOldCost = result(
    "= 6.75 coins/hour",
    -0.51, CYAN, 47
  );

  await add(bikeOldCost);

  await at(10, 0.40);

  await screen(
    heading("Bike shop: two attendants"),
    text("54/440 × 3", 0, 0.43, 44, WHITE),
    text("= 162/440", 0, 0.07, 44, WHITE)
  );

  await at(10, 0.54);

  const bikeNewCost = result(
    "≈ 0.37 coins/hour",
    -0.43, CYAN, 47
  );

  await add(bikeNewCost);

  await at(10, 0.64);

  const bikeOne = costBar(6.75, 0, 0.37, "One attendant", 9);
  const bikeTwo = costBar(0.37, 8, -0.15, "Two attendants", 9);

  await screen(
    heading("Bike shop: hourly costs"),
    legend(0.68),
    bikeOne.objects,
    bikeTwo.objects,

    text("Waiting: 0.37", -0.53, -0.36,
      26, CYAN, W * 0.39),

    text("Total ≈ 8.37", 0.48, -0.36,
      28, WHITE, W * 0.42)
  );

  await at(10, 0.74);

  const bikeGross = text(
    "6.75 − 0.37 ≈ 6.38 saved on waiting",
    0, -0.59, 31, CYAN
  );

  await add(bikeGross);

  await at(10, 0.88);

  const bikeNet = result(
    "8 − 6.38 ≈ 1.62 extra coins/hour",
    -0.85, RED, 36
  );

  await add(bikeNet);

  await at(10, 0.96);
  await pulse(bikeNet);

  // ------------------------------------------------------------
  // 11 — Recap the decision rule and illustrate the application.
  // ------------------------------------------------------------

  await until(S(11));

  const ruleBox = rect(
    0, 0.39, W * 0.91, H * 0.25,
    CYAN, PANEL
  );

  const ruleText = [
    text("Hire a second clerk when", 0, 0.49, 32, WHITE),
    text("Waiting savings ≥ Added wage",
      0, 0.30, 39, GOLD)
  ];

  await screen(
    heading("The hiring decision"),
    ruleBox,
    ruleText
  );

  await at(11, 0.15);

  const deskRecap = [
    rect(0, -0.08, W * 0.91, H * 0.20, GREEN, PANEL),
    text("SERVICE DESK", 0, -0.02, 25, MUTED),
    text("Save ≈ 0.51/hour — hire",
      0, -0.15, 36, GREEN)
  ];

  await add(deskRecap);

  await at(11, 0.24);

  const bikeRecap = [
    rect(0, -0.58, W * 0.91, H * 0.20, RED, PANEL),
    text("BIKE RENTAL", 0, -0.52, 25, MUTED),
    text("Extra ≈ 1.62/hour — keep one",
      0, -0.65, 34, RED)
  ];

  await add(bikeRecap);

  await at(11, 0.35);

  const applicationFrame = rect(
    0, -0.02,
    W * 0.96,
    H * 0.91,
    BORDER,
    DARK,
    1
  );

  const applicationTitle = text(
    "SERVICE CAPACITY",
    0, 0.79, 32, CYAN
  );

  const applicationRates = text(
    "Arrivals: 6/h     •     Service: 8/h",
    0, 0.60, 27, MUTED
  );

  const leftCard = rect(
    -0.48, -0.03,
    W * 0.43,
    H * 0.48,
    BORDER,
    PANEL
  );

  const rightCard = rect(
    0.48, -0.03,
    W * 0.43,
    H * 0.48,
    GREEN,
    PANEL
  );

  const countOne = text(
    "1 CLERK", -0.48, 0.34,
    31, WHITE, W * 0.39
  );

  const countTwo = text(
    "2 CLERKS", 0.48, 0.34,
    31, WHITE, W * 0.39
  );

  const wageOne = text(
    "Added wage: 0", -0.48, 0.16,
    24, GOLD, W * 0.38
  );

  const wageTwo = text(
    "Added wage: 8", 0.48, 0.16,
    24, GOLD, W * 0.38
  );

  const delayLabelOne = text(
    "Delay chance", -0.48, -0.01,
    23, MUTED, W * 0.38
  );

  const delayLabelTwo = text(
    "Delay chance", 0.48, -0.01,
    23, MUTED, W * 0.38
  );

  const delayOne = text(
    "6/8 = 3/4", -0.48, -0.16,
    34, WHITE, W * 0.38
  );

  const delayTwo = text(
    "9/44", 0.48, -0.16,
    36, GREEN, W * 0.38
  );

  const appCostOne = text(
    "Cost: 9.00/h", -0.48, -0.36,
    29, WHITE, W * 0.38
  );

  const appCostTwo = text(
    "Cost: ≈ 8.49/h", 0.48, -0.36,
    29, GREEN, W * 0.38
  );

  const baselineNote = text(
    "Both totals exclude the existing clerk's wage.",
    0, -0.57, 24, MUTED
  );

  await screen(
    applicationFrame,
    applicationTitle,
    applicationRates,
    leftCard,
    rightCard,
    countOne,
    countTwo,
    wageOne,
    wageTwo,
    delayLabelOne,
    delayLabelTwo,
    appCostOne,
    appCostTwo,
    baselineNote
  );

  await at(11, 0.55);
  await add(delayOne);

  await at(11, 0.66);
  await add(delayTwo);

  await at(11, 0.74);
  await pulse(delayOne, delayTwo);

  await at(11, 0.81);

  const wageControl = [
    rect(0, -0.77, W * 0.82, 0.44, GOLD, PANEL),
    text("Try changing the added wage",
      0, -0.77, 27, GOLD)
  ];

  await add(wageControl);

  await at(11, 0.88);

  await pulse(wageTwo, appCostTwo);

  await at(11, 0.93);

  await screen(
    heading("Practise in the application"),

    text("Compare one clerk with two",
      0, 0.44, 37, WHITE),

    text("Change the added wage",
      0, 0.10, 37, GOLD),

    text("Watch the waiting time and hourly cost",
      0, -0.24, 34, CYAN),

    rect(0, -0.72, W * 0.86, 0.70, GREEN, PANEL),

    text("APPLICATION LINK IN THE DESCRIPTION",
      0, -0.72, 29, GREEN, W * 0.80)
  );

  // End with a clean stage.
  await until(Math.max(S(11), E(11) - 0.38));
  await clear();
}
