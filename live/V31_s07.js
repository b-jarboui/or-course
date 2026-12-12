// STEP 07
export default async function (L) {
  const medical = true;
  // One cue list per sentence in lesson.json.
  const beats = [
    [["building","depot"]],
    [["building","shop"],["cargo","depot",2]],
    [["building","hub"],["route","direct"],["route","first"],["route","second"]],
    [["price","direct","6 coins/box"]],
    [["price","first","2 coins/box"]],
    [["price","second","1 coin/box"]],
    [["slots",1,0],["note","Centre limit · 1 box"]],
    [["note","Deliver 2 boxes at minimum cost"]],
    [["note","Required net outflows"]],
    [["value","depot","+2"]],
    [["value","hub","0"]],
    [["value","shop","−2"]],
    [["note","+2 + 0 − 2 = 0","green"]],
    [["focus","depotValue"],["focus","shopValue"]],
    [["hide","depotCargo"],["ship","direct",2]],
    [["cargo","shop",2,"blue"],["price","direct","2 boxes · 6 each"]],
    [["note","2 × 6 = 12 coins","blue"]],
    [["note","Feasible starting flow","green"]],
    [["focus","shopCargo"],["focus","slots"]],
    [["focus","note"]],
    [["focus","first"],["focus","second"]],
    [["note","2 + 1 = 3 coins","orange"]],
    [["note","Direct 6     ·     Via centre 3"]],
    [["route","reverse"]],
    [["note","Cancel 1 direct shipment","violet"]],
    [["price","reverse","−6 coins"]],
    [["price","reverse","−6 · cap 2"]],
    [["price","first","+2 · cap 1"],["price","second","+1 · cap 1"],["hide","direct"],["hide","directPrice"],["hide","shopCargo"]],
    [["focus","first"],["focus","second"],["focus","reverse"]],
    [["exercise","What is the cycle cost?","2 + 1 − 6"]],
    [["focus","firstPrice"],["focus","secondPrice"],["focus","reversePrice"]],
    [["note","2 + 1 = 3"]],
    [["note","3 − 6 = −3","violet"]],
    [["note","Save 3 coins per rerouted box","green"]],
    [["focus","firstPrice"],["focus","secondPrice"],["focus","reversePrice"]],
    [["note","min(1, 1, 2) = 1"]],
    [["note","Reroute 1 box"],["focus","slots"]],
    [["note","1 × 3 = 3 coins saved","green"]],
    [["note","Starting bill · 12 coins"]],
    [["note","12 − 3 = 9 coins","green"]],
    [["hide","reverse"],["hide","reversePrice"],["route","direct"],["ship","first+second",1]],
    [["price","direct","1 box · 6 coins"],["focus","direct"]],
    [["slots",1,1],["price","first","1 box"],["price","second","1 box"]],
    [["price","first","1 box · 2 coins"],["price","second","1 box · 1 coin"]],
    [["note","2 + 1 = 3 coins","orange"]],
    [["note","6 + 3 = 9 coins","green"]],
    [["focus","note"]],
    [["focus","slots"]],
    [["note","1 − 1 = 0 places available"]],
    [["hide","first"],["hide","second"],["hide","firstPrice"],["hide","secondPrice"],["price","direct","+6 coins"]],
    [["route","backFirst"],["route","backSecond"],["price","backFirst","−2 · cap 1"],["price","backSecond","−1 · cap 1"],["note","6 − 1 − 2"]],
    [["note","6 − 1 = 5"],["focus","backSecondPrice"]],
    [["note","5 − 2 = 3"],["focus","backFirstPrice"]],
    [["note","Cycle cost · +3 coins"]],
    [["route","reverse"],["price","reverse","−6 · cap 1"],["note","6 − 6 = 0"]],
    [["note","No negative cycle remains","green"]],
    [["hide","reverse"],["hide","reversePrice"],["hide","backFirst"],["hide","backFirstPrice"],["hide","backSecond"],["hide","backSecondPrice"],["route","first"],["route","second"],["price","direct","1 box · 6 coins"],["price","first","1 box · 2 coins"],["price","second","1 box · 1 coin"],["note","Minimum cost · 9 coins","green"]],
    [["focus","depot"],["focus","hub"],["focus","shop"]],
    [["focus","note"]],
    [["focus","slots"]],
  ];

  const { M, S, E, until, play, T, P, C } = L;
  const BLUE = '#60a5fa';
  const ORANGE = '#fb923c';
  const VIOLET = C.violet || '#c084fc';
  const GOLD = C.amber || '#fbbf24';
  const GREEN = C.green || '#4ade80';
  const INK = C.ink || '#f1f5f9';
  const MUTED = C.muted || '#94a3b8';
  const GRID = C.grid || '#34425d';
  const CARD = C.card || '#10182e';
  const RED = '#fb7185';

  const spread = P ? 2.85 : 5.05;
  const width = P ? 1.72 : 2.16;
  const hubWidth = P ? 2.05 : 2.65;
  const sy = P ? 1.78 : 1;
  const point = (x, y) => [x, y * sy, 0];
  const pos = (x, y) => [x, y, 0];
  const nodeY = 0.32;
  const hubY = -0.98;
  const colors = { blue: BLUE, orange: ORANGE, violet: VIOLET, green: GREEN, red: RED };
  const objects = new Map();

  function text(label, size, color, at, maxWidth, bold = true) {
    const m = T(label, size, color, false, bold);
    const w = m.getWidth();
    if (w > maxWidth) m.scale(maxWidth / w);
    m.moveTo(at);
    return m;
  }

  function rectangle(w, h, at, outline, fill = CARD, opacity = 1, radius = 0.12) {
    const m = new M.RoundedRectangle({ width: w, height: h, cornerRadius: radius, color: outline, strokeWidth: 2 });
    m.setFill(fill, opacity);
    m.moveTo(at);
    return m;
  }

  function polygon(vertices, color, fill) {
    const m = new M.Polygon({ vertices, color, strokeWidth: 2 });
    m.setFill(fill, 1);
    return m;
  }

  const line = (a, b, color, strokeWidth = 2) => new M.Line({ start: a, end: b, color, strokeWidth });
  const group = (...parts) => new M.VGroup(...parts);
  const labels = medical ? ['Warehouse', 'Distribution centre', 'Clinic'] : ['Depot', 'Hub', 'Shop'];
  const unit = medical ? 'box' : 'crate';

  function crate(at, color, size = 0.29) {
    const [x, y] = at;
    const box = rectangle(size, size, at, color, medical ? '#17314a' : '#402719', 1, 0.04);
    const d = size * 0.24;
    const horizontal = line(pos(x - d, y), pos(x + d, y), color, 1.8);
    const vertical = line(pos(x, y - d), pos(x, y + d), color, 1.8);
    const slat = line(pos(x - d, y - d), pos(x + d, y + d), color, 1.8);
    return medical ? group(box, horizontal, vertical) : group(box, slat);
  }

  function building(index) {
    const x = [-spread, 0, spread][index];
    const y = (index === 1 ? hubY : nodeY) * sy;
    const color = [BLUE, ORANGE, medical ? GREEN : GOLD][index];
    const w = index === 1 ? hubWidth : width;
    const body = rectangle(w, 1.00, pos(x, y - 0.04), color, '#121f34');
    const roof = polygon([
      pos(x - w / 2 - 0.08, y + 0.42), pos(x - w * 0.37, y + 0.72),
      pos(x + w * 0.37, y + 0.72), pos(x + w / 2 + 0.08, y + 0.42)
    ], color, '#20344f');
    const name = text(labels[index], 24, INK, pos(x, y + 0.20), w - 0.16);
    if (index === 1) return [body, roof, name];
    const window = rectangle(w * 0.23, 0.25, pos(x - w * 0.23, y - 0.18), color, '#24415c', 1, 0.03);
    const door = rectangle(w * 0.23, 0.34, pos(x + w * 0.21, y - 0.24), color, '#24415c', 1, 0.03);
    if (!medical || index === 0) return [body, roof, window, door, name];
    const crossX = x - w * 0.23;
    return [
      body, roof, window, door, name,
      line(pos(crossX - 0.08, y - 0.18), pos(crossX + 0.08, y - 0.18), GREEN, 2.5),
      line(pos(crossX, y - 0.26), pos(crossX, y - 0.10), GREEN, 2.5)
    ];
  }

  function slots(capacity, used) {
    const y = hubY * sy - 0.23;
    const pitch = Math.min(0.42, (hubWidth - 0.22) / capacity);
    return Array.from({ length: capacity }, (_, i) => {
      const at = pos((i - (capacity - 1) / 2) * pitch, y);
      if (i < used) return crate(at, ORANGE, pitch * 0.75);
      return rectangle(pitch * 0.75, pitch * 0.75, at, MUTED, CARD, 0.35, 0.04);
    });
  }

  function cargo(index, count, color) {
    const x = index === 0 ? -spread : spread;
    return Array.from({ length: count }, (_, i) =>
      crate(point(x + (i - (count - 1) / 2) * 0.35, nodeY - 0.79), color));
  }

  // Blue is physical direct transport. Dashed violet arrows change the plan.
  const directInset = width * 0.22;
  const left = -spread + width / 2 + 0.07;
  const right = spread - width / 2 - 0.07;
  const routes = {
    direct: { from: [-spread + directInset, 0.97], to: [spread - directInset, 0.97], crest: 1.96, color: BLUE },
    reverse: { from: [spread - width / 2, 0.51], to: [-spread + width / 2, 0.51], crest: 0.99, color: VIOLET, dashed: true },
    first: { from: [left, 0.13], to: [-hubWidth / 2 - 0.05, hubY - 0.05], color: ORANGE },
    second: { from: [hubWidth / 2 + 0.05, hubY - 0.05], to: [right, 0.13], color: ORANGE },
    backFirst: { from: [-hubWidth / 2 - 0.05, hubY - 0.05], to: [left, 0.13], color: VIOLET, dashed: true },
    backSecond: { from: [right, 0.13], to: [hubWidth / 2 + 0.05, hubY - 0.05], color: VIOLET, dashed: true }
  };

  function routePoint(route, t) {
    const [x0, y0] = route.from;
    const [x1, y1] = route.to;
    const bump = route.crest === undefined ? 0 : 4 * t * (1 - t) * (route.crest - y0);
    return point(x0 + t * (x1 - x0), y0 + t * (y1 - y0) + bump);
  }

  function routeArrow(name) {
    const route = routes[name];
    const segmentCount = route.crest ? 24 : 10;
    const parts = [];
    for (let i = 0; i < segmentCount - 1; i++) {
      const start = i / segmentCount;
      const end = (i + (route.dashed ? 0.58 : 1.01)) / segmentCount;
      parts.push(line(routePoint(route, start), routePoint(route, end), route.color, 3.5));
    }
    const end = routePoint(route, 1);
    if (!route.dashed) parts.push(line(routePoint(route, (segmentCount - 1) / segmentCount), end, route.color, 3.5));
    const before = routePoint(route, 0.94);
    const angle = Math.atan2(end[1] - before[1], end[0] - before[0]);
    const baseX = end[0] - 0.22 * Math.cos(angle);
    const baseY = end[1] - 0.22 * Math.sin(angle);
    parts.push(polygon([
      end, pos(baseX - 0.10 * Math.sin(angle), baseY + 0.10 * Math.cos(angle)),
      pos(baseX + 0.10 * Math.sin(angle), baseY - 0.10 * Math.cos(angle))
    ], route.color, route.color));
    return [group(...parts)];
  }

  function tag(label, at, w, color, size = 22) {
    return [
      rectangle(w, 0.44, at, color, '#111c30'),
      text(label, size, color, at, w - 0.14)
    ];
  }

  const branchX = (Math.abs(left) + hubWidth / 2) / 2;
  function price(name, label) {
    const color = routes[name].color;
    if (name === 'direct') return tag(label, point(0, 2.18), P ? 3.05 : 3.45, color);
    if (name === 'reverse') return tag(label, point(0, 0.52), P ? 3.05 : 3.45, color);
    const leftSide = name === 'first' || name === 'backFirst';
    return tag(label, point((leftSide ? -1 : 1) * branchX, -0.84), P ? 1.62 : 2.65, color, P ? 18 : 22);
  }

  function value(name, label) {
    const colorsByNode = { depot: BLUE, hub: ORANGE, shop: GOLD };
    const at = {
      depot: point(-spread, -1.01),
      hub: point(0, -1.82),
      shop: point(spread, -1.01)
    };
    return tag(label, at[name], 0.83, colorsByNode[name], 24);
  }

  const panelY = -2.69 * sy;
  const panelWidth = P ? 7.16 : 9.7;
  function note(label, tone = '') {
    const color = colors[tone] || GOLD;
    return [
      rectangle(panelWidth, 0.79, pos(0, panelY), color),
      text(label, P ? 34 : 40, color, pos(0, panelY), panelWidth - 0.58)
    ];
  }

  // Adapted from V1 step 07. Fade twelve dots over the silent sentence.
  function turnCard(line1, line2) {
    const cx = 0, cy = P ? -4.59 : -2.54;
    const w = P ? 7.16 : 9.7, h = P ? 2.22 : 1.61;
    const bg = rectangle(w, h, pos(cx, cy), GOLD, CARD, 1, 0.22);
    const textX = cx - 0.4;
    const head = text('YOUR TURN', 25, GOLD, pos(textX, cy + 0.50), w - 2);
    const a = text(line1, 36, INK, pos(textX, cy + 0.07), w - 2);
    const b = text(line2, 36, INK, pos(textX, cy - 0.40), w - 2);
    const r = 0.29, ry = cy, rx = cx + w / 2 - 0.68;
    const track = new M.Circle({ radius: r, color: GRID, strokeWidth: 1.5 });
    track.moveTo(pos(rx, ry));
    const dots = Array.from({ length: 12 }, (_, k) => {
      const angle = Math.PI / 2 - k * Math.PI / 6;
      const d = new M.Circle({ radius: 0.043, color: GOLD, strokeWidth: 0 });
      d.setFill(GOLD, 1);
      d.moveTo(pos(rx + r * Math.cos(angle), ry + r * Math.sin(angle)));
      return d;
    });
    return { parts: [bg, head, a, b, track], dots };
  }

  function queueRemove(key, animations, duration) {
    const parts = objects.get(key) || [];
    for (const part of parts) animations.push(new M.FadeOut(part, { runTime: duration }));
    objects.delete(key);
  }

  function queueSet(key, parts, animations, duration) {
    queueRemove(key, animations, duration);
    objects.set(key, parts);
    for (const part of parts) animations.push(new M.FadeIn(part, { runTime: duration }));
  }

  // A moving crate follows the same curve as its arrow.
  async function ship(names, count, duration) {
    const color = routes[names[0]].color;
    const tokens = Array.from({ length: count }, (_, k) => {
      const at = routePoint(routes[names[0]], 0);
      return crate(pos(at[0] + (k - (count - 1) / 2) * 0.26, at[1] - 0.06), color, 0.23);
    });
    await play(...tokens.map(token => new M.FadeIn(token, { runTime: duration * 0.10 })));
    const segments = 6;
    for (const name of names) {
      for (let j = 1; j <= segments; j++) {
        const at = routePoint(routes[name], j / segments);
        await play(...tokens.map((token, k) =>
          new M.Transform(token, crate(pos(at[0] + (k - (count - 1) / 2) * 0.26, at[1] - 0.06), color, 0.23), {
            runTime: duration * 0.77 / (names.length * segments)
          })));
      }
    }
    await play(...tokens.map(token => new M.FadeOut(token, { runTime: duration * 0.13 })));
  }

  let card = null;
  for (const [i, commands] of beats.entries()) {
    await until(S(i));
    const available = Math.max(0.05, E(i) - S(i) - 0.08);
    const duration = Math.min(0.48, available * 0.20);
    const animations = [];
    const emphasis = [];
    let travel = null;
    if (commands.some(([action]) => action === 'exercise')) {
      const countdownTime = Math.max(0.05, E(i) - S(i) - 0.04);
      await play(new M.LaggedStart(card.dots.map(d => new M.FadeOut(d)), { lagRatio: 1, runTime: countdownTime }));
      continue;
    }

    if (objects.has('exercise')) queueRemove('exercise', animations, duration);
    for (const [action, key, ...args] of commands) {
      switch (action) {
        case 'building':
          queueSet(key, building(['depot', 'hub', 'shop'].indexOf(key)), animations, duration);
          break;
        case 'cargo':
          queueSet(key + 'Cargo', cargo(key === 'depot' ? 0 : 2, args[0], colors[args[1]] || GOLD), animations, duration);
          break;
        case 'route':
          queueSet(key, routeArrow(key), animations, duration);
          break;
        case 'price':
          queueSet(key + 'Price', price(key, args[0]), animations, duration);
          break;
        case 'value':
          queueSet(key + 'Value', value(key, args[0]), animations, duration);
          break;
        case 'slots':
          queueSet('slots', slots(key, args[0]), animations, duration);
          break;
        case 'note':
          queueSet('note', note(key, args[0]), animations, duration);
          break;
        case 'hide':
          queueRemove(key, animations, duration);
          break;
        case 'focus':
          emphasis.push(...(objects.get(key) || []));
          break;
        case 'ship':
          travel = [key.split('+'), args[0]];
          break;
      }
    }

    for (const part of new Set(emphasis)) {
      if (animations.every(animation => animation.mobject !== part)) {
        animations.push(new M.Indicate(part, { runTime: Math.min(0.65, available * 0.35), scaleFactor: 1.035 }));
      }
    }
    const leaving = animations.filter(animation => animation instanceof M.FadeOut);
    const arriving = animations.filter(animation => !(animation instanceof M.FadeOut));
    if (leaving.length) await play(...leaving);
    if (arriving.length) await play(...arriving);
    if (travel) await ship(...travel, Math.min(1.65, available * 0.41));

    const exercise = beats[i + 1]?.find(([action]) => action === 'exercise');
    if (exercise) {
      card = turnCard(exercise[1], exercise[2]);
      const fadeTime = Math.min(0.34, available * 0.20);
      await until(Math.max(S(i), Math.min(E(i), S(i + 1)) - 2 * fadeTime - 0.04));
      const removeNote = [];
      queueRemove('note', removeNote, fadeTime);
      if (removeNote.length) await play(...removeNote);
      const introduceCard = [];
      queueSet('exercise', card.parts, introduceCard, fadeTime);
      for (const dot of card.dots) introduceCard.push(new M.FadeIn(dot, { runTime: fadeTime }));
      await play(...introduceCard);
    }
  }

  const last = beats.length - 1;
  const fade = Math.min(0.48, (E(last) - S(last)) * 0.30);
  await until(E(last) - fade - 0.025);
  const closing = [];
  for (const key of objects.keys()) queueRemove(key, closing, fade);
  await play(...closing);
}
