// STEP 01
export default async function (L) {
  const { M, S, E, until, play, T, P, FW, C } = L;
  const RED = '#fb7185';
  const BLUE = '#429cf5';
  const X = P ? 2.42 : 4.12;
  const xs = [-X, 0, X];
  const point = (x, y) => [x, y, 0];
  const group = (...parts) => new M.VGroup(...parts);
  const fadeIn = m => new M.FadeIn(m, { runTime: 0.42 });
  const fadeOut = m => new M.FadeOut(m, { runTime: 0.34 });
  const pulse = (m, color = C.amber) => new M.Indicate(m, { color, scaleFactor: 1.04, runTime: 0.65 });
  const line = (x, y, u, v, color = C.muted, width = 2) =>
    new M.Line({ start: point(x, y), end: point(u, v), color, strokeWidth: width });

  function rect(x, y, w, h, fill, stroke = fill, opacity = 1) {
    const shape = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.1, color: stroke, strokeWidth: 1.5 });
    shape.setFill(fill, opacity);
    return shape.moveTo(point(x, y));
  }

  function label(value, x, y, size, color = C.ink, max = FW - 1) {
    const t = T(value, size, color, false, true);
    if (t.getWidth() > max) t.scale(max / t.getWidth());
    return t.moveTo(point(x, y));
  }

  function circle(x, y, r, fill, stroke = fill) {
    const wheel = new M.Circle({ radius: r, color: stroke, strokeWidth: 2 });
    wheel.setFill(fill, 1);
    return wheel.moveTo(point(x, y));
  }

  // The van is parked at the delivery shop before we abstract its costs.
  const shopX = P ? -1.72 : -3.05;
  const road = P ? -2.55 : -1.85;
  const shopW = P ? 2.9 : 4.25;
  const shopH = P ? 5.3 : 4;
  const eave = road + shopH;
  const doorX = shopX + shopW * 0.23;
  const shop = group(
    rect(shopX, road + shopH / 2, shopW, shopH, '#182849', '#4a648d'),
    rect(shopX, eave, shopW + 0.25, 0.18, '#53729a'),
    rect(shopX, eave - 0.62, shopW - 0.33, 0.64, '#294265'),
    label('DELIVERY SHOP', shopX, eave - 0.60, 24, C.ink, shopW - 0.6),
    rect(doorX, road + 0.93, shopW * 0.32, 1.8, '#223958', '#5b779c'),
    rect(shopX - shopW * 0.20, road + 1.42, shopW * 0.38, 1.02, '#27446a', '#5b779c'),
    line(shopX - shopW * 0.20, road + 0.94, shopX - shopW * 0.20, road + 1.91, '#5b779c'),
    rect(shopX - shopW * 0.20, road + 0.27, 0.67, 0.51, '#ad7951'),
    line(shopX - shopW * 0.20, road + 0.04, shopX - shopW * 0.20, road + 0.51, C.amber),
    line(-FW / 2 + 0.55, road, FW / 2 - 0.55, road, '#53729a', 3)
  );
  const vanX = P ? 1.68 : 2.26;
  const vanW = P ? 2.95 : 4.45;
  const v = f => vanX + vanW * f;
  const van = group(
    rect(v(-0.15), road + 1.1, vanW * 0.68, 1.51, BLUE, '#86c7ff'),
    rect(v(0.28), road + 0.83, vanW * 0.45, 1.00, BLUE, '#86c7ff'),
    rect(v(0.26), road + 1.34, vanW * 0.30, 0.79, BLUE, '#86c7ff'),
    rect(v(0.27), road + 1.40, vanW * 0.22, 0.42, '#1d4265'),
    rect(v(-0.18), road + 1.15, vanW * 0.42, 0.51, '#226fbc'),
    label('DELIVERY', v(-0.18), road + 1.15, 17, C.ink, vanW * 0.37),
    rect(v(0.46), road + 0.87, 0.16, 0.16, C.amber),
    ...[-0.30, 0.30].flatMap(f => [
      circle(v(f), road + 0.30, 0.29, '#111b2e', '#5b779c'),
      circle(v(f), road + 0.30, 0.11, '#91b1d1')
    ])
  );

  const dates = ['Today', 'End of year 1', 'End of year 2'];
  const overviewY = P ? 0.36 : 0.14;
  const overview = group(
    line(-X - 0.74, overviewY, X + 0.74, overviewY, C.muted, 3),
    ...xs.flatMap((x, i) => [
      line(x, overviewY - 0.12, x, overviewY + 0.12),
      label(dates[i], x, overviewY - 0.47, 24, C.ink, P ? 2.05 : 3)
    ]),
    label('Time in years', 0, P ? -3.85 : -2.06, 20, C.muted)
  );

  function cash(i, amount, name, incoming) {
    const x = xs[i];
    const direction = incoming ? 1 : -1;
    const color = incoming ? C.green : RED;
    const tip = overviewY + direction * 0.70;
    const textY = P ? 2.12 : 1.32;
    const y = overviewY + direction * textY - (incoming ? 0 : 0.25);
    // Offset the outflow arrow so that it clears the date label below the axis.
    const ax = x + (incoming ? 0 : (P ? -1 : -1.35));
    return group(
      line(ax, overviewY, ax, tip, color, 3),
      line(ax - 0.12, tip - direction * 0.15, ax, tip, color, 3),
      line(ax + 0.12, tip - direction * 0.15, ax, tip, color, 3),
      label(`${amount} coins`, x, y, P ? 26 : 28, color, 2.12),
      label(name, x, y + (P ? 0.52 : 0.42), 16, C.muted, 2.1)
    );
  }

  const purchase = cash(0, '−100', 'Purchase', false);
  const upkeep1 = cash(1, '−6', 'Upkeep', false);
  const upkeep2 = cash(2, '−18', 'Upkeep', false);
  const sale1 = cash(1, '+80', 'Resale', true);
  const sale2 = cash(2, '+60', 'Resale', true);
  const rate = label('10% yearly discount rate', P ? 0 : -X, P ? 3.75 : 1.85, 22, C.amber, P ? 6.7 : 4.3);
  const priceTag = group(
    rect(vanX, road + 2.65, P ? 2.8 : 3.25, 0.76, C.card, RED),
    label('Purchase · 100 coins', vanX, road + 2.65, 22, RED, P ? 2.58 : 3.02)
  );

  function cycle(years, y) {
    const width = P ? 7.16 : 11.7;
    const height = P ? 2.27 : 1.82;
    const stop = xs[years];
    const labels = [
      [['−100 buy', RED]],
      years === 1 ? [['−6 upkeep', RED], ['+80 resale', C.green]] : [['−6 upkeep', RED], ['No sale', C.muted]],
      [['−18 upkeep', RED], ['+60 resale', C.green]]
    ];
    return group(
      rect(0, y, width, height, C.card, C.line),
      label(`${years}-YEAR CYCLE`, 0, y + height * 0.33, 20, C.cyan),
      line(-X, y + 0.13, stop, y + 0.13, C.muted, 3),
      ...xs.slice(0, years + 1).flatMap((x, i) => [
        circle(x, y + 0.13, 0.048, C.cyan),
        label(dates[i], x, y - 0.09, 17, C.muted, 2),
        ...labels[i].map(([s, c], j) => label(s, x, y - 0.39 - j * (P ? 0.38 : 0.29), 19, c, 2.05))
      ])
    );
  }

  const one = cycle(1, P ? 2.88 : 1.52);
  const two = cycle(2, P ? 0.13 : -0.45);
  const outputY = P ? -3.07 : -1.96;
  const result = (s, c = C.ink, y = outputY) => label(s, 0, y, P ? 32 : 29, c);
  const repeat = result('Sell → buy an identical van → repeat', C.muted);

  // V1's YOUR TURN card and fading countdown ring.
  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: C.amber, strokeWidth: 2.2 });
    bg.setFill(C.card, 0.96);
    bg.moveTo([cx, cy, 0]);
    const head = T('YOUR TURN', 30, C.amber);
    head.moveTo([cx, cy + h / 2 - 0.42, 0]);
    const fit = (s, y) => {
      const m = T(s, 44, C.ink, true);
      if (m.getWidth() > w - 0.5) m.scale((w - 0.5) / m.getWidth());
      return m.moveTo([cx, y, 0]);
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

  const practiceTimeline = P ? two : cycle(2, 1.52);
  const card = turnCard(0, P ? -2.93 : -0.99, P ? 6.5 : 7.3, 3.1,
    'Two-year cycle', 'Cost per year?');

  await until(S(0));
  await play(fadeIn(shop), fadeIn(van));

  await until(S(1));
  await play(pulse(van, BLUE));

  await until(S(2));
  await play(fadeIn(priceTag));
  await until(S(2) + (E(2) - S(2)) * 0.43);
  await play(fadeOut(shop), fadeOut(van), fadeOut(priceTag));
  await play(fadeIn(overview), fadeIn(purchase));

  await until(S(3));
  await play(fadeIn(upkeep1));
  await until(S(3) + (E(3) - S(3)) * 0.65);
  await play(fadeIn(upkeep2));

  await until(S(4));
  await play(fadeIn(sale1));
  await until(S(4) + (E(4) - S(4)) * 0.43);
  await play(fadeIn(sale2));
  await until(S(4) + (E(4) - S(4)) * 0.70);
  await play(fadeIn(rate));

  await until(S(5));
  await play(...[overview, purchase, upkeep1, upkeep2, sale1, sale2, rate].map(fadeOut));
  await play(fadeIn(one), fadeIn(two), fadeIn(repeat));

  const paid = result('100 + 6 = 106 coins paid');
  await until(S(6));
  await play(fadeOut(repeat), fadeIn(paid), pulse(one));

  const oneNet = result('106 − 80 = 26 coins');
  const oneAnnual = result('26 ÷ 1 = 26 coins per year', C.green);
  await until(S(7));
  await play(fadeOut(paid));
  await play(fadeIn(oneNet));
  await until(S(7) + (E(7) - S(7)) * 0.52);
  await play(fadeOut(oneNet));
  await play(fadeIn(oneAnnual));

  await until(S(8));
  await play(fadeOut(oneAnnual), pulse(two));
  await play(fadeOut(one), ...(P ? [] : [fadeOut(two)]));
  if (!P) await play(fadeIn(practiceTimeline));
  await play(...card.parts.map(fadeIn));

  await until(S(9));
  await play(...card.dots.map(d => new M.FadeIn(d, { runTime: 0.12 })));
  await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), {
    lagRatio: 1, runTime: Math.max(0.5, E(9) - S(9) - 0.15)
  }));

  const twoPaid = result('100 + 6 + 18 = 124 coins paid', C.ink, P ? -1.59 : 0.05);
  const twoNet = result('124 − 60 = 64 coins', C.ink, P ? -2.40 : -0.68);
  const twoAnnual = result('64 ÷ 2 = 32 coins per year', C.green, P ? -3.26 : -1.43);
  await until(S(10));
  await play(...card.parts.map(fadeOut));
  await play(fadeIn(twoPaid));
  await until(S(10) + (E(10) - S(10)) * 0.41);
  await play(fadeIn(twoNet));
  await until(S(10) + (E(10) - S(10)) * 0.67);
  await play(fadeIn(twoAnnual));

  const summary = result('1 year · 26      |      2 years · 32', C.green, P ? -2.44 : -1.69);
  const unit = result('Coins per year before discounting', C.muted, P ? -3.24 : -2.17);
  await until(S(11));
  await play(fadeOut(practiceTimeline), fadeOut(twoPaid), fadeOut(twoNet), fadeOut(twoAnnual));
  await play(fadeIn(one), fadeIn(two), fadeIn(summary), fadeIn(unit));
  await until(Math.max(S(11), E(11) - 0.5));
  await play(...[one, two, summary, unit].map(fadeOut));
}
