// STEP 07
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

  function dot(x, y, radius, color) {
    const d = new M.Circle({ radius, color, strokeWidth: 0 });
    d.setFill(color, 1);
    d.moveTo(at(x, y));
    return d;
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
  const width = W / 2 - 0.45, x = (width + 0.25) / 2;
  const info = tag('CROWD KNOWN BEFORE BOOKING', 0, 1.74, W - 0.70, C.violet, 31);
  const crowds = [
    ...branch(-0.28, 1.45, -x, 1.14, quiet),
    ...branch(0.28, 1.45, x, 1.14, busy),
    ...tag('Quiet  ·  60%', -x, 0.85, width, quiet, 32),
    ...tag('Busy  ·  40%', x, 0.85, width, busy, 32)
  ];
  const wins = [
    ...choice('Small  ·  +4 coins', -x, 0.14, width, small),
    ...choice('Large  ·  +12 coins', x, 0.14, width, large)
  ];
  const weights = [
    ...tag('0.60 × 4 = 2.4', -x, -0.63, width, quiet, 35),
    ...tag('0.40 × 12 = 4.8', x, -0.63, width, busy, 35)
  ];
  const gain = tag('2.4 + 4.8 = 7.2   ·   7.2 − 4.8 = 2.4', 0, -1.72, W - 0.70, C.green, 40);
  const ceiling = tag('At most 2.4 coins per day', 0, -1.72, W - 0.70, C.amber, 42);
  await beat(0, { add: [backdrop, ...info, ...crowds] });
  await beat(1, { add: wins });
  await beat(2, { add: weights });
  await beat(3, { add: gain });
  await beat(4, { drop: gain, add: ceiling });

  function bunch(cx, count, ink) {
    const vaseW = width * (count === 3 ? 0.33 : 0.51);
    const petals = [ink, C.amber, C.violet, ink, C.pink];
    const stems = [], flowers = [];
    for (let i = 0; i < count; i++) {
      const t = (i - (count - 1) / 2) / count;
      const fx = cx + t * width * 0.64;
      const y = 0.66 + 0.27 * (1 - Math.abs(2 * t));
      stems.push(line(cx + t * vaseW * 0.60, -0.29, fx, y, C.green, 3));
      const r = 0.104;
      for (let k = 0; k < 5; k++) {
        const angle = k * 2 * Math.PI / 5;
        flowers.push(dot(fx + Math.cos(angle) * r, y + Math.sin(angle) * r / stretch, r, petals[i]));
      }
      flowers.push(dot(fx, y, r * 0.58, C.ink));
    }
    return [
      ...stems, ...flowers,
      shape([[cx - vaseW * 0.5, 0.21], [cx + vaseW * 0.5, 0.21],
        [cx + vaseW * 0.35, -0.36], [cx - vaseW * 0.35, -0.36]], ink, ink, 0.68)
    ];
  }

  const shop = [
    rect(0, 1.59, W - 0.76, 0.61, C.pink, '#461d3d'),
    text('FLOWER SHOP', 0, 1.60, W - 1.12, { color: C.ink, size: 32 }),
    ...Array.from({ length: 6 }, (_, i) => {
      const w = (W - 0.81) / 6;
      const left = -3 * w + i * w;
      const color = i % 2 ? C.pink : '#e8b0cf';
      return shape([[left, 1.33], [left + w, 1.33], [left + w * 0.94, 1.15], [left + w * 0.06, 1.15]], color);
    }),
    rect(0, -0.41, W - 0.81, 0.14, '#b48061', '#6b432b'),
    ...bunch(-x, 3, small),
    ...bunch(x, 5, large),
    text('Small delivery', -x, -0.74, width, { color: small, size: 29 }),
    text('Large delivery', x, -0.74, width, { color: large, size: 29 })
  ];
  const rainX = -x - width * 0.29, sunX = x - width * 0.29, wy = -1.56;
  const weather = [
    rect(-x, wy, width, 0.58, C.violet),
    rect(x, wy, width, 0.58, C.amber),
    text('Rain  50%', -x + width * 0.11, wy, width * 0.63, { color: C.violet, size: 24 }),
    text('Dry  50%', x + width * 0.11, wy, width * 0.63, { color: C.amber, size: 24 }),
    dot(rainX - 0.13, wy + 0.05, 0.085, C.violet),
    dot(rainX, wy + 0.10, 0.105, C.violet),
    dot(rainX + 0.13, wy + 0.05, 0.085, C.violet),
    line(rainX - 0.05, wy - 0.02, rainX - 0.11, wy - 0.13, C.cyan, 2),
    line(rainX + 0.09, wy - 0.02, rainX + 0.03, wy - 0.13, C.cyan, 2),
    dot(sunX, wy, 0.13, C.amber)
  ];
  await beat(5, { drop: [...info, ...crowds, ...wins, ...weights, ...ceiling], add: [...shop, ...weather] });

  const root = tag('WEATHER  ·  50/50', 0, 1.73, W * 0.50, C.violet, 28);
  const weatherBranches = [
    ...branch(-0.27, 1.44, -x, 1.16, C.violet),
    ...branch(0.27, 1.44, x, 1.16, C.amber),
    ...tag('Rain', -x, 0.87, width, C.violet),
    ...tag('Dry', x, 0.87, width, C.amber)
  ];
  const pay = [
    ...choice('Small  ·  2', -x, 0.22, width, small),
    ...choice('Large  ·  0', -x, -0.29, width, large),
    ...choice('Small  ·  2', x, 0.22, width, small),
    ...choice('Large  ·  6', x, -0.29, width, large)
  ];
  const best = [
    rect(-x, 0.22, width + 0.10, 0.53, C.green, C.card, 0),
    rect(x, -0.29, width + 0.10, 0.53, C.green, C.card, 0)
  ];
  const usual = [
    ...tag('Small: (2 + 2) ÷ 2 = 2', -x, -1.54, width, small, 30),
    ...tag('Large: (0 + 6) ÷ 2 = 3', x, -1.54, width, large, 30)
  ];
  const perfect = tag('Perfect forecast  ·  (2 + 6) ÷ 2 = 4', 0, -1.54, W - 0.72, C.green, 38);
  const worth = tag('4 − 3 = 1 coin per day', 0, -1.54, W - 0.72, C.green, 42);
  const priceTags = [
    ...tag('Rain +2  ·  Dry +2', -x, wy, width, small, 30),
    ...tag('Rain 0  ·  Dry +6', x, wy, width, large, 30),
    text('Profit in coins', 0, -2.16, W - 0.72, { color: C.muted, size: 24 })
  ];
  await beat(6, { drop: weather, add: priceTags });
  await beat(7, { drop: [...shop, ...priceTags], add: [...root, ...weatherBranches, ...pay, ...usual] });
  await beat(8, { drop: usual, add: [...best, ...perfect] });
  await beat(9, { drop: perfect, add: worth });

  function slider(cx, y, value, name) {
    const track = width - 0.64;
    return [
      text(name, cx, y + 0.42, width, { size: 26, color: C.violet }),
      line(cx - track / 2, y, cx + track / 2, y, C.muted, 4),
      dot(cx + (value - 0.5) * track, y, 0.12, C.violet)
    ];
  }
  const compare = tag('Best average with signal − best average without', 0, -1.86, W - 0.69, C.green, 33);
  const controls = [...slider(-x, -0.93, 0.72, 'Bulletin accuracy'), ...slider(x, -0.93, 0.35, 'Daily fee')];
  await beat(10, { drop: [...root, ...weatherBranches, ...pay, ...best, ...worth], add: [...info, ...crowds, ...wins, ...controls, ...compare] });
  await beat(11, { focus: [controls[2], controls[5]], color: C.violet });
  await finish(11);
}
