// STEP 06
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const { cyan, pink, violet, amber, ink, muted, card, grid } = C;
  const green = "#4ade80";
  const LAST = 20;

  const pt = (x, y, z = 0) => [x, y, z];
  const group = (...objects) => new M.VGroup(...objects);
  const live = new Set();
  const enter = (o, runTime = 0.6) => { live.add(o); return new M.FadeIn(o, { runTime }); };
  const exit = (o, runTime = 0.4) => { live.delete(o); return new M.FadeOut(o, { runTime }); };
  const morph = (o, target, runTime = 0.9) => new M.Transform(o, target, { runTime });
  const pulse = (o, color, runTime = 0.8) => new M.Indicate(o, { color, scaleFactor: 1.08, runTime });

  function line(start, end, color, strokeWidth = 2) {
    return new M.Line({ start, end, color, strokeWidth });
  }
  function label(value, position, size, color, width, height = 0.5, mono = false) {
    const text = T(value, size, color, mono, true);
    text.scale(Math.min(1, width / text.getWidth(), height / text.getHeight()));
    return text.moveTo(position);
  }
  function rect(w, h, x, y, stroke, fill, opacity, sw = 2, r = 0.08) {
    const b = new M.RoundedRectangle({ width: w, height: h, cornerRadius: r, color: stroke, strokeWidth: sw });
    b.setFill(fill, opacity);
    return b.moveTo(pt(x, y));
  }

  // ---- one big note card (centred) ----
  let noteNow = null;
  function noteA(heading, detail, color, y = P ? -3.7 : -1.95) {
    const a = [];
    if (noteNow) a.push(exit(noteNow, 0.3));
    noteNow = heading ? group(
      label(heading, pt(0, y + (detail ? 0.3 : 0)), 34, color, FW - 1.4, 0.6),
      ...(detail ? [label(detail, pt(0, y - 0.32), 25, ink, FW - 1.4, 0.46)] : [])) : null;
    if (noteNow) a.push(enter(noteNow, 0.5));
    return a;
  }

  // ===== part A: a minimal sensitivity report, one row at a time =====
  const HY = P ? 3.9 : 1.85;
  const rowY = k => P ? 2.6 - k * 1.85 : 0.92 - k * 0.9;
  const LX = P ? 0 : -2.7, VX = P ? 0 : 3.3;
  const valY = k => P ? rowY(k) - 0.62 : rowY(k);
  const header = group(label("Sensitivity report", pt(0, HY), 36, ink, FW - 1.4, 0.6),
    line(pt(P ? -3.4 : -6.0, HY - 0.4), pt(P ? 3.4 : 6.0, HY - 0.4), muted, 1.5));
  const rowBox = k => rect(P ? 7.2 : 12.0, P ? 1.55 : 0.78, 0, P ? rowY(k) - 0.31 : rowY(k), grid, card, 0.6, 1.5, 0.14);
  const rowName = (k, s) => label(s, pt(LX, rowY(k)), 30, muted, P ? 6.6 : 5.6, 0.52);
  const rowVal = (k, s, color) => label(s, pt(VX, valY(k)), 34, color, P ? 6.6 : 5.0, 0.58, true);

  const box0 = rowBox(0), box1 = rowBox(1), box2 = rowBox(2);
  const name0 = rowName(0, "Standard-tray margin");
  const name1 = rowName(1, "Allowable decrease");
  const name2 = rowName(2, "Allowable increase");
  const val0 = rowVal(0, "3 coins", cyan);
  const val1 = rowVal(1, "3 − 2 = 1", amber);
  const val2 = rowVal(2, "No upper limit", green);


  // Real problems have hundreds of products. Nobody turns profit lines by hand.
  await until(S(0));
  await play(...noteA("Hundreds of products", "", ink, 0));

  // So the computer gives us a table, called a sensitivity report.
  await until(S(1));
  await play(enter(header), ...noteA(null));

  // It shows how far numbers can change before the current best plan needs to change.
  await until(S(2));
  await play(pulse(header, ink));

  // Let us read one row of it, for our bakery.
  await until(S(3));
  await play(enter(box0), enter(name0));

  // Look at the first value: the standard-tray margin. It is three coins per tray.
  await until(S(4));
  await play(enter(val0), pulse(name0, cyan));

  // The next column is the allowable decrease. It tells how far this margin can fall safely.
  await until(S(5));
  await play(enter(box1), enter(name1));

  // We found that the turning point is two coins.
  await until(S(6));
  await play(...noteA("Turning point: 2 coins", "", amber));

  // So the margin can fall from three down to two. Three minus two equals one.
  await until(S(7));
  await play(enter(val1));

  // So the allowable decrease is one coin.
  await until(S(8));
  await play(morph(val1, rowVal(1, "1 coin", amber), 0.65));

  // The next column is the allowable increase. It tells how far the margin can rise safely.
  await until(S(9));
  await play(enter(box2), enter(name2));

  // Here, there is no upper limit.
  await until(S(10));
  await play(enter(val2), pulse(name2, green));

  // Why? Because when standard trays earn more, we want even more of them.
  await until(S(11));
  await play(pulse(val2, green));

  // But standard dough stops us at four. So four and one remains the best plan.
  await until(S(12));
  await play(...noteA("(4, 1) stays best", "Standard dough caps x at 4", green));

  // Now see how the report and the safe range say the same thing.
  await until(S(13));
  await play(pulse(val1, amber), pulse(val2, green));

  // Three minus the decrease of one gives two at the bottom. There is no limit at the top.
  await until(S(14));
  await play(...noteA("3 − 1 = 2", "No upper limit", amber));

  // So the safe range is two coins or more, exactly what the slider showed.
  await until(S(15));
  await play(...noteA("Standard margin ≥ 2", "Safe range for (4, 1)", green));

  // Before we go on, ask yourself: if the margin falls by half a coin, is the plan safe?
  await until(S(16));
  await play(pulse(val1, amber));

  // Yes. Half a coin is less than the allowable decrease of one coin.
  await until(S(17));
  await play(...noteA("½ < 1 coin", "Within the allowable decrease", green));

  // The margin becomes two and a half, which is still above two.
  await until(S(18));
  await play(...noteA("3 − ½ = 2½ coins", "Above 2 coins", green));

  // So, remember: the allowable decrease and the allowable increase give the safe range.
  await until(S(19));
  await play(pulse(name1, amber), pulse(name2, green));

  // Now let us use all these ideas in a second, new place: a print shop.
  await until(S(20));
  await play(pulse(header, ink));

  const fade = Math.min(0.5, (E(LAST) - S(LAST)) * 0.22);
  await until(Math.max(S(LAST), E(LAST) - fade));
  await play(...[...live].map(o => exit(o, fade)));
}
