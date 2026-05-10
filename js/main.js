'use strict';

(function () {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  var dot = document.getElementById('cursor');
  if (!dot) return;
  document.addEventListener('mousemove', function (e) {
    dot.style.left = e.clientX + 'px';
    dot.style.top = e.clientY + 'px';
  });
  document.addEventListener('mousedown', function () { dot.classList.add('click'); });
  document.addEventListener('mouseup', function () { dot.classList.remove('click'); });
  document.querySelectorAll('a, button, .feat-card, .proj-card, .cap, .badge').forEach(function (el) {
    el.addEventListener('mouseenter', function () { dot.classList.add('hover'); });
    el.addEventListener('mouseleave', function () { dot.classList.remove('hover'); });
  });
})();

(function () {
  var nav = document.querySelector('.nav');
  if (!nav) return;
  function tick() { nav.classList.toggle('scrolled', window.scrollY > 24); }
  window.addEventListener('scroll', tick, { passive: true });
  tick();
  var burger = document.querySelector('.nav__hamburger');
  var mobile = document.querySelector('.nav__mobile');
  if (!burger || !mobile) return;
  var open = false;
  function toggleMenu() {
    open = !open;
    mobile.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
    var spans = burger.querySelectorAll('span');
    if (open) {
      spans[0].style.transform = 'translateY(6.5px) rotate(45deg)';
      spans[1].style.opacity = '0';
      spans[2].style.transform = 'translateY(-6.5px) rotate(-45deg)';
    } else {
      spans[0].style.transform = '';
      spans[1].style.opacity = '';
      spans[2].style.transform = '';
    }
  }
  burger.addEventListener('click', toggleMenu);
  mobile.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () { if (open) toggleMenu(); });
  });
})();

(function () {
  var elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  elements.forEach(function (el) { observer.observe(el); });
})();

(function () {
  var counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function animateCounter(el) {
    var target = parseFloat(el.dataset.count);
    var suffix = el.dataset.suffix || '';
    var duration = 1800;
    var start = performance.now();
    function step(now) {
      var elapsed = now - start;
      var progress = Math.min(elapsed / duration, 1);
      el.textContent = Math.round(easeOut(progress) * target) + suffix;
      if (progress < 1) { requestAnimationFrame(step); } else { el.textContent = target + suffix; }
    }
    requestAnimationFrame(step);
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) { animateCounter(entry.target); io.unobserve(entry.target); }
    });
  }, { threshold: 0.5 });
  counters.forEach(function (el) { io.observe(el); });
})();

(function () {
  var canvas = document.getElementById('clark-fox-canvas');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var DPR = window.devicePixelRatio || 1;
  var SIZE = window.innerWidth < 600 ? 260 : 320;
  canvas.width = SIZE * DPR;
  canvas.height = SIZE * DPR;
  canvas.style.width = SIZE + 'px';
  canvas.style.height = SIZE + 'px';
  ctx.scale(DPR, DPR);
  var cx = SIZE / 2;
  var cy = SIZE / 2;
  var targetX = cx, targetY = cy - 20;
  var smoothX = cx, smoothY = cy - 20;
  document.addEventListener('mousemove', function (e) {
    var rect = canvas.getBoundingClientRect();
    targetX = (e.clientX - rect.left) * (SIZE / rect.width);
    targetY = (e.clientY - rect.top) * (SIZE / rect.height);
  });
  var layers = [
    [{ x: cx, y: cy - 108 }],
    [{ x: cx - 54, y: cy - 46 }, { x: cx + 54, y: cy - 46 }],
    [{ x: cx - 86, y: cy + 18 }, { x: cx, y: cy + 12 }, { x: cx + 86, y: cy + 18 }],
    [{ x: cx - 58, y: cy + 80 }, { x: cx + 58, y: cy + 80 }],
    [{ x: cx, y: cy + 130 }]
  ];
  var allNodes = [];
  layers.forEach(function (layer) { layer.forEach(function (n) { allNodes.push(n); }); });
  var connections = [];
  for (var l = 0; l < layers.length - 1; l++) {
    layers[l].forEach(function (a) {
      layers[l + 1].forEach(function (b) { connections.push({ a: a, b: b }); });
    });
  }
  var nodeGlow = allNodes.map(function () { return 0; });
  var pulses = [];
  var t = 0;
  var pulseTimer = 0;
  function spawnPulse() {
    var c = connections[Math.floor(Math.random() * connections.length)];
    pulses.push({ c: c, p: 0, speed: 0.013 + Math.random() * 0.009 });
  }
  function draw() {
    ctx.clearRect(0, 0, SIZE, SIZE);
    t += 0.016;
    pulseTimer += 1;
    if (pulseTimer % 14 === 0) spawnPulse();
    smoothX += (targetX - smoothX) * 0.07;
    smoothY += (targetY - smoothY) * 0.07;
    var mdx = (smoothX - cx) / cx;
    var mdy = (smoothY - cy) / cy;
    [
      { r: 148 + Math.sin(t * 0.55) * 4, color: 'rgba(14,165,233,0.07)' },
      { r: 112 + Math.sin(t * 0.75 + 1) * 3, color: 'rgba(16,185,129,0.05)' }
    ].forEach(function (ring) {
      ctx.beginPath();
      ctx.arc(cx, cy, ring.r, 0, Math.PI * 2);
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = 1;
      ctx.stroke();
    });
    connections.forEach(function (conn) {
      var ax = conn.a.x + mdx * 4, ay = conn.a.y + mdy * 4;
      var bx = conn.b.x + mdx * 4, by = conn.b.y + mdy * 4;
      var grad = ctx.createLinearGradient(ax, ay, bx, by);
      grad.addColorStop(0, 'rgba(14,165,233,0.10)');
      grad.addColorStop(1, 'rgba(16,185,129,0.10)');
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by);
      ctx.strokeStyle = grad; ctx.lineWidth = 1; ctx.stroke();
    });
    for (var i = pulses.length - 1; i >= 0; i--) {
      var pu = pulses[i];
      pu.p += pu.speed;
      if (pu.p > 1) { pulses.splice(i, 1); continue; }
      var pax = pu.c.a.x + mdx * 4, pay = pu.c.a.y + mdy * 4;
      var pbx = pu.c.b.x + mdx * 4, pby = pu.c.b.y + mdy * 4;
      var ppx = pax + (pbx - pax) * pu.p, ppy = pay + (pby - pay) * pu.p;
      var alpha = Math.sin(pu.p * Math.PI);
      var pg = ctx.createRadialGradient(ppx, ppy, 0, ppx, ppy, 5);
      pg.addColorStop(0, 'rgba(14,165,233,' + (0.85 * alpha) + ')');
      pg.addColorStop(1, 'rgba(14,165,233,0)');
      ctx.beginPath(); ctx.arc(ppx, ppy, 3 * alpha + 1, 0, Math.PI * 2);
      ctx.fillStyle = pg; ctx.fill();
      if (pu.p > 0.88) {
        var di = allNodes.indexOf(pu.c.b);
        if (di >= 0) nodeGlow[di] = 1;
      }
    }
    allNodes.forEach(function (node, i) {
      var nx = node.x + mdx * 4, ny = node.y + mdy * 4;
      nodeGlow[i] *= 0.93;
      var ddx = smoothX - nx, ddy = smoothY - ny;
      var dist = Math.sqrt(ddx * ddx + ddy * ddy);
      var gl = Math.max(nodeGlow[i], Math.max(0, 1 - dist / 80) * 0.7);
      var r = 5 + gl * 4 + Math.sin(t + i * 0.8) * 1.2;
      if (gl > 0.05) {
        var halo = ctx.createRadialGradient(nx, ny, r, nx, ny, r + 16);
        halo.addColorStop(0, 'rgba(14,165,233,' + (0.3 * gl) + ')');
        halo.addColorStop(1, 'rgba(14,165,233,0)');
        ctx.beginPath(); ctx.arc(nx, ny, r + 16, 0, Math.PI * 2);
        ctx.fillStyle = halo; ctx.fill();
      }
      var ng = ctx.createRadialGradient(nx - r * 0.3, ny - r * 0.3, 0, nx, ny, r);
      ng.addColorStop(0, 'rgba(200,252,255,0.95)');
      ng.addColorStop(0.5, 'rgba(14,165,233,' + (0.6 + gl * 0.4) + ')');
      ng.addColorStop(1, 'rgba(13,148,136,' + (0.4 + gl * 0.4) + ')');
      ctx.beginPath(); ctx.arc(nx, ny, r, 0, Math.PI * 2);
      ctx.fillStyle = ng; ctx.fill();
      ctx.strokeStyle = 'rgba(14,165,233,' + (0.28 + gl * 0.4) + ')';
      ctx.lineWidth = 1; ctx.stroke();
    });
    var eR = 22, eCx = cx + mdx * 4, eCy = cy + mdy * 4;
    var eog = ctx.createRadialGradient(eCx, eCy, eR - 2, eCx, eCy, eR + 10);
    eog.addColorStop(0, 'rgba(14,165,233,0.15)');
    eog.addColorStop(1, 'rgba(14,165,233,0)');
    ctx.beginPath(); ctx.arc(eCx, eCy, eR + 10, 0, Math.PI * 2);
    ctx.fillStyle = eog; ctx.fill();
    var ebg = ctx.createRadialGradient(eCx - 6, eCy - 6, 2, eCx, eCy, eR);
    ebg.addColorStop(0, 'rgba(220,250,255,0.96)');
    ebg.addColorStop(0.5, 'rgba(14,165,233,0.68)');
    ebg.addColorStop(1, 'rgba(13,148,136,0.48)');
    ctx.beginPath(); ctx.arc(eCx, eCy, eR, 0, Math.PI * 2);
    ctx.fillStyle = ebg; ctx.fill();
    ctx.strokeStyle = 'rgba(14,165,233,0.38)'; ctx.lineWidth = 1; ctx.stroke();
    var edx = smoothX - eCx, edy = smoothY - eCy;
    var edm = Math.sqrt(edx * edx + edy * edy);
    var lx = edm > 0 ? (edx / edm) * Math.min(edm * 0.15, 7) : 0;
    var ly = edm > 0 ? (edy / edm) * Math.min(edm * 0.15, 7) : 0;
    ctx.beginPath(); ctx.arc(eCx + lx, eCy + ly, 8, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(6,50,80,0.82)'; ctx.fill();
    ctx.beginPath(); ctx.arc(eCx + lx - 2.5, eCy + ly - 2.5, 3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.78)'; ctx.fill();
    ctx.save();
    ctx.font = 'italic 400 18px "Playfair Display", Georgia, serif';
    ctx.fillStyle = 'rgba(13,148,136,0.48)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    var bn = layers[4][0];
    ctx.fillText('Σ', bn.x + mdx * 4, bn.y + mdy * 4);
    ctx.restore();
    requestAnimationFrame(draw);
  }
  draw();
})();

(function () {
  var chakra = document.getElementById('ashokaChakra');
  var wrap = document.getElementById('chakraWrap');
  if (!chakra || !wrap) return;
  var angle = 0;
  var currentSpeed = 22;
  var targetSpeed = 22;
  wrap.addEventListener('mouseenter', function () { targetSpeed = 4; });
  wrap.addEventListener('mouseleave', function () { targetSpeed = 22; });
  function tick() {
    currentSpeed += (targetSpeed - currentSpeed) * 0.04;
    angle += 360 / (currentSpeed * 60);
    chakra.style.transform = 'rotate(' + angle + 'deg)';
    requestAnimationFrame(tick);
  }
  tick();
})();

(function () {
  document.querySelectorAll('.feat-card').forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      var r = card.getBoundingClientRect();
      var x = ((e.clientX - r.left) / r.width * 100).toFixed(1);
      var y = ((e.clientY - r.top) / r.height * 100).toFixed(1);
      card.style.background = 'radial-gradient(circle at ' + x + '% ' + y + '%, rgba(59,130,246,0.04) 0%, #ffffff 55%)';
    });
    card.addEventListener('mouseleave', function () { card.style.background = ''; });
  });
})();

(function () {
  var path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__link').forEach(function (a) {
    var href = a.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) {
      a.classList.add('active');
    } else {
      a.classList.remove('active');
    }
  });
})();

(function () {
  var fills = document.querySelectorAll('.benchmark-fill');
  if (!fills.length) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('animated'); io.unobserve(e.target); }
    });
  }, { threshold: 0.5 });
  fills.forEach(function (f) { io.observe(f); });
})();

(function () {
  var board = document.querySelector('.chess-board');
  if (!board) return;
  for (var r = 0; r < 8; r++) {
    for (var c = 0; c < 8; c++) {
      var cell = document.createElement('div');
      cell.className = 'chess-cell chess-cell--' + ((r + c) % 2 === 0 ? 'light' : 'dark');
      board.appendChild(cell);
    }
  }
  var cells = board.querySelectorAll('.chess-cell');
  var highlighted = new Set();
  function flash() {
    highlighted.forEach(function (c) { c.classList.remove('highlight-teal'); });
    highlighted.clear();
    var count = 3 + Math.floor(Math.random() * 5);
    for (var i = 0; i < count; i++) {
      var idx = Math.floor(Math.random() * cells.length);
      cells[idx].classList.add('highlight-teal');
      highlighted.add(cells[idx]);
    }
  }
  flash();
  setInterval(flash, 1900);
})();

(function () {
  var form = document.getElementById('contactForm');
  if (!form) return;
  var btn = form.querySelector('.contact-submit');
  var btnHTML = btn.innerHTML;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.querySelector('#name').value.trim();
    var email = form.querySelector('#email').value.trim();
    var interest = form.querySelector('#interest').value;
    var org = form.querySelector('#org').value.trim();
    var message = form.querySelector('#message').value.trim();
    if (!name || !email || !interest || !message) {
      showMsg('Please fill in all required fields.', false);
      return;
    }
    btn.disabled = true;
    btn.innerHTML = 'Sending…';
    fetch('https://formsubmit.co/ajax/support@aiconsortium.cloud', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ name: name, email: email, interest: interest, org: org, message: message })
    })
    .then(function (r) { return r.json(); })
    .then(function (data) {
      if (data.success) {
        showMsg('Message sent. We will be in touch soon.', true);
        form.reset();
      } else {
        showMsg('Something went wrong. Please try again.', false);
      }
    })
    .catch(function () { showMsg('Something went wrong. Please try again.', false); })
    .finally(function () { btn.disabled = false; btn.innerHTML = btnHTML; });
  });
  function showMsg(text, success) {
    var existing = form.querySelector('.form-msg');
    if (existing) existing.remove();
    var msg = document.createElement('div');
    msg.className = 'form-msg';
    msg.style.cssText = 'padding:14px 18px;border-radius:10px;font-size:0.88rem;font-weight:500;margin-top:4px;' + (success
      ? 'background:rgba(16,185,129,0.1);color:#065f46;border:1px solid rgba(16,185,129,0.2)'
      : 'background:rgba(239,68,68,0.08);color:#991b1b;border:1px solid rgba(239,68,68,0.15)');
    msg.textContent = text;
    form.appendChild(msg);
    setTimeout(function () { if (msg.parentNode) msg.remove(); }, 6000);
  }
})();
