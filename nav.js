/**
 * ToneAndTrace — Shared Navigation & Global Interactions
 * Loaded on every page.
 */

// ──────────────────────────────────────────────────────────────────
// GOLDEN PARTICLE CANVAS
// ──────────────────────────────────────────────────────────────────
(function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W = window.innerWidth, H = window.innerHeight;
  let particles = [];
  const COUNT = 55;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function makeParticle() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.4 + 0.3,
      alpha: Math.random() * 0.5 + 0.08,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      color: Math.random() < 0.65 ? '#4B5563' : Math.random() < 0.5 ? '#9CA3AF' : '#E5E7EB',
    };
  }

  for (let i = 0; i < COUNT; i++) particles.push(makeParticle());

  function tick() {
    ctx.clearRect(0, 0, W, H);
    for (const p of particles) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(tick);
  }

  window.addEventListener('resize', resize);
  tick();
})();

// ──────────────────────────────────────────────────────────────────
// NAVIGATION — scroll shrink, active link, hamburger
// ──────────────────────────────────────────────────────────────────
(function initNav() {
  const nav = document.querySelector('.site-nav');
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  const mobileOverlay = document.querySelector('.mobile-overlay');

  // Scrolled class
  if (nav) {
    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Hamburger toggle
  function openMenu()  { hamburger?.classList.add('open'); mobileMenu?.classList.add('open'); mobileOverlay?.classList.add('open'); }
  function closeMenu() { hamburger?.classList.remove('open'); mobileMenu?.classList.remove('open'); mobileOverlay?.classList.remove('open'); }

  hamburger?.addEventListener('click', () => hamburger.classList.contains('open') ? closeMenu() : openMenu());
  mobileOverlay?.addEventListener('click', closeMenu);
  mobileMenu?.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));

  // Highlight active page in nav
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link, .mobile-menu .nav-link').forEach(link => {
    const href = link.getAttribute('href') || '';
    if (href === currentPath || (currentPath === 'index.html' && href === 'index.html') ||
        (href !== 'index.html' && currentPath.includes(href.replace('.html', '')))) {
      link.classList.add('active');
    }
  });
})();

// ──────────────────────────────────────────────────────────────────
// SCROLL REVEAL — IntersectionObserver
// ──────────────────────────────────────────────────────────────────
(function initReveal() {
  const els = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  if (!els.length) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
  }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });
  els.forEach(el => obs.observe(el));
})();

// ──────────────────────────────────────────────────────────────────
// ANIMATED COUNT-UP (stats strip)
// ──────────────────────────────────────────────────────────────────
(function initCountUp() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || '';
      const prefix = el.dataset.prefix || '';
      const dur = 1600;
      const start = performance.now();
      const animate = (now) => {
        const progress = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = prefix + Math.floor(eased * target) + suffix;
        if (progress < 1) requestAnimationFrame(animate);
      };
      requestAnimationFrame(animate);
      obs.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(c => obs.observe(c));
})();

// ──────────────────────────────────────────────────────────────────
// CONTACT FORM (contact.html)
// ──────────────────────────────────────────────────────────────────
(function initContactForm() {
  const form = document.getElementById('contact-form');
  const successMsg = document.getElementById('form-success');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const btn = form.querySelector('[type="submit"]');
    const originalLabel = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i>&nbsp; Sending...';

    // Create FormData object from the form
    const formData = new FormData(form);

    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      body: formData
    })
    .then(res => {
      if (!res.ok) throw new Error('Submission failed');
      return res.json();
    })
    .then(data => {
      btn.innerHTML = '<i class="fa-solid fa-check"></i>&nbsp; Sent!';
      successMsg?.classList.remove('hidden');
      form.reset();
      setTimeout(() => {
        btn.disabled = false;
        btn.innerHTML = originalLabel;
        setTimeout(() => successMsg?.classList.add('hidden'), 5000);
      }, 2500);
    })
    .catch(err => {
      console.error('Error:', err);
      btn.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i>&nbsp; Error';
      btn.style.background = '#ef4444';
      setTimeout(() => {
        btn.disabled = false;
        btn.innerHTML = originalLabel;
        btn.style.background = '';
      }, 3000);
    });
  });
})();

// ──────────────────────────────────────────────────────────────────
// SUBTLE CARD TILT (glass-card, service-card)
// ──────────────────────────────────────────────────────────────────
(function initCardTilt() {
  const cards = document.querySelectorAll('[data-tilt]');
  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width  - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transform = `perspective(600px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();
