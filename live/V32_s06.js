// STEP 06
export default async function (L) {
    const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

    // Standalone scene: no previous scene was supplied.
    // Browser rendering has not been verified against the local engine.

    const BLUE   = "#60A5FA";
    const ORANGE = "#FBB060";
    const GREEN  = "#4ADE80";
    const PURPLE = "#C084FC";
    const GOLD   = "#FACC15";
    const WHITE  = "#F8FAFC";
    const MUTED  = "#94A3B8";
    const PANEL  = "#172438";
    const DARK   = "#101827";
    const GRID   = "#344359";
    const PAPER  = "#E2E8F0";

    const visible = new Set();

    const top = P ? 4.85 : 2.65;
    const bottom = P ? -4.85 : -2.65;

    const v = (x, y) => [x, y, 0];

    function text(value, x, y, size = 28, color = WHITE, maxWidth = FW - 0.9) {
        const m = new M.Text({
            text: String(value),
            fontSize: size,
            color
        });

        const width = m.getWidth();

        if (width > maxWidth && width > 0) {
            m.scale(maxWidth / width);
        }

        m.moveTo(v(x, y));
        return m;
    }

    function rect(x, y, w, h, color, fill = DARK, opacity = 1, stroke = 2) {
        return new M.Rectangle({
            width: w,
            height: h,
            color,
            strokeWidth: stroke
        }).setFill(fill, opacity).moveTo(v(x, y));
    }

    function circle(x, y, r, color, fill = DARK, opacity = 1) {
        return new M.Circle({
            radius: r,
            color,
            strokeWidth: 2
        }).setFill(fill, opacity).moveTo(v(x, y));
    }

    function line(x1, y1, x2, y2, color = MUTED, stroke = 2) {
        return new M.Line({
            start: v(x1, y1),
            end: v(x2, y2),
            color,
            strokeWidth: stroke
        });
    }

    function arrow(x1, y1, x2, y2, color = MUTED) {
        return new M.Arrow({
            start: v(x1, y1),
            end: v(x2, y2),
            color,
            strokeWidth: 3
        });
    }

    function group(...items) {
        return new M.VGroup(...items);
    }

    function incoming(...items) {
        return items.map(m => {
            visible.add(m);
            return new M.FadeIn(m, { duration: 0.35 });
        });
    }

    function outgoing(...items) {
        return items.filter(m => visible.has(m)).map(m => {
            visible.delete(m);
            return new M.FadeOut(m, { duration: 0.3 });
        });
    }

    async function reveal(...items) {
        await play(...incoming(...items));
    }

    async function clear() {
        const items = [...visible];
        if (items.length) {
            await play(...outgoing(...items));
        }
    }

    async function pulse(...items) {
        await play(...items.map(m => new M.Indicate(m, {
            color: GOLD,
            scaleFactor: 1.035,
            duration: 0.65
        })));
    }

    async function replace(oldObject, newObject) {
        await play(
            ...outgoing(oldObject),
            ...incoming(newObject)
        );
    }

    function heading(value) {
        return text(value, 0, top, P ? 32 : 30, WHITE);
    }

    function note(value, color = WHITE) {
        const w = P ? 7.05 : 11.6;

        return group(
            rect(0, bottom, w, P ? 0.9 : 0.68, GRID, PANEL),
            text(value, 0, bottom, P ? 25 : 27, color, w - 0.35)
        );
    }

    // ------------------------------------------------------------
    // PRINT SHOP ILLUSTRATIONS
    // ------------------------------------------------------------

    function books(x, y, scale = 1) {
        const items = [];
        const colors = [BLUE, GREEN, ORANGE, PURPLE];

        for (let i = 0; i < 4; i++) {
            const bx = x + (i % 2 === 0 ? -0.06 : 0.06) * scale;
            const by = y + (i - 1.5) * 0.22 * scale;
            const bw = (1.48 - i * 0.08) * scale;
            const bh = 0.20 * scale;

            items.push(
                rect(bx, by, bw, bh, colors[i], colors[i], 1, 1),
                rect(
                    bx + 0.08 * scale,
                    by,
                    bw - 0.24 * scale,
                    bh * 0.55,
                    PAPER,
                    PAPER,
                    1,
                    0.5
                ),
                line(
                    bx + 0.19 * scale,
                    by,
                    bx + bw / 2 - 0.09 * scale,
                    by,
                    MUTED,
                    1
                )
            );
        }

        return group(...items);
    }

    function designIcon(x, y, s = 1) {
        return group(
            rect(x, y + 0.15 * s, 1.32 * s, 0.83 * s, BLUE, PANEL),
            rect(x, y + 0.15 * s, 1.15 * s, 0.65 * s, BLUE, DARK),
            rect(x - 0.26 * s, y + 0.15 * s,
                0.40 * s, 0.49 * s, PAPER, PAPER),
            rect(x - 0.26 * s, y + 0.27 * s,
                0.25 * s, 0.15 * s, BLUE, BLUE),
            line(x - 0.40 * s, y + 0.04 * s,
                x - 0.12 * s, y + 0.04 * s, MUTED, 1),
            line(x + 0.08 * s, y + 0.35 * s,
                x + 0.44 * s, y + 0.35 * s, BLUE, 2),
            line(x + 0.08 * s, y + 0.17 * s,
                x + 0.37 * s, y + 0.17 * s, PAPER, 2),
            line(x + 0.08 * s, y - 0.01 * s,
                x + 0.44 * s, y - 0.01 * s, PAPER, 2),
            rect(x, y - 0.38 * s, 0.15 * s, 0.23 * s, MUTED, MUTED),
            rect(x, y - 0.52 * s, 0.65 * s, 0.08 * s, MUTED, MUTED),
            rect(x, y - 0.68 * s, 1.58 * s, 0.11 * s, ORANGE, ORANGE)
        );
    }

    function printerIcon(x, y, color, cover = false, s = 1) {
        const pageColor = cover ? color : PAPER;

        const parts = [
            rect(x, y + 0.39 * s,
                0.75 * s, 0.67 * s, pageColor, pageColor),
            rect(x, y - 0.02 * s,
                1.65 * s, 0.81 * s, color, PANEL),
            rect(x, y + 0.20 * s,
                1.30 * s, 0.14 * s, MUTED, DARK),
            rect(x, y - 0.13 * s,
                1.20 * s, 0.23 * s, MUTED, DARK),
            rect(x, y - 0.34 * s,
                0.83 * s, 0.48 * s, pageColor, pageColor),
            circle(x + 0.61 * s, y + 0.20 * s,
                0.044 * s, GREEN, GREEN),
            line(x - 0.57 * s, y + 0.06 * s,
                x - 0.31 * s, y + 0.06 * s, color, 2),
            rect(x, y - 0.67 * s,
                1.84 * s, 0.10 * s, MUTED, MUTED)
        ];

        if (cover) {
            parts.push(
                rect(x, y - 0.28 * s,
                    0.48 * s, 0.14 * s, DARK, DARK),
                line(x - 0.22 * s, y - 0.45 * s,
                    x + 0.22 * s, y - 0.45 * s, WHITE, 2)
            );
        } else {
            for (let i = 0; i < 3; i++) {
                parts.push(
                    line(
                        x - 0.28 * s,
                        y - (0.22 + 0.11 * i) * s,
                        x + 0.28 * s,
                        y - (0.22 + 0.11 * i) * s,
                        MUTED,
                        1
                    )
                );
            }
        }

        return group(...parts);
    }

    function bindingIcon(x, y, s = 1) {
        return group(
            rect(x, y - 0.54 * s,
                1.82 * s, 0.22 * s, PURPLE, PANEL),
            rect(x - 0.67 * s, y - 0.08 * s,
                0.18 * s, 0.84 * s, PURPLE, PURPLE),
            rect(x, y + 0.42 * s,
                1.52 * s, 0.20 * s, PURPLE, PANEL),
            rect(x, y + 0.11 * s,
                0.13 * s, 0.46 * s, MUTED, MUTED),
            rect(x, y - 0.15 * s,
                0.95 * s, 0.12 * s, PURPLE, PURPLE),
            books(x + 0.04 * s, y - 0.32 * s, 0.56 * s),
            line(x + 0.56 * s, y + 0.42 * s,
                x + 0.83 * s, y + 0.75 * s, GOLD, 4),
            circle(x + 0.83 * s, y + 0.75 * s,
                0.09 * s, GOLD, GOLD)
        );
    }

    const facadeY = P ? 0.35 : 0.30;
    const facadeW = P ? 6.7 : 9.0;
    const facadeH = P ? 6.8 : 4.0;

    const facade = group(
        rect(0, facadeY, facadeW, facadeH, MUTED, PANEL),
        rect(0, facadeY + facadeH / 2 - 0.52,
            facadeW - 0.3, 0.80, ORANGE, DARK),
        text("PRINT SHOP", 0, facadeY + facadeH / 2 - 0.52,
            38, GOLD, facadeW - 0.6),
        rect(-facadeW * 0.28, facadeY - 0.35,
            facadeW * 0.30, facadeH * 0.42, BLUE, DARK),
        rect(facadeW * 0.28, facadeY - 0.35,
            facadeW * 0.30, facadeH * 0.42, GREEN, DARK),
        rect(0, facadeY - facadeH * 0.17,
            facadeW * 0.17, facadeH * 0.57, MUTED, DARK),
        line(0, facadeY - facadeH * 0.455,
            0, facadeY + facadeH * 0.115, MUTED),
        circle(0.24, facadeY - facadeH * 0.17,
            0.055, GOLD, GOLD),
        printerIcon(-facadeW * 0.28, facadeY - 0.32,
            BLUE, false, P ? 0.83 : 0.92),
        books(facadeW * 0.28, facadeY - 0.45,
            P ? 0.97 : 1.15),
        rect(0, facadeY - facadeH / 2 - 0.12,
            facadeW + 0.3, 0.16, MUTED, GRID)
    );

    const orderCard = group(
        rect(0, bottom, P ? 6.7 : 8.9,
            P ? 1.05 : 0.76, GOLD, PANEL),
        text("NEW ORDER  •  Batch of books",
            0, bottom, P ? 26 : 30, GOLD, P ? 6.3 : 8.5)
    );

    const goalCard = note("When can the books be ready?", GOLD);

    // ------------------------------------------------------------
    // FOUR ILLUSTRATED ACTIVITY CARDS
    // ------------------------------------------------------------

    const caseX = P ? 1.82 : 2.72;
    const caseY = P ? 2.25 : 1.23;
    const cardW = P ? 3.42 : 4.95;
    const cardH = P ? 3.70 : 2.08;

    function jobCard(x, y, name, color, iconFactory) {
        const iconScale = P ? 1.22 : 0.83;
        const iy = y + (P ? 0.28 : 0.13);

        return group(
            rect(x, y, cardW, cardH, color, PANEL, 1, 2),
            iconFactory(x, iy, iconScale),
            text(name,
                x, y - cardH / 2 + (P ? 0.65 : 0.33),
                P ? 27 : 24, color, cardW - 0.3)
        );
    }

    function jobBadge(x, y, code, days, color) {
        const yy = y + cardH / 2 - (P ? 0.45 : 0.29);

        return group(
            rect(x, yy, cardW - 0.30,
                P ? 0.65 : 0.42, color, DARK),
            text(`${code}  •  ${days}`,
                x, yy, P ? 25 : 22, WHITE, cardW - 0.5)
        );
    }

    const designCard = jobCard(
        -caseX, caseY, "Design files", BLUE,
        (x, y, s) => designIcon(x, y, s)
    );

    const pagesCard = jobCard(
        caseX, caseY, "Print pages", ORANGE,
        (x, y, s) => printerIcon(x, y, ORANGE, false, s)
    );

    const coversCard = jobCard(
        -caseX, -caseY, "Print covers", GREEN,
        (x, y, s) => printerIcon(x, y, GREEN, true, s)
    );

    const bindingCard = jobCard(
        caseX, -caseY, "Bind books", PURPLE,
        (x, y, s) => bindingIcon(x, y, s)
    );

    const designBadge = jobBadge(-caseX, caseY, "D", "1 day", BLUE);
    const pagesBadge = jobBadge(caseX, caseY, "P", "2 days", ORANGE);
    const coversBadge = jobBadge(-caseX, -caseY, "C", "4 days", GREEN);
    const bindingBadge = jobBadge(caseX, -caseY, "A", "2 days", PURPLE);

    const jobsHeading = heading("Four activities");

    const designRule = note("Finished design → both printing teams", BLUE);
    const parallelRule = note("Separate machines • Parallel work", GOLD);
    const bindingRule = note("Both pages and covers → Binding", PURPLE);
    const caseSummary = note("Activities • Durations • Waiting rules");

    // 0 — Introduce the physical print shop.
    await until(S(0));
    await reveal(facade);

    // 1 — The order is a batch of books.
    await until(S(1));
    await reveal(orderCard);

    // 2 — Establish the scheduling question.
    await until(S(2));
    await replace(orderCard, goalCard);

    // 3 — Present the designer's workstation.
    await until(S(3));
    await play(
        ...outgoing(facade, goalCard),
        ...incoming(jobsHeading, designCard)
    );

    // 4 — Design: D, one day.
    await until(S(4));
    await reveal(designBadge);

    // 5 — Present the page-printing machine.
    await until(S(5));
    await reveal(pagesCard);

    // 6 — Pages: P, two days.
    await until(S(6));
    await reveal(pagesBadge);

    // 7 — Present the separate cover-printing machine.
    await until(S(7));
    await reveal(coversCard);

    // 8 — Covers: C, four days.
    await until(S(8));
    await reveal(coversBadge);

    // 9 — Both teams require the completed files.
    await until(S(9));
    await reveal(designRule);

    // 10 — The two machines can operate in parallel.
    await until(S(10));
    await play(
        ...outgoing(designRule),
        ...incoming(parallelRule),
        new M.Indicate(pagesCard, { color: GOLD, duration: 0.7 }),
        new M.Indicate(coversCard, { color: GOLD, duration: 0.7 })
    );

    // 11 — Present the binding machine.
    await until(S(11));
    await reveal(bindingCard);

    // 12 — Binding: A, two days.
    await until(S(12));
    await reveal(bindingBadge);

    // 13 — Binding needs both printed components.
    await until(S(13));
    await replace(parallelRule, bindingRule);

    // 14 — Recap the complete case before modelling it.
    await until(S(14));
    await replace(bindingRule, caseSummary);

    // ------------------------------------------------------------
    // ACTIVITY-ON-NODE NETWORK
    // ------------------------------------------------------------

    const nodeX = P ? 2.63 : 4.42;
    const branchY = P ? 2.80 : 1.62;
    const nodeW = P ? 1.78 : 2.56;
    const nodeH = P ? 1.62 : 1.45;

    const nd = { x: -nodeX, y: 0 };
    const np = { x: 0, y: branchY };
    const nc = { x: 0, y: -branchY };
    const na = { x: nodeX, y: 0 };

    function activityNode(pos, code, name, days, color) {
        return group(
            rect(pos.x, pos.y, nodeW, nodeH, color, PANEL, 1, 3),
            text(code, pos.x, pos.y + nodeH * 0.24,
                P ? 35 : 39, color, nodeW - 0.15),
            text(name, pos.x, pos.y,
                P ? 22 : 25, WHITE, nodeW - 0.2),
            text(days, pos.x, pos.y - nodeH * 0.27,
                P ? 21 : 24, color, nodeW - 0.2)
        );
    }

    function boxConnection(from, to, color) {
        const dx = to.x - from.x;
        const dy = to.y - from.y;

        const k = Math.min(
            (nodeW / 2) / Math.max(Math.abs(dx), 0.0001),
            (nodeH / 2) / Math.max(Math.abs(dy), 0.0001)
        );

        const gap = 0.08;
        const length = Math.hypot(dx, dy);
        const ux = dx / length;
        const uy = dy / length;

        return arrow(
            from.x + dx * k + ux * gap,
            from.y + dy * k + uy * gap,
            to.x - dx * k - ux * gap,
            to.y - dy * k - uy * gap,
            color
        );
    }

    const aonHeading = heading("Activity on node");

    const D = activityNode(nd, "D", "Design", "1 day", BLUE);
    const PN = activityNode(np, "P", "Pages", "2 days", ORANGE);
    const CN = activityNode(nc, "C", "Covers", "4 days", GREEN);
    const AN = activityNode(na, "A", "Binding", "2 days", PURPLE);

    const dp = boxConnection(nd, np, ORANGE);
    const dc = boxConnection(nd, nc, GREEN);
    const pa = boxConnection(np, na, ORANGE);
    const ca = boxConnection(nc, na, GREEN);

    const aonRule1 = note("Design must finish first", BLUE);
    const aonRule2 = note("Binding waits for both activities", PURPLE);

    // 15 — Introduce the activity-on-node representation.
    await until(S(15));
    await play(
        ...outgoing(...visible),
        ...incoming(aonHeading)
    );

    // 16 — Put D in the blue node.
    await until(S(16));
    await reveal(D);

    // 17 — Put the two printing activities in separate nodes.
    await until(S(17));
    await reveal(PN, CN);

    // 18 — D precedes P.
    await until(S(18));
    await reveal(dp);

    // 19 — D precedes C.
    await until(S(19));
    await reveal(dc);

    // 20 — Highlight the shared prerequisite.
    await until(S(20));
    await play(
        ...incoming(aonRule1),
        new M.Indicate(D, { color: GOLD, duration: 0.7 }),
        new M.Indicate(dp, { color: GOLD, duration: 0.7 }),
        new M.Indicate(dc, { color: GOLD, duration: 0.7 })
    );

    // 21 — Introduce the final binding node.
    await until(S(21));
    await reveal(AN);

    // 22 — Pages must finish before binding.
    await until(S(22));
    await reveal(pa);

    // 23 — Covers must also finish before binding.
    await until(S(23));
    await reveal(ca);

    // 24 — Both incoming dependencies matter.
    await until(S(24));
    await play(
        ...outgoing(aonRule1),
        ...incoming(aonRule2),
        new M.Indicate(pa, { color: GOLD, duration: 0.7 }),
        new M.Indicate(ca, { color: GOLD, duration: 0.7 })
    );

    // ------------------------------------------------------------
    // EARLIEST-FINISH TIME CHART
    // ------------------------------------------------------------

    const chartHeading = heading("Earliest finish time");

    const x0 = P ? -2.22 : -4.15;
    const x7 = P ? 3.23 : 5.75;
    const unit = (x7 - x0) / 7;
    const tx = day => x0 + day * unit;

    const axisY = P ? 3.60 : 1.72;
    const rows = P
        ? [2.65, 1.38, 0.11, -1.16]
        : [1.00, 0.23, -0.54, -1.31];

    const barH = P ? 0.56 : 0.42;
    const labelX = x0 - (P ? 0.78 : 1.03);

    const formulaY = P ? -3.52 : -2.37;
    const formulaW = P ? 7.05 : 11.6;
    const formulaH = P ? 1.00 : 0.70;

    const chartParts = [
        line(x0, axisY, x7, axisY, MUTED, 2),
        text("Day", labelX, axisY + 0.20,
            P ? 21 : 25, MUTED, P ? 1.1 : 1.7)
    ];

    for (let day = 0; day <= 7; day++) {
        chartParts.push(
            line(tx(day), axisY - 0.07,
                tx(day), axisY + 0.09, MUTED, 2),
            line(tx(day), axisY - 0.09,
                tx(day), rows[3] - barH / 2 - 0.17, GRID, 1),
            text(day, tx(day), axisY + 0.27,
                P ? 23 : 25, MUTED, unit * 0.75)
        );
    }

    const rowData = [
        ["D", "Design", BLUE],
        ["P", "Pages", ORANGE],
        ["C", "Covers", GREEN],
        ["A", "Binding", PURPLE]
    ];

    rowData.forEach((r, i) => {
        chartParts.push(
            rect(
                (x0 + x7) / 2,
                rows[i],
                x7 - x0,
                barH + 0.14,
                GRID,
                PANEL,
                0.28,
                1
            ),
            text(r[0], labelX, rows[i] + 0.15,
                P ? 28 : 31, r[2], 0.7),
            text(r[1], labelX, rows[i] - 0.18,
                P ? 16 : 20, WHITE, P ? 1.45 : 1.8)
        );
    });

    const chart = group(...chartParts);

    function timeBar(row, start, finish, color) {
        const width = (finish - start) * unit;
        const x = (tx(start) + tx(finish)) / 2;
        const y = rows[row];

        return group(
            rect(x, y, width, barH, color, color, 0.92, 1),
            text(`${finish - start}d`, x, y,
                P ? 20 : 24, DARK, width - 0.10)
        );
    }

    function timePoint(row, day, color = GOLD) {
        return group(
            circle(tx(day), rows[row], P ? 0.105 : 0.095,
                color, color),
            text(day, tx(day), rows[row] + barH / 2 + 0.17,
                P ? 22 : 23, color, unit * 0.8)
        );
    }

    function formula(value, color = WHITE) {
        return group(
            rect(0, formulaY, formulaW, formulaH, GRID, PANEL),
            text(value, 0, formulaY,
                P ? 30 : 32, color, formulaW - 0.35)
        );
    }

    const dBar = timeBar(0, 0, 1, BLUE);
    const pBar = timeBar(1, 1, 3, ORANGE);
    const cBar = timeBar(2, 1, 5, GREEN);
    const aBar = timeBar(3, 5, 7, PURPLE);

    const dStart = timePoint(0, 0, BLUE);
    const dFinish = timePoint(0, 1, BLUE);

    const pStart = timePoint(1, 1, ORANGE);
    const pFinish = timePoint(1, 3, ORANGE);

    const cStart = timePoint(2, 1, GREEN);
    const cFinish = timePoint(2, 5, GREEN);

    const aStart = timePoint(3, 5, PURPLE);
    const aFinish = timePoint(3, 7, GOLD);

    const sharedStartLine = line(
        tx(1), rows[0] - barH / 2,
        tx(1), rows[2] + barH / 2,
        BLUE, 3
    );

    const fDesignSetup = formula("Start 0  •  Duration 1 day", BLUE);
    const fDesign = formula("0 + 1 = 1", BLUE);
    const fShared = formula("Both printing teams start at day 1", BLUE);
    const fPagesSetup = formula("Pages: 2 days", ORANGE);
    const fPages = formula("1 + 2 = 3", ORANGE);
    const fCoversSetup = formula("Covers: 4 days", GREEN);
    const fCovers = formula("1 + 4 = 5", GREEN);

    // 25 — Replace the network with an elapsed-days chart.
    await until(S(25));
    await play(
        ...outgoing(...visible),
        ...incoming(chartHeading, chart)
    );

    // 26 — Design starts at zero and lasts one day.
    await until(S(26));
    await reveal(dStart, dBar, fDesignSetup);

    // 27 — Calculate the design finish.
    await until(S(27));
    await play(
        ...outgoing(fDesignSetup),
        ...incoming(fDesign, dFinish)
    );

    // 28 — Both printing teams start at day one.
    await until(S(28));
    await play(
        ...outgoing(fDesign),
        ...incoming(fShared, sharedStartLine, pStart, cStart)
    );

    // 29 — Show the page-printing duration.
    await until(S(29));
    await play(
        ...outgoing(fShared, sharedStartLine),
        ...incoming(fPagesSetup)
    );

    // 30 — Calculate 1 + 2 = 3.
    await until(S(30));
    await play(
        ...outgoing(fPagesSetup),
        ...incoming(pBar, pFinish, fPages)
    );

    // 31 — Reinforce the page finish at day three.
    await until(S(31));
    await pulse(pBar, pFinish);

    // 32 — Introduce the cover-printing duration.
    await until(S(32));
    await replace(fPages, fCoversSetup);

    // 33 — Calculate 1 + 4 = 5.
    await until(S(33));
    await play(
        ...outgoing(fCoversSetup),
        ...incoming(cBar, cFinish, fCovers)
    );

    // 34 — Reinforce the cover finish at day five.
    await until(S(34));
    await pulse(cBar, cFinish);

    // ------------------------------------------------------------
    // YOUR TURN — SEVEN SECONDS
    // ------------------------------------------------------------

    const questionY = P ? -3.72 : -2.23;
    const questionW = P ? 7.05 : 11.7;
    const questionH = P ? 2.10 : 1.12;

    const questionTextX = P ? -0.55 : -0.70;
    const ringX = P ? 2.77 : 5.13;
    const ringRadius = P ? 0.43 : 0.36;

    const yourTurn = group(
        rect(0, questionY, questionW, questionH, GOLD, DARK, 1, 2),
        text("YOUR TURN",
            questionTextX,
            questionY + (P ? 0.70 : 0.36),
            P ? 30 : 25, GOLD, questionW - 1.8),
        text("Binding starts at which day?",
            questionTextX,
            questionY + (P ? 0.14 : 0.02),
            P ? 26 : 25, WHITE, questionW - 1.9),
        text("When will the books be ready?",
            questionTextX,
            questionY - (P ? 0.32 : 0.30),
            P ? 25 : 24, WHITE, questionW - 1.9)
    );

    const countdownDots = [];

    for (let j = 0; j < 14; j++) {
        const theta = Math.PI / 2 - j * Math.PI * 2 / 14;

        countdownDots.push(
            circle(
                ringX + ringRadius * Math.cos(theta),
                questionY + ringRadius * Math.sin(theta),
                P ? 0.053 : 0.045,
                GOLD,
                GOLD
            )
        );
    }

    const questionHint = formula("Find the binding start and finish", GOLD);

    // 35 — Ask the learner to calculate independently.
    await until(S(35));
    await replace(fCovers, questionHint);

    // 36 — Silent seven-second exercise.
    // No binding bar, start time or final answer is revealed here.
    await until(S(36));

    await play(
        ...outgoing(questionHint),
        ...incoming(yourTurn, ...countdownDots)
    );

    const countdownDuration = Math.max(
        0.1,
        E(36) - S(36) - 0.45
    );

    await play(
        new M.LaggedStart(
            countdownDots.map(dot =>
                new M.FadeOut(dot, { duration: 0.20 })
            ),
            {
                lagRatio: 1,
                duration: countdownDuration
            }
        )
    );

    countdownDots.forEach(dot => visible.delete(dot));

    // ------------------------------------------------------------
    // SOLVE THE EXERCISE
    // ------------------------------------------------------------

    const checkAnswer = formula("Let us check together", WHITE);
    const bothRequired = formula("Pages AND covers must be ready", PURPLE);
    const compare = formula("Day 3   or   Day 5 ?", GOLD);
    const maximum = formula("max(3, 5) = 5", GOLD);
    const bindingStartFormula = formula("Binding starts at day 5", PURPLE);
    const bindingDurationFormula = formula("Binding needs 2 more days", PURPLE);
    const bindingFinishFormula = formula("5 + 2 = 7", GOLD);
    const completionFormula = formula("ORDER READY  •  DAY 7", GOLD);

    const joinLine = line(
        tx(5), rows[2] - barH / 2,
        tx(5), rows[3] + barH / 2,
        GOLD, 3
    );

    const finalLine = line(
        tx(7), axisY - 0.07,
        tx(7), rows[3] - barH / 2 - 0.22,
        GOLD, 3
    );

    // 37 — Close the exercise card.
    await until(S(37));
    await replace(yourTurn, checkAnswer);

    // 38 — Recall the two required components.
    await until(S(38));
    await play(
        ...outgoing(checkAnswer),
        ...incoming(bothRequired),
        new M.Indicate(pBar, { color: GOLD, duration: 0.65 }),
        new M.Indicate(cBar, { color: GOLD, duration: 0.65 })
    );

    // 39 — Compare the two actual finish times.
    await until(S(39));
    await play(
        ...outgoing(bothRequired),
        ...incoming(compare),
        new M.Indicate(pFinish, { color: GOLD, duration: 0.7 }),
        new M.Indicate(cFinish, { color: GOLD, duration: 0.7 })
    );

    // 40 — Select the larger finish time.
    await until(S(40));
    await play(
        ...outgoing(compare),
        ...incoming(maximum),
        new M.Indicate(cFinish, { color: GOLD, duration: 0.7 })
    );

    // 41 — Binding begins at day five.
    await until(S(41));
    await play(
        ...outgoing(maximum),
        ...incoming(bindingStartFormula, joinLine, aStart)
    );

    // 42 — Binding requires two additional days.
    await until(S(42));
    await replace(bindingStartFormula, bindingDurationFormula);

    // 43 — Calculate the final finish.
    await until(S(43));
    await play(
        ...outgoing(bindingDurationFormula),
        ...incoming(bindingFinishFormula, aBar, aFinish)
    );

    // 44 — The completed order is ready at day seven.
    await until(S(44));
    await play(
        ...outgoing(bindingFinishFormula),
        ...incoming(completionFormula, finalLine)
    );

    // ------------------------------------------------------------
    // COMPARE WITH THE LABORATORY
    // ------------------------------------------------------------

    const observation = formula("Which printing activity finishes first?", WHITE);
    const pagesFirst = formula("Upper activity: pages finish first", ORANGE);

    const comparisonHeading = heading("Position does not decide time");

    const cmpX = P ? 1.80 : 3.13;
    const cmpW = P ? 3.38 : 5.75;
    const cmpH = P ? 6.30 : 3.70;

    function comparisonPanel(x, name, upper, lower, upperColor, lowerColor) {
        const y = P ? 0.45 : 0.10;
        const innerW = cmpW - 0.45;

        const upperY = y + (P ? 1.13 : 0.54);
        const lowerY = y - (P ? 1.02 : 0.64);

        function resultRow(data, yy, color) {
            return group(
                rect(x, yy, innerW, P ? 1.50 : 0.90, color, DARK),
                text(data[0], x, yy + (P ? 0.34 : 0.20),
                    P ? 24 : 25, color, innerW - 0.15),
                text(`Day ${data[1]}`, x, yy - (P ? 0.29 : 0.20),
                    P ? 34 : 30, WHITE, innerW - 0.15)
            );
        }

        const frame = group(
            rect(x, y, cmpW, cmpH, GRID, PANEL),
            text(name, x, y + cmpH / 2 - 0.48,
                P ? 27 : 31, WHITE, cmpW - 0.25)
        );

        const upperRow = resultRow(upper, upperY, upperColor);
        const lowerRow = resultRow(lower, lowerY, lowerColor);

        const upperFirst = upper[1] < lower[1];

        const firstLabel = text(
            upperFirst ? "Upper finishes first" : "Lower finishes first",
            x,
            y - cmpH / 2 + 0.42,
            P ? 21 : 25,
            GOLD,
            cmpW - 0.20
        );

        return { frame, upperRow, lowerRow, firstLabel };
    }

    const printComparison = comparisonPanel(
        -cmpX,
        "Print shop",
        ["Pages", 3],
        ["Covers", 5],
        ORANGE,
        GREEN
    );

    const labComparison = comparisonPanel(
        cmpX,
        "Laboratory",
        ["Wiring", 6],
        ["Benches", 5],
        ORANGE,
        GREEN
    );

    const positionRule = note("Higher in the drawing ≠ Earlier finish", WHITE);
    const numberRule = note("Always compare the actual finish times", GOLD);

    // 45 — Invite observation rather than adding a new calculation.
    await until(S(45));
    await replace(completionFormula, observation);

    // 46 — The upper printing activity finishes first.
    await until(S(46));
    await play(
        ...outgoing(observation),
        ...incoming(pagesFirst),
        new M.Indicate(pBar, { color: GOLD, duration: 0.7 })
    );

    // 47 — Recall that the laboratory had the opposite order.
    await until(S(47));
    await play(
        ...outgoing(...visible),
        ...incoming(
            comparisonHeading,
            printComparison.frame,
            printComparison.upperRow,
            printComparison.lowerRow,
            printComparison.firstLabel,
            labComparison.frame,
            labComparison.upperRow,
            labComparison.lowerRow,
            labComparison.firstLabel
        )
    );

    // 48 — Spatial position is not the determining factor.
    await until(S(48));
    await reveal(positionRule);

    // 49 — The actual numerical finish times determine the order.
    await until(S(49));
    await play(
        ...outgoing(positionRule),
        ...incoming(numberRule),
        new M.Indicate(printComparison.upperRow, {
            color: GOLD,
            duration: 0.7
        }),
        new M.Indicate(labComparison.lowerRow, {
            color: GOLD,
            duration: 0.7
        })
    );

    // ------------------------------------------------------------
    // ACTIVITY-ON-ARROW NETWORK
    // ------------------------------------------------------------

    const aoaHeading = heading("Activity on arrow");

    const baseY = P ? -0.72 : -0.55;

    const ev1 = { x: P ? -3.03 : -5.47, y: baseY };
    const ev2 = { x: P ? -1.57 : -2.85, y: baseY };
    const ev3 = { x: P ? -0.04 : 0.00, y: P ? 2.63 : 1.75 };
    const ev4 = { x: P ? 1.50 : 2.45, y: baseY };
    const ev5 = { x: P ? 3.04 : 5.40, y: baseY };

    const eventR = P ? 0.35 : 0.45;

    function eventNode(pos, number) {
        return group(
            circle(pos.x, pos.y, eventR, BLUE, PANEL),
            text(number, pos.x, pos.y,
                P ? 28 : 33, WHITE, eventR * 1.45)
        );
    }

    function eventTime(pos, day, color = GOLD) {
        return group(
            rect(
                pos.x,
                pos.y - eventR - 0.34,
                P ? 1.05 : 1.30,
                P ? 0.43 : 0.40,
                color,
                DARK
            ),
            text(
                `Day ${day}`,
                pos.x,
                pos.y - eventR - 0.34,
                P ? 18 : 22,
                color,
                P ? 0.97 : 1.20
            )
        );
    }

    function endpoints(a, b) {
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        const ux = dx / d;
        const uy = dy / d;
        const gap = eventR + 0.07;

        return {
            x1: a.x + ux * gap,
            y1: a.y + uy * gap,
            x2: b.x - ux * gap,
            y2: b.y - uy * gap
        };
    }

    function realActivity(a, b, name, duration, color, lx, ly, width) {
        const p = endpoints(a, b);

        return group(
            arrow(p.x1, p.y1, p.x2, p.y2, color),
            text(name, lx, ly + 0.14,
                P ? 25 : 29, color, width),
            text(duration, lx, ly - 0.17,
                P ? 19 : 22, WHITE, width)
        );
    }

    function dummyActivity(a, b) {
        const p = endpoints(a, b);
        const dx = p.x2 - p.x1;
        const dy = p.y2 - p.y1;
        const parts = [];
        const n = 9;

        for (let i = 0; i < n - 1; i++) {
            const f1 = i / n;
            const f2 = (i + 0.55) / n;

            parts.push(
                line(
                    p.x1 + dx * f1,
                    p.y1 + dy * f1,
                    p.x1 + dx * f2,
                    p.y1 + dy * f2,
                    MUTED,
                    3
                )
            );
        }

        parts.push(
            arrow(
                p.x1 + dx * 0.90,
                p.y1 + dy * 0.90,
                p.x2,
                p.y2,
                MUTED
            )
        );

        const lx = (a.x + b.x) / 2 + (P ? 0.68 : 0.85);
        const ly = (a.y + b.y) / 2 + 0.15;

        parts.push(
            text("Dummy", lx, ly + 0.15,
                P ? 21 : 25, MUTED, P ? 1.5 : 2.0),
            text("0 days", lx, ly - 0.18,
                P ? 20 : 23, WHITE, P ? 1.5 : 2.0)
        );

        return group(...parts);
    }

    const event1 = eventNode(ev1, 1);
    const event2 = eventNode(ev2, 2);
    const event3 = eventNode(ev3, 3);
    const event4 = eventNode(ev4, 4);
    const event5 = eventNode(ev5, 5);

    const designArrow = realActivity(
        ev1, ev2, "D", "1 day", BLUE,
        (ev1.x + ev2.x) / 2,
        baseY + 0.70,
        P ? 1.35 : 2.10
    );

    const pagesArrow = realActivity(
        ev2, ev3, "P", "2 days", ORANGE,
        (ev2.x + ev3.x) / 2 - (P ? 0.69 : 0.62),
        (ev2.y + ev3.y) / 2 + 0.12,
        P ? 1.35 : 1.85
    );

    const coversArrow = realActivity(
        ev2, ev4, "C", "4 days", GREEN,
        (ev2.x + ev4.x) / 2,
        baseY - 0.57,
        P ? 1.75 : 2.50
    );

    const dummyArrow = dummyActivity(ev3, ev4);

    const bindingArrow = realActivity(
        ev4, ev5, "A", "2 days", PURPLE,
        (ev4.x + ev5.x) / 2,
        baseY + 0.70,
        P ? 1.38 : 2.10
    );

    const eventTime1 = eventTime(ev1, 0, BLUE);
    const eventTime2 = eventTime(ev2, 1, BLUE);
    const eventTime3 = eventTime(ev3, 3, ORANGE);
    const eventTime4 = eventTime(ev4, 5, GOLD);
    const eventTime5 = eventTime(ev5, 7, GOLD);

    const arrivalY = P ? -2.85 : -1.89;
    const arrivalW = P ? 3.32 : 4.65;
    const arrivalX = P ? 1.78 : 2.47;

    function arrivalCard(x, name, equation, color) {
        return group(
            rect(x, arrivalY, arrivalW,
                P ? 1.18 : 0.77, color, PANEL),
            text(
                name,
                x,
                arrivalY + (P ? 0.30 : 0.19),
                P ? 21 : 23,
                color,
                arrivalW - 0.18
            ),
            text(
                equation,
                x,
                arrivalY - (P ? 0.23 : 0.18),
                P ? 30 : 28,
                WHITE,
                arrivalW - 0.22
            )
        );
    }

    const mergeQuestion = note("Two arrivals at event 4", WHITE);

    const coverArrival = arrivalCard(
        -arrivalX, "Through covers", "1 + 4 = 5", GREEN
    );

    const dummyArrival = arrivalCard(
        arrivalX, "Pages + dummy", "3 + 0 = 3", ORANGE
    );

    const mergeMaximum = note("max(5, 3) = 5", GOLD);
    const event4Result = note("Event 4 happens at day 5", GOLD);
    const event5Calculation = note("5 + 2 = 7", GOLD);
    const aoaCompletion = note("ORDER READY  •  DAY 7", GOLD);

    // 50 — Introduce the equivalent activity-on-arrow method.
    await until(S(50));
    await play(
        ...outgoing(...visible),
        ...incoming(aoaHeading)
    );

    // 51 — Design connects events one and two.
    await until(S(51));
    await reveal(event1, event2, designArrow);

    // 52 — Pages connect events two and three.
    await until(S(52));
    await reveal(event3, pagesArrow);

    // 53 — Covers connect events two and four.
    await until(S(53));
    await reveal(event4, coversArrow);

    // 54 — The zero-day dummy preserves the page dependency.
    await until(S(54));
    await reveal(dummyArrow);

    // 55 — Binding connects events four and five.
    await until(S(55));
    await reveal(event5, bindingArrow);

    // 56 — Prepare to compare the arrivals at event four.
    await until(S(56));
    await play(
        ...incoming(eventTime1, eventTime2, eventTime3, mergeQuestion),
        new M.Indicate(event4, { color: GOLD, duration: 0.7 })
    );

    // 57 — Covers arrive at day five.
    await until(S(57));
    await play(
        ...incoming(coverArrival),
        new M.Indicate(coversArrow, { color: GOLD, duration: 0.7 })
    );

    // 58 — Pages and the dummy give an arrival at day three.
    await until(S(58));
    await play(
        ...incoming(dummyArrival),
        new M.Indicate(dummyArrow, { color: GOLD, duration: 0.7 })
    );

    // 59 — The larger arrival time is five.
    await until(S(59));
    await play(
        ...outgoing(mergeQuestion),
        ...incoming(mergeMaximum),
        new M.Indicate(coverArrival, { color: GOLD, duration: 0.7 })
    );

    // 60 — Record the earliest time of event four.
    await until(S(60));
    await play(
        ...outgoing(mergeMaximum),
        ...incoming(eventTime4, event4Result)
    );

    // 61 — Add the two-day binding duration.
    await until(S(61));
    await play(
        ...outgoing(event4Result, coverArrival, dummyArrival),
        ...incoming(event5Calculation),
        new M.Indicate(bindingArrow, { color: GOLD, duration: 0.7 })
    );

    // 62 — The same seven-day finish is obtained.
    await until(S(62));
    await play(
        ...outgoing(event5Calculation),
        ...incoming(eventTime5, aoaCompletion)
    );

    // ------------------------------------------------------------
    // FINAL COMPARISON AND WAITING RULE
    // ------------------------------------------------------------

    const finalHeading = heading("Two methods • One result");

    const miniW = P ? 6.95 : 6.30;
    const miniH = P ? 3.02 : 3.42;

    const miniNodeX = P ? 0 : -3.30;
    const miniNodeY = P ? 2.65 : 0.25;

    const miniArrowX = P ? 0 : 3.30;
    const miniArrowY = P ? -0.70 : 0.25;

    function miniAON(x, y) {
        const parts = [
            rect(x, y, miniW, miniH, GRID, PANEL),
            text("Activity on node",
                x, y + miniH / 2 - 0.32,
                P ? 24 : 26, WHITE, miniW - 0.25)
        ];

        const cx = miniW * 0.34;
        const cy = P ? 0.47 : 0.57;
        const yy = y - 0.12;

        const positions = [
            { x: x - cx, y: yy },
            { x, y: yy + cy },
            { x, y: yy - cy },
            { x: x + cx, y: yy }
        ];

        const rW = P ? 0.86 : 0.84;
        const rH = P ? 0.51 : 0.60;

        const colors = [BLUE, ORANGE, GREEN, PURPLE];
        const labels = ["D", "P", "C", "A"];

        function miniConnection(i, j, color) {
            const a = positions[i];
            const b = positions[j];

            return arrow(
                a.x + rW / 2 + 0.05,
                a.y,
                b.x - rW / 2 - 0.05,
                b.y,
                color
            );
        }

        parts.push(
            miniConnection(0, 1, ORANGE),
            miniConnection(0, 2, GREEN),
            miniConnection(1, 3, ORANGE),
            miniConnection(2, 3, GREEN)
        );

        positions.forEach((p, i) => {
            parts.push(
                rect(p.x, p.y, rW, rH, colors[i], DARK),
                text(labels[i], p.x, p.y, 23, colors[i], rW - 0.1)
            );
        });

        parts.push(
            text("Finish: Day 7",
                x, y - miniH / 2 + 0.28,
                25, GOLD, miniW - 0.3)
        );

        return group(...parts);
    }

    function miniAOA(x, y) {
        const parts = [
            rect(x, y, miniW, miniH, GRID, PANEL),
            text("Activity on arrow",
                x, y + miniH / 2 - 0.32,
                P ? 24 : 26, WHITE, miniW - 0.25)
        ];

        const yy = y - 0.23;
        const spacing = miniW * 0.205;
        const r = 0.20;

        const positions = [
            { x: x - spacing * 2, y: yy },
            { x: x - spacing, y: yy },
            { x, y: yy + (P ? 0.82 : 0.98) },
            { x: x + spacing, y: yy },
            { x: x + spacing * 2, y: yy }
        ];

        function miniEdge(i, j, label, color, lx, ly, dashed = false) {
            const a = positions[i];
            const b = positions[j];

            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const length = Math.hypot(dx, dy);
            const ux = dx / length;
            const uy = dy / length;

            const ax = a.x + ux * (r + 0.035);
            const ay = a.y + uy * (r + 0.035);
            const bx = b.x - ux * (r + 0.035);
            const by = b.y - uy * (r + 0.035);

            if (dashed) {
                for (let k = 0; k < 5; k++) {
                    const f1 = k / 6;
                    const f2 = (k + 0.55) / 6;

                    parts.push(
                        line(
                            ax + (bx - ax) * f1,
                            ay + (by - ay) * f1,
                            ax + (bx - ax) * f2,
                            ay + (by - ay) * f2,
                            color,
                            2
                        )
                    );
                }

                parts.push(
                    arrow(
                        ax + (bx - ax) * 0.86,
                        ay + (by - ay) * 0.86,
                        bx, by, color
                    )
                );
            } else {
                parts.push(arrow(ax, ay, bx, by, color));
            }

            parts.push(text(label, lx, ly, 19, color, 0.9));
        }

        miniEdge(
            0, 1, "D", BLUE,
            x - spacing * 1.5, yy + 0.31
        );

        miniEdge(
            1, 2, "P", ORANGE,
            x - spacing * 0.55 - 0.12, yy + 0.67
        );

        miniEdge(
            1, 3, "C", GREEN,
            x, yy - 0.31
        );

        miniEdge(
            2, 3, "0d", MUTED,
            x + spacing * 0.57 + 0.12, yy + 0.67, true
        );

        miniEdge(
            3, 4, "A", PURPLE,
            x + spacing * 1.5, yy + 0.31
        );

        positions.forEach((p, i) => {
            parts.push(
                circle(p.x, p.y, r, BLUE, DARK),
                text(i + 1, p.x, p.y, 19, WHITE, r * 1.6)
            );
        });

        parts.push(
            text("Finish: Day 7",
                x, y - miniH / 2 + 0.28,
                25, GOLD, miniW - 0.3)
        );

        return group(...parts);
    }

    const finalAON = miniAON(miniNodeX, miniNodeY);
    const finalAOA = miniAOA(miniArrowX, miniArrowY);

    const finalSame = note("Same project • Same finish time", GOLD);

    const comparisonText = note(
        "Different activities and durations • Same waiting rule",
        WHITE
    );

    const ruleHeading = heading("The waiting rule");

    const rulePanelW = P ? 6.95 : 10.8;
    const rulePanelY = P ? 1.65 : 0.72;

    const rulePanel = group(
        rect(0, rulePanelY, rulePanelW,
            P ? 3.05 : 2.18, GOLD, PANEL),
        text("WAIT FOR BOTH",
            0, rulePanelY + (P ? 1.02 : 0.68),
            P ? 35 : 34, GOLD, rulePanelW - 0.4),
        text("Pages: Day 3",
            P ? -1.58 : -2.62,
            rulePanelY + 0.16,
            P ? 27 : 30, ORANGE, P ? 2.8 : 4.4),
        text("Covers: Day 5",
            P ? 1.58 : 2.62,
            rulePanelY + 0.16,
            P ? 27 : 30, GREEN, P ? 2.8 : 4.4),
        text("Choose the latest finish",
            0, rulePanelY - (P ? 0.94 : 0.66),
            P ? 30 : 33, WHITE, rulePanelW - 0.4)
    );

    const finalRule = note("Every required activity must be complete", GOLD);

    const finishedBookY = P ? -2.38 : -1.60;
    const finishedBookX = P ? -1.61 : -2.75;
    const finalMarkerX = P ? 1.57 : 2.75;

    const finishedBooks = group(
        books(finishedBookX, finishedBookY + 0.18, P ? 1.85 : 1.55),
        text("Books ready",
            finishedBookX,
            finishedBookY - (P ? 1.05 : 0.86),
            P ? 25 : 27, WHITE, P ? 2.9 : 4.2)
    );

    const finishedMarker = group(
        rect(
            finalMarkerX,
            finishedBookY + 0.15,
            P ? 2.65 : 3.50,
            P ? 1.78 : 1.42,
            GOLD,
            PANEL,
            1,
            3
        ),
        text("DAY", finalMarkerX,
            finishedBookY + (P ? 0.58 : 0.49),
            P ? 27 : 28, GOLD, 2.3),
        text("7", finalMarkerX,
            finishedBookY - 0.09,
            P ? 65 : 59, GOLD, 2.2)
    );

    // 63 — Both representations produce the same completion time.
    await until(S(63));
    await play(
        ...outgoing(...visible),
        ...incoming(finalHeading, finalAON, finalAOA, finalSame)
    );

    // 64 — Recall that the laboratory used different activities.
    await until(S(64));
    await replace(finalSame, comparisonText);

    // 65 — The precedence rule is independent of the setting.
    await until(S(65));
    await play(
        ...outgoing(...visible),
        ...incoming(ruleHeading, rulePanel)
    );

    // 66 — State the central waiting rule and show the finished order.
    await until(S(66));
    await play(
        ...incoming(finishedBooks, finishedMarker),
        new M.Indicate(rulePanel, {
            color: GOLD,
            scaleFactor: 1.025,
            duration: 0.7
        })
    );

    // 67 — Restate the rule in plain language.
    await until(S(67));
    await reveal(finalRule);

    // Keep the final illustration visible during the closing sentence.
    await until(Math.max(S(67), E(67) - 0.45));

    await clear();
}
