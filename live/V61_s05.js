// STEP 05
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
    return paint(i, parts, focus, detail.color || C.amber);
  }

  const candidate = (heading, formula, note, color) => ({ heading, formula, note, color });
  const choices = (heading, options, winner) => ({ heading, options, winner,
    color: winner ? C.green : C.amber });

  const best = [[4, 1], [8, 2], [9, 2]];
  const title = "Trace the winning plan";
  const last = candidate("Trace back from week 3", "Last setup in week 2", "This lot covers weeks 2 and 3");
  const preceding = candidate("Before week 2", "Go back to week 1", "Use the winning setup in the earlier row");
  const trace = (i, detail, focus) => table(i, title, best, detail, focus);
  await trace(0, candidate("The workshop’s decision", "When should we make the kits?"));
  await trace(1, candidate("Start at the last row", "9 coins through week 3"), ["row2"]);
  await trace(2, last, ["row2"]);
  await trace(3, candidate("The lot made in week 2", "5 + 1 = 6 kits", "For weeks 2 and 3"), ["formula"]);
  await trace(4, candidate("Production in the last lot", "Week 2: 6 kits    Week 3: 0"));
  await trace(5, preceding, ["row0"]);
  await trace(6, candidate("Week 1’s best cost", "4 coins", "Set up in week 1"), ["row0"]);
  await trace(7, candidate("The lot made in week 1", "2 kits", "Covers week 1"), ["row0"]);

  const schedule = "Workshop production and stock";
  const w1 = ["Week 1", "Make 2", null, C.cyan, 2];
  const w2 = ["Week 2", "Make 6", null, C.cyan, 6];
  const w3 = ["Week 3", "Make 0", null, C.cyan];
  const week1 = [...w1.slice(0, 2), "Sell 2 · 0 left", ...w1.slice(3)];
  const week2 = [...w2.slice(0, 2), "Sell 5 · 1 left", ...w2.slice(3)];
  const week3 = [...w3.slice(0, 2), "Sell 1 · 0 left", ...w3.slice(3)];
  const checked = [week1, week2, week3];
  await board(8, schedule, [w1, w2, w3], "Production by week   2  →  6  →  0");
  await board(9, schedule, [w1, w2, w3], "Check the stock each week", ["lane0"]);
  await board(10, schedule, [week1, w2, w3], "2 − 2 = 0 on the shelf", ["lane0"]);
  await board(11, schedule, [week1, week2, w3], "6 − 5 = 1 on the shelf", ["lane1"]);
  await board(12, schedule, [week1, week2, ["Week 3", "Stock 1", "From week 2", C.pink, 1]],
    "Carry 1 kit into week 3", ["lane1", "lane2"]);
  await board(13, schedule, checked, "1 − 1 = 0 on the shelf", ["lane2"]);
  await board(14, schedule, checked, "Every order served on time", ["result"], C.green);

  const setup = ["Two setups", "8 coins", "4 + 4", C.amber];
  const storage = ["Storage", "1 coin", "1 kit × 1 week", C.pink];
  const cost = "Check the workshop cost";
  await board(15, cost, [setup, ["Storage", "—", "", C.pink], ["Total", "—", "", C.green]],
    null, ["lane0"]);
  await board(16, cost, [setup, storage, ["Total", "—", "", C.green]], null, ["lane1"]);
  await board(17, cost, [setup, storage, ["Total", "9 coins", "Matches the table", C.green]],
    "8 + 1 = 9 coins", ["lane2"], C.green);
  await board(18, schedule, checked, "Production by week   2  →  6  →  0");
  const results = [
    ["Winning plan", "9 coins", "Lots in weeks 1 and 2", C.green],
    ["One big lot", "11 coins", "2 more coins", C.pink],
    ["Weekly setups", "12 coins", "3 more coins", C.amber]
  ];
  await board(19, "Compare the workshop plans", results.slice(0, 2).concat([
    ["Weekly setups", "—", "", C.amber]
  ]), "11 − 9 = 2 coins saved", ["lane1"]);
  await board(20, "Compare the workshop plans", results, "12 − 9 = 3 coins saved", ["lane2"]);
  await board(21, schedule, checked, "Set up when the shelf is empty", ["lane0", "lane1"]);
  await board(22, schedule, checked, "The last lot covers all of weeks 2 and 3", ["lane1", "lane2"]);
  await trace(23, preceding, ["row2", "row0"]);
  await trace(24, candidate("Fill forward, trace backward", "Fill 1 → 2 → 3", "Trace winning lots 3 → 1"),
    ["row2", "row0"]);
  await trace(25, last, ["table"]);
  await finish(25);
}
