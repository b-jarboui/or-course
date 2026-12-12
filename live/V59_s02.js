// STEP 02
export default async function (L) {
  const { M, S, E, END, until, play, T, P, FW, C } = L;
  const width = FW - (P ? 0.85 : 2.3);
  const vertical = P ? 1.85 : 1;
  const centerY = P ? -0.40 : -0.34;
  const red = '#fb7185';
  const gray = '#a1a9bd';
  const wood = '#8a5939';
  const bread = '#f5bd76';
  const at = (x, y) => [x, centerY + y * vertical, 0];

  function box(x, y, w, h, edge = C.grid, fill = C.card, opacity = 1) {
    const shape = new M.RoundedRectangle({ width: w, height: h * vertical, cornerRadius: 0.13, color: edge, strokeWidth: 1.8 });
    shape.setFill(fill, opacity);
    shape.moveTo(at(x, y));
    return shape;
  }

  function label(value, x, y, w, color = C.ink, size = 28, h = 0.52) {
    const text = T(String(value), size, color, false, true);
    text.scale(Math.min(1, w / Math.max(0.01, text.getWidth()), h * vertical / Math.max(0.01, text.getHeight())));
    text.moveTo(at(x, y));
    return text;
  }

  function line(x1, y1, x2, y2, color = C.grid, strokeWidth = 2) {
    return new M.Line({ start: at(x1, y1), end: at(x2, y2), color, strokeWidth, buff: 0 });
  }

  function dot(x, y, r, color, fill = color) {
    const circle = new M.Circle({ radius: r, color, strokeWidth: 1.5 });
    circle.setFill(fill, 1);
    circle.moveTo(at(x, y));
    return circle;
  }

  function tag(title, value, x, y, w, color = C.amber) {
    return [box(x, y, w, 0.69, color), label(title, x, y + 0.16, w - 0.20, C.ink, 17, 0.26),
      label(value, x, y - 0.13, w - 0.20, color, 23, 0.26)];
  }

  const live = new Map();
  const backdrop = box(0, 0, width, 4.64);
  const changes = new Map();
  let highlights = [];
  const put = (key, items) => changes.set(key, items);
  const clear = () => { for (const key of live.keys()) put(key, []); };
  const focus = (...keys) => { highlights = keys; };

  async function flush(i, fraction = 1) {
    const duration = Math.max(0.04, (E(i) - S(i)) * fraction);
    const outgoing = [];
    const incoming = [];
    if (i === 0) incoming.push(backdrop);
    for (const [key, items] of changes) {
      outgoing.push(...(live.get(key) || []));
      incoming.push(...items);
      if (items.length) live.set(key, items);
      else live.delete(key);
    }
    changes.clear();
    if (outgoing.length) {
      await play(...outgoing.map(m => new M.FadeOut(m, { runTime: Math.min(0.28, duration * 0.24) })));
    }
    const pulses = highlights.flatMap(key => (live.get(key) || []).slice(0, 1)).filter(m => !incoming.includes(m));
    highlights = [];
    const animations = incoming.map(m => new M.FadeIn(m, { runTime: Math.min(0.48, duration * 0.36) }));
    animations.push(...pulses.map(m => new M.Indicate(m, { color: C.amber, scaleFactor: 1.015, runTime: Math.min(0.85, duration * 0.63) })));
    if (animations.length) await play(...animations);
  }

  async function finish(last) {
    const end = Math.min(END ?? E(last), E(last));
    await until(end - Math.min(0.35, (E(last) - S(last)) * 0.14));
    const items = [backdrop, ...[...live.values()].flat()];
    if (items.length) await play(...items.map(m => new M.FadeOut(m, { runTime: Math.min(0.30, (E(last) - S(last)) * 0.13) })));
  }

  function roll(x, y) {
    return [box(x, y, 0.64, 0.30, bread, wood),
      line(x - 0.18, y - 0.05, x - 0.07, y + 0.07, bread, 1.7),
      line(x + 0.04, y - 0.05, x + 0.15, y + 0.07, bread, 1.7)];
  }

  function paper(x, y) {
    const pieces = [box(x, y, 0.72, 0.48, '#e2e8f0', '#cbd5e1')];
    pieces.push(line(x - 0.25, y + 0.10, x + 0.25, y + 0.10, C.card, 2.5));
    for (const offset of [0, -0.07, -0.14]) pieces.push(line(x - 0.24, y + offset, x + 0.21, y + offset, C.muted, 1));
    return pieces;
  }

  function product(count, isPaper = false) {
    return Array.from({ length: count }, (_, i) => (isPaper ? paper : roll)((i - (count - 1) / 2) * 0.83, -0.11)).flat();
  }

  function person(x, y, color) {
    return [dot(x, y + 0.20, 0.13, color), line(x, y + 0.10, x, y - 0.15, color, 4),
      line(x - 0.15, y, x + 0.15, y, color, 3),
      line(x, y - 0.14, x - 0.11, y - 0.29, color, 3), line(x, y - 0.14, x + 0.11, y - 0.29, color, 3)];
  }

  function shop(isPaper = false, closing = false) {
    const w = width - 0.58;
    const front = Math.min(4.1, w - 1.3);
    const sign = isPaper ? 'TRAIN STATION  /  NEWS' : closing ? 'LUNCH STAND  /  CLOSING' : 'LUNCH STAND';
    const items = [box(0, 0.44, w, 2.85, C.line, '#152441'),
      box(0, 1.55, w - 0.34, 0.41, C.grid, '#1c3150'), label(sign, 0, 1.55, w - 0.60, C.ink, 23, 0.27),
      box(0, -0.76, front, 0.48, '#bf8a59', wood), box(0, -0.45, front + 0.30, 0.15, '#d09966', wood),
      box(0, -0.32, 3.05, 0.15, '#d7a376', '#533b37')];
    const canopyW = front + 0.64;
    for (let j = 0; j < 7; j++) {
      const color = j % 2 ? '#e5c58e' : isPaper ? '#347e9c' : '#a55553';
      items.push(box((j - 3) * canopyW / 7, 1.18, canopyW / 7 - 0.025, 0.28, color, color));
    }
    if (isPaper) {
      for (const side of [-1, 1]) {
        const x = side * (w / 2 - 0.39);
        items.push(line(x - 0.18, -0.86, x + 0.18, -0.86, C.muted, 2),
          line(x - 0.18, -0.98, x + 0.18, -0.98, C.muted, 2),
          line(x, -0.99, x, 0.58, C.muted, 2));
      }
    }
    return items;
  }

  function price(column, title, value, color) {
    const w = Math.min(2.35, (width - 0.72) / 3);
    return tag(title, value, column * (w + 0.11), 0.62, w, color);
  }

  function days(count, probability = false) {
    const w = (width - 0.74) / count - 0.09;
    return Array.from({ length: count }, (_, k) => {
      const x = (k - (count - 1) / 2) * (w + 0.09);
      return probability
        ? [label(`1/${count}`, x, -1.84, w - 0.14, C.amber, 21, 0.26)]
        : [box(x, -1.66, w, 0.83, C.cyan), label(`${k + 1}`, x, -1.51, w - 0.12, C.cyan, 31, 0.29)];
    }).flat();
  }

  function board(title, color = C.amber) {
    return [label(title, 0, 1.77, width - 0.6, color, 32),
      line(-width / 2 + 0.42, 1.36, width / 2 - 0.42, 1.36)];
  }

  function math(expression, note = '', color = C.amber) {
    return [label(expression, 0, 0.24, width - 0.83, color, P ? 56 : 61, 0.77),
      ...(note ? [label(note, 0, -0.72, width - 0.88, C.ink, 26, 0.44)] : [])];
  }

  function model(title, expression, note, color = C.amber) {
    clear();
    put('board', board(title, color));
    put('math', math(expression, note, color));
  }

  // V1's YOUR TURN card, with a twelve-dot countdown around the ring.
  function turnCard(line1, line2) {
    const w = P ? 6.65 : 8.8;
    const h = P ? 5.35 : 3.75;
    const bg = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.22, color: C.amber, strokeWidth: 2.2 });
    bg.setFill(C.card, 0.98);
    bg.moveTo(at(0, 0));
    const head = T('YOUR TURN', 30, C.amber);
    head.moveTo([0, centerY + h / 2 - (P ? 0.69 : 0.52), 0]);
    const prompt = (s, offset) => {
      const text = T(s, 44, C.ink, true);
      if (text.getWidth() > w - 0.72) text.scale((w - 0.72) / text.getWidth());
      text.moveTo([0, centerY + offset, 0]);
      return text;
    };
    const r = P ? 0.40 : 0.30;
    const ry = centerY - h / 2 + (P ? 0.82 : 0.57);
    const track = new M.Circle({ radius: r, color: C.grid, strokeWidth: 1.5 });
    track.moveTo([0, ry, 0]);
    const dots = Array.from({ length: 12 }, (_, k) => {
      const angle = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.055, color: C.amber, strokeWidth: 0 });
      d.setFill(C.amber, 1);
      d.moveTo([r * Math.cos(angle), ry + r * Math.sin(angle), 0]);
      return d;
    });
    return { parts: [bg, head, prompt(line1, 0.40), prompt(line2, P ? -0.53 : -0.38), track], dots };
  }

  async function countdown(i, line1, line2) {
    const card = turnCard(line1, line2);
    const span = E(i) - S(i);
    const enter = Math.min(0.25, span * 0.05);
    const dots = new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), { lagRatio: 1, runTime: span });
    const outgoing = [...live.values()].flat();
    live.clear();
    live.set('turn', card.parts);
    await play(...outgoing.map(m => new M.FadeOut(m, { runTime: enter })),
      ...card.parts.map(m => new M.FadeIn(m, { runTime: enter })), dots);
  }

  const comparison = (showValues = false) => {
    const length = width - 1.55;
    return [
      ...[[0.76, 'Missed-sale cost', 3, red], [-0.75, 'Leftover cost', 1, gray]].flatMap(([y, title, value, color]) => {
        const w = length * value / 3;
        return [label(title, 0, y + 0.33, width - 0.9, color, 25, 0.34),
          box(0, y - 0.24, length, 0.36, C.grid, C.bg), box((w - length) / 2, y - 0.24, w, 0.36, color, color, 0.75),
          ...(showValues ? [label(`${value} ${value === 1 ? 'coin' : 'coins'}`, 0, y - 0.66, width - 0.9, C.ink, 22, 0.29)] : [])];
      })
    ];
  };

  await until(S(0));
  put('stand', shop(false, true)); put('rolls', product(1));
  await flush(0);

  await until(S(1));
  put('customers', [-1, 1].flatMap(side => person(side * Math.min(2.45, width / 2 - 0.7), -0.27, C.ink))); put('order', [label('Order 3 · Demand 2', 0, -1.58, width - 0.85, C.cyan, 31)]);
  await flush(1);

  await until(S(2));
  focus('rolls', 'order');
  await flush(2);

  await until(S(3));
  put('buy', price(-1, 'Morning purchase', '2 coins', C.cyan));
  await flush(3);

  await until(S(4));
  put('customers', person(Math.min(2.45, width / 2 - 0.7), -0.27, C.green)); put('salvage', price(1, 'Farmer pays', '1 coin', C.amber));
  await flush(4);

  await until(S(5));
  model('One roll left at closing', '2 − 1 = 1 coin', 'Purchase cost − salvage value', gray);
  await flush(5);

  await until(S(6));
  put('board', board('Leftover cost', gray));
  await flush(6);

  await until(S(7));
  focus('math');
  await flush(7);

  await until(S(8));
  focus('board');
  await flush(8);

  await until(S(9));
  focus('math');
  await flush(9);

  await until(S(10));
  focus('board');
  await flush(10);

  await until(S(11));
  await countdown(11, '3 rolls are left.', 'What is the total loss?');

  await until(S(12));
  model('Three rolls left at closing', '3 × 1 coin', 'Each leftover roll loses one coin', gray);
  await flush(12);

  await until(S(13));
  put('math', math('3 × 1 = 3 coins', 'Total loss at closing', gray));
  await flush(13);

  await until(S(14));
  clear(); put('board', board('Compare the two costs')); put('bars', comparison());
  await flush(14);

  await until(S(15));
  put('bars', comparison(true));
  await flush(15);

  await until(S(16));
  focus('bars');
  await flush(16);

  await until(S(17));
  focus('bars');
  await flush(17);

  await until(S(18));
  focus('board');
  await flush(18);

  await until(S(19));
  focus('bars');
  await flush(19);

  await until(S(20));
  focus('board');
  await flush(20);

  await finish(20);
}
