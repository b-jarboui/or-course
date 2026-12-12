// STEP 09
export default async function (L) {
    const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

    // V33 — Prepare a School Event
    // Picture of the school hall first, job cards one by one,
    // then the five-job network and the forward pass.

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

    const ring = (x, y, radius, color) => {
        const m = new M.Circle({
            radius,
            color,
            strokeWidth: 2
        });

        m.setFill(BG, 1);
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

    async function highlight(...objects) {
        await update({ pulse: objects });
    }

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

    // ------------------------------------------------------------
    // 0–13. The school hall as a picture + job cards one by one.
    // ------------------------------------------------------------

    const HX = P ? 0 : -3.4;
    const HY = P ? 3.15 : -0.15;
    const HW = P ? 3.7 : 3.4;
    const HH = P ? 2.05 : 2.65;
    const hx = u => HX + u * HW;
    const hy = v => HY + v * HH;

    // Empty hall
    const wall = rect(HX, HY, 2 * HW, 2 * HH, MUTED, "#16233A", 0.95, 2);
    const floor = rect(
        HX, hy(-0.65), 2 * HW - 0.06, 0.7 * HH - 0.04,
        GRID, "#1E293B", 1, 1
    );
    const door = rect(
        hx(0.8), hy(0.125), 0.26 * HW, 0.85 * HH,
        MUTED, "#3F3428", 1, 2
    );
    const knob = dot(hx(0.71), hy(0.08), 0.05, GOLD);
    const foldedTables = [-0.92, -0.86, -0.80].map(u =>
        rect(hx(u), hy(-0.025), 0.045 * HW, 0.55 * HH, MUTED, "#475569", 1, 1.5)
    );
    const emptyHall = [wall, floor, door, knob, ...foldedTables];

    // Event banner
    const banner = rect(
        hx(-0.15), hy(0.4), 0.75 * HW, 0.17 * HH,
        GOLD, PANEL, 1, 2
    );
    const bannerText = text(
        "SCHOOL EVENT", hx(-0.15), hy(0.4),
        P ? 22 : 24, GOLD, 0.68 * HW
    );

    // Closed sign on the door
    const closedBox = rect(
        hx(0.8), hy(0.32), 0.22 * HW, 0.12 * HH,
        PINK, PANEL, 1, 1.5
    );
    const closedText = text(
        "CLOSED", hx(0.8), hy(0.32),
        16, PINK, 0.19 * HW
    );

    // H: tables set up
    const openTables = [];
    for (const u of [-0.45, 0.05]) {
        openTables.push(
            rect(hx(u), hy(-0.62), 0.38 * HW, 0.05 * HH, WHITE, "#CBD5E1", 1, 1.5),
            line(hx(u - 0.16), hy(-0.645), hx(u - 0.16), hy(-0.88), WHITE, 2.5),
            line(hx(u + 0.16), hy(-0.645), hx(u + 0.16), hy(-0.88), WHITE, 2.5)
        );
    }

    // D: garland of decorations
    const garland = [];
    const gA = [-0.85, 0.8], gB = [-0.15, 0.62], gC = [0.55, 0.8];
    garland.push(
        line(hx(gA[0]), hy(gA[1]), hx(gB[0]), hy(gB[1]), ORANGE, 2),
        line(hx(gB[0]), hy(gB[1]), hx(gC[0]), hy(gC[1]), ORANGE, 2)
    );
    const garlandColors = [ORANGE, GOLD, GREEN];
    for (let k = 0; k <= 10; k++) {
        const t = k / 10;
        let u, v;
        if (t <= 0.5) {
            const s = t / 0.5;
            u = gA[0] + (gB[0] - gA[0]) * s;
            v = gA[1] + (gB[1] - gA[1]) * s;
        } else {
            const s = (t - 0.5) / 0.5;
            u = gB[0] + (gC[0] - gB[0]) * s;
            v = gB[1] + (gC[1] - gB[1]) * s;
        }
        garland.push(dot(hx(u), hy(v) - 0.07, P ? 0.07 : 0.08, garlandColors[k % 3]));
    }

    // S: direction sign
    const signPicture = [
        line(hx(0.5), hy(-0.85), hx(0.5), hy(-0.09), MUTED, 3),
        rect(hx(0.5), hy(0), 0.3 * HW, 0.18 * HH, ORANGE, PANEL, 1, 2),
        text("→ EVENT", hx(0.5), hy(0), 18, ORANGE, 0.26 * HW)
    ];

    // T: sound equipment
    const soundPicture = [];
    for (const u of [-0.62, 0.15]) {
        soundPicture.push(
            rect(hx(u), hy(-0.075), 0.14 * HW, 0.45 * HH, BLUE, "#0F2A44", 1, 2),
            ring(hx(u), hy(0.03), 0.045 * HH + 0.02, BLUE),
            ring(hx(u), hy(-0.18), 0.07 * HH + 0.02, BLUE)
        );
    }
    soundPicture.push(
        line(hx(-0.15), hy(-0.3), hx(-0.15), hy(0.05), BLUE, 2.5),
        dot(hx(-0.15), hy(0.08), 0.07, BLUE)
    );

    // C: organiser's checklist
    const checkPicture = [
        rect(hx(0.8), hy(-0.65), 0.15 * HW, 0.24 * HH, WHITE, "#E2E8F0", 1, 1.5),
        text("OK", hx(0.8), hy(-0.65), 20, "#15803D", 0.13 * HW)
    ];

    // Tags joining picture and jobs
    const tagSize = P ? 22 : 24;
    const tags = {
        H: text("H", hx(-0.45), hy(-0.47), tagSize, WHITE),
        D: text("D", hx(0.66), hy(0.8), tagSize, ORANGE),
        S: text("S", hx(0.5), hy(0.2), tagSize, ORANGE),
        T: text("T", hx(-0.46), hy(-0.05), tagSize, BLUE),
        C: text("C", hx(0.63), hy(-0.65), tagSize, WHITE)
    };

    // Job cards
    const cardX = P ? 0 : 3.85;
    const cardW = P ? 7.0 : 5.6;
    const cardH = P ? 0.98 : 0.86;
    const cardYs = P
        ? [-0.05, -1.2, -2.35, -3.5, -4.65]
        : [1.85, 0.85, -0.15, -1.15, -2.15];

    const cardHeading = text(
        "5 JOBS BEFORE OPENING",
        cardX, P ? 0.72 : 2.68,
        P ? 22 : 23, GOLD, cardW
    );

    const cardInfo = {
        H: { name: "Prepare the hall", days: "1 day", color: WHITE, i: 0 },
        D: { name: "Decorate", days: "2 days", color: ORANGE, i: 1 },
        S: { name: "Put up signs", days: "1 day", color: ORANGE, i: 2 },
        T: { name: "Sound equipment", days: "5 days", color: BLUE, i: 3 },
        C: { name: "Final check", days: "1 day", color: WHITE, i: 4 }
    };

    const cards = {};
    for (const key of Object.keys(cardInfo)) {
        const c = cardInfo[key];
        const y = cardYs[c.i];
        const left = cardX - cardW / 2;
        const right = cardX + cardW / 2;

        cards[key] = {
            box: rect(cardX, y, cardW, cardH, c.color, PANEL, 0.97, 2.5),
            key: text(key, left + 0.45, y, 34, c.color),
            name: text(
                c.name,
                P ? -0.3 : cardX - 0.25,
                y, P ? 24 : 25, WHITE,
                P ? 3.6 : 3.1
            ),
            days: text(c.days, right - 0.75, y, P ? 24 : 25, GOLD, 1.25)
        };
    }

    const pictureAll = () => [...visible];

    await until(S(0));
    await update({ add: emptyHall });

    await until(S(1));
    await update({ add: [banner, bannerText] });

    await until(S(2));
    await update({ add: [closedBox, closedText, cardHeading] });

    await until(S(3));
    await update({
        add: [
            ...openTables,
            cards.H.box, cards.H.name, cards.H.days
        ],
        pulse: foldedTables
    });

    await until(S(4));
    await update({ add: [cards.H.key, tags.H] });

    await until(S(5));
    await highlight(cards.H.box, cards.H.key);

    await until(S(6));
    await update({
        add: [
            ...garland,
            cards.D.box, cards.D.name, cards.D.days
        ]
    });

    await until(S(7));
    await update({ add: [cards.D.key, tags.D] });

    await until(S(8));
    await update({
        add: [
            ...signPicture,
            cards.S.box, cards.S.name, cards.S.days
        ]
    });

    await until(S(9));
    await update({ add: [cards.S.key, tags.S] });

    await until(S(10));
    await update({
        add: [
            ...soundPicture,
            cards.T.box, cards.T.name
        ]
    });

    await until(S(11));
    await update({ add: [cards.T.days, cards.T.key, tags.T] });

    await until(S(12));
    await update({
        add: [
            ...checkPicture,
            cards.C.box, cards.C.name, cards.C.days
        ]
    });

    await until(S(13));
    await update({ add: [cards.C.key, tags.C] });

    // ------------------------------------------------------------
    // Five-job activity-on-node project network (approved look).
    // ------------------------------------------------------------

    const nodeW = P ? 2.95 : 2.38;
    const nodeH = P ? 1.75 : 1.82;

    const jobs = {
        H: {
            name: "Prepare hall", duration: 1, es: 0, ef: 1,
            color: WHITE,
            p: P ? [0, 4.35] : [-5.05, 0.18]
        },
        D: {
            name: "Decorating", duration: 2, es: 1, ef: 3,
            color: ORANGE,
            p: P ? [-1.85, 1.80] : [-1.75, 1.55]
        },
        S: {
            name: "Signs", duration: 1, es: 3, ef: 4,
            color: ORANGE,
            p: P ? [-1.85, -0.75] : [1.75, 1.55]
        },
        T: {
            name: "Sound equipment", duration: 5, es: 1, ef: 6,
            color: BLUE,
            p: P ? [1.85, 0.55] : [0, -1.12]
        },
        C: {
            name: "Final check", duration: 1, es: 6, ef: 7,
            color: WHITE,
            p: P ? [0, -3.30] : [5.05, 0.18]
        }
    };

    function makeNode(key) {
        const j = jobs[key];
        const [x, y] = j.p;

        const box = rect(x, y, nodeW, nodeH, j.color, PANEL, 0.97, 2.5);

        const name = text(
            `${key}  ${j.name}`,
            x, y + 0.64, 23, j.color, nodeW - 0.22
        );

        const duration = text(
            `${j.duration} ${j.duration === 1 ? "day" : "days"}`,
            x, y + 0.30, 22, WHITE, nodeW - 0.25
        );

        const divider = line(
            x - nodeW / 2 + 0.12, y + 0.09,
            x + nodeW / 2 - 0.12, y + 0.09,
            GRID, 1.5
        );

        const esSlot = text("ES", x - nodeW * 0.24, y - 0.17, 19, MUTED);
        const efSlot = text("EF", x + nodeW * 0.24, y - 0.17, 19, MUTED);

        const es = text(
            `ES ${j.es}`, x - nodeW * 0.24, y - 0.17,
            23, BLUE, nodeW * 0.45
        );
        const ef = text(
            `EF ${j.ef}`, x + nodeW * 0.24, y - 0.17,
            23, BLUE, nodeW * 0.45
        );

        const lsSlot = text("LS", x - nodeW * 0.24, y - 0.61, 19, MUTED);
        const lfSlot = text("LF", x + nodeW * 0.24, y - 0.61, 19, MUTED);

        return {
            box, name, duration, divider,
            es, ef, esSlot, efSlot, lsSlot, lfSlot,
            base: [
                box, name, duration, divider,
                esSlot, efSlot, lsSlot, lfSlot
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

        return point(from[0] + dx * t, from[1] + dy * t);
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

    async function reveal(key, type, title, value, focus = [], color = BLUE) {
        const n = N[key];
        const slot = type === "es" ? n.esSlot : n.efSlot;
        const next = makeNote(title, value, color);

        await update({
            remove: [...noteObjects, slot],
            add: [...next, n[type]],
            pulse: focus
        });

        noteObjects = next;
    }

    // Opening marker (day 7)
    const openX = P ? 2.78 : 5.05;
    const openY = P ? -3.30 : 1.62;
    const openBox = rect(
        openX, openY,
        P ? 2.0 : 2.1, P ? 0.95 : 0.72,
        GREEN, PANEL, 0.97, 2.5
    );
    const openTexts = P
        ? [
            text("OPEN", openX, openY + 0.2, 22, GREEN, 1.8),
            text("DAY 7", openX, openY - 0.2, 26, GREEN, 1.8)
        ]
        : [text("OPEN: DAY 7", openX, openY, 25, GREEN, 1.9)];

    // ------------------------------------------------------------
    // 14–17. The network and the two questions.
    // ------------------------------------------------------------

    await until(S(14));
    {
        const next = makeNote(
            "The final check waits for BOTH",
            "S → C   and   T → C",
            WHITE
        );

        await update({
            remove: pictureAll(),
            add: [...networkBase, ...next]
        });

        noteObjects = next;
    }

    await until(S(15));
    await note(
        "TWO BRANCHES",
        "Upper: H → D → S → C   |   Lower: H → T → C",
        WHITE,
        [edges.HD, edges.DS, edges.SC, edges.HT, edges.TC]
    );

    await until(S(16));
    await note(
        "QUESTION 1",
        "Earliest opening day = ?",
        GREEN,
        [N.C.box]
    );

    await until(S(17));
    await note(
        "QUESTION 2",
        "Spare time of the decorating team = ?",
        ORANGE,
        [N.D.box]
    );

    // ------------------------------------------------------------
    // 18–27. Forward pass along the upper branch.
    // ------------------------------------------------------------

    await until(S(18));
    await note(
        "FORWARD PASS — left to right",
        "Earliest finish = Earliest start + Duration",
        BLUE,
        [N.H.box]
    );

    await until(S(19));
    await reveal(
        "H", "es",
        "Preparing the hall starts at",
        "Earliest start = 0",
        [N.H.box]
    );

    await until(S(20));
    await reveal(
        "H", "ef",
        "Earliest finish of hall preparation",
        "0 + 1 = 1",
        [N.H.duration]
    );

    await until(S(21));
    await reveal(
        "D", "es",
        "Decorating can begin on",
        "Day 1",
        [edges.HD, N.H.ef]
    );

    await until(S(22));
    await note(
        "Decorating takes",
        "2 days",
        ORANGE,
        [N.D.duration]
    );

    await until(S(23));
    await reveal(
        "D", "ef",
        "Earliest finish of decorating",
        "1 + 2 = 3",
        [N.D.es, N.D.duration]
    );

    await until(S(24));
    await highlight(N.D.ef);

    await until(S(25));
    await reveal(
        "S", "es",
        "Putting up signs can start on",
        "Day 3",
        [edges.DS, N.D.ef]
    );

    await until(S(26));
    await reveal(
        "S", "ef",
        "Earliest finish of signs",
        "3 + 1 = 4",
        [N.S.es, N.S.duration]
    );

    await until(S(27));
    await highlight(N.S.ef);

    // ------------------------------------------------------------
    // 28–31. Sound equipment branch.
    // ------------------------------------------------------------

    await until(S(28));
    await note(
        "Sound equipment branch",
        "Lower blue branch: H → T",
        BLUE,
        [edges.HT, N.T.box]
    );

    await until(S(29));
    await reveal(
        "T", "es",
        "The technical team starts on",
        "Day 1",
        [edges.HT, N.H.ef]
    );

    await until(S(30));
    await reveal(
        "T", "ef",
        "Earliest finish of sound equipment",
        "1 + 5 = 6",
        [N.T.es, N.T.duration]
    );

    await until(S(31));
    await highlight(N.T.ef);

    // ------------------------------------------------------------
    // 32–36. The merge at the final check.
    // ------------------------------------------------------------

    await until(S(32));
    await note(
        "The final check waits for both branches",
        "Signs → C   and   Sound equipment → C",
        WHITE,
        [edges.SC, edges.TC]
    );

    await until(S(33));
    await note(
        "Which is larger?",
        "4   or   6 ?",
        GOLD,
        [N.S.ef, N.T.ef]
    );

    await until(S(34));
    await reveal(
        "C", "es",
        "Choose the largest arrival time",
        "max(4, 6) = 6",
        [N.T.ef, edges.TC],
        GOLD
    );

    await until(S(35));
    await reveal(
        "C", "ef",
        "Earliest finish of the final check",
        "6 + 1 = 7",
        [N.C.es, N.C.duration]
    );

    await until(S(36));
    await note(
        "The school hall can open after",
        "7 days",
        GREEN,
        [N.C.ef],
        [openBox, ...openTexts]
    );

    // ------------------------------------------------------------
    // 37–39. A first look at spare time.
    // ------------------------------------------------------------

    await until(S(37));
    await note(
        "Ready at different times",
        "Signs: day 4   |   Sound equipment: day 6",
        WHITE,
        [N.S.ef, N.T.ef]
    );

    await until(S(38));
    await note(
        "Spare time on the upper branch?",
        "Signs ready on day 4   →   Final check starts on day 6",
        ORANGE,
        [N.D.box, N.S.box]
    );

    await until(S(39));
    await note(
        "NEXT: BACKWARD PASS",
        "Measure the spare time of decorating",
        GOLD,
        [N.D.box, N.D.lsSlot, N.D.lfSlot]
    );

    await until(E(39));
    await clear();
}
