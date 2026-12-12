// STEP 10
export default async function (L) {
    const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

    // V33 — Compare Both Types of Float
    // New scene: no previously approved scene was supplied.
    // Browser rendering and local engine compatibility remain untested.

    const WHITE = "#F1F5F9";
    const MUTED = "#94A3B8";
    const BLUE = "#38BDF8";
    const ORANGE = "#FB923C";
    const GOLD = "#FACC15";
    const GREEN = "#4ADE80";
    const PINK = "#F472B6";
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

    const rect = (
        x, y, width, height, color,
        fill = PANEL, opacity = 0.92, strokeWidth = 2
    ) => {
        const m = new M.Rectangle({
            width,
            height,
            color,
            strokeWidth
        });

        m.setFill(fill, opacity);
        m.moveTo(point(x, y));
        return m;
    };

    const line = (x1, y1, x2, y2, color = GRID, strokeWidth = 2) =>
        new M.Line({
            start: point(x1, y1),
            end: point(x2, y2),
            color,
            strokeWidth
        });

    const dot = (x, y, radius, color) => {
        const m = new M.Circle({
            radius,
            color,
            strokeWidth: 1
        });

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

    async function update({
        add = [],
        remove = [],
        pulse = [],
        extra = []
    } = {}) {
        const outgoing = [...new Set(remove)].filter(m => visible.has(m));
        const incoming = [...new Set(add)].filter(m => !visible.has(m));
        const leaving = new Set(outgoing);

        const highlighting = [...new Set(pulse)].filter(
            m => visible.has(m) && !leaving.has(m)
        );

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
    // Shared explanation area, outside title and caption bands.
    // ------------------------------------------------------------

    const noteY = P ? -5.05 : -2.67;
    const noteW = P ? 7.05 : 12.8;

    let noteObjects = [];

    function makeNote(title, value, color = GOLD) {
        return [
            rect(
                0, noteY, noteW, P ? 1.18 : 0.88,
                GRID, PANEL, 0.96, 1.5
            ),
            text(
                title, 0, noteY + (P ? 0.32 : 0.23),
                P ? 20 : 19, MUTED, noteW - 0.5
            ),
            text(
                value, 0, noteY - (P ? 0.18 : 0.16),
                P ? 33 : 31, color, noteW - 0.55
            )
        ];
    }

    async function note(title, value, color = GOLD, focus = [], add = []) {
        const next = makeNote(title, value, color);

        await update({
            remove: noteObjects,
            add: [...next, ...add],
            pulse: focus
        });

        noteObjects = next;
    }

    async function highlight(...objects) {
        await update({ pulse: objects });
    }

    // ------------------------------------------------------------
    // Five-job activity-on-node project network.
    // ------------------------------------------------------------

    const nodeW = P ? 2.95 : 2.38;
    const nodeH = P ? 1.75 : 1.82;

    const jobs = {
        H: {
            name: "Prepare hall",
            duration: 1,
            es: 0, ef: 1, ls: 0, lf: 1,
            color: WHITE,
            p: P ? [0, 4.35] : [-5.05, 0.18]
        },

        D: {
            name: "Decorating",
            duration: 2,
            es: 1, ef: 3, ls: 3, lf: 5,
            color: ORANGE,
            p: P ? [-1.85, 1.80] : [-1.75, 1.55]
        },

        S: {
            name: "Signs",
            duration: 1,
            es: 3, ef: 4, ls: 5, lf: 6,
            color: ORANGE,
            p: P ? [-1.85, -0.75] : [1.75, 1.55]
        },

        T: {
            name: "Sound equipment",
            duration: 5,
            es: 1, ef: 6, ls: 1, lf: 6,
            color: BLUE,
            p: P ? [1.85, 0.55] : [0, -1.12]
        },

        C: {
            name: "Final check",
            duration: 1,
            es: 6, ef: 7, ls: 6, lf: 7,
            color: WHITE,
            p: P ? [0, -3.30] : [5.05, 0.18]
        }
    };

    function makeNode(key) {
        const j = jobs[key];
        const [x, y] = j.p;

        const box = rect(
            x, y, nodeW, nodeH,
            j.color, PANEL, 0.97, 2.5
        );

        const name = text(
            `${key}  ${j.name}`,
            x, y + 0.64,
            23, j.color, nodeW - 0.22
        );

        const duration = text(
            `${j.duration} ${j.duration === 1 ? "day" : "days"}`,
            x, y + 0.30,
            22, WHITE, nodeW - 0.25
        );

        const divider = line(
            x - nodeW / 2 + 0.12, y + 0.09,
            x + nodeW / 2 - 0.12, y + 0.09,
            GRID, 1.5
        );

        const es = text(
            `ES ${j.es}`,
            x - nodeW * 0.24, y - 0.17,
            23, BLUE, nodeW * 0.45
        );

        const ef = text(
            `EF ${j.ef}`,
            x + nodeW * 0.24, y - 0.17,
            23, BLUE, nodeW * 0.45
        );

        const lsSlot = text(
            "LS",
            x - nodeW * 0.24, y - 0.61,
            19, MUTED
        );

        const lfSlot = text(
            "LF",
            x + nodeW * 0.24, y - 0.61,
            19, MUTED
        );

        const ls = text(
            `LS ${j.ls}`,
            x - nodeW * 0.24, y - 0.61,
            23, GOLD, nodeW * 0.45
        );

        const lf = text(
            `LF ${j.lf}`,
            x + nodeW * 0.24, y - 0.61,
            23, GOLD, nodeW * 0.45
        );

        return {
            box, name, duration, divider,
            es, ef, ls, lf, lsSlot, lfSlot,
            base: [
                box, name, duration, divider,
                es, ef, lsSlot, lfSlot
            ]
        };
    }

    const N = {};

    for (const key of Object.keys(jobs)) {
        N[key] = makeNode(key);
    }

    function boundary(from, to) {
        const dx = to[0] - from[0];
        const dy = to[1] - from[1];

        const tx = Math.abs(dx) > 0.0001
            ? (nodeW / 2 + 0.045) / Math.abs(dx)
            : Infinity;

        const ty = Math.abs(dy) > 0.0001
            ? (nodeH / 2 + 0.045) / Math.abs(dy)
            : Infinity;

        const t = Math.min(tx, ty);

        return point(
            from[0] + dx * t,
            from[1] + dy * t
        );
    }

    function connection(a, b, color, width = 3) {
        return arrow(
            boundary(jobs[a].p, jobs[b].p),
            boundary(jobs[b].p, jobs[a].p),
            color,
            width
        );
    }

    const edges = {
        HD: connection("H", "D", ORANGE),
        DS: connection("D", "S", ORANGE),
        SC: connection("S", "C", ORANGE),
        HT: connection("H", "T", BLUE),
        TC: connection("T", "C", BLUE)
    };

    const networkBase = [
        ...Object.values(edges),
        ...Object.values(N).flatMap(n => n.base)
    ];

    const completedNetwork = [
        ...Object.values(edges),
        ...Object.values(N).flatMap(n => [
            n.box, n.name, n.duration,
            n.divider, n.es, n.ef, n.ls, n.lf
        ])
    ];

    async function revealTime(key, type, title, value, focus = []) {
        const n = N[key];
        const slot = type === "ls" ? n.lsSlot : n.lfSlot;
        const result = n[type];
        const next = makeNote(title, value, GOLD);

        await update({
            remove: [...noteObjects, slot],
            add: [...next, result],
            pulse: focus
        });

        noteObjects = next;
    }

    // ------------------------------------------------------------
    // 0–22. Backward pass.
    // ------------------------------------------------------------

    await until(S(0));
    await note(
        "BACKWARD PASS",
        "Start at the end and work backwards",
        GOLD, [], networkBase
    );

    await until(S(1));
    await revealTime(
        "C", "lf",
        "School hall opening",
        "Latest finish = 7",
        [N.C.box, N.C.ef]
    );

    await until(S(2));
    await highlight(N.C.duration);

    await until(S(3));
    await revealTime(
        "C", "ls",
        "Latest start = Latest finish − Duration",
        "7 − 1 = 6",
        [N.C.lf, N.C.duration]
    );

    await until(S(4));
    await highlight(N.C.ls);

    await until(S(5));
    await revealTime(
        "S", "lf",
        "Signs must finish before the final check",
        "Latest finish = 6",
        [edges.SC, N.C.ls]
    );

    await until(S(6));
    await highlight(N.S.duration);

    await until(S(7));
    await revealTime(
        "S", "ls",
        "Latest start of signs",
        "6 − 1 = 5",
        [N.S.lf, N.S.duration]
    );

    await until(S(8));
    await highlight(N.S.ls);

    await until(S(9));
    await highlight(edges.DS, N.S.ls);

    await until(S(10));
    await revealTime(
        "D", "lf",
        "Decorating must finish before signs start",
        "Latest finish = 5",
        [edges.DS, N.S.ls]
    );

    await until(S(11));
    await revealTime(
        "D", "ls",
        "Latest start of decorating",
        "5 − 2 = 3",
        [N.D.lf, N.D.duration]
    );

    await until(S(12));
    await highlight(N.D.ls);

    await until(S(13));
    await highlight(N.T.box, N.T.name);

    await until(S(14));
    await revealTime(
        "T", "lf",
        "Sound equipment must be ready for the final check",
        "Latest finish = 6",
        [edges.TC, N.C.ls]
    );

    await until(S(15));
    await revealTime(
        "T", "ls",
        "Latest start of sound equipment",
        "6 − 5 = 1",
        [N.T.lf, N.T.duration]
    );

    await until(S(16));
    await highlight(N.T.ls);

    await until(S(17));
    await note(
        "Two following jobs",
        "Choose the smaller latest start",
        GOLD,
        [N.H.box, edges.HD, edges.HT]
    );

    await until(S(18));
    await highlight(N.D.ls);

    await until(S(19));
    await highlight(N.T.ls);

    await until(S(20));
    await revealTime(
        "H", "lf",
        "Latest finish of hall preparation",
        "min(3, 1) = 1",
        [N.D.ls, N.T.ls]
    );

    await until(S(21));
    await revealTime(
        "H", "ls",
        "Latest start of hall preparation",
        "1 − 1 = 0",
        [N.H.lf, N.H.duration]
    );

    await until(S(22));
    await highlight(N.H.ls, N.H.es);

    // ------------------------------------------------------------
    // 23–32. Total float and introduction to free float.
    // ------------------------------------------------------------

    await until(S(23));
    await note(
        "DECORATING — TOTAL FLOAT",
        "Latest start − Earliest start",
        ORANGE,
        [N.D.box]
    );

    await until(S(24));
    await highlight(N.D.ls, N.D.es);

    await until(S(25));
    await note(
        "Total float of decorating",
        "3 − 1 = 2 days",
        ORANGE,
        [N.D.ls, N.D.es]
    );

    await until(S(26));
    await highlight(noteObjects[2]);

    await until(S(27));
    await note(
        "Total float protects the project finish",
        "Decorating: 2 days  |  Opening: day 7",
        ORANGE,
        [N.D.ls, N.C.ef]
    );

    await until(S(28));
    await note(
        "DECORATING — FREE FLOAT",
        "Next earliest start − Earliest finish",
        BLUE,
        [N.D.box]
    );

    await until(S(29));
    await highlight(edges.DS);

    await until(S(30));
    await highlight(N.D.ef);

    await until(S(31));
    await highlight(N.S.es);

    await until(S(32));
    await note(
        "YOUR TURN",
        "Signs ES = 3   |   Decorating EF = 3",
        WHITE,
        [N.S.es, N.D.ef]
    );

    // ------------------------------------------------------------
    // 33. Seven-second student calculation.
    // Answer remains hidden until the subsequent explanation.
    // ------------------------------------------------------------

    await until(S(33));

    const turnCard = rect(
        0, noteY, noteW,
        P ? 1.34 : 1.02,
        GOLD, BG, 0.98, 2.5
    );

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

    const ringCentre = text(
        "?", ringX, ringY, 24, GOLD
    );

    const taskX = P ? 0.55 : 0.45;

    const turnTitle = text(
        "YOUR TURN",
        taskX, noteY + (P ? 0.40 : 0.30),
        23, GOLD
    );

    const turnTask = text(
        "Signs ES − Decorating EF",
        taskX, noteY + 0.02,
        P ? 24 : 28, WHITE,
        P ? 5.35 : 9.8
    );

    const turnNumbers = text(
        "3 − 3 = ?",
        taskX, noteY - (P ? 0.38 : 0.30),
        30, WHITE
    );

    const turnObjects = [
        turnCard, ...ringDots, ringCentre,
        turnTitle, turnTask, turnNumbers
    ];

    await update({
        remove: noteObjects,
        add: turnObjects
    });

    noteObjects = [];

    const pauseStart = S(33);
    const pauseEnd = E(33);
    const pauseDuration = Math.max(0, pauseEnd - pauseStart);

    for (let k = 0; k < ringDots.length; k++) {
        await until(
            pauseStart + pauseDuration * (k + 0.55) / 7
        );

        await update({
            remove: [ringDots[k]]
        });
    }

    // ------------------------------------------------------------
    // 34–36. Reveal the student's answer.
    // ------------------------------------------------------------

    await until(S(34));

    const checkNote = makeNote(
        "Let us check together",
        "Earliest start of signs − Earliest finish of decorating",
        BLUE
    );

    await update({
        remove: turnObjects,
        add: checkNote,
        pulse: [N.S.es, N.D.ef]
    });

    noteObjects = checkNote;

    await until(S(35));
    await note(
        "Free float of decorating",
        "3 − 3 = 0 days",
        BLUE,
        [N.S.es, N.D.ef]
    );

    await until(S(36));
    await note(
        "DECORATING",
        "Total float = 2   |   Free float = 0",
        WHITE,
        [N.D.box, edges.DS]
    );

    // ------------------------------------------------------------
    // Schedule geometry.
    // ------------------------------------------------------------

    const chartX0 = P ? -1.82 : -3.85;
    const chartX7 = P ? 3.42 : 5.90;
    const dayWidth = (chartX7 - chartX0) / 7;
    const dayX = day => chartX0 + day * dayWidth;

    const labelX = P ? -2.89 : -5.42;

    const rowY = P
        ? { H: 3.45, D: 2.10, S: 0.75, T: -0.60, C: -1.95 }
        : { H: 1.90, D: 1.07, S: 0.24, T: -0.59, C: -1.42 };

    const barH = P ? 0.64 : 0.46;
    const gridTop = P ? 4.05 : 2.30;
    const gridBottom = P ? -2.65 : -1.87;
    const axisY = P ? -2.98 : -2.04;

    const scheduleStatic = [];
    const days = {};

    for (let d = 0; d <= 7; d++) {
        scheduleStatic.push(
            line(
                dayX(d), gridBottom,
                dayX(d), gridTop,
                d === 7 ? GREEN : GRID,
                d === 7 ? 3 : 1.3
            )
        );

        days[d] = text(
            d, dayX(d), axisY,
            21,
            d === 7 ? GREEN : MUTED
        );

        scheduleStatic.push(days[d]);
    }

    const scheduleTitle = text(
        "EARLIEST SCHEDULE",
        P ? -0.65 : -1.8,
        P ? 4.79 : 2.74,
        26, WHITE,
        P ? 4.9 : 6.9
    );

    const opening = text(
        "OPEN: DAY 7",
        P ? 2.30 : 5.0,
        P ? 4.28 : 2.74,
        22, GREEN,
        P ? 2.7 : 2.9
    );

    const scheduleLabels = {};

    for (const key of ["H", "D", "S", "T", "C"]) {
        const j = jobs[key];

        scheduleLabels[key] = text(
            P ? `${key} ${j.name}` : j.name,
            labelX, rowY[key],
            P ? 20 : 23,
            j.color,
            P ? 1.94 : 2.65
        );

        scheduleStatic.push(scheduleLabels[key]);
    }

    scheduleStatic.push(scheduleTitle, opening);

    function makeBar(key, start, finish, opacity = 0.86) {
        return rect(
            (dayX(start) + dayX(finish)) / 2,
            rowY[key],
            (finish - start) * dayWidth - 0.075,
            barH,
            jobs[key].color,
            jobs[key].color,
            opacity,
            2
        );
    }

    function makeBarValue(key, start, finish) {
        const duration = finish - start;

        return text(
            duration,
            (dayX(start) + dayX(finish)) / 2,
            rowY[key],
            P ? 23 : 24,
            BG,
            duration * dayWidth - 0.14
        );
    }

    const schedule = {};

    for (const key of Object.keys(jobs)) {
        const j = jobs[key];

        schedule[key] = {
            start: j.es,
            finish: j.ef,
            bar: makeBar(key, j.es, j.ef),
            value: makeBarValue(key, j.es, j.ef)
        };
    }

    const scheduleBars = Object.values(schedule).flatMap(
        b => [b.bar, b.value]
    );

    function ghostBar(key, start, finish) {
        return rect(
            (dayX(start) + dayX(finish)) / 2,
            rowY[key],
            (finish - start) * dayWidth - 0.075,
            barH,
            MUTED, BG, 0.05, 1.4
        );
    }

    let ghosts = [];

    async function moveBar(key, start, finish, showOriginal = true) {
        const b = schedule[key];

        const oldGhost = showOriginal
            ? ghostBar(key, b.start, b.finish)
            : null;

        const targetBar = makeBar(key, start, finish);
        const targetValue = makeBarValue(key, start, finish);

        await update({
            remove: ghosts,
            add: oldGhost ? [oldGhost] : [],
            extra: [
                new M.Transform(b.bar, targetBar),
                new M.Transform(b.value, targetValue)
            ]
        });

        ghosts = oldGhost ? [oldGhost] : [];
        b.start = start;
        b.finish = finish;
    }

    async function moveBranch(dStart, sStart, title, value) {
        const d = schedule.D;
        const s = schedule.S;
        const next = makeNote(title, value, ORANGE);

        await update({
            remove: [...ghosts, ...noteObjects],
            add: next,
            extra: [
                new M.Transform(
                    d.bar,
                    makeBar("D", dStart, dStart + 2)
                ),
                new M.Transform(
                    d.value,
                    makeBarValue("D", dStart, dStart + 2)
                ),
                new M.Transform(
                    s.bar,
                    makeBar("S", sStart, sStart + 1)
                ),
                new M.Transform(
                    s.value,
                    makeBarValue("S", sStart, sStart + 1)
                )
            ]
        });

        d.start = dStart;
        d.finish = dStart + 2;
        s.start = sStart;
        s.finish = sStart + 1;

        ghosts = [];
        noteObjects = next;
    }

    function marker(day, key, color = GOLD) {
        const x = dayX(day);
        const y = rowY[key];

        return line(
            x, y - barH / 2 - 0.13,
            x, y + barH / 2 + 0.13,
            color, 4
        );
    }

    let markers = [];

    async function mark(entries) {
        const next = entries.map(
            ([day, key, color]) => marker(day, key, color)
        );

        await update({
            remove: markers,
            add: next
        });

        markers = next;
    }

    // ------------------------------------------------------------
    // 37–50. Delay decorating and observe the effect on signs.
    // ------------------------------------------------------------

    await until(S(37));

    const scheduleNote = makeNote(
        "Original earliest schedule",
        "Decorating: 1–3   |   Signs: 3–4",
        ORANGE
    );

    await update({
        remove: [...visible],
        add: [
            ...scheduleStatic,
            ...scheduleBars,
            ...scheduleNote
        ]
    });

    noteObjects = scheduleNote;

    await until(S(38));
    await moveBar("D", 2, 4);

    await until(S(39));
    await mark([[2, "D", GOLD]]);

    await until(S(40));
    await note(
        "New decorating finish",
        "2 + 2 = 4",
        ORANGE,
        [schedule.D.bar, days[2]]
    );

    await until(S(41));
    await mark([[4, "D", GOLD]]);

    await until(S(42));

    const blockedArrow = arrow(
        point(dayX(4), rowY.D - barH / 2 - 0.08),
        point(dayX(3), rowY.S + barH / 2 + 0.08),
        PINK, 3
    );

    await note(
        "Can signs still begin on day 3?",
        "Decorating finishes on day 4",
        PINK,
        [schedule.S.bar, days[3]],
        [blockedArrow]
    );

    await until(S(43));

    const s = schedule.S;
    const oldSigns = ghostBar("S", s.start, s.finish);
    const waitingNote = makeNote(
        "Signs must wait",
        "New start = 4",
        ORANGE
    );

    await update({
        remove: [
            ...noteObjects, ...ghosts,
            ...markers, blockedArrow
        ],
        add: [...waitingNote, oldSigns],
        extra: [
            new M.Transform(
                s.bar,
                makeBar("S", 4, 5)
            ),
            new M.Transform(
                s.value,
                makeBarValue("S", 4, 5)
            )
        ]
    });

    s.start = 4;
    s.finish = 5;
    ghosts = [oldSigns];
    markers = [];
    noteObjects = waitingNote;

    await until(S(44));
    await highlight(schedule.S.value);

    await until(S(45));
    await note(
        "New finish of signs",
        "4 + 1 = 5",
        ORANGE,
        [schedule.S.bar]
    );

    await until(S(46));
    await mark([[5, "S", GOLD]]);

    await until(S(47));
    await note(
        "Sound equipment remains unchanged",
        "Ready on day 6",
        BLUE,
        [schedule.T.bar, days[6]]
    );

    await until(S(48));

    const checkArrow = arrow(
        point(dayX(6), rowY.T - barH / 2 - 0.06),
        point(dayX(6), rowY.C + barH / 2 + 0.06),
        GREEN, 3
    );

    await note(
        "Final check",
        "Start = 6",
        GREEN,
        [schedule.C.bar, days[6]],
        [checkArrow]
    );

    await until(S(49));
    await note(
        "The opening day has not changed",
        "6 + 1 = 7",
        GREEN,
        [opening, days[7], schedule.C.bar]
    );

    await until(S(50));
    await note(
        "Another team is delayed, but the project is not",
        "Signs: later   |   Opening: unchanged",
        WHITE,
        [schedule.S.bar, opening]
    );

    // ------------------------------------------------------------
    // 51–53. Explain the distinction visually.
    // ------------------------------------------------------------

    await until(S(51));
    await note(
        "Two different kinds of spare time",
        "Total float ≠ Free float",
        WHITE,
        [schedule.D.bar, schedule.S.bar]
    );

    await until(S(52));
    await note(
        "TOTAL FLOAT",
        "Protects the final opening day",
        GREEN,
        [opening, days[7]]
    );

    await until(S(53));
    await note(
        "FREE FLOAT",
        "Protects the next job's earliest start",
        BLUE,
        [schedule.S.bar, days[3]]
    );

    // ------------------------------------------------------------
    // 54–58. Restore earliest schedule and calculate signs float.
    // ------------------------------------------------------------

    await until(S(54));

    const restoredNetworkNote = makeNote(
        "SIGNS — SPARE TIME",
        "Use the original earliest and latest times",
        ORANGE
    );

    await update({
        remove: [...visible],
        add: [...completedNetwork, ...restoredNetworkNote]
    });

    noteObjects = restoredNetworkNote;
    ghosts = [];
    markers = [];

    await until(S(55));
    await note(
        "Total float of signs",
        "Latest start = 5   |   Earliest start = 3",
        ORANGE,
        [N.S.ls, N.S.es]
    );

    await until(S(56));
    await note(
        "Total float = Latest start − Earliest start",
        "5 − 3 = 2 days",
        ORANGE,
        [N.S.ls, N.S.es]
    );

    await until(S(57));
    await note(
        "Free float of signs",
        "Final check ES = 6   |   Signs EF = 4",
        BLUE,
        [N.C.es, N.S.ef, edges.SC]
    );

    await until(S(58));
    await note(
        "Free float = Next earliest start − Earliest finish",
        "6 − 4 = 2 days",
        BLUE,
        [N.C.es, N.S.ef]
    );

    // ------------------------------------------------------------
    // 59–63. Demonstrate that total float is shared.
    // ------------------------------------------------------------

    await until(S(59));

    // Recreate the original earliest schedule while it is offstage.
    for (const key of Object.keys(jobs)) {
        const j = jobs[key];

        schedule[key] = {
            start: j.es,
            finish: j.ef,
            bar: makeBar(key, j.es, j.ef),
            value: makeBarValue(key, j.es, j.ef)
        };
    }

    const restoredBars = Object.values(schedule).flatMap(
        b => [b.bar, b.value]
    );

    const spareSpace = rect(
        (dayX(4) + dayX(6)) / 2,
        rowY.S,
        2 * dayWidth - 0.08,
        barH,
        GOLD, GOLD, 0.14, 2
    );

    const spareSpaceLabel = text(
        "2 days",
        (dayX(4) + dayX(6)) / 2,
        rowY.S,
        P ? 20 : 23,
        GOLD,
        2 * dayWidth - 0.14
    );

    const sharedWarning = makeNote(
        "CAREFUL — SHARED TOTAL FLOAT",
        "One shared allowance, not two independent allowances",
        GOLD
    );

    await update({
        remove: [...visible],
        add: [
            ...scheduleStatic,
            spareSpace,
            spareSpaceLabel,
            ...restoredBars,
            ...sharedWarning
        ]
    });

    noteObjects = sharedWarning;

    await until(S(60));

    const delayedD = schedule.D;
    const delayedS = schedule.S;

    const sharedDelayNote = makeNote(
        "Decorating uses both days of total float",
        "Decorating: 3–5   |   Signs start: 5",
        ORANGE
    );

    await update({
        remove: [
            spareSpace, spareSpaceLabel,
            ...noteObjects
        ],
        add: sharedDelayNote,
        extra: [
            new M.Transform(
                delayedD.bar,
                makeBar("D", 3, 5)
            ),
            new M.Transform(
                delayedD.value,
                makeBarValue("D", 3, 5)
            ),
            new M.Transform(
                delayedS.bar,
                makeBar("S", 5, 6)
            ),
            new M.Transform(
                delayedS.value,
                makeBarValue("S", 5, 6)
            )
        ]
    });

    delayedD.start = 3;
    delayedD.finish = 5;
    delayedS.start = 5;
    delayedS.finish = 6;
    noteObjects = sharedDelayNote;

    await until(S(61));
    await note(
        "New signs finish",
        "5 + 1 = 6",
        ORANGE,
        [schedule.S.bar, days[6]]
    );

    await until(S(62));

    const zeroGapLine = line(
        dayX(6),
        rowY.S - barH / 2 - 0.08,
        dayX(6),
        rowY.C + barH / 2 + 0.08,
        GOLD, 3
    );

    const zeroGap = text(
        "0",
        dayX(6) + dayWidth * 0.48,
        rowY.S,
        25,
        GOLD
    );

    await note(
        "No spare time remains before the final check",
        "6 − 6 = 0 days",
        GOLD,
        [schedule.S.bar, schedule.C.bar],
        [zeroGapLine, zeroGap]
    );

    await until(S(63));
    await note(
        "Total float is shared along this branch",
        "2 days available   →   2 days used",
        GOLD,
        [schedule.D.bar, schedule.S.bar]
    );

    // ------------------------------------------------------------
    // 64–69. Trace the critical path.
    // ------------------------------------------------------------

    const criticalHT = connection("H", "T", GOLD, 5);
    const criticalTC = connection("T", "C", GOLD, 5);

    const criticalBoxes = ["H", "T", "C"].map(key => {
        const [x, y] = jobs[key].p;

        return rect(
            x, y,
            nodeW + 0.10,
            nodeH + 0.10,
            GOLD, BG, 0, 3
        );
    });

    await until(S(64));

    const criticalNote = makeNote(
        "Follow the sound equipment branch",
        "H → T → C",
        GOLD
    );

    await update({
        remove: [...visible],
        add: [
            ...completedNetwork,
            criticalHT, criticalTC,
            ...criticalNote
        ]
    });

    noteObjects = criticalNote;

    await until(S(65));
    await note(
        "Hall preparation + Sound equipment",
        "1 day + 5 days",
        GOLD,
        [N.H.duration, N.T.duration, criticalHT]
    );

    await until(S(66));
    await note(
        "Duration so far",
        "1 + 5 = 6",
        GOLD,
        [N.T.ef]
    );

    await until(S(67));
    await highlight(N.C.duration, criticalTC);

    await until(S(68));
    await note(
        "Duration of the sound equipment path",
        "6 + 1 = 7 days",
        GOLD,
        [N.C.ef]
    );

    await until(S(69));
    await note(
        "CRITICAL PATH",
        "H → T → C = 7 days",
        GOLD,
        [criticalHT, criticalTC],
        criticalBoxes
    );

    // ------------------------------------------------------------
    // 70–76. Compare the two complete path durations.
    // ------------------------------------------------------------

    const pathX0 = P ? -3.30 : -5.95;
    const pathX7 = P ? 3.30 : 5.95;
    const pathUnit = (pathX7 - pathX0) / 7;
    const pathX = day => pathX0 + day * pathUnit;

    const upperY = P ? 2.15 : 1.42;
    const lowerY = P ? -0.85 : -0.65;
    const pathBarH = P ? 1.12 : 0.80;

    function pathSegment(key, start, finish, y, color) {
        const duration = finish - start;
        const x = (pathX(start) + pathX(finish)) / 2;
        const width = duration * pathUnit - 0.065;

        return [
            rect(
                x, y, width, pathBarH,
                color, color, 0.85, 2
            ),
            text(
                key, x, y + pathBarH * 0.17,
                26, BG, width - 0.10
            ),
            text(
                duration,
                x, y - pathBarH * 0.20,
                24, BG, width - 0.10
            )
        ];
    }

    const upperSegments = [
        ...pathSegment("H", 0, 1, upperY, GOLD),
        ...pathSegment("T", 1, 6, upperY, GOLD),
        ...pathSegment("C", 6, 7, upperY, GOLD)
    ];

    const lowerH = pathSegment("H", 0, 1, lowerY, ORANGE);
    const lowerD = pathSegment("D", 1, 3, lowerY, ORANGE);
    const lowerS = pathSegment("S", 3, 4, lowerY, ORANGE);
    const lowerC = pathSegment("C", 4, 5, lowerY, ORANGE);

    const compareAxis = [];

    for (let d = 0; d <= 7; d++) {
        compareAxis.push(
            line(
                pathX(d),
                lowerY - pathBarH / 2 - 0.24,
                pathX(d),
                upperY + pathBarH / 2 + 0.16,
                d === 7 ? GREEN : GRID,
                d === 7 ? 3 : 1.1
            )
        );

        compareAxis.push(
            text(
                d,
                pathX(d),
                lowerY - pathBarH / 2 - 0.52,
                21,
                d === 7 ? GREEN : MUTED
            )
        );
    }

    const compareTitle = text(
        "COMPARE BOTH PATHS",
        0, P ? 4.60 : 2.73,
        29, WHITE,
        P ? 7.0 : 12.5
    );

    const upperTitle = text(
        "Critical path: H → T → C",
        0, upperY + pathBarH / 2 + 0.40,
        25, GOLD, P ? 6.8 : 12
    );

    const lowerTitle = text(
        "Decoration path: H → D → S → C",
        0, lowerY + pathBarH / 2 + 0.40,
        25, ORANGE, P ? 6.8 : 12
    );

    const upperTotal = text(
        "7 days",
        P ? 2.20 : 4.94,
        upperY - pathBarH / 2 - 0.35,
        25, GOLD
    );

    const lowerTotal = text(
        "5 days",
        pathX(4.25),
        lowerY - pathBarH / 2 - 0.90,
        25, ORANGE
    );

    await until(S(70));

    const comparisonNote = makeNote(
        "Duration of the decoration path",
        "1 + 2 + 1 + 1",
        ORANGE
    );

    await update({
        remove: [...visible],
        add: [
            ...compareAxis,
            compareTitle,
            upperTitle,
            lowerTitle,
            ...upperSegments,
            upperTotal,
            ...lowerH,
            ...lowerD,
            ...lowerS,
            ...lowerC,
            ...comparisonNote
        ]
    });

    noteObjects = comparisonNote;

    await until(S(71));
    await note(
        "Hall preparation + Decorating",
        "1 + 2 = 3",
        ORANGE,
        [...lowerH, ...lowerD]
    );

    await until(S(72));
    await note(
        "Add the signs job",
        "3 + 1 = 4",
        ORANGE,
        lowerS
    );

    await until(S(73));
    await note(
        "Add the final check",
        "4 + 1 = 5",
        ORANGE,
        lowerC
    );

    await until(S(74));
    await note(
        "Duration of the decoration path",
        "5 days",
        ORANGE,
        [...lowerH, ...lowerD, ...lowerS, ...lowerC],
        [lowerTotal]
    );

    const gapX = (pathX(5) + pathX(7)) / 2;

    const gapBox = rect(
        gapX,
        lowerY,
        2 * pathUnit - 0.06,
        pathBarH,
        GOLD, GOLD, 0.15, 2.5
    );

    const gapLabel = text(
        "2 days",
        gapX, lowerY,
        P ? 25 : 30,
        GOLD,
        2 * pathUnit - 0.20
    );

    const gapBracketY = lowerY - pathBarH / 2 - 0.15;

    const gapBracket = [
        line(
            pathX(5), gapBracketY,
            pathX(7), gapBracketY,
            GOLD, 3
        ),
        line(
            pathX(5), gapBracketY - 0.08,
            pathX(5), gapBracketY + 0.08,
            GOLD, 3
        ),
        line(
            pathX(7), gapBracketY - 0.08,
            pathX(7), gapBracketY + 0.08,
            GOLD, 3
        )
    ];

    await until(S(75));
    await note(
        "Difference between the two path lengths",
        "7 − 5 = 2 days",
        GOLD,
        [upperTotal, lowerTotal],
        [gapBox, gapLabel, ...gapBracket]
    );

    await until(S(76));
    await note(
        "SHARED SPARE TIME ALONG THE SHORTER BRANCH",
        "Critical path: 7 days   |   Shared float: 2 days",
        GOLD,
        [gapBox, gapLabel]
    );

    await until(E(76));
    await clear();
}
