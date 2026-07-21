/**
 * GLOBOLD — "Network Weave"
 * A restrained node-and-line canvas motif representing connected markets
 * and capital flows. Draws once for reduced-motion users, drifts gently
 * otherwise. Self-contained: pass a canvas element + density options.
 */
(function (global) {
  function initNetwork(canvas, opts) {
    if (!canvas) return;
    var settings = Object.assign(
      {
        density: 0.00009, // nodes per px^2
        maxNodes: 70,
        linkDistance: 150,
        colors: ["#2E4BFF", "#12A579", "#C89B3C"],
        lineColor: "rgba(143,163,255,0.35)",
        dotBase: "rgba(246,244,238,0.9)",
        speed: 0.18,
      },
      opts || {}
    );

    var ctx = canvas.getContext("2d");
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var width, height, dpr, nodes, raf;

    function resize() {
      var rect = canvas.parentElement.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    function seed() {
      var count = Math.min(settings.maxNodes, Math.max(18, Math.floor(width * height * settings.density)));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * settings.speed,
          vy: (Math.random() - 0.5) * settings.speed,
          r: Math.random() * 1.6 + 1,
          c: settings.colors[i % settings.colors.length],
        });
      }
    }

    function step() {
      ctx.clearRect(0, 0, width, height);

      // links
      for (var i = 0; i < nodes.length; i++) {
        for (var j = i + 1; j < nodes.length; j++) {
          var a = nodes[i], b = nodes[j];
          var dx = a.x - b.x, dy = a.y - b.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < settings.linkDistance) {
            ctx.beginPath();
            ctx.strokeStyle = settings.lineColor;
            ctx.globalAlpha = 1 - dist / settings.linkDistance;
            ctx.lineWidth = 1;
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;

      // nodes
      for (var k = 0; k < nodes.length; k++) {
        var n = nodes[k];
        ctx.beginPath();
        ctx.fillStyle = n.c;
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();

        if (!reduced) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;
        }
      }

      if (!reduced) raf = requestAnimationFrame(step);
    }

    resize();
    step();

    var resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (raf) cancelAnimationFrame(raf);
        resize();
        step();
      }, 200);
    });
  }

  global.GlobalWeave = { init: initNetwork };
})(window);
