// 轻量飘雪：一块全屏 canvas，和 3D 场景完全解耦，改这里不会影响 js/app.js。
(function () {
  'use strict';
  const canvas = document.getElementById('snow');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  let width = 0;
  let height = 0;
  let flakes = [];
  let raf = 0;
  let last = 0;

  function spawn(anywhere) {
    return {
      x: Math.random() * width,
      y: anywhere ? Math.random() * height : -12,
      r: 0.8 + Math.random() * 2.4,
      vy: 12 + Math.random() * 26,
      vx: -8 + Math.random() * 16,
      drift: Math.random() * Math.PI * 2,
      alpha: 0.3 + Math.random() * 0.5,
    };
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(110, Math.max(30, (width * height) / 26000)));
    flakes = new Array(count).fill(0).map(function () {
      return spawn(true);
    });
  }

  function frame(now) {
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
    last = now;
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.drift += dt * 1.1;
      f.y += f.vy * dt;
      f.x += (f.vx + Math.sin(f.drift) * 10) * dt;
      if (f.y - f.r > height || f.x < -24 || f.x > width + 24) {
        flakes[i] = spawn(false);
        continue;
      }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 250, 240, ' + f.alpha.toFixed(2) + ')';
      ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (raf || (reduce && reduce.matches)) return;
    last = 0;
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    if (!raf) return;
    cancelAnimationFrame(raf);
    raf = 0;
    ctx.clearRect(0, 0, width, height);
  }

  resize();
  start();
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop();
    else start();
  });
})();
