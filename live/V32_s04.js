// STEP 04
export default async function (L) {
    const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

    // V32 · Step 04: Put Activities on Arrows.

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

    async function setNote(str, color = GOLD, highlight = [], size = null) {
        const next = footer(str, color, size);
        await change([next], note ? [note] : [], highlight);
        note = next;
    }

    async function setTitle(str, color = WHITE, highlight = []) {
        const next = heading(str, color);
        await change([next], title ? [title] : [], highlight);
        title = next;
    }

    // ------------------------------------------------------------
    // ACTIVITY-ON-NODE NETWORK (recalled)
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

    function diamondNetwork() {
        const positions = P
            ? [[0, 3.25], [-2.03, 0], [2.03, 0], [0, -3.25]]
            : [[-4.65, 0], [0, 1.45], [0, -1.45], [4.65, 0]];
        const w = P ? 2.75 : 2.65;
        const h = P ? 2.05 : 1.85;
        const cards = jobs.map((job, i) => jobCard(job, positions[i][0], positions[i][1], w, h));
        const [a, b, c, d] = cards;
        const edges = {
            LW: dependency(a, b, BLUE),
            LB: dependency(a, c, BLUE),
            WI: dependency(b, d, ORANGE),
            BI: dependency(c, d, GREEN)
        };
        return {
            cards,
            edges,
            all: [edges.LW, edges.LB, edges.WI, edges.BI, ...cards.map(k => k.object)]
        };
    }

    const aon = diamondNetwork();
    const aonEdges = [aon.edges.LW, aon.edges.LB, aon.edges.WI, aon.edges.BI];
    const aonCards = aon.cards.map(k => k.object);

    // 0: Look again at our laboratory network.
    await until(S(0));
    title = heading("Our laboratory network");
    await change([title, ...aon.all]);

    // 1: We placed each activity inside a node.
    await until(S(1));
    await setNote("Activity on node: each activity in a box", CYAN, aonCards, P ? 23 : 31);

    // 2: But there is another way to draw the same project.
    await until(S(2));
    await setNote("Another way to draw the same project", WHITE, [], P ? 24 : 31);

    // 3: Why learn another drawing?
    await until(S(3));
    await setTitle("Why learn another drawing?", GOLD);

    // 4: Because both methods appear in lessons, textbooks and exams.
    await until(S(4));
    await setNote("Both methods: lessons, textbooks, exams", GOLD, [], P ? 23 : 31);

    // 5: Understanding both will help us read different project plans.
    await until(S(5));
    await setNote("Read different project plans", GREEN, aonEdges, P ? 26 : 32);

    // 6: Let us start with the blue layout activity.
    await until(S(6));
    await setNote("Start with L · Layout · 2 days", BLUE, [aon.cards[0].object], P ? 26 : 32);

    // ------------------------------------------------------------
    // ACTIVITY-ON-ARROW SKETCH
    // ------------------------------------------------------------

    const R = 0.47;
    const EV = P
        ? [[0, 3.9], [0, 1.75], [0, -1.85], [0, -3.85]]
        : [[-5.6, 0], [-2.6, 0], [2.1, 0], [5.3, 0]];
    const ev = EV.map(p => ({ x: p[0], y: p[1], r: R }));

    function towards(from, to, dist) {
        const dx = to[0] - from[0];
        const dy = to[1] - from[1];
        const len = Math.hypot(dx, dy);
        return [from[0] + dx / len * dist, from[1] + dy / len * dist];
    }

    function straight(a, b, color) {
        const s = towards([a.x, a.y], [b.x, b.y], a.r + 0.05);
        const e = towards([b.x, b.y], [a.x, a.y], b.r + 0.05);
        return arrow(s, e, color, 3.5);
    }

    function bent(a, apex, b, color) {
        const s = towards([a.x, a.y], apex, a.r + 0.05);
        const e = towards([b.x, b.y], apex, b.r + 0.05);
        return group(line(s, apex, color, 3.5), arrow(apex, e, color, 3.5));
    }

    function disk(i) {
        return circle(R, ev[i].x, ev[i].y, CYAN, PANEL, 1);
    }

    function numeral(i) {
        return text(i + 1, P ? 31 : 32, WHITE, ev[i].x, ev[i].y);
    }

    function dayLabel(i, day) {
        return P
            ? text(`Day ${day}`, 22, GOLD, ev[i].x + 1.05, ev[i].y)
            : text(`Day ${day}`, 23, GOLD, ev[i].x, ev[i].y - R - 0.28);
    }

    // Arrow labels: name, then duration below it.
    function nameAt(str, color, x, y) {
        return text(str, P ? 32 : 34, color, x, y);
    }
    function durAt(str, color, x, y) {
        return text(str, P ? 22 : 24, color, x, y);
    }

    const apexW = P ? [-2.0, -0.05] : [-0.25, 1.35];
    const apexB = P ? [2.0, -0.05] : [-0.25, -1.35];

    const arrowL = straight(ev[0], ev[1], BLUE);
    const nameL = P ? nameAt("L", BLUE, -0.75, 2.98) : nameAt("L", BLUE, -4.1, 0.66);
    const durL = P ? durAt("2 days", BLUE, -0.75, 2.6) : durAt("2 days", BLUE, -4.1, 0.3);

    const disk1 = disk(0);
    const disk2 = disk(1);
    const disk3 = disk(2);
    const disk4 = disk(3);
    const num1 = numeral(0);
    const num2 = numeral(1);
    const num3 = numeral(2);
    const num4 = numeral(3);

    const day0 = dayLabel(0, 0);
    const day2 = dayLabel(1, 2);
    const day6 = dayLabel(2, 6);
    const day7 = dayLabel(3, 7);

    const arrowW = bent(ev[1], apexW, ev[2], ORANGE);
    const nameW = P ? nameAt("W", ORANGE, -2.75, 0.2) : nameAt("W", ORANGE, -0.25, 1.98);
    const durW = P ? durAt("4 days", ORANGE, -2.75, -0.18) : durAt("4 days", ORANGE, -0.25, 1.66);
    const labelW = group(nameW, durW);

    const arrowB = bent(ev[1], apexB, ev[2], GREEN);
    const nameB = P ? nameAt("B", GREEN, 2.75, 0.2) : nameAt("B", GREEN, -0.25, -1.62);
    const durB = P ? durAt("3 days", GREEN, 2.75, -0.18) : durAt("3 days", GREEN, -0.25, -1.95);
    const labelB = group(nameB, durB);

    const arrowI = straight(ev[2], ev[3], PURPLE);
    const nameI = P ? nameAt("I", PURPLE, -0.75, -2.68) : nameAt("I", PURPLE, 3.7, 0.66);
    const durI = P ? durAt("1 day", PURPLE, -0.75, -3.05) : durAt("1 day", PURPLE, 3.7, 0.3);
    const labelI = group(nameI, durI);

    const tagW = P
        ? text("day 6", 22, ORANGE, -1.75, -1.35)
        : text("day 6", 24, ORANGE, 1.65, 0.95);
    const tagB = P
        ? text("day 5", 22, GREEN, 1.75, -1.35)
        : text("day 5", 24, GREEN, 1.65, -0.95);

    const sketchX = P ? -2.6 : 5.3;
    const sketchY = P ? 3.9 : 1.75;
    const sketchTag = group(
        rect(P ? 1.6 : 2.0, 0.48, sketchX, sketchY, GOLD, PANEL, 1),
        text("SKETCH", P ? 22 : 24, GOLD, sketchX, sketchY)
    );

    function pairCard(str, color, x, y) {
        return group(
            rect(2.6, 0.46, x, y, RED, PANEL, 1),
            text(str, P ? 23 : 24, color, x, y)
        );
    }
    const cardX = P ? 2.55 : 4.85;
    const cardW = pairCard("W: event 2 → 3", ORANGE, cardX, P ? 3.1 : -1.4);
    const cardB = pairCard("B: event 2 → 3", GREEN, cardX, P ? 2.5 : -1.98);

    // 7: Instead of putting L inside a box, we put L above an arrow.
    await until(S(7));
    title = heading("Activities on arrows", CYAN);
    note = footer("L sits on an arrow, not in a box", BLUE, P ? 25 : 32);
    await replaceAll([title, arrowL, nameL, note]);

    // 8: The arrow represents the layout work.
    await until(S(8));
    await setNote("The arrow = the layout work", BLUE, [arrowL]);

    // 9: We write its duration, two days, below its name.
    await until(S(9));
    await change([durL], [], [nameL]);

    // 10: At the beginning of this arrow, we draw a circle.
    await until(S(10));
    await change([disk1]);

    // 11: At the end, we draw another circle.
    await until(S(11));
    await change([disk2]);

    // 12: Each circle represents a moment in the project.
    await until(S(12));
    await setNote("A circle = a moment in the project", WHITE, [disk1, disk2], P ? 25 : 32);

    // 13: We call this moment an event.
    await until(S(13));
    await setNote("This moment is called an EVENT", CYAN, [], P ? 27 : 34);

    // 14: An event marks something starting or finishing.
    await until(S(14));
    await setNote("An event: something starts or finishes", CYAN, [disk1, disk2], P ? 24 : 31);

    // 15: The event itself does not take any time.
    await until(S(15));
    await setNote("An event takes 0 days", GOLD, [], P ? 30 : 36);

    // 16: The work happens along the arrow between two events.
    await until(S(16));
    await setNote("The work happens along the arrow", BLUE, [arrowL], P ? 26 : 32);

    // 17: Look at the first circle.
    await until(S(17));
    await pulse(disk1);

    // 18: This event marks the beginning of the project.
    await until(S(18));
    await setNote("First event: the project begins", WHITE, [disk1], P ? 26 : 32);

    // 19: We give it the number one.
    await until(S(19));
    await change([num1]);

    // 20: The next circle marks the end of the layout.
    await until(S(20));
    await setNote("Next event: the layout is finished", WHITE, [disk2], P ? 25 : 32);

    // 21: We give it the number two.
    await until(S(21));
    await change([num2]);

    // 22: Activity L connects event one to event two.
    await until(S(22));
    await setNote("L connects event 1 to event 2", BLUE, [arrowL, nameL], P ? 26 : 33);

    // 23: The layout still takes two days.
    await until(S(23));
    await pulse(durL);

    // 24: So event one happens at day zero.
    await until(S(24));
    await setNote("Event 1: day 0", GOLD, [], P ? 32 : 37);
    await change([day0], [], [num1]);

    // 25: Zero plus two equals two.
    await until(S(25));
    await setNote("0 + 2 = 2", GOLD, [durL], P ? 40 : 44);

    // 26: Event two can happen at day two.
    await until(S(26));
    await change([day2], [], [num2]);

    // 27: Now both teams can begin their work.
    await until(S(27));
    await setNote("Event 2: wiring and benches can begin", GREEN, [disk2], P ? 24 : 31);

    // 28: Let us first make a simple sketch of these two activities.
    await until(S(28));
    const sketchTitle = heading("A first sketch", GOLD);
    await change([sketchTitle, sketchTag], [title]);
    title = sketchTitle;

    // 29: Draw the wiring arrow leaving event two.
    await until(S(29));
    await change([arrowW, labelW]);

    // 30: Then draw the benches arrow leaving event two.
    await until(S(30));
    await change([arrowB, labelB]);

    // 31: For now, let both arrows arrive at one shared event.
    await until(S(31));
    await change([disk3, num3]);

    // 32: This shared event represents the moment when both activities are ready.
    await until(S(32));
    await setNote("Event 3: wiring AND benches ready", WHITE, [disk3], P ? 25 : 32);

    // 33: The wiring reaches it at day six.
    await until(S(33));
    await change([tagW], [], [arrowW]);

    // 34: The benches reach it at day five.
    await until(S(34));
    await change([tagB], [], [arrowB]);

    // 35: The event must wait until day six, because both activities are required.
    await until(S(35));
    await setNote("Wait for the later one: day 6", GOLD, [], P ? 27 : 34);
    await change([day6], [], [tagW]);

    // 36: Then the inspection arrow leaves that shared event.
    await until(S(36));
    await change([arrowI, labelI, disk4, num4]);

    // 37: It takes one day and finishes at day seven.
    await until(S(37));
    await setNote("6 + 1 = 7", GOLD, [], P ? 40 : 44);
    await change([day7], [], [disk4]);

    // 38: This way of drawing work is called activity on arrow.
    await until(S(38));
    await setTitle("Activity on Arrow", CYAN);

    // 39: The arrows represent activities, and the circles represent events.
    await until(S(39));
    await setNote(
        "Arrows = activities   Circles = events",
        WHITE,
        [arrowL, arrowW, arrowB, arrowI],
        P ? 23 : 31
    );

    // 40: Our sketch shows the correct waiting rule.
    await until(S(40));
    await setNote("Correct rule: event 3 waits until day 6", GREEN, [day6], P ? 23 : 31);

    // 41: But it has one drawing problem that we still need to fix.
    await until(S(41));
    await setNote("But one drawing problem remains", RED, [sketchTag], P ? 26 : 32);

    // 42: Look carefully at the wiring arrow and the benches arrow.
    await until(S(42));
    await pulse(arrowW, arrowB);

    // 43: They have the same starting event and the same ending event.
    await until(S(43));
    await change([cardW, cardB], [], [num2, num3]);

    // 44: In the standard method, two different activities must not share both event numbers.
    await until(S(44));
    await setNote("Two activities may not share both events", RED, [cardW, cardB], P ? 22 : 30);

    // 45: We need a way to identify each activity separately.
    await until(S(45));
    await setNote("Each activity needs its own pair of events", GOLD, [labelW, labelB], P ? 22 : 30);

    // 46: Next, we will fix the drawing without changing the actual project.
    await until(S(46));
    await setNote("Next: fix the drawing, same project", CYAN, [], P ? 25 : 32);

    await until(Math.max(S(46), E(46) - 0.65));
    await change([], Array.from(live));
}
