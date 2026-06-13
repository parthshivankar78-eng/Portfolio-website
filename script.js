/* ============================================================
   PARTH SHIVANKAR — PORTFOLIO SCRIPT
   ============================================================ */
(() => {
  'use strict';

  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const clamp = (v, mn, mx) => Math.min(Math.max(v, mn), mx);
  const lerp  = (a, b, t) => a + (b - a) * t;
  const isTouch = matchMedia('(hover: none)').matches || 'ontouchstart' in window;

  /* ============== 1. CANVAS PARTICLES ============== */
  const initCanvas = () => {
    const canvas = $('#bg-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0;
    const mouse = { x: -9999, y: -9999, active: false };
    let particles = [];

    const setSize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const initParticles = () => {
      const target = clamp(Math.floor((w * h) / 9000), 60, 180);
      particles = [];
      for (let i = 0; i < target; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          r: Math.random() * 1.6 + 0.4,
          a: Math.random() * 0.5 + 0.25
        });
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const ld = w < 700 ? 90 : 130;
      const ld2 = ld * ld;

      for (const p of particles) {
        if (mouse.active) {
          const dx = mouse.x - p.x, dy = mouse.y - p.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 22000) {
            const f = (1 - d2 / 22000) * 0.025;
            const dist = Math.sqrt(d2 + 0.001);
            p.vx += dx * f / dist * 0.6;
            p.vy += dy * f / dist * 0.6;
          }
        }
        p.vx *= 0.985; p.vy *= 0.985;
        p.vx += (Math.random() - 0.5) * 0.005;
        p.vy += (Math.random() - 0.5) * 0.005;
        const sp = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        if (sp > 0.9) { p.vx = (p.vx / sp) * 0.9; p.vy = (p.vy / sp) * 0.9; }
        p.x += p.vx; p.y += p.vy;
        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20;
        if (p.y > h + 20) p.y = -20;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(96, 200, 255, ${p.a})`;
        ctx.shadowColor = 'rgba(56, 189, 248, 0.8)';
        ctx.shadowBlur = 6;
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < ld2) {
            ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - d2 / ld2) * 0.35})`;
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        if (mouse.active) {
          const dx = a.x - mouse.x, dy = a.y - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 25600) {
            ctx.strokeStyle = `rgba(0, 212, 255, ${(1 - d2 / 25600) * 0.5})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    };

    setSize(); initParticles(); draw();

    let t;
    window.addEventListener('resize', () => {
      clearTimeout(t);
      t = setTimeout(() => { setSize(); initParticles(); }, 150);
    }, { passive: true });
    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true;
    }, { passive: true });
    window.addEventListener('mouseleave', () => { mouse.active = false; }, { passive: true });
  };

  /* ============== 2. CURSOR + MAGNETIC ============== */
  const initCursor = () => {
    if (isTouch) return;
    const dot = $('.cursor'), ring = $('.cursor-ring');
    if (!dot || !ring) return;

    const pos = { x: innerWidth / 2, y: innerHeight / 2 };
    const d = { x: pos.x, y: pos.y };
    const r = { x: pos.x, y: pos.y };

    window.addEventListener('mousemove', (e) => { pos.x = e.clientX; pos.y = e.clientY; }, { passive: true });

    const render = () => {
      d.x = lerp(d.x, pos.x, 0.55); d.y = lerp(d.y, pos.y, 0.55);
      r.x = lerp(r.x, pos.x, 0.18); r.y = lerp(r.y, pos.y, 0.18);
      dot.style.transform  = `translate(${d.x}px, ${d.y}px) translate(-50%, -50%)`;
      ring.style.transform = `translate(${r.x}px, ${r.y}px) translate(-50%, -50%)`;
      requestAnimationFrame(render);
    };
    render();

    const sel = 'a, button, .skill-card, .stat-card, .contact-card, .btn-primary, .btn-secondary, .hamburger';
    document.addEventListener('mouseover', (e) => { if (e.target.closest(sel)) ring.classList.add('hover'); });
    document.addEventListener('mouseout',  (e) => { if (e.target.closest(sel)) ring.classList.remove('hover'); });

    $$('.btn-primary, .btn-secondary, .contact-card, nav .logo').forEach((el) => {
      const s = el.classList.contains('contact-card') ? 14 : 18;
      el.addEventListener('mousemove', (e) => {
        const b = el.getBoundingClientRect();
        const dx = (e.clientX - b.left - b.width / 2) / b.width;
        const dy = (e.clientY - b.top  - b.height / 2) / b.height;
        el.style.transform = `translate(${dx * s}px, ${dy * s}px)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  };

  /* ============== 3. NAVBAR ============== */
  const initNavbar = () => {
    const nav = $('nav');
    if (!nav) return;
    const links = $$('.nav-links a');
    const navUL = $('.nav-links');

    const burger = document.createElement('button');
    burger.className = 'hamburger';
    burger.setAttribute('aria-label', 'Toggle navigation');
    burger.innerHTML = '<span></span><span></span><span></span>';
    nav.appendChild(burger);

    burger.addEventListener('click', () => {
      burger.classList.toggle('open');
      navUL.classList.toggle('open');
    });
    links.forEach((a) => a.addEventListener('click', () => {
      burger.classList.remove('open'); navUL.classList.remove('open');
    }));

    let ticking = false;
    const onScroll = () => {
      const y = window.scrollY;
      nav.classList.toggle('scrolled', y > 30);
      const h = document.documentElement.scrollHeight - innerHeight;
      document.body.style.setProperty('--scroll-progress', (h > 0 ? (y / h) * 100 : 0) + '%');

      const ids = ['about', 'skills', 'education', 'contact'];
      let current = '';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && y >= el.offsetTop - 140) current = id;
      }
      links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${current}`));
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
    }, { passive: true });
    onScroll();

    $$('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const href = a.getAttribute('href');
        if (!href || href.length < 2) return;
        const tgt = document.querySelector(href);
        if (!tgt) return;
        e.preventDefault();
        scrollTo({ top: tgt.getBoundingClientRect().top + scrollY - 70, behavior: 'smooth' });
      });
    });
  };

  /* ============== 4. SCROLL REVEAL ============== */
  const initReveal = () => {
    [['.stats-grid', '.stat-card'], ['.skills-grid', '.skill-card'], ['.contact-grid', '.contact-card']]
      .forEach(([p, c]) => {
        $$(p + ' ' + c).forEach((el, i) => {
          el.classList.add('reveal-up');
          el.style.transitionDelay = (i * 80) + 'ms';
        });
      });
    $$('.education-card').forEach((el) => el.classList.add('reveal-scale'));

    const targets = $$('.reveal, .reveal-up, .reveal-scale');
    if (!('IntersectionObserver' in window)) {
      targets.forEach((t) => t.classList.add('visible'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    targets.forEach((t) => io.observe(t));
  };

  /* ============== 5. COUNT-UP ============== */
  const initCounters = () => {
    $$('.stat-card h3').forEach((el) => {
      const m = el.textContent.trim().match(/^(\d+)(\+?)$/);
      if (!m) return;
      const target = +m[1], suffix = m[2] || '';
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          io.unobserve(el);
          const start = performance.now(), dur = 1400;
          const step = (now) => {
            const t = Math.min((now - start) / dur, 1);
            const eased = 1 - Math.pow(1 - t, 3);
            el.textContent = Math.floor(eased * target) + suffix;
            if (t < 1) requestAnimationFrame(step);
            else el.textContent = target + suffix;
          };
          requestAnimationFrame(step);
        });
      }, { threshold: 0.5 });
      io.observe(el);
    });
  };

  /* ============== 6. RIPPLE ============== */
  const initRipples = () => {
    $$('.btn-primary, .btn-secondary').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const r = btn.getBoundingClientRect();
        const ripple = document.createElement('span');
        ripple.className = 'ripple';
        const size = Math.max(r.width, r.height);
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = (e.clientX - r.left - size / 2) + 'px';
        ripple.style.top  = (e.clientY - r.top  - size / 2) + 'px';
        btn.appendChild(ripple);
        setTimeout(() => ripple.remove(), 700);
      });
    });
  };

  /* ============== 7. CARD TILT ============== */
  const initTilt = () => {
    if (isTouch) return;
    $$('.skill-card').forEach((card) => {
      let raf;
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        const rx = ((y - r.height / 2) / (r.height / 2)) * -6;
        const ry = ((x - r.width  / 2) / (r.width  / 2)) *  6;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-8px)`;
        });
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  };

  /* ============== 8. HERO PARALLAX ============== */
  const initParallax = () => {
    const title = $('.hero-title'), sub = $('.hero-subtitle'), badge = $('.hero-badge');
    window.addEventListener('scroll', () => {
      const y = scrollY;
      if (y > innerHeight) return;
      const p = y * 0.18;
      if (title) title.style.transform = `translateY(${p * 0.6}px)`;
      if (sub)   sub.style.transform   = `translateY(${p * 0.85}px)`;
      if (badge) badge.style.transform = `translateY(${p * 0.4}px)`;
    }, { passive: true });
  };

  /* ============== BOOT ============== */
  const boot = () => {
    document.body.classList.add('js-ready');   // ← unlocks reveal/cursor styles
    initCanvas();
    initCursor();
    initNavbar();
    initReveal();
    initCounters();
    initRipples();
    initTilt();
    initParallax();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();