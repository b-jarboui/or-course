// STEP 07
export default async function (L) {
    const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

    // Original network layout: no previous scene was supplied.
    // Uses the provided engine interface; browser rendering is unverified.

    const WHITE = "#F1F5F9";
    const MUTED = "#94A3B8";
    const BLUE = "#38BDF8";
    const ORANGE = "#FB923C";
    const GOLD = "#FACC15";
    const DARK = "#111827";
    const BORDER = "#64748B";

    const active = new Set();

    const pos = P
        ? {
            L: [0, 4.25, 0],
            W: [-1.90, 1.25, 0],
            B: [1.90, 1.25, 0],
            I: [0, -1.75, 0]
        }
        : {
            L: [-4.85, 0.40, 0],
            W: [0, 2.00, 0],
            B: [0, -1.20, 0],
            I: [4.85, 0.40, 0]
        };

    const cardW = P ? 3.25 : 3.10;
    const cardH = P ? 1.95 : 1.60;
    const calcY = P ? -4.05 : -2.60;

    function text(value, size, color, x, y, maxW, maxH) {
        const obj = T(value, size, color);

        if (
            typeof obj.getWidth === "function" &&
            typeof obj.getHeight === "function" &&
            typeof obj.scale === "function"
        ) {
            const w = obj.getWidth();
            const h = obj.getHeight();

            const factor = Math.min(
                1,
                maxW && w > 0 ? maxW / w : 1,
                maxH && h > 0 ? maxH / h : 1
            );

            if (factor < 1) obj.scale(factor);
        }

        obj.moveTo([x, y, 0]);
        return obj;
    }

    function rectangle(w, h, color, fill, opacity, x, y, strokeWidth = 2) {
        const obj = new M.Rectangle({
            width: w,
            height: h,
            color: color,
            strokeWidth: strokeWidth
        });

        obj.setFill(fill, opacity);
        obj.moveTo([x, y, 0]);

        return obj;
    }

    function line(start, end, color, width = 2) {
        return new M.Line({
            start: start,
            end: end,
            color: color,
            strokeWidth: width
        });
    }

    async function change(remove = [], add = [], highlight = []) {
        const animations = [];

        for (const obj of remove) {
            if (active.has(obj)) {
                animations.push(new M.FadeOut(obj));
                active.delete(obj);
            }
        }

        for (const obj of add) {
            if (!active.has(obj)) {
                animations.push(new M.FadeIn(obj));
                active.add(obj);
            }
        }

        for (const obj of highlight) {
            if (
                active.has(obj) &&
                !add.includes(obj) &&
                !remove.includes(obj)
            ) {
                animations.push(new M.Indicate(obj));
            }
        }

        if (animations.length) {
            await play(...animations);
        }
    }

    async function pulse(...objects) {
        await change([], [], objects);
    }

    function job(id, name, duration, float, color) {
        const [x, y] = pos[id];

        const body = rectangle(
            cardW,
            cardH,
            color,
            DARK,
            0.96,
            x,
            y,
            2.6
        );

        const title = text(
            `${id} · ${name}`,
            P ? 34 : 32,
            color,
            x,
            y + cardH * 0.28,
            cardW - 0.20,
            0.36
        );

        const separator = line(
            [x - cardW * 0.40, y + cardH * 0.075, 0],
            [x + cardW * 0.40, y + cardH * 0.075, 0],
            BORDER,
            1.2
        );

        const durationText = text(
            `${duration} ${duration === 1 ? "day" : "days"}`,
            36,
            WHITE,
            x,
            y - cardH * 0.10,
            cardW - 0.25,
            0.40
        );

        const floatText = text(
            `Total float: ${float}`,
            27,
            float === 0 ? GOLD : ORANGE,
            x,
            y - cardH * 0.33,
            cardW - 0.25,
            0.29
        );

        return {
            body,
            title,
            separator,
            duration: durationText,
            float: floatText,
            objects: [body, title, separator, durationText]
        };
    }

    const jobs = {
        L: job("L", "Layout", 2, 0, WHITE),
        W: job("W", "Wiring", 4, 0, BLUE),
        B: job("B", "Benches", 3, 1, ORANGE),
        I: job("I", "Inspection", 1, 0, WHITE)
    };

    const floats = [
        jobs.L.float,
        jobs.W.float,
        jobs.B.float,
        jobs.I.float
    ];

    function edgePoints(from, to) {
        const a = pos[from];
        const b = pos[to];

        const dx = b[0] - a[0];
        const dy = b[1] - a[1];

        const ta = Math.min(
            Math.abs(dx) > 0.0001
                ? (cardW / 2 + 0.08) / Math.abs(dx)
                : Infinity,
            Math.abs(dy) > 0.0001
                ? (cardH / 2 + 0.08) / Math.abs(dy)
                : Infinity
        );

        return [
            [a[0] + dx * ta, a[1] + dy * ta, 0],
            [b[0] - dx * ta, b[1] - dy * ta, 0]
        ];
    }

    function arrow(from, to, color, width) {
        const [start, end] = edgePoints(from, to);

        return new M.Arrow({
            start,
            end,
            color,
            strokeWidth: width,
            tipLength: 0.17
        });
    }

    const baseEdges = [
        arrow("L", "W", BLUE, 2.8),
        arrow("W", "I", BLUE, 2.8),
        arrow("L", "B", ORANGE, 2.8),
        arrow("B", "I", ORANGE, 2.8)
    ];

    const network = [
        ...baseEdges,
        ...jobs.L.objects,
        ...jobs.W.objects,
        ...jobs.B.objects,
        ...jobs.I.objects
    ];

    const fullNetwork = [...network, ...floats];

    function outline(id, color) {
        const [x, y] = pos[id];

        return rectangle(
            cardW + 0.12,
            cardH + 0.12,
            color,
            color,
            0,
            x,
            y,
            3.5
        );
    }

    const goldLW = arrow("L", "W", GOLD, 5.5);
    const goldWI = arrow("W", "I", GOLD, 5.5);

    const goldL = outline("L", GOLD);
    const goldW = outline("W", GOLD);
    const goldI = outline("I", GOLD);

    const criticalPath = [
        goldLW,
        goldWI,
        goldL,
        goldW,
        goldI
    ];

    const orangeLB = arrow("L", "B", ORANGE, 5.5);
    const orangeBI = arrow("B", "I", ORANGE, 5.5);

    const orangeL = outline("L", ORANGE);
    const orangeB = outline("B", ORANGE);
    const orangeI = outline("I", ORANGE);

    const benchPath = [
        orangeLB,
        orangeBI,
        orangeL,
        orangeB,
        orangeI
    ];

    let calculation = [];

    async function setCalculation(
        value,
        color = WHITE,
        highlights = [],
        remove = [],
        add = []
    ) {
        const label = text(
            value,
            P ? 38 : 40,
            color,
            0,
            calcY,
            P ? 7.15 : 12.60,
            P ? 0.64 : 0.46
        );

        const old = calculation;
        calculation = [label];

        await change(
            [...old, ...remove],
            [label, ...add],
            highlights
        );
    }

    // Opening question.

    const introFrame = rectangle(
        P ? 6.90 : 10.80,
        P ? 3.60 : 2.70,
        BORDER,
        DARK,
        0.94,
        0,
        0
    );

    const introTitle = text(
        "THE LABORATORY",
        35,
        BLUE,
        0,
        P ? 1.08 : 0.76,
        P ? 6.30 : 9.70,
        0.42
    );

    const question1 = text(
        "Which jobs control",
        46,
        WHITE,
        0,
        0,
        P ? 6.20 : 9.70,
        0.62
    );

    const question2 = text(
        "the opening day?",
        46,
        GOLD,
        0,
        P ? -0.92 : -0.76,
        P ? 6.20 : 9.70,
        0.62
    );

    const intro = [
        introFrame,
        introTitle,
        question1,
        question2
    ];

    // 0: Now we can answer the main question of this lesson.
    await until(S(0));
    await change([], intro);

    // 1: Which jobs control the opening day of the laboratory?
    await until(S(1));
    await pulse(question2);

    // 2: Look at the project network again.
    await until(S(2));
    await change(intro, network);

    // 3: We have written the total float inside every job.
    await until(S(3));
    await setCalculation(
        "Total float = spare time",
        WHITE,
        [],
        [],
        floats
    );

    // 4: Layout has zero days of total float.
    await until(S(4));
    await change([], [goldL], [jobs.L.float]);

    // 5: Wiring also has zero days.
    await until(S(5));
    await change([], [goldW], [jobs.W.float]);

    // 6: Inspection has zero days.
    await until(S(6));
    await change([], [goldI], [jobs.I.float]);

    // 7: Follow these three jobs with your eyes.
    await until(S(7));
    await change([], [goldLW], [jobs.L.title, jobs.W.title]);

    // 8: They form a connected path from the beginning to the end.
    await until(S(8));
    await setCalculation(
        "L → W → I",
        GOLD,
        [jobs.I.title],
        [],
        [goldWI]
    );

    // 9: This is the important part.
    await until(S(9));
    await pulse(...calculation);

    // 10: A path is a connected sequence of jobs.
    await until(S(10));
    await setCalculation(
        "A path = a connected sequence of jobs",
        GOLD
    );

    // 11: Let us calculate the duration of this path.
    await until(S(11));
    await setCalculation(
        "Add the job durations",
        WHITE
    );

    // 12: Layout takes two days, and wiring takes four days.
    await until(S(12));
    await setCalculation(
        "2 + 4",
        GOLD,
        [jobs.L.duration, jobs.W.duration]
    );

    // 13: Two plus four equals six.
    await until(S(13));
    await setCalculation(
        "2 + 4 = 6",
        GOLD
    );

    // 14: Inspection adds one more day.
    await until(S(14));
    await setCalculation(
        "6 + 1",
        GOLD,
        [jobs.I.duration]
    );

    // 15: Six plus one equals seven.
    await until(S(15));
    await setCalculation(
        "6 + 1 = 7",
        GOLD
    );

    // 16: So this path takes seven days.
    await until(S(16));
    await setCalculation(
        "2 + 4 + 1 = 7 days",
        GOLD
    );

    // 17: Now follow the path through the bench job.
    await until(S(17));
    await setCalculation(
        "L → B → I",
        ORANGE,
        [jobs.B.title],
        criticalPath,
        benchPath
    );

    // 18: Layout takes two days, and benches take three days.
    await until(S(18));
    await setCalculation(
        "2 + 3",
        ORANGE,
        [jobs.L.duration, jobs.B.duration]
    );

    // 19: Two plus three equals five.
    await until(S(19));
    await setCalculation(
        "2 + 3 = 5",
        ORANGE
    );

    // 20: Inspection adds one more day.
    await until(S(20));
    await setCalculation(
        "5 + 1",
        ORANGE,
        [jobs.I.duration]
    );

    // 21: Five plus one equals six.
    await until(S(21));
    await setCalculation(
        "5 + 1 = 6",
        ORANGE
    );

    // 22: This second path takes six days.
    await until(S(22));
    await setCalculation(
        "2 + 3 + 1 = 6 days",
        ORANGE
    );

    // Compare both complete paths on a common duration scale.

    const unit = P ? 0.76 : 1.30;
    const barStart = P ? -3.35 : -5.30;
    const barHeight = P ? 0.92 : 0.76;

    const upperY = P ? 2.35 : 1.20;
    const lowerY = P ? -0.95 : -1.15;

    const comparisonTitle = text(
        "COMPARE THE TWO PATHS",
        38,
        WHITE,
        0,
        P ? 4.65 : 2.75,
        P ? 7.00 : 12.00,
        0.46
    );

    function durationBar(y, route, durations, branchColor) {
        const objects = [];
        const segments = [];
        const numbers = [];

        const total = durations.reduce((a, b) => a + b, 0);

        const routeLabel = text(
            route,
            36,
            branchColor,
            0,
            y + (P ? 1.02 : 0.79),
            P ? 6.80 : 11.50,
            0.43
        );

        objects.push(routeLabel);

        const colors = [BORDER, branchColor, BORDER];
        const labels = [
            "L",
            route.includes("W") ? "W" : "B",
            "I"
        ];

        let offset = 0;

        for (let i = 0; i < durations.length; i++) {
            const width = durations[i] * unit;
            const center = barStart + offset + width / 2;

            const segment = rectangle(
                width - 0.035,
                barHeight,
                colors[i],
                colors[i],
                0.28,
                center,
                y,
                2.2
            );

            const number = text(
                `${labels[i]}: ${durations[i]}`,
                31,
                WHITE,
                center,
                y,
                width - 0.10,
                0.35
            );

            segments.push(segment);
            numbers.push(number);
            objects.push(segment, number);

            offset += width;
        }

        const endLabel = text(
            `${total} days`,
            37,
            branchColor,
            barStart + total * unit,
            y - barHeight / 2 - (P ? 0.38 : 0.30),
            P ? 2.10 : 2.25,
            0.40
        );

        objects.push(endLabel);

        return {
            objects,
            segments,
            numbers,
            endLabel,
            routeLabel
        };
    }

    const upper = durationBar(
        upperY,
        "L → W → I",
        [2, 4, 1],
        GOLD
    );

    const lower = durationBar(
        lowerY,
        "L → B → I",
        [2, 3, 1],
        ORANGE
    );

    const commonStart = line(
        [barStart, upperY + barHeight / 2 + 0.12, 0],
        [barStart, lowerY - barHeight / 2 - 0.12, 0],
        MUTED,
        1.5
    );

    const startLabel = text(
        "Start",
        24,
        MUTED,
        barStart + 0.12,
        lowerY - barHeight / 2 - 0.36,
        0.95,
        0.26
    );

    const comparisonQuestion = text(
        "Which path controls the opening?",
        34,
        WHITE,
        0,
        P ? -3.40 : -2.72,
        P ? 7.10 : 12.30,
        0.42
    );

    const comparison = [
        comparisonTitle,
        commonStart,
        startLabel,
        ...upper.objects,
        ...lower.objects,
        comparisonQuestion
    ];

    // 23: Which path controls the opening?
    await until(S(23));
    await change(
        [...fullNetwork, ...benchPath, ...calculation],
        comparison
    );
    calculation = [];

    const comparisonAnswer = text(
        "7 days > 6 days",
        43,
        GOLD,
        0,
        P ? -3.40 : -2.72,
        P ? 7.10 : 11.80,
        0.47
    );

    const winningOutline = rectangle(
        7 * unit + 0.14,
        barHeight + 0.16,
        GOLD,
        GOLD,
        0,
        barStart + 7 * unit / 2,
        upperY,
        3.4
    );

    // 24: The seven-day path, because inspection must wait for the longer branch.
    await until(S(24));
    await change(
        [comparisonQuestion],
        [comparisonAnswer, winningOutline],
        [upper.endLabel, upper.numbers[2]]
    );

    // 25: We call this the critical path.
    await until(S(25));
    await setCalculation(
        "CRITICAL PATH",
        GOLD,
        [],
        [...comparison, comparisonAnswer, winningOutline],
        [...fullNetwork, ...criticalPath]
    );

    // 26: The critical path is a longest path through the project network.
    await until(S(26));
    await setCalculation(
        "Critical path = a longest path",
        GOLD
    );

    // 27: In our schedule, every job on this path has zero total float.
    await until(S(27));
    await pulse(
        jobs.L.float,
        jobs.W.float,
        jobs.I.float
    );

    // Hypothetical delay.
    // Hide the original float values while durations are changed.

    const wiring5 = text(
        "5 days",
        36,
        GOLD,
        pos.W[0],
        pos.W[1] - cardH * 0.10,
        cardW - 0.25,
        0.40
    );

    const extraDay = text(
        "+1 extra day",
        27,
        GOLD,
        pos.W[0],
        pos.W[1] - cardH * 0.33,
        cardW - 0.25,
        0.30
    );

    // 28: Imagine wiring takes one extra day.
    await until(S(28));
    await setCalculation(
        "What if wiring takes 1 extra day?",
        GOLD,
        [jobs.W.duration],
        floats,
        [extraDay]
    );

    // 29: The new wiring duration becomes four plus one, or five days.
    await until(S(29));
    await setCalculation(
        "4 + 1 = 5 days",
        GOLD,
        [jobs.W.title],
        [jobs.W.duration],
        [wiring5]
    );

    // 30: The path now takes two plus five plus one days.
    await until(S(30));
    await setCalculation(
        "2 + 5 + 1",
        GOLD,
        [jobs.L.duration, wiring5, jobs.I.duration]
    );

    // 31: Two plus five equals seven, and seven plus one equals eight.
    await until(S(31));
    await setCalculation(
        "2 + 5 = 7;   7 + 1 = 8",
        GOLD
    );

    // 32: The laboratory would open on day eight instead of day seven.

    const oldDayX = P ? -2.05 : -2.35;
    const newDayX = P ? 2.05 : 2.35;

    const markerW = P ? 2.80 : 3.20;
    const markerH = P ? 0.94 : 0.68;

    const oldMarker = rectangle(
        markerW,
        markerH,
        BORDER,
        DARK,
        0.95,
        oldDayX,
        calcY,
        2
    );

    const newMarker = rectangle(
        markerW,
        markerH,
        GOLD,
        GOLD,
        0.14,
        newDayX,
        calcY,
        3
    );

    const oldDay = text(
        "Open: day 7",
        34,
        MUTED,
        oldDayX,
        calcY,
        markerW - 0.16,
        0.37
    );

    const newDay = text(
        "Open: day 8",
        34,
        GOLD,
        newDayX,
        calcY,
        markerW - 0.16,
        0.37
    );

    const delayArrow = new M.Arrow({
        start: [oldDayX + markerW / 2 + 0.10, calcY, 0],
        end: [newDayX - markerW / 2 - 0.10, calcY, 0],
        color: GOLD,
        strokeWidth: 3.5,
        tipLength: 0.18
    });

    const openingChange = [
        oldMarker,
        oldDay,
        delayArrow,
        newMarker,
        newDay
    ];

    await until(S(32));
    await change(calculation, openingChange);
    calculation = [];

    // 33: This is why the project manager must watch critical jobs carefully.
    await until(S(33));
    await pulse(wiring5, extraDay, newDay);

    // 34: Remember: the critical path determines the earliest project finish.
    // Restore the original schedule and its valid total float values.
    await until(S(34));
    await setCalculation(
        "Critical path determines the earliest finish",
        GOLD,
        [],
        [...openingChange, wiring5, extraDay],
        [jobs.W.duration, ...floats]
    );

    // 35: For our laboratory, that path is layout, wiring and inspection.
    await until(S(35));
    await setCalculation(
        "Layout → Wiring → Inspection",
        GOLD,
        [jobs.L.title, jobs.W.title, jobs.I.title]
    );

    // 36: Its duration is seven days.
    await until(S(36));
    await setCalculation(
        "2 + 4 + 1 = 7 days",
        GOLD
    );

    // Leave the complete original critical path visible until the end.
    await until(E(36));
    await change([...active]);
}
