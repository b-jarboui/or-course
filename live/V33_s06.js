// STEP 06
export default async function (L) {
    const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

    // No previous scene was supplied for this step.
    // Standalone responsive layout; requires runtime visual verification.

    const WHITE = "#F1F5F9";
    const MUTED = "#94A3B8";
    const GRID = "#334155";
    const PANEL = "#17263A";
    const BLUE = "#38BDF8";
    const ORANGE = "#FB923C";
    const GOLD = "#FACC15";
    const GREEN = "#4ADE80";

    const visible = new Set();

    function text(value, size, color, x, y, maxW = 6, maxH = 0.65) {
        const m = new M.Text({
            text: String(value),
            fontSize: size,
            color
        });

        let scale = 1;

        if (typeof m.getWidth === "function") {
            const w = m.getWidth();
            if (w > maxW) scale = Math.min(scale, maxW / w);
        }

        if (typeof m.getHeight === "function") {
            const h = m.getHeight();
            if (h > maxH) scale = Math.min(scale, maxH / h);
        }

        if (scale < 1) m.scale(scale);

        m.moveTo([x, y, 0]);
        return m;
    }

    function rect(w, h, x, y, color, opacity = 0, strokeWidth = 2) {
        const m = new M.Rectangle({
            width: w,
            height: h,
            color,
            strokeWidth
        });

        m.setFill(color, opacity);
        m.moveTo([x, y, 0]);
        return m;
    }

    function line(x1, y1, x2, y2, color = MUTED, strokeWidth = 2) {
        return new M.Line({
            start: [x1, y1, 0],
            end: [x2, y2, 0],
            color,
            strokeWidth
        });
    }

    function dot(x, y, color, radius = 0.075) {
        return new M.Dot({
            point: [x, y, 0],
            radius,
            color
        });
    }

    function arrow(x1, y1, x2, y2, color = MUTED) {
        return new M.Arrow({
            start: [x1, y1, 0],
            end: [x2, y2, 0],
            color,
            strokeWidth: 3,
            buff: 0
        });
    }

    async function change(add = [], remove = [], pulse = [], extra = []) {
        const animations = [];
        const removing = new Set(remove);
        const adding = new Set(add);

        for (const m of removing) {
            if (visible.has(m)) {
                animations.push(new M.FadeOut(m, { duration: 0.35 }));
                visible.delete(m);
            }
        }

        for (const m of adding) {
            if (!visible.has(m)) {
                animations.push(new M.FadeIn(m, { duration: 0.4 }));
                visible.add(m);
            }
        }

        for (const m of new Set(pulse)) {
            if (visible.has(m) && !removing.has(m) && !adding.has(m)) {
                animations.push(new M.Indicate(m, {
                    duration: 0.55,
                    scaleFactor: 1.035
                }));
            }
        }

        animations.push(...extra);

        if (animations.length) {
            await play(...animations);
        }
    }

    async function highlight(...objects) {
        await change([], [], objects);
    }

    // ---------------------------------------------------------
    // RESPONSIVE SCHEDULE
    // ---------------------------------------------------------

    const X0 = P ? -1.65 : -3.70;
    const X7 = P ? 3.40 : 5.80;
    const U = (X7 - X0) / 7;

    const X = day => X0 + day * U;

    const rowY = P
        ? [3.50, 1.85, 0.20, -1.45]
        : [1.65, 0.65, -0.35, -1.35];

    const BAR_H = P ? 0.66 : 0.48;
    const AXIS_Y = P ? -2.25 : -1.98;
    const NUMBER_Y = AXIS_Y - (P ? 0.36 : 0.29);
    const HEAD_Y = P ? 4.65 : 2.65;
    const FORM_Y = P ? -3.85 : -2.83;

    const LABEL_X = P ? -2.72 : -5.12;

    const schedule = [];
    const gridLines = [];
    const dayLabels = [];

    const heading = text(
        "Laboratory schedule",
        P ? 42 : 36,
        WHITE,
        0,
        HEAD_Y,
        P ? 6.9 : 10
    );

    schedule.push(heading);

    for (let d = 0; d <= 7; d++) {
        const g = line(
            X(d),
            rowY[0] + BAR_H / 2 + 0.25,
            X(d),
            AXIS_Y,
            GRID,
            1
        );

        const label = text(
            d,
            P ? 27 : 26,
            MUTED,
            X(d),
            NUMBER_Y,
            U * 0.78,
            0.40
        );

        gridLines.push(g);
        dayLabels.push(label);
        schedule.push(g, label);
    }

    const axis = line(X0, AXIS_Y, X7, AXIS_Y, MUTED, 2);

    const daysLabel = text(
        "Day",
        24,
        MUTED,
        LABEL_X,
        NUMBER_Y,
        P ? 1.65 : 2.0
    );

    schedule.push(axis, daysLabel);

    const jobs = [
        { key: "L", name: "Layout",     es: 0, ef: 2, color: WHITE },
        { key: "W", name: "Wiring",     es: 2, ef: 6, color: BLUE },
        { key: "B", name: "Benches",    es: 2, ef: 5, color: ORANGE },
        { key: "I", name: "Inspection", es: 6, ef: 7, color: WHITE }
    ];

    const bars = {};
    const labels = {};
    const tracks = {};

    function makeBar(start, finish, y, color) {
        return rect(
            (finish - start) * U,
            BAR_H,
            (X(start) + X(finish)) / 2,
            y,
            color,
            0.78,
            1.5
        );
    }

    jobs.forEach((j, i) => {
        const y = rowY[i];

        const track = line(X0, y, X7, y, GRID, 2);

        const label = text(
            j.name,
            P ? 29 : 30,
            j.color,
            LABEL_X,
            y,
            P ? 1.85 : 2.45,
            0.48
        );

        const bar = makeBar(j.es, j.ef, y, j.color);

        tracks[j.key] = track;
        labels[j.key] = label;
        bars[j.key] = bar;

        schedule.push(track, label, bar);
    });

    const openingLine = line(
        X(7),
        rowY[0] + 0.43,
        X(7),
        AXIS_Y,
        GOLD,
        3
    );

    const openingDot = dot(X(7), rowY[0] + 0.43, GOLD, 0.085);

    const openingLabel = text(
        "Opening",
        P ? 23 : 25,
        GOLD,
        X(7) - (P ? 0.40 : 0.25),
        rowY[0] + (P ? 0.90 : 0.66),
        P ? 1.65 : 1.85,
        0.40
    );

    const opening = [openingLine, openingDot, openingLabel];

    const inspectionStart = dot(
        X(6),
        rowY[3],
        GREEN,
        P ? 0.10 : 0.085
    );

    const inspectionGuide = line(
        X(6),
        rowY[2] + BAR_H / 2 + 0.16,
        X(6),
        rowY[3] - BAR_H / 2,
        GREEN,
        2.5
    );

    const benchFinish = dot(
        X(5),
        rowY[2],
        ORANGE,
        P ? 0.10 : 0.085
    );

    const benchFinishLabel = text(
        "EF 5",
        P ? 27 : 25,
        ORANGE,
        X(5) - U * 0.42,
        rowY[2] + (P ? 0.65 : 0.47),
        P ? 1.20 : 1.40,
        0.38
    );

    const inspectionStartLabel = text(
        "ES 6",
        P ? 27 : 25,
        GREEN,
        X(6) + U * 0.32,
        rowY[3] + (P ? 0.65 : 0.47),
        P ? 1.20 : 1.40,
        0.38
    );

    const gap = rect(
        U,
        BAR_H,
        (X(5) + X(6)) / 2,
        rowY[2],
        ORANGE,
        0.16,
        2.5
    );

    const bracketY = rowY[2] - (P ? 0.62 : 0.40);
    const bracketTick = P ? 0.12 : 0.075;

    const bracket = [
        line(X(5), bracketY, X(6), bracketY, ORANGE, 3),
        line(
            X(5), bracketY - bracketTick,
            X(5), bracketY + bracketTick,
            ORANGE, 3
        ),
        line(
            X(6), bracketY - bracketTick,
            X(6), bracketY + bracketTick,
            ORANGE, 3
        )
    ];

    const questionMark = text(
        "?",
        P ? 34 : 30,
        ORANGE,
        (X(5) + X(6)) / 2,
        bracketY - (P ? 0.30 : 0.24),
        U * 0.80,
        0.40
    );

    const oneDay = text(
        "1 day",
        P ? 24 : 26,
        ORANGE,
        (X(5) + X(6)) / 2,
        bracketY - (P ? 0.30 : 0.24),
        U * 0.96,
        0.40
    );

    const delayedBench = makeBar(3, 6, rowY[2], ORANGE);

    let formulaObjects = [];

    function formula(value, color = WHITE, size = 38) {
        return text(
            value,
            P ? size + 2 : size,
            color,
            0,
            FORM_Y,
            P ? 6.9 : 12.1,
            P ? 0.80 : 0.52
        );
    }

    async function replaceFormula(value, color = WHITE, size = 38, pulse = []) {
        const next = formula(value, color, size);
        await change([next], formulaObjects, pulse);
        formulaObjects = [next];
        return next;
    }

    // ---------------------------------------------------------
    // 00 — Total float protects the final opening day.
    // ---------------------------------------------------------

    await until(S(0));

    await change([...schedule, ...opening]);

    await replaceFormula(
        "Total float protects the opening day",
        GOLD,
        33
    );

    // ---------------------------------------------------------
    // 01 — Protect the next team's starting day.
    // ---------------------------------------------------------

    await until(S(1));

    const nextStartText = formula(
        "What about the next team's start?",
        GREEN,
        33
    );

    await change(
        [inspectionStart, inspectionStartLabel, nextStartText],
        formulaObjects,
        [bars.I]
    );

    formulaObjects = [nextStartText];

    // ---------------------------------------------------------
    // 02 — Space after the bench job.
    // ---------------------------------------------------------

    await until(S(2));

    await highlight(bars.B, labels.B);

    // ---------------------------------------------------------
    // 03 — Benches finish at day 5.
    // ---------------------------------------------------------

    await until(S(3));

    await change(
        [benchFinish, benchFinishLabel],
        [],
        [dayLabels[5]]
    );

    // ---------------------------------------------------------
    // 04 — Inspection starts at day 6.
    // ---------------------------------------------------------

    await until(S(4));

    await change(
        [inspectionGuide],
        [],
        [inspectionStart, inspectionStartLabel, dayLabels[6]]
    );

    // ---------------------------------------------------------
    // 05 — Empty orange space.
    // ---------------------------------------------------------

    await until(S(5));

    await change(
        [gap, ...bracket],
        formulaObjects
    );

    formulaObjects = [];

    // ---------------------------------------------------------
    // 06 — How long is the space?
    // ---------------------------------------------------------

    await until(S(6));

    await change(
        [questionMark],
        [],
        bracket
    );

    // ---------------------------------------------------------
    // 07 — 6 - 5 = 1 day.
    // ---------------------------------------------------------

    await until(S(7));

    const firstCalculation = formula("6 − 5 = 1 day", ORANGE, 44);

    await change(
        [oneDay, firstCalculation],
        [questionMark],
        [benchFinish, inspectionStart]
    );

    formulaObjects = [firstCalculation];

    // ---------------------------------------------------------
    // 08 — The bench team may use the day.
    // Keep inspection and the opening marker fixed.
    // ---------------------------------------------------------

    await until(S(8));

    const originalBench = bars.B;

    const fixedStartMessage = formula(
        "Inspection still starts on day 6",
        GREEN,
        34
    );

    const originalBenchOutline = rect(
        3 * U,
        BAR_H + 0.05,
        (X(2) + X(5)) / 2,
        rowY[2],
        ORANGE,
        0,
        1
    );

    await change(
        [originalBenchOutline, fixedStartMessage],
        [
            gap,
            ...bracket,
            oneDay,
            benchFinish,
            benchFinishLabel,
            ...formulaObjects
        ],
        [inspectionStart],
        [
            new M.Shift(originalBench, {
                direction: [U, 0, 0],
                duration: 0.70
            })
        ]
    );

    formulaObjects = [fixedStartMessage];

    // ---------------------------------------------------------
    // 09 — Name the spare time: free float.
    // Restore the earliest schedule.
    // ---------------------------------------------------------

    await until(S(9));

    const freeFloatTitle = formula(
        "Free float = 1 day",
        ORANGE,
        43
    );

    await change(
        [gap, ...bracket, oneDay, freeFloatTitle],
        [originalBenchOutline, ...formulaObjects],
        [],
        [
            new M.Shift(originalBench, {
                direction: [-U, 0, 0],
                duration: 0.60
            })
        ]
    );

    formulaObjects = [freeFloatTitle];

    // ---------------------------------------------------------
    // 10 — Free float protects following jobs.
    // ---------------------------------------------------------

    await until(S(10));

    await highlight(inspectionStart, inspectionStartLabel);

    // ---------------------------------------------------------
    // 11 — One following job.
    // ---------------------------------------------------------

    await until(S(11));

    await highlight(bars.B, bars.I, inspectionGuide);

    // ---------------------------------------------------------
    // 12 — State the free-float formula.
    // ---------------------------------------------------------

    await until(S(12));

    const ruleHeading = text(
        "Free float",
        P ? 36 : 32,
        ORANGE,
        0,
        FORM_Y + (P ? 0.47 : 0.28),
        P ? 6.8 : 11,
        0.45
    );

    const ruleFormula = text(
        "Next earliest start − Current earliest finish",
        P ? 29 : 32,
        WHITE,
        0,
        FORM_Y - (P ? 0.25 : 0.19),
        P ? 7.0 : 12.2,
        P ? 0.55 : 0.40
    );

    await change(
        [ruleHeading, ruleFormula],
        formulaObjects
    );

    formulaObjects = [ruleHeading, ruleFormula];

    // ---------------------------------------------------------
    // 13 — Inspection's earliest start is 6.
    // ---------------------------------------------------------

    await until(S(13));

    const inputSix = formula("6 − ?", GREEN, 46);

    await change(
        [inputSix],
        formulaObjects,
        [inspectionStart, inspectionStartLabel, dayLabels[6]]
    );

    formulaObjects = [inputSix];

    // ---------------------------------------------------------
    // 14 — Benches' earliest finish is 5.
    // ---------------------------------------------------------

    await until(S(14));

    const inputBoth = formula("6 − 5", ORANGE, 46);

    await change(
        [benchFinish, benchFinishLabel, inputBoth],
        formulaObjects,
        [dayLabels[5]]
    );

    formulaObjects = [inputBoth];

    // ---------------------------------------------------------
    // 15 — Six minus five equals one.
    // ---------------------------------------------------------

    await until(S(15));

    await replaceFormula(
        "6 − 5 = 1",
        ORANGE,
        46,
        [oneDay]
    );

    // ---------------------------------------------------------
    // 16 — Bench free float = 1 day.
    // ---------------------------------------------------------

    await until(S(16));

    await replaceFormula(
        "Benches: Free float = 1 day",
        ORANGE,
        39,
        [bars.B, gap]
    );

    // ---------------------------------------------------------
    // 17 — Move attention to wiring.
    // ---------------------------------------------------------

    await until(S(17));

    await change(
        [],
        [
            gap,
            ...bracket,
            oneDay,
            benchFinish,
            benchFinishLabel,
            inspectionGuide,
            ...formulaObjects
        ],
        [bars.W, labels.W]
    );

    formulaObjects = [];

    // ---------------------------------------------------------
    // 18 — Wiring finishes at 6; inspection starts at 6.
    // ---------------------------------------------------------

    await until(S(18));

    const wiringFinish = dot(
        X(6),
        rowY[1],
        BLUE,
        P ? 0.10 : 0.085
    );

    const wiringFinishLabel = text(
        "EF 6",
        P ? 27 : 25,
        BLUE,
        X(6) - U * 0.42,
        rowY[1] + (P ? 0.65 : 0.47),
        P ? 1.25 : 1.45,
        0.40
    );

    const sameDayGuide = line(
        X(6),
        rowY[1] - BAR_H / 2,
        X(6),
        rowY[3] + BAR_H / 2,
        GREEN,
        3
    );

    await change(
        [sameDayGuide, wiringFinish, wiringFinishLabel],
        [],
        [inspectionStart, dayLabels[6]]
    );

    // ---------------------------------------------------------
    // 19 — 6 - 6 = 0.
    // ---------------------------------------------------------

    await until(S(19));

    await replaceFormula(
        "6 − 6 = 0",
        BLUE,
        46,
        [wiringFinish, inspectionStart]
    );

    // ---------------------------------------------------------
    // 20 — Wiring has no free float.
    // ---------------------------------------------------------

    await until(S(20));

    await replaceFormula(
        "Wiring: Free float = 0 days",
        BLUE,
        39,
        [bars.W, sameDayGuide]
    );

    // ---------------------------------------------------------
    // RESPONSIVE PROJECT NETWORK
    // ---------------------------------------------------------

    const NW = P ? 2.82 : 3.00;
    const NH = P ? 1.55 : 1.48;

    const positions = P
        ? {
            L: [0, 3.38],
            W: [-1.87, 0.88],
            B: [1.87, 0.88],
            I: [0, -1.65]
        }
        : {
            L: [-4.68, 0.25],
            W: [0, 1.48],
            B: [0, -0.98],
            I: [4.68, 0.25]
        };

    const network = [];
    const nodes = {};

    const networkHeading = text(
        "Earliest project times",
        P ? 42 : 36,
        WHITE,
        0,
        HEAD_Y,
        P ? 6.9 : 10
    );

    network.push(networkHeading);

    function connection(from, to, color) {
        const a = positions[from];
        const b = positions[to];

        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        const len = Math.hypot(dx, dy);

        const ux = dx / len;
        const uy = dy / len;

        const halfW = NW / 2;
        const halfH = NH / 2;

        const edgeDistance = Math.min(
            Math.abs(ux) > 0.00001
                ? halfW / Math.abs(ux)
                : Infinity,
            Math.abs(uy) > 0.00001
                ? halfH / Math.abs(uy)
                : Infinity
        );

        const margin = 0.09;

        return arrow(
            a[0] + ux * (edgeDistance + margin),
            a[1] + uy * (edgeDistance + margin),
            b[0] - ux * (edgeDistance + margin),
            b[1] - uy * (edgeDistance + margin),
            color
        );
    }

    const LW = connection("L", "W", BLUE);
    const LB = connection("L", "B", ORANGE);
    const WI = connection("W", "I", BLUE);
    const BI = connection("B", "I", ORANGE);

    network.push(LW, LB, WI, BI);

    function makeNode(j) {
        const [x, y] = positions[j.key];

        const box = rect(
            NW,
            NH,
            x,
            y,
            j.color,
            0.09,
            2.5
        );

        const name = text(
            j.name,
            P ? 32 : 31,
            j.color,
            x,
            y + NH * 0.30,
            NW - 0.30,
            0.40
        );

        const horizontal = line(
            x - NW / 2 + 0.12,
            y + 0.08,
            x + NW / 2 - 0.12,
            y + 0.08,
            GRID,
            1.5
        );

        const vertical = line(
            x,
            y + 0.08,
            x,
            y - NH / 2 + 0.12,
            GRID,
            1.5
        );

        const esX = x - NW * 0.25;
        const efX = x + NW * 0.25;

        const esLabel = text(
            "ES",
            23,
            MUTED,
            esX,
            y - 0.11,
            NW * 0.39,
            0.25
        );

        const efLabel = text(
            "EF",
            23,
            MUTED,
            efX,
            y - 0.11,
            NW * 0.39,
            0.25
        );

        const es = text(
            j.es,
            38,
            BLUE,
            esX,
            y - 0.43,
            NW * 0.39,
            0.43
        );

        const ef = text(
            j.ef,
            38,
            GOLD,
            efX,
            y - 0.43,
            NW * 0.39,
            0.43
        );

        const objects = [
            box, name, horizontal, vertical,
            esLabel, efLabel, es, ef
        ];

        network.push(...objects);

        return {
            box, name, es, ef,
            esLabel, efLabel, objects
        };
    }

    for (const j of jobs) {
        nodes[j.key] = makeNode(j);
    }

    const legend = text(
        "ES: Earliest Start     EF: Earliest Finish",
        P ? 26 : 25,
        MUTED,
        0,
        P ? -2.87 : -2.13,
        P ? 6.9 : 11.5,
        0.40
    );

    network.push(legend);

    // ---------------------------------------------------------
    // 21 — Layout has two following jobs.
    // ---------------------------------------------------------

    await until(S(21));

    await change(
        network,
        [...visible]
    );

    formulaObjects = [];

    await highlight(LW, LB, nodes.L.box);

    // ---------------------------------------------------------
    // 22 — Both following jobs start at 2.
    // ---------------------------------------------------------

    await until(S(22));

    const startComparison = formula(
        "Wiring: 2     Benches: 2",
        BLUE,
        37
    );

    await change(
        [startComparison],
        [],
        [nodes.W.es, nodes.B.es]
    );

    formulaObjects = [startComparison];

    // ---------------------------------------------------------
    // 23 — Choose the smallest following earliest start.
    // ---------------------------------------------------------

    await until(S(23));

    await replaceFormula(
        "Choose the smaller earliest start",
        GOLD,
        35,
        [nodes.W.es, nodes.B.es]
    );

    // ---------------------------------------------------------
    // 24 — Both starts equal 2.
    // ---------------------------------------------------------

    await until(S(24));

    await replaceFormula(
        "min(2, 2) = 2",
        BLUE,
        44,
        [nodes.W.es, nodes.B.es]
    );

    // ---------------------------------------------------------
    // 25 — Subtract layout's earliest finish.
    // ---------------------------------------------------------

    await until(S(25));

    await replaceFormula(
        "min(2, 2) − 2 = 0",
        GOLD,
        43,
        [nodes.L.ef]
    );

    // ---------------------------------------------------------
    // 26 — Layout free float = 0.
    // ---------------------------------------------------------

    await until(S(26));

    await replaceFormula(
        "Layout: Free float = 0 days",
        WHITE,
        38,
        [nodes.L.box]
    );

    // ---------------------------------------------------------
    // 27 — Inspection is the final job.
    // ---------------------------------------------------------

    await until(S(27));

    await change(
        [],
        formulaObjects,
        [nodes.I.box, nodes.I.name]
    );

    formulaObjects = [];

    // ---------------------------------------------------------
    // 28 — Use project finish at day 7.
    // ---------------------------------------------------------

    await until(S(28));

    const finishText = formula(
        "Project finish: Day 7",
        GOLD,
        41
    );

    await change(
        [finishText],
        [],
        [nodes.I.ef]
    );

    formulaObjects = [finishText];

    // ---------------------------------------------------------
    // 29 — 7 - 7 = 0.
    // ---------------------------------------------------------

    await until(S(29));

    await replaceFormula(
        "7 − 7 = 0",
        GOLD,
        46,
        [nodes.I.ef]
    );

    // ---------------------------------------------------------
    // 30 — Inspection free float = 0.
    // ---------------------------------------------------------

    await until(S(30));

    await replaceFormula(
        "Inspection: Free float = 0 days",
        WHITE,
        38,
        [nodes.I.box]
    );

    // ---------------------------------------------------------
    // COMPARISON TABLE
    // ---------------------------------------------------------

    const table = [];
    const comparisonRows = [];

    const tableW = P ? 6.80 : 10.20;
    const tableLeft = -tableW / 2;
    const tableTop = P ? 3.75 : 1.90;
    const tableRowH = P ? 1.35 : 0.83;
    const tableH = tableRowH * 5;

    const col1W = tableW * 0.40;
    const col2W = tableW * 0.30;
    const col3W = tableW * 0.30;

    const col1X = tableLeft + col1W / 2;
    const col2X = tableLeft + col1W + col2W / 2;
    const col3X = tableLeft + col1W + col2W + col3W / 2;

    table.push(
        text(
            "Both floats in our laboratory",
            P ? 39 : 38,
            WHITE,
            0,
            HEAD_Y,
            P ? 6.9 : 11.5,
            0.65
        )
    );

    const tableFrame = rect(
        tableW,
        tableH,
        0,
        tableTop - tableH / 2,
        GRID,
        0.04,
        2
    );

    table.push(tableFrame);

    const headerY = tableTop - tableRowH / 2;

    table.push(
        rect(
            tableW,
            tableRowH,
            0,
            headerY,
            PANEL,
            0.90,
            1
        )
    );

    const headerJob = text(
        "Job", 30, WHITE,
        col1X, headerY, col1W - 0.24
    );

    const headerTotal = text(
        "Total float", 30, GOLD,
        col2X, headerY, col2W - 0.24
    );

    const headerFree = text(
        "Free float", 30, GREEN,
        col3X, headerY, col3W - 0.24
    );

    table.push(headerJob, headerTotal, headerFree);

    const floats = [
        { name: "Layout", value: 0, color: WHITE },
        { name: "Wiring", value: 0, color: BLUE },
        { name: "Benches", value: 1, color: ORANGE },
        { name: "Inspection", value: 0, color: WHITE }
    ];

    floats.forEach((r, i) => {
        const y = tableTop - tableRowH * (i + 1.5);

        if (r.value === 1) {
            table.push(
                rect(
                    tableW - 0.07,
                    tableRowH - 0.07,
                    0,
                    y,
                    ORANGE,
                    0.11,
                    1.5
                )
            );
        }

        const name = text(
            r.name,
            P ? 32 : 31,
            r.color,
            col1X,
            y,
            col1W - 0.30
        );

        const total = text(
            r.value,
            41,
            r.value === 1 ? ORANGE : GOLD,
            col2X,
            y,
            col2W - 0.30,
            P ? 0.75 : 0.58
        );

        const free = text(
            r.value,
            41,
            r.value === 1 ? ORANGE : GREEN,
            col3X,
            y,
            col3W - 0.30,
            P ? 0.75 : 0.58
        );

        comparisonRows.push({ name, total, free });
        table.push(name, total, free);
    });

    for (let i = 1; i < 5; i++) {
        const y = tableTop - i * tableRowH;

        table.push(
            line(tableLeft, y, -tableLeft, y, GRID, 1)
        );
    }

    for (const x of [
        tableLeft + col1W,
        tableLeft + col1W + col2W
    ]) {
        table.push(
            line(
                x,
                tableTop,
                x,
                tableTop - tableH,
                GRID,
                1
            )
        );
    }

    const units = text(
        "All values in days",
        26,
        MUTED,
        0,
        tableTop - tableH - (P ? 0.50 : 0.30),
        5,
        0.40
    );

    table.push(units);

    const equality = formula(
        "Equal in this laboratory",
        ORANGE,
        35
    );

    table.push(equality);

    // ---------------------------------------------------------
    // 31 — Total float and free float happen to be equal.
    // ---------------------------------------------------------

    await until(S(31));

    await change(table, [...visible]);

    formulaObjects = [];

    // ---------------------------------------------------------
    // FINAL VISUAL COMPARISON
    // Two different protected milestones.
    // ---------------------------------------------------------

    const symbols = [];

    const CARD_W = P ? 6.72 : 5.80;
    const CARD_H = P ? 3.65 : 4.30;

    const totalCenter = P ? [0, 2.15] : [-3.12, 0.10];
    const freeCenter = P ? [0, -1.85] : [3.12, 0.10];

    function makeConceptCard(cx, cy, color, title, subtitle, kind) {
        const parts = [];

        const frame = rect(
            CARD_W,
            CARD_H,
            cx,
            cy,
            color,
            0.06,
            2.5
        );

        const titleText = text(
            title,
            P ? 40 : 39,
            color,
            cx,
            cy + CARD_H / 2 - 0.48,
            CARD_W - 0.45,
            0.58
        );

        const iconY = cy + (P ? 0.12 : 0.30);
        const iconLeft = cx - CARD_W * 0.35;
        const iconRight = cx + CARD_W * 0.35;

        const baseline = line(
            iconLeft,
            iconY - 0.40,
            iconRight,
            iconY - 0.40,
            MUTED,
            2
        );

        parts.push(frame, titleText, baseline);

        let focus;
        let focusLabel;

        if (kind === "total") {
            const a = rect(
                CARD_W * 0.16,
                0.39,
                cx - CARD_W * 0.25,
                iconY - 0.10,
                WHITE,
                0.65,
                1
            );

            const b = rect(
                CARD_W * 0.25,
                0.39,
                cx - CARD_W * 0.045,
                iconY - 0.10,
                BLUE,
                0.70,
                1
            );

            const c = rect(
                CARD_W * 0.16,
                0.39,
                cx + CARD_W * 0.16,
                iconY - 0.10,
                WHITE,
                0.65,
                1
            );

            const markerX = cx + CARD_W * 0.24;

            focus = line(
                markerX,
                iconY - 0.55,
                markerX,
                iconY + 0.83,
                GOLD,
                4
            );

            const flag = rect(
                0.53,
                0.30,
                markerX + 0.265,
                iconY + 0.67,
                GOLD,
                0.85,
                1
            );

            focusLabel = text(
                "Opening",
                26,
                GOLD,
                markerX - 0.05,
                iconY + 1.04,
                1.75,
                0.36
            );

            parts.push(a, b, c, focus, flag, focusLabel);
        } else {
            const first = rect(
                CARD_W * 0.27,
                0.42,
                cx - CARD_W * 0.215,
                iconY - 0.10,
                ORANGE,
                0.75,
                1
            );

            const next = rect(
                CARD_W * 0.26,
                0.42,
                cx + CARD_W * 0.22,
                iconY - 0.10,
                WHITE,
                0.70,
                1
            );

            const nextX = cx + CARD_W * 0.09;

            const available = rect(
                CARD_W * 0.17,
                0.42,
                cx + CARD_W * 0.005,
                iconY - 0.10,
                ORANGE,
                0.15,
                2
            );

            focus = line(
                nextX,
                iconY - 0.55,
                nextX,
                iconY + 0.82,
                GREEN,
                4
            );

            focusLabel = text(
                "Next start",
                26,
                GREEN,
                nextX,
                iconY + 1.03,
                2.30,
                0.36
            );

            parts.push(
                first,
                available,
                next,
                focus,
                focusLabel
            );
        }

        const subtitleText = text(
            subtitle,
            P ? 31 : 30,
            WHITE,
            cx,
            cy - CARD_H / 2 + 0.55,
            CARD_W - 0.48,
            0.55
        );

        parts.push(subtitleText);

        return {
            parts,
            frame,
            title: titleText,
            focus,
            focusLabel,
            subtitle: subtitleText
        };
    }

    const totalCard = makeConceptCard(
        totalCenter[0],
        totalCenter[1],
        GOLD,
        "TOTAL FLOAT",
        "Protects the project finish",
        "total"
    );

    const freeCard = makeConceptCard(
        freeCenter[0],
        freeCenter[1],
        GREEN,
        "FREE FLOAT",
        "Protects the next earliest start",
        "free"
    );

    const distinction = text(
        "Different things to protect",
        P ? 39 : 38,
        WHITE,
        0,
        P ? 4.70 : 2.75,
        P ? 6.90 : 12.0,
        0.60
    );

    const notAlwaysEqual = text(
        "They are not always equal.",
        P ? 32 : 34,
        MUTED,
        0,
        P ? -4.25 : -2.64,
        P ? 6.9 : 12.0,
        0.52
    );

    symbols.push(
        distinction,
        ...totalCard.parts,
        ...freeCard.parts,
        notAlwaysEqual
    );

    // ---------------------------------------------------------
    // 32 — They measure different things.
    // ---------------------------------------------------------

    await until(S(32));

    await change(symbols, [...visible]);

    // ---------------------------------------------------------
    // 33 — Total float protects the project finish.
    // ---------------------------------------------------------

    await until(S(33));

    await highlight(
        totalCard.title,
        totalCard.focus,
        totalCard.focusLabel,
        totalCard.subtitle
    );

    // ---------------------------------------------------------
    // 34 — Free float protects the next earliest start.
    // ---------------------------------------------------------

    await until(S(34));

    await highlight(
        freeCard.title,
        freeCard.focus,
        freeCard.focusLabel,
        freeCard.subtitle
    );

    // ---------------------------------------------------------
    // 35 — Lead into the next example.
    // ---------------------------------------------------------

    await until(S(35));

    await highlight(
        totalCard.focus,
        freeCard.focus,
        notAlwaysEqual
    );

    // End cleanly without entering the caption band.
    await until(Math.max(S(35), E(35) - 0.45));

    await change([], [...visible]);
}
