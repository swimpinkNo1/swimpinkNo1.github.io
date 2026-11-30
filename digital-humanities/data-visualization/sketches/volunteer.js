// --- Data (Full data) ---
const multiDayDataString = `Date	Mood Rating (Score:0-10)	Volunteering (h)
01/03/2025	5	0
02/03/2025	6.5	0
03/03/2025	4	0
04/03/2025	3	0
05/03/2025	5	3
06/03/2025	6	0
07/03/2025	6.5	0
08/03/2025	6	2.5
09/03/2025	4	0
10/03/2025	3	0
11/03/2025	4	0
12/03/2025	5	2
13/03/2025	4	0
14/03/2025	5	0
15/03/2025	3.5	1
16/03/2025	2	1
17/03/2025	3	0
18/03/2025	3	0
19/03/2025	5	0
20/03/2025	4	3
21/03/2025	5	0
22/03/2025	6	1
23/03/2025	5	0
24/03/2025	7	0
25/03/2025	8	1.5
26/03/2025	7	0.5
27/03/2025	7	1
28/03/2025	6	0.5
29/03/2025	7.5	1
30/03/2025	5	0
31/03/2025	3	0.5
01/04/2025	7.5	1
02/04/2025	3	3
03/04/2025	2	2
04/04/2025	6	0.5
05/04/2025	3	3
06/04/2025	5	0
07/04/2025	6.5	0.5
08/04/2025	6	0
09/04/2025	1	1
10/04/2025	3	0
11/04/2025	4	0
12/04/2025	5	0
13/04/2025	8	0
14/04/2025	5	0
15/04/2025	7	0
16/04/2025	7.5	2
17/04/2025	6.5	0`;

// --- Color Mappings --- *** UPDATED TO USER SPECIFICATION *** ---
const moodColorMapping = [
    // Range uses 2.99, 4.99 etc. to match previous logic, Name uses integer range
    { min: 0, max: 2.99, hex: '#99b7f5', name: 'Very Bad Mood (0-2)' },
    { min: 3, max: 4.99, hex: '#267f53', name: 'Low Mood (3-4)' },
    { min: 5, max: 6.99, hex: '#fcca59', name: 'Calm Mood (5-6)' },
    { min: 7, max: 8.99, hex: '#f296bd', name: 'Positive Mood (7-8)' },
    { min: 9, max: 10,   hex: '#f5793b', name: 'Very Good Mood (9-10)' }
];
const volunteeringColorHex = '#754fcd'; // Matches user spec
const volunteeringColorName = 'Volunteering';

// --- (Rest of the variables and constants remain the same) ---
let allDayData = [];
let filteredDayData = [];
let dayRipples = [];
let hoveredData = null;
let pinnedDayId = null;
let suppressDayId = null;
let volunteeringColor;
let desiredCellWidth = 110;
let desiredCellHeight = 110;
const dateLabelHeight = 20;
let totalCellHeight = desiredCellHeight + dateLabelHeight;
let cellPadding = 35;
let calculatedCols = 1;
let calculatedRows = 1;
let canvasWidth;
let canvasHeight;
let legendHeight = 0;
const pointsPerEllipse = 100;
const baseStrokeWeightMin = 0.5;
const baseStrokeWeightMax = 1.0;
const volStrokeWeight = 2.5;
const baseNoiseMagnitude = 0.4;
const noiseMagnitudeVar = 0.2;
const noiseTimeScale = 0.003;
const baseNoiseFreqScale = 0.5;
const noiseFreqScaleVar = 0.2;
const radiusChangeSpeed = 0.03;
const radiusChangeAmount = 1.0;
const explanationText = "Daily Mood & Volunteering Ripples";
const legendTextSize = 11;
const legendLineHeight = 15;
const legendColorBoxSize = 10;
const legendTextPadding = 5;
const textPadding = 15;
let isVolunteeringFiltered = false;
let filterButton;
const backgroundColor = '#ede7dd'; // *** ADDED Background Color Constant ***

// --- Setup (Identical structure, logic unchanged) ---
function sketchWidth() {
  return Math.max(280, document.documentElement.clientWidth || windowWidth);
}

function setup() {
  parseAllData();
  filteredDayData = [...allDayData];
  createCanvas(sketchWidth(), 480);
  pixelDensity(1);
  textFont('Arial');
  calculateLegendHeight();
  calculateLayout(sketchWidth());
  if (!canvasWidth || !canvasHeight || canvasWidth <= 0 || canvasHeight <= 0) { canvasWidth = max(300, windowWidth); canvasHeight = 300; }
  resizeCanvas(canvasWidth, canvasHeight);
  noiseDetail(3, 0.5);
  try { volunteeringColor = color(volunteeringColorHex); }
  catch (e) { volunteeringColor = color(117, 79, 205); } // Default fallback
  createDayRipples();
  filterButton = createButton('Filter: Show All Days');
  positionFilterButton();
  filterButton.style('padding', '5px 10px');
  filterButton.mousePressed(toggleFilter);
  if (typeof publishSketchHeight === 'function') publishSketchHeight('volunteer');
  console.log(`Setup complete. Displaying ${filteredDayData.length} days initially.`);
}

// --- calculateLegendHeight (Identical) ---
function legendEntries() {
  return [
    ...moodColorMapping.map((mood) => ({ swatch: mood.hex, text: mood.name + ": Color fill indicates mood category." })),
    { text: "Black lines: density reflects the mood score within the category." },
    { swatch: volunteeringColorHex, text: volunteeringColorName + ": purple lines indicate hours (more lines = more hours)." }
  ];
}

function wrapLegend(str, maxW) {
  const words = String(str).split(/\s+/);
  const lines = [];
  let current = "";
  for (const word of words) {
    const trial = current ? current + " " + word : word;
    if (current && textWidth(trial) > maxW) {
      lines.push(current);
      current = word;
    } else {
      current = trial;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [""];
}

function legendMaxWidth() {
  const available = (typeof width === "number" && width > 0) ? width : sketchWidth();
  return Math.max(80, available - textPadding * 2 - legendColorBoxSize - legendTextPadding - 6);
}

function calculateLegendHeight() {
  textFont('Arial');
  const lineH = legendLineHeight + 5;
  textSize(legendTextSize + 1);
  let h = textPadding + wrapLegend(explanationText, legendMaxWidth() + legendColorBoxSize).length * lineH + 10;
  textSize(legendTextSize);
  for (const entry of legendEntries()) {
    h += wrapLegend(entry.text, legendMaxWidth()).length * lineH + 7;
  }
  legendHeight = h + 6;
}

// --- parseAllData (Identical) ---
function parseAllData() { allDayData = []; const lines = multiDayDataString.trim().split('\n'); const headers = lines.shift().split('\t'); lines.forEach((line, index) => { const values = line.split('\t'); if (values.length === 3) { const moodVal = parseFloat(values[1]); const volVal = parseFloat(values[2]); if (!isNaN(moodVal) && !isNaN(volVal)) { allDayData.push({ date: values[0], mood: moodVal, volunteering: volVal, id: index, }); } else { console.warn(`Skipping line ${index + 1} due to non-numeric: ${line}`); } } else { console.warn(`Skipping malformed line ${index + 1}: ${line}`); } }); console.log(`Parsed ${allDayData.length} total valid days.`); }

// --- calculateLayout (Identical) ---
function calculateLayout(availableWidth) {
  const narrow = availableWidth < 560;
  desiredCellWidth = narrow ? 92 : 110;
  desiredCellHeight = desiredCellWidth;
  cellPadding = narrow ? 14 : 28;
  totalCellHeight = desiredCellHeight + dateLabelHeight;
  const numItems = filteredDayData.length;
  const topUIHeight = legendHeight + 72;
  if (numItems === 0) {
    calculatedCols = 1; calculatedRows = 1;
    canvasWidth = max(300, availableWidth);
    canvasHeight = topUIHeight + 100;
    return;
  }
  const totalElementWidth = desiredCellWidth + cellPadding;
  calculatedCols = floor((availableWidth - cellPadding) / totalElementWidth);
  calculatedCols = max(1, calculatedCols);
  calculatedRows = ceil(numItems / calculatedCols);
  canvasWidth = max(availableWidth, calculatedCols * totalElementWidth + cellPadding);
  canvasHeight = calculatedRows * (totalCellHeight + cellPadding) + topUIHeight + cellPadding;
  console.log(`Layout: ${calculatedCols} cols, ${calculatedRows} rows for ${numItems} items. Canvas: ${round(canvasWidth)}x${round(canvasHeight)}`);
}

// --- createDayRipples (Identical) ---
function createDayRipples() { dayRipples = []; let dataIndex = 0; const topUIHeight = legendHeight + 72; const startYOffset = topUIHeight + cellPadding; if (calculatedRows <= 0 || calculatedCols <= 0) { return; } for (let r = 0; r < calculatedRows; r++) { for (let c = 0; c < calculatedCols; c++) { if (dataIndex < filteredDayData.length) { const day = filteredDayData[dataIndex]; const cellX = cellPadding + c * (desiredCellWidth + cellPadding); const cellY = startYOffset + r * (totalCellHeight + cellPadding); const centerX = cellX + desiredCellWidth / 2; const centerY = cellY + desiredCellHeight / 2; const dateLabelY = cellY + desiredCellHeight + 5; dayRipples.push(new DayRipple(centerX, centerY, dateLabelY, day)); dataIndex++; } else { break; } } if (dataIndex >= filteredDayData.length) { break; } } console.log(`Created ${dayRipples.length} DayRipple objects.`);}

// --- positionFilterButton (Identical) ---
function positionFilterButton() { if (filterButton) { let buttonWidth = filterButton.elt.offsetWidth || 180; let buttonY = legendHeight + 8; let buttonX = textPadding; filterButton.position(buttonX, buttonY); } }

// --- windowResized (Identical) ---
function windowResized() { calculateLegendHeight(); calculateLayout(sketchWidth()); if (!canvasWidth || !canvasHeight || canvasWidth <= 0 || canvasHeight <= 0) { return; } resizeCanvas(canvasWidth, canvasHeight); positionFilterButton(); createDayRipples(); if (typeof publishSketchHeight === 'function') publishSketchHeight('volunteer'); console.log("Window resized, layout updated.");}

// --- toggleFilter (Identical) ---
function toggleFilter() { isVolunteeringFiltered = !isVolunteeringFiltered; console.log(`Filter toggled: ${isVolunteeringFiltered}`); if (isVolunteeringFiltered) { filteredDayData = allDayData.filter(day => day.volunteering > 0); filterButton.html('Filter: Show Volunteering Days'); } else { filteredDayData = [...allDayData]; filterButton.html('Filter: Show All Days'); } calculateLegendHeight(); calculateLayout(sketchWidth()); if (!canvasWidth || !canvasHeight || canvasWidth <= 0 || canvasHeight <= 0) { return; } resizeCanvas(canvasWidth, canvasHeight); positionFilterButton(); createDayRipples(); if (typeof publishSketchHeight === 'function') publishSketchHeight('volunteer'); console.log(`Filter applied. Showing ${filteredDayData.length} days.`);}

// --- getMoodColor (Identical) ---
function getMoodColor(moodScore) { if (typeof moodScore !== 'number' || isNaN(moodScore)) { return color(200); } for (let m of moodColorMapping) { if (moodScore >= m.min - 0.01 && moodScore <= m.max + 0.01) { try { return color(m.hex); } catch (e) { return color(200); } } } return color(200); }

// --- drawLegend (Identical) ---
function drawLegend() {
    push();
    textFont('Arial');
    const lineH = legendLineHeight + 5;
    const maxW = legendMaxWidth();
    let currentY = textPadding;
    fill(30); noStroke();
    textAlign(LEFT, TOP);
    textStyle(BOLD);
    textSize(legendTextSize + 1);
    for (const line of wrapLegend(explanationText, maxW + legendColorBoxSize)) {
        text(line, textPadding, currentY);
        currentY += lineH;
    }
    textStyle(NORMAL);
    currentY += 10;
    textSize(legendTextSize);
    const x = textPadding + legendColorBoxSize + legendTextPadding;
    for (const entry of legendEntries()) {
        const lines = wrapLegend(entry.text, maxW);
        if (entry.swatch) {
            fill(entry.swatch); noStroke();
            rect(textPadding, currentY + 2, legendColorBoxSize, legendColorBoxSize);
        }
        fill(50);
        for (const line of lines) {
            text(line, x, currentY);
            currentY += lineH;
        }
        currentY += 7;
    }
    pop();
}

// --- Draw --- *** UPDATED BACKGROUND COLOR *** ---
function draw() {
    try {
        background(backgroundColor); // *** USE NEW BACKGROUND COLOR ***
        if (typeof publishSketchReady === 'function') publishSketchReady('volunteer');
        hoveredData = null;
        let dayPointer = false;
        let pinnedRipple = null;
        let pointerRipple = null;
        for (let i = 0; i < dayRipples.length; i++) {
            if (rippleContains(dayRipples[i], mouseX, mouseY)) { pointerRipple = dayRipples[i]; break; }
        }
        if (suppressDayId !== null && !(pointerRipple && pointerRipple.dayData && pointerRipple.dayData.id === suppressDayId)) suppressDayId = null;
        drawLegend();
        if (dayRipples.length === 0 && filteredDayData.length === 0) {
            fill(100); textAlign(CENTER, CENTER); textSize(16);
            let messageY = (height + legendHeight + 30 + textPadding) / 2;
            text("No data to display based on current filter.", width / 2, messageY);
            cursor('default');
            return;
        }
        for (let i = 0; i < dayRipples.length; i++) {
            let ripple = dayRipples[i];
            if (!ripple || typeof ripple.update !== 'function' || typeof ripple.display !== 'function') { continue; }
            let over = rippleContains(ripple, mouseX, mouseY);
            if (over) dayPointer = true;
            if (suppressDayId !== null && ripple.dayData && ripple.dayData.id === suppressDayId) over = false;
            let held = pinnedDayId !== null && ripple.dayData && ripple.dayData.id === pinnedDayId;
            if (over) hoveredData = ripple.dayData;
            if (held) pinnedRipple = ripple;
            ripple.isHovered = over || held;
            ripple.update();
            ripple.display();
        }
        if (pinnedDayId !== null && !pinnedRipple) pinnedDayId = null;
        cursor(dayPointer ? 'pointer' : 'default');
        if (hoveredData) drawTooltip(hoveredData);
        else if (pinnedRipple) drawTooltip(pinnedRipple.dayData, { x: pinnedRipple.cx, y: pinnedRipple.cy });
    } catch (error) { console.error("Error during draw loop:", error); noLoop(); }
}

// --- DayRipple Class (Identical) ---
class DayRipple {
  constructor(cx, cy, dateLabelY, dayData) { if (typeof cx !== 'number' || typeof cy !== 'number' || typeof dateLabelY !== 'number' || !dayData) { this.cx=100;this.cy=100;this.dateLabelY=120;this.dayData={mood:5,vol:0,date:'N/A',id:-1};} else { this.cx=cx;this.cy=cy;this.dateLabelY=dateLabelY;this.dayData=dayData; } this.moodColor = getMoodColor(this.dayData.mood); this.volunteeringColor = volunteeringColor; this.numMoodLines = max(3, round(this.dayData.mood * 1.5)); this.numVolunteeringLines = this.dayData.volunteering > 0 ? max(2, round(this.dayData.volunteering * 2 + 1)) : 0; this.maxMoodRadius = min(desiredCellWidth, desiredCellHeight) * 0.45; this.maxVolRadius = this.maxMoodRadius * 0.6; this.noiseSeed = (this.dayData.id || 0) * 100 + random(100); this.noiseMagnitudeMultiplier = random(0.8, 1.8); this.noiseFreqScaleMultiplier = random(0.6, 1.4); this.timeOffset = random(TWO_PI); this.radiusPhaseOffset = random(TWO_PI); this.isHovered = false; }
  update() { this.timeOffset += noiseTimeScale; if (this.timeOffset > TWO_PI * 1000) { this.timeOffset -= TWO_PI * 1000;} }
  display() { push(); translate(this.cx, this.cy); let radiusModulation = sin(frameCount * radiusChangeSpeed + this.radiusPhaseOffset) * radiusChangeAmount; let blobRadius = this.maxMoodRadius * 1.05 + radiusModulation; if (!this.moodColor || typeof this.moodColor.toString !== 'function') { this.moodColor = color(200); } this.drawDynamicDistortedShape( 0, 0, blobRadius, pointsPerEllipse, baseNoiseMagnitude, baseNoiseFreqScale, this.noiseMagnitudeMultiplier * 1.1, this.noiseFreqScaleMultiplier * 0.9, this.noiseSeed + 100, this.timeOffset + 0.1, true, this.moodColor, null, 0 ); let blackColor = color(0); for (let i = 0; i < this.numMoodLines; i++) { let radius; let minRadiusFactor = 0.05; if (this.numMoodLines > 1) { radius = map(pow(i / (this.numMoodLines - 1), 1.5), 0, 1, this.maxMoodRadius * minRadiusFactor, this.maxMoodRadius); } else { radius = this.maxMoodRadius; } radius += radiusModulation; radius = max(1, radius); let sw = random(baseStrokeWeightMin, baseStrokeWeightMax); this.drawDynamicDistortedShape( 0, 0, radius, pointsPerEllipse, baseNoiseMagnitude, baseNoiseFreqScale, this.noiseMagnitudeMultiplier, this.noiseFreqScaleMultiplier, this.noiseSeed + 200 + i * 10, this.timeOffset + i * 0.01, false, null, blackColor, sw ); } if (this.numVolunteeringLines > 0) { if (!this.volunteeringColor || typeof this.volunteeringColor.toString !== 'function') { this.volunteeringColor = color(117, 79, 205); } for (let i = 0; i < this.numVolunteeringLines; i++) { let radius; let minRadiusFactor = 0.1; if (this.numVolunteeringLines > 1) { radius = map(pow(i / (this.numVolunteeringLines - 1), 1.2), 0, 1, this.maxVolRadius * minRadiusFactor, this.maxVolRadius); } else { radius = this.maxVolRadius; } radius += radiusModulation; radius = max(1, radius); this.drawDynamicDistortedShape( 0, 0, radius, pointsPerEllipse, baseNoiseMagnitude, baseNoiseFreqScale, this.noiseMagnitudeMultiplier * 0.9, this.noiseFreqScaleMultiplier * 1.1, this.noiseSeed + 500 + i * 15, this.timeOffset + 0.05 + i * 0.015, false, null, this.volunteeringColor, volStrokeWeight ); } } if (this.isHovered) { noFill(); stroke(50, 150); strokeWeight(2); ellipse(0, 0, desiredCellWidth + 8, desiredCellHeight + 8); } resetMatrix(); fill(80); noStroke(); textSize(10); textAlign(CENTER, TOP); const shortDate = (this.dayData && this.dayData.date) ? this.dayData.date.substring(0, 5) : '??/??'; text(shortDate, this.cx, this.dateLabelY); pop(); }
  drawDynamicDistortedShape(cx, cy, baseRadius, numPoints, baseMag, baseFreq, magMultiplier, freqMultiplier, nSeed, time, isFilled, fillColor, strokeColor, strokeWeightVal) { if (baseRadius <= 0.1) return; let nFreqScale = baseFreq * freqMultiplier; let nMag = baseRadius * baseMag * magMultiplier; if (isFilled) { if (fillColor && typeof fillColor.toString === 'function') { fill(fillColor); } else { fill(200); } noStroke(); } else { noFill(); if (strokeColor && typeof strokeColor.toString === 'function') { stroke(strokeColor); if (typeof strokeWeightVal === 'number' && strokeWeightVal > 0) { strokeWeight(strokeWeightVal); } else { noStroke(); } } else { noStroke(); } } beginShape(); for (let i = 0; i < numPoints; i++) { let angle = map(i, 0, numPoints, 0, TWO_PI); let noiseXInput = cos(angle) * nFreqScale + nSeed + 1000; let noiseYInput = sin(angle) * nFreqScale + nSeed + 2000; let timeInput = time + 3000; let noiseVal = noise(noiseXInput, noiseYInput, timeInput); let displacement = map(noiseVal, 0, 1, -nMag, nMag); let currentRadius = max(0.1, baseRadius + displacement); let x = cx + currentRadius * cos(angle); let y = cy + currentRadius * sin(angle); vertex(x, y); } endShape(CLOSE); }
} // --- End of DayRipple Class ---

// --- Draw Tooltip (Identical) ---
function rippleContains(ripple, px, py) {
  if (!ripple) return false;
  const hoverCheckWidth = desiredCellWidth;
  const hoverCheckHeight = desiredCellHeight + dateLabelHeight;
  const hoverCheckX = ripple.cx - hoverCheckWidth / 2;
  const hoverCheckY = ripple.cy - desiredCellHeight / 2;
  return px >= hoverCheckX && px <= hoverCheckX + hoverCheckWidth && py >= hoverCheckY && py <= hoverCheckY + hoverCheckHeight;
}

function mouseClicked(event) {
  if (typeof sketchEventOnCanvas === 'function' && !sketchEventOnCanvas(event)) return;
  if (typeof RIGHT !== 'undefined' && mouseButton === RIGHT) return;
  let point = (typeof sketchEventPoint === 'function') ? sketchEventPoint(event) : { x: mouseX, y: mouseY };
  let hit = null;
  for (let i = 0; i < dayRipples.length; i++) {
    if (rippleContains(dayRipples[i], point.x, point.y)) { hit = dayRipples[i].dayData; break; }
  }
  if (!hit) {
    pinnedDayId = null;
    suppressDayId = null;
  } else if (hit.id === pinnedDayId) {
    pinnedDayId = null;
    suppressDayId = hit.id;
  } else {
    pinnedDayId = hit.id;
    suppressDayId = null;
  }
}

function drawTooltip(data, anchor) {
  if (!data || typeof data.mood !== 'number' || typeof data.volunteering !== 'number' || !data.date) return;
  const tooltipPadding = 10;
  const lineHeight = 16;
  const textContent = [ `Date: ${data.date}`, `Mood: ${data.mood.toFixed(1)} / 10`, `Volunteering: ${data.volunteering.toFixed(1)} h` ];
  textFont('Arial', 12);
  let tooltipWidth = 0;
  textContent.forEach(line => { tooltipWidth = max(tooltipWidth, textWidth(line)); });
  tooltipWidth += tooltipPadding * 2;
  const tooltipHeight = textContent.length * lineHeight + tooltipPadding * 2 - (lineHeight - 12);
  const ax = anchor ? anchor.x : mouseX;
  const ay = anchor ? anchor.y : mouseY;
  let tx = ax + 20;
  let ty = ay + 20;
  if (tx + tooltipWidth > width - textPadding) tx = ax - tooltipWidth - 20;
  if (ty + tooltipHeight > height - textPadding) ty = ay - tooltipHeight - 20;
  tx = max(textPadding, tx);
  ty = max(textPadding, ty);
  noStroke();
  fill(0, 0, 0, 210);
  rect(tx, ty, tooltipWidth, tooltipHeight, 5);
  fill(255);
  textAlign(LEFT, TOP);
  for (let i = 0; i < textContent.length; i++) {
    text(textContent[i], tx + tooltipPadding, ty + tooltipPadding + i * lineHeight);
  }
}