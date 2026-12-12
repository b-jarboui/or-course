// STEP 01
export default async function (L) {
  const { M, P, FW, C, S, E, until, play, T } = L;
  const W = FW - (P ? 0.8 : 1.1);
  const stretch = P ? 1.75 : 1;
  const busy = C.cyan, quiet = C.amber, small = C.cyan, large = C.pink;
  const seen = new Set();
  const at = (x, y) => [x, y * stretch, 0];

  function text(value, x, y, width, { size = 34, color = C.ink, mono = false } = {}) {
    const label = T(value, size, color, mono, true);
    const scale = Math.min(1, width / label.getWidth());
    if (scale < 1) label.scale(scale);
    label.moveTo(at(x, y));
    return label;
  }

  function rect(x, y, width, height, color = C.grid, fill = C.card, alpha = 0.96) {
    const box = new M.RoundedRectangle({
      width, height: height * stretch, cornerRadius: Math.min(0.13, height * stretch / 3), color, strokeWidth: 2
    });
    box.setFill(fill, alpha);
    box.moveTo(at(x, y));
    return box;
  }

  function panel() {
    return rect(0, -0.20, W, 4.64);
  }

  function tag(value, x, y, width, color = C.ink, size = 30) {
    return [
      rect(x, y, width, 0.58, color),
      text(value, x, y, width - 0.24, { size, color })
    ];
  }

  function line(x1, y1, x2, y2, color = C.muted, strokeWidth = 2) {
    return new M.Line({ start: at(x1, y1), end: at(x2, y2), color, strokeWidth });
  }

  async function beat(i, { add = [], drop = [], focus = [], color = C.green } = {}) {
    await until(S(i));
    const span = Math.max(0, Math.min(E(i), S(i + 1) > S(i) ? S(i + 1) : E(i)) - S(i));
    const time = Math.min(0.55, span * 0.36);
    const options = { runTime: time };
    if (drop.length) {
      await play(...drop.map(m => new M.FadeOut(m, options)));
      drop.forEach(m => seen.delete(m));
    }
    if (add.length) {
      await play(...add.map(m => new M.FadeIn(m, options)));
      add.forEach(m => seen.add(m));
    }
    if (focus.length) {
      await play(...focus.map(m => new M.Indicate(m, {
        color, scaleFactor: 1.025, runTime: Math.min(0.65, span * 0.23)
      })));
    }
  }

  async function finish(i) {
    const time = Math.min(0.45, (E(i) - S(i)) * 0.18);
    await until(E(i) - time);
    await play(...Array.from(seen, m => new M.FadeOut(m, { runTime: time })));
    seen.clear();
  }

  function shape(points, color, fill = color, alpha = 1) {
    const polygon = new M.Polygon({ vertices: points.map(([x, y]) => at(x, y)), color, strokeWidth: 2 });
    polygon.setFill(fill, alpha);
    return polygon;
  }

  function tent(x, y, w, h, color) {
    return [
      shape([[x - w / 2, y], [x, y + h], [x + w / 2, y]], color, color, 0.42),
      shape([[x - w * 0.14, y], [x, y + h * 0.68], [x + w * 0.14, y]], color, C.bg),
      line(x - w * 0.56, y, x + w * 0.56, y, color, 3),
      line(x, y + h, x, y + h + 0.23, color),
      shape([[x, y + h + 0.23], [x + 0.29, y + h + 0.16], [x, y + h + 0.08]], color)
    ];
  }

  function branch(x1, y1, x2, y2, color = C.muted) {
    const bend = (x1 + x2) / 2;
    return [
      line(x1, y1, bend, y1, color),
      line(bend, y1, bend, y2, color),
      line(bend, y2, x2, y2, color)
    ];
  }

  function choice(label, x, y, w, color) {
    const side = P ? 0.29 : 0.32;
    const mark = new M.Square({ sideLength: side, color, strokeWidth: 2.5 });
    mark.setFill(C.card, 1);
    mark.moveTo(at(x - w / 2 + side / 2 + 0.14, y));
    return [
      rect(x, y, w, 0.47, color),
      mark,
      text(label, x + side / 2 + 0.06, y, w - side - 0.41, { size: 26, color })
    ];
  }

  const backdrop = panel();
  const awning = [
    rect(0, 1.49, W - 0.9, 0.62, '#a3744d', '#6b432b'),
    text('MARKET STALL', 0, 1.49, W - 1.2, { color: C.amber, size: 32 }),
    line(-W / 2 + 0.52, 1.17, -W / 2 + 0.52, -0.76, '#c99770', 4),
    line(W / 2 - 0.52, 1.17, W / 2 - 0.52, -0.76, '#c99770', 4),
    rect(0, -0.82, W - 0.7, 0.17, '#c99770', '#6b432b')
  ];
  const x = W * 0.24, tw = W * 0.37;
  const tents = [
    ...tent(-x, -0.69, tw * 0.55, 0.73, small),
    ...tent(x, -0.69, tw * 0.89, 1.29, large),
    text('Small tent', -x, -1.11, tw, { color: small }),
    text('Large tent', x, -1.11, tw, { color: large })
  ];
  const tags = (cx, quietValue, busyValue) => [
    ...tag('Quiet ' + quietValue, cx - tw * 0.26, -1.73, tw * 0.51, quiet, 24),
    ...tag('Busy ' + busyValue, cx + tw * 0.26, -1.73, tw * 0.51, busy, 24)
  ];
  const smallPay = tags(-x, '+4', '+6');
  const largePay = tags(x, '−2', '+12');
  const unit = text('Profit in coins', 0, -2.24, W - 0.6, { color: C.muted, size: 24 });
  const history = [
    ...tag('60 quiet days', -x, -1.73, tw, quiet),
    ...tag('40 busy days', x, -1.73, tw, busy)
  ];
  const baseline = tag('Best average with past chances: small tent', 0, -1.73, W - 1.55, small);
  const bulletin = [
    rect(0, 0.36, W - 1.1, 2.35, C.violet),
    text('BULLETIN', 0, 1.20, W - 1.8, { size: 28, color: C.violet }),
    ...tag('30 of 40 busy days flagged', 0, 0.51, W - 1.8, busy),
    ...tag('10 of 60 quiet days flagged', 0, -0.27, W - 1.8, quiet)
  ];
  await beat(0, { add: [backdrop, ...awning] });
  await beat(1, { focus: [awning[0]], color: C.amber });
  await beat(2, { add: tents });
  await beat(3, { add: [unit, ...smallPay] });
  await beat(4, { add: largePay });
  await beat(5, { drop: [unit, ...smallPay, ...largePay], add: history });
  await beat(6, { drop: history, add: baseline });
  await beat(7, { focus: [awning[0]], color: C.violet });
  await beat(8, { drop: [...awning, ...tents, ...baseline], add: bulletin });

  const columns = [-0.405, -0.16, 0.12, 0.375].map(fraction => W * fraction);
  const sizes = [0.16, 0.19, 0.20, 0.20].map(fraction => W * fraction);
  const [issueX, signalX, choiceX, resultX] = columns;
  const [issueW, signalW, choiceW, resultW] = sizes;
  const issue = tag('Bulletin', issueX, -0.34, issueW, C.violet, 24);
  const signal = [];
  const booking = [];
  const results = [];
  const profit = [];
  for (const [signalName, sy] of [['Flag', 0.65], ['No flag', -1.33]]) {
    signal.push(...branch(issueX + issueW / 2, -0.34, signalX - signalW / 2, sy, C.violet));
    signal.push(...tag(signalName, signalX, sy, signalW, C.violet, 25));
    for (const [name, offset, color, amounts] of [
      ['Small', 0.46, small, ['+6', '+4']], ['Large', -0.46, large, ['+12', '−2']]
    ]) {
      const by = sy + offset;
      booking.push(...branch(signalX + signalW / 2, sy, choiceX - choiceW / 2, by));
      booking.push(...choice(name, choiceX, by, choiceW, color));
      for (const [j, crowd] of ['Busy', 'Quiet'].entries()) {
        const y = by + (j === 0 ? 0.20 : -0.20);
        const ink = j === 0 ? busy : quiet;
        const left = resultX - resultW / 2;
        results.push(...branch(choiceX + choiceW / 2, by, left, y, ink));
        results.push(text(crowd, resultX - resultW * 0.13, y, resultW * 0.65, { size: 23, color: ink }));
        profit.push(text(amounts[j], resultX + resultW * 0.34, y, resultW * 0.29, { size: 25, color: ink, mono: true }));
      }
    }
  }
  const heads = ['Signal', 'Booking', 'Crowd   ·   coins'].map((label, i) =>
    text(label, columns[i + 1], 1.72, sizes[i + 1] + 0.18, { size: 24, color: C.muted })
  );
  await beat(9, { drop: bulletin, add: [...issue, ...signal, heads[0]] });
  await beat(10, { add: [...booking, ...results, ...heads.slice(1)] });
  await beat(11, { add: profit });
  await finish(11);
}
