// STEP 08
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
 
  // V9: Final recap and practice
  // This module provides a clean visual conclusion for the final narration.
  // x = cyan, y = pink throughout.
 
  const X = C.cyan;
  const Y = C.pink || "#EC78B5";
  const GOLD = C.amber;
  const GREEN = C.green;
  const VIOLET = C.violet;
  const INK = C.ink;
  const MUTED = C.muted;
  const CARD = C.card;
 
  const FS = P ? 0.84 : 1;
 
  const TOP = P ? 4.55 : 2.55;
  const CENTER = P ? 0.2 : 0.1;
  const BOTTOM = P ? -3.65 : -2.55;
 
  let main = null;
  let formula = null;
  let heading = null;
 
  function text(value, size = 25, color = INK, bold = true) {
    const t = T(value, Math.round(size * FS), color, bold);
    const maxWidth = FW - 0.8;
 
    if (t.getWidth() > maxWidth) {
      t.scale(maxWidth / t.getWidth());
    }
 
    return t;
  }
 
  function panel(w, h, color, opacity = 0.95) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: 0.18,
      color,
      strokeWidth: 2
    });
 
    r.setFill(CARD, opacity);
    return r;
  }
 
  function equation(value, color = X) {
    const t = text(value, 34, color);
 
    const width = Math.min(
      FW - 0.8,
      Math.max(3.2, t.getWidth() + 0.8)
    );
 
    const bg = panel(width, P ? 0.95 : 1.0, color);
 
    bg.moveTo([0, BOTTOM, 0]);
    t.moveTo([0, BOTTOM, 0]);
 
    return new M.VGroup(bg, t);
  }
 
  async function setFormula(value, color = X) {
    const next = equation(value, color);
    const animations = [new M.FadeIn(next)];
 
    if (formula) animations.push(new M.FadeOut(formula));
 
    await play(...animations);
    formula = next;
  }
 
  async function setHeading(value, color = X) {
    const next = text(value, 23, color);
    next.moveTo([0, TOP, 0]);
 
    const animations = [new M.FadeIn(next)];
    if (heading) animations.push(new M.FadeOut(heading));
 
    await play(...animations);
    heading = next;
  }
 
  async function setMain(next) {
    const animations = [new M.FadeIn(next)];
    if (main) animations.push(new M.FadeOut(main));
 
    await play(...animations);
    main = next;
  }
 
  function cardScene(title, equationText, color) {
    const width = P ? 6.5 : 8.5;
    const height = P ? 2.2 : 2.45;
 
    const bg = panel(width, height, color);
    bg.moveTo([0, CENTER, 0]);
 
    const titleText = text(title, 24, color);
    titleText.moveTo([0, CENTER + 0.5, 0]);
 
    const eq = text(equationText, 34, color);
    eq.moveTo([0, CENTER - 0.35, 0]);
 
    return new M.VGroup(bg, titleText, eq);
  }
 
  function finalScene() {
    const parts = [];
 
    const left = panel(
      P ? 3.0 : 4.3,
      1.55,
      X
    );
 
    const right = panel(
      P ? 3.0 : 4.3,
      1.55,
      GREEN
    );
 
    const sep = P ? 1.65 : 2.45;
 
    left.moveTo([-sep, CENTER, 0]);
    right.moveTo([sep, CENTER, 0]);
 
    const l1 = text("ORIGINAL", 22, X);
    const l2 = text("MIN COST", 27, X);
 
    const r1 = text("CONVERTED", 22, GREEN);
    const r2 = text("MAX −COST", 27, GREEN);
 
    l1.moveTo([-sep, CENTER + 0.35, 0]);
    l2.moveTo([-sep, CENTER - 0.3, 0]);
 
    r1.moveTo([sep, CENTER + 0.35, 0]);
    r2.moveTo([sep, CENTER - 0.3, 0]);
 
    parts.push(left, right, l1, l2, r1, r2);
 
    return new M.VGroup(...parts);
  }
 
  async function beat(i) {
    await until(S(i));
  }
 
  // 00: Rewritten bakery rules.
  await beat(0);
  await setHeading("THE RULES ARE READY", GREEN);
  await setMain(cardScene(
    "STANDARD FORM",
    "EQUALITIES + NONNEGATIVE VARIABLES",
    GREEN
  ));
 
  // 01: Preparing the order has a cost.
  await beat(1);
  await setHeading("NOW COMPARE COSTS", GOLD);
 
  // 02: Original unit costs.
  await beat(2);
  await setMain(cardScene(
    "COST PER TRAY",
    "STANDARD 3 • RICH 2",
    GOLD
  ));
 
  // 03: Three standard and two rich.
  await beat(3);
  await setFormula("x = 3, y = 2", X);
 
  // 04: Standard cost.
  await beat(4);
  await setFormula("3 × 3 = 9", X);
 
  // 05: Rich cost.
  await beat(5);
  await setFormula("2 × 2 = 4", Y);
 
  // 06: Total.
  await beat(6);
  await setFormula("9 + 4 = 13", GOLD);
 
  // 07: Minimise.
  await beat(7);
  await setHeading("FIND THE LOWEST COST", GREEN);
 
  // 08: Cost function.
  await beat(8);
  await setFormula("COST = 3x + 2y", GOLD);
 
  // 09: Maximisation method.
  await beat(9);
  await setHeading("SIMPLEX CAN MAXIMISE", VIOLET);
 
  // 10: Equivalent objective.
  await beat(10);
  await setMain(finalScene());
 
  // 11: Negative cost.
  await beat(11);
  await setFormula("MAXIMISE −3x − 2y", GREEN);
 
  // 12: First score.
  await beat(12);
  await setFormula("−13", VIOLET);
 
  // 13: Second plan.
  await beat(13);
  await setHeading("A CHEAPER PLAN", GREEN);
  await setFormula("x = 2, y = 3", X);
 
  // 14: Cost components.
  await beat(14);
  await setFormula("6 + 6", GOLD);
 
  // 15: Total.
  await beat(15);
  await setFormula("6 + 6 = 12", GREEN);
 
  // 16: New score.
  await beat(16);
  await setFormula("−12", GREEN);
 
  // 17: Compare scores.
  await beat(17);
  await setFormula("−12 > −13", GREEN);
 
  // 18: Both allowed.
  await beat(18);
  await setHeading("BOTH PLANS ARE ALLOWED", GREEN);
 
  // 19: Lower cost.
  await beat(19);
  await setFormula("12 < 13", GREEN);
 
  // 20: Optimal cost.
  await beat(20);
  await setMain(cardScene(
    "BEST ALLOWED PLAN",
    "2 STANDARD + 3 RICH",
    GREEN
  ));
  await setFormula("MINIMUM COST = 12", GOLD);
 
  // 21: Reverse objective sign.
  await beat(21);
  await setFormula("−(−12) = 12", GOLD);
 
  // 22: Recover variables.
  await beat(22);
  await setHeading("RECOVER ORIGINAL AMOUNTS", X);
  await setFormula("x = 2 + h", X);
 
  // 23: h = 0.
  await beat(23);
  await setFormula("h = 0", GREEN);
 
  // 24: Original values.
  await beat(24);
  await setFormula("x = 2, y = 3", GREEN);
 
  // 25: Conversion recap begins.
  await beat(25);
  await setHeading("THE CONVERSION RULES", VIOLET);
 
  // 26: Slack and surplus.
  await beat(26);
  await setMain(cardScene(
    "LIMIT RULES",
    "≤ ADD s     ≥ SUBTRACT e",
    GREEN
  ));
 
  // 27: Equalities and negative multipliers.
  await beat(27);
  await setMain(cardScene(
    "SIGNS",
    "= KEEP     ×(−1) FLIP",
    GOLD
  ));
 
  // 28: Non-positive variable.
  await beat(28);
  await setMain(cardScene(
    "NON-POSITIVE VARIABLE",
    "d = −u",
    X
  ));
 
  // 29: Unrestricted variable.
  await beat(29);
  await setMain(cardScene(
    "UNRESTRICTED VARIABLE",
    "t = p − q",
    VIOLET
  ));
 
  // 30: Positive minimum.
  await beat(30);
  await setMain(cardScene(
    "POSITIVE MINIMUM",
    "x = 2 + h",
    X
  ));
 
  // 31: Objective conversion.
  await beat(31);
  await setMain(finalScene());
  await setFormula("MIN COST ↔ MAX (−COST)", GREEN);
 
  // 32: Same mathematical problem.
  await beat(32);
  await setHeading("SAME PROBLEM • NEW FORM", GREEN);
  await setFormula("MINIMUM COST = 12", GOLD);
 
  // 33: Final practice invitation.
  await beat(33);
  await setHeading("PRACTISE IN THE APPLICATION", X);
  await setMain(cardScene(
    "TRY THE CONVERSIONS",
    "CHANGE • CHECK • COMPARE",
    GREEN
  ));
 
  // End on an empty stage.
  await until(E(33));
 
  const remaining = [main, formula, heading].filter(Boolean);
 
  if (remaining.length) {
    await play(...remaining.map(o => new M.FadeOut(o)));
  }
}
