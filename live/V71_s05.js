// STEP 05
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const BLUE = C.cyan;
  const GOLD = C.amber;
  const GREEN = C.green;
  const PINK = C.pink || '#F472B6';
  const RED = C.red || '#FB7185';
  const VIOLET = C.violet || '#A78BFA';

  const pos = (x, y) => [x, y, 0];
  const fade = o => new M.FadeOut(o, { runTime: 0.35 });
  const appear = o => new M.FadeIn(o, { runTime: 0.45 });

  function text(s, size, color, x, y, maxW = FW - 1.2, bold = true) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxW) t.scale(maxW / t.getWidth());
    t.moveTo(pos(x, y));
    return t;
  }

  function rect(x, y, w, h, color, opacity = 0.92, fill = C.card) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.15,
      color,
      strokeWidth: 2
    });
    r.setFill(fill, opacity);
    r.moveTo(pos(x, y));
    return r;
  }

  function line(x1, y1, x2, y2, color, width = 2) {
    return new M.Line({
      start: pos(x1, y1),
      end: pos(x2, y2),
      color,
      strokeWidth: width
    });
  }

  function dot(x, y, radius, color, opacity = 1) {
    const d = new M.Dot({ point: pos(x, y), radius, color });
    d.setFill(color, opacity);
    return d;
  }

  function badge(s, color, x, y, size = 19) {
    const p = pill(s, color, size);
    if (p.getWidth() > FW - 1.2) p.scale((FW - 1.2) / p.getWidth());
    p.moveTo(pos(x, y));
    return p;
  }

  const remove = async (...objects) => {
    const valid = objects.filter(Boolean);
    if (valid.length) await play(...valid.map(fade));
  };

  // ------------------------------------------------------------
  // CALENDAR: two different events can occupy the same minute.
  // ------------------------------------------------------------

  const CAL_Y = P ? 2.55 : 1.48;
  const X4 = P ? -1.85 : -2.65;
  const X7 = -X4;
  const CARD_W = P ? 3.15 : 3.70;
  const DEP_Y = CAL_Y - 1.02;
  const ARR_Y = CAL_Y - 2.02;

  function calendarBase() {
    return new M.VGroup(
      text('Future-event calendar', 27, C.ink, 0, CAL_Y + 0.85),
      line(-FW * 0.37, CAL_Y, FW * 0.37, CAL_Y, C.muted, 3),

      line(X4, CAL_Y - 0.10, X4, CAL_Y + 0.10, GOLD, 3),
      line(X7, CAL_Y - 0.10, X7, CAL_Y + 0.10, BLUE, 3),

      dot(X4, CAL_Y, 0.23, GOLD, 0.15),
      dot(X4, CAL_Y, 0.095, GOLD),
      dot(X7, CAL_Y, 0.23, BLUE, 0.15),
      dot(X7, CAL_Y, 0.095, BLUE),

      text('4', 31, GOLD, X4, CAL_Y + 0.38),
      text('7', 31, BLUE, X7, CAL_Y + 0.38),

      line(X4, CAL_Y - 0.14, X4, ARR_Y + 0.38, C.muted, 1),
      line(X7, CAL_Y - 0.14, X7, ARR_Y + 0.38, C.muted, 1),

      text('Minutes', 17, C.muted, 0, CAL_Y - 0.29)
    );
  }

  function eventCard(kind, job, x, y, color) {
    return new M.VGroup(
      rect(x, y, CARD_W, 0.80, color, 0.13, color),
      dot(x - CARD_W / 2 + 0.23, y, 0.065, color),
      text(
        `${kind} · Job ${job}`,
        22,
        color,
        x + 0.09,
        y,
        CARD_W - 0.55
      )
    );
  }

  function sharedMinuteOutline() {
    const r = rect(
      X4,
      (DEP_Y + ARR_Y) / 2,
      CARD_W + 0.24,
      1.99,
      GREEN,
      0
    );
    return r;
  }

  // 0 — Move arrival 3 from minute seven to minute four.
  await until(S(0));

  let calendar = calendarBase();
  let departure = eventCard('Departure', 1, X4, DEP_Y, GOLD);
  let arrival = eventCard('Arrival', 3, X7, ARR_Y, BLUE);

  await play(
    appear(calendar),
    appear(departure),
    appear(arrival)
  );

  await until(S(0) + Math.max(0, (E(0) - S(0)) * 0.35));

  await play(
    new M.Transform(
      arrival,
      eventCard('Arrival', 3, X4, ARR_Y, BLUE),
      { pathArc: 0.18, runTime: 1.3 }
    )
  );

  let shared = sharedMinuteOutline();
  let sameTime = badge(
    'Same minute',
    GREEN,
    0,
    P ? -1.02 : -1.78,
    21
  );

  await play(new M.Create(shared), appear(sameTime));

  // ------------------------------------------------------------
  // SERVICE DESK: one chair and exactly one waiting space.
  // ------------------------------------------------------------

  const DX = P ? 1.76 : 2.18;
  const CHAIR_X = -DX;
  const QUEUE_X = DX;
  const DESK_Y = P ? 0.75 : 0.24;
  const SLOT_W = P ? 3.13 : 3.80;
  const SLOT_H = P ? 2.20 : 1.98;
  const JOB_Y = DESK_Y - 0.28;
  const JOB_W = P ? 2.55 : 2.75;
  const CLOCK_Y = DESK_Y + 1.63;
  const NOTE_Y = P ? -1.55 : -1.46;
  const RING_Y = P ? -2.95 : -2.27;
  const ENTRY_Y = P ? -1.55 : -1.57;

  const colors = {
    1: VIOLET,
    2: BLUE,
    3: PINK
  };

  function deskSlot(x, label, color) {
    const outer = rect(x, DESK_Y, SLOT_W, SLOT_H, color, 0.94);

    const divider = line(
      x - SLOT_W / 2 + 0.24,
      DESK_Y + 0.27,
      x + SLOT_W / 2 - 0.24,
      DESK_Y + 0.27,
      color,
      1
    );

    const socket = rect(
      x,
      JOB_Y,
      JOB_W + 0.16,
      0.96,
      C.muted,
      0.035,
      color
    );

    return new M.VGroup(
      outer,
      divider,
      socket,
      text(label, 23, color, x, DESK_Y + 0.67, SLOT_W - 0.35)
    );
  }

  function serviceDesk() {
    return new M.VGroup(
      deskSlot(CHAIR_X, 'Clerk · chair', BLUE),
      deskSlot(QUEUE_X, 'Queue · 1 space', PINK)
    );
  }

  function job(n, x, y) {
    const color = colors[n];

    return new M.VGroup(
      rect(x, y, JOB_W, 0.80, color, 0.18, color),
      rect(x - JOB_W / 2 + 0.40, y, 0.46, 0.56, color, 0.28, color),
      line(
        x - JOB_W / 2 + 0.27, y + 0.10,
        x - JOB_W / 2 + 0.53, y + 0.10,
        color, 2
      ),
      line(
        x - JOB_W / 2 + 0.27, y - 0.06,
        x - JOB_W / 2 + 0.53, y - 0.06,
        color, 2
      ),
      text(`Job ${n}`, 25, color, x + 0.19, y, JOB_W - 0.89)
    );
  }

  function clockLabel(s, color = GOLD) {
    return badge(s, color, 0, CLOCK_Y, 23);
  }

  let desk = null;
  let clock = null;
  let j1 = null;
  let j2 = null;
  let j3 = null;
  let note = null;

  // 1 — Inspect the fully occupied desk immediately before minute 4.
  await until(S(1));
  await remove(calendar, departure, arrival, shared, sameTime);

  desk = serviceDesk();
  clock = clockLabel('Just before minute 4');
  j1 = job(1, CHAIR_X, JOB_Y);
  j2 = job(2, QUEUE_X, JOB_Y);

  await play(
    appear(desk),
    appear(clock),
    appear(j1),
    appear(j2)
  );

  // 2 — Ask the learner to choose the event order.
  await until(S(2));

  note = text(
    'YOUR TURN',
    25,
    GOLD,
    0,
    NOTE_Y + 0.25
  );

  let question = text(
    'Arrival or departure first?',
    20,
    C.ink,
    0,
    NOTE_Y - 0.16
  );

  await play(appear(note), appear(question));

  // 3 — Seven-second countdown.
  // If narration has a shorter pause, fit the countdown to its window.
  await until(S(3));

  const ringR = P ? 0.55 : 0.40;
  const slices = [];

  for (let k = 0; k < 7; k++) {
    const segments = [];

    for (let j = 0; j < 4; j++) {
      const a = Math.PI / 2 - 2 * Math.PI * (k + j / 4) / 7;
      const b = Math.PI / 2 - 2 * Math.PI * (k + (j + 0.79) / 4) / 7;

      segments.push(line(
        ringR * Math.cos(a),
        RING_Y + ringR * Math.sin(a),
        ringR * Math.cos(b),
        RING_Y + ringR * Math.sin(b),
        GOLD,
        4
      ));
    }

    slices.push(new M.VGroup(...segments));
  }

  let count = text('7', 25, GOLD, 0, RING_Y);

  await play(
    ...slices.map(appear),
    appear(count)
  );

  const countdownLength = Math.min(
    7,
    Math.max(0.7, S(4) - S(3) - 0.25)
  );

  for (let k = 1; k < 7; k++) {
    await until(S(3) + countdownLength * k / 7);

    await play(
      new M.FadeOut(slices[k - 1], { runTime: 0.18 }),
      new M.Transform(
        count,
        text(String(7 - k), 25, GOLD, 0, RING_Y),
        { runTime: 0.18 }
      )
    );
  }

  // 4 — Correct order: departure first, then the waiting job advances.
  await until(S(4));

  await remove(note, question, count, slices[6], clock);

  clock = clockLabel('Minute 4 · departure first', GREEN);
  await play(appear(clock));

  await play(
    new M.Transform(
      j1,
      job(1, CHAIR_X, ENTRY_Y),
      { runTime: 0.70 }
    )
  );

  await play(fade(j1));
  j1 = null;

  await play(
    new M.Transform(
      j2,
      job(2, CHAIR_X, JOB_Y),
      { runTime: 1.0 }
    )
  );

  // 5 — Arrival second: the waiting space is now available.
  await until(S(5));

  await remove(clock);

  clock = clockLabel('Minute 4 · arrival second', BLUE);
  j3 = job(3, QUEUE_X, ENTRY_Y);

  await play(appear(clock), appear(j3));

  await play(
    new M.Transform(
      j3,
      job(3, QUEUE_X, JOB_Y),
      { runTime: 1.0 }
    )
  );

  note = badge('Space available', GREEN, 0, NOTE_Y, 20);
  await play(appear(note));

  // 6 — Replay the alternative ordering.
  // Restore the earlier state before testing the arriving job.
  await until(S(6));

  await remove(note, clock, j3);
  j3 = null;

  clock = clockLabel('Alternative · arrival first', RED);
  j1 = job(1, CHAIR_X, JOB_Y);

  await play(
    new M.Transform(
      j2,
      job(2, QUEUE_X, JOB_Y),
      { runTime: 0.8 }
    ),
    appear(clock)
  );

  await play(appear(j1));

  j3 = job(3, QUEUE_X, ENTRY_Y);
  await play(appear(j3));

  note = badge('Turned away', RED, CHAIR_X, NOTE_Y, 20);

  const fullChair = rect(
    CHAIR_X, JOB_Y, JOB_W + 0.24, 1.03, RED, 0
  );

  const fullQueue = rect(
    QUEUE_X, JOB_Y, JOB_W + 0.24, 1.03, RED, 0
  );

  await play(
    new M.Create(fullChair),
    new M.Create(fullQueue),
    appear(note)
  );

  await play(
    new M.Indicate(j3, { color: RED }),
    new M.Indicate(note, { color: RED })
  );

  await play(fade(j3));
  j3 = null;

  // ------------------------------------------------------------
  // TIMELINE: return to the departure-first run.
  // ------------------------------------------------------------

  const TL = P ? 6.55 : 10.90;
  const LEFT = -TL / 2;
  const AXIS_Y = P ? 2.75 : 1.55;
  const ROW2 = P ? 1.15 : 0.40;
  const ROW3 = P ? -0.15 : -0.58;
  const FORM_Y = P ? -2.05 : -1.91;
  const BAR_H = P ? 0.86 : 0.69;

  const tx = minute => LEFT + (minute - 4) * TL / 6;

  function tick(minute) {
    const x = tx(minute);

    return new M.VGroup(
      line(x, AXIS_Y - 0.10, x, AXIS_Y + 0.10, C.muted, 2),
      text(String(minute), 22, C.ink, x, AXIS_Y + 0.32)
    );
  }

  function timelineBase() {
    return new M.VGroup(
      text(
        'Departure-first run',
        24,
        GREEN,
        0,
        AXIS_Y + 0.82
      ),
      line(tx(4), AXIS_Y, tx(10), AXIS_Y, C.muted, 3),
      tick(4),
      tick(6),
      text('Minutes', 17, C.muted, 0, AXIS_Y - 0.30)
    );
  }

  function bar(a, b, y, label, color, waiting = false) {
    const w = tx(b) - tx(a) - 0.045;
    const x = (tx(a) + tx(b)) / 2;

    return new M.VGroup(
      rect(x, y, w, BAR_H, color, waiting ? 0.09 : 0.23, color),
      text(label, 21, color, x, y, w - 0.21)
    );
  }

  function eventGuide(minute, color, bottom) {
    return new M.VGroup(
      new M.DashedLine({
        start: pos(tx(minute), AXIS_Y - 0.13),
        end: pos(tx(minute), bottom),
        color,
        strokeWidth: 2
      }),
      dot(tx(minute), AXIS_Y, 0.20, color, 0.15),
      dot(tx(minute), AXIS_Y, 0.082, color)
    );
  }

  function formula(expression, label, color) {
    const w = P ? 6.45 : 6.50;

    return new M.VGroup(
      rect(0, FORM_Y, w, 1.12, color, 0.96),
      text(expression, 32, color, 0, FORM_Y + 0.19, w - 0.45),
      text(label, 18, C.ink, 0, FORM_Y - 0.27, w - 0.45)
    );
  }

  let timeline = null;
  let service2 = null;
  let wait3 = null;
  let service3 = null;
  let guide4 = null;
  let guide6 = null;
  let guide10 = null;
  let tick10 = null;
  let calculation = null;

  // 7 — Job 2 finishes at minute six.
  await until(S(7));

  await remove(
    desk, clock, j1, j2, note, fullChair, fullQueue
  );

  timeline = timelineBase();
  guide4 = eventGuide(4, GOLD, ROW3 - BAR_H / 2);
  guide6 = eventGuide(6, GOLD, ROW3 - BAR_H / 2);
  service2 = bar(4, 6, ROW2, 'Job 2 · service', BLUE);
  calculation = formula('4 + 2 = 6', 'Job 2 departure · minute 6', GOLD);

  await play(
    appear(timeline),
    appear(guide4),
    appear(guide6)
  );

  await play(appear(service2), appear(calculation));

  // 8 — Job 3 waits from minute four to minute six.
  await until(S(8));

  await remove(calculation);

  wait3 = bar(4, 6, ROW3, 'Job 3 · wait', PINK, true);
  calculation = formula('6 − 4 = 2', 'Job 3 waiting · 2 minutes', PINK);

  await play(appear(wait3), appear(calculation));

  // 9 — Job 3 starts at six and departs at ten.
  await until(S(9));

  await remove(calculation);

  tick10 = tick(10);
  guide10 = eventGuide(10, GREEN, ROW3 - BAR_H / 2);
  service3 = bar(6, 10, ROW3, 'Job 3 · service', PINK);
  calculation = formula('6 + 4 = 10', 'Job 3 departure · minute 10', GREEN);

  await play(
    appear(tick10),
    appear(guide10),
    appear(service3),
    appear(calculation)
  );

  // 10 — Emphasise the shared time and successful admission.
  await until(S(10));

  await remove(calculation);

  calculation = badge(
    'Departure first made room',
    GREEN,
    0,
    FORM_Y,
    23
  );

  await play(
    new M.Indicate(guide4, { color: GOLD }),
    appear(calculation)
  );

  // 11 — Restore job 3's original arrival at minute seven.
  await until(S(11));

  await remove(
    timeline,
    guide4,
    guide6,
    guide10,
    tick10,
    service2,
    wait3,
    service3,
    calculation
  );

  calendar = calendarBase();
  departure = eventCard('Departure', 1, X4, DEP_Y, GOLD);
  arrival = eventCard('Arrival', 3, X4, ARR_Y, BLUE);

  await play(
    appear(calendar),
    appear(departure),
    appear(arrival)
  );

  await play(
    new M.Transform(
      arrival,
      eventCard('Arrival', 3, X7, ARR_Y, BLUE),
      { pathArc: -0.18, runTime: 1.2 }
    )
  );

  note = badge(
    'Original arrival restored',
    GREEN,
    0,
    P ? -1.02 : -1.78,
    20
  );

  await play(appear(note));

  // Leave the stage empty for the next step.
  await until(Math.max(S(11), E(11) - 0.55));
  await remove(calendar, departure, arrival, note);
}
