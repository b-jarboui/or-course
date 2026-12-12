// STEP 06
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

  // Approved V1 countdown: twelve dots disappear clockwise during the pause.
  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = box(w, h, cx, cy, C.amber);
    const head = label("YOUR TURN", cx, cy + h / 2 - 0.47, w - 0.5, 30, C.amber);
    const a = label(line1, cx, cy + 0.38, w - 0.55, 43);
    const b = label(line2, cx, cy - 0.34, w - 0.55, 41);
    const r = 0.30, ry = cy - h / 2 + 0.55;
    const track = new M.Circle({ radius: r, color: C.grid, strokeWidth: 1.5 });
    track.moveTo(point(cx, ry));
    const dots = Array.from({ length: 12 }, (_, k) => {
      const angle = Math.PI / 2 - k * Math.PI / 6;
      const dot = new M.Circle({ radius: 0.055, color: C.amber, strokeWidth: 0 });
      dot.setFill(C.amber, 1);
      dot.moveTo(point(cx + r * Math.cos(angle), ry + r * Math.sin(angle)));
      return dot;
    });
    return { parts: [bg, head, a, b, track], dots };
  }

  function prompt(x, y, w, h, question) {
    let card;
    const getCard = () => card ??= turnCard(x, y, w, h, ...question);
    return [
      slot("prompt", question, () => getCard().parts),
      slot("dots", question, () => getCard().dots)
    ];
  }

  async function countdown(i) {
    await until(S(i));
    const { objects } = visible.get("dots");
    await play(new M.LaggedStart(objects.map(dot => new M.FadeOut(dot)), {
      lagRatio: 1, runTime: E(i) - S(i)
    }));
    visible.delete("dots");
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

  function table(i, title, best, detail = {}, focus = []) {
    const tableW = P ? width - 0.52 : (width - 0.75) * 0.43;
    const workW = P ? tableW : width - tableW - 0.77;
    const tableX = P ? 0 : -width / 2 + 0.26 + tableW / 2;
    const workX = P ? 0 : width / 2 - 0.26 - workW / 2;
    const tableY = P ? 1.81 : centerY - 0.36;
    const workY = P ? -2.13 : tableY;
    const tableH = P ? 3.42 : 3.92;
    const workH = P ? 3.76 : tableH;
    const firstRow = tableY + (P ? 0.25 : 0.31);
    const gap = P ? 0.58 : 0.72;
    const tableColumns = [-0.30, 0, 0.30].map(offset => tableX + tableW * offset);
    const parts = [
      ...shell("table", title),
      slot("table", "table", () => [
        box(tableW, tableH, tableX, tableY),
        label("Best cost so far", tableX, tableY + tableH / 2 - 0.42,
          tableW - 0.42, 29, C.cyan),
        ...["Through", "Coins", "Last setup"].map((name, k) =>
          label(name, tableColumns[k], firstRow + gap, tableW * 0.29, 23, C.muted, 0.37))
      ])
    ];
    best.forEach(([cost, setup], k) => {
      const y = firstRow - k * gap;
      parts.push(slot("row" + k, [cost, setup], () => [
        box(tableW - 0.35, gap - 0.10, tableX, y, cost == null ? C.grid : C.cyan,
          cost == null ? C.card : "#17324a"),
        label("Week " + (k + 1), tableColumns[0], y, tableW * 0.29, 24, C.ink, 0.37),
        label(cost == null ? "—" : String(cost), tableColumns[1], y,
          tableW * 0.24, 27, cost == null ? C.muted : C.cyan, 0.36),
        label(setup == null ? "—" : "Week " + setup, tableColumns[2], y,
          tableW * 0.29, 24, cost == null ? C.muted : C.ink, 0.37)
      ]));
    });
    if (detail.question) {
      parts.push(...prompt(workX, workY, workW, workH, detail.question));
    } else {
      const { heading, formula, note, options, winner, color = C.amber } = detail;
      parts.push(
        slot("work", "work", () => [box(workW, workH, workX, workY)]),
        slot("candidate", [heading, color], () => [
          label(heading || "Choose the last setup", workX, workY + workH / 2 - 0.49,
            workW - 0.5, 30, color)
        ])
      );
      if (formula) parts.push(slot("formula", [formula, color], () => [
        label(formula, workX, workY + 0.17, workW - 0.54, 46, color, 0.79)
      ]));
      if (note) parts.push(slot("note", note, () => [
        label(note, workX, workY - 0.66, workW - 0.63, 25, C.ink)
      ]));
      if (options) {
        const pitch = (workW - 0.55) / options.length;
        options.forEach(([week, amount], k) => {
          const x = workX + (k - (options.length - 1) / 2) * pitch;
          const selected = winner === week;
          const rim = selected ? C.green : C.grid;
          parts.push(slot("choice" + k, [week, amount, selected], () => [
            box(pitch - 0.13, 1.49, x, workY - 0.18, rim, selected ? "#183c3a" : C.card),
            label("Week " + week, x, workY + 0.19, pitch - 0.3, 22, C.muted),
            label(String(amount), x, workY - 0.42, pitch - 0.3, 35,
              selected ? C.green : C.ink)
          ]));
        });
      }
    }
    return paint(i, parts, focus, detail.color || C.amber);
  }

  const candidate = (heading, formula, note, color) => ({ heading, formula, note, color });
  const choices = (heading, options, winner) => ({ heading, options, winner,
    color: winner ? C.green : C.amber });

  const title = "Shirt printing · last setup table";
  const shop = (i, options, focus) => picture(i, true, options, focus);
  const price = "Setup · 6 coins";
  const rate = "2 coins / shirt-week";
  const costs = { setup: true, price, storage: true, rate };
  await shop(0);
  await shop(1, { setup: true }, ["setup"]);
  await shop(2, { setup: true, price }, ["price"]);
  await shop(3, costs, ["storage", "rate"]);
  await shop(4, { ...costs, bars: true, counts: true }, ["bar0", "bar1", "bar2"]);
  await shop(5, { ...costs, bars: true, counts: true }, ["price", "rate"]);

  const blank = [[null, null], [null, null], [null, null]];
  const one = [[6, 1], blank[1], blank[2]];
  const two = [one[0], [8, 1], blank[2]];
  const three = [two[0], two[1], [14, 3]];
  const early = "Last setup in week 1";
  const middle = "Last setup in week 2";
  const late = "Last setup in week 3";
  const showTable = (i, best, detail, focus) => table(i, title, best, detail, focus);

  await showTable(6, blank, candidate("Fill the table one row at a time"), ["table"]);
  await showTable(7, one, candidate(early, "6 coins", "Week 1 alone · no storage"), ["row0"]);
  await showTable(8, one, candidate(early, "3 + 1 = 4 shirts", "This lot serves weeks 1 and 2"));
  await showTable(9, one, candidate(early, "6 setup + 2 storage", "1 shirt waits 1 week"));
  await showTable(10, one, candidate(early, "0 + 6 + 2 = 8", "Earlier best + setup + storage"));
  await showTable(11, one, candidate(middle, "6 before week 2"), ["row0"]);
  await showTable(12, one, candidate(middle, "6 + 6 = 12", "Earlier best + new setup"));
  await showTable(13, two, choices("Total cost for weeks 1–2", [[1, 8], [2, 12]], 1), ["row1"]);
  await showTable(14, two, candidate(early, "Serve all three weeks"), ["row2"]);
  await showTable(15, two, candidate(early, "6 + 2", "Setup and storage for the week 2 shirt"));
  await showTable(16, two, candidate(early, "4 × 2 × 2 = 16", "4 shirts × 2 weeks × 2 coins"));
  await showTable(17, two, candidate(early, "6 + 2 + 16 = 24"));
  await showTable(18, two, { question: ["Last setup in week 2", "Earlier best + setup + storage = ?"] });
  await countdown(19);
  await showTable(20, two, candidate(middle, "6 earlier + 6 setup"), ["row0"]);
  await showTable(21, two, candidate(middle, "4 × 1 × 2 = 8", "4 shirts × 1 week × 2 coins"));
  await showTable(22, two, candidate(middle, "6 + 6 + 8 = 20"));
  await showTable(23, two, candidate(late, "8 + 6 = 14", "Earlier best + setup · no storage"), ["row1"]);
  await showTable(24, three, choices("Total cost by last setup week", [[1, 24], [2, 20], [3, 14]], 3),
    ["choice2", "row2"]);
  await showTable(25, three, candidate("Trace from week 3", "Make 4 shirts in week 3"), ["row2"]);
  await showTable(26, three, candidate("Before week 3", "Make 4 shirts in week 1",
    "Week 2’s best cost is 8 coins"), ["row1"]);

  const schedule = [
    ["Week 1", "Make 4", "3 sold · 1 stored", C.cyan, 4],
    ["Week 2", "Make 0", "Sell the stored shirt", C.cyan],
    ["Week 3", "Make 4", "4 sold · none stored", C.cyan, 4]
  ];
  await board(27, "Print shop production plan", schedule, "Production by week   4  →  0  →  4");
  await board(28, "Check the print shop cost", [
    ["Two setups", "12 coins", "6 + 6", C.amber],
    ["Storage", "2 coins", "1 shirt × 1 week", C.pink],
    ["Total", "14 coins", "Matches the table", C.green]
  ], "12 + 2 = 14 coins", ["lane2"], C.green);
  await board(29, "Print shop production plan", schedule, "Second setup in week 3", ["lane2"]);
  const tradeoff = [
    ["Week 3 order", "4 shirts", "", C.cyan, 4],
    ["Store 1 week", "8 coins", "4 × 2 coins", C.pink],
    ["New setup", "6 coins", "", C.amber]
  ];
  await board(30, "Why print week 3’s shirts later?", tradeoff, null, ["lane1"]);
  await board(31, "Why print week 3’s shirts later?", tradeoff, "8 > 6", ["lane2"]);
  await showTable(32, three, candidate("The same method works in both cases",
    "Earlier best + setup + storage"), ["table"]);
  await finish(32);
}
