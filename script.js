/* ============================================================
   NEXUS AI — script.js
   ============================================================ */

/* ── 1. LOADER ─────────────────────────────────────────────── */
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loader').classList.add('hidden');
  }, 2200);
});

/* ── 2. CUSTOM CURSOR ──────────────────────────────────────── */
const cursor     = document.getElementById('cursor');
const cursorRing = document.getElementById('cursor-ring');
let mouseX = 0, mouseY = 0;
let ringX  = 0, ringY  = 0;

document.addEventListener('mousemove', e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursor.style.left = mouseX + 'px';
  cursor.style.top  = mouseY + 'px';
});

function animateRing() {
  ringX += (mouseX - ringX) * 0.12;
  ringY += (mouseY - ringY) * 0.12;
  cursorRing.style.left = ringX + 'px';
  cursorRing.style.top  = ringY + 'px';
  requestAnimationFrame(animateRing);
}
animateRing();

// Cursor scale on interactive elements
document.querySelectorAll('a, button, .feature-card, .testi-card').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.style.width    = '20px';
    cursor.style.height   = '20px';
    cursorRing.style.width  = '60px';
    cursorRing.style.height = '60px';
    cursor.style.background = 'var(--neon-purple)';
  });
  el.addEventListener('mouseleave', () => {
    cursor.style.width    = '12px';
    cursor.style.height   = '12px';
    cursorRing.style.width  = '40px';
    cursorRing.style.height = '40px';
    cursor.style.background = 'var(--neon-blue)';
  });
});

/* ── 3. NAVBAR — SCROLL SHRINK ─────────────────────────────── */
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
});

/* ── 4. MOBILE HAMBURGER MENU ──────────────────────────────── */
function toggleMenu() {
  document.getElementById('navLinks').classList.toggle('open');
}

// Close menu when a link is clicked
document.getElementById('navLinks').addEventListener('click', e => {
  if (e.target.tagName === 'A') {
    document.getElementById('navLinks').classList.remove('open');
  }
});

/* ── 5. CANVAS PARTICLES ───────────────────────────────────── */
const canvas = document.getElementById('particles-canvas');
const ctx    = canvas.getContext('2d');

function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const PARTICLE_COUNT = 80;
const particles = [];

class Particle {
  constructor() { this.reset(); }

  reset() {
    this.x       = Math.random() * canvas.width;
    this.y       = Math.random() * canvas.height;
    this.size    = Math.random() * 1.5 + 0.3;
    this.speedX  = (Math.random() - 0.5) * 0.4;
    this.speedY  = (Math.random() - 0.5) * 0.4;
    this.opacity = Math.random() * 0.5 + 0.1;
    this.hue     = Math.random() > 0.5 ? '200, 255, 255' : '160, 130, 255';
  }

  update() {
    this.x += this.speedX;
    this.y += this.speedY;
    if (
      this.x < 0 || this.x > canvas.width ||
      this.y < 0 || this.y > canvas.height
    ) this.reset();
  }

  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${this.hue}, ${this.opacity})`;
    ctx.fill();
  }
}

for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());

// Track mouse for connection lines
const mouse = { x: null, y: null };
document.addEventListener('mousemove', e => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

function drawConnections() {
  particles.forEach((p, i) => {

    // Particle–particle connections
    particles.slice(i + 1).forEach(q => {
      const dx   = p.x - q.x;
      const dy   = p.y - q.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 120) {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(0, 200, 255, ${(1 - dist / 120) * 0.12})`;
        ctx.lineWidth   = 0.5;
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
      }
    });

    // Particle–mouse connections
    if (mouse.x !== null) {
      const dx   = p.x - mouse.x;
      const dy   = p.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 150) {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(139, 92, 246, ${(1 - dist / 150) * 0.25})`;
        ctx.lineWidth   = 0.8;
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
      }
    }
  });
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => { p.update(); p.draw(); });
  drawConnections();
  requestAnimationFrame(animateParticles);
}
animateParticles();

/* ── 6. SCROLL-TRIGGERED FADE-IN ───────────────────────────── */
const fadeObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) e.target.classList.add('visible');
  });
}, { threshold: 0.12 });

document.querySelectorAll('.fade-in').forEach(el => fadeObserver.observe(el));

/* ── 7. ANIMATED STAT COUNTERS ─────────────────────────────── */
const statObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;

    const el = entry.target.querySelector('.stat-number');
    if (!el || el.dataset.animated) return;
    el.dataset.animated = 'true';

    const target   = parseFloat(el.dataset.target);
    const decimals = target % 1 !== 0 ? 1 : 0;
    const duration = 2000;
    const start    = performance.now();

    function update(now) {
      const elapsed = Math.min((now - start) / duration, 1);
      const eased   = 1 - Math.pow(1 - elapsed, 3);           // ease-out cubic
      el.textContent = (target * eased).toFixed(decimals);
      if (elapsed < 1) requestAnimationFrame(update);
      else             el.textContent = target.toFixed(decimals);
    }

    requestAnimationFrame(update);
    statObserver.unobserve(entry.target);
  });
}, { threshold: 0.5 });

document.querySelectorAll('.stat-item').forEach(el => statObserver.observe(el));

/* ── 8. PARALLAX SCROLLING ─────────────────────────────────── */
window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;

  // Orbs drift at different rates
  document.querySelectorAll('.hero-orb').forEach((orb, i) => {
    const speed = (i + 1) * 0.15;
    orb.style.transform = `translateY(${scrollY * speed}px)`;
  });

  // Hero title subtle upward shift
  const heroTitle = document.querySelector('.hero-title');
  if (heroTitle) {
    heroTitle.style.transform = `translateY(${scrollY * 0.2}px)`;
  }
});

/* ── 9. CONTACT FORM SUBMIT ────────────────────────────────── */
document.getElementById('contactForm').addEventListener('submit', e => {
  e.preventDefault();

  const btn = document.getElementById('submitBtn');
  const msg = document.getElementById('successMsg');

  btn.textContent = '✓ Submitted!';
  btn.classList.add('submitted');
  btn.disabled = true;
  msg.style.display = 'block';

  setTimeout(() => {
    msg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, 100);
});

/* ── 10. BUTTON RIPPLE EFFECT ──────────────────────────────── */
document.querySelectorAll('.btn-primary, .form-submit').forEach(btn => {
  btn.addEventListener('click', function (e) {
    const ripple = document.createElement('span');
    const rect   = this.getBoundingClientRect();

    ripple.style.cssText = `
      position: absolute;
      border-radius: 50%;
      width: 10px; height: 10px;
      background: rgba(255, 255, 255, 0.4);
      transform: scale(0);
      animation: ripple 0.6s ease;
      left: ${e.clientX - rect.left - 5}px;
      top:  ${e.clientY - rect.top  - 5}px;
      pointer-events: none;
    `;

    this.style.position = 'relative';
    this.appendChild(ripple);
    setTimeout(() => ripple.remove(), 700);
  });
});
