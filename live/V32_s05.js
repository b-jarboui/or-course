// STEP 05
export default async function (L) {
    const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

    // V32 — Add a Dummy Activity.
    // Designed for both landscape and portrait.
    // The private lesson-engine runtime has not been available for preview testing.

    const BLUE   = "#60A5FA";
    const ORANGE = "#FBBF60";
    const GREEN  = "#4ADE80";
    const PURPLE = "#C4A0FF";
    const GOLD   = "#FDE047";
    const WHITE  = "#F1F5F9";
    const MUTED  = "#94A3B8";
    const RED    = "#FB7185";
    const DARK   = "#111C30";
    const PANEL  = "#17253C";
    const BORDER = "#34465F";

    const visible = new Set();

    const v = (x, y) => [x, y, 0];

    const pos = P
        ? {
            1: v(0, 4.85),
            2: v(0, 2.55),
            3: v(-2.35, 0.15),
            4: v(0, -1.35),
            5: v(0, -3.75)
        }
        : {
            1: v(-5.85, 1.05),
            2: v(-3.25, 1.05),
            3: v(0.05, -1.40),
            4: v(2.45, 1.05),
            5: v(5.60, 1.05)
        };

    const R = P ? 0.49 : 0.48;
    const panelY = P ? -5.35 : -2.65;
    const panelW = P ? 7.05 : 12.15;
    const panelH = P ? 1.65 : 1.05;

    function group(...objects) {
        const g = new M.VGroup();
        g.add(...objects);
        return g;
    }

    function text(str, x, y, size = 32, color = WHITE, maxW = 0) {
        const m = new M.Text({
            text: String(str),
            fontSize: size,
            color
        });

        if (maxW > 0 && m.getWidth() > maxW) {
            m.scale(maxW / m.getWidth());
        }

        m.moveTo(v(x, y));
        return m;
    }

    function rect(x, y, w, h, color, fill = DARK, opacity = 1) {
        const r = new M.Rectangle({
            width: w,
            height: h,
            color,
            strokeWidth: 2
        });

        r.setFill(fill, opacity);
        r.moveTo(v(x, y));
        return r;
    }

    function circle(x, y, r, color, fill = DARK, opacity = 1) {
        const c = new M.Circle({
            radius: r,
            color,
            strokeWidth: 3
        });

        c.setFill(fill, opacity);
        c.moveTo(v(x, y));
        return c;
    }

    function line(a, b, color, width = 4) {
        return new M.Line({
            start: a,
            end: b,
            color,
            strokeWidth: width
        });
    }

    function interpolate(a, b, t) {
        return v(
            a[0] + (b[0] - a[0]) * t,
            a[1] + (b[1] - a[1]) * t
        );
    }

    function unit(a, b) {
        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        const d = Math.hypot(dx, dy);

        return v(dx / d, dy / d);
    }

    function trim(a, b, startPad, endPad) {
        const u = unit(a, b);

        return [
            v(a[0] + u[0] * startPad, a[1] + u[1] * startPad),
            v(b[0] - u[0] * endPad, b[1] - u[1] * endPad)
        ];
    }

    function arrowHead(a, b, color, size = 0.23) {
        const u = unit(a, b);

        const root = v(
            b[0] - u[0] * size,
            b[1] - u[1] * size
        );

        const left = v(
            root[0] - u[1] * size * 0.48,
            root[1] + u[0] * size * 0.48
        );

        const right = v(
            root[0] + u[1] * size * 0.48,
            root[1] - u[0] * size * 0.48
        );

        return group(
            line(left, b, color, 4),
            line(right, b, color, 4)
        );
    }

    function arrow(a, b, color, startPad = R, endPad = R) {
        const [s, e] = trim(a, b, startPad + 0.06, endPad + 0.06);

        return group(
            line(s, e, color, 4),
            arrowHead(s, e, color)
        );
    }

    function dashedArrow(a, b, color) {
        const [s, e] = trim(a, b, R + 0.06, R + 0.06);
        const length = Math.hypot(e[0] - s[0], e[1] - s[1]);

        const count = Math.max(5, Math.round(length / 0.28));
        const parts = [];

        for (let j = 0; j < count; j++) {
            const t0 = j / count;
            const t1 = Math.min(1, (j + 0.62) / count);

            parts.push(
                line(
                    interpolate(s, e, t0),
                    interpolate(s, e, t1),
                    color,
                    4
                )
            );
        }

        parts.push(
            line(interpolate(s, e, 0.94), e, color, 4),
            arrowHead(s, e, color, 0.24)
        );

        return group(...parts);
    }

    function bentArrow(a, waypoint, b, color) {
        const u1 = unit(a, waypoint);
        const u2 = unit(waypoint, b);

        const s = v(
            a[0] + u1[0] * (R + 0.06),
            a[1] + u1[1] * (R + 0.06)
        );

        const e = v(
            b[0] - u2[0] * (R + 0.06),
            b[1] - u2[1] * (R + 0.06)
        );

        return group(
            line(s, waypoint, color, 4),
            line(waypoint, e, color, 4),
            arrowHead(waypoint, e, color)
        );
    }

    function eventCircle(n, color = WHITE) {
        const p = pos[n];
        return circle(p[0], p[1], R, color);
    }

    function eventNumber(n, value = n) {
        const p = pos[n];
        return text(value, p[0], p[1], 36, WHITE, R * 1.35);
    }

    function eventTime(n, day) {
        const p = pos[n];

        const x = P
            ? p[0] + (n === 3 ? -0.05 : 1.02)
            : p[0];

        const y = P
            ? p[1] - (n === 3 ? 0.79 : 0)
            : p[1] - 0.80;

        return group(
            rect(x, y, 1.18, 0.44, GOLD, DARK, 0.96),
            text(`Day ${day}`, x, y, 25, GOLD, 1.03)
        );
    }

    function activityLabel(name, duration, x, y, color, maxW = 2.5) {
        return group(
            text(name, x, y + 0.15, 29, color, maxW),
            text(duration, x, y - 0.22, 25, WHITE, maxW)
        );
    }

    function message(top, bottom = "", color = WHITE) {
        const compact = bottom === "";

        const parts = [
            rect(panelW * 0, panelY, panelW, panelH, BORDER, PANEL, 0.98),
            text(
                top,
                0,
                panelY + (compact ? 0 : P ? 0.35 : 0.21),
                compact ? 35 : 30,
                color,
                panelW - 0.55
            )
        ];

        if (!compact) {
            parts.push(
                text(
                    bottom,
                    0,
                    panelY - (P ? 0.31 : 0.24),
                    26,
                    WHITE,
                    panelW - 0.55
                )
            );
        }

        return group(...parts);
    }

    function pulse(m, color = GOLD) {
        return new M.Indicate(m, {
            color,
            scaleFactor: 1.045,
            duration: 0.85
        });
    }

    async function change(add = [], remove = [], accents = []) {
        const animations = [];

        for (const m of remove) {
            if (m && visible.has(m)) {
                animations.push(
                    new M.FadeOut(m, { duration: 0.40 })
                );
                visible.delete(m);
            }
        }

        for (const m of add) {
            if (m && !visible.has(m)) {
                animations.push(
                    new M.FadeIn(m, { duration: 0.48 })
                );
                visible.add(m);
            }
        }

        for (const m of accents) {
            if (m && visible.has(m) && !add.includes(m)) {
                animations.push(pulse(m));
            }
        }

        if (animations.length) {
            await play(...animations);
        }
    }

    let currentMessage = null;

    async function say(
        top,
        bottom = "",
        color = WHITE,
        accents = [],
        add = [],
        remove = []
    ) {
        const next = message(top, bottom, color);
        const previous = currentMessage;

        currentMessage = next;

        await change(
            [...add, next],
            [...remove, previous],
            accents
        );
    }

    async function highlight(...objects) {
        const animations = objects
            .filter(m => m && visible.has(m))
            .map(m => pulse(m));

        if (animations.length) {
            await play(...animations);
        }
    }

    // ------------------------------------------------------------
    // Prepare the activity-on-arrow network.
    // Events and activity labels are separate Mobjects.
    // No visible object is regrouped during the lesson.
    // ------------------------------------------------------------

    const n1 = eventCircle(1);
    const n2 = eventCircle(2);
    const n3 = eventCircle(3, GREEN);
    const n4 = eventCircle(4);
    const n5 = eventCircle(5);

    const t1 = eventNumber(1);
    const t2 = eventNumber(2);
    const t3 = eventNumber(3);
    const t4 = eventNumber(4);
    const t5 = eventNumber(5);

    const temporaryNumber = eventNumber(4, "?");

    const layoutArrow = arrow(pos[1], pos[2], BLUE);
    const wiringArrow = arrow(pos[2], pos[4], ORANGE);

    const temporaryBenchArrow = bentArrow(
        pos[2],
        pos[3],
        pos[4],
        GREEN
    );

    const benchArrow = arrow(pos[2], pos[3], GREEN);
    const dummyArrow = dashedArrow(pos[3], pos[4], GOLD);
    const inspectionArrow = arrow(pos[4], pos[5], PURPLE);

    const layoutLabel = P
        ? activityLabel("L · Layout", "2 days", 1.55, 3.72, BLUE, 2.15)
        : activityLabel("L · Layout", "2 days", -4.55, 1.90, BLUE, 2.30);

    const wiringLabel = P
        ? activityLabel("W · Wiring", "4 days", 1.55, 0.72, ORANGE, 2.25)
        : activityLabel("W · Wiring", "4 days", -0.38, 1.90, ORANGE, 3.0);

    const benchLabel = P
        ? activityLabel("B · Benches", "3 days", -2.50, 1.55, GREEN, 2.35)
        : activityLabel("B · Benches", "3 days", -2.35, -1.10, GREEN, 2.8);

    const inspectionLabel = P
        ? activityLabel("I · Inspection", "1 day", 1.65, -2.57, PURPLE, 2.75)
        : activityLabel("I · Inspection", "1 day", 4.03, 1.90, PURPLE, 2.85);

    const dummyName = P
        ? text("Dummy", -2.05, -1.52, 29, GOLD, 2.25)
        : text("Dummy", 2.30, -0.90, 29, GOLD, 2.20);

    const dummyDuration = P
        ? text("0 days", -2.05, -1.94, 26, GOLD, 2.20)
        : text("0 days", 2.30, -1.30, 26, GOLD, 2.20);

    const day1 = eventTime(1, 0);
    const day2 = eventTime(2, 2);
    const day3 = eventTime(3, 5);
    const day4 = eventTime(4, 6);
    const day5 = eventTime(5, 7);

    const temporarySketch = [
        layoutArrow,
        wiringArrow,
        temporaryBenchArrow,
        inspectionArrow,
        n1, n2, n4, n5,
        t1, t2, temporaryNumber, t5,
        layoutLabel,
        wiringLabel,
        benchLabel,
        inspectionLabel
    ];

    // ------------------------------------------------------------
    // 0–11: Give each real activity a distinct event pair.
    // ------------------------------------------------------------

    await until(S(0));

    await say(
        "Activity on arrow",
        "Temporary drawing",
        WHITE,
        [],
        temporarySketch
    );

    await until(S(1));
    await say(
        "Keep the original waiting rules",
        "Layout first · Inspection last",
        WHITE,
        [layoutLabel, inspectionLabel]
    );

    await until(S(2));
    await say(
        "Each activity needs its own event pair",
        "W and B must be identified separately",
        GOLD,
        [wiringArrow, temporaryBenchArrow]
    );

    await until(S(3));
    await highlight(wiringArrow, wiringLabel);

    await until(S(4));
    await highlight(n2, t2, wiringArrow);

    await until(S(5));
    await say(
        "Wiring: 2 → 4",
        "The orange activity ends at event 4",
        ORANGE,
        [wiringLabel],
        [t4],
        [temporaryNumber]
    );

    await until(S(6));
    await highlight(temporaryBenchArrow, benchLabel);

    await until(S(7));
    await highlight(n2, t2, benchLabel);

    await until(S(8));
    await say(
        "Benches: 2 → 3",
        "Give the green activity a separate ending",
        GREEN,
        [benchLabel],
        [benchArrow, n3, t3],
        [temporaryBenchArrow]
    );

    await until(S(9));
    await say(
        "Wiring: 2 → 4",
        "Four days of electrical work",
        ORANGE,
        [wiringArrow, t2, t4]
    );

    await until(S(10));
    await say(
        "Benches: 2 → 3",
        "Three days of installation work",
        GREEN,
        [benchArrow, t2, t3]
    );

    await until(S(11));
    await say(
        "W: (2, 4)     B: (2, 3)",
        "Different event pairs",
        WHITE,
        [wiringLabel, benchLabel]
    );

    // ------------------------------------------------------------
    // 12–17: Discover the missing dependency.
    // ------------------------------------------------------------

    await until(S(12));
    await say(
        "Is the drawing complete?",
        "Check the inspection rule",
        GOLD,
        [n4, n3]
    );

    await until(S(13));
    await highlight(inspectionLabel, inspectionArrow);

    await until(S(14));
    await say(
        "Inspection starts at event 4",
        "I: 4 → 5",
        PURPLE,
        [n4, t4, inspectionArrow]
    );

    await until(S(15));
    await say(
        "Only wiring enters event 4",
        "One required arrival is missing",
        ORANGE,
        [wiringArrow, n4]
    );

    await until(S(16));

    const missingX = P ? -1.15 : 1.25;
    const missingY = P ? -0.55 : -0.15;

    const missingMarker = group(
        circle(missingX, missingY, 0.31, RED, DARK, 1),
        text("!", missingX, missingY, 34, RED, 0.34)
    );

    await say(
        "Missing waiting rule",
        "Inspection must also wait for the benches",
        RED,
        [n3, inspectionLabel],
        [missingMarker]
    );

    await until(S(17));
    await say(
        "Restore the missing relationship",
        "Event 4 must wait for event 3",
        GOLD,
        [n3, n4, missingMarker]
    );

    // ------------------------------------------------------------
    // 18–24: Introduce the zero-duration dummy activity.
    // ------------------------------------------------------------

    await until(S(18));
    await say(
        "Add a dashed arrow: 3 → 4",
        "Restore the original dependency",
        GOLD,
        [t3, t4],
        [dummyArrow],
        [missingMarker]
    );

    await until(S(19));
    await say(
        "No additional laboratory work",
        "The dashed arrow represents a relationship",
        GOLD,
        [dummyArrow]
    );

    await until(S(20));
    await say(
        "Event 3 must happen before event 4",
        "The inspection must wait for the benches",
        GOLD,
        [n3, dummyArrow, n4]
    );

    await until(S(21));
    await say(
        "Duration = 0 days",
        "No additional working time",
        GOLD,
        [dummyArrow],
        [dummyDuration]
    );

    await until(S(22));
    await say(
        "Dummy activity",
        "A zero-duration waiting relationship",
        GOLD,
        [dummyArrow, dummyDuration],
        [dummyName]
    );

    await until(S(23));
    await say(
        "A required relationship",
        "Not a real job",
        GOLD,
        [dummyName, dummyArrow]
    );

    await until(S(24));
    await say(
        "No workers · No extra working time",
        "The waiting rule is preserved",
        WHITE,
        [dummyDuration, dummyName]
    );

    // ------------------------------------------------------------
    // 25–30: Read the completed five-event network.
    // ------------------------------------------------------------

    await until(S(25));
    await say(
        "Correct activity-on-arrow network",
        "Four real activities · One dummy activity",
        WHITE,
        [dummyArrow]
    );

    await until(S(26));
    await say(
        "L: 1 → 2",
        "Layout · 2 days",
        BLUE,
        [layoutArrow, layoutLabel, t1, t2]
    );

    await until(S(27));
    await say(
        "W: 2 → 4",
        "Wiring · 4 days",
        ORANGE,
        [wiringArrow, wiringLabel, t2, t4]
    );

    await until(S(28));
    await say(
        "B: 2 → 3",
        "Benches · 3 days",
        GREEN,
        [benchArrow, benchLabel, t2, t3]
    );

    await until(S(29));
    await say(
        "Dummy: 3 → 4",
        "Required relationship · 0 days",
        GOLD,
        [dummyArrow, dummyName, dummyDuration]
    );

    await until(S(30));
    await say(
        "I: 4 → 5",
        "Inspection · 1 day",
        PURPLE,
        [inspectionArrow, inspectionLabel, t4, t5]
    );

    // ------------------------------------------------------------
    // 31–38: Calculate the first three earliest event times.
    // ------------------------------------------------------------

    await until(S(31));
    await say(
        "Calculate the earliest event times",
        "Follow the arrows from the beginning",
        WHITE,
        [n1, layoutArrow]
    );

    await until(S(32));
    await say(
        "Event 1: Day 0",
        "The project begins",
        GOLD,
        [n1],
        [day1]
    );

    await until(S(33));
    await say(
        "Layout takes 2 days",
        "Start at day 0",
        BLUE,
        [day1, layoutLabel]
    );

    await until(S(34));
    await say(
        "0 + 2 = 2",
        "Starting time + duration",
        BLUE,
        [day1, layoutArrow]
    );

    await until(S(35));
    await say(
        "Event 2: Day 2",
        "Layout is complete",
        GOLD,
        [n2],
        [day2]
    );

    await until(S(36));
    await say(
        "Benches take 3 days",
        "Start at day 2",
        GREEN,
        [day2, benchLabel]
    );

    await until(S(37));
    await say(
        "2 + 3 = 5",
        "Starting time + duration",
        GREEN,
        [day2, benchArrow]
    );

    await until(S(38));
    await say(
        "Event 3: Day 5",
        "The laboratory benches are ready",
        GOLD,
        [n3],
        [day3]
    );

    // ------------------------------------------------------------
    // 39–41: YOUR TURN.
    // The answer remains hidden throughout the seven-second silence.
    // ------------------------------------------------------------

    const questionX = P ? 1.03 : pos[4][0];
    const questionY = P ? pos[4][1] : pos[4][1] - 0.80;

    const unknownDay4 = group(
        rect(
            questionX,
            questionY,
            1.18,
            0.44,
            GOLD,
            DARK,
            0.96
        ),
        text("Day ?", questionX, questionY, 26, GOLD, 1.03)
    );

    await until(S(39));
    await say(
        "YOUR TURN",
        "When can event 4 happen?",
        GOLD,
        [n4],
        [unknownDay4]
    );

    await until(S(40));
    await say(
        "Compare the two arrivals",
        "Through wiring · Through the dummy",
        WHITE,
        [wiringArrow, dummyArrow]
    );

    const cardX = 0;
    const cardY = panelY;

    const ringX = P ? 2.60 : 4.90;
    const ringY = cardY;
    const ringR = P ? 0.47 : 0.38;
    const cardTextX = P ? -0.48 : -0.70;

    const turnCard = group(
        rect(cardX, cardY, panelW, panelH, GOLD, PANEL, 1),

        text(
            "YOUR TURN",
            cardTextX,
            cardY + (P ? 0.52 : 0.31),
            24,
            GOLD,
            panelW - 2.10
        ),

        text(
            "Calculate both arrival times.",
            cardTextX,
            cardY + (P ? 0.02 : 0),
            30,
            WHITE,
            panelW - 2.25
        ),

        text(
            "Choose the larger one.",
            cardTextX,
            cardY - (P ? 0.46 : 0.32),
            27,
            WHITE,
            panelW - 2.25
        ),

        circle(ringX, ringY, ringR, BORDER, DARK, 0.75),

        text(
            "?",
            ringX,
            ringY,
            30,
            GOLD,
            ringR * 1.10
        )
    );

    const countdown = [];

    for (let j = 0; j < 7; j++) {
        const theta = Math.PI / 2 - j * 2 * Math.PI / 7;

        const d = new M.Dot({
            radius: P ? 0.062 : 0.052,
            color: GOLD
        });

        d.moveTo(v(
            ringX + ringR * Math.cos(theta),
            ringY + ringR * Math.sin(theta)
        ));

        countdown.push(d);
    }

    await until(S(41));

    await change(
        [turnCard, ...countdown],
        [currentMessage]
    );

    currentMessage = null;

    const pauseDuration = E(41) - S(41);

    for (let j = 0; j < countdown.length; j++) {
        const target =
            S(41) +
            pauseDuration * (j + 1) / countdown.length -
            0.25;

        await until(target);

        if (visible.has(countdown[j])) {
            await play(
                new M.FadeOut(countdown[j], {
                    duration: 0.18
                })
            );

            visible.delete(countdown[j]);
        }
    }

    await until(E(41));

    // ------------------------------------------------------------
    // 42–49: Compare the two incoming arrival times.
    // ------------------------------------------------------------

    await until(S(42));
    await say(
        "Two arrows enter event 4",
        "Wiring and the dummy activity",
        WHITE,
        [wiringArrow, dummyArrow, n4],
        [],
        [turnCard]
    );

    await until(S(43));
    await say(
        "Wiring arrival: 2 + 4",
        "Day 2 plus four days of work",
        ORANGE,
        [day2, wiringLabel]
    );

    await until(S(44));

    const arrivalW = P
        ? text("Arrival: 6", 1.54, -0.34, 27, ORANGE, 2.30)
        : text("Arrival: 6", -0.35, 0.60, 26, ORANGE, 2.20);

    await say(
        "2 + 4 = 6",
        "Wiring reaches event 4 at day 6",
        ORANGE,
        [wiringArrow],
        [arrivalW]
    );

    await until(S(45));
    await say(
        "Dummy arrival: 5 + 0",
        "Event 3 happens at day 5",
        GOLD,
        [day3, dummyDuration]
    );

    await until(S(46));

    const arrivalD = P
        ? text("Arrival: 5", -2.05, -2.39, 27, GOLD, 2.20)
        : text("Arrival: 5", 2.30, -1.76, 26, GOLD, 2.10);

    await say(
        "5 + 0 = 5",
        "The dummy adds no working time",
        GOLD,
        [dummyArrow, day3],
        [arrivalD]
    );

    await until(S(47));
    await say(
        "Both arrivals are required",
        "Event 4 cannot happen before either arrival",
        WHITE,
        [arrivalW, arrivalD, n4]
    );

    await until(S(48));
    await say(
        "max(6, 5) = 6",
        "Choose the larger arrival time",
        GOLD,
        [arrivalW, arrivalD]
    );

    await until(S(49));
    await say(
        "Event 4: Day 6",
        "Both required activities are complete",
        GOLD,
        [n4],
        [day4],
        [unknownDay4, arrivalW, arrivalD]
    );

    // ------------------------------------------------------------
    // 50–55: Calculate the project finish and interpret it.
    // ------------------------------------------------------------

    await until(S(50));
    await say(
        "Inspection can begin",
        "Starting time = Day 6",
        PURPLE,
        [day4, inspectionArrow, inspectionLabel]
    );

    await until(S(51));
    await say(
        "6 + 1 = 7",
        "Starting time + inspection duration",
        PURPLE,
        [day4, inspectionLabel]
    );

    await until(S(52));
    await say(
        "Event 5: Day 7",
        "The laboratory is ready",
        GOLD,
        [n5],
        [day5]
    );

    await until(S(53));
    await say(
        "PROJECT FINISH: 7 DAYS",
        "The original completion time is unchanged",
        GOLD,
        [day5, n5]
    );

    await until(S(54));
    await say(
        "Dummy duration = 0 days",
        "No additional work was introduced",
        GOLD,
        [dummyArrow, dummyDuration]
    );

    await until(S(55));
    await say(
        "The waiting rule is now explicit",
        "Inspection waits for wiring and benches",
        WHITE,
        [wiringArrow, dummyArrow, inspectionLabel]
    );

    // ------------------------------------------------------------
    // 56–58: Reinforce the essential conceptual distinction.
    // ------------------------------------------------------------

    await until(S(56));
    await say(
        "Zero duration does not mean no dependency",
        "Never ignore the dashed arrow",
        GOLD,
        [dummyDuration, dummyArrow]
    );

    await until(S(57));
    await say(
        "0 days of work",
        "The waiting relationship still matters",
        GOLD,
        [dummyArrow, n3, n4]
    );

    await until(S(58));
    await say(
        "DUMMY ACTIVITY",
        "Adds a relationship, not working time",
        GOLD,
        [dummyName, dummyArrow, dummyDuration]
    );

    // ------------------------------------------------------------
    // 59: Compare with the equivalent activity-on-node network.
    // Keep the same activity colors and the same completion time.
    // ------------------------------------------------------------

    const aonPos = P
        ? {
            L: v(0, 4.35),
            W: v(-1.90, 1.68),
            B: v(1.90, 1.68),
            I: v(0, -1.12)
        }
        : {
            L: v(-4.75, 0.35),
            W: v(0, 1.65),
            B: v(0, -1.05),
            I: v(4.75, 0.35)
        };

    const nodeW = P ? 2.95 : 3.05;
    const nodeH = P ? 1.75 : 1.65;

    function jobNode(key, name, duration, schedule, color) {
        const p = aonPos[key];

        return group(
            rect(p[0], p[1], nodeW, nodeH, color, DARK, 1),

            text(
                `${key} · ${name}`,
                p[0],
                p[1] + 0.42,
                30,
                color,
                nodeW - 0.24
            ),

            text(
                duration,
                p[0],
                p[1] - 0.02,
                27,
                WHITE,
                nodeW - 0.24
            ),

            text(
                schedule,
                p[0],
                p[1] - 0.45,
                25,
                GOLD,
                nodeW - 0.24
            )
        );
    }

    function boxBoundary(a, b) {
        const u = unit(a, b);

        const tx = Math.abs(u[0]) > 0.0001
            ? nodeW / (2 * Math.abs(u[0]))
            : Infinity;

        const ty = Math.abs(u[1]) > 0.0001
            ? nodeH / (2 * Math.abs(u[1]))
            : Infinity;

        const distance = Math.min(tx, ty) + 0.08;

        return v(
            a[0] + u[0] * distance,
            a[1] + u[1] * distance
        );
    }

    function jobDependency(a, b) {
        const s = boxBoundary(a, b);
        const e = boxBoundary(b, a);

        return group(
            line(s, e, MUTED, 3),
            arrowHead(s, e, MUTED, 0.22)
        );
    }

    const aonLW = jobDependency(aonPos.L, aonPos.W);
    const aonLB = jobDependency(aonPos.L, aonPos.B);
    const aonWI = jobDependency(aonPos.W, aonPos.I);
    const aonBI = jobDependency(aonPos.B, aonPos.I);

    const aonL = jobNode(
        "L",
        "Layout",
        "2 days",
        "Day 0 → 2",
        BLUE
    );

    const aonW = jobNode(
        "W",
        "Wiring",
        "4 days",
        "Day 2 → 6",
        ORANGE
    );

    const aonB = jobNode(
        "B",
        "Benches",
        "3 days",
        "Day 2 → 5",
        GREEN
    );

    const aonI = jobNode(
        "I",
        "Inspection",
        "1 day",
        "Day 6 → 7",
        PURPLE
    );

    const aonTitle = text(
        "Activity on node",
        0,
        P ? 5.55 : 2.76,
        29,
        MUTED,
        P ? 6.75 : 10.0
    );

    const aonResult = P
        ? group(
            text("SAME PROJECT", 0, -3.15, 28, MUTED, 6.4),
            text("7 DAYS", 0, -3.85, 48, GOLD, 6.3)
        )
        : null;

    const aonObjects = [
        aonLW,
        aonLB,
        aonWI,
        aonBI,
        aonL,
        aonW,
        aonB,
        aonI,
        aonTitle
    ];

    if (aonResult) {
        aonObjects.push(aonResult);
    }

    await until(S(59));

    const completedAOA = [...visible].filter(
        m => m !== currentMessage
    );

    await say(
        "Both methods describe the same project",
        "Activity on node · Activity on arrow · 7 days",
        GOLD,
        [],
        aonObjects,
        completedAOA
    );

    // ------------------------------------------------------------
    // 60: Return to the corrected arrow network for the transition.
    // ------------------------------------------------------------

    await until(S(60));

    await say(
        "Same waiting rules. Same finish time.",
        "Next: apply both methods to another project",
        WHITE,
        [],
        completedAOA,
        aonObjects
    );

    await until(Math.max(S(60), E(60) - 0.60));

    const remaining = [...visible];

    if (remaining.length) {
        await play(
            ...remaining.map(
                m => new M.FadeOut(m, { duration: 0.50 })
            )
        );

        visible.clear();
    }
}
