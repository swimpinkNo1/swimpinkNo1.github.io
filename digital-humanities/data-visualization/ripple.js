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
  var DAMP = 0.972;
  var SCALE = 40;
  var MAX_CELLS = 160000;
  var REACH = 15;
  var sources = [];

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
    mapCanvas.width = cols;
    mapCanvas.height = rows;
    mapData = mapCtx.createImageData(cols, rows);
  }

  function disturb(localX, localY) {
    if (!curr) alloc();
    var cx = (localX / pageW) * (cols - 1);
    var cy = (localY / pageH) * (rows - 1);
    sources.push({ x: cx, y: cy });
    if (sources.length > 6) sources.shift();
    var radius = 4.6;
    var r2 = radius * radius;
    var x0 = Math.max(1, Math.floor(cx - radius));
    var x1 = Math.min(cols - 2, Math.ceil(cx + radius));
    var y0 = Math.max(1, Math.floor(cy - radius));
    var y1 = Math.min(rows - 2, Math.ceil(cy + radius));
    for (var y = y0; y <= y1; y++) {
      for (var x = x0; x <= x1; x++) {
        var dx = x - cx;
        var dy = y - cy;
        var d2 = dx * dx + dy * dy;
        if (d2 > r2) continue;
        var fall = Math.cos(Math.sqrt(d2) / radius * Math.PI * 0.5);
        curr[y * cols + x] -= fall * 170;
      }
    }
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
        var v = (read[i - 1] + read[i + 1] + read[i - w] + read[i + w]) * 0.5 - next[i];
        var dampHere = DAMP;
        var dist = nearestSource(x, y);
        if (dist > REACH) dampHere *= Math.max(0.45, 1 - (dist - REACH) * 0.09);
        next[i] = v * dampHere;
      }
    }
    curr = next;
    prev = read;
  }

  function publishMap() {
    var data = mapData.data;
    var peak = 0;
    var rect = page.getBoundingClientRect();
    var gw = glow.width;
    var gh = glow.height;
    var glowData = glowCtx.createImageData(gw, gh);
    var gpx = glowData.data;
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
        var o = i * 4;
        data[o] = clampByte(128 + dx * 0.42);
        data[o + 1] = clampByte(128 + dy * 0.42);
        data[o + 2] = 128;
        data[o + 3] = 255;

        var slope = Math.hypot(dx, dy);
        var crest = Math.min(90, slope * 1.15);
        if (crest < 3) continue;
        var screenX = rect.left + ((x + 0.5) / cols) * pageW;
        var screenY = rect.top + ((y + 0.5) / rows) * pageH;
        if (screenX < -20 || screenY < -20 || screenX > window.innerWidth + 20 || screenY > window.innerHeight + 20) continue;
        var gx = (screenX / window.innerWidth) * gw;
        var gy = (screenY / window.innerHeight) * gh;
        var alpha = Math.min(220, crest * 2.6);
        stamp(gpx, gw, gh, gx, gy, alpha);
      }
    }
    mapCtx.putImageData(mapData, 0, 0);
    glowCtx.putImageData(glowData, 0, 0);
    var url = mapCanvas.toDataURL("image/png");
    mapImage.setAttribute("href", url);
    mapImage.setAttributeNS("http://www.w3.org/1999/xlink", "href", url);
    return peak;
  }

  function stamp(pixels, width, height, gx, gy, alpha) {
    var x0 = Math.max(0, Math.floor(gx - 1));
    var x1 = Math.min(width - 1, Math.ceil(gx + 1));
    var y0 = Math.max(0, Math.floor(gy - 1));
    var y1 = Math.min(height - 1, Math.ceil(gy + 1));
    for (var y = y0; y <= y1; y++) {
      for (var x = x0; x <= x1; x++) {
        var p = (y * width + x) * 4;
        var weight = 1 - Math.min(1, Math.hypot(x - gx, y - gy) / 1.15);
        if (weight <= 0) continue;
        var a = alpha * weight;
        pixels[p] = 64;
        pixels[p + 1] = 142;
        pixels[p + 2] = 255;
        pixels[p + 3] = Math.min(255, pixels[p + 3] + a);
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
    var peak = publishMap();
    if (performance.now() - frameStart > 22) skipPublish = true;
    var age = now - startedAt;
    if ((peak < 1.5 && age > 900) || age > 3400) {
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
        var alpha = (1 - t) * 0.45;
        gradient.addColorStop(0, "rgba(186, 220, 255, " + alpha + ")");
        gradient.addColorStop(0.55, "rgba(80, 140, 220, " + alpha * 0.35 + ")");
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
