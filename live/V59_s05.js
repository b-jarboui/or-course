// STEP 05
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

  const colW = (width - 0.68) / 6;
  const x = j => (j - 2.5) * colW;
  const y = r => 0.69 - r * 0.69;
  const profit = [[2, 6, 6, 6, 5], [1, 5, 9, 9, 6], [0, 4, 8, 12, 6]];
  const cell = (r, j) => [label(profit[r][j], x(j + 1), y(r), colW - 0.15, j === 4 ? C.green : C.ink, 32, 0.43)];
  const row = (r, columns) => columns.forEach(j => put(`cell${r}${j}`, cell(r, j)));
  const rows = [label('Profit in coins', 0, 1.95, width - 0.7, C.ink, 29, 0.37)];
  for (let r = 0; r < 3; r++) {
    rows.push(box(0, y(r), width - 0.68, 0.60, C.grid), label(`${r + 2} rolls`, x(0), y(r), colW - 0.12, C.cyan, 20, 0.39));
  }
  const headers = ['Order', 'Demand 1', 'Demand 2', 'Demand 3', 'Demand 4', 'Average'].map((s, j) =>
    label(s, x(j), 1.23, colW - 0.10, j === 5 ? C.green : C.pink, 21, 0.30));
  const info = value => put('info', [label(value, 0, -1.65, width - 0.72, C.amber, 32, 0.63)]);
  const outline = (r, j) => [box(x(j + 1), y(r), colW - 0.06, 0.53, C.amber, C.card, 0)];
  const table = () => { put('rows', rows); put('headers', headers); };

  await until(S(0));
  put('rows', rows);
  await flush(0);

  await until(S(1));
  put('headers', headers);
  await flush(1);

  await until(S(2));
  focus('rows');
  await flush(2);

  await until(S(3));
  info('Sales + salvage − order cost');
  await flush(3);

  await until(S(4));
  info('2 × 2 = 4 coins to order');
  await flush(4);

  await until(S(5));
  put('scan', outline(0, 0)); info('1 sale × 5 = 5 coins');
  await flush(5);

  await until(S(6));
  info('5 from sales + 1 from salvage = 6');
  await flush(6);

  await until(S(7));
  row(0, [0]); info('6 − 4 = 2 coins');
  await flush(7);

  await until(S(8));
  put('scan', outline(0, 1)); info('2 sales × 5 = 10 coins');
  await flush(8);

  await until(S(9));
  row(0, [1]); info('10 − 4 = 6 coins');
  await flush(9);

  await until(S(10));
  row(0, [2, 3]); put('scan', [...outline(0, 2), ...outline(0, 3)]); focus('cell01');
  await flush(10);

  await until(S(11));
  put('scan', []); info('2 + 6 + 6 + 6 = 20');
  await flush(11);

  await until(S(12));
  row(0, [4]); put('scan', outline(0, 4)); info('20 ÷ 4 = 5 coins per day');
  await flush(12);

  await until(S(13));
  put('scan', []); info('3 × 2 = 6 coins to order');
  await flush(13);

  await until(S(14));
  row(1, [0]); put('scan', outline(1, 0)); info('5 + 2 − 6 = 1 coin');
  await flush(14);

  await until(S(15));
  row(1, [1]); put('scan', outline(1, 1)); info('10 + 1 − 6 = 5 coins');
  await flush(15);

  await until(S(16));
  row(1, [2, 3]); put('scan', [...outline(1, 2), ...outline(1, 3)]); info('15 − 6 = 9 coins');
  await flush(16);

  await until(S(17));
  row(1, [4]); put('scan', outline(1, 4)); info('(1 + 5 + 9 + 9) ÷ 4 = 6');
  await flush(17);

  await until(S(18));
  put('scan', [...outline(0, 4), ...outline(1, 4)]); focus('cell14');
  await flush(18);

  await until(S(19));
  put('scan', []); info('4 × 2 = 8 coins to order');
  await flush(19);

  await until(S(20));
  await countdown(20, 'Order 4 rolls.', 'Find the four profits and their average.');

  await until(S(21));
  clear(); table(); row(0, [0, 1, 2, 3, 4]); row(1, [0, 1, 2, 3, 4]); row(2, [0]); put('scan', outline(2, 0)); info('5 + 3 − 8 = 0 coins');
  await flush(21);

  await until(S(22));
  row(2, [1]); put('scan', outline(2, 1)); info('10 + 2 − 8 = 4 coins');
  await flush(22);

  await until(S(23));
  row(2, [2]); put('scan', outline(2, 2)); info('15 + 1 − 8 = 8 coins');
  await flush(23);

  await until(S(24));
  row(2, [3]); put('scan', outline(2, 3)); info('20 − 8 = 12 coins');
  await flush(24);

  await until(S(25));
  row(2, [4]); put('scan', outline(2, 4)); info('(0 + 4 + 8 + 12) ÷ 4 = 6');
  await flush(25);

  await until(S(26));
  put('scan', [...outline(1, 4), ...outline(2, 4)]); info('3 and 4 rolls tie at 6 coins per day');
  await flush(26);

  await until(S(27));
  focus('cell14', 'cell24');
  await flush(27);

  await until(S(28));
  info('Fourth roll sold on 1 day: +3 coins');
  await flush(28);

  await until(S(29));
  info('Fourth roll left on 3 days: 3 × (−1 coin)');
  await flush(29);

  await until(S(30));
  info('+3 − 1 − 1 − 1 = 0');
  await flush(30);

  await until(S(31));
  info('3 or 4 rolls · 6 coins per day');
  await flush(31);

  await until(S(32));
  focus('cell14', 'cell24');
  await flush(32);

  await until(S(33));
  focus('scan');
  await flush(33);

  await finish(33);
}
