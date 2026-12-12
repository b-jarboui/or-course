// STEP 05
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
  const mainFlow = () => flowMarks(mainRoute.slice(1, 3));
  const spareFlow = () => flowMarks(spareRoute.slice(1, 3));
  const outerFlow = () => flowMarks([...input, ...output]);
  const branchPorts = () => new M.VGroup(
    box(-endX, mid, 0.17, 0.35, BLUE, STEEL),
    box(endX, mid, 0.17, 0.35, BLUE, STEEL)
  );

  const feedX = P ? -1.6 : -2.52;
  const splitX = -0.50;
  const mainPort = upper - 0.4;
  const sparePort = lower + 0.4;
  const feedSegments = [
    [[feedX + 0.38, mid], [splitX, mid]],
    [[splitX, mid], [splitX, mainPort]],
    [[splitX, mid], [splitX, sparePort]]
  ];
  const fullPipe = [...mainRoute, ...spareRoute, ...input, ...output];
  const supply = () => new M.VGroup(
    box(feedX, mid, 0.76, 0.56, C.amber, '#473714'),
    label('±', feedX, mid + 0.025, 25, C.amber, 0.55, true)
  );

  const status = (title, value, color) => readout(title, value, color);
  function powerDiagram(powerOn) {
    const water = traces(fullPipe, powerOn ? BLUE : STEEL, 11);
    const pp = powerOn ? C.amber : '#927445';
    const objects = [
      water, branchPorts(), traces(feedSegments, pp, 5), supply(),
      pump(0, upper, 1, 'MAIN PUMP', true), pump(0, lower, 1, 'SPARE PUMP')
    ];
    if (powerOn) objects.push(mainFlow(), spareFlow(), outerFlow());
    else objects.push(fault(feedX + 0.66, mid));
    return new M.VGroup(...objects);
  }

  function polygon(vertices, color, opacity = 1, strokeWidth = 2) {
    const m = new M.Polygon({ vertices: vertices.map(([x, y]) => point(x, y)), color, strokeWidth });
    m.setFill(color, opacity);
    return m;
  }

  const lampX = P ? 1.98 : 3.48;
  const lampY = P ? 1.38 : 0.99;
  const bookY = P ? -0.67 : -0.24;

  function lamp(side, lit) {
    const x = side * lampX;
    const dx = -side;
    const shade = x + dx * 0.46;
    const light = lit ? C.amber : STEEL;
    const beamEnd = dx * 0.52 + shade * 0.28;
    const beamEdge = -dx * 0.83;
    const beam = lit ? [
      polygon([[shade - 0.23, lampY - 0.05], [shade + 0.25, lampY - 0.05],
        [Math.max(beamEnd, beamEdge), bookY + 0.13], [Math.min(beamEnd, beamEdge), bookY + 0.13]], C.amber, 0.15, 0)
    ] : [];
    return new M.VGroup(...beam,
      box(x, bookY - 0.19, 1.17, 0.22, BLUE, '#1b3356'),
      line(x, bookY - 0.07, x, lampY + 0.22, BLUE, 5),
      line(x, lampY + 0.22, shade, lampY + 0.22, BLUE, 5),
      dot(shade, lampY - 0.06, 0.135, light),
      polygon([[shade - 0.47, lampY - 0.035], [shade + 0.47, lampY - 0.035],
        [shade + 0.24, lampY + 0.36], [shade - 0.24, lampY + 0.36]], BLUE),
      line(shade - 0.43, lampY - 0.035, shade + 0.43, lampY - 0.035, light, 4)
    );
  }

  function readingCase(leftOn, rightOn) {
    const paper = leftOn || rightOn ? '#fff0be' : '#7785a5';
    const pages = new M.VGroup(
      polygon([[-1.06, bookY + 0.21], [-0.45, bookY + 0.31], [0, bookY + 0.16], [0, bookY - 0.37], [-1.06, bookY - 0.25]], paper),
      polygon([[0, bookY + 0.16], [0.45, bookY + 0.31], [1.06, bookY + 0.21], [1.06, bookY - 0.25], [0, bookY - 0.37]], paper),
      line(0, bookY + 0.16, 0, bookY - 0.37, '#425773', 2),
      ...[0.08, -0.04, -0.16].flatMap(dy => [
        line(-0.88, bookY + dy + 0.04, -0.22, bookY + dy, '#8a795b', 2),
        line(0.22, bookY + dy, 0.88, bookY + dy + 0.04, '#8a795b', 2)
      ])
    );
    return new M.VGroup(
      line(-endX, bookY - 0.4, endX, bookY - 0.4, STEEL),
      lamp(-1, leftOn), lamp(1, rightOn), pages
    );
  }

  const darkStation = powerDiagram(false);
  await until(S(0));
  await change([['stage', stage], ['illustration', powerDiagram(true)]]);
  const feedHighlight = box(feedX, mid, 0.95, 0.73, C.amber, C.bg, 0);
  await change([['feedHighlight', feedHighlight]]);
  await change([], [pulse(feedHighlight)]);
  await change([['illustration', darkStation], ['feedHighlight', null],
    ['status', status('SHARED POWER LOST', 'Both water paths stop', C.amber)]]);
  await until(S(1));
  await change([['illustration', powerDiagram(true)], ['status', status('POWER THROUGHOUT THE SHIFT', '100% − 5% = 95%', C.amber)]]);
  await until(S(2));
  await change([['status', status('WITH POWER AVAILABLE', '99% pump-pair survival', C.cyan)]]);
  await until(S(3));
  await change([['status', status('POWER AND A WORKING PUMP', '0.95 × 0.99', C.cyan)]]);
  await until(S(4));
  await change([['status', status('95 × (100 − 1)', '9500 − 95 = 9405', C.amber)]]);
  await until(S(5));
  await change([['status', status('STATION RELIABILITY', '9405 / 10000 = 0.9405 = 94.05%', C.green)]]);
  await until(S(6));
  await change([['status', null], ['illustration', readingCase(true, true)]]);
  await change([['illustration', readingCase(true, false)],
    ['status', status('INDEPENDENT BATTERY LAMPS', 'Each fails 1 time in 5', C.amber)]]);
  await until(S(7));
  await change([['illustration', readingCase(false, false)], ['status', status('BOTH LAMPS GO DARK', '1/5 × 1/5 = 1/25 = 4%', C.pink)]]);
  await until(S(8));
  await change([['illustration', readingCase(false, true)], ['status', status('AT LEAST ONE LAMP STAYS LIT', '100% − 4% = 96%', C.green)]]);
  await until(S(9));
  await change([['illustration', powerDiagram(true)], ['status', status('TRACE THE SYSTEM', 'Power AND either pump', C.cyan)]]);
  await until(S(10));
  await change([['status', status('REWIRE THE PUMPS', 'Which failure stops the flow?', C.amber)]]);
  await until(S(11));
  await change([['status', status('PRACTISE IN THE APPLICATION', 'Link in the description', C.cyan)]]);
  await finish(11);
}
