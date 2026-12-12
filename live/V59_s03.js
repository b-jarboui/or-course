// STEP 03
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

  const span = Math.min(2.32, width / 2 - 1.35);
  const pan = (side, title, value, color) => {
    const x = side * span;
    const y = side * 0.24;
    const pieces = [box(x, y - 0.48, 1.90, 0.13, color, color),
      line(x, y + 0.85, x - 0.78, y - 0.40, color, 1.6), line(x, y + 0.85, x + 0.78, y - 0.40, color, 1.6),
      label(title, x, -1.46, Math.min(2.5, span * 1.6), color, 24, 0.37)];
    for (let j = 0; j < value; j++) pieces.push(dot(x + (j - (value - 1) / 2) * 0.39, y - 0.23, 0.16, C.amber, wood));
    pieces.push(label(`${value} ${value === 1 ? 'coin' : 'coins'}`, x, -1.84, 2, C.ink, 26, 0.35));
    return pieces;
  };
  const base = [label('The two costs', 0, 1.86, width - 0.8, C.ink, 30, 0.4),
    box(0, -0.88, 1.62, 0.16, C.amber, wood), line(0, -0.79, 0, 0.85, C.amber, 5),
    line(-span, 0.61, span, 1.09, C.amber, 4), dot(0, 0.85, 0.10, C.amber)];
  const w = (width - 0.78) / 4 - 0.10;
  const day = (j, value, color) => tag(j ? 'Leftover' : 'Sold', value, (j - 1.5) * (w + 0.10), 0.58, w, color);
  const tiles = (count, color = C.green) => Array.from({ length: 4 }, (_, j) => {
    const edge = j < count ? color : gray;
    return tag(`Day ${j + 1}`, j < count ? 'Covered' : 'Short', (j - 1.5) * (w + 0.10), 0.48, w, edge);
  }).flat();

  await until(S(0));
  put('scale', base); put('left', pan(-1, 'Missed sale', 3, red));
  await flush(0);

  await until(S(1));
  put('right', pan(1, 'Leftover', 1, gray));
  await flush(1);

  await until(S(2));
  focus('left', 'right');
  await flush(2);

  await until(S(3));
  focus('left', 'right');
  await flush(3);

  await until(S(4));
  clear(); put('board', board('The last roll on the tray')); put('roll', roll(0, 0.67));
  await flush(4);

  await until(S(5));
  put('sold', tag('Roll sells', '+3 coins', -width / 4, -0.45, width / 2 - 0.65, C.green));
  await flush(5);

  await until(S(6));
  put('leftover', tag('Roll is left', '−1 coin', width / 4, -0.45, width / 2 - 0.65, gray));
  await flush(6);

  await until(S(7));
  clear(); put('board', board('The last roll sells on 1 day out of 4')); for (let j = 0; j < 4; j++) put(`day${j}`, day(j, '—', j ? gray : C.green));
  await flush(7);

  await until(S(8));
  for (let j = 0; j < 4; j++) put(`day${j}`, day(j, j ? '−1 coin' : '+3 coins', j ? gray : C.green));
  await flush(8);

  await until(S(9));
  put('net', [label('+3 − 1 − 1 − 1 = 0', 0, -0.86, width - 0.8, C.amber, 43)]);
  await flush(9);

  await until(S(10));
  focus('net', 'day0');
  await flush(10);

  await until(S(11));
  focus('board');
  await flush(11);

  await until(S(12));
  model('Balance the two costs', 'Missed-sale cost ÷ total of both costs', 'Both possible outcomes for one more roll');
  await flush(12);

  await until(S(13));
  put('math', math('3 ÷ (3 + 1)', 'Missed-sale cost ÷ total of both costs'));
  await flush(13);

  await until(S(14));
  put('math', math('3 ÷ 4 = ¾', 'Three quarters'));
  await flush(14);

  await until(S(15));
  put('board', board('Critical fractile'));
  await flush(15);

  await until(S(16));
  focus('math');
  await flush(16);

  await until(S(17));
  focus('board', 'math');
  await flush(17);

  await until(S(18));
  clear(); put('board', board('Cover demand on at least 3 days out of 4')); put('days', tiles(3)); put('share', [label('¾', 0, -0.91, width - 0.8, C.amber, 56)]);
  await flush(18);

  await until(S(19));
  focus('days');
  await flush(19);

  await until(S(20));
  put('share', [label('At most 1 short day out of 4', 0, -0.91, width - 0.8, C.amber, 37)]);
  await flush(20);

  await until(S(21));
  model('Why three quarters?', '3 coins vs 1 coin', 'Missed-sale cost vs leftover cost');
  await flush(21);

  await until(S(22));
  put('math', math('1 ÷ (1 + 1) = ?', 'If the two costs were equal'));
  await flush(22);

  await until(S(23));
  put('math', math('1 ÷ (1 + 1) = ½', 'Equal costs'));
  await flush(23);

  await until(S(24));
  clear(); put('board', board('Equal costs · cover half of the days')); put('days', tiles(2));
  await flush(24);

  await until(S(25));
  model('Critical fractile', 'Missed-sale cost ÷ total of both costs');
  await flush(25);

  await until(S(26));
  put('math', math('3 ÷ (3 + 1) = ¾', 'Find the smallest order that covers this share'));
  await flush(26);

  await finish(26);
}
