// STEP 02
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // V72 — Keep the Midnight Queue
  // Illustrative clock positions represent morning, midnight and its vicinity.
  // The customer counts and waiting times follow the narration exactly.
  // Browser rendering has not been tested against the live engine.

  const cyan = C.cyan;
  const pink = C.pink || '#F472B6';
  const gold = C.amber;
  const green = C.green;
  const violet = C.violet;
  const ink = C.ink;
  const muted = C.muted;

  const pt = (x, y) => [x, y, 0];

  function text(s, x, y, size = 22, color = ink, bold = false, maxw = FW - 1.2) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxw) t.scale(maxw / t.getWidth());
    t.moveTo(pt(x, y));
    return t;
  }

  function line(x1, y1, x2, y2, color = muted, strokeWidth = 2) {
    return new M.Line({
      start: pt(x1, y1),
      end: pt(x2, y2),
      color,
      strokeWidth
    });
  }

  function circle(x, y, r, color, opacity = 1) {
    const c = new M.Circle({
      radius: r,
      color,
      strokeWidth: 1.5
    });
    c.setFill(color, opacity);
    c.moveTo(pt(x, y));
    return c;
  }

  function box(x, y, w, h, color, opacity = 0.95, stroke = 2) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: Math.min(0.16, h / 4),
      color,
      strokeWidth: stroke
    });
    r.setFill(C.card, opacity);
    r.moveTo(pt(x, y));
    return r;
  }

  function person(x, y, color, scale = 1) {
    const s = scale;

    const head = circle(
      x, y + 0.59 * s, 0.21 * s, color
    );

    const body = new M.RoundedRectangle({
      width: 0.58 * s,
      height: 0.65 * s,
      cornerRadius: 0.17 * s,
      color,
      strokeWidth: 1.5
    });

    body.setFill(color, 0.92);
    body.moveTo(pt(x, y + 0.06 * s));

    return new M.VGroup(
      line(
        x - 0.13 * s, y - 0.20 * s,
        x - 0.16 * s, y - 0.58 * s,
        color, 5
      ),
      line(
        x + 0.13 * s, y - 0.20 * s,
        x + 0.16 * s, y - 0.58 * s,
        color, 5
      ),
      body,
      head
    );
  }

  // ------------------------------------------------------------
  // Shared stage geometry.
  // The same service desk remains throughout both examples.
  // ------------------------------------------------------------

  const sx = P ? 0.65 : 1;
  const ps = P ? 0.87 : 1.05;

  const sceneY = P ? -0.65 : -0.85;
  const deskX = -4.65 * sx;
  const serviceX = -2.30 * sx;

  const q1 = -0.05 * sx;
  const q2 = 1.90 * sx;
  const q3 = 3.85 * sx;

  const entryX = P ? 3.42 : 5.75;

  const labelY = sceneY - 1.13;
  const trackY = sceneY - 0.78;
  const modeY = P ? 5.10 : 2.57;

  const deskW = P ? 1.43 : 2.05;

  const clerk = person(
    deskX, sceneY + 0.25, cyan, ps
  );

  const counter = box(
    deskX, sceneY - 0.43,
    deskW, 0.83, cyan, 1
  );

  const counterTop = new M.RoundedRectangle({
    width: deskW + 0.12,
    height: 0.15,
    cornerRadius: 0.05,
    color: cyan,
    strokeWidth: 1
  });

  counterTop.setFill(cyan, 0.95);
  counterTop.moveTo(pt(deskX, sceneY));

  const counterText = text(
    'SERVICE',
    deskX, sceneY - 0.43,
    P ? 14 : 18, cyan, true,
    deskW - 0.18
  );

  const desk = new M.VGroup(
    clerk,
    counter,
    counterTop,
    counterText
  );

  // Large analog clock; independent hands remain transformable.
  const clockX = 0;
  const clockY = P ? 3.30 : 1.43;
  const clockR = P ? 1.08 : 0.77;

  const face = new M.Circle({
    radius: clockR,
    color: muted,
    strokeWidth: 2.5
  });

  face.setFill(C.card, 0.96);
  face.moveTo(pt(clockX, clockY));

  const clockTicks = Array.from({ length: 12 }, (_, i) => {
    const a = Math.PI / 2 - i * Math.PI / 6;
    const ro = clockR * 0.88;
    const ri = clockR * (i % 3 === 0 ? 0.70 : 0.79);

    return line(
      clockX + Math.cos(a) * ri,
      clockY + Math.sin(a) * ri,
      clockX + Math.cos(a) * ro,
      clockY + Math.sin(a) * ro,
      i % 3 === 0 ? ink : muted,
      i % 3 === 0 ? 3 : 1.5
    );
  });

  const clockFace = new M.VGroup(face, ...clockTicks);

  function makeHands(hour, minute) {
    const ha = Math.PI / 2 - (hour + minute / 60) * Math.PI / 6;
    const ma = Math.PI / 2 - minute * Math.PI / 30;

    return new M.VGroup(
      line(
        clockX, clockY,
        clockX + Math.cos(ha) * clockR * 0.48,
        clockY + Math.sin(ha) * clockR * 0.48,
        ink, 5
      ),
      line(
        clockX, clockY,
        clockX + Math.cos(ma) * clockR * 0.73,
        clockY + Math.sin(ma) * clockR * 0.73,
        cyan, 3.5
      ),
      circle(clockX, clockY, clockR * 0.075, cyan)
    );
  }

  const hands = makeHands(20, 0);

  let mode = null;
  let status = null;
  let result = null;

  // All replacements fade the outgoing annotation before introducing
  // its successor. The main desk remains uninterrupted.
  async function setMode(s, color = ink) {
    if (mode) {
      await play(new M.FadeOut(mode, { runTime: 0.30 }));
    }

    mode = text(
      s, 0, modeY,
      P ? 30 : 28, color, true,
      FW - 1.30
    );

    await play(new M.FadeIn(mode, { runTime: 0.45 }));
  }

  async function setStatus(s, color = cyan) {
    if (status) {
      await play(new M.FadeOut(status, { runTime: 0.25 }));
    }

    status = text(
      s, deskX, labelY,
      P ? 17 : 20, color, true,
      P ? 1.60 : 2.15
    );

    await play(new M.FadeIn(status, { runTime: 0.40 }));
  }

  // Landscape annotation lives beside the clock.
  // Portrait annotation sits below the complete service-desk scene.
  const resultX = P ? 0 : 4.45;
  const resultY = P ? -3.55 : 1.35;
  const resultW = P ? 6.05 : 3.65;
  const resultH = P ? 1.75 : 1.57;

  function resultCard(heading, value, color, detail = '') {
    const r = box(
      resultX, resultY,
      resultW, resultH,
      color
    );

    const parts = [
      r,
      text(
        heading,
        resultX, resultY + resultH * 0.30,
        P ? 20 : 18, muted, true,
        resultW - 0.40
      ),
      text(
        value,
        resultX, resultY + 0.01,
        P ? 36 : 31, color, true,
        resultW - 0.42
      )
    ];

    if (detail) {
      parts.push(
        text(
          detail,
          resultX, resultY - resultH * 0.32,
          P ? 19 : 15, ink, false,
          resultW - 0.38
        )
      );
    }

    return new M.VGroup(...parts);
  }

  async function clearResult() {
    if (!result) return;

    await play(new M.FadeOut(result, { runTime: 0.35 }));
    result = null;
  }

  async function setResult(heading, value, color, detail = '') {
    await clearResult();

    result = resultCard(heading, value, color, detail);

    await play(new M.FadeIn(result, { runTime: 0.55 }));
  }

  function queueTrack(count) {
    const xs = count === 2 ? [q1, q2] : [q1, q2, q3];

    // A continuous line makes clear that this is one ordered queue.
    // The two-person state retains a transparent third marker so that
    // both transformation groups have the same number of children.
    const marker3 = circle(
      q3, trackY, 0.065, green,
      count === 3 ? 1 : 0
    );

    if (count === 2) {
      // Use a fully transparent stroke as well as a transparent fill.
      // A zero-opacity duplicate line is unnecessary; keep the
      // unused third marker within the bounds of the existing track.
      marker3.moveTo(pt(q2, trackY));
    }

    return new M.VGroup(
      line(
        q1 - 0.35, trackY,
        xs[xs.length - 1] + 0.35, trackY,
        pink, 2
      ),
      circle(q1, trackY, 0.065, pink),
      circle(q2, trackY, 0.065, pink),
      marker3
    );
  }

  function positionLabels() {
    return new M.VGroup(
      text(
        '1st', q1, labelY,
        P ? 19 : 23, pink, true
      ),
      text(
        '2nd', q2, labelY,
        P ? 19 : 23, pink, true
      ),
      text(
        '3rd', q3, labelY,
        P ? 19 : 23, green, true
      )
    );
  }

  function makeServiceLabel(color = gold) {
    return text(
      'In service',
      serviceX, labelY,
      P ? 15 : 19, color, true,
      P ? 1.48 : 1.95
    );
  }

  // ------------------------------------------------------------
  // 00–03: A desk which closes and opens empty.
  // ------------------------------------------------------------

  await until(S(0));

  await play(
    new M.FadeIn(desk),
    new M.FadeIn(clockFace),
    new M.FadeIn(hands)
  );

  await setMode('Beginning a new day', ink);

  await until(S(1));

  await setMode('Evening closing', muted);
  await setStatus('Closed', muted);

  // No customers remain when this desk closes.
  await play(
    new M.Transform(hands, makeHands(0, 0), {
      runTime: 0.9
    })
  );

  await play(
    new M.Transform(hands, makeHands(8, 0), {
      runTime: 1.15
    })
  );

  await setMode('Morning opening', cyan);
  await setStatus('Clerk free', green);

  // A customer arrives at an empty desk and begins service immediately.
  const firstCustomer = person(
    entryX, sceneY, green, ps
  );

  let serviceLabel = null;

  await until(S(2));

  await play(
    new M.FadeIn(firstCustomer, { runTime: 0.50 })
  );

  await play(
    new M.Transform(
      firstCustomer,
      person(serviceX, sceneY, green, ps),
      { runTime: 1.35 }
    )
  );

  await setStatus('Serving', cyan);

  serviceLabel = makeServiceLabel(green);

  await play(new M.FadeIn(serviceLabel));

  await until(S(3));

  await setResult(
    'WAITING TIME',
    '0 minutes',
    green,
    'Arrival → service begins'
  );

  await play(
    new M.Indicate(result.submobjects[2], {
      color: green
    })
  );

  // ------------------------------------------------------------
  // 04–07: The real overnight desk does not clear its queue.
  // ------------------------------------------------------------

  await until(S(4));

  await play(
    new M.FadeOut(firstCustomer),
    new M.FadeOut(serviceLabel),
    new M.FadeOut(result)
  );

  serviceLabel = null;
  result = null;

  await setMode('Overnight desk', cyan);

  // Rewind to the evening, then approach midnight.
  await play(
    new M.Transform(hands, makeHands(18, 0), {
      runTime: 0.65
    })
  );

  await play(
    new M.Transform(hands, makeHands(23, 58), {
      runTime: 1.15
    })
  );

  await setMode('Just before midnight', gold);

  let busyCustomer = person(
    serviceX, sceneY, gold, ps
  );

  serviceLabel = makeServiceLabel(gold);

  await play(
    new M.FadeIn(busyCustomer),
    new M.FadeIn(serviceLabel)
  );

  await setStatus('Still serving', cyan);

  let waiting1 = person(q1, sceneY, pink, ps);
  let waiting2 = person(q2, sceneY, pink, ps);
  let track = queueTrack(2);

  let waitingLabel = text(
    'Waiting line',
    (q1 + q2) / 2, labelY,
    P ? 18 : 21, pink, true
  );

  await until(S(5));

  await play(
    new M.LaggedStart(
      [
        new M.FadeIn(waiting1),
        new M.FadeIn(waiting2)
      ],
      { lagRatio: 0.30, runTime: 1.05 }
    ),
    new M.FadeIn(track),
    new M.FadeIn(waitingLabel)
  );

  await setResult(
    'QUEUE',
    '2 waiting',
    pink,
    'Clerk is still busy'
  );

  // Only the clock changes here.
  // The clerk, customer in service and both waiting customers remain.
  await play(
    new M.Transform(hands, makeHands(0, 0), {
      runTime: 1.2
    })
  );

  await setMode('Midnight · new day', gold);

  // The new arrival joins behind both existing waiting customers.
  let newcomer = person(
    entryX, sceneY, green, ps
  );

  await until(S(6));

  await setMode('Just after midnight', gold);

  await play(
    new M.Transform(hands, makeHands(0, 2), {
      runTime: 0.65
    }),
    new M.FadeIn(newcomer)
  );

  await play(
    new M.Transform(
      newcomer,
      person(q3, sceneY, green, ps),
      { runTime: 1.30 }
    ),
    new M.Transform(
      track,
      queueTrack(3),
      { runTime: 1.30 }
    )
  );

  await setResult(
    'PEOPLE WAITING',
    '2 + 1 = 3',
    gold,
    'The queue carries forward'
  );

  let positions = null;
  let thirdHalo = null;

  await until(S(7));

  await play(
    new M.FadeOut(waitingLabel, { runTime: 0.35 })
  );

  waitingLabel = null;
  positions = positionLabels();

  thirdHalo = new M.RoundedRectangle({
    width: P ? 1.03 : 1.40,
    height: P ? 1.64 : 1.97,
    cornerRadius: 0.20,
    color: green,
    strokeWidth: 2.5
  });

  thirdHalo.setFill(green, 0.055);
  thirdHalo.moveTo(pt(
    q3,
    sceneY - 0.14
  ));

  await play(
    new M.FadeIn(positions),
    new M.Create(thirdHalo)
  );

  await play(
    new M.Indicate(positions.submobjects[2], {
      color: green
    })
  );

  // ------------------------------------------------------------
  // 08–09: Counterfactual — incorrectly clearing the desk.
  // ------------------------------------------------------------

  await until(S(8));

  await setMode('What if we cleared the queue?', gold);

  // Brief rewind to the moment before the new arrival.
  await play(
    new M.Transform(hands, makeHands(0, 0), {
      runTime: 0.65
    }),
    new M.FadeOut(thirdHalo),
    new M.FadeOut(positions),
    new M.FadeOut(result)
  );

  thirdHalo = null;
  positions = null;
  result = null;

  // Return the same newcomer to the arrival point.
  // Do not replace this person with a different customer.
  await play(
    new M.Transform(
      newcomer,
      person(entryX, sceneY, green, ps),
      { runTime: 0.80 }
    )
  );

  // Fade away the existing workload to represent the artificial reset.
  await play(
    new M.FadeOut(busyCustomer, { runTime: 0.65 }),
    new M.FadeOut(waiting1, { runTime: 0.65 }),
    new M.FadeOut(waiting2, { runTime: 0.65 }),
    new M.FadeOut(track, { runTime: 0.65 }),
    new M.FadeOut(serviceLabel, { runTime: 0.65 })
  );

  busyCustomer = null;
  waiting1 = null;
  waiting2 = null;
  track = null;
  serviceLabel = null;

  await setMode('Artificial empty start', gold);
  await setStatus('Clerk free', green);

  await play(
    new M.Transform(hands, makeHands(0, 2), {
      runTime: 0.60
    }),
    new M.Transform(
      newcomer,
      person(serviceX, sceneY, green, ps),
      { runTime: 1.30 }
    )
  );

  await setStatus('Serving', cyan);

  serviceLabel = makeServiceLabel(green);

  await play(new M.FadeIn(serviceLabel));

  await until(S(9));

  await setResult(
    'ARTIFICIAL WAIT',
    '0 minutes',
    gold,
    'The earlier queue was removed'
  );

  await play(
    new M.Indicate(result.submobjects[2], {
      color: gold
    })
  );

  // ------------------------------------------------------------
  // 10–11: Restore the correct queue and prepare the warm-up.
  // ------------------------------------------------------------

  await until(S(10));

  await setMode('Empty start: valid at opening', cyan);

  // Hold the opening-style state briefly, then restore the actual
  // overnight state with the same newcomer and the earlier workload.
  await play(
    new M.FadeOut(result, { runTime: 0.40 }),
    new M.FadeOut(serviceLabel, { runTime: 0.40 })
  );

  result = null;
  serviceLabel = null;

  await setMode('Overnight: keep the queue', green);

  // Move the newcomer out of the service position before restoring
  // the customer who was already being served at midnight.
  await play(
    new M.Transform(
      newcomer,
      person(entryX, sceneY, green, ps),
      { runTime: 0.95 }
    )
  );

  busyCustomer = person(
    serviceX, sceneY, gold, ps
  );

  waiting1 = person(q1, sceneY, pink, ps);
  waiting2 = person(q2, sceneY, pink, ps);

  track = queueTrack(3);
  serviceLabel = makeServiceLabel(gold);

  await play(
    new M.FadeIn(busyCustomer),
    new M.FadeIn(waiting1),
    new M.FadeIn(waiting2),
    new M.FadeIn(serviceLabel),
    new M.FadeIn(track)
  );

  await setStatus('Still serving', cyan);

  await play(
    new M.Transform(
      newcomer,
      person(q3, sceneY, green, ps),
      { runTime: 1.25 }
    )
  );

  positions = positionLabels();

  await play(new M.FadeIn(positions));

  await setResult(
    'REAL OVERNIGHT QUEUE',
    '3 waiting',
    green,
    'Midnight does not clear the line'
  );

  await until(S(11));

  // Preserve the queue while introducing the next question.
  await setMode('How much does an empty start matter?', ink);

  await setResult(
    'NEXT',
    'Early waits',
    violet,
    'Compare different starting states'
  );

  // Gentle emphasis on the existing workload, not on the clock.
  const queueOutline = new M.RoundedRectangle({
    width: q3 - q1 + (P ? 1.02 : 1.40),
    height: P ? 1.95 : 2.16,
    cornerRadius: 0.20,
    color: violet,
    strokeWidth: 2
  });

  queueOutline.setFill(violet, 0.035);

  queueOutline.moveTo(pt(
    (q1 + q3) / 2,
    sceneY - 0.20
  ));

  await play(new M.Create(queueOutline));

  // End on a completely empty stage for Step 03.
  await until(Math.max(S(11), E(11) - 0.85));

  await play(
    new M.FadeOut(
      new M.VGroup(
        desk,
        clockFace,
        hands,
        mode,
        status,
        busyCustomer,
        serviceLabel,
        waiting1,
        waiting2,
        newcomer,
        track,
        positions,
        queueOutline,
        result
      ),
      { runTime: 0.70 }
    )
  );
}
