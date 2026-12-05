(function () {
  try {
    var doc = document;
    var root = doc.documentElement;
    var box = doc.getElementById('tj-intro');
    if (!box) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var DURATION = 6600;
    var LEAVE = 620;
    var timer = null;
    var raf = null;
    var grainTimer = null;
    var dustCanvas = doc.getElementById('tj-cine-dust');
    var grain = box.querySelector('.tj-cine-grain');
    var dust = [];
    var dpr = Math.min(window.devicePixelRatio || 1, 2);

    function stopEffects() {
      if (raf) { cancelAnimationFrame(raf); raf = null; }
      if (grainTimer) { clearInterval(grainTimer); grainTimer = null; }
    }

    function startDust() {
      if (!dustCanvas) return;
      var w = window.innerWidth;
      var h = window.innerHeight;
      dustCanvas.width = Math.round(w * dpr);
      dustCanvas.height = Math.round(h * dpr);
      var ctx = dustCanvas.getContext('2d');
      if (!ctx) return;
      ctx.scale(dpr, dpr);
      dust = [];
      for (var i = 0; i < 26; i += 1) {
        dust.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.6 + Math.random() * 1.1,
          vx: 0.05 + Math.random() * 0.12,
          vy: 0.02 + Math.random() * 0.07,
          a: 0.1 + Math.random() * 0.22,
        });
      }
      function frame() {
        ctx.clearRect(0, 0, w, h);
        for (var i = 0; i < dust.length; i += 1) {
          var p = dust[i];
          p.x += p.vx;
          p.y += p.vy;
          if (p.x > w + 8) p.x = -8;
          if (p.y > h + 8) p.y = -8;
          ctx.beginPath();
          ctx.fillStyle = 'rgba(92, 82, 60, ' + p.a.toFixed(3) + ')';
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        raf = requestAnimationFrame(frame);
      }
      frame();
    }

    function startGrain() {
      if (!grain) return;
      grainTimer = setInterval(function () {
        var x = (Math.random() * 4 - 2).toFixed(1);
        var y = (Math.random() * 4 - 2).toFixed(1);
        grain.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      }, 41);
    }

    function finish() {
      if (!root.hasAttribute('data-tj-intro')) return;
      if (timer) { clearTimeout(timer); timer = null; }
      box.classList.add('tj-intro-leaving');
      stopEffects();
      setTimeout(function () {
        root.removeAttribute('data-tj-intro');
        box.classList.remove('tj-intro-leaving');
      }, LEAVE);
    }

    function play() {
      root.setAttribute('data-tj-intro', '1');
      startDust();
      startGrain();
      if (timer) clearTimeout(timer);
      timer = setTimeout(finish, DURATION);
    }

    window.__TJ_INTRO_FINISH__ = finish;
    window.__TJ_INTRO_REPLAY__ = function () {
      if (reduce) return;
      box.classList.remove('tj-intro-leaving');
      stopEffects();
      play();
    };

    doc.addEventListener('click', function (e) {
      var t = e.target;
      if (t && t.closest && t.closest('#tj-intro')) finish();
    }, true);
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') finish();
    }, true);

    var path = location.pathname;
    var isHome = path.charAt(path.length - 1) === '/' && path.indexOf('/studio') < 0 && path.indexOf('/space-3d') < 0;
    if (!isHome || reduce) return;
    play();
  } catch (e) {}
})();
