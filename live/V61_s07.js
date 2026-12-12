// STEP 07
export default async function (L) {
  const { M, S, E, until, play, T, P, FW, C } = L;
  const width = FW - (P ? 0.76 : 1.35);
  const height = P ? 9.48 : 5.36;
  const centerY = P ? -0.36 : -0.16;
  const top = centerY + height / 2;
  const bottom = centerY - height / 2;
  const visible = new Map();
  const point = (x, y) => [x, y, 0];

  function box(w, h, x, y, color = C.grid, fill = C.card, opacity = 0.97) {
    const shape = new M.RoundedRectangle({
      width: w, height: h, cornerRadius: Math.min(0.2, h / 4),
      color, strokeWidth: 2
    });
    shape.setFill(fill, opacity);
    shape.moveTo(point(x, y));
    return shape;
  }

  function label(value, x, y, w, size = 30, color = C.ink, maxHeight = 0.59) {
    const text = T(value, size, color);
    const scale = Math.min(1, w / Math.max(text.getWidth(), 0.001),
      maxHeight / Math.max(text.getHeight(), 0.001));
    if (scale < 1) text.scale(scale);
    text.moveTo(point(x, y));
    return text;
  }

  function slot(id, key, create) {
    return { id, key: JSON.stringify(key), create };
  }

  function shell(id, title, color = C.cyan) {
    return [
      slot("frame", id, () => [box(width, height, 0, centerY)]),
      slot("heading", [id, title, color], () => [
        label(title, 0, top - (P ? 0.64 : 0.49), width - 0.72, 37, color)
      ])
    ];
  }

  async function paint(i, parts, focus = [], color = C.amber) {
    await until(S(i));
    const next = new Map(parts.map(part => [part.id, part]));
    const removed = [];
    const added = [];
    for (const [id, current] of visible) {
      if (next.get(id)?.key === current.key) continue;
      removed.push(...current.objects);
      visible.delete(id);
    }
    const budget = E(i) - S(i);
    const fade = Math.min(0.32, budget * 0.22);
    if (removed.length) {
      await play(...removed.map(object => new M.FadeOut(object, { runTime: fade })));
    }
    for (const part of parts) {
      if (visible.has(part.id)) continue;
      const objects = part.create();
      visible.set(part.id, { key: part.key, objects });
      added.push(...objects);
    }
    if (added.length) {
      await play(...added.map(object => new M.FadeIn(object, { runTime: fade })));
    }
    if (focus.length) {
      const targets = focus.map(id => visible.get(id).objects[0]);
      await play(...targets.map(object => new M.Indicate(object, {
        color, scaleFactor: 1.025, runTime: Math.min(0.85, budget * 0.34)
      })));
    }
  }

  async function finish(i) {
    const duration = Math.min(0.48, (E(i) - S(i)) * 0.22);
    await until(E(i) - duration);
    await play(...[...visible.values()].flatMap(({ objects }) =>
      objects.map(object => new M.FadeOut(object, { runTime: duration }))));
  }

  // Three lanes stay in place as orders, lots, or cost components change.
  function board(i, title, cells, result, focus = [], accent = C.amber) {
    const col = P ? width - 0.6 : (width - 0.93) / 3;
    const laneH = P ? 1.73 : 2.34;
    const resultY = bottom + (P ? 1.22 : 0.69);
    const parts = shell("board", title);
    cells.forEach(([heading, value, note, color = C.cyan, quantity], k) => {
      const x = P ? 0 : (k - 1) * (col + 0.16);
      const laneY = P ? 2.06 - k * 1.94 : centerY + 0.02;
      const headingX = P ? -col * 0.224 : x;
      const valueX = P ? col * 0.244 : x;
      const id = "lane" + k;
      parts.push(
        slot(id, [heading, color], () => [
          box(col, laneH, x, laneY, color),
          label(heading, headingX, laneY + (P ? 0.25 : 0.72), P ? col * 0.47 : col - 0.25,
            27, color, 0.42)
        ]),
        slot(id + "value", [value, note, quantity, color], () => {
          const objects = [
            label(value, valueX, laneY + (P && !quantity ? 0 : 0.08),
              P ? col * 0.44 : col - 0.29, 46, C.ink, P ? 0.7 : 0.52)
          ];
          if (note) objects.push(label(note, headingX, laneY - (P ? 0.31 : 0.45),
            P ? col * 0.47 : col - 0.29, 24, C.muted, 0.34));
          if (quantity) {
            const chip = Math.min((col - 0.45) / Math.min(quantity, 4), 0.36);
            const chipY = laneY - (P ? 0.39 : 0.82);
            for (let j = 0; j < quantity; j++) {
              const count = Math.min(4, quantity - Math.floor(j / 4) * 4);
              objects.push(box(chip * 0.74, P ? 0.20 : 0.13,
                valueX + (j % 4 - (count - 1) / 2) * chip,
                chipY - Math.floor(j / 4) * (P ? 0.23 : 0.16),
                color, color, 0.68));
            }
          }
          return objects;
        })
      );
    });
    if (result) {
      parts.push(slot("result", [result, accent], () => [
        box(width - 0.59, P ? 1.43 : 0.84, 0, resultY, accent),
        label(result, 0, resultY, width - 0.92, 34, accent, P ? 0.86 : 0.57)
      ]));
    }
    return paint(i, parts, focus, accent);
  }

  const title = "Wagner–Whitin in three moves";
  const method = [
    ["Try each last setup", "Price each lot", "Earlier best + setup + storage", C.cyan],
    ["Keep the cheapest", "Fill forward", "One best cost per week", C.green],
    ["Recover the plan", "Trace backward", "Start at the final week", C.violet]
  ];
  const inputs = [
    ["Workshop orders", "2 · 5 · 1", "Kits by week", C.cyan],
    ["Setup", "4 coins", "Per setup", C.amber],
    ["Storage", "1 coin", "Per kit-week", C.pink]
  ];
  await board(0, "Start with the workshop inputs", inputs, null);
  await board(1, "Start with the workshop inputs", inputs, null, ["lane0", "lane1", "lane2"]);
  await board(2, title, [method[0], ["Keep the cheapest", "—", "", C.green],
    ["Recover the plan", "—", "", C.violet]], "Try each possible last setup week", ["lane0"]);
  await board(3, title, [method[0], ["Keep the cheapest", "—", "", C.green],
    ["Recover the plan", "—", "", C.violet]], "Candidate = earlier best + setup + storage", ["lane0"]);
  await board(4, title, [method[0], method[1], ["Recover the plan", "—", "", C.violet]],
    "Keep the smallest candidate in each row", ["lane1"]);
  await board(5, title, method, "Fill forward  →   Then trace backward  ←", ["lane2"]);

  await board(6, "Repair kit workshop · 9 coins", [
    ["Week 1", "2 kits", "Set up", C.cyan, 2],
    ["Week 2", "6 kits", "Set up", C.cyan, 6],
    ["Week 3", "0 kits", "Use stored stock", C.cyan]
  ], "Total cost: 9 coins", ["result"], C.green);
  await board(7, "Shirt print shop · 14 coins", [
    ["Week 1", "4 shirts", "Set up", C.cyan, 4],
    ["Week 2", "0 shirts", "Use stored stock", C.cyan],
    ["Week 3", "4 shirts", "Set up", C.cyan, 4]
  ], "Total cost: 14 coins", ["result"], C.green);

  const compare = [
    ["Produce early", "Pay storage", "For every week an item waits", C.pink],
    ["Produce later", "Pay setup", "For the extra lot", C.amber],
    ["Choose", "Lower cost", "Compare storage with a setup", C.green]
  ];
  await board(8, "When should you make items early?", compare,
    "Make items early if storage costs less than a new setup", ["lane0", "lane1"]);
  const practice = [
    ["Change an input", "Order or setup", "Move an order or change the cost", C.cyan],
    ["Fill the table", "Reprice lots", "Compare each last setup", C.amber],
    ["Trace the winner", "Setup weeks", "See which weeks change", C.green]
  ];
  await board(9, "Try a different input", practice, null, ["lane0", "lane1"]);
  await board(10, "Try a different input", practice, null, ["lane2"]);
  await board(11, "Try a different input", practice, "Practice app linked in the description", ["result"]);
  await finish(11);
}
