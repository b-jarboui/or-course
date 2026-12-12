// STEP 02
export default async function (L) {
    const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

    // V32 · Step 02: Draw the Job Network.
    // Same look as the approved laboratory scenes: dark cards, coloured stripes, diamond layout.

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

    function rect(w, h, x, y, stroke, fill = PANEL, opacity = 0.9) {
        const m = new M.Rectangle({ width: w, height: h, color: stroke, strokeWidth: 2 });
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

    function heading(str, color = WHITE, size = null) {
        return text(str, size || (P ? 30 : 34), color, 0, topY);
    }

    function footer(str, color = GOLD, size = null) {
        return text(str, size || (P ? 27 : 32), color, 0, bottomY);
    }

    // All changes of one beat go into a single awaited play().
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

    let title = null;
    let note = null;

    async function setNote(str, color = GOLD, highlight = [], size = null, add = [], remove = []) {
        const next = footer(str, color, size);
        await change([next, ...add], [...(note ? [note] : []), ...remove], highlight);
        note = next;
    }

    async function setTitle(str, color = WHITE, highlight = [], add = [], remove = []) {
        const next = heading(str, color);
        await change([next, ...add], [...(title ? [title] : []), ...remove], highlight);
        title = next;
    }

    // ------------------------------------------------------------
    // ACTIVITY CARDS IN A DIAMOND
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

    function boundary(card, target, extra = 0.06) {
        const dx = target.x - card.x;
        const dy = target.y - card.y;
        const tx = Math.abs(dx) > 0.00001 ? (card.w / 2 + extra) / Math.abs(dx) : Infinity;
        const ty = Math.abs(dy) > 0.00001 ? (card.h / 2 + extra) / Math.abs(dy) : Infinity;
        const t = Math.min(tx, ty);
        return [card.x + dx * t, card.y + dy * t];
    }

    function dependency(a, b, color = MUTED) {
        return arrow(boundary(a, b), boundary(b, a), color, 3);
    }

    // A dashed "wrong" arrow (line pieces + arrow tip), drawn from coordinates.
    function dashedDependency(a, b, color) {
        const start = boundary(a, b);
        const end = boundary(b, a);
        const dx = end[0] - start[0];
        const dy = end[1] - start[1];
        const pieces = [];
        const count = 8;
        for (let i = 0; i < count - 1; i++) {
            const t0 = i / count;
            const t1 = (i + 0.55) / count;
            pieces.push(line(
                [start[0] + dx * t0, start[1] + dy * t0],
                [start[0] + dx * t1, start[1] + dy * t1],
                color,
                3
            ));
        }
        pieces.push(arrow(
            [start[0] + dx * (count - 1) / count, start[1] + dy * (count - 1) / count],
            end,
            color,
            3
        ));
        return group(...pieces);
    }

    function redCross(x, y, s = 0.32) {
        return group(
            line([x - s, y - s], [x + s, y + s], RED, 6),
            line([x - s, y + s], [x + s, y - s], RED, 6)
        );
    }

    const positions = P
        ? [[0, 3.25], [-2.03, 0], [2.03, 0], [0, -3.25]]
        : [[-4.65, 0], [0, 1.45], [0, -1.45], [4.65, 0]];

    const cw = P ? 2.75 : 2.65;
    const ch = P ? 2.05 : 1.85;

    const cards = jobs.map((job, i) => jobCard(job, positions[i][0], positions[i][1], cw, ch));
    const [cL, cW, cB, cI] = cards;
    const cardObjs = cards.map(c => c.object);

    const eLW = dependency(cL, cW, BLUE);
    const eLB = dependency(cL, cB, BLUE);
    const eWI = dependency(cW, cI, ORANGE);
    const eBI = dependency(cB, cI, GREEN);
    const edges = [eLW, eLB, eWI, eBI];

    const wrongWB = dashedDependency(cW, cB, RED);
    const crossWB = redCross(0, 0, P ? 0.3 : 0.3);
    const wrongLI = dashedDependency(cL, cI, GOLD);
    const crossLI = redCross(0, 0, P ? 0.3 : 0.3);

    // ------------------------------------------------------------
    // A SIMPLE LIST (what does NOT show the order)
    // ------------------------------------------------------------

    const listW = P ? 6.6 : 7.4;
    const listH = P ? 6.2 : 4.4;
    const listPanel = rect(listW, listH, 0, 0, BORDER, PANEL, 0.95);
    const listHead = text("Job list", P ? 30 : 30, MUTED, 0, listH / 2 - 0.5);
    const rowStep = P ? 1.15 : 0.8;
    const rowTop = P ? 1.4 : 0.85;
    const listRows = jobs.map((job, i) =>
        text(
            `${job.id}    ${job.name}    ${job.duration} ${job.duration === 1 ? "day" : "days"}`,
            P ? 32 : 34,
            job.color,
            0,
            rowTop - rowStep * i
        )
    );
    const listGroup = group(listPanel, listHead, ...listRows);

    // 0: Now we need a picture that shows who must wait for whom.
    await until(S(0));
    title = heading("Who must wait for whom?");
    await change([title, listGroup]);

    // 1: A simple list of jobs does not show this clearly.
    await until(S(1));
    await setNote("A list does not show the order", RED, [listGroup], P ? 26 : 32);

    // 2: Look at our four laboratory job cards.
    await until(S(2));
    await setTitle("Our four laboratory job cards", WHITE, [], cardObjs, [listGroup]);

    // 3: Each card represents one piece of work.
    await until(S(3));
    await setNote("One card = one piece of work", WHITE, cardObjs, P ? 27 : 32);

    // 4: In project scheduling, we call a piece of work an activity.
    await until(S(4));
    await setNote("A piece of work = an ACTIVITY", CYAN, [], P ? 27 : 34);

    // 5: So layout is an activity, and wiring is another activity.
    await until(S(5));
    await pulse(cL.object, cW.object);

    // 6: Each activity has a time that it needs to finish.
    await until(S(6));
    await setNote("Each activity needs time", WHITE, cardObjs, P ? 28 : 32);

    // 7: We will keep these four activities on the screen.
    await until(S(7));
    await setTitle("Four activities", WHITE);

    // ------------------------------------------------------------
    // ARROWS FROM L
    // ------------------------------------------------------------

    // 8: First, look at the blue layout card.
    await until(S(8));
    await setTitle("Draw the waiting rules", WHITE, [cL.object]);

    // 9: The wiring team cannot start until the layout finishes.
    await until(S(9));
    await setNote("W waits for L", ORANGE, [cW.object], P ? 30 : 34);

    // 10: So we draw an arrow from L to W.
    await until(S(10));
    await change([eLW]);

    // 11: The arrow points towards the activity that must wait.
    await until(S(11));
    await setNote("The arrow points to the one that waits", GOLD, [eLW, cW.object], P ? 23 : 31);

    // 12: In the same way, the bench team needs the finished layout.
    await until(S(12));
    await setNote("B waits for L", GREEN, [cB.object], P ? 30 : 34);

    // 13: So we draw another arrow from L to B.
    await until(S(13));
    await change([eLB]);

    // 14: Notice that both arrows leave the same card.
    await until(S(14));
    await setNote("Two arrows leave L", BLUE, [eLW, eLB, cL.object], P ? 29 : 34);

    // 15: They tell us that finishing L releases both teams.
    await until(S(15));
    await setNote("L finishes → W and B can start", GOLD, [cW.object, cB.object], P ? 26 : 32);

    // ------------------------------------------------------------
    // ARROWS INTO I
    // ------------------------------------------------------------

    // 16: Now look at the purple inspection card.
    await until(S(16));
    await pulse(cI.object);

    // 17: Can the inspector begin when only the wiring is ready?
    await until(S(17));
    await setNote("Only W ready: can I start?", WHITE, [cW.object], P ? 27 : 32);

    // 18: No, because the benches must also be ready.
    await until(S(18));
    await setNote("No: B must be ready too", RED, [cB.object], P ? 28 : 33);

    // 19: So we draw an arrow from W to I.
    await until(S(19));
    await change([eWI]);

    // 20: Then we draw another arrow from B to I.
    await until(S(20));
    await change([eBI]);

    // 21: Look at the two arrows entering the inspection card.
    await until(S(21));
    await setNote("Two arrows enter I", PURPLE, [eWI, eBI], P ? 29 : 34);

    // 22: Both incoming activities must finish before the inspection can start.
    await until(S(22));
    await setNote("I waits for W AND B", GOLD, [cI.object], P ? 30 : 35);

    // 23: Not just one of them.
    await until(S(23));
    await pulse(cW.object, cB.object);

    // 24: A rule saying one activity must finish before another starts
    // is called a precedence relationship.
    await until(S(24));
    await setTitle("Precedence relationship", CYAN, edges);

    // 25: Precedence simply tells us what must come before something else.
    await until(S(25));
    await setNote("Precedence = what must come before", CYAN, [eLW], P ? 24 : 32);

    // ------------------------------------------------------------
    // ARROWS WE MUST NOT DRAW
    // ------------------------------------------------------------

    // 26: Careful, we do not draw an arrow between W and B.
    await until(S(26));
    await setNote("No arrow between W and B", RED, [], P ? 27 : 33, [wrongWB]);

    // 27: Neither team needs to wait for the other team.
    await until(S(27));
    await setNote("W and B work at the same time", WHITE, [cW.object, cB.object], P ? 26 : 32, [crossWB]);

    // 28: Adding such an arrow would introduce a rule that does not exist.
    await until(S(28));
    await setNote("Extra arrow = a false rule", RED, [crossWB], P ? 28 : 33);

    // 29: We also do not need a direct arrow from L to I.
    await until(S(29));
    await setNote("No direct arrow from L to I", RED, [], P ? 27 : 33, [wrongLI], [wrongWB, crossWB]);

    // 30: The existing arrows already make the inspection wait for the layout.
    await until(S(30));
    await setNote("L → W → I already makes I wait", GOLD, [eLW, eWI], P ? 25 : 32, [crossLI]);

    // 31: Our finished picture contains four activities and four arrows.
    await until(S(31));
    await setNote("4 activities, 4 arrows", GREEN, edges, P ? 30 : 35, [], [wrongLI, crossLI]);

    // ------------------------------------------------------------
    // NAME THE PICTURE
    // ------------------------------------------------------------

    // 32: This picture is called a precedence network.
    await until(S(32));
    await setTitle("Precedence network", CYAN);

    // 33: In this drawing, each activity sits inside a box called a node.
    await until(S(33));
    await setNote("Each box = a node", WHITE, cardObjs, P ? 30 : 35);

    // 34: We call this method activity on node.
    await until(S(34));
    await setTitle("Activity on Node", CYAN, cardObjs);

    // 35: Remember, the nodes represent work, and the arrows represent rules about order.
    await until(S(35));
    await setNote("Nodes = work     Arrows = order rules", WHITE, edges, P ? 24 : 32);

    // 36: Draw the arrows that the project really needs.
    await until(S(36));
    await setNote("Draw only the arrows we need", GOLD, edges, P ? 26 : 33);

    // 37: Do not invent extra waiting between activities.
    await until(S(37));
    await setNote("Do not invent extra waiting", RED, [cW.object, cB.object], P ? 27 : 33);

    // 38: Now our network shows the correct order.
    await until(S(38));
    await setNote("The correct order", GREEN, [...edges, ...cardObjs], P ? 31 : 36);

    // 39: Next, we will discover when each activity can start and finish.
    await until(S(39));
    await setNote("Next: when does each activity start and finish?", CYAN, [], P ? 21 : 29);

    // Fade out everything at the end of the step.
    await until(Math.max(S(39) + 1.2, E(39) - 0.65));
    await change([], Array.from(live));
}
