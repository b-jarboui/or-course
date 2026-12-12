// STEP 02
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
  let marker = null;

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

  function mutedEdges(pairs) {
    return pairs.map(([a, b]) => edge(a, b, {
      color: C.grid,
      lane: 0.11,
      strokeWidth: 1.4,
      headSize: 0.15
    }));
  }

  async function leg(arrow, to, color = GOLD) {
    const target = traveller(POS[to], color);
    await play(fadeIn(arrow, 0.6), new M.Transform(marker, target, { runTime: 0.8 }));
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

  async function moveTraveller(to, seconds = 0.85) {
    if (!marker) {
      marker = traveller(POS[to]);
      await play(fadeIn(marker, 0.4));
      return;
    }

    await play(
      new M.Transform(
        marker,
        traveller(POS[to]),
        { runTime: seconds }
      )
    );
  }

  function part(i, fraction) {
    return S(i) + (E(i) - S(i)) * fraction;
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
  const ab = loop(0, 1, BLUE);
  const cd = loop(2, 3, TEAL);
  const options = mutedEdges([
    [0, 3], [3, 0], [1, 2], [2, 1], [0, 2], [2, 0], [1, 3], [3, 1]
  ]);
  const abCost = costTag('1 coin each', -X + (P ? 1.05 : 1.25), MID, BLUE);
  const cdCost = costTag('1 coin each', X - (P ? 1.05 : 1.25), MID, TEAL);
  const card = turnCard('Add the four trip costs.', 'Can the courier reach C?');

  await until(S(0));
  marker = traveller(POS[0]);
  await reveal(bg, ...options, ...sites, marker);
  await leg(ab[0], 1);
  await reveal(abCost);

  await until(S(1));
  await leg(ab[1], 0);
  await pulse([sites[2], sites[3]], TEAL);

  await until(S(2));
  const other = traveller(POS[2], TEAL);
  await reveal(other, cdCost);
  await play(fadeIn(cd[0], 0.55), new M.Transform(other, traveller(POS[3], TEAL), { runTime: 0.75 }));
  await until(part(2, 0.53));
  await play(fadeIn(cd[1], 0.55), new M.Transform(other, traveller(POS[2], TEAL), { runTime: 0.75 }));

  await until(S(3));
  await pulse([abCost, cdCost, sites[2]], GOLD);
  await until(Math.max(S(3), S(4) - 0.52));
  await reveal(...card.parts, ...card.dots);

  await until(S(4));
  await countdown(card, 4);

  await until(S(5));
  await remove(card.parts, 0.32);
  await setPanel('A → B → A', '1 + 1 = 2 coins', BLUE);
  await pulse(ab, BLUE);
  await until(part(5, 0.54));
  await setPanel('C → D → C', '1 + 1 = 2 coins', TEAL);
  await pulse(cd, TEAL);

  await until(S(6));
  await setPanel('FOUR DEPARTURES', '2 + 2 = 4 coins');
  await pulse(sites, GREEN);

  await until(S(7));
  await setPanel('CHEAPEST PLAN WITH THE ARRIVAL AND DEPARTURE RULES', '4 × 1 = 4 coins');
  await pulse([abCost, cdCost]);

  await until(S(8));
  await setPanel('EACH SITE PASSES', 'One arrow in  ·  One arrow out', GREEN);
  for (const target of sites) await pulse([target], GREEN);

  await until(S(9));
  await moveTraveller(1, 0.76);
  await moveTraveller(0, 0.76);
  await setPanel('FROM A', 'Back at A before reaching C', BLUE);

  await until(S(10));
  await setPanel('TWO SUBTOURS', 'A → B → A     C → D → C', TEAL);
  await pulse([...ab, ...cd], TEAL);

  await until(S(11));
  await setPanel('TWO SEPARATE LOOPS', '4 coins  ·  A needs a way out');
  await pulse(ab, BLUE);
  await finish(bg, ...options, ...sites, ...ab, ...cd, marker, other, abCost, cdCost);
}
