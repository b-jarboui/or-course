// STEP 01
export default async function (L) {
    const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

    // New scene: no previous scene was supplied.
    // Browser rendering has not been tested against the local lesson engine.

    const white = "#F1F5F9";
    const muted = "#94A3B8";
    const blue = "#38BDF8";
    const green = "#4ADE80";
    const gold = "#FACC15";
    const orange = "#FB923C";
    const slate = "#475569";
    const panel = "#14243A";
    const wood = "#B58B62";

    const live = new Set();

    const pos = (x, y) => [x, y, 0];

    function text(value, x, y, size = 36, color = white, maxW = 12, maxH = 0.8) {
        const t = new M.Text({
            text: value,
            fontSize: size,
            color: color
        });

        const w = t.getWidth();
        const h = t.getHeight();
        const factor = Math.min(
            1,
            w > 0 ? maxW / w : 1,
            h > 0 ? maxH / h : 1
        );

        if (factor < 1) t.scale(factor);
        t.moveTo(pos(x, y));
        return t;
    }

    function rect(x, y, w, h, color = slate, fill = panel, opacity = 0.8, sw = 2) {
        const r = new M.Rectangle({
            width: w,
            height: h,
            color: color,
            strokeWidth: sw
        });

        r.setFill(fill, opacity);
        r.moveTo(pos(x, y));
        return r;
    }

    function line(x1, y1, x2, y2, color = muted, sw = 3) {
        return new M.Line({
            start: pos(x1, y1),
            end: pos(x2, y2),
            color: color,
            strokeWidth: sw
        });
    }

    function arrow(x1, y1, x2, y2, color = muted) {
        return new M.Arrow({
            start: pos(x1, y1),
            end: pos(x2, y2),
            color: color,
            strokeWidth: 3,
            buff: 0.08
        });
    }

    function circle(x, y, radius, color, opacity = 1) {
        const c = new M.Circle({
            radius: radius,
            color: color,
            strokeWidth: 2
        });

        c.setFill(color, opacity);
        c.moveTo(pos(x, y));
        return c;
    }

    function tag(label, x, y, w, h, color, size = 30) {
        return [
            rect(x, y, w, h, color, color, 0.09),
            text(label, x, y, size, color, w - 0.2, h - 0.12)
        ];
    }

    const flatten = (...items) =>
        items.flat(Infinity).filter(Boolean);

    async function reveal(...items) {
        const objects = flatten(...items).filter(o => !live.has(o));

        if (!objects.length) return;

        await play(
            ...objects.map(o => new M.FadeIn(o, { duration: 0.55 }))
        );

        objects.forEach(o => live.add(o));
    }

    async function replace(oldItems, newItems) {
        const oldObjects = flatten(oldItems).filter(o => live.has(o));
        const newObjects = flatten(newItems).filter(o => !live.has(o));

        const animations = [
            ...oldObjects.map(o => new M.FadeOut(o, { duration: 0.45 })),
            ...newObjects.map(o => new M.FadeIn(o, { duration: 0.65 }))
        ];

        if (animations.length) await play(...animations);

        oldObjects.forEach(o => live.delete(o));
        newObjects.forEach(o => live.add(o));
    }

    async function pulse(...items) {
        const objects = flatten(...items).filter(o => live.has(o));

        if (!objects.length) return;

        await play(
            ...objects.map(o => new M.Indicate(o, {
                scaleFactor: 1.06,
                duration: 0.85
            }))
        );
    }

    // ------------------------------------------------------------
    // Opening
    // ------------------------------------------------------------

    const introFrame = rect(
        0, 0,
        P ? 6.7 : 10.8,
        P ? 7.6 : 4.6,
        slate, panel, 0.65
    );

    const introIconY = P ? 2.25 : 1.15;

    const introIcon = [
        rect(0, introIconY - 0.15, 1.85, 1.2, blue, blue, 0.1),
        line(-1.08, introIconY + 0.45, 0, introIconY + 1.05, blue, 4),
        line(0, introIconY + 1.05, 1.08, introIconY + 0.45, blue, 4),
        rect(0, introIconY - 0.38, 0.52, 0.73, blue, blue, 0.16),
        rect(-0.58, introIconY - 0.02, 0.34, 0.34, blue, blue, 0.2),
        rect(0.58, introIconY - 0.02, 0.34, 0.34, blue, blue, 0.2)
    ];

    const introTitle = text(
        "Our workshop project",
        0, P ? 0.15 : -0.35,
        52, white, P ? 6.1 : 10
    );

    const introPart = text(
        "Project scheduling · Part 3",
        0, P ? -1.35 : -1.15,
        34, blue, P ? 6.1 : 9
    );

    const intro = [
        introFrame,
        ...introIcon,
        introTitle,
        introPart
    ];

    // 0: Let us remember our case.
    await until(S(0));
    await reveal(introFrame, introIcon, introTitle);

    // 1: This is part 3 of project scheduling.
    await until(S(1));
    await reveal(introPart);

    // 2: If you have not watched part 1...
    await until(S(2));
    await pulse(introPart);

    // ------------------------------------------------------------
    // Illustrated workshop
    // ------------------------------------------------------------

    const sx = P ? 0.59 : 1;
    const sy = P ? 1.72 : 1;

    const wx = x => x * sx;
    const wy = y => y * sy;

    function wr(x, y, w, h, color, fill, opacity = 0.8, sw = 2) {
        return rect(
            wx(x), wy(y),
            w * sx, h * sy,
            color, fill, opacity, sw
        );
    }

    function wl(x1, y1, x2, y2, color = muted, sw = 3) {
        return line(
            wx(x1), wy(y1),
            wx(x2), wy(y2),
            color, sw
        );
    }

    function wt(label, x, y, size, color = white, maxW = 3.0) {
        return text(
            label,
            wx(x), wy(y),
            P ? size * 0.86 : size,
            color,
            maxW * sx,
            P ? 0.65 : 0.48
        );
    }

    function workshopTag(label, x, y, color) {
        return tag(
            label,
            wx(x), wy(y),
            2.42 * sx,
            0.48 * sy,
            color,
            P ? 25 : 31
        );
    }

    const building = [
        // Main cutaway wall and floor.
        wr(0, -0.12, 11.1, 3.4, slate, panel, 0.9),

        // Roof.
        wl(-5.85, 1.58, 0, 2.55, blue, 4),
        wl(0, 2.55, 5.85, 1.58, blue, 4),
        wl(-5.85, 1.58, 5.85, 1.58, blue, 3),

        // Foundation.
        wr(0, -1.91, 11.55, 0.19, slate, slate, 0.85),

        // Interior partitions.
        wl(-1.85, 1.35, -1.85, -1.65, slate, 2),
        wl(1.85, 1.35, 1.85, -1.65, slate, 2),

        // Windows.
        wr(-4.55, 1.14, 0.9, 0.49, blue, blue, 0.12),
        wl(-4.55, 0.895, -4.55, 1.385, blue, 2),
        wl(-5.0, 1.14, -4.1, 1.14, blue, 2),

        wr(4.55, 1.14, 0.9, 0.49, blue, blue, 0.12),
        wl(4.55, 0.895, 4.55, 1.385, blue, 2),
        wl(4.1, 1.14, 5.0, 1.14, blue, 2),

        wt("WORKSHOP", 0, 1.99, 34, white, 5)
    ];

    // A separate goal label below the workshop.
    const openingGoal = tag(
        "Ready for opening day",
        0, wy(-2.43),
        P ? 6.4 : 6.9,
        P ? 0.86 : 0.58,
        gold,
        P ? 32 : 34
    );

    // Layout: blueprint showing the planned arrangement.
    const layoutHeading = wt("Layout", -3.7, 0.74, 33, white);

    const layoutPicture = [
        wr(-3.7, -0.06, 2.43, 1.05, blue, blue, 0.08),
        wr(-3.7, -0.06, 1.98, 0.78, blue, blue, 0.02),

        wl(-4.69, 0.05, -2.71, 0.05, blue, 2),
        wl(-3.95, -0.45, -3.95, 0.33, blue, 2),

        wr(-4.31, 0.19, 0.45, 0.18, blue, blue, 0.25),
        wr(-3.32, 0.19, 0.75, 0.18, blue, blue, 0.25),
        wr(-3.31, -0.19, 0.74, 0.23, blue, blue, 0.25)
    ];

    const layoutTime = workshopTag("2 days", -3.7, -1.14, green);

    // Benches: wooden work surfaces and their support legs.
    const benchHeading = wt("Benches", 0, 0.74, 33, white);

    const benchPicture = [
        wr(-0.72, 0.04, 1.32, 0.16, wood, wood, 0.96),
        wr(0.72, 0.04, 1.32, 0.16, wood, wood, 0.96),

        wl(-1.23, -0.04, -1.23, -0.53, wood, 5),
        wl(-0.21, -0.04, -0.21, -0.53, wood, 5),
        wl(0.21, -0.04, 0.21, -0.53, wood, 5),
        wl(1.23, -0.04, 1.23, -0.53, wood, 5),

        wl(-1.23, -0.38, -0.21, -0.38, wood, 3),
        wl(0.21, -0.38, 1.23, -0.38, wood, 3),

        // Small tools resting on the benches.
        wr(-0.76, 0.17, 0.35, 0.11, muted, muted, 0.9),
        wr(0.76, 0.18, 0.43, 0.13, muted, muted, 0.9)
    ];

    const benchTime = workshopTag("3 days", 0, -1.14, green);

    // Electrical wiring: conduit, junction box and socket.
    const wiringHeading = wt("Wiring", 3.7, 0.74, 33, blue);

    const wiringPicture = [
        wl(2.69, 0.27, 4.61, 0.27, blue, 5),
        wl(2.69, 0.27, 2.69, -0.38, blue, 5),
        wl(4.61, 0.27, 4.61, -0.38, blue, 5),
        wl(3.7, 0.27, 3.7, -0.06, blue, 4),

        wr(3.7, 0.27, 0.37, 0.27, blue, panel, 1),
        wr(2.69, -0.38, 0.45, 0.29, blue, panel, 1),
        wr(4.61, -0.38, 0.45, 0.29, blue, panel, 1),

        wl(2.62, -0.43, 2.62, -0.33, blue, 2),
        wl(2.76, -0.43, 2.76, -0.33, blue, 2),
        wl(4.54, -0.43, 4.54, -0.33, blue, 2),
        wl(4.68, -0.43, 4.68, -0.33, blue, 2)
    ];

    // Inspection: a clipboard and a separate duration card.
    const inspectionY = wy(-2.43);

    const inspectionPicture = [
        rect(
            P ? -2.75 : -3.5,
            inspectionY,
            P ? 0.48 : 0.46,
            P ? 0.66 : 0.58,
            green, panel, 0.95
        ),
        line(
            P ? -2.9 : -3.65,
            inspectionY,
            P ? -2.78 : -3.53,
            inspectionY - 0.13,
            green, 3
        ),
        line(
            P ? -2.78 : -3.53,
            inspectionY - 0.13,
            P ? -2.59 : -3.34,
            inspectionY + 0.15,
            green, 3
        )
    ];

    const inspectionStory = [
        rect(
            0, inspectionY,
            P ? 6.5 : 8.1,
            P ? 0.93 : 0.69,
            slate, panel, 0.95
        ),
        ...inspectionPicture,

        text(
            "Inspection after both teams",
            P ? -0.4 : -0.5,
            inspectionY,
            P ? 27 : 32,
            white,
            P ? 4.1 : 5.5
        ),

        ...tag(
            "1 day",
            P ? 2.5 : 3.05,
            inspectionY,
            P ? 1.1 : 1.65,
            P ? 0.66 : 0.48,
            green,
            P ? 24 : 29
        )
    ];

    const workshop = [
        building,
        openingGoal,
        layoutHeading,
        layoutPicture,
        layoutTime,
        benchHeading,
        benchPicture,
        benchTime,
        wiringHeading,
        wiringPicture,
        inspectionStory
    ];

    // 3: Look at this small workshop.
    await until(S(3));
    await replace(intro, building);

    // 4: The owner wants to prepare it before opening day.
    await until(S(4));
    await reveal(openingGoal);

    // 5: First, the workers prepare the layout.
    await until(S(5));
    await reveal(layoutHeading, layoutPicture);

    // 6: Preparing the layout takes two days.
    await until(S(6));
    await reveal(layoutTime);

    // 7: After that, one team installs the benches.
    await until(S(7));
    await reveal(benchHeading, benchPicture);

    // 8: Another team installs the electrical wiring at the same time.
    await until(S(8));
    await reveal(wiringHeading, wiringPicture);

    // 9: Installing the benches takes three days.
    await until(S(9));
    await reveal(benchTime);

    // 10: When both teams finish, an inspection takes one more day.
    await until(S(10));
    await replace(openingGoal, inspectionStory);

    // ------------------------------------------------------------
    // Project network
    // ------------------------------------------------------------

    const nw = P ? 2.85 : 2.75;
    const nh = P ? 1.65 : 1.35;

    const layoutPos = P ? [0, 3.55] : [-4.65, 0];
    const wiringPos = P ? [-1.78, 0.55] : [0, 1.25];
    const benchesPos = P ? [1.78, 0.55] : [0, -1.25];
    const inspectPos = P ? [0, -2.45] : [4.65, 0];

    function activityNode(label, duration, p, accent, fixed) {
        const [x, y] = p;

        const frame = rect(x, y, nw, nh, accent, panel, 0.97);

        const title = text(
            label,
            x, y + nh * 0.20,
            P ? 31 : 35,
            white,
            nw - 0.24,
            nh * 0.29
        );

        const time = text(
            duration,
            x, y - nh * 0.20,
            fixed ? 38 : 41,
            fixed ? green : blue,
            nw - 0.24,
            nh * 0.38
        );

        return {
            frame,
            title,
            time,
            objects: [frame, title, time]
        };
    }

    const layoutNode = activityNode(
        "Layout", "2 days", layoutPos, slate, true
    );

    const wiringNode = activityNode(
        "Wiring", "? days", wiringPos, blue, false
    );

    const benchNode = activityNode(
        "Benches", "3 days", benchesPos, slate, true
    );

    const inspectNode = activityNode(
        "Inspection", "1 day", inspectPos, slate, true
    );

    function connect(a, b, color) {
        if (P) {
            return arrow(
                a[0], a[1] - nh / 2 - 0.04,
                b[0], b[1] + nh / 2 + 0.04,
                color
            );
        }

        return arrow(
            a[0] + nw / 2 + 0.04, a[1],
            b[0] - nw / 2 - 0.04, b[1],
            color
        );
    }

    const networkArrows = [
        connect(layoutPos, wiringPos, blue),
        connect(layoutPos, benchesPos, muted),
        connect(wiringPos, inspectPos, blue),
        connect(benchesPos, inspectPos, muted)
    ];

    const networkHeading = text(
        "Workshop project",
        0, P ? 5.12 : 2.55,
        44, white, P ? 6.8 : 11
    );

    const networkFooter = text(
        "Inspection waits for both teams",
        0, P ? -4.16 : -2.52,
        P ? 30 : 33,
        muted,
        P ? 6.8 : 11
    );

    const network = [
        networkHeading,
        networkArrows,
        layoutNode.objects,
        wiringNode.objects,
        benchNode.objects,
        inspectNode.objects,
        networkFooter
    ];

    // 11: But there is a problem with the wiring.
    await until(S(11));
    await replace(workshop, network);

    // 12: The electrician cannot promise an exact number of days.
    await until(S(12));
    await pulse(wiringNode.time, wiringNode.frame);

    // ------------------------------------------------------------
    // Wiring-duration timeline
    // ------------------------------------------------------------

    const axisY = P ? 0.4 : 0.48;
    const axisHalf = P ? 3.0 : 5.35;

    const pointXs = [
        -axisHalf * 0.77,
        0,
        axisHalf * 0.77
    ];

    const timelineFrame = rect(
        0, P ? 1.25 : 0.67,
        P ? 6.95 : 12.05,
        P ? 7.45 : 3.82,
        slate, panel, 0.58
    );

    const timelineHeading = text(
        "Wiring duration",
        0, P ? 4.28 : 2.13,
        45, blue,
        P ? 6.3 : 10
    );

    const axis = arrow(
        -axisHalf, axisY,
        axisHalf, axisY,
        muted
    );

    const axisLabel = text(
        "Days",
        P ? 2.87 : 5.45,
        axisY - (P ? 0.57 : 0.39),
        P ? 25 : 28,
        muted,
        P ? 0.7 : 0.95
    );

    const markerLabelW = P ? 2.04 : 3.68;

    function estimatePoint(index, value, color, name) {
        const x = pointXs[index];

        const stemTop = axisY + (P ? 1.35 : 0.65);
        const stem = line(x, axisY, x, stemTop, color, 3);

        const dot = circle(
            x, axisY,
            P ? 0.13 : 0.15,
            color
        );

        const ring = circle(
            x, axisY,
            P ? 0.25 : 0.27,
            color, 0.10
        );

        const number = text(
            String(value),
            x,
            axisY + (P ? 1.95 : 1.05),
            P ? 66 : 65,
            color,
            P ? 1.55 : 2.35,
            P ? 1.15 : 0.81
        );

        const labelY = axisY - (P ? 1.15 : 0.76);

        const label = text(
            name,
            x,
            labelY,
            P ? 27 : 34,
            color,
            markerLabelW,
            P ? 0.58 : 0.5
        );

        return {
            stem,
            dot,
            ring,
            number,
            label,
            core: [stem, ring, dot, number]
        };
    }

    const optimistic = estimatePoint(0, 2, green, "Optimistic");
    const likely = estimatePoint(1, 4, gold, "Most likely");
    const pessimistic = estimatePoint(2, 6, orange, "Pessimistic");

    const rangeY = P ? -1.54 : -0.84;

    const rangeLine = line(
        pointXs[0], rangeY,
        pointXs[2], rangeY,
        blue, 2
    );

    const uncertaintyBracket = [
        rangeLine,

        line(
            pointXs[0], rangeY,
            pointXs[0], rangeY + 0.15,
            blue, 2
        ),

        line(
            pointXs[2], rangeY,
            pointXs[2], rangeY + 0.15,
            blue, 2
        ),

        text(
            "Uncertain activity time",
            0, rangeY - (P ? 0.48 : 0.28),
            P ? 28 : 29,
            blue,
            P ? 6.2 : 8
        )
    ];

    // 13: If everything goes well, the wiring takes two days.
    await until(S(13));
    await replace(
        network,
        [
            timelineFrame,
            timelineHeading,
            axis,
            axisLabel,
            optimistic.core
        ]
    );

    // 14: Under normal conditions, it takes four days.
    await until(S(14));
    await reveal(likely.core);

    // 15: If problems appear, it may take six days.
    await until(S(15));
    await reveal(pessimistic.core);

    // 16: Look at these three points on the wiring timeline.
    await until(S(16));
    await pulse(
        optimistic.dot,
        likely.dot,
        pessimistic.dot
    );

    // 17: We call two days the optimistic estimate.
    await until(S(17));
    await reveal(optimistic.label);

    // 18: Optimistic means that we expect favourable conditions.
    await until(S(18));
    await pulse(optimistic.number, optimistic.label);

    // 19: Four days is the most likely estimate.
    await until(S(19));
    await reveal(likely.label);

    // 20: Six days is the pessimistic estimate.
    await until(S(20));
    await reveal(pessimistic.label);

    // 21: Pessimistic means that we expect difficult conditions.
    await until(S(21));
    await pulse(pessimistic.number, pessimistic.label);

    // 22: These estimates give us information about the uncertainty...
    await until(S(22));
    await reveal(uncertaintyBracket);

    // ------------------------------------------------------------
    // Separate project deadline
    // ------------------------------------------------------------

    const deadlineY = P ? -3.38 : -1.96;

    const deadlineFrame = rect(
        0, deadlineY,
        P ? 6.95 : 12.05,
        P ? 1.23 : 0.9,
        gold, gold, 0.07
    );

    const calendarX = P ? -2.78 : -5.32;

    const calendar = [
        rect(
            calendarX, deadlineY,
            P ? 0.62 : 0.63,
            P ? 0.71 : 0.61,
            gold, panel, 1
        ),

        line(
            calendarX - 0.30,
            deadlineY + 0.13,
            calendarX + 0.30,
            deadlineY + 0.13,
            gold, 2
        ),

        line(
            calendarX - 0.16,
            deadlineY + 0.23,
            calendarX - 0.16,
            deadlineY + 0.42,
            gold, 3
        ),

        line(
            calendarX + 0.16,
            deadlineY + 0.23,
            calendarX + 0.16,
            deadlineY + 0.42,
            gold, 3
        ),

        text(
            "8",
            calendarX,
            deadlineY - 0.11,
            29, gold, 0.42, 0.39
        )
    ];

    const deadlineTitle = text(
        "PROJECT DEADLINE",
        P ? 0.28 : -2.4,
        P ? deadlineY + 0.26 : deadlineY,
        P ? 26 : 29,
        muted,
        P ? 5.0 : 4.6
    );

    const deadlineValue = text(
        "End of day 8",
        P ? 0.28 : 3.0,
        P ? deadlineY - 0.25 : deadlineY,
        P ? 39 : 45,
        gold,
        P ? 5.0 : 5.35,
        P ? 0.5 : 0.66
    );

    const deadlineCard = [
        deadlineFrame,
        calendar,
        deadlineTitle,
        deadlineValue
    ];

    // 23: The owner wants the workshop ready by the end of day eight.
    await until(S(23));
    await reveal(deadlineCard);

    // 24: Now we start.
    await until(S(24));
    await pulse(timelineHeading, deadlineValue);

    // 25: Today we use these three estimates to calculate an approximate
    // chance of meeting that deadline.
    const questionY = P ? -4.91 : -2.76;

    const probabilityQuestion = text(
        "What is the chance of finishing on time?",
        0, questionY,
        P ? 32 : 32,
        white,
        P ? 6.85 : 12,
        P ? 0.66 : 0.45
    );

    await until(S(25));
    await reveal(probabilityQuestion);

    // ------------------------------------------------------------
    // Introduce PERT without revealing subsequent calculations.
    // ------------------------------------------------------------

    const pertHeading = text(
        "PERT",
        0, P ? 4.28 : 2.13,
        49, blue,
        P ? 6.2 : 9
    );

    const pertExpansion = P
        ? [
            text(
                "Program Evaluation",
                0, -4.58,
                30, white, 6.7
            ),
            text(
                "and Review Technique",
                0, -5.12,
                30, white, 6.7
            )
        ]
        : [
            text(
                "Program Evaluation and Review Technique",
                0, questionY,
                30, white, 12, 0.45
            )
        ];

    // 26: Our method is called PERT, the Program Evaluation
    // and Review Technique.
    await until(S(26));
    await replace(
        [timelineHeading, probabilityQuestion],
        [pertHeading, pertExpansion]
    );

    // ------------------------------------------------------------
    // Contrast fixed activity times with uncertain wiring time.
    // ------------------------------------------------------------

    const fixedY = P ? -4.72 : -2.76;

    const fixedSummary = P
        ? [
            text(
                "Fixed activity times",
                0, fixedY + 0.26,
                27, muted, 6.5
            ),

            text(
                "Layout 2 · Benches 3 · Inspection 1",
                0, fixedY - 0.28,
                27, green, 6.9
            )
        ]
        : [
            text(
                "Fixed times: Layout 2 days · Benches 3 days · Inspection 1 day",
                0, fixedY,
                27, green, 12.4, 0.43
            )
        ];

    // 27: Remember, the wiring time is uncertain,
    // but the other activity times are fixed.
    await until(S(27));
    await replace(pertExpansion, fixedSummary);

    // ------------------------------------------------------------
    // Transition to the next step: PERT mean.
    // ------------------------------------------------------------

    const averageQuestion = text(
        "Average wiring time = ?",
        0, questionY,
        P ? 39 : 37,
        blue,
        P ? 6.7 : 11.5,
        P ? 0.75 : 0.48
    );

    // 28: First, we need one useful estimate of the average wiring time.
    await until(S(28));
    await replace(fixedSummary, averageQuestion);

    // Hold the three estimates until the narration finishes.
    // The average itself is deliberately not revealed in this step.

    await until(Math.max(S(28), E(28) - 0.45));

    const remaining = [...live];

    if (remaining.length) {
        await play(
            ...remaining.map(o => new M.FadeOut(o, {
                duration: 0.4
            }))
        );
    }

    live.clear();
}
