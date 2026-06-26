/* ===================================================================
   FABIL SERVICE — Interactions
   =================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- LOADER ---------- */
  const loader = document.getElementById('loader');
  window.addEventListener('load', () => setTimeout(() => loader.classList.add('loaded'), 300));
  setTimeout(() => loader && loader.classList.add('loaded'), 2200);

  /* ---------- FLOATING GOLD PARTICLES (canvas) ---------- */
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  let particles = [];
  const PARTICLE_COUNT = window.innerWidth < 700 ? 22 : 42;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();

  function makeParticle() {
    return {
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.6 + 0.4,
      speedY: Math.random() * 0.25 + 0.05,
      drift: Math.random() * 0.4 - 0.2,
      alpha: Math.random() * 0.5 + 0.15,
      twinkle: Math.random() * 0.02 + 0.005
    };
  }
  particles = Array.from({ length: PARTICLE_COUNT }, makeParticle);

  let rafId;
  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.y -= p.speedY;
      p.x += p.drift;
      p.alpha += (Math.random() > 0.5 ? p.twinkle : -p.twinkle);
      p.alpha = Math.max(0.08, Math.min(0.6, p.alpha));
      if (p.y < -10) { p.y = canvas.height + 10; p.x = Math.random() * canvas.width; }
      if (p.x < -10) p.x = canvas.width + 10;
      if (p.x > canvas.width + 10) p.x = -10;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(156, 122, 60, ${p.alpha})`;
      ctx.fill();
    });
    rafId = requestAnimationFrame(animateParticles);
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReducedMotion) animateParticles();

  window.addEventListener('resize', () => {
    resizeCanvas();
  }, { passive: true });

  /* ---------- NAVBAR SCROLL STATE ---------- */
  const nav = document.getElementById('nav');
  const onScroll = () => {
    if (window.scrollY > 30) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- ACTIVE NAV LINK ON SCROLL ---------- */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === '#' + id);
        });
      }
    });
  }, { rootMargin: '-45% 0px -45% 0px' });
  sections.forEach(s => navObserver.observe(s));

  /* ---------- MOBILE MENU ---------- */
  const burger = document.getElementById('burger');
  const mobileNav = document.getElementById('mobileNav');
  burger.addEventListener('click', () => {
    const isOpen = mobileNav.classList.toggle('open');
    burger.classList.toggle('active', isOpen);
    burger.setAttribute('aria-expanded', String(isOpen));
  });
  mobileNav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      mobileNav.classList.remove('open');
      burger.classList.remove('active');
      burger.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------- SCROLL REVEAL ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
  revealEls.forEach(el => revealObserver.observe(el));

  /* ---------- ANIMATED COUNTERS ---------- */
  const counters = document.querySelectorAll('.stat-num');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });
  counters.forEach(c => counterObserver.observe(c));

  function animateCounter(el) {
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix || '';
    const duration = 1600;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(eased * target);
      el.textContent = value + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ---------- BEFORE / AFTER SLIDER (drag handle) ---------- */
  document.querySelectorAll('[data-ba]').forEach(compare => {
    const beforeWrap = compare.querySelector('.ba-before-wrap');
    const handle = compare.querySelector('[data-handle]');
    let dragging = false;

    function setPosition(clientX) {
      const rect = compare.getBoundingClientRect();
      let pct = ((clientX - rect.left) / rect.width) * 100;
      pct = Math.max(2, Math.min(98, pct));
      beforeWrap.style.width = pct + '%';
      handle.style.left = pct + '%';
    }

    handle.addEventListener('pointerdown', (e) => {
      dragging = true;
      handle.setPointerCapture(e.pointerId);
    });
    window.addEventListener('pointermove', (e) => {
      if (dragging) setPosition(e.clientX);
    });
    window.addEventListener('pointerup', () => { dragging = false; });

    compare.addEventListener('click', (e) => {
      if (e.target === handle || handle.contains(e.target)) return;
      setPosition(e.clientX);
    });
  });

  /* ---------- BEFORE / AFTER CAROUSEL (slide between sofa/carpet/mattress) ---------- */
  const baTrack = document.getElementById('baTrack');
  const baSlides = document.querySelectorAll('.ba-slide');
  const baDotsWrap = document.getElementById('baDots');
  const baPrev = document.getElementById('baPrev');
  const baNext = document.getElementById('baNext');
  let baIndex = 0;

  baSlides.forEach((_, i) => {
    const dot = document.createElement('span');
    dot.className = 'ba-dot' + (i === 0 ? ' active' : '');
    dot.addEventListener('click', () => goToBaSlide(i));
    baDotsWrap.appendChild(dot);
  });
  const baDots = baDotsWrap.querySelectorAll('.ba-dot');

  function goToBaSlide(i) {
    baIndex = (i + baSlides.length) % baSlides.length;
    baTrack.style.transform = `translateX(-${baIndex * 100}%)`;
    baDots.forEach((d, di) => d.classList.toggle('active', di === baIndex));
  }
  baPrev.addEventListener('click', () => goToBaSlide(baIndex - 1));
  baNext.addEventListener('click', () => goToBaSlide(baIndex + 1));

  /* ---------- TESTIMONIALS AUTO-SLIDE ---------- */
  const testiTrack = document.getElementById('testiTrack');
  const testiCards = document.querySelectorAll('.testi-card');
  const testiDotsWrap = document.getElementById('testiDots');
  let testiIndex = 0;
  let testiTimer;

  testiCards.forEach((_, i) => {
    const dot = document.createElement('span');
    dot.className = 'ba-dot' + (i === 0 ? ' active' : '');
    dot.addEventListener('click', () => { goToTesti(i); restartTestiTimer(); });
    testiDotsWrap.appendChild(dot);
  });
  const testiDots = testiDotsWrap.querySelectorAll('.ba-dot');

  function goToTesti(i) {
    testiIndex = (i + testiCards.length) % testiCards.length;
    testiTrack.style.transform = `translateX(-${testiIndex * 100}%)`;
    testiDots.forEach((d, di) => d.classList.toggle('active', di === testiIndex));
  }
  function restartTestiTimer() {
    clearInterval(testiTimer);
    testiTimer = setInterval(() => goToTesti(testiIndex + 1), 5500);
  }
  if (!prefersReducedMotion) restartTestiTimer();

  /* ---------- CONTACT FORM ---------- */
  const contactForm = document.getElementById('contactForm');
  const formNote = document.getElementById('formNote');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('cname').value.trim();
      formNote.textContent = `Thank you${name ? ', ' + name : ''} — your request has been received. Our team will reach out shortly, or call us directly at +212 650-442105.`;
      contactForm.reset();
    });
  }

  /* ---------- IMAGE FALLBACK (graceful degrade if a CDN image fails) ---------- */
  document.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', () => {
      if (img.dataset.fallbackApplied) return;
      img.dataset.fallbackApplied = 'true';
      img.style.background = 'linear-gradient(135deg, #F0EAE0, #E3DACB)';
      img.style.minHeight = '100%';
    }, { once: true });
  });

  /* ---------- FOOTER YEAR ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

});
