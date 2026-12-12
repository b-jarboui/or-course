// STEP 03
export default async function (L) {
    const { M, S, E, until, play, show, showA, T, pill, P, FW, FH, C } = L;

    // Layout designed for both orientations.
    // Requires visual verification in the lesson's local engine.

    const GREEN = "#58D68D";
    const GOLD = "#FFD166";
    const ORANGE = "#FF9F43";
    const BLUE = "#58C4DD";
    const WHITE = "#F1F5F9";
    const MUTED = "#A5B4C8";
    const BORDER = "#40536D";
    const PANEL = "#17263B";
    const PURPLE = "#B8A4FF";

    const W = P ? 2.85 : 4.65;
    const V = P ? 1.82 : 1;
    const Y = y => y * V;

    const pt = (x, y) => [x, Y(y), 0];

    const text = (value, size, color, x, y) => {
        const o = new M.Text({
            text: value,
            fontSize: size,
            color
        });
        o.moveTo(pt(x, y));
        return o;
    };

    const line = (x1, y1, x2, y2, color = BORDER, width = 3) =>
        new M.Line({
            start: pt(x1, y1),
            end: pt(x2, y2),
            color,
            strokeWidth: width
        });

    const dot = (x, y, color, radius = 0.09) =>
        new M.Dot({
            point: pt(x, y),
            color,
            radius
        });

    const box = (x, y, width, height, color, fill = PANEL, opacity = 0.85) => {
        const o = new M.Rectangle({
            width,
            height: height * V,
            color,
            strokeWidth: 2
        });
        o.setFill(fill, opacity);
        o.moveTo(pt(x, y));
        return o;
    };

    const fraction = (numerator, denominator, x, y, color, size = 48) => {
        const n = text(numerator, size, color, x, y + 0.31);
        const d = text(denominator, size, color, x, y - 0.31);
        const bar = line(
            x - 0.43, y,
            x + 0.43, y,
            color, 3
        );
        return [n, bar, d];
    };

    const enter = (...objects) =>
        objects.map(o => new M.FadeIn(o, { duration: 0.42 }));

    const leave = (...objects) =>
        objects.map(o => new M.FadeOut(o, { duration: 0.35 }));

    const pulse = o =>
        new M.Indicate(o, {
            duration: 0.85,
            scaleFactor: 1.06
        });

    // ---------------------------------------------------------
    // PHASE A — THE WIRING TIMELINE
    // ---------------------------------------------------------

    const title = text(
        "Wiring time",
        43, WHITE, 0, 2.68
    );

    const subtitle = text(
        "Three time estimates",
        25, MUTED, 0, 2.12
    );

    const axisY = 1.18;

    const axis = line(
        -W - 0.25, axisY,
        W + 0.25, axisY,
        MUTED, 3
    );

    const estimatePositions = [-W, 0, W];
    const estimateColors = [GREEN, GOLD, ORANGE];
    const estimateValues = ["2", "4", "6"];

    const markers = estimatePositions.map((x, i) =>
        dot(x, axisY, estimateColors[i], 0.115)
    );

    const ticks = estimatePositions.map((x, i) =>
        line(
            x, axisY - 0.14,
            x, axisY + 0.14,
            estimateColors[i], 4
        )
    );

    const numbers = estimatePositions.map((x, i) =>
        text(
            estimateValues[i],
            50, estimateColors[i], x, 0.66
        )
    );

    const labels = [
        text("Optimistic", P ? 22 : 27, GREEN, -W, 0.13),
        text("Average", P ? 22 : 27, GOLD, 0, 0.13),
        text("Pessimistic", P ? 22 : 27, ORANGE, W, 0.13)
    ];

    const unit = text("Days", 24, MUTED, 0, -0.35);

    const timeline = [
        title,
        subtitle,
        axis,
        ...ticks,
        ...markers,
        ...numbers,
        ...labels,
        unit
    ];

    // 0: Look again at the wiring timeline.
    await until(S(0));
    await play(...enter(...timeline));

    // 1: The average time is four days.
    await until(S(1));
    await play(
        pulse(markers[1]),
        pulse(numbers[1]),
        pulse(labels[1])
    );

    // 2: But the wiring may take as little as two days.
    await until(S(2));
    await play(
        pulse(markers[0]),
        pulse(numbers[0]),
        pulse(labels[0])
    );

    // 3: It may also take as much as six days.
    await until(S(3));
    await play(
        pulse(markers[2]),
        pulse(numbers[2]),
        pulse(labels[2])
    );

    // 4: We need to measure how widely these times can vary.
    const uncertainty = text(
        "How much can the time vary?",
        P ? 29 : 35,
        BLUE, 0, -1.55
    );

    await until(S(4));
    await play(...enter(uncertainty));

    // ---------------------------------------------------------
    // PHASE B — DISTANCE BETWEEN THE ESTIMATES
    // ---------------------------------------------------------

    const bracketY = -0.91;

    const bracketLeft = line(
        -W, bracketY + 0.23,
        -W, bracketY,
        BLUE, 4
    );

    const bracketRight = line(
        W, bracketY + 0.23,
        W, bracketY,
        BLUE, 4
    );

    const bracketHalfLeft = line(
        0, bracketY,
        -W, bracketY,
        BLUE, 4
    );

    const bracketHalfRight = line(
        0, bracketY,
        W, bracketY,
        BLUE, 4
    );

    const bracket = [
        bracketLeft,
        bracketRight,
        bracketHalfLeft,
        bracketHalfRight
    ];

    const distanceLabel = text(
        "Distance between estimates",
        P ? 25 : 31,
        BLUE, 0, -1.40
    );

    // 5: First, look at the distance between the estimates.
    await until(S(5));
    await play(
        ...leave(uncertainty),
        new M.Create(bracketHalfLeft, { duration: 0.75 }),
        new M.Create(bracketHalfRight, { duration: 0.75 }),
        ...enter(bracketLeft, bracketRight, distanceLabel)
    );

    // 6: The pessimistic estimate is six days.
    await until(S(6));
    await play(
        pulse(numbers[2]),
        pulse(bracketRight)
    );

    // 7: The optimistic estimate is two days.
    await until(S(7));
    await play(
        pulse(numbers[0]),
        pulse(bracketLeft)
    );

    const subtraction = text(
        "6 − 2 = 4 days",
        P ? 45 : 57,
        WHITE, 0, -2.18
    );

    // 8: Six minus two equals four days.
    await until(S(8));
    await play(...enter(subtraction));

    const rangeResult = text(
        "4 days",
        32, BLUE, 0, -1.40
    );

    // 9: The distance between these estimates is four days.
    await until(S(9));
    await play(
        ...leave(distanceLabel),
        ...enter(rangeResult),
        pulse(subtraction)
    );

    // ---------------------------------------------------------
    // PHASE C — DIVIDE THE DISTANCE INTO SIX EQUAL PARTS
    // ---------------------------------------------------------

    const cellWidth = (2 * W) / 6;
    const cells = [];

    for (let j = 0; j < 6; j++) {
        const cx = -W + (j + 0.5) * cellWidth;

        const cell = box(
            cx,
            bracketY,
            cellWidth - 0.035,
            0.38,
            BLUE,
            BLUE,
            0.16
        );

        cells.push(cell);
    }

    const divideLabel = text(
        "Divide the distance into 6 equal parts",
        P ? 23 : 30,
        BLUE, 0, -1.45
    );

    const division = text(
        "4 ÷ 6",
        58, WHITE, 0, -2.19
    );

    // 10: PERT divides this distance by six.
    await until(S(10));
    await play(
        ...leave(...bracket, rangeResult, subtraction),
        ...enter(...cells, divideLabel, division)
    );

    // 11: Let us do that calculation.
    await until(S(11));
    await play(pulse(division));

    const selectedCell = box(
        -W + cellWidth / 2,
        bracketY,
        cellWidth - 0.035,
        0.38,
        GOLD,
        GOLD,
        0.45
    );

    const divisionResult = text(
        "4 ÷ 6 = 2/3",
        P ? 49 : 60,
        GOLD, 0, -2.19
    );

    const onePart = text(
        "One part = 2/3 day",
        P ? 28 : 33,
        GOLD, 0, -1.45
    );

    // 12: Four divided by six equals two thirds.
    await until(S(12));
    await play(
        ...leave(cells[0], division, divideLabel),
        ...enter(selectedCell, divisionResult, onePart)
    );

    // ---------------------------------------------------------
    // PHASE D — STANDARD DEVIATION
    // ---------------------------------------------------------

    const standardTitle = text(
        "Standard deviation",
        P ? 40 : 49,
        BLUE, 0, 2.68
    );

    const standardSubtitle = text(
        "A measure of time uncertainty",
        P ? 26 : 30,
        MUTED, 0, 2.12
    );

    // 13: This measure is called the standard deviation.
    await until(S(13));
    await play(
        ...leave(title, subtitle),
        ...enter(standardTitle, standardSubtitle),
        pulse(divisionResult)
    );

    const spreadY = -0.91;
    const spreadWidth = cellWidth;

    const scaleLine = line(
        -spreadWidth / 2, spreadY,
        spreadWidth / 2, spreadY,
        GOLD, 8
    );

    const scaleLeft = line(
        -spreadWidth / 2, spreadY - 0.13,
        -spreadWidth / 2, spreadY + 0.13,
        GOLD, 3
    );

    const scaleRight = line(
        spreadWidth / 2, spreadY - 0.13,
        spreadWidth / 2, spreadY + 0.13,
        GOLD, 3
    );

    const centerGuide = line(
        0, axisY - 0.18,
        0, axisY - 0.35,
        GOLD, 2
    );

    const scaleCaption = text(
        "Scale of uncertainty",
        28, GOLD, 0, -1.45
    );

    // 14: It gives us a scale for uncertainty around the average.
    await until(S(14));
    await play(
        ...leave(selectedCell, ...cells.slice(1), onePart),
        ...enter(scaleLine, scaleLeft, scaleRight,
                 centerGuide, scaleCaption),
        pulse(numbers[1])
    );

    const comparisonLabel = text(
        "Larger spread → Greater uncertainty",
        P ? 24 : 33,
        BLUE, 0, -1.45
    );

    const widerScale = line(
        -W * 0.55, spreadY,
        W * 0.55, spreadY,
        BLUE, 8
    );

    const widerLeft = line(
        -W * 0.55, spreadY - 0.13,
        -W * 0.55, spreadY + 0.13,
        BLUE, 3
    );

    const widerRight = line(
        W * 0.55, spreadY - 0.13,
        W * 0.55, spreadY + 0.13,
        BLUE, 3
    );

    // 15: A larger standard deviation means greater uncertainty.
    // The wider bar is qualitative, not a second numerical estimate.
    await until(S(15));
    await play(
        ...leave(scaleLine, scaleLeft, scaleRight,
                 scaleCaption, divisionResult),
        ...enter(widerScale, widerLeft, widerRight, comparisonLabel)
    );

    const sdCard = box(
        0, -1.60,
        P ? 6.45 : 8.6,
        1.85,
        BLUE
    );

    const sdCardLabel = text(
        "Wiring standard deviation",
        P ? 27 : 34,
        BLUE, 0, -1.03
    );

    const sdSymbol = text(
        "σ =",
        49, WHITE, -1.55, -1.78
    );

    const sdFraction = fraction(
        "2", "3", -0.10, -1.78, GOLD, 48
    );

    const sdDay = text(
        "day",
        38, WHITE, 1.18, -1.78
    );

    const sdObjects = [
        sdCard,
        sdCardLabel,
        sdSymbol,
        ...sdFraction,
        sdDay
    ];

    // 16: Our standard deviation is two thirds of a day.
    await until(S(16));
    await play(
        ...leave(widerScale, widerLeft, widerRight,
                 comparisonLabel, centerGuide),
        ...enter(...sdObjects)
    );

    // ---------------------------------------------------------
    // PHASE E — INTRODUCING VARIANCE
    // ---------------------------------------------------------

    const upperActivity = box(
        0, 1.67,
        P ? 6.25 : 7.60,
        1.05,
        BLUE
    );

    const upperActivityLabel = text(
        "Wiring standard deviation",
        P ? 26 : 33,
        MUTED, 0, 1.91
    );

    const upperActivityValue = text(
        "2/3 day",
        47, GOLD, 0, 1.43
    );

    const combineQuestion = text(
        "How can we combine",
        P ? 32 : 39,
        WHITE, 0, 0.19
    );

    const combineQuestion2 = text(
        "uncertainty across activities?",
        P ? 29 : 37,
        WHITE, 0, -0.40
    );

    const activityWidth = P ? 1.95 : 2.70;
    const activityX = P ? 2.22 : 3.05;

    const activityLeft = box(
        -activityX, -1.78,
        activityWidth, 0.96,
        BORDER
    );

    const activityMiddle = box(
        0, -1.78,
        activityWidth, 0.96,
        BLUE
    );

    const activityRight = box(
        activityX, -1.78,
        activityWidth, 0.96,
        BORDER
    );

    const layoutLabel = text(
        "Layout", P ? 24 : 29,
        MUTED, -activityX, -1.78
    );

    const wiringLabel = text(
        "Wiring", P ? 24 : 29,
        BLUE, 0, -1.78
    );

    const inspectionLabel = text(
        "Inspection", P ? 21 : 27,
        MUTED, activityX, -1.78
    );

    const activityLinkLeft = line(
        -activityX + activityWidth / 2,
        -1.78,
        -activityWidth / 2,
        -1.78,
        MUTED, 3
    );

    const activityLinkRight = line(
        activityWidth / 2,
        -1.78,
        activityX - activityWidth / 2,
        -1.78,
        MUTED, 3
    );

    const activityObjects = [
        activityLinkLeft,
        activityLinkRight,
        activityLeft,
        activityMiddle,
        activityRight,
        layoutLabel,
        wiringLabel,
        inspectionLabel
    ];

    // 17: Another measure for combining activity uncertainty.
    await until(S(17));
    await play(
        ...leave(
            standardTitle,
            standardSubtitle,
            axis,
            ...ticks,
            ...markers,
            ...numbers,
            ...labels,
            unit,
            ...sdObjects
        ),
        ...enter(
            upperActivity,
            upperActivityLabel,
            upperActivityValue,
            combineQuestion,
            combineQuestion2,
            ...activityObjects
        )
    );

    const varianceTitle = text(
        "Variance",
        56, PURPLE, 0, 0.20
    );

    const varianceSubtitle = text(
        "Another measure of uncertainty",
        P ? 26 : 32,
        MUTED, 0, -0.43
    );

    // 18: We call it variance.
    await until(S(18));
    await play(
        ...leave(combineQuestion, combineQuestion2),
        ...enter(varianceTitle, varianceSubtitle)
    );

    const varianceRuleTop = text(
        "Variance =",
        40, PURPLE, 0, 0.15
    );

    const varianceRuleBottom = text(
        P
            ? "Standard deviation × itself"
            : "Standard deviation × Standard deviation",
        P ? 27 : 35,
        WHITE, 0, -0.54
    );

    const symbolicRule = text(
        "σ² = σ × σ",
        58, PURPLE, 0, -1.72
    );

    // 19: Variance is standard deviation multiplied by itself.
    await until(S(19));
    await play(
        ...leave(
            varianceTitle,
            varianceSubtitle,
            ...activityObjects
        ),
        ...enter(
            varianceRuleTop,
            varianceRuleBottom,
            symbolicRule
        )
    );

    // ---------------------------------------------------------
    // PHASE F — YOUR TURN
    // ---------------------------------------------------------

    const practiceTitle = text(
        "YOUR TURN",
        48, GOLD, 0, 0.15
    );

    const practiceSubtitle = text(
        "Calculate the wiring variance",
        P ? 28 : 35,
        WHITE, 0, -0.49
    );

    // 20: Your turn.
    await until(S(20));
    await play(
        ...leave(
            varianceRuleTop,
            varianceRuleBottom,
            symbolicRule
        ),
        ...enter(practiceTitle, practiceSubtitle)
    );

    const practiceLeft = fraction(
        "2", "3", -1.83, -1.73, BLUE, 52
    );

    const practiceTimes = text(
        "×", 48, WHITE, -0.72, -1.73
    );

    const practiceRight = fraction(
        "2", "3", 0.43, -1.73, BLUE, 52
    );

    const practiceEquals = text(
        "=", 48, WHITE, 1.52, -1.73
    );

    const practiceUnknown = text(
        "?", 57, GOLD, 2.42, -1.73
    );

    const practiceEquation = [
        ...practiceLeft,
        practiceTimes,
        ...practiceRight,
        practiceEquals,
        practiceUnknown
    ];

    // 21: Multiply two thirds by two thirds.
    await until(S(21));
    await play(...enter(...practiceEquation));

    const practiceCard = box(
        0, 0.26,
        P ? 6.80 : 9.20,
        1.35,
        GOLD, PANEL, 0
    );

    const countdownY = P ? 1.11 : 1.04;
    const countdownX = P ? 2.58 : 4.95;
    const countdownRadius = P ? 0.43 : 0.53;

    const countdownDots = [];

    for (let j = 0; j < 7; j++) {
        const angle = Math.PI / 2 - j * 2 * Math.PI / 7;

        const d = new M.Dot({
            point: [
                countdownX + countdownRadius * Math.cos(angle),
                Y(countdownY) + countdownRadius * Math.sin(angle),
                0
            ],
            radius: 0.065,
            color: GOLD
        });

        countdownDots.push(d);
    }

    const countdownCenter = text(
        "7 s", 21, MUTED,
        countdownX, countdownY
    );

    // 22: Seven seconds of silent student practice.
    // The answer remains hidden for this entire sentence.
    await until(S(22));
    await play(
        ...enter(
            practiceCard,
            countdownCenter,
            ...countdownDots
        )
    );

    const pauseLength = E(22) - S(22);

    for (let j = 0; j < 7; j++) {
        const fadeTime =
            S(22) + pauseLength * (j + 1) / 7 - 0.22;

        await until(Math.max(S(22), fadeTime));

        await play(
            new M.FadeOut(countdownDots[j], {
                duration: 0.20
            })
        );
    }

    // ---------------------------------------------------------
    // PHASE G — SOLVE THE FRACTION MULTIPLICATION
    // ---------------------------------------------------------

    const checkTitle = text(
        "Let us check together",
        P ? 34 : 42,
        WHITE, 0, 2.63
    );

    const solutionLeft = fraction(
        "2", "3", -1.65, 1.37, BLUE, 52
    );

    const solutionTimes = text(
        "×", 49, WHITE, 0, 1.37
    );

    const solutionRight = fraction(
        "2", "3", 1.65, 1.37, BLUE, 52
    );

    const solutionOriginal = [
        ...solutionLeft,
        solutionTimes,
        ...solutionRight
    ];

    // 23: Let us check together.
    await until(S(23));
    await play(
        ...leave(
            upperActivity,
            upperActivityLabel,
            upperActivityValue,
            practiceTitle,
            practiceSubtitle,
            practiceCard,
            countdownCenter,
            ...practiceEquation
        ),
        ...enter(
            checkTitle,
            ...solutionOriginal
        )
    );

    const numeratorLabel = text(
        "Multiply the numerators",
        P ? 27 : 32,
        GOLD, 0, 0.18
    );

    const numeratorCalculation = text(
        "2 × 2 = 4",
        53, GOLD, 0, -0.39
    );

    // 24: Two times two equals four.
    await until(S(24));
    await play(
        pulse(solutionLeft[0]),
        pulse(solutionRight[0]),
        ...enter(
            numeratorLabel,
            numeratorCalculation
        )
    );

    const denominatorLabel = text(
        "Multiply the denominators",
        P ? 27 : 32,
        BLUE, 0, -1.30
    );

    const denominatorCalculation = text(
        "3 × 3 = 9",
        53, BLUE, 0, -1.91
    );

    // 25: Three times three equals nine.
    await until(S(25));
    await play(
        pulse(solutionLeft[2]),
        pulse(solutionRight[2]),
        ...enter(
            denominatorLabel,
            denominatorCalculation
        )
    );

    const finalLeft = fraction(
        "2", "3", -2.55, 0.62, BLUE, 51
    );

    const finalTimes = text(
        "×", 46, WHITE, -1.49, 0.62
    );

    const finalRight = fraction(
        "2", "3", -0.43, 0.62, BLUE, 51
    );

    const finalEquals = text(
        "=", 47, WHITE, 0.65, 0.62
    );

    const finalNumerator = text(
        "4", 59, GOLD, 1.87, 0.94
    );

    const finalBar = line(
        1.39, 0.62,
        2.35, 0.62,
        WHITE, 3
    );

    const finalDenominator = text(
        "9", 59, BLUE, 1.87, 0.29
    );

    const completedEquation = [
        ...finalLeft,
        finalTimes,
        ...finalRight,
        finalEquals,
        finalNumerator,
        finalBar,
        finalDenominator
    ];

    // 26: Two thirds times two thirds equals four ninths.
    await until(S(26));
    await play(
        ...leave(
            ...solutionOriginal,
            numeratorLabel,
            numeratorCalculation,
            denominatorLabel,
            denominatorCalculation
        ),
        ...enter(...completedEquation)
    );

    const varianceResultCard = box(
        0, -1.53,
        P ? 6.50 : 8.70,
        1.80,
        PURPLE
    );

    const varianceResultLabel = text(
        "Estimated wiring variance",
        P ? 27 : 33,
        PURPLE, 0, -1.00
    );

    const varianceResultSymbol = text(
        "σ² =",
        46, WHITE, -1.78, -1.76
    );

    const varianceResultFraction = fraction(
        "4", "9", -0.30, -1.76, GOLD, 48
    );

    const varianceResultUnit = text(
        "day²",
        43, WHITE, 1.18, -1.76
    );

    const varianceResultObjects = [
        varianceResultCard,
        varianceResultLabel,
        varianceResultSymbol,
        ...varianceResultFraction,
        varianceResultUnit
    ];

    // 27: The estimated variance is four ninths of a day squared.
    await until(S(27));
    await play(
        ...enter(...varianceResultObjects),
        pulse(finalNumerator),
        pulse(finalDenominator)
    );

    const unitExplanation = text(
        "day × day = day²",
        P ? 44 : 55,
        WHITE, 0, 0.62
    );

    const unitExplanationLabel = text(
        "Multiplying a time by itself",
        P ? 27 : 34,
        MUTED, 0, 1.55
    );

    // 28: The squared unit comes from multiplying time by itself.
    await until(S(28));
    await play(
        ...leave(...completedEquation, checkTitle),
        ...enter(unitExplanation, unitExplanationLabel),
        pulse(varianceResultUnit)
    );

    // ---------------------------------------------------------
    // PHASE H — RECAP
    // ---------------------------------------------------------

    const recapTitle = text(
        "Remember these two measures",
        P ? 30 : 43,
        WHITE, 0, 2.68
    );

    const recapSDCard = box(
        0, 0.87,
        P ? 6.55 : 9.00,
        2.12,
        BLUE
    );

    const recapSDTitle = text(
        "Standard deviation",
        P ? 34 : 39,
        BLUE, 0, 1.51
    );

    const recapSDFormula = text(
        "(6 − 2) ÷ 6",
        33, MUTED, 0, 0.94
    );

    const recapSDSymbol = text(
        "σ =",
        44, WHITE, -1.43, 0.25
    );

    const recapSDFraction = fraction(
        "2", "3", -0.06, 0.25, GOLD, 46
    );

    const recapSDUnit = text(
        "day",
        36, WHITE, 1.24, 0.25
    );

    const recapSD = [
        recapSDCard,
        recapSDTitle,
        recapSDFormula,
        recapSDSymbol,
        ...recapSDFraction,
        recapSDUnit
    ];

    // 29: Remember, standard deviation is two thirds of a day.
    await until(S(29));
    await play(
        ...leave(unitExplanation, unitExplanationLabel),
        ...enter(recapTitle, ...recapSD)
    );

    // 30: The variance is four ninths of a day squared.
    await until(S(30));
    await play(
        pulse(varianceResultLabel),
        pulse(varianceResultFraction[0]),
        pulse(varianceResultFraction[2]),
        pulse(varianceResultUnit)
    );

    // ---------------------------------------------------------
    // PHASE I — LEAD INTO COMPLETE PATH UNCERTAINTY
    // ---------------------------------------------------------

    const nextTitle = text(
        "From one activity to a complete path",
        P ? 28 : 41,
        WHITE, 0, 2.66
    );

    const pathX = P ? 2.18 : 3.45;
    const pathWidth = P ? 1.92 : 2.85;

    const pathLeft = box(
        -pathX, 0.50,
        pathWidth, 1.30,
        BORDER
    );

    const pathMiddle = box(
        0, 0.50,
        pathWidth, 1.30,
        BLUE
    );

    const pathRight = box(
        pathX, 0.50,
        pathWidth, 1.30,
        BORDER
    );

    const pathLeftLabel = text(
        "Layout",
        P ? 24 : 33,
        WHITE, -pathX, 0.50
    );

    const pathMiddleLabel = text(
        "Wiring",
        P ? 24 : 33,
        BLUE, 0, 0.50
    );

    const pathRightLabel = text(
        "Inspection",
        P ? 20 : 30,
        WHITE, pathX, 0.50
    );

    const pathArrow1 = new M.Arrow({
        start: pt(-pathX + pathWidth / 2, 0.50),
        end: pt(-pathWidth / 2, 0.50),
        color: MUTED,
        strokeWidth: 3
    });

    const pathArrow2 = new M.Arrow({
        start: pt(pathWidth / 2, 0.50),
        end: pt(pathX - pathWidth / 2, 0.50),
        color: MUTED,
        strokeWidth: 3
    });

    const nextObjects = [
        nextTitle,
        pathArrow1,
        pathArrow2,
        pathLeft,
        pathMiddle,
        pathRight,
        pathLeftLabel,
        pathMiddleLabel,
        pathRightLabel
    ];

    // 31: Next, we use this variance to study a complete path.
    await until(S(31));
    await play(
        ...leave(recapTitle, ...recapSD),
        ...enter(...nextObjects),
        pulse(varianceResultCard)
    );

    // Clear the stage before the next step begins.
    await until(Math.max(S(31), E(31) - 0.48));
    await play(
        ...leave(
            ...nextObjects,
            ...varianceResultObjects
        )
    );
}
