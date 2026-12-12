// STEP 01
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

  const gx = P ? 0 : -3.4;
  const gy = P ? 1.02 : center;
  const pitch = P ? 0.558 : 0.382;
  const gridSize = pitch * 10;
  const statX = P ? 0 : 2.35;
  const statY = P ? -3.12 : -0.42;
  const statWidth = P ? 6.08 : 6.37;

  function tileGroup(first, end, color) {
    const tiles = [];
    for (let k = first; k < end; k++) {
      const x = gx + (k % 10 - 4.5) * pitch;
      const y = gy + (4.5 - Math.floor(k / 10)) * pitch;
      const tile = new M.RoundedRectangle({ width: pitch * 0.79, height: pitch * 0.79, cornerRadius: 0.045, color, strokeWidth: 0 });
      tile.setFill(color, 1);
      tile.moveTo(point(x, y));
      tiles.push(tile);
    }
    return new M.VGroup(...tiles);
  }

  function gridOutline(rows, color) {
    const height = pitch * rows;
    return box(gx, gy + (gridSize - height) / 2, gridSize + 0.095, height + 0.095, color, C.bg, 0, 2.6);
  }

  const gridStatus = (title, value, color) => readout(title, value, color, statX, statY, statWidth);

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

  function valve(x, y, scale = 1) {
    const shell = box(x, y, 1.15 * scale, 0.64 * scale, BLUE, '#1b3356');
    const left = x - 0.37 * scale;
    const right = x + 0.37 * scale;
    const rise = 0.2 * scale;
    return new M.VGroup(shell,
      line(left, y - rise, right, y + rise, C.cyan, 3),
      line(left, y + rise, right, y - rise, C.cyan, 3),
      line(x, y, x, y + 0.57 * scale, C.cyan, 3),
      line(x - 0.27 * scale, y + 0.57 * scale, x + 0.27 * scale, y + 0.57 * scale, C.cyan, 4),
      label('VALVE', x, y - 0.65 * scale, P ? 16 : 19, C.ink, 1.7 * scale));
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

  const sy = P ? 2.3 : 0.65;
  const valveY = P ? -0.86 : sy;
  const endX = P ? 2.94 : 5.38;
  const pumpX = P ? -1.4 : -1.75;
  const valveX = -pumpX;
  const seriesPipe = P ? [
    [[-endX, sy], [pumpX - 0.72, sy]],
    [[pumpX + 0.72, sy], [0.04, sy]],
    [[0.04, sy], [0.04, valveY]],
    [[0.04, valveY], [valveX - 0.58, valveY]],
    [[valveX + 0.58, valveY], [endX, valveY]]
  ] : [
    [[-endX, sy], [pumpX - 0.72, sy]],
    [[pumpX + 0.72, sy], [valveX - 0.58, sy]],
    [[valveX + 0.58, sy], [endX, sy]]
  ];
  const pipe = () => traces(seriesPipe, BLUE, 13);
  const current = () => flowMarks(seriesPipe.filter(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.55));
  const driver = pump(pumpX, sy);
  const gate = valve(valveX, valveY);

  const tankX = -endX + (P ? 0.53 : 0.86);
  const tankY = sy + 0.92;
  const tankW = P ? 1.02 : 1.45;
  const station = new M.VGroup(
    box(tankX, tankY, tankW, 1.16, BLUE, '#102744'),
    box(tankX, tankY - 0.19, tankW - 0.21, 0.47, BLUE, BLUE, 0.65, 0),
    line(tankX, tankY - 0.58, tankX, sy, BLUE, 7),
    label('WATER', tankX, tankY + 0.23, 15, C.ink, tankW - 0.12),
    box(endX, valveY, 0.16, 0.33, BLUE, STEEL),
    dot(endX - 0.05, valveY - 0.29, 0.077, BLUE),
    dot(endX - 0.05, valveY - 0.53, 0.049, BLUE)
  );
  const all = gridOutline(10, C.amber);
  const working = gridOutline(9, C.green);
  const lastRow = tileGroup(90, 100, C.green);
  const survivors = tileGroup(0, 90, C.green);
  const flow = current();

  await until(S(0));
  await change([['stage', stage], ['station', station], ['pipe', pipe()], ['pump', driver], ['valve', gate]]);
  await change([['flow', flow]]);
  await until(S(1));
  await change([['status', readout('WATER THROUGHOUT', 'Start → End of shift', BLUE)]], [pulse(flow, C.cyan)]);
  await until(S(2));
  await change([['status', readout('ONE PIECE OF EQUIPMENT', 'Does it survive?', C.amber)]], [pulse(driver)]);
  await until(S(3));
  await change([['station', null], ['pipe', null], ['pump', null], ['valve', null], ['flow', null],
    ['survivors', survivors], ['lastRow', lastRow], ['status', gridStatus('START OF SHIFT', '100 working', C.green)]]);
  await until(S(4));
  await change([['lastRow', tileGroup(90, 100, STEEL)], ['status', gridStatus('END OF SHIFT', '90 working · 10 failed', C.green)]]);
  await until(S(5));
  await change([['outline', all], ['status', gridStatus('WHICH STARTING GROUP?', '90 ÷ ?', C.amber)]]);
  await until(S(6));
  await change([['status', gridStatus('ALL STARTING PIECES', '90 ÷ 100', C.amber)]], [pulse(all)]);
  await until(S(7));
  await change([['status', gridStatus('ONE-SHIFT SURVIVAL', '90 ÷ 100 = 0.90 = 90%', C.green)]]);
  await until(S(8));
  await change([['status', gridStatus('PUMP · VALVE · SPARE PUMP', '0.90 each', C.cyan)]]);
  await until(S(9));
  await change([['status', gridStatus('ONE-SHIFT RELIABILITY', 'Chance of surviving', C.cyan)]]);
  await until(S(10));
  await change([['status', gridStatus('ONE-SHIFT RELIABILITY', '0.90 = 9 in 10', C.green)]], [pulse(survivors, C.green)]);
  await until(S(11));
  await change([['outline', working], ['status', gridStatus('INTO SHIFT TWO', '90 still working', C.green)]]);
  await finish(11);
}
