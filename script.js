// Evita tela preta se JS atrasar
document.body.classList.add('js-ready');

// =========================
// Tema claro/escuro
// =========================
const themeBtn = document.getElementById('theme-toggle');
const STORAGE_KEY = 'theme';

function applyTheme(theme) {
  document.body.setAttribute('data-theme', theme);
  if (themeBtn) {
    themeBtn.setAttribute('aria-pressed', String(theme === 'light'));
    themeBtn.querySelector('.icon').textContent = theme === 'light' ? '☀️' : '🌙';
  }
}
function getPreferredTheme() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}
let currentTheme = getPreferredTheme();
applyTheme(currentTheme);
if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    applyTheme(currentTheme);
    localStorage.setItem(STORAGE_KEY, currentTheme);
  });
}

// =========================
// Menu hamburguer (mobile)
// =========================
const menuBtn = document.getElementById('menu-toggle');
const menuList = document.getElementById('menu-list');

if (menuBtn && menuList) {
  menuBtn.addEventListener('click', () => {
    const open = menuBtn.getAttribute('aria-expanded') === 'true';
    menuBtn.setAttribute('aria-expanded', String(!open));
    menuList.classList.toggle('open', !open);
  });
  // fecha ao clicar em um item
  menuList.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      menuBtn.setAttribute('aria-expanded', 'false');
      menuList.classList.remove('open');
    });
  });
}

// =========================
// Reveal on scroll (apenas visibilidade)
// =========================
const links = Array.from(document.querySelectorAll('.nav-link'));
const sections = Array.from(document.querySelectorAll('.section.fade-slide'));

const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
    else entry.target.classList.remove('visible');
  });
}, { root: null, rootMargin: '0px', threshold: 0.2 });

sections.forEach(sec => io.observe(sec));

// Garante visibilidade inicial (hero e o que estiver em tela)
window.addEventListener('DOMContentLoaded', () => {
  const hero = document.getElementById('inicio');
  if (hero) hero.classList.add('visible');

  document.querySelectorAll('.fade-slide').forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('visible');
  });
});

// =========================
// Active do menu por posição de scroll (apenas 1 ativo)
// =========================
const headerEl = document.querySelector('.site-header');
const navOffset = (headerEl?.offsetHeight || 80) + 8; // compensa cabeçalho

function updateActiveOnScroll() {
  const pos = window.scrollY + navOffset;
  let currentId = sections[0]?.id;

  // encontra a última seção cujo topo já passou do offset
  for (const sec of sections) {
    if (sec.offsetTop <= pos) currentId = sec.id;
  }

  const targetHref = '#' + currentId;
  links.forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === targetHref);
  });
}

let rafId = null;
window.addEventListener('scroll', () => {
  if (rafId) cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(updateActiveOnScroll);
}, { passive: true });
window.addEventListener('load', updateActiveOnScroll);
window.addEventListener('resize', updateActiveOnScroll);

// também garante o active ao clicar no menu
links.forEach(link => {
  link.addEventListener('click', () => {
    setTimeout(updateActiveOnScroll, 0);
  });
});

// =========================
// Scroll suave nos cliques do menu
// =========================
links.forEach(link => {
  link.addEventListener('click', (e) => {
    const id = link.getAttribute('href');
    if (!id || !id.startsWith('#')) return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    history.pushState(null, '', id);
  });
});

// =========================
// Ripple
// =========================
function createRipple(event) {
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const ripple = document.createElement('span');
  ripple.className = 'ripple-effect';
  ripple.style.width = ripple.style.height = size + 'px';
  ripple.style.left = (event.clientX - rect.left - size / 2) + 'px';
  ripple.style.top = (event.clientY - rect.top - size / 2) + 'px';
  el.appendChild(ripple);
  ripple.addEventListener('animationend', () => ripple.remove());
}
document.querySelectorAll('.ripple').forEach(el => {
  el.addEventListener('click', createRipple);
});

// =========================
// Efeito de digitação
// =========================
(function () {
  const el = document.getElementById('typing');
  if (!el) return;

  const text = el.getAttribute('aria-label') || 'Olá, eu sou o Lucas';
  const baseSpeed = 60;
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) { el.textContent = text; return; }

  let i = 0, started = false;
  function type() {
    if (i < text.length) {
      el.textContent += text.charAt(i++);
      setTimeout(type, baseSpeed + Math.random() * 60);
    }
  }
  function startTypingOnce() { if (!started) { started = true; type(); } }

  const heroSection = document.getElementById('inicio');
  if ('IntersectionObserver' in window && heroSection) {
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { startTypingOnce(); obs.disconnect(); }
    }, { threshold: 0.6 });
    obs.observe(heroSection);
  } else startTypingOnce();
})();

// =========================
// Ano atual no rodapé
// =========================
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// =========================
// 🔥 Fundo interativo — SOMENTE PARTÍCULAS
// =========================
(function () {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true });

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0, height = 0, dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  let raf = null;

  const mouse = { x: null, y: null, active: false };
  const particles = [];

  function resize() {
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const target = Math.min(140, Math.max(40, Math.floor(width * height * 0.00008)));
    while (particles.length < target) particles.push(makeParticle(true));
    if (particles.length > target) particles.length = target;
  }

  function makeParticle(randomPos=false) {
    const x = randomPos ? Math.random()*width : (Math.random()<0.5?0:width);
    const y = randomPos ? Math.random()*height : Math.random()*height;
    const speed = 0.3 + Math.random() * 0.7;
    const angle = Math.random()*Math.PI*2;
    return { x, y, vx: Math.cos(angle)*speed, vy: Math.sin(angle)*speed, r: Math.random()*1.6 + 0.6 };
  }

  function updateParticle(p) {
    if (mouse.active && mouse.x != null) {
      const dx = mouse.x - p.x, dy = mouse.y - p.y, dist = Math.hypot(dx, dy), max = 140;
      if (dist < max && dist > 1) {
        const force = (1 - dist/max) * 0.6;
        p.vx += (dx/dist)*force*0.04;
        p.vy += (dy/dist)*force*0.04;
      }
    }
    p.vx *= 0.995; p.vy *= 0.995;
    p.x += p.vx; p.y += p.vy;
    if (p.x < -5) p.x = width + 5;
    if (p.x > width + 5) p.x = -5;
    if (p.y < -5) p.y = height + 5;
    if (p.y > height + 5) p.y = -5;
  }

  function drawParticles() {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = 'rgba(0, 188, 212, 0.8)';
    for (const p of particles) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); }
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i], b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = dx * dx + dy * dy; const max = 120 * 120;
        if (dist < max) {
          const alpha = 1 - dist / max;
          ctx.strokeStyle = `rgba(168, 230, 238, ${alpha * 0.35})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
  }

  function loop() {
    for (const p of particles) updateParticle(p);
    drawParticles();
    raf = requestAnimationFrame(loop);
  }

  function start() {
    if (raf) cancelAnimationFrame(raf);
    resize();
    if (reduceMotion.matches) drawParticles();
    else loop();
  }

  window.addEventListener('resize', () => { clearTimeout(window.__bgResizeTimer); window.__bgResizeTimer = setTimeout(start, 120); });
  window.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true; });
  window.addEventListener('mouseleave', () => { mouse.active = false; });
  reduceMotion.addEventListener?.('change', start);

  // init
  for (let i = 0; i < 80; i++) particles.push(makeParticle(true));
  start();
})();

// =========================
// Cursor magnético (atrai botões .magnetic)
// =========================
(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  const strength = 0.25;
  function makeMagnetic(el) {
    let tx = 0, ty = 0;
    function onMove(e) {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = (e.clientX - cx) / (r.width / 2);
      const dy = (e.clientY - cy) / (r.height / 2);
      tx = dx * 12; ty = dy * 12;
    }
    function onLeave() { tx = 0; ty = 0; }
    function tick() {
      el.style.transform = `translate(${tx * strength}px, ${ty * strength}px)`;
      requestAnimationFrame(tick);
    }
    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    tick();
  }
  document.querySelectorAll('.magnetic').forEach(makeMagnetic);
})();

// =========================
// Tilt 3D nos cards (.tilt)
// =========================
(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  document.querySelectorAll('.tilt').forEach(card => {
    let rAF;
    function onMove(e) {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const rotY = (px - 0.5) * 12;
      const rotX = (0.5 - py) * 12;
      cancelAnimationFrame(rAF);
      rAF = requestAnimationFrame(() => {
        card.style.transform = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
      });
    }
    function onLeave() {
      cancelAnimationFrame(rAF);
      rAF = requestAnimationFrame(() => { card.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg)'; });
    }
    card.addEventListener('mousemove', onMove);
    card.addEventListener('mouseleave', onLeave);
  });
})();
