// STEP 01
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const BLUE = '#60A5FA';
  const GREEN = C.green || '#4ADE80';
  const RED = C.red || '#FB7185';
  const INK = C.ink;
  const MUTED = C.muted;
  const CARD = C.card;
  const AMBER = C.amber;

  const v = (x, y) => [x, y, 0];

  const NOTE_Y = P ? -4.65 : -2.45;
  const NOTE_W = P ? FW - 1.1 : FW - 2.4;

  let noteNow = null;

  // All labels are fitted before entering the scene.
  function txt(s, size, color, pos, maxw = FW - 1.2, bold = true) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxw) {
      t.scale(maxw / t.getWidth());
    }
    t.moveTo(pos);
    return t;
  }

  function line(a, b, color, width = 3) {
    return new M.Line({
      start: a,
      end: b,
      color,
      strokeWidth: width
    });
  }

  function circle(x, y, r, color, width = 3, fill = 0) {
    const c = new M.Circle({
      radius: r,
      color,
      strokeWidth: width
    });
    c.setFill(color, fill);
    c.moveTo(v(x, y));
    return c;
  }

  function rect(w, h, pos, color, opacity = 0.95) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.20,
      color,
      strokeWidth: 2.5
    });
    r.setFill(CARD, opacity);
    r.moveTo(pos);
    return r;
  }

  async function replaceNote(s, color = INK, size = 25) {
    if (noteNow) {
      await play(new M.FadeOut(noteNow, { runTime: 0.25 }));
      noteNow = null;
    }

    if (!s) return;

    noteNow = txt(s, size, color, v(0, NOTE_Y), NOTE_W);
    await play(new M.FadeIn(noteNow, { runTime: 0.45 }));
  }

  // Geometric bicycle illustration.
  // Every part is positioned directly in scene coordinates.
  function bicycle(cx, cy, k, withStand = false) {
    const p = (x, y) => v(cx + x * k, cy + y * k);

    const wheelR = 0.53 * k;
    const rear = p(-0.88, -0.22);
    const front = p(0.88, -0.22);

    const seatJoint = p(-0.40, 0.53);
    const crank = p(-0.05, -0.22);
    const headTop = p(0.55, 0.52);
    const headBottom = p(0.66, 0.25);
    const seat = p(-0.48, 0.82);

    const parts = [];

    // Workshop repair stand, behind the bicycle.
    if (withStand) {
      const standColor = MUTED;

      parts.push(
        line(p(1.38, -1.14), p(1.38, 0.90), standColor, 6),
        line(p(1.38, 0.90), p(-0.33, 0.72), standColor, 5),
        line(p(1.38, -1.14), p(0.87, -1.33), standColor, 5),
        line(p(1.38, -1.14), p(1.87, -1.33), standColor, 5),
        line(p(1.38, -1.14), p(1.38, -1.41), standColor, 5)
      );

      const clamp = new M.RoundedRectangle({
        width: 0.24 * k,
        height: 0.19 * k,
        cornerRadius: 0.04 * k,
        color: AMBER,
        strokeWidth: 2
      });

      clamp.setFill(AMBER, 0.9);
      clamp.moveTo(p(-0.33, 0.72));
      parts.push(clamp);
    }

    // Wheels and hubs.
    [rear, front].forEach(q => {
      const tire = circle(q[0], q[1], wheelR, INK, 4);
      const rim = circle(q[0], q[1], wheelR * 0.84, MUTED, 1.5);

      parts.push(tire, rim);

      if (withStand) {
        for (let j = 0; j < 6; j++) {
          const a = j * Math.PI / 3;

          parts.push(
            line(
              q,
              v(
                q[0] + wheelR * 0.81 * Math.cos(a),
                q[1] + wheelR * 0.81 * Math.sin(a)
              ),
              MUTED,
              1
            )
          );
        }
      }

      parts.push(
        circle(q[0], q[1], 0.055 * k, INK, 1, 1)
      );
    });

    // Bicycle frame.
    const FRAME = BLUE;

    parts.push(
      line(rear, seatJoint, FRAME, 4.5),
      line(rear, crank, FRAME, 4.5),
      line(seatJoint, crank, FRAME, 4.5),
      line(seatJoint, headTop, FRAME, 4.5),
      line(crank, headBottom, FRAME, 4.5),
      line(headTop, headBottom, FRAME, 4.5),

      // Front fork.
      line(headBottom, front, INK, 4),

      // Seat post and saddle.
      line(seatJoint, seat, INK, 3.5),
      line(p(-0.72, 0.82), p(-0.23, 0.82), INK, 5),

      // Handlebar and stem.
      line(headTop, p(0.48, 0.82), INK, 3.5),
      line(p(0.48, 0.82), p(0.79, 0.89), INK, 3.5),
      line(p(0.79, 0.89), p(0.90, 0.76), INK, 3.5),

      // Crank and pedal.
      circle(crank[0], crank[1], 0.12 * k, INK, 2.5),
      line(crank, p(0.10, -0.40), INK, 3),
      line(p(0.00, -0.40), p(0.21, -0.40), INK, 3)
    );

    return new M.VGroup(...parts);
  }

  // Explicit arrowheads avoid dependence on optional Arrow APIs.
  function arrowHead(end, tangent, color, size = 0.19) {
    const len = Math.hypot(tangent[0], tangent[1]);
    const ux = tangent[0] / len;
    const uy = tangent[1] / len;

    const bx = end[0] - size * ux;
    const by = end[1] - size * uy;
    const wing = size * 0.50;

    return [
      line(
        end,
        v(bx - uy * wing, by + ux * wing),
        color,
        3.5
      ),
      line(
        end,
        v(bx + uy * wing, by - ux * wing),
        color,
        3.5
      )
    ];
  }

  function straightArrow(a, b, color) {
    return new M.VGroup(
      line(a, b, color, 3.5),
      ...arrowHead(
        b,
        [b[0] - a[0], b[1] - a[1]],
        color
      )
    );
  }

  // Smooth cubic Bézier loops constructed from supported Line objects.
  function curvedArrow(a, b, c, d, color, headSize = 0.18) {
    const points = [];
    const N = 40;

    for (let j = 0; j <= N; j++) {
      const t = j / N;
      const u = 1 - t;

      points.push(v(
        u * u * u * a[0] +
        3 * u * u * t * b[0] +
        3 * u * t * t * c[0] +
        t * t * t * d[0],

        u * u * u * a[1] +
        3 * u * u * t * b[1] +
        3 * u * t * t * c[1] +
        t * t * t * d[1]
      ));
    }

    const parts = [];

    for (let j = 1; j < points.length; j++) {
      parts.push(line(points[j - 1], points[j], color, 3.2));
    }

    parts.push(
      ...arrowHead(
        d,
        [d[0] - c[0], d[1] - c[1]],
        color,
        headSize
      )
    );

    return new M.VGroup(...parts);
  }

  function outcomeNode(name, pos, color, symbol) {
    const w = P ? 2.80 : 2.55;
    const h = P ? 1.05 : 1.10;

    const box = rect(w, h, pos, color);

    const iconX = pos[0] - w / 2 + 0.40;
    const labelX = pos[0] + 0.19;

    const iconBG = circle(iconX, pos[1], 0.21, color, 1.5, 0.15);
    const icon = txt(symbol, 24, color, v(iconX, pos[1]), 0.34);
    const label = txt(name, 27, color, v(labelX, pos[1]), w - 0.95);

    return new M.VGroup(box, iconBG, icon, label);
  }

  // Responsive diagram geometry.
  const INS = P ? v(0, 2.00) : v(-3.45, 0);
  const CLR = P ? v(-1.92, -1.35) : v(3.10, 1.12);
  const SCR = P ? v(1.92, -1.35) : v(3.10, -1.12);

  const IW = P ? 3.60 : 3.30;
  const IH = 1.90;
  const OW = P ? 2.80 : 2.55;
  const OH = P ? 1.05 : 1.10;

  const hero = bicycle(
    0,
    P ? 0.90 : 0.40,
    P ? 1.85 : 1.55,
    true
  );

  const insBox = rect(IW, IH, INS, BLUE);
  const miniBike = bicycle(INS[0], INS[1] + 0.29, 0.54);
  const insLabel = txt(
    'Inspection',
    26,
    BLUE,
    v(INS[0], INS[1] - 0.59),
    IW - 0.4
  );

  const inspection = new M.VGroup(insBox, miniBike, insLabel);

  const cleared = outcomeNode('Cleared', CLR, GREEN, '✓');
  const scrapped = outcomeNode('Scrapped', SCR, RED, '×');

  let passArrow;
  let scrapArrow;
  let passLabel;
  let scrapLabel;

  if (P) {
    passArrow = straightArrow(
      v(-0.86, INS[1] - IH / 2),
      v(CLR[0], CLR[1] + OH / 2),
      GREEN
    );

    scrapArrow = straightArrow(
      v(0.86, INS[1] - IH / 2),
      v(SCR[0], SCR[1] + OH / 2),
      RED
    );

    passLabel = txt('½', 37, GREEN, v(-2.08, 0.34), 0.80);
    scrapLabel = txt('¼', 37, RED, v(2.08, 0.34), 0.80);
  } else {
    passArrow = straightArrow(
      v(INS[0] + IW / 2, 0.36),
      v(CLR[0] - OW / 2, CLR[1]),
      GREEN
    );

    scrapArrow = straightArrow(
      v(INS[0] + IW / 2, -0.36),
      v(SCR[0] - OW / 2, SCR[1]),
      RED
    );

    passLabel = txt('½', 34, GREEN, v(0.04, 1.15), 0.85);
    scrapLabel = txt('¼', 34, RED, v(0.04, -1.15), 0.85);
  }

  const passBranch = new M.VGroup(passArrow, passLabel);
  const scrapBranch = new M.VGroup(scrapArrow, scrapLabel);

  // Retest loop returns to the same inspection state.
  const top = INS[1] + IH / 2;

  const retestArrow = curvedArrow(
    v(INS[0] - 0.76, top),
    v(INS[0] - 1.90, top + 1.42),
    v(INS[0] + 1.90, top + 1.42),
    v(INS[0] + 0.76, top),
    BLUE
  );

  const retestLabel = txt(
    'Retest  ¼',
    27,
    BLUE,
    v(INS[0], top + 1.38),
    P ? 3.4 : 3.6
  );

  const retest = new M.VGroup(retestArrow, retestLabel);

  // Absorbing-state self-loops.
  function exitLoop(pos, color) {
    let arrow;
    let number;

    if (P) {
      const bottom = pos[1] - OH / 2;

      arrow = curvedArrow(
        v(pos[0] - 0.53, bottom),
        v(pos[0] - 1.25, bottom - 1.50),
        v(pos[0] + 1.25, bottom - 1.50),
        v(pos[0] + 0.53, bottom),
        color
      );

      number = txt(
        '1',
        32,
        color,
        v(pos[0], bottom - 1.45),
        0.7
      );
    } else {
      const right = pos[0] + OW / 2;

      arrow = curvedArrow(
        v(right, pos[1] + 0.28),
        v(right + 1.85, pos[1] + 0.95),
        v(right + 1.85, pos[1] - 0.95),
        v(right, pos[1] - 0.28),
        color
      );

      number = txt(
        '1',
        30,
        color,
        v(right + 1.75, pos[1]),
        0.65
      );
    }

    return new M.VGroup(arrow, number);
  }

  const clearLoop = exitLoop(CLR, GREEN);
  const scrapLoop = exitLoop(SCR, RED);

  // 0 — The actual bicycle on its workshop inspection stand.
  await until(S(0));

  await play(
    new M.FadeIn(hero, { runTime: 1.4 })
  );

  await replaceNote('Ready to go back into service?', INK, 26);

  // 1 — Recall the previous lesson.
  await until(S(1));

  await replaceNote('Markov chains · Part 2', MUTED, 24);

  // 2 — The physical bicycle becomes the inspection state.
  await until(S(2));

  await play(
    new M.FadeOut(hero, { runTime: 0.55 }),
    new M.FadeOut(noteNow, { runTime: 0.35 })
  );

  noteNow = null;

  await play(
    new M.FadeIn(inspection, { runTime: 0.90 })
  );

  await replaceNote('Waiting for inspection', BLUE);

  // 3 — Immediate clearance.
  await until(S(3));

  await replaceNote('');

  await play(
    new M.LaggedStart(
      [
        new M.FadeIn(passBranch),
        new M.FadeIn(cleared)
      ],
      { lagRatio: 0.45, runTime: 1.40 }
    )
  );

  await play(
    new M.Indicate(cleared, { color: GREEN })
  );

  // 4 — Scrapped bicycle leaves the workshop.
  await until(S(4));

  await play(
    new M.LaggedStart(
      [
        new M.FadeIn(scrapBranch),
        new M.FadeIn(scrapped)
      ],
      { lagRatio: 0.45, runTime: 1.40 }
    )
  );

  await play(
    new M.Indicate(scrapped, { color: RED })
  );

  // 5 — The third outcome returns to inspection.
  await until(S(5));

  await play(
    new M.FadeIn(retest, { runTime: 1.15 })
  );

  await play(
    new M.Indicate(inspection, { color: BLUE })
  );

  await replaceNote('Same chances at every retest', BLUE);

  // 6 — The three probabilities account for every outcome.
  await until(S(6));

  await replaceNote('');

  await play(
    new M.LaggedStart(
      [
        new M.Indicate(passLabel, { color: GREEN }),
        new M.Indicate(scrapLabel, { color: RED }),
        new M.Indicate(retestLabel, { color: BLUE })
      ],
      { lagRatio: 0.25, runTime: 1.35 }
    )
  );

  const eqY = NOTE_Y;

  let sumNow = txt(
    '½ = 2/4',
    31,
    INK,
    v(0, eqY),
    NOTE_W
  );

  await play(new M.FadeIn(sumNow));

  await until(S(6) + (E(6) - S(6)) * 0.55);

  await play(
    new M.FadeOut(sumNow, { runTime: 0.3 })
  );

  const eqParts = [
    ['2/4', GREEN],
    [' + ', INK],
    ['1/4', RED],
    [' + ', INK],
    ['1/4', BLUE],
    [' = ', INK],
    ['4/4 = 1', AMBER]
  ];

  const eqTexts = eqParts.map(([s, color]) =>
    T(s, P ? 26 : 31, color, true)
  );

  const eqWidth = eqTexts.reduce((a, t) => a + t.getWidth(), 0);

  let cursor = -eqWidth / 2;

  eqTexts.forEach(t => {
    const w = t.getWidth();
    t.moveTo(v(cursor + w / 2, eqY));
    cursor += w;
  });

  sumNow = new M.VGroup(...eqTexts);

  if (eqWidth > NOTE_W) {
    sumNow.scale(NOTE_W / eqWidth);
    sumNow.moveTo(v(0, eqY));
  }

  await play(
    new M.LaggedStart(
      eqTexts.map(t => new M.FadeIn(t)),
      { lagRatio: 0.10, runTime: 1.1 }
    )
  );

  // 7 — Establish the two questions for this lesson.
  await until(S(7));

  // eqTexts entered individually; grouping is used only for removal.
  await play(
    new M.FadeOut(new M.VGroup(...eqTexts))
  );

  await replaceNote(
    P ? 'Will it clear?' : 'Will it clear?   How many inspections?',
    AMBER,
    27
  );

  if (P) {
    await until(S(7) + (E(7) - S(7)) * 0.50);
    await replaceNote('How many inspections?', AMBER, 27);
  }

  // 8 — Cleared leads back to cleared, not to inspection.
  await until(S(8));

  await replaceNote('');

  await play(
    new M.FadeIn(clearLoop, { runTime: 1.1 })
  );

  await play(
    new M.Indicate(cleared, { color: GREEN })
  );

  // 9 — Probability one: remaining cleared is certain.
  await until(S(9));

  await play(
    new M.Indicate(clearLoop, { color: GREEN })
  );

  await replaceNote('Self-loop: stays in the same state', GREEN, 24);

  // 10 — Both exit states are absorbing.
  await until(S(10));

  await replaceNote('');

  await play(
    new M.FadeIn(scrapLoop, { runTime: 1.1 })
  );

  await play(
    new M.Indicate(clearLoop, { color: GREEN }),
    new M.Indicate(scrapLoop, { color: RED })
  );

  await replaceNote('Absorbing states', AMBER, 29);

  // 11 — Only the blue path causes another inspection.
  await until(S(11));

  await replaceNote('Only a retest needs another inspection', BLUE, 24);

  await play(
    new M.Indicate(retest, { color: BLUE }),
    new M.Indicate(inspection, { color: BLUE })
  );

  // Clean handover to the next scene.
  await until(Math.max(S(11), E(11) - 0.85));

  const remaining = [
    inspection,
    cleared,
    scrapped,
    passBranch,
    scrapBranch,
    retest,
    clearLoop,
    scrapLoop
  ];

  if (noteNow) remaining.push(noteNow);

  await play(
    new M.FadeOut(
      new M.VGroup(...remaining),
      { runTime: 0.75 }
    )
  );
}
