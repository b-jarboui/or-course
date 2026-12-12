// STEP 03
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

  // Price the Unused Stock
  // All artwork uses the documented engine primitives.
  // Layout adapts to landscape and portrait.

  const X = C.cyan;
  const Y = C.pink || '#F472B6';
  const MIX = C.violet || '#A78BFA';
  const GOLD = C.amber || '#FBBF24';
  const GREEN = C.green || '#6EE7B7';
  const RED = '#FB7185';
  const BLUE = '#60A5FA';

  const RACK_X = P ? 0 : -3.35;
  const PANEL_X = P ? 0 : 3.35;
  const PANEL_Y = P ? -3.65 : 0;
  const PANEL_W = P ? 6.65 : 5.75;
  const PANEL_H = P ? 2.30 : 2.70;

  const ROW_Y = P
    ? [3.55, 1.55, -0.45]
    : [1.65, 0, -1.65];

  const pt = (x, y) => [x, y, 0];

  function text(s, size, color, x, y, maxW = 6, bold = false) {
    const t = T(s, size, color, bold);
    if (t.getWidth() > maxW) {
      t.scale(maxW / t.getWidth());
    }
    t.moveTo(pt(x, y));
    return t;
  }

  function rect(x, y, w, h, color, fill, opacity = 1, radius = 0.14, stroke = 2) {
    const r = new M.RoundedRectangle({
      width: w,
      height: h,
      cornerRadius: radius,
      color,
      strokeWidth: stroke
    });
    r.setFill(fill, opacity);
    r.moveTo(pt(x, y));
    return r;
  }

  function line(x1, y1, x2, y2, color, strokeWidth = 2) {
    return new M.Line({
      start: pt(x1, y1),
      end: pt(x2, y2),
      color,
      strokeWidth
    });
  }

  function dot(x, y, r, color, opacity = 1) {
    const d = new M.Dot({
      point: pt(x, y),
      radius: r,
      color
    });
    d.setFill(color, opacity);
    return d;
  }

  // -----------------------------------------------------------
  // BAKERY RESOURCE RACKS
  //
  // Each outlined compartment represents one available unit.
  // Coloured inserts represent resources used by the best plan.
  // -----------------------------------------------------------

  function stockUnit(x, y, color, mixer = false) {
    const body = rect(
      x, y, 0.65, 0.43,
      color, color, 0.58, 0.11, 1.5
    );

    if (mixer) {
      const hub = new M.Circle({
        radius: 0.12,
        color: C.ink,
        strokeWidth: 2
      });
      hub.setFill(C.ink, 0.12);
      hub.moveTo(pt(x, y));

      const blade1 = line(
        x - 0.16, y + 0.09,
        x + 0.16, y - 0.09,
        C.ink, 2
      );

      const blade2 = line(
        x - 0.16, y - 0.09,
        x + 0.16, y + 0.09,
        C.ink, 2
      );

      return new M.VGroup(body, blade1, blade2, hub);
    }

    const highlight = rect(
      x, y + 0.135, 0.50, 0.055,
      color, C.ink, 0.20, 0.025, 0
    );

    const seam1 = line(
      x - 0.10, y - 0.09,
      x - 0.04, y + 0.06,
      C.ink, 1.5
    );

    const seam2 = line(
      x + 0.05, y - 0.09,
      x + 0.11, y + 0.06,
      C.ink, 1.5
    );

    return new M.VGroup(body, highlight, seam1, seam2);
  }

  function rack(name, capacity, used, row, color, mixer = false) {
    const y = ROW_Y[row];
    const pitch = P ? 1.03 : 0.91;
    const slotW = P ? 0.88 : 0.79;
    const rackW = capacity * pitch + 0.35;

    const heading = text(
      name, 23, color,
      RACK_X, y + 0.58, 5.6, true
    );

    const backing = rect(
      RACK_X, y - 0.10,
      rackW, 0.82,
      color, C.card, 0.92, 0.14, 1.5
    );

    const shells = [];
    const inserts = [];
    const empty = [];
    const centers = [];

    for (let j = 0; j < capacity; j++) {
      const x = RACK_X + (j - (capacity - 1) / 2) * pitch;
      const cy = y - 0.10;

      centers.push(pt(x, cy));

      const shell = rect(
        x, cy, slotW, 0.64,
        j < used ? color : C.muted,
        C.card, 0.75, 0.10, 1.5
      );

      shells.push(shell);

      if (j < used) {
        inserts.push(stockUnit(x, cy, color, mixer));
      } else {
        empty.push({ shell, x, y: cy });
      }
    }

    const group = new M.VGroup(
      backing, heading, ...shells, ...inserts
    );

    return {
      group,
      heading,
      shells,
      inserts,
      empty,
      centers,
      capacity,
      used,
      color
    };
  }

  const standard = rack('Standard stock', 4, 4, 0, X);
  const rich = rack('Rich stock', 3, 1, 1, Y);
  const mixer = rack('Mixer slots', 5, 5, 2, MIX, true);

  // Separate overlays prevent reparenting visible rack components.

  const emptyHighlights = rich.empty.map(({ x, y }) =>
    new M.VGroup(
      rect(x, y, 0.91, 0.76, BLUE, BLUE, 0.09, 0.13, 1.5),
      rect(x, y, 0.76, 0.61, BLUE, BLUE, 0.08, 0.09, 2.5)
    )
  );

  function emptyPriceTag(x, y, value, color) {
    const bg = rect(
      x, y, 0.66, 0.48,
      color, C.card, 1, 0.10, 2
    );

    const n = text(
      String(value), 23, color,
      x - 0.08, y, 0.28, true
    );

    const coin = new M.Circle({
      radius: 0.075,
      color,
      strokeWidth: 1.5
    });

    coin.setFill(color, 0.30);
    coin.moveTo(pt(x + 0.15, y));

    return new M.VGroup(bg, n, coin);
  }

  const oneTags = rich.empty.map(({ x, y }) =>
    emptyPriceTag(x, y, 1, GOLD)
  );

  const zeroTags = rich.empty.map(({ x, y }) =>
    emptyPriceTag(x, y, 0, GREEN)
  );

  const rackFocus = r => r.centers.map(([x, y]) =>
    rect(
      x, y, P ? 0.91 : 0.82, 0.69,
      r.color, r.color, 0.07, 0.10, 2.5
    )
  );

  const standardFocus = rackFocus(standard);
  const mixerFocus = rackFocus(mixer);

  // -----------------------------------------------------------
  // ONE CALCULATION PANEL
  //
  // The three racks remain fixed. Only this panel changes.
  // Old panel contents disappear before the next contents enter.
  // -----------------------------------------------------------

  let panelNow = null;

  function panel(title, equation, note = '', color = X, eqColor = color) {
    const x = PANEL_X;
    const y = PANEL_Y;

    const bg = rect(
      x, y, PANEL_W, PANEL_H,
      color, C.card, 0.96, 0.20, 1.8
    );

    const accent = rect(
      x, y + PANEL_H / 2 - 0.08,
      PANEL_W - 0.48, 0.045,
      color, color, 0.88, 0.02, 0
    );

    const heading = text(
      title, 20, color,
      x, y + PANEL_H * 0.30,
      PANEL_W - 0.60, true
    );

    const formula = text(
      equation, 39, eqColor,
      x, y + (note ? 0.03 : -0.13),
      PANEL_W - 0.65, true
    );

    const children = [bg, accent, heading, formula];

    if (note) {
      children.push(text(
        note, 18, C.ink,
        x, y - PANEL_H * 0.29,
        PANEL_W - 0.68
      ));
    }

    return new M.VGroup(...children);
  }

  function rulePanel(title, lines, color = GREEN) {
    const x = PANEL_X;
    const y = PANEL_Y;

    const bg = rect(
      x, y, PANEL_W, PANEL_H,
      color, C.card, 0.97, 0.20, 2
    );

    const heading = text(
      title, 19, color,
      x, y + PANEL_H * 0.32,
      PANEL_W - 0.55, true
    );

    const children = [bg, heading];
    const spacing = P ? 0.48 : 0.54;
    const midY = y - 0.17;

    lines.forEach((item, j) => {
      const [s, c, size] = Array.isArray(item)
        ? item
        : [item, C.ink, 26];

      children.push(text(
        s, size || 26, c,
        x, midY + ((lines.length - 1) / 2 - j) * spacing,
        PANEL_W - 0.62, true
      ));
    });

    return new M.VGroup(...children);
  }

  async function changePanel(next, exit = [], enter = []) {
    const leaving = [...exit];

    if (panelNow) {
      leaving.push(new M.FadeOut(panelNow, { runTime: 0.24 }));
    }

    if (leaving.length) {
      await play(...leaving);
    }

    panelNow = next;

    const entering = [...enter];

    if (next) {
      entering.push(new M.FadeIn(next, { runTime: 0.40 }));
    }

    if (entering.length) {
      await play(...entering);
    }
  }

  // -----------------------------------------------------------
  // Best production plan: four standard trays, one rich.
  // -----------------------------------------------------------

  await until(S(0));

  panelNow = rulePanel('BEST PRODUCTION PLAN', [
    ['4 standard trays', X, 34],
    ['1 rich tray', Y, 34]
  ], GOLD);

  await play(
    new M.LaggedStart([
      new M.FadeIn(standard.group),
      new M.FadeIn(rich.group),
      new M.FadeIn(mixer.group)
    ], {
      lagRatio: 0.17,
      runTime: 1.05
    }),
    new M.FadeIn(panelNow, { runTime: 0.75 })
  );

  // Look at the resources left unused.

  await until(S(2));

  await changePanel(
    panel(
      'RESOURCES LEFT OVER',
      'Unused stock',
      'Look at the empty spaces.',
      BLUE
    ),
    [],
    emptyHighlights.map(h =>
      new M.FadeIn(h, { runTime: 0.55 })
    )
  );

  // Three rich-stock spaces; only one is used.

  await until(S(3));

  await changePanel(rulePanel('RICH STOCK', [
    ['3 available', Y, 35],
    ['1 used', Y, 35]
  ], Y));

  // Three minus one equals two unused spaces.

  await until(S(4));

  await changePanel(panel(
    'UNUSED RICH STOCK',
    '3 − 1 = 2',
    'Two unused spaces',
    BLUE,
    BLUE
  ));

  // Introduce slack.

  await until(S(5));

  await changePanel(panel(
    'A NEW WORD',
    'Slack',
    'The amount left unused',
    BLUE
  ));

  // Rich stock has two units of slack.

  await until(S(6));

  await changePanel(panel(
    'RICH-STOCK SLACK',
    '3 − 1 = 2',
    '2 units of slack',
    Y,
    BLUE
  ));

  // Standard stock has zero slack.

  await until(S(7));

  await changePanel(
    panel(
      'STANDARD-STOCK SLACK',
      '4 − 4 = 0',
      'All standard stock is used.',
      X,
      GREEN
    ),
    [],
    standardFocus.map(h =>
      new M.FadeIn(h, { runTime: 0.35 })
    )
  );

  // Mixer has zero slack.

  await until(S(8));

  await changePanel(
    panel(
      'MIXER SLACK',
      '5 − 5 = 0',
      'Every mixer slot is used.',
      MIX,
      GREEN
    ),
    standardFocus.map(h =>
      new M.FadeOut(h, { runTime: 0.25 })
    ),
    mixerFocus.map(h =>
      new M.FadeIn(h, { runTime: 0.35 })
    )
  );

  // Hypothetical price on the unused rich stock.

  await until(S(11));

  await changePanel(
    panel(
      'SUPPOSE WE CHARGE',
      '1 coin',
      'For each unused rich-stock unit',
      GOLD
    ),
    mixerFocus.map(h =>
      new M.FadeOut(h, { runTime: 0.25 })
    ),
    [new M.LaggedStart(
      oneTags.map(t => new M.FadeIn(t)),
      { lagRatio: 0.20, runTime: 0.65 }
    )]
  );

  // Two unused units times one coin.

  await until(S(12));

  await changePanel(panel(
    'CHARGE FOR UNUSED STOCK',
    '2 × 1 = 2',
    '2 extra coins',
    RED,
    RED
  ));

  // Those coins are included in the full bid.

  await until(S(13));

  await changePanel(rulePanel('THE FULL BID INCLUDES', [
    ['Resources used', C.ink, 27],
    ['+ Unused stock', BLUE, 27],
    ['+ 2 extra coins', RED, 30]
  ], RED));

  // A visual comparison: profit versus full bid.
  // The red extension denotes at least the extra unused charge.
  // No unspoken numerical bid value is introduced.

  await until(S(14));

  const comparison = (() => {
    const x = PANEL_X;
    const y = PANEL_Y;
    const left = x - PANEL_W / 2 + 0.48;
    const right = x + PANEL_W / 2 - 0.48;
    const totalW = right - left;
    const mainW = totalW * 0.72;
    const extraW = totalW * 0.28;
    const barH = 0.26;

    const bg = rect(
      x, y, PANEL_W, PANEL_H,
      RED, C.card, 0.98, 0.20, 2
    );

    const title = text(
      'THE BID WOULD BE HIGHER',
      19, RED, x, y + PANEL_H * 0.35,
      PANEL_W - 0.55, true
    );

    const pLabel = text(
      'Profit: 14 coins', 20, GREEN,
      x, y + 0.37,
      PANEL_W - 0.65, true
    );

    const pBar = rect(
      left + mainW / 2, y + 0.02,
      mainW, barH,
      GREEN, GREEN, 0.67, 0.07, 1
    );

    const bLabel = text(
      'Full bid: at least 2 extra coins',
      19, C.ink, x, y - 0.41,
      PANEL_W - 0.65, true
    );

    const bBar = rect(
      left + mainW / 2, y - 0.78,
      mainW, barH,
      GOLD, GOLD, 0.65, 0.07, 1
    );

    const extra = rect(
      left + mainW + extraW / 2, y - 0.78,
      extraW - 0.035, barH,
      RED, RED, 0.87, 0.06, 1
    );

    const ceiling = new M.DashedLine({
      start: pt(left + mainW, y + 0.16),
      end: pt(left + mainW, y - 0.96),
      color: GREEN,
      strokeWidth: 1.5
    });

    return new M.VGroup(
      bg, title, pLabel, pBar,
      bLabel, bBar, extra, ceiling
    );
  })();

  await changePanel(comparison);

  // No other charge can cancel the extra amount.

  await until(S(15));

  await changePanel(panel(
    'THE EXTRA CHARGE REMAINS',
    '+ 2 coins',
    'No other charge can cancel it.',
    RED
  ));

  // Every tray charge must cover earnings.

  await until(S(16));

  await changePanel(rulePanel('EVERY TRAY MUST SATISFY', [
    ['Resource charge', C.ink, 29],
    ['≥', GOLD, 36],
    ['Tray profit', GREEN, 29]
  ], GOLD));

  // The actual best plan and matching bid both equal 14.

  await until(S(17));

  const matching = (() => {
    const x = PANEL_X;
    const y = PANEL_Y;

    const bg = rect(
      x, y, PANEL_W, PANEL_H,
      GOLD, C.card, 0.98, 0.20, 2
    );

    const title = text(
      'THE ACTUAL MATCHING BID',
      19, GOLD, x, y + PANEL_H * 0.34,
      PANEL_W - 0.55, true
    );

    const dx = PANEL_W * 0.24;

    const a = text(
      'Profit', 20, GREEN,
      x - dx, y + 0.26, 2.1, true
    );

    const b = text(
      'Full bid', 20, GOLD,
      x + dx, y + 0.26, 2.1, true
    );

    const n1 = text(
      '14', 48, GREEN,
      x - dx, y - 0.30, 1.9, true
    );

    const n2 = text(
      '14', 48, GOLD,
      x + dx, y - 0.30, 1.9, true
    );

    const eq = text(
      '=', 37, GOLD,
      x, y - 0.30, 0.70, true
    );

    return new M.VGroup(bg, title, a, b, n1, eq, n2);
  })();

  await changePanel(matching);

  // Therefore the unused rich-stock price must be zero.

  await until(S(19));

  await changePanel(
    panel(
      'MATCHING RICH-STOCK PRICE',
      '2 × 0 = 0',
      'Zero coins per unused unit',
      GREEN
    ),
    oneTags.map(t =>
      new M.FadeOut(t, { runTime: 0.30 })
    ),
    [new M.LaggedStart(
      zeroTags.map(t => new M.FadeIn(t)),
      { lagRatio: 0.18, runTime: 0.65 }
    )]
  );

  // Name the first half of complementary slackness.

  await until(S(21));

  await changePanel(rulePanel('COMPLEMENTARY SLACKNESS', [
    ['Unused resources', BLUE, 29],
    ['Zero matching price', GREEN, 31]
  ], GREEN));

  // State the rule.

  await until(S(23));

  await changePanel(rulePanel('IN A MATCHING BID', [
    ['Resource left over', BLUE, 28],
    ['↓', GOLD, 29],
    ['Price must be zero', GREEN, 31]
  ], GREEN));

  // The converse is not guaranteed.

  await until(S(27));

  await changePanel(rulePanel('BE CAREFUL', [
    ['The reverse', C.ink, 31],
    ['is not always true.', GOLD, 29]
  ], GOLD));

  // A fully used resource may also have a zero price.
  // This is a general possibility, not a change to this bakery's bid.

  await until(S(28));

  await changePanel(rulePanel('EVEN WHEN FULLY USED', [
    ['A resource may still', C.ink, 26],
    ['have a zero price.', GREEN, 31]
  ], GOLD));

  await until(S(29));
  await changePanel(panel('YOUR TURN', 'Mixer price = ?', 'Suppose one mixer slot is free', GOLD));
  await until(S(30));
  await changePanel(panel('UNUSED MIXER SLOT', 'Mixer price = 0', 'An unused resource gets a zero price', GREEN));
  await until(S(31));
  await changePanel(rulePanel('IN A MATCHING BID', [
    ['Resource left over', BLUE, 28],
    ['Price must be zero', GREEN, 31]
  ], GREEN));

  // Transition to the product side of the rule.

  await until(S(32));

  await changePanel(rulePanel('NOW LOOK AT THE PRODUCTS', [
    ['4 standard trays', X, 31],
    ['1 rich tray', Y, 31]
  ], GOLD));

  await until(Math.max(S(32), E(32) - 0.55));
  await play(
    new M.FadeOut(standard.group, { runTime: 0.50 }),
    new M.FadeOut(rich.group, { runTime: 0.50 }),
    new M.FadeOut(mixer.group, { runTime: 0.50 }),
    ...emptyHighlights.map(h => new M.FadeOut(h, { runTime: 0.50 })),
    ...zeroTags.map(t => new M.FadeOut(t, { runTime: 0.50 })),
    new M.FadeOut(panelNow, { runTime: 0.50 })
  );
}
