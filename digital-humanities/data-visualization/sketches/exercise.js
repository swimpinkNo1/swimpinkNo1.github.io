// --- Data ---
const dataString = `Date	Mood Rating (Score:0-10)	Exercise (h)	calorie consumption（kcal）	Calorie intake（kcal）
01/03/2025	5	1	256	1335
02/03/2025	6.5	0.5	118	1320
03/03/2025	4	0.8	157	1285
04/03/2025	3	2	367	1175
05/03/2025	5	1.5	264	1106
06/03/2025	6	0.5	109	1419
07/03/2025	6.5	2	341	1371
08/03/2025	6	1	244	1218
09/03/2025	4	1	248	1371
10/03/2025	3	1	290	1396
11/03/2025	4	1.5	372	1156
12/03/2025	5	1.5	298	1140
13/03/2025	4	1.5	339	1230
14/03/2025	5	2	447	1310
15/03/2025	3.5	1	227	1030
16/03/2025	2	1.5	291	1076
17/03/2025	3	1.5	303	1170
18/03/2025	3	1	256	1290
19/03/2025	5	1.3	286	1296
20/03/2025	4	2	456	1340
21/03/2025	5	2.5	682	1371
22/03/2025	6	4	447	1389
23/03/2025	5	0.3	65	1348
24/03/2025	7	1.6	323	1260
25/03/2025	8	0.8	272	1126
26/03/2025	7	0.6	226	1280
27/03/2025	7	0.4	190	1126
28/03/2025	6	2.3	608	1356
29/03/2025	7.5	2	389	1279
30/03/2025	5	0.6	192	1589
31/03/2025	3	1.7	550	1312
01/04/2025	7.5	1.5	270	1287
02/04/2025	3	1.5	643	997
03/04/2025	2	2	428	1420
04/04/2025	6	0.5	256	1446
05/04/2025	3	1.5	488	1210
06/04/2025	5	1	238	1068
07/04/2025	6.5	3	329	1285
08/04/2025	6	4	613	1405
09/04/2025	1	0.2	35	1368
10/04/2025	3	1.5	371	1168
11/04/2025	4	1	178	1088
12/04/2025	5	2	259	747
13/04/2025	8	2	122	1281
14/04/2025	5	2	569	1321
15/04/2025	7	2	531	1574
16/04/2025	7.5	2	162	1349
17/04/2025	6.5	0.5	215	1275`;

// --- Global Declarations ---
let backgroundColor;
let dailyData = [];
let minCalories, maxCalories, maxCaloriesPadded;
let minExercise, maxExercise;
let minMood, maxMood;

// Layout Variables
let chartStartX, chartStartY, chartWidth, chartHeight;
let margins = { top: 80, bottom: 140, left: 60, right: 60 };
let vizWidth;
let legendStartX;
let legendWidth;
let barWidth;
let filterOptionStartY;
let filterOptionLineHeight; // Calculated dynamically

// Mood Color Mapping
const moodColorMapping = [ /* ... Same mood mapping ... */
    { min: 0, max: 2.99, hex: '#99B7F5', label: '0-2 (Low)' }, { min: 3, max: 4.99, hex: '#267F53', label: '3-4' }, { min: 5, max: 6.99, hex: '#FCCA59', label: '5-6 (Mid)' }, { min: 7, max: 8.99, hex: '#F296BD', label: '7-8' }, { min: 9, max: 10, hex: '#F5793B', label: '9-10 (High)' }
];
let p5MoodColors = {};

// Chart Element Colors
let consumptionMarkerColor;
let intakeMarkerOutlineColor;
let axisColor;
let labelColor;
let gridLineColor;
let grayMarkerColor;

// Interaction
let hoveredDataIndex = -1;
let pinnedDataIndex = -1;
let suppressDataIndex = -1;

// Filter Logic
let activeFilterIndex = -1;
const filters = [
    { label: 'a: Intake > 1400 kcal', condition: (day) => day.intake > 1400 },
    { label: 'b: Exercise > 2 h', condition: (day) => day.exerciseH > 2 },
    { label: 'c: Consumption > 400 kcal', condition: (day) => day.consumption > 400 },
    { label: 'd: Mood > 6', condition: (day) => day.mood > 6 }
];
let filterOptionBoxes = [];

// Tooltip Style
const tooltipTextSize = 12;
const tooltipLineHeight = tooltipTextSize * 1.4;
const tooltipPadding = 10;

// Font Sizes
let titleFontSize = 18;
let axisLabelFontSize = 12;
let tickLabelFontSize = 10;
let legendSectionTitleSize = 13;
let legendRegularTextSize = 13;
let filterFontSize = 12;

// --- Setup ---
let legendBelow = false;
let legendTop = 0;

function sketchWidth() {
    return Math.max(280, document.documentElement.clientWidth || windowWidth);
}

function setup() {
    createCanvas(sketchWidth(), 560);
    textFont('sans-serif');
    // Initialize colors
    backgroundColor = color('#eee7dc');
    consumptionMarkerColor = color('#F13D09'); intakeMarkerOutlineColor = color('#2ECC71');
    axisColor = color(130); labelColor = color(80); gridLineColor = color(200, 200, 200, 100);
    grayMarkerColor = color(180, 180, 180, 150);
    for (let mapping of moodColorMapping) { p5MoodColors[mapping.hex] = color(mapping.hex); }

    parseData();
    calculateRanges();
    updateLayout();
}

// --- updateLayout ---
function updateLayout() {
    const w = sketchWidth();
    titleFontSize = constrain(w / 40, 15, 22);
    axisLabelFontSize = constrain(w / 60, 11, 14);
    tickLabelFontSize = constrain(w / 75, 9, 12);
    legendSectionTitleSize = constrain(w / 60, 12, 16);
    legendRegularTextSize = constrain(w / 60, 12, 15);
    filterFontSize = constrain(w / 65, 11, 14);
    filterOptionLineHeight = filterFontSize * 2.35;

    legendBelow = w < 760;
    const xAxisLabelSpace = tickLabelFontSize * 3.4;
    const filterRows = legendBelow ? 4 : 2;
    const filterSpace = filterOptionLineHeight * filterRows + 8;

    if (legendBelow) {
        legendWidth = w - 28;
        legendStartX = 14;
        vizWidth = w;
        margins.left = 62;
        margins.right = 14;
        margins.top = 18;
        chartHeight = constrain(w * 0.78, 230, 360);
    } else {
        legendWidth = constrain(w * 0.3, 230, 320);
        legendStartX = w - legendWidth - 16;
        vizWidth = legendStartX - 8;
        margins.left = constrain(w * 0.07, 56, 76);
        margins.right = 18;
        margins.top = 28;
        chartHeight = constrain(w * 0.42, 340, 460);
    }

    chartStartX = margins.left;
    chartStartY = margins.top;
    chartWidth = Math.max(120, (legendBelow ? w : vizWidth) - margins.left - margins.right);
    filterOptionStartY = chartStartY + chartHeight + xAxisLabelSpace;
    legendTop = legendBelow ? filterOptionStartY + filterSpace + 12 : chartStartY;

    const legendBlock = 430;
    const needed = legendBelow
        ? legendTop + legendBlock
        : Math.max(filterOptionStartY + filterSpace + 28, legendTop + legendBlock);
    resizeCanvas(w, Math.ceil(needed));

    let xStep = chartWidth / (dailyData.length > 1 ? dailyData.length : 1);
    barWidth = constrain(xStep * 0.42, 2, 12);
    if (typeof publishSketchHeight === 'function') publishSketchHeight('exercise');
    console.log("Layout Updated", w, Math.ceil(needed));
}

// --- windowResized ---
function windowResized() { updateLayout(); }
// --- Data Parsing ---
function parseData() { /* ... Same ... */ dailyData = []; let lines = dataString.trim().split('\n'); lines.shift(); for (let i = 0; i < lines.length; i++) { let c = lines[i].split('\t'); if (c.length >= 5) { let dS=c[0].trim();let mV=parseFloat(c[1].trim());let eV=parseFloat(c[2].trim());let conV=parseFloat(c[3].trim());let intV=parseFloat(c[4].trim()); if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(dS) && !isNaN(mV) && !isNaN(eV) && !isNaN(conV) && !isNaN(intV)) { dailyData.push({date:dS,mood:mV,exerciseH:eV,consumption:conV,intake:intV,index:i}); } } } console.log(`Parsed ${dailyData.length} data points.`);}
// --- Calculate Value Ranges ---
function calculateRanges() { /* ... Same ... */ if(dailyData.length===0){/*Defaults*/return;};let allC=[],allE=[],allM=[];dailyData.forEach(d=>{allC.push(d.consumption);allC.push(d.intake);allE.push(d.exerciseH);allM.push(d.mood);});minCalories=0;maxCalories=max(allC);if(isNaN(maxCalories)||!isFinite(maxCalories)){maxCalories=1000;}maxCaloriesPadded=maxCalories*1.1;if(isNaN(maxCaloriesPadded))maxCaloriesPadded=maxCalories+100;minExercise=0;maxExercise=max(allE);if(isNaN(maxExercise)||!isFinite(maxExercise)){maxExercise=1;}if(maxExercise===0){maxExercise=1;}minMood=0;maxMood=10;console.log("Ranges calculated.");}
// --- Get Mood Color ---
function getMoodColor(moodScore) { /* ... Same ... */ for(let m of moodColorMapping){if(moodScore>=m.min-0.01&&moodScore<=m.max+0.01){return p5MoodColors[m.hex];}} return color(200); }
// --- Mapping Functions ---
function mapIndexToX(index) { /* ... Same ... */ if(dailyData.length<=1)return chartStartX+chartWidth/2;let xS=chartWidth/(dailyData.length);return chartStartX+xS*(index+0.5); }
function mapCaloriesToY(calories) { /* ... Same ... */ let eMax=max(1,maxCaloriesPadded);return map(calories,0,eMax,chartStartY+chartHeight,chartStartY); }
function mapExerciseToHeight(exerciseH) { /* ... Same ... */ let mHR=0.8;let eMaxEx=max(0.1,maxExercise);let h=map(exerciseH,0,eMaxEx,0,chartHeight*mHR);return max(0,h); }
// --- Helper: Get Grayscale Color ---
function getGrayscaleColor(p5Color) { /* ... Same ... */ let r=red(p5Color);let g=green(p5Color);let b=blue(p5Color);let gV=0.299*r+0.587*g+0.114*b;let oA=alpha(p5Color);return color(gV,gV,gV,oA*0.7); }

// --- Draw function ---
function draw() {
    background(backgroundColor);
    if (typeof publishSketchReady === 'function') publishSketchReady('exercise');

    if (typeof barWidth === 'undefined' || barWidth <= 0 ) { return; }
    if (dailyData.length === 0 && typeof minCalories === 'undefined') { /* Error msg */ return; }

    drawChartAxes();

    if (dailyData.length > 0) {
        for (let i = 0; i < dailyData.length; i++) {
            drawDailyVisual(dailyData[i]);
        }
    }

    let pointerIndex = exerciseIndexAt(mouseX, mouseY);
    cursor(pointerIndex !== -1 ? 'pointer' : 'default');
    if (suppressDataIndex !== -1 && pointerIndex !== suppressDataIndex) suppressDataIndex = -1;
    hoveredDataIndex = pointerIndex === suppressDataIndex ? -1 : pointerIndex;
    if (pinnedDataIndex !== -1) drawExerciseGuide(pinnedDataIndex);
    if (hoveredDataIndex !== -1 && hoveredDataIndex !== pinnedDataIndex) drawExerciseGuide(hoveredDataIndex);

    // --- Draw Legend & Filter Options ---
    drawLegend();
    drawFilterOptions(); // Draw the filter UI

    let detailIndex = hoveredDataIndex !== -1 ? hoveredDataIndex : pinnedDataIndex;
    if (detailIndex !== -1 && detailIndex < dailyData.length) {
        if (hoveredDataIndex === -1) drawTooltip(dailyData[detailIndex], { x: mapIndexToX(detailIndex), y: chartStartY + 36 });
        else drawTooltip(dailyData[detailIndex]);
    }
}

function drawExerciseGuide(index) {
    let xHover = mapIndexToX(index);
    if (isNaN(xHover)) return;
    push();
    stroke(50, 50, 50, 180);
    strokeWeight(2);
    line(xHover, chartStartY, xHover, chartStartY + chartHeight);
    pop();
}

function exerciseIndexAt(px, py) {
    if (!dailyData.length || !(chartWidth > 0)) return -1;
    if (px < chartStartX || px > chartStartX + chartWidth || py < chartStartY || py > chartStartY + chartHeight) return -1;
    let xStep = chartWidth / (dailyData.length > 1 ? dailyData.length : 1);
    for (let i = 0; i < dailyData.length; i++) {
        let x = mapIndexToX(i);
        if (isNaN(x)) continue;
        if (px >= x - xStep / 2 && px < x + xStep / 2) return i;
    }
    return -1;
}


// --- Draw Daily Visual (Handles Grayscale Highlighting) ---
function drawDailyVisual(dayData) {
    let i = dayData.index;
    let x = mapIndexToX(i);
    if (isNaN(x) || !isFinite(x)) return;

    // 1. Determine grayscale
    let useGrayscale = false;
    if (activeFilterIndex !== -1 && filters[activeFilterIndex]) {
        try { if (!filters[activeFilterIndex].condition(dayData)) { useGrayscale = true; } }
        catch (e) { console.error("Filter error:", e); }
    }

    // 2. Calculate properties & Base Colors
    let barHeight = mapExerciseToHeight(dayData.exerciseH);
    let barY = chartStartY + chartHeight - barHeight;
    let baseMoodColor = getMoodColor(dayData.mood);
    let baseConsColor = consumptionMarkerColor;
    let baseIntColor = intakeMarkerOutlineColor; // Use outline color
    let capsuleRadius = barWidth / 2;
    if (isNaN(barHeight) || !isFinite(barHeight)) barHeight = 0;

    // 3. Determine Display Colors
    let displayMoodColor = useGrayscale ? getGrayscaleColor(baseMoodColor) : baseMoodColor;
    let displayConsColor = useGrayscale ? grayMarkerColor : baseConsColor;
    let displayIntColor = useGrayscale ? grayMarkerColor : baseIntColor;

    // 4. Calculate Marker properties
    let yConsumption = mapCaloriesToY(dayData.consumption);
    let yIntake = mapCaloriesToY(dayData.intake);
    let markerSize = max(4, barWidth * 0.6);
    let intakeMarkerDiameter = markerSize * 1.1; // Make intake circle larger
    let isConsValid = !isNaN(yConsumption) && isFinite(yConsumption);
    let isIntValid = !isNaN(yIntake) && isFinite(yIntake);

    push();

    // 5. Draw Exercise Bar
    fill(displayMoodColor); noStroke();
    if (barHeight > 0) { rect(x - barWidth / 2, barY, barWidth, barHeight, capsuleRadius); }

    // 6. Draw Calorie Markers
    // Consumption (+)
    if (isConsValid) { stroke(displayConsColor); strokeWeight(1.5); line(x - markerSize / 2, yConsumption, x + markerSize / 2, yConsumption); line(x, yConsumption - markerSize / 2, x, yConsumption + markerSize / 2); }
    // Intake (○ - Emerald Green Outline)
    if (isIntValid) { noFill(); stroke(displayIntColor); strokeWeight(1.5); ellipse(x, yIntake, intakeMarkerDiameter, intakeMarkerDiameter); }

    // Optional ticks inside colored bar
    if (!useGrayscale && barHeight > 10) { /* Draw ticks */ stroke(255, 255, 255, 150); strokeWeight(1); let nT = floor(barHeight / (barWidth*1.5)); nT=min(nT,10); for(let k=1;k<=nT;k++){ let tY=lerp(barY+capsuleRadius,chartStartY+chartHeight-capsuleRadius,k/(nT+1)); line(x-barWidth*0.2, tY, x+barWidth*0.2, tY); } }
    pop();
}


// --- Draw Chart Axes and Labels ---
function drawChartAxes() {
    push(); stroke(axisColor); strokeWeight(1); fill(labelColor);
    // Y Axis
    line(chartStartX,chartStartY,chartStartX,chartStartY+chartHeight); textAlign(RIGHT,CENTER);noStroke();textSize(tickLabelFontSize); let yTI=500; if(maxCaloriesPadded > 0) {yTI = pow(10,floor(log(maxCaloriesPadded)/log(10))) / 2;} yTI=max(50,yTI); for(let cV=0;cV<=maxCaloriesPadded+1;cV+=yTI){let y=mapCaloriesToY(cV);if(!isNaN(y) && y>=chartStartY && y<=chartStartY+chartHeight+5){text(int(cV),chartStartX-5,y);stroke(gridLineColor);strokeWeight(0.5);line(chartStartX,y,chartStartX+chartWidth,y);noStroke();fill(labelColor);}}
    // X Axis
    stroke(axisColor);strokeWeight(1); line(chartStartX,chartStartY+chartHeight,chartStartX+chartWidth,chartStartY+chartHeight); textAlign(CENTER,TOP);noStroke();textSize(tickLabelFontSize); let xTI=1; if(dailyData.length>0 && chartWidth > 0) { xTI=ceil(dailyData.length/(chartWidth/60));} xTI=max(1,xTI); for(let i=0;i<dailyData.length;i++){if(i%xTI===0||i===dailyData.length-1){let x=mapIndexToX(i);if(!isNaN(x)){let dL=dailyData[i].date.substring(0,5);if(x>=chartStartX-5&&x<=chartStartX+chartWidth+5){text(dL,x,chartStartY+chartHeight+5);stroke(gridLineColor);strokeWeight(0.5);line(x,chartStartY,x,chartStartY+chartHeight);noStroke();fill(labelColor);}}}}
    // Titles
    fill(0);textSize(axisLabelFontSize); push();translate(Math.max(16, chartStartX - 36),chartStartY+chartHeight/2);rotate(-HALF_PI);text("Calories (kcal)",0,0);pop();
    // *** REMOVED X Axis Title ***
    // text("Date (2025)",chartStartX+chartWidth/2,chartStartY+chartHeight+35+tickLabelFontSize);
    pop();
}

// --- Handle Mouse Interaction ---
function handleInteraction() { /* ... Same as before ... */ hoveredDataIndex=-1;if(mouseX<chartStartX||mouseX>chartStartX+chartWidth||mouseY<chartStartY||mouseY>chartStartY+chartHeight || dailyData.length === 0){return;}let sD=Infinity;let xStep=chartWidth/(dailyData.length>1?dailyData.length:1);for(let i=0;i<dailyData.length;i++){let pX=mapIndexToX(i);if(isNaN(pX)) continue; let d=abs(mouseX-pX);if(d<xStep/2&&d<sD){sD=d;hoveredDataIndex=i;}}}

// --- Draw Filter Options UI (Handles Wrapping) ---
function drawFilterOptions() {
    push();
    let startX = chartStartX; // Align filters with chart start
    let currentX = startX;
    let currentY = filterOptionStartY;
    let maxWidth = chartWidth; // Max width for filters is chart width
    let optionH = filterOptionLineHeight * 0.8; // Height of the button box
    let horizontalPadding = 15; // Padding inside button
    let spacing = 10; // Spacing between buttons

    filterOptionBoxes = []; // Clear old boxes

    textSize(filterFontSize);
    textAlign(LEFT, CENTER); // Align text left for width calculation

    for (let i = 0; i < filters.length; i++) {
        let label = filters[i].label;
        let w = textWidth(label) + 2 * horizontalPadding; // Calculate width needed

        // Check if it fits on the current line
        if (currentX + w > startX + maxWidth && currentX !== startX) { // If not first item and exceeds width
            currentX = startX; // Move to next line
            currentY += filterOptionLineHeight; // Increase Y position
        }

        // Check if filters go beyond canvas height (simple cutoff)
        if (currentY + optionH > height - 10) {
            console.warn("Filters cut off vertically.");
            break; // Stop drawing more filters if they go off screen
        }


        let x = currentX;
        let y = currentY;
        let h = optionH;

        // Store bounding box for click detection
        filterOptionBoxes.push({ x: x, y: y, w: w, h: h, index: i });

        // Draw background box
        if (i === activeFilterIndex) { fill(180); stroke(50); strokeWeight(1); }
        else { fill(230); noStroke(); }
        rect(x, y, w, h, 5);

        // Draw text centered within the box
        fill(i === activeFilterIndex ? 0 : 80);
        textAlign(CENTER, CENTER); // Center text in box
        text(label, x + w / 2, y + h / 2);

        currentX += w + spacing; // Move X for the next button
    }
    pop();
}

// --- mousePressed ---
function hitExerciseFilter(px, py) {
    for (let box of filterOptionBoxes) {
        if (px >= box.x && px <= box.x + box.w && py >= box.y && py <= box.y + box.h) return box;
    }
    return null;
}

function mousePressed() {
    let box = hitExerciseFilter(mouseX, mouseY);
    if (!box) return;
    if (activeFilterIndex === box.index) activeFilterIndex = -1;
    else activeFilterIndex = box.index;
    console.log("Active filter index:", activeFilterIndex);
}

function mouseClicked(event) {
    if (typeof sketchEventOnCanvas === 'function' && !sketchEventOnCanvas(event)) return;
    if (typeof RIGHT !== 'undefined' && mouseButton === RIGHT) return;
    let point = (typeof sketchEventPoint === 'function') ? sketchEventPoint(event) : { x: mouseX, y: mouseY };
    if (hitExerciseFilter(point.x, point.y)) return;
    let hit = exerciseIndexAt(point.x, point.y);
    if (hit === -1) {
        pinnedDataIndex = -1;
        suppressDataIndex = -1;
    } else if (hit === pinnedDataIndex) {
        pinnedDataIndex = -1;
        suppressDataIndex = hit;
    } else {
        pinnedDataIndex = hit;
        suppressDataIndex = -1;
    }
}

// --- Legend drawing function (Increased Spacing) ---
function drawLegend() {
    // y is local to the translated legend. The previous version added chartStartY
    // again after translating by chartStartY, which pushed the key off the canvas.
    let y = 0;
    let lineSpacing = legendRegularTextSize * 1.55;
    let sectionSpacing = 22;
    let titleSpacing = legendSectionTitleSize * 1.7;
    let rowSpacing = lineSpacing * 1.35;
    let indent = 15;
    let boxSize = legendRegularTextSize * 0.9;
    let markerSize = legendRegularTextSize * 0.8;
    let intakeLegendMarkerDiameter = markerSize * 1.1;

    push();
    translate(legendStartX, legendTop || chartStartY);

    fill(0); textSize(legendSectionTitleSize); textAlign(LEFT, TOP);
    text("Daily Bars:", 0, y); y += titleSpacing; textSize(legendRegularTextSize);
    text("Height = Exercise Hours", indent, y); y += lineSpacing;
    text(`(${minExercise?.toFixed(1) ?? 'N/A'} to ${maxExercise?.toFixed(1) ?? 'N/A'} h)`, indent + 10, y); y += lineSpacing * 1.45;
    text("Color = Mood Score", indent, y);
    y += titleSpacing;
    let moodStartX = indent + 10;
    let itemsPerRow = max(1, floor((legendWidth - moodStartX) / 108));
    let moodItemCount = 0;
    let rowsUsed = 0;
    for (let i = 0; i < moodColorMapping.length; i++) {
        let mapping = moodColorMapping[i];
        let colIndex = moodItemCount % itemsPerRow;
        let rowIndex = floor(moodItemCount / itemsPerRow);
        let yPos = y + rowIndex * rowSpacing;
        let xPos = moodStartX + colIndex * ((legendWidth - moodStartX) / itemsPerRow);
        fill(p5MoodColors[mapping.hex]); noStroke();
        rect(xPos, yPos - boxSize / 2, boxSize, boxSize);
        fill(0); textAlign(LEFT, CENTER);
        text(mapping.label, xPos + boxSize + 5, yPos, ((legendWidth - moodStartX) / itemsPerRow) - boxSize - 10);
        moodItemCount++;
        rowsUsed = max(rowsUsed, rowIndex + 1);
    }
    y += rowsUsed * rowSpacing + sectionSpacing;

    fill(0); textSize(legendSectionTitleSize); textAlign(LEFT, TOP);
    text("Calorie Markers:", 0, y); y += titleSpacing; textSize(legendRegularTextSize); textAlign(LEFT, CENTER);
    push(); translate(indent + markerSize / 2, y); stroke(consumptionMarkerColor); strokeWeight(1.5); line(-markerSize / 2, 0, markerSize / 2, 0); line(0, -markerSize / 2, 0, markerSize / 2); pop();
    fill(0); text("Consumption (+)", indent + markerSize + 5, y); y += lineSpacing;
    push(); translate(indent + intakeLegendMarkerDiameter / 2, y); noFill(); stroke(intakeMarkerOutlineColor); strokeWeight(1.5); ellipse(0, 0, intakeLegendMarkerDiameter, intakeLegendMarkerDiameter); pop();
    fill(0); text("Intake (○)", indent + intakeLegendMarkerDiameter + 5, y); y += sectionSpacing;

    fill(0); textSize(legendSectionTitleSize); textAlign(LEFT, TOP);
    text("Interaction:", 0, y); y += titleSpacing * 0.85; textSize(legendRegularTextSize);
    text("Hover or tap a day.", indent, y); y += lineSpacing;
    text("Click options below chart", indent, y); y += lineSpacing * 0.85;
    text("to highlight (others gray).", indent + 10, y);

    pop();
}


// --- Tooltip drawing function ---
function drawTooltip(data, anchor) {
     const lines = [ `Date: ${data.date}`, `Mood: ${data.mood.toFixed(1)} / 10`, `Exercise: ${data.exerciseH.toFixed(1)} h`, `Consumed: ${data.consumption} kcal`, `Intake: ${data.intake} kcal` ];
    textSize(tooltipTextSize); let maxWidth = 0; for (const line of lines) { maxWidth = max(maxWidth, textWidth(line)); } let textHeight = (lines.length -1) * tooltipLineHeight + tooltipTextSize; let tooltipWidth = maxWidth + 2 * tooltipPadding; let tooltipHeight = textHeight + 2 * tooltipPadding;
    let ax = anchor ? anchor.x : mouseX; let ay = anchor ? anchor.y : mouseY;
    let tooltipX = ax + 15; let tooltipY = ay - tooltipHeight - 5; if (tooltipY < 10) { tooltipY = ay + 15; } if (tooltipX + tooltipWidth > width - 10) { tooltipX = ax - tooltipWidth - 15; } if (tooltipX < 10) { tooltipX = 10; } if (tooltipY + tooltipHeight > height - 10) { tooltipY = height - 10 - tooltipHeight; }
    fill(50, 50, 50, 220); noStroke(); rect(tooltipX, tooltipY, tooltipWidth, tooltipHeight, 4);
    fill(255); textSize(tooltipTextSize); textAlign(LEFT, TOP); for (let i = 0; i < lines.length; i++) { text(lines[i], tooltipX + tooltipPadding, tooltipY + tooltipPadding + i * tooltipLineHeight); }
}