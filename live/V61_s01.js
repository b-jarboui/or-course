// STEP 01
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

  function line(x1, y1, x2, y2, color, strokeWidth = 2) {
    return new M.Line({ start: point(x1, y1), end: point(x2, y2), color, strokeWidth });
  }

  function polygon(coords, color, fill) {
    const shape = new M.Polygon({ vertices: coords.map(([x, y]) => point(x, y)),
      color, strokeWidth: 2 });
    shape.setFill(fill, 1);
    return shape;
  }

  function icon(kind, x, y) {
    if (kind === "machine") {
      return [
        box(1.17, 0.72, x, y, C.cyan, "#183755"),
        box(0.67, 0.36, x - 0.12, y + 0.08, C.cyan, C.bg),
        box(0.14, 0.14, x + 0.39, y + 0.12, C.green, C.green),
        box(1.34, 0.14, x, y - 0.41, C.violet, C.line)
      ];
    }
    if (kind === "screen") {
      return [
        box(1.13, 0.73, x, y, C.cyan, "#143455"),
        box(0.84, 0.49, x, y, C.violet, C.card),
        line(x - 0.3, y - 0.13, x + 0.31, y + 0.13, C.cyan, 3),
        box(1.28, 0.13, x, y - 0.4, C.violet, C.line)
      ];
    }
    if (kind === "shirt") {
      return [polygon([
        [x - 0.17, y + 0.37], [x - 0.37, y + 0.32], [x - 0.63, y + 0.11],
        [x - 0.44, y - 0.11], [x - 0.30, y], [x - 0.30, y - 0.38],
        [x + 0.30, y - 0.38], [x + 0.30, y], [x + 0.44, y - 0.11],
        [x + 0.63, y + 0.11], [x + 0.37, y + 0.32], [x + 0.17, y + 0.37],
        [x + 0.08, y + 0.23], [x - 0.08, y + 0.23]
      ], C.cyan, "#236583")];
    }
    if (kind === "box" || kind === "shelf") {
      const rim = kind === "shelf" ? C.violet : C.amber;
      return [
        box(1.26, 0.70, x, y, rim, "#302947"),
        box(0.36, 0.22, x - 0.31, y - 0.1, C.cyan, "#24607b"),
        box(0.36, 0.22, x + 0.16, y - 0.1, C.cyan, "#24607b"),
        line(x - 0.63, y - 0.25, x + 0.63, y - 0.25, rim, 3)
      ];
    }
    return [
      box(0.43, 0.2, x, y + 0.3, C.cyan, C.bg),
      box(0.97, 0.65, x, y - 0.03, C.cyan, "#236583"),
      line(x - 0.45, y + 0.04, x + 0.45, y + 0.04, C.cyan),
      box(0.16, 0.15, x, y + 0.02, C.green, C.green)
    ];
  }

  function picture(i, printing, options = {}, focus = []) {
    const { bars, counts, setup, price, storage, rate, deadline } = options;
    const title = printing ? "School shirt print shop" : "Repair kit workshop";
    const item = printing ? "shirts" : "kits";
    const demand = printing ? [3, 1, 4] : [2, 5, 1];
    const panelW = P ? width - 0.48 : (width - 0.76) / 2;
    const sceneX = P ? 0 : -(panelW + 0.24) / 2;
    const orderX = -sceneX;
    const sceneY = P ? 1.44 : centerY - 0.34;
    const orderY = P ? -2.54 : sceneY;
    const sceneH = P ? 3.85 : 3.91;
    const orderH = P ? 3.53 : sceneH;
    const counterY = sceneY - 0.17;
    const iconY = counterY + 0.53;
    const step = panelW / 3.55;
    const base = orderY - 0.63;
    const pitch = panelW / 3.46;
    const parts = [
      ...shell("picture", title),
      slot("shop", title, () => [
        box(panelW, sceneH, sceneX, sceneY, C.grid, "#111e36"),
        box(panelW - 0.48, 1.64, sceneX, counterY + 0.44, C.line, "#162442"),
        box(panelW - 0.44, 0.22, sceneX, counterY, "#be946e", "#624537"),
        ...Array.from({ length: 7 }, (_, k) => box((panelW - 0.57) / 7, 0.30,
          sceneX + (k - 3) * (panelW - 0.49) / 7, sceneY + 1.43,
          k % 2 ? C.grid : C.cyan, k % 2 ? C.card : "#24536f"))
      ]),
      slot("product", item, () => [
        ...icon(printing ? "shirt" : "kit", sceneX, iconY),
        label(printing ? "School T-shirts" : "Repair kits", sceneX, counterY - 0.4, step - 0.08, 23)
      ])
    ];
    if (setup) parts.push(slot("setup", title, () => [
      ...icon(printing ? "screen" : "machine", sceneX - step, iconY),
      label(printing ? "Print screen" : "Machine", sceneX - step, counterY - 0.4, step, 23)
    ]));
    if (storage) parts.push(slot("storage", title, () => [
      ...icon(printing ? "box" : "shelf", sceneX + step, iconY),
      label(printing ? "Storage box" : "Shelf", sceneX + step, counterY - 0.4, step, 23)
    ]));
    if (price) parts.push(slot("price", price, () => [
      box(panelW * 0.43, 0.68, sceneX - panelW * 0.235, sceneY - 1.30, C.amber),
      label(price, sceneX - panelW * 0.235, sceneY - 1.30, panelW * 0.39, 23, C.amber)
    ]));
    if (rate) parts.push(slot("rate", rate, () => [
      box(panelW * 0.43, 0.68, sceneX + panelW * 0.235, sceneY - 1.30, C.pink),
      label(rate, sceneX + panelW * 0.235, sceneY - 1.30, panelW * 0.39, 23, C.pink)
    ]));
    if (bars) {
      parts.push(slot("orders", item, () => [
        box(panelW, orderH, orderX, orderY),
        label("Orders by week", orderX, orderY + orderH / 2 - 0.46, panelW - 0.5, 27),
        line(orderX - panelW / 2 + 0.38, base, orderX + panelW / 2 - 0.38, base, C.muted),
        ...demand.map((_, k) => label("Week " + (k + 1), orderX + (k - 1) * pitch,
          base - 0.33, pitch - 0.1, 23, C.muted))
      ]));
      demand.forEach((amount, k) => {
        const x = orderX + (k - 1) * pitch;
        const barH = 0.25 * amount;
        parts.push(slot("bar" + k, [item, amount], () =>
          [box(pitch * 0.61, barH, x, base + barH / 2, C.cyan, "#266180")]));
        if (counts) parts.push(slot("count" + k, [item, amount], () => [
          label(amount + (amount === 1 ? " " + item.slice(0, -1) : " " + item),
            x, base + barH + 0.23, pitch - 0.05, 22, C.cyan)
        ]));
      });
      if (deadline) parts.push(slot("deadline", deadline, () => [
        label(deadline, orderX, base - 0.78, panelW - 0.5, 24, C.green)
      ]));
    }
    return paint(i, parts, focus);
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

  const setupTag = "Setup · 4 coins";
  const storageTag = "1 coin / kit-week";
  const orders = { bars: true, counts: true, deadline: "Orders are due in their own week" };
  const costs = { ...orders, setup: true, price: setupTag, storage: true, rate: storageTag };
  const workshop = (i, state = {}, focus) => picture(i, false, state, focus);

  await workshop(0);
  await workshop(1, {}, ["heading"]);
  await workshop(2, {}, ["product"]);
  await workshop(3, { bars: true }, ["bar0", "bar1", "bar2"]);
  await workshop(4, { bars: true, counts: true }, ["count0", "count1", "count2"]);
  await workshop(5, orders, ["deadline"]);
  await workshop(6, { ...orders, setup: true }, ["setup"]);
  await workshop(7, { ...orders, setup: true, price: setupTag }, ["price"]);

  const setupExamples = [
    ["Small lot", "2 kits", "One setup", C.cyan],
    ["Large lot", "7 kits", "One setup", C.cyan],
    ["Setup price", "4 coins", "For either lot", C.amber]
  ];
  await board(8, "One setup, same price", setupExamples, null, ["lane2"]);
  await board(9, "A lot is one batch of kits", setupExamples, null, ["lane0", "lane1"]);
  await workshop(10, { ...costs, rate: undefined }, ["storage"]);
  await workshop(11, costs, ["rate"]);
  await board(12, "What is a kit-week?", [
    ["Stock", "1 kit", "", C.cyan, 1],
    ["Wait", "1 week", "", C.pink],
    ["Storage", "1 coin", "Per kit-week", C.amber]
  ], "1 kit × 1 week = 1 kit-week", ["result"]);

  const tradeoff = [
    ["Fewer setups", "Save on setup", "Store kits longer", C.amber],
    ["More setups", "Save on storage", "Pay for more setups", C.pink],
    ["Goal", "Lowest total", "Setup + storage", C.green]
  ];
  await board(13, "Setup and storage trade off", tradeoff, null, ["lane0", "lane1"]);
  await board(14, "Setup and storage trade off", tradeoff, null, ["lane0"]);
  await board(15, "Setup and storage trade off", tradeoff, null, ["lane1"]);
  await workshop(16, costs, ["orders", "price", "rate"]);
  await workshop(17, costs, ["bar0"]);

  const startingLot = ["Week 1 lot", "7 kits", "Made in week 1", C.cyan, 7];
  const sold = ["Week 1 order", "2 kits", "Leave this week", C.cyan, 2];
  const waiting = ["On the shelf", "5 kits", "For week 2", C.pink, 5];
  const tally = "7 − 2 = 5 kits on the shelf";
  await board(18, "Make one lot in week 1", [
    startingLot, ["Week 1 order", "—", ""], ["On the shelf", "—", "", C.pink]
  ], null, ["lane0"]);
  await board(19, "Make one lot in week 1", [
    startingLot, ["Week 1 order", "2 kits", "", C.cyan, 2],
    ["Week 2 order", "5 kits", "", C.pink, 5]
  ], "7 = 2 + 5");
  await board(20, "Make one lot in week 1", [startingLot, sold, waiting], tally);
  await board(21, "Make one lot in week 1", [startingLot, sold, waiting], tally, ["lane2"]);
  const oneWeek = ["On the shelf", "5 kits", "Wait 1 week", C.pink, 5];
  const plan = [startingLot, sold, oneWeek];
  await board(22, "Make one lot in week 1", plan, tally, ["lane2"]);
  await board(23, "Make one lot in week 1", plan, tally, ["lane0"]);
  await board(24, "Make one lot in week 1", plan, "Skip one setup · save 4 coins", ["result"]);
  await board(25, "Wagner–Whitin method", plan, "Find the cheapest plan for all three weeks");
  await board(26, "Wagner–Whitin method", plan, tally, ["lane2"]);
  await board(27, "Wagner–Whitin method", plan, tally, ["lane0", "lane2"]);
  await finish(27);
}
