// STEP 02
export default async function (L) {
    const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

    const WHITE = "#F1F5F9";
    const MUTED = "#94A3B8";
    const CYAN = "#38BDF8";
    const GREEN = "#4ADE80";
    const GOLD = "#FACC15";
    const ORANGE = "#FB923C";
    const PANEL = "#142235";
    const BORDER = "#334155";

    const W = P ? 6.9 : 11.8;
    const H = P ? 10.5 : 5.25;

    const X = x => x * W / 2;
    const Y = y => y * H / 2 + 0.08;
    const point = (x, y) => [X(x), Y(y), 0];

    let visible = [];

    function group(...items) {
        return new M.VGroup(...items.flat());
    }

    function text(value, x, y, size = 36, color = WHITE,
                  maxW = W * 0.94, maxH = H * 0.18) {
        const obj = new M.Text({ text: String(value), fontSize: size, color });
        const w = obj.getWidth();
        const h = obj.getHeight();
        const factor = Math.min(1, w > 0 ? maxW / w : 1, h > 0 ? maxH / h : 1);
        if (factor < 1) obj.scale(factor);
        obj.moveTo(point(x, y));
        return obj;
    }

    function rect(x, y, w, h, color = BORDER, fill = PANEL, opacity = 0.8) {
        const obj = new M.Rectangle({ width: w, height: h, color, strokeWidth: 2 });
        obj.setFill(fill, opacity);
        obj.moveTo(point(x, y));
        return obj;
    }

    function line(x1, y1, x2, y2, color = MUTED, width = 2) {
        return new M.Line({ start: point(x1, y1), end: point(x2, y2), color, strokeWidth: width });
    }

    function arrow(x1, y1, x2, y2, color = MUTED) {
        const a = point(x1, y1);
        const b = point(x2, y2);
        const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
        const r = 0.13;
        return group(
            new M.Line({ start: a, end: b, color, strokeWidth: 2.5 }),
            new M.Line({
                start: b,
                end: [b[0] - r * Math.cos(angle - 0.48), b[1] - r * Math.sin(angle - 0.48), 0],
                color, strokeWidth: 2.5
            }),
            new M.Line({
                start: b,
                end: [b[0] - r * Math.cos(angle + 0.48), b[1] - r * Math.sin(angle + 0.48), 0],
                color, strokeWidth: 2.5
            })
        );
    }

    function heading(value) {
        return text(value, 0, 0.87, 38, WHITE);
    }

    function footer(value, color = MUTED, size = 27) {
        return text(value, 0, -0.88, size, color);
    }

    async function replace(...items) {
        const next = items.flat();
        await play(
            ...visible.map(obj => new M.FadeOut(obj)),
            ...next.map(obj => new M.FadeIn(obj))
        );
        visible = next;
    }

    async function add(...items) {
        const next = items.flat();
        await play(...next.map(obj => new M.FadeIn(obj)));
        visible.push(...next);
    }

    async function swap(olds, news, ...anims) {
        const o = [].concat(olds).filter(Boolean);
        const n = [].concat(news).filter(Boolean);
        await play(
            ...o.map(obj => new M.FadeOut(obj)),
            ...n.map(obj => new M.FadeIn(obj)),
            ...anims
        );
        visible = visible.filter(obj => !o.includes(obj));
        visible.push(...n);
    }

    const ind = objs => [].concat(objs).map(obj => new M.Indicate(obj));

    // ---------- wiring timeline ----------
    const TL = {
        circY: P ? 0.32 : 0.38,
        axisY: P ? 0.02 : -0.08,
        dayY: P ? -0.04 : -0.18,
        nameY: P ? [-0.12, -0.20, -0.12] : [-0.36, -0.36, -0.36],
        capY: P ? -0.32 : -0.56,
        r: P ? 0.55 : 0.78
    };

    const px = d => P ? -0.86 + d * 0.215 : -0.84 + d * 0.21;
    const rUnits = TL.r / (H / 2);

    function timeline(caption, capColor) {
        const axisItems = [arrow(px(0) - 0.03, TL.axisY, px(8) + 0.06, TL.axisY, MUTED)];

        for (let d = 0; d <= 8; d++) {
            axisItems.push(
                line(px(d), TL.axisY - 0.015, px(d), TL.axisY + 0.015, MUTED, 2),
                text(d, px(d), TL.dayY, 24, MUTED)
            );
        }

        const axis = group(...axisItems);

        const specs = [
            [2, "Optimistic", GREEN],
            [4, "Most likely", GOLD],
            [6, "Pessimistic", ORANGE]
        ];

        const numbers = [];

        const markers = specs.map(([d, name, color], i) => {
            const circle = new M.Circle({ radius: TL.r, color, strokeWidth: 3 });
            circle.setFill(color, 0.14);
            circle.moveTo(point(px(d), TL.circY));

            const num = text(d, px(d), TL.circY, P ? 50 : 62, color, TL.r * 1.4);
            numbers.push(num);

            return group(
                line(px(d), TL.circY - rUnits, px(d), TL.axisY, color, 2.5),
                circle,
                num,
                text(name, px(d), TL.nameY[i], 30, color, P ? W * 0.28 : W * 0.17)
            );
        });

        const cap = text(caption, 0, TL.capY, P ? 32 : 30, capColor, W * 0.9);

        return { all: [axis, ...markers, cap], markers, numbers, cap };
    }

    function outline(d, color) {
        const s = 2 * TL.r + 0.35;
        return rect(px(d), TL.circY, s, s, color, PANEL, 0);
    }

    // 0 — Three estimates on the wiring timeline.
    await until(S(0));
    const tl = timeline("Wiring time (days)", MUTED);
    await replace(heading("Three estimates for the wiring time"), tl.all);

    // 1 — Which number should we use?
    await until(S(1));
    let foot = footer("Which number should we use for planning?", GOLD, 30);
    await add(foot);

    // 2 — Two days: too optimistic.
    await until(S(2));
    const box2 = outline(2, GREEN);
    let next = footer("Only 2 days  →  plan too optimistic", GREEN, 30);
    await swap([foot], [box2, next]);
    foot = next;

    // 3 — Six days: too pessimistic.
    await until(S(3));
    const box6 = outline(6, ORANGE);
    next = footer("Only 6 days  →  plan too pessimistic", ORANGE, 30);
    await swap([box2, foot], [box6, next]);
    foot = next;

    // 4 — An average of all three.
    await until(S(4));
    next = footer("We want an average of all three estimates", WHITE, 30);
    await swap([box6, foot], [next]);
    foot = next;

    // 5 — Look at the three numbers.
    await until(S(5));
    await play(...ind(tl.numbers));

    // 6 — Two, four and six days.
    await until(S(6));
    next = footer("2,  4  and  6 days", WHITE, 36);
    await swap([foot], [next]);
    foot = next;

    // 7 — More importance to the middle estimate.
    await until(S(7));
    next = footer("PERT gives more importance to the middle estimate", GOLD, 30);
    await swap([foot], [next], new M.Indicate(tl.markers[1]));
    foot = next;

    // 8 — Why?
    await until(S(8));
    next = footer("Why?", GOLD, 42);
    await swap([foot], [next]);
    foot = next;

    // 9 — Because it is the most likely time.
    await until(S(9));
    next = footer("Because 4 days is the most likely time", GOLD, 30);
    await swap([foot], [next], new M.Indicate(tl.markers[1]));
    foot = next;

    // 10 — Six equal boxes.
    await until(S(10));

    const tw = P ? W * 0.24 : W * 0.135;
    const th = 1.2;
    const tilePos = i => P
        ? [[-0.60, 0, 0.60][i % 3], i < 3 ? 0.56 : 0.30]
        : [-0.75 + i * 0.30, 0.46];

    const values = [2, 4, 4, 4, 4, 6];
    const colors = [GREEN, GOLD, GOLD, GOLD, GOLD, ORANGE];

    const boxes = values.map((v, i) => {
        const [x, y] = tilePos(i);
        return rect(x, y, tw, th, MUTED, PANEL, 0.6);
    });

    const tiles = values.map((v, i) => {
        const [x, y] = tilePos(i);
        return group(
            rect(x, y, tw, th, colors[i], colors[i], 0.16),
            text(v, x, y, 62, colors[i], tw * 0.8)
        );
    });

    foot = footer("Each box holds one estimate", MUTED, 30);
    await replace(heading("A weighted average: six equal boxes"), boxes, foot);

    // 11 — One box: optimistic 2.
    await until(S(11));
    next = footer("1 box: optimistic estimate 2", GREEN, 30);
    await swap([boxes[0], foot], [tiles[0], next]);
    foot = next;

    // 12 — Four boxes: most likely 4.
    await until(S(12));
    next = footer("4 boxes: most likely estimate 4", GOLD, 30);
    await swap([...boxes.slice(1, 5), foot], [...tiles.slice(1, 5), next]);
    foot = next;

    // 13 — Last box: pessimistic 6.
    await until(S(13));
    next = footer("1 box: pessimistic estimate 6", ORANGE, 30);
    await swap([boxes[5], foot], [tiles[5], next]);
    foot = next;

    // 14 — Average of the six boxes.
    await until(S(14));
    next = footer("Add the six boxes, then divide by six", WHITE, 30);
    await swap([foot], [next], ...ind(tiles));
    foot = next;

    const R = P
        ? { r16: [0, 0.08], r18: [0, -0.08], r24: [0, -0.24], r6: [0, -0.40], rDiv: [0, -0.56] }
        : { r16: [0, 0.06], r18: [-0.45, -0.22], r24: [0.45, -0.22], r6: [-0.45, -0.52], rDiv: [0.45, -0.52] };

    const rowW = P ? W * 0.9 : W * 0.42;
    const row = (key, value, color = WHITE, size = 44) =>
        text(value, R[key][0], R[key][1], size, color, rowW);

    // 15 — 4 × 4 = 16.
    await until(S(15));
    const r16 = row("r16", "4 × 4 = 16", GOLD);
    await swap([], [r16], ...ind(tiles.slice(1, 5)));

    // 16 — 2 + 16 = 18.
    await until(S(16));
    const r18 = row("r18", "2 + 16 = 18", WHITE);
    await swap([], [r18], new M.Indicate(tiles[0]));

    // 17 — 18 + 6 = 24.
    await until(S(17));
    const r24 = row("r24", "18 + 6 = 24", WHITE);
    await swap([], [r24], new M.Indicate(tiles[5]));

    // 18 — How many boxes?
    await until(S(18));
    next = footer("How many boxes do we have?", GOLD, 30);
    await swap([foot], [next], ...ind(tiles));
    foot = next;

    // 19 — 1 + 4 + 1 = 6.
    await until(S(19));
    const r6 = row("r6", "1 + 4 + 1 = 6 boxes", CYAN);
    await add(r6);

    // 20 — Divide 24 by 6.
    await until(S(20));
    const rDiv = row("rDiv", "24 ÷ 6", WHITE);
    await add(rDiv);

    // 21 — The answer is four days.
    await until(S(21));
    const rRes = row("rDiv", "24 ÷ 6 = 4 days", GOLD, 48);
    next = footer("The average is 4 days", GOLD, 32);
    await swap([rDiv, foot], [rRes, next]);
    foot = next;

    // 22 — The PERT mean.
    await until(S(22));
    const meanCard = group(
        rect(0, 0.40, W * 0.72, P ? H * 0.20 : H * 0.32, GOLD, GOLD, 0.08),
        text("PERT mean", 0, P ? 0.50 : 0.53, 36, GOLD),
        text("4 days", 0, P ? 0.31 : 0.27, 76, WHITE)
    );
    await replace(heading("The PERT mean"), meanCard);

    // 23 — Estimated average time.
    await until(S(23));
    await add(text("Mean = our estimated average time", 0, P ? -0.02 : -0.06, 32, WHITE, W * 0.9));

    // 24 — Must the electrician finish in four days?
    await until(S(24));
    await add(text("Must the electrician finish in 4 days?", 0, P ? -0.22 : -0.33, 34, WHITE, W * 0.9));

    // 25 — No: an average, not a promise.
    await until(S(25));
    const answer = text("No: an average, not a promise", 0, P ? -0.42 : -0.60, 40, GOLD, W * 0.9);
    await add(answer);

    // 26 — The general rule.
    await until(S(26));
    const ruleLabel = text("PERT mean =", 0, P ? 0.62 : 0.58, 42, WHITE);
    await replace(heading("The general rule"), ruleLabel);

    // 27 — Numerator: optimistic + 4 × most likely + pessimistic.
    await until(S(27));
    let numParts;
    if (P) {
        numParts = [
            text("Optimistic", 0, 0.44, 42, GREEN, W * 0.9),
            text("+ 4 × Most likely", 0, 0.30, 42, GOLD, W * 0.9),
            text("+ Pessimistic", 0, 0.16, 42, ORANGE, W * 0.9)
        ];
    } else {
        numParts = [
            text("Optimistic", -0.66, 0.26, 40, GREEN, W * 0.22),
            text("+  4 × Most likely  +", 0, 0.26, 40, GOLD, W * 0.40),
            text("Pessimistic", 0.66, 0.26, 40, ORANGE, W * 0.22)
        ];
    }
    await add(numParts);

    // 28 — Divide by six.
    await until(S(28));
    const fracLine = P ? line(-0.85, 0.06, 0.85, 0.06, WHITE, 2.5)
                       : line(-0.88, 0.08, 0.88, 0.08, WHITE, 2.5);
    const six = text("6", 0, P ? -0.06 : -0.12, 54, WHITE);
    await add(fracLine, six);

    // 29 — Most likely gets four times the weight.
    await until(S(29));
    const weightNote = footer("The most likely estimate gets 4 times the weight", GOLD, 30);
    await swap([], [weightNote], new M.Indicate(numParts[1]));

    // 30 — Back to the timeline: mean of four days.
    await until(S(30));
    const tl2 = timeline("PERT mean = 4 days", GOLD);
    const ring = new M.Circle({ radius: TL.r * 1.2, color: GOLD, strokeWidth: 5 });
    ring.setFill(GOLD, 0.10);
    ring.moveTo(point(px(4), TL.circY));
    await replace(heading("Estimated average wiring time"), tl2.all, ring);

    // 31 — An average alone cannot give the chance.
    await until(S(31));
    foot = footer("An average alone cannot give the chance of finishing on time", WHITE, 28);
    await swap([], [foot], new M.Indicate(ring));

    // 32 — Next: measure the uncertainty.
    await until(S(32));
    next = footer("Next: how uncertain is this time?", CYAN, 32);
    await swap([foot], [next], ...ind([tl2.markers[0], tl2.markers[2]]));
    foot = next;

    await until(Math.max(S(32), E(32) - 0.7));
    await play(...visible.map(obj => new M.FadeOut(obj)));
    visible = [];
}
