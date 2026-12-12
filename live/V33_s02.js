// STEP 02
export default async function (L) {
    const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

    // V33 — Calculate the Earliest Times (forward pass on the laboratory network)

    const WHITE = "#F1F5F9";
    const MUTED = "#94A3B8";
    const BLUE = "#38BDF8";
    const ORANGE = "#FB923C";
    const GOLD = "#FACC15";
    const GREEN = "#4ADE80";
    const GRID = "#334155";
    const PANEL = "#101C30";
    const BG = "#0B1220";

    const visible = new Set();
    const point = (x, y) => [x, y, 0];

    const text = (value, x, y, size = 26, color = WHITE, maxWidth = 12) => {
        const m = new M.Text({
            text: String(value),
            fontSize: size,
            fontFamily: "Arial",
            color
        });
        if (m.getWidth() > maxWidth) {
            m.scale(maxWidth / m.getWidth());
        }
        m.moveTo(point(x, y));
        return m;
    };

    const rect = (x, y, width, height, color, fill = PANEL, opacity = 0.92, strokeWidth = 2) => {
        const m = new M.Rectangle({ width, height, color, strokeWidth });
        m.setFill(fill, opacity);
        m.moveTo(point(x, y));
        return m;
    };

    const line = (x1, y1, x2, y2, color = GRID, strokeWidth = 2) =>
        new M.Line({ start: point(x1, y1), end: point(x2, y2), color, strokeWidth });

    const dot = (x, y, radius, color) => {
        const m = new M.Circle({ radius, color, strokeWidth: 1 });
        m.setFill(color, 1);
        m.moveTo(point(x, y));
        return m;
    };

    const arrow = (a, b, color = MUTED, width = 3) =>
        new M.Arrow({
            start: a,
            end: b,
            color,
            strokeWidth: width,
            tipLength: P ? 0.16 : 0.18,
            tipWidth: 0.13
        });

    async function update({ add = [], remove = [], pulse = [], extra = [] } = {}) {
        const outgoing = [...new Set(remove)].filter(m => visible.has(m));
        const incoming = [...new Set(add)].filter(m => !visible.has(m));
        const leaving = new Set(outgoing);
        const highlighting = [...new Set(pulse)].filter(m => visible.has(m) && !leaving.has(m));

        const animations = [
            ...outgoing.map(m => new M.FadeOut(m)),
            ...incoming.map(m => new M.FadeIn(m)),
            ...highlighting.map(m => new M.Indicate(m)),
            ...extra
        ];
        if (animations.length) {
            await play(...animations);
        }
        outgoing.forEach(m => visible.delete(m));
        incoming.forEach(m => visible.add(m));
    }

    const clear = async () => {
        await update({ remove: [...visible] });
    };

    // ------------------------------------------------------------
    // Shared explanation area (below the network, above captions).
    // ------------------------------------------------------------

    const noteY = P ? -5.05 : -2.67;
    const noteW = P ? 7.05 : 12.8;
    let noteObjects = [];

    function makeNote(title, value, color = GOLD) {
        return [
            rect(0, noteY, noteW, P ? 1.18 : 0.88, GRID, PANEL, 0.96, 1.5),
            text(title, 0, noteY + (P ? 0.32 : 0.23), P ? 20 : 19, MUTED, noteW - 0.5),
            text(value, 0, noteY - (P ? 0.18 : 0.16), P ? 33 : 31, color, noteW - 0.55)
        ];
    }

    async function note(title, value, color = GOLD, focus = [], add = []) {
        const next = makeNote(title, value, color);
        await update({ remove: noteObjects, add: [...next, ...add], pulse: focus });
        noteObjects = next;
    }

    async function highlight(...objects) {
        await update({ pulse: objects });
    }

    // ------------------------------------------------------------
    // Four-job laboratory network: L, W (blue), B (orange), I.
    // ------------------------------------------------------------

    const nodeW = P ? 3.3 : 2.6;
    const nodeH = P ? 2.0 : 1.85;

    const jobs = {
        L: {
            name: "Layout", duration: 2, es: 0, ef: 2, color: WHITE,
            p: P ? [0, 3.8] : [-4.9, 0.33]
        },
        W: {
            name: "Wiring", duration: 4, es: 2, ef: 6, color: BLUE,
            p: P ? [-1.9, 0.75] : [0, 1.55]
        },
        B: {
            name: "Benches", duration: 3, es: 2, ef: 5, color: ORANGE,
            p: P ? [1.9, 0.75] : [0, -0.9]
        },
        I: {
            name: "Inspection", duration: 1, es: 6, ef: 7, color: WHITE,
            p: P ? [0, -2.3] : [4.9, 0.33]
        }
    };

    function makeNode(key) {
        const j = jobs[key];
        const [x, y] = j.p;
        const top = nodeH / 2;

        const box = rect(x, y, nodeW, nodeH, j.color, PANEL, 0.97, 2.5);
        const name = text(`${key}  ${j.name}`, x, y + top - 0.3, 24, j.color, nodeW - 0.22);
        const duration = text(
            `${j.duration} ${j.duration === 1 ? "day" : "days"}`,
            x, y + top - 0.64, 22, WHITE, nodeW - 0.25
        );
        const divider = line(
            x - nodeW / 2 + 0.12, y + top - 0.86,
            x + nodeW / 2 - 0.12, y + top - 0.86,
            GRID, 1.5
        );
        const sepX = line(x, y + top - 0.95, x, y - top + 0.1, GRID, 1.2);

        const cx1 = x - nodeW * 0.25;
        const cx2 = x + nodeW * 0.25;
        const labelY = y + top - 1.08;
        const valueY = y - top + 0.38;

        const esLabel = text("earliest start", cx1, labelY, 15, MUTED, nodeW * 0.44);
        const efLabel = text("earliest finish", cx2, labelY, 15, MUTED, nodeW * 0.44);
        const esSlot = text("?", cx1, valueY, 28, GRID);
        const efSlot = text("?", cx2, valueY, 28, GRID);
        const es = text(j.es, cx1, valueY, 34, BLUE);
        const ef = text(j.ef, cx2, valueY, 34, BLUE);

        return {
            box, name, duration, divider, sepX,
            esLabel, efLabel, esSlot, efSlot, es, ef,
            base: [box, name, duration, divider, sepX, esLabel, efLabel, esSlot, efSlot]
        };
    }

    const N = {};
    for (const key of Object.keys(jobs)) {
        N[key] = makeNode(key);
    }

    function boundary(from, to) {
        const dx = to[0] - from[0];
        const dy = to[1] - from[1];
        const tx = Math.abs(dx) > 0.0001 ? (nodeW / 2 + 0.05) / Math.abs(dx) : Infinity;
        const ty = Math.abs(dy) > 0.0001 ? (nodeH / 2 + 0.05) / Math.abs(dy) : Infinity;
        const t = Math.min(tx, ty);
        return point(from[0] + dx * t, from[1] + dy * t);
    }

    function connection(a, b, color, width = 3) {
        return arrow(boundary(jobs[a].p, jobs[b].p), boundary(jobs[b].p, jobs[a].p), color, width);
    }

    const edges = {
        LW: connection("L", "W", BLUE),
        LB: connection("L", "B", ORANGE),
        WI: connection("W", "I", BLUE),
        BI: connection("B", "I", ORANGE)
    };

    const networkBase = [
        ...Object.values(edges),
        ...Object.values(N).flatMap(n => n.base)
    ];

    async function fill(key, type, title, value, color = BLUE, focus = [], extraAdd = []) {
        const n = N[key];
        const slot = type === "es" ? n.esSlot : n.efSlot;
        const next = makeNote(title, value, color);
        await update({
            remove: [...noteObjects, slot],
            add: [...next, n[type], ...extraAdd],
            pulse: focus
        });
        noteObjects = next;
    }

    // Opening marker beside / below inspection.
    const openX = P ? 0 : jobs.I.p[0];
    const openY = P ? -3.85 : -1.2;
    const openBox = rect(openX, openY, P ? 3.1 : 2.45, P ? 0.62 : 0.58, GREEN, BG, 0.92, 2.5);
    const openText = text("OPEN: DAY 7", openX, openY, 26, GREEN, P ? 2.8 : 2.2);

    // ------------------------------------------------------------
    // 0–1. Introduce the task.
    // ------------------------------------------------------------

    await until(S(0));
    await note("FORWARD PASS", "Calculate the earliest dates", BLUE, [], networkBase);

    await until(S(1));
    await note(
        "When can every team begin?",
        "Earliest start of each job",
        BLUE,
        [N.L.esLabel, N.W.esLabel, N.B.esLabel, N.I.esLabel]
    );

    // ------------------------------------------------------------
    // 2–7. Layout.
    // ------------------------------------------------------------

    await until(S(2));
    await highlight(N.L.box, N.L.name);

    await until(S(3));
    await note("The project clock starts at", "Day 0", WHITE, [N.L.esSlot]);

    await until(S(4));
    await fill("L", "es", "Earliest start of layout", "ES = 0", BLUE, [N.L.esLabel]);

    await until(S(5));
    await highlight(N.L.duration);

    await until(S(6));
    await note(
        "Earliest finish = earliest start + duration",
        "0 + 2 = 2",
        BLUE,
        [N.L.es, N.L.duration]
    );

    await until(S(7));
    await fill("L", "ef", "Earliest finish of layout", "Day 2", BLUE, [N.L.efLabel]);

    // ------------------------------------------------------------
    // 8–12. Wiring.
    // ------------------------------------------------------------

    await until(S(8));
    await highlight(N.W.box, N.W.name);

    await until(S(9));
    await note("Wiring waits for layout", "Layout finishes on day 2", BLUE, [edges.LW, N.L.ef]);

    await until(S(10));
    await fill("W", "es", "Earliest start of wiring", "ES = 2", BLUE, [edges.LW]);

    await until(S(11));
    await note(
        "Earliest finish = earliest start + duration",
        "2 + 4 = 6",
        BLUE,
        [N.W.es, N.W.duration]
    );

    await until(S(12));
    await fill("W", "ef", "Earliest finish of wiring", "Day 6", BLUE, [N.W.efLabel]);

    // ------------------------------------------------------------
    // 13. Set the student's task (bench start is shown).
    // ------------------------------------------------------------

    await until(S(13));
    await fill(
        "B", "es",
        "Your turn: bench team",
        "Start = 2   |   Duration = 3 days   |   Finish = ?",
        ORANGE,
        [N.B.box, edges.LB]
    );

    // ------------------------------------------------------------
    // 14. Seven-second pause with countdown ring.
    // ------------------------------------------------------------

    await until(S(14));

    const turnCard = rect(0, noteY, noteW, P ? 1.34 : 1.02, GOLD, BG, 0.98, 2.5);
    const ringX = P ? -2.72 : -5.52;
    const ringY = noteY;
    const ringRadius = P ? 0.39 : 0.34;

    const ringDots = Array.from({ length: 7 }, (_, k) => {
        const angle = Math.PI / 2 - k * Math.PI * 2 / 7;
        return dot(
            ringX + Math.cos(angle) * ringRadius,
            ringY + Math.sin(angle) * ringRadius,
            P ? 0.075 : 0.065,
            GOLD
        );
    });

    const ringCentre = text("?", ringX, ringY, 24, GOLD);
    const taskX = P ? 0.55 : 0.45;

    const turnTitle = text("YOUR TURN", taskX, noteY + (P ? 0.40 : 0.30), 23, GOLD);
    const turnTask = text(
        "Earliest finish of benches",
        taskX, noteY + 0.02,
        P ? 24 : 28, WHITE,
        P ? 5.35 : 9.8
    );
    const turnNumbers = text("2 + 3 = ?", taskX, noteY - (P ? 0.38 : 0.30), 30, WHITE);

    const turnObjects = [turnCard, ...ringDots, ringCentre, turnTitle, turnTask, turnNumbers];

    await update({ remove: noteObjects, add: turnObjects });
    noteObjects = [];

    const pauseStart = S(14);
    const pauseDuration = Math.max(0, E(14) - pauseStart);

    for (let k = 0; k < ringDots.length; k++) {
        await until(pauseStart + pauseDuration * (k + 0.55) / 7);
        await update({ remove: [ringDots[k]] });
    }

    // ------------------------------------------------------------
    // 15–17. Reveal the bench answer.
    // ------------------------------------------------------------

    await until(S(15));
    const checkNote = makeNote(
        "Let us check together",
        "Earliest finish = earliest start + duration",
        ORANGE
    );
    await update({
        remove: turnObjects,
        add: checkNote,
        pulse: [N.B.es, N.B.duration]
    });
    noteObjects = checkNote;

    await until(S(16));
    await note("Benches", "2 + 3 = 5", ORANGE, [N.B.es, N.B.duration]);

    await until(S(17));
    await fill("B", "ef", "Earliest finish of benches", "Day 5", ORANGE, [N.B.efLabel]);

    // ------------------------------------------------------------
    // 18–23. Inspection: the merge.
    // ------------------------------------------------------------

    await until(S(18));
    await note("Two arrows meet at inspection", "Wiring and benches", WHITE, [edges.WI, edges.BI]);

    await until(S(19));
    await note("Which finish time do we use?", "6  or  5 ?", WHITE, [N.W.ef, N.B.ef]);

    await until(S(20));
    await note("Take the larger arrival time", "max(6, 5) = 6", GOLD, [N.W.ef, edges.WI]);

    await until(S(21));
    await fill(
        "I", "es",
        "Inspection starts on day 6",
        "ES = 6   |   Duration = 1 day",
        BLUE,
        [N.I.duration]
    );

    await until(S(22));
    await note(
        "Earliest finish = earliest start + duration",
        "6 + 1 = 7",
        BLUE,
        [N.I.es, N.I.duration]
    );

    await until(S(23));
    await fill(
        "I", "ef",
        "The laboratory can open after",
        "7 days",
        GREEN,
        [N.I.box],
        [openBox, openText]
    );

    // ------------------------------------------------------------
    // 24–27. Name the method and state the rule twice.
    // ------------------------------------------------------------

    await until(S(24));
    await note("This calculation is called", "THE FORWARD PASS", BLUE, [openText]);

    await until(S(25));
    await note(
        "Move from left to right",
        "Start + duration = finish",
        BLUE,
        [N.L.box, N.W.box, N.B.box, N.I.box]
    );

    await until(S(26));
    await note(
        "Where several arrows meet",
        "Choose the largest arrival time",
        GOLD,
        [edges.WI, edges.BI, N.I.es]
    );

    await until(S(27));
    await note(
        "REMEMBER",
        "Add the duration   |   Choose the largest when jobs meet",
        WHITE,
        [N.L.ef, N.W.ef, N.B.ef, N.I.ef]
    );

    // ------------------------------------------------------------
    // 28–29. Recap and lead to the next step.
    // ------------------------------------------------------------

    await until(S(28));
    await note("Earliest possible opening day", "Day 7", GREEN, [openBox, openText]);

    await until(S(29));
    await note(
        "NEXT: THE BACKWARD PASS",
        "How late can each team start?",
        GOLD,
        [N.I.ef]
    );

    await until(E(29));
    await clear();
}
