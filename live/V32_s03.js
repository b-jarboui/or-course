// STEP 03
export default async function (L) {
    const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

    // V32 - Find the Earliest Finish
    // All 63 narration beats are synchronized individually.
    // Browser rendering must be verified in the main session.

    const BLUE   = '#38A9F5';
    const ORANGE = '#FFAA45';
    const GREEN  = '#55D99A';
    const PURPLE = '#BD94FF';
    const GOLD   = '#FFD76A';
    const RED    = '#FF6978';
    const WHITE  = '#F3F7FF';
    const MUTED  = '#A4B4CA';
    const GRID   = '#293B51';
    const PANEL  = '#142439';
    const DARK   = '#0D1828';

    const live = new Set();

    const p = (x, y) => [x, y, 0];

    function text(value, x, y, height, color = WHITE, maxWidth = 12) {
        const m = new M.Text({
            text: String(value),
            fontSize: 36,
            color
        });

        const h = m.getHeight();

        if (h > 0) m.scale(height / h);

        const w = m.getWidth();

        if (w > maxWidth) m.scale(maxWidth / w);

        m.moveTo(p(x, y));

        return m;
    }

    function rect(x, y, w, h, color, fill = color, opacity = 0.15, stroke = 2) {
        const m = new M.Rectangle({
            width: w,
            height: h,
            color,
            strokeWidth: stroke
        });

        m.setFill(fill, opacity);
        m.moveTo(p(x, y));

        return m;
    }

    function line(x1, y1, x2, y2, color = GRID, width = 1.5) {
        return new M.Line({
            start: p(x1, y1),
            end: p(x2, y2),
            color,
            strokeWidth: width
        });
    }

    function dot(x, y, radius, color) {
        const d = new M.Circle({
            radius,
            color,
            strokeWidth: 1
        });

        d.setFill(color, 1);
        d.moveTo(p(x, y));

        return d;
    }

    function arrow(x1, y1, x2, y2, color) {
        return new M.Arrow({
            start: p(x1, y1),
            end: p(x2, y2),
            color,
            strokeWidth: 3,
            tipLength: P ? 0.17 : 0.18,
            tipWidth: P ? 0.14 : 0.15,
            buff: 0
        });
    }

    function enter(...objects) {
        return objects.flat().filter(Boolean).map(m => {
            live.add(m);
            return new M.FadeIn(m, { duration: 0.45 });
        });
    }

    function leave(...objects) {
        return objects.flat().filter(m => m && live.has(m)).map(m => {
            live.delete(m);
            return new M.FadeOut(m, { duration: 0.3 });
        });
    }

    function pulse(...objects) {
        return objects.flat().filter(m => m && live.has(m)).map(m =>
            new M.Indicate(m, {
                color: GOLD,
                scaleFactor: 1.035,
                duration: 0.8
            })
        );
    }

    async function animate(...animations) {
        const list = animations.flat().filter(Boolean);

        if (list.length) await play(...list);
    }

    // ------------------------------------------------------------
    // Responsive stage layout
    // ------------------------------------------------------------

    const nx = P ? 2.55 : 4.45;
    const ny = P ? 4.20 : 2.02;
    const branch = P ? 0.93 : 0.62;

    const nodeW = P ? 1.91 : 2.35;
    const nodeH = P ? 1.32 : 0.88;

    const axisY = P ? 1.53 : 0.77;

    const x0 = P ? -1.72 : -3.72;
    const x10 = P ? 3.37 : 5.76;

    const unit = (x10 - x0) / 10;
    const X = day => x0 + day * unit;

    const rowGap = P ? 1.05 : 0.66;
    const firstRow = P ? 0.71 : 0.20;
    const Y = row => firstRow - row * rowGap;

    const rowX = P ? -2.91 : -5.45;
    const rowW = P ? 1.79 : 2.45;
    const rowH = P ? 0.78 : 0.48;

    const barH = P ? 0.49 : 0.34;
    const bottom = Y(3) - (P ? 0.48 : 0.29);

    const calcY = P ? -4.47 : -2.70;
    const calcH = P ? 1.47 : 0.89;
    const calcW = P ? 6.96 : 11.65;

    const activity = [
        { id: 'L', name: 'Layout',     duration: 2, color: BLUE },
        { id: 'W', name: 'Wiring',     duration: 4, color: ORANGE },
        { id: 'B', name: 'Benches',    duration: 3, color: GREEN },
        { id: 'I', name: 'Inspection', duration: 1, color: PURPLE }
    ];

    // ------------------------------------------------------------
    // Activity-on-node network
    // ------------------------------------------------------------

    function node(a, x, y) {
        const body = rect(
            x, y, nodeW, nodeH,
            a.color, PANEL, 1, 2.6
        );

        const title = text(
            `${a.id} · ${a.name}`,
            x,
            y + nodeH * 0.19,
            P ? 0.235 : 0.215,
            a.color,
            nodeW - 0.20
        );

        const duration = text(
            `${a.duration} ${a.duration === 1 ? 'day' : 'days'}`,
            x,
            y - nodeH * 0.20,
            P ? 0.29 : 0.24,
            WHITE,
            nodeW - 0.24
        );

        return {
            x, y, body, title, duration,
            objects: [body, title, duration]
        };
    }

    const nL = node(activity[0], -nx, ny);
    const nW = node(activity[1], 0, ny + branch);
    const nB = node(activity[2], 0, ny - branch);
    const nI = node(activity[3], nx, ny);

    const edgeLW = arrow(
        nL.x + nodeW / 2 + 0.04, nL.y + nodeH * 0.14,
        nW.x - nodeW / 2 - 0.04, nW.y,
        ORANGE
    );

    const edgeLB = arrow(
        nL.x + nodeW / 2 + 0.04, nL.y - nodeH * 0.14,
        nB.x - nodeW / 2 - 0.04, nB.y,
        GREEN
    );

    const edgeWI = arrow(
        nW.x + nodeW / 2 + 0.04, nW.y,
        nI.x - nodeW / 2 - 0.04, nI.y + nodeH * 0.14,
        ORANGE
    );

    const edgeBI = arrow(
        nB.x + nodeW / 2 + 0.04, nB.y,
        nI.x - nodeW / 2 - 0.04, nI.y - nodeH * 0.14,
        GREEN
    );

    const network = [
        edgeLW, edgeLB, edgeWI, edgeBI,
        ...nL.objects, ...nW.objects,
        ...nB.objects, ...nI.objects
    ];

    // ------------------------------------------------------------
    // Elapsed-days chart
    // ------------------------------------------------------------

    const axis = line(x0, axisY, x10, axisY, MUTED, 2);

    const axisTitle = text(
        P ? 'Days passed' : 'Days since project start',
        rowX,
        axisY + (P ? 0.09 : 0),
        P ? 0.17 : 0.20,
        MUTED,
        rowW
    );

    const ticks = [];
    const tickNumbers = [];
    const gridLines = [];

    for (let d = 0; d <= 10; d++) {
        ticks.push(
            line(
                X(d), axisY - 0.055,
                X(d), axisY + 0.055,
                MUTED, 1.5
            )
        );

        tickNumbers.push(
            text(
                d,
                X(d),
                axisY + (P ? 0.28 : 0.19),
                P ? 0.21 : 0.19,
                WHITE,
                unit * 0.83
            )
        );

        gridLines.push(
            line(X(d), axisY - 0.06, X(d), bottom, GRID, 1)
        );
    }

    const rows = activity.map((a, i) => {
        const bg = rect(
            rowX, Y(i), rowW, rowH,
            a.color, PANEL, 1, 1.4
        );

        const label = text(
            `${a.id} · ${a.name}`,
            rowX,
            Y(i),
            P ? 0.20 : 0.23,
            a.color,
            rowW - 0.15
        );

        return { bg, label };
    });

    const rowObjects = rows.flatMap(r => [r.bg, r.label]);

    const rowGuides = activity.map((a, i) =>
        line(x0, Y(i), x10, Y(i), GRID, 1)
    );

    const chart = [
        ...gridLines,
        ...rowGuides,
        axis,
        axisTitle,
        ...ticks,
        ...tickNumbers,
        ...rowObjects
    ];

    // ------------------------------------------------------------
    // Schedule bars
    // ------------------------------------------------------------

    function makeBar(row, start, finish, color) {
        const y = Y(row);
        const width = (finish - start) * unit;
        const center = (X(start) + X(finish)) / 2;

        const body = rect(
            center, y, width, barH,
            color, color, 0.86, 1.5
        );

        const duration = text(
            `${finish - start}`,
            center, y,
            P ? 0.235 : 0.215,
            DARK,
            Math.max(0.15, width - 0.09)
        );

        const startDot = dot(
            X(start), y, P ? 0.052 : 0.04, WHITE
        );

        const endDot = dot(
            X(finish), y, P ? 0.065 : 0.05, color
        );

        const startLabel = text(
            start,
            X(start),
            y - barH / 2 - (P ? 0.16 : 0.10),
            P ? 0.18 : 0.145,
            color,
            unit * 0.68
        );

        const finishLabel = text(
            finish,
            X(finish),
            y - barH / 2 - (P ? 0.16 : 0.10),
            P ? 0.18 : 0.145,
            color,
            unit * 0.68
        );

        return {
            body,
            duration,
            startDot,
            endDot,
            startLabel,
            finishLabel,
            objects: [
                body, duration, startDot, endDot,
                startLabel, finishLabel
            ]
        };
    }

    const barL = makeBar(0, 0, 2, BLUE);
    const barW = makeBar(1, 2, 6, ORANGE);
    const barB = makeBar(2, 2, 5, GREEN);
    const barI = makeBar(3, 6, 7, PURPLE);

    const wrongB = makeBar(2, 6, 9, GREEN);
    const wrongI = makeBar(3, 9, 10, PURPLE);

    // ------------------------------------------------------------
    // Reusable calculation panel
    // ------------------------------------------------------------

    let calculation = [];

    function makeCalculation(label, expression, color = WHITE) {
        const body = rect(
            0, calcY, calcW, calcH,
            color, PANEL, 1, 1.6
        );

        const heading = text(
            label,
            0,
            calcY + calcH * 0.26,
            P ? 0.22 : 0.17,
            MUTED,
            calcW - 0.35
        );

        const formula = text(
            expression,
            0,
            calcY - calcH * 0.12,
            P ? 0.43 : 0.34,
            color,
            calcW - 0.40
        );

        return [body, heading, formula];
    }

    async function calculate(label, expression, color = WHITE, extra = []) {
        const next = makeCalculation(label, expression, color);

        await animate(
            leave(calculation),
            enter(next),
            extra
        );

        calculation = next;
    }

    function dayGuide(day, color = GOLD, yTop = axisY - 0.07, yBottom = bottom) {
        return line(X(day), yTop, X(day), yBottom, color, 2.3);
    }

    const day0 = dayGuide(0, BLUE);
    const day2 = dayGuide(2, BLUE);
    const day5 = dayGuide(5, GREEN);
    const day6 = dayGuide(6, ORANGE);
    const day7 = dayGuide(7, GOLD);
    const day10 = dayGuide(10, RED);

    // ------------------------------------------------------------
    // Narration beats 0-12: layout
    // ------------------------------------------------------------

    await until(S(0));

    await animate(
        enter(network)
    );

    await until(S(1));

    await animate(
        pulse(nI.body, nI.title)
    );

    await until(S(2));

    await animate(
        enter(chart)
    );

    await until(S(3));

    await animate(
        enter(day0),
        pulse(tickNumbers[0])
    );

    await until(S(4));

    await animate(
        pulse(axisTitle, axis)
    );

    await until(S(5));

    await calculate(
        'FIRST ACTIVITY',
        'Which job can start immediately?',
        GOLD
    );

    await until(S(6));

    await animate(
        pulse(nL.body, nL.title, rows[0].label)
    );

    await until(S(7));

    await calculate(
        'LAYOUT · L',
        'Start: 0     Duration: 2',
        BLUE,
        pulse(nL.duration, tickNumbers[0])
    );

    await until(S(8));

    await calculate(
        'HOW TO FIND THE FINISH TIME',
        'Finish = Start + Duration',
        WHITE
    );

    await until(S(9));

    await animate(
        pulse(nL.duration, calculation[2])
    );

    await until(S(10));

    await calculate(
        'LAYOUT · L',
        '0 + 2 = 2',
        BLUE
    );

    await until(S(11));

    await animate(
        leave(day0),
        enter(barL.objects, day2),
        pulse(nL.body)
    );

    await until(S(12));

    await animate(
        pulse(barL.finishLabel, tickNumbers[2])
    );

    // ------------------------------------------------------------
    // Narration beats 13-20: wiring
    // ------------------------------------------------------------

    await until(S(13));

    await animate(
        pulse(edgeLW)
    );

    await until(S(14));

    await animate(
        pulse(barL.endDot, nW.body, rows[1].label)
    );

    await until(S(15));

    await calculate(
        'WIRING · W',
        'Start = 2',
        ORANGE,
        pulse(tickNumbers[2], day2)
    );

    await until(S(16));

    await calculate(
        'WIRING · W',
        'Start: 2     Duration: 4',
        ORANGE,
        pulse(nW.duration)
    );

    await until(S(17));

    await calculate(
        'WIRING · W',
        '2 + 4 = 6',
        ORANGE
    );

    await until(S(18));

    await animate(
        leave(day2),
        enter(barW.objects),
        pulse(nW.body)
    );

    await until(S(19));

    await animate(
        pulse(barW.body)
    );

    await until(S(20));

    await animate(
        pulse(
            barW.startLabel,
            barW.finishLabel,
            tickNumbers[2],
            tickNumbers[6]
        )
    );

    // ------------------------------------------------------------
    // Narration beats 21-24: student calculation
    // The bench finish time remains hidden.
    // ------------------------------------------------------------

    await until(S(21));

    await animate(
        pulse(edgeLB, nB.body, rows[2].label)
    );

    await until(S(22));

    await calculate(
        'BENCHES · B',
        'Start: 2     Duration: 3',
        GREEN,
        pulse(nB.duration, tickNumbers[2])
    );

    await until(S(23));

    await calculate(
        'YOUR TURN',
        '2 + 3 = ?',
        GOLD
    );

    // Student card replaces only the calculation panel.
    // Existing layout and wiring bars remain unobstructed.

    const turnX = 0;
    const turnY = P ? -4.47 : -2.70;
    const turnW = calcW;
    const turnH = P ? 1.85 : 0.94;

    const ringX = turnW / 2 - (P ? 0.79 : 0.72);
    const ringY = turnY;
    const ringR = P ? 0.53 : 0.32;

    const cardTextX = P ? -0.62 : -0.45;

    const turnPanel = rect(
        turnX, turnY, turnW, turnH,
        GOLD, PANEL, 1, 2
    );

    const turnTitle = text(
        'YOUR TURN',
        cardTextX,
        turnY + turnH * 0.30,
        P ? 0.24 : 0.17,
        GOLD,
        turnW - 2.0
    );

    const turnQuestion = text(
        'When will the benches be ready?',
        cardTextX,
        turnY + turnH * 0.055,
        P ? 0.245 : 0.19,
        WHITE,
        turnW - 2.15
    );

    const turnEquation = text(
        '2 + 3 = ?',
        cardTextX,
        turnY - turnH * 0.26,
        P ? 0.40 : 0.27,
        GREEN,
        turnW - 2.0
    );

    const ringCenter = text(
        '?',
        ringX,
        ringY,
        P ? 0.31 : 0.20,
        GOLD,
        ringR
    );

    const countdown = Array.from({ length: 7 }, (_, k) => {
        const angle = Math.PI / 2 - k * Math.PI * 2 / 7;

        return dot(
            ringX + ringR * Math.cos(angle),
            ringY + ringR * Math.sin(angle),
            P ? 0.065 : 0.042,
            GOLD
        );
    });

    const turnCard = [
        turnPanel,
        turnTitle,
        turnQuestion,
        turnEquation,
        ringCenter
    ];

    await until(S(24));

    await animate(
        leave(calculation),
        enter(turnCard, countdown)
    );

    calculation = [];

    const pauseDuration = E(24) - S(24);

    for (let k = 0; k < countdown.length; k++) {
        await until(
            S(24) + pauseDuration * (k + 0.70) / countdown.length
        );

        if (live.has(countdown[k])) {
            live.delete(countdown[k]);

            await play(
                new M.FadeOut(countdown[k], {
                    duration: 0.18
                })
            );
        }
    }

    // ------------------------------------------------------------
    // Narration beats 25-32: reveal bench answer
    // ------------------------------------------------------------

    await until(S(25));

    await calculate(
        'LET US CHECK TOGETHER',
        'Start + Duration',
        WHITE,
        leave(turnCard, countdown)
    );

    await until(S(26));

    await calculate(
        'BENCHES · B',
        '2 + ...',
        GREEN,
        pulse(tickNumbers[2], barL.finishLabel)
    );

    await until(S(27));

    await calculate(
        'BENCHES · B',
        '2 + 3',
        GREEN,
        pulse(nB.duration)
    );

    await until(S(28));

    await calculate(
        'BENCHES · B',
        '2 + 3 = 5',
        GREEN
    );

    await until(S(29));

    await animate(
        enter(barB.objects),
        pulse(nB.body)
    );

    await until(S(30));

    await animate(
        pulse(barB.body)
    );

    await until(S(31));

    const commonStart = line(
        X(2),
        Y(1) + barH / 2 + 0.07,
        X(2),
        Y(2) - barH / 2 - 0.06,
        GOLD,
        2.6
    );

    await animate(
        enter(commonStart),
        pulse(barW.startLabel, barB.startLabel)
    );

    await until(S(32));

    await calculate(
        'COMPARE THE FINISH TIMES',
        '6 − 5 = 1 day',
        GOLD,
        [
            ...leave(commonStart),
            ...pulse(barW.finishLabel, barB.finishLabel)
        ]
    );

    // ------------------------------------------------------------
    // Narration beats 33-45: merge and inspection
    // ------------------------------------------------------------

    await until(S(33));

    await animate(
        pulse(edgeWI, edgeBI, nI.body)
    );

    await until(S(34));

    await calculate(
        'INSPECTION · I',
        'When can it start?',
        PURPLE
    );

    await until(S(35));

    await animate(
        enter(day5),
        pulse(barB.finishLabel, tickNumbers[5])
    );

    await until(S(36));

    await animate(
        enter(day6),
        pulse(barW.finishLabel, tickNumbers[6])
    );

    await until(S(37));

    await calculate(
        'INSPECTION · I',
        'Can we start at day 5?',
        GOLD,
        pulse(tickNumbers[5])
    );

    await until(S(38));

    // A small cross marks the proposed, premature starting point.

    const crossSize = P ? 0.16 : 0.13;

    const crossA = line(
        X(5) - crossSize, Y(3) - crossSize,
        X(5) + crossSize, Y(3) + crossSize,
        RED, 3.5
    );

    const crossB = line(
        X(5) - crossSize, Y(3) + crossSize,
        X(5) + crossSize, Y(3) - crossSize,
        RED, 3.5
    );

    await calculate(
        'NOT READY AT DAY 5',
        'Both jobs must be finished.',
        RED,
        [
            ...enter(crossA, crossB),
            ...pulse(edgeWI, edgeBI)
        ]
    );

    await until(S(39));

    await calculate(
        'EARLIEST INSPECTION START',
        'Wait until day 6',
        PURPLE,
        [
            ...leave(crossA, crossB, day5),
            ...pulse(day6, tickNumbers[6])
        ]
    );

    await until(S(40));

    await calculate(
        'THE WAITING RULE',
        'Choose the larger finish time',
        WHITE,
        pulse(barB.finishLabel, barW.finishLabel)
    );

    await until(S(41));

    await calculate(
        'COMPARE BOTH ARRIVALS',
        'max(5, 6) = 6',
        GOLD,
        pulse(tickNumbers[5], tickNumbers[6])
    );

    await until(S(42));

    const inspectionStart = dot(
        X(6), Y(3), P ? 0.095 : 0.075, PURPLE
    );

    await calculate(
        'INSPECTION · I',
        'Earliest start = 6',
        PURPLE,
        enter(inspectionStart)
    );

    await until(S(43));

    await calculate(
        'INSPECTION · I',
        'Start: 6     Duration: 1',
        PURPLE,
        pulse(nI.duration)
    );

    await until(S(44));

    await calculate(
        'INSPECTION · I',
        '6 + 1 = 7',
        PURPLE,
        [
            ...leave(inspectionStart, day6),
            ...enter(barI.objects)
        ]
    );

    await until(S(45));

    await calculate(
        'EARLIEST PROJECT FINISH',
        'Laboratory ready at day 7',
        GOLD,
        [
            ...enter(day7),
            ...pulse(nI.body, barI.finishLabel)
        ]
    );

    // ------------------------------------------------------------
    // Narration beats 46-52: incorrect sequential calculation
    // Keep the original dependency network visible.
    // ------------------------------------------------------------

    await until(S(46));

    await calculate(
        'A COMMON MISTAKE',
        'What if we add every duration?',
        RED
    );

    await until(S(47));

    await calculate(
        'ADDING ALL FOUR DURATIONS',
        '2 + 4 + 3 + 1',
        WHITE,
        pulse(
            nL.duration,
            nW.duration,
            nB.duration,
            nI.duration
        )
    );

    await until(S(48));

    await calculate(
        'FIRST ADDITION',
        '2 + 4 = 6',
        WHITE,
        pulse(barL.duration, barW.duration)
    );

    await until(S(49));

    await calculate(
        'SECOND ADDITION',
        '6 + 3 = 9',
        WHITE,
        pulse(nB.duration)
    );

    await until(S(50));

    await calculate(
        'THIRD ADDITION',
        '9 + 1 = 10',
        RED,
        pulse(nI.duration)
    );

    await until(S(51));

    // The hypothetical wrong schedule introduces waiting
    // that is not required by the actual precedence network.

    await calculate(
        'INCORRECT SEQUENTIAL SCHEDULE',
        '10 days instead of 7',
        RED,
        [
            ...leave(barB.objects, barI.objects, day7),
            ...enter(wrongB.objects, wrongI.objects, day10)
        ]
    );

    await until(S(52));

    const wrongWaitArrow = arrow(
        X(6),
        Y(1) - barH / 2 - 0.035,
        X(6),
        Y(2) + barH / 2 + 0.035,
        RED
    );

    await calculate(
        'LOOK AT THE EXTRA WAITING',
        'Why should B wait for W?',
        GOLD,
        [
            ...enter(wrongWaitArrow),
            ...pulse(wrongB.startLabel)
        ]
    );

    // ------------------------------------------------------------
    // Narration beats 53-57: restore parallel schedule
    // ------------------------------------------------------------

    await until(S(53));

    // Rebuild the bars as fresh objects after their earlier fade-out.

    const correctB = makeBar(2, 2, 5, GREEN);
    const correctI = makeBar(3, 6, 7, PURPLE);
    const correctFinish = dayGuide(7, GOLD);

    await calculate(
        'CORRECT PARALLEL SCHEDULE',
        'Wiring and benches work together',
        GREEN,
        [
            ...leave(
                wrongWaitArrow,
                wrongB.objects,
                wrongI.objects,
                day10
            ),
            ...enter(
                correctB.objects,
                correctI.objects,
                correctFinish
            )
        ]
    );

    await until(S(54));

    await animate(
        pulse(edgeLW, edgeLB)
    );

    await until(S(55));

    await animate(
        pulse(barW.body, correctB.body)
    );

    await until(S(56));

    // Outline the shared interval without covering either bar.

    const sharedLeft = X(2);
    const sharedRight = X(5);

    const sharedTop = Y(1) + barH / 2 + (P ? 0.07 : 0.035);
    const sharedBottom = Y(2) - barH / 2 - (P ? 0.07 : 0.035);

    const sharedOutline = rect(
        (sharedLeft + sharedRight) / 2,
        (sharedTop + sharedBottom) / 2,
        sharedRight - sharedLeft + 0.08,
        sharedTop - sharedBottom,
        GOLD,
        GOLD,
        0,
        2.8
    );

    await calculate(
        'SHARED WORKING TIME',
        'From day 2 to day 5: 3 days',
        GOLD,
        enter(sharedOutline)
    );

    await until(S(57));

    await calculate(
        'TIME SAVED BY WORKING TOGETHER',
        '10 − 7 = 3 days',
        GOLD,
        pulse(sharedOutline)
    );

    // ------------------------------------------------------------
    // Narration beats 58-62: rule and recap
    // ------------------------------------------------------------

    await until(S(58));

    await calculate(
        'REMEMBER THE WAITING RULE',
        'Several activities lead to one',
        WHITE,
        [
            ...leave(sharedOutline),
            ...pulse(edgeWI, edgeBI)
        ]
    );

    await until(S(59));

    await calculate(
        'EARLIEST START OF THE NEXT ACTIVITY',
        'Start = Latest required finish',
        GOLD,
        pulse(nI.body)
    );

    await until(S(60));

    await calculate(
        'BOTH PREDECESSORS MUST BE READY',
        'max(5, 6) = 6',
        PURPLE,
        pulse(
            barW.finishLabel,
            correctB.finishLabel,
            edgeWI,
            edgeBI
        )
    );

    await until(S(61));

    // A restrained double-line glow marks the final completion day.

    const glowLeft = line(
        X(7) - 0.025,
        axisY - 0.07,
        X(7) - 0.025,
        bottom,
        GOLD, 1
    );

    const glowRight = line(
        X(7) + 0.025,
        axisY - 0.07,
        X(7) + 0.025,
        bottom,
        GOLD, 1
    );

    await calculate(
        'EARLIEST COMPLETION TIME',
        '7 DAYS',
        GOLD,
        [
            ...enter(glowLeft, glowRight),
            ...pulse(tickNumbers[7], correctI.finishLabel)
        ]
    );

    await until(S(62));

    await calculate(
        'NEXT: ANOTHER NETWORK METHOD',
        'Same project. Same 7 days.',
        WHITE,
        pulse(nL.body, nW.body, nB.body, nI.body)
    );

    // ------------------------------------------------------------
    // Clean exit, leaving the title and caption bands untouched.
    // ------------------------------------------------------------

    const finalDuration = Math.max(0, E(62) - S(62));

    await until(
        Math.max(
            S(62),
            E(62) - Math.min(0.55, finalDuration * 0.2)
        )
    );

    await animate(
        leave(Array.from(live))
    );
}
