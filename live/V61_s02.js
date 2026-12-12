// STEP 02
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

  const title = "Weeks 1–2 from one lot";
  const setup = ["Setup", "4 coins", "One setup", C.amber];
  const stock = ["Storage", "5 kits", "Wait on the shelf", C.pink, 5];
  const storage = ["Storage", "5 coins", "5 kit-weeks", C.pink];
  const empty = ["Total", "—", "", C.green];
  const covered = ["Orders", "2 + 5", "Weeks 1 and 2", C.cyan];
  const lot = ["Week 1 lot", "7 kits", "One batch", C.cyan, 7];
  const oneLot = [setup, storage, ["Total", "9 coins", "One lot", C.green]];
  const sum = "4 + 5 = 9 coins";

  await board(0, title, [lot, stock, empty], null, ["lane1"]);
  await board(1, title, [lot, stock, empty], null, ["lane2"]);
  await board(2, title, [lot, covered, empty], null, ["lane0", "lane1"]);
  await board(3, title, [setup, covered, empty], null, ["lane0"]);
  await board(4, title, [setup, stock, empty], null, ["lane1"]);
  await board(5, title, [setup, stock, empty], "5 kits × 1 week = 5 kit-weeks");
  await board(6, title, [setup, storage, empty], "5 kit-weeks × 1 coin = 5 coins");
  await board(7, title, oneLot, sum);
  await board(8, title, oneLot, sum, ["lane2"]);
  await board(9, title, oneLot, sum, ["result"]);

  const twoTitle = "Separate lots for weeks 1 and 2";
  const w1 = ["Week 1 lot", "2 kits", "For week 1", C.cyan, 2];
  const w2 = ["Week 2 lot", "5 kits", "For week 2", C.cyan, 5];
  await board(10, twoTitle, [
    ["Week 1", "Setup", "", C.amber], ["Week 2", "Setup", "", C.amber], empty
  ], null);
  await board(11, twoTitle, [w1, w2, ["On the shelf", "0 kits", "", C.pink]], null);
  await board(12, twoTitle, [
    ["Week 1 setup", "4 coins", "", C.amber], ["Week 2 setup", "4 coins", "", C.amber],
    ["Storage", "0 coins", "", C.pink]
  ], "4 + 4 = 8 coins");
  const comparison = [
    ["One setup", "9 coins", "", C.amber], ["Two setups", "8 coins", "", C.green],
    ["Savings", "1 coin", "", C.cyan]
  ];
  await board(13, "Compare the two plans", comparison, "8 < 9", ["lane1"], C.green);
  const reasons = [
    ["Five kits wait", "5 coins", "Storage", C.pink],
    ["New setup", "4 coins", "No wait", C.amber], comparison[2]
  ];
  await board(14, "Why two lots cost less", reasons, "5 > 4");
  await board(15, "Why two lots cost less", reasons, "5 > 4", ["lane1"]);
  await board(16, "Why two lots cost less", reasons, "5 > 4", ["lane0"]);

  await paint(17, [
    ...shell("exercise", "One lot for all three weeks"),
    ...prompt(0, centerY + (P ? 0.1 : -0.34), P ? width - 0.58 : 8.0,
      P ? 4.9 : 3.67, ["Make all 8 kits in week 1", "What do setup and storage cost?"])
  ]);
  await countdown(18);

  const allTitle = "One lot for all three weeks";
  const second = ["Week 2 storage", "5 coins", "5 kits × 1 week", C.pink];
  const third = ["Week 3 storage", "2 coins", "1 kit × 2 weeks", C.pink];
  const unknown2 = ["Week 2 storage", "—", "", C.pink];
  const unknown3 = ["Week 3 storage", "—", "", C.pink];
  const all = [setup, second, third];
  const total = "4 + 5 + 2 = 11 coins";
  await board(19, allTitle, [setup, unknown2, unknown3], null, ["lane0"]);
  await board(20, allTitle, [setup, second, unknown3], null, ["lane1"]);
  await board(21, allTitle, all, null, ["lane2"]);
  await board(22, allTitle, all, total);
  await board(23, allTitle, all, total, ["result"]);
  await board(24, "A setup in each week", [
    ["Week 1 setup", "4 coins", "", C.amber], ["Week 2 setup", "4 coins", "", C.amber],
    ["Week 3 setup", "4 coins", "", C.amber]
  ], "4 + 4 + 4 = 12 coins");
  await board(25, allTitle, all, "Lot cost = one setup + storage", ["lane0", "lane1", "lane2"]);
  await board(26, allTitle, all, "Lot cost = one setup + storage", ["result"]);
  await finish(26);
}
