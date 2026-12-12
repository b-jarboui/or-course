// STEP 05
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Uses documented engine primitives. Runtime rendering has not been verified.
  // Responsive layout: preserve the title and caption bands.

  const BLUE = '#60A5FA';
  const TEAL = '#39D6BA';
  const GOLD = C.amber;
  const GREEN = C.green;
  const INK = C.ink;
  const MUTED = C.muted;

  const X = P ? 2.05 : 3.35;
  const TOP = P ? 2.55 : 1.35;
  const BOT = P ? -0.15 : -0.85;
  const MID = (TOP + BOT) / 2;
  const PANEL_Y = P ? -3.35 : -2.40;
  const PANEL_W = P ? 6.8 : 8.5;
  const R = P ? 0.42 : 0.39;

  const POS = [
    [-X, TOP, 0],
    [-X, BOT, 0],
    [ X, BOT, 0],
    [ X, TOP, 0]
  ];

  const ROUTE = [[0, 1], [1, 2], [2, 3], [3, 0]];

  let panelNow = null;
  let marker = null;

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
    const height = P ? 1.48 : 1.16;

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
      [0, PANEL_Y + height * 0.26, 0],
      PANEL_W - 0.6
    );

    const amount = txt(
      value,
      P ? 37 : 32,
      color,
      [0, PANEL_Y - height * 0.13, 0],
      PANEL_W - 0.65
    );

    return new M.VGroup(bg, head, amount);
  }

  async function setPanel(label, value, color = GOLD) {
    await clearPanel();
    panelNow = calculation(label, value, color);
    await play(fadeIn(panelNow, 0.4));
  }

  // Two matching quantities form the optimality certificate.

  function proofPanel(amount, unit) {
    const w = P ? 2.85 : 3.45;
    const h = P ? 1.62 : 1.25;
    const dx = P ? 1.72 : 2.05;

    function tile(x, label, color) {
      const bg = rect([x, PANEL_Y, 0], w, h, color);

      const title = txt(
        label,
        P ? 18 : 19,
        MUTED,
        [x, PANEL_Y + h * 0.26, 0],
        w - 0.3
      );

      const value = txt(
        `${amount} ${unit}`,
        P ? 29 : 32,
        color,
        [x, PANEL_Y - h * 0.13, 0],
        w - 0.35
      );

      return new M.VGroup(bg, title, value);
    }

    const routeCost = tile(-dx, 'CIRCUIT COST', GOLD);
    const lowerBound = tile(dx, 'LOWER BOUND', GREEN);

    const equal = txt(
      '=',
      P ? 35 : 39,
      GREEN,
      [0, PANEL_Y, 0]
    );

    const result = txt(
      'PROVEN OPTIMAL',
      P ? 24 : 20,
      GREEN,
      [0, PANEL_Y - h / 2 - (P ? 0.52 : 0.25), 0]
    );

    return new M.VGroup(routeCost, equal, lowerBound, result);
  }

  async function showProof(amount, unit) {
    await clearPanel();
    panelNow = proofPanel(amount, unit);

    await play(
      fadeIn(panelNow, 0.85)
    );

    await play(
      new M.Indicate(panelNow, {
        color: GREEN,
        runTime: 1.0
      })
    );
  }

  // The same geometry is reused for the courier and library problems.
  // Site letters remain outside the markers so the travelling dot
  // never covers a letter.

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

  function floorRegion(x, name, color) {
    const width = P ? 2.55 : 2.75;
    const height = TOP - BOT + 1.26;

    const region = new M.RoundedRectangle({
      width,
      height,
      cornerRadius: 0.30,
      color,
      strokeWidth: 1.4
    });

    region.setFill(color, 0.045);
    region.moveTo([x, MID, 0]);

    const label = txt(
      name,
      P ? 22 : 21,
      color,
      [x, TOP + 0.90, 0],
      width
    );

    return new M.VGroup(region, label);
  }

  function buildMap(names, library = false) {
    const sites = names.map((name, i) => site(i, name));

    const regions = library
      ? [
          floorRegion(-X, 'P–Q FLOOR', BLUE),
          floorRegion( X, 'R–S FLOOR', TEAL)
        ]
      : [];

    return {
      sites,
      group: new M.VGroup(...regions, ...sites)
    };
  }

  // Construct arrows from documented Line primitives.
  // Positive lane offsets separate opposite directions.
  // Arrowheads terminate outside the site disks.

  function edge(a, b, options = {}) {
    const {
      color = GOLD,
      cost = null,
      lane = 0,
      labelSide = 1,
      labelDistance = P ? 0.53 : 0.49,
      strokeWidth = 4,
      headSize = 0.20,
      muted = false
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

    const parts = [shaft, tip1, tip2];

    if (cost !== null) {
      const offset = lane + labelSide * labelDistance;

      const position = [
        (p[0] + q[0]) / 2 + nx * offset,
        (p[1] + q[1]) / 2 + ny * offset,
        0
      ];

      const tag = pill(
        String(cost),
        color,
        P ? 23 : 21
      );

      tag.moveTo(position);
      parts.push(tag);
    }

    return new M.VGroup(...parts);
  }

  function traveller(p) {
    const outer = circle(p, 0.27, GOLD, 0.18, 1);
    const middle = circle(p, 0.17, GOLD, 0.95, 2);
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

  async function travel(a, b, cost, arrows, map, seconds = 0.9) {
    const crossing = (a < 2) !== (b < 2);
    const color = crossing ? GOLD : (a < 2 ? BLUE : TEAL);

    const arrow = edge(a, b, {
      color,
      cost,
      strokeWidth: crossing ? 5 : 4.5
    });

    arrows.push(arrow);

    await play(
      fadeIn(arrow, seconds * 0.8),
      new M.Transform(
        marker,
        traveller(POS[b]),
        { runTime: seconds }
      )
    );

    await play(
      new M.Indicate(map.sites[b], {
        color: GOLD,
        runTime: 0.45
      })
    );
  }

  // Positions within a sentence are relative to its real duration.

  function part(i, fraction) {
    return S(i) + (E(i) - S(i)) * fraction;
  }

  // ============================================================
  // COURIER: A → B → C → D → A
  // ============================================================

  const courier = buildMap(['A', 'B', 'C', 'D']);
  const courierArrows = [];

  // 0 — A to B costs 1; B to C costs 4; total 5.

  await until(S(0));

  marker = traveller(POS[0]);

  await play(
    fadeIn(courier.group, 0.85),
    fadeIn(marker, 0.85)
  );

  await travel(0, 1, 1, courierArrows, courier);

  await setPanel(
    'TOTAL SO FAR',
    '1 coin',
    GOLD
  );

  await until(part(0, 0.53));

  await travel(1, 2, 4, courierArrows, courier);

  await setPanel(
    'TOTAL SO FAR',
    '1 + 4 = 5 coins',
    GOLD
  );

  // 1 — Complete the circuit; total 10.

  await until(S(1));

  await travel(2, 3, 1, courierArrows, courier);

  await setPanel(
    'TOTAL SO FAR',
    '5 + 1 = 6 coins',
    GOLD
  );

  await until(part(1, 0.52));

  await travel(3, 0, 4, courierArrows, courier);

  await setPanel(
    'COMPLETE CIRCUIT',
    '6 + 4 = 10 coins',
    GOLD
  );

  // 2 — Trace the complete circuit again without adding costs.

  await until(S(2));

  const traceDuration = Math.min(
    1.05,
    Math.max(0.45, (E(2) - S(2) - 0.8) / 4)
  );

  for (const [a, b] of ROUTE) {
    await moveTraveller(b, traceDuration);
  }

  await setPanel(
    'ONE COMPLETE CIRCUIT',
    'A → B → C → D → A',
    GREEN
  );

  // 3 — Feasible circuit matches the lower bound.

  await until(S(3));

  await showProof(10, 'coins');

  // ============================================================
  // LIBRARY: P–Q AND R–S
  // ============================================================

  const library = buildMap(['P', 'Q', 'R', 'S'], true);

  // 4 — Dissolve from courier map to the library floors.

  await until(S(4));

  await remove([
    courier.group,
    ...courierArrows,
    marker,
    panelNow
  ], 0.7);

  marker = null;
  panelNow = null;

  await play(fadeIn(library.group, 0.85));

  // 5 — Show travel times in either direction.
  // Representative opposite-direction arrows establish the prices;
  // the shared cost rule applies to every pair of rooms.

  const previewLocal = [
    edge(0, 1, {
      color: BLUE,
      lane: 0.16,
      strokeWidth: 2.7
    }),
    edge(1, 0, {
      color: BLUE,
      lane: 0.16,
      strokeWidth: 2.7
    }),
    edge(2, 3, {
      color: TEAL,
      lane: 0.16,
      strokeWidth: 2.7
    }),
    edge(3, 2, {
      color: TEAL,
      lane: 0.16,
      strokeWidth: 2.7
    })
  ];

  const previewCross = [
    edge(1, 2, {
      color: GOLD,
      lane: 0.15,
      strokeWidth: 2.7
    }),
    edge(2, 1, {
      color: GOLD,
      lane: 0.15,
      strokeWidth: 2.7
    }),
    edge(3, 0, {
      color: GOLD,
      lane: 0.15,
      strokeWidth: 2.7
    }),
    edge(0, 3, {
      color: GOLD,
      lane: 0.15,
      strokeWidth: 2.7
    })
  ];

  await until(S(5));

  await play(
    new M.LaggedStart(
      previewLocal.map(a => fadeIn(a, 0.5)),
      { lagRatio: 0.15, runTime: 1.0 }
    )
  );

  await setPanel(
    'SAME FLOOR · EITHER DIRECTION',
    '2 minutes',
    TEAL
  );

  await until(part(5, 0.38));

  await play(
    new M.LaggedStart(
      previewCross.map(a => fadeIn(a, 0.5)),
      { lagRatio: 0.12, runTime: 1.0 }
    )
  );

  await setPanel(
    'BETWEEN FLOORS · EITHER DIRECTION',
    '5 minutes',
    GOLD
  );

  await until(part(5, 0.78));

  await setPanel(
    'FIND THE FASTEST COMPLETE CIRCUIT',
    'P → all rooms → P',
    GREEN
  );

  // 6 — Binary choices, arrivals, departures and no self-trips.

  await until(S(6));

  await setPanel(
    'ARROW CHOICES',
    '1 = choose     0 = leave out',
    BLUE
  );

  await until(part(6, 0.34));

  await setPanel(
    'EVERY ROOM',
    '1 in  ·  1 out',
    GREEN
  );

  await play(
    new M.LaggedStart(
      library.sites.map(s =>
        new M.Indicate(s, {
          color: GREEN,
          runTime: 0.5
        })
      ),
      { lagRatio: 0.23, runTime: 1.5 }
    )
  );

  await until(part(6, 0.73));

  await setPanel(
    'NO SELF-TRIPS',
    'P → P   ×',
    MUTED
  );

  // 7 — The two separate loops cost eight minutes.

  const loops = [
    edge(0, 1, {
      color: BLUE,
      lane: 0.19,
      cost: 2,
      labelDistance: 0.43
    }),
    edge(1, 0, {
      color: BLUE,
      lane: 0.19,
      cost: 2,
      labelDistance: 0.43
    }),
    edge(2, 3, {
      color: TEAL,
      lane: 0.19,
      cost: 2,
      labelDistance: 0.43
    }),
    edge(3, 2, {
      color: TEAL,
      lane: 0.19,
      cost: 2,
      labelDistance: 0.43
    })
  ];

  await until(S(7));

  await clearPanel();
  await remove([...previewLocal, ...previewCross], 0.45);

  marker = traveller(POS[0]);

  await play(
    fadeIn(loops[0]),
    fadeIn(loops[1]),
    fadeIn(marker)
  );

  await moveTraveller(1, 0.6);
  await moveTraveller(0, 0.6);

  await setPanel(
    'P → Q → P',
    '2 + 2 = 4 minutes',
    BLUE
  );

  await until(part(7, 0.38));

  const secondMarker = traveller(POS[2]);

  await play(
    fadeIn(loops[2]),
    fadeIn(loops[3]),
    fadeIn(secondMarker)
  );

  await play(
    new M.Transform(
      secondMarker,
      traveller(POS[3]),
      { runTime: 0.6 }
    )
  );

  await play(
    new M.Transform(
      secondMarker,
      traveller(POS[2]),
      { runTime: 0.6 }
    )
  );

  await setPanel(
    'R → S → R',
    '2 + 2 = 4 minutes',
    TEAL
  );

  await until(part(7, 0.72));

  await setPanel(
    'TWO SEPARATE LOOPS',
    '4 + 4 = 8 minutes',
    GOLD
  );

  // 8 — Circle the first subtour and introduce its cut.

  const cut = circle(
    [-X, MID, 0],
    P ? 1.77 : 1.60,
    BLUE,
    0.025,
    3.5
  );

  const exitArrow = edge(1, 2, {
    color: GOLD,
    strokeWidth: 5
  });

  const returnArrow = edge(3, 0, {
    color: GOLD,
    strokeWidth: 5
  });

  await until(S(8));

  await play(
    new M.Create(cut, { runTime: 0.85 })
  );

  await setPanel(
    'CHOSEN EXITS FROM P–Q',
    '0 exits',
    GOLD
  );

  await until(part(8, 0.36));

  await setPanel(
    'ADD THE CUT',
    'At least 1 exit',
    BLUE
  );

  await play(
    fadeIn(exitArrow, 0.8)
  );

  await until(part(8, 0.73));

  await play(
    fadeIn(returnArrow, 0.8)
  );

  await setPanel(
    'A COMPLETE CIRCUIT MUST RETURN',
    'Exit + return',
    GOLD
  );

  // 9 — Establish the lower bound before finding a circuit.

  const requiredExit = edge(1, 2, {
    color: GOLD,
    cost: 5,
    strokeWidth: 5
  });

  const requiredReturn = edge(3, 0, {
    color: GOLD,
    cost: 5,
    strokeWidth: 5
  });

  await until(S(9));

  await remove([
    ...loops,
    marker,
    secondMarker,
    exitArrow,
    returnArrow
  ], 0.45);

  marker = null;

  await play(
    fadeIn(requiredExit, 0.65),
    fadeIn(requiredReturn, 0.65)
  );

  await setPanel(
    'TWO REQUIRED CROSSINGS',
    '5 + 5 = 10 minutes',
    GOLD
  );

  // Two additional trips, each costing at least two minutes.
  // Their locations are not required for the lower-bound argument.

  await until(part(9, 0.39));

  await setPanel(
    'TWO REMAINING TRIPS · AT LEAST',
    '2 + 2 = 4 minutes',
    TEAL
  );

  await until(part(9, 0.70));

  await setPanel(
    'LOWER BOUND',
    '10 + 4 = 14 minutes',
    GREEN
  );

  await play(
    new M.Indicate(panelNow, {
      color: GREEN,
      runTime: 0.75
    })
  );

  // 10 — Construct the complete library circuit.
  // Running totals: 2, 7, 9, 14 minutes.

  const libraryRoute = [];

  await until(S(10));

  await remove([
    requiredExit,
    requiredReturn,
    cut
  ], 0.4);

  marker = traveller(POS[0]);

  await play(fadeIn(marker, 0.4));

  await travel(
    0, 1, 2,
    libraryRoute,
    library,
    0.65
  );

  await setPanel(
    'TOTAL SO FAR',
    '2 minutes',
    BLUE
  );

  await until(part(10, 0.23));

  await travel(
    1, 2, 5,
    libraryRoute,
    library,
    0.65
  );

  await setPanel(
    'TOTAL SO FAR',
    '2 + 5 = 7 minutes',
    GOLD
  );

  await until(part(10, 0.43));

  await travel(
    2, 3, 2,
    libraryRoute,
    library,
    0.65
  );

  await setPanel(
    'TOTAL SO FAR',
    '7 + 2 = 9 minutes',
    TEAL
  );

  await until(part(10, 0.63));

  await travel(
    3, 0, 5,
    libraryRoute,
    library,
    0.65
  );

  await setPanel(
    'COMPLETE CIRCUIT',
    '9 + 5 = 14 minutes',
    GOLD
  );

  await until(part(10, 0.84));

  await showProof(14, 'minutes');

  // 11 — Reinforce the method while preserving the final proof.

  await until(S(11));

  await play(
    new M.LaggedStart(
      libraryRoute.map(a =>
        new M.Indicate(a, {
          color: GOLD,
          runTime: 0.65
        })
      ),
      { lagRatio: 0.35, runTime: 2.0 }
    )
  );

  await until(part(11, 0.38));

  await play(
    new M.Indicate(panelNow, {
      color: GREEN,
      runTime: 1.2
    })
  );

  await until(part(11, 0.65));

  // One last calm trace: every room is visited, and the cart
  // returns to P. The optimality certificate remains visible.

  const finalTraceDuration = Math.min(
    0.7,
    Math.max(0.35, (E(11) - part(11, 0.65) - 1) / 4)
  );

  for (const [a, b] of ROUTE) {
    await moveTraveller(b, finalTraceDuration);
  }

  // Leave the stage completely empty for the next scene.

  await until(Math.max(S(11), E(11) - 0.85));

  await remove([
    library.group,
    ...libraryRoute,
    marker,
    panelNow
  ], 0.75);

  marker = null;
  panelNow = null;
}
