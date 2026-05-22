/* ─── Coretta Scott King Website — Animations & Interactions ─── */

/* ─── PARTICLES ─── */
(function spawnParticles() {
  const container = document.getElementById('particles');
  if (!container) return;

  const colors = ['#8B0000', '#C5A028', '#C41E3A', '#5C0000'];

  function makeParticle() {
    const p = document.createElement('div');
    p.className = 'particle';

    const size = Math.random() * 8 + 3;
    const xPos = Math.random() * 100;
    const dur  = Math.random() * 18 + 14;
    const delay = Math.random() * 12;
    const color = colors[Math.floor(Math.random() * colors.length)];

    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${xPos}%;
      bottom: 0;
      background: ${color};
      animation-duration: ${dur}s;
      animation-delay: ${delay}s;
      opacity: 0;
    `;

    container.appendChild(p);
    setTimeout(() => makeParticle(), Math.random() * 2000 + 500);
    setTimeout(() => p.remove(), (dur + delay) * 1000 + 2000);
  }

  for (let i = 0; i < 18; i++) {
    setTimeout(makeParticle, i * 400);
  }
})();

/* ─── INTERSECTION OBSERVER — REVEAL ANIMATIONS ─── */
const revealEls = document.querySelectorAll(
  '.fade-up, .fade-right, .reveal-left, .reveal-right, .reveal-up'
);

const revealObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, {
  threshold: 0.12,
  rootMargin: '0px 0px -40px 0px'
});

revealEls.forEach(el => revealObs.observe(el));

/* ─── HERO IMMEDIATE REVEAL ─── */
window.addEventListener('load', () => {
  const heroFadeEls = document.querySelectorAll('#hero .fade-up, #hero .fade-right');
  heroFadeEls.forEach((el, i) => {
    setTimeout(() => el.classList.add('visible'), 200 + i * 180);
  });
});

/* ─── NAV DOT ACTIVE STATE ─── */
const sections   = document.querySelectorAll('.snap-section');
const navDots    = document.querySelectorAll('.nav-dots .dot');
const sectionIds = ['hero','s1','s2','s3','s4','s5','s6','s7','s8','s9','s10'];

const sectionObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && entry.intersectionRatio > 0.45) {
      const idx = sectionIds.indexOf(entry.target.id);
      navDots.forEach(d => d.classList.remove('active'));
      if (idx >= 0 && navDots[idx]) navDots[idx].classList.add('active');
    }
  });
}, { threshold: 0.45 });

sections.forEach(s => sectionObs.observe(s));

/* ─── ROLLER COASTER PARALLAX SCROLL ─── */
let ticking = false;

function onScroll() {
  if (ticking) return;
  requestAnimationFrame(() => {
    applyRollerCoaster();
    ticking = false;
  });
  ticking = true;
}

function applyRollerCoaster() {
  const wh = window.innerHeight;
  const scrollY = window.scrollY;

  sections.forEach((section, i) => {
    const rect   = section.getBoundingClientRect();
    const center = rect.top + rect.height / 2;
    const dist   = center - wh / 2;          // distance from viewport center
    const prog   = dist / wh;                // -1 … 1

    /* tilt on entry/exit — subtle perspective rocking */
    const tilt = Math.max(-6, Math.min(6, prog * 8));

    /* parallax offset for inner content */
    const inner = section.querySelector('.slide-inner');
    if (inner) {
      const parallax = prog * 28;
      inner.style.transform = `translateY(${parallax}px)`;
    }

    /* scale slightly for depth */
    const scale = 1 - Math.abs(prog) * 0.022;
    section.style.transform = `perspective(1200px) rotateX(${tilt}deg) scale(${scale})`;
  });

  /* hero bg pattern drift */
  const heroPat = document.querySelector('.hero-bg-pattern');
  if (heroPat) {
    heroPat.style.transform = `translateY(${scrollY * 0.35}px)`;
  }
}

window.addEventListener('scroll', onScroll, { passive: true });

/* ─── SMOOTH NAV DOT CLICK SCROLL ─── */
navDots.forEach((dot, i) => {
  dot.addEventListener('click', e => {
    e.preventDefault();
    const target = document.getElementById(sectionIds[i]);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

/* ─── TYPEWRITER FOR MONUMENT QUOTE ─── */
function typewriterEffect(el, text, speed = 28) {
  el.textContent = '';
  let i = 0;
  function type() {
    if (i < text.length) {
      el.textContent += text[i++];
      setTimeout(type, speed);
    }
  }
  type();
}

const quoteEl = document.querySelector('.monument-quote');
if (quoteEl) {
  const originalText = quoteEl.textContent.trim();
  let typed = false;

  const quoteObs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !typed) {
      typed = true;
      quoteEl.textContent = '';
      setTimeout(() => typewriterEffect(quoteEl, originalText, 22), 400);
    }
  }, { threshold: 0.6 });

  quoteObs.observe(quoteEl.closest('.slide-section') || quoteEl);
}

/* ─── VERDICT BANNER ANIMATED ENTRANCE ─── */
const verdictBanner = document.querySelector('.verdict-banner');
if (verdictBanner) {
  const vObs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      verdictBanner.style.animation = 'verdict-pop 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards';
      vObs.disconnect();
    }
  }, { threshold: 0.5 });
  vObs.observe(verdictBanner);
}

/* inject verdict-pop keyframe */
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes verdict-pop {
    0%   { transform: scaleX(0); opacity: 0; }
    60%  { transform: scaleX(1.05); opacity: 1; }
    100% { transform: scaleX(1); opacity: 1; }
  }
  .verdict-banner { transform: scaleX(0); opacity: 0; }
`;
document.head.appendChild(styleSheet);

/* ─── CARD HOVER TILT ─── */
document.querySelectorAll('.obs-card, .crit-card, .century-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const cx   = rect.left + rect.width  / 2;
    const cy   = rect.top  + rect.height / 2;
    const dx   = (e.clientX - cx) / (rect.width  / 2);
    const dy   = (e.clientY - cy) / (rect.height / 2);
    card.style.transform = `rotateY(${dx * 6}deg) rotateX(${-dy * 4}deg) translateY(-6px)`;
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

/* ─── INITIAL SCROLL CALL ─── */
applyRollerCoaster();
