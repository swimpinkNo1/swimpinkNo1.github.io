(function () {
  var page = document.getElementById("water-page");
  if (!page) return;

  var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var canvas = document.createElement("canvas");
  canvas.id = "water-surface";
  canvas.setAttribute("aria-hidden", "true");
  page.appendChild(canvas);

  var gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
    powerPreference: "low-power"
  });
  var renderer = gl ? makeGL(gl) : null;
  if (!renderer) renderer = makeCanvas2D();
  if (!renderer) return;
  canvas.dataset.mode = gl && renderer.draw ? (renderer.clear ? "webgl" : "canvas") : "canvas";

  var CELL = 5;
  var SUBSTEPS = 2;
  var DAMP = 0.9976;
  var waveC2 = 0.1;
  var cols = 0;
  var rows = 0;
  var height = null;
  var prev = null;
  var next = null;
  var pack = null;
  var sources = [];
  var raf = 0;
  var running = false;
  var quiet = 0;

  function blocked(target) {
    if (!target || !target.closest) return false;
    return !!target.closest("a, button, iframe, canvas, input, textarea, select, summary, label, video, audio");
  }

  function dense(target) {
    if (!target || !target.closest) return false;
    return !!target.closest("p, li, h1, h2, h3, h4, figcaption, blockquote");
  }

  function alloc() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var viewW = Math.max(1, window.innerWidth);
    var viewH = Math.max(1, window.innerHeight);
    cols = Math.max(28, Math.round(viewW / CELL));
    rows = Math.max(28, Math.round(viewH / CELL));
    var cellsPerStep = (0.15 * viewW) / CELL / (60 * SUBSTEPS);
    waveC2 = cellsPerStep * cellsPerStep;
    if (waveC2 > 0.18) waveC2 = 0.18;
    if (waveC2 < 0.008) waveC2 = 0.008;
    height = new Float32Array(cols * rows);
    prev = new Float32Array(cols * rows);
    next = new Float32Array(cols * rows);
    pack = new Uint8Array(cols * rows * 4);
    sources = [];
    quiet = 0;
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    renderer.resize(cols, rows, canvas.width, canvas.height);
  }

  function sample(field, x, y) {
    if (x < 0) x = 0;
    else if (x >= cols) x = cols - 1;
    if (y < 0) y = 0;
    else if (y >= rows) y = rows - 1;
    return field[y * cols + x];
  }

  function addCrest(cx, cy, amount, phase) {
    if (!amount) return;
    var rad = 5.4;
    var thick = 3.1;
    var pad = rad * 1.2 + thick + 2;
    var x0 = Math.max(0, Math.floor(cx - pad));
    var x1 = Math.min(cols - 1, Math.ceil(cx + pad));
    var y0 = Math.max(0, Math.floor(cy - pad));
    var y1 = Math.min(rows - 1, Math.ceil(cy + pad));
    for (var y = y0; y <= y1; y++) {
      for (var x = x0; x <= x1; x++) {
        var dx = x - cx;
        var dy = y - cy;
        var dist = Math.sqrt(dx * dx + dy * dy);
        var ang = Math.atan2(dy, dx);
        var lobe = Math.sin(ang * 3 + phase) * 0.06 + Math.sin(ang * 4 - phase * 0.7) * 0.035;
        var edge = rad * (1 + lobe);
        var u = (dist - edge) / thick;
        if (u < -1 || u > 1) continue;
        var fall = Math.cos(u * Math.PI * 0.5);
        var amp = amount * (1 + 0.2 * Math.sin(ang * 3 + phase * 1.15));
        var i = y * cols + x;
        height[i] += fall * amp;
        prev[i] += fall * amp * 0.8;
      }
    }
  }

  function drive(now) {
    for (var s = sources.length - 1; s >= 0; s--) {
      var source = sources[s];
      var age = now - source.t0;
      while (source.sent < source.gaps.length && age >= source.gaps[source.sent]) {
        addCrest(source.x, source.y, source.amps[source.sent], source.phase + source.sent * 1.9);
        source.sent++;
      }
      if (source.sent >= source.gaps.length) sources.splice(s, 1);
    }
  }

  function step(time) {
    var peak = 0;
    var w = cols;
    for (var y = 0; y < rows; y++) {
      var ay = (y / rows) * Math.PI * 2;
      for (var x = 0; x < w; x++) {
        var i = y * w + x;
        var h = height[i];
        var ax = (x / cols) * Math.PI * 2;
        var drift = time * 0.5;
        var warp = Math.sin(ax * 3 + drift) * 0.5
          + Math.sin(ay * 4 + drift * 0.8) * 0.34
          + Math.sin(ax * 2 + ay * 3 - drift) * 0.22;
        var c2 = waveC2 * (1 + warp * 0.06);
        var lap = sample(height, x - 1, y) + sample(height, x + 1, y) + sample(height, x, y - 1) + sample(height, x, y + 1) - 4 * h;
        var edge = Math.min(x, y, w - 1 - x, rows - 1 - y);
        var absorb = edge < 5 ? 0.9 + edge * 0.02 : 1;
        var value = (2 * h - prev[i] + c2 * lap) * DAMP * absorb;
        if (value > 2.4) value = 2.4;
        else if (value < -2.4) value = -2.4;
        next[i] = value;
        var abs = value < 0 ? -value : value;
        if (abs > peak) peak = abs;
      }
    }
    var old = prev;
    prev = height;
    height = next;
    next = old;
    return peak;
  }

  function upload() {
    renderer.draw(height, cols, rows);
  }

  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    sources = [];
    if (height) {
      height.fill(0);
      prev.fill(0);
      next.fill(0);
    }
    if (renderer.clear) renderer.clear();
    canvas.classList.remove("is-live");
  }

  function frame(now) {
    if (!running) return;
    drive(now);
    var peak = 0;
    var time = now * 0.001;
    for (var s = 0; s < SUBSTEPS; s++) peak = step(time);
    upload();
    if (peak < 0.012 && !sources.length) quiet++;
    else quiet = 0;
    if (quiet > 30) {
      stop();
      return;
    }
    raf = requestAnimationFrame(frame);
  }

  function start(x, y, amp) {
    if (!height) alloc();
    var count = Math.random() < 0.45 ? 2 : 3;
    var gaps = [0];
    var amps = [amp];
    var cursor = 0;
    for (var i = 1; i < count; i++) {
      cursor += 600 + Math.random() * 500;
      gaps.push(cursor);
      amps.push(amp * (0.78 + Math.random() * 0.2));
    }
    sources.push({
      x: x,
      y: y,
      t0: performance.now(),
      gaps: gaps,
      amps: amps,
      phase: Math.random() * Math.PI * 2,
      sent: 0
    });
    quiet = 0;
    canvas.classList.add("is-live");
    if (!running) {
      running = true;
      raf = requestAnimationFrame(frame);
    }
  }

  window.addEventListener("resize", function () {
    if (!height) return;
    stop();
    height = null;
  }, { passive: true });

  document.addEventListener("pointerdown", function (event) {
    if (event.button && event.button !== 0) return;
    if (motion.matches) return;
    if (blocked(event.target)) return;
    if (!height) alloc();
    var x = (event.clientX / Math.max(1, window.innerWidth)) * (cols - 1);
    var y = (event.clientY / Math.max(1, window.innerHeight)) * (rows - 1);
    start(x, y, dense(event.target) ? 0.72 : 1.05);
  }, { passive: true });

  function makeGL(context) {
    function compile(type, source) {
      var shader = context.createShader(type);
      context.shaderSource(shader, source);
      context.compileShader(shader);
      if (!context.getShaderParameter(shader, context.COMPILE_STATUS)) {
        context.deleteShader(shader);
        return null;
      }
      return shader;
    }
    var vs = compile(context.VERTEX_SHADER, [
      "#version 300 es",
      "in vec2 aPos;",
      "out vec2 vUv;",
      "void main() {",
      "  vUv = aPos * 0.5 + 0.5;",
      "  gl_Position = vec4(aPos, 0.0, 1.0);",
      "}"
    ].join("\n"));
    var fs = compile(context.FRAGMENT_SHADER, [
      "#version 300 es",
      "precision highp float;",
      "in vec2 vUv;",
      "uniform sampler2D uHeight;",
      "uniform vec2 uTexel;",
      "uniform float uScale;",
      "out vec4 outColor;",
      "float H(vec2 uv) {",
      "  vec4 t = texture(uHeight, uv);",
      "  return ((t.r * 256.0 + t.g) / 257.0 - 0.5) / uScale;",
      "}",
      "void main() {",
      "  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);",
      "  vec2 span = uTexel * 2.6;",
      "  float hx = H(uv + vec2(span.x, 0.0)) - H(uv - vec2(span.x, 0.0));",
      "  float hy = H(uv + vec2(0.0, span.y)) - H(uv - vec2(0.0, span.y));",
      "  vec3 n = normalize(vec3(-hx * 1.05, -hy * 1.05, 1.0));",
      "  vec3 light = normalize(vec3(-0.707, -0.707, 1.05));",
      "  float rel = dot(n, light) - light.z;",
      "  float lit = smoothstep(0.0, 0.20, rel);",
      "  float shade = smoothstep(0.0, 0.26, -rel);",
      "  vec3 hi = vec3(1.0, 0.992, 0.973);",
      "  vec3 sh = vec3(0.71, 0.79, 0.87);",
      "  vec3 rgb = mix(hi, sh, shade / max(lit + shade, 0.001));",
      "  float a = clamp(lit * 0.40 + shade * 0.34, 0.0, 0.46);",
      "  outColor = vec4(rgb, a);",
      "}"
    ].join("\n"));
    if (!vs || !fs) return null;
    var program = context.createProgram();
    context.attachShader(program, vs);
    context.attachShader(program, fs);
    context.linkProgram(program);
    if (!context.getProgramParameter(program, context.LINK_STATUS)) return null;
    var buffer = context.createBuffer();
    context.bindBuffer(context.ARRAY_BUFFER, buffer);
    context.bufferData(context.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), context.STATIC_DRAW);
    var loc = context.getAttribLocation(program, "aPos");
    context.enableVertexAttribArray(loc);
    context.vertexAttribPointer(loc, 2, context.FLOAT, false, 0, 0);
    var tex = context.createTexture();
    context.bindTexture(context.TEXTURE_2D, tex);
    context.texParameteri(context.TEXTURE_2D, context.TEXTURE_MIN_FILTER, context.LINEAR);
    context.texParameteri(context.TEXTURE_2D, context.TEXTURE_MAG_FILTER, context.LINEAR);
    context.texParameteri(context.TEXTURE_2D, context.TEXTURE_WRAP_S, context.CLAMP_TO_EDGE);
    context.texParameteri(context.TEXTURE_2D, context.TEXTURE_WRAP_T, context.CLAMP_TO_EDGE);
    context.useProgram(program);
    context.uniform1i(context.getUniformLocation(program, "uHeight"), 0);
    var texelLoc = context.getUniformLocation(program, "uTexel");
    var scaleLoc = context.getUniformLocation(program, "uScale");
    context.uniform1f(scaleLoc, 0.22);
    context.enable(context.BLEND);
    context.blendFunc(context.SRC_ALPHA, context.ONE_MINUS_SRC_ALPHA);
    return {
      resize: function (w, h, dw, dh) {
        context.uniform2f(texelLoc, 1 / w, 1 / h);
        context.viewport(0, 0, dw, dh);
      },
      draw: function (field, w, h) {
        var gain = 0.22;
        var data = pack;
        for (var i = 0; i < field.length; i++) {
          var v = field[i] * gain + 0.5;
          if (v < 0) v = 0;
          else if (v > 0.999) v = 0.999;
          var n = v * 65535;
          var hi = (n / 256) | 0;
          var lo = (n - hi * 256) | 0;
          var o = i * 4;
          data[o] = hi;
          data[o + 1] = lo;
          data[o + 2] = 128;
          data[o + 3] = 255;
        }
        context.activeTexture(context.TEXTURE0);
        context.bindTexture(context.TEXTURE_2D, tex);
        context.texImage2D(context.TEXTURE_2D, 0, context.RGBA, w, h, 0, context.RGBA, context.UNSIGNED_BYTE, data);
        context.viewport(0, 0, canvas.width, canvas.height);
        context.clearColor(0, 0, 0, 0);
        context.clear(context.COLOR_BUFFER_BIT);
        context.drawArrays(context.TRIANGLES, 0, 3);
      },
      clear: function () {
        context.viewport(0, 0, canvas.width, canvas.height);
        context.clearColor(0, 0, 0, 0);
        context.clear(context.COLOR_BUFFER_BIT);
      }
    };
  }

  function makeCanvas2D() {
    var ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return null;
    var scratch = document.createElement("canvas");
    var sctx = scratch.getContext("2d", { alpha: true });
    return {
      resize: function (w, h) {
        scratch.width = w;
        scratch.height = h;
      },
      draw: function (field, w, h) {
        var image = sctx.createImageData(w, h);
        var px = image.data;
        for (var y = 0; y < h; y++) {
          for (var x = 0; x < w; x++) {
            var i = y * w + x;
            var hx = sample(field, x + 2, y) - sample(field, x - 2, y);
            var hy = sample(field, x, y + 2) - sample(field, x, y - 2);
            var rel = (-hx * 1.05) * -0.707 + (-hy * 1.05) * -0.707;
            var lit = rel > 0 ? Math.min(1, rel / 0.2) : 0;
            var shade = rel < 0 ? Math.min(1, -rel / 0.26) : 0;
            var a = Math.min(0.46, lit * 0.4 + shade * 0.34);
            var o = i * 4;
            if (shade > lit) {
              px[o] = 181;
              px[o + 1] = 201;
              px[o + 2] = 222;
            } else {
              px[o] = 255;
              px[o + 1] = 253;
              px[o + 2] = 248;
            }
            px[o + 3] = (a * 255) | 0;
          }
        }
        sctx.putImageData(image, 0, 0);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(scratch, 0, 0, canvas.width, canvas.height);
      },
      clear: function () {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
  }
})();
