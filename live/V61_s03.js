// STEP 03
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

  const title = "Try each last setup";
  const none = [[null, null], [null, null], [null, null]];
  const week1 = [[4, 1], ...none.slice(1)];
  const week2 = [week1[0], [8, 2], none[2]];
  const rule = candidate("Cost for a chosen last setup",
    "Earlier best + setup + storage", "Keep the smallest total");
  const idea = candidate("When was the last setup?", "Week 1   ·   Week 2   ·   Week 3");
  const first = candidate("Last setup in week 1", "4 + 0 = 4", "2 kits made and sold in week 1");
  const early = candidate("Last setup in week 1", "0 + 4 + 5 = 9", "Earlier best + setup + storage");
  const late = candidate("Last setup in week 2", "4 + 4 = 8", "Earlier best + setup · no storage");
  const compare = choices("Compare the totals for weeks 1–2", [[1, 9], [2, 8]], 2);
  const showTable = (i, best, detail, focus) => table(i, title, best, detail, focus);

  await showTable(0, none, candidate("Planning horizon", "3 weeks  →  50 weeks",
    "A longer horizon has more possible plans"));
  await showTable(1, none, candidate("Start at the end", "Where does the last lot begin?"));
  await showTable(2, none, candidate("Start at the end", "Where does the last lot begin?"), ["formula"]);
  await showTable(3, none, idea, ["candidate"]);
  await showTable(4, none, candidate("The last lot", "Last setup  →  final week",
    "One lot serves those remaining weeks"));
  await showTable(5, none, candidate("Before the last lot", "Use the earlier best cost"));
  await showTable(6, none, rule, ["formula"]);
  await showTable(7, none, candidate("Best cost so far", "Cheapest plan through this week"), ["table"]);
  await showTable(8, none, candidate("One row per week"), ["row0", "row1", "row2"]);
  await showTable(9, none, candidate("Serve week 1"), ["row0"]);
  await showTable(10, none, candidate("Last setup in week 1", "Only one option"), ["row0"]);
  await showTable(11, none, first, ["formula"]);
  await showTable(12, week1, first, ["row0"]);
  await showTable(13, week1, candidate("Serve weeks 1–2", "Last setup in week 1 or week 2"), ["row1"]);
  await showTable(14, week1, candidate("Last setup in week 1", "0 before week 1"));
  await showTable(15, week1, early, ["formula"]);
  await showTable(16, week1, candidate("Last setup in week 2", "4 before week 2"), ["row0"]);
  await showTable(17, week1, candidate("Last setup in week 2", "4 + 4 + 0",
    "The 5 kits are sold in week 2"));
  await showTable(18, week1, late);
  await showTable(19, week2, compare, ["choice1"]);
  await showTable(20, week2, compare, ["row1"]);
  await showTable(21, week2, rule, ["candidate"]);
  await showTable(22, week2, candidate("Pick the last setup week", "Add three cost components"));
  await showTable(23, week2, rule, ["formula"]);
  await showTable(24, week2, compare, ["choice1"]);
  await showTable(25, week2, rule, ["row0", "row1"]);
  await showTable(26, week2, rule, ["row2"]);
  await finish(26);
}
