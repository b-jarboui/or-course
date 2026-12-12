// STEP 17
export default async function (L) {
  const { M, S, E, until, play, T, P, FW, C } = L;
  const { cyan, pink, green, violet, amber, muted, ink, grid, card, bg } = C;
  const beats = [
    {"mode":"residual","flow":[2,1,2,0,3],"path":[],"readout":"Find the maximum flow","focus":["n0","n3"],"tone":"#eef2ff"},
    {"path":[1,"r2",3],"readout":"Find a path with positive residual capacity","focus":[],"tone":"#eef2ff"},
    {"readout":"Smallest residual capacity sets the increase","focus":["e1"],"tone":"#fbbf24"},
    {"readout":"Add on forward arcs · subtract on reverse arcs","focus":["e1","r2","e3"],"tone":"#eef2ff"},
    {"mode":"residual","flow":[2,2,1,1,3],"path":[0,3],"readout":"Update capacities and search again","focus":[],"tone":"#eef2ff"},
    {"mode":"residual","flow":[2,1,2,0,3],"path":[1,"r2",3],"readout":"Reverse arcs let us undo an earlier choice","focus":["r2"],"tone":"#a78bfa"},
    {"mode":"residual","flow":[3,2,1,2,3],"path":[],"readout":"Mark all points that S can still reach","reachable":[0],"blocked":[0,1],"focus":["n0"],"tone":"#eef2ff"},
    {"cut":"source","readout":"{S}   │   {A, B, T}","focus":["cut"],"tone":"#eef2ff"},
    {"mode":"capacity","blocked":[],"readout":"Add original capacities across the cut","focus":["e0","e1"],"tone":"#fbbf24"},
    {"focus":["e0","e1"]},
    {"total":5,"readout":"Maximum flow = minimum cut = 5","focus":["cut"],"tone":"#86efac"},
    {"focus":["note","total"]}
  ];
  const blue = '#60a5fa';
  const red = '#fb7185';
  const pipe = '#596a99';
  const pt = (x, y) => [x, y, 0];
  const group = (...items) => new M.VGroup(...items);
  const time = duration => ({ duration, runTime: duration });
  const beatTime = (i, share, cap) => Math.min(cap, Math.max(0, E(i) - S(i)) * share);
  const width = P ? 7.28 : 12.70;

  function rect(w, h, x, y, color, fill = card, opacity = 1, radius = 0.15) {
    const m = new M.RoundedRectangle({ width: w, height: h, cornerRadius: radius, color, strokeWidth: 1.8 });
    m.setFill(fill, opacity);
    m.moveTo(pt(x, y));
    return m;
  }

  function circle(radius, x, y, color, fill = color, opacity = 1) {
    const m = new M.Circle({ radius, color, strokeWidth: 2 });
    m.setFill(fill, opacity);
    m.moveTo(pt(x, y));
    return m;
  }

  function text(s, x, y, size, color = ink, maxWidth = width - 0.35, maxHeight = 0.54) {
    const m = T(s, size, color, false, true);
    const scale = Math.min(1, maxWidth / m.getWidth(), maxHeight / m.getHeight());
    if (scale < 1) m.scale(scale);
    m.moveTo(pt(x, y));
    return m;
  }

  function line(start, end, color, strokeWidth = 2) {
    return new M.Line({ start, end, color, strokeWidth });
  }

  function polygon(vertices, color, opacity = 1) {
    const m = new M.Polygon({ vertices, color, strokeWidth: 1.1 });
    m.setFill(color, opacity);
    return m;
  }

  function arrow(start, end, color, strokeWidth, dashed) {
    const dx = end[0] - start[0], dy = end[1] - start[1];
    const length = Math.hypot(dx, dy), ux = dx / length, uy = dy / length;
    const headLength = 0.20, wing = 0.10;
    const base = pt(end[0] - headLength * ux, end[1] - headLength * uy);
    const shaft = dashed
      ? new M.DashedLine({ start, end: base, color, strokeWidth, dashLength: 0.13, dashedRatio: 0.55 })
      : line(start, base, color, strokeWidth);
    return group(shaft, polygon([
      end, pt(base[0] - wing * uy, base[1] + wing * ux),
      pt(base[0] + wing * uy, base[1] - wing * ux)
    ], color));
  }

  function badge(s, x, y, w, h, color, size = 25) {
    return group(rect(w, h, x, y, color), text(s, x, y + 0.035, size, color, w - 0.22, h - 0.13));
  }

  const stage = new Map();

  async function render(desired, i, focus) {
    const leaving = [], arriving = [];
    for (const [key, old] of stage) {
      if (desired.get(key)?.signature !== old.signature) {
        leaving.push(old.mob);
        stage.delete(key);
      }
    }
    for (const [key, entry] of desired) {
      if (!stage.has(key)) {
        const mob = entry.make();
        stage.set(key, { signature: entry.signature, mob });
        arriving.push(mob);
      }
    }
    if (leaving.length) {
      await play(...leaving.map(m => new M.FadeOut(m, time(beatTime(i, 0.16, 0.22)))));
    }
    if (arriving.length) {
      await play(new M.LaggedStart(
        arriving.map(m => new M.FadeIn(m, time(0.42))),
        { lagRatio: 0.075, ...time(beatTime(i, 0.32, 0.52)) }
      ));
    }
    const targets = (focus || []).map(key => stage.get(key)?.mob).filter(Boolean);
    if (targets.length) {
      await play(...targets.map(m => new M.Indicate(m, {
        color: amber, scaleFactor: 1.035, ...time(beatTime(i, 0.22, 0.55))
      })));
    }
  }

  const water = { nodes: ['S', 'A', 'B', 'T'], caps: [3, 2, 2, 2, 3], places: ['Pump', 'Valve A', 'Valve B', 'Tank'] };
  const boxes = { nodes: ['S', 'C', 'D', 'T'], caps: [4, 2, 2, 2, 1], places: ['Warehouse', 'Station C', 'Station D', 'Shop'] };
  const connections = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3]];
  const center = P ? 0.52 : 0.29;
  const side = P ? 2.93 : 5.32;
  const rise = P ? 3.08 : 1.94;
  const positions = [pt(-side, center), pt(0, center + rise), pt(0, center - rise), pt(side, center)];
  const nodeColors = [cyan, cyan, pink, pink];
  const panelY = P ? -4.28 : -2.50;

  function network(state, data, add) {
    const { flow = [0, 0, 0, 0, 0], mode = 'flow', path = [], cut, readout, tone = ink, total, blocked = [], reachable = [] } = state;
    const residual = mode === 'residual' && !state.reverseOnly;
    const capacity = mode === 'capacity';
    const header = state.reverseOnly ? 'Reverse capacity' : residual ? 'Residual capacity' : capacity ? 'Original capacity' : 'Flow / capacity';
    const legend = state.reverseOnly ? 'Reverse arcs are dashed' : residual && !state.forwardOnly ? 'Forward · solid     Reverse · dashed' : data === water ? 'Water units per minute' : 'Boxes per hour';
    const top = P ? 4.54 : 2.49;
    add('mode', header, () => badge(header, P ? -1.83 : -3.28, top, P ? 3.35 : 3.55, 0.54, residual ? green : blue, 23));
    add('legend', legend, () => text(legend, P ? 1.69 : 2.92, top, 22, C.ink, P ? 3.48 : 5.15, 0.37));

    if (cut) {
      const x = (cut === 'source' ? -1 : 1) * side * 0.70;
      add('cut', cut, () => group(
        new M.DashedLine({ start: pt(x, center - rise * 0.91), end: pt(x, center + rise * 0.88),
          color: amber, strokeWidth: 2.5, dashLength: 0.13, dashedRatio: 0.63 }),
        text('CUT', x, center - rise * 0.91 - 0.25, 20, amber, 0.76, 0.28)
      ));
    }

    connections.forEach(([a, b], e) => {
      const [x, y] = positions[a], [ex, ey] = positions[b];
      const dx = ex - x, dy = ey - y;
      const length = Math.hypot(dx, dy), ux = dx / length, uy = dy / length;
      const orientation = [1, -1, 1, 1, -1][e];
      const nx = -uy * orientation, ny = ux * orientation;
      const value = residual ? data.caps[e] - flow[e] : capacity ? data.caps[e] : flow[e] + '/' + data.caps[e];
      const active = path.includes(e);
      const crossed = cut === 'source' ? e < 2 : cut === 'sink' && e > 2;
      let color = residual ? (value === 0 ? muted : green) : (flow[e] && !capacity ? blue : pipe);
      if (active) color = residual ? green : blue;
      if (blocked.includes(e)) color = red;
      if (capacity && crossed) color = amber;

      const putArrow = (key, reverse, label, color, thickness) => {
        const offset = reverse ? -0.21 : residual ? 0.12 : 0;
        const pad = 0.39;
        const start = pt(x + ux * pad + nx * offset, y + uy * pad + ny * offset);
        const end = pt(ex - ux * pad + nx * offset, ey - uy * pad + ny * offset);
        const labelOffset = reverse ? -0.55 : 0.46;
        const mx = (x + ex) / 2 + nx * labelOffset;
        const my = (y + ey) / 2 + ny * labelOffset;
        const badgeWidth = typeof label === 'string' ? 0.89 : 0.60;
        add(key, [mode, color, thickness, label].join(':'), () => group(
          arrow(reverse ? end : start, reverse ? start : end, color, thickness, reverse),
          ...(label === null ? [] : [badge(String(label), mx, my, badgeWidth, 0.43, color === pipe ? ink : color, 26)])
        ));
      };

      putArrow('e' + e, false, value, color, active || (capacity && crossed) ? 4.6 : 2.45);
      if ((flow[e] && !state.forwardOnly && (residual || state.reverseOnly)) || state.reverse === e) {
        const reverseLabel = state.reverse === e && 'reverseValue' in state ? state.reverseValue : flow[e];
        putArrow('r' + e, true, reverseLabel, violet, path.includes('r' + e) ? 4.6 : 2.45);
      }
    });

    data.nodes.forEach((letter, n) => {
      const [x, y] = positions[n];
      const place = n === 0 || n === 3;
      const color = reachable.includes(n) ? green : nodeColors[n];
      add('n' + n, data.places[n] + color, () => group(
        circle(0.36, x, y, color, card),
        text(letter, x, y + 0.045, 34, color, 0.47, 0.46),
        ...(place ? [text(data.places[n], x, y - 0.66, 23, ink, P ? 1.58 : 2.05, 0.36)] : [])
      ));
    });

    if (readout || total !== undefined) {
      const totalText = total === undefined ? '' : 'Total  ' + total;
      const split = Boolean(readout && totalText);
      const w = split ? width - 2.13 : width;
      const x = split ? -0.99 : 0;
      if (readout) add('note', readout + tone + split, () => badge(readout, x, panelY, w, 0.70, tone, P ? 27 : 31));
      if (totalText) add('total', totalText + split, () => badge(totalText, split ? width / 2 - 0.93 : 0,
        panelY, split ? 1.86 : 3.1, 0.70, green, 28));
    }
  }

  function applyCase(state, data, add) {
    const delivery = data === boxes;
    const shelf = P ? 1.03 : 0.08;
    const ends = P ? 2.17 : 4.08;
    const top = P ? 4.55 : 2.50;
    const floor = shelf - 0.71;
    add('case', data.places[0], () => group(
      rect(width, P ? 3.38 : 3.54, 0, shelf + 0.19, grid, card),
      line(pt(-width / 2 + 0.3, floor), pt(width / 2 - 0.3, floor), grid, 2),
      text(delivery ? 'Boxes per hour' : 'Water units per minute', 0, top, 32, ink),
      text(data.places[0] + ' S', -ends, shelf - 1.14, 24, cyan, 2.42, 0.40),
      text(data.places[3] + ' T', ends, shelf - 1.14, 24, pink, 2.42, 0.40),
      ...(delivery ? [
        rect(1.55, 1.05, -ends, floor + 0.53, cyan),
        polygon([pt(-ends - 0.94, floor + 1.06), pt(-ends, floor + 1.62), pt(-ends + 0.94, floor + 1.06)], cyan, 0.72),
        rect(0.58, 0.62, -ends, floor + 0.31, cyan, bg),
        rect(1.55, 1.25, ends, floor + 0.63, pink),
        rect(1.67, 0.26, ends, floor + 1.26, pink, pink, 0.75),
        rect(0.47, 0.49, ends - 0.38, floor + 0.60, pink, blue, 0.31, 0.08),
        rect(0.38, 0.66, ends + 0.36, floor + 0.33, pink, bg, 1, 0.07)
      ] : [
        rect(1.49, 0.22, -ends, floor + 0.12, cyan, grid),
        rect(0.99, 0.69, -ends - 0.18, floor + 0.56, cyan, blue, 0.54),
        circle(0.44, -ends + 0.37, floor + 0.61, cyan, card),
        circle(0.13, -ends + 0.37, floor + 0.61, blue),
        rect(1.34, 1.53, ends, floor + 0.77, pink),
        rect(1.13, 0.71, ends, floor + 0.47, blue, blue, 0.59),
        line(pt(ends + 0.39, floor + 1.16), pt(ends + 0.39, floor + 0.92), ink, 1.5)
      ])
    ));
    if (state.links) add('links', 'route', () => {
      const w = P ? 1.15 : 2.22;
      const tokens = [0.39, -0.33].map((dy, i) => {
        const y = shelf + dy;
        const symbol = delivery ? rect(0.46, 0.34, 0, y, amber, '#865839', 1, 0.05)
          : circle(0.13, 0, y, blue);
        return group(arrow(pt(-w, y), pt(w, y), i ? pink : cyan, 2.2, false), symbol,
          circle(0.19, -w * 0.61, y, i ? pink : cyan, card),
          text(data.nodes[i + 1], -w * 0.61, y + 0.035, 20, ink, 0.24, 0.28));
      });
      return group(...tokens);
    });
    (state.limits || []).forEach(e => {
      const [a, b] = connections[e];
      const col = e % 3, row = Math.floor(e / 3);
      const w = P ? 2.15 : 3.25;
      const x = (col - 1) * (w + 0.14);
      const y = (P ? -1.48 : -2.03) - row * (P ? 1.02 : 0.64);
      const label = data.nodes[a] + ' → ' + data.nodes[b] + '   ' + data.caps[e];
      add('limit' + e, label, () => badge(label, x, y, w, P ? 0.75 : 0.56, amber, 27));
    });
  }

  // Adapted from V1's approved YOUR TURN card and twelve-dot countdown.
  function turnCard(cx, cy, w, h, line1, line2) {
    const background = rect(w, h, cx, cy, amber, card, 0.98, 0.22);
    const head = text('YOUR TURN', cx, cy + h / 2 - 0.43, 30, amber, w - 0.5, 0.43);
    const a = text(line1, cx, cy + 0.38, 43, ink, w - 0.55, 0.65);
    const b = text(line2, cx, cy - 0.35, 38, ink, w - 0.55, 0.57);
    const r = 0.30, ry = cy - h / 2 + 0.54;
    const track = circle(r, cx, ry, grid, card, 0);
    const dots = Array.from({ length: 12 }, (_, k) => {
      const ang = Math.PI / 2 - k * Math.PI / 6;
      return circle(0.055, cx + r * Math.cos(ang), ry + r * Math.sin(ang), amber);
    });
    return { face: group(background, head, a, b, track), dots };
  }

  function desiredFrame(state) {
    const desired = new Map();
    const add = (key, signature, make) => desired.set(key, { signature, make });
    const data = state.delivery ? boxes : water;
    if (state.case) applyCase(state, data, add);
    else network(state, data, add);
    return desired;
  }

  let state = {};
  let turn = null;
  for (const [i, changes] of beats.entries()) {
    await until(S(i));
    const { focus, prompt, pause, ...update } = changes;
    if (pause) {
      const duration = Math.max(0, E(i) - S(i));
      await play(new M.LaggedStart(turn.dots.map(dot => new M.FadeOut(dot, time(0.50))),
        { lagRatio: 1, ...time(duration) }));
      continue;
    }
    if (turn) {
      await play(new M.FadeOut(turn.face, time(beatTime(i, 0.14, 0.20))));
      turn = null;
    }
    state = { ...state, ...update };
    await render(desiredFrame(state), i, focus);
    if (prompt) {
      turn = turnCard(0, center, P ? 6.80 : 6.60, 3.60, ...prompt);
      const options = time(beatTime(i, 0.22, 0.42));
      await play(new M.FadeIn(turn.face, options), ...turn.dots.map(dot => new M.FadeIn(dot, options)));
    }
  }
  const last = beats.length - 1;
  const end = E(last);
  const fade = Math.min(0.55, (end - S(last)) * 0.17);
  await until(end - fade);
  await play(...Array.from(stage.values(), ({ mob }) => new M.FadeOut(mob, time(fade))));
}


