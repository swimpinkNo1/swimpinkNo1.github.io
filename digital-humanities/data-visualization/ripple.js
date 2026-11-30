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
  var C2 = 0.042;
  var SUBSTEPS = 2;
  var DAMP = 0.9982;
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

  function hash(x, y) {
    var n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function alloc() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var viewW = Math.max(1, window.innerWidth);
    var viewH = Math.max(1, window.innerHeight);
    cols = Math.max(28, Math.round(viewW / CELL));
    rows = Math.max(28, Math.round(viewH / CELL));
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

  function addBump(cx, cy, amount, radius) {
    if (!amount) return;
    var rad = radius || 4.2;
    var x0 = Math.max(0, Math.floor(cx - rad - 2));
    var x1 = Math.min(cols - 1, Math.ceil(cx + rad + 2));
    var y0 = Math.max(0, Math.floor(cy - rad - 2));
    var y1 = Math.min(rows - 1, Math.ceil(cy + rad + 2));
    for (var y = y0; y <= y1; y++) {
      for (var x = x0; x <= x1; x++) {
        var dx = x - cx;
        var dy = y - cy;
        var dist = Math.sqrt(dx * dx + dy * dy);
        var edge = rad * (0.97 + hash(x, y) * 0.06);
        if (dist >= edge) continue;
        var fall = 0.5 + 0.5 * Math.cos((dist / edge) * Math.PI);
        var i = y * cols + x;
        height[i] += fall * amount;
        prev[i] += fall * amount * 0.7;
      }
    }
  }

  function drive(now) {
    for (var s = sources.length - 1; s >= 0; s--) {
      var source = sources[s];
      var age = now - source.t0;
      while (source.sent < source.gaps.length && age >= source.gaps[source.sent]) {
        addBump(source.x, source.y, source.amps[source.sent], source.radius);
        source.sent++;
      }
      if (source.sent >= source.gaps.length) sources.splice(s, 1);
    }
  }

  function step() {
    var peak = 0;
    var w = cols;
    for (var y = 0; y < rows; y++) {
      for (var x = 0; x < w; x++) {
        var i = y * w + x;
        var h = height[i];
        var lap = sample(height, x - 1, y) + sample(height, x + 1, y) + sample(height, x, y - 1) + sample(height, x, y + 1) - 4 * h;
        var value = (2 * h - prev[i] + C2 * lap) * DAMP;
        if (value > 3.2) value = 3.2;
        else if (value < -3.2) value = -3.2;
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
    for (var s = 0; s < SUBSTEPS; s++) peak = step();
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
    sources.push({
      x: x,
      y: y,
      t0: performance.now(),
      gaps: [0, 520, 1080],
      amps: [amp, amp * 0.7, amp * 0.46],
      radius: 6.2,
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
      "  float h = H(vUv);",
      "  float hx = H(vUv + vec2(uTexel.x, 0.0)) - H(vUv - vec2(uTexel.x, 0.0));",
      "  float hy = H(vUv + vec2(0.0, uTexel.y)) - H(vUv - vec2(0.0, uTexel.y));",
      "  vec3 n = normalize(vec3(-hx * 3.4, -hy * 3.4, 1.0));",
      "  vec3 light = normalize(vec3(-0.42, -0.66, 0.64));",
      "  float rel = dot(n, light) - light.z;",
      "  vec3 hi = vec3(1.0, 0.99, 0.965);",
      "  vec3 sh = vec3(0.62, 0.73, 0.84);",
      "  float lit = clamp(rel * 8.2, 0.0, 1.0);",
      "  float shade = clamp(-rel * 6.2, 0.0, 1.0);",
      "  float blue = clamp(abs(h) * 0.09, 0.0, 0.16);",
      "  vec3 rgb = mix(hi, sh, shade / max(lit + shade, 0.001));",
      "  rgb = mix(rgb, vec3(0.72, 0.82, 0.92), blue);",
      "  float a = clamp(lit * 0.7 + shade * 0.58 + blue * 0.35, 0.0, 0.62);",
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
            var hx = sample(field, x + 1, y) - sample(field, x - 1, y);
            var hy = sample(field, x, y + 1) - sample(field, x, y - 1);
            var rel = (-hx * 3.4) * -0.42 + (-hy * 3.4) * -0.66;
            var lit = rel > 0 ? Math.min(1, rel * 7) : 0;
            var shade = rel < 0 ? Math.min(1, -rel * 5.4) : 0;
            var blue = Math.min(0.16, Math.abs(field[i]) * 0.09);
            var a = Math.min(0.62, lit * 0.7 + shade * 0.58 + blue * 0.35);
            var o = i * 4;
            if (shade > lit) {
              px[o] = 158;
              px[o + 1] = 186;
              px[o + 2] = 214;
            } else {
              px[o] = 255;
              px[o + 1] = 252;
              px[o + 2] = 246;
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
