// STEP 03
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // V33 — Work Back from Opening
  // Standalone scene designed from the supplied narration.
  // All 31 sentence beats are synchronized individually.
  // Local engine rendering has not been verified.

  const WHITE = "#F1F5F9";
  const MUTED = "#94A3B8";
  const BLUE = "#38BDF8";
  const ORANGE = "#FB923C";
  const GOLD = "#FACC15";
  const DARK = "#101C2E";
  const COOL = "#183349";
  const WARM = "#352D19";
  const BORDER = "#52647A";

  const X = P ? 2.58 : 4.65;
  const Y = P ? 2.70 : 1.30;
  const NW = P ? 2.18 : 3.42;
  const NH = P ? 2.72 : 2.12;

  const openingY = P ? 4.78 : 2.77;
  const formulaY = P ? -4.85 : -2.78;

  const visible = new Set();

  const pt = (x, y) => [x, y, 0];

  function text(str, size, color, x, y, maxW, maxH) {
    const t = new M.Text({
      text: String(str),
      fontSize: size,
      color
    });

    let scale = 1;

    if (maxW && t.getWidth() > maxW) {
      scale = Math.min(scale, maxW / t.getWidth());
    }

    if (maxH && t.getHeight() > maxH) {
      scale = Math.min(scale, maxH / t.getHeight());
    }

    if (scale < 1) t.scale(scale);

    t.moveTo(pt(x, y));
    return t;
  }

  function rect(w, h, x, y, stroke, fill, opacity = 1, sw = 2) {
    const r = new M.Rectangle({
      width: w,
      height: h,
      color: stroke,
      strokeWidth: sw
    });

    r.setFill(fill, opacity);
    r.moveTo(pt(x, y));
    return r;
  }

  function arrow(start, end, color, width = 3) {
    return new M.Arrow({
      start,
      end,
      color,
      strokeWidth: width,
      tipLength: P ? 0.14 : 0.20,
      buff: 0
    });
  }

  function fadeIn(objects) {
    return objects.filter(Boolean).map(o => {
      visible.add(o);
      return new M.FadeIn(o);
    });
  }

  function fadeOut(objects) {
    return objects.filter(o => o && visible.has(o)).map(o => {
      visible.delete(o);
      return new M.FadeOut(o);
    });
  }

  function pulse(objects, color = GOLD) {
    return objects.filter(o => o && visible.has(o)).map(o =>
      new M.Indicate(o, {
        color,
        scaleFactor: 1.035,
        duration: 0.65
      })
    );
  }

  let formulaObjects = [];

  function formula(str, color = GOLD) {
    const previous = formulaObjects;
    formulaObjects = [];

    if (!str) {
      return fadeOut(previous);
    }

    const label = text(
      str,
      P ? 32 : 34,
      color,
      0,
      formulaY,
      P ? 7.15 : 12.75,
      P ? 0.65 : 0.36
    );

    formulaObjects.push(label);

    return [
      ...fadeOut(previous),
      ...fadeIn(formulaObjects)
    ];
  }

  function makeJob(key, name, duration, es, ef, x, y, color) {
    const objects = [];

    const body = rect(
      NW, NH, x, y,
      color, DARK, 1, 2.4
    );

    objects.push(body);

    const title = text(
      key + " · " + name,
      P ? 25 : 30,
      color,
      x,
      y + NH * 0.365,
      NW - 0.24,
      NH * 0.16
    );

    const durationText = text(
      duration + (duration === 1 ? " day" : " days"),
      P ? 23 : 25,
      WHITE,
      x,
      y + NH * 0.205,
      NW - 0.30,
      NH * 0.115
    );

    objects.push(title, durationText);

    const labelX = x - NW * 0.325;
    const startX = x + NW * 0.065;
    const finishX = x + NW * 0.325;

    const headingY = y + NH * 0.035;
    const earliestY = y - NH * 0.145;
    const latestY = y - NH * 0.355;

    const cellW = NW * 0.225;
    const cellH = NH * 0.175;

    const startHeading = text(
      "Start",
      P ? 17 : 20,
      MUTED,
      startX,
      headingY,
      cellW + 0.06,
      NH * 0.095
    );

    const finishHeading = text(
      "Finish",
      P ? 17 : 20,
      MUTED,
      finishX,
      headingY,
      cellW + 0.06,
      NH * 0.095
    );

    const earliestLabel = text(
      "Earliest",
      P ? 18 : 21,
      MUTED,
      labelX,
      earliestY,
      NW * 0.31,
      NH * 0.10
    );

    const latestLabel = text(
      "Latest",
      P ? 18 : 21,
      GOLD,
      labelX,
      latestY,
      NW * 0.31,
      NH * 0.10
    );

    const esBox = rect(
      cellW, cellH, startX, earliestY,
      BORDER, COOL, 0.9, 1.1
    );

    const efBox = rect(
      cellW, cellH, finishX, earliestY,
      BORDER, COOL, 0.9, 1.1
    );

    const lsBox = rect(
      cellW, cellH, startX, latestY,
      GOLD, WARM, 0.65, 1.2
    );

    const lfBox = rect(
      cellW, cellH, finishX, latestY,
      GOLD, WARM, 0.65, 1.2
    );

    const esText = text(
      es,
      P ? 29 : 31,
      MUTED,
      startX,
      earliestY,
      cellW * 0.75,
      cellH * 0.72
    );

    const efText = text(
      ef,
      P ? 29 : 31,
      MUTED,
      finishX,
      earliestY,
      cellW * 0.75,
      cellH * 0.72
    );

    const lsBlank = text(
      "–",
      P ? 26 : 28,
      MUTED,
      startX,
      latestY,
      cellW * 0.7,
      cellH * 0.65
    );

    const lfBlank = text(
      "–",
      P ? 26 : 28,
      MUTED,
      finishX,
      latestY,
      cellW * 0.7,
      cellH * 0.65
    );

    const earliestObjects = [
      startHeading,
      finishHeading,
      earliestLabel,
      esBox,
      efBox,
      esText,
      efText
    ];

    const latestObjects = [
      latestLabel,
      lsBox,
      lfBox,
      lsBlank,
      lfBlank
    ];

    objects.push(...earliestObjects);

    return {
      key,
      name,
      duration,
      x,
      y,
      color,
      body,
      title,
      durationText,
      objects,
      latestObjects,
      earliestLabel,
      latestLabel,
      esText,
      efText,
      lsBox,
      lfBox,
      lsBlank,
      lfBlank,
      lsText: null,
      lfText: null,
      startX,
      finishX,
      latestY,
      cellW,
      cellH
    };
  }

  function revealLatest(job, type, value) {
    const isStart = type === "start";
    const property = isStart ? "lsText" : "lfText";
    const blank = isStart ? job.lsBlank : job.lfBlank;
    const oldValue = job[property];

    const number = text(
      value,
      P ? 34 : 36,
      GOLD,
      isStart ? job.startX : job.finishX,
      job.latestY,
      job.cellW * 0.78,
      job.cellH * 0.76
    );

    job[property] = number;

    return [
      ...fadeOut([blank, oldValue]),
      ...fadeIn([number])
    ];
  }

  const layout = makeJob(
    "L", "Layout", 2, 0, 2,
    -X, 0, WHITE
  );

  const wiring = makeJob(
    "W", "Wiring", 4, 2, 6,
    0, Y, BLUE
  );

  const benches = makeJob(
    "B", "Benches", 3, 2, 5,
    0, -Y, ORANGE
  );

  const inspection = makeJob(
    "I", "Inspection", 1, 6, 7,
    X, 0, WHITE
  );

  const jobs = [layout, wiring, benches, inspection];

  function connection(a, b, color) {
    const dy = Math.sign(b.y - a.y);

    const start = pt(
      a.x + NW / 2 + 0.045,
      a.y + dy * NH * 0.16
    );

    const end = pt(
      b.x - NW / 2 - 0.045,
      b.y - dy * NH * 0.16
    );

    const forward = arrow(start, end, color, 2.7);
    const backward = arrow(end, start, GOLD, 3.6);

    return { forward, backward, start, end };
  }

  const LW = connection(layout, wiring, BLUE);
  const LB = connection(layout, benches, ORANGE);
  const WI = connection(wiring, inspection, BLUE);
  const BI = connection(benches, inspection, ORANGE);

  const edges = [LW, LB, WI, BI];

  let activeReverse = [];

  function reverseSignals(selected) {
    const animations = [];

    for (const edge of activeReverse) {
      if (!selected.includes(edge)) {
        animations.push(...fadeOut([edge.backward]));
        animations.push(...fadeIn([edge.forward]));
      }
    }

    for (const edge of selected) {
      if (!activeReverse.includes(edge)) {
        animations.push(...fadeOut([edge.forward]));
        animations.push(...fadeIn([edge.backward]));
      }
    }

    activeReverse = selected.slice();
    return animations;
  }

  const openingBox = rect(
    P ? 4.30 : 4.70,
    P ? 0.76 : 0.45,
    0,
    openingY,
    GOLD,
    WARM,
    0.95,
    2
  );

  const openingText = text(
    "LABORATORY OPENS · DAY 7",
    P ? 26 : 28,
    GOLD,
    0,
    openingY,
    P ? 3.95 : 4.38,
    P ? 0.44 : 0.28
  );

  // 00 — We know the laboratory can open after seven days.
  await until(S(0));
  await play(
    ...fadeIn(edges.map(e => e.forward)),
    ...fadeIn(jobs.flatMap(j => j.objects)),
    ...fadeIn([openingBox, openingText])
  );

  // 01 — But must every team start as early as possible?
  await until(S(1));
  await play(
    ...pulse(jobs.map(j => j.esText), WHITE),
    ...formula("Must every job start as early as possible?", WHITE)
  );

  // 02 — Perhaps some teams can start later without delaying the opening.
  await until(S(2));
  await play(
    ...fadeIn(jobs.flatMap(j => j.latestObjects)),
    ...pulse([openingBox]),
    ...formula("Find the latest safe times")
  );

  // 03 — To answer this question, we begin at the end.
  await until(S(3));
  await play(
    ...pulse([openingText, inspection.body]),
    ...formula("Begin at the project finish")
  );

  // 04 — Look at the inspection job on the right.
  await until(S(4));
  await play(
    ...pulse([inspection.body, inspection.title])
  );

  // 05 — We want inspection to finish no later than day seven.
  await until(S(5));
  await play(
    ...revealLatest(inspection, "finish", 7),
    ...pulse([openingText, inspection.lfBox]),
    ...formula("Inspection: latest finish = 7")
  );

  // 06 — Inspection needs one full day.
  await until(S(6));
  await play(
    ...pulse([inspection.durationText]),
    ...formula("Latest finish − Duration")
  );

  // 07 — Seven minus one equals six.
  await until(S(7));
  await play(
    ...pulse([inspection.lfText, inspection.durationText]),
    ...formula("7 − 1 = 6")
  );

  // 08 — So inspection must start no later than day six.
  await until(S(8));
  await play(
    ...revealLatest(inspection, "start", 6),
    ...pulse([inspection.lsBox]),
    ...formula("Inspection: latest start = 6")
  );

  // 09 — Now follow the blue arrow backwards to wiring.
  await until(S(9));
  await play(
    ...reverseSignals([WI]),
    ...pulse([wiring.title], BLUE),
    ...formula("Inspection  →  Wiring")
  );

  // 10 — Wiring must finish before inspection can begin.
  await until(S(10));
  await play(
    ...pulse([
      inspection.lsText,
      WI.backward,
      wiring.lfBox
    ]),
    ...formula("Wiring must finish before inspection starts", WHITE)
  );

  // 11 — Its latest finish is therefore six.
  await until(S(11));
  await play(
    ...revealLatest(wiring, "finish", 6),
    ...pulse([inspection.lsText]),
    ...formula("Wiring: latest finish = 6")
  );

  // 12 — Wiring needs four days.
  await until(S(12));
  await play(
    ...reverseSignals([]),
    ...pulse([wiring.durationText], BLUE),
    ...formula("Wiring: duration = 4 days", BLUE)
  );

  // 13 — Six minus four equals two.
  await until(S(13));
  await play(
    ...pulse([wiring.lfText, wiring.durationText]),
    ...formula("6 − 4 = 2")
  );

  // 14 — So wiring must start by day two.
  await until(S(14));
  await play(
    ...revealLatest(wiring, "start", 2),
    ...pulse([wiring.lsBox]),
    ...formula("Wiring: latest start = 2")
  );

  // 15 — In the same way, benches must finish by day six.
  await until(S(15));
  await play(
    ...reverseSignals([BI]),
    ...revealLatest(benches, "finish", 6),
    ...pulse([inspection.lsText]),
    ...formula("Benches: latest finish = 6")
  );

  // 16 — The bench job needs three days.
  await until(S(16));
  await play(
    ...reverseSignals([]),
    ...pulse([benches.durationText], ORANGE),
    ...formula("Benches: duration = 3 days", ORANGE)
  );

  // 17 — Six minus three equals three.
  await until(S(17));
  await play(
    ...pulse([benches.lfText, benches.durationText]),
    ...formula("6 − 3 = 3")
  );

  // 18 — So benches must start by day three.
  await until(S(18));
  await play(
    ...revealLatest(benches, "start", 3),
    ...pulse([benches.lsBox]),
    ...formula("Benches: latest start = 3")
  );

  // 19 — Now look at the layout job.
  await until(S(19));
  await play(
    ...pulse([layout.body, layout.title]),
    ...formula("Now work back to layout", WHITE)
  );

  // 20 — Two arrows leave this job.
  await until(S(20));
  await play(
    ...pulse([LW.forward, LB.forward]),
    ...formula("Layout has two following jobs", WHITE)
  );

  // Small travelling-number signals placed in the clear
  // gaps between the layout and its two following jobs.
  function signal(edge, value, color) {
    const x = (edge.start[0] + edge.end[0]) / 2;
    const y = (edge.start[1] + edge.end[1]) / 2;

    const r = P ? 0.205 : 0.255;

    const circle = new M.Circle({
      radius: r,
      color,
      strokeWidth: 2
    });

    circle.setFill(DARK, 1);
    circle.moveTo(pt(x, y));

    const number = text(
      value,
      P ? 26 : 30,
      color,
      x,
      y,
      r * 1.3,
      r * 1.4
    );

    return [circle, number];
  }

  const signalTwo = signal(LW, 2, BLUE);
  const signalThree = signal(LB, 3, ORANGE);

  // 21 — Wiring needs the layout finished by day two.
  await until(S(21));
  await play(
    ...reverseSignals([LW]),
    ...fadeIn(signalTwo),
    ...pulse([wiring.lsText], BLUE),
    ...formula("Wiring needs layout finished by day 2", BLUE)
  );

  // 22 — Benches need the layout finished by day three.
  await until(S(22));
  await play(
    ...reverseSignals([LW, LB]),
    ...fadeIn(signalThree),
    ...pulse([benches.lsText], ORANGE),
    ...formula("Benches need layout finished by day 3", ORANGE)
  );

  // 23 — Which time must the layout team respect?
  await until(S(23));
  await play(
    ...pulse([signalTwo[0], signalThree[0]]),
    ...formula("Which deadline: 2 or 3?", WHITE)
  );

  // 24 — Day two, because wiring cannot wait until day three.
  await until(S(24));
  await play(
    ...reverseSignals([LW]),
    ...pulse([
      signalTwo[0],
      signalTwo[1],
      wiring.lsText
    ], BLUE),
    ...formula("Day 2 — wiring cannot wait until day 3", BLUE)
  );

  // 25 — So we choose the smaller number.
  await until(S(25));
  await play(
    ...pulse([signalTwo[1]]),
    ...formula("min(2, 3) = 2")
  );

  // 26 — The latest finish of layout is two.
  await until(S(26));
  await play(
    ...reverseSignals([]),
    ...fadeOut([...signalTwo, ...signalThree]),
    ...revealLatest(layout, "finish", 2),
    ...pulse([layout.lfBox]),
    ...formula("Layout: latest finish = 2")
  );

  // 27 — This calculation is called the backward pass.
  await until(S(27));
  await play(
    ...pulse([
      inspection.latestLabel,
      wiring.latestLabel,
      benches.latestLabel,
      layout.latestLabel
    ]),
    ...formula("BACKWARD PASS")
  );

  // 28 — We move backwards from the opening day.
  await until(S(28));
  await play(
    ...reverseSignals([WI, BI, LW, LB]),
    ...pulse([openingText]),
    ...formula("Work backwards from the opening day")
  );

  // 29 — Remember: when several jobs follow one job,
  // choose the smallest latest start.
  await until(S(29));
  await play(
    ...reverseSignals([LW, LB]),
    ...pulse([
      wiring.lsText,
      benches.lsText,
      layout.lfText
    ]),
    ...formula(
      P
        ? "Choose the smallest latest start"
        : "Latest finish = Smallest following latest start"
    )
  );

  // 30 — Next, we will complete the latest-time
  // calculation for every job.
  // Leave layout's latest start unknown until Step 04.
  await until(S(30));
  await play(
    ...reverseSignals([]),
    ...pulse([layout.lsBox, layout.lsBlank]),
    ...formula("Next: complete the latest times", WHITE)
  );

  // Fade out all remaining objects near the end.
  await until(Math.max(S(30), E(30) - 0.65));

  await play(
    ...fadeOut(Array.from(visible))
  );
}
