// STEP 05
export default async function (L) {
    const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

    const WHITE = "#F1F5F9";
    const MUTED = "#94A3B8";
    const BLUE = "#38BDF8";
    const GOLD = "#FBBF24";
    const TEAL = "#2DD4BF";
    const GREEN = "#4ADE80";
    const PANEL = "#142438";
    const BORDER = "#334155";

    const v = P ? 1.75 : 1;
    const Y = y => y * v;
    const active = new Set();

    function text(s, x, y, size = 30, color = WHITE) {
        const m = new M.Text({
            text: String(s),
            fontSize: size,
            color
        });
        m.moveTo([x, Y(y), 0]);
        return m;
    }

    function rect(x, y, w, h, color, opacity = 0, stroke = 2) {
        const m = new M.Rectangle({
            width: w,
            height: h * v,
            color,
            strokeWidth: stroke
        });
        m.setFill(color, opacity);
        m.moveTo([x, Y(y), 0]);
        return m;
    }

    function line(x1, y1, x2, y2, color = MUTED, width = 2) {
        return new M.Line({
            start: [x1, Y(y1), 0],
            end: [x2, Y(y2), 0],
            color,
            strokeWidth: width
        });
    }

    function circle(x, y, radius, color, opacity = 1) {
        const m = new M.Circle({ radius, color });
        m.setFill(color, opacity);
        m.moveTo([x, Y(y), 0]);
        return m;
    }

    function enter(objects) {
        return objects.flat().map(m => {
            active.add(m);
            return new M.FadeIn(m);
        });
    }

    function leave(objects) {
        return objects.flat().filter(m => active.has(m)).map(m => {
            active.delete(m);
            return new M.FadeOut(m);
        });
    }

    function clear() {
        return leave(Array.from(active));
    }

    function highlight(objects, color = GOLD) {
        return objects.flat().map(m =>
            new M.Indicate(m, { color, scaleFactor: 1.04 })
        );
    }

    function fraction(n, d, x, y, color = WHITE) {
        const numerator = text(n, x, y + 0.20, 34, color);
        const denominator = text(d, x, y - 0.20, 34, color);
        const bar = line(x - 0.36, y, x + 0.36, y, color, 2);

        return {
            numerator,
            denominator,
            bar,
            objects: [numerator, bar, denominator]
        };
    }

    function timeline(max, names, top, spacing, axisY) {
        const x0 = P ? -1.95 : -4.15;
        const x1 = P ? 3.15 : 5.65;
        const labelX = P ? -3.05 : -5.55;
        const X = t => x0 + (x1 - x0) * t / max;
        const row = i => top - i * spacing;

        const base = [
            line(x0, axisY, x1, axisY, MUTED, 2)
        ];

        for (let t = 0; t <= max; t++) {
            base.push(
                line(X(t), axisY - 0.065, X(t), axisY + 0.065),
                text(t, X(t), axisY - 0.22, 24, MUTED)
            );
        }

        names.forEach((name, i) => {
            base.push(
                text(name, labelX, row(i), P ? 22 : 27),
                line(x0, row(i), x1, row(i), BORDER, 1)
            );
        });

        return {
            X,
            row,
            base,
            axisY
        };
    }

    function service(tl, i, start, end) {
        return rect(
            (tl.X(start) + tl.X(end)) / 2,
            tl.row(i),
            tl.X(end) - tl.X(start),
            0.31,
            TEAL,
            0.78,
            1
        );
    }

    function waiting(tl, i, start, end) {
        return rect(
            (tl.X(start) + tl.X(end)) / 2,
            tl.row(i),
            tl.X(end) - tl.X(start),
            0.31,
            GOLD,
            0.85,
            1
        );
    }

    function arrival(tl, i, t) {
        return circle(tl.X(t), tl.row(i), 0.085, BLUE);
    }

    function departure(tl, i, t) {
        return [
            line(
                tl.X(t), tl.row(i) - 0.24,
                tl.X(t), tl.row(i) + 0.24,
                GREEN, 4
            ),
            circle(tl.X(t), tl.row(i), 0.095, GREEN)
        ];
    }

    function queueGraph(max, intervals, top, bottom) {
        const x0 = P ? -2.85 : -5.15;
        const x1 = P ? 3.10 : 5.55;
        const X = t => x0 + (x1 - x0) * t / max;
        const axis = [
            line(x0, bottom, x1, bottom, MUTED, 2),
            line(x0, bottom, x0, top + 0.20, MUTED, 2),
            text("0", x0 - 0.24, bottom, 22, MUTED),
            text("1", x0 - 0.24, top, 22, MUTED),
            text("Jobs waiting", 0, top + 0.42, 28, GOLD)
        ];

        for (let i = 0; i <= max; i++) {
            axis.push(
                line(X(i), bottom - 0.055, X(i), bottom + 0.055),
                text(i, X(i), bottom - 0.23, 23, MUTED)
            );
        }

        const shaded = [];
        const graph = [];

        let last = 0;

        intervals.forEach(([a, b]) => {
            if (a > last) {
                graph.push(line(X(last), bottom, X(a), bottom, GOLD, 3));
            }

            shaded.push(
                rect(
                    (X(a) + X(b)) / 2,
                    (top + bottom) / 2,
                    X(b) - X(a),
                    top - bottom,
                    GOLD,
                    0.30,
                    1
                )
            );

            graph.push(
                line(X(a), bottom, X(a), top, GOLD, 3),
                line(X(a), top, X(b), top, GOLD, 3),
                line(X(b), top, X(b), bottom, GOLD, 3)
            );

            last = b;
        });

        if (last < max) {
            graph.push(line(X(last), bottom, X(max), bottom, GOLD, 3));
        }

        return {
            X,
            axis,
            shaded,
            graph,
            objects: [...axis, ...shaded, ...graph]
        };
    }

    // 0 — Follow the three completed customer visits.

    await until(S(0));

    const deskTitle = text("Customer departures", 0, 2.53, 36);

    const deskLegend = [
        text("Waiting", P ? -2.0 : -3.7, 2.02, 24, GOLD),
        text("Service", 0, 2.02, 24, TEAL),
        text("Departure", P ? 2.0 : 3.7, 2.02, 24, GREEN)
    ];

    const desk = timeline(
        6,
        ["Customer 1", "Customer 2", "Customer 3"],
        1.43,
        0.61,
        -0.19
    );

    const deskWaits = [
        waiting(desk, 1, 1, 2),
        waiting(desk, 2, 3, 4)
    ];

    const deskServices = [
        service(desk, 0, 0, 2),
        service(desk, 1, 2, 4),
        service(desk, 2, 4, 6)
    ];

    const deskArrivals = [
        arrival(desk, 0, 0),
        arrival(desk, 1, 1),
        arrival(desk, 2, 3)
    ];

    const deskDepartures = [
        ...departure(desk, 0, 2),
        ...departure(desk, 1, 4),
        ...departure(desk, 2, 6)
    ];

    const timeLabel = text("Time (minutes)", 0, -0.66, 23, MUTED);

    await play(...enter([
        deskTitle,
        ...deskLegend,
        ...desk.base,
        ...deskWaits,
        ...deskServices,
        ...deskArrivals,
        ...deskDepartures,
        timeLabel
    ]));

    await until(S(0) + (E(0) - S(0)) * 0.45);

    await play(...highlight(deskDepartures, GREEN));

    // 1 — Throughput: three completed visits in six minutes.

    await until(S(1));

    const throughputLabel = text(
        "Throughput",
        P ? 0 : -4.8,
        P ? -1.08 : -1.23,
        28,
        GREEN
    );

    const throughputValue = text(
        "3 ÷ 6 = 3/6 customer/min",
        P ? 0 : 1.15,
        P ? -1.46 : -1.23,
        P ? 29 : 33,
        WHITE
    );

    await play(...enter([
        throughputLabel,
        throughputValue
    ]));

    // 2 — Sum the individual waiting times and divide by three.

    await until(S(2));

    const waitNumbers = [
        text("0", (desk.X(0) + desk.X(2)) / 2, desk.row(0), 24),
        text("1", (desk.X(1) + desk.X(2)) / 2, desk.row(1), 24),
        text("1", (desk.X(3) + desk.X(4)) / 2, desk.row(2), 24)
    ];

    const meanLabel = text(
        "Mean wait",
        P ? 0 : -4.8,
        P ? -1.91 : -2.03,
        28,
        GOLD
    );

    const meanValue = text(
        "(0 + 1 + 1) ÷ 3 = 2/3 min",
        P ? 0 : 1.15,
        P ? -2.30 : -2.03,
        P ? 28 : 33
    );

    await play(
        ...enter([...waitNumbers, meanLabel, meanValue]),
        ...highlight(deskWaits, GOLD)
    );

    // 3 — Multiply the two rates and cancel the common threes.

    await until(S(3));

    const f1 = fraction(3, 6, -2.65, -1.73, GREEN);
    const f2 = fraction(2, 3, -1.02, -1.73, GOLD);
    const f3 = fraction(2, 6, 0.86, -1.73, WHITE);
    const f4 = fraction(1, 3, 2.62, -1.73, TEAL);

    const multiply = text("×", -1.83, -1.73, 36);
    const equals1 = text("=", -0.08, -1.73, 36);
    const equals2 = text("=", 1.74, -1.73, 36);

    const productLabel = text(
        "Throughput × Mean wait",
        0, -0.97, 27, MUTED
    );

    const productObjects = [
        ...f1.objects,
        multiply,
        ...f2.objects,
        equals1,
        ...f3.objects,
        equals2,
        ...f4.objects
    ];

    await play(
        ...leave([
            throughputLabel,
            throughputValue,
            meanLabel,
            meanValue
        ]),
        ...enter([productLabel, ...productObjects])
    );

    await until(S(3) + (E(3) - S(3)) * 0.40);

    const cancellation = [
        line(-2.85, -1.65, -2.45, -1.42, WHITE, 3),
        line(-1.22, -2.05, -0.82, -1.82, WHITE, 3)
    ];

    await play(
        ...highlight([f1.numerator, f2.denominator], GOLD),
        ...enter(cancellation)
    );

    await until(S(3) + (E(3) - S(3)) * 0.75);

    const thirdLabel = text(
        "Average queue: 1/3 of a person",
        0, -2.47, P ? 28 : 34, TEAL
    );

    await play(
        ...enter([thirdLabel]),
        ...highlight([f4.numerator, f4.denominator], TEAL)
    );

    // 4 — State Little's law in words and symbols.

    await until(S(4));

    const lawPanel = rect(
        0, -1.59,
        P ? 7.10 : 12.0,
        1.93,
        BORDER, 0.14
    );

    const lawTitle = text("LITTLE'S LAW FOR THE QUEUE", 0, -0.92, P ? 28 : 34, TEAL);
    const lawEquation = text("Lq = λ × Wq", 0, -1.47, 48);

    const lawWords = P
        ? [
            text("Average queue length", 0, -1.99, 28),
            text("= Throughput × Mean wait", 0, -2.34, 25, GOLD)
        ]
        : [
            text(
                "Average queue length = Throughput × Mean waiting time",
                0, -2.15, 29, GOLD
            )
        ];

    await play(
        ...leave([
            productLabel,
            ...productObjects,
            ...cancellation,
            thirdLabel
        ]),
        ...enter([lawPanel, lawTitle, lawEquation, ...lawWords])
    );

    // 5 — Present the new print-shop case before its timeline.

    await until(S(5));

    const shopTitle = text("THE PRINT SHOP", 0, 2.55, 37, TEAL);

    const shopFrame = rect(
        0, 1.43,
        P ? 6.9 : 10.9,
        1.71,
        BORDER, 0.12
    );

    const printerX = P ? 1.90 : 3.10;
    const job1X = P ? -2.35 : -3.65;
    const job2X = P ? -0.75 : -1.30;

    const printer = [
        rect(printerX, 1.77, 0.89, 0.69, WHITE, 0.90),
        rect(printerX, 1.46, 1.62, 0.64, TEAL, 0.68),
        rect(printerX, 1.40, 1.24, 0.13, PANEL, 1),
        rect(printerX, 1.19, 0.91, 0.32, WHITE, 0.92),
        circle(printerX + 0.59, 1.61, 0.07, GREEN),
        text("One printer", printerX, 0.81, 26, TEAL)
    ];

    function paperJob(x, number, time) {
        return [
            rect(x, 1.65, 0.89, 0.78, BLUE, 0.18),
            line(x - 0.27, 1.72, x + 0.27, 1.72, BLUE, 2),
            line(x - 0.27, 1.58, x + 0.20, 1.58, BLUE, 2),
            line(x - 0.27, 1.44, x + 0.27, 1.44, BLUE, 2),
            text("Job " + number, x, 1.04, 25),
            text("At " + time + " min", x, 0.76, 23, BLUE)
        ];
    }

    const job1 = paperJob(job1X, 1, 0);
    const job2 = paperJob(job2X, 2, 1);

    const arrowStart = P ? 0.00 : -0.20;
    const arrowEnd = printerX - 0.97;

    const shopArrow = [
        line(arrowStart, 1.55, arrowEnd, 1.55, MUTED, 3),
        line(arrowEnd - 0.13, 1.66, arrowEnd, 1.55, MUTED, 3),
        line(arrowEnd - 0.13, 1.44, arrowEnd, 1.55, MUTED, 3)
    ];

    const shopObjects = [
        shopTitle,
        shopFrame,
        ...printer,
        ...job1,
        ...job2,
        ...shopArrow
    ];

    await play(
        ...clear(),
        ...enter([shopTitle, shopFrame, ...printer])
    );

    await until(S(5) + (E(5) - S(5)) * 0.43);

    await play(...enter(job1));

    await until(S(5) + (E(5) - S(5)) * 0.70);

    await play(...enter([...job2, ...shopArrow]));

    // 6 — Job one takes two minutes, from zero to two.

    await until(S(6));

    const serviceTime = text(
        "Printing time: 2 minutes per job",
        0, 0.39, P ? 26 : 30, TEAL
    );

    const printTL = timeline(
        4,
        ["Job 1", "Job 2"],
        -0.22,
        0.56,
        -1.37
    );

    const j1Service = service(printTL, 0, 0, 2);
    const j1Arrival = arrival(printTL, 0, 0);
    const j1Departure = departure(printTL, 0, 2);

    const j1Formula = text(
        "Job 1 finishes: 0 + 2 = 2",
        0, -2.06, P ? 29 : 34, TEAL
    );

    await play(...enter([
        serviceTime,
        ...printTL.base,
        j1Service,
        j1Arrival,
        ...j1Departure,
        j1Formula
    ]));

    await until(S(6) + (E(6) - S(6)) * 0.65);

    await play(...highlight(j1Departure, GREEN));

    // 7 — Job two waits from minute one to minute two.

    await until(S(7));

    const j2Arrival = arrival(printTL, 1, 1);
    const j2Wait = waiting(printTL, 1, 1, 2);
    const j2Service = service(printTL, 1, 2, 4);
    const j2Departure = departure(printTL, 1, 4);

    const waitFormula = text(
        "Job 2 waits: 2 − 1 = 1 min",
        0, -1.98, P ? 28 : 32, GOLD
    );

    const finishFormula = text(
        "Job 2 finishes: 2 + 2 = 4",
        0, -2.44, P ? 28 : 32, TEAL
    );

    await play(
        ...leave([j1Formula]),
        ...enter([j2Wait, j2Arrival, waitFormula])
    );

    await until(S(7) + (E(7) - S(7)) * 0.50);

    await play(
        ...enter([j2Service, ...j2Departure, finishFormula]),
        ...highlight([j2Wait], GOLD)
    );

    // 8 — Turn the one-minute waiting interval into shaded area.

    await until(S(8));

    const printGraph = queueGraph(4, [[1, 2]], 1.81, -0.09);

    const printGraphTitle = text(
        "AVERAGE QUEUE LENGTH",
        0, 2.63, P ? 30 : 36, TEAL
    );

    const graphTimeLabel = text(
        "Time (minutes)",
        0, -0.66, 24, MUTED
    );

    const areaLabel = text(
        "1 job × 1 min",
        (printGraph.X(1) + printGraph.X(2)) / 2,
        0.86,
        P ? 23 : 29,
        GOLD
    );

    const areaCalculation = text(
        "(1 × 1) ÷ 4 = 1/4",
        0, -1.28, 44, WHITE
    );

    const quarterLabel = text(
        "Average queue: 1/4 of a job",
        0, -2.16, P ? 31 : 38, TEAL
    );

    await play(
        ...clear(),
        ...enter([
            printGraphTitle,
            ...printGraph.objects,
            graphTimeLabel
        ])
    );

    await until(S(8) + (E(8) - S(8)) * 0.40);

    await play(
        ...enter([areaLabel, areaCalculation]),
        ...highlight(printGraph.shaded, GOLD)
    );

    await until(S(8) + (E(8) - S(8)) * 0.76);

    await play(...enter([quarterLabel]));

    // 9 — Verify the result independently using Little's law.

    await until(S(9));

    const rateX = P ? -1.85 : -3.25;
    const waitX = P ? 1.85 : 3.25;

    const rateCard = [
        rect(rateX, 1.38, P ? 3.25 : 5.5, 1.60, GREEN, 0.09),
        text("Throughput", rateX, 1.94, 28, GREEN),
        text("2/4", rateX, 1.37, 47, GREEN),
        text("jobs per minute", rateX, 0.82, 24, MUTED)
    ];

    const waitCard = [
        rect(waitX, 1.38, P ? 3.25 : 5.5, 1.60, GOLD, 0.09),
        text("Mean wait", waitX, 1.94, 28, GOLD),
        text("(0 + 1) ÷ 2", waitX, 1.41, P ? 29 : 37),
        text("1/2 minute", waitX, 0.85, 28, GOLD)
    ];

    const checkTitle = text(
        "CHECK WITH LITTLE'S LAW",
        0, 2.58, P ? 30 : 36, TEAL
    );

    const checkProduct = [
        ...fraction(2, 4, -1.82, -0.38, GREEN).objects,
        text("×", -0.91, -0.38, 38),
        ...fraction(1, 2, 0, -0.38, GOLD).objects,
        text("=", 0.91, -0.38, 38),
        ...fraction(1, 4, 1.82, -0.38, TEAL).objects
    ];

    const agreementBox = rect(
        0, -1.91,
        P ? 6.9 : 10.8,
        0.98,
        TEAL, 0.09
    );

    const agreement = text(
        "Both methods give 1/4 of a job",
        0, -1.91, P ? 29 : 36, TEAL
    );

    await play(
        ...clear(),
        ...enter([checkTitle, ...rateCard, ...waitCard])
    );

    await until(S(9) + (E(9) - S(9)) * 0.43);

    await play(...enter(checkProduct));

    await until(S(9) + (E(9) - S(9)) * 0.76);

    await play(...enter([agreementBox, agreement]));

    // 10 — Demonstrate the practice application's controls.
    // Illustrative interface: the live application's implementation
    // and exact control appearance are not supplied in the brief.

    await until(S(10));

    const appTitle = text(
        "EXPLORE THE QUEUE",
        0, 2.59, 36, TEAL
    );

    const appWidth = P ? 7.1 : 12.5;

    const appFrame = rect(
        0, 0.12,
        appWidth, 4.18,
        BORDER, 0.10
    );

    const ax0 = P ? -2.80 : -5.15;
    const ax1 = P ? 2.80 : 5.15;
    const AX = t => ax0 + (ax1 - ax0) * t / 6;

    const arrivalRail = [
        text("Drag an arrival", 0, 1.85, 28, BLUE),
        line(ax0, 1.25, ax1, 1.25, MUTED, 3)
    ];

    for (let i = 0; i <= 6; i++) {
        arrivalRail.push(
            line(AX(i), 1.19, AX(i), 1.31, MUTED, 2),
            text(i, AX(i), 0.98, 21, MUTED)
        );
    }

    const fixedArrivals = [
        circle(AX(0), 1.25, 0.105, BLUE),
        circle(AX(3), 1.25, 0.105, BLUE)
    ];

    const handle = circle(AX(1), 1.25, 0.16, BLUE);

    const handleRing = circle(
        AX(1), 1.25,
        0.25, WHITE, 0
    );

    const initialGraph = queueGraph(
        6,
        [[1, 2], [3, 4]],
        0.28,
        -0.49
    );

    // Omit the print-shop graph heading in the desk demonstration.
    const appGraph = initialGraph.objects.filter(
        m => m !== initialGraph.axis[4]
    );

    const queueHeading = text(
        "People waiting",
        0, 0.64, 23, GOLD
    );

    const buttonX = P ? 0 : 3.20;
    const buttonY = -1.32;

    const advanceButton = rect(
        buttonX, buttonY,
        P ? 4.5 : 4.3,
        0.52,
        TEAL, 0.20
    );

    const advanceText = text(
        "Advance service clock",
        buttonX, buttonY, 25, TEAL
    );

    const clockLabel = text(
        "Clock: 6 min",
        P ? 0 : -3.40,
        P ? -1.84 : -1.32,
        24,
        WHITE
    );

    const checkArea = text(
        "Shaded area = Sum of all waits",
        0, -2.51, P ? 27 : 34, GOLD
    );

    await play(
        ...clear(),
        ...enter([
            appTitle,
            appFrame,
            ...arrivalRail,
            ...fixedArrivals,
            handle,
            ...appGraph,
            queueHeading,
            advanceButton,
            advanceText,
            clockLabel
        ])
    );

    await until(S(10) + (E(10) - S(10)) * 0.24);

    await play(
        ...enter([handleRing]),
        ...highlight([handle], BLUE)
    );

    await until(S(10) + (E(10) - S(10)) * 0.48);

    // Illustrate moving customer two's arrival from minute one
    // to minute two. The first wait disappears; the other remains.

    const movedHandle = circle(AX(2), 1.25, 0.16, BLUE);
    const movedRing = circle(AX(2), 1.25, 0.25, WHITE, 0);

    const updatedGraph = queueGraph(
        6,
        [[3, 4]],
        0.28,
        -0.49
    );

    await play(
        ...leave([
            handle,
            handleRing,
            ...initialGraph.shaded,
            ...initialGraph.graph
        ]),
        ...enter([
            movedHandle,
            movedRing,
            ...updatedGraph.shaded,
            ...updatedGraph.graph
        ]),
        ...highlight([advanceButton, advanceText], TEAL)
    );

    await until(S(10) + (E(10) - S(10)) * 0.76);

    const areaCheck = text(
        "1 person-minute = 0 + 0 + 1",
        0,
        P ? -2.10 : -1.91,
        P ? 24 : 29,
        GOLD
    );

    await play(
        ...enter([checkArea, areaCheck]),
        ...highlight(updatedGraph.shaded, GOLD)
    );

    // 11 — Invite the learner to practise with the application.

    await until(S(11));

    const closingPanel = rect(
        0, -2.43,
        P ? 7.10 : 11.8,
        0.62,
        TEAL, 0.12
    );

    const closingText = text(
        "Practise yourself · Link in the description",
        0, -2.43, P ? 23 : 31, TEAL
    );

    await play(
        ...leave([checkArea, movedRing]),
        ...enter([closingPanel, closingText]),
        ...highlight([advanceButton, advanceText], TEAL)
    );

    await until(Math.max(S(11), E(11) - 0.65));

    await play(...clear());
}
