// STEP 04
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

  const graph = staircase(4);
  const cardW = (width - 0.80) / 4 - 0.11;
  const cards = Array.from({ length: 4 }, (_, j) => tag(`Demand ${j + 1}`, '¼ of days', (j - 1.5) * (cardW + 0.11), -0.99 + j * 0.60, cardW, C.cyan)).flat();
  const startGraph = count => {
    clear();
    put('stairs', graph.frame);
    for (let k = 1; k <= count; k++) put(`step${k}`, graph.stair(k));
  };

  await until(S(0));
  put('board', board('Four equally likely demand days')); put('days', cards);
  await flush(0);

  await until(S(1));
  startGraph(0);
  await flush(1);

  await until(S(2));
  put('step1', graph.stair(1));
  await flush(2);

  await until(S(3));
  focus('step1');
  await flush(3);

  await until(S(4));
  put('step2', graph.stair(2));
  await flush(4);

  await until(S(5));
  focus('step2');
  await flush(5);

  await until(S(6));
  focus('step1', 'step2');
  await flush(6);

  await until(S(7));
  await countdown(7, 'Order 3 rolls.', 'What share of days is covered?');

  await until(S(8));
  startGraph(2); put('addition', [label('¼ + ¼ + ¼', width * 0.15, 1.27, width * 0.48, C.amber, 34, 0.40)]);
  await flush(8);

  await until(S(9));
  put('addition', []); put('step3', graph.stair(3));
  await flush(9);

  await until(S(10));
  put('step4', graph.stair(4));
  await flush(10);

  await until(S(11));
  put('goal', graph.goal(0.75));
  await flush(11);

  await until(S(12));
  put('scan', graph.outline(1));
  await flush(12);

  await until(S(13));
  put('scan', [...graph.outline(1), ...graph.outline(2)]);
  await flush(13);

  await until(S(14));
  put('scan', graph.outline(3)); put('answer', graph.mark(3));
  await flush(14);

  await until(S(15));
  focus('answer', 'scan');
  await flush(15);

  await until(S(16));
  focus('answer', 'goal');
  await flush(16);

  await until(S(17));
  focus('scan', 'answer');
  await flush(17);

  await until(S(18));
  focus('answer');
  await flush(18);

  await until(S(19));
  put('four', graph.outline(4));
  await flush(19);

  await until(S(20));
  put('four', []); focus('answer', 'scan');
  await flush(20);

  await until(S(21));
  focus('answer');
  await flush(21);

  await finish(21);
}
