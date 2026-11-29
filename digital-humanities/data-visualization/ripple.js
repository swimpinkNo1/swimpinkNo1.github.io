(function () {
  var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (motion.matches) return;

  var canvas = document.getElementById("water-ripples");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  var ripples = [];
  var running = false;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
  }

  function blocked(target) {
    if (!target || !target.closest) return false;
    return !!target.closest("a, button, iframe, canvas, input, textarea, select, summary, label, video, audio");
  }

  function tick(now) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ripples = ripples.filter(function (rip) { return now - rip.t < 1500; });
    for (var i = 0; i < ripples.length; i++) {
      var rip = ripples[i];
      var age = Math.min(1, Math.max(0, (now - rip.t) / 1500));
      var fade = Math.pow(1 - age, 1.4);
      var radius = 6 + age * 168;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(rip.x, rip.y, radius, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(21, 76, 180, " + (fade * 0.38).toFixed(3) + ")";
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(rip.x, rip.y, Math.max(1, radius * 0.62), 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(0, 136, 129, " + (fade * 0.32).toFixed(3) + ")";
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(rip.x, rip.y, Math.max(1, radius * 0.28), 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(21, 76, 180, " + (fade * 0.18).toFixed(3) + ")";
      ctx.stroke();
    }
    if (ripples.length) requestAnimationFrame(tick);
    else running = false;
  }

  resize();
  window.addEventListener("resize", resize, { passive: true });
  motion.addEventListener("change", function () {
    if (motion.matches) {
      ripples = [];
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  });

  document.addEventListener("pointerdown", function (event) {
    if (motion.matches) return;
    if (event.button && event.button !== 0) return;
    if (blocked(event.target)) return;
    ripples.push({ x: event.clientX, y: event.clientY, t: performance.now() });
    if (ripples.length > 7) ripples.shift();
    if (!running) {
      running = true;
      requestAnimationFrame(tick);
    }
  }, { passive: true });
})();
