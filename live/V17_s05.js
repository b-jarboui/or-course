// STEP 05
export default async function (L) {
  const { M, S, E, until, play, T, P, C } = L;
  const w = P ? 6.7 : 10.2;
  const h = P ? 7.6 : 4.6;
  const rise = P ? 1.13 : 0.73;

  function text(label, size, color, y) {
    const object = T(label, size, color, true);
    if (object.getWidth() > w - 0.64) object.scale((w - 0.64) / object.getWidth());
    object.moveTo([0, y, 0]);
    return object;
  }

  const frame = new M.RoundedRectangle({
    width: w, height: h, cornerRadius: 0.18, color: C.violet, strokeWidth: 1.8
  });
  frame.setFill(C.card, 0.96);
  let visible = [];

  async function display(title, ...rows) {
    const heading = text(title, 28, title === 'YOUR TURN' ? C.amber : C.violet,
      h / 2 - (P ? 0.80 : 0.51));
    const firstY = (rows.length - 1) * rise / 2 - 0.28;
    const entries = rows.map(([label, color], index) =>
      text(label, P ? 30 : 32, color, firstY - index * rise));
    if (visible.length) {
      await play(...visible.map(object => new M.FadeOut(object, { runTime: 0.20 })));
    }
    visible = [heading, ...entries];
    await play(...visible.map(object => new M.FadeIn(object, { runTime: 0.33 })));
  }

  const standardRule = ['u + w = 3', C.cyan];
  const richRule = ['v + w = 2', C.pink];
  const standardPrice = ['Standard stock · u = 1', C.cyan];
  const richPrice = ['Rich stock · v = 0', C.pink];
  const mixerPrice = ['Mixer slot · w = 2', C.violet];
  const standardCost = ['Standard stock · 4 × 1 = 4', C.cyan];
  const richCost = ['Rich stock · 3 × 0 = 0', C.pink];
  const mixerCost = ['Mixer slots · 5 × 2 = 10', C.violet];
  const total = ['4 + 0 + 10 = 14 coins', C.amber];
  const standardCharge = ['Standard tray · 1 + 2 = 3', C.cyan];
  const richCharge = ['Rich tray · 0 + 2 = 2', C.pink];

  await until(S(0));
  await play(new M.FadeIn(frame, { runTime: 0.36 }));
  await display('Find a matching bid', standardRule, richRule);
  await until(S(2));
  await display('Unused rich stock', richPrice);
  await until(S(4));
  await display('Rich-tray price rule', richRule, richPrice);
  await until(S(5));
  await display('Rich-tray price rule', richRule, ['0 + w = 2', C.pink]);
  await until(S(6));
  await display('Solve for w', ['0 + w = 2', C.pink], ['w = 2', C.violet]);
  await until(S(7));
  await display('Mixer price', mixerPrice);
  await until(S(8));
  await display('Standard-tray price rule', standardRule, mixerPrice);
  await until(S(9));
  await display('YOUR TURN', standardRule, ['w = 2 · What is u?', C.amber]);
  await until(E(10));
  await display('Substitute w = 2', standardRule, ['u + 2 = 3', C.cyan]);
  await until(S(13));
  await display('Solve for u', ['u + 2 = 3', C.cyan], ['u = 3 − 2 = 1', C.amber]);
  await until(S(14));
  await display('Standard-stock price', standardPrice);
  await until(S(15));
  await display('Matching resource prices', standardPrice, richPrice, mixerPrice);
  await until(S(18));
  await display('Full resource bid', standardCost, richCost);
  await until(S(19));
  await display('Full resource bid', standardCost, richCost, mixerCost, total);
  await until(S(20));
  await display('The totals match', ['Plan profit · 14 coins', C.green], ['Full bid · 14 coins', C.amber]);
  await until(S(21));
  await display('Check the tray charges', standardCharge);
  await until(S(22));
  await display('Check the tray charges', standardCharge, richCharge);
  await until(S(23));
  await display('Feasible bid', standardCharge, richCharge, ['All prices are ≥ 0', C.green]);
  await until(S(24));
  await display('Where the prices came from', ['Unused rich stock gives v = 0', C.pink],
    ['Tight rules give u = 1 and w = 2', C.green]);
  await until(S(25));
  await display('Next · The final simplex tableau', standardPrice, richPrice, mixerPrice);
  await until(Math.max(S(25), E(25) - 0.35));
  await play(...[frame, ...visible].map(object => new M.FadeOut(object, { runTime: 0.35 })));
}
