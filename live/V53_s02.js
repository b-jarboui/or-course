// STEP 02
export default async function (L) {
  const { M, S, E, until, play, T, P, FW, FH, C } = L;

  const BLUE = '#60A5FA';
  const GOLD = '#F6C65B';
  const TEAL = '#2DD4BF';

  const pt = (x, y) => [x, y, 0];
  const live = new Set();

  // A single, large timeline with identical minute spacing on both rows.
  const X0 = P ? -2.95 : -3.85;
  const UNIT = P ? 2.40 : 3.10;
  const X1 = X0 + UNIT;
  const X2 = X0 + 2 * UNIT;
  const END = P ? 3.45 : 5.85;

  const AXIS_Y = P ? 3.50 : 1.95;
  const R1 = P ? 1.80 : 0.72;
  const R2 = P ? -0.45 : -0.48;
  const BH = P ? 0.62 : 0.51;

  const NOTE_Y = P ? -2.95 : -2.18;
  const EVENT_OFFSET = P ? 0.69 : 0.53;
  const LABEL_X = -5.46;

  const GOLD_X = (X1 + X2) / 2;

  function text(s, size, color, x, y, bold = false, maxW = FW - 0.9) {
    const t = T(s, size, color, bold);

    if (t.getWidth() > maxW) {
      t.scale(maxW / t.getWidth());
    }

    t.moveTo(pt(x, y));
    return t;
  }

  function line(x1, y1, x2, y2, color, strokeWidth = 2) {
    return new M.Line({
      start: pt(x1, y1),
      end: pt(x2, y2),
      color,
      strokeWidth
    });
  }

  function rect(w, h, x, y, color, opacity, radius = 0.15, stroke = 2) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth: stroke
    });

    r.setFill(color, opacity);
    r.moveTo(pt(x, y));
    return r;
  }

  function circle(x, y, radius, color, opacity = 1, stroke = 2) {
    const c = new M.Circle({
      radius,
      color,
      strokeWidth: stroke
    });

    c.setFill(color, opacity);
    c.moveTo(pt(x, y));
    return c;
  }

  function enter(obj, duration = 0.55) {
    live.add(obj);
    return new M.FadeIn(obj, { runTime: duration });
  }

  function leave(obj, duration = 0.32) {
    live.delete(obj);
    return new M.FadeOut(obj, { runTime: duration });
  }

  function makeAxis() {
    const shaft = line(X0, AXIS_Y, END, AXIS_Y, C.muted, 3);

    const arrow = new M.VGroup(
      line(END - 0.15, AXIS_Y + 0.10, END, AXIS_Y, C.muted, 2.5),
      line(END - 0.15, AXIS_Y - 0.10, END, AXIS_Y, C.muted, 2.5)
    );

    const ticks = [0, 1, 2].map(n => {
      const x = X0 + n * UNIT;

      const tick = line(
        x, AXIS_Y - 0.085,
        x, AXIS_Y + 0.085,
        C.muted, 2.5
      );

      const number = text(
        String(n), P ? 25 : 23, C.ink,
        x, AXIS_Y - 0.34, true
      );

      return new M.VGroup(tick, number);
    });

    const unitLabel = text(
      'Time (minutes)', P ? 25 : 23, C.ink,
      (X0 + END) / 2,
      AXIS_Y + (P ? 0.60 : 0.44),
      true
    );

    return new M.VGroup(shaft, arrow, ...ticks, unitLabel);
  }

  function rowLabel(n, y) {
    const x = P ? X0 + 0.91 : LABEL_X;
    const ly = P ? y + 0.78 : y;

    return text(
      `Customer ${n}`,
      P ? 22 : 21, C.ink,
      x, ly, true,
      P ? 2.50 : 2.35
    );
  }

  function track(y) {
    return line(X0, y, END, y, C.muted, 1.15);
  }

  // Square-ended bars preserve exact alignment with minute marks.
  function bar(a, b, y, label, color) {
    const width = b - a;

    const body = new M.Rectangle({
      width,
      height: BH,
      color,
      strokeWidth: 2
    });

    body.setFill(color, 0.28);
    body.moveTo(pt((a + b) / 2, y));

    const labelObj = text(
      label, P ? 19 : 22, color,
      (a + b) / 2, y, true,
      Math.max(0.2, width - 0.22)
    );

    return new M.VGroup(body, labelObj);
  }

  // Arrival marks extend beyond the bars to remain clearly visible.
  function arrivalMark(x, y) {
    const h = BH / 2 + 0.14;

    const marker = line(x, y - h, x, y + h, BLUE, 4);

    const halo = circle(
      x, y + h, 0.145, BLUE, 0.13, 0
    );

    const dot = circle(
      x, y + h, 0.073, BLUE, 1, 1
    );

    return new M.VGroup(marker, halo, dot);
  }

  function eventMark(x, y, color) {
    const h = BH / 2 + 0.13;

    return new M.VGroup(
      line(x, y - h, x, y + h, color, 3),
      circle(x, y + h, 0.07, color, 1, 1)
    );
  }

  // An open-ended teal segment shows that service has begun,
  // without introducing its departure time before STEP 03.
  function continuingService() {
    const b = END - 0.23;

    const segment = bar(X2, b, R2, 'Service', TEAL);

    const arrow = new M.VGroup(
      line(b, R2, END, R2, TEAL, 3),
      line(END - 0.15, R2 + 0.12, END, R2, TEAL, 3),
      line(END - 0.15, R2 - 0.12, END, R2, TEAL, 3)
    );

    return new M.VGroup(segment, arrow);
  }

  function note(label, color = C.ink, x = 0) {
    const t = text(
      label,
      P ? 24 : 25,
      color, x, NOTE_Y, true,
      P ? FW - 1.4 : 7.2
    );

    const bg = rect(
      t.getWidth() + 0.70,
      P ? 0.82 : 0.67,
      x, NOTE_Y,
      color, 0.08, 0.16, 1.5
    );

    return new M.VGroup(bg, t);
  }

  let noteNow = null;

  async function clearNote() {
    if (noteNow) {
      await play(leave(noteNow, 0.25));
      noteNow = null;
    }
  }

  async function setNote(label, color = C.ink, x = 0) {
    await clearNote();
    noteNow = note(label, color, x);
    await play(enter(noteNow, 0.40));
  }

  // 0 — Establish the time axis and two customer rows.
  await until(S(0));

  const axis = makeAxis();

  const labels = new M.VGroup(
    rowLabel(1, R1),
    rowLabel(2, R2)
  );

  const tracks = new M.VGroup(
    track(R1),
    track(R2)
  );

  await play(
    enter(axis, 0.85),
    enter(labels, 0.70),
    enter(tracks, 0.70)
  );

  // 1 — Identify the endpoints of a customer's wait.
  await until(S(1));

  await setNote('Arrival → Service start', C.ink);

  // 2 — Customer 1 receives service from minute zero to minute two.
  await until(S(2));

  await clearNote();

  const service1 = bar(X0, X2, R1, 'Service', TEAL);
  const arrival1 = arrivalMark(X0, R1);
  const finish1 = eventMark(X2, R1, TEAL);

  const finishLabel = text(
    'Finish',
    P ? 19 : 17, TEAL,
    X2, R1 + EVENT_OFFSET,
    true, 1.65
  );

  await play(
    enter(arrival1, 0.55),
    enter(service1, 0.85)
  );

  await play(
    enter(finish1, 0.5),
    enter(finishLabel, 0.5)
  );

  await setNote('0 + 2 = 2 minutes', TEAL);

  // 3 — The second customer arrives at minute one.
  await until(S(3));

  await clearNote();

  const arrival2 = arrivalMark(X1, R2);

  const arrivalLabel = text(
    'Arrival',
    P ? 19 : 17, BLUE,
    X1, R2 - EVENT_OFFSET,
    true, UNIT - 0.15
  );

  await play(
    enter(arrival2, 0.55),
    enter(arrivalLabel, 0.55)
  );

  await setNote('Waiting begins', GOLD);

  // 4 — Customer 1 finishes exactly when customer 2 starts service.
  await until(S(4));

  await clearNote();

  const waiting2 = bar(X1, X2, R2, 'Waiting', GOLD);

  const alignment = new M.DashedLine({
    start: pt(X2, R1 - BH / 2 - 0.04),
    end: pt(X2, R2 + BH / 2 + 0.04),
    color: TEAL,
    strokeWidth: 2.3
  });

  const service2 = continuingService();
  const start2 = eventMark(X2, R2, TEAL);

  const startLabel = text(
    'Service start',
    P ? 18 : 17, TEAL,
    X2, R2 - EVENT_OFFSET,
    true, UNIT - 0.12
  );

  // First reveal the completed wait.
  await play(
    enter(waiting2, 0.75),
    enter(alignment, 0.75)
  );

  // Then begin service, with no gap between the two bars.
  await play(
    enter(service2, 0.70),
    enter(start2, 0.50),
    enter(startLabel, 0.50)
  );

  // 5 — Present the question without hiding the timeline.
  await until(S(5));

  const CARD_W = P ? 6.65 : 7.35;
  const CARD_H = P ? 1.54 : 1.03;
  const CARD_Y = NOTE_Y;

  const RING_X = CARD_W / 2 - (P ? 0.86 : 0.70);
  const RING_Y = CARD_Y;
  const RING_R = P ? 0.43 : 0.34;

  const promptX = P ? -0.70 : -0.57;

  const cardBG = rect(
    CARD_W, CARD_H,
    0, CARD_Y,
    GOLD, 0.075, 0.21, 2
  );

  const turnHeading = text(
    'YOUR TURN',
    P ? 23 : 18, GOLD,
    promptX,
    CARD_Y + (P ? 0.39 : 0.23),
    true, CARD_W - 2.1
  );

  const question = text(
    'How long is the wait?',
    P ? 22 : 23, C.ink,
    promptX,
    CARD_Y - (P ? 0.16 : 0.20),
    true, CARD_W - 2.0
  );

  const quizCard = new M.VGroup(
    cardBG, turnHeading, question
  );

  await play(enter(quizCard, 0.55));

  await play(
    new M.Indicate(waiting2, {
      color: GOLD,
      runTime: 0.90
    })
  );

  // 6 — Seven-second countdown.
  // Seven independent arc sections avoid moving or regrouping
  // objects that are already present in the scene.
  await until(S(6));

  const ringTrack = circle(
    RING_X, RING_Y,
    RING_R, C.muted, 0, 1.5
  );

  function ringSection(k) {
    const gap = 0.075;
    const span = 2 * Math.PI / 7;

    // Proceed clockwise from twelve o'clock.
    const a0 = Math.PI / 2 - k * span - gap / 2;
    const a1 = Math.PI / 2 - (k + 1) * span + gap / 2;

    const pieces = [];
    const samples = 12;

    for (let j = 0; j < samples; j++) {
      const a = a0 + (a1 - a0) * j / samples;
      const b = a0 + (a1 - a0) * (j + 1) / samples;

      pieces.push(
        line(
          RING_X + RING_R * Math.cos(a),
          RING_Y + RING_R * Math.sin(a),
          RING_X + RING_R * Math.cos(b),
          RING_Y + RING_R * Math.sin(b),
          GOLD, 4
        )
      );
    }

    return new M.VGroup(...pieces);
  }

  const sections = Array.from(
    { length: 7 },
    (_, k) => ringSection(k)
  );

  function countdownNumber(n) {
    return text(
      String(n), P ? 27 : 22, GOLD,
      RING_X, RING_Y,
      true, RING_R * 1.35
    );
  }

  const counter = countdownNumber(7);
  const countdownStart = S(6);

  await play(
    enter(ringTrack, 0.20),
    ...sections.map(section => enter(section, 0.20)),
    enter(counter, 0.20)
  );

  // Absolute narration times prevent animation-duration drift.
  for (let elapsed = 1; elapsed <= 6; elapsed++) {
    await until(countdownStart + elapsed);

    await play(
      leave(sections[elapsed - 1], 0.20),
      new M.Transform(
        counter,
        countdownNumber(7 - elapsed),
        { runTime: 0.20 }
      )
    );
  }

  await until(countdownStart + 7);

  // If the narration includes extra silence, clear the expired ring
  // at exactly seven seconds. Otherwise remove it with the question.
  if (S(7) > countdownStart + 7.35) {
    await play(
      leave(sections[6], 0.20),
      leave(counter, 0.20),
      leave(ringTrack, 0.20)
    );
  }

  // 7 — Reveal the subtraction method.
  await until(S(7));

  const quizObjects = [
    quizCard,
    ringTrack,
    counter,
    ...sections
  ].filter(obj => live.has(obj));

  if (quizObjects.length) {
    await play(
      ...quizObjects.map(obj => leave(obj, 0.32))
    );
  }

  // Center the calculation beneath the gold waiting interval.
  const FORMULA_W = P ? 5.95 : 5.90;

  const FORMULA_X = Math.max(
    -FW / 2 + FORMULA_W / 2 + 0.45,
    Math.min(
      FW / 2 - FORMULA_W / 2 - 0.45,
      GOLD_X
    )
  );

  function formulaCard(parts, size = 25, subLabel = null) {
    const gap = 0.13;
    const h = subLabel ? (P ? 1.26 : 0.95) : (P ? 0.88 : 0.70);

    const texts = parts.map(([s, color]) =>
      T(s, size, color, true)
    );

    const total =
      texts.reduce((sum, t) => sum + t.getWidth(), 0) +
      gap * (texts.length - 1);

    const factor = Math.min(1, (FORMULA_W - 0.50) / total);

    if (factor < 1) {
      texts.forEach(t => t.scale(factor));
    }

    const width =
      texts.reduce((sum, t) => sum + t.getWidth(), 0) +
      gap * (texts.length - 1);

    let left = FORMULA_X - width / 2;
    const textY = NOTE_Y + (subLabel ? 0.17 : 0);

    texts.forEach(t => {
      const w = t.getWidth();
      t.moveTo(pt(left + w / 2, textY));
      left += w + gap;
    });

    const bg = rect(
      FORMULA_W, h,
      FORMULA_X, NOTE_Y,
      GOLD, 0.075, 0.18, 1.8
    );

    const children = [bg, ...texts];

    if (subLabel) {
      children.push(
        text(
          subLabel,
          P ? 18 : 17, C.ink,
          FORMULA_X, NOTE_Y - 0.25,
          false, FORMULA_W - 0.35
        )
      );
    }

    return new M.VGroup(...children);
  }

  let calculation = formulaCard([
    ['Service start', TEAL],
    ['−', C.ink],
    ['Arrival', BLUE]
  ], P ? 23 : 25);

  await play(enter(calculation, 0.55));

  // 8 — Calculate the exact waiting time.
  await until(S(8));

  await play(leave(calculation, 0.25));

  calculation = formulaCard([
    ['2', TEAL],
    ['−', C.ink],
    ['1', BLUE],
    ['=', C.ink],
    ['1 minute', GOLD]
  ], P ? 30 : 32);

  await play(
    enter(calculation, 0.65),
    new M.Indicate(waiting2, {
      color: GOLD,
      runTime: 0.95
    })
  );

  // 9 — Highlight the shared boundary at minute two.
  await until(S(9));

  const handoffHalo = circle(
    X2, R2,
    P ? 0.44 : 0.37,
    TEAL, 0.075, 2.6
  );

  await play(
    enter(handoffHalo, 0.50),
    new M.Indicate(alignment, {
      color: TEAL,
      runTime: 0.95
    })
  );

  // 10 — Waiting has ended, even though service continues.
  await until(S(10));

  await play(
    leave(handoffHalo, 0.35),
    leave(calculation, 0.35)
  );

  calculation = formulaCard([
    ['2', TEAL],
    ['−', C.ink],
    ['1', BLUE],
    ['=', C.ink],
    ['1 minute', GOLD]
  ], P ? 30 : 30, 'Wait ends when service starts');

  await play(
    enter(calculation, 0.55),
    new M.Indicate(service2, {
      color: TEAL,
      runTime: 1.05
    })
  );

  // 11 — Retain the complete timeline and the waiting-time result.
  // Do not reveal customer 2's departure before the next step.
  await until(S(11));

  await until(Math.max(S(11), E(11) - 0.65));

  // Clean transition: remove every remaining scene object.
  if (live.size) {
    await play(
      ...Array.from(live, obj =>
        new M.FadeOut(obj, { runTime: 0.60 })
      )
    );
    live.clear();
  }
}
