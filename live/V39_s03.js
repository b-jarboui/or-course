// STEP 03
export default async function (L) {
  const { M, S, E, until, play, T, pill, P, FW, C } = L;
  const BLUE = '#60A5FA';
  const TEAL = '#39D6BA';
  const GOLD = C.amber;
  const GREEN = C.green;
  const INK = C.ink;
  const MUTED = C.muted;

  const X = P ? 2.15 : 3.6;
  const TOP = P ? 3.65 : 1.35;
  const BOT = P ? -0.7 : -0.65;
  const MID = (TOP + BOT) / 2;
  const PANEL_Y = P ? -3.35 : -2.14;
  const PANEL_W = P ? 6.9 : 9.0;
  const R = P ? 0.45 : 0.37;
  const POS = [[-X, TOP, 0], [-X, BOT, 0], [X, BOT, 0], [X, TOP, 0]];
  let panelNow = null;

  function mapBoard() {
    const w = P ? 7.35 : 12.0;
    const h = TOP - BOT + (P ? 1.55 : 1.32);
    const bg = rect([0, MID, 0], w, h, C.grid, 0.43);
    const sites = ['A', 'B', 'C', 'D'].map((name, i) => site(i, name));
    return { bg, sites };
  }

  async function reveal(...objects) {
    await play(...objects.map(object => fadeIn(object, 0.52)));
  }

  async function pulse(objects, color = GOLD) {
    await play(new M.LaggedStart(
      objects.map(object => new M.Indicate(object, { color, scaleFactor: 1.04, runTime: 0.55 })),
      { lagRatio: 0.32, runTime: objects.length === 1 ? 0.62 : 1.1 }
    ));
  }

  function costTag(text, x, y, color = GOLD) {
    const tag = pill(text, color, P ? 19 : 17);
    tag.moveTo([x, y, 0]);
    return tag;
  }

  function loop(a, b, color) {
    return [edge(a, b, { color, lane: 0.15 }), edge(b, a, { color, lane: 0.15 })];
  }

  function pairOutline() {
    const outline = new M.RoundedRectangle({
      width: P ? 2.14 : 2.30,
      height: TOP - BOT + (P ? 1.22 : 1.04),
      cornerRadius: 0.68,
      color: BLUE,
      strokeWidth: 2.8
    });
    outline.setFill(BLUE, 0.06);
    outline.moveTo([-X - 0.15, MID, 0]);
    return outline;
  }

  async function finish(...objects) {
    await until(Math.max(S(11), E(11) - 0.60));
    await remove([...objects, panelNow], 0.55);
  }


  function txt(s, size, color, p, maxWidth = FW - 1.2) {
    const t = T(s, size, color, true);
    if (t.getWidth() > maxWidth) {
      t.scale(maxWidth / t.getWidth());
    }
    t.moveTo(p);
    return t;
  }

  function circle(p, radius, color, opacity, strokeWidth = 2) {
    const c = new M.Circle({
      radius,
      color,
      strokeWidth
    });
    c.setFill(color, opacity);
    c.moveTo(p);
    return c;
  }

  function rect(p, width, height, color, opacity = 0.95) {
    const r = new M.RoundedRectangle({
      width,
      height,
      cornerRadius: 0.18,
      color,
      strokeWidth: 1.6
    });
    r.setFill(C.card, opacity);
    r.moveTo(p);
    return r;
  }

  function fadeIn(m, runTime = 0.6) {
    return new M.FadeIn(m, { runTime });
  }

  function fadeOut(m, runTime = 0.45) {
    return new M.FadeOut(m, { runTime });
  }

  async function remove(items, runTime = 0.5) {
    const objects = items.filter(Boolean);
    if (objects.length) {
      await play(...objects.map(m => fadeOut(m, runTime)));
    }
  }

  async function clearPanel() {
    if (panelNow) {
      await play(fadeOut(panelNow, 0.25));
      panelNow = null;
    }
  }

  // A single, uncluttered calculation card.

  function calculation(label, value, color = GOLD) {
    const height = P ? 1.48 : 1.26;

    const bg = rect(
      [0, PANEL_Y, 0],
      PANEL_W,
      height,
      color
    );

    const head = txt(
      label,
      P ? 21 : 18,
      MUTED,
      [0, PANEL_Y + height * 0.28, 0],
      PANEL_W - 0.6
    );

    const amount = txt(
      value,
      P ? 37 : 32,
      color,
      [0, PANEL_Y - height * 0.16, 0],
      PANEL_W - 0.65
    );

    return new M.VGroup(bg, head, amount);
  }

  async function setPanel(label, value, color = GOLD) {
    await clearPanel();
    panelNow = calculation(label, value, color);
    await play(fadeIn(panelNow, 0.4));
  }

  function site(i, name) {
    const p = POS[i];
    const color = i < 2 ? BLUE : TEAL;
    const outward = i < 2 ? -1 : 1;

    const halo = circle(p, R + 0.13, color, 0.08, 1);
    const disk = circle(p, R, color, 0.23, 3);
    const core = circle(p, 0.065, color, 0.85, 1);

    const label = txt(
      name,
      P ? 32 : 30,
      color,
      [p[0] + outward * (R + 0.32), p[1], 0]
    );

    return new M.VGroup(halo, disk, core, label);
  }

  function edge(a, b, options = {}) {
    const {
      color = GOLD,
      lane = 0,
      strokeWidth = 4,
      headSize = 0.20
    } = options;

    const p = POS[a];
    const q = POS[b];

    const dx = q[0] - p[0];
    const dy = q[1] - p[1];
    const length = Math.hypot(dx, dy);

    const ux = dx / length;
    const uy = dy / length;
    const nx = -uy;
    const ny = ux;

    const trim = Math.sqrt(
      Math.max(0, (R + 0.09) ** 2 - lane ** 2)
    );

    const start = [
      p[0] + ux * trim + nx * lane,
      p[1] + uy * trim + ny * lane,
      0
    ];

    const end = [
      q[0] - ux * trim + nx * lane,
      q[1] - uy * trim + ny * lane,
      0
    ];

    const back = [
      end[0] - ux * headSize,
      end[1] - uy * headSize,
      0
    ];

    const wing = headSize * 0.62;

    const left = [
      back[0] + nx * wing,
      back[1] + ny * wing,
      0
    ];

    const right = [
      back[0] - nx * wing,
      back[1] - ny * wing,
      0
    ];

    const shaft = new M.Line({
      start,
      end,
      color,
      strokeWidth
    });

    const tip1 = new M.Line({
      start: left,
      end,
      color,
      strokeWidth
    });

    const tip2 = new M.Line({
      start: right,
      end,
      color,
      strokeWidth
    });

    return new M.VGroup(shaft, tip1, tip2);
  }

  // V1 YOUR TURN card, with the ring beside the prompt to leave the map visible.
  function turnCard(line1, line2) {
    const w = PANEL_W;
    const h = P ? 2.08 : 1.48;
    const cy = PANEL_Y;
    const cx = -0.48;
    const bg = new M.RoundedRectangle({
      width: w, height: h, cornerRadius: 0.22, color: GOLD, strokeWidth: 2.2
    });
    bg.setFill(C.card, 0.96);
    bg.moveTo([0, cy, 0]);
    const head = txt('YOUR TURN', P ? 25 : 21, GOLD, [cx, cy + h * 0.29, 0]);
    const a = txt(line1, P ? 33 : 30, INK, [cx, cy + h * 0.04, 0], w - 2.05);
    const b = txt(line2, P ? 33 : 30, INK, [cx, cy - h * 0.23, 0], w - 2.05);
    const r = 0.30;
    const rx = w / 2 - 0.65;
    const track = new M.Circle({ radius: r, color: C.grid, strokeWidth: 1.5 });
    track.moveTo([rx, cy, 0]);
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.055, color: GOLD, strokeWidth: 0 });
      d.setFill(GOLD, 1);
      d.moveTo([rx + r * Math.cos(ang), cy + r * Math.sin(ang), 0]);
      return d;
    });
    return { parts: [bg, head, a, b, track], dots };
  }

  async function countdown(card, i) {
    await until(S(i));
    const t = E(i) - S(i);
    await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), { lagRatio: 1, runTime: t }));
  }


  const { bg, sites } = mapBoard();
  const outline = pairOutline();
  const ab = loop(0, 1, BLUE);
  const cd = loop(2, 3, TEAL);
  const exits = [[0, 2], [0, 3], [1, 2], [1, 3]].map(([a, b]) =>
    edge(a, b, { color: GOLD, strokeWidth: 2.8 })
  );
  const labels = [
    costTag('0', -0.85, MID + (P ? 0.71 : 0.40), GOLD),
    costTag('0', 0, TOP + 0.29, GOLD),
    costTag('0', 0, BOT - 0.31, GOLD),
    costTag('0', 0.85, MID + (P ? 0.71 : 0.40), GOLD)
  ];
  const card = turnCard('Count the chosen arrows', 'that leave the blue boundary.');

  await until(S(0));
  await reveal(bg);
  await reveal(outline, ...sites, ...ab, ...cd);

  await until(S(1));
  await pulse([outline], BLUE);

  await until(S(2));
  await pulse([ab[0], sites[1]], BLUE);

  await until(S(3));
  for (const arrow of exits) await reveal(arrow);

  await until(S(4));
  await pulse(exits);
  await until(Math.max(S(4), S(5) - 0.52));
  await reveal(...card.parts, ...card.dots);

  await until(S(5));
  await countdown(card, 5);

  await until(S(6));
  await remove(card.parts, 0.32);
  await reveal(labels[0]);
  await reveal(labels[1]);

  await until(S(7));
  await reveal(labels[2]);
  await reveal(labels[3]);
  await setPanel('CHOSEN EXITS', '0 + 0 + 0 + 0 = 0');

  await until(S(8));
  await setPanel('THE FOUR-COIN PLAN FAILS THE CUT', '0 < 1 required exit', C.pink);

  await until(S(9));
  await remove(labels);
  await setPanel('CUT FOR THE GROUP A AND B', 'x_AC + x_AD + x_BC + x_BD ≥ 1', C.cyan);
  await pulse(exits, C.cyan);

  await until(S(10));
  await pulse([outline, ...exits], GOLD);

  await until(S(11));
  await pulse([panelNow], C.cyan);
  await finish(bg, outline, ...sites, ...ab, ...cd, ...exits);
}
