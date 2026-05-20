/* ═══════════════════════════════════════
   SCRIPT.JS — CyberDepth Interactive Logic
   ═══════════════════════════════════════ */

'use strict';

// ── 1. NAVBAR SCROLL EFFECT ──────────────────────────
(function initNavbar() {
  const nav = document.getElementById('main-nav');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });
})();

// ── 2. REVEAL ON SCROLL (IntersectionObserver) ───────
(function initReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // Stagger delay for grid children
          const delay = entry.target.dataset.delay || 0;
          setTimeout(() => {
            entry.target.classList.add('visible');
          }, delay);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  elements.forEach((el, i) => {
    // Add stagger for siblings in same parent
    const siblings = el.parentElement?.querySelectorAll('.reveal');
    if (siblings) {
      const idx = Array.from(siblings).indexOf(el);
      el.dataset.delay = idx * 100;
    }
    observer.observe(el);
  });
})();

// ── 3. COUNTER ANIMATION ─────────────────────────────
(function initCounters() {
  const counters = document.querySelectorAll('.stat-number[data-target]');
  if (!counters.length) return;

  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const duration = 2000;
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const value = Math.floor(easeOut(progress) * target);
      el.textContent = value.toLocaleString('id-ID');
      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = target.toLocaleString('id-ID');
    }

    requestAnimationFrame(update);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((c) => observer.observe(c));
})();

// ── 4. CASE DETAIL TOGGLE ────────────────────────────
(function initToggle() {
  const toggles = document.querySelectorAll('.case-details-toggle');

  toggles.forEach((toggle) => {
    const detailId = toggle.getAttribute('aria-controls');
    const detail = document.getElementById(detailId);
    if (!detail) return;

    function handleToggle() {
      const isExpanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!isExpanded));
      detail.setAttribute('aria-hidden', String(isExpanded));

      if (!isExpanded) {
        detail.classList.add('open');
        toggle.querySelector('.toggle-text').textContent = 'Tutup Detail';
      } else {
        detail.classList.remove('open');
        toggle.querySelector('.toggle-text').textContent = 'Baca Detail Lengkap';
      }
    }

    toggle.addEventListener('click', handleToggle);
    toggle.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleToggle();
      }
    });
  });
})();

// ── 5. HERO PARTICLES CANVAS ─────────────────────────
(function initParticles() {
  const container = document.getElementById('heroCanvas');
  if (!container) return;

  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
  container.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  let width, height, particles = [], animId;

  const COLORS = ['#00d9ff', '#4361ee', '#7b2fff', '#ff3864'];
  const NUM = 60;

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = (Math.random() - 0.5) * 0.4;
      this.r = Math.random() * 2 + 0.5;
      this.alpha = Math.random() * 0.5 + 0.1;
      this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
      this.life = 0;
      this.maxLife = Math.random() * 200 + 100;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.life++;
      if (this.life > this.maxLife || this.x < 0 || this.x > width || this.y < 0 || this.y > height) {
        this.reset();
      }
    }
    draw() {
      const progress = this.life / this.maxLife;
      const fade = progress < 0.1 ? progress * 10 : progress > 0.9 ? (1 - progress) * 10 : 1;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.globalAlpha = this.alpha * fade;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  function drawConnections() {
    const MAX_DIST = 120;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MAX_DIST) {
          const alpha = (1 - dist / MAX_DIST) * 0.08;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0,217,255,${alpha})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  function resize() {
    width = canvas.offsetWidth;
    height = canvas.offsetHeight;
    canvas.width = width;
    canvas.height = height;
    particles = Array.from({ length: NUM }, () => new Particle());
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);
    particles.forEach((p) => { p.update(); p.draw(); });
    drawConnections();
    animId = requestAnimationFrame(animate);
  }

  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();
  animate();
})();

// ── 6. ACTIVE NAV LINK (scroll spy) ──────────────────
(function initScrollSpy() {
  const sections = document.querySelectorAll('section[id], header[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((link) => {
            link.classList.toggle(
              'active-nav',
              link.getAttribute('href') === `#${entry.target.id}`
            );
          });
        }
      });
    },
    { threshold: 0.4 }
  );

  sections.forEach((s) => observer.observe(s));

  // Add active style
  const style = document.createElement('style');
  style.textContent = `.nav-link.active-nav { color: var(--accent-cyan) !important; }
    .nav-link.active-nav::after { transform: scaleX(1) !important; }`;
  document.head.appendChild(style);
})();

// ── 7. IMPACT CARD METER TRIGGER ─────────────────────
(function initMeters() {
  const cards = document.querySelectorAll('.impact-card');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );
  cards.forEach((c) => observer.observe(c));
})();

// ── 8. SMOOTH SCROLL FOR NAV ─────────────────────────
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const id = anchor.getAttribute('href');
    const target = document.querySelector(id);
    if (target) {
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

// ── 9. HERO PARALLAX (subtle) ────────────────────────
(function initParallax() {
  const hero = document.querySelector('.hero-grid-overlay');
  if (!hero) return;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    hero.style.transform = `translateY(${y * 0.2}px)`;
  }, { passive: true });
})();

// ── 10. CURSOR GLOW (desktop only) ───────────────────
(function initCursorGlow() {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const glow = document.createElement('div');
  glow.style.cssText = `
    position: fixed; width: 300px; height: 300px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(0,217,255,0.04) 0%, transparent 70%);
    pointer-events: none; z-index: 9998;
    transform: translate(-50%,-50%);
    transition: transform 0.1s ease, opacity 0.3s ease;
    opacity: 0;
  `;
  document.body.appendChild(glow);

  let mx = 0, my = 0, gx = 0, gy = 0;
  document.addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    glow.style.opacity = '1';
  });
  document.addEventListener('mouseleave', () => { glow.style.opacity = '0'; });

  function animGlow() {
    gx += (mx - gx) * 0.08;
    gy += (my - gy) * 0.08;
    glow.style.left = gx + 'px';
    glow.style.top = gy + 'px';
    requestAnimationFrame(animGlow);
  }
  animGlow();
})();

console.log('%c⬡ CyberDepth', 'color:#00d9ff;font-size:18px;font-weight:bold;');
console.log('%cAnalisis Ancaman Siber Global 2021–2026', 'color:#8a95a8;font-size:12px;');
