// STEP 04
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

  const title = "Fill week three";
  const record = [[4, 1], [8, 2], [null, null]];
  const complete = [record[0], record[1], [9, 2]];
  const early = "Last setup in week 1";
  const middle = "Last setup in week 2";
  const late = "Last setup in week 3";
  const first = candidate(early, "0 + 4 + 5 + 2 = 11", "One big lot for all three weeks");
  const second = candidate(middle, "4 + 4 + 1 = 9", "Earlier best + setup + storage");
  const third = candidate(late, "8 + 4 = 12", "Earlier best + setup · no storage");
  const options = [[1, 11], [2, 9], [3, 12]];
  const comparison = choices("Total cost by last setup week", options);
  const winning = choices("Total cost by last setup week", options, 2);
  const showTable = (i, best, detail, focus) => table(i, title, best, detail, focus);

  await showTable(0, record, candidate("Serve weeks 1–3", "What is the least cost?"), ["row2"]);
  await showTable(1, record, candidate("Choose the last setup", "Week 1   ·   Week 2   ·   Week 3"));
  await showTable(2, record, candidate("Three candidates", "Calculate one at a time"));
  await showTable(3, record, candidate(early, "0 before week 1"));
  await showTable(4, record, candidate(early, "0 + 4", "4 coins to set up for all 8 kits"));
  await showTable(5, record, candidate(early, "0 + 4 + 5", "5 kits × 1 week"));
  await showTable(6, record, candidate(early, "0 + 4 + 5 + 2", "1 kit × 2 weeks"));
  await showTable(7, record, first);
  await showTable(8, record, first, ["formula"]);
  await showTable(9, record, candidate(middle, "4 before week 2"), ["row0"]);
  await showTable(10, record, candidate(middle, "5 + 1 = 6 kits", "One lot for weeks 2 and 3"));
  await showTable(11, record, candidate(middle, "4 setup + 1 storage", "1 kit waits 1 week"));
  await showTable(12, record, second);
  await showTable(13, record, { question: ["Last setup in week 3", "Earlier best + one setup = ?"] });
  await countdown(14);
  await showTable(15, record, candidate(late, "8 before week 3"), ["row1"]);
  await showTable(16, record, candidate(late, "0 storage", "The only kit is sold in week 3"));
  await showTable(17, record, third);
  await showTable(18, record, comparison, ["choice0", "choice1", "choice2"]);
  await showTable(19, record, winning, ["choice1"]);
  await showTable(20, complete, winning, ["row2"]);
  await showTable(21, complete, winning, ["choice1"]);
  await showTable(22, complete, winning, ["row0", "row1"]);
  await showTable(23, complete, candidate("Reuse the earlier best costs",
    "Only price the last lot", "The earlier costs are already in the table"), ["row0", "row1"]);
  await showTable(24, complete, winning, ["choice1"]);
  await showTable(25, complete, winning, ["row2"]);
  await finish(25);
}
