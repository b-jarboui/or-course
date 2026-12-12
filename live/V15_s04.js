// STEP 04
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  const gold = C.amber;
  const blue = "#60a5fa";
  const orange = "#fb923c";
  const teal = "#46dbc0";

  const pt = (x, y) => [x, y, 0];
  const group = (...items) => new M.VGroup(...items);
  const line = (start, end, color, strokeWidth = 2) =>
    new M.Line({ start, end, color, strokeWidth });

  const enter = (m, runTime = 0.48) =>
    new M.FadeIn(m, { runTime });

  const exit = (m, runTime = 0.3) =>
    new M.FadeOut(m, { runTime });

  const slide = (m, target, runTime = 0.85) =>
    new M.Transform(m, target, { runTime });

  const mid = i => S(i) + (E(i) - S(i)) * 0.5;

  function fit(m, maxWidth, maxHeight) {
    const scale = Math.min(
      1,
      maxWidth / m.getWidth(),
      maxHeight / m.getHeight()
    );
    if (scale < 1) m.scale(scale);
    return m;
  }

  function label(s, size, color, center, width, height = 0.45, mono = false) {
    return fit(
      T(s, size, color, mono, true),
      width,
      height
    ).moveTo(center);
  }

  function tag(s, color, center, width) {
    return fit(pill(s, color, 19), width, 0.4).moveTo(center);
  }

  function arrow(a, b, color, width = 3, head = 0.16) {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const dx = (b[0] - a[0]) / length * head;
    const dy = (b[1] - a[1]) / length * head;

    return group(
      line(a, b, color, width),
      line(b, pt(b[0] - dx - dy * 0.5, b[1] - dy + dx * 0.5), color, width),
      line(b, pt(b[0] - dx + dy * 0.5, b[1] - dy - dx * 0.5), color, width)
    );
  }

  function dot(center, color, radius = 0.1) {
    const halo = new M.Circle({ radius: radius * 2.1, color, strokeWidth: 0 });
    halo.setFill(color, 0.2);
    halo.moveTo(center);

    const core = new M.Circle({ radius, color, strokeWidth: 1.5 });
    core.setFill(color, 1);
    core.moveTo(center);

    return group(halo, core);
  }

  function outlineDot(center, color, radius = 0.17) {
    const circle = new M.Circle({ radius, color, strokeWidth: 2.6 });
    circle.setFill(color, 0);
    circle.moveTo(center);
    return circle;
  }

  function pulse(m, color = gold, runTime = 0.9) {
    return new M.Indicate(m, { color, runTime });
  }

  const fmt = v => {
    const whole = Math.floor(v + 1e-9);
    const half = v - whole > 0.25;
    if (!half) return String(whole);
    return whole === 0 ? "½" : whole + "½";
  };

  // ------------------------------------------------------------
  // Tracking of displayed Mobjects.
  // ------------------------------------------------------------

  const shown = [];

  function add(...ms) {
    ms.forEach(m => shown.push(m));
    return ms.map(m => enter(m, 0.5));
  }

  function drop(...ms) {
    const animations = [];
    ms.forEach(m => {
      const index = shown.indexOf(m);
      if (index >= 0) {
        shown.splice(index, 1);
        animations.push(exit(m));
      }
    });
    return animations;
  }

  // ------------------------------------------------------------
  // Calculation panel (same place as step 05).
  // Landscape: right of the graph. Portrait: below the graph.
  // ------------------------------------------------------------

  const panelX = P ? 0 : 4.55;
  const panelY = P ? -4.3 : -0.55;
  const panelW = P ? FW - 1.1 : 4.36;

  function panel(title, rows, color = gold) {
    const rowH = 0.56;
    const h = 0.82 + rows.length * rowH;

    const frame = new M.RoundedRectangle({
      width: panelW,
      height: h,
      cornerRadius: 0.18,
      color,
      strokeWidth: 1.6
    });

    frame.setFill(C.card, 0.95);
    frame.moveTo(pt(panelX, panelY));

    const heading = label(
      title,
      23,
      color,
      pt(panelX, panelY + h / 2 - 0.37),
      panelW - 0.6,
      0.35
    );

    const texts = rows.map(([s, ink = C.ink], i) =>
      label(
        s,
        30,
        ink,
        pt(panelX, panelY + h / 2 - 0.89 - i * rowH),
        panelW - 0.6,
        0.46,
        true
      )
    );

    return { m: group(frame, heading, ...texts), heading, rows: texts };
  }

  let readout = null;

  async function showPanel(title, rows, color = gold, ...animations) {
    const previous = readout;
    const next = panel(title, rows, color);

    if (previous) {
      await play(exit(previous.m, 0.24), ...animations);
      readout = next;
      await play(enter(next.m, 0.44));
    } else {
      readout = next;
      await play(enter(next.m, 0.44), ...animations);
    }
  }

  async function highlightRow(index, color = gold, runTime = 0.9) {
    if (readout && readout.rows[index]) {
      await play(pulse(readout.rows[index], color, runTime));
    }
  }

  // ------------------------------------------------------------
  // Blue loss meter: blue = used loss u, empty violet = unused s.
  // ------------------------------------------------------------

  const meterX = panelX;
  const meterY = P ? -2.45 : 1.65;
  const meterW = Math.min(panelW - 0.48, 4.2);

  function lossMeter(used) {
    const gap = 0.09;
    const cellW = (meterW - 2 * gap) / 3;

    const heading = label(
      "LOSS LIMIT",
      20,
      blue,
      pt(meterX, meterY + 0.39),
      meterW,
      0.29
    );

    const items = [heading];

    [0, 1, 2].forEach(i => {
      const cx = meterX + (i - 1) * (cellW + gap);
      const f = Math.max(0, Math.min(1, used - i));

      const cell = new M.RoundedRectangle({
        width: cellW,
        height: 0.31,
        cornerRadius: 0.07,
        color: f >= 1 ? blue : C.violet,
        strokeWidth: 1.6
      });

      cell.setFill(f >= 1 ? blue : C.card, f >= 1 ? 0.88 : 0.5);
      cell.moveTo(pt(cx, meterY));
      items.push(cell);

      if (f > 0 && f < 1) {
        const part = new M.Rectangle({
          width: cellW * f,
          height: 0.27,
          color: blue,
          strokeWidth: 0
        });

        part.setFill(blue, 0.88);
        part.moveTo(pt(cx - cellW / 2 + cellW * f / 2, meterY));
        items.push(part);
      }
    });

    items.push(
      label(
        `${fmt(used)} used   ·   ${fmt(3 - used)} unused`,
        22,
        C.ink,
        pt(meterX, meterY - 0.35),
        meterW,
        0.32,
        true
      )
    );

    return group(...items);
  }

  let meter = null;

  async function setMeter(used, ...animations) {
    const old = meter;
    meter = lossMeter(used);
    await play(...(old ? drop(old) : []), ...add(meter), ...animations);
  }

  // ------------------------------------------------------------
  // Store graph: stock loss u across, trade t up (as in step 05).
  // ------------------------------------------------------------

  const ox = P ? -2.7 : -5.3;
  const dx = P ? 1.55 : 1.7;
  const oy = P ? 1.65 : 0.4;
  const dy = P ? 1.12 : 1.0;

  const TB = -2.4;
  const TT = 1.4;
  const UR = 3.5;

  const g = (u, t) => pt(ox + u * dx, oy + t * dy);

  const numS = v =>
    v === 0 ? "0" : v > 0 ? "+" + v : "−" + (-v);

  const grid = group(
    ...[1, 2, 3].map(u => line(g(u, TB), g(u, TT), C.grid, 1.1)),
    ...[-2, -1, 1].map(t => line(g(0, t), g(UR, t), C.grid, 1.1))
  );

  const zeroTradeLine = line(g(0, 0), g(UR - 0.1, 0), C.muted, 2.5);

  const zeroLabel = label(
    "no trade",
    20,
    C.muted,
    pt(g(3.05, 0)[0], g(0, 0)[1] + 0.25),
    1.2,
    0.32
  );

  const axes = group(
    arrow(g(0, TB), g(UR, TB), blue, 3),
    arrow(g(0, TB), g(0, TT + 0.1), gold, 3),

    ...[0, 1, 2, 3].map(u =>
      label(String(u), 22, blue, pt(g(u, TB)[0], g(u, TB)[1] - 0.3), 0.4, 0.32, true)
    ),

    ...[-2, -1, 0, 1].map(t =>
      label(numS(t), 22, gold, pt(ox - 0.38, g(0, t)[1]), 0.55, 0.32, true)
    ),

    label("u  stock loss (units)", 22, blue, pt(g(1.6, TB)[0], g(0, TB)[1] - 0.68), 4.2, 0.36),
    label("t  trade (units)", 22, gold, pt(ox + 1.6, g(0, TT)[1] + 0.42), 2.8, 0.36)
  );

  const soft = line(g(0, 1), g(3, -2), teal, 14);
  soft.setStrokeOpacity(0.22);

  const balance = group(soft, line(g(0, 1), g(3, -2), teal, 4));

  const balTag = tag("t = 1 − u", teal, g(1.85, 0.67), 1.85);

  const limit = new M.DashedLine({ start: g(3, TB), end: g(3, TT), color: C.pink });

  const limTag = tag("u ≤ 3", C.pink, pt(g(3, TT)[0], g(3, TT)[1] - 0.04), 1.2);

  const graph = [grid, axes, zeroTradeLine, zeroLabel, balance, balTag, limit, limTag];

  let marker = null;
  let info = null;

  const at = (u, t) => dot(g(u, t), gold, 0.12);

  const infoAt = s => tag(s, gold, g(0.95, -1.65), 2.75);

  async function setInfo(s) {
    const old = info;
    info = infoAt(s);
    await play(...(old ? drop(old) : []), ...add(info));
  }

  async function movePoint(u, t, text, ...animations) {
    const old = info;
    info = null;
    await play(slide(marker, at(u, t), 1.05), ...(old ? drop(old) : []), ...animations);
    await setInfo(text);
  }

  async function clearAll() {
    const animations = shown.splice(0).map(m => exit(m, 0.5));
    if (readout) {
      animations.push(exit(readout.m, 0.5));
      readout = null;
    }
    if (animations.length) await play(...animations);
  }

  // ------------------------------------------------------------
  // 0-4: at zero trade, loss capacity is left.
  // ------------------------------------------------------------

  // 0: The glowing point at zero trade.
  await until(S(0));

  marker = at(1, 0);
  info = infoAt("(1, 0)   score 1");

  await showPanel(
    "Zero trade",
    [["u = 1", blue], ["t = 0", gold]],
    gold,
    ...add(...graph, marker, info)
  );

  await play(pulse(marker, gold, 0.9));

  // 1: p and q are both zero.
  await until(S(1));

  await showPanel(
    "No trade",
    [["p = 0", C.green], ["q = 0", orange], ["neither buy nor sell", C.muted]],
    C.muted,
    pulse(zeroLabel, gold, 0.9)
  );

  // 2: Limit three, one used.
  await until(S(2));

  meter = lossMeter(1);

  await showPanel(
    "Loss limit",
    [["u ≤ 3", C.pink], ["used: 1 of 3", blue]],
    C.pink,
    ...add(meter),
    pulse(limTag, C.pink, 0.9)
  );

  // 3: Two units of unused loss.
  await until(S(3));

  await showPanel(
    "Unused loss",
    [["3 − 1 = 2", C.violet], ["s = 2", C.violet]],
    C.violet
  );

  await play(pulse(meter, blue, 1.0));

  // 4: Can we use them?
  await until(S(4));

  await showPanel(
    "Use the spare loss?",
    [["2 units unused", C.violet], ["can the score rise?", gold]],
    gold
  );

  // ------------------------------------------------------------
  // 5-10: keep p = 0 and let q grow.
  // ------------------------------------------------------------

  // 5: The balance equation.
  await until(S(5));

  await showPanel(
    "Balance",
    [["u + p − q = 1", C.ink]],
    teal,
    pulse(balTag, teal, 1.0)
  );

  // 6: p stays zero, q increases.
  await until(S(6));

  const push = arrow(g(1.2, -0.45), g(1.8, -1.05), orange, 3.2, 0.2);

  await showPanel(
    "Keep p = 0",
    [["p = 0", C.green], ["let q grow", orange]],
    orange,
    ...add(push)
  );

  // 7: Why q?
  await until(S(7));

  await showPanel(
    "Why q?",
    [["score = u − p + q", gold], ["more q → more score", orange]],
    gold
  );

  await highlightRow(0, orange, 0.9);

  // 8: With p = 0.
  await until(S(8));

  await showPanel(
    "With p = 0",
    [["u + 0 − q = 1", C.muted], ["u − q = 1", C.ink]],
    gold
  );

  // 9: Add q to both sides.
  await until(S(9));

  await showPanel(
    "Add q to both sides",
    [["u − q = 1", C.muted], ["u = 1 + q", blue]],
    blue
  );

  // 10: One extra unit of selling needs one extra unit of loss.
  await until(S(10));

  await showPanel(
    "Keep the balance",
    [["q up 1", orange], ["u up 1", blue]],
    teal
  );

  // ------------------------------------------------------------
  // 11-16: sell one half.
  // ------------------------------------------------------------

  // 11: q = ½.
  await until(S(11));

  await showPanel(
    "Sell one half",
    [["q = ½", orange], ["p = 0", C.green]],
    orange
  );

  // 12: u = 1½.
  await until(S(12));

  await showPanel(
    "Find u",
    [["u = 1 + ½", C.muted], ["u = 1½", blue]],
    blue
  );

  await movePoint(1.5, -0.5, "(1½, −½)", ...drop(push));

  await setMeter(1.5);

  // 13: Balance check.
  await until(S(13));

  await showPanel(
    "Check the balance",
    [["u − q = 1", C.muted], ["1½ − ½ = 1  ✓", C.green]],
    C.green
  );

  // 14: Score 2.
  await until(S(14));

  await showPanel(
    "Score",
    [["u − p + q", C.muted], ["1½ − 0 + ½", C.ink], ["= 2", gold]],
    gold
  );

  await setInfo("(1½, −½)   score 2");

  // 15: One point higher.
  await until(S(15));

  await showPanel(
    "Better",
    [["1  →  2", gold], ["+1 point", C.green]],
    C.green,
    pulse(info, gold, 0.9)
  );

  // 16: The point is below zero trade: selling.
  await until(S(16));

  await showPanel(
    "Now the store sells",
    [["t = −½", gold], ["below zero trade", C.muted]],
    orange,
    pulse(marker, gold, 1.0),
    pulse(zeroTradeLine, gold, 1.0)
  );

  // ------------------------------------------------------------
  // 17-18: YOUR TURN with q = 1 (answer hidden).
  // ------------------------------------------------------------

  // 17: State the task.
  await until(S(17));

  await showPanel(
    "Your turn",
    [["p = 0,  q = 1", orange], ["u = ?   s = ?", blue], ["score = ?", gold]],
    gold
  );

  // 18: Seven seconds of silence with a countdown ring.
  await until(S(18));

  const questionH = 3.1;

  const questionFrame = new M.RoundedRectangle({
    width: panelW,
    height: questionH,
    cornerRadius: 0.2,
    color: gold,
    strokeWidth: 1.8
  });

  questionFrame.setFill(C.card, 0.98);
  questionFrame.moveTo(pt(panelX, panelY));

  const questionTitle = label("YOUR TURN", 27, gold, pt(panelX, panelY + 1.14), panelW - 0.7, 0.4);

  const questionValues = label(
    "p = 0,  q = 1",
    27,
    orange,
    pt(panelX, panelY + 0.62),
    panelW - 0.7,
    0.42,
    true
  );

  const questionTask = label(
    "u → s → score",
    31,
    gold,
    pt(panelX, panelY + 0.12),
    panelW - 0.7,
    0.46,
    true
  );

  const ringX = panelX;
  const ringY = panelY - 0.82;
  const ringRadius = 0.49;
  const dotCount = 12;

  const ringCenter = label("Think", 19, C.muted, pt(ringX, ringY), 0.72, 0.29);

  const questionCard = group(questionFrame, questionTitle, questionValues, questionTask, ringCenter);

  const countdownDots = [];

  for (let k = 0; k < dotCount; k++) {
    const angle = Math.PI / 2 - 2 * Math.PI * k / dotCount;

    const countdownDot = new M.Circle({ radius: 0.056, color: gold, strokeWidth: 0 });
    countdownDot.setFill(gold, 1);
    countdownDot.moveTo(pt(ringX + ringRadius * Math.cos(angle), ringY + ringRadius * Math.sin(angle)));
    countdownDots.push(countdownDot);
  }

  // In portrait the taller card would touch the meter: hide it for the pause.
  const hideMeter = P && meter ? drop(meter) : [];
  if (P) meter = null;

  if (readout) {
    await play(exit(readout.m, 0.18), ...hideMeter);
  }

  readout = { m: questionCard, heading: questionTitle, rows: [questionValues, questionTask] };

  countdownDots.forEach(m => shown.push(m));

  await play(enter(questionCard, 0.25), ...countdownDots.map(m => enter(m, 0.25)));

  const pauseDuration = E(18) - S(18);
  const openingTime = 0.48;
  const usableTime = Math.max(0.12, pauseDuration - openingTime);
  const dotInterval = usableTime / dotCount;
  const dotFade = Math.min(0.3, dotInterval * 0.9);

  for (let k = 0; k < dotCount; k++) {
    await until(S(18) + openingTime + (k + 1) * dotInterval - dotFade);

    const countdownDot = countdownDots[k];
    const index = shown.indexOf(countdownDot);
    if (index >= 0) shown.splice(index, 1);

    await play(exit(countdownDot, dotFade));
  }

  // ------------------------------------------------------------
  // 19-25: check the answer together.
  // ------------------------------------------------------------

  // 19: u = 2.
  await until(S(19));

  await showPanel(
    "Let us check",
    [["u = 1 + q", C.muted], ["u = 1 + 1 = 2", blue]],
    blue
  );

  await movePoint(2, -1, "(2, −1)");

  await setMeter(2);

  // 20: Balance check.
  await until(S(20));

  await showPanel(
    "Check the balance",
    [["u − q = 1", C.muted], ["2 − 1 = 1  ✓", C.green]],
    C.green
  );

  // 21: s = 1.
  await until(S(21));

  await showPanel(
    "Loss limit",
    [["u + s = 3", C.muted], ["2 + s = 3", C.ink], ["s = 1", C.violet]],
    C.violet,
    pulse(meter, blue, 0.9)
  );

  // 22: Score 3.
  await until(S(22));

  await showPanel(
    "Score",
    [["2 − 0 + 1", C.ink], ["= 3", gold]],
    gold
  );

  await setInfo("(2, −1)   score 3");

  // 23: Improved again.
  await until(S(23));

  await showPanel(
    "Improved again",
    [["2  →  3", gold], ["+1 point", C.green]],
    C.green,
    pulse(info, gold, 0.9)
  );

  // 24: One unused loss unit left.
  await until(S(24));

  await showPanel(
    "Still spare",
    [["s = 1", C.violet], ["1 unit unused", C.muted]],
    C.violet,
    pulse(meter, C.violet, 1.0)
  );

  // 25: The pattern.
  await until(S(25));

  await showPanel(
    "The pattern",
    [["q + ½  →  score + 1", orange], ["q + 1  →  score + 2", gold]],
    gold
  );

  await highlightRow(1, gold, 0.9);

  // ------------------------------------------------------------
  // 26-33: q enters; ratio test on s.
  // ------------------------------------------------------------

  // 26: q is the entering variable.
  await until(S(26));

  await showPanel(
    "Entering variable",
    [["q enters", orange], ["basic u, s change", C.ink]],
    orange
  );

  // 27: u up, s down — show it on the meter.
  await until(S(27));

  await showPanel(
    "As q rises",
    [["u goes up  ↑", blue], ["s goes down  ↓", C.violet]],
    orange
  );

  await setMeter(2.5);
  await until(mid(27));
  await setMeter(2);

  // 28: How far can q rise?
  await until(S(28));

  await showPanel(
    "How far can q rise?",
    [["s ≥ 0", C.violet], ["u ≥ 0", blue]],
    gold
  );

  // 29: The two formulas.
  await until(S(29));

  await showPanel(
    "We know",
    [["s = 3 − u", C.violet], ["u = 1 + q", blue]],
    gold
  );

  // 30: Substitute.
  await until(S(30));

  await showPanel(
    "Substitute u",
    [["s = 3 − (1 + q)", C.muted], ["s = 3 − 1 − q", C.ink], ["s = 2 − q", C.violet]],
    C.violet
  );

  // 31: Stop when s reaches zero.
  await until(S(31));

  const ghost = outlineDot(g(3, -2), gold, 0.2);

  await showPanel(
    "Stop when s = 0",
    [["s = 2 − q ≥ 0", C.violet]],
    C.violet,
    ...add(ghost)
  );

  // 32: q = 2.
  await until(S(32));

  await showPanel(
    "Ratio test",
    [["2 − q = 0", C.ink], ["q = 2", orange]],
    orange,
    pulse(ghost, gold, 1.0)
  );

  // 33: u never stops us.
  await until(S(33));

  await showPanel(
    "And u?",
    [["u = 1 + q", blue], ["only grows: no limit", C.muted]],
    blue
  );

  // ------------------------------------------------------------
  // 34-35: the second pivot.
  // ------------------------------------------------------------

  // 34: q enters, s leaves.
  await until(S(34));

  await showPanel(
    "Pivot",
    [["q enters", orange], ["s leaves", C.violet]],
    gold,
    pulse(ghost, gold, 1.0)
  );

  // 35: New basis.
  await until(S(35));

  await showPanel(
    "Second pivot",
    [["Basis: { u, q }", gold], ["Nonbasic: { p, s }", C.muted]],
    gold
  );

  await highlightRow(0, gold, 0.9);

  // ------------------------------------------------------------
  // 36-38: recap and lead to step 05.
  // ------------------------------------------------------------

  // 36: Crossed zero trade; selling raised the score.
  await until(S(36));

  await showPanel(
    "Remember",
    [["crossed zero trade", C.muted], ["selling raised the score", orange]],
    gold,
    pulse(marker, gold, 1.0),
    pulse(zeroLabel, gold, 1.0)
  );

  // 37: 1 → 2 → 3.
  await until(S(37));

  await showPanel(
    "Score so far",
    [["1  →  2  →  3", gold], ["still rising  ↑", C.green]],
    gold,
    pulse(info, gold, 1.0)
  );

  // 38: Next, the final point.
  await until(S(38));

  const next = arrow(g(2.2, -1.2), g(2.8, -1.8), orange, 3.2, 0.2);

  await showPanel(
    "Next",
    [["reach the final point", gold], ["prove it is best", C.green]],
    gold,
    ...add(next)
  );

  await until(Math.max(S(38), E(38) - 0.55));

  await clearAll();
}
