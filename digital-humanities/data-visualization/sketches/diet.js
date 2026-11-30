// --- Data ---
const dataString = `Date	Mood Rating (Score:0-10)	Eating (h) 	Calorie intake（kcal）
01/03/2025	5	4	1335
02/03/2025	6.5	2.5	1320
03/03/2025	4	1	1285
04/03/2025	3	1	1175
05/03/2025	5	2	1106
06/03/2025	6	2.5	1419
07/03/2025	6.5	1.5	1371
08/03/2025	6	1	1218
09/03/2025	4	3	1371
10/03/2025	3	2	1396
11/03/2025	4	1	1156
12/03/2025	5	2	1140
13/03/2025	4	1	1230
14/03/2025	5	1	1310
15/03/2025	3.5	3	1030
16/03/2025	2	2.5	1076
17/03/2025	3	2	1170
18/03/2025	3	1.5	1290
19/03/2025	5	2.3	1296
20/03/2025	4	1	1340
21/03/2025	5	1.7	1371
22/03/2025	6	1.7	1389
23/03/2025	5	1.2	1348
24/03/2025	7	1	1260
25/03/2025	8	1.7	1126
26/03/2025	7	1	1280
27/03/2025	7	2.2	1126
28/03/2025	6	2.5	1356
29/03/2025	7.5	2.2	1279
30/03/2025	5	1	1589
31/03/2025	3	1	1312
01/04/2025	7.5	1	1287
02/04/2025	3	1.4	997
03/04/2025	2	1	1420
04/04/2025	6	3	1446
05/04/2025	3	1.5	1210
06/04/2025	5	1	1068
07/04/2025	6.5	0.7	1285
08/04/2025	6	1	1405
09/04/2025	1	0.7	1368
10/04/2025	3	1	1168
11/04/2025	4	0.5	1088
12/04/2025	5	2.5	747
13/04/2025	8	0.8	1281
14/04/2025	5	1.5	1321
15/04/2025	7	2.5	1574
16/04/2025	7.5	2.5	1349
17/04/2025	6.5	2	1275`;

// --- Global Declarations ---
let dailyData = [];
let minCalories, maxCalories;
let minEating, maxEating;

// Layout Variables
let cellSize;
let gridPadding;
let gridWidth;
// let gridHeight; // Not strictly needed to store globally anymore
let gridStartX;
let gridStartY;
let vizWidth;
let legendStartX;
let legendWidth;
let numCols = 7;
let numRowsNeeded = 0; // Store calculated rows needed

let dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
let startDayOffset = 0;

let backgroundColor;

// Donut Style Variables
let maxDonutRadius;
let minDonutRadius;
const holeRatio = 0.45;
let ringStrokeWeight = 3;
const numSprinkles = 12;
let sprinkleSize = 4;
const sprinkleColorsHex = ['#FF69B4', '#40E0D0', '#FFABE1'];
let p5SprinkleColors = [];

// Mood Color Mapping
const moodColorMapping = [
  { min: 0, max: 2.99, hex: '#99B7F5', label: '0-2 (Low)' },
  { min: 3, max: 4.99, hex: '#267F53', label: '3-4' },
  { min: 5, max: 6.99, hex: '#FCCA59', label: '5-6 (Mid)' },
  { min: 7, max: 8.99, hex: '#F296BD', label: '7-8' },
  { min: 9, max: 10, hex: '#F5793B', label: '9-10 (High)' }
];
let p5MoodColors = {};

// Animation
const hoverScaleFactor = 1.15;
const scaleEasing = 0.15;

// Font Sizes
let titleFontSize = 18;
let labelFontSize = 12;
let legendSectionTitleSize = 13;
let legendRegularTextSize = 13;
const tooltipTextSize = 12;
const tooltipLineHeight = tooltipTextSize * 1.4;
const tooltipPadding = 10;
let pinnedDay = null;
let suppressDay = null;

// --- Setup function ---
let legendTop = 0;
let legendBelow = false;
let titleWraps = false;

function sketchWidth() {
  return Math.max(280, document.documentElement.clientWidth || windowWidth);
}

function setup() {
  createCanvas(sketchWidth(), 640);

  backgroundColor = color('#eee7dc');
  p5SprinkleColors = [];
  for (let hexCol of sprinkleColorsHex) { p5SprinkleColors.push(color(hexCol)); }
  for (let mapping of moodColorMapping) { p5MoodColors[mapping.hex] = color(mapping.hex); }

  parseDataAndGenerateSprinkles();
  calculateRangesAndStartDay(); // Calculates ranges AND startDayOffset
  textFont('sans-serif');
  textAlign(CENTER, CENTER);
  updateLayout(); // Initial layout calculation uses calculated offset
}

// --- updateLayout: Recalculates sizes and positions based on window size ---
function updateLayout() {
  const w = sketchWidth();
  titleFontSize = constrain(w / 40, 16, 24);
  labelFontSize = constrain(w / 65, 11, 15);
  legendSectionTitleSize = constrain(w / 60, 12, 16);
  legendRegularTextSize = constrain(w / 60, 12, 16);

  legendBelow = w < 720;
  textSize(titleFontSize);
  titleWraps = textWidth("Daily Mood, Calories & Eating Time (Mar-Apr 2025)") > w - 24;
  gridStartY = (titleWraps ? titleFontSize * 2.6 : titleFontSize * 1.5) + labelFontSize * 1.6 + 28;

  if (dailyData.length > 0) {
      calculateStartDayOffsetIfNeeded();
      numRowsNeeded = ceil((dailyData.length + startDayOffset) / numCols);
  } else {
      numRowsNeeded = 5;
  }

  const spacingFactor = numCols + (numCols - 1) * 0.15;
  if (legendBelow) {
    legendWidth = w - 32;
    legendStartX = 16;
    vizWidth = w - 16;
    cellSize = constrain((vizWidth - 8) / spacingFactor, 34, 64);
  } else {
    legendWidth = constrain(w * 0.28, 220, 300);
    legendStartX = w - legendWidth - 20;
    vizWidth = legendStartX - 12;
    cellSize = constrain((vizWidth * 0.92) / spacingFactor, 40, 84);
  }

  gridPadding = max(cellSize * 0.15, 2);
  gridWidth = numCols * cellSize + (numCols - 1) * gridPadding;
  const gridHeight = numRowsNeeded * cellSize + (numRowsNeeded - 1) * gridPadding;
  gridStartX = legendBelow ? max(8, (w - gridWidth) / 2) : max(16, (vizWidth - gridWidth) / 2);

  maxDonutRadius = (cellSize / 2) * 0.92;
  minDonutRadius = max(3, maxDonutRadius * 0.3);
  ringStrokeWeight = constrain(cellSize / 18, 1, 3);
  sprinkleSize = constrain(cellSize / 14, 1.5, 4);

  const legendBlock = legendBelow ? 340 : 40;
  legendTop = legendBelow ? gridStartY + gridHeight + 36 : gridStartY;
  const needed = Math.ceil((legendBelow ? legendTop + legendBlock : gridStartY + gridHeight + legendBlock));
  resizeCanvas(w, needed);
  if (typeof publishSketchHeight === 'function') publishSketchHeight('diet');
  console.log("Layout Updated - CellSize:", cellSize.toFixed(1), "canvas", w, needed);
}

// --- windowResized ---
function windowResized() {
  updateLayout();
}

// --- Combined Parsing and Sprinkle Generation ---
function parseDataAndGenerateSprinkles() {
    dailyData = [];
    let lines = dataString.trim().split('\n');
    let startIndex = lines[0].toLowerCase().includes("date") ? 1 : 0;

    for (let i = startIndex; i < lines.length; i++) {
        let columns = lines[i].split('\t');
        if (columns.length >= 4) {
           let dateStr = columns[0].trim();
           if (!/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(dateStr)) { continue; }
           let moodVal = parseFloat(columns[1].trim());
           let eatingVal = parseFloat(columns[2].trim());
           let calorieVal = parseFloat(columns[3].trim());

           if (!isNaN(moodVal) && !isNaN(eatingVal) && !isNaN(calorieVal)) {
                let daySprinkles = [];
                for (let k = 0; k < numSprinkles; k++) {
                     daySprinkles.push({
                         angle: random(TWO_PI),
                         radiusRatio: random(0.1, 0.9),
                         color: random(p5SprinkleColors)
                     });
                }
                dailyData.push({
                  date: dateStr, mood: moodVal, eating: eatingVal, calories: calorieVal,
                  sprinkleData: daySprinkles,
                  currentScale: 1.0, targetScale: 1.0,
                  fillRatio: constrain(map(eatingVal, 0, 6, 0, 1), 0, 1), // Initial guess
                  originalIndex: i
                });
           }
        }
    }
    console.log(`Parsed ${dailyData.length} data points.`);
}

// --- Helper to calculate start day offset ---
function calculateStartDayOffsetIfNeeded() {
    // Calculate only if it hasn't been set yet (or needs recalculation)
    // Use a flag or check if startDayOffset is still initial value (e.g., 0 if not calculated)
    if (startDayOffset === 0 && dailyData.length > 0) {
         let firstDateStr = dailyData[0].date;
         let parts = firstDateStr.split('/');
         let firstDate = new Date(parts[2], parts[1] - 1, parts[0]);
         startDayOffset = isNaN(firstDate.getTime()) ? 6 : firstDate.getDay();
         console.log("Calculated Start day offset:", startDayOffset);
     } else if (dailyData.length === 0 && startDayOffset === 0) {
         startDayOffset = 6; // Default if no data
         console.log("No data, setting start day offset to default:", startDayOffset);
     }
 }

// --- Range and Start Day Calculation ---
function calculateRangesAndStartDay() {
    startDayOffset = 0; // Reset flag
    if (dailyData.length === 0) { /* Set defaults */ return; };

    let calories = dailyData.map(d => d.calories);
    minCalories = min(calories); maxCalories = max(calories);
    if (minCalories === maxCalories) maxCalories += 1;
    let eatingTimes = dailyData.map(d => d.eating);
    minEating = min(eatingTimes); maxEating = max(eatingTimes);
    if (minEating === maxEating) { maxEating += 0.1; if (minEating > 0) minEating = 0; }

    // Update pre-calculated fill ratios now min/max Eating are known
    for(let day of dailyData){
        day.fillRatio = map(day.eating, minEating, maxEating, 0, 1);
        day.fillRatio = constrain(day.fillRatio, 0, 1);
    }

    calculateStartDayOffsetIfNeeded(); // Calculate offset *after* data check
    console.log("Ranges calculated.");
}


// --- Get Discrete Mood Color ---
function getMoodColor(moodScore) {
     for (let mapping of moodColorMapping) {
        if (moodScore >= mapping.min - 0.01 && moodScore <= mapping.max + 0.01) {
          return p5MoodColors[mapping.hex];
        }
      }
      return color(200);
}

// --- Draw function ---
function draw() {
  background(backgroundColor);
  if (typeof publishSketchReady === 'function') publishSketchReady('diet');

  // Check essential layout variables are calculated
  if (typeof cellSize === 'undefined' || cellSize <= 0) {
      console.warn("Waiting for layout...");
      return; // Don't draw if layout isn't ready
  }
  if (dailyData.length === 0 && typeof minCalories === 'undefined') {
      fill(255, 0, 0); textAlign(CENTER, CENTER); textSize(16);
      text("Error: No data loaded.", width / 2, height / 2); return;
   }

  // Draw Title
  fill(0); textSize(titleFontSize); textAlign(CENTER, TOP);
  if (titleWraps) {
    text("Daily Mood, Calories", width / 2, 12);
    text("& Eating Time", width / 2, 12 + titleFontSize * 1.2);
  } else {
    text("Daily Mood, Calories & Eating Time (Mar-Apr 2025)", width / 2, 16);
  }

  // Draw Day Labels
  textSize(labelFontSize); textAlign(CENTER, CENTER);
  let dayLabelY = gridStartY - labelFontSize - 6;
  for (let i = 0; i < numCols; i++) {
    fill(100);
    text(dayLabels[i], gridStartX + i * (cellSize + gridPadding) + cellSize / 2, dayLabelY);
  }

  // --- Draw the Donut Grid ---
  let hoveredData = null;
  let dayPointer = false;
  let pointerDay = dietDayAt(mouseX, mouseY);
  if (suppressDay && pointerDay !== suppressDay) suppressDay = null;

  if (dailyData.length > 0) {
      for (let i = 0; i < dailyData.length; i++) {
        let day = dailyData[i];
        let gridIndex = startDayOffset + i;
        let col = gridIndex % numCols;
        let gridRow = floor(gridIndex / numCols);

        // *** REMOVED Row Visibility Check - updateLayout handles fitting ***

        let cx = gridStartX + col * (cellSize + gridPadding) + cellSize / 2;
        let cy = gridStartY + gridRow * (cellSize + gridPadding) + cellSize / 2;

        // Minimal check: if calculated cy is way off screen, maybe skip
        // This shouldn't be necessary if updateLayout works correctly
        if (cy > height + cellSize) continue;


        // --- Map Data ---
        let oRadius = map(day.calories, minCalories, maxCalories, minDonutRadius, maxDonutRadius);
        oRadius = constrain(oRadius, minDonutRadius, maxDonutRadius);
        // Ensure inner radius doesn't collapse if cell size is tiny
        let iRadius = max(oRadius * holeRatio, 1); // Minimum inner radius of 1px

        let donutColor = getMoodColor(day.mood);

        // The whole cell is the target so a tap lands even when the ring is small.
        let overDay = mouseX >= cx - cellSize / 2 && mouseX <= cx + cellSize / 2 && mouseY >= cy - cellSize / 2 && mouseY <= cy + cellSize / 2;
        if (overDay) dayPointer = true;
        if (day === suppressDay) overDay = false;
        let showFill = overDay || day === pinnedDay;
        day.targetScale = overDay ? hoverScaleFactor : 1.0;
        day.currentScale = lerp(day.currentScale, day.targetScale, scaleEasing);
        day.tipX = cx;
        day.tipY = cy;

        // --- Draw Donut ---
        drawDonut(cx, cy, oRadius, iRadius, donutColor, day.sprinkleData, sprinkleSize, ringStrokeWeight, day.currentScale, showFill, day.fillRatio);

        // Draw Day Number (only if space allows)
        if (iRadius * day.currentScale > 5 && day.currentScale > 0.5) { // Check scaled radius and minimum scale
           push(); translate(cx, cy); scale(day.currentScale); fill(50); noStroke();
           // Scale text size based on inner radius, but constrain it
           let dayTextSize = constrain(iRadius * 0.5, 6, 14); // Example constraints
           textSize(dayTextSize / day.currentScale); // Adjust for overall scale
           text(day.date.split('/')[0], 0, 0);
           pop();
        }

        if (overDay) hoveredData = day;
      }
  }

  // --- Draw Legend ---
  drawLegend();
  cursor(dayPointer ? 'pointer' : 'default');

  // Hover previews. A pinned day keeps its tooltip and ring fill after the pointer leaves.
  if (hoveredData) drawTooltip(hoveredData);
  else if (pinnedDay) drawTooltip(pinnedDay, { x: pinnedDay.tipX, y: pinnedDay.tipY });
}


/**
 * Draws a single scaled donut with static sprinkles.
 * The eating-time fill is drawn when the day is hovered or pinned.
 */
function drawDonut(cx, cy, oRadius, iRadius, donutColor, sprinkleData, sSize, rStrokeWeight, scaleFactor, showFill, fillRatio) {
    // Avoid drawing if radius is invalid (e.g., due to extreme aspect ratios)
    if (oRadius <= 0 || iRadius <= 0 || isNaN(oRadius) || isNaN(iRadius)) {
        return;
    }

    push();
    translate(cx, cy);
    scale(scaleFactor);

    // 1. Draw STATIC Sprinkles
    noStroke();
    let visualStrokeWeight = rStrokeWeight / scaleFactor;
    let visualSprinkleSize = sSize / scaleFactor;
    // Ensure radiusMargin doesn't become negative if radii are tiny
    let radiusMargin = max(1, max(visualStrokeWeight / 2, visualSprinkleSize / 2) + 1);
    if (sprinkleData && oRadius > iRadius + radiusMargin * 2) { // Check if space exists
      for (let sprinkle of sprinkleData) {
        let r = lerp(iRadius + radiusMargin, oRadius - radiusMargin, sprinkle.radiusRatio);
        let sx = r * cos(sprinkle.angle);
        let sy = r * sin(sprinkle.angle);
        if (!isNaN(sx) && !isNaN(sy)) {
            fill(sprinkle.color);
            ellipse(sx, sy, visualSprinkleSize, visualSprinkleSize);
        }
      }
    }

    if (showFill && fillRatio > 0.01) {
        let fillHeight = fillRatio * oRadius * 2;
        let fillRectY = oRadius - fillHeight;
        push();
        clip(() => { rect(-oRadius, fillRectY, oRadius * 2, fillHeight); });
        noStroke(); fill(donutColor);
        ellipse(0, 0, oRadius * 2, oRadius * 2);
        pop();
    }

    // 3. Draw Donut Ring Lines
    noFill(); stroke(donutColor);
    strokeWeight(visualStrokeWeight);
    ellipse(0, 0, oRadius * 2, oRadius * 2);
    ellipse(0, 0, iRadius * 2, iRadius * 2);

    pop();
}


// --- Legend drawing function (Adjusted Mood Spacing) ---
function drawLegend() {
    // Use gridStartY as a reference, ensure legend doesn't overlap title/labels
    let currentY = legendTop || gridStartY;
    let lineSpacing = legendRegularTextSize * 1.55;
    let sectionSpacing = 26;
    let indent = 15;
    // Font sizes are global vars updated in updateLayout()

    push();
    translate(legendStartX, 0);

    // --- Mood Color Legend ---
    fill(0); textSize(legendSectionTitleSize); textAlign(LEFT, TOP);
    text("Mood Color:", 0, currentY);
    currentY += legendSectionTitleSize * 2.0; // Increased space
    let boxSize = legendRegularTextSize;
    let moodStartX = indent;
    let itemsPerRow = max(1, floor(legendWidth / (boxSize + 110))); // Estimate items per row

    textSize(legendRegularTextSize);
    let moodItemCount = 0;
    let rowsUsed = 0;
    for (let i = 0; i < moodColorMapping.length; i++) {
        let mapping = moodColorMapping[i];
        let colIndex = moodItemCount % itemsPerRow;
        let rowIndex = floor(moodItemCount / itemsPerRow);
        let yPos = currentY + rowIndex * lineSpacing * 1.4; // Increased row spacing
        let xPos = moodStartX + colIndex * (legendWidth / itemsPerRow); // Distribute horizontally

        // Ensure text doesn't overflow legend area (simple check)
        let labelText = mapping.label;
        let availableTextWidth = (legendWidth / itemsPerRow) - boxSize - 10; // Approx width for text
        // if (textWidth(labelText) > availableTextWidth) {
        //     // Optional: truncate text if too long
        // }

        fill(p5MoodColors[mapping.hex]); noStroke();
        rect(xPos, yPos - boxSize / 2, boxSize, boxSize);
        fill(0); textAlign(LEFT, CENTER);
        text(labelText, xPos + boxSize + 5, yPos, availableTextWidth); // Draw label with width limit
        moodItemCount++;
        rowsUsed = max(rowsUsed, rowIndex + 1);
    }
    currentY += rowsUsed * lineSpacing * 1.4; // Update Y based on actual rows used
    currentY += sectionSpacing * 0.7;


    // --- Size Legend ---
    textSize(legendSectionTitleSize); textAlign(LEFT, TOP);
    text("Size = Calories:", 0, currentY);
    currentY += lineSpacing; textSize(legendRegularTextSize);
    text(`(${minCalories?.toFixed(0) ?? 'N/A'} to ${maxCalories?.toFixed(0) ?? 'N/A'} kcal)`, indent, currentY);
    currentY += sectionSpacing;

    // --- Fill Legend ---
    textSize(legendSectionTitleSize);
    text("Fill = Eating Time:", 0, currentY);
    currentY += lineSpacing; textSize(legendRegularTextSize);
    text(`(${minEating?.toFixed(1) ?? 'N/A'} to ${maxEating?.toFixed(1) ?? 'N/A'} hours)`, indent, currentY);
    currentY += sectionSpacing;

     textSize(legendRegularTextSize);
     text("Hover or tap a day", 0, currentY);
     currentY += lineSpacing * 0.8;
     text("to see details", indent, currentY);

    pop();
}

// --- Tooltip drawing function (FIXED SIZE & DYNAMIC CALCULATION) ---
function dietDayAt(px, py) {
  if (!cellSize || cellSize <= 0) return null;
  for (let i = 0; i < dailyData.length; i++) {
    let gridIndex = startDayOffset + i;
    let col = gridIndex % numCols;
    let gridRow = floor(gridIndex / numCols);
    let cx = gridStartX + col * (cellSize + gridPadding) + cellSize / 2;
    let cy = gridStartY + gridRow * (cellSize + gridPadding) + cellSize / 2;
    if (px >= cx - cellSize / 2 && px <= cx + cellSize / 2 && py >= cy - cellSize / 2 && py <= cy + cellSize / 2) {
      return dailyData[i];
    }
  }
  return null;
}

function mouseClicked(event) {
  if (typeof sketchEventOnCanvas === 'function' && !sketchEventOnCanvas(event)) return;
  if (typeof RIGHT !== 'undefined' && mouseButton === RIGHT) return;
  let point = (typeof sketchEventPoint === 'function') ? sketchEventPoint(event) : { x: mouseX, y: mouseY };
  let hit = dietDayAt(point.x, point.y);
  if (!hit) {
    pinnedDay = null;
    suppressDay = null;
  } else if (hit === pinnedDay) {
    pinnedDay = null;
    suppressDay = hit;
  } else {
    pinnedDay = hit;
    suppressDay = null;
  }
}

function drawTooltip(data, anchor) {
    const fixedTextSize = 12;
    const fixedLineHeight = fixedTextSize * 1.4;
    const fixedPadding = 10;

    const lines = [
        `Date: ${data.date}`,
        `Mood: ${data.mood.toFixed(1)} / 10`,
        `Eating: ${data.eating.toFixed(1)} h`,
        `Calories: ${data.calories} kcal`
    ];

    textSize(fixedTextSize); // Apply fixed size for calculation
    let maxWidth = 0;
    for (const line of lines) { maxWidth = max(maxWidth, textWidth(line)); }
    let textHeight = (lines.length -1) * fixedLineHeight + fixedTextSize;
    let tooltipWidth = maxWidth + 2 * fixedPadding;
    let tooltipHeight = textHeight + 2 * fixedPadding;

    let ax = anchor ? anchor.x : mouseX;
    let ay = anchor ? anchor.y : mouseY;
    let tooltipX = ax + 15;
    let tooltipY = ay + 15;
    if (tooltipX + tooltipWidth > width - 8) tooltipX = ax - tooltipWidth - 15;
    if (!legendBelow && tooltipX + tooltipWidth > legendStartX - 12) tooltipX = ax - tooltipWidth - 15;
    if (tooltipY + tooltipHeight > height - 8) tooltipY = ay - tooltipHeight - 15;
    if (tooltipX < 8) tooltipX = 8;
    if (tooltipY < 8) tooltipY = 8;
    if (tooltipX + tooltipWidth > width - 8) tooltipX = max(8, width - 8 - tooltipWidth);

    // Draw background
    fill(50, 50, 50, 235); noStroke();
    rect(tooltipX, tooltipY, tooltipWidth, tooltipHeight, 4);

    // Draw text
    fill(255); textSize(fixedTextSize); textAlign(LEFT, TOP);
    for (let i = 0; i < lines.length; i++) {
        text(lines[i], tooltipX + fixedPadding, tooltipY + fixedPadding + i * fixedLineHeight);
    }
}