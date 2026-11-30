(function () {
  var page = document.getElementById("water-page");
  if (!page) return;

  var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var REACH = 156;
  var DURATION = 1850;
  var MAX = 4;
  var waves = [];
  var raf = 0;

  function blocked(target) {
    if (!target || !target.closest) return false;
    return !!target.closest("a, button, iframe, canvas, input, textarea, select, summary, label, video, audio");
  }

  function dense(target) {
    if (!target || !target.closest) return false;
    return !!target.closest("p, li, h1, h2, h3, h4, figcaption, blockquote");
  }

  function makeWave(x, y, soft) {
    var pad = 36;
    var size = (REACH + pad) * 2;
    var canvas = document.createElement("canvas");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    canvas.className = "water-ripple";
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.width = size + "px";
    canvas.style.height = size + "px";
    canvas.style.left = (x - size / 2) + "px";
    canvas.style.top = (y - size / 2) + "px";
    page.appendChild(canvas);
    var ctx = canvas.getContext("2d");
    if (!ctx) {
      canvas.remove();
      return null;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return {
      canvas: canvas,
      ctx: ctx,
      size: size,
      cx: size / 2,
      cy: size / 2,
      seed: Math.random() * Math.PI * 2,
      soft: soft ? 0.62 : 1,
      born: performance.now()
    };
  }

  function radiusAt(base, angle, seed) {
    return base * (
      1 +
      0.045 * Math.sin(angle * 3 + seed) +
      0.024 * Math.sin(angle * 5 - seed * 1.7) +
      0.014 * Math.sin(angle * 2 + seed * 0.6)
    );
  }

  function trace(ctx, cx, cy, base, seed) {
    var steps = 84;
    ctx.beginPath();
    for (var i = 0; i <= steps; i++) {
      var angle = (i / steps) * Math.PI * 2;
      var radius = radiusAt(base, angle, seed);
      var x = cx + Math.cos(angle) * radius;
      var y = cy + Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function drawCrest(ctx, cx, cy, base, seed, alpha, width) {
    if (base < 10 || alpha < 0.015) return;
    ctx.lineWidth = width;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.save();
    ctx.translate(2.4, 3.4);
    ctx.strokeStyle = "rgba(158, 176, 194, " + (alpha * 0.62).toFixed(3) + ")";
    trace(ctx, cx, cy, base, seed);
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.translate(-2.2, -3.1);
    ctx.strokeStyle = "rgba(255, 253, 248, " + (alpha * 0.92).toFixed(3) + ")";
    trace(ctx, cx, cy, base, seed);
    ctx.stroke();
    ctx.restore();
  }

  function frame(now) {
    var alive = [];
    for (var i = 0; i < waves.length; i++) {
      var wave = waves[i];
      var t = (now - wave.born) / DURATION;
      if (t >= 1) {
        wave.canvas.remove();
        continue;
      }
      alive.push(wave);
      var ease = 1 - Math.pow(1 - t, 2.2);
      var fade = Math.pow(1 - t, 1.05) * wave.soft;
      var ctx = wave.ctx;
      ctx.clearRect(0, 0, wave.size, wave.size);
      var lead = 20 + ease * (REACH - 20);
      var gap = 32 + ease * 6;
      var widths = [16, 14, 12];
      for (var c = 0; c < 3; c++) {
        drawCrest(ctx, wave.cx, wave.cy, lead - c * gap, wave.seed + c * 0.85, fade * (1 - c * 0.16), widths[c]);
      }
    }
    waves = alive;
    if (waves.length) raf = requestAnimationFrame(frame);
    else raf = 0;
  }

  document.addEventListener("pointerdown", function (event) {
    if (event.button && event.button !== 0) return;
    if (motion.matches) return;
    if (blocked(event.target)) return;
    var rect = page.getBoundingClientRect();
    var x = event.clientX - rect.left;
    var y = event.clientY - rect.top;
    if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
    if (waves.length >= MAX) {
      var old = waves.shift();
      old.canvas.remove();
    }
    var wave = makeWave(x, y, dense(event.target));
    if (!wave) return;
    waves.push(wave);
    if (!raf) raf = requestAnimationFrame(frame);
  }, { passive: true });
})();
