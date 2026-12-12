// STEP 04
export default async function (L) {
  const { M, S, E, until, play, T, P, C } = L;
  const BLUE = '#72b7ff';
  const STEEL = '#435479';
  const W = P ? 7.1 : 12.4;
  const H = P ? 8.8 : 4.8;
  const center = -0.25;
  const point = (x, y) => [x, y, 0];

  function box(x, y, w, h, edge = C.line, fill = C.card, opacity = 1, strokeWidth = 2) {
    const shape = new M.RoundedRectangle({ width: w, height: h, cornerRadius: 0.14, color: edge, strokeWidth });
    shape.setFill(fill, opacity);
    shape.moveTo(point(x, y));
    return shape;
  }

  function label(text, x, y, size, color = C.ink, maxWidth = W - 0.75, mono = false) {
    const m = T(text, size, color, mono, true);
    const width = m.getWidth();
    if (width > maxWidth) m.scale(maxWidth / width);
    m.moveTo(point(x, y));
    return m;
  }

  function dot(x, y, radius, color) {
    const m = new M.Circle({ radius, color, strokeWidth: 0 });
    m.setFill(color, 1);
    m.moveTo(point(x, y));
    return m;
  }

  function line(x1, y1, x2, y2, color, strokeWidth = 3) {
    return new M.Line({ start: point(x1, y1), end: point(x2, y2), color, strokeWidth });
  }

  const stage = box(0, center, W, H);
  const live = new Map();
  const appear = (m, runTime = 0.34) => new M.FadeIn(m, { runTime });
  const vanish = (m, runTime = 0.26) => new M.FadeOut(m, { runTime });

  async function change(entries, accents = []) {
    const outgoing = entries.flatMap(([key]) => live.has(key) ? [vanish(live.get(key))] : []);
    if (outgoing.length) await play(...outgoing);
    const incoming = [];
    for (const [key, m] of entries) {
      if (m) {
        live.set(key, m);
        incoming.push(appear(m));
      } else {
        live.delete(key);
      }
    }
    if (incoming.length || accents.length) await play(...incoming, ...accents);
  }

  const pulse = (m, color = C.amber) => new M.Indicate(m, { color, scaleFactor: 1.035, runTime: 0.6 });
  async function finish(i) {
    await until(Math.max(S(i) + 0.8, E(i) - 0.42));
    await play(...Array.from(live.values(), m => vanish(m, 0.38)));
  }

  function readout(title, value, color = C.cyan, x = 0, y = P ? -3.14 : -1.72, w = P ? 6.05 : 8.1) {
    return new M.VGroup(
      box(x, y, w, 1.24, color, C.bg, 0.96),
      label(title, x, y + 0.32, 17, color, w - 0.42),
      label(value, x, y - 0.16, 34, C.ink, w - 0.48, true)
    );
  }

  function pump(x, y, scale = 1, name = 'PUMP', labelAbove = false) {
    const shell = box(x, y, 1.43 * scale, 0.82 * scale, BLUE, '#1b3356');
    const hub = dot(x, y, 0.24 * scale, C.cyan);
    const core = dot(x, y, 0.065 * scale, '#1b3356');
    const blades = Array.from({ length: 3 }, (_, k) => {
      const angle = k * Math.PI * 2 / 3;
      return line(x + Math.cos(angle) * 0.09 * scale, y + Math.sin(angle) * 0.09 * scale,
        x + Math.cos(angle + 0.32) * 0.19 * scale, y + Math.sin(angle + 0.32) * 0.19 * scale, '#1b3356', 2.8);
    });
    return new M.VGroup(shell, hub, core, ...blades,
      label(name, x, y + (labelAbove ? 0.66 : -0.68) * scale, P ? 16 : 19, C.ink, 2.2 * scale));
  }

  function traces(segments, color, weight) {
    const pieces = segments.flatMap(([a, b]) => [
      line(...a, ...b, color, weight),
      dot(...a, weight * 0.005, color),
      dot(...b, weight * 0.005, color)
    ]);
    return new M.VGroup(...pieces);
  }

  function flowMarks(segments) {
    return new M.VGroup(...segments.flatMap(([a, b]) => {
      const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
      const length = Math.hypot(dx, dy);
      const [ux, uy] = [dx / length, dy / length];
      const count = Math.max(1, Math.floor(length / 1.05));
      return Array.from({ length: count }, (_, i) => {
        const share = (i + 1) / (count + 1);
        const x = a[0] + dx * share, y = a[1] + dy * share;
        return new M.VGroup(
          line(x - 0.14 * ux - 0.09 * uy, y - 0.14 * uy + 0.09 * ux, x, y, C.cyan, 3),
          line(x - 0.14 * ux + 0.09 * uy, y - 0.14 * uy - 0.09 * ux, x, y, C.cyan, 3)
        );
      });
    }));
  }

  function fault(x, y) {
    return new M.VGroup(
      dot(x, y, 0.27, C.bg),
      line(x - 0.13, y - 0.13, x + 0.13, y + 0.13, C.pink, 5),
      line(x - 0.13, y + 0.13, x + 0.13, y - 0.13, C.pink, 5)
    );
  }

  const junction = P ? 2.18 : 3.85;
  const endX = P ? 3.08 : 5.47;
  const upper = P ? 2.05 : 1.24;
  const lower = P ? -0.62 : -0.12;
  const mid = (upper + lower) / 2;
  const input = [[[-endX, mid], [-junction, mid]]];
  const output = [[[junction, mid], [endX, mid]]];
  function route(y) {
    return [
      [[-junction, mid], [-junction, y]],
      [[-junction, y], [-0.72, y]],
      [[0.72, y], [junction, y]],
      [[junction, y], [junction, mid]]
    ];
  }

  const mainRoute = route(upper);
  const spareRoute = route(lower);
  const branchPipe = () => traces([...mainRoute, ...spareRoute, ...input, ...output], BLUE, 12);
  const mainFlow = () => flowMarks(mainRoute.slice(1, 3));
  const spareFlow = () => flowMarks(spareRoute.slice(1, 3));
  const outerFlow = () => flowMarks([...input, ...output]);
  const branchPorts = () => new M.VGroup(
    box(-endX, mid, 0.17, 0.35, BLUE, STEEL),
    box(endX, mid, 0.17, 0.35, BLUE, STEEL)
  );

  // The V1 practice card and its twelve-dot countdown.
  function turnCard(cx, cy, w, h, line1, line2) {
    const bg = box(cx, cy, w, h, C.amber, C.card, 0.98, 2.2);
    const head = label('YOUR TURN', cx, cy + h / 2 - 0.46, 27, C.amber, w - 0.6);
    const a = label(line1, cx, cy + 0.38, 36, C.ink, w - 0.64, true);
    const b = label(line2, cx, cy - 0.32, 36, C.ink, w - 0.64, true);
    const r = 0.29;
    const ry = cy - h / 2 + 0.5;
    const track = new M.Circle({ radius: r, color: STEEL, strokeWidth: 1.5 });
    track.moveTo(point(cx, ry));
    const dots = Array.from({ length: 12 }, (_, k) => {
      const angle = Math.PI / 2 - k * Math.PI / 6;
      return dot(cx + r * Math.cos(angle), ry + r * Math.sin(angle), 0.055, C.amber);
    });
    return { body: new M.VGroup(bg, head, a, b, track), dots };
  }

  async function showTurn(card, i, clear = ['status'], lead = 0.45) {
    await change(clear.map(key => [key, null]));
    live.set('turn', card.body);
    await play(appear(card.body, 0.19), ...card.dots.map(d => appear(d, 0.19)));
    const duration = Math.max(0.5, E(i) - S(i) - lead);
    await play(new M.LaggedStart(card.dots.map(d => vanish(d)), { lagRatio: 1, runTime: duration }));
  }

  const diagramEntries = () => [
    ['pipe', branchPipe()], ['ports', branchPorts()], ['main', pump(0, upper, 1, 'MAIN PUMP')],
    ['spare', pump(0, lower, 1, 'SPARE PUMP')]
  ];
  const diagramKeys = ['pipe', 'ports', 'main', 'spare', 'mainFlow', 'spareFlow', 'outerFlow', 'fault'];
  const clearDiagram = () => diagramKeys.map(key => [key, null]);
  const ticket = (title, value, color) => readout(title, value, color);
  const practice = turnCard(P ? 0 : 3.12, P ? -2.96 : center, P ? 6.3 : 5.35, P ? 2.85 : 3.1,
    'Both pumps fail?', '0.10 × 0.10 = ?');

  function practicePipe() {
    const diagram = new M.VGroup(branchPipe(), branchPorts(), mainFlow(), spareFlow(),
      pump(0, upper, 1, 'MAIN PUMP'), pump(0, lower, 1, 'SPARE PUMP'));
    diagram.scale(0.53);
    diagram.moveTo(point(-3.03, center));
    return diagram;
  }

  await until(S(0));
  await change([['stage', stage], ...diagramEntries(), ['mainFlow', mainFlow()], ['spareFlow', spareFlow()], ['outerFlow', outerFlow()]]);
  await until(S(1));
  await change([['spareFlow', null], ['fault', fault(0, lower)],
    ['status', ticket('MAIN PUMP STILL WORKS', 'Water keeps moving', BLUE)]]);
  await until(S(2));
  await change([['mainFlow', null], ['spareFlow', spareFlow()], ['fault', fault(0, upper)],
    ['status', ticket('PARALLEL · SPARE PUMP WORKS', 'Water keeps moving', BLUE)]]);
  await until(S(3));
  await change([['fault', null], ['mainFlow', mainFlow()],
    ['status', ticket('FAILURE CHANCE PER PUMP', '1 − 0.90 = 0.10', C.pink)]]);
  await until(S(4));
  await change([['status', ticket('INDEPENDENT PUMP FAILURES', 'What if both fail?', C.amber)]]);
  await until(S(5));
  if (!P) await change([...clearDiagram(), ['status', null], ['practicePipe', practicePipe()]]);
  await showTurn(practice, 5, ['status'], P ? 0.45 : 0.79);
  await until(S(6));
  const loss = new M.VGroup(fault(0, upper), fault(0, lower));
  const inactive = traces([...mainRoute, ...spareRoute, ...input, ...output], STEEL, 12);
  await change([['turn', null], ['practicePipe', null], ['mainFlow', null], ['spareFlow', null], ['outerFlow', null],
    ['pipe', inactive], ['ports', branchPorts()], ['main', pump(0, upper, 1, 'MAIN PUMP')],
    ['spare', pump(0, lower, 1, 'SPARE PUMP')], ['fault', loss],
    ['status', ticket('BOTH PUMPS FAIL', '0.10 × 0.10 = 0.01', C.pink)]]);
  await until(S(7));
  await change([], [pulse(loss, C.pink)]);
  await until(S(8));
  await change([['status', ticket('KEEPING THE FLOW', '1 − 0.01', C.cyan)]]);
  await until(S(9));
  await change([['fault', null], ['pipe', branchPipe()], ['mainFlow', mainFlow()], ['outerFlow', outerFlow()],
    ['status', ticket('AT LEAST ONE PUMP SURVIVES', '1 − 0.01 = 0.99 = 99%', C.green)]]);
  await until(S(10));
  await change([['status', ticket('INDEPENDENT PARALLEL PUMPS', '1 − (0.10 × 0.10)', C.cyan)]], [pulse(live.get('outerFlow'), C.cyan)]);
  await until(S(11));
  await change([['spareFlow', spareFlow()], ['status', ticket('NEXT · SHARED POWER', 'What if both need one feed?', C.amber)]]);
  await finish(11);
}
