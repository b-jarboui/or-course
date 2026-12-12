// STEP 04
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Designed from the supplied engine interface.
  // Local engine rendering has not been tested.

  const WHITE = "#F1F5F9";
  const MUTED = "#94A3B8";
  const BLUE = "#60A5FA";
  const EARLY = "#7DD3FC";
  const GOLD = "#FBBF24";
  const ORANGE = "#FB923C";
  const GREEN = "#86EFAC";
  const PANEL = "#111C2E";
  const EARLY_BG = "#142D45";
  const LATE_BG = "#342B19";
  const BORDER = "#475569";

  const visible = new Set();

  // Landscape: horizontal diamond.
  // Portrait: vertical diamond with parallel middle jobs.

  const W = P ? 3.42 : 3.48;
  const H = P ? 2.28 : 2.16;

  const POS = P
    ? {
        L: [0, 3.90],
        W: [-1.88, 0.30],
        B: [1.88, 0.30],
        I: [0, -3.30]
      }
    : {
        L: [-4.82, 0.20],
        W: [0, 1.48],
        B: [0, -1.08],
        I: [4.82, 0.20]
      };

  const formulaY = P ? -5.20 : -2.79;
  const formulaW = P ? 7.20 : 12.80;

  function text(value, x, y, height, color = WHITE, maxWidth = 10) {
    const mob = new M.Text({
      text: String(value),
      fontSize: 48,
      color
    });

    const naturalHeight = Math.max(mob.getHeight(), 0.001);
    const naturalWidth = Math.max(mob.getWidth(), 0.001);

    mob.scale(
      Math.min(
        height / naturalHeight,
        maxWidth / naturalWidth
      )
    );

    mob.moveTo([x, y, 0]);
    return mob;
  }

  function rect(x, y, w, h, stroke, fill, opacity = 1, sw = 2) {
    const mob = new M.Rectangle({
      width: w,
      height: h,
      color: stroke,
      strokeWidth: sw
    });

    mob.setFill(fill, opacity);
    mob.moveTo([x, y, 0]);

    return mob;
  }

  function line(x1, y1, x2, y2, color, width = 2) {
    return new M.Line({
      start: [x1, y1, 0],
      end: [x2, y2, 0],
      color,
      strokeWidth: width
    });
  }

  function enter(mob, duration = 0.40) {
    visible.add(mob);
    return new M.FadeIn(mob, { duration });
  }

  function leave(mob, duration = 0.30) {
    visible.delete(mob);
    return new M.FadeOut(mob, { duration });
  }

  function pulse(mob, color = GOLD, scaleFactor = 1.07) {
    return new M.Indicate(mob, {
      color,
      scaleFactor,
      duration: 0.80
    });
  }

  function pulses(mobs, color = GOLD, scaleFactor = 1.07) {
    return mobs.map(mob => pulse(mob, color, scaleFactor));
  }

  // ------------------------------------------------------------
  // Build the project network.
  // ------------------------------------------------------------

  const jobs = {};

  function makeJob(id, name, duration, es, ef, ls, lf, color) {
    const [x, y] = POS[id];

    const job = {
      id,
      name,
      duration,
      es,
      ef,
      ls,
      lf,
      color,
      x,
      y,
      base: [],
      cells: {}
    };

    job.panel = rect(
      x, y, W, H,
      color, PANEL, 1, 2.7
    );

    job.title = text(
      `${id}  ·  ${name}`,
      x,
      y + H * 0.385,
      0.255,
      color,
      W - 0.34
    );

    job.durationText = text(
      `Duration: ${duration} ${duration === 1 ? "day" : "days"}`,
      x,
      y + H * 0.235,
      0.185,
      WHITE,
      W - 0.34
    );

    const separator = line(
      x - W / 2 + 0.13,
      y + H * 0.125,
      x + W / 2 - 0.13,
      y + H * 0.125,
      BORDER,
      1.2
    );

    job.base.push(
      job.panel,
      job.title,
      job.durationText,
      separator
    );

    const cw = (W - 0.34) / 2;
    const ch = H * 0.273;

    const leftX = x - cw / 2 - 0.045;
    const rightX = x + cw / 2 + 0.045;

    const earlyY = y - H * 0.035;
    const lateY = y - H * 0.345;

    function makeCell(key, label, value, cx, cy, latest) {
      const color = latest ? GOLD : EARLY;
      const fill = latest ? LATE_BG : EARLY_BG;

      const background = rect(
        cx, cy, cw, ch,
        latest ? "#876626" : "#315875",
        fill,
        1,
        1.35
      );

      const labelMob = text(
        label,
        cx,
        cy + ch * 0.245,
        0.137,
        color,
        cw - 0.15
      );

      const valueMob = text(
        value,
        cx,
        cy - ch * 0.135,
        0.285,
        color,
        cw - 0.20
      );

      const cell = {
        background,
        label: labelMob,
        value: valueMob,
        x: cx,
        y: cy,
        w: cw,
        h: ch
      };

      job.cells[key] = cell;

      job.base.push(background, labelMob);

      if (key !== "LS") {
        job.base.push(valueMob);
      }
    }

    makeCell("ES", "Earliest start", es, leftX, earlyY, false);
    makeCell("EF", "Earliest finish", ef, rightX, earlyY, false);
    makeCell("LS", "Latest start", ls, leftX, lateY, true);
    makeCell("LF", "Latest finish", lf, rightX, lateY, true);

    jobs[id] = job;
    return job;
  }

  const layout = makeJob(
    "L", "Layout",
    2, 0, 2, 0, 2,
    WHITE
  );

  const wiring = makeJob(
    "W", "Wiring",
    4, 2, 6, 2, 6,
    BLUE
  );

  const benches = makeJob(
    "B", "Benches",
    3, 2, 5, 3, 6,
    ORANGE
  );

  const inspection = makeJob(
    "I", "Inspection",
    1, 6, 7, 6, 7,
    WHITE
  );

  const orderedJobs = [
    layout,
    wiring,
    benches,
    inspection
  ];

  function dependency(from, to, color) {
    let start;
    let end;

    if (P) {
      const direction = to.x >= from.x ? 1 : -1;

      if (from.id === "L") {
        start = [
          from.x + direction * W * 0.27,
          from.y - H / 2 - 0.07,
          0
        ];

        end = [
          to.x,
          to.y + H / 2 + 0.07,
          0
        ];
      } else {
        start = [
          from.x,
          from.y - H / 2 - 0.07,
          0
        ];

        end = [
          to.x + direction * -W * 0.27,
          to.y + H / 2 + 0.07,
          0
        ];
      }
    } else {
      const direction = to.y >= from.y ? 1 : -1;

      start = [
        from.x + W / 2 + 0.07,
        from.y + direction * H * 0.23,
        0
      ];

      end = [
        to.x - W / 2 - 0.07,
        to.y - direction * H * 0.23,
        0
      ];
    }

    return new M.Arrow({
      start,
      end,
      color,
      strokeWidth: 2.8,
      tipLength: 0.17,
      tipWidth: 0.14,
      buff: 0
    });
  }

  const arrowLW = dependency(layout, wiring, BLUE);
  const arrowLB = dependency(layout, benches, ORANGE);
  const arrowWI = dependency(wiring, inspection, BLUE);
  const arrowBI = dependency(benches, inspection, ORANGE);

  const arrows = [
    arrowLW,
    arrowLB,
    arrowWI,
    arrowBI
  ];

  // ------------------------------------------------------------
  // Reusable teaching strip.
  // ------------------------------------------------------------

  const strip = rect(
    0,
    formulaY,
    formulaW,
    P ? 0.83 : 0.68,
    "#40516A",
    PANEL,
    1,
    1.4
  );

  let currentMessage = null;
  let currentFocus = null;

  function message(value, color = WHITE, height = 0.29) {
    const next = text(
      value,
      0,
      formulaY,
      height,
      color,
      formulaW - 0.42
    );

    const animations = [];

    if (currentMessage) {
      animations.push(leave(currentMessage, 0.23));
    }

    animations.push(enter(next, 0.40));
    currentMessage = next;

    return animations;
  }

  function focus(job) {
    const animations = [];

    if (currentFocus) {
      animations.push(leave(currentFocus, 0.25));
    }

    if (job) {
      currentFocus = rect(
        job.x,
        job.y,
        W + 0.11,
        H + 0.11,
        GOLD,
        PANEL,
        0,
        3.1
      );

      animations.push(enter(currentFocus, 0.30));
    } else {
      currentFocus = null;
    }

    return animations;
  }

  function cellOutline(cell, color) {
    return rect(
      cell.x,
      cell.y,
      cell.w + 0.045,
      cell.h + 0.045,
      color,
      PANEL,
      0,
      3.0
    );
  }

  function revealLatestStart(job) {
    return enter(job.cells.LS.value, 0.45);
  }

  const benchESOutline = cellOutline(benches.cells.ES, EARLY);
  const benchLSOutline = cellOutline(benches.cells.LS, GOLD);

  // ------------------------------------------------------------
  // 00 — Organise the results.
  // ------------------------------------------------------------

  await until(S(0));

  await play(
    ...arrows.map(mob => enter(mob, 0.65)),
    ...orderedJobs.flatMap(job =>
      job.base.map(mob => enter(mob, 0.65))
    ),
    enter(strip),
    ...message("Compare the four jobs", WHITE)
  );

  // ------------------------------------------------------------
  // 01 — Look at the latest-time cells.
  // ------------------------------------------------------------

  await until(S(1));

  await play(
    ...orderedJobs.flatMap(job => [
      pulse(job.cells.LS.background, GOLD, 1.015),
      pulse(job.cells.LF.background, GOLD, 1.015)
    ]),
    ...message("Latest start  ·  Latest finish", GOLD)
  );

  // ------------------------------------------------------------
  // 02 — Define latest finish.
  // ------------------------------------------------------------

  await until(S(2));

  await play(
    ...orderedJobs.map(job =>
      pulse(job.cells.LF.value, GOLD, 1.12)
    ),
    ...message(
      "Latest finish = last safe finishing time",
      GOLD
    )
  );

  // ------------------------------------------------------------
  // 03 — Define latest start.
  // ------------------------------------------------------------

  await until(S(3));

  await play(
    ...orderedJobs.map(job =>
      pulse(job.cells.LS.label, GOLD, 1.035)
    ),
    ...message(
      "Latest start = last safe starting time",
      GOLD
    )
  );

  // ------------------------------------------------------------
  // 04 — Ask how latest start is calculated.
  // ------------------------------------------------------------

  await until(S(4));

  await play(
    ...orderedJobs.map(job =>
      pulse(job.cells.LS.background, GOLD, 1.015)
    ),
    ...message("How do we find the latest start?", WHITE)
  );

  // ------------------------------------------------------------
  // 05 — Introduce the subtraction rule.
  // ------------------------------------------------------------

  await until(S(5));

  await play(
    ...message(
      "Latest start = Latest finish − Duration",
      GOLD,
      P ? 0.255 : 0.31
    ),
    ...orderedJobs.map(job =>
      pulse(job.durationText, WHITE, 1.035)
    )
  );

  // ------------------------------------------------------------
  // 06 — Begin with inspection.
  // ------------------------------------------------------------

  await until(S(6));

  await play(
    ...focus(inspection),
    pulse(inspection.title, WHITE),
    ...message("Begin with inspection", WHITE)
  );

  // ------------------------------------------------------------
  // 07 — Inspection: latest finish 7, duration 1.
  // ------------------------------------------------------------

  await until(S(7));

  await play(
    pulse(inspection.cells.LF.value, GOLD, 1.13),
    pulse(inspection.durationText, WHITE),
    ...message("Inspection:  7 − 1", GOLD, 0.36)
  );

  // ------------------------------------------------------------
  // 08 — Seven minus one equals six.
  // ------------------------------------------------------------

  await until(S(8));

  await play(
    ...message("7 − 1 = 6", GOLD, 0.40),
    revealLatestStart(inspection)
  );

  // ------------------------------------------------------------
  // 09 — Inspection's latest start is six.
  // ------------------------------------------------------------

  await until(S(9));

  await play(
    pulse(inspection.cells.LS.value, GOLD, 1.15),
    ...message("Inspection · Latest start = 6", GOLD)
  );

  // ------------------------------------------------------------
  // 10 — Move backwards to wiring.
  // ------------------------------------------------------------

  await until(S(10));

  await play(
    ...focus(wiring),
    pulse(wiring.title, BLUE),
    pulse(arrowWI, GOLD, 1.0),
    ...message("Next: wiring", BLUE)
  );

  // ------------------------------------------------------------
  // 11 — Six minus four equals two.
  // ------------------------------------------------------------

  await until(S(11));

  await play(
    pulse(wiring.cells.LF.value, GOLD, 1.12),
    pulse(wiring.durationText, WHITE),
    ...message("6 − 4 = 2", GOLD, 0.40),
    revealLatestStart(wiring)
  );

  // ------------------------------------------------------------
  // 12 — Wiring's latest start is two.
  // ------------------------------------------------------------

  await until(S(12));

  await play(
    pulse(wiring.cells.LS.value, GOLD, 1.15),
    ...message("Wiring · Latest start = 2", GOLD)
  );

  // ------------------------------------------------------------
  // 13 — Move to benches.
  // ------------------------------------------------------------

  await until(S(13));

  await play(
    ...focus(benches),
    pulse(benches.title, ORANGE),
    pulse(arrowBI, GOLD, 1.0),
    ...message("Next: benches", ORANGE)
  );

  // ------------------------------------------------------------
  // 14 — Six minus three equals three.
  // ------------------------------------------------------------

  await until(S(14));

  await play(
    pulse(benches.cells.LF.value, GOLD, 1.12),
    pulse(benches.durationText, WHITE),
    ...message("6 − 3 = 3", GOLD, 0.40),
    revealLatestStart(benches)
  );

  // ------------------------------------------------------------
  // 15 — Benches' latest start is three.
  // ------------------------------------------------------------

  await until(S(15));

  await play(
    pulse(benches.cells.LS.value, GOLD, 1.15),
    ...message("Benches · Latest start = 3", GOLD)
  );

  // ------------------------------------------------------------
  // 16 — Layout's latest finish is two.
  // ------------------------------------------------------------

  await until(S(16));

  await play(
    ...focus(layout),
    pulse(layout.title, WHITE),
    pulse(layout.cells.LF.value, GOLD, 1.15),
    ...message("Layout · Latest finish = 2", GOLD)
  );

  // ------------------------------------------------------------
  // 17 — Layout needs two days.
  // ------------------------------------------------------------

  await until(S(17));

  await play(
    pulse(layout.durationText, WHITE, 1.08),
    ...message("Layout:  2 − 2", GOLD, 0.36)
  );

  // ------------------------------------------------------------
  // 18 — Two minus two equals zero.
  // ------------------------------------------------------------

  await until(S(18));

  await play(
    ...message("2 − 2 = 0", GOLD, 0.40),
    revealLatestStart(layout)
  );

  // ------------------------------------------------------------
  // 19 — Layout must start at time zero.
  // ------------------------------------------------------------

  await until(S(19));

  await play(
    pulse(layout.cells.LS.value, GOLD, 1.15),
    ...message("Layout must start at time 0", GOLD)
  );

  // ------------------------------------------------------------
  // 20 — Compare all four latest starts.
  // ------------------------------------------------------------

  await until(S(20));

  await play(
    ...focus(null),
    ...orderedJobs.map(job =>
      pulse(job.cells.LS.value, GOLD, 1.13)
    ),
    ...message("All four latest starts", GOLD)
  );

  // ------------------------------------------------------------
  // 21 — Zero, two, three and six.
  // ------------------------------------------------------------

  await until(S(21));

  await play(
    ...message(
      "L: 0     W: 2     B: 3     I: 6",
      GOLD,
      0.36
    ),
    ...orderedJobs.map(job =>
      pulse(job.cells.LS.value, GOLD, 1.10)
    )
  );

  // ------------------------------------------------------------
  // 22 — Notice the bench job.
  // ------------------------------------------------------------

  await until(S(22));

  await play(
    ...focus(benches),
    pulse(benches.title, ORANGE, 1.06),
    ...message("Look more closely at benches", ORANGE)
  );

  // ------------------------------------------------------------
  // 23 — Earliest start 2, latest start 3.
  // ------------------------------------------------------------

  await until(S(23));

  await play(
    enter(benchESOutline),
    enter(benchLSOutline),
    pulse(benches.cells.ES.value, EARLY, 1.14),
    pulse(benches.cells.LS.value, GOLD, 1.14),
    ...message(
      "Earliest start: 2     Latest start: 3",
      ORANGE,
      0.30
    )
  );

  // ------------------------------------------------------------
  // 24 — Benches need not start immediately.
  // ------------------------------------------------------------

  await until(S(24));

  await play(
    pulse(layout.cells.EF.value, EARLY, 1.12),
    pulse(benches.cells.LS.value, GOLD, 1.14),
    ...message("Benches may start on day 3", ORANGE)
  );

  // ------------------------------------------------------------
  // 25 — The other jobs have equal start times.
  // ------------------------------------------------------------

  await until(S(25));

  const equalJobs = [
    layout,
    wiring,
    inspection
  ];

  await play(
    ...focus(null),
    leave(benchESOutline),
    leave(benchLSOutline),
    ...equalJobs.flatMap(job => [
      pulse(job.cells.ES.value, EARLY, 1.12),
      pulse(job.cells.LS.value, GOLD, 1.12)
    ]),
    ...message(
      "Layout: 0 = 0    Wiring: 2 = 2    Inspection: 6 = 6",
      WHITE,
      P ? 0.225 : 0.29
    )
  );

  // ------------------------------------------------------------
  // 26 — Those jobs cannot delay their starts.
  // ------------------------------------------------------------

  await until(S(26));

  await play(
    ...equalJobs.map(job =>
      pulse(job.cells.LS.value, GOLD, 1.12)
    ),
    pulse(arrowLW, GOLD, 1.0),
    pulse(arrowWI, GOLD, 1.0),
    ...message(
      "Layout, wiring and inspection cannot start later",
      WHITE,
      P ? 0.235 : 0.29
    )
  );

  // ------------------------------------------------------------
  // 27 — Recap the forward pass.
  // ------------------------------------------------------------

  await until(S(27));

  await play(
    ...orderedJobs.flatMap(job => [
      pulse(job.cells.ES.value, EARLY, 1.08),
      pulse(job.cells.EF.value, EARLY, 1.08)
    ]),
    ...message(
      "Forward pass → Earliest times",
      EARLY,
      0.32
    )
  );

  // ------------------------------------------------------------
  // 28 — Recap the backward pass.
  // ------------------------------------------------------------

  await until(S(28));

  await play(
    ...[inspection, wiring, benches, layout].flatMap(job => [
      pulse(job.cells.LS.value, GOLD, 1.08),
      pulse(job.cells.LF.value, GOLD, 1.08)
    ]),
    ...message(
      "Backward pass → Latest times",
      GOLD,
      0.32
    )
  );

  // ------------------------------------------------------------
  // 29 — Prepare the learner for total float.
  // ------------------------------------------------------------

  await until(S(29));

  await play(
    ...focus(benches),
    enter(benchESOutline),
    enter(benchLSOutline),
    pulse(benches.cells.ES.value, EARLY, 1.15),
    pulse(benches.cells.LS.value, GOLD, 1.15),
    ...message(
      "How much spare time is available?",
      ORANGE,
      0.31
    )
  );

  // Preserve the complete network until the final transition.
  // Do not reveal the float calculation before the next step.

  await until(Math.max(S(29), E(29) - 0.45));

  const remaining = Array.from(visible);

  if (remaining.length) {
    await play(
      ...remaining.map(mob => leave(mob, 0.42))
    );
  }

  await until(E(29));
}
