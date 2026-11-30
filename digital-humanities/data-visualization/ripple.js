(function () {
  var page = document.getElementById("water-page");
  var glow = document.getElementById("water-glow");
  var mapImage = document.getElementById("water-map");
  var displace = document.getElementById("water-disp");
  if (!page || !glow || !mapImage || !displace) return;

  var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var glowCtx = glow.getContext("2d", { alpha: true });
  if (!glowCtx) return;

  var mapCanvas = document.createElement("canvas");
  var mapCtx = mapCanvas.getContext("2d", { willReadFrequently: true });
  var cols = 0;
  var rows = 0;
  var curr = null;
  var prev = null;
  var mapData = null;
  var pageW = 1;
  var pageH = 1;
  var running = false;
  var skipPublish = false;
  var raf = 0;
  var startedAt = 0;
  var gentle = null;

  var CELL = 8;
  var DAMP = 0.978;
  var SCALE = 34;
  var MAX_CELLS = 160000;
  var REACH = 15;
  var sources = [];
  var noise = null;

  function clampByte(value) {
    if (value < 0) return 0;
    if (value > 255) return 255;
    return value | 0;
  }

  function blocked(target) {
    if (!target || !target.closest) return false;
    return !!target.closest("a, button, iframe, canvas, input, textarea, select, summary, label, video, audio");
  }

  function resizeGlow() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var w = Math.max(1, Math.floor(window.innerWidth * dpr / 3));
    var h = Math.max(1, Math.floor(window.innerHeight * dpr / 3));
    if (glow.width !== w || glow.height !== h) {
      glow.width = w;
      glow.height = h;
    }
  }

  function alloc() {
    pageW = Math.max(1, page.offsetWidth);
    pageH = Math.max(1, page.offsetHeight);
    var cell = CELL;
    cols = Math.max(24, Math.round(pageW / cell));
    rows = Math.max(24, Math.round(pageH / cell));
    while (cols * rows > MAX_CELLS) {
      cell += 2;
      cols = Math.max(24, Math.round(pageW / cell));
      rows = Math.max(24, Math.round(pageH / cell));
    }
    curr = new Float32Array(cols * rows);
    prev = new Float32Array(cols * rows);
    sources = [];
    buildNoise();
    mapCanvas.width = cols;
    mapCanvas.height = rows;
    mapData = mapCtx.createImageData(cols, rows);
  }

  function buildNoise() {
    noise = new Float32Array(cols * rows);
    var lattice = 6;
    var gw = Math.ceil(cols / lattice) + 2;
    var gh = Math.ceil(rows / lattice) + 2;
    var grid = new Float32Array(gw * gh);
    for (var i = 0; i < grid.length; i++) grid[i] = Math.random();
    for (var y = 0; y < rows; y++) {
      var gy = y / lattice;
      var y0 = gy | 0;
      var ty = gy - y0;
      ty = ty * ty * (3 - 2 * ty);
      var row0 = y0 * gw;
      var row1 = (y0 + 1) * gw;
      for (var x = 0; x < cols; x++) {
        var gx = x / lattice;
        var x0 = gx | 0;
        var tx = gx - x0;
        tx = tx * tx * (3 - 2 * tx);
        var a = grid[row0 + x0] + (grid[row0 + x0 + 1] - grid[row0 + x0]) * tx;
        var b = grid[row1 + x0] + (grid[row1 + x0 + 1] - grid[row1 + x0]) * tx;
        noise[y * cols + x] = a + (b - a) * ty;
      }
    }
  }

  function sampleNoise(x, y) {
    if (x < 0) x = 0;
    if (y < 0) y = 0;
    if (x >= cols) x = cols - 1;
    if (y >= rows) y = rows - 1;
    return noise[(y | 0) * cols + (x | 0)];
  }

  function paintDrop(cx, cy, radius, strength) {
    var rPad = radius * 1.35;
    var x0 = Math.max(1, Math.floor(cx - rPad));
    var x1 = Math.min(cols - 2, Math.ceil(cx + rPad));
    var y0 = Math.max(1, Math.floor(cy - rPad));
    var y1 = Math.min(rows - 2, Math.ceil(cy + rPad));
    for (var y = y0; y <= y1; y++) {
      for (var x = x0; x <= x1; x++) {
        var dx = x - cx;
        var dy = y - cy;
        var d2 = dx * dx + dy * dy;
        var dist = Math.sqrt(d2);
        var wobble = 0.86 + sampleNoise(x, y) * 0.28;
        var edge = radius * wobble;
        if (dist >= edge) continue;
        var fall = 0.5 + 0.5 * Math.cos((dist / edge) * Math.PI);
        curr[y * cols + x] -= fall * strength;
      }
    }
  }

  function disturb(localX, localY) {
    if (!curr) alloc();
    var cx = (localX / pageW) * (cols - 1);
    var cy = (localY / pageH) * (rows - 1);
    sources.push({ x: cx, y: cy });
    if (sources.length > 6) sources.shift();
    paintDrop(cx, cy, 4.8, 155);
  }

  function nearestSource(x, y) {
    var best = 1e9;
    for (var s = 0; s < sources.length; s++) {
      var dx = x - sources[s].x;
      var dy = y - sources[s].y;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < best) best = dist;
    }
    return best;
  }

  function step() {
    var w = cols;
    var next = prev;
    var read = curr;
    for (var y = 1; y < rows - 1; y++) {
      var i = y * w + 1;
      for (var x = 1; x < w - 1; x++, i++) {
        var left = read[i - 1];
        var right = read[i + 1];
        var up = read[i - w];
        var down = read[i + w];
        var v = (left + right + up + down) * 0.5 - next[i];
        var dampHere = DAMP;
        var dist = nearestSource(x, y);
        var fadeStart = REACH * 0.78;
        if (dist > fadeStart) {
          var t = Math.min(1, (dist - fadeStart) / (REACH * 0.4));
          t = t * t * (3 - 2 * t);
          dampHere *= 1 - t * 0.62;
        }
        next[i] = v * dampHere;
      }
    }
    curr = next;
    prev = read;
  }

  function publishMap(now) {
    var data = mapData.data;
    var peak = 0;
    var rect = page.getBoundingClientRect();
    var gw = glow.width;
    var gh = glow.height;
    var glowData = glowCtx.createImageData(gw, gh);
    var gpx = glowData.data;
    var glowCeil = window.innerWidth < 720 ? 118 : 210;
    for (var y = 0; y < rows; y++) {
      for (var x = 0; x < cols; x++) {
        var i = y * cols + x;
        var h = curr[i];
        var absH = h < 0 ? -h : h;
        if (absH > peak) peak = absH;
        var xm = x > 1 ? x - 2 : 0;
        var xp = x + 2 < cols ? x + 2 : cols - 1;
        var ym = y > 1 ? y - 2 : 0;
        var yp = y + 2 < rows ? y + 2 : rows - 1;
        var dx = curr[y * cols + xp] - curr[y * cols + xm];
        var dy = curr[yp * cols + x] - curr[ym * cols + x];
        var shiftX = dx * 0.36;
        var shiftY = dy * 0.36;
        if (shiftX > 32) shiftX = 32;
        if (shiftX < -32) shiftX = -32;
        if (shiftY > 32) shiftY = 32;
        if (shiftY < -32) shiftY = -32;
        var o = i * 4;
        data[o] = clampByte(128 + shiftX);
        data[o + 1] = clampByte(128 + shiftY);
        data[o + 2] = 128;
        data[o + 3] = 255;

        var lift = h > 0 ? h : 0;
        var depth = h < 0 ? -h : 0;
        var light = depth * 1.7 + lift * 3.1;
        if (light < 5) continue;
        var alpha = Math.min(255, light * 2.05);
        var screenX = rect.left + ((x + 0.5) / cols) * pageW;
        var screenY = rect.top + ((y + 0.5) / rows) * pageH;
        if (screenX < -20 || screenY < -20 || screenX > window.innerWidth + 20 || screenY > window.innerHeight + 20) continue;
        var gx = (screenX / window.innerWidth) * gw;
        var gy = (screenY / window.innerHeight) * gh;
        var band = Math.min(1, lift / 20);
        stamp(gpx, gw, gh, gx, gy, alpha, 78 + band * 78, 164 + band * 40, 255, glowCeil);
      }
    }
    mapCtx.putImageData(mapData, 0, 0);
    glowCtx.putImageData(glowData, 0, 0);
    var url = mapCanvas.toDataURL("image/png");
    mapImage.setAttribute("href", url);
    mapImage.setAttributeNS("http://www.w3.org/1999/xlink", "href", url);
    return peak;
  }

  function stamp(pixels, width, height, gx, gy, alpha, red, green, blue, ceil) {
    var radius = 2.6;
    var x0 = Math.max(0, Math.floor(gx - radius));
    var x1 = Math.min(width - 1, Math.ceil(gx + radius));
    var y0 = Math.max(0, Math.floor(gy - radius));
    var y1 = Math.min(height - 1, Math.ceil(gy + radius));
    for (var y = y0; y <= y1; y++) {
      for (var x = x0; x <= x1; x++) {
        var p = (y * width + x) * 4;
        var weight = 1 - Math.min(1, Math.hypot(x - gx, y - gy) / radius);
        if (weight <= 0) continue;
        var a = alpha * weight;
        var nextA = Math.min(ceil, pixels[p + 3] + a);
        if (nextA <= pixels[p + 3]) continue;
        var mix = a / nextA;
        pixels[p] = pixels[p] * (1 - mix) + red * mix;
        pixels[p + 1] = pixels[p + 1] * (1 - mix) + green * mix;
        pixels[p + 2] = pixels[p + 2] * (1 - mix) + blue * mix;
        pixels[p + 3] = nextA;
      }
    }
  }

  function stopWave() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    page.classList.remove("waving");
    glowCtx.clearRect(0, 0, glow.width, glow.height);
  }

  function frame(now) {
    if (!running) return;
    step();
    if (skipPublish) {
      skipPublish = false;
      step();
      raf = requestAnimationFrame(frame);
      return;
    }
    var frameStart = performance.now();
    var peak = publishMap(now);
    if (performance.now() - frameStart > 22) skipPublish = true;
    var age = now - startedAt;
    if ((peak < 0.7 && age > 1600) || age > 5200) {
      stopWave();
      return;
    }
    raf = requestAnimationFrame(frame);
  }

  function ensureNeutralMap() {
    if (!mapData) alloc();
    var data = mapData.data;
    for (var i = 0; i < cols * rows; i++) {
      var o = i * 4;
      data[o] = 128;
      data[o + 1] = 128;
      data[o + 2] = 128;
      data[o + 3] = 255;
    }
    mapCtx.putImageData(mapData, 0, 0);
    var url = mapCanvas.toDataURL("image/png");
    mapImage.setAttribute("href", url);
    mapImage.setAttributeNS("http://www.w3.org/1999/xlink", "href", url);
  }

  function beginWave(localX, localY) {
    resizeGlow();
    var sizeChanged = curr && (Math.abs(page.offsetWidth - pageW) > 80 || Math.abs(page.offsetHeight - pageH) > 240);
    if (!curr || sizeChanged) alloc();
    if (!page.classList.contains("waving")) {
      ensureNeutralMap();
      page.classList.add("waving");
    }
    disturb(localX, localY);
    displace.setAttribute("scale", String(SCALE));
    if (!running) {
      running = true;
      startedAt = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }

  function localPoint(event) {
    var rect = page.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };
  }

  function showGentle(event) {
    resizeGlow();
    var start = performance.now();
    var x = event.clientX;
    var y = event.clientY;
    gentle = { x: x, y: y, start: start };
    function fade(now) {
      if (!gentle || gentle.start !== start) return;
      var t = Math.min(1, (now - start) / 700);
      glowCtx.clearRect(0, 0, glow.width, glow.height);
      if (t < 1) {
        var dpr = glow.width / window.innerWidth;
        var radius = Math.min(window.innerWidth, window.innerHeight) * 0.09 * dpr;
        var gradient = glowCtx.createRadialGradient(x * dpr, y * dpr, 0, x * dpr, y * dpr, radius);
        var alpha = (1 - t) * 0.62;
        gradient.addColorStop(0, "rgba(176, 214, 255, " + alpha + ")");
        gradient.addColorStop(0.55, "rgba(120, 180, 245, " + alpha * 0.5 + ")");
        gradient.addColorStop(1, "rgba(21, 76, 180, 0)");
        glowCtx.fillStyle = gradient;
        glowCtx.beginPath();
        glowCtx.arc(x * dpr, y * dpr, radius, 0, Math.PI * 2);
        glowCtx.fill();
        requestAnimationFrame(fade);
      }
    }
    requestAnimationFrame(fade);
  }

  resizeGlow();
  window.addEventListener("resize", function () {
    resizeGlow();
    if (running) stopWave();
  }, { passive: true });

  document.addEventListener("pointerdown", function (event) {
    if (event.button && event.button !== 0) return;
    if (blocked(event.target)) return;
    if (motion.matches) {
      showGentle(event);
      return;
    }
    var point = localPoint(event);
    beginWave(point.x, point.y);
  }, { passive: true });

  motion.addEventListener("change", function () {
    if (motion.matches) stopWave();
  });
})();
