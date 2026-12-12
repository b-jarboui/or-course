// STEP 01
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

  function crossingEdges(pairs) {
    return pairs.map(([a, b]) => edge(a, b, {
      color: '#9A7840',
      lane: 0.11,
      strokeWidth: 2.1,
      headSize: 0.15
    }));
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

  function traveller(p, color = GOLD) {
    const outer = circle(p, 0.27, color, 0.18, 1);
    const middle = circle(p, 0.17, color, 0.95, 2);
    const center = circle(p, 0.075, '#FFFFFF', 1, 1);

    return new M.VGroup(outer, middle, center);
  }

  function part(i, fraction) {
    return S(i) + (E(i) - S(i)) * fraction;
  }


  const { bg, sites } = mapBoard();
  const mapName = costTag('COURIER MAP', 0, MID, BLUE);
  const firstPair = loop(0, 1, BLUE);
  const secondPair = loop(2, 3, TEAL);
  const crossings = crossingEdges([
    [0, 3], [3, 0], [1, 2], [2, 1], [0, 2], [2, 0], [1, 3], [3, 1]
  ]);
  const abCost = costTag('1 coin', -X + 0.92, MID, BLUE);
  const cdCost = costTag('1 coin', X - 0.92, MID, TEAL);
  const crossCost = costTag('4 coins', 0, MID + (P ? 0.66 : 0.50));
  const start = traveller(POS[0]);
  const limits = ['B', 'C', 'D'].map((name, i) =>
    costTag(name + ' once', (i - 1) * (P ? 1.90 : 2.25), PANEL_Y, [BLUE, TEAL, TEAL][i])
  );

  await until(S(0));
  await reveal(bg, mapName);

  await until(S(1));
  await pulse([mapName], BLUE);

  await until(S(2));
  await reveal(sites[0], sites[1]);
  await reveal(sites[2], sites[3]);

  await until(S(3));
  await reveal(start);
  for (const limit of limits) await reveal(limit);
  await remove(limits);
  await setPanel('START AND FINISH AT A', 'Visit B, C and D once each', BLUE);

  await until(S(4));
  await remove([mapName], 0.30);
  await reveal(...firstPair, abCost);

  await until(S(5));
  await reveal(...secondPair, cdCost);
  await until(part(5, 0.34));
  await reveal(...crossings, crossCost);
  await setPanel('TRAVEL BETWEEN THE TWO PAIRS', '4 coins in either direction');

  await until(S(6));
  await setPanel('LOWEST TOTAL COST', 'Visit every site and return to A', GREEN);
  await pulse([sites[0]], BLUE);

  await until(S(7));
  await setPanel('ONE DECISION PER ARROW', '1 = choose     0 = leave out', C.cyan);
  await pulse(firstPair, C.cyan);

  await until(S(8));
  const blocked = costTag('A → A  ×', -X + 1.25, TOP + (P ? 0.43 : 0.40), C.pink);
  await reveal(blocked);
  await setPanel('NO SELF-TRIPS', 'A → A is forbidden', C.pink);
  await remove([blocked], 0.38);

  await until(S(9));
  await setPanel('AT EACH SITE', 'One arrow in  ·  One arrow out', GREEN);
  await pulse([firstPair[0]], BLUE);
  await pulse([firstPair[1]], BLUE);

  await until(S(10));
  await pulse(sites, GREEN);
  await setPanel('PRICE THE PLAN', 'Add the costs of the chosen arrows');

  await until(S(11));
  await pulse([panelNow, sites[0]], GREEN);
  await finish(bg, ...sites, start, ...firstPair, ...secondPair, ...crossings, abCost, cdCost, crossCost);
}
