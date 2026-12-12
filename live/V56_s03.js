// STEP 03
export default async function (L) {
  const { M, S, E, until, play, T, P, FW, C } = L;

  // ─────────────────────────────────────────────────────────
  // PALETTE & RESPONSIVE STAGE
  // ─────────────────────────────────────────────────────────

  const BLUE = C.cyan || '#38CFFF';
  const AMBER = C.amber || '#F6BA55';
  const GREEN = C.green || '#61E6AB';
  const PINK = '#FF779D';
  const INK = C.ink || '#F3F6FC';
  const MUTED = C.muted || '#8493AC';
  const CARD = C.card || '#142034';

  const K = P ? 0.78 : 1.08;

  const p = (x, y) => [x, y, 0];

  function txt(s, size, color, x, y, bold = false, maxW = FW - 0.8) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxW) t.scale(maxW / t.getWidth());
    t.moveTo(p(x, y));
    return t;
  }

  function rect(x, y, w, h, color, opacity = 0.12, radius = 0.14) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth: 2
    });
    r.setFill(color, opacity);
    r.moveTo(p(x, y));
    return r;
  }

  function line(x1, y1, x2, y2, color = MUTED, width = 2) {
    return new M.Line({
      start: p(x1, y1),
      end: p(x2, y2),
      color,
      strokeWidth: width
    });
  }

  function circle(x, y, r, color, opacity = 1) {
    const c = new M.Circle({ radius: r, color, strokeWidth: 1.5 });
    c.setFill(color, opacity);
    c.moveTo(p(x, y));
    return c;
  }

  function arrow(x1, y1, x2, y2, color, head = 0.14) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    return new M.VGroup(
      line(x1, y1, x2, y2, color, 2.6),
      line(
        x2, y2,
        x2 - head * Math.cos(a - Math.PI / 5),
        y2 - head * Math.sin(a - Math.PI / 5),
        color, 2.6
      ),
      line(
        x2, y2,
        x2 - head * Math.cos(a + Math.PI / 5),
        y2 - head * Math.sin(a + Math.PI / 5),
        color, 2.6
      )
    );
  }

  function lag(anims, runTime = 1.2, lagRatio = 0.12) {
    return new M.LaggedStart(anims, { lagRatio, runTime });
  }

  const group = (...items) => new M.VGroup(...items);

  // Track root objects so the next step receives an empty stage.
  const live = new Set();

  async function enter(...items) {
    if (!items.length) return;
    await play(...items.map(o => new M.FadeIn(o)));
    items.forEach(o => live.add(o));
  }

  async function leave(...items) {
    const visible = items.filter(o => o && live.has(o));
    if (!visible.length) return;
    await play(...visible.map(o => new M.FadeOut(o)));
    visible.forEach(o => live.delete(o));
  }

  async function clearStage() {
    await leave(...Array.from(live));
  }

  // ─────────────────────────────────────────────────────────
  // REPAIR HALL: CUSTOM VECTOR CUTAWAY
  // ─────────────────────────────────────────────────────────

  function job(x, y, color = BLUE, k = K) {
    const w = 0.62 * k;
    const h = 0.48 * k;

    return group(
      rect(x, y, w, h, color, 0.25, 0.07 * k),
      line(x - 0.17 * k, y + 0.08 * k,
           x + 0.17 * k, y + 0.08 * k, color, 2.1),
      line(x - 0.17 * k, y - 0.08 * k,
           x + 0.07 * k, y - 0.08 * k, color, 1.7),
      circle(x + 0.19 * k, y - 0.08 * k,
             0.035 * k, color)
    );
  }

  function hall(cx, cy, k = K, limited = true) {
    const X = x => cx + x * k;
    const Y = y => cy + y * k;

    const floor = rect(X(0), Y(0), 6.2 * k, 2.35 * k,
                       MUTED, 0.07, 0.19 * k);
    floor.setFill(CARD, 0.86);

    const waiting = rect(X(-1.12), Y(-0.12),
                         1.82 * k, 1.35 * k,
                         AMBER, limited ? 0.14 : 0.045);

    const benchSpace = rect(X(1.38), Y(-0.12),
                            2.02 * k, 1.35 * k, BLUE, 0.14);

    const bench = rect(X(1.38), Y(0.02),
                       1.55 * k, 0.38 * k, BLUE, 0.22, 0.07);

    const clerk = group(
      circle(X(1.38), Y(0.94), 0.19 * k, INK),
      rect(X(1.38), Y(0.65), 0.44 * k, 0.30 * k,
           INK, 0.65, 0.08 * k)
    );

    const doorPosts = group(
      line(X(-3.12), Y(-0.64), X(-3.12), Y(-0.42), BLUE, 4),
      line(X(-3.12), Y(0.42), X(-3.12), Y(0.64), BLUE, 4)
    );

    const labels = group(
      txt('WAITING', P ? 15 : 17, AMBER,
          X(-1.12), Y(-0.55), true, 1.65 * k),
      txt('REPAIR BENCH', P ? 14 : 16, BLUE,
          X(1.38), Y(-0.55), true, 1.9 * k),
      txt('Door', 16, MUTED, X(-3.12), Y(-1.44), false, 1.15 * k),
      txt('One clerk', P ? 16 : 18, INK,
          X(1.38), Y(1.45), true, 2.0 * k)
    );

    const entrance = arrow(
      X(-4.35), Y(0), X(-3.38), Y(0), BLUE, 0.15 * k
    );

    return {
      visual: group(
        floor, waiting, benchSpace, bench,
        clerk, doorPosts, entrance, labels
      ),
      wait: p(X(-1.12), Y(0.10)),
      repair: p(X(1.38), Y(0.10)),
      outside: p(X(-4.12), Y(0.36)),
      gate: p(X(-3.12), Y(0)),
      X,
      Y
    };
  }

  // V1 practice card. The twelve dots disappear in order during the silent beat.
  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = rect(cx, cy, w, h, AMBER, 0.12, 0.22);
    bg.setFill(CARD, 0.96);
    const head = txt('YOUR TURN', 30, AMBER, cx, cy + h / 2 - 0.56, true);
    const a = txt(line1, 34, INK, cx, cy + 0.42, true, w - 0.60);
    const b = txt(line2, 44, INK, cx, cy - 0.38, true, w - 0.60);
    const r = 0.34;
    const ry = cy - h / 2 + 0.55;
    const track = circle(cx, ry, r, MUTED, 0.04);
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      return circle(cx + r * Math.cos(ang), ry + r * Math.sin(ang), 0.052, AMBER);
    });
    return { parts: [bg, head, a, b, track], dots };
  }

  async function countdown(card, i) {
    await play(...[...card.parts, ...card.dots].map(item => new M.FadeIn(item, { runTime: 0.32 })));
    card.parts.forEach(item => live.add(item));
    const runTime = Math.max(0.1, E(i) - S(i) - 0.4);
    await play(new M.LaggedStart(card.dots.map(dot => new M.FadeOut(dot)), { lagRatio: 1, runTime }));
  }


  const width = P ? 7.0 : 11.8;
  const top = P ? 3.85 : 2.03;
  const bottom = P ? -4.15 : -2.30;
  const gridColor = C.grid;

  function panel(color, topY = top, bottomY = bottom) {
    const bg = rect(0, (topY + bottomY) / 2, width, topY - bottomY, color, 0.12);
    bg.setFill(CARD, 0.90);
    return bg;
  }

  function repairRow(y, durations, color) {
    const left = -width / 2 + 0.65;
    const unit = (width - 1.3) / 22.5;
    let cursor = left;
    const blocks = durations.map(duration => {
      const w = duration * unit;
      const cx = cursor + w / 2;
      cursor += w;
      return group(
        rect(cx, y, w - 0.10, P ? 0.83 : 0.63, color, 0.30),
        txt(String(duration), 21, INK, cx, y, true, w - 0.17)
      );
    });
    const axis = [line(left, y - 0.68, cursor, y - 0.68, gridColor, 2)];
    ['0', '7.5', '15', '22.5'].forEach((label, i) => {
      const x = left + i * 7.5 * unit;
      axis.push(line(x, y - 0.60, x, y - 0.77, MUTED));
      axis.push(txt(label, 16, INK, x, y - 0.97, false, 0.75));
    });
    return { blocks, axis };
  }

  function resultPanel(title, rows, color = BLUE) {
    const gap = P ? 1.45 : 0.84;
    return group(
      panel(color),
      txt(title, 28, color, 0, top - (P ? 0.92 : 0.55), true, width - 0.6),
      ...rows.map(([label, ink, size], i) =>
        txt(label, size, ink, 0, -0.19 + ((rows.length - 1) / 2 - i) * gap, true, width - 0.68))
    );
  }

  // Extend the same hall into a lane before comparing service times.
  await until(S(0));
  const hallY = P ? 0.62 : 0.64;
  const hallScale = P ? 0.87 : 1.18;
  const openHall = hall(P ? 0.45 : 1.6, hallY, hallScale, false);
  const extensionY = hallY - (P ? 2.22 : 2.55);
  const extension = group(
    rect(0, extensionY, width - 0.7, P ? 1.38 : 0.94, AMBER, 0.12),
    arrow(-width / 2 + 0.78, extensionY, width / 2 - 0.78, extensionY, AMBER),
    txt('Waiting lane continues', 22, AMBER, 0, extensionY - (P ? 1.08 : 0.70), true)
  );
  const barrier = group(
    line(openHall.gate[0], hallY - 0.55, openHall.gate[0], hallY + 0.55, PINK, 4),
    circle(openHall.gate[0], hallY, 0.32, PINK, 0.10)
  );
  await enter(openHall.visual, barrier);
  await leave(barrier);
  await enter(extension, txt('6 outside arrivals per hour', 22, BLUE, P ? 0 : -2.12, P ? 3.4 : 2.19, true));

  await until(S(1));
  await clearStage();
  const fixedY = P ? 2.04 : 1.08;
  const variableY = P ? -0.78 : -1.02;
  const fixed = repairRow(fixedY, [7.5, 7.5, 7.5], BLUE);
  // Illustrative repairs from the variable pattern; the widths use the same minute scale.
  const variable = repairRow(variableY, [3, 15, 4.5], PINK);
  const timeline = panel(BLUE, top + 0.10, bottom);
  const fixedTitle = txt('Fixed repairs · minutes', 23, BLUE, 0, fixedY + 0.65, true);
  const variableTitle = txt('Exponential repairs · minutes', 23, PINK, 0, variableY + 0.65, true);
  await enter(timeline, fixedTitle, ...fixed.axis, ...fixed.blocks);
  await until(S(1) + 0.43 * (E(1) - S(1)));
  await enter(variableTitle, ...variable.axis, ...variable.blocks);
  await until(S(1) + 0.72 * (E(1) - S(1)));
  await enter(txt('Both average 7.5 minutes per repair · 8 per busy hour',
    18, INK, 0, P ? -3.03 : -2.28, true, width - 0.65));

  await until(S(2));
  await play(new M.Indicate(variable.blocks[1], { color: AMBER, scaleFactor: 1.03, runTime: 0.75 }));
  await clearStage();
  const longRepair = group(
    panel(AMBER),
    txt('A long repair keeps the bench busy', 27, PINK, 0, top - 0.56, true, width - 0.65),
    rect(0, P ? 1.22 : 0.37, width - 1.5, P ? 1.08 : 0.75, PINK, 0.26),
    txt('Time until the bench is free', 22, INK, 0, P ? 1.22 : 0.37, true, width - 1.85),
    txt('Arriving jobs wait', 25, AMBER, 0, P ? -2.65 : -1.77, true)
  );
  await enter(longRepair);
  const waiting = [-0.24, 0, 0.24].map(fraction => {
    const x = width * fraction;
    return group(
      arrow(x, P ? -0.80 : -0.72, x, P ? 0.58 : -0.06, AMBER),
      job(x, P ? -1.38 : -1.18, AMBER, 1.05)
    );
  });
  await play(lag(waiting.map(item => new M.FadeIn(item)), 1.4, 0.32));
  waiting.forEach(item => live.add(item));

  await until(S(3));
  await clearStage();
  const barW = width - 1.46;
  const shareY = P ? 1.15 : 0.35;
  const busy = rect(-barW / 8, shareY, barW * 0.75 - 0.05, 0.84, BLUE, 0.35);
  const idle = rect(3 * barW / 8, shareY, barW * 0.25 - 0.05, 0.84, AMBER, 0.35);
  await enter(
    panel(BLUE),
    txt('Same busy share for both patterns', 27, INK, 0, top - 0.62, true, width - 0.6),
    busy, idle, txt('Busy', 21, INK, -barW / 8, shareY, true),
    txt('Idle', 21, INK, 3 * barW / 8, shareY, true)
  );
  await until(S(3) + 0.45 * (E(3) - S(3)));
  await enter(txt('ρ = 6 ÷ 8 = 0.75', 29, BLUE, 0, P ? -0.70 : -0.71, true));
  await until(S(3) + 0.74 * (E(3) - S(3)));
  await enter(txt('1 − 0.75 = 0.25', 29, AMBER, 0, P ? -2.00 : -1.64, true));

  await until(S(4));
  await clearStage();
  await enter(panel(PINK), txt('Square each repair time, then average', 27, INK,
    0, top - 0.61, true, width - 0.65));
  const squareX = width * 0.23;
  const squareBase = P ? -1.14 : -1.15;
  for (const [x, side, label, color] of [
    [-squareX, 0.67, 'Short repair', BLUE],
    [squareX, P ? 2.15 : 1.90, 'Long repair', PINK]
  ]) {
    await enter(group(
      rect(x, squareBase + side / 2, side, side, color, 0.27),
      txt(label, 23, color, x, squareBase - 0.52, true, width * 0.42)
    ));
  }

  await until(S(5));
  await clearStage();
  await enter(resultPanel('Fixed repair times', [
    ['Each repair takes 1/8 hour', INK, 30],
    ['(1/8) × (1/8) = 1/64 h²', BLUE, 34],
    ['Average of the squares = 1/64 h²', BLUE, 28]
  ]));

  await until(S(6));
  await clearStage();
  await enter(resultPanel('Exponential repair times', [
    ['Same average repair time · 1/8 hour', INK, 28],
    ['Average square = 2 × (1/8)²', PINK, 34],
    ['2 × (1/64) = 2/64 h²', PINK, 32]
  ], PINK));

  await until(S(7));
  await clearStage();
  const numerator = txt('λ × E[S²]', 38, BLUE, 0, P ? 0.91 : 0.73, true);
  const denominator = txt('2 × (1 − ρ)', 38, AMBER, 0, P ? -0.53 : -0.41, true);
  await enter(
    panel(BLUE),
    txt('Average wait before repair', 29, INK, 0, top - 0.57, true),
    txt('Wq =', 34, INK, P ? -2.18 : -2.45, 0.12, true),
    numerator, line(-1.24, 0.15, 1.24, 0.15, INK, 2),
    denominator
  );
  await play(new M.Indicate(numerator, { color: BLUE, runTime: 0.7 }));
  await play(new M.Indicate(denominator, { color: AMBER, runTime: 0.7 }));
  await enter(txt('2 × 0.25 = 0.5', 25, AMBER, 0, P ? -2.23 : -1.44, true));

  await until(S(8));
  await clearStage();
  const fixedAnswer = txt('720 ÷ 64 = 11.25 min', 36, BLUE, 0, P ? -1.52 : -1.26, true, width - 0.68);
  await enter(
    panel(BLUE),
    txt('Fixed repairs · waiting time', 28, INK, 0, top - 0.53, true),
    txt('6 × (1/64) = 6/64', 29, INK, 0, P ? 1.37 : 0.72, true),
    txt('(6/64) ÷ 0.5 = 12/64 hour', 30, AMBER, 0, P ? 0.45 : 0.06, true, width - 0.6)
  );
  await until(S(8) + 0.62 * (E(8) - S(8)));
  await enter(txt('(12/64) × 60 = 720/64 minutes', 23, INK, 0, P ? -0.52 : -0.58, true, width - 0.6));
  await enter(fixedAnswer);

  await until(S(9));
  await play(new M.Indicate(fixedAnswer, { color: AMBER, scaleFactor: 1.04, runTime: 1.0 }));
  await until(Math.max(S(9), E(9) - 0.31));
  await play(...[...live].map(item => new M.FadeOut(item, { runTime: 0.28 })));
  live.clear();

  await until(S(10));
  const practice = turnCard(0, -0.15, width - 0.4, P ? 5.6 : 4.12, 'Double the wait', '2 × 11.25 min');
  await countdown(practice, 10);

  await until(S(11));
  await clearStage();
  const resultLeft = -width / 2 + 0.65;
  const resultW = width - 1.30;
  await enter(panel(GREEN), txt('11.25 + 11.25 = 22.5 minutes', 33, GREEN,
    0, top - 0.61, true, width - 0.65));
  for (const [label, time, fraction, y, color] of [
    ['Fixed', '11.25 min', 0.5, P ? 1.12 : 0.60, BLUE],
    ['Exponential', '22.5 min', 1, P ? -1.22 : -0.97, PINK]
  ]) {
    const w = resultW * fraction;
    await enter(group(
      txt(label, 20, color, resultLeft + 1.15, y + 0.55, true, 2.25),
      rect(resultLeft + w / 2, y, w, 0.57, color, 0.35),
      txt(time, 21, INK, resultLeft + w / 2, y, true, w - 0.22)
    ));
  }
  await enter(txt('Waiting before repair', 22, INK, 0, P ? -2.82 : -1.90, true));
  await until(Math.max(S(11), E(11) - 0.85));
  await clearStage();
}
