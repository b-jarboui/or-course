// STEP 02
export default async function (L) {
  const { M, S, E, until, play, T, P, FW, C } = L;
  const RED = '#fb7185';
  const X = P ? 2.4 : 4.25;
  const xs = [-X, 0, X];
  const y = P ? 2.05 : 0.86;
  const panelY = P ? -1.72 : -1.18;
  const p = (x, h) => [x, h, 0];
  const fadeIn = m => new M.FadeIn(m, { runTime: 0.38 });
  const fadeOut = m => new M.FadeOut(m, { runTime: 0.32 });
  const pulse = (m, color = C.amber) => new M.Indicate(m, { color, scaleFactor: 1.05, runTime: 0.65 });
  const group = (...parts) => new M.VGroup(...parts);
  const line = (a, b, color = C.muted, strokeWidth = 2.5) => new M.Line({ start: a, end: b, color, strokeWidth });

  function label(value, x, h, size, color = C.ink, max = FW - 1) {
    const t = T(value, size, color, false, true);
    if (t.getWidth() > max) t.scale(max / t.getWidth());
    return t.moveTo(p(x, h));
  }

  function panel(w, h, cy, stroke = C.line) {
    const r = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: stroke, strokeWidth: 2 });
    r.setFill(C.card, 0.96);
    return r.moveTo(p(0, cy));
  }

  const dates = ['Today', 'End of year 1', 'End of year 2'];
  const ticks = xs.map((x, i) => group(
    line(p(x, y - 0.10), p(x, y + 0.13), C.cyan),
    label(dates[i], x, y - 0.36, 22, C.ink, 2.13)
  ));
  const axis = line(p(-X - 0.60, y), p(X + 0.60, y));
  const unit = label('Time in years', 0, y - (P ? 1.05 : 0.73), 17, C.muted);
  const timeline = [axis, ...ticks, unit];
  const value = (i, s, color = C.ink) => label(s, xs[i], y + 0.39, P ? 23 : 24, color, P ? 2.24 : 3.0);

  // Each arrow spans one year. Reverse arrows point toward today's value.
  function stepArrow(from, to, operation, color = C.cyan) {
    const start = xs[from];
    const end = xs[to];
    const dir = Math.sign(end - start);
    const left = start + dir * 0.13;
    const right = end - dir * 0.13;
    const base = y + (P ? 0.95 : 0.77);
    const rise = P ? 0.68 : 0.38;
    const at = t => p(left + (right - left) * t, base + rise * 4 * t * (1 - t));
    const segments = Array.from({ length: 16 }, (_, i) => line(at(i / 16), at((i + 1) / 16), color, 2.5));
    const head = [line(p(right - dir * 0.25, base + 0.20), at(1), color),
      line(p(right - dir * 0.30, base - 0.06), at(1), color)];
    return group(...segments, ...head,
      label(operation, (start + end) / 2, base + rise + (P ? 0.40 : 0.31), 22, color, 2.15));
  }

  function calculation(title, lines) {
    const w = P ? 7.02 : 9.7;
    const h = P ? 3.45 : 2.27;
    const top = panelY + h / 2;
    const heading = label(title, 0, top - 0.35, 20, C.cyan, w - 0.6);
    const rows = lines.map(([s, color], i) => label(s, 0,
      top - (P ? 1.10 : 0.79) - i * (P ? 0.78 : 0.48), P ? 32 : 30, color, w - 0.62));
    return { shell: group(panel(w, h, panelY), heading), rows };
  }

  let current = [];
  async function replace(items) {
    if (current.length) await play(...current.map(fadeOut));
    current = items;
    await play(...items.map(fadeIn));
  }

  async function work(i, title, lines, extras = []) {
    const { shell, rows } = calculation(title, lines);
    await replace([...extras, shell, rows[0]]);
    for (let j = 1; j < rows.length; j++) {
      await until(S(i) + (E(i) - S(i)) * (0.32 + 0.31 * (j - 1)));
      await play(fadeIn(rows[j]));
      current.push(rows[j]);
    }
  }

  // V1's YOUR TURN card and fading countdown ring.
  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: C.amber, strokeWidth: 2.2 });
    bg.setFill(C.card, 0.96);
    bg.moveTo([cx, cy, 0]);
    const head = T('YOUR TURN', 30, C.amber);
    head.moveTo([cx, cy + h / 2 - 0.42, 0]);
    const fit = (s, yy) => {
      const m = T(s, 44, C.ink, true);
      if (m.getWidth() > w - 0.5) m.scale((w - 0.5) / m.getWidth());
      return m.moveTo([cx, yy, 0]);
    };
    const a = fit(line1, cy + 0.38);
    const b = fit(line2, cy - 0.34);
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
    return { parts: [bg, head, a, b, track], dots };
  }

  await until(S(0));
  await play(...timeline.map(fadeIn));
  await work(0, 'GROWTH AT 10% PER YEAR', [['100 + 10 = 110 coins', C.green]], [
    value(0, '100 coins'), value(1, '110 coins', C.green), stepArrow(0, 1, '× 1.1')
  ]);

  await until(S(1));
  await work(1, 'DISCOUNT BACK TO TODAY', [['110 ÷ 1.1 = 100 coins', C.green]], [
    value(0, '100 coins', C.green), value(1, '110 coins'), stepArrow(1, 0, '÷ 1.1')
  ]);

  await until(S(2));
  await work(2, 'TWO YEARS OF GROWTH', [['1.1 × 1.1 = 1.21', C.amber]], [
    stepArrow(0, 1, '× 1.1'), stepArrow(1, 2, '× 1.1')
  ]);

  await until(S(3));
  await play(pulse(ticks[1]));
  await work(3, 'ONE-YEAR CYCLE', [['80 − 6 = 74 coins coming in', C.green]], [
    value(1, '+80 − 6', C.green)
  ]);

  await until(S(4));
  await work(4, 'ONE-YEAR CYCLE · TODAY’S COINS', [
    ['74 ÷ 1.1 ≈ 67.27', C.green], ['100 − 74 ÷ 1.1 ≈ 32.73', C.amber]
  ], [value(0, '100 purchase', RED), value(1, '+74 net resale', C.green), stepArrow(1, 0, '÷ 1.1')]);

  await until(S(5));
  await work(5, 'TWO-YEAR CYCLE · FIRST UPKEEP', [
    ['6 ÷ 1.1 ≈ 5.45 coins today', RED], ['Add this upkeep to the purchase.', C.muted]
  ], [value(0, '100 purchase', RED), value(1, '6 upkeep', RED), stepArrow(1, 0, '÷ 1.1')]);

  const yearTwo = value(2, '+60 − 18', C.green);
  const card = turnCard(0, P ? -1.65 : -1.30, P ? 6.55 : 7.65, P ? 2.91 : 2.70,
    'Year-two net inflow?', 'Which divisor?');
  await until(S(6));
  await play(pulse(ticks[2]));
  await replace([yearTwo, ...card.parts]);

  await until(S(7));
  await play(...card.dots.map(d => new M.FadeIn(d, { runTime: 0.12 })));
  await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), {
    lagRatio: 1, runTime: Math.max(0.5, E(7) - S(7) - 0.15)
  }));

  await until(S(8));
  await work(8, 'TWO-YEAR CYCLE · NET RESALE', [
    ['60 − 18 = 42 coins coming in', C.green], ['42 ÷ 1.21 ≈ 34.71 coins today', C.green]
  ], [stepArrow(2, 1, '÷ 1.1'), stepArrow(1, 0, '÷ 1.1')]);

  await until(S(9));
  await work(9, 'TWO-YEAR CYCLE · TODAY’S COINS', [
    ['100 + 6 ÷ 1.1 ≈ 105.45', RED], ['Subtract the net resale ≈ 34.71', C.green],
    ['Cycle cost ≈ 70.74 coins', C.amber]
  ]);

  await until(S(10));
  await play(pulse(ticks[1]), pulse(ticks[2]));
  await work(10, 'DISCOUNT BY THE CASH-FLOW DATE', [
    ['Year 1  ÷  1.1', C.cyan], ['Year 2  ÷  1.21', C.cyan]
  ], [stepArrow(2, 1, '÷ 1.1'), stepArrow(1, 0, '÷ 1.1')]);

  await until(S(11));
  await work(11, 'CYCLE COSTS IN TODAY’S COINS', [
    ['One year  ≈  32.73 coins', C.amber], ['Two years  ≈  70.74 coins', C.amber]
  ]);
  await until(Math.max(S(11), E(11) - 0.5));
  await play(...[...timeline, ...current].map(fadeOut));
}
