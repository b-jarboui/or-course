// STEP 08
export default async function (L) {
    const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

    const WHITE = "#F1F5F9";
    const MUTED = "#94A3B8";
    const BLUE = "#38BDF8";
    const ORANGE = "#FB923C";
    const GOLD = "#FACC15";
    const GREEN = "#4ADE80";
    const PANEL = "#172334";
    const DARK = "#101827";
    const BORDER = "#475569";

    // The old scene was not supplied.
    // This layout uses the documented manim-web constructors.
    // Runtime rendering in the lesson engine has not been verified.

    const live = new Set();

    const point = (x, y) => [x, y, 0];

    function txt(value, x, y, size = 28, color = WHITE) {
        return new M.Text({
            text: String(value),
            fontSize: size,
            color
        }).moveTo(point(x, y));
    }

    function rect(x, y, w, h, color = BORDER,
                  fill = PANEL, opacity = 1, stroke = 2) {
        return new M.Rectangle({
            width: w,
            height: h,
            color,
            strokeWidth: stroke
        })
            .setFill(fill, opacity)
            .moveTo(point(x, y));
    }

    function line(x1, y1, x2, y2, color = WHITE, stroke = 2) {
        return new M.Line({
            start: point(x1, y1),
            end: point(x2, y2),
            color,
            strokeWidth: stroke
        });
    }

    function arrow(x1, y1, x2, y2, color = MUTED, stroke = 3) {
        return new M.Arrow({
            start: point(x1, y1),
            end: point(x2, y2),
            color,
            strokeWidth: stroke,
            buff: 0
        });
    }

    function group(...objects) {
        return new M.VGroup(...objects);
    }

    function pulse(mob, color = GOLD) {
        return new M.Indicate(mob, {
            color,
            scaleFactor: 1.035,
            duration: 0.65
        });
    }

    // All animations for a beat are executed in one play().
    async function beat({
        add = [],
        remove = [],
        focus = [],
        animations = []
    } = {}) {
        const anims = [];

        for (const mob of remove) {
            if (live.has(mob)) {
                anims.push(new M.FadeOut(mob, {
                    duration: 0.32
                }));
                live.delete(mob);
            }
        }

        for (const mob of add) {
            if (!live.has(mob)) {
                anims.push(new M.FadeIn(mob, {
                    duration: 0.42
                }));
                live.add(mob);
            }
        }

        for (const mob of focus) {
            anims.push(pulse(mob));
        }

        anims.push(...animations);

        if (anims.length) {
            await play(...anims);
        }
    }

    const footerY = P ? -4.35 : -2.22;
    const headerY = P ? 5.05 : 2.66;

    let footer = null;
    let header = null;

    function message(value, color = WHITE, size = 32) {
        const previous = footer;
        footer = txt(value, 0, footerY, size, color);

        return {
            add: [footer],
            remove: previous ? [previous] : []
        };
    }

    function heading(value, color = WHITE) {
        const previous = header;
        header = txt(value, 0, headerY, P ? 30 : 32, color);

        return {
            add: [header],
            remove: previous ? [previous] : []
        };
    }

    function merge(...updates) {
        return {
            add: updates.flatMap(u => u.add || []),
            remove: updates.flatMap(u => u.remove || []),
            focus: updates.flatMap(u => u.focus || []),
            animations: updates.flatMap(u => u.animations || [])
        };
    }

    // ------------------------------------------------------------
    // OPENING PICTURE: the laboratory bench and its new equipment.
    // ------------------------------------------------------------

    const roomW = P ? 6.8 : 9.6;
    const roomH = P ? 6.6 : 4.1;
    const roomY = P ? 0.65 : 0.25;
    const floorY = roomY - roomH / 2 + 0.38;
    const tableY = roomY - 0.65;
    const tableW = P ? 5.0 : 6.5;

    const room = rect(
        0, roomY, roomW, roomH,
        BORDER, DARK, 0.9, 2
    );

    const floor = line(
        -roomW / 2 + 0.2, floorY,
        roomW / 2 - 0.2, floorY,
        BORDER, 3
    );

    const windowX = P ? -1.85 : -3.0;
    const windowY = roomY + roomH * 0.28;

    const window = group(
        rect(windowX, windowY, 1.8, 1.05,
            BLUE, "#163B50", 0.65, 2),
        line(windowX - 0.9, windowY,
             windowX + 0.9, windowY, BLUE, 1.5),
        line(windowX, windowY - 0.525,
             windowX, windowY + 0.525, BLUE, 1.5)
    );

    const bench = group(
        rect(0, tableY, tableW, 0.28,
            ORANGE, "#9A6034", 1, 2),

        rect(-tableW * 0.42, (tableY + floorY) / 2,
            0.18, tableY - floorY,
            ORANGE, "#9A6034", 1, 1.5),

        rect(tableW * 0.42, (tableY + floorY) / 2,
            0.18, tableY - floorY,
            ORANGE, "#9A6034", 1, 1.5),

        rect(0, (tableY + floorY) / 2,
            tableW * 0.64, 0.15,
            BORDER, BORDER, 1, 1)
    );

    const equipmentY = tableY + 0.68;

    const equipment = group(
        rect(-1.45, equipmentY, 1.65, 1.05,
            BLUE, "#203F56", 1, 2),

        rect(-1.45, equipmentY + 0.12, 1.18, 0.52,
            BLUE, DARK, 1, 1.5),

        line(-1.92, equipmentY + 0.05,
             -1.68, equipmentY + 0.19, GREEN, 2),

        line(-1.68, equipmentY + 0.19,
             -1.43, equipmentY - 0.01, GREEN, 2),

        line(-1.43, equipmentY - 0.01,
             -1.18, equipmentY + 0.21, GREEN, 2),

        line(-1.18, equipmentY + 0.21,
             -0.95, equipmentY + 0.08, GREEN, 2),

        rect(0.65, equipmentY - 0.1, 1.3, 0.85,
            ORANGE, PANEL, 1, 2),

        new M.Circle({
            radius: 0.13,
            color: GOLD,
            strokeWidth: 2
        }).setFill(GOLD, 0.8)
          .moveTo(point(0.3, equipmentY - 0.08)),

        new M.Circle({
            radius: 0.13,
            color: BLUE,
            strokeWidth: 2
        }).setFill(BLUE, 0.8)
          .moveTo(point(0.95, equipmentY - 0.08)),

        rect(1.85, tableY + 0.49, 0.75, 0.7,
            MUTED, PANEL, 1, 2),

        line(-0.62, equipmentY - 0.25,
             -0.15, equipmentY - 0.25, GOLD, 2),

        line(-0.15, equipmentY - 0.25,
             0.0, equipmentY - 0.45, GOLD, 2)
    );

    const pictureLabel = txt(
        "Laboratory benches",
        0,
        P ? 3.65 : 1.92,
        30,
        ORANGE
    );

    const oldDuration = group(
        rect(-1.65, P ? -3.65 : -2.22,
            2.75, 0.68, BORDER, PANEL, 1),
        txt("3 days", -1.65,
            P ? -3.65 : -2.22, 32, MUTED)
    );

    const changeArrow = arrow(
        -0.18, P ? -3.65 : -2.22,
        0.18, P ? -3.65 : -2.22,
        ORANGE, 3
    );

    const newDuration = group(
        rect(1.65, P ? -3.65 : -2.22,
            2.75, 0.68, ORANGE, "#402A20", 1, 3),
        txt("4 days", 1.65,
            P ? -3.65 : -2.22, 34, ORANGE)
    );

    const pictureObjects = [
        room, floor, window, bench,
        equipment, pictureLabel,
        oldDuration, changeArrow, newDuration
    ];

    // ------------------------------------------------------------
    // NETWORK: responsive landscape / portrait arrangement.
    // ------------------------------------------------------------

    const NW = P ? 2.85 : 3.05;
    const NH = P ? 2.16 : 1.92;

    const pos = P ? {
        L: [0, 3.25],
        W: [-1.88, 0.2],
        B: [1.88, 0.2],
        I: [0, -2.85]
    } : {
        L: [-4.75, 0.25],
        W: [0, 1.39],
        B: [0, -0.72],
        I: [4.75, 0.25]
    };

    const jobs = {};
    const networkObjects = [];
    const fieldLabels = ["ES", "EF", "LS", "LF"];

    function makeJob(key, name, duration, color) {
        const [x, y] = pos[key];
        const hScale = NH / 1.92;

        const body = rect(
            x, y, NW, NH,
            color, PANEL, 1, 2.5
        );

        const title = txt(
            `${key}  ${name}`,
            x, y + 0.68 * hScale,
            P ? 25 : 27, color
        );

        const durationText = txt(
            `${duration} ${duration === 1 ? "day" : "days"}`,
            x, y + 0.37 * hScale,
            25, WHITE
        );

        const cells = {};
        const parts = [body, title, durationText];

        const cellW = NW * 0.445;
        const cellH = 0.35 * hScale;

        for (let i = 0; i < fieldLabels.length; i++) {
            const field = fieldLabels[i];

            const row = i < 2 ? 0 : 1;
            const col = i % 2;

            const cx = x + (col === 0 ? -1 : 1) * NW * 0.235;
            const cy = y + (row === 0 ? 0.015 : -0.38) * hScale;

            const cellColor = row === 0 ? BLUE : GOLD;
            const cellFill = row === 0 ? "#162F42" : "#39321C";

            const background = rect(
                cx, cy, cellW, cellH,
                cellColor, cellFill, 0.72, 1
            );

            const label = txt(
                field,
                cx - cellW * 0.26, cy,
                19, cellColor
            );

            cells[field] = {
                x: cx + cellW * 0.22,
                y: cy,
                color: cellColor,
                value: null,
                background,
                label
            };

            parts.push(background, label);
        }

        const floatY = y - 0.75 * hScale;

        const floatLabel = txt(
            "Float",
            x - 0.31, floatY,
            21, MUTED
        );

        parts.push(floatLabel);

        const job = {
            key, name, duration,
            x, y, color,
            body, title,
            durationText,
            cells,
            floatY,
            floatLabel,
            floatValue: null,
            parts
        };

        jobs[key] = job;
        networkObjects.push(...parts);

        return job;
    }

    makeJob("L", "Layout", 2, WHITE);
    makeJob("W", "Wiring", 4, BLUE);
    makeJob("B", "Benches", 4, ORANGE);
    makeJob("I", "Inspection", 1, WHITE);

    function cell(key, field, value) {
        const slot = jobs[key].cells[field];
        const previous = slot.value;

        slot.value = txt(
            value,
            slot.x, slot.y,
            25, slot.color
        );

        return {
            add: [slot.value],
            remove: previous ? [previous] : []
        };
    }

    function floatValue(key, value, color = GOLD) {
        const job = jobs[key];
        const previous = job.floatValue;

        job.floatValue = txt(
            value,
            job.x + 0.62,
            job.floatY,
            25, color
        );

        return {
            add: [job.floatValue],
            remove: previous ? [previous] : []
        };
    }

    function val(key, field) {
        return jobs[key].cells[field].value;
    }

    function edgeCoordinates(a, b) {
        const A = jobs[a];
        const B = jobs[b];

        if (P) {
            return [
                A.x,
                A.y - NH / 2 - 0.035,
                B.x,
                B.y + NH / 2 + 0.035
            ];
        }

        return [
            A.x + NW / 2 + 0.035,
            A.y,
            B.x - NW / 2 - 0.035,
            B.y
        ];
    }

    const edges = {};

    function makeEdge(id, a, b, color) {
        const coords = edgeCoordinates(a, b);

        const mob = arrow(...coords, color, 3);

        edges[id] = {
            coords,
            mob,
            critical: null
        };

        return mob;
    }

    const baseEdges = [
        makeEdge("LW", "L", "W", BLUE),
        makeEdge("WI", "W", "I", BLUE),
        makeEdge("LB", "L", "B", ORANGE),
        makeEdge("BI", "B", "I", ORANGE)
    ];

    function criticalEdge(id) {
        const e = edges[id];

        if (e.critical) {
            return {};
        }

        e.critical = arrow(...e.coords, GOLD, 5);

        return {
            add: [e.critical],
            remove: [e.mob]
        };
    }

    function edge(id) {
        return edges[id].critical || edges[id].mob;
    }

    const legend = group(
        txt("ES / EF: earliest", P ? -1.65 : -3.3,
            P ? 4.6 : 2.25, 19, BLUE),

        txt("LS / LF: latest", P ? 1.65 : 3.3,
            P ? 4.6 : 2.25, 19, GOLD)
    );

    // ------------------------------------------------------------
    // Bench schedule inset: the old spare day disappears.
    // ------------------------------------------------------------

    const gapY = P ? -5.05 : -2.72;
    const gapStart = P ? -1.65 : -1.8;
    const gapUnit = P ? 0.92 : 1.0;
    const gapHeight = 0.23;

    function gapX(day) {
        return gapStart + (day - 2) * gapUnit;
    }

    function benchSchedule(endDay, showGap) {
        const parts = [];

        parts.push(
            txt(
                showGap ? "Before" : "Now",
                P ? -2.9 : -3.2,
                gapY,
                20,
                MUTED
            )
        );

        parts.push(
            rect(
                (gapX(2) + gapX(endDay)) / 2,
                gapY,
                (endDay - 2) * gapUnit,
                gapHeight,
                ORANGE, ORANGE, 0.9, 1.5
            )
        );

        if (showGap) {
            parts.push(
                rect(
                    (gapX(5) + gapX(6)) / 2,
                    gapY,
                    gapUnit,
                    gapHeight,
                    GOLD, GOLD, 0.14, 2
                ),

                txt(
                    "1 day spare",
                    P ? 2.6 : 3.1,
                    gapY,
                    19,
                    GOLD
                )
            );
        } else {
            parts.push(
                txt(
                    "No gap",
                    P ? 2.8 : 3.4,
                    gapY,
                    20,
                    GOLD
                )
            );
        }

        parts.push(
            line(
                gapX(6), gapY - 0.19,
                gapX(6), gapY + 0.19,
                WHITE, 2
            )
        );

        return group(...parts);
    }

    let gapPanel = null;

    // ------------------------------------------------------------
    // Final comparison: two aligned seven-day paths.
    // ------------------------------------------------------------

    const pathStart = P ? -1.3 : -3.25;
    const pathEnd = P ? 2.2 : 4.5;
    const pathUnit = (pathEnd - pathStart) / 7;

    const upperPathY = P ? -4.42 : -2.05;
    const lowerPathY = P ? -5.13 : -2.59;

    function pathBar(middleJob, y, middleColor) {
        const barH = P ? 0.42 : 0.32;

        const segments = [
            { start: 0, end: 2, color: "#64748B", name: "2" },
            { start: 2, end: 6, color: middleColor, name: "4" },
            { start: 6, end: 7, color: "#64748B", name: "1" }
        ];

        const parts = [
            txt(
                `L → ${middleJob} → I`,
                P ? -2.65 : -4.95,
                y,
                P ? 21 : 24,
                GOLD
            )
        ];

        for (const segment of segments) {
            const x1 = pathStart + segment.start * pathUnit;
            const x2 = pathStart + segment.end * pathUnit;

            parts.push(
                rect(
                    (x1 + x2) / 2,
                    y,
                    x2 - x1,
                    barH,
                    GOLD,
                    segment.color,
                    0.85,
                    2
                ),

                txt(
                    segment.name,
                    (x1 + x2) / 2,
                    y,
                    21,
                    WHITE
                )
            );
        }

        return group(...parts);
    }

    const wiringBar = pathBar("W", upperPathY, "#247FA4");
    const benchBar = pathBar("B", lowerPathY, "#BA672F");

    const openingMarker = group(
        line(
            pathEnd,
            lowerPathY - 0.28,
            pathEnd,
            upperPathY + 0.28,
            GOLD, 4
        ),

        txt(
            P ? "Day 7" : "Day 7",
            P ? 3.04 : 5.45,
            (upperPathY + lowerPathY) / 2,
            P ? 23 : 28,
            GOLD
        )
    );

    // ============================================================
    // SENTENCE-SYNCHRONISED ANIMATION
    // ============================================================

    // 0: Now imagine that the bench team receives more
    // difficult equipment.
    await until(S(0));
    await beat({
        add: [
            room, floor, window, bench,
            equipment, pictureLabel
        ]
    });

    // 1: Installing the benches will take four days
    // instead of three.
    await until(S(1));
    await beat({
        add: [oldDuration, changeArrow, newDuration],
        focus: [equipment]
    });

    // 2: Everything else remains unchanged.
    await until(S(2));
    await beat(merge(
        {
            remove: pictureObjects,
            add: [...baseEdges, ...networkObjects]
        },
        heading("Updated laboratory network"),
        message("Only benches change: 3 → 4 days", ORANGE, 30)
    ));

    // 3: Will the laboratory open later?
    await until(S(3));
    await beat(merge(
        message("Will the opening day change?", WHITE, 34),
        {
            focus: [jobs.B.durationText, jobs.I.body]
        }
    ));

    // 4: Let us repeat both passes instead of guessing.
    await until(S(4));
    await beat(merge(
        heading("Forward pass", BLUE),
        message("Earliest start + duration = earliest finish",
            BLUE, P ? 24 : 30),
        {
            add: [legend]
        }
    ));

    // 5: Layout still starts at zero.
    await until(S(5));
    await beat(merge(
        cell("L", "ES", 0),
        message("Layout starts at 0", BLUE, 32),
        {
            focus: [jobs.L.body]
        }
    ));

    // 6: Zero plus two equals two.
    await until(S(6));
    await beat(merge(
        cell("L", "EF", 2),
        message("0 + 2 = 2", BLUE, 42),
        {
            focus: [
                val("L", "ES"),
                jobs.L.durationText
            ]
        }
    ));

    // 7: Wiring starts at two and takes four days.
    await until(S(7));
    await beat(merge(
        cell("W", "ES", 2),
        message("Wiring: start 2, duration 4", BLUE, 30),
        {
            focus: [
                edge("LW"),
                jobs.W.durationText
            ]
        }
    ));

    // 8: Two plus four equals six.
    await until(S(8));
    await beat(merge(
        cell("W", "EF", 6),
        message("2 + 4 = 6", BLUE, 42),
        {
            focus: [
                val("W", "ES"),
                jobs.W.durationText
            ]
        }
    ));

    // 9: Benches also start at two.
    await until(S(9));
    await beat(merge(
        cell("B", "ES", 2),
        message("Benches start at 2", ORANGE, 32),
        {
            focus: [
                val("L", "EF"),
                edge("LB")
            ]
        }
    ));

    // 10: Their new duration is four days.
    await until(S(10));
    await beat(merge(
        message("New bench duration: 4 days", ORANGE, 32),
        {
            focus: [jobs.B.durationText]
        }
    ));

    // 11: Two plus four equals six.
    await until(S(11));
    await beat(merge(
        cell("B", "EF", 6),
        message("2 + 4 = 6", ORANGE, 42),
        {
            focus: [
                val("B", "ES"),
                jobs.B.durationText
            ]
        }
    ));

    // 12: Now both teams finish on day six.
    await until(S(12));
    await beat(merge(
        message("Both teams finish on day 6", GOLD, 32),
        {
            focus: [
                val("W", "EF"),
                val("B", "EF")
            ]
        }
    ));

    // 13: Inspection can start on day six.
    await until(S(13));
    await beat(merge(
        cell("I", "ES", 6),
        message("max(6, 6) = 6", BLUE, 38),
        {
            focus: [
                edge("WI"),
                edge("BI")
            ]
        }
    ));

    // 14: Six plus one equals seven.
    await until(S(14));
    await beat(merge(
        cell("I", "EF", 7),
        message("6 + 1 = 7", BLUE, 42),
        {
            focus: [
                val("I", "ES"),
                jobs.I.durationText
            ]
        }
    ));

    // 15: So the opening day has not changed.
    await until(S(15));
    await beat(merge(
        message("Opening: day 7 — unchanged", GREEN, 34),
        {
            focus: [val("I", "EF")]
        }
    ));

    // 16: Now let us work backwards from day seven.
    await until(S(16));
    await beat(merge(
        heading("Backward pass", GOLD),
        cell("I", "LF", 7),
        message("Begin at the opening day: 7", GOLD, 32),
        {
            focus: [val("I", "EF")]
        }
    ));

    // 17: Seven minus one equals six for inspection's
    // latest start.
    await until(S(17));
    await beat(merge(
        cell("I", "LS", 6),
        message("7 − 1 = 6", GOLD, 42),
        {
            focus: [
                val("I", "LF"),
                jobs.I.durationText
            ]
        }
    ));

    // 18: Both teams must finish by day six.
    await until(S(18));
    await beat(merge(
        cell("W", "LF", 6),
        cell("B", "LF", 6),
        message("Both latest finishes = 6", GOLD, 32),
        {
            focus: [
                val("I", "LS"),
                edge("WI"),
                edge("BI")
            ]
        }
    ));

    // 19: For wiring, six minus four equals two.
    await until(S(19));
    await beat(merge(
        cell("W", "LS", 2),
        message("Wiring: 6 − 4 = 2", GOLD, 38),
        {
            focus: [
                val("W", "LF"),
                jobs.W.durationText
            ]
        }
    ));

    // 20: For benches, six minus four also equals two.
    await until(S(20));
    await beat(merge(
        cell("B", "LS", 2),
        message("Benches: 6 − 4 = 2", GOLD, 38),
        {
            focus: [
                val("B", "LF"),
                jobs.B.durationText
            ]
        }
    ));

    // 21: Layout must finish by the smaller of two and two.
    await until(S(21));
    await beat(merge(
        message("Choose the smaller: min(2, 2)", GOLD, 32),
        {
            focus: [
                val("W", "LS"),
                val("B", "LS")
            ]
        }
    ));

    // 22: That smaller time is two.
    await until(S(22));
    await beat(merge(
        cell("L", "LF", 2),
        message("min(2, 2) = 2", GOLD, 40),
        {
            focus: [
                edge("LW"),
                edge("LB")
            ]
        }
    ));

    // 23: Two minus two equals zero for layout's latest start.
    await until(S(23));
    await beat(merge(
        cell("L", "LS", 0),
        message("2 − 2 = 0", GOLD, 42),
        {
            focus: [
                val("L", "LF"),
                jobs.L.durationText
            ]
        }
    ));

    // 24: Now calculate the total float of benches.
    await until(S(24));
    gapPanel = benchSchedule(5, true);

    await beat(merge(
        heading("Calculate total float", ORANGE),
        message("Total float = latest start − earliest start",
            WHITE, P ? 23 : 29),
        {
            add: [gapPanel],
            focus: [jobs.B.body]
        }
    ));

    // 25: Their latest start is two, and their earliest
    // start is also two.
    await until(S(25));
    await beat(merge(
        message("Latest start 2     Earliest start 2",
            GOLD, P ? 25 : 32),
        {
            focus: [
                val("B", "LS"),
                val("B", "ES")
            ]
        }
    ));

    // 26: Two minus two equals zero.
    await until(S(26));
    {
        const previousGap = gapPanel;
        gapPanel = benchSchedule(6, false);

        await beat(merge(
            floatValue("B", 0),
            message("2 − 2 = 0 days", GOLD, 38),
            {
                remove: [previousGap],
                add: [gapPanel],
                focus: [
                    val("B", "LS"),
                    val("B", "ES")
                ]
            }
        ));
    }

    // 27: The other jobs still have zero total float.
    await until(S(27));
    await beat(merge(
        floatValue("L", 0),
        floatValue("W", 0),
        floatValue("I", 0),
        message("Every job has zero total float", GOLD, 31),
        {
            remove: [gapPanel],
            focus: [jobs.B.floatValue]
        }
    ));

    // 28: Look at the two paths now.
    await until(S(28));
    await beat(merge(
        heading("Compare the two paths", WHITE),
        message("L → W → I       L → B → I", WHITE, 32),
        {
            focus: [
                edge("LW"),
                edge("WI"),
                edge("LB"),
                edge("BI")
            ]
        }
    ));

    // 29: The wiring path takes two plus four plus one days.
    await until(S(29));
    await beat(merge(
        message("Wiring path: 2 + 4 + 1", BLUE, 38),
        {
            focus: [
                jobs.L.durationText,
                jobs.W.durationText,
                jobs.I.durationText
            ]
        }
    ));

    // 30: Two plus four equals six, and six plus one equals seven.
    await until(S(30));
    await beat(merge(
        message("2 + 4 = 6     6 + 1 = 7", BLUE, 38),
        criticalEdge("LW"),
        criticalEdge("WI"),
        {
            focus: [val("I", "EF")]
        }
    ));

    // 31: The bench path also takes two plus four plus one days.
    await until(S(31));
    await beat(merge(
        message("Bench path: 2 + 4 + 1", ORANGE, 38),
        {
            focus: [
                jobs.L.durationText,
                jobs.B.durationText,
                jobs.I.durationText
            ]
        }
    ));

    // 32: Its duration is also seven days.
    await until(S(32));
    await beat(merge(
        message("2 + 4 + 1 = 7 days", ORANGE, 38),
        criticalEdge("LB"),
        criticalEdge("BI"),
        {
            focus: [val("B", "EF")]
        }
    ));

    // 33: So we now have two critical paths.
    await until(S(33));
    {
        const previousFooter = footer;
        footer = null;

        await beat(merge(
            heading("Two critical paths", GOLD),
            {
                remove: [previousFooter],
                add: [
                    wiringBar,
                    benchBar,
                    openingMarker
                ],
                focus: [
                    edge("LW"),
                    edge("WI"),
                    edge("LB"),
                    edge("BI")
                ]
            }
        ));
    }

    // 34: Can the manager watch only the wiring team?
    await until(S(34));
    await beat({
        focus: [
            jobs.W.body,
            jobs.W.floatValue,
            wiringBar
        ]
    });

    // 35: No, because a delay on either path can delay
    // the opening.
    await until(S(35));
    await beat({
        focus: [
            jobs.W.floatValue,
            jobs.B.floatValue,
            openingMarker
        ]
    });

    // 36: Remember: a project can have more than one
    // critical path.
    await until(S(36));
    await beat({
        focus: [
            header,
            edge("LW"),
            edge("WI"),
            edge("LB"),
            edge("BI")
        ]
    });

    // 37: When two paths share the longest duration,
    // both are critical.
    await until(S(37));
    await beat({
        focus: [
            wiringBar,
            benchBar,
            openingMarker
        ]
    });

    // 38: The laboratory still opens after seven days,
    // but there is no spare time left.
    await until(S(38));
    await beat(merge(
        heading("Day 7 • No spare time", GOLD),
        {
            focus: [
                jobs.L.floatValue,
                jobs.W.floatValue,
                jobs.B.floatValue,
                jobs.I.floatValue,
                openingMarker
            ]
        }
    ));

    // 39: Now let us apply these ideas to a different project.
    await until(S(39));
    await beat({
        focus: [header, openingMarker]
    });

    // Clear every visible object before the next step.
    await until(Math.max(S(39), E(39) - 0.4));

    await beat({
        remove: [...live]
    });
}
