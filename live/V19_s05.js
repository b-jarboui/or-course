// STEP 05
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const { cyan, pink, violet, amber, ink, muted, card } = C;
  const green = "#4ade80";
  const orange = "#fb923c";
  const grey = "#94a3b8";
  const LAST = 47;

  const pt = (x, y, z = 0) => [x, y, z];
  const group = (...objects) => new M.VGroup(...objects);
  const live = new Set();
  const enter = (o, runTime = 0.6) => { live.add(o); return new M.FadeIn(o, { runTime }); };
  const exit = (o, runTime = 0.4) => { live.delete(o); return new M.FadeOut(o, { runTime }); };
  const morph = (o, target, runTime = 0.9) => new M.Transform(o, target, { runTime });
  const pulse = (o, color, runTime = 0.8) => new M.Indicate(o, { color, scaleFactor: 1.08, runTime });
  const clearAll = (rt = 0.5) => play(...[...live].map(o => exit(o, rt)));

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
  function circle(r, x, y, stroke, fill, opacity, sw = 2) {
    const c = new M.Circle({ radius: r, color: stroke, strokeWidth: sw });
    c.setFill(fill, opacity);
    return c.moveTo(pt(x, y));
  }
  function coin(x, y, color, r = 0.36) {
    return group(circle(r * 1.35, x, y, color, color, 0.12, 0), circle(r, x, y, color, color, 0.9, 2),
      circle(r * 0.68, x, y, "#ffffff", color, 0, 1.5));
  }
  function tray(color, x, y, w = 0.8) {
    const h = w * 0.58;
    return group(rect(w, h, x, y, color, color, 0.85, 2, 0.07),
      rect(w * 0.72, h * 0.5, x, y, "#ffffff", color, 0.0, 1.2, 0.05));
  }

  // ---- big centred equation line (part A and part C) ----
  const QY = P ? -1.3 : -1.25;
  let eqNow = null;
  function eqA(s, color = ink) {
    const a = [];
    if (eqNow) a.push(exit(eqNow, 0.3));
    eqNow = s ? label(s, pt(0, QY), 46, color, FW - 1.2, 0.8, true) : null;
    if (eqNow) a.push(enter(eqNow, 0.5));
    return a;
  }

  // ===== part A: margin coins against resource-charge coins =====
  const MY = P ? 2.6 : 0.55, CYc = P ? 0.55 : 0.55;
  const mX = k => (P ? -1.43 : -4.6) + k * 0.95;
  const cX = k => (P ? -0.95 : 1.9) + k * 0.95;
  const gold = [0, 1, 2, 3].map(k => coin(mX(k), MY, amber));
  const charge = [0, 1, 2].map(k => coin(cX(k), CYc, violet));
  const marginName = label("Margin: 4 coins", pt((mX(0) + mX(3)) / 2, MY + 0.85), 30, amber, 4.2, 0.52);
  const chargeName = label("Resource charge: 3 coins", pt((cX(0) + cX(2)) / 2, CYc + 0.85), 30, violet, P ? 5.5 : 4.6, 0.52);

  // ===== part B: the swap in the bakery =====
  const SX = k => (P ? -2.8 : -5.2) + k * (P ? 1.4 : 1.25);
  const SYs = P ? 1.6 : 0.4, SW = P ? 1.2 : 1.05;
  const slots = group(...[0, 1, 2, 3, 4].map(k => rect(SW, 0.8, SX(k), SYs, violet, card, 0.5, 2, 0.1)),
    label("Mixer: 5 spaces", pt(SX(2), SYs - 0.75), 26, violet, 4, 0.45));
  const counter = v => label(`Profit: ${v} coins`, pt(SX(2), SYs + 1.0), 34, amber, 4.6, 0.58);
  const trays = [0, 1, 2, 3].map(k => tray(cyan, SX(k), SYs)).concat([tray(pink, SX(4), SYs)]);
  let profit = counter(14);

  const RX = P ? 0 : 3.8, RY = P ? -1.2 : 0.4, RW = P ? 7.0 : 5.2;
  let readout = null;
  async function explain(heading, detail, color, ...extra) {
    const anims = [...extra];
    if (readout) anims.push(exit(readout, 0.3));
    const anchor = new M.Rectangle({ width: 0.04, height: 0.04, strokeWidth: 0 });
    anchor.setFill(color, 0);
    anchor.moveTo(pt(RX, RY));
    readout = group(anchor,
      label(heading, pt(RX, RY + (detail ? 0.31 : 0)), 37, color, RW, 0.66, true),
      ...(detail ? [label(detail, pt(RX, RY - 0.34), 25, ink, RW, 0.48)] : [])
    );
    anims.push(enter(readout, 0.5));
    await play(...anims);
  }

  // ===== part C: three margins, three cards =====
  const cardPos = k => P ? pt(0, 3.25 - k * 2.15) : pt(-4.45 + k * 4.45, 0.55);
  const CWd = P ? 6.0 : 4.0, CHt = P ? 1.85 : 2.3;
  function resultCard(k, margin, rc, prof, color) {
    const [x, y] = cardPos(k);
    const box = rect(CWd, CHt, x, y, color, card, 0.95, 2.5, 0.18);
    const dy = P ? 0.55 : 0.65;
    return group(box,
      label(`Margin ${margin}`, pt(x, y + dy), 30, ink, CWd - 0.5, 0.5, true),
      label(`Reduced cost ${rc}`, pt(x, y), 30, color, CWd - 0.5, 0.5, true),
      label(`Profit ${prof}`, pt(x, y - dy), 30, amber, CWd - 0.5, 0.5, true));
  }
  const cards = [resultCard(0, 4, "+1", 15, green), resultCard(1, 3, "0", 14, grey), resultCard(2, 2, "−1", 13, orange)];
  const QY2 = P ? -4.2 : -1.6;
  function eqB(s, color = ink) {
    const a = [];
    if (eqNow) a.push(exit(eqNow, 0.3));
    eqNow = label(s, pt(0, QY2), 42, color, FW - 1.2, 0.72, true);
    a.push(enter(eqNow, 0.5));
    return a;
  }


  const productX = P ? 0 : -4.5;
  const productY = P ? 4.05 : 2.14;
  const product = tray(green, productX - 0.95, productY, 1.05);
  const productName = label("New tray", pt(productX + 0.55, productY), 28, green, 2.0, 0.48);
  const model = label("x + z ≤ 4     y + z ≤ 3     x + y + z ≤ 5",
    pt(0, P ? -2.7 : -2.13), 28, violet, FW - 1.25, 0.47, true);
  const KX = P ? 0 : -1.5, KY = P ? 1.6 : 0.55;
  const rcName = label("Reduced cost = +1", pt(KX, KY + 1.05), 34, green, 5, 0.6, true);
  const middleProduct = tray(green, 0, P ? 4.78 : 2.1, 1.14);
  const scenarioPrice = value => label(value, pt(0, P ? 5.30 : 2.66), 24, amber, 3.8, 0.34, true);
  let currentPrice = scenarioPrice("3 coins / tray");

  // Suppose the new dough earns four coins per tray.
  await until(S(0));
  await play(enter(product), enter(productName), ...gold.map(c => enter(c)), enter(marginName));

  // So the goal becomes: maximize three x plus two y plus four z.
  await until(S(1));
  await play(...eqA("Maximize 3x + 2y + 4z", amber));

  // The three limits stay exactly as we wrote them.
  await until(S(2));
  await play(enter(model));

  // Four coins! That sounds better than our other products, which earn three and two.
  await until(S(3));
  await play(...gold.map(c => pulse(c, amber, 0.55)), ...eqA("4 > 3 and 4 > 2", amber));

  // So should we make it? Careful: this is where many people make a mistake.
  await until(S(4));
  await play(pulse(product, green));

  // The new tray uses resources that our other trays could use.
  await until(S(5));
  await play(exit(model), pulse(product, green), ...eqA("Shared resources", violet));

  // So we must compare its margin with the value of those resources.
  await until(S(6));
  await play(...eqA("Margin vs resource charge", ink));

  // Look at the balance. On one side, the margin: four coins.
  await until(S(7));
  await play(pulse(marginName, amber), ...gold.map(c => pulse(c, amber, 0.55)));

  // On the other side, the resource charge: three coins.
  await until(S(8));
  await play(...charge.map(c => enter(c)), enter(chargeName));

  // Four minus three equals one.
  await until(S(9));
  await play(...eqA("4 − 3 = 1", ink));

  // So the new tray offers one extra coin of profit, after paying for its resources.
  await until(S(10));
  await play(...gold.slice(0, 3).map(c => exit(c)), ...charge.map(c => exit(c)), exit(chargeName), exit(marginName), morph(gold[3], coin(KX, KY, green, 0.5)), ...eqA("+1 coin", green));

  // This difference is called the reduced cost.
  await until(S(11));
  await play(enter(rcName), pulse(gold[3], green));

  // Reduced cost equals the margin minus the resource charge.
  await until(S(12));
  await play(...eqA("Margin − resource charge", ink));

  // In this video, a positive reduced cost means an unused product can improve our current profit.
  await until(S(13));
  await play(...eqA("Positive → it can raise profit", green));

  // Is this true? Let us check it with real trays.
  await until(S(14));
  await clearAll();
  eqNow = null;

  // Look at the five mixer spaces. Four blue trays and one orange tray earn fourteen coins.
  await until(S(15));
  await play(enter(slots), ...trays.map(t => enter(t)), enter(profit));

  // Now swap one standard tray for one new green tray.
  await until(S(16));
  await explain("Swap 1 tray", "Standard → new", green, morph(trays[0], tray(green, SX(0), SYs)));

  // Now we make three standard trays, one rich tray and one new tray.
  await until(S(17));
  await explain("3 standard, 1 rich, 1 new", "", ink);

  // First, do the limits still hold? Let us check each resource.
  await until(S(18));
  await play(pulse(slots, violet));

  // Standard dough: three standard trays plus one new tray. Three plus one equals four units.
  await until(S(19));
  await explain("3 + 1 = 4", "Standard dough", cyan);

  // Four is the limit, so standard dough is fine.
  await until(S(20));
  await explain("4 ≤ 4", "Standard dough fits", cyan);

  // Rich dough: one rich tray plus one new tray. One plus one equals two units.
  await until(S(21));
  await explain("1 + 1 = 2", "Rich dough", pink);

  // Two is below three, so rich dough is fine too.
  await until(S(22));
  await explain("2 ≤ 3", "Rich dough fits", pink);

  // Mixer: three plus one plus one equals five trays. That is exactly the mixer limit.
  await until(S(23));
  await explain("3 + 1 + 1 = 5", "Mixer (limit 5)", violet, pulse(slots, violet));

  // So the new plan obeys all three limits.
  await until(S(24));
  await explain("All three limits hold", "", green);

  // Now let us calculate the new profit.
  await until(S(25));
  await play(pulse(profit, amber));

  // Three standard trays earn three times three, which equals nine coins.
  await until(S(26));
  await explain("3 × 3 = 9", "coins from standard trays", cyan, ...[1, 2, 3].map(k => pulse(trays[k], cyan)));

  // One rich tray earns two coins.
  await until(S(27));
  await explain("1 × 2 = 2", "coins from the rich tray", pink, pulse(trays[4], pink));

  // One new tray earns four coins.
  await until(S(28));
  await explain("1 × 4 = 4", "coins from the new tray", green, pulse(trays[0], green));

  // Nine plus two plus four equals fifteen coins.
  await until(S(29));
  await explain("9 + 2 + 4 = 15", "coins", amber, morph(profit, counter(15)));

  // Our original profit was fourteen. Fifteen minus fourteen equals one extra coin.
  await until(S(30));
  await explain("15 − 14 = 1", "extra coin", green);

  // That matches the reduced cost of plus one. The prediction was right.
  await until(S(31));
  await explain("Matches +1", "the reduced cost", green);

  // Careful: fifteen is better, but it is not yet the new best plan.
  await until(S(32));
  await explain("15 beats 14", "Best three-product plan still open", amber);

  // To find the new best plan, we would solve the problem again with three products.
  await until(S(33));
  await explain("Solve with x, y and z", "", ink);

  // The reduced cost only tells us that adding the product helps.
  await until(S(34));
  await play(pulse(trays[0], green));

  // Now a different case. Suppose the new tray earns only three coins.
  await until(S(35));
  await clearAll();
  readout = null; eqNow = null;
  await play(enter(cards[0]), enter(middleProduct), enter(currentPrice));

  // Three minus three equals zero. The reduced cost is zero.
  await until(S(36));
  await play(...eqB("3 − 3 = 0", grey));

  // The same swap gives nine plus two plus three, which is fourteen coins.
  await until(S(37));
  await play(enter(cards[1]), ...eqB("9 + 2 + 3 = 14", grey));

  // Fourteen, the same as before. So this change gives no extra profit.
  await until(S(38));
  await play(pulse(cards[1], grey), ...eqB("14 → 14 coins", grey));

  // And at a margin of two coins? The reduced cost is two minus three, or minus one.
  await until(S(39));
  await play(exit(currentPrice), ...eqB("2 − 3 = −1", orange));
  currentPrice = scenarioPrice("2 coins / tray");
  await play(enter(currentPrice));

  // The same swap gives nine plus two plus two, which is thirteen coins.
  await until(S(40));
  await play(enter(cards[2]), ...eqB("9 + 2 + 2 = 13", orange));

  // That is one coin less than fourteen.
  await until(S(41));
  await play(...eqB("14 − 13 = 1 coin less", orange));

  // A negative reduced cost means this product cannot improve the current best profit at that margin.
  await until(S(42));
  await play(pulse(cards[2], orange), ...eqB("Negative: no gain", orange));

  // Let us say the rule twice. A positive reduced cost means: consider adding the product.
  await until(S(43));
  await play(pulse(cards[0], green), ...eqB("Positive: consider adding it", green));

  // In other words, the product must earn more than its resources are worth.
  await until(S(44));
  await play(pulse(cards[0], green));

  // So, remember: reduced cost equals margin minus resource charge.
  await until(S(45));
  await play(...eqB("Margin − resource charge", ink));

  // Plus one gives one more coin. Zero gives nothing. Minus one loses a coin.
  await until(S(46));
  await play(...cards.map((o, k) => pulse(o, [green, grey, orange][k])));

  // Next, we see where a computer shows these numbers for us: the sensitivity report.
  await until(S(47));
  await play(pulse(eqNow, amber));

  const fade = Math.min(0.5, (E(LAST) - S(LAST)) * 0.22);
  await until(Math.max(S(LAST), E(LAST) - fade));
  await play(...[...live].map(o => exit(o, fade)));
}
