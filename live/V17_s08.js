// STEP 08
export default async function (L) {
  const { M, S, E, until, play, T, P, C } = L;
  const RED = '#fb7185';
  const pt = (x, y) => [x, y, 0];
  const scene = new Set();
  const width = P ? 6.7 : 10.9;
  const height = P ? 7.6 : 4.6;

  function text(label, size, color, x, y, max = width - 0.65) {
    const object = T(label, size, color, true);
    if (object.getWidth() > max) object.scale(max / object.getWidth());
    object.moveTo(pt(x, y));
    return object;
  }

  function box(w, h, x, y, stroke, fill = C.card, opacity = 0.98) {
    const object = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.16, color: stroke, strokeWidth: 1.7 });
    object.setFill(fill, opacity);
    object.moveTo(pt(x, y));
    return object;
  }

  function group(...objects) {
    return new M.VGroup(...objects);
  }

  async function enter(...objects) {
    await play(...objects.map(object => new M.FadeIn(object, { runTime: 0.33 })));
    objects.forEach(object => scene.add(object));
  }

  async function leave(...objects) {
    const visible = objects.filter(object => scene.delete(object));
    if (visible.length) await play(...visible.map(object => new M.FadeOut(object, { runTime: 0.27 })));
  }

  async function clear() {
    await leave(...scene);
  }

  async function pulse(...objects) {
    await play(...objects.map(object => new M.Indicate(object, {
      color: C.amber, scaleFactor: 1.03, runTime: 0.48
    })));
  }

  function card(title, value, note = '', color = C.amber, x = 0, y = 0, w = width, h = height) {
    const heading = text(title, 25, color, x, y + h * 0.33, w - 0.48);
    const result = text(value, 47, color, x, y + 0.05, w - 0.55);
    const detail = note ? [text(note, 24, C.ink, x, y - h * 0.32, w - 0.5)] : [];
    return group(box(w, h, x, y, color), heading, result, ...detail);
  }

  let focus;
  async function display(title, value, note = '', color = C.amber) {
    await leave(focus);
    focus = card(title, value, note, color);
    await enter(focus);
  }

  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: C.amber, strokeWidth: 2.2 });
    bg.setFill(C.card, 0.96);
    bg.moveTo([cx, cy, 0]);
    const head = T("YOUR TURN", 30, C.amber);
    head.moveTo([cx, cy + h / 2 - 0.42, 0]);
    const line = (s, y, color = C.ink) => {
      const m = T(s, 44, color, true);
      if (m.getWidth() > w - 0.5) m.scale((w - 0.5) / m.getWidth());
      m.moveTo([cx, y, 0]);
      return m;
    };
    const a = line(line1, cy + 0.38);
    const b = line(line2, cy - 0.34);
    const r = 0.30, ry = cy - h / 2 + 0.55;
    const track = new M.Circle({ radius: r, color: C.grid, strokeWidth: 1.5 });
    track.moveTo([cx, ry, 0]);
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.055, color: C.amber, strokeWidth: 0 });
      d.setFill(C.amber, 1);
      d.moveTo([cx + r * Math.cos(ang), ry + r * Math.sin(ang), 0]);
      return d;
    });
    return { bg, head, a, b, track, dots, line, y2: cy - 0.34 };
  }

  async function countdown(card, i) {
    await until(S(i));
    const t = E(i) - S(i);
    await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), { lagRatio: 1, runTime: t }));
  }


  async function question(a, b) {
    const card = turnCard(0, 0.12, width, P ? 4.8 : 4.2, a, b);
    await clear();
    await enter(card.bg, card.head, card.a, card.b, card.track, ...card.dots);
    return card;
  }

  const wood = '#986843';
  const lightWood = '#cc9a6d';
  const cream = '#f8dfb5';
  const sx = P ? 1.68 : 3.36;
  const machineY = P ? -0.88 : -0.27;
  const posterY = P ? 2.25 : 0.83;

  function detailLine(x1, y1, x2, y2, color) {
    return new M.Line({ start: pt(x1, y1), end: pt(x2, y2), color, strokeWidth: 2 });
  }

  const room = group(
    box(width, height, 0, 0, wood, '#342935'),
    box(P ? 5.62 : 8.68, P ? 1.0 : 0.57, 0, P ? 3.23 : 1.78, wood, '#784d38'),
    text('Print shop', 30, cream, 0, P ? 3.26 : 1.80, 4.0),
    box(width - 0.58, 0.26, 0, P ? -1.58 : -1.07, cream, lightWood),
    box(width - 0.83, P ? 1.52 : 0.86, 0, P ? -2.40 : -1.62, lightWood, wood)
  );

  function posterAt(x, y, color) {
    const sheet = box(0.60, 0.84, x, y, color, cream);
    const print = box(0.40, 0.30, x, y + 0.12, color, color);
    return group(sheet, print, detailLine(x - 0.16, y - 0.15, x + 0.16, y - 0.15, wood),
      detailLine(x - 0.16, y - 0.24, x + 0.09, y - 0.24, wood));
  }

  const posters = group(posterAt(-0.70, posterY, C.pink), posterAt(0, posterY, C.cyan), posterAt(0.70, posterY, C.violet));
  const paper = group(
    box(2.05, 0.28, -sx, machineY - 0.48, C.cyan, '#26374f'),
    ...[0, 1, 2].map(index => box(1.56, 0.16, -sx, machineY - 0.27 + index * 0.17, C.cyan, cream))
  );
  const printerX = sx;
  const printer = group(
    box(2.28, 1.16, printerX, machineY, C.violet, '#29314e'),
    box(1.6, 0.16, printerX, machineY + 0.18, '#121827', '#121827'),
    ...[0, 1, 2, 3].map(index => box(0.18, 0.15, printerX + (index - 1.5) * 0.35, machineY - 0.25, C.violet, C.violet))
  );

  function sign(label, x, y, color, max = 2.82) {
    return group(box(max, 0.58, x, y, color), text(label, 21, color, x, y, max - 0.22));
  }

  const paperLimit = sign('3 sheets', -sx, machineY + 1.02, C.cyan);
  const printerLimit = sign('4 printer slots', sx, machineY + 1.02, C.violet);
  const unitCost = sign('1 sheet + 1 slot', 0, P ? 0.83 : -0.07, C.ink);
  const profitTag = sign('2 coins / poster', 0, P ? 1.50 : -0.79, C.amber);

  const top = P ? 2.82 : 1.63;
  const rowStep = P ? 1.16 : 0.69;
  let sheet;
  let rows = [];
  async function startSheet(title) {
    await clear();
    rows = [];
    sheet = group(box(width, height, 0, 0.15, C.violet), text(title, 28, C.violet, 0, top + 0.13));
    await enter(sheet);
  }
  async function row(label, color = C.ink) {
    const result = text(label, 34, color, 0, top - (rows.length + 1) * rowStep);
    rows.push(result);
    await enter(result);
  }

  const appX = P ? 0 : 3.13;
  const controlX = P ? 0 : -2.75;
  const appW = P ? 6.38 : 4.65;
  function slider(label, n, max, x, y, color, locked = false) {
    const w = P ? 4.8 : 3.55;
    const knob = new M.Circle({ radius: 0.11, color, strokeWidth: 2 });
    knob.setFill(color, 1);
    knob.moveTo(pt(x - w / 2 + w * n / max, y - 0.14));
    return group(box(w + 0.58, 0.64, x, y, C.grid),
      text(label + '   ' + n + (locked ? ' coins' : ''), 19, color, x, y + 0.12, w),
      detailLine(x - w / 2, y - 0.14, x + w / 2, y - 0.14, C.muted), knob);
  }

  const controlY = P ? 1.40 : 0.19;
  const appFrame = group(box(width, height, 0, 0, C.violet), text('Bakery application', 29, C.violet, 0, P ? 3.24 : 1.88));
  const bidControls = group(
    slider('Standard-stock price', 1, 3, controlX, controlY - 0.70, C.cyan, true),
    slider('Rich-stock price', 0, 3, controlX, controlY - 1.40, C.pink, true),
    slider('Mixer price', 2, 3, controlX, controlY - 2.10, C.violet, true)
  );
  function planControls(x, y) {
    return group(slider('Standard trays', x, 4, controlX, controlY + 0.70, C.cyan),
      slider('Rich trays', y, 3, controlX, controlY, C.pink));
  }
  const startPlan = planControls(2, 2);
  const bestPlan = planControls(4, 1);
  const appY = P ? -2.43 : -0.03;
  const status = (value, note, color) => card('Gap = full bid − plan profit', value, note, color, appX, appY,
    appW, P ? 2.22 : 2.94);

  await until(S(0));
  await enter(room);

  await until(S(1));
  await pulse(room);

  await until(S(2));
  await enter(posters);

  await until(S(3));
  await enter(paper, printer);

  await until(S(4));
  await enter(paperLimit);
  await enter(printerLimit);

  await until(S(5));
  await enter(unitCost);

  await until(S(6));
  await enter(profitTag);

  await until(S(7));
  await pulse(profitTag, paperLimit, printerLimit);

  await until(S(8));
  await startSheet('Print-shop model');

  await until(S(9));
  await row('p = posters per day', C.cyan);

  await until(S(10));
  await row('Maximize 2p', C.amber);

  await until(S(11));
  await row('Paper   ·   p ≤ 3', C.cyan);

  await until(S(12));
  await row('Printer   ·   p ≤ 4', C.violet);

  await until(S(13));
  await row('p ≥ 0');

  await until(S(14));
  await startSheet('Buyer’s bid');

  await until(S(15));
  await row('Paper price per sheet', C.cyan);
  await row('Printer price per slot', C.violet);

  await until(S(16));
  await row('Paper price + printer price ≥ 2', C.amber);

  await until(S(17));
  await row('Both prices ≥ 0', C.green);

  await until(S(18));
  await startSheet('Check the plan');
  await row('3 posters', C.cyan);

  await until(S(19));
  await row('Paper   ·   3 ≤ 3', C.cyan);

  await until(S(20));
  await row('Printer   ·   4 − 3 = 1', C.violet);

  await until(S(21));
  await row('1 unused printer slot', C.violet);

  await until(S(22));
  await pulse(rows[3]);

  await until(S(23));
  await clear();
  await display('Unused printer slot', 'Printer price = 0', 'The matching price of a resource with slack is zero', C.violet);

  await until(S(24));
  await display('Posters are produced', 'Paper price + 0 = 2', 'The poster charge equals its profit');

  await until(S(25));
  await display('Paper price', '2 coins per sheet', '', C.cyan);

  await until(S(26));
  await startSheet('Compare the totals');
  await row('Profit   ·   3 × 2 = 6', C.green);

  await until(S(27));
  await row('Bid   ·   3 × 2 + 4 × 0 = 6', C.amber);

  await until(S(28));
  await row('6 = 6   ·   3 posters is optimal', C.green);

  await until(S(29));
  await startSheet('Another feasible bid');
  await row('Paper price = 0', C.cyan);
  await row('Printer price = 2', C.violet);

  await until(S(30));
  await row('Charge   ·   0 + 2 = 2', C.green);

  await until(S(31));
  const exercise = await question('3 sheets · 4 printer slots', '3 × 0 + 4 × 2 = ?');

  await countdown(exercise, 32);
  exercise.dots.forEach(dot => scene.delete(dot));

  await until(S(33));
  await startSheet('Full price of the second bid');
  await row('3 × 0 = 0', C.cyan);
  await row('4 × 2 = 8', C.violet);

  await until(S(34));
  await row('0 + 8 = 8 coins', C.amber);

  await until(S(35));
  await row('8 > 6   ·   A ceiling with a gap', RED);

  await until(S(36));
  await clear();
  await display('Matching bid', '6 coins = 6 coins', 'Three posters is the best plan', C.green);

  await until(S(37));
  await pulse(focus);

  await until(S(38));
  await display('Feasible bid', 'Profit ≤ full bid', 'The bid is a ceiling for every allowed plan');

  await until(S(39));
  await display('Matching profit and bid', 'Profit = full bid', 'An allowed plan that reaches the ceiling is best', C.green);

  await until(S(40));
  await display('Unused resource', 'Matching price = 0', '', C.violet);

  await until(S(41));
  await display('Product we make', 'Charge = profit', '', C.cyan);

  await until(S(42));
  await display('Unbounded profit', 'No feasible bid', 'Profit can grow without a ceiling');

  await until(S(43));
  await clear();
  await enter(appFrame, bidControls, startPlan);
  let gap = status('Check both rules', 'Allowed plan  ·  Feasible bid', C.green);
  await enter(gap);

  await until(S(44));
  await leave(gap);
  gap = status('Bid − profit', 'Compare the totals', C.amber);
  await enter(gap);

  await until(S(45));
  await leave(gap);
  gap = status('14 − 10 = 4', 'The plan is below the bid', C.amber);
  await enter(gap);

  await until(S(46));
  await leave(gap, startPlan);
  gap = status('14 − 14 = 0', 'Allowed plan  ·  Feasible bid', C.green);
  await enter(bestPlan, gap);

  await until(S(47));
  await pulse(gap);

  await until(S(48));
  await leave(gap);
  gap = status('14 − 14 = 0', 'Zero gap · Best plan proved', C.green);
  await enter(gap);

  await until(S(49));
  await pulse(appFrame);

  await until(E(49));
}
