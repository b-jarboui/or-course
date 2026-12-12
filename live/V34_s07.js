// STEP 07
export default async function (L) {
    const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

    // Original scene design; no previous scene was supplied.
    // Browser rendering has not been tested against the local lesson engine.

    const WHITE = "#F1F5F9";
    const MUTED = "#94A3B8";
    const CYAN = "#38BDF8";
    const BLUE = "#60A5FA";
    const PINK = "#F472B6";
    const GOLD = "#FACC15";
    const GREEN = "#4ADE80";
    const ORANGE = "#FB923C";
    const DARK = "#142338";
    const PANEL = "#1E293B";
    const BORDER = "#475569";
    const PAPER = "#E2E8F0";

    const active = new Set();

    function group(...objects) {
        return new M.VGroup(...objects.flat());
    }

    function txt(value, size, color, x, y, maxWidth = 12) {
        const m = new M.Text({
            text: String(value),
            fontSize: size,
            color
        });

        if (m.getWidth() > maxWidth) {
            m.scale(maxWidth / m.getWidth());
        }

        m.moveTo([x, y, 0]);
        return m;
    }

    function rect(x, y, w, h, color, fill = DARK, opacity = 1, stroke = 1.5) {
        const r = new M.Rectangle({
            width: w,
            height: h,
            color,
            strokeWidth: stroke
        });

        r.setFill(fill, opacity);
        r.moveTo([x, y, 0]);
        return r;
    }

    function circle(x, y, radius, color, fill = color, opacity = 1) {
        const c = new M.Circle({
            radius,
            color,
            strokeWidth: 1.2
        });

        c.setFill(fill, opacity);
        c.moveTo([x, y, 0]);
        return c;
    }

    function line(x1, y1, x2, y2, color = BORDER, width = 2) {
        return new M.Line({
            start: [x1, y1, 0],
            end: [x2, y2, 0],
            color,
            strokeWidth: width
        });
    }

    function arrow(x1, y1, x2, y2, color = MUTED) {
        return new M.Arrow({
            start: [x1, y1, 0],
            end: [x2, y2, 0],
            color,
            strokeWidth: 2.8,
            tipLength: 0.17
        });
    }

    function card(value, x, y, w, h, color, size = 30) {
        return group(
            rect(x, y, w, h, color, color, 0.09, 2),
            txt(value, size, color, x, y, w - 0.2)
        );
    }

    async function add(...objects) {
        const items = objects.flat().filter(o => o && !active.has(o));
        if (!items.length) return;

        await play(...items.map(o => new M.FadeIn(o)));
        items.forEach(o => active.add(o));
    }

    async function swap(oldObjects, newObjects) {
        const outgoing = oldObjects.flat().filter(o => o && active.has(o));
        const incoming = newObjects.flat().filter(o => o && !active.has(o));

        const animations = [
            ...outgoing.map(o => new M.FadeOut(o)),
            ...incoming.map(o => new M.FadeIn(o))
        ];

        if (animations.length) await play(...animations);

        outgoing.forEach(o => active.delete(o));
        incoming.forEach(o => active.add(o));
    }

    async function replaceAll(...objects) {
        await swap([...active], objects.flat());
    }

    async function pulse(...objects) {
        const items = objects.flat().filter(Boolean);

        if (items.length) {
            await play(...items.map(o => new M.Indicate(o)));
        }
    }

    // ------------------------------------------------------------
    // SCENE A: PRESENT THE PRINTING SHOP AS A REAL CASE
    // ------------------------------------------------------------

    const shopW = P ? 7.05 : 12.6;
    const shopH = P ? 8.45 : 3.65;
    const shopY = P ? -0.65 : -0.48;

    const shopTitle = txt(
        "THE PRINTING SHOP",
        P ? 36 : 40,
        WHITE,
        0,
        P ? 4.95 : 2.53,
        P ? 6.8 : 11
    );

    const shopFrame = group(
        rect(
            0, shopY, shopW, shopH,
            BORDER, DARK, 0.95, 2
        ),

        rect(
            0,
            shopY + shopH / 2 - 0.23,
            shopW,
            0.46,
            BLUE,
            BLUE,
            0.18
        ),

        line(
            -shopW / 2 + 0.18,
            shopY - shopH / 2 + 0.18,
            shopW / 2 - 0.18,
            shopY - shopH / 2 + 0.18,
            BORDER,
            2
        )
    );

    const iconY = P ? 1.45 : 0.28;
    const lowerY = P ? -2.55 : 0.28;

    const designX = P ? -1.72 : -4.55;
    const printX = P ? 1.72 : -1.52;
    const standsX = P ? -1.72 : 1.52;
    const packX = P ? 1.72 : 4.55;

    function makeComputer(x, y) {
        return group(
            rect(x, y + 0.10, 1.65, 1.08, MUTED, "#26374D"),
            rect(x, y + 0.10, 1.43, 0.84, BLUE, "#0B1829"),
            rect(x - 0.30, y + 0.12, 0.48, 0.58, PAPER, PAPER),
            circle(x - 0.30, y + 0.26, 0.105, GOLD),
            rect(x - 0.30, y - 0.03, 0.31, 0.11, PINK, PINK),

            line(x + 0.10, y + 0.33, x + 0.53, y + 0.33, CYAN),
            line(x + 0.10, y + 0.12, x + 0.53, y + 0.12, MUTED),
            line(x + 0.10, y - 0.09, x + 0.42, y - 0.09, MUTED),

            rect(x, y - 0.59, 0.16, 0.30, MUTED, MUTED),
            rect(x, y - 0.76, 0.86, 0.10, MUTED, MUTED),

            rect(x, y - 0.91, 2.00, 0.10, BORDER, PANEL)
        );
    }

    function makePrinter(x, y) {
        return group(
            rect(x, y + 0.04, 2.05, 1.02, BLUE, "#334155", 1, 2),

            rect(x, y + 0.56, 1.63, 0.20, MUTED, PANEL),
            rect(x - 0.12, y + 0.85, 0.92, 0.48, PAPER, PAPER),

            line(x - 0.42, y + 0.95, x + 0.18, y + 0.95, BLUE),
            line(x - 0.42, y + 0.78, x + 0.18, y + 0.78, PINK),

            rect(x - 0.10, y + 0.04, 1.25, 0.16, DARK, "#020617"),

            rect(x - 0.10, y - 0.38, 1.05, 0.67, PAPER, PAPER),

            rect(x - 0.10, y - 0.20, 0.79, 0.17, BLUE, BLUE),
            circle(x - 0.34, y - 0.45, 0.12, GOLD),
            rect(x + 0.11, y - 0.45, 0.30, 0.23, PINK, PINK),

            circle(x + 0.76, y + 0.30, 0.065, GREEN),

            rect(x - 0.69, y - 0.55, 0.23, 0.17, MUTED, MUTED),
            rect(x + 0.69, y - 0.55, 0.23, 0.17, MUTED, MUTED),

            rect(x, y - 0.91, 2.30, 0.10, BORDER, PANEL)
        );
    }

    function makePosters(x, y) {
        const w = 0.57;
        const h = 0.76;

        return group(
            rect(x - 0.70, y, w, h, PAPER, "#DBEAFE"),
            circle(x - 0.70, y + 0.13, 0.13, BLUE),
            line(x - 0.90, y - 0.15, x - 0.50, y - 0.15, BLUE),

            rect(x, y + 0.05, w, h, PAPER, "#FCE7F3"),
            rect(x, y + 0.17, 0.31, 0.24, PINK, PINK),
            line(x - 0.19, y - 0.12, x + 0.19, y - 0.12, PINK),

            rect(x + 0.70, y, w, h, PAPER, "#FEF3C7"),
            circle(x + 0.70, y + 0.08, 0.15, ORANGE),
            line(x + 0.50, y - 0.15, x + 0.90, y - 0.15, ORANGE)
        );
    }

    function makeStands(x, y) {
        return group(
            rect(x - 0.55, y + 0.19, 0.78, 1.04, MUTED, "#CBD5E1"),

            rect(x - 0.55, y + 0.43, 0.55, 0.18, BLUE, BLUE),
            circle(x - 0.55, y + 0.10, 0.17, GOLD),
            line(x - 0.82, y - 0.17, x - 0.28, y - 0.17, BLUE),

            line(x - 0.55, y - 0.33, x - 0.96, y - 0.87, MUTED, 3),
            line(x - 0.55, y - 0.33, x - 0.13, y - 0.87, MUTED, 3),

            rect(x + 0.55, y + 0.19, 0.78, 1.04, MUTED, "#FCE7F3"),

            rect(x + 0.55, y + 0.43, 0.55, 0.18, PINK, PINK),
            rect(x + 0.55, y + 0.04, 0.35, 0.37, PINK, PINK),

            line(x + 0.55, y - 0.33, x + 0.14, y - 0.87, MUTED, 3),
            line(x + 0.55, y - 0.33, x + 0.96, y - 0.87, MUTED, 3)
        );
    }

    function makeBoxes(x, y) {
        return group(
            rect(x - 0.43, y - 0.29, 1.15, 0.85, "#C99861", "#93633A"),

            rect(x - 0.43, y - 0.29, 0.18, 0.85, "#E8C18A", "#E8C18A"),

            line(x - 1.00, y + 0.10, x + 0.14, y + 0.10, "#E8C18A"),

            rect(x + 0.53, y - 0.25, 0.91, 0.76, "#C99861", "#A87949"),

            rect(x + 0.53, y - 0.25, 0.16, 0.76, "#E8C18A", "#E8C18A"),

            rect(x + 0.09, y + 0.43, 1.06, 0.67, "#C99861", "#B48352"),

            rect(x + 0.09, y + 0.43, 0.17, 0.67, "#E8C18A", "#E8C18A"),

            rect(x + 0.32, y + 0.39, 0.29, 0.20, PAPER, PAPER),

            rect(x, y - 0.91, 2.20, 0.10, BORDER, PANEL)
        );
    }

    const printer = makePrinter(printX, iconY);

    const posterDisplay = makePosters(
        P ? 0 : 3.45,
        P ? 3.00 : 0.27
    );

    const exhibitionLabel = txt(
        "School exhibition",
        P ? 27 : 30,
        GOLD,
        P ? 0 : 3.45,
        P ? 2.46 : -0.42,
        P ? 5.8 : 3.5
    );

    function makeDeadline(y) {
        return group(
            rect(0, y, P ? 5.75 : 5.25, 0.65, GOLD, GOLD, 0.10, 2),
            txt("PROJECT DEADLINE: DAY 9", 30, GOLD, 0, y, P ? 5.35 : 4.85)
        );
    }

    const shopDeadline = makeDeadline(P ? 4.13 : 1.76);

    const designer = makeComputer(designX, iconY);
    const designLabel = txt(
        "Design files", 27, WHITE,
        designX, iconY - 1.16, 2.75
    );

    const designDuration = card(
        "1 day",
        designX,
        iconY - 1.75,
        P ? 2.65 : 2.38,
        0.57,
        CYAN
    );

    const printLabel = txt(
        "Print posters", 27, WHITE,
        printX, iconY - 1.16, 2.75
    );

    const standPicture = makeStands(standsX, lowerY);
    const standLabel = txt(
        "Prepare stands", 27, WHITE,
        standsX, lowerY - 1.16, 2.75
    );

    const standDuration = card(
        "2 days",
        standsX,
        lowerY - 1.75,
        P ? 2.65 : 2.38,
        0.57,
        ORANGE
    );

    const boxPicture = makeBoxes(packX, lowerY);
    const boxLabel = txt(
        "Pack everything", 27, WHITE,
        packX, lowerY - 1.16, 2.75
    );

    const packDuration = card(
        "1 day",
        packX,
        lowerY - 1.75,
        P ? 2.65 : 2.38,
        0.57,
        CYAN
    );

    const parallelShopLabel = txt(
        "Two teams work at the same time",
        P ? 26 : 28,
        MUTED,
        0,
        P ? -0.94 : -2.64,
        P ? 6.8 : 11
    );

    const uncertainTag = card(
        "Time uncertain",
        printX,
        iconY - 1.75,
        P ? 2.85 : 2.62,
        0.57,
        GOLD,
        24
    );

    function smallEstimate(value, label, color, x, y) {
        return group(
            rect(x, y, 0.88, 0.60, color, color, 0.12, 2),
            txt(value, 31, color, x, y + 0.08, 0.68),
            txt(label, 14, color, x, y - 0.18, 0.76)
        );
    }

    const estimateY = iconY - 1.75;

    const optimisticTag = smallEstimate(
        "3", "Best", GREEN,
        printX - 0.96, estimateY
    );

    const likelyTag = smallEstimate(
        "6", "Likely", GOLD,
        printX, estimateY
    );

    const pessimisticTag = smallEstimate(
        "9", "Worst", ORANGE,
        printX + 0.96, estimateY
    );

    const estimateUnit = txt(
        "Printing time (days)",
        17,
        MUTED,
        printX,
        estimateY - 0.42,
        2.85
    );

    // 0: Look at this small printing shop.
    await until(S(0));
    await add(shopTitle, shopFrame, printer);

    // 1: The owner is preparing posters for a school exhibition.
    await until(S(1));
    await add(posterDisplay, exhibitionLabel);

    // 2: The exhibition opens soon, so the posters must be ready within nine days.
    await until(S(2));
    await add(shopDeadline);

    // 3: First, a designer prepares the poster files.
    await until(S(3));
    await add(designer, designLabel);

    // 4: Preparing the files takes one day.
    await until(S(4));
    await add(designDuration);

    // 5: Then the printing team prints the posters.
    await until(S(5));
    await add(printLabel);

    // 6: At the same time, another team prepares the display stands.
    await until(S(6));
    await swap(
        [posterDisplay, exhibitionLabel],
        [standPicture, standLabel, parallelShopLabel]
    );

    // 7: Preparing the stands takes two days.
    await until(S(7));
    await add(standDuration);

    // 8: Printing has an uncertain duration.
    await until(S(8));
    await add(uncertainTag);

    // 9: Under favourable conditions, printing takes three days.
    await until(S(9));
    await swap([uncertainTag], [optimisticTag, estimateUnit]);

    // 10: The most likely printing time is six days.
    await until(S(10));
    await add(likelyTag);

    // 11: Under difficult conditions, printing may take nine days.
    await until(S(11));
    await add(pessimisticTag);

    // 12: After printing and preparing the stands, the team packs everything.
    await until(S(12));
    await add(boxPicture, boxLabel);

    // 13: Packing takes one day.
    await until(S(13));
    await add(packDuration);

    // ------------------------------------------------------------
    // SCENE B: THE COMPLETE PROJECT NETWORK
    // ------------------------------------------------------------

    function makeNetwork(withMean = false) {
        const nodeW = P ? 2.80 : 3.00;
        const nodeH = P ? 1.45 : 1.40;

        const designPos = P ? [0, 3.12] : [-4.65, 0.00];
        const printPos = P ? [-1.78, 0.35] : [0, 1.15];
        const standPos = P ? [1.78, 0.35] : [0, -1.12];
        const packPos = P ? [0, -2.46] : [4.65, 0.00];

        function activity(name, duration, pos, color, uncertain = false) {
            const [x, y] = pos;

            return group(
                rect(x, y, nodeW, nodeH, color, DARK, 1, 2.5),

                txt(
                    name,
                    P ? 29 : 31,
                    WHITE,
                    x, y + 0.30,
                    nodeW - 0.25
                ),

                txt(
                    duration,
                    uncertain ? 27 : 34,
                    color,
                    x,
                    uncertain ? y - 0.07 : y - 0.25,
                    nodeW - 0.25
                ),

                ...(uncertain ? [
                    txt(
                        "Estimated days",
                        18,
                        MUTED,
                        x,
                        y - 0.46,
                        nodeW - 0.24
                    )
                ] : [])
            );
        }

        const title = txt(
            "PROJECT NETWORK",
            P ? 36 : 38,
            WHITE,
            0,
            P ? 5.04 : 2.70,
            P ? 6.75 : 10
        );

        const deadline = makeDeadline(P ? 4.24 : 2.05);

        const design = activity(
            "Design", "1 day", designPos, CYAN
        );

        const printing = activity(
            "Printing",
            withMean ? "Mean: 6 days" : "3 / 6 / 9",
            printPos,
            BLUE,
            !withMean
        );

        const stands = activity(
            "Prepare stands", "2 days", standPos, ORANGE
        );

        const packing = activity(
            "Packing", "1 day", packPos, CYAN
        );

        let toPrint, toStands, fromPrint, fromStands;

        if (P) {
            toPrint = arrow(
                -0.58, designPos[1] - nodeH / 2,
                printPos[0], printPos[1] + nodeH / 2,
                BLUE
            );

            toStands = arrow(
                0.58, designPos[1] - nodeH / 2,
                standPos[0], standPos[1] + nodeH / 2,
                ORANGE
            );

            fromPrint = arrow(
                printPos[0], printPos[1] - nodeH / 2,
                -0.58, packPos[1] + nodeH / 2,
                BLUE
            );

            fromStands = arrow(
                standPos[0], standPos[1] - nodeH / 2,
                0.58, packPos[1] + nodeH / 2,
                ORANGE
            );
        } else {
            toPrint = arrow(
                designPos[0] + nodeW / 2,
                designPos[1] + 0.25,
                printPos[0] - nodeW / 2,
                printPos[1],
                BLUE
            );

            toStands = arrow(
                designPos[0] + nodeW / 2,
                designPos[1] - 0.25,
                standPos[0] - nodeW / 2,
                standPos[1],
                ORANGE
            );

            fromPrint = arrow(
                printPos[0] + nodeW / 2,
                printPos[1],
                packPos[0] - nodeW / 2,
                packPos[1] + 0.25,
                BLUE
            );

            fromStands = arrow(
                standPos[0] + nodeW / 2,
                standPos[1],
                packPos[0] - nodeW / 2,
                packPos[1] - 0.25,
                ORANGE
            );
        }

        const joinLabel = txt(
            "Packing waits for both teams",
            P ? 29 : 31,
            GOLD,
            0,
            P ? -3.92 : -2.42,
            P ? 6.7 : 11
        );

        return {
            title,
            deadline,
            design,
            printing,
            stands,
            packing,
            toPrint,
            toStands,
            fromPrint,
            fromStands,
            joinLabel,

            objects: [
                title,
                deadline,
                toPrint,
                toStands,
                fromPrint,
                fromStands,
                design,
                printing,
                stands,
                packing
            ],

            printingPath: [
                design,
                toPrint,
                printing,
                fromPrint,
                packing
            ],

            standsPath: [
                design,
                toStands,
                stands,
                fromStands,
                packing
            ]
        };
    }

    const network = makeNetwork(false);

    // 14: Look at the complete project network.
    await until(S(14));
    await replaceAll(network.objects);

    // 15: There are two parallel paths, and packing must wait for both.
    await until(S(15));
    await play(
        new M.Indicate(network.fromPrint),
        new M.Indicate(network.fromStands),
        new M.Indicate(network.packing),
        new M.FadeIn(network.joinLabel)
    );
    active.add(network.joinLabel);

    // ------------------------------------------------------------
    // SCENE C: SIX WEIGHTED ESTIMATES AND THE PERT MEAN
    // ------------------------------------------------------------

    const meanTitle = txt(
        "ESTIMATED AVERAGE PRINTING TIME",
        P ? 36 : 40,
        WHITE,
        0,
        P ? 4.80 : 2.60,
        P ? 6.85 : 12
    );

    function largeEstimate(value, label, color, x, y) {
        const w = P ? 2.05 : 3.24;
        const h = P ? 2.65 : 2.55;

        return group(
            rect(x, y, w, h, color, color, 0.085, 2.5),

            txt(
                label,
                P ? 25 : 30,
                color,
                x,
                y + 0.83,
                w - 0.20
            ),

            txt(
                value,
                P ? 78 : 84,
                color,
                x,
                y + 0.03,
                w - 0.28
            ),

            txt(
                "days",
                29,
                WHITE,
                x,
                y - 0.80,
                w - 0.20
            )
        );
    }

    const estimateSpread = P ? 2.30 : 3.85;
    const largeEstimateY = P ? 1.75 : 0.15;

    const largeOptimistic = largeEstimate(
        "3", "Optimistic", GREEN,
        -estimateSpread, largeEstimateY
    );

    const largeLikely = largeEstimate(
        "6", "Most likely", GOLD,
        0, largeEstimateY
    );

    const largePessimistic = largeEstimate(
        "9", "Pessimistic", ORANGE,
        estimateSpread, largeEstimateY
    );

    const averagePrompt = txt(
        "How should we combine these estimates?",
        P ? 33 : 34,
        WHITE,
        0,
        P ? -1.50 : -2.03,
        P ? 6.8 : 11.5
    );

    const tileW = P ? 1.82 : 1.64;
    const tileH = P ? 1.78 : 1.88;

    const tileGap = P ? 2.12 : 1.94;

    const tileValues = ["3", "6", "6", "6", "6", "9"];
    const tileColors = [GREEN, GOLD, GOLD, GOLD, GOLD, ORANGE];

    const tiles = [];

    for (let i = 0; i < 6; i++) {
        const x = P
            ? (i % 3 - 1) * tileGap
            : (i - 2.5) * tileGap;

        const y = P
            ? (i < 3 ? 2.45 : 0.25)
            : 0.60;

        tiles.push(
            group(
                rect(
                    x, y,
                    tileW, tileH,
                    tileColors[i],
                    tileColors[i],
                    0.12, 2.5
                ),

                txt(
                    tileValues[i],
                    P ? 61 : 70,
                    tileColors[i],
                    x, y + 0.15,
                    tileW - 0.22
                ),

                txt(
                    "days",
                    24,
                    WHITE,
                    x, y - 0.53,
                    tileW - 0.20
                )
            )
        );
    }

    const weightLabel = txt(
        "Weights: 1, 4, 1",
        P ? 34 : 32,
        GOLD,
        0,
        P ? 3.93 : 1.96,
        P ? 6.5 : 10
    );

    const weightedRule = txt(
        "(3 + 4 × 6 + 9) ÷ 6",
        P ? 41 : 43,
        WHITE,
        0,
        P ? -1.65 : -0.91,
        P ? 6.80 : 11.5
    );

    const calculationY = P ? -3.05 : -1.97;

    function calculation(value, color = WHITE, size = 51) {
        return txt(
            value,
            P ? size - 3 : size,
            color,
            0,
            calculationY,
            P ? 6.85 : 11.8
        );
    }

    const calc18 = calculation("4 × 6 = 24", GOLD);
    const calc19 = calculation("3 + 24 = 27");
    const calc20 = calculation("27 + 9 = 36");
    const calc21 = calculation("36 ÷ 6 = 6", GREEN, 60);

    const weightedMeanResult = group(
        rect(
            0,
            P ? -4.55 : -2.72,
            P ? 6.55 : 7.10,
            P ? 0.94 : 0.67,
            GREEN,
            GREEN,
            0.10,
            2.5
        ),

        txt(
            "PERT MEAN = 6 DAYS",
            P ? 38 : 35,
            GREEN,
            0,
            P ? -4.55 : -2.72,
            P ? 6.10 : 6.65
        )
    );

    // 16: Now let us estimate the average printing time.
    await until(S(16));
    await replaceAll(
        meanTitle,
        largeOptimistic,
        largeLikely,
        largePessimistic,
        averagePrompt
    );

    // 17: We give the most likely estimate four times the weight of each other estimate.
    await until(S(17));
    await swap(
        [
            largeOptimistic,
            largeLikely,
            largePessimistic,
            averagePrompt
        ],
        [
            weightLabel,
            ...tiles,
            weightedRule
        ]
    );

    // 18: First, four times six equals twenty-four.
    await until(S(18));
    await play(
        ...tiles.slice(1, 5).map(o => new M.Indicate(o)),
        new M.FadeIn(calc18)
    );
    active.add(calc18);

    // 19: Then three plus twenty-four equals twenty-seven.
    await until(S(19));
    await play(
        new M.Indicate(tiles[0]),
        new M.FadeOut(calc18),
        new M.FadeIn(calc19)
    );
    active.delete(calc18);
    active.add(calc19);

    // 20: Twenty-seven plus nine equals thirty-six.
    await until(S(20));
    await play(
        new M.Indicate(tiles[5]),
        new M.FadeOut(calc19),
        new M.FadeIn(calc20)
    );
    active.delete(calc19);
    active.add(calc20);

    // 21: Finally, thirty-six divided by six equals six.
    await until(S(21));
    await swap([calc20], [calc21]);

    // 22: So the PERT mean of the printing activity is six days.
    await until(S(22));
    await swap(
        [calc21],
        [
            calculation("36 ÷ 6 = 6 days", GREEN, 55),
            weightedMeanResult
        ]
    );

    // ------------------------------------------------------------
    // SCENE D: COMPARE THE TWO PROJECT PATHS
    // ------------------------------------------------------------

    const meanNetwork = makeNetwork(true);

    const printingCalcX = P ? 0 : -3.18;
    const standsCalcX = P ? 0 : 3.18;

    const printingCalcY = P ? -3.83 : -2.30;
    const standsCalcY = P ? -4.89 : -2.30;

    function pathCard(label, equation, color, x, y, strong = false) {
        const w = P ? 6.55 : 5.95;
        const h = P ? 0.94 : 0.91;

        return group(
            rect(
                x, y, w, h,
                color,
                color,
                strong ? 0.18 : 0.07,
                strong ? 3 : 1.8
            ),

            txt(
                label,
                P ? 21 : 22,
                color,
                x,
                y + 0.25,
                w - 0.22
            ),

            txt(
                equation,
                P ? 36 : 39,
                strong ? color : WHITE,
                x,
                y - 0.14,
                w - 0.30
            )
        );
    }

    const printing23 = pathCard(
        "PRINTING PATH",
        "1 + 6 + 1",
        BLUE,
        printingCalcX,
        printingCalcY
    );

    const printing24 = pathCard(
        "PRINTING PATH",
        "1 + 6 = 7",
        BLUE,
        printingCalcX,
        printingCalcY
    );

    const printing25 = pathCard(
        "PRINTING PATH",
        "7 + 1 = 8 days",
        BLUE,
        printingCalcX,
        printingCalcY,
        true
    );

    const stands26 = pathCard(
        "STANDS PATH",
        "1 + 2 + 1",
        ORANGE,
        standsCalcX,
        standsCalcY
    );

    const stands27 = pathCard(
        "STANDS PATH",
        "1 + 2 = 3",
        ORANGE,
        standsCalcX,
        standsCalcY
    );

    const stands28 = pathCard(
        "STANDS PATH",
        "3 + 1 = 4 days",
        ORANGE,
        standsCalcX,
        standsCalcY,
        true
    );

    const printingFinal = pathCard(
        "LONGER ESTIMATED MEAN",
        "1 + 6 + 1 = 8 days",
        BLUE,
        printingCalcX,
        printingCalcY,
        true
    );

    const standsFinal = pathCard(
        "STANDS PATH",
        "1 + 2 + 1 = 4 days",
        ORANGE,
        standsCalcX,
        standsCalcY
    );

    // 23: Let us find the mean of the printing path.
    await until(S(23));
    await replaceAll(meanNetwork.objects, printing23);

    // 24: One plus six equals seven.
    await until(S(24));
    await play(
        new M.Indicate(meanNetwork.design),
        new M.Indicate(meanNetwork.printing),
        new M.FadeOut(printing23),
        new M.FadeIn(printing24)
    );
    active.delete(printing23);
    active.add(printing24);

    // 25: Seven plus one equals eight days.
    await until(S(25));
    await play(
        new M.Indicate(meanNetwork.packing),
        new M.FadeOut(printing24),
        new M.FadeIn(printing25)
    );
    active.delete(printing24);
    active.add(printing25);

    // 26: In the same way, the stands path takes one plus two plus one.
    await until(S(26));
    await play(
        ...meanNetwork.standsPath.map(o => new M.Indicate(o)),
        new M.FadeIn(stands26)
    );
    active.add(stands26);

    // 27: One plus two equals three.
    await until(S(27));
    await play(
        new M.Indicate(meanNetwork.design),
        new M.Indicate(meanNetwork.stands),
        new M.FadeOut(stands26),
        new M.FadeIn(stands27)
    );
    active.delete(stands26);
    active.add(stands27);

    // 28: Three plus one equals four days.
    await until(S(28));
    await play(
        new M.Indicate(meanNetwork.packing),
        new M.FadeOut(stands27),
        new M.FadeIn(stands28)
    );
    active.delete(stands27);
    active.add(stands28);

    // 29: The printing path has the longer estimated mean duration.
    await until(S(29));
    await play(
        new M.Indicate(meanNetwork.toPrint),
        new M.Indicate(meanNetwork.printing),
        new M.Indicate(meanNetwork.fromPrint),

        new M.FadeOut(printing25),
        new M.FadeOut(stands28),

        new M.FadeIn(printingFinal),
        new M.FadeIn(standsFinal)
    );
    active.delete(printing25);
    active.delete(stands28);
    active.add(printingFinal);
    active.add(standsFinal);

    // ------------------------------------------------------------
    // SCENE E: RETAIN THE SELECTED PATH AND THE DEADLINE
    // ------------------------------------------------------------

    const finalTitle = txt(
        "THE PRINTING PATH",
        P ? 41 : 44,
        WHITE,
        0,
        P ? 4.75 : 2.60,
        P ? 6.75 : 11
    );

    function finalPathActivity(name, duration, x, y, color) {
        const w = P ? 4.55 : 3.12;
        const h = P ? 1.55 : 1.75;

        return group(
            rect(x, y, w, h, color, color, 0.10, 2.5),

            txt(
                name,
                P ? 31 : 34,
                WHITE,
                x,
                y + 0.37,
                w - 0.22
            ),

            txt(
                duration,
                P ? 41 : 47,
                color,
                x,
                y - 0.27,
                w - 0.25
            )
        );
    }

    const finalDesign = finalPathActivity(
        "Design",
        "1 day",
        P ? 0 : -4.22,
        P ? 3.12 : 0.65,
        CYAN
    );

    const finalPrinting = finalPathActivity(
        "Printing mean",
        "6 days",
        0,
        P ? 0.92 : 0.65,
        BLUE
    );

    const finalPacking = finalPathActivity(
        "Packing",
        "1 day",
        P ? 0 : 4.22,
        P ? -1.28 : 0.65,
        CYAN
    );

    const finalArrow1 = P
        ? arrow(0, 2.32, 0, 1.72, BLUE)
        : arrow(-2.59, 0.65, -1.63, 0.65, BLUE);

    const finalArrow2 = P
        ? arrow(0, 0.12, 0, -0.48, BLUE)
        : arrow(1.63, 0.65, 2.59, 0.65, BLUE);

    const finalEquation = txt(
        "1 + 6 + 1 = 8 days",
        P ? 45 : 51,
        WHITE,
        0,
        P ? -2.65 : -0.87,
        P ? 6.7 : 11.5
    );

    const finalMeanY = P ? -3.77 : -1.83;

    const finalMean = group(
        rect(
            0,
            finalMeanY,
            P ? 6.55 : 7.25,
            P ? 1.05 : 0.81,
            BLUE,
            BLUE,
            0.14,
            3
        ),

        txt(
            "PATH MEAN: 8 DAYS",
            P ? 40 : 42,
            BLUE,
            0,
            finalMeanY,
            P ? 6.15 : 6.85
        )
    );

    const finalDeadline = makeDeadline(
        P ? -4.96 : -2.77
    );

    // 30: Its estimated mean is eight days.
    await until(S(30));
    await replaceAll(
        finalTitle,
        finalArrow1,
        finalArrow2,
        finalDesign,
        finalPrinting,
        finalPacking,
        finalEquation,
        finalMean
    );

    // 31: Next, we measure its uncertainty and compare it with the nine-day deadline.
    await until(S(31));
    await play(
        new M.Indicate(finalPrinting),
        new M.FadeIn(finalDeadline)
    );
    active.add(finalDeadline);

    // Hold the selected path and deadline until the narration finishes.
    // Uncertainty and deadline probability are revealed in the next step.

    await until(Math.max(S(31), E(31) - 0.65));

    if (active.size) {
        await play(
            ...[...active].map(o => new M.FadeOut(o))
        );
        active.clear();
    }
}
