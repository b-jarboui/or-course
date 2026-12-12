// STEP 08
export default async function (L) {
    const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

    // V34 — Calculate the Printing Probability
    // Designed for both landscape and portrait.
    // Runtime verification requires the project's local lesson engine.

    const WHITE = "#F1F5F9";
    const MUTED = "#94A3B8";
    const BLUE = "#38BDF8";
    const GOLD = "#FBBF24";
    const GREEN = "#4ADE80";
    const ORANGE = "#FB923C";
    const PINK = "#F472B6";
    const BORDER = "#334155";
    const PANEL = "#142338";

    const kx = P ? 0.56 : 1;
    const ky = P ? 1.72 : 1;

    const pos = (x, y) => [x * kx, y * ky, 0];

    function text(value, x, y, size = 32, color = WHITE) {
        const obj = new M.Text({
            text: value,
            fontSize: size * (P ? 0.82 : 1),
            color
        });
        obj.moveTo(pos(x, y));
        return obj;
    }

    function rect(x, y, w, h, color = BORDER, fill = PANEL, opacity = 0.8) {
        const obj = new M.Rectangle({
            width: w * kx,
            height: h * ky,
            color,
            strokeWidth: 2
        });
        obj.setFill(fill, opacity);
        obj.moveTo(pos(x, y));
        return obj;
    }

    function line(x1, y1, x2, y2, color = MUTED, width = 3) {
        return new M.Line({
            start: pos(x1, y1),
            end: pos(x2, y2),
            color,
            strokeWidth: width
        });
    }

    function dot(x, y, radius, color) {
        const obj = new M.Circle({
            radius: radius * (P ? 0.85 : 1),
            color,
            strokeWidth: 1
        });
        obj.setFill(color, 1);
        obj.moveTo(pos(x, y));
        return obj;
    }

    const group = (...objects) => new M.VGroup(...objects);

    const enter = (...objects) =>
        objects.map(obj => new M.FadeIn(obj, { duration: 0.42 }));

    const leave = (...objects) =>
        objects.map(obj => new M.FadeOut(obj, { duration: 0.32 }));

    function focus(obj, color = GOLD) {
        return new M.Indicate(obj, {
            color,
            scaleFactor: 1.035,
            duration: 0.65
        });
    }

    function card(x, y, w, h, title, value, color) {
        return group(
            rect(x, y, w, h, color),
            text(title, x, y + h * 0.23, 24, MUTED),
            text(value, x, y - h * 0.13, 45, color)
        );
    }

    function bracket(x1, x2, y, color = GOLD) {
        return group(
            line(x1, y, x2, y, color, 3),
            line(x1, y - 0.10, x1, y + 0.10, color, 3),
            line(x2, y - 0.10, x2, y + 0.10, color, 3)
        );
    }

    // ------------------------------------------------------------
    // 0–2. Recall the printing path mean.
    // ------------------------------------------------------------

    const pathHeading = text(
        "PRINTING PATH",
        0, 2.30, 31, BLUE
    );

    const designCard = card(
        -3.85, 0.75, 3.35, 1.65,
        "Design", "1 day", WHITE
    );

    const printingCard = card(
        0, 0.75, 3.35, 1.65,
        "Printing", "6 days", BLUE
    );

    const packingCard = card(
        3.85, 0.75, 3.35, 1.65,
        "Packing", "1 day", WHITE
    );

    const pathConnections = group(
        line(-2.175, 0.75, -1.675, 0.75, BLUE, 4),
        line(1.675, 0.75, 2.175, 0.75, BLUE, 4)
    );

    const meanCalculation = text(
        "1 + 6 + 1",
        0, -0.90, 46, WHITE
    );

    const meanResult = text(
        "Mean = 8 days",
        0, -1.90, 50, BLUE
    );

    const uncertaintyQuestion = text(
        "Standard deviation = ?",
        0, -0.90, 36, GOLD
    );

    await until(S(0));
    await play(
        ...enter(
            pathHeading,
            pathConnections,
            designCard,
            printingCard,
            packingCard,
            meanCalculation
        )
    );

    await until(S(1));
    await play(...enter(meanResult));

    await until(S(2));
    await play(
        ...leave(meanCalculation),
        ...enter(uncertaintyQuestion),
        focus(printingCard, BLUE)
    );

    // ------------------------------------------------------------
    // 3–9. Printing estimates and standard deviation.
    // ------------------------------------------------------------

    const estimatesHeading = text(
        "PRINTING TIME ESTIMATES",
        0, 2.45, 29, BLUE
    );

    const timelineY = 0.65;

    const timeline = group(
        line(-5.45, timelineY, 5.45, timelineY, MUTED, 3),
        line(5.45, timelineY, 5.20, timelineY + 0.12, MUTED, 3),
        line(5.45, timelineY, 5.20, timelineY - 0.12, MUTED, 3),
        text("Days", 5.05, timelineY - 0.42, 22, MUTED)
    );

    function estimateMarker(x, name, number, color) {
        return group(
            line(x, timelineY - 0.17, x, timelineY + 0.42, color, 3),
            dot(x, timelineY, 0.10, color),
            text(name, x, 1.75, 24, color),
            text(number, x, 1.17, 42, WHITE)
        );
    }

    const optimistic = estimateMarker(
        -4.10, "Optimistic", "3", GREEN
    );

    const likely = estimateMarker(
        0, "Most likely", "6", GOLD
    );

    const pessimistic = estimateMarker(
        4.10, "Pessimistic", "9", ORANGE
    );

    const rangeBracket = bracket(-4.10, 4.10, 0.05, GOLD);

    const rangeCalculation = text(
        "9 − 3 = 6 days",
        0, -0.55, 46, GOLD
    );

    const divideCalculation = text(
        "6 ÷ 6",
        0, -1.65, 49, WHITE
    );

    const deviationCalculation = text(
        "6 ÷ 6 = 1 day",
        0, -1.65, 49, BLUE
    );

    const deviationLabel = text(
        "Printing standard deviation = 1 day",
        0, -2.35, 29, BLUE
    );

    await until(S(3));
    await play(
        ...leave(
            pathHeading,
            pathConnections,
            designCard,
            printingCard,
            packingCard,
            meanResult,
            uncertaintyQuestion
        ),
        ...enter(
            estimatesHeading,
            timeline,
            optimistic,
            likely,
            pessimistic
        )
    );

    await until(S(4));
    await play(focus(pessimistic, ORANGE));

    await until(S(5));
    await play(focus(optimistic, GREEN));

    await until(S(6));
    await play(...enter(rangeBracket, rangeCalculation));

    await until(S(7));
    await play(...enter(divideCalculation));

    await until(S(8));
    await play(
        ...leave(divideCalculation),
        ...enter(deviationCalculation)
    );

    await until(S(9));
    await play(
        ...enter(deviationLabel),
        focus(deviationCalculation, BLUE)
    );

    // ------------------------------------------------------------
    // 10–11. Printing activity variance.
    // ------------------------------------------------------------

    const varianceHeading = text(
        "PRINTING VARIANCE",
        0, 2.35, 32, BLUE
    );

    const varianceExplanation = text(
        "Standard deviation × Standard deviation",
        0, 1.57, 30, MUTED
    );

    const squareSize = P ? 2.15 : 1.95;

    const varianceSquare = new M.Rectangle({
        width: squareSize,
        height: squareSize,
        color: BLUE,
        strokeWidth: 3
    });

    varianceSquare.setFill(BLUE, 0.19);
    varianceSquare.moveTo(pos(0, 0.25));

    const halfSquareY = squareSize / (2 * ky);
    const halfSquareX = squareSize / (2 * kx);

    const squareTopLabel = text(
        "1 day", 0, 0.25 + halfSquareY + 0.22,
        25, BLUE
    );

    const squareSideLabel = text(
        "1 day", -halfSquareX - 1.02, 0.25,
        25, BLUE
    );

    const multiplication = text(
        "1 × 1",
        0, 0.25, 46, WHITE
    );

    const varianceResult = text(
        "1 × 1 = 1 day²",
        0, -1.55, 48, BLUE
    );

    const varianceSummary = text(
        "Printing variance = 1 day²",
        0, -2.30, 29, MUTED
    );

    await until(S(10));
    await play(
        ...leave(
            estimatesHeading,
            timeline,
            optimistic,
            likely,
            pessimistic,
            rangeBracket,
            rangeCalculation,
            deviationCalculation,
            deviationLabel
        ),
        ...enter(
            varianceHeading,
            varianceExplanation,
            varianceSquare,
            squareTopLabel,
            squareSideLabel,
            multiplication
        )
    );

    await until(S(11));
    await play(
        ...enter(varianceResult, varianceSummary),
        focus(multiplication, BLUE)
    );

    // ------------------------------------------------------------
    // 12–17. Combine the activity variances along the path.
    // ------------------------------------------------------------

    const pathVarianceHeading = text(
        "VARIANCE OF THE PRINTING PATH",
        0, 2.45, 30, BLUE
    );

    function varianceBlock(x, name, type, color) {
        return group(
            rect(x, 0.90, 3.35, 1.75, color),
            text(name, x, 1.43, 30, WHITE),
            text(type, x, 0.97, 22, MUTED)
        );
    }

    const vDesign = varianceBlock(
        -3.85, "Design", "Fixed duration", BORDER
    );

    const vPrinting = varianceBlock(
        0, "Printing", "Uncertain duration", BLUE
    );

    const vPacking = varianceBlock(
        3.85, "Packing", "Fixed duration", BORDER
    );

    const varianceLinks = group(
        line(-2.175, 0.90, -1.675, 0.90, BLUE, 3),
        line(1.675, 0.90, 2.175, 0.90, BLUE, 3)
    );

    const designZero = text(
        "0", -3.85, 0.38, 43, WHITE
    );

    const printingOne = text(
        "1", 0, 0.38, 43, BLUE
    );

    const packingZero = text(
        "0", 3.85, 0.38, 43, WHITE
    );

    const varianceUnits = text(
        "Activity variances in day²",
        0, -0.22, 24, MUTED
    );

    const varianceAddition = text(
        "0 + 1 + 0",
        0, -0.88, 46, WHITE
    );

    const totalVariance = text(
        "0 + 1 + 0 = 1 day²",
        0, -0.88, 43, BLUE
    );

    const squareRoot = text(
        "√1 = 1",
        0, -1.65, 47, GOLD
    );

    const pathDeviation = text(
        "Path standard deviation = 1 day",
        0, -2.35, 30, BLUE
    );

    await until(S(12));
    await play(
        ...leave(
            varianceHeading,
            varianceExplanation,
            varianceSquare,
            squareTopLabel,
            squareSideLabel,
            multiplication,
            varianceResult,
            varianceSummary
        ),
        ...enter(
            pathVarianceHeading,
            varianceLinks,
            vDesign,
            vPrinting,
            vPacking,
            printingOne
        )
    );

    await until(S(13));
    await play(
        ...enter(designZero, packingZero, varianceUnits)
    );

    await until(S(14));
    await play(...enter(varianceAddition));

    await until(S(15));
    await play(
        ...leave(varianceAddition),
        ...enter(totalVariance)
    );

    await until(S(16));
    await play(...enter(squareRoot));

    await until(S(17));
    await play(
        ...enter(pathDeviation),
        focus(squareRoot, BLUE)
    );

    // ------------------------------------------------------------
    // 18–22. Normal curve and student calculation.
    // Mean = 8 days; standard deviation = 1 day.
    // ------------------------------------------------------------

    const graphHeading = text(
        "PROJECT COMPLETION TIME",
        0, 2.55, 30, BLUE
    );

    const graphLeft = -5.70;
    const graphRight = 5.70;
    const graphBase = -0.25;
    const graphHeight = 2.05;

    const graphMin = 4;
    const graphMax = 12;

    function gx(day) {
        return graphLeft +
            (day - graphMin) /
            (graphMax - graphMin) *
            (graphRight - graphLeft);
    }

    function density(day) {
        return Math.exp(-0.5 * Math.pow(day - 8, 2));
    }

    function gy(day) {
        return graphBase + graphHeight * density(day);
    }

    const curveParts = [];
    const curveSamples = 100;

    for (let j = 0; j < curveSamples; j++) {
        const a = graphMin +
            (graphMax - graphMin) * j / curveSamples;

        const b = graphMin +
            (graphMax - graphMin) * (j + 1) / curveSamples;

        curveParts.push(
            line(gx(a), gy(a), gx(b), gy(b), BLUE, 4)
        );
    }

    const normalCurve = group(...curveParts);

    const axisParts = [
        line(
            graphLeft - 0.15,
            graphBase,
            graphRight + 0.18,
            graphBase,
            MUTED,
            3
        ),
        line(
            graphLeft - 0.15,
            graphBase,
            graphLeft - 0.15,
            graphBase + 2.35,
            MUTED,
            2
        ),
        text(
            "Probability density",
            -3.78, 2.12, 20, MUTED
        ),
        text(
            "Project days",
            4.40, -0.84, 22, MUTED
        )
    ];

    for (let day = 5; day <= 11; day++) {
        axisParts.push(
            line(
                gx(day),
                graphBase - 0.08,
                gx(day),
                graphBase + 0.08,
                MUTED,
                2
            ),
            text(
                String(day),
                gx(day),
                graphBase - 0.30,
                23,
                day === 8 ? BLUE :
                    day === 9 ? GOLD : MUTED
            )
        );
    }

    const graphAxes = group(...axisParts);

    const meanMarker = group(
        line(
            gx(8), graphBase,
            gx(8), gy(8),
            BLUE, 3
        ),
        dot(gx(8), gy(8), 0.075, BLUE),
        text("Mean", gx(8), 2.18, 23, BLUE)
    );

    const deadlineMarker = group(
        line(
            gx(9), graphBase,
            gx(9), 1.95,
            GOLD, 3
        ),
        dot(gx(9), gy(9), 0.075, GOLD),
        text(
            "Deadline: day 9",
            gx(9) + 1.62, 2.02, 24, GOLD
        )
    );

    const meanStat = card(
        -2.85, -1.68, 4.8, 1.22,
        "Path mean", "8 days", BLUE
    );

    const deviationStat = card(
        2.85, -1.68, 4.8, 1.22,
        "Standard deviation", "1 day", BLUE
    );

    const questionPrompt = text(
        "What is the z-score?",
        0, -2.48, 29, GOLD
    );

    await until(S(18));
    await play(
        ...leave(
            pathVarianceHeading,
            varianceLinks,
            vDesign,
            vPrinting,
            vPacking,
            designZero,
            printingOne,
            packingZero,
            varianceUnits,
            totalVariance,
            squareRoot,
            pathDeviation
        ),
        ...enter(
            graphHeading,
            graphAxes,
            normalCurve,
            meanMarker,
            deadlineMarker
        )
    );

    await until(S(19));
    await play(focus(deadlineMarker, GOLD));

    await until(S(20));
    await play(...enter(meanStat, deviationStat));

    await until(S(21));
    await play(...enter(questionPrompt));

    // YOUR TURN card occupies the lower part of the free stage.
    // The normal curve remains visible throughout the seven seconds.

    const turnPanel = rect(
        0, -1.79, 11.25, 1.70,
        GOLD, PANEL, 0.96
    );

    const turnHeading = text(
        "YOUR TURN",
        -0.85, -1.24, 28, GOLD
    );

    const turnEquation = text(
        "z = (9 − 8) ÷ 1 = ?",
        -0.85, -1.80, 43, WHITE
    );

    const turnInstruction = text(
        "Work it out on paper.",
        -0.85, -2.35, 23, MUTED
    );

    const ringCenterX = 4.15;
    const ringCenterY = -1.79;
    const ringRadius = P ? 0.53 : 0.55;

    const ringDots = [];

    for (let j = 0; j < 7; j++) {
        const angle = Math.PI / 2 -
            2 * Math.PI * j / 7;

        const x = ringCenterX +
            ringRadius * Math.cos(angle) / kx;

        const y = ringCenterY +
            ringRadius * Math.sin(angle) / ky;

        ringDots.push(dot(x, y, 0.085, GOLD));
    }

    const ringCenter = text(
        "Think",
        ringCenterX, ringCenterY, 19, WHITE
    );

    await until(S(22));
    await play(
        ...leave(meanStat, deviationStat, questionPrompt),
        ...enter(
            turnPanel,
            turnHeading,
            turnEquation,
            turnInstruction,
            ringCenter,
            ...ringDots
        )
    );

    // Fade one dot per seventh of the pause.
    // All timing uses the narration's actual sentence boundaries.

    const pauseStart = S(22);
    const pauseEnd = E(22);
    const pauseLength = pauseEnd - pauseStart;

    for (let j = 0; j < ringDots.length; j++) {
        const fadeDuration = Math.min(
            0.18,
            pauseLength / 14
        );

        const fadeStart = pauseStart +
            pauseLength * (j + 1) / ringDots.length -
            fadeDuration;

        await until(fadeStart);

        await play(
            new M.FadeOut(ringDots[j], {
                duration: fadeDuration
            })
        );
    }

    await until(pauseEnd);

    // ------------------------------------------------------------
    // 23–27. Reveal the z-score, one operation at a time.
    // ------------------------------------------------------------

    const solutionHeading = text(
        "CALCULATE THE Z-SCORE",
        0, -1.10, 24, GOLD
    );

    const solutionSetup = text(
        "z = (9 − 8) ÷ 1",
        0, -1.84, 45, WHITE
    );

    const distanceBracket = bracket(
        gx(8), gx(9), graphBase + 0.24, GOLD
    );

    const numeratorResult = text(
        "9 − 8 = 1",
        0, -1.84, 47, WHITE
    );

    const divisionResult = text(
        "1 ÷ 1 = 1",
        0, -1.84, 47, WHITE
    );

    const zResult = text(
        "z = 1",
        0, -1.84, 60, GOLD
    );

    const zMeaning = text(
        "One standard deviation above the mean",
        0, -2.47, 28, MUTED
    );

    await until(S(23));
    await play(
        ...leave(
            turnPanel,
            turnHeading,
            turnEquation,
            turnInstruction,
            ringCenter
        ),
        ...enter(solutionHeading, solutionSetup)
    );

    await until(S(24));
    await play(
        ...leave(solutionSetup),
        ...enter(numeratorResult, distanceBracket)
    );

    await until(S(25));
    await play(
        ...leave(numeratorResult),
        ...enter(divisionResult)
    );

    await until(S(26));
    await play(
        ...leave(divisionResult),
        ...enter(zResult)
    );

    await until(S(27));
    await play(
        ...enter(zMeaning),
        focus(distanceBracket, GOLD)
    );

    // ------------------------------------------------------------
    // 28–30. Standard normal table and shaded probability.
    // ------------------------------------------------------------

    const tableHeading = text(
        "STANDARD NORMAL TABLE",
        0, 2.40, 32, BLUE
    );

    const tableSubtitle = text(
        "Probability to the left of z = 1",
        0, 1.67, 30, MUTED
    );

    const tableX = -2.30;
    const valueX = 2.30;
    const tableWidth = 4.40;
    const cellHeight = 1.15;

    const tableHeaderRow = group(
        rect(
            tableX, 0.52,
            tableWidth, cellHeight,
            BORDER, PANEL, 0.95
        ),
        rect(
            valueX, 0.52,
            tableWidth, cellHeight,
            BORDER, PANEL, 0.95
        ),
        text("z", tableX, 0.52, 37, MUTED),
        text("0.00", valueX, 0.52, 37, MUTED)
    );

    const tableRowLabel = group(
        rect(
            tableX, -0.72,
            tableWidth, cellHeight,
            GOLD, PANEL, 0.95
        ),
        text("1.0", tableX, -0.72, 47, GOLD)
    );

    const tableAnswer = group(
        rect(
            valueX, -0.72,
            tableWidth, cellHeight,
            BLUE, BLUE, 0.16
        ),
        text("0.8413", valueX, -0.72, 50, BLUE)
    );

    const lookupExplanation = text(
        "P(Z ≤ 1) = 0.8413",
        0, -1.93, 44, BLUE
    );

    const percentageCalculation = text(
        "0.8413 × 100 = 84.13%",
        0, -1.93, 44, GREEN
    );

    await until(S(28));
    await play(
        ...leave(
            graphHeading,
            graphAxes,
            normalCurve,
            meanMarker,
            deadlineMarker,
            distanceBracket,
            solutionHeading,
            zResult,
            zMeaning
        ),
        ...enter(
            tableHeading,
            tableSubtitle,
            tableHeaderRow,
            tableRowLabel,
            tableAnswer,
            lookupExplanation
        )
    );

    await until(S(29));
    await play(
        ...leave(lookupExplanation),
        ...enter(percentageCalculation),
        focus(tableAnswer, BLUE)
    );

    // Approximate the area under the mathematically defined
    // normal curve with narrow filled strips.
    // The interval extends from project day 4 to day 9.
    // The omitted far-left tail is negligible at this scale.

    const shadedParts = [];
    const shadeSamples = 120;

    for (let j = 0; j < shadeSamples; j++) {
        const a = 4 + 5 * j / shadeSamples;
        const b = 4 + 5 * (j + 1) / shadeSamples;
        const midpoint = (a + b) / 2;

        const h = graphHeight * density(midpoint);

        const strip = new M.Rectangle({
            width: (gx(b) - gx(a)) * kx + 0.002,
            height: h * ky,
            color: BLUE,
            strokeWidth: 0
        });

        strip.setFill(BLUE, 0.40);

        strip.moveTo(
            pos(gx(midpoint), graphBase + h / 2)
        );

        shadedParts.push(strip);
    }

    const probabilityShade = group(...shadedParts);

    // Use fresh graph objects after the table transition.

    const returnCurve = group(
        ...Array.from({ length: curveSamples }, (_, j) => {
            const a = graphMin +
                (graphMax - graphMin) * j / curveSamples;

            const b = graphMin +
                (graphMax - graphMin) * (j + 1) / curveSamples;

            return line(
                gx(a), gy(a),
                gx(b), gy(b),
                BLUE, 4
            );
        })
    );

    const returnAxesParts = [
        line(
            graphLeft - 0.15, graphBase,
            graphRight + 0.18, graphBase,
            MUTED, 3
        ),
        line(
            graphLeft - 0.15, graphBase,
            graphLeft - 0.15, graphBase + 2.35,
            MUTED, 2
        ),
        text("Probability density", -3.78, 2.12, 20, MUTED),
        text("Project days", 4.40, -0.84, 22, MUTED)
    ];

    for (let day = 5; day <= 11; day++) {
        returnAxesParts.push(
            line(
                gx(day), graphBase - 0.08,
                gx(day), graphBase + 0.08,
                MUTED, 2
            ),
            text(
                String(day),
                gx(day), graphBase - 0.30, 23,
                day === 8 ? BLUE :
                    day === 9 ? GOLD : MUTED
            )
        );
    }

    const returnAxes = group(...returnAxesParts);

    const returnMean = group(
        line(
            gx(8), graphBase,
            gx(8), gy(8),
            BLUE, 3
        ),
        text("Mean", gx(8), 2.18, 23, BLUE)
    );

    const returnDeadline = group(
        line(
            gx(9), graphBase,
            gx(9), 1.95,
            GOLD, 3
        ),
        text(
            "Deadline: day 9",
            gx(9) + 1.62, 2.02, 24, GOLD
        )
    );

    const probabilityHeading = text(
        "FINISHING BY DAY 9",
        0, 2.55, 30, BLUE
    );

    const probabilityResult = text(
        "84.13%",
        0, -1.69, 66, GREEN
    );

    const probabilityMeaning = text(
        "Approximate chance of finishing on time",
        0, -2.43, 29, WHITE
    );

    await until(S(30));
    await play(
        ...leave(
            tableHeading,
            tableSubtitle,
            tableHeaderRow,
            tableRowLabel,
            tableAnswer,
            percentageCalculation
        ),
        ...enter(
            probabilityHeading,
            probabilityShade,
            returnAxes,
            returnCurve,
            returnMean,
            returnDeadline,
            probabilityResult,
            probabilityMeaning
        )
    );

    // ------------------------------------------------------------
    // 31–36. Check whether the critical path can change.
    // Both parallel activities begin after design.
    // Time below is measured from their common starting point.
    // ------------------------------------------------------------

    const comparisonHeading = text(
        "COMPARE THE PARALLEL ACTIVITIES",
        0, 2.47, 29, BLUE
    );

    const comparisonSubtitle = text(
        "Both activities start together",
        0, 1.86, 27, MUTED
    );

    const barLeft = -5.00;
    const barRight = 5.30;
    const barAxisY = -0.91;

    function bx(day) {
        return barLeft +
            day / 9 * (barRight - barLeft);
    }

    const barAxisParts = [
        line(
            barLeft, barAxisY,
            barRight, barAxisY,
            MUTED, 3
        ),
        text("Activity duration (days)", 0, -1.52, 24, MUTED)
    ];

    for (let day = 0; day <= 9; day++) {
        barAxisParts.push(
            line(
                bx(day), barAxisY - 0.08,
                bx(day), barAxisY + 0.08,
                MUTED, 2
            ),
            text(
                String(day),
                bx(day), barAxisY - 0.30, 20, MUTED
            )
        );
    }

    const comparisonAxis = group(...barAxisParts);

    const commonStart = line(
        barLeft, -0.70,
        barLeft, 1.60,
        MUTED, 2
    );

    const printingRowLabel = text(
        "Printing",
        -3.72, 1.47, 26, BLUE
    );

    const standsRowLabel = text(
        "Prepare stands",
        -3.48, 0.30, 26, ORANGE
    );

    const printingY = 0.98;
    const standsY = -0.16;
    const barHeight = 0.39;

    function durationBar(start, end, y, color, opacity = 0.85) {
        return rect(
            (bx(start) + bx(end)) / 2,
            y,
            bx(end) - bx(start),
            barHeight,
            color,
            color,
            opacity
        );
    }

    const standsBar = durationBar(
        0, 2, standsY, ORANGE
    );

    const standsFinish = group(
        line(
            bx(2), standsY - 0.25,
            bx(2), standsY + 0.25,
            ORANGE, 3
        ),
        text("2 days", bx(2) + 1.00, standsY, 25, ORANGE)
    );

    const printingMinimum = durationBar(
        0, 3, printingY, BLUE
    );

    const minimumFinish = group(
        line(
            bx(3), printingY - 0.25,
            bx(3), printingY + 0.25,
            BLUE, 3
        ),
        text(
            "3 days",
            bx(3) + 1.00, printingY + 0.48,
            25, BLUE
        )
    );

    const printingRange = durationBar(
        3, 9, printingY, BLUE, 0.15
    );

    const rangeEnd = group(
        line(
            bx(9), printingY - 0.25,
            bx(9), printingY + 0.25,
            BLUE, 3
        ),
        text(
            "9 days",
            bx(9) - 0.55, printingY + 0.48,
            24, BLUE
        )
    );

    const rangeCaption = text(
        "Estimated printing range",
        (bx(3) + bx(9)) / 2,
        printingY,
        22,
        BLUE
    );

    const finishDifference = bracket(
        bx(2), bx(3), -0.62, GOLD
    );

    const comparisonResult = text(
        "Even 3 days is longer than 2 days.",
        0, -2.25, 33, WHITE
    );

    const criticalPathResult = text(
        "Printing remains the critical path",
        0, -2.25, 34, BLUE
    );

    const projectDurationResult = group(
        text(
            "Project duration",
            0, -1.95, 25, MUTED
        ),
        text(
            "1 + Printing time + 1",
            0, -2.48, 38, BLUE
        )
    );

    await until(S(31));
    await play(
        ...leave(
            probabilityHeading,
            probabilityShade,
            returnAxes,
            returnCurve,
            returnMean,
            returnDeadline,
            probabilityResult,
            probabilityMeaning
        ),
        ...enter(
            comparisonHeading,
            comparisonSubtitle,
            comparisonAxis,
            commonStart,
            printingRowLabel,
            standsRowLabel
        )
    );

    await until(S(32));
    await play(...enter(standsBar, standsFinish));

    await until(S(33));
    await play(...enter(printingMinimum, minimumFinish));

    await until(S(34));
    await play(
        ...enter(
            printingRange,
            rangeEnd,
            rangeCaption,
            finishDifference,
            comparisonResult
        )
    );

    await until(S(35));
    await play(
        ...leave(comparisonResult),
        ...enter(criticalPathResult),
        focus(printingMinimum, BLUE)
    );

    await until(S(36));
    await play(
        ...leave(criticalPathResult),
        ...enter(projectDurationResult)
    );

    // ------------------------------------------------------------
    // 37–39. Interpret the result with appropriate caution.
    // ------------------------------------------------------------

    const estimateHeading = text(
        "A PLANNING ESTIMATE",
        0, 2.36, 31, GOLD
    );

    const finalDeadline = text(
        "Deadline: day 9",
        0, 1.48, 33, WHITE
    );

    const finalProbability = text(
        "≈ 84%",
        0, 0.36, 82, GREEN
    );

    const finalProbabilityCaption = text(
        "Estimated probability of finishing on time",
        0, -0.55, 29, WHITE
    );

    const approximationWarning = text(
        "An approximation, not a guarantee.",
        0, -1.35, 30, GOLD
    );

    const reliabilityPanel = rect(
        0, -2.25, 11.30, 0.86,
        BORDER, PANEL, 0.9
    );

    const reliabilityMessage = text(
        "Are the original time estimates reliable?",
        0, -2.25, 27, WHITE
    );

    await until(S(37));
    await play(
        ...leave(
            comparisonHeading,
            comparisonSubtitle,
            comparisonAxis,
            commonStart,
            printingRowLabel,
            standsRowLabel,
            standsBar,
            standsFinish,
            printingMinimum,
            minimumFinish,
            printingRange,
            rangeEnd,
            rangeCaption,
            finishDifference,
            projectDurationResult
        ),
        ...enter(
            estimateHeading,
            finalDeadline,
            finalProbability,
            finalProbabilityCaption,
            approximationWarning
        )
    );

    await until(S(38));
    await play(
        ...enter(reliabilityPanel, reliabilityMessage)
    );

    await until(S(39));
    await play(focus(finalProbability, GREEN));

    // ------------------------------------------------------------
    // 40. Connect the two projects without introducing new content.
    // ------------------------------------------------------------

    const recapHeading = text(
        "ONE METHOD, TWO PROJECTS",
        0, 2.40, 32, BLUE
    );

    function workshopIcon(x, y) {
        return group(
            rect(x, y, 3.55, 1.65, BLUE, PANEL, 0.45),
            line(x - 1.96, y + 0.83, x, y + 1.40, BLUE, 3),
            line(x, y + 1.40, x + 1.96, y + 0.83, BLUE, 3),
            rect(x - 0.78, y - 0.30, 0.70, 0.90, BLUE, BLUE, 0.17),
            rect(x + 0.66, y + 0.18, 0.92, 0.52, BLUE, BLUE, 0.17),
            line(
                x + 0.20, y + 0.18,
                x + 1.12, y + 0.18,
                BLUE, 2
            )
        );
    }

    function printerIcon(x, y) {
        return group(
            rect(x, y + 0.04, 3.40, 1.35, BLUE, PANEL, 0.95),
            rect(x, y + 0.92, 2.10, 0.60, BORDER, WHITE, 0.85),
            rect(x, y - 0.20, 2.70, 0.32, BORDER, "#07111F", 1),
            rect(x, y - 0.73, 1.95, 0.88, BLUE, WHITE, 0.95),
            line(
                x - 0.60, y - 0.54,
                x + 0.60, y - 0.54,
                PINK, 4
            ),
            line(
                x - 0.60, y - 0.74,
                x + 0.60, y - 0.74,
                BLUE, 4
            ),
            line(
                x - 0.60, y - 0.94,
                x + 0.60, y - 0.94,
                GOLD, 4
            ),
            dot(x + 1.20, y + 0.38, 0.075, GREEN)
        );
    }

    const workshopPicture = workshopIcon(-2.95, 0.62);
    const printingPicture = printerIcon(2.95, 0.76);

    const workshopLabel = text(
        "Workshop",
        -2.95, -0.85, 32, WHITE
    );

    const printingLabel = text(
        "Printing shop",
        2.95, -0.85, 32, WHITE
    );

    const sameMethod = text(
        "Mean  →  Uncertainty  →  Probability",
        0, -1.82, 32, BLUE
    );

    const recapFootnote = text(
        "Estimate the chance of meeting a deadline.",
        0, -2.45, 26, MUTED
    );

    await until(S(40));
    await play(
        ...leave(
            estimateHeading,
            finalDeadline,
            finalProbability,
            finalProbabilityCaption,
            approximationWarning,
            reliabilityPanel,
            reliabilityMessage
        ),
        ...enter(
            recapHeading,
            workshopPicture,
            printingPicture,
            workshopLabel,
            printingLabel,
            sameMethod,
            recapFootnote
        )
    );

    // End with a clean stage.

    await until(E(40));

    await play(
        ...leave(
            recapHeading,
            workshopPicture,
            printingPicture,
            workshopLabel,
            printingLabel,
            sameMethod,
            recapFootnote
        )
    );
}
