/* ═══════════════════════════════════════════════════════
   BLUE MARLIN LOGISTICS — main.js
═══════════════════════════════════════════════════════ */

'use strict';

/* ══════════════════════════════════════════════════
   1. HERO CANVAS — Ocean Wave Animation
══════════════════════════════════════════════════ */
(function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let W, H, animFrame;

  const waves = [
    { amplitude: 38, period: 0.008, speed: 0.012, offset: 0,    opacity: 0.18, y: 0.55 },
    { amplitude: 28, period: 0.011, speed: 0.018, offset: 2.1,  opacity: 0.14, y: 0.62 },
    { amplitude: 20, period: 0.015, speed: 0.025, offset: 4.3,  opacity: 0.10, y: 0.68 },
    { amplitude: 14, period: 0.020, speed: 0.032, offset: 1.0,  opacity: 0.08, y: 0.74 },
  ];

  // Particles (stars / cargo dots)
  const particles = [];
  function createParticles() {
    particles.length = 0;
    const count = Math.floor(W / 12);
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * W,
        y: Math.random() * H * 0.75,
        r: Math.random() * 1.2 + 0.3,
        opacity: Math.random() * 0.5 + 0.1,
        speed: Math.random() * 0.3 + 0.05,
      });
    }
  }

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
    createParticles();
  }

  let t = 0;
  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Deep ocean gradient background
    const bg = ctx.createLinearGradient(0, 0, W * 0.7, H);
    bg.addColorStop(0,   'rgba(5,10,30,1)');
    bg.addColorStop(0.4, 'rgba(8,22,60,1)');
    bg.addColorStop(0.8, 'rgba(10,50,120,0.8)');
    bg.addColorStop(1,   'rgba(0,100,160,0.6)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Radial glow
    const glow = ctx.createRadialGradient(W * 0.72, H * 0.35, 0, W * 0.72, H * 0.35, W * 0.45);
    glow.addColorStop(0,   'rgba(0,150,210,0.18)');
    glow.addColorStop(0.5, 'rgba(0,80,160,0.08)');
    glow.addColorStop(1,   'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Particles
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,212,255,${p.opacity})`;
      ctx.fill();
      p.x += p.speed;
      if (p.x > W) { p.x = -2; p.y = Math.random() * H * 0.75; }
    });

    // Waves
    waves.forEach(wave => {
      ctx.beginPath();
      const yBase = H * wave.y;
      ctx.moveTo(0, yBase);
      for (let x = 0; x <= W; x += 3) {
        const y = yBase + Math.sin(x * wave.period + t * wave.speed + wave.offset) * wave.amplitude;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();

      const wg = ctx.createLinearGradient(0, yBase - wave.amplitude, 0, H);
      wg.addColorStop(0, `rgba(0,180,230,${wave.opacity})`);
      wg.addColorStop(1, `rgba(0,60,120,${wave.opacity * 0.4})`);
      ctx.fillStyle = wg;
      ctx.fill();
    });

    // Horizon shimmer line
    const hY = H * 0.52;
    ctx.beginPath();
    ctx.moveTo(0, hY);
    ctx.lineTo(W, hY);
    const lineGrad = ctx.createLinearGradient(0, 0, W, 0);
    lineGrad.addColorStop(0,   'transparent');
    lineGrad.addColorStop(0.3, 'rgba(0,212,255,0.15)');
    lineGrad.addColorStop(0.7, 'rgba(0,212,255,0.08)');
    lineGrad.addColorStop(1,   'transparent');
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 1;
    ctx.stroke();

    t++;
    animFrame = requestAnimationFrame(draw);
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement || document.body);
  resize();
  draw();
})();


/* ══════════════════════════════════════════════════
   2. STICKY NAVIGATION
══════════════════════════════════════════════════ */
(function initNav() {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navMenu   = document.getElementById('navMenu');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('open');
    document.body.style.overflow = navMenu.classList.contains('open') ? 'hidden' : '';
  });

  // Close on nav link click (mobile)
  navMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navMenu.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
})();


/* ══════════════════════════════════════════════════
   3. SCROLL REVEAL — IntersectionObserver
══════════════════════════════════════════════════ */
(function initReveal() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in-view');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('.reveal, .reveal-card, .reveal-step').forEach(el => io.observe(el));
})();


/* ══════════════════════════════════════════════════
   4. ANIMATED COUNTER
══════════════════════════════════════════════════ */
(function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el     = e.target;
      const target = +el.dataset.count;
      const dur    = 1800;
      const start  = performance.now();

      function tick(now) {
        const progress = Math.min((now - start) / dur, 1);
        const eased    = 1 - Math.pow(1 - progress, 3); // ease out cubic
        el.textContent = Math.round(eased * target).toLocaleString();
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      io.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(c => io.observe(c));
})();


/* ══════════════════════════════════════════════════
   5. PARTNER LOGOS MARQUEE
══════════════════════════════════════════════════ */
(function initPartners() {
  const track = document.getElementById('partnerTrack');
  if (!track) return;

  const partners = [
    { name: 'Maersk',      color: '#0072C6' },
    { name: 'CMA CGM',     color: '#E63312' },
    { name: 'MSC',         color: '#1E3A5F' },
    { name: 'Safmarine',   color: '#003DA5' },
    { name: 'APL',         color: '#DA291C' },
    { name: 'Hapag-Lloyd', color: '#F37320' },
    { name: 'ONE',         color: '#E4007C' },
    { name: 'Evergreen',   color: '#2E7D32' },
  ];

  // Duplicate for seamless loop
  const all = [...partners, ...partners];
  all.forEach(p => {
    const el = document.createElement('div');
    el.className = 'partner-logo';
    el.innerHTML = `<span class="pl-dot"></span>${p.name}`;
    track.appendChild(el);
  });
})();


/* ══════════════════════════════════════════════════
   6. TESTIMONIALS CAROUSEL
══════════════════════════════════════════════════ */
(function initCarousel() {
  const track     = document.getElementById('testimonialsTrack');
  const prevBtn   = document.getElementById('prevBtn');
  const nextBtn   = document.getElementById('nextBtn');
  const dotsWrap  = document.getElementById('carouselDots');
  if (!track) return;

  const cards     = Array.from(track.children);
  let current     = 0;
  let perView     = getPerView();
  const total     = cards.length;

  function getPerView() {
    return window.innerWidth < 768 ? 1 : window.innerWidth < 1024 ? 2 : 3;
  }

  function buildDots() {
    dotsWrap.innerHTML = '';
    const pages = Math.ceil(total / perView);
    for (let i = 0; i < pages; i++) {
      const d = document.createElement('button');
      d.className = 'carousel-dot' + (i === 0 ? ' active' : '');
      d.addEventListener('click', () => goTo(i * perView));
      dotsWrap.appendChild(d);
    }
  }

  function updateDots() {
    const page = Math.floor(current / perView);
    dotsWrap.querySelectorAll('.carousel-dot').forEach((d, i) => {
      d.classList.toggle('active', i === page);
    });
  }

  function goTo(idx) {
    const maxIdx = total - perView;
    current = Math.max(0, Math.min(idx, maxIdx));
    const cardW   = cards[0].offsetWidth + 24; // gap = 24
    track.style.transform = `translateX(-${current * cardW}px)`;
    updateDots();
  }

  prevBtn.addEventListener('click', () => goTo(current - perView));
  nextBtn.addEventListener('click', () => goTo(current + perView));

  // Auto-advance
  let autoTimer = setInterval(() => goTo(current + 1 < total - perView + 1 ? current + 1 : 0), 5200);
  track.closest('.testimonials-carousel').addEventListener('mouseenter', () => clearInterval(autoTimer));
  track.closest('.testimonials-carousel').addEventListener('mouseleave', () => {
    autoTimer = setInterval(() => goTo(current + 1 < total - perView + 1 ? current + 1 : 0), 5200);
  });

  // Touch swipe
  let startX = 0;
  track.addEventListener('touchstart', e => startX = e.touches[0].clientX, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) goTo(diff > 0 ? current + 1 : current - 1);
  });

  window.addEventListener('resize', () => {
    perView = getPerView();
    buildDots();
    goTo(0);
  });

  buildDots();
})();


/* ══════════════════════════════════════════════════
   7. PROCESS LINE ANIMATION
══════════════════════════════════════════════════ */
(function initProcessLine() {
  const line = document.getElementById('processLine');
  if (!line) return;

  const steps = document.querySelectorAll('.reveal-step');
  const io = new IntersectionObserver(entries => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add('in-view'), i * 180);
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.2 });

  steps.forEach(s => io.observe(s));
})();


/* ══════════════════════════════════════════════════
   8. CONTACT FORM
══════════════════════════════════════════════════ */
(function initContactForm() {
  const btn   = document.getElementById('contactSubmit');
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toastMsg');
  if (!btn) return;

  function showToast(msg, ok = true) {
    toastMsg.textContent = msg;
    const icon = toast.querySelector('svg');
    icon.style.stroke = ok ? '#00D4FF' : '#F87171';
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3500);
  }

  btn.addEventListener('click', () => {
    const form   = document.getElementById('contactForm');
    const inputs = form.querySelectorAll('input, select, textarea');
    let valid    = true;

    inputs.forEach(inp => {
      inp.style.borderColor = '';
      if (inp.required !== false && !inp.value.trim()) {
        inp.style.borderColor = '#F87171';
        inp.style.boxShadow   = '0 0 0 3px rgba(248,113,113,0.15)';
        valid = false;
        setTimeout(() => { inp.style.borderColor = ''; inp.style.boxShadow = ''; }, 2000);
      }
    });

    if (!valid) { showToast('Please fill in all required fields.', false); return; }

    // Simulate submission
    btn.disabled = true;
    btn.textContent = 'Sending…';

    setTimeout(() => {
      btn.disabled    = false;
      btn.innerHTML   = 'Message Sent! <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>';
      btn.style.background = 'linear-gradient(135deg, #059669, #047857)';
      showToast('Message sent! We\'ll get back to you within 24 hours.');
      setTimeout(() => {
        btn.innerHTML   = 'Send Message <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>';
        btn.style.background = '';
        inputs.forEach(i => i.value = '');
      }, 3500);
    }, 1600);
  });
})();


/* ══════════════════════════════════════════════════
   9. QUICK QUOTE FORM
══════════════════════════════════════════════════ */
(function initQuickQuote() {
  const btn = document.querySelector('.qq-submit');
  if (!btn) return;

  btn.addEventListener('click', () => {
    const origin = document.querySelector('.quick-quote input:nth-of-type(1)')?.value;
    const dest   = document.querySelector('.quick-quote input:nth-of-type(2)')?.value;
    const cargo  = document.querySelector('.quick-quote select')?.value;

    if (!origin || !dest || !cargo) {
      btn.textContent = 'Fill all fields';
      btn.style.background = 'linear-gradient(135deg, #F59E0B, #D97706)';
      setTimeout(() => {
        btn.innerHTML = 'Get Quote <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';
        btn.style.background = '';
      }, 1800);
      return;
    }

    btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg> Quote Sent!';
    btn.style.background = 'linear-gradient(135deg, #059669, #047857)';
    setTimeout(() => {
      btn.innerHTML = 'Get Quote <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';
      btn.style.background = '';
    }, 2500);
  });
})();


/* ══════════════════════════════════════════════════
   10. TRACKING FORM
══════════════════════════════════════════════════ */
(function initTracking() {
  const btn   = document.querySelector('.tracking-btn');
  const input = document.querySelector('.tracking-input-wrap input');
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toastMsg');
  if (!btn || !input) return;

  function showToast(msg) {
    toastMsg.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3500);
  }

  function doTrack() {
    const val = input.value.trim();
    if (!val) { input.focus(); return; }
    btn.innerHTML = 'Tracking… <span style="display:inline-block;animation:spin 0.8s linear infinite">◌</span>';
    btn.disabled = true;
    setTimeout(() => {
      showToast(`Tracking ID "${val}" — Shipment in Transit (Lagos Port → Freetown). ETA: 3 days.`);
      btn.innerHTML = 'Track <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';
      btn.disabled = false;
    }, 1400);
  }

  btn.addEventListener('click', doTrack);
  input.addEventListener('keydown', e => e.key === 'Enter' && doTrack());
})();


/* ══════════════════════════════════════════════════
   11. CTA BACKGROUND ANIMATION
══════════════════════════════════════════════════ */
(function initCtaBg() {
  const bg = document.getElementById('ctaBg');
  if (!bg) return;

  // Orbs
  for (let i = 0; i < 4; i++) {
    const orb = document.createElement('div');
    orb.style.cssText = `
      position:absolute;
      border-radius:50%;
      filter:blur(80px);
      pointer-events:none;
      animation: orbFloat${i} ${12 + i * 3}s ease-in-out infinite alternate;
    `;
    const size = 250 + i * 80;
    orb.style.width  = size + 'px';
    orb.style.height = size + 'px';

    const positions = [
      { left: '5%',  top:  '10%', color: 'rgba(10,75,156,0.35)'  },
      { right: '8%', top:  '15%', color: 'rgba(0,120,200,0.22)'  },
      { left: '40%', bottom:'5%', color: 'rgba(0,212,255,0.1)'   },
      { right:'25%', bottom:'20%',color: 'rgba(5,40,100,0.4)'    },
    ];
    Object.assign(orb.style, positions[i]);
    orb.style.background = positions[i].color;
    bg.appendChild(orb);
  }
})();


/* ══════════════════════════════════════════════════
   12. SMOOTH SCROLL (for older browsers)
══════════════════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = 80; // nav height
    const top    = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});


/* ══════════════════════════════════════════════════
   13. MOBILE STICKY CTA — show after scroll
══════════════════════════════════════════════════ */
(function initMobileStickyCta() {
  const cta = document.getElementById('mobileStickyCtA');
  if (!cta) return;

  window.addEventListener('scroll', () => {
    cta.style.display = window.scrollY > 400 ? 'block' : 'none';
  }, { passive: true });
})();


/* ══════════════════════════════════════════════════
   14. PARALLAX — subtle on hero content
══════════════════════════════════════════════════ */
(function initParallax() {
  const heroContent = document.querySelector('.hero-content');
  if (!heroContent || window.innerWidth < 768) return;

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y < window.innerHeight) {
      heroContent.style.transform = `translateY(${y * 0.15}px)`;
      heroContent.style.opacity   = 1 - (y / (window.innerHeight * 0.7));
    }
  }, { passive: true });
})();


/* ══════════════════════════════════════════════════
   15. CURSOR GLOW (desktop)
══════════════════════════════════════════════════ */
(function initCursorGlow() {
  if (window.innerWidth < 1024) return;

  const glow = document.createElement('div');
  glow.style.cssText = `
    position:fixed; pointer-events:none; z-index:9998;
    width:24px; height:24px; border-radius:50%;
    background: radial-gradient(circle, rgba(0,212,255,0.3) 0%, transparent 70%);
    transform: translate(-50%,-50%);
    transition: width 0.3s, height 0.3s, opacity 0.3s;
    opacity:0;
  `;
  document.body.appendChild(glow);

  let mx = 0, my = 0;
  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    glow.style.opacity = '1';
    glow.style.left = mx + 'px';
    glow.style.top  = my + 'px';
  });

  // Expand on interactive elements
  document.querySelectorAll('a, button, .service-card, .testimonial-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
      glow.style.width  = '60px';
      glow.style.height = '60px';
    });
    el.addEventListener('mouseleave', () => {
      glow.style.width  = '24px';
      glow.style.height = '24px';
    });
  });
})();


/* ══════════════════════════════════════════════════
   16. PAGE LOAD INDICATOR
══════════════════════════════════════════════════ */
(function initPageLoad() {
  const bar = document.createElement('div');
  bar.style.cssText = `
    position:fixed; top:0; left:0; height:3px; width:0%;
    background: linear-gradient(to right, #0A6EBD, #00D4FF);
    z-index:99999; transition: width 0.4s ease; box-shadow: 0 0 12px rgba(0,212,255,0.7);
  `;
  document.body.appendChild(bar);

  let w = 0;
  const tick = setInterval(() => {
    w += Math.random() * 18;
    if (w >= 90) { clearInterval(tick); }
    bar.style.width = Math.min(w, 90) + '%';
  }, 120);

  window.addEventListener('load', () => {
    clearInterval(tick);
    bar.style.width = '100%';
    setTimeout(() => { bar.style.opacity = '0'; setTimeout(() => bar.remove(), 400); }, 300);
  });
})();
