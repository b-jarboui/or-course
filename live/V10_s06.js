// STEP 06
export default async function (L) {
  const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;
  const { cyan, pink, violet, amber, ink, muted, grid } = C;
  const blue = "#60a5fa", green = "#86efac", teal = "#46e2be", red = "#ff6b6b", PANEL = "#111a30";
  const pt = (x, y, z = 0) => [x, y, z];
  const group = (...o) => new M.VGroup(...o);
  const live = new Set();
  const enter = (o, runTime = 0.45) => {
    live.add(o);
    return new M.FadeIn(o, { runTime });
  };
  const exit = (o, runTime = 0.25) => {
    live.delete(o);
    return new M.FadeOut(o, { runTime });
  };
  const line = (start, end, color, strokeWidth = 2) =>
    new M.Line({ start, end, color, strokeWidth });
  const pulse = (o, color = amber) =>
    new M.Indicate(o, { color, scaleFactor: 1.025, runTime: 0.65 });

  function label(value, position, size, color, width, height = 0.5, mono = false) {
    const t = T(value, size, color, mono, true);
    t.scale(Math.min(1, width / t.getWidth(), height / t.getHeight()));
    return t.moveTo(position);
  }

  function tag(value, position, color, width, size = P ? 25 : 23) {
    const o = pill(value, color, size);
    o.scale(Math.min(1, width / o.getWidth(), 0.50 / o.getHeight()));
    return o.moveTo(position);
  }

  function box(w, h, x, y, fill, {
    color = fill, strokeWidth = 0, opacity = 1, radius = 0.12
  } = {}) {
    const s = new M.RoundedRectangle({
      width: w, height: h, cornerRadius: radius, color, strokeWidth
    });
    s.setFill(fill, opacity);
    return s.moveTo(pt(x, y));
  }

  function glow(position, color, radius = 0.09) {
    const halo = new M.Dot({ point: position, radius: radius * 2.2, color });
    halo.setFill(color, 0.22);
    halo.setStrokeOpacity(0);
    return group(halo, new M.Dot({ point: position, radius, color }));
  }

  const FOOT = P ? -4.95 : -2.48;
  let note = null, readout = null;

  function noteA(value, color = ink) {
    const a = note ? [exit(note)] : [];
    note = value ? tag(value, pt(0, FOOT), color, FW - 0.8) : null;
    if (note) a.push(enter(note));
    return a;
  }

  async function clear(runTime = 0.4) {
    const a = [...live].map(o => new M.FadeOut(o, { runTime }));
    live.clear();
    note = null;
    readout = null;
    if (a.length) await play(...a);
  }

  const VC = {
    p: cyan, q: pink, u1: blue, u2: amber, u3: violet,
    x: cyan, y: pink
  };
  const cwCache = {};
  const cw = size => cwCache[size] ??= (
    T("0".repeat(20), size, ink, true, true).getWidth()
    - T("0".repeat(10), size, ink, true, true).getWidth()
  ) / 10;

  function eqn(str, center, size = 42, maxW = 6) {
    const words = str.split(" "), n = str.length, w = cw(size);
    let k = 0;
    const parts = words.map(s => {
      const color = VC[s] || (
        s.startsWith("−") && s.length > 1 ? red
        : /^[0-9]/.test(s) ? ink : muted
      );
      const t = T(s, size, color, true, true);
      t.moveTo(pt(center[0] + (k + s.length / 2 - n / 2) * w, center[1]));
      k += s.length + 1;
      return t;
    });
    const g = group(...parts);
    if (n * w > maxW) {
      g.scale(maxW / (n * w));
      g.moveTo(center);
    }
    return g;
  }

  // ---------- Present the print shop before its model ----------

  const B = P
    ? {
        x: [-1.85, 1.85], posterY: 3.10, paperY: 0.15,
        px: 0, py: -2.70, bw: 3.20, pw: 6.75,
        gap: 1.40, sw: 0.92, sh: 0.90, head: 4.56
      }
    : {
        x: [-4.65, -1.52], posterY: 1.22, paperY: -0.91,
        px: 3.72, py: 0.02, bw: 2.65, pw: 4.82,
        gap: 1.02, sw: 0.69, sh: 0.85, head: 2.35
      };

  function poster(x, y, w, h, color, fancy = false) {
    const parts = [
      box(w, h, x, y, PANEL, {
        color, strokeWidth: 2, radius: 0.06
      }),
      line(
        pt(x - w * 0.31, y + h * 0.29),
        pt(x + w * 0.31, y + h * 0.29),
        color, 2.4
      )
    ];

    if (fancy) {
      parts.push(
        box(w * 0.56, h * 0.29, x, y + h * 0.01, pink, {
          opacity: 0.75, radius: 0.03
        }),
        box(w * 0.56, h * 0.15, x, y - h * 0.24, amber, {
          opacity: 0.85, radius: 0.03
        })
      );
    } else {
      for (const d of [0.08, -0.10, -0.28]) {
        parts.push(line(
          pt(x - w * 0.30, y + h * d),
          pt(x + w * 0.25, y + h * d),
          muted, 1.8
        ));
      }
    }

    return group(...parts);
  }

  let head = label(
    "PRINT SHOP", pt(0, B.head), 35, ink, FW - 1, 0.49
  );

  const wall = box(
    FW - 0.65, P ? 9.1 : 4.12, 0, P ? -0.02 : 0.02, PANEL,
    { color: grid, strokeWidth: 2, opacity: 0.45, radius: 0.22 }
  );

  const colors = [cyan, pink];
  const names = ["Plain posters", "Colour posters"];

  const displays = B.x.map((x, k) => group(
    poster(
      x - 0.32, B.posterY,
      P ? 1.25 : 0.98, P ? 1.40 : 1.06,
      colors[k], k === 1
    ),
    label(
      names[k],
      pt(x, B.posterY + (P ? 0.99 : 0.73)),
      27, colors[k], B.bw, 0.38
    )
  ));

  let counts = B.x.map((x, k) => tag(
    k ? "Colour ?" : "Plain ?",
    pt(x, B.posterY - (P ? 0.96 : 0.75)),
    colors[k], B.bw
  ));

  const prices = B.x.map((x, k) => tag(
    k ? "3 coins" : "2 coins",
    pt(x + (P ? 1.04 : 0.84), B.posterY + 0.13),
    amber, P ? 1.45 : 1.05, 21
  ));

  const shelf = group(
    box(
      P ? 7.0 : 6.05, P ? 1.80 : 1.52,
      (B.x[0] + B.x[1]) / 2, B.paperY, PANEL,
      { color: grid, strokeWidth: 2, radius: 0.14 }
    ),
    line(
      pt(B.x[0] - B.bw / 2, B.paperY - 0.53),
      pt(B.x[1] + B.bw / 2, B.paperY - 0.53),
      muted, 2.5
    )
  );

  function paperStack(k, cap) {
    const x = B.x[k], color = colors[k];
    const sheets = Array.from({ length: cap }, (_, j) =>
      box(0.94, 0.13, x, B.paperY - 0.28 + j * 0.21, color, {
        color, strokeWidth: 1, opacity: 0.70, radius: 0.03
      })
    );

    return {
      sheets,
      name: label(
        k ? "Colour paper" : "Plain paper",
        pt(x, B.paperY + 0.47), 24, color, B.bw, 0.36
      ),
      value: label(
        String(cap), pt(x + 0.82, B.paperY - 0.03),
        37, color, 0.54, 0.54, true
      )
    };
  }

  const paper = [paperStack(0, 3), paperStack(1, 2)];

  function paperIn(k) {
    const a = paper[k];
    return [
      enter(a.name), enter(a.value),
      ...a.sheets.map(o => enter(o))
    ];
  }

  async function demonstratePaper(k) {
    const a = paper[k], cap = a.sheets.length;

    for (let j = cap - 1; j >= 0; j--) {
      const old = a.value;
      a.value = label(
        String(j),
        pt(B.x[k] + 0.82, B.paperY - 0.03),
        37, colors[k], 0.54, 0.54, true
      );
      await play(
        exit(a.sheets[j], 0.22),
        exit(old, 0.22),
        enter(a.value, 0.25)
      );
    }
  }

  function restorePaper(k) {
    const a = paper[k], old = a.value;
    a.value = label(
      String(a.sheets.length),
      pt(B.x[k] + 0.82, B.paperY - 0.03),
      37, colors[k], 0.54, 0.54, true
    );

    return [
      exit(old), enter(a.value),
      ...a.sheets.map(o => enter(o))
    ];
  }

  function printer(x, y, w, h, gap, sw, sh) {
    return {
      shell: box(w, h, x, y, PANEL, {
        color: violet, strokeWidth: 3, radius: 0.20
      }),
      title: label(
        "Shared printer", pt(x, y + h / 2 - 0.29),
        28, violet, w - 0.3, 0.40
      ),
      slots: Array.from({ length: 4 }, (_, k) =>
        box(sw, sh, x + (k - 1.5) * gap, y + 0.02, C.bg, {
          color: muted, strokeWidth: 2, radius: 0.06
        })
      ),
      unit: label(
        "At most 4 posters", pt(x, y - h / 2 + 0.29),
        25, ink, w - 0.3, 0.40
      )
    };
  }

  const ph = P ? 2.0 : 2.15;
  const pr = printer(B.px, B.py, B.pw, ph, B.gap, B.sw, B.sh);

  const printerIn = a => [
    enter(a.shell), enter(a.title),
    ...a.slots.map(o => enter(o)), enter(a.unit)
  ];

  const rules = [
    tag(
      "p ≤ 3",
      pt(B.x[0], B.paperY - (P ? 1.05 : 0.95)),
      cyan, B.bw
    ),
    tag(
      "q ≤ 2",
      pt(B.x[1], B.paperY - (P ? 1.05 : 0.95)),
      pink, B.bw
    ),
    tag(
      "p + q ≤ 4",
      pt(B.px, B.py - ph / 2 - 0.35),
      violet, B.pw
    )
  ];

  await until(S(0));
  await play(enter(wall), enter(head));

  await until(S(1));
  await play(...displays.map(o => enter(o)));

  await until(S(2));
  await play(...noteA("How many of each?", ink));

  await until(S(3));
  await play(...counts.map(o => enter(o)), ...noteA(null));

  await until(S(4));
  await play(...prices.map(o => enter(o)));

  await until(S(5));
  await play(
    pulse(prices[1]),
    ...noteA("Colour earns 1 coin more", amber)
  );

  await until(S(6));
  await play(...noteA("Can we print without limits?", ink));

  await until(S(7));
  await play(enter(shelf), ...noteA("Two kinds of paper", ink));

  await until(S(8));
  await play(...paperIn(0));

  await until(S(9));
  await demonstratePaper(0);

  await until(S(10));
  await play(...restorePaper(0), ...paperIn(1));

  await until(S(11));
  await demonstratePaper(1);

  await until(S(12));
  await play(
    ...restorePaper(1),
    ...printerIn(pr),
    ...noteA(null)
  );

  await until(S(13));
  const sample = [
    poster(
      B.px - 1.5 * B.gap, B.py + 0.02,
      B.sw * 0.76, B.sh * 0.80, cyan
    ),
    poster(
      B.px - 0.5 * B.gap, B.py + 0.02,
      B.sw * 0.76, B.sh * 0.80, pink, true
    )
  ];
  await play(...sample.map(o => enter(o)));

  await until(S(14));
  await play(
    ...sample.map(o => exit(o)),
    ...noteA("Three limits", violet),
    pulse(paper[0].name, cyan),
    pulse(paper[1].name, pink),
    pulse(pr.title, violet)
  );

  await until(S(15));
  await play(
    pulse(prices[1]),
    pulse(paper[1].value, pink),
    ...noteA("Which plan is best?", amber)
  );

  // ---------- Build the mathematical model ----------

  await until(S(16));
  {
    const old = counts;
    counts = B.x.map((x, k) => tag(
      k ? "q ≥ 0" : "p ≥ 0",
      pt(x, B.posterY - (P ? 0.96 : 0.75)),
      colors[k], B.bw
    ));

    await play(
      ...old.map(o => exit(o)),
      ...counts.map(o => enter(o)),
      ...noteA(null)
    );
  }

  await until(S(17));
  await play(pulse(prices[0]), pulse(prices[1]));

  await until(S(18));
  {
    const old = head;
    head = label(
      "Maximize 2p + 3q",
      pt(0, B.head), 37, amber, FW - 1, 0.48
    );
    await play(exit(old), enter(head));
  }

  await until(S(19));
  await play(...noteA("Respect every limit", ink));

  await until(S(20));
  await play(enter(rules[0]), pulse(paper[0].value, cyan));

  await until(S(21));
  await play(enter(rules[1]), pulse(paper[1].value, pink));

  await until(S(22));
  await play(enter(rules[2]), pulse(pr.unit, violet));

  await until(S(23));
  await play(
    ...noteA("PRINT SHOP MODEL", amber),
    pulse(head),
    ...rules.map((o, k) => pulse(o, [cyan, pink, violet][k]))
  );

  // ---------- Equations and unused-capacity meters ----------

  const MX = P ? [-2.5, 0, 2.5] : [1.70, 3.65, 5.60];
  const MB = P ? -3.55 : -1.65;
  const MH = P ? 3.35 : 3.03;
  const MW = P ? 1.25 : 1.05;

  function fillOf(m, v) {
    const h = Math.max(
      0.035,
      (MH - 0.12) * Math.max(0, v ?? 0) / m.cap
    );

    const r = new M.Rectangle({
      width: MW - 0.16, height: h,
      color: m.color, strokeWidth: 0
    });

    r.setFill(m.color, v === null ? 0 : v > 0 ? 0.70 : 0.20);
    return r.moveTo(pt(m.cx, MB + 0.06 + h / 2));
  }

  function meter(k, cap, color, word, name) {
    const cx = MX[k], m = { cx, cap, color, name };

    m.frame = box(MW, MH, cx, MB + MH / 2, PANEL, {
      color, strokeWidth: 2.5, radius: 0.14
    });

    m.fill = fillOf(m, null);

    m.ticks = group(...Array.from({ length: cap - 1 }, (_, j) => {
      const y = MB + 0.06 + (MH - 0.12) * (j + 1) / cap;
      return line(
        pt(cx - MW / 2 + 0.08, y),
        pt(cx + MW / 2 - 0.08, y),
        "#415173", 1.6
      );
    }));

    m.word = label(
      word, pt(cx, MB + MH + 0.29),
      22, color, P ? 2.30 : 1.80, 0.40
    );

    m.val = label(
      `${name} = ?`, pt(cx, MB - 0.34),
      30, color, P ? 2.2 : 1.8, 0.46, true
    );

    return m;
  }

  const meters = [
    meter(0, 3, blue, "Plain paper", "u1"),
    meter(1, 2, amber, "Colour paper", "u2"),
    meter(2, 4, violet, "Printer space", "u3")
  ];

  const meterIn = m => [
    enter(m.frame), enter(m.fill), enter(m.ticks),
    enter(m.word), enter(m.val)
  ];

  function setMeter(m, v, text, color = m.color, rt = 0.38) {
    const old = m.val, oldFill = m.fill;

    m.val = label(
      text ?? `${m.name} = ${v === null ? "?" : v}`,
      pt(m.cx, MB - 0.34),
      30, color, P ? 2.2 : 1.8, 0.46, true
    );

    m.fill = fillOf(m, v);

    return [
      exit(old, rt), exit(oldFill, rt),
      enter(m.fill, rt), enter(m.val, rt)
    ];
  }

  const EX = P ? 0 : -3.65;
  const EW = P ? 6.8 : 5.9;
  const RY = P ? [3.08, 2.10, 1.12] : [0.78, -0.34, -1.46];
  const badgeY = P ? 4.05 : 1.79;
  const rows = [null, null, null];

  function rowA(k, str) {
    const a = rows[k] && live.has(rows[k]) ? [exit(rows[k])] : [];
    rows[k] = eqn(str, pt(EX, RY[k]), 43, EW);
    return [...a, enter(rows[k])];
  }

  let bp = null, bq = null;

  function badges(pv, qv) {
    const a = bp ? [exit(bp), exit(bq)] : [];
    bp = tag(`p = ${pv}`, pt(EX - 1.30, badgeY), cyan, 2.0);
    bq = tag(`q = ${qv}`, pt(EX + 1.30, badgeY), pink, 2.0);
    return [...a, enter(bp), enter(bq)];
  }

  await until(S(24));
  await clear();
  await play(...noteA("Slack = unused capacity", amber));

  await until(S(25));
  await play(...meterIn(meters[0]), ...meterIn(meters[1]));

  await until(S(26));
  await play(...meterIn(meters[2]));

  await until(S(27));
  await play(
    ...rowA(0, "p + u1 = 3"),
    pulse(meters[0].word, blue)
  );

  await until(S(28));
  await play(
    ...rowA(1, "q + u2 = 2"),
    pulse(meters[1].word, amber)
  );

  await until(S(29));
  await play(pulse(meters[2].word, violet));

  await until(S(30));
  await play(...rowA(2, "p + q + u3 = 4"));

  // ---------- The all-slack basis ----------

  await until(S(31));
  await play(
    ...badges(0, 0),
    ...noteA("Basis: u1, u2, u3", amber)
  );

  await until(S(32));
  await play(
    ...setMeter(meters[0], 3),
    ...setMeter(meters[1], 2),
    ...setMeter(meters[2], 4)
  );

  await until(S(33));
  await play(
    ...noteA("ALL-SLACK BASIS · FEASIBLE", green),
    ...meters.map(m => pulse(m.val, green))
  );

  // ---------- Pivot: p enters, u1 leaves ----------

  await until(S(34));
  await play(
    ...badges("?", 0),
    ...setMeter(meters[2], null),
    ...noteA("p ENTERS the basis", cyan)
  );

  await until(S(35));
  await play(...setMeter(meters[0], 2, undefined, blue, 0.35));
  await play(...setMeter(meters[0], 1, undefined, blue, 0.35));

  await until(S(36));
  await play(
    ...setMeter(meters[0], 0),
    ...noteA("u1 LEAVES the basis", blue),
    ...rowA(0, "u1 = 0")
  );

  await until(S(37));
  await play(
    ...badges(3, 0),
    ...rowA(0, "3 + 0 = 3"),
    ...noteA("New basis: p, u2, u3", cyan)
  );

  await until(S(38));
  await play(
    ...rowA(1, "0 + u2 = 2"),
    pulse(meters[1].val, amber)
  );

  await until(S(39));
  await play(
    ...noteA("How much printer space is unused?", amber),
    pulse(rows[2], violet)
  );

  // ---------- YOUR TURN: seven seconds, answer hidden ----------

  await until(S(40));

  const cy = P ? 2.12 : -0.28;
  const qw = EW;
  const qh = P ? 2.90 : 3.02;
  const ringX = EX + qw * 0.33;
  const textX = EX - qw * 0.13;

  const quiz = group(
    box(qw, qh, EX, cy, PANEL, {
      color: amber, strokeWidth: 2, radius: 0.20
    }),
    label(
      "YOUR TURN", pt(textX, cy + 0.90),
      36, amber, qw * 0.65, 0.48
    ),
    eqn(
      "p + q + u3 = 4", pt(textX, cy + 0.24),
      36, qw * 0.68
    ),
    eqn(
      "p = 3     q = 0", pt(textX, cy - 0.30),
      33, qw * 0.65
    ),
    eqn(
      "u3 = ?", pt(textX, cy - 0.91),
      39, qw * 0.60
    )
  );

  const dots = Array.from({ length: 12 }, (_, j) => {
    const a = Math.PI / 2 - j * Math.PI * 2 / 12;
    return new M.Dot({
      point: pt(
        ringX + 0.47 * Math.cos(a),
        cy + 0.47 * Math.sin(a)
      ),
      radius: 0.048,
      color: amber
    });
  });

  await play(
    ...rows.map(o => exit(o, 0.18)),
    enter(quiz, 0.22),
    ...dots.map(o => enter(o, 0.22)),
    ...noteA(null)
  );

  for (let j = 0; j < dots.length; j++) {
    await until(
      S(40) + (E(40) - S(40)) * (j + 1) / 12 - 0.18
    );
    await play(exit(dots[j], 0.16));
  }

  // ---------- Reveal the answer step by step ----------

  await until(S(41));
  await play(
    exit(quiz),
    enter(rows[0]),
    enter(rows[1]),
    ...rowA(2, "3 + 0 = 3")
  );

  await until(S(42));
  await play(
    ...rowA(2, "u3 = 4 − 3 = 1"),
    ...setMeter(meters[2], 1)
  );

  await until(S(43));
  await play(
    pulse(bp, cyan),
    pulse(bq, pink),
    ...noteA("3 plain posters · 0 colour posters", ink)
  );

  await until(S(44));
  await play(
    ...meters.map(m => pulse(m.val, m.color)),
    ...noteA("Unused amounts: 0, 2, 1", ink)
  );

  await until(S(45));
  await play(
    ...noteA("FEASIBLE · every value ≥ 0", green),
    ...meters.map(m => pulse(m.val, green))
  );

  // ---------- A valid basis with an infeasible solution ----------

  await until(S(46));
  await play(
    ...badges("?", "?"),
    ...rowA(0, "p + u1 = 3"),
    ...rowA(1, "q + u2 = 2"),
    ...rowA(2, "p + q + u3 = 4"),
    ...setMeter(meters[2], null),
    ...noteA("New basis: p, q, u3", amber)
  );

  await until(S(47));
  await play(
    ...rowA(0, "p + 0 = 3"),
    ...rowA(1, "q + 0 = 2"),
    ...rowA(2, "p + q + u3 = 4"),
    ...setMeter(meters[1], 0),
    pulse(meters[0].val, blue)
  );

  await until(S(48));
  await play(
    ...badges(3, 2),
    ...rowA(0, "p = 3"),
    ...rowA(1, "q = 2"),
    ...noteA("All paper used", ink)
  );

  await until(S(49));
  await play(
    ...rowA(2, "3 + 2 = 5"),
    ...noteA("5 posters", amber)
  );

  await until(S(50));
  await play(
    ...rowA(2, "u3 = 4 − 5 = −1"),
    ...noteA("Only 4 printer spaces", red)
  );

  await until(S(51));
  await play(
    ...setMeter(meters[2], 0, "u3 = −1", red),
    pulse(meters[2].frame, red),
    ...noteA("INFEASIBLE · negative slack", red)
  );

  // ---------- Picture of the overloaded printer ----------

  await until(S(52));
  await clear();

  const ox = P ? 0 : -1.05;
  const oy = P ? 0.72 : 0.20;
  const ow = P ? 6.7 : 8.05;
  const oh = P ? 3.4 : 3.60;
  const og = P ? 1.43 : 1.70;
  const osw = P ? 1.13 : 1.36;
  const osh = P ? 1.55 : 1.70;

  const overload = printer(ox, oy, ow, oh, og, osw, osh);

  const filled = Array.from({ length: 4 }, (_, k) =>
    poster(
      ox + (k - 1.5) * og, oy + 0.02,
      osw * 0.83, osh * 0.82,
      k < 3 ? cyan : pink, k >= 3
    )
  );

  const fx = P ? 0 : 5.02;
  const fy = P ? -2.20 : 0.20;

  const fifth = group(
    box(osw + 0.40, osh + 0.40, fx, fy, PANEL, {
      color: red, strokeWidth: 3, radius: 0.12
    }),
    poster(fx, fy, osw * 0.83, osh * 0.82, pink, true)
  );

  const rejected = label(
    "Does not fit", pt(fx, fy - osh / 2 - 0.43),
    27, red, P ? 3.6 : 2.8, 0.42
  );

  await play(
    ...printerIn(overload),
    ...filled.map(o => enter(o)),
    enter(fifth),
    enter(rejected),
    ...noteA("5 posters > 4 spaces", red)
  );

  await until(S(53));
  await play(
    ...noteA("Bakery (4, 3): 2 trays did not fit", ink),
    pulse(fifth, red)
  );

  // ---------- Return to the approved bakery graph ----------

  const gl = P ? -2.78 : -5.85;
  const gb = P ? -3.58 : -1.99;
  const gw = P ? 6.10 : 8.55;
  const gh = P ? 7.75 : 4.20;
  const lim = 6.3;

  const pp = (x, y, z = 0) =>
    pt(gl + x * gw / lim, gb + y * gh / lim, z);

  function axes() {
    const parts = [];

    for (let n = 1; n <= 6; n++) {
      const v = line(
        pp(n, 0, -0.006), pp(n, lim, -0.006), grid
      );
      v.setStrokeOpacity(0.78);

      const h = line(
        pp(0, n, -0.006), pp(lim, n, -0.006), grid
      );
      h.setStrokeOpacity(0.78);

      parts.push(
        v, h,
        line(pp(n, -0.10), pp(n, 0.10), cyan),
        label(
          String(n), pt(pp(n, 0)[0], gb - 0.25),
          22, cyan, 0.48, 0.37, true
        ),
        line(pp(-0.06, n), pp(0.06, n), pink),
        label(
          String(n), pt(gl - 0.25, pp(0, n)[1]),
          22, pink, 0.40, 0.37, true
        )
      );
    }

    const rich = label(
      "Rich trays, y (trays)",
      pt(0, 0), 28, pink, gh - 0.35, 0.50
    );
    rich.rotate(Math.PI / 2);
    rich.moveTo(pt(gl - 0.81, gb + gh / 2));

    return group(
      ...parts,
      line(pp(0, 0), pp(lim, 0), cyan, 3.2),
      line(pp(0, 0), pp(0, lim), pink, 3.2),
      label(
        "0", pt(gl - 0.23, gb - 0.25),
        22, muted, 0.4, 0.37, true
      ),
      label(
        "Standard trays, x (trays)",
        pt(gl + gw / 2, gb - 0.67),
        28, cyan, gw, 0.48
      ),
      rich
    );
  }

  const zone = new M.Polygon({
    vertices: [[0, 0], [4, 0], [4, 1], [2, 3], [0, 3]]
      .map(([x, y]) => pp(x, y, -0.012)),
    color: teal,
    strokeWidth: 0
  });
  zone.setFill(teal, 0.27);

  const graphParts = [
    zone,
    axes(),
    line(pp(4, 0), pp(4, lim), cyan, 3.5),
    tag("x = 4", pp(4, 5.72), cyan, 1.42),
    line(pp(0, 3), pp(lim, 3), pink, 3.5),
    tag("y = 3", pp(5.75, 2.55), pink, 1.28),
    line(pp(0, 5), pp(5, 0), violet, 3.8),
    tag("x + y = 5", pp(1.04, 4.79), violet, P ? 1.9 : 2.12)
  ];

  const pts = [
    [
      glow(pp(0, 0), green),
      tag("(0, 0)", pp(0.90, 0.55), green, 1.2)
    ],
    [
      glow(pp(4, 3), red),
      tag("(4, 3)", pp(3.0, 3.65), red, 1.25)
    ],
    [
      glow(pp(4, 0), green),
      tag("(4, 0)", pp(3.0, 0.5), green, 1.2)
    ]
  ];

  const RX = P ? 0 : 4.91;
  const RY0 = P ? -5.10 : 0.08;
  const RW = P ? 7.0 : 3.78;

  function explainA(head, detail, color) {
    const a = readout ? [exit(readout)] : [];

    readout = group(
      label(
        head, pt(RX, RY0 + 0.25),
        34, color, RW, 0.56
      ),
      label(
        detail, pt(RX, RY0 - 0.30),
        25, ink, RW, 0.40
      )
    );

    return [...a, enter(readout)];
  }

  await until(S(54));
  await clear();
  await play(...graphParts.map(o => enter(o, 0.65)));

  await until(S(55));
  await play(
    ...explainA("BAKERY GRAPH", "Three tested points", ink)
  );

  await until(S(56));
  await play(
    ...pts[0].map(o => enter(o)),
    ...explainA("(0, 0)", "Feasible corner", green)
  );

  await until(S(57));
  await play(
    ...pts[1].map(o => enter(o)),
    ...explainA("(4, 3)", "Mixer limit broken", red)
  );

  await until(S(58));
  await play(
    ...pts[2].map(o => enter(o)),
    ...explainA("(4, 0)", "Feasible after a pivot", green)
  );

  await until(S(59));
  await play(
    ...explainA("2 feasible corners", "1 infeasible point", green)
  );

  // ---------- Recap the method ----------

  await until(S(60));
  await play(
    ...explainA("THE METHOD", "Choose · Set to 0 · Solve · Check", amber)
  );

  await until(S(61));
  await play(
    ...explainA("CHOOSE", "3 independent columns", amber)
  );

  await until(S(62));
  await play(
    ...explainA("SET TO 0 → SOLVE", "Other variables = 0", cyan)
  );

  await until(S(63));
  await play(
    ...explainA("CHECK ≥ 0", "Check every value", green)
  );

  await until(S(64));
  await play(
    ...explainA("FEASIBLE", "All values ≥ 0", green)
  );

  await until(S(65));
  await play(
    ...explainA("Feasible basic solution", "A corner of the region", teal),
    pulse(pts[0][0], green),
    pulse(pts[2][0], green)
  );

  await until(S(66));
  const inside = glow(pp(2.1, 1.45), teal, 0.065);

  await play(
    enter(inside),
    ...explainA(
      "Feasible, not a corner",
      "Interior points are allowed too",
      teal
    )
  );

  await until(S(67));
  await play(
    ...explainA("WHY CORNERS?", "An optimal plan can be a corner", amber),
    pulse(pts[2][0], green)
  );

  // ---------- Corner-to-corner movement ----------

  await until(S(68));

  function arrow(a, b, color) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const h = 0.22, w = 0.12;

    return group(
      line(a, b, color, 4),
      line(
        b,
        pt(
          b[0] - h * ux + w * uy,
          b[1] - h * uy - w * ux
        ),
        color, 3.5
      ),
      line(
        b,
        pt(
          b[0] - h * ux - w * uy,
          b[1] - h * uy + w * ux
        ),
        color, 3.5
      )
    );
  }

  const arrows = [
    arrow(pp(0.38, 0.12), pp(3.64, 0.12), amber),
    arrow(pp(3.94, 0.14), pp(3.94, 0.86), amber)
  ];

  await play(
    exit(inside),
    ...arrows.map(o => enter(o)),
    ...explainA("PIVOT", "Corner to corner", amber)
  );

  await until(S(69));
  await play(
    ...explainA("Practise it yourself", "Link in the description", cyan)
  );

  await until(Math.max(S(69), E(69) - 0.6));
  await clear(0.55);

  // Syntax and all 70 sentence indices checked.
  // Live engine rendering and audio timing are not verified here.
}
