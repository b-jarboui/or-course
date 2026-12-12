// STEP 05
export default async function (L) {
    const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

    const WHITE = "#F1F5F9";
    const MUTED = "#94A3B8";
    const GRID = "#334155";
    const BLUE = "#38BDF8";
    const ORANGE = "#FB923C";
    const GOLD = "#FACC15";
    const GREEN = "#4ADE80";
    const NEUTRAL = "#CBD5E1";
    const DARK = "#142033";

    const live = new Set();

    // Responsive schedule geometry.
    const x0 = P ? -1.72 : -3.90;
    const x7 = P ? 3.42 : 5.85;
    const unit = (x7 - x0) / 7;
    const X = d => x0 + d * unit;

    const labelX = P ? -2.85 : -5.48;
    const rows = P
        ? [3.90, 2.48, 1.06, -0.36]
        : [2.10, 1.19, 0.28, -0.63];

    const axisY = P ? -1.20 : -1.23;
    const barH = P ? 0.65 : 0.51;
    const panelY = P ? -3.65 : -2.37;
    const formulaY = P ? -2.25 : -1.99;

    function text(str, size, color, x, y) {
        return new M.Text({
            text: str,
            fontSize: size,
            color
        }).moveTo([x, y, 0]);
    }

    function rect(w, h, x, y, color, fill = 0, stroke = 2) {
        return new M.Rectangle({
            width: w,
            height: h,
            color,
            strokeWidth: stroke
        })
            .setFill(color, fill)
            .moveTo([x, y, 0]);
    }

    function line(x1, y1, x2, y2, color, stroke = 2) {
        return new M.Line({
            start: [x1, y1, 0],
            end: [x2, y2, 0],
            color,
            strokeWidth: stroke
        });
    }

    function dot(x, y, color, radius = 0.065) {
        return new M.Circle({
            radius,
            color,
            strokeWidth: 0
        })
            .setFill(color, 1)
            .moveTo([x, y, 0]);
    }

    function jobBar(start, finish, row, color) {
        return rect(
            (finish - start) * unit,
            barH,
            (X(start) + X(finish)) / 2,
            rows[row],
            color,
            0.78,
            2
        );
    }

    function interval(start, finish, row, color, opacity = 0.15) {
        return rect(
            (finish - start) * unit,
            barH,
            (X(start) + X(finish)) / 2,
            rows[row],
            color,
            opacity,
            2
        );
    }

    async function enter(...objects) {
        if (!objects.length) return;
        await play(...objects.map(o => new M.FadeIn(o)));
        objects.forEach(o => live.add(o));
    }

    async function leave(...objects) {
        const visible = objects.filter(o => live.has(o));
        if (!visible.length) return;
        await play(...visible.map(o => new M.FadeOut(o)));
        visible.forEach(o => live.delete(o));
    }

    let panel = [];

    async function replacePanel(objects, ...extraAnimations) {
        const old = panel.filter(o => live.has(o));

        await play(
            ...old.map(o => new M.FadeOut(o)),
            ...objects.map(o => new M.FadeIn(o)),
            ...extraAnimations
        );

        old.forEach(o => live.delete(o));
        objects.forEach(o => live.add(o));
        panel = objects;
    }

    function message(title, detail, color = WHITE) {
        return [
            text(
                title,
                P ? 34 : 32,
                color,
                0,
                panelY + (P ? 0.42 : 0.22)
            ),
            text(
                detail,
                P ? 25 : 25,
                MUTED,
                0,
                panelY - (P ? 0.42 : 0.32)
            )
        ];
    }

    function ruleObjects() {
        if (P) {
            return [
                text("Total float", 34, GOLD, 0, formulaY + 0.22),
                text(
                    "Latest start − Earliest start",
                    26,
                    WHITE,
                    0,
                    formulaY - 0.30
                )
            ];
        }

        return [
            text(
                "Total float = Latest start − Earliest start",
                30,
                GOLD,
                0,
                formulaY
            )
        ];
    }

    function calculation(job, equation, color) {
        return [
            ...ruleObjects(),
            text(
                job,
                P ? 29 : 24,
                color,
                0,
                P ? -3.35 : -2.49
            ),
            text(
                equation,
                P ? 42 : 35,
                color,
                0,
                P ? -4.22 : -2.91
            )
        ];
    }

    function resultCell(name, equation, x, y, color, positive = false) {
        const w = P ? 3.30 : 2.95;
        const h = P ? 1.08 : 0.91;

        return [
            rect(
                w,
                h,
                x,
                y,
                color,
                positive ? 0.13 : 0.035,
                positive ? 2.5 : 1.2
            ),
            text(
                name,
                P ? 23 : 22,
                color,
                x,
                y + (P ? 0.26 : 0.22)
            ),
            text(
                equation,
                P ? 29 : 27,
                positive ? ORANGE : WHITE,
                x,
                y - (P ? 0.23 : 0.19)
            )
        ];
    }

    function summaryObjects(count) {
        const data = [
            ["Layout", "0 − 0 = 0", NEUTRAL, false],
            ["Wiring", "2 − 2 = 0", BLUE, false],
            ["Benches", "3 − 2 = 1", ORANGE, true],
            ["Inspection", "6 − 6 = 0", NEUTRAL, false]
        ];

        const positions = P
            ? [
                [-1.80, -3.28],
                [1.80, -3.28],
                [-1.80, -4.62],
                [1.80, -4.62]
            ]
            : [
                [-4.65, -2.72],
                [-1.55, -2.72],
                [1.55, -2.72],
                [4.65, -2.72]
            ];

        const revealed = count === 3
            ? [0, 1, 2]
            : [0, 1, 2, 3];

        const objects = [...ruleObjects()];

        for (const i of revealed) {
            const [name, equation, color, positive] = data[i];
            const [x, y] = positions[i];

            objects.push(
                ...resultCell(name, equation, x, y, color, positive)
            );
        }

        return objects;
    }

    // Main schedule: the earliest possible laboratory timetable.
    const heading = text(
        "Laboratory schedule",
        P ? 34 : 33,
        WHITE,
        P ? -0.55 : -2.15,
        P ? 5.05 : 2.92
    );

    const names = ["Layout", "Wiring", "Benches", "Inspection"];
    const colors = [NEUTRAL, BLUE, ORANGE, NEUTRAL];

    const labels = names.map((name, i) =>
        text(name, P ? 24 : 28, colors[i], labelX, rows[i])
    );

    const rails = rows.map(y =>
        rect(
            x7 - x0,
            barH,
            (x0 + x7) / 2,
            y,
            GRID,
            0.22,
            1
        )
    );

    const gridLines = [];

    for (let d = 0; d <= 7; d++) {
        gridLines.push(
            line(
                X(d),
                rows[0] + barH / 2 + 0.10,
                X(d),
                axisY,
                GRID,
                1
            )
        );
    }

    const axis = line(x0, axisY, x7, axisY, MUTED, 2);
    const ticks = [];
    const dayNumbers = [];

    for (let d = 0; d <= 7; d++) {
        ticks.push(
            line(
                X(d),
                axisY,
                X(d),
                axisY - 0.10,
                MUTED,
                2
            )
        );

        dayNumbers.push(
            text(
                String(d),
                P ? 25 : 24,
                d === 7 ? GOLD : WHITE,
                X(d),
                axisY - (P ? 0.30 : 0.26)
            )
        );
    }

    const daysLabel = text(
        "Days",
        P ? 23 : 24,
        MUTED,
        labelX,
        axisY - (P ? 0.30 : 0.26)
    );

    const layout = jobBar(0, 2, 0, NEUTRAL);
    const wiring = jobBar(2, 6, 1, BLUE);
    const benches = jobBar(2, 5, 2, ORANGE);
    const inspection = jobBar(6, 7, 3, NEUTRAL);

    const openingLine = line(
        X(7),
        rows[0] + barH / 2 + 0.30,
        X(7),
        axisY,
        GOLD,
        3
    );

    const openingDot = dot(
        X(7),
        rows[0] + barH / 2 + 0.30,
        GOLD,
        0.085
    );

    const openingLabel = text(
        "Opening",
        P ? 23 : 25,
        GOLD,
        X(7) - (P ? 0.48 : 0.58),
        rows[0] + barH / 2 + (P ? 0.64 : 0.47)
    );

    const initialGap = interval(5, 6, 2, ORANGE, 0.13);
    const usedFloat = interval(2, 3, 2, ORANGE, 0.10);

    const gapLabel = text(
        "1 day",
        P ? 22 : 24,
        ORANGE,
        (X(5) + X(6)) / 2,
        rows[2] + barH / 2 + (P ? 0.28 : 0.18)
    );

    const delayLabel = text(
        "1 day",
        P ? 22 : 24,
        ORANGE,
        (X(2) + X(3)) / 2,
        rows[2] + barH / 2 + (P ? 0.28 : 0.18)
    );

    // 0: Look at the laboratory schedule on this time line.
    await until(S(0));
    await enter(
        heading,
        ...gridLines,
        ...rails,
        ...labels,
        axis,
        ...ticks,
        ...dayNumbers,
        daysLabel,
        layout,
        wiring,
        benches,
        inspection,
        openingLine,
        openingDot,
        openingLabel
    );

    // 1: Each coloured bar shows when a team works.
    await until(S(1));
    await play(
        new M.Indicate(layout),
        new M.Indicate(wiring),
        new M.Indicate(benches),
        new M.Indicate(inspection)
    );

    // 2: The numbers along the bottom show days.
    await until(S(2));
    await play(
        new M.Indicate(daysLabel),
        ...dayNumbers.map(n => new M.Indicate(n))
    );

    // 3: The orange bench bar begins on day two.
    await until(S(3));

    const benchStartDot = dot(
        X(2),
        rows[2] - barH / 2,
        ORANGE,
        0.075
    );

    await enter(benchStartDot);

    await play(
        new M.Indicate(dayNumbers[2]),
        new M.Indicate(benchStartDot)
    );

    // 4: It ends on day five.
    await until(S(4));

    const benchFinishDot = dot(
        X(5),
        rows[2] - barH / 2,
        ORANGE,
        0.075
    );

    await enter(benchFinishDot, initialGap);

    await play(
        new M.Indicate(dayNumbers[5]),
        new M.Indicate(benchFinishDot)
    );

    // 5: Now imagine that the bench team arrives one day late.
    await until(S(5));

    await replacePanel(
        message(
            "What if benches start one day late?",
            "The job still takes three days.",
            ORANGE
        ),
        new M.Indicate(benches)
    );

    // 6: Let us move its entire bar one day to the right.
    await until(S(6));

    await play(
        new M.Transform(benches, jobBar(3, 6, 2, ORANGE)),
        new M.Transform(
            benchStartDot,
            dot(X(3), rows[2] - barH / 2, ORANGE, 0.075)
        ),
        new M.Transform(
            benchFinishDot,
            dot(X(6), rows[2] - barH / 2, ORANGE, 0.075)
        ),
        new M.FadeOut(initialGap),
        new M.FadeIn(usedFloat)
    );

    live.delete(initialGap);
    live.add(usedFloat);

    // 7: The job now starts on day three.
    await until(S(7));

    await replacePanel(
        message("New start: day 3", "Duration: 3 days", ORANGE),
        new M.Indicate(dayNumbers[3]),
        new M.Indicate(benchStartDot)
    );

    // 8: Three plus three equals six.
    await until(S(8));

    await replacePanel(
        [
            text(
                "Start + Duration = Finish",
                P ? 29 : 28,
                MUTED,
                0,
                panelY + (P ? 0.52 : 0.23)
            ),
            text(
                "3 + 3 = 6",
                P ? 51 : 44,
                ORANGE,
                0,
                panelY - (P ? 0.39 : 0.32)
            )
        ],
        new M.Indicate(benches)
    );

    // 9: It finishes on day six.
    await until(S(9));

    await play(
        new M.Indicate(dayNumbers[6]),
        new M.Indicate(benchFinishDot)
    );

    // 10: Does inspection need to start later?
    await until(S(10));

    await replacePanel(
        message(
            "Must inspection start later?",
            "Look at the start of inspection.",
            WHITE
        ),
        new M.Indicate(inspection)
    );

    // 11: No, inspection can still start on day six.
    await until(S(11));

    const inspectionStartDot = dot(
        X(6),
        rows[3] - barH / 2,
        GREEN,
        0.075
    );

    await enter(inspectionStartDot);

    await replacePanel(
        message(
            "Inspection still starts on day 6",
            "Both teams are ready.",
            GREEN
        ),
        new M.Indicate(inspectionStartDot),
        new M.Indicate(dayNumbers[6])
    );

    // 12: The laboratory still opens on day seven.
    await until(S(12));

    await replacePanel(
        message(
            "Opening: day 7",
            "The project finish has not changed.",
            GREEN
        ),
        new M.Indicate(openingLine),
        new M.Indicate(openingLabel),
        new M.Indicate(dayNumbers[7])
    );

    // 13: So the bench job has one day of spare time.
    await until(S(13));

    await enter(delayLabel);

    await replacePanel(
        message(
            "One day of spare time",
            "Benches can start on day 2 or day 3.",
            ORANGE
        ),
        new M.Indicate(usedFloat)
    );

    // 14: We call this spare time total float.
    await until(S(14));

    await replacePanel(
        message("Total float", "Spare time available to a job.", GOLD),
        new M.Indicate(delayLabel)
    );

    // 15: Total float measures how much a job can move
    // without delaying the project.
    await until(S(15));

    await play(
        new M.Indicate(usedFloat),
        new M.Indicate(openingLine),
        new M.Indicate(openingDot)
    );

    // 16: We calculate it by subtracting the earliest start
    // from the latest start.
    await until(S(16));

    await replacePanel([
        ...ruleObjects(),
        text(
            "Latest start − Earliest start",
            P ? 29 : 32,
            WHITE,
            0,
            P ? -3.58 : -2.64
        )
    ]);

    // 17: For benches, three minus two equals one day.
    await until(S(17));

    await replacePanel(
        calculation("Benches", "3 − 2 = 1 day", ORANGE),
        new M.Indicate(dayNumbers[3]),
        new M.Indicate(dayNumbers[2])
    );

    // 18: Now look at the wiring team.
    await until(S(18));

    await play(
        new M.Indicate(wiring),
        new M.Indicate(labels[1])
    );

    // 19: Your turn. Its latest start is two, and its earliest
    // start is two. Find its total float.
    await until(S(19));

    await replacePanel(
        [
            text(
                "Wiring",
                P ? 34 : 30,
                BLUE,
                0,
                panelY + (P ? 0.68 : 0.32)
            ),
            text(
                "Latest start: 2     Earliest start: 2",
                P ? 25 : 28,
                WHITE,
                0,
                panelY + (P ? 0.05 : -0.14)
            ),
            text(
                "Find its total float.",
                P ? 28 : 25,
                GOLD,
                0,
                panelY - (P ? 0.65 : 0.55)
            )
        ],
        new M.Indicate(dayNumbers[2])
    );

    // 20: Seven seconds of independent calculation.
    // The laboratory schedule remains visible above the card.
    await until(S(20));

    const card = rect(
        P ? 7.05 : 11.80,
        P ? 3.30 : 1.45,
        0,
        panelY,
        GRID,
        0.65,
        2
    );

    const taskX = P ? -0.60 : -1.25;
    const ringX = P ? 2.43 : 4.65;
    const ringY = panelY;
    const ringR = P ? 0.48 : 0.48;

    const turnTitle = text(
        "YOUR TURN",
        P ? 32 : 28,
        GOLD,
        taskX,
        panelY + (P ? 1.02 : 0.46)
    );

    const taskLine = text(
        "Find the total float of wiring.",
        P ? 26 : 28,
        WHITE,
        taskX,
        panelY + (P ? 0.33 : 0.04)
    );

    const taskEquation = text(
        "2 − 2 = ?",
        P ? 46 : 39,
        BLUE,
        taskX,
        panelY - (P ? 0.40 : 0.42)
    );

    const turnInstruction = P
        ? [
            text(
                "Work it out on paper.",
                22,
                MUTED,
                taskX,
                panelY - 1.06
            )
        ]
        : [];

    const countdown = [];

    for (let k = 0; k < 7; k++) {
        const angle = Math.PI / 2 - k * 2 * Math.PI / 7;

        countdown.push(
            dot(
                ringX + ringR * Math.cos(angle),
                ringY + ringR * Math.sin(angle),
                GOLD,
                P ? 0.073 : 0.068
            )
        );
    }

    await replacePanel([
        card,
        turnTitle,
        taskLine,
        taskEquation,
        ...turnInstruction,
        ...countdown
    ]);

    const pauseDuration = E(20) - S(20);

    for (let k = 0; k < countdown.length; k++) {
        await until(
            S(20) + pauseDuration * (k + 0.70) / countdown.length
        );

        await play(
            new M.FadeOut(countdown[k], { duration: 0.20 })
        );

        live.delete(countdown[k]);
    }

    // 21: Let us check together.
    await until(S(21));

    await replacePanel(
        calculation("Wiring", "2 − 2 = ?", BLUE),
        new M.Indicate(wiring)
    );

    // 22: Two minus two equals zero.
    await until(S(22));

    await replacePanel(
        calculation("Wiring", "2 − 2 = 0 days", BLUE),
        new M.Indicate(dayNumbers[2])
    );

    // 23: In the same way, layout has zero minus zero,
    // which equals zero.
    await until(S(23));

    await replacePanel(
        summaryObjects(3),
        new M.Indicate(layout),
        new M.Indicate(dayNumbers[0])
    );

    // 24: Inspection has six minus six, which also equals zero.
    await until(S(24));

    await replacePanel(
        summaryObjects(4),
        new M.Indicate(inspection),
        new M.Indicate(dayNumbers[6])
    );

    // 25: Only benches have positive total float.
    // Restore the earliest schedule to expose the spare interval.
    await until(S(25));

    await play(
        new M.Transform(benches, jobBar(2, 5, 2, ORANGE)),
        new M.FadeOut(usedFloat),
        new M.FadeOut(delayLabel),
        new M.FadeOut(benchStartDot),
        new M.FadeOut(benchFinishDot),
        new M.FadeOut(inspectionStartDot),
        new M.FadeIn(initialGap),
        new M.FadeIn(gapLabel)
    );

    [
        usedFloat,
        delayLabel,
        benchStartDot,
        benchFinishDot,
        inspectionStartDot
    ].forEach(o => live.delete(o));

    live.add(initialGap);
    live.add(gapLabel);

    const ruleCount = P ? 2 : 1;
    const benchResultBox = panel[ruleCount + 6];
    const benchResultValue = panel[ruleCount + 8];

    await play(
        new M.Indicate(initialGap),
        new M.Indicate(benchResultBox),
        new M.Indicate(benchResultValue)
    );

    // 26: Remember: latest start minus earliest start
    // gives total float.
    await until(S(26));

    await play(
        ...panel
            .slice(0, ruleCount)
            .map(o => new M.Indicate(o))
    );

    // 27: Total float protects the final project date.
    await until(S(27));

    await play(
        new M.Indicate(openingLine),
        new M.Indicate(openingLabel),
        new M.Indicate(dayNumbers[7])
    );

    // 28: Next, we will measure spare time using the start
    // of the following job.
    await until(S(28));

    const followingStart = dot(
        X(6),
        rows[3] + barH / 2,
        GOLD,
        0.075
    );

    const guideToInspection = line(
        X(6),
        rows[2] - barH / 2,
        X(6),
        rows[3] + barH / 2,
        GOLD,
        2.5
    );

    await enter(followingStart, guideToInspection);

    await play(
        new M.Indicate(initialGap),
        new M.Indicate(followingStart),
        new M.Indicate(inspection)
    );

    await until(E(28));

    // Clear every remaining scene object.
    await leave(...Array.from(live));
}
