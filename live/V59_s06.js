// STEP 06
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

  function staircase(count, newspaper = false) {
    const left = -width / 2 + (P ? 1.05 : 1.25);
    const right = width / 2 - (P ? 0.90 : 1.70);
    const bottom = -1.47;
    const top = 1.56;
    const dx = (right - left) / count;
    const px = k => left + k * dx;
    const py = value => bottom + value * (top - bottom);
    const ticks = newspaper ? ['0.2', '0.4', '0.6', '0.8', '1'] : ['¼', '½', '¾', '1'];
    const title = newspaper ? 'Share of days covered · newspapers' : 'Share of days covered · rolls';
    const frame = [label(title, 0, 1.93, width - 0.56, C.ink, 26, 0.33),
      line(left, bottom, right + 0.13, bottom, C.cyan, 2), line(left, bottom, left, top + 0.08, C.pink, 2)];
    for (let k = 1; k <= count; k++) {
      const y = py(k / count);
      frame.push(line(left, y, right + 0.07, y), label(k, px(k) - dx / 2, -1.73, dx, C.cyan, 20, 0.25));
    }
    frame.push(label('Order quantity', 0, -2.04, width - 0.6, C.cyan, 17, 0.23));
    const stair = k => {
      const y = py(k / count);
      return [line(px(k - 1), py((k - 1) / count), px(k - 1), y, C.cyan, 3),
        line(px(k - 1), y, px(k), y, C.cyan, 4),
        label(ticks[k - 1], left / 2 - width / 4 + 0.11, y, P ? 0.62 : 0.80, C.pink, 24, 0.27)];
    };
    const goal = value => {
      const y = py(value);
      const pieces = Array.from({ length: 17 }, (_, j) => {
        const stride = (right - left + 0.10) / 17;
        return line(left + j * stride, y, left + (j + 0.62) * stride, y, C.amber, 2.4);
      });
      pieces.push(label(newspaper ? '⅔' : '¾', (right + width / 2) / 2 - 0.03, y, P ? 0.61 : 1.2, C.amber, 26, 0.33));
      return pieces;
    };
    const mark = (k, color = C.amber) => [dot(px(k) - dx / 2, py(k / count), 0.087, color)];
    const outline = k => [box(px(k) - dx / 2, -1.73, Math.min(dx * 0.68, 1.0), 0.33, C.amber, C.card, 0)];
    return { frame, stair, goal, mark, outline };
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

  const graph = staircase(5, true);
  const w = (width - 0.75) / 5 - 0.07;
  const outcome = (j, sales) => {
    const sold = j >= 5 - sales;
    return tag(`Demand ${j + 1}`, sold ? '+2 coins' : '−1 coin', (j - 2) * (w + 0.07), 0.49, w, sold ? C.green : gray);
  };
  const sum = (value, color = C.amber) => [label(value, 0, -0.87, width - 0.8, color, 43, 0.65)];
  const recap = (j, title, value, color) => tag(title, value, 0, 0.90 - j * 0.80, Math.min(width - 0.75, 8.7), color);

  await until(S(0));
  put('kiosk', shop(true)); put('papers', product(4, true));
  await flush(0);

  await until(S(1));
  focus('papers');
  await flush(1);

  await until(S(2));
  put('buy', price(-1, 'Purchase', '1 coin', C.cyan)); await flush(2, 0.5); put('sell', price(0, 'Sale', '3 coins', C.green));
  await flush(2);

  await until(S(3));
  focus('papers');
  await flush(3);

  await until(S(4));
  put('salvage', price(1, 'Salvage value', '0 coins', C.amber));
  await flush(4);

  await until(S(5));
  put('days', days(5));
  await flush(5);

  await until(S(6));
  put('chances', days(5, true));
  await flush(6);

  await until(S(7));
  model('Missed-sale cost', '3 − 1 = 2 coins', 'Selling price − purchase cost', red);
  await flush(7);

  await until(S(8));
  model('Leftover cost', '1 − 0 = 1 coin', 'Purchase cost − salvage value', gray);
  await flush(8);

  await until(S(9));
  focus('math');
  await flush(9);

  await until(S(10));
  await countdown(10, 'Newspaper kiosk', 'Find its critical fractile.');

  await until(S(11));
  model('Critical fractile', '2 ÷ (2 + 1)', 'Missed-sale cost ÷ total of both costs');
  await flush(11);

  await until(S(12));
  put('math', math('2 ÷ 3 = ⅔', 'Two thirds'));
  await flush(12);

  await until(S(13));
  clear(); put('stairs', graph.frame); put('step1', graph.stair(1));
  await flush(13);

  await until(S(14));
  put('step2', graph.stair(2)); focus('step1');
  await flush(14);

  await until(S(15));
  put('step3', graph.stair(3)); put('step4', graph.stair(4));
  await flush(15);

  await until(S(16));
  put('step5', graph.stair(5)); put('goal', graph.goal(2 / 3));
  await flush(16);

  await until(S(17));
  put('below', graph.mark(3, gray)); put('above', graph.mark(4, C.green)); put('order', graph.outline(4));
  await flush(17);

  await until(S(18));
  focus('below', 'above', 'order');
  await flush(18);

  await until(S(19));
  clear(); put('board', board('The fourth paper sells on 2 days out of 5')); put('sales', [outcome(3, 2), outcome(4, 2)].flat());
  await flush(19);

  await until(S(20));
  put('net', sum('2 × 2 coins = 4 coins gained', C.green));
  await flush(20);

  await until(S(21));
  put('unsold', [outcome(0, 2), outcome(1, 2), outcome(2, 2)].flat()); put('net', sum('3 × 1 coin = 3 coins lost', gray));
  await flush(21);

  await until(S(22));
  put('net', sum('4 − 3 = +1 coin'));
  await flush(22);

  await until(S(23));
  clear(); put('board', board('The fifth paper sells on 1 day out of 5')); put('sales', outcome(4, 1)); put('net', sum('+2 coins on the day it sells', C.green));
  await flush(23);

  await until(S(24));
  put('unsold', [0, 1, 2, 3].flatMap(j => outcome(j, 1))); put('net', sum('2 − 4 = −2 coins', red));
  await flush(24);

  await until(S(25));
  model('Best kiosk order', '4 newspapers', 'The fourth adds profit. The fifth reduces it.', C.green);
  await flush(25);

  await until(S(26));
  clear(); put('board', board('The ordering rule'));
  await flush(26);

  await until(S(27));
  put('rule1', recap(0, 'Missed-sale cost', 'Selling price − purchase cost', red));
  await flush(27);

  await until(S(28));
  put('rule2', recap(1, 'Leftover cost', 'Purchase cost − salvage value', gray));
  await flush(28);

  await until(S(29));
  put('rule3', recap(2, 'Critical fractile', 'Missed-sale cost ÷ total of both costs', C.amber));
  await flush(29);

  await until(S(30));
  put('rule4', recap(3, 'Order quantity', 'Smallest order that covers that share', C.cyan));
  await flush(30);

  await until(S(31));
  clear(); put('board', board('The two cases')); put('lunch', tag('Lunch stand', '3 rolls ties with 4 rolls', 0, 0.55, width - 1.0, C.amber)); put('news', tag('Train-station kiosk', '4 newspapers', 0, -0.60, width - 1.0, C.cyan));
  await flush(31);

  await until(S(32));
  focus('lunch', 'news');
  await flush(32);

  await until(S(33));
  focus('board');
  await flush(33);

  await finish(33);
}
