// STEP 09
export default async function (L) {
    const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

    // Designed from the supplied engine header.
    // Runtime verification requires the local lesson engine.

    const WHITE = "#F1F5F9";
    const MUTED = "#94A3B8";
    const CYAN = "#38BDF8";
    const PINK = "#F472B6";
    const GREEN = "#4ADE80";
    const GOLD = "#FACC15";
    const ORANGE = "#FB923C";
    const BLUE = "#60A5FA";
    const RED = "#F87171";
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
        const obj = new M.Text({
            text: String(value),
            fontSize: size,
            color
        });

        const w = obj.getWidth();
        const h = obj.getHeight();

        const factor = Math.min(
            1,
            w > 0 ? maxW / w : 1,
            h > 0 ? maxH / h : 1
        );

        if (factor < 1) obj.scale(factor);

        obj.moveTo(point(x, y));
        return obj;
    }

    function rect(x, y, w, h, color = BORDER,
                  fill = PANEL, opacity = 0.8) {
        const obj = new M.Rectangle({
            width: w,
            height: h,
            color,
            strokeWidth: 2
        });

        obj.setFill(fill, opacity);
        obj.moveTo(point(x, y));
        return obj;
    }

    function line(x1, y1, x2, y2, color = MUTED, width = 2) {
        return new M.Line({
            start: point(x1, y1),
            end: point(x2, y2),
            color,
            strokeWidth: width
        });
    }

    function arrow(x1, y1, x2, y2, color = MUTED) {
        const a = point(x1, y1);
        const b = point(x2, y2);

        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        const angle = Math.atan2(dy, dx);
        const r = 0.13;

        return group(
            new M.Line({
                start: a,
                end: b,
                color,
                strokeWidth: 2.5
            }),
            new M.Line({
                start: b,
                end: [
                    b[0] - r * Math.cos(angle - 0.48),
                    b[1] - r * Math.sin(angle - 0.48),
                    0
                ],
                color,
                strokeWidth: 2.5
            }),
            new M.Line({
                start: b,
                end: [
                    b[0] - r * Math.cos(angle + 0.48),
                    b[1] - r * Math.sin(angle + 0.48),
                    0
                ],
                color,
                strokeWidth: 2.5
            })
        );
    }

    function heading(value) {
        return text(value, 0, 0.87, 38, WHITE);
    }

    function footer(value, color = MUTED) {
        return text(value, 0, -0.88, 27, color);
    }

    function fraction(numerator, denominator, x, y, color = WHITE,
                      width = W * 0.72) {
        return group(
            text(numerator, x, y + 0.17, 43, color, width * 0.94),
            line(
                x - width / W, y,
                x + width / W, y,
                color, 2.5
            ),
            text(denominator, x, y - 0.17, 43, color, width * 0.94)
        );
    }

    function card(title, value, x, y, w, h, color) {
        return group(
            rect(x, y, w, h, color, color, 0.09),
            text(title, x, y + h / H * 0.47, 25, color, w * 0.86),
            text(value, x, y - h / H * 0.30, 48, WHITE, w * 0.86)
        );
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

    async function pulse(...items) {
        await play(...items.flat().map(obj => new M.Indicate(obj)));
    }

    async function change(oldObj, newObj) {
        await play(
            new M.FadeOut(oldObj),
            new M.FadeIn(newObj)
        );

        visible = visible.filter(obj => obj !== oldObj);
        visible.push(newObj);
    }

    function estimateMarker(symbol, label, x, color) {
        const circle = new M.Circle({
            radius: P ? 0.65 : 0.70,
            color,
            strokeWidth: 3
        });

        circle.setFill(color, 0.12);
        circle.moveTo(point(x, 0.17));

        return group(
            circle,
            text(symbol, x, 0.17, 55, color, W * 0.17),
            text(label, x, -0.30, 30, color, W * 0.28)
        );
    }

    function weightTile(symbol, x, y, color) {
        const w = W * 0.135;
        const h = P ? 1.10 : 0.96;

        return group(
            rect(x, y, w, h, color, color, 0.15),
            text(symbol, x, y, 43, color, w * 0.85)
        );
    }

    function node(label, value, x, y, color) {
        const w = P ? W * 0.35 : W * 0.19;
        const h = P ? 1.30 : 1.15;

        return group(
            rect(x, y, w, h, color, color, 0.11),
            text(label, x, y + h / H * 0.40, 27, color, w * 0.87),
            text(value, x, y - h / H * 0.30, 35, WHITE, w * 0.87)
        );
    }

    function workshopNetwork(wiring, active, scenario = false) {
        const wireColor = active === "wiring" ? CYAN : MUTED;
        const benchColor = active === "benches" ? ORANGE : MUTED;

        let layout;
        let wire;
        let benches;
        let inspection;
        let edges;

        if (P) {
            layout = node("Layout", "2 days", 0, 0.60, WHITE);

            wire = node(
                "Wiring", wiring, -0.46, 0.12, wireColor
            );

            benches = node(
                "Benches", "3 days", 0.46, 0.12, benchColor
            );

            inspection = node(
                "Inspection", "1 day", 0, -0.38, WHITE
            );

            edges = [
                arrow(-0.13, 0.46, -0.46, 0.27, wireColor),
                arrow(0.13, 0.46, 0.46, 0.27, benchColor),
                arrow(-0.46, -0.02, -0.13, -0.23, wireColor),
                arrow(0.46, -0.02, 0.13, -0.23, benchColor)
            ];
        } else {
            layout = node("Layout", "2 days", -0.76, 0, WHITE);

            wire = node(
                "Wiring", wiring, 0, 0.43, wireColor
            );

            benches = node(
                "Benches", "3 days", 0, -0.43, benchColor
            );

            inspection = node(
                "Inspection", "1 day", 0.76, 0, WHITE
            );

            edges = [
                arrow(-0.56, 0.08, -0.21, 0.35, wireColor),
                arrow(-0.56, -0.08, -0.21, -0.35, benchColor),
                arrow(0.21, 0.35, 0.56, 0.08, wireColor),
                arrow(0.21, -0.35, 0.56, -0.08, benchColor)
            ];
        }

        const title = scenario
            ? "Which activity finishes last?"
            : "Two parallel paths";

        return group(
            heading(title),
            ...edges,
            layout,
            wire,
            benches,
            inspection
        );
    }

    function normalCurve(mu, sigma, deadline, title, probability) {
        const left = -0.86;
        const right = 0.86;
        const base = -0.46;
        const peak = 0.92;
        const zDeadline = (deadline - mu) / sigma;

        const fx = z => left + (z + 3.5) / 7 * (right - left);
        const fy = z => base + peak * Math.exp(-0.5 * z * z);

        const vertices = [point(left, base)];
        const limit = Math.max(-3.5, Math.min(3.5, zDeadline));

        for (let i = 0; i <= 80; i++) {
            const z = -3.5 + (limit + 3.5) * i / 80;
            vertices.push(point(fx(z), fy(z)));
        }

        vertices.push(point(fx(limit), base));

        const shade = new M.Polygon({
            vertices,
            color: CYAN,
            strokeWidth: 0
        });

        shade.setFill(CYAN, 0.27);

        const curve = [];

        for (let i = 0; i < 80; i++) {
            const a = -3.5 + 7 * i / 80;
            const b = -3.5 + 7 * (i + 1) / 80;

            curve.push(
                line(fx(a), fy(a), fx(b), fy(b), BLUE, 3)
            );
        }

        const axis = arrow(left, base, 0.94, base, MUTED);

        const meanMarker = line(
            fx(0), base, fx(0), fy(0), MUTED, 1.5
        );

        const deadlineMarker = line(
            fx(zDeadline), base,
            fx(zDeadline), Math.max(fy(zDeadline) + 0.09, 0.53),
            GOLD, 3
        );

        const labels = [
            text(
                "Mean: " + mu + " days",
                -0.42, -0.63, 26, MUTED, W * 0.42
            ),
            text(
                "Deadline: day " + deadline,
                0.43, -0.63, 26, GOLD, W * 0.46
            )
        ];

        return group(
            heading(title),
            shade,
            ...curve,
            axis,
            meanMarker,
            deadlineMarker,
            ...labels,
            text(probability, 0, 0.65, 58, CYAN),
            footer("Normal approximation for the selected path")
        );
    }

    function workshopPicture() {
        const w = W * 0.78;
        const h = H * 0.49;

        const wall = rect(
            0, 0.03, w, h, BORDER, PANEL, 0.85
        );

        const roof = group(
            line(-0.80, 0.28, 0, 0.65, MUTED, 4),
            line(0, 0.65, 0.80, 0.28, MUTED, 4)
        );

        const bench = group(
            rect(-0.42, -0.06, W * 0.28, H * 0.055,
                 ORANGE, ORANGE, 0.45),
            line(-0.64, -0.10, -0.64, -0.35, ORANGE, 5),
            line(-0.20, -0.10, -0.20, -0.35, ORANGE, 5),
            text("Benches", -0.42, 0.10, 25, ORANGE, W * 0.28)
        );

        const wiring = group(
            line(0.12, 0.22, 0.60, 0.22, CYAN, 4),
            line(0.60, 0.22, 0.60, -0.15, CYAN, 4),
            line(0.60, -0.15, 0.31, -0.15, CYAN, 4),
            rect(0.30, -0.15, 0.45, 0.54,
                 CYAN, CYAN, 0.15),
            text("Wiring", 0.34, 0.03, 25, CYAN, W * 0.28)
        );

        return group(
            heading("Our workshop"),
            wall,
            roof,
            bench,
            wiring,
            footer("Layout  •  Wiring  •  Benches  •  Inspection")
        );
    }

    function printingPicture() {
        const machine = group(
            rect(-0.34, 0.05, W * 0.39, H * 0.30,
                 BLUE, PANEL, 0.95),
            rect(-0.34, 0.16, W * 0.30, H * 0.07,
                 MUTED, BORDER, 0.9),
            rect(-0.34, -0.14, W * 0.26, H * 0.22,
                 WHITE, WHITE, 0.90),
            rect(-0.34, -0.10, W * 0.19, H * 0.055,
                 PINK, PINK, 0.85),
            rect(-0.34, -0.19, W * 0.19, H * 0.055,
                 CYAN, CYAN, 0.85)
        );

        const stand = group(
            rect(0.51, 0.11, W * 0.25, H * 0.32,
                 GOLD, GOLD, 0.13),
            rect(0.51, 0.18, W * 0.18, H * 0.10,
                 ORANGE, ORANGE, 0.7),
            line(0.51, -0.08, 0.31, -0.37, MUTED, 3),
            line(0.51, -0.08, 0.71, -0.37, MUTED, 3)
        );

        return group(
            machine,
            stand,
            text("Printing", -0.34, -0.48, 27, BLUE),
            text("Display stands", 0.51, -0.48, 27, GOLD,
                 W * 0.35)
        );
    }

    function probabilityCard(title, deadline, probability, color, x, y) {
        const w = P ? W * 0.88 : W * 0.43;
        const h = P ? H * 0.29 : H * 0.55;

        return group(
            rect(x, y, w, h, color, color, 0.08),
            text(title, x, y + h / H * 0.61, 33, WHITE, w * 0.85),
            text(probability, x, y, 65, color, w * 0.85),
            text(deadline, x, y - h / H * 0.59, 28, MUTED, w * 0.85)
        );
    }

    function deadlineControl(deadline) {
        const left = -0.70;
        const right = 0.70;
        const yy = 0.12;

        const px = day => left + (day - 5) / 4 * (right - left);

        const knob = new M.Circle({
            radius: 0.12,
            color: GOLD,
            strokeWidth: 3
        });

        knob.setFill(GOLD, 1);
        knob.moveTo(point(px(deadline), yy));

        const items = [
            text(
                "Project deadline: day " + deadline,
                0, 0.33, 34, GOLD
            ),
            line(left, yy, right, yy, BORDER, 7),
            line(left, yy, px(deadline), yy, GOLD, 5)
        ];

        for (let d = 5; d <= 9; d++) {
            items.push(
                line(px(d), yy - 0.025, px(d), yy + 0.025, MUTED, 2),
                text(d, px(d), yy - 0.11, 24, MUTED)
            );
        }

        items.push(knob);

        return group(...items);
    }

    function applicationShell() {
        return group(
            rect(0, 0, W * 0.96, H * 0.96, BORDER, PANEL, 0.80),
            text("WORKSHOP  /  PERT", 0, 0.84, 31, WHITE),
            line(-0.88, 0.73, 0.88, 0.73, BORDER),
            text("Wiring time estimates (days)", 0, 0.61, 26, MUTED),

            card(
                "Optimistic", "2", -0.58, 0.47,
                W * 0.25, H * 0.12, GREEN
            ),

            card(
                "Most likely", "4", 0, 0.47,
                W * 0.25, H * 0.12, GOLD
            ),

            card(
                "Pessimistic", "6", 0.58, 0.47,
                W * 0.25, H * 0.12, ORANGE
            ),

            line(-0.87, -0.11, 0.87, -0.11, BORDER)
        );
    }

    function applicationProbability(deadline) {
        const prob = deadline === 8 ? "93.32%" : "50.00%";
        const w = W * 0.43;
        const h = H * 0.24;

        return group(
            rect(-0.47, -0.36, w, h, CYAN, CYAN, 0.08),
            rect(0.47, -0.36, w, h, GREEN, GREEN, 0.08),

            text(
                "Fixed wiring path", -0.47, -0.23,
                25, CYAN, w * 0.90
            ),

            text(
                "Both paths", 0.47, -0.23,
                25, GREEN, w * 0.90
            ),

            text(prob, -0.47, -0.39, 46, CYAN, w * 0.85),
            text(prob, 0.47, -0.39, 46, GREEN, w * 0.85),

            text(
                "Normal estimates",
                0, -0.67, 24, MUTED
            )
        );
    }

    function scenarioBars(wiringDays) {
        const start = P ? -0.48 : -0.56;
        const end = 0.88;
        const top = 0.35;
        const bottom = -0.02;
        const px = d => start + d / 7 * (end - start);

        const wireFinish = 2 + wiringDays;
        const benchFinish = 5;
        const inspectStart = Math.max(wireFinish, benchFinish);
        const projectFinish = inspectStart + 1;

        const items = [];

        function bar(label, a, b, yy, color) {
            const width = X(px(b)) - X(px(a));

            return group(
                text(
                    label, -0.78, yy, 26, color,
                    W * 0.20
                ),
                rect(
                    (px(a) + px(b)) / 2,
                    yy,
                    width,
                    H * 0.105,
                    color,
                    color,
                    0.40
                ),
                text(
                    String(b - a),
                    (px(a) + px(b)) / 2,
                    yy,
                    29,
                    WHITE,
                    width * 0.80
                )
            );
        }

        items.push(
            heading("Workshop activity times"),
            bar("Layout", 0, 2, top + 0.25, MUTED),
            bar("Wiring", 2, wireFinish, top, CYAN),
            bar("Benches", 2, benchFinish, bottom, ORANGE),
            bar("Inspection", inspectStart, projectFinish,
                bottom - 0.26, GREEN),
            line(start, -0.48, end, -0.48, MUTED, 2)
        );

        for (let d = 0; d <= 7; d++) {
            items.push(
                line(px(d), -0.48, px(d), -0.52, MUTED),
                text(d, px(d), -0.63, 24, MUTED)
            );
        }

        items.push(
            line(
                px(projectFinish), -0.48,
                px(projectFinish), 0.71,
                GOLD, 2.5
            ),

            footer(
                "Project finish: day " + projectFinish,
                GOLD
            )
        );

        return group(...items);
    }

    // 0 — Introduce the complete method.
    await until(S(0));

    const stages = [
        ["Activity estimates", GREEN],
        ["Path duration", CYAN],
        ["Deadline probability", GOLD]
    ];

    const overview = [];

    if (P) {
        stages.forEach(([label, color], i) => {
            const yy = 0.45 - i * 0.47;

            overview.push(
                card(
                    "PERT", label, 0, yy,
                    W * 0.88, H * 0.17, color
                )
            );

            if (i < stages.length - 1) {
                overview.push(
                    arrow(0, yy - 0.18, 0, yy - 0.29, MUTED)
                );
            }
        });
    } else {
        stages.forEach(([label, color], i) => {
            const xx = -0.65 + i * 0.65;

            overview.push(
                card(
                    "PERT", label, xx, 0,
                    W * 0.29, H * 0.57, color
                )
            );

            if (i < stages.length - 1) {
                overview.push(
                    arrow(xx + 0.30, 0, xx + 0.35, 0, MUTED)
                );
            }
        });
    }

    const overviewTitle = heading("The complete PERT method");
    await replace(overviewTitle, overview);

    // 1 — Planning with uncertain activity times.
    await until(S(1));

    const purpose = footer(
        "Plan with uncertainty, rather than ignore it.",
        GOLD
    );

    await add(purpose);

    // 2 — Three estimates for each activity.
    await until(S(2));

    const estimateTitle = heading("Three activity time estimates");

    const optimistic = estimateMarker("a", "Optimistic", -0.65, GREEN);
    const likely = estimateMarker("m", "Most likely", 0, GOLD);
    const pessimistic = estimateMarker("b", "Pessimistic", 0.65, ORANGE);

    const estimateAxis = arrow(-0.87, -0.12, 0.89, -0.12, MUTED);
    const estimateFooter = footer("Possible activity duration");

    await replace(
        estimateTitle,
        estimateAxis,
        optimistic,
        likely,
        pessimistic,
        estimateFooter
    );

    // 3 — Identify the estimates.
    await until(S(3));

    await pulse(optimistic, likely, pessimistic);

    // 4 — Give the middle estimate four times the weight.
    await until(S(4));

    const weightedTitle = heading("Give more weight to the middle estimate");

    const symbols = ["a", "m", "m", "m", "m", "b"];
    const tiles = symbols.map((symbol, i) => {
        const color = i === 0 ? GREEN : i === 5 ? ORANGE : GOLD;

        if (P) {
            const xx = [-0.60, 0, 0.60][i % 3];
            const yy = i < 3 ? 0.34 : 0.02;

            return weightTile(symbol, xx, yy, color);
        }

        return weightTile(symbol, -0.75 + i * 0.30, 0.21, color);
    });

    const weightNote = text(
        "a  +  4 × m  +  b",
        0, -0.39, 49, GOLD
    );

    await replace(weightedTitle, tiles, weightNote);

    // 5 — Divide the weighted sum by six.
    await until(S(5));

    const meanFormula = fraction("a + 4m + b", "6", 0, 0, GOLD);
    const meanName = text("Estimated activity mean", 0, 0.56, 35, WHITE);

    await replace(
        heading("Calculate the mean"),
        meanName,
        meanFormula,
        footer("A weighted average of the three estimates")
    );

    // 6 — Find the difference between extreme estimates.
    await until(S(6));

    const rangeTitle = heading("Measure the uncertainty");

    const rangeLeft = estimateMarker("a", "Optimistic", -0.65, GREEN);
    const rangeRight = estimateMarker("b", "Pessimistic", 0.65, ORANGE);

    const rangeBracket = group(
        line(-0.65, -0.50, 0.65, -0.50, CYAN, 3),
        line(-0.65, -0.43, -0.65, -0.57, CYAN, 3),
        line(0.65, -0.43, 0.65, -0.57, CYAN, 3)
    );

    await replace(
        rangeTitle,
        rangeLeft,
        rangeRight,
        rangeBracket,
        text("b − a", 0, -0.69, 49, CYAN)
    );

    // 7 — Divide by six to obtain the standard deviation.
    await until(S(7));

    const sigmaFormula = fraction("b − a", "6", 0, 0, CYAN);

    await replace(
        heading("Estimated standard deviation"),
        text("σ =", 0, 0.51, 54, CYAN),
        sigmaFormula,
        footer("Standard deviation is measured in days.")
    );

    // 8 — Square the standard deviation to obtain variance.
    await until(S(8));

    const varianceFormula = text("Variance = σ × σ", 0, 0.34, 47, PINK);
    const varianceEquivalent = text("Variance = σ²", 0, -0.13, 59, PINK);

    await replace(
        heading("Calculate the activity variance"),
        varianceFormula,
        varianceEquivalent,
        footer("Variance is measured in days squared.")
    );

    // 9 — Select the path with the longest estimated mean.
    await until(S(9));

    const selectedNetwork = workshopNetwork(
        "Mean: 4 days", "wiring"
    );

    const selectionNote = footer(
        "Select the path with the longest estimated mean.",
        CYAN
    );

    await replace(selectedNetwork, selectionNote);

    // 10 — Add the means along the selected path.
    await until(S(10));

    const wireMean = card(
        "Wiring path",
        "2 + 4 + 1 = 7 days",
        0, 0.34, W * 0.90, H * 0.28, CYAN
    );

    const benchMean = card(
        "Benches path",
        "2 + 3 + 1 = 6 days",
        0, -0.35, W * 0.90, H * 0.28, ORANGE
    );

    await replace(
        heading("Add the activity means"),
        wireMean,
        benchMean,
        footer("Selected path mean = 7 days", CYAN)
    );

    // 11 — Add independent activity variances.
    await until(S(11));

    const activityVariances = [
        card("Layout", "0", -0.64, 0.33,
             W * 0.27, H * 0.25, MUTED),

        card("Wiring", "4/9", 0, 0.33,
             W * 0.27, H * 0.25, CYAN),

        card("Inspection", "0", 0.64, 0.33,
             W * 0.27, H * 0.25, MUTED)
    ];

    const varianceTotal = text(
        "0 + 4/9 + 0 = 4/9 day²",
        0, -0.28, 47, PINK
    );

    await replace(
        heading("Add the independent activity variances"),
        activityVariances,
        varianceTotal,
        footer("Add variances, not standard deviations.", GOLD)
    );

    // 12 — Take the square root of the path variance.
    await until(S(12));

    const pathRoot = text("√(4/9) = 2/3 day", 0, 0.14, 61, CYAN);

    await replace(
        heading("Path standard deviation"),
        text("Path variance = 4/9 day²", 0, 0.61, 32, PINK),
        pathRoot,
        footer("The square root returns us to ordinary days.")
    );

    // 13 — Subtract the path mean from the deadline.
    await until(S(13));

    const deadlineDifference = text(
        "Deadline − Path mean",
        0, 0.19, 46, GOLD
    );

    await replace(
        heading("Compare the deadline with the mean"),
        deadlineDifference,
        footer("Measure the available time above the mean.")
    );

    // 14 — Divide by the positive path standard deviation.
    await until(S(14));

    const zFraction = fraction(
        "Deadline − Path mean",
        "Path standard deviation",
        0, 0.04, WHITE, W * 0.88
    );

    await replace(
        heading("Measure the distance in standard deviations"),
        zFraction,
        footer("Use this formula when the path standard deviation is positive.")
    );

    // 15 — Name the z-score.
    await until(S(15));

    const zLabel = text("z-score", 0, 0.61, 48, GOLD);

    await add(zLabel);

    // 16 — Use the standard normal probability table.
    await until(S(16));

    const normalTitle = heading("Standard normal probability table");

    const tableHeader = group(
        rect(0, 0.43, W * 0.82, H * 0.13, BORDER, PANEL, 0.9),
        text("z-score", -0.41, 0.43, 30, GOLD),
        text("Area to the left", 0.41, 0.43, 30, CYAN,
             W * 0.37),
        line(0, 0.30, 0, 0.56, BORDER)
    );

    const tableRows = [];

    [
        ["0.0", "0.5000"],
        ["1.0", "0.8413"],
        ["1.5", "0.9332"]
    ].forEach(([z, probability], i) => {
        const yy = 0.13 - i * 0.25;

        tableRows.push(
            group(
                rect(
                    0, yy, W * 0.82, H * 0.112,
                    BORDER, PANEL, 0.65
                ),
                text(z, -0.41, yy, 35, GOLD),
                text(probability, 0.41, yy, 35, CYAN),
                line(0, yy - 0.11, 0, yy + 0.11, BORDER)
            )
        );
    });

    await replace(
        normalTitle,
        tableHeader,
        tableRows,
        footer("Find the probability to the left of the z-score.")
    );

    // 17 — Revisit the workshop.
    await until(S(17));

    const workshop = workshopPicture();

    await replace(workshop);

    // 18 — Workshop probability for the eight-day deadline.
    await until(S(18));

    const workshopCurve = normalCurve(
        7,
        2 / 3,
        8,
        "Workshop project",
        "93.32%"
    );

    await replace(workshopCurve);

    // 19 — Printing project probability.
    await until(S(19));

    const printPic = printingPicture();

    const printIntro = group(
        heading("Printing project"),
        printPic,
        footer("Deadline: day 9", GOLD)
    );

    await replace(printIntro);

    await until(S(19) + (E(19) - S(19)) * 0.35);

    const printingCurve = normalCurve(
        8,
        1,
        9,
        "Printing project",
        "84.13%"
    );

    await replace(printingCurve);

    // 20 — The projects have different deadlines and uncertainty.
    await until(S(20));

    const workshopResult = probabilityCard(
        "Workshop",
        "Deadline: day 8",
        "93.32%",
        CYAN,
        P ? 0 : -0.48,
        P ? 0.34 : 0
    );

    const printingResult = probabilityCard(
        "Printing project",
        "Deadline: day 9",
        "84.13%",
        PINK,
        P ? 0 : 0.48,
        P ? -0.34 : 0
    );

    await replace(
        heading("Different projects, different estimates"),
        workshopResult,
        printingResult,
        footer("Different activity times and uncertainty.")
    );

    // 21 — Estimated probabilities are not promises.
    await until(S(21));

    const estimateWarning = group(
        rect(0, 0, W * 0.88, H * 0.56, GOLD, GOLD, 0.07),
        text("An estimated probability", 0, 0.27, 42, WHITE),
        text("≠", 0, 0, 72, GOLD),
        text("A guaranteed result", 0, -0.27, 42, WHITE)
    );

    await replace(
        heading("Remember this important distinction"),
        estimateWarning,
        footer("The normal probability is an approximation.", GOLD)
    );

    // 22 — Check whether another path can become critical.
    await until(S(22));

    const alternateNetwork = workshopNetwork(
        "Variable time", "benches"
    );

    await replace(
        alternateNetwork,
        footer("The critical path can change.", ORANGE)
    );

    // 23 — Present the interactive workshop application.
    await until(S(23));

    const app = applicationShell();

    let deadlineSlider = deadlineControl(8);
    let appProbability = applicationProbability(8);

    let appNote = text(
        "Selected wiring path: mean 7 days",
        0, -0.84, 24, MUTED
    );

    await replace(
        app,
        deadlineSlider,
        appProbability,
        appNote
    );

    // 24 — Move the deadline from day eight to day seven.
    await until(S(24));

    const earlierSlider = deadlineControl(7);
    const earlierProbability = applicationProbability(7);

    await play(
        new M.FadeOut(deadlineSlider),
        new M.FadeIn(earlierSlider),
        new M.FadeOut(appProbability),
        new M.FadeIn(earlierProbability)
    );

    visible = visible.filter(
        obj => obj !== deadlineSlider && obj !== appProbability
    );

    deadlineSlider = earlierSlider;
    appProbability = earlierProbability;

    visible.push(deadlineSlider, appProbability);

    // 25 — Highlight the change in probability.
    await until(S(25));

    const probabilityChange = text(
        "93.32% → 50.00%",
        0, -0.84, 30, GOLD
    );

    await change(appNote, probabilityChange);
    appNote = probabilityChange;

    // 26 — Shorter wiring time makes benches controlling.
    await until(S(26));

    const initialSchedule = scenarioBars(4);

    await replace(initialSchedule);

    await until(S(26) + (E(26) - S(26)) * 0.40);

    const shorterSchedule = scenarioBars(2);

    await replace(shorterSchedule);

    // 27 — Compare the fixed path with both parallel paths.
    await until(S(27));

    const fixedPath = card(
        "Wiring path alone",
        "2 + 2 + 1 = 5 days",
        0, 0.35,
        W * 0.88, H * 0.27, CYAN
    );

    const bothPaths = card(
        "Both parallel paths",
        "2 + max(2, 3) + 1 = 6 days",
        0, -0.34,
        W * 0.88, H * 0.27, ORANGE
    );

    await replace(
        heading("Compare this shorter-wiring scenario"),
        fixedPath,
        bothPaths,
        footer("Inspection must wait for both activities.", GOLD)
    );

    // 28 — Uncertainty involves activity times and project paths.
    await until(S(28));

    const activityCard = card(
        "Activity uncertainty",
        "a, m, b",
        P ? 0 : -0.49,
        P ? 0.40 : 0.08,
        P ? W * 0.87 : W * 0.43,
        P ? H * 0.26 : H * 0.49,
        CYAN
    );

    const pathCard = card(
        "Path uncertainty",
        "Which path controls?",
        P ? 0 : 0.49,
        P ? -0.32 : 0.08,
        P ? W * 0.87 : W * 0.43,
        P ? H * 0.26 : H * 0.49,
        ORANGE
    );

    await replace(
        heading("The main lesson"),
        activityCard,
        pathCard,
        footer("Consider activity times and all relevant paths.", WHITE)
    );

    // 29 — PERT supports planning, but cannot guarantee dates.
    await until(S(29));

    const finalMessage = group(
        text("PERT", 0, 0.43, 77, CYAN),
        line(-0.55, 0.19, 0.55, 0.19, CYAN, 2.5),
        text("A useful planning estimate", 0, -0.04, 42, WHITE),
        text("Not a guaranteed completion date", 0, -0.41, 32, GOLD)
    );

    await replace(finalMessage);

    // 30 — Invite the student to practise.
    await until(S(30));

    const practicePanel = group(
        rect(0, 0, W * 0.88, H * 0.74, CYAN, PANEL, 0.90),
        text("YOUR NEXT STEP", 0, 0.57, 30, CYAN),
        text("Practise PERT", 0, 0.28, 58, WHITE),

        line(-0.63, 0.05, 0.63, 0.05, BORDER),

        text("Change the deadline", 0, -0.13, 32, GOLD),
        text("Explore the wiring estimates", 0, -0.34, 31, WHITE),
        text("Compare both paths", 0, -0.55, 31, WHITE),

        footer("Application link in the description", CYAN)
    );

    await replace(practicePanel);

    await until(Math.max(S(30), E(30) - 0.65));

    await play(
        ...visible.map(obj => new M.FadeOut(obj))
    );

    visible = [];
}
