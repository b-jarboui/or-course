// STEP 02
export default async function (L) {
  const { M, S, E, until, play, T, P } = L;
  const CYAN = '#38BDF8', GOLD = '#FBBF24', GREEN = '#4ADE80';
  const WHITE = '#F1F5F9', MUTED = '#94A3B8', PANEL = '#1E293B', BORDER = '#475569';
  const W = P ? 7 : 12.2;
  const H = P ? 8.8 : 4.55;
  const pos = (x, y) => [x, y, 0];
  const at = (i, part) => until(S(i) + part * (E(i) - S(i)));
  const live = new Set();

  function text(value, x, y, size, color = WHITE, width = W - 0.6) {
    const label = T(value, size, color, false, true);
    label.scale(Math.min(1, width / label.getWidth()));
    label.moveTo(pos(x, y));
    return label;
  }

  function box(x, y, width, height, color = BORDER, opacity = 0.96, fill = PANEL) {
    const item = new M.Rectangle({ width, height, color, strokeWidth: 2 });
    item.setFill(fill, opacity);
    item.moveTo(pos(x, y));
    return item;
  }

  function circle(x, y, radius, color, opacity = 0.96, fill = PANEL) {
    const item = new M.Circle({ radius, color, strokeWidth: 2 });
    item.setFill(fill, opacity);
    item.moveTo(pos(x, y));
    return item;
  }

  function arrow(x1, x2, y, color) {
    return new M.Arrow({ start: pos(x1, y), end: pos(x2, y), color, strokeWidth: 3, tipLength: 0.15 });
  }

  async function enter(parts, runTime = 0.38) {
    if (!parts.length) return;
    await play(...parts.map(item => new M.FadeIn(item, { runTime })));
    parts.forEach(item => live.add(item));
  }

  async function leave(parts, runTime = 0.29) {
    if (!parts.length) return;
    await play(...parts.map(item => new M.FadeOut(item, { runTime })));
    parts.forEach(item => live.delete(item));
  }

  const pulse = (parts, color = GOLD) => play(...parts.map(item => new M.Indicate(item, {
    color, scaleFactor: 1.06, runTime: 0.56
  })));

  const board = box(0, 0, W, H);
  const titleY = H * 0.39;
  const y = H * 0.11;
  const xs = [-0.39, -0.14, 0.11, 0.36].map(x => x * W);
  const r = P ? 0.36 : 0.57;
  const title = text('Customers at the desk', 0, titleY, 40, CYAN);
  const nodes = xs.map((x, i) => [circle(x, y, r, i < 2 ? CYAN : GOLD), text(String(i), x, y, 37, WHITE, r * 1.65)]);
  const more = text('…', W * 0.458, y, 32, MUTED, W * 0.06);
  const links = xs.slice(0, -1).map((x, i) => {
    const next = xs[i + 1];
    const middle = (x + next) / 2;
    return {
      right: [arrow(x + r + 0.07, next - r - 0.07, y + 0.17, CYAN), text('6', middle, y + 0.57, 26, CYAN, P ? 0.65 : 1)],
      left: [arrow(next - r - 0.07, x + r + 0.07, y - 0.17, GOLD), text(i ? '16' : '8', middle, y - 0.57, 26, GOLD, P ? 0.65 : 1)]
    };
  });
  const footerY = -H * 0.37;
  let footer = [];

  async function caption(value, color = WHITE) {
    await leave(footer);
    footer = [box(0, footerY, W * 0.88, H * 0.18, color), text(value, 0, footerY, 36, color, W * 0.82)];
    await enter(footer);
  }

  await until(S(0));
  await enter([board, title, ...nodes.flat(), more]);

  await until(S(1));
  await caption('M / M / 2', CYAN);
  await at(1, 0.42);
  await caption('Poisson arrivals / exponential service / 2 clerks', CYAN);

  await until(S(2));
  await enter(links.flatMap(link => link.right));
  await caption('Rates in customers per hour', CYAN);
  await at(2, 0.48);
  await enter(links.flatMap(link => link.left));

  await until(S(3));
  await pulse([...links[0].right, ...links[0].left]);
  await at(3, 0.42);
  await caption('P(0) × 6 = P(1) × 8');

  await until(S(4));
  await caption('P(1) = (6/8) × P(0)');
  await at(4, 0.42);
  await caption('P(1) = (3/4) × P(0)', CYAN);

  await until(S(5));
  await pulse([...links[1].right, ...links[1].left]);
  await at(5, 0.42);
  await caption('P(2) = (6/16) × P(1) = (3/8) × P(1)', GOLD);

  await until(S(6));
  await pulse([links[1].left[1], links[2].left[1]]);
  await caption('From state 2 onward, each chance is × 3/8', GOLD);

  await until(S(7));
  await leave(footer);
  footer = [];
  const tailY = y - (P ? 2.18 : 1.48);
  const ghosts = xs.slice(2).map(x => circle(x, y, r * 1.10, GOLD, 0.18, GOLD));
  await enter(ghosts);
  await at(7, 0.33);
  await play(...ghosts.map((item, index) => new M.Transform(item,
    circle(xs[index + 1], tailY, r * 1.10, GOLD, 0.18, GOLD), { runTime: 0.9 })));
  const matched = ['2 → 1', '3 → 2'].map((label, i) => text(label, xs[i + 1], tailY, 26, WHITE, 2 * r));
  const ratio = text('× 3/8', xs[0], tailY, 31, GOLD, W * 0.19);
  await enter([...matched, ratio]);

  await until(S(8));
  await leave([...live].filter(item => item !== board));
  const groupTitle = text('G = chance of 2 or more', 0, titleY, 37, GOLD);
  await enter([groupTitle]);
  await at(8, 0.15);
  await enter([text('G = (3/8) × P(1) + (3/8) × G', 0, H * 0.16, 40)]);
  await at(8, 0.47);
  await enter([text('(5/8) × G = (3/8) × P(1)', 0, -H * 0.06, 40)]);
  await at(8, 0.78);
  await enter([text('G = (3/5) × P(1)', 0, -H * 0.30, 46, GOLD)]);

  await until(S(9));
  await leave([...live].filter(item => item !== board));
  const barTitle = text('Relative chances', 0, titleY, 39, CYAN);
  const barWidth = W * 0.9;
  const barY = H * 0.08;
  const cellWidth = barWidth / 44;
  const trackHeight = H * 0.20;
  const track = box(0, barY, barWidth, trackHeight, BORDER, 0.82);
  await enter([barTitle, track]);

  const groups = [
    { start: 0, count: 20, label: 'Empty desk', share: '5/11', color: CYAN },
    { start: 20, count: 15, label: 'One busy', share: '15/44', color: GREEN },
    { start: 35, count: 9, label: 'Both busy', share: '9/44', color: GOLD }
  ].map(group => {
    const { start, count, label, color } = group;
    const x = -barWidth / 2 + (start + count / 2) * cellWidth;
    const width = count * cellWidth;
    const cells = Array.from({ length: count }, (_, i) => box(
      -barWidth / 2 + (start + i + 0.5) * cellWidth, barY, cellWidth * 0.88, trackHeight * 0.87, color, 0.40, color
    ));
    const labelObject = text(label, x, -H * 0.11, 26, color, width * 0.98);
    const total = text(String(count), x, barY, 37, WHITE, width * 0.88);
    return { ...group, x, width, cells, labelObject, total };
  });

  for (const [i, group] of groups.entries()) {
    await at(9, [0.12, 0.40, 0.68][i]);
    await enter([...group.cells, group.labelObject]);
    await enter([group.total], 0.24);
  }

  await until(S(10));
  await caption('20 + 15 + 9 = 44 pieces');
  const shares = groups.map(group => text(group.share, group.x, -H * 0.20, 33, WHITE, group.width * 0.9));
  await at(10, 0.38);
  await enter([shares[0]]);
  await at(10, 0.63);
  await enter([shares[1]]);
  await at(10, 0.80);
  await enter([shares[2]]);

  await until(S(11));
  await pulse([groups[1].labelObject], GREEN);
  await at(11, 0.25);
  await caption('An arrival can start if a clerk is free', GREEN);
  await at(11, 0.54);
  await caption('Chance an arrival has to wait = 9/44', GOLD);
  const last = groups[2];
  const delayed = box(last.x, barY, last.width, trackHeight, GOLD, 0);
  await enter([delayed]);
  await pulse([delayed, shares[2]]);

  await until(Math.max(S(11), E(11) - 0.38));
  await leave([...live], 0.38);
}
