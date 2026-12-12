// STEP 01
export default async function (L) {
    const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

    // V32 · Step 01: Understand the Laboratory Project.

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
        const m = new M.Text({ text: String(str), fontSize: size, color });
        m.moveTo([x, y, 0]);
        return m;
    }

    function rect(w, h, x, y, stroke, fill = PANEL, opacity = 0.9, sw = 2) {
        const m = new M.Rectangle({ width: w, height: h, color: stroke, strokeWidth: sw });
        m.setFill(fill, opacity);
        m.moveTo([x, y, 0]);
        return m;
    }

    function circle(r, x, y, color, fill = PANEL, opacity = 1) {
        const m = new M.Circle({ radius: r, color, strokeWidth: 2.5 });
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
        return text(str, size || (P ? 27 : 32), color, 0, bottomY);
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

    async function setNote(str, color = GOLD, highlight = [], size = null, extraAdd = []) {
        const next = footer(str, color, size);
        await change([next, ...extraAdd], note ? [note] : [], highlight);
        note = next;
    }

    // ------------------------------------------------------------
    // THE EMPTY LABORATORY (picture of the case)
    // ------------------------------------------------------------

    const sx = P ? 0.8 : 1;
    const sy = P ? 1.55 : 1;
    const pt = (x, y) => [x * sx, y * sy];

    function labPicture() {
        const room = rect(9 * sx, 4.4 * sy, 0, 0, BORDER, "#0D1727", 0.98);
        const wall = rect(5.4 * sx, 2.3 * sy, 0, 0.45 * sy, BORDER, "#16243A", 1);

        const corners = [
            line(pt(-4.5, 2.2), pt(-2.7, 1.6), BORDER, 2),
            line(pt(4.5, 2.2), pt(2.7, 1.6), BORDER, 2),
            line(pt(-4.5, -2.2), pt(-2.7, -0.7), BORDER, 2),
            line(pt(4.5, -2.2), pt(2.7, -0.7), BORDER, 2)
        ];

        const floor = [
            line(pt(-3.3, -1.2), pt(3.3, -1.2), "#26364A", 1.5),
            line(pt(-3.96, -1.75), pt(3.96, -1.75), "#26364A", 1.5),
            line(pt(-1.35, -0.7), pt(-2.25, -2.2), "#26364A", 1.5),
            line(pt(0, -0.7), pt(0, -2.2), "#26364A", 1.5),
            line(pt(1.35, -0.7), pt(2.25, -2.2), "#26364A", 1.5)
        ];

        const windowPane = rect(1.6 * sx, 0.9 * sy, -1.3 * sx, 0.75 * sy, "#7DD3FC", "#7DD3FC", 0.18);
        const windowBars = [
            line(pt(-1.3, 1.2), pt(-1.3, 0.3), "#7DD3FC", 1.5),
            line(pt(-2.1, 0.75), pt(-0.5, 0.75), "#7DD3FC", 1.5)
        ];

        const door = rect(0.9 * sx, 1.6 * sy, 1.6 * sx, 0.1 * sy, MUTED, "#1E293B", 1);
        const knob = circle(0.06, ...pt(1.92, 0.05), GOLD, GOLD, 1);

        const lamps = [];
        for (const x of [-1.5, 1.5]) {
            lamps.push(line(pt(x, 2.2), pt(x, 1.94), MUTED, 1.5));
            lamps.push(circle(0.09, ...pt(x, 1.85), GOLD, GOLD, 0.85));
        }

        const signBox = rect(0.75 * sx, 0.32 * sy, ...pt(1.6, 1.22), CYAN, PANEL, 1);
        const signText = text("LAB", 18, CYAN, ...pt(1.6, 1.22));
        const sign = group(signBox, signText, door, knob);

        const room3d = group(room, wall, ...corners, ...floor, windowPane, ...windowBars, ...lamps);

        return { room: room3d, sign };
    }

    const lab = labPicture();

    const tagW = P ? 0.72 : 0.85;
    const tagH = P ? 0.9 : 0.62;
    const tags = jobs.map((job, i) => {
        const [x, y] = pt(-2.25 + 1.5 * i, -1.45);
        return group(
            rect(tagW, tagH, x, y, job.color, PANEL, 1),
            text("?", 34, job.color, x, y)
        );
    });

    // 0: Look at this empty laboratory.
    await until(S(0));
    title = heading("An empty laboratory");
    await change([title, lab.room, lab.sign]);

    // 1: Today we will help a team prepare this laboratory for its first day of work.
    await until(S(1));
    await setNote("Goal: ready for its first day", GREEN, [lab.sign], P ? 27 : 32);

    // 2: The team has four jobs to complete.
    await until(S(2));
    await setNote("4 jobs to complete", WHITE, [], P ? 30 : 34, tags);

    // 3: But these jobs cannot happen in any order.
    await until(S(3));
    await setNote("Not in any order", RED, tags, P ? 30 : 34);

    // 4: Some jobs must finish before other jobs can begin.
    await until(S(4));
    await setNote("Some jobs must wait for others", GOLD, [tags[0], tags[3]], P ? 26 : 32);

    // ------------------------------------------------------------
    // OUR PLAN
    // ------------------------------------------------------------

    const planTexts = [
        ["Understand", "the work", CYAN],
        ["Draw the", "correct order", GOLD],
        ["Find the", "opening day", GREEN]
    ];

    const planBoxes = planTexts.map((t, i) => {
        if (P) {
            const y = 3.2 - 3.2 * i;
            return group(
                rect(6.2, 2.3, 0, y, t[2], PANEL, 0.98),
                circle(0.45, -2.3, y, t[2], PANEL, 1),
                text(i + 1, 32, t[2], -2.3, y),
                text(t[0], 30, WHITE, 0.55, y + 0.27),
                text(t[1], 30, WHITE, 0.55, y - 0.27)
            );
        }
        const x = -4.4 + 4.4 * i;
        return group(
            rect(3.7, 2.7, x, 0, t[2], PANEL, 0.98),
            circle(0.42, x, 0.6, t[2], PANEL, 1),
            text(i + 1, 32, t[2], x, 0.6),
            text(t[0], 30, WHITE, x, -0.3),
            text(t[1], 30, WHITE, x, -0.75)
        );
    });

    const planArrows = P
        ? [arrow([0, 2.0], [0, 1.2], MUTED, 3), arrow([0, -1.2], [0, -2.0], MUTED, 3)]
        : [arrow([-2.5, 0], [-1.9, 0], MUTED, 3), arrow([1.9, 0], [2.5, 0], MUTED, 3)];

    // 5: First, let us understand the work.
    await until(S(5));
    title = heading("Our plan");
    note = null;
    await replaceAll([title, planBoxes[0]]);

    // 6: Then we will draw a picture that shows the correct order.
    await until(S(6));
    await change([planArrows[0], planBoxes[1]]);

    // 7: Finally, we will use that picture to find when the laboratory can open.
    await until(S(7));
    await change([planArrows[1], planBoxes[2]]);

    // ------------------------------------------------------------
    // FOUR ILLUSTRATED JOB CARDS
    // ------------------------------------------------------------

    function layoutArt(x, y, c) {
        const parts = [rect(1.7, 1.15, x, y, c, PANEL, 1)];
        for (const [dx, dy] of [[-0.5, 0.22], [0.45, 0.25], [-0.05, -0.28]]) {
            parts.push(rect(0.38, 0.3, x + dx, y + dy, c, c, 0.2));
            parts.push(line([x + dx - 0.11, y + dy - 0.09], [x + dx + 0.11, y + dy + 0.09], WHITE, 1.5));
            parts.push(line([x + dx - 0.11, y + dy + 0.09], [x + dx + 0.11, y + dy - 0.09], WHITE, 1.5));
        }
        return group(...parts);
    }

    function wiringArt(x, y, c) {
        return group(
            rect(0.32, 0.42, x - 0.7, y - 0.25, c, PANEL, 1),
            line([x - 0.54, y - 0.25], [x - 0.2, y + 0.25], c, 3),
            line([x - 0.2, y + 0.25], [x + 0.15, y - 0.2], c, 3),
            line([x + 0.15, y - 0.2], [x + 0.5, y + 0.22], c, 3),
            circle(0.2, x + 0.62, y + 0.42, GOLD, GOLD, 0.6),
            rect(0.16, 0.1, x + 0.62, y + 0.17, MUTED, MUTED, 1)
        );
    }

    function benchesArt(x, y, c) {
        return group(
            rect(1.5, 0.16, x, y + 0.05, c, c, 0.8),
            rect(0.1, 0.5, x - 0.6, y - 0.28, c, c, 0.8),
            rect(0.1, 0.5, x + 0.6, y - 0.28, c, c, 0.8),
            circle(0.15, x - 0.3, y + 0.3, CYAN, CYAN, 0.35),
            rect(0.08, 0.18, x - 0.3, y + 0.52, CYAN, PANEL, 1),
            rect(0.22, 0.3, x + 0.35, y + 0.28, CYAN, CYAN, 0.25)
        );
    }

    function inspectionArt(x, y, c) {
        const parts = [
            rect(0.95, 1.2, x, y, c, PANEL, 1),
            rect(0.4, 0.14, x, y + 0.6, c, c, 0.9)
        ];
        for (const dy of [0.28, 0, -0.28]) {
            parts.push(line([x - 0.34, y + dy], [x - 0.27, y + dy - 0.08], GREEN, 2.5));
            parts.push(line([x - 0.27, y + dy - 0.08], [x - 0.14, y + dy + 0.1], GREEN, 2.5));
            parts.push(line([x - 0.02, y + dy], [x + 0.33, y + dy], MUTED, 2));
        }
        return group(...parts);
    }

    const arts = [layoutArt, wiringArt, benchesArt, inspectionArt];
    const descs = [
        ["Mark where the", "equipment goes"],
        ["Install the", "electric wiring"],
        ["Install the", "lab benches"],
        ["Check the", "finished lab"]
    ];

    const bigPos = P
        ? [[-1.9, 2.35], [1.9, 2.35], [-1.9, -2.35], [1.9, -2.35]]
        : [[-5.1, 0], [-1.7, 0], [1.7, 0], [5.1, 0]];
    const bigW = P ? 3.6 : 3.1;
    const bigH = P ? 4.3 : 4.2;

    function bigCard(job, i) {
        const [x, y] = bigPos[i];
        const plate = group(
            rect(bigW, bigH, x, y, job.color, PANEL, 0.98),
            rect(bigW - 0.14, 0.07, x, y + bigH / 2 - 0.12, job.color, job.color, 1)
        );
        const head = group(
            text(job.id, 46, job.color, x, y + 1.5),
            text(job.name, 25, WHITE, x, y + 0.98)
        );
        const art = arts[i](x, y + 0.05, job.color);
        const desc = group(
            text(descs[i][0], 18, MUTED, x, y - 0.85),
            text(descs[i][1], 18, MUTED, x, y - 1.12)
        );
        const dur = text(
            `${job.duration} ${job.duration === 1 ? "day" : "days"}`,
            30,
            job.color,
            x,
            y - 1.62
        );
        return { plate, head, art, desc, dur };
    }

    const big = jobs.map((job, i) => bigCard(job, i));

    // 8: Look at the first job card.
    await until(S(8));
    title = heading("The four jobs");
    await replaceAll([title, big[0].plate]);

    // 9: The team must mark the positions of the equipment inside the laboratory.
    await until(S(9));
    await change([big[0].art, big[0].desc]);

    // 10: We call this job layout, and we give it the letter L.
    await until(S(10));
    await change([big[0].head]);

    // 11: The layout takes two days.
    await until(S(11));
    await change([big[0].dur], [], [big[0].head]);

    // 12: Now look at the second card.
    await until(S(12));
    await change([big[1].plate, big[1].art]);

    // 13: The electricians must install the electrical wiring.
    await until(S(13));
    await change([big[1].desc], [], [big[1].art]);

    // 14: We give this job the letter W.
    await until(S(14));
    await change([big[1].head]);

    // 15: The wiring takes four days.
    await until(S(15));
    await change([big[1].dur], [], [big[1].head]);

    // 16: Another team must install the laboratory benches.
    await until(S(16));
    await change([big[2].plate, big[2].art, big[2].desc]);

    // 17: We give this job the letter B.
    await until(S(17));
    await change([big[2].head]);

    // 18: Installing the benches takes three days.
    await until(S(18));
    await change([big[2].dur], [], [big[2].head]);

    // 19: Finally, someone must inspect the completed laboratory.
    await until(S(19));
    await change([big[3].plate, big[3].art, big[3].desc]);

    // 20: We give the inspection the letter I.
    await until(S(20));
    await change([big[3].head]);

    // 21: The inspection takes one day.
    await until(S(21));
    await change([big[3].dur], [], [big[3].head]);

    // ------------------------------------------------------------
    // WHO MUST WAIT? THREE LEVELS
    // ------------------------------------------------------------

    function jobCard(job, x, y, w, h) {
        const plate = rect(w, h, x, y, job.color, PANEL, 0.98);
        const stripe = rect(w - 0.14, 0.07, x, y + h / 2 - 0.12, job.color, job.color, 1);
        const letter = text(job.id, P ? 43 : 42, job.color, x, y + h * 0.20);
        const name = text(job.name, P ? 24 : 25, WHITE, x, y - h * 0.04);
        const duration = text(
            `${job.duration} ${job.duration === 1 ? "day" : "days"}`,
            P ? 23 : 24,
            job.color,
            x,
            y - h * 0.29
        );
        return { object: group(plate, stripe, letter, name, duration), x, y, w, h };
    }

    const levelPos = P
        ? [[0, 3.25], [-2.03, 0], [2.03, 0], [0, -3.25]]
        : [[-4.65, 0], [0, 1.45], [0, -1.45], [4.65, 0]];
    const cw = P ? 2.75 : 2.65;
    const ch = P ? 2.05 : 1.85;

    const cards = jobs.map((job, i) => jobCard(job, levelPos[i][0], levelPos[i][1], cw, ch));
    const cardObjs = cards.map(c => c.object);

    const tagSize = P ? 22 : 21;
    const wTag = P
        ? text("waits for L", tagSize, GOLD, -2.03, 1.6)
        : text("waits for L", tagSize, GOLD, -2.33, 1.45);
    const bTag = P
        ? text("waits for L", tagSize, GOLD, 2.03, 1.6)
        : text("waits for L", tagSize, GOLD, -2.33, -1.45);

    const iTag = P
        ? group(
            text("waits for", tagSize, GOLD, -2.75, -3.1),
            text("W and B", tagSize, GOLD, -2.75, -3.42)
        )
        : group(
            text("waits for", tagSize, GOLD, 4.65, 1.62),
            text("W and B", tagSize, GOLD, 4.65, 1.3)
        );

    const lGlow = rect(cw + 0.24, ch + 0.24, cards[0].x, cards[0].y, GOLD, PANEL, 0, 4);

    function crew(x, y, color) {
        const parts = [];
        for (const dx of [-0.2, 0.2]) {
            parts.push(rect(0.26, 0.07, x + dx, y + 0.31, GOLD, GOLD, 1));
            parts.push(circle(0.1, x + dx, y + 0.19, WHITE, WHITE, 0.9));
            parts.push(rect(0.24, 0.3, x + dx, y - 0.1, color, color, 0.8));
        }
        return group(...parts);
    }

    const wCrew = P ? crew(-2.03, -1.55, ORANGE) : crew(2.33, 1.45, ORANGE);
    const bCrew = P ? crew(2.03, -1.55, GREEN) : crew(2.33, -1.45, GREEN);

    // 22: Now comes an important question.
    await until(S(22));
    title = heading("An important question", GOLD);
    note = null;
    await replaceAll([title, ...cardObjs]);

    // 23: Can the electricians start before the layout is ready?
    await until(S(23));
    await setNote("Can W start before L is ready?", WHITE, [cardObjs[1], cardObjs[0]], P ? 26 : 32);

    // 24: No, because they need to know where the equipment will go.
    await until(S(24));
    await setNote("No: W needs the finished layout", GOLD, [cardObjs[0]], P ? 25 : 32, [wTag]);

    // 25: The team installing the benches also needs the finished layout.
    await until(S(25));
    await setNote("B also needs the finished layout", GOLD, [cardObjs[2]], P ? 25 : 32, [bTag]);

    // 26: So both teams must wait until L finishes.
    await until(S(26));
    await setNote("W and B wait until L finishes", BLUE, [wTag, bTag], P ? 25 : 32, [lGlow]);

    // 27: But the wiring team and the bench team can work at the same time.
    await until(S(27));
    await setNote("W and B: at the same time", GREEN, [cardObjs[1], cardObjs[2]], P ? 27 : 32, [wCrew, bCrew]);

    // 28: We assume they have separate workers and enough space to work safely.
    await until(S(28));
    await setNote("Separate workers, enough space", GREEN, [wCrew, bCrew], P ? 26 : 32);

    // 29: What about the inspection?
    await until(S(29));
    await setNote("What about the inspection?", WHITE, [cardObjs[3]], P ? 27 : 32);

    // 30: The inspector must wait until both teams finish.
    await until(S(30));
    await setNote("I waits until W and B finish", PURPLE, [cardObjs[1], cardObjs[2]], P ? 26 : 32, [iTag]);

    // 31: An inspection of an unfinished laboratory would not meet our goal.
    await until(S(31));
    await setNote("Inspect only a finished lab", RED, [cardObjs[3]], P ? 27 : 32);

    // ------------------------------------------------------------
    // RECAP
    // ------------------------------------------------------------

    // 32: So we have four jobs, each with its own time.
    await until(S(32));
    {
        const t = heading("What we know");
        await change([t, footer("4 jobs: 2, 4, 3 and 1 days", WHITE, P ? 27 : 32)].filter(Boolean), [title, note], cardObjs);
        // track the new title and note
        title = t;
        note = Array.from(live).find(m => m !== t && !cardObjs.includes(m) &&
            ![wTag, bTag, iTag, lGlow, wCrew, bCrew].includes(m));
    }

    // 33: We also have rules about the order of these jobs.
    await until(S(33));
    await setNote("Rules about the order of jobs", GOLD, [wTag, bTag, iTag], P ? 26 : 32);

    // 34: Our next step is to turn those rules into a clear picture.
    await until(S(34));
    await setNote("Next: turn the rules into a picture", CYAN, [], P ? 24 : 30);

    await until(Math.max(S(34) + 1.2, E(34) - 0.6));
    await change([], Array.from(live));
}
