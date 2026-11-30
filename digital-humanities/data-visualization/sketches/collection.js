// --- Data ---
const dataString = `Date	Mood Rating (Score:0-10)	Sleeping (h)	Sunbathing (h)	Exercise (h)	Eating (h) 	Studying (h)	Entertainment (h) 	Outdoor tour(h)	Chatting (h)	Volunteering (h)
01/03/2025	5	6.5	2	1	4	7	2	8	5	0
02/03/2025	6.5	7	2	0.5	2.5	8	1.5	0	1	0
03/03/2025	4	7.5	2.5	0.8	1	5.5	0.5	0	0.5	0
04/03/2025	3	8	1	2	1	10	0.5	0	0.5	0
05/03/2025	5	8	1.5	1.5	2	4	1	0	2.5	3
06/03/2025	6	6.5	0.8	0.5	2.5	9	1	0	1	0
07/03/2025	6.5	7.5	1	2	1.5	9	0.5	0	1.5	0
08/03/2025	6	6	0	1	1	6.5	0.3	0	3	2.5
09/03/2025	4	5.5	1.5	1	3	7	1.5	2	2	0
10/03/2025	3	6.5	1.5	1	2	8.5	0.5	0	1	0
11/03/2025	4	8	2.3	1.5	1	8	0.5	0	2	0
12/03/2025	5	8.5	0	1.5	2	4	2	0	2	2
13/03/2025	4	5.5	0	1.5	1	7	1.5	0	2.5	0
14/03/2025	5	5	0.5	2	1	6	1	3	0.3	0
15/03/2025	3.5	6.5	3	1	3	5	1	0	1.5	1
16/03/2025	2	5.5	1	1.5	2.5	5	0.5	5	3	1
17/03/2025	3	7	0	1.5	2	7	2.5	0	2	0
18/03/2025	3	6.5	0.5	1	1.5	10	0.5	0	3.5	0
19/03/2025	5	6.5	0	1.3	2.3	7	2.5	0	0.5	0
20/03/2025	4	6	2	2	1	7	2	0	1	3
21/03/2025	5	6	0	2.5	1.7	8	0.5	0	1	0
22/03/2025	6	6	0	4	1.7	0	1	6	4.5	1
23/03/2025	5	6.5	3	0.3	1.2	8	2.5	5	1	0
24/03/2025	7	7	3	1.6	1	8	1	0	0.5	0
25/03/2025	8	5	2	0.8	1.7	9.5	2	0	1	1.5
26/03/2025	7	5	0	0.6	1	4	2	0	0.5	0.5
27/03/2025	7	8	1	0.4	2.2	8	3	0	0.5	1
28/03/2025	6	7	2	2.3	2.5	7	0.5	0	1.5	0.5
29/03/2025	7.5	8	0.5	2	2.2	6.5	1.2	0	1	1
30/03/2025	5	6.5	0	0.6	1	5	1.5	3.5	3	0
31/03/2025	3	7	0	1.7	1	8	1.5	0	1	0.5
01/04/2025	7.5	6	1	1.5	1	10	0.5	0	3.5	1
02/04/2025	3	7	1.5	1.5	1.4	9	2	0	0.5	3
03/04/2025	2	7	3.5	2	1	7	2	0	1.5	2
04/04/2025	6	6.5	2	0.5	3	5	2	0	1.5	0.5
05/04/2025	3	6.5	2	1.5	1.5	8	1.5	0	1.5	3
06/04/2025	5	7	4	1	1	1	4	4	2	0
07/04/2025	6.5	7	6	3	0.7	0	0.5	6	3	0.5
08/04/2025	6	8	7	4	1	0	0.5	8	4	0
09/04/2025	1	5	0.5	0.2	0.7	1	4	0	0.3	1
10/04/2025	3	15	4	1.5	1	2	1	0	1.5	0
11/04/2025	4	10	2.5	1	0.5	4	2	0	1.5	0
12/04/2025	5	8	2	2	2.5	5	3.5	1	0.5	0
13/04/2025	8	7.5	3	2	0.8	8	2.5	3.5	1.5	0
14/04/2025	5	6.5	4	2	1.5	4	2	0	1	0
15/04/2025	7	7	1.5	2	2.5	5	1.5	0	3.5	0
16/04/2025	7.5	7	3	2	2.5	6	5	0	3	2
17/04/2025	6.5	6.5	1	0.5	2	8	1	0	1	0`;
const activities = [
  { key: 'sleepingH', name: 'Sleeping', color: '#6694d1' },
  { key: 'studyingH', name: 'Studying', color: '#F08080' },
  { key: 'volunteeringH', name: 'Volunteering', color: '#754fcd' },
  { key: 'exerciseH', name: 'Exercise', color: '#FF69B4' },
  { key: 'outdoorH', name: 'Outdoor Tour', color: '#ce6bcd' },
  { key: 'eatingH', name: 'Eating', color: '#9ACD32' },
  { key: 'sunbathingH', name: 'Sunbathing', color: '#FFA500' },
  { key: 'chattingH', name: 'Chatting', color: '#6B8E23' },
  { key: 'entertainmentH', name: 'Entertainment', color: '#3ea478' }
];

// --- Global Declarations ---
let dailyData = [];
let numRows, numCols;

const moodColorMapping = [
    { min: 0, max: 2.99, hex: '#99B7F5', label: 'Very Bad Mood (0-2)'},
    { min: 3, max: 4.99, hex: '#267F53', label: 'Low Mood (3-4)'},
    { min: 5, max: 6.99, hex: '#FCCA59', label: 'Calm Mood (5-6)'},
    { min: 7, max: 8.99, hex: '#F296BD', label: 'Positive Mood (7-8)'},
    { min: 9, max: 10, hex: '#F5793B', label: 'Very Good Mood (9-10)'}
];
let p5MoodColors = {};

// --- Layout Variables ---
// --- Base Preferences ---
const targetSquareSize = 120;
const minSquareSize = 60;
const minCellPadding = 4;
const baseGridPadding = 8;
const baseLegendMarginX = 30;
const baseLegendMarginY = 25;

// --- Dynamic Layout Variables (Calculated in calculateLayout) ---
let canvasWidth, canvasHeight;
let gridPadding;
let legendMarginX;
let cellDrawWidth, cellDrawHeight;
let gridStartX, gridStartY, gridTotalWidth, gridTotalHeight;
let squareSize;
let legendAreaHeight;
let filterOptionStartY, filterOptionLineHeight;
let bottomMarginForFilters = 110;

// --- Font Sizes ---
const dateLabelFontSize = 12;
const legendSectionTitleSize = 18;
const legendRegularTextSize = 15;
const filterFontSize = 16;
const tooltipTextSize = 14;
const tooltipLineHeight = tooltipTextSize * 1.4;
const tooltipPadding = 10;

// --- Ripple Parameters ---
const baseRadiusSpacing = 4.0;
const pointsPerEllipse = 80;
const baseStrokeWeightMin = 1.2; const baseStrokeWeightMax = 2.8;
const strokeWeightVarMax = 0.8; const baseExpansionSpeed = 0.06;
const expansionSpeedVariation = 0.02; const baseNoiseMagnitude = 0.45;
const noiseMagnitudeVar = 0.35; const noiseTimeScale = 0.004;
const baseNoiseFreqScale = 0.60; const noiseFreqScaleVar = 0.20;
const fadeDuration = 120;
const fixedRandomSeed = 54321;

// --- Interaction & Filter ---
let hoveredDayIndex = -1;
let pinnedDayIndex = -1;
let suppressDayIndex = -1;
let activeFilterIndex = -1;
const filters = [
    { label: 'Mood score > 6',       condition: (day) => day.mood > 6 },
    { label: 'Sleeping Time ≥ 8', condition: (day) => day.sleepingH >= 8 },
    { label: 'Sunbathing Time ≥ 2', condition: (day) => day.sunbathingH >= 2 },
    { label: 'Studying Time ≥ 8', condition: (day) => day.studyingH >= 8 }
];
let filterOptionBoxes = [];
let bgColor; // <<< CONFIRMED: Global declaration is here


// --- Setup ---
function setup() {
    bgColor = color('#eee7dc'); // <<< CONFIRMED: Assignment is here in setup()
    for (let mapping of moodColorMapping) { p5MoodColors[mapping.hex] = color(mapping.hex); }
    parseData();
    if (dailyData.length === 0) { console.error("No data parsed!"); return; }

    // Size to the iframe, not the outer page. Height is recalculated from the grid.
    createCanvas(document.documentElement.clientWidth || windowWidth, 480);
    calculateLayout(); // Calculate initial layout

    pixelDensity(1);
    noiseDetail(3, 0.5);
    textFont('sans-serif');
}

// --- Function to Calculate Layout ---
function calculateLayout() {
    canvasWidth = document.documentElement.clientWidth || windowWidth;
    bottomMarginForFilters = canvasWidth < 640 ? 260 : 120;

    // Adjust spacing based on width
    legendMarginX = max(15, baseLegendMarginX * (canvasWidth / 1000));
    gridPadding = max(5, baseGridPadding * (canvasWidth / 1000));

    // Determine Number of Columns
    let availableWidthForGrid = canvasWidth - 2 * legendMarginX;
    let minCellWidth = minSquareSize + minCellPadding;
    numCols = floor((availableWidthForGrid + gridPadding) / (minCellWidth + gridPadding));
    numCols = max(2, min(8, numCols));

    // Calculate Cell and Square Size
    cellDrawWidth = (availableWidthForGrid - (numCols - 1) * gridPadding) / numCols;
    cellDrawHeight = cellDrawWidth;
    let potentialSquareSize = cellDrawWidth - minCellPadding;
    squareSize = floor(max(minSquareSize, min(targetSquareSize, potentialSquareSize)));

    // Calculate Grid Dimensions
    numRows = ceil(dailyData.length / numCols);
    gridTotalWidth = numCols * cellDrawWidth + (numCols - 1) * gridPadding;
    gridTotalHeight = numRows * cellDrawHeight + (numRows - 1) * gridPadding;

    // Calculate Legend Height
    legendAreaHeight = calculateResponsiveLegendHeight(canvasWidth, legendMarginX, baseLegendMarginY);

    // Calculate Canvas Height
    canvasHeight = ceil(legendAreaHeight + gridTotalHeight + bottomMarginForFilters);

    // Resize Canvas
    resizeCanvas(ceil(canvasWidth), ceil(canvasHeight));
    console.log(`Resized to: ${ceil(canvasWidth)}x${ceil(canvasHeight)}, Cols: ${numCols}, SqSize: ${squareSize}`);

    // Calculate Grid Start Position
    gridStartX = legendMarginX;
    gridStartY = legendAreaHeight;

    // Calculate Filter Button Position
    filterOptionLineHeight = filterFontSize * 2.5;
    filterOptionStartY = gridStartY + gridTotalHeight + 35;

    // Regenerate Ripple Positions for New Layout
    if (dailyData.length > 0) {
        console.log("Regenerating ripple positions for new layout...");
        randomSeed(fixedRandomSeed); noiseSeed(fixedRandomSeed + 1);
        for (let i = 0; i < dailyData.length; i++) {
           let day = dailyData[i]; let col = i % numCols; let row = floor(i / numCols);
           let cellX = gridStartX + col * (cellDrawWidth + gridPadding);
           let cellY = gridStartY + row * (cellDrawHeight + gridPadding);
           let sqX = cellX + (cellDrawWidth - squareSize) / 2;
           let sqY = cellY + (cellDrawHeight - squareSize) / 2;
           regenerateRipplesForDay(day, sqX, sqY, squareSize);
        }
    }
    if (typeof publishSketchHeight === 'function') publishSketchHeight('collection');
}

// --- Window Resized Event ---
function windowResized() {
    calculateLayout();
}

// --- Helper Function to Estimate Legend Height ---
function calculateResponsiveLegendHeight(currentCanvasWidth, currentMarginX, topMargin) {
    let lineSpacing = legendRegularTextSize * 1.35;
    let titleSpacing = legendSectionTitleSize * 1.35;
    let rowSpacing = legendRegularTextSize * 1.3;
    let sectionGap = 28;
    let moodLabelHeight = legendRegularTextSize * 1.6;
    let indent = 15;

    // Estimate Interaction width
    textSize(legendSectionTitleSize); let interactionTitleWidth = textWidth("Interaction:");
    textSize(legendRegularTextSize); let interactionTextWidth = textWidth("Click buttons below grid to highlight days.") + indent;
    let interactionMinWidthEst = max(interactionTitleWidth, interactionTextWidth) + 40;
    const stackLegend = currentCanvasWidth < 720;
    if (stackLegend) interactionMinWidthEst = 0;

    // --- Left Column Height ---
    let activityColSpacing = 170;
    let actCols = 2;
    let availableLeftWidth = currentCanvasWidth - 2 * currentMarginX - interactionMinWidthEst;
    if (availableLeftWidth < activityColSpacing * 1.5) { actCols = 1; }
    let rippleKeyRows = ceil(activities.length / actCols);
    let leftHeight1 = titleSpacing + lineSpacing * 2 + rowSpacing * 1.2 + rowSpacing * rippleKeyRows;

    // Mood Keys wrapping
    let moodKeyStartX = currentMarginX + indent;
    let moodKeyMaxX = currentCanvasWidth - currentMarginX - interactionMinWidthEst;
    moodKeyMaxX = max(moodKeyMaxX, moodKeyStartX + 200);
    let moodRows = 1;
    let currentMoodX = moodKeyStartX;
    let moodHSpacing = 10;
    textSize(legendRegularTextSize);
    for (let i = 0; i < moodColorMapping.length; i++) {
        let mapping = moodColorMapping[i];
        let moodLabelWidth = textWidth(mapping.label) + 20;
        if (currentMoodX + moodLabelWidth > moodKeyMaxX && currentMoodX !== moodKeyStartX) {
            currentMoodX = moodKeyStartX; moodRows++;
        }
        currentMoodX += moodLabelWidth + moodHSpacing;
    }
    let leftHeight2 = sectionGap + titleSpacing + moodLabelHeight * moodRows + 6 * (moodRows -1);
    let leftHeight = leftHeight1 + leftHeight2;

    // --- Right Column Height ---
    let rightHeight = titleSpacing * 0.9 + lineSpacing * 2;

    if (stackLegend) return leftHeight + rightHeight + topMargin + 24;
    return max(leftHeight, rightHeight) + topMargin + 15;
}

// --- Data Parsing ---
function parseData() { dailyData = []; let lines = dataString.trim().split('\n'); let headerLine=lines.shift();let headers=headerLine.split('\t').map(h=>h.trim()); let headerToKeyMap={'Mood Rating (Score:0-10)':'mood'};activities.forEach(act=>{let nameMatch=headers.find(h=>h.includes(act.name.split(' ')[0]));if(nameMatch){headerToKeyMap[nameMatch]=act.key;}else{console.warn(`No header match for: ${act.name}`);}}); headerToKeyMap['Outdoor tour(h)'] = 'outdoorH'; headerToKeyMap['Sleeping (h)'] = 'sleepingH';
for(let i=0;i<lines.length;i++){let columns=lines[i].split('\t');if(columns.length===headers.length){let dayObj={index:i,ripples:[]};let validRow=true;for(let j=0;j<headers.length;j++){let header=headers[j];let value=columns[j].trim();if(header==='Date'){if(!/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(value)){validRow=false;break;}dayObj.date=value;}else{let numValue=parseFloat(value);if(isNaN(numValue)){numValue = 0;}let key=headerToKeyMap[header];if(key){dayObj[key]=numValue;}else if(header!=='Date'){}}}if(validRow){dailyData.push(dayObj);}}else{console.warn(`Col count mismatch row ${i+1}`);}}console.log(`Parsed ${dailyData.length} data points.`);}
// --- Get Mood Color ---
function getMoodColor(moodScore) { for(let m of moodColorMapping){if(moodScore>=m.min-0.01&&moodScore<=m.max+0.01){return p5MoodColors[m.hex];}} return color(200); }
// --- Helper: Get Grayscale Color ---
function getGrayscaleColor(p5Color) { if(!p5Color)return color(150,150);let r=red(p5Color);let g=green(p5Color);let b=blue(p5Color);let gV=0.299*r+0.587*g+0.114*b;let oA=alpha(p5Color);return color(gV,gV,gV,oA*0.7);}

// --- Regenerate Ripples for a Specific Day ---
function regenerateRipplesForDay(dayObject, sqX, sqY, sqSize) {
    if (!dayObject || !sqSize || sqSize <= 0) {
        if(dayObject) dayObject.ripples = [];
        return;
    }
    dayObject.ripples = [];
    randomSeed(fixedRandomSeed + dayObject.index * 10);
    for (let i = 0; i < activities.length; i++) {
        let act = activities[i];
        let hours = dayObject[act.key];
        if (hours !== undefined && hours > 0) {
            let numLines = round(hours);
            if (numLines > 0) {
                let rX = random(sqX + sqSize * 0.25, sqX + sqSize * 0.75);
                let rY = random(sqY + sqSize * 0.25, sqY + sqSize * 0.75);
                // Create a NEW Ripple instance which will now loop
                dayObject.ripples.push(new Ripple(rX, rY, numLines, act.color));
            }
        }
    }
    randomSeed(fixedRandomSeed + frameCount); // Reset random seed for other potential random calls
}

// --- Draw function ---
function draw() {
    background(bgColor); // <<< CONFIRMED: Using bgColor variable here
    if (typeof publishSketchReady === 'function') publishSketchReady('collection');
    if (typeof squareSize === 'undefined' || squareSize <= 0 || dailyData.length === 0 || !gridStartY || !canvasHeight) {
        fill(0); textSize(20); textAlign(CENTER, CENTER);
        text("Loading / Calculating Layout...", width/2, height/2);
        return;
    }

    drawLegend();
    hoveredDayIndex = -1;
    let dayPointer = false;
    if (suppressDayIndex !== -1 && dayIndexAt(mouseX, mouseY) !== suppressDayIndex) suppressDayIndex = -1;

    // --- Draw Grid Cells ---
    for (let i = 0; i < dailyData.length; i++) {
        let day = dailyData[i];
        let col = i % numCols;
        let gridRow = floor(i / numCols);
        let cellX = gridStartX + col * (cellDrawWidth + gridPadding);
        let cellY = gridStartY + gridRow * (cellDrawHeight + gridPadding);
        let sqX = cellX + (cellDrawWidth - squareSize) / 2;
        let sqY = cellY + (cellDrawHeight - squareSize) / 2;

        // --- Highlighting/Grayscale Logic ---
        let useGrayscale = false;
        if (activeFilterIndex !== -1 && filters[activeFilterIndex]) {
            if (!filters[activeFilterIndex].condition(day)) { useGrayscale = true; }
        }
        let currentMoodColor = getMoodColor(day.mood);
        let displayMoodColor = useGrayscale ? getGrayscaleColor(currentMoodColor) : currentMoodColor;

        // Hover previews a day. A pinned day keeps its outline after the pointer leaves.
        let overSquare = mouseX >= sqX && mouseX <= sqX + squareSize && mouseY >= sqY && mouseY <= sqY + squareSize;
        if (overSquare) dayPointer = true;
        if (i === suppressDayIndex) overSquare = false;
        if (overSquare && !useGrayscale) hoveredDayIndex = i;
        if ((overSquare && !useGrayscale) || i === pinnedDayIndex) {
            stroke(0, 50); strokeWeight(1.5);
        } else {
            noStroke();
        }

        // Draw Square
        fill(displayMoodColor);
        rect(sqX, sqY, squareSize, squareSize, 3);

        // Draw Date
        fill(useGrayscale ? 120 : 0, 200); textSize(dateLabelFontSize);
        textAlign(LEFT, TOP); textFont('Arial');
        text(day.date.substring(0, 5), sqX + 6, sqY + 5);
        textFont('sans-serif');

        // Draw Ripples
        if(day.ripples && day.ripples.length > 0) {
            push();
            drawingContext.save();
            drawingContext.beginPath();
            drawingContext.rect(sqX, sqY, squareSize, squareSize);
            drawingContext.clip();
            // Removed allRipplesDead check

            for (let j = day.ripples.length - 1; j >= 0; j--) {
                 if(day.ripples[j] && typeof day.ripples[j].update === 'function') {
                    day.ripples[j].update(); // Will now loop internally
                    day.ripples[j].display(sqX, sqY, squareSize, useGrayscale);
                    // Removed isDead check
                 } else if (day.ripples[j]) {
                     day.ripples.splice(j, 1); // Cleanup potentially bad ripple data
                 }
            }
            drawingContext.restore();
            pop();
            // Removed respawn logic based on allRipplesDead
        }
    }
    noStroke();

    drawFilterOptions();
    cursor(dayPointer ? 'pointer' : 'default');
    let detailIndex = hoveredDayIndex !== -1 ? hoveredDayIndex : pinnedDayIndex;
    if (detailIndex !== -1 && dailyData[detailIndex]) {
        if (hoveredDayIndex === -1) drawTooltip(dailyData[detailIndex], squareCenter(detailIndex));
        else drawTooltip(dailyData[detailIndex]);
    }
}

// --- Ripple Class (Modified for Looping) ---
class Ripple {
    constructor(x, y, numLines, hexColor) {
        this.x = x;
        this.y = y;
        this.numLines = max(1, numLines);
        this.color = color(hexColor);
        this.initialRadiusSpacing = baseRadiusSpacing; // <<< Store base spacing
        this.baseRadii = [];
        this.alphas = [];
        this.lifespans = []; // Still used to time the fade start of each cycle

        this.noiseXSeed = random(10000);
        this.noiseYSeed = random(10000);
        this.noiseAngleOffset = random(TWO_PI);
        this.noiseMagnitudeMultiplier = random(1.0 - noiseMagnitudeVar, 1.0 + noiseMagnitudeVar);
        this.noiseFreqScaleMultiplier = random(1.0 - noiseFreqScaleVar, 1.0 + noiseFreqScaleVar);
        this.baseStrokeWeight = random(baseStrokeWeightMin, baseStrokeWeightMax);
        this.strokeWeightVariation = random(0, strokeWeightVarMax);
        this.expansionSpeed = baseExpansionSpeed + random(-expansionSpeedVariation, expansionSpeedVariation);
        this.creationFrame = frameCount; // Keep track of when it was created for initial timing

        for (let i = 0; i < this.numLines; i++) {
            let bR = (i + 1) * this.initialRadiusSpacing; // Use stored spacing
            this.baseRadii.push(bR);
            this.alphas.push(255);
            // Set the lifespan for the *first* fade cycle
            this.lifespans.push(this.creationFrame + random(150, 300) + i * 10);
        }
    }

    update() {
        for (let i = 0; i < this.numLines; i++) {
            this.baseRadii[i] += this.expansionSpeed;

            // Check if the fade should start based on the lifespan timer
            if (frameCount > this.lifespans[i]) {
                this.alphas[i] -= 255 / fadeDuration; // Decrease alpha to fade out
                this.alphas[i] = max(0, this.alphas[i]); // Clamp alpha at 0
            }

            // >>> ADDED RESET LOGIC <<<
            // If alpha has faded completely, reset this line for the next loop
            if (this.alphas[i] <= 0) {
                this.baseRadii[i] = (i + 1) * this.initialRadiusSpacing; // Reset radius to initial value
                this.alphas[i] = 255; // Reset alpha to fully visible
                // Reset the lifespan timer for the *next* cycle's fade start
                this.lifespans[i] = frameCount + random(150, 300) + i * 10;
            }
        }
    }

    display(boundX, boundY, boundSize, useGrayscale) {
        noFill();
        for (let i = 0; i < this.numLines; i++) {
            // Only draw if alpha is significant enough (prevents drawing fully transparent lines)
            if (this.alphas[i] < 5) continue;

            let bR = this.baseRadii[i];
            if (bR < 1) continue; // Avoid drawing tiny dots if radius is too small

            let currentStrokeWeight = this.baseStrokeWeight + random(-this.strokeWeightVariation, this.strokeWeightVariation);
            strokeWeight(max(0.5, currentStrokeWeight));

            let displayColor = useGrayscale ? getGrayscaleColor(this.color) : this.color;
            // Apply the current alpha value for fading effect
            stroke(red(displayColor), green(displayColor), blue(displayColor), this.alphas[i]);

            this.drawDistortedRippleLine(
                this.x, this.y, bR, pointsPerEllipse,
                bR * baseNoiseMagnitude * this.noiseMagnitudeMultiplier,
                noiseTimeScale, this.noiseXSeed, this.noiseYSeed,
                this.noiseAngleOffset + i * 0.15,
                baseNoiseFreqScale * this.noiseFreqScaleMultiplier
            );
        }
    }

    // drawDistortedRippleLine remains the same
    drawDistortedRippleLine(cx,cy,bR,nP,nM,nTS,nSX,nSY,aO,nFS){
        if(bR <= 0 || nP < 3) return;
        beginShape();
        for(let i = 0; i <= nP; i++){
            let angle = map(i, 0, nP, 0, TWO_PI) + aO;
            let noiseX = cos(angle) * nFS + nSX + 1000;
            let noiseY = sin(angle) * nFS + nSY + 2000;
            let timeComponent = frameCount * nTS + 3000;
            let noiseValue = noise(noiseX, noiseY, timeComponent);
            let displacement = map(noiseValue, 0, 1, -nM, nM);
            let currentRadius = max(0.5, bR + displacement);
            let x = cx + currentRadius * cos(angle);
            let y = cy + currentRadius * sin(angle);
            vertex(x, y);
        }
        endShape(CLOSE);
    }
}

// --- Draw Filter Options UI ---
function drawFilterOptions() {
    push();
    let startX = gridStartX;
    let currentX = startX;
    let currentY = filterOptionStartY;
    let maxFilterAreaWidth = gridTotalWidth; // Use calculated grid width
    let optionH = filterOptionLineHeight * 0.7;
    let horizontalPadding = 20;
    let spacing = 12;
    filterOptionBoxes = [];
    textSize(filterFontSize); textFont('Arial', filterFontSize);

    // Calculate widths
    let totalButtonWidth = 0;
    let individualWidths = [];
    for (let i = 0; i < filters.length; i++) {
        let w = textWidth(filters[i].label) + 2 * horizontalPadding;
        individualWidths.push(w);
        totalButtonWidth += w;
    }
    totalButtonWidth += (filters.length - 1) * spacing;

    // Center if possible
    if (totalButtonWidth < maxFilterAreaWidth) {
         startX = gridStartX + (maxFilterAreaWidth - totalButtonWidth) / 2;
         currentX = startX;
    } else {
        currentX = startX;
    }

    // Draw buttons
    for (let i = 0; i < filters.length; i++) {
        let label = filters[i].label;
        let w = individualWidths[i];
        if (currentX + w > gridStartX + maxFilterAreaWidth && currentX !== startX) {
            currentX = startX; currentY += filterOptionLineHeight;
        }
        if (currentY + optionH > height - 15) { break; } // Prevent drawing off screen

        let x = currentX; let y = currentY; let h = optionH;
        filterOptionBoxes.push({ x: x, y: y, w: w, h: h, index: i });

        if (i === activeFilterIndex) { fill(140); stroke(30); strokeWeight(1.5); }
        else { fill(215); noStroke(); }
        rect(x, y, w, h, 6);

        fill(i === activeFilterIndex ? 255 : 0); textAlign(CENTER, CENTER);
        text(label, x + w / 2, y + h / 2 + 1);
        currentX += w + spacing;
    }
    textFont('sans-serif'); pop();
}

function squareBox(i) {
    let col = i % numCols;
    let gridRow = floor(i / numCols);
    let cellX = gridStartX + col * (cellDrawWidth + gridPadding);
    let cellY = gridStartY + gridRow * (cellDrawHeight + gridPadding);
    return {
        x: cellX + (cellDrawWidth - squareSize) / 2,
        y: cellY + (cellDrawHeight - squareSize) / 2,
        s: squareSize
    };
}

function squareCenter(i) {
    let box = squareBox(i);
    return { x: box.x + box.s / 2, y: box.y + box.s / 2 };
}

function dayIndexAt(px, py) {
    if (!squareSize || squareSize <= 0) return -1;
    for (let i = 0; i < dailyData.length; i++) {
        let box = squareBox(i);
        if (px >= box.x && px <= box.x + box.s && py >= box.y && py <= box.y + box.s) return i;
    }
    return -1;
}

function hitFilter(px, py) {
    for (let b of filterOptionBoxes) {
        if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) return b;
    }
    return null;
}

// --- mousePressed ---
function mousePressed() {
    let box = hitFilter(mouseX, mouseY);
    if (!box) return;
    if (activeFilterIndex === box.index) activeFilterIndex = -1;
    else activeFilterIndex = box.index;
    console.log("Filter:", activeFilterIndex === -1 ? "None" : filters[activeFilterIndex].label);
}

// Click or tap pins the day's details. The same day, or empty canvas, clears it.
function mouseClicked(event) {
    if (typeof sketchEventOnCanvas === 'function' && !sketchEventOnCanvas(event)) return;
    if (typeof RIGHT !== 'undefined' && mouseButton === RIGHT) return;
    let point = (typeof sketchEventPoint === 'function') ? sketchEventPoint(event) : { x: mouseX, y: mouseY };
    if (hitFilter(point.x, point.y)) return;
    let hit = dayIndexAt(point.x, point.y);
    if (hit === -1) {
        pinnedDayIndex = -1;
        suppressDayIndex = -1;
    } else if (hit === pinnedDayIndex) {
        pinnedDayIndex = -1;
        suppressDayIndex = hit;
    } else {
        pinnedDayIndex = hit;
        suppressDayIndex = -1;
    }
}

// --- Legend drawing function ---
function drawLegend() {
    push();
    let currentY;
    let indent = 15;
    let boxSize = legendRegularTextSize * 0.9;
    let textKeyGap = 10;
    let activityColSpacing = 170;
    let sectionGap = 28;
    let lineSpacing = legendRegularTextSize * 1.35;
    let titleSpacing = legendSectionTitleSize * 1.35;
    let rowSpacing = legendRegularTextSize * 1.3;

    let leftColX = legendMarginX;
    currentY = baseLegendMarginY; // Start drawing from the top margin

    // Estimate Interaction width
    textSize(legendSectionTitleSize); let interactionTitleWidth = textWidth("Interaction:");
    textSize(legendRegularTextSize); let interactionTextWidth = textWidth("Click buttons below grid to highlight days.") + indent;
    let interactionMinWidthEst = max(interactionTitleWidth, interactionTextWidth) + 40;
    const stackLegend = canvasWidth < 720;
    if (stackLegend) interactionMinWidthEst = 0;

    // --- LEFT COLUMN ---
    // Ripples Section Title
    fill(0); textSize(legendSectionTitleSize); textAlign(LEFT, TOP); textStyle(BOLD);
    text("Ripples = Activities:", leftColX, currentY); textStyle(NORMAL);
    currentY += titleSpacing * 0.9;
    textSize(legendRegularTextSize); textAlign(LEFT, TOP);
    text("Color = Activity Type", leftColX + indent, currentY); currentY += lineSpacing * 0.9;
    text("# Lines = Hours Spent", leftColX + indent, currentY); currentY += rowSpacing * 1.3;

    // Activity Keys
    let availableLeftWidth = canvasWidth - 2 * legendMarginX - interactionMinWidthEst;
    if (stackLegend) activityColSpacing = min(170, max(120, (availableLeftWidth - indent) / 2));
    let actCols = (availableLeftWidth < activityColSpacing * 1.5) ? 1 : 2;
    let key1X = leftColX + indent;
    let key2X = key1X + activityColSpacing;
    let keyStartY = currentY;
    for(let i=0; i < activities.length; i++){
        let act = activities[i];
        let c = i % actCols; let r = floor(i / actCols);
        let xPos = (actCols === 1) ? key1X : ((c === 0) ? key1X : key2X);
        let yPos = keyStartY + r * rowSpacing;
        drawActivityKey(act, xPos, yPos, boxSize, textKeyGap);
    }
    currentY = keyStartY + ceil(activities.length / actCols) * rowSpacing;

    // Mood Section
    currentY += sectionGap;
    fill(0); textSize(legendSectionTitleSize); textAlign(LEFT, TOP); textStyle(BOLD);
    text("Daily Square Color:", leftColX, currentY); textStyle(NORMAL);
    currentY += titleSpacing;

    // Mood keys
    let moodKeyStartX = leftColX + indent;
    let moodKeyX = moodKeyStartX;
    let moodKeyY = currentY;
    let moodKeyMaxX = canvasWidth - legendMarginX - interactionMinWidthEst;
    moodKeyMaxX = max(moodKeyMaxX, moodKeyStartX + 200);
    let moodLabelHeight = legendRegularTextSize * 1.6;
    let moodHSpacing = 10;
    let moodVSpacing = 6;
    textSize(legendRegularTextSize);
    for (let i = 0; i < moodColorMapping.length; i++) {
        let mapping = moodColorMapping[i];
        let moodLabelWidth = textWidth(mapping.label) + 20;
        if (moodKeyX + moodLabelWidth > moodKeyMaxX && moodKeyX !== moodKeyStartX) {
            moodKeyX = moodKeyStartX; moodKeyY += moodLabelHeight + moodVSpacing;
        }
        fill(p5MoodColors[mapping.hex]); noStroke();
        rect(moodKeyX, moodKeyY, moodLabelWidth, moodLabelHeight, 4);
        fill( (mapping.hex === '#99B7F5' || mapping.hex === '#FCCA59' || mapping.hex === '#F296BD') ? 0 : 255 ); // Text color contrast
        textAlign(CENTER, CENTER); text(mapping.label, moodKeyX + moodLabelWidth / 2, moodKeyY + moodLabelHeight / 2 + 1);
        moodKeyX += moodLabelWidth + moodHSpacing;
    }

    // --- Interaction. Beside the key on wide canvases, under it on narrow ones. ---
    let rightColX = canvasWidth - legendMarginX - interactionMinWidthEst + 20;
    rightColX = max(rightColX, leftColX + (actCols * activityColSpacing) + 20);
    if (stackLegend) {
        rightColX = leftColX;
        currentY = moodKeyY + moodLabelHeight + sectionGap;
    } else {
        currentY = baseLegendMarginY;
    }
    fill(0); textSize(legendSectionTitleSize); textAlign(LEFT, TOP); textStyle(BOLD);
    text("Interaction:", rightColX, currentY); textStyle(NORMAL);
    currentY += titleSpacing * 0.9;
    textSize(legendRegularTextSize); textAlign(LEFT, TOP);
    text("Hover or tap a square.", rightColX + indent, currentY); currentY += lineSpacing;
    const interactionLine = "Click buttons below grid to highlight days.";
    if (stackLegend) text(interactionLine, rightColX + indent, currentY, canvasWidth - rightColX - indent - legendMarginX);
    else text(interactionLine, rightColX + indent, currentY);

    pop();
}

// Helper function to draw a single activity key item
function drawActivityKey(activity, x, y, boxSize, textGap) {
    let actColor = color(activity.color); fill(actColor); noStroke(); rect(x, y, boxSize, boxSize); fill(0); textAlign(LEFT, CENTER); textSize(legendRegularTextSize); textStyle(NORMAL); text(activity.name.split(' (')[0], x + boxSize + textGap, y + boxSize / 2);
}

// --- Tooltip drawing function ---
function drawTooltip(dayData, anchor) {
    push();
    let lines = []; lines.push(`Date: ${dayData.date}`); lines.push(`Mood: ${dayData.mood.toFixed(1)} / 10`); lines.push("--------------------"); let activityCount = 0; for (let act of activities) { let hours = dayData[act.key]; if (hours !== undefined && hours > 0) { lines.push(`${act.name.split(' (')[0]}: ${hours.toFixed(1)} h`); activityCount++; } } if (activityCount === 0) { lines.push("(No activities logged > 0h)"); }
    textSize(tooltipTextSize); textFont('Arial'); let maxWidth = 0; for (const line of lines) { maxWidth = max(maxWidth, textWidth(line)); } let textHeight = (lines.length -1) * tooltipLineHeight + tooltipTextSize; let tooltipWidth = maxWidth + 2 * tooltipPadding; let tooltipHeight = textHeight + 2 * tooltipPadding;
    let ax = anchor ? anchor.x : mouseX; let ay = anchor ? anchor.y : mouseY;
    let tooltipX = ax + 15; let tooltipY = ay + 15; if (tooltipX + tooltipWidth > canvasWidth - 10) { tooltipX = ax - tooltipWidth - 15; } if (tooltipX < 10) { tooltipX = 10; } if (tooltipY + tooltipHeight > canvasHeight - 10) { tooltipY = ay - tooltipHeight - 15; } if (tooltipY < 10) { tooltipY = 10; }
    fill(40, 40, 40, 240); noStroke(); rect(tooltipX, tooltipY, tooltipWidth, tooltipHeight, 5);
    fill(250); textAlign(LEFT, TOP); for (let i = 0; i < lines.length; i++) { text(lines[i], tooltipX + tooltipPadding, tooltipY + tooltipPadding + i * tooltipLineHeight); }
    textFont('sans-serif'); pop();
}