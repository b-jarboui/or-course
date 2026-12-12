// STEP 07
export default async function (L) {
    const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

    // V32: Review the Waiting Rules.
    // Designed from the supplied narration; no previous scene was supplied.
    // Requires runtime verification in the lesson engine.

    const BLUE = "#60A5FA";
    const ORANGE = "#FB923C";
    const GREEN = "#4ADE80";
    const PURPLE = "#C084FC";
    const GOLD = "#FACC15";
    const WHITE = "#F1F5F9";
    const MUTED = "#94A3B8";
    const BORDER = "#475569";
    const PANEL = "#111C2E";
    const RED = "#FB7185";
    const CYAN = "#22D3EE";

    const topY = P ? 5.05 : 2.65;
    const bottomY = P ? -5.05 : -2.65;

    const live = new Set();

    const jobs = [
        { id: "L", name: "Layout", duration: 2, color: BLUE },
        { id: "W", name: "Wiring", duration: 4, color: ORANGE },
        { id: "B", name: "Benches", duration: 3, color: GREEN },
        { id: "I", name: "Inspection", duration: 1, color: PURPLE }
    ];

    function text(str, size, color, x, y) {
        const m = new M.Text({
            text: String(str),
            fontSize: size,
            color
        });

        m.moveTo([x, y, 0]);
        return m;
    }

    function rect(w, h, x, y, stroke, fill = PANEL, opacity = 0.9) {
        const m = new M.Rectangle({
            width: w,
            height: h,
            color: stroke,
            strokeWidth: 2
        });

        m.setFill(fill, opacity);
        m.moveTo([x, y, 0]);
        return m;
    }

    function circle(r, x, y, color, fill = PANEL, opacity = 1) {
        const m = new M.Circle({
            radius: r,
            color,
            strokeWidth: 2.5
        });

        m.setFill(fill, opacity);
        m.moveTo([x, y, 0]);
        return m;
    }

    function line(a, b, color = MUTED, width = 2) {
        return new M.Line({
            start: [a[0], a[1], 0],
            end: [b[0], b[1], 0],
            color,
            strokeWidth: width
        });
    }

    function arrow(a, b, color = MUTED, width = 3) {
        return new M.Arrow({
            start: [a[0], a[1], 0],
            end: [b[0], b[1], 0],
            color,
            strokeWidth: width,
            buff: 0
        });
    }

    function group(...objects) {
        return new M.VGroup(...objects);
    }

    function heading(str, color = WHITE) {
        return text(str, P ? 30 : 34, color, 0, topY);
    }

    function footer(str, color = GOLD, size = null) {
        return text(
            str,
            size || (P ? 27 : 32),
            color,
            0,
            bottomY
        );
    }

    // All changes in one beat use a single awaited play().
    async function change(add = [], remove = [], highlight = []) {
        const animations = [];
        const entering = add.filter(m => m && !live.has(m));
        const leaving = remove.filter(m => m && live.has(m));

        for (const m of leaving) {
            animations.push(new M.FadeOut(m));
            live.delete(m);
        }

        for (const m of entering) {
            animations.push(new M.FadeIn(m));
            live.add(m);
        }

        for (const m of highlight) {
            if (m && live.has(m) && !entering.includes(m)) {
                animations.push(new M.Indicate(m));
            }
        }

        if (animations.length) {
            await play(...animations);
        }
    }

    async function pulse(...objects) {
        await change([], [], objects);
    }

    async function replaceAll(objects) {
        await change(objects, Array.from(live));
    }

    let title = null;
    let note = null;

    async function setNote(str, color = GOLD, highlight = [], size = null) {
        const next = footer(str, color, size);
        await change([next], note ? [note] : [], highlight);
        note = next;
    }

    // ------------------------------------------------------------
    // ACTIVITY CARDS
    // ------------------------------------------------------------

    function jobCard(job, x, y, w, h) {
        const plate = rect(w, h, x, y, job.color, PANEL, 0.98);

        const stripe = rect(
            w - 0.14,
            0.07,
            x,
            y + h / 2 - 0.12,
            job.color,
            job.color,
            1
        );

        const letter = text(
            job.id,
            P ? 43 : 42,
            job.color,
            x,
            y + h * 0.20
        );

        const name = text(
            job.name,
            P ? 24 : 25,
            WHITE,
            x,
            y - h * 0.04
        );

        const duration = text(
            `${job.duration} ${job.duration === 1 ? "day" : "days"}`,
            P ? 23 : 24,
            job.color,
            x,
            y - h * 0.29
        );

        return {
            object: group(plate, stripe, letter, name, duration),
            x,
            y,
            w,
            h
        };
    }

    function boundary(card, target, extra = 0.06) {
        const dx = target.x - card.x;
        const dy = target.y - card.y;

        const tx = Math.abs(dx) > 0.00001
            ? (card.w / 2 + extra) / Math.abs(dx)
            : Infinity;

        const ty = Math.abs(dy) > 0.00001
            ? (card.h / 2 + extra) / Math.abs(dy)
            : Infinity;

        const t = Math.min(tx, ty);

        return [
            card.x + dx * t,
            card.y + dy * t
        ];
    }

    function dependency(a, b, color = MUTED) {
        return arrow(
            boundary(a, b),
            boundary(b, a),
            color,
            3
        );
    }

    function diamondNetwork() {
        const positions = P
            ? [
                [0, 3.25],
                [-2.03, 0],
                [2.03, 0],
                [0, -3.25]
            ]
            : [
                [-4.65, 0],
                [0, 1.45],
                [0, -1.45],
                [4.65, 0]
            ];

        const w = P ? 2.75 : 2.65;
        const h = P ? 2.05 : 1.85;

        const cards = jobs.map((job, i) =>
            jobCard(job, positions[i][0], positions[i][1], w, h)
        );

        const [a, b, c, d] = cards;

        const edges = {
            LW: dependency(a, b, BLUE),
            LB: dependency(a, c, BLUE),
            WI: dependency(b, d, ORANGE),
            BI: dependency(c, d, GREEN),
            WB: dependency(b, c, GOLD)
        };

        return {
            cards,
            edges,
            original: [
                edges.LW,
                edges.LB,
                edges.WI,
                edges.BI,
                ...cards.map(c => c.object)
            ]
        };
    }

    function chainNetwork() {
        const positions = P
            ? [
                [0, 3.55],
                [0, 1.18],
                [0, -1.18],
                [0, -3.55]
            ]
            : [
                [-4.8, 0],
                [-1.6, 0],
                [1.6, 0],
                [4.8, 0]
            ];

        const w = P ? 4.25 : 2.56;
        const h = P ? 1.65 : 2.15;

        const cards = jobs.map((job, i) =>
            jobCard(job, positions[i][0], positions[i][1], w, h)
        );

        const edges = [
            dependency(cards[0], cards[1], BLUE),
            dependency(cards[1], cards[2], GOLD),
            dependency(cards[2], cards[3], GREEN)
        ];

        const label = P
            ? text("Each job waits for the previous job", 23, MUTED, 0, 4.55)
            : text("Every activity must finish before the next begins", 27, MUTED, 0, 1.8);

        return {
            cards,
            edges,
            objects: [
                ...edges,
                ...cards.map(c => c.object),
                label
            ]
        };
    }

    // ------------------------------------------------------------
    // ORIGINAL LABORATORY NETWORK
    // ------------------------------------------------------------

    const original = diamondNetwork();

    // 0: Before we finish, let us return to our laboratory.
    await until(S(0));

    title = heading("Our laboratory project");

    await change([
        title,
        ...original.original
    ]);

    // 1: We found that the laboratory could be ready after seven days.
    await until(S(1));

    await setNote(
        "Ready after 7 days",
        GREEN,
        [original.cards[3].object]
    );

    // 2: That answer depends on the original rules about the order of work.
    await until(S(2));

    await pulse(
        original.edges.LW,
        original.edges.LB,
        original.edges.WI,
        original.edges.BI
    );

    // 3: What happens if one of those rules changes?
    await until(S(3));

    const questionTitle = heading("What if a waiting rule changes?", GOLD);

    await change(
        [questionTitle],
        [title],
        [original.cards[1].object, original.cards[2].object]
    );

    title = questionTitle;

    // 4: Imagine the benches cannot be installed until the wiring is complete.
    await until(S(4));

    await setNote(
        "New rule: benches wait for wiring",
        GOLD,
        [original.cards[1].object, original.cards[2].object],
        P ? 25 : 32
    );

    // 5: Perhaps the electricians now need the entire working area.
    await until(S(5));

    await pulse(original.cards[1].object);

    // 6: Look at the network.
    await until(S(6));

    await pulse(original.edges.LB);

    // 7: Instead of starting the benches directly after the layout,
    // we place them after the wiring.
    await until(S(7));

    await change(
        [original.edges.WB],
        [original.edges.LB],
        [original.cards[1].object, original.cards[2].object]
    );

    // 8: The inspection still needs both the wiring and the benches.
    await until(S(8));

    await pulse(
        original.edges.WI,
        original.edges.BI,
        original.cards[3].object
    );

    // 9: But the new order already ensures the wiring finishes before the benches.
    await until(S(9));

    await setNote(
        "Wiring finishes before benches",
        GOLD,
        [original.edges.WB, original.edges.BI],
        P ? 25 : 31
    );

    // 10: So we can draw one simple chain of four activities.
    await until(S(10));

    const chain = chainNetwork();

    title = heading("The new waiting order");
    note = footer("No overlapping work", MUTED);

    await replaceAll([
        title,
        ...chain.objects,
        note
    ]);

    // 11: First comes the layout, then the wiring, then the benches,
    // and finally the inspection.
    await until(S(11));

    await pulse(
        chain.cards[0].object,
        chain.cards[1].object,
        chain.cards[2].object,
        chain.cards[3].object
    );

    // ------------------------------------------------------------
    // NEW SCHEDULE: FOUR SEQUENTIAL ACTIVITIES
    // ------------------------------------------------------------

    const starts = [0, 2, 6, 9];
    const finishes = [2, 6, 9, 10];

    const chartLeft = P ? -1.65 : -4.05;
    const chartRight = P ? 3.20 : 3.60;
    const chartWidth = chartRight - chartLeft;
    const axisY = P ? 3.90 : 1.92;

    const rowY = P
        ? [2.72, 1.00, -0.72, -2.44]
        : [1.17, 0.17, -0.83, -1.83];

    const labelX = P ? -2.75 : -5.30;
    const equationX = P ? 0.80 : 5.12;
    const barHeight = P ? 0.52 : 0.60;

    function dayX(d) {
        return chartLeft + chartWidth * d / 10;
    }

    function equationY(i) {
        return P ? rowY[i] - 0.64 : rowY[i];
    }

    const guides = [];

    const axis = line(
        [chartLeft, axisY],
        [chartRight, axisY],
        MUTED,
        2.5
    );

    guides.push(axis);

    for (let d = 0; d <= 10; d++) {
        const x = dayX(d);

        guides.push(
            line(
                [x, axisY - 0.09],
                [x, axisY + 0.09],
                MUTED,
                1.5
            )
        );

        guides.push(
            text(
                d,
                P ? 18 : 23,
                WHITE,
                x,
                axisY + 0.27
            )
        );

        guides.push(
            line(
                [x, axisY - 0.11],
                [x, rowY[3] - barHeight / 2 - 0.10],
                "#26364A",
                1
            )
        );
    }

    const labels = jobs.map((job, i) => {
        const name = text(
            P ? job.id : `${job.id} · ${job.name}`,
            P ? 32 : 24,
            job.color,
            labelX,
            rowY[i] + 0.14
        );

        const duration = text(
            `${job.duration} ${job.duration === 1 ? "day" : "days"}`,
            P ? 21 : 20,
            MUTED,
            labelX,
            rowY[i] - 0.22
        );

        return group(name, duration);
    });

    function makeStart(i) {
        const marker = circle(
            0.085,
            dayX(starts[i]),
            rowY[i],
            jobs[i].color,
            jobs[i].color,
            1
        );

        const expression = text(
            `${starts[i]} + ${jobs[i].duration}`,
            P ? 28 : 29,
            jobs[i].color,
            equationX,
            equationY(i)
        );

        return group(marker, expression);
    }

    function makeCompletedRow(i) {
        const a = dayX(starts[i]);
        const b = dayX(finishes[i]);

        const bar = rect(
            b - a,
            barHeight,
            (a + b) / 2,
            rowY[i],
            jobs[i].color,
            jobs[i].color,
            0.82
        );

        const end = circle(
            0.075,
            b,
            rowY[i],
            WHITE,
            WHITE,
            1
        );

        const calculation = text(
            `${starts[i]} + ${jobs[i].duration} = ${finishes[i]}`,
            P ? 29 : 30,
            jobs[i].color,
            equationX,
            equationY(i)
        );

        return group(bar, end, calculation);
    }

    const startingRows = jobs.map((_, i) => makeStart(i));
    const completedRows = jobs.map((_, i) => makeCompletedRow(i));

    // 12: Let us calculate the new finish time.
    await until(S(12));

    title = heading("Calculate the new finish time");
    note = footer("Finish = start + duration", CYAN);

    await replaceAll([
        title,
        ...guides,
        ...labels,
        note
    ]);

    // 13: The layout starts at zero and needs two days.
    await until(S(13));

    await change(
        [startingRows[0]],
        [],
        [labels[0]]
    );

    // 14: Zero plus two equals two.
    await until(S(14));

    await change(
        [completedRows[0]],
        [startingRows[0]]
    );

    // 15: The wiring starts at two and needs four days.
    await until(S(15));

    await change(
        [startingRows[1]],
        [],
        [labels[1]]
    );

    // 16: Two plus four equals six.
    await until(S(16));

    await change(
        [completedRows[1]],
        [startingRows[1]]
    );

    // 17: The benches now start at six and need three days.
    await until(S(17));

    await change(
        [startingRows[2]],
        [],
        [labels[2]]
    );

    // 18: Six plus three equals nine.
    await until(S(18));

    await change(
        [completedRows[2]],
        [startingRows[2]]
    );

    // 19: The inspection starts at nine and needs one day.
    await until(S(19));

    await change(
        [startingRows[3]],
        [],
        [labels[3]]
    );

    // 20: Nine plus one equals ten.
    await until(S(20));

    await change(
        [completedRows[3]],
        [startingRows[3]]
    );

    const finishLine = line(
        [dayX(10), axisY - 0.12],
        [dayX(10), rowY[3] - barHeight / 2 - 0.16],
        GOLD,
        3.5
    );

    // 21: The laboratory now needs ten days.
    await until(S(21));

    const tenDays = footer("New finish: day 10", GOLD, P ? 34 : 37);

    await change(
        [finishLine, tenDays],
        [note],
        [completedRows[3]]
    );

    note = tenDays;

    // 22: Our original plan needed seven days.
    await until(S(22));

    await setNote(
        "Original: 7 days     New: 10 days",
        WHITE,
        [],
        P ? 26 : 33
    );

    // 23: Ten minus seven equals three.
    await until(S(23));

    await setNote(
        "10 - 7 = 3 days",
        GOLD,
        [],
        P ? 39 : 42
    );

    // 24: The new waiting rule adds three days to the project.
    await until(S(24));

    await setNote(
        "3 additional days",
        GOLD,
        [finishLine],
        P ? 37 : 40
    );

    // 25: Notice that we did not change the duration of any activity.
    await until(S(25));

    await setNote(
        "Same activity durations",
        GREEN,
        labels,
        P ? 29 : 34
    );

    // 26: We changed only the order in which the activities can happen.
    await until(S(26));

    await setNote(
        "Only the waiting order changed",
        GOLD,
        completedRows,
        P ? 26 : 32
    );

    // ------------------------------------------------------------
    // WHY PRECEDENCE MATTERS
    // ------------------------------------------------------------

    // 27: This is why a correct precedence network matters.
    await until(S(27));

    const revised = chainNetwork();

    title = heading("The importance of precedence");
    note = footer("One new rule: 7 days become 10", GOLD);

    await replaceAll([
        title,
        ...revised.objects,
        note
    ]);

    // 28: An incorrect arrow can give us an incorrect project finish time.
    await until(S(28));

    await setNote(
        "Incorrect rule = incorrect finish time",
        RED,
        [revised.edges[1]],
        P ? 24 : 31
    );

    // ------------------------------------------------------------
    // REVIEW THE MAIN IDEAS
    // ------------------------------------------------------------

    const review = diamondNetwork();

    // 29: Now let us remember the main ideas from this lesson.
    await until(S(29));

    title = heading("Remember the main ideas");
    note = footer("Activities, durations and waiting rules", CYAN, P ? 24 : 30);

    await replaceAll([
        title,
        ...review.original,
        note
    ]);

    // 30: First, identify the activities and their durations.
    await until(S(30));

    await setNote(
        "Identify the work and its duration",
        WHITE,
        review.cards.map(c => c.object),
        P ? 25 : 32
    );

    // 31: Next, identify which activities must finish before other
    // activities can start.
    await until(S(31));

    await setNote(
        "Identify which activities must wait",
        GOLD,
        [
            review.edges.LW,
            review.edges.LB,
            review.edges.WI,
            review.edges.BI
        ],
        P ? 24 : 31
    );

    // 32: Then draw those relationships as a network.
    await until(S(32));

    const networkTitle = heading("Precedence network");

    await change(
        [networkTitle],
        [title],
        [
            review.edges.LW,
            review.edges.LB,
            review.edges.WI,
            review.edges.BI
        ]
    );

    title = networkTitle;

    // 33: In activity on node, the nodes represent activities.
    await until(S(33));

    const aonTitle = heading("Activity on Node", CYAN);
    const aonNote = footer("Nodes = activities", CYAN, P ? 32 : 37);

    await change(
        [aonTitle, aonNote],
        [title, note],
        review.cards.map(c => c.object)
    );

    title = aonTitle;
    note = aonNote;

    // ------------------------------------------------------------
    // ACTIVITY-ON-ARROW REPRESENTATION
    // ------------------------------------------------------------

    function eventNode(n, x, y, day = null, radius = null) {
        const r = radius || (P ? 0.47 : 0.47);

        const disk = circle(r, x, y, CYAN, PANEL, 1);

        const numeral = text(
            n,
            P ? 31 : 32,
            WHITE,
            x,
            y
        );

        const objects = [disk, numeral];

        if (day !== null) {
            objects.push(
                text(
                    `Day ${day}`,
                    P ? 20 : 22,
                    GOLD,
                    x,
                    y - r - 0.25
                )
            );
        }

        return {
            x,
            y,
            r,
            object: group(...objects)
        };
    }

    function eventEndpoints(a, b) {
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const length = Math.hypot(dx, dy);

        const ux = dx / length;
        const uy = dy / length;

        return [
            [
                a.x + ux * (a.r + 0.05),
                a.y + uy * (a.r + 0.05)
            ],
            [
                b.x - ux * (b.r + 0.05),
                b.y - uy * (b.r + 0.05)
            ]
        ];
    }

    function eventActivity(a, b, label, color, lx, ly, size = null) {
        const [start, end] = eventEndpoints(a, b);

        return group(
            arrow(start, end, color, 3.5),
            text(
                label,
                size || (P ? 24 : 27),
                color,
                lx,
                ly
            )
        );
    }

    function dummyArrow(a, b, lx, ly) {
        const [start, end] = eventEndpoints(a, b);

        const dx = end[0] - start[0];
        const dy = end[1] - start[1];

        const pieces = [];
        const count = 7;

        for (let i = 0; i < count - 1; i++) {
            const t0 = i / count;
            const t1 = (i + 0.55) / count;

            pieces.push(
                line(
                    [start[0] + dx * t0, start[1] + dy * t0],
                    [start[0] + dx * t1, start[1] + dy * t1],
                    GOLD,
                    3
                )
            );
        }

        pieces.push(
            arrow(
                [
                    start[0] + dx * (count - 1) / count,
                    start[1] + dy * (count - 1) / count
                ],
                end,
                GOLD,
                3
            )
        );

        pieces.push(
            text("Dummy", P ? 23 : 25, GOLD, lx, ly + 0.16),
            text("0 days", P ? 22 : 24, GOLD, lx, ly - 0.18)
        );

        return group(...pieces);
    }

    function arrowNetwork() {
        const pos = P
            ? [
                [-1.35, 3.65],
                [-1.35, 1.90],
                [2.00, -0.05],
                [-1.35, -1.85],
                [-1.35, -3.95]
            ]
            : [
                [-5.55, 1.05],
                [-2.90, 1.05],
                [0.05, -1.60],
                [2.90, 1.05],
                [5.55, 1.05]
            ];

        const days = [0, 2, 5, 6, 7];

        const events = pos.map((p, i) =>
            eventNode(i + 1, p[0], p[1], days[i])
        );

        const [e1, e2, e3, e4, e5] = events;

        const activities = {
            L: eventActivity(
                e1, e2, "L · 2", BLUE,
                P ? -2.65 : -4.22,
                P ? 2.78 : 1.78
            ),

            W: eventActivity(
                e2, e4, "W · 4", ORANGE,
                P ? -2.65 : 0,
                P ? 0.05 : 1.78
            ),

            B: eventActivity(
                e2, e3, "B · 3", GREEN,
                P ? 1.16 : -1.87,
                P ? 1.42 : -0.83
            ),

            D: dummyArrow(
                e3, e4,
                P ? 1.30 : 2.12,
                P ? -1.51 : -0.85
            ),

            I: eventActivity(
                e4, e5, "I · 1", PURPLE,
                P ? -2.65 : 4.22,
                P ? -2.90 : 1.78
            )
        };

        return {
            events,
            activities,
            objects: [
                ...Object.values(activities),
                ...events.map(e => e.object)
            ]
        };
    }

    const aoa = arrowNetwork();

    // 34: In activity on arrow, the arrows represent activities
    // and the circles represent events.
    await until(S(34));

    title = heading("Activity on Arrow", CYAN);

    note = footer(
        "Arrows = activities   Circles = events",
        WHITE,
        P ? 24 : 31
    );

    await replaceAll([
        title,
        ...aoa.objects,
        note
    ]);

    // 35: A dummy activity can preserve a waiting rule
    // without adding working time.
    await until(S(35));

    await setNote(
        "Dummy: a waiting rule, 0 days of work",
        GOLD,
        [aoa.activities.D],
        P ? 23 : 30
    );

    // ------------------------------------------------------------
    // THE MOST IMPORTANT CALCULATION
    // ------------------------------------------------------------

    const merge = diamondNetwork();

    const wiringFinish = text(
        "Finish: day 6",
        P ? 24 : 26,
        ORANGE,
        merge.cards[1].x,
        merge.cards[1].y + merge.cards[1].h / 2 + 0.28
    );

    const benchesFinish = text(
        "Finish: day 5",
        P ? 24 : 26,
        GREEN,
        merge.cards[2].x,
        merge.cards[2].y - merge.cards[2].h / 2 - 0.28
    );

    // 36: And remember our most important calculation.
    await until(S(36));

    title = heading("When can inspection begin?");
    note = footer("Both activities must be ready", WHITE);

    await replaceAll([
        title,
        ...merge.original,
        wiringFinish,
        benchesFinish,
        note
    ]);

    // 37: When an activity needs several earlier activities,
    // it must wait for the latest finish.
    await until(S(37));

    await setNote(
        "Latest finish: max(6, 5) = 6",
        GOLD,
        [
            merge.edges.WI,
            merge.edges.BI,
            merge.cards[3].object,
            wiringFinish
        ],
        P ? 28 : 37
    );

    // ------------------------------------------------------------
    // APPLICATION PRACTICE PREVIEW
    // This is a visual schematic, not a live application control.
    // ------------------------------------------------------------

    const appWidth = P ? 7.10 : 12.50;
    const appHeight = P ? 9.35 : 5.05;
    const appTop = appHeight / 2;

    const appBackground = rect(
        appWidth,
        appHeight,
        0,
        0,
        BORDER,
        "#0D1727",
        0.98
    );

    const appHeader = rect(
        appWidth - 0.10,
        0.65,
        0,
        appTop - 0.38,
        BORDER,
        "#1E293B",
        1
    );

    const appName = text(
        "Project Scheduling",
        P ? 29 : 32,
        WHITE,
        0,
        appTop - 0.38
    );

    const appFrame = group(
        appBackground,
        appHeader,
        appName
    );

    function button(str, x, y, w, active, size = null) {
        const box = rect(
            w,
            0.52,
            x,
            y,
            active ? CYAN : BORDER,
            active ? "#164E63" : PANEL,
            1
        );

        const label = text(
            str,
            size || (P ? 21 : 24),
            active ? CYAN : MUTED,
            x,
            y
        );

        return group(box, label);
    }

    const toggleY = P ? 3.55 : 1.35;
    const toggleCenter = P ? 0 : -2.90;
    const toggleWidth = P ? 2.75 : 2.65;

    const aonToggle = [
        button(
            "Activity on Node",
            toggleCenter - 1.44,
            toggleY,
            toggleWidth,
            true
        ),
        button(
            "Activity on Arrow",
            toggleCenter + 1.44,
            toggleY,
            toggleWidth,
            false
        )
    ];

    const aoaToggle = [
        button(
            "Activity on Node",
            toggleCenter - 1.44,
            toggleY,
            toggleWidth,
            false
        ),
        button(
            "Activity on Arrow",
            toggleCenter + 1.44,
            toggleY,
            toggleWidth,
            true
        )
    ];

    const controlX = P ? 0 : -2.90;
    const controlY = P ? 2.72 : 0.61;
    const controlW = P ? 6.15 : 5.45;

    function dependencyControl(enabled) {
        const plate = rect(
            controlW,
            0.66,
            controlX,
            controlY,
            enabled ? GOLD : BORDER,
            PANEL,
            1
        );

        const label = text(
            enabled ? "Wiring before benches: ON" : "Wiring before benches: OFF",
            P ? 23 : 25,
            enabled ? GOLD : WHITE,
            controlX - 0.35,
            controlY
        );

        const switchX = controlX + controlW / 2 - 0.48;

        const track = rect(
            0.61,
            0.28,
            switchX,
            controlY,
            enabled ? GOLD : MUTED,
            enabled ? GOLD : BORDER,
            0.85
        );

        const knob = circle(
            0.11,
            switchX + (enabled ? 0.15 : -0.15),
            controlY,
            WHITE,
            WHITE,
            1
        );

        return group(plate, label, track, knob);
    }

    const controlOff = dependencyControl(false);
    const controlOn = dependencyControl(true);

    function miniNode(job, x, y) {
        const box = rect(
            P ? 1.05 : 0.95,
            P ? 0.72 : 0.65,
            x,
            y,
            job.color,
            PANEL,
            1
        );

        return {
            x,
            y,
            w: P ? 1.05 : 0.95,
            h: P ? 0.72 : 0.65,
            object: group(
                box,
                text(job.id, 30, job.color, x, y)
            )
        };
    }

    function miniNetwork(sequential) {
        const centerX = P ? 0 : -2.90;
        const centerY = P ? 1.15 : -0.62;

        const points = sequential
            ? [
                [centerX - 2.13, centerY],
                [centerX - 0.71, centerY],
                [centerX + 0.71, centerY],
                [centerX + 2.13, centerY]
            ]
            : [
                [centerX - 2.12, centerY],
                [centerX, centerY + 0.57],
                [centerX, centerY - 0.57],
                [centerX + 2.12, centerY]
            ];

        const nodes = jobs.map((job, i) =>
            miniNode(job, points[i][0], points[i][1])
        );

        const edges = sequential
            ? [
                dependency(nodes[0], nodes[1], BLUE),
                dependency(nodes[1], nodes[2], GOLD),
                dependency(nodes[2], nodes[3], GREEN)
            ]
            : [
                dependency(nodes[0], nodes[1], BLUE),
                dependency(nodes[0], nodes[2], BLUE),
                dependency(nodes[1], nodes[3], ORANGE),
                dependency(nodes[2], nodes[3], GREEN)
            ];

        return group(
            ...edges,
            ...nodes.map(n => n.object)
        );
    }

    function miniArrowChain() {
        const cx = P ? 0 : -2.90;
        const cy = P ? 1.15 : -0.62;
        const spacing = 1.05;

        const nodes = Array.from({ length: 5 }, (_, i) =>
            eventNode(
                i + 1,
                cx + (i - 2) * spacing,
                cy,
                null,
                0.25
            )
        );

        const objects = [];

        for (let i = 0; i < 4; i++) {
            const [a, b] = eventEndpoints(nodes[i], nodes[i + 1]);

            objects.push(
                arrow(a, b, jobs[i].color, 2.5)
            );

            objects.push(
                text(
                    `${jobs[i].id} · ${jobs[i].duration}`,
                    P ? 19 : 20,
                    jobs[i].color,
                    (nodes[i].x + nodes[i + 1].x) / 2,
                    cy + 0.47
                )
            );
        }

        return group(
            ...objects,
            ...nodes.map(n => n.object)
        );
    }

    const oldMini = miniNetwork(false);
    const newMini = miniNetwork(true);
    const arrowMini = miniArrowChain();

    function scheduleTable(sequential) {
        const oldStarts = [0, 2, 2, 6];
        const oldFinishes = [2, 6, 5, 7];

        const ss = sequential ? starts : oldStarts;
        const ff = sequential ? finishes : oldFinishes;

        const cx = P ? 0 : 3.15;
        const y0 = P ? -0.32 : 1.15;
        const step = P ? 0.72 : 0.54;

        const cols = [
            cx - 1.55,
            cx,
            cx + 1.55
        ];

        const result = [];

        result.push(
            text("Job", 24, MUTED, cols[0], y0),
            text("Start", 24, MUTED, cols[1], y0),
            text("Finish", 24, MUTED, cols[2], y0),
            line(
                [cx - 2.22, y0 - 0.25],
                [cx + 2.22, y0 - 0.25],
                BORDER,
                1.5
            )
        );

        for (let i = 0; i < 4; i++) {
            const y = y0 - step * (i + 1);

            const changed = sequential && i >= 2;
            const valueColor = changed ? GOLD : WHITE;

            result.push(
                text(jobs[i].id, 27, jobs[i].color, cols[0], y),
                text(ss[i], 27, valueColor, cols[1], y),
                text(ff[i], 27, valueColor, cols[2], y)
            );
        }

        const resultY = P ? -3.70 : -1.72;

        result.push(
            rect(
                P ? 5.80 : 4.35,
                0.76,
                cx,
                resultY,
                sequential ? GOLD : GREEN,
                PANEL,
                1
            ),

            text(
                `Project finish: ${sequential ? 10 : 7} days`,
                P ? 28 : 27,
                sequential ? GOLD : GREEN,
                cx,
                resultY
            )
        );

        return group(...result);
    }

    const oldTable = scheduleTable(false);
    const newTable = scheduleTable(true);

    // 38: Try changing a waiting rule in the laboratory network.
    await until(S(38));

    title = heading("Try it yourself", CYAN);

    note = footer(
        "Change one waiting rule",
        WHITE,
        P ? 28 : 31
    );

    await replaceAll([
        appFrame,
        ...aonToggle,
        controlOff,
        oldMini,
        oldTable,
        title,
        note
    ]);

    // 39: Watch how the starting times and the final finish time change.
    await until(S(39));

    const changedNote = footer(
        "Starting times and finish time update",
        GOLD,
        P ? 25 : 31
    );

    await change(
        [
            controlOn,
            newMini,
            newTable,
            changedNote
        ],
        [
            controlOff,
            oldMini,
            oldTable,
            note
        ]
    );

    note = changedNote;

    // 40: Then switch between the two drawing methods
    // and compare their results.
    await until(S(40));

    const sameResultNote = footer(
        "Different drawing. Same finish: 10 days.",
        GREEN,
        P ? 24 : 30
    );

    await change(
        [
            ...aoaToggle,
            arrowMini,
            sameResultNote
        ],
        [
            ...aonToggle,
            newMini,
            note
        ],
        [newTable]
    );

    note = sameResultNote;

    // 41: To practise this yourself, open the application
    // with the link in the description.
    await until(S(41));

    const practiceNote = footer(
        "Practise using the link in the description",
        CYAN,
        P ? 24 : 30
    );

    await change(
        [practiceNote],
        [note]
    );

    note = practiceNote;

    // Leave the completed practice preview visible for the final narration.
    // Remove every remaining Mobject before the next scene.
    await until(Math.max(S(41), E(41) - 0.65));

    await change([], Array.from(live));
}
