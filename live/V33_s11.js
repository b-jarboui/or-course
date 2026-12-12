// STEP 11
export default async function (L) {
    const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

    // V33 — Remember the Complete Method (recap of the whole lesson)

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
        const m = new M.Rectangle({ width, height, color, strokeWidth });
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
    // Explanation strip (outside title and caption bands).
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

    function boundaryWH(from, to, w, h) {
        const dx = to[0] - from[0];
        const dy = to[1] - from[1];
        const tx = Math.abs(dx) > 0.0001 ? (w / 2 + 0.045) / Math.abs(dx) : Infinity;
        const ty = Math.abs(dy) > 0.0001 ? (h / 2 + 0.045) / Math.abs(dy) : Infinity;
        const t = Math.min(tx, ty);
        return point(from[0] + dx * t, from[1] + dy * t);
    }

    // ------------------------------------------------------------
    // The laboratory network (L, W, B, I).
    // ------------------------------------------------------------

    const nodeW = P ? 2.95 : 2.38;
    const nodeH = P ? 1.75 : 1.82;

    const jobs = {
        L: { name: "Layout", duration: 2, es: 0, ef: 2, ls: 0, lf: 2, color: WHITE,
             p: P ? [0, 4.05] : [-4.75, 0.15] },
        W: { name: "Wiring", duration: 4, es: 2, ef: 6, ls: 2, lf: 6, color: BLUE,
             p: P ? [-1.85, 1.05] : [0, 1.45] },
        B: { name: "Benches", duration: 3, es: 2, ef: 5, ls: 3, lf: 6, color: ORANGE,
             p: P ? [1.85, 1.05] : [0, -1.12] },
        I: { name: "Inspection", duration: 1, es: 6, ef: 7, ls: 6, lf: 7, color: WHITE,
             p: P ? [0, -2.1] : [4.75, 0.15] }
    };

    const daysWord = d => `${d} ${d === 1 ? "day" : "days"}`;

    function makeNode(key) {
        const j = jobs[key];
        const [x, y] = j.p;
        const pos = {
            dur: [x, y + 0.30],
            es: [x - nodeW * 0.24, y - 0.17],
            ef: [x + nodeW * 0.24, y - 0.17],
            ls: [x - nodeW * 0.24, y - 0.61],
            lf: [x + nodeW * 0.24, y - 0.61]
        };
        const box = rect(x, y, nodeW, nodeH, j.color, PANEL, 0.97, 2.5);
        const name = text(`${key}  ${j.name}`, x, y + 0.64, 23, j.color, nodeW - 0.22);
        const duration = text(daysWord(j.duration), pos.dur[0], pos.dur[1], 22, WHITE, nodeW - 0.25);
        const divider = line(x - nodeW / 2 + 0.12, y + 0.09, x + nodeW / 2 - 0.12, y + 0.09, GRID, 1.5);

        const slot = (label, k) => text(label, pos[k][0], pos[k][1], 19, MUTED);
        const val = (label, k, color) =>
            text(label, pos[k][0], pos[k][1], 23, color, nodeW * 0.45);

        const n = {
            pos, box, name, duration, divider,
            esSlot: slot("ES", "es"), efSlot: slot("EF", "ef"),
            lsSlot: slot("LS", "ls"), lfSlot: slot("LF", "lf"),
            es: val(`ES ${j.es}`, "es", BLUE), ef: val(`EF ${j.ef}`, "ef", BLUE),
            ls: val(`LS ${j.ls}`, "ls", GOLD), lf: val(`LF ${j.lf}`, "lf", GOLD)
        };
        n.base = [box, name, duration, divider, n.esSlot, n.efSlot, n.lsSlot, n.lfSlot];
        return n;
    }

    const N = {};
    for (const key of Object.keys(jobs)) N[key] = makeNode(key);

    const connection = (a, b, color, width = 3) =>
        arrow(
            boundaryWH(jobs[a].p, jobs[b].p, nodeW, nodeH),
            boundaryWH(jobs[b].p, jobs[a].p, nodeW, nodeH),
            color, width
        );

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

    async function fillCells(pairs, title, value, color, focus = [], extraAdd = []) {
        const rem = [];
        const add = [];
        for (const [k, t] of pairs) {
            rem.push(N[k][t + "Slot"]);
            add.push(N[k][t]);
        }
        const next = makeNote(title, value, color);
        await update({
            remove: [...noteObjects, ...rem],
            add: [...next, ...add, ...extraAdd],
            pulse: focus
        });
        noteObjects = next;
    }

    // Side labels and sweep arrows.
    const fwdArrow = P
        ? arrow(point(-3.72, 4.75), point(-3.72, -2.9), BLUE, 4)
        : arrow(point(-5.95, 2.68), point(5.95, 2.68), BLUE, 4);

    const bwdArrow = P
        ? arrow(point(-3.72, -2.9), point(-3.72, 4.75), GOLD, 4)
        : arrow(point(5.95, 2.68), point(-5.95, 2.68), GOLD, 4);

    const maxLabel = P
        ? text("max(6, 5) = 6", 2.7, -2.1, 24, BLUE, 2.3)
        : text("max(6, 5) = 6", 4.75, 1.62, 25, BLUE, 2.6);

    const minLabel = P
        ? text("min(2, 3) = 2", 2.7, 4.05, 24, GOLD, 2.3)
        : text("min(2, 3) = 2", -4.75, 1.62, 25, GOLD, 2.6);

    const openPos = P ? [0, -3.45] : [4.75, -1.4];
    const openLabel = text("OPEN: DAY 7", openPos[0], openPos[1], 25, GREEN, 2.8);

    const tfPos = P ? [2.8, -0.3] : [2.35, -1.45];
    const ffPos = P ? [2.8, -0.75] : [2.35, -1.85];
    const tfLabel = text("TF = 1", tfPos[0], tfPos[1], 23, ORANGE, 1.6);
    const ffLabel = text("FF = 1", ffPos[0], ffPos[1], 23, BLUE, 1.6);

    const critBox = key => {
        const [x, y] = jobs[key].p;
        return rect(x, y, nodeW + 0.10, nodeH + 0.10, GOLD, BG, 0, 3);
    };

    const critLW = connection("L", "W", GOLD, 5);
    const critWI = connection("W", "I", GOLD, 5);
    const critLB = connection("L", "B", GOLD, 5);
    const critBI = connection("B", "I", GOLD, 5);
    const critBoxesMain = ["L", "W", "I"].map(critBox);
    const critBoxB = critBox("B");

    // ------------------------------------------------------------
    // 0–2. The case.
    // ------------------------------------------------------------

    await until(S(0));
    await note(
        "THE COMPLETE METHOD",
        "Forward pass → Backward pass → Float → Critical path",
        WHITE, [], networkBase
    );

    await until(S(1));
    await note(
        "University laboratory",
        "Four connected jobs: L, W, B, I",
        WHITE,
        [N.L.box, N.W.box, N.B.box, N.I.box]
    );

    await until(S(2));
    await note(
        "What we wanted to find",
        "Opening day   |   Spare time of each team",
        GOLD,
        [N.I.box, N.B.box]
    );

    // ------------------------------------------------------------
    // 3–7. Forward pass.
    // ------------------------------------------------------------

    await until(S(3));
    await note(
        "1. FORWARD PASS",
        "From the beginning to the end",
        BLUE, [], [fwdArrow]
    );

    await until(S(4));
    await fillCells(
        [["L", "es"], ["L", "ef"]],
        "Start at zero",
        "Layout: 0 + 2 = 2",
        BLUE,
        [fwdArrow]
    );

    await until(S(5));
    await fillCells(
        [["W", "es"], ["W", "ef"], ["B", "es"], ["B", "ef"]],
        "ADD the duration to the earliest start",
        "2 + 4 = 6   |   2 + 3 = 5",
        BLUE,
        [N.W.duration, N.B.duration]
    );

    await until(S(6));
    await fillCells(
        [["I", "es"]],
        "Several arrows enter: choose the LARGEST",
        "max(6, 5) = 6",
        BLUE,
        [edges.WI, edges.BI],
        [maxLabel]
    );

    await until(S(7));
    await fillCells(
        [["I", "ef"]],
        "Earliest project finish",
        "6 + 1 = 7",
        GREEN,
        [N.I.duration],
        [openLabel]
    );

    // ------------------------------------------------------------
    // 8–12. Backward pass.
    // ------------------------------------------------------------

    await until(S(8));
    {
        const next = makeNote("2. BACKWARD PASS", "From the end back to the beginning", GOLD);
        await update({
            remove: [...noteObjects, fwdArrow, maxLabel],
            add: [...next, bwdArrow]
        });
        noteObjects = next;
    }

    await until(S(9));
    await fillCells(
        [["I", "lf"], ["I", "ls"]],
        "Start from the project finish",
        "Inspection: 7 − 1 = 6",
        GOLD,
        [openLabel, bwdArrow]
    );

    await until(S(10));
    await fillCells(
        [["W", "lf"], ["W", "ls"], ["B", "lf"], ["B", "ls"]],
        "SUBTRACT the duration from the latest finish",
        "6 − 4 = 2   |   6 − 3 = 3",
        GOLD,
        [N.W.duration, N.B.duration]
    );

    await until(S(11));
    await fillCells(
        [["L", "lf"]],
        "Several arrows leave: choose the SMALLEST",
        "min(2, 3) = 2",
        GOLD,
        [edges.LW, edges.LB],
        [minLabel]
    );

    await until(S(12));
    await fillCells(
        [["L", "ls"]],
        "Latest safe times for every job",
        "Layout: 2 − 2 = 0",
        GOLD,
        [N.L.ls, N.W.ls, N.B.ls, N.I.ls]
    );

    // ------------------------------------------------------------
    // 13–15. Total float.
    // ------------------------------------------------------------

    await until(S(13));
    {
        const next = makeNote("3. TOTAL FLOAT", "Look at the benches job", ORANGE);
        await update({
            remove: [...noteObjects, bwdArrow, minLabel],
            add: next,
            pulse: [N.B.box]
        });
        noteObjects = next;
    }

    await until(S(14));
    await note(
        "Total float = Latest start − Earliest start",
        "Benches: 3 − 2 = 1 day",
        ORANGE,
        [N.B.ls, N.B.es],
        [tfLabel]
    );

    await until(S(15));
    await note(
        "Total float protects the project finish",
        "Benches can move 1 day   |   Opening stays day 7",
        ORANGE,
        [tfLabel, openLabel]
    );

    // ------------------------------------------------------------
    // 16–20. Free float.
    // ------------------------------------------------------------

    await until(S(16));
    await note(
        "4. FREE FLOAT",
        "Protects the next job's earliest start",
        BLUE,
        [N.B.box]
    );

    await until(S(17));
    await note(
        "Smallest earliest start of the following jobs",
        "Inspection ES = 6",
        BLUE,
        [N.I.es, edges.BI]
    );

    await until(S(18));
    await note(
        "Free float = Next earliest start − Earliest finish",
        "Benches: 6 − 5 = 1 day",
        BLUE,
        [N.B.ef],
        [ffLabel]
    );

    await until(S(19));
    await note(
        "Final job: use the project finish",
        "Inspection: 7 − 7 = 0",
        BLUE,
        [N.I.ef, openLabel]
    );

    await until(S(20));
    await note(
        "Free float protects the following earliest starts",
        "Benches: total float 1   |   free float 1",
        WHITE,
        [tfLabel, ffLabel]
    );

    // ------------------------------------------------------------
    // 21–25. Critical path(s).
    // ------------------------------------------------------------

    await until(S(21));
    await note(
        "5. CRITICAL PATH",
        "Zero total float: L, W, I",
        GOLD,
        [],
        [critLW, critWI, ...critBoxesMain]
    );

    await until(S(22));
    await note(
        "Connected jobs with zero total float",
        "Critical path: L → W → I",
        GOLD,
        [critLW, critWI]
    );

    await until(S(23));
    await note(
        "The critical path sets the earliest finish",
        "2 + 4 + 1 = 7 days",
        GOLD,
        [openLabel, N.I.ef]
    );

    await until(S(24));
    await note(
        "Remember",
        "A project can have several critical paths",
        GOLD,
        critBoxesMain
    );

    await until(S(25));
    {
        const bx = N.B.pos;
        const next = makeNote(
            "Laboratory: benches 3 → 4 days",
            "Two critical paths, both 7 days",
            GOLD
        );
        await update({
            remove: noteObjects,
            add: [...next, critLB, critBI, critBoxB],
            extra: [
                new M.Transform(N.B.duration, text("4 days", bx.dur[0], bx.dur[1], 22, GOLD, nodeW - 0.25)),
                new M.Transform(N.B.ef, text("EF 6", bx.ef[0], bx.ef[1], 23, BLUE, nodeW * 0.45)),
                new M.Transform(N.B.ls, text("LS 2", bx.ls[0], bx.ls[1], 23, GOLD, nodeW * 0.45)),
                new M.Transform(tfLabel, text("TF = 0", tfPos[0], tfPos[1], 23, ORANGE, 1.6)),
                new M.Transform(ffLabel, text("FF = 0", ffPos[0], ffPos[1], 23, BLUE, 1.6))
            ]
        });
        noteObjects = next;
    }

    // ------------------------------------------------------------
    // 26–30. The school hall: two kinds of float.
    // ------------------------------------------------------------

    const sW = P ? 2.95 : 2.3;
    const sH = P ? 1.35 : 1.4;

    const sJobs = {
        H: { name: "Prepare hall", d: 1, color: WHITE, tf: "TF 0",
             p: P ? [0, 4.1] : [-5.3, 0.2] },
        D: { name: "Decorating", d: 2, color: ORANGE, tf: "TF 2  |  FF 0",
             p: P ? [-1.85, 1.75] : [-1.8, 1.4] },
        S: { name: "Signs", d: 1, color: ORANGE, tf: "TF 2  |  FF 2",
             p: P ? [-1.85, -0.55] : [1.8, 1.4] },
        T: { name: "Sound equipment", d: 5, color: BLUE, tf: "TF 0",
             p: P ? [1.85, 0.6] : [0, -1.15] },
        C: { name: "Final check", d: 1, color: WHITE, tf: "TF 0",
             p: P ? [0, -2.7] : [5.3, 0.2] }
    };

    const sNodes = {};
    for (const key of Object.keys(sJobs)) {
        const j = sJobs[key];
        const [x, y] = j.p;
        sNodes[key] = {
            box: rect(x, y, sW, sH, j.color, PANEL, 0.97, 2.5),
            name: text(`${key}  ${j.name}`, x, y + 0.38, 22, j.color, sW - 0.25),
            dur: text(daysWord(j.d), x, y + 0.02, 21, WHITE, sW - 0.3),
            tf: text(j.tf, x, y - 0.38, 21, GOLD, sW - 0.3)
        };
    }

    const sEdge = (a, b, color, width = 3) =>
        arrow(
            boundaryWH(sJobs[a].p, sJobs[b].p, sW, sH),
            boundaryWH(sJobs[b].p, sJobs[a].p, sW, sH),
            color, width
        );

    const sEdges = {
        HD: sEdge("H", "D", ORANGE),
        DS: sEdge("D", "S", ORANGE),
        SC: sEdge("S", "C", ORANGE),
        HT: sEdge("H", "T", BLUE),
        TC: sEdge("T", "C", BLUE)
    };

    const sCritHT = sEdge("H", "T", GOLD, 5);
    const sCritTC = sEdge("T", "C", GOLD, 5);

    const sOpen = P
        ? text("OPEN: DAY 7", 0, -3.75, 24, GREEN, 2.8)
        : text("OPEN: DAY 7", 5.3, -1.0, 24, GREEN, 2.6);

    const schoolObjects = [
        ...Object.values(sEdges),
        ...Object.values(sNodes).flatMap(n => [n.box, n.name, n.dur, n.tf]),
        sOpen
    ];

    await until(S(26));
    {
        const next = makeNote(
            "School hall: decorating",
            "Total float 2   |   Free float 0",
            ORANGE
        );
        await update({
            remove: [...visible],
            add: [...schoolObjects, ...next]
        });
        noteObjects = next;
    }

    await until(S(27));
    await note(
        "Which jobs need the most attention?",
        "Critical path: H → T → C",
        GOLD,
        [sOpen],
        [sCritHT, sCritTC]
    );

    await until(S(28));
    await note(
        "A critical job has no spare time",
        "Sound equipment: total float 0",
        GOLD,
        [sNodes.T.box, sNodes.T.tf]
    );

    await until(S(29));
    await note(
        "A job with spare time gives freedom",
        "Decorating: 2 days of total float",
        ORANGE,
        [sNodes.D.box, sNodes.D.tf]
    );

    await until(S(30));
    await note(
        "But respect the arrows",
        "Decorating must finish before signs start",
        PINK,
        [sEdges.DS, sNodes.S.box]
    );

    // ------------------------------------------------------------
    // 31–36. Practice: the application with an adjustable bench duration.
    // ------------------------------------------------------------

    const app = P
        ? {
            panel: [0, 0.4, 7.5, 9.3], headY: 4.7, divY: 4.4,
            labelP: [0, 4.05], sliderY: 3.45, sx0: -2.5, sStep: 1.0,
            valueP: [0, 2.65],
            btnY: [1.95, 1.95, 1.95], btnX: [-2.4, 0, 2.4], btnW: 2.2, btnH: 0.5,
            sep: [-3.5, 1.45, 3.5, 1.45],
            mini: { L: [0, 0.6], W: [-1.75, -1.25], B: [1.75, -1.25], I: [0, -3.05] },
            mw: 2.6, mh: 1.15, openP: [0, -3.9]
        }
        : {
            panel: [0, 0.3, 13.4, 4.6], headY: 2.27, divY: 1.98,
            labelP: [-4.55, 1.55], sliderY: 0.95, sx0: -6.0, sStep: 0.58,
            valueP: [-4.55, 0.25],
            btnY: [-0.45, -1.05, -1.62], btnX: [-4.55, -4.55, -4.55], btnW: 2.9, btnH: 0.46,
            sep: [-2.75, -1.85, -2.75, 1.85],
            mini: { L: [-1.25, 0.1], W: [2.0, 1.1], B: [2.0, -0.95], I: [5.25, 0.1] },
            mw: 1.95, mh: 1.15, openP: [5.25, -1.25]
        };

    const [px, py, pw, ph] = app.panel;
    const appPanel = rect(px, py, pw, ph, GRID, PANEL, 0.96, 2);
    const appTitle = text("PROJECT SCHEDULING · APP", 0, app.headY, P ? 22 : 24, WHITE, pw - 0.6);
    const headLine = line(px - pw / 2 + 0.15, app.divY, px + pw / 2 - 0.15, app.divY, GRID, 1.5);
    const sepLine = line(app.sep[0], app.sep[1], app.sep[2], app.sep[3], GRID, 1.5);

    const xOf = d => app.sx0 + (d - 1) * app.sStep;
    const sliderLabel = text("Bench duration", app.labelP[0], app.labelP[1], P ? 21 : 22, MUTED);
    const track = line(xOf(1), app.sliderY, xOf(6), app.sliderY, MUTED, 3);
    const ticks = [];
    for (let d = 1; d <= 6; d++) {
        ticks.push(text(d, xOf(d), app.sliderY - 0.33, 17, MUTED));
    }
    const knob = dot(xOf(3), app.sliderY, 0.15, GOLD);
    const valueText = text("3 days", app.valueP[0], app.valueP[1], P ? 26 : 28, ORANGE);

    const button = (i, label, color) => [
        rect(app.btnX[i], app.btnY[i], app.btnW, app.btnH, color, BG, 0.9, 2),
        text(label, app.btnX[i], app.btnY[i], P ? 18 : 21, color, app.btnW - 0.2)
    ];
    const btnFwd = button(0, "Forward pass", BLUE);
    const btnBwd = button(1, "Backward pass", GOLD);
    const btnCrit = button(2, "Critical path", GREEN);

    const miniData = {
        L: ["L  Layout", "2 days", WHITE],
        W: ["W  Wiring", "4 days", BLUE],
        B: ["B  Benches", "3 days", ORANGE],
        I: ["I  Inspection", "1 day", WHITE]
    };
    const mini = {};
    for (const key of Object.keys(miniData)) {
        const [x, y] = app.mini[key];
        const [nm, du, col] = miniData[key];
        mini[key] = {
            box: rect(x, y, app.mw, app.mh, col, BG, 0.95, 2),
            name: text(nm, x, y + 0.32, 19, col, app.mw - 0.2),
            dur: text(du, x, y + 0.0, 19, WHITE, app.mw - 0.2),
            cells: text("ES ?   EF ?", x, y - 0.33, 17, MUTED, app.mw - 0.2)
        };
    }
    const miniEdge = (a, b, color) =>
        arrow(
            boundaryWH(app.mini[a], app.mini[b], app.mw, app.mh),
            boundaryWH(app.mini[b], app.mini[a], app.mw, app.mh),
            color, 2.5
        );
    const miniEdges = [
        miniEdge("L", "W", BLUE),
        miniEdge("L", "B", ORANGE),
        miniEdge("W", "I", BLUE),
        miniEdge("B", "I", ORANGE)
    ];
    const openQ = text("Opening: day ?", app.openP[0], app.openP[1], 22, GREEN, P ? 3.5 : 2.6);

    const appObjects = [
        appPanel, appTitle, headLine, sepLine,
        sliderLabel, track, ...ticks, knob, valueText,
        ...btnFwd, ...btnBwd, ...btnCrit,
        ...miniEdges,
        ...Object.values(mini).flatMap(n => [n.box, n.name, n.dur, n.cells]),
        openQ
    ];

    await until(S(31));
    {
        const next = makeNote("PRACTICE", "Bench duration: 3 days → 5 days", GOLD);
        await update({
            remove: [...visible],
            add: [...appObjects, ...next]
        });
        noteObjects = next;
    }

    await until(S(31) + Math.max(0.3, (E(31) - S(31)) * 0.55));
    {
        const [bx, by] = app.mini.B;
        await update({
            extra: [
                new M.Transform(knob, dot(xOf(5), app.sliderY, 0.15, GOLD)),
                new M.Transform(valueText, text("5 days", app.valueP[0], app.valueP[1], P ? 26 : 28, GOLD)),
                new M.Transform(mini.B.dur, text("5 days", bx, by + 0.0, 19, GOLD, app.mw - 0.2))
            ]
        });
    }

    await until(S(32));
    await note(
        "Repeat the forward pass",
        "New opening day = ?",
        BLUE,
        [btnFwd[0], openQ]
    );

    await until(S(33));
    await note(
        "Repeat the backward pass",
        "New spare times = ?",
        GOLD,
        [btnBwd[0], mini.B.cells]
    );

    await until(S(34));
    await note(
        "Compare the paths",
        "L → W → I   or   L → B → I ?",
        GOLD,
        [btnCrit[0], ...miniEdges]
    );

    await until(S(35));
    await note(
        "One change, a new schedule",
        "Bench duration 5 days → which path controls?",
        WHITE,
        [knob, valueText, mini.B.dur]
    );

    await until(S(36));
    await note(
        "PRACTISE IN THE APPLICATION",
        "Link in the description",
        GREEN,
        [appTitle]
    );

    await until(E(36));
    await clear();
}
