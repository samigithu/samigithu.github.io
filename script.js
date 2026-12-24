/* ==========================================================================
   Samuel Gesese Roba — Portfolio Interactions (Vanilla ES6+)
   ========================================================================== */

(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- Icon rendering (Lucide CDN with offline SVG fallback) ---------- */
  const FALLBACK_PATHS = {
    'activity': '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    'arrow-left-right': '<path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>',
    'arrow-up': '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
    'award': '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
    'building-2': '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
    'check-circle-2': '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    'chevron-left': '<path d="m15 18-6-6 6-6"/>',
    'chevron-right': '<path d="m9 18 6-6-6-6"/>',
    'code-2': '<path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/>',
    'copy': '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    'cpu': '<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2m0 16v2M2 15h2m16 0h2M9 2v2m0 16v2M2 9h2m16 0h2"/>',
    'database': '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/>',
    'download': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    'external-link': '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    'file-down': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v5h5"/><path d="M12 11v6"/><path d="m9 14 3 3 3-3"/>',
    'github': '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
    'globe': '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    'graduation-cap': '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
    'landmark': '<line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/>',
    'languages': '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>',
    'linkedin': '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/>',
    'mail': '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    'map-pin': '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    'medal': '<path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><circle cx="12" cy="12" r="8"/>',
    'message-circle': '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    'message-square': '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    'network': '<rect x="9" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/><path d="M12 12V8"/>',
    'phone': '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    'phone-call': '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/><path d="M14.5 10.5a5 5 0 0 0-5-5"/>',
    'quote': '<path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/>',
    'receipt-text': '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M9 8h6"/><path d="M9 12h6"/><path d="M9 16h4"/>',
    'sparkles': '<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>',
    'trophy': '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
    'users': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'
  };

  function renderIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
      return;
    }
    $$('i[data-lucide]').forEach((el) => {
      const name = el.getAttribute('data-lucide');
      const path = FALLBACK_PATHS[name] || FALLBACK_PATHS['sparkles'];
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('fill', 'none');
      svg.setAttribute('stroke', 'currentColor');
      svg.setAttribute('stroke-width', '1.8');
      svg.setAttribute('stroke-linecap', 'round');
      svg.setAttribute('stroke-linejoin', 'round');
      svg.setAttribute('aria-hidden', 'true');
      svg.classList.add('lucide');
      svg.innerHTML = path;
      el.replaceWith(svg);
    });
  }

  /* ---------- Theme toggle (dark by default) ---------- */
  const root = document.documentElement;
  const themeToggle = $('#themeToggle');
  const savedTheme = (() => {
    try { return localStorage.getItem('sgr-theme'); } catch { return null; }
  })();
  if (savedTheme === 'light') {
    root.setAttribute('data-theme', 'light');
    themeToggle?.setAttribute('aria-pressed', 'true');
    themeToggle?.setAttribute('aria-label', 'Switch to dark mode');
  }
  themeToggle?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    themeToggle.setAttribute('aria-pressed', String(next === 'light'));
    themeToggle.setAttribute('aria-label', next === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
    try { localStorage.setItem('sgr-theme', next); } catch { /* storage unavailable */ }
    if (typeof reducedMotion !== 'undefined' && reducedMotion && typeof drawFrame === 'function') {
      drawFrame(performance.now());
    }
    showToast(next === 'light' ? 'Light mode enabled' : 'Dark mode enabled');
  });

  /* ---------- Toast ---------- */
  const toast = $('#toast');
  const toastMessage = $('#toastMessage');
  let toastTimer;
  function showToast(message) {
    if (!toast || !toastMessage) return;
    toastMessage.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2400);
  }

  /* ---------- Mobile navigation ---------- */
  const menuToggle = $('#menuToggle');
  const navLinks = $('#navLinks');
  function closeMenu() {
    navLinks?.classList.remove('is-open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Open navigation menu');
  }
  menuToggle?.addEventListener('click', () => {
    const open = !navLinks.classList.contains('is-open');
    navLinks.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  });
  $$('#navLinks a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  document.addEventListener('click', (e) => {
    if (navLinks?.classList.contains('is-open') && !e.target.closest('.navbar')) closeMenu();
  });

  /* ---------- Scroll progress, navbar state & active link ---------- */
  const progress = $('#scrollProgress');
  const navbar = $('#navbar');
  const navAnchors = $$('#navLinks a');
  const sections = navAnchors.map((a) => $(a.getAttribute('href'))).filter(Boolean);

  function onScroll() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = `${docHeight > 0 ? (scrollTop / docHeight) * 100 : 0}%`;
    navbar?.classList.toggle('is-scrolled', scrollTop > 12);

    let activeId = '';
    const offset = scrollTop + window.innerHeight * 0.32;
    for (const section of sections) {
      if (section.offsetTop <= offset) activeId = section.id;
    }
    navAnchors.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${activeId}`));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Scroll reveal animations ---------- */
  const revealEls = $$('.reveal:not(.is-visible)');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Competency filtering ---------- */
  const skillButtons = $$('[data-skill-filter]');
  const skillCards = $$('[data-skill-category]');
  skillButtons.forEach((btn) => btn.addEventListener('click', () => {
    const filter = btn.dataset.skillFilter;
    skillButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
    skillCards.forEach((card) => {
      card.hidden = filter !== 'all' && card.dataset.skillCategory !== filter;
    });
  }));

  /* ---------- Project filtering ---------- */
  const projectButtons = $$('[data-project-filter]');
  const projectCards = $$('[data-project-category]');
  projectButtons.forEach((btn) => btn.addEventListener('click', () => {
    const filter = btn.dataset.projectFilter;
    projectButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
    projectCards.forEach((card) => {
      const cats = card.dataset.projectCategory.split(' ');
      card.hidden = filter !== 'all' && !cats.includes(filter);
    });
  }));

  /* ---------- Expandable timeline roles ---------- */
  $$('.role-header').forEach((header) => {
    header.addEventListener('click', () => {
      const item = header.closest('.timeline-item');
      const isOpen = item.classList.toggle('is-open');
      header.setAttribute('aria-expanded', String(isOpen));
    });
  });

  /* ---------- Recommendations carousel ---------- */
  const track = $('#recTrack');
  const slides = track ? $$('.testimonial', track) : [];
  const dotsWrap = $('#recDots');
  let slideIndex = 0;
  let carouselTimer;

  function goToSlide(index) {
    if (!slides.length) return;
    slideIndex = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${slideIndex * 100}%)`;
    $$('.carousel-dot', dotsWrap).forEach((dot, i) => {
      dot.classList.toggle('is-active', i === slideIndex);
      dot.setAttribute('aria-selected', String(i === slideIndex));
    });
  }

  if (slides.length) {
    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'carousel-dot';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Show recommendation ${i + 1}`);
      dot.addEventListener('click', () => { goToSlide(i); restartCarousel(); });
      dotsWrap?.appendChild(dot);
    });
    $('#prevRec')?.addEventListener('click', () => { goToSlide(slideIndex - 1); restartCarousel(); });
    $('#nextRec')?.addEventListener('click', () => { goToSlide(slideIndex + 1); restartCarousel(); });

    const viewport = $('#recViewport');
    const startCarousel = () => {
      carouselTimer = setInterval(() => goToSlide(slideIndex + 1), 11000);
    };
    const stopCarousel = () => clearInterval(carouselTimer);
    const restartCarousel = () => { stopCarousel(); startCarousel(); };
    viewport?.addEventListener('mouseenter', stopCarousel);
    viewport?.addEventListener('mouseleave', startCarousel);
    viewport?.addEventListener('focusin', stopCarousel);
    viewport?.addEventListener('focusout', startCarousel);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopCarousel(); else restartCarousel();
    });
    goToSlide(0);
    startCarousel();
  }

  /* ---------- Hero terminal: live EAT clock & health-check simulation ---------- */
  const clockEl = $('#eatClock');
  function updateClock() {
    if (!clockEl) return;
    try {
      const now = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Addis_Ababa',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
      }).format(new Date());
      clockEl.textContent = `EAT ${now}`;
    } catch {
      clockEl.textContent = `LOCAL ${new Date().toLocaleTimeString()}`;
    }
    $$('#terminalScreen .ts').forEach((el) => { el.textContent = '[EAT]'; });
  }
  updateClock();
  setInterval(updateClock, 1000);

  const dynamicEl = $('#terminalDynamic');
  const healthBtn = $('#healthCheckBtn');
  const checks = [
    'COB_BATCH: OPTIMAL',
    'OFS.MSG.BUS: 200 OK',
    'TAFJ.JVM.HEAP: HEALTHY',
    'GL.DIFF: 0.00 ETB',
    'PRE-BUSINESS: READY'
  ];
  let checkIdx = 0;
  setInterval(() => {
    if (!dynamicEl) return;
    checkIdx = (checkIdx + 1) % checks.length;
    dynamicEl.textContent = checks[checkIdx];
  }, 4200);

  healthBtn?.addEventListener('click', () => {
    const screen = $('#terminalScreen');
    if (!screen || !dynamicEl) return;
    healthBtn.disabled = true;
    const results = [
      'RECHECK: T24 SERVICES ...... OK',
      'RECHECK: OFS / SWITCHES .... OK',
      'RECHECK: LEDGER BALANCE .... BALANCED',
      'RESULT: 99.9%+ AVAILABILITY  PASS'
    ];
    let i = 0;
    const step = () => {
      dynamicEl.textContent = results[i];
      if (++i < results.length) {
        setTimeout(step, 420);
      } else {
        healthBtn.disabled = false;
        showToast('Core system health check: PASS');
        setTimeout(() => { dynamicEl.textContent = checks[checkIdx]; }, 2200);
      }
    };
    step();
  });

  /* ---------- Copy to clipboard ---------- */
  $$('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      const label = btn.querySelector('span');
      const original = label ? label.textContent : 'Copy';
      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(value);
          copied = true;
        }
      } catch { /* fallback below */ }
      if (!copied) {
        const temp = document.createElement('textarea');
        temp.value = value;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        try { copied = document.execCommand('copy'); } catch { copied = false; }
        temp.remove();
      }
      if (copied) {
        if (label) label.textContent = 'Copied';
        btn.classList.add('is-copied');
        showToast(`Copied: ${value}`);
        setTimeout(() => {
          if (label) label.textContent = original;
          btn.classList.remove('is-copied');
        }, 2000);
      } else {
        showToast('Select and copy the value manually');
      }
    });
  });

  /* ---------- Download CV (direct PDF if published, else print-to-PDF) ---------- */
  const CV_FILE = 'Core-Banking%20Job%20application%20cv.pdf';
  async function downloadCv() {
    try {
      const res = await fetch(CV_FILE, { method: 'HEAD' });
      if (res.ok) {
        const link = document.createElement('a');
        link.href = CV_FILE;
        link.download = 'Samuel-Gesese-Roba-CV.pdf';
        document.body.appendChild(link);
        link.click();
        link.remove();
        showToast('Downloading CV (PDF)');
        return;
      }
    } catch { /* local / PDF not published — use print fallback */ }
    showToast('Opening print-ready CV — save as PDF');
    setTimeout(() => window.print(), 250);
  }
  ['#downloadCvNav', '#downloadCvHero'].forEach((id) => $(id)?.addEventListener('click', downloadCv));

  /* ---------- Generative thematic backgrounds ----------
     Three visual narratives crossfade as the reader scrolls:
       t24        → Core Ledger rails, OFS transaction packets, COB batch bars
       dev        → Drifting code tokens & syntax rain
       innovation → Orbital rings & connected constellation
  ------------------------------------------------------- */
  const canvas = $('#ambientCanvas');
  const ctx = canvas?.getContext('2d');
  const ambientLabel = $('#ambientLabel');

  const MODE_LABELS = {
    t24: 'CORE LEDGER // T24',
    dev: 'CODE MATRIX // DEV',
    innovation: 'ORBITAL LAB // INNOVATION'
  };
  const weights = { t24: 1, dev: 0, innovation: 0 };
  let activeMode = 't24';
  let W = 0, H = 0, dpr = 1;
  let packets = [], tokens = [], stars = [], bars = [];
  let rafId = null, lastFrame = 0;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function setAmbientMode(mode) {
    if (!MODE_LABELS[mode] || mode === activeMode) return;
    activeMode = mode;
    document.body.dataset.mode = mode;
    if (ambientLabel) ambientLabel.textContent = MODE_LABELS[mode];
  }
  document.body.dataset.mode = activeMode;

  function palette() {
    const light = root.getAttribute('data-theme') === 'light';
    return {
      emerald: light ? '5, 150, 105' : '16, 185, 129',
      cyan: light ? '2, 132, 199' : '56, 189, 248',
      violet: light ? '124, 58, 237' : '167, 139, 250',
      scale: light ? 0.55 : 1
    };
  }

  function buildScene() {
    const GRID = 88;
    packets = Array.from({ length: 14 }, (_, i) => ({
      x: Math.random() * W,
      y: Math.round(Math.random() * (H / GRID)) * GRID,
      horizontal: i % 2 === 0,
      dir: i % 4 < 2 ? 1 : -1,
      speed: 0.55 + Math.random() * 1.1,
      color: i % 3 === 0 ? 'cyan' : 'emerald'
    }));
    bars = Array.from({ length: 26 }, (_, i) => ({
      x: (i + 0.5) * (W / 26),
      phase: Math.random() * Math.PI * 2,
      base: 10 + Math.random() * 26
    }));
    const words = ['{ }', '</>', 'T24', 'OFS', 'SQL', 'API', 'IRIS', 'OData', 'JWT', 'L3', 'Java', 'InfoBasic', 'JSON', 'git', 'CI/CD', 'REST', 'TAFJ'];
    tokens = Array.from({ length: 26 }, (_, i) => ({
      text: words[i % words.length],
      x: Math.random() * W,
      y: Math.random() * H,
      speed: 0.16 + Math.random() * 0.32,
      drift: (Math.random() - 0.5) * 0.12,
      size: 10 + Math.floor(Math.random() * 4),
      color: i % 4 === 0 ? 'violet' : i % 3 === 0 ? 'emerald' : 'cyan'
    }));
    stars = Array.from({ length: 22 }, () => ({
      x: W * (0.42 + Math.random() * 0.58),
      y: H * (0.05 + Math.random() * 0.9),
      vx: (Math.random() - 0.5) * 0.14,
      vy: (Math.random() - 0.5) * 0.14,
      r: 1 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2
    }));
  }

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    W = window.innerWidth;
    H = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildScene();
    if (reducedMotion) drawFrame(performance.now());
  }

  function drawT24(t, a, p) {
    if (a < 0.01) return;
    const GRID = 88;
    const line = (col, alpha) => `rgba(${p[col]}, ${alpha * a * p.scale})`;

    // Core ledger rail nodes
    for (let x = GRID; x < W; x += GRID * 2) {
      for (let y = GRID; y < H; y += GRID * 2) {
        const pulse = 0.45 + 0.55 * Math.sin(t * 0.0012 + (x + y) * 0.01);
        ctx.fillStyle = line('emerald', 0.16 * pulse);
        ctx.beginPath();
        ctx.arc(x, y, 1.7 + pulse, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // OFS transaction packets travelling along rails
    packets.forEach((pk) => {
      if (pk.horizontal) {
        pk.x = (pk.x + pk.speed * pk.dir + W) % W;
      } else {
        pk.y = (pk.y + pk.speed * pk.dir + H) % H;
      }
      const trailX = pk.horizontal ? pk.x - pk.dir * 34 : pk.x;
      const trailY = pk.horizontal ? pk.y : pk.y - pk.dir * 34;
      const grad = ctx.createLinearGradient(trailX, trailY, pk.x, pk.y);
      grad.addColorStop(0, line(pk.color, 0));
      grad.addColorStop(1, line(pk.color, 0.55));
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(trailX, trailY);
      ctx.lineTo(pk.x, pk.y);
      ctx.stroke();
      ctx.fillStyle = line(pk.color, 0.9);
      ctx.beginPath();
      ctx.arc(pk.x, pk.y, 2.1, 0, Math.PI * 2);
      ctx.fill();
    });

    // COB / batch throughput bars at the base
    bars.forEach((b) => {
      const h = b.base + Math.sin(t * 0.0015 + b.phase) * 14;
      ctx.fillStyle = line('cyan', 0.14);
      ctx.fillRect(b.x - 1.5, H - h, 3, h);
    });
  }

  function drawDev(t, a, p) {
    if (a < 0.01) return;
    const line = (col, alpha) => `rgba(${p[col]}, ${alpha * a * p.scale})`;

    // Faint syntax rain strokes
    for (let i = 0; i < 16; i++) {
      const x = (i + 0.5) * (W / 16);
      const y = ((t * 0.022 + i * 137) % (H + 160)) - 80;
      const grad = ctx.createLinearGradient(x, y - 70, x, y + 70);
      grad.addColorStop(0, line('cyan', 0));
      grad.addColorStop(0.5, line('cyan', 0.16));
      grad.addColorStop(1, line('cyan', 0));
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y - 70);
      ctx.lineTo(x, y + 70);
      ctx.stroke();
    }

    // Drifting engineering tokens
    ctx.font = '600 12px "JetBrains Mono", monospace';
    tokens.forEach((tk) => {
      tk.y -= tk.speed;
      tk.x += tk.drift;
      if (tk.y < -24) { tk.y = H + 24; tk.x = Math.random() * W; }
      if (tk.x < -60) tk.x = W + 40;
      if (tk.x > W + 40) tk.x = -60;
      ctx.fillStyle = line(tk.color, 0.20 + 0.08 * Math.sin(t * 0.001 + tk.y * 0.01));
      ctx.fillText(tk.text, tk.x, tk.y);
    });
  }

  function drawInnovation(t, a, p) {
    if (a < 0.01) return;
    const line = (col, alpha) => `rgba(${p[col]}, ${alpha * a * p.scale})`;
    const cx = W * 0.80, cy = H * 0.32;

    // Rotating orbital rings
    for (let i = 0; i < 4; i++) {
      const rx = 90 + i * 72;
      const ry = rx * 0.56;
      const rot = t * 0.00008 * (i % 2 ? -1 : 1) + i * 0.5;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.strokeStyle = line(i % 2 ? 'violet' : 'cyan', 0.14 - i * 0.02);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      const angle = t * 0.00045 * (i % 2 ? -1 : 1) + i;
      ctx.fillStyle = line(i % 2 ? 'emerald' : 'cyan', 0.65);
      ctx.beginPath();
      ctx.arc(Math.cos(angle) * rx, Math.sin(angle) * ry, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Constellation links
    stars.forEach((s) => {
      s.x += s.vx;
      s.y += s.vy;
      if (s.x < W * 0.38 || s.x > W + 20) s.vx *= -1;
      if (s.y < 20 || s.y > H - 20) s.vy *= -1;
      const glow = 0.45 + 0.55 * Math.sin(t * 0.0014 + s.phase);
      ctx.fillStyle = line('emerald', 0.42 * glow);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });
    for (let i = 0; i < stars.length; i++) {
      for (let j = i + 1; j < stars.length; j++) {
        const dx = stars[i].x - stars[j].x;
        const dy = stars[i].y - stars[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < 150) {
          ctx.strokeStyle = line('cyan', 0.16 * (1 - dist / 150));
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(stars[i].x, stars[i].y);
          ctx.lineTo(stars[j].x, stars[j].y);
          ctx.stroke();
        }
      }
    }
  }

  function drawFrame(now) {
    if (!ctx) return;
    if (!reducedMotion) {
      Object.keys(weights).forEach((k) => {
        weights[k] += ((k === activeMode ? 1 : 0) - weights[k]) * 0.06;
      });
    } else {
      Object.keys(weights).forEach((k) => { weights[k] = k === activeMode ? 1 : 0; });
    }
    ctx.clearRect(0, 0, W, H);
    const p = palette();
    drawT24(now, weights.t24, p);
    drawDev(now, weights.dev, p);
    drawInnovation(now, weights.innovation, p);
  }

  function loop(now) {
    if (document.hidden) { rafId = null; return; }
    if (now - lastFrame > 32) {
      lastFrame = now;
      drawFrame(now);
    }
    rafId = requestAnimationFrame(loop);
  }

  function updateAmbientMode() {
    const probe = window.scrollY + window.innerHeight * 0.44;
    const sections = $$('section[data-ambient]');
    let mode = 't24';
    for (const s of sections) {
      if (s.offsetTop <= probe) mode = s.dataset.ambient;
    }
    setAmbientMode(mode);
  }

  if (canvas && ctx) {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (reducedMotion) return;
      if (!document.hidden && !rafId) rafId = requestAnimationFrame(loop);
      if (document.hidden && rafId) { cancelAnimationFrame(rafId); rafId = null; }
    });
    if (!reducedMotion) rafId = requestAnimationFrame(loop);
    updateAmbientMode();
    window.addEventListener('scroll', updateAmbientMode, { passive: true });
  }

  /* ---------- Hero telemetry badge rotator ---------- */
  const statusBadge = $('#statusBadge');
  const statusText = $('#statusText');
  const statusMessages = [
    'Core Banking Systems | 99.9%+ High Availability',
    'Temenos IRIS | REST & OData API Integration',
    'OFS & Payment Switches | Real-Time GL Posting',
    'Open to Core Banking & FinTech Engineering Roles'
  ];
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let statusIndex = 0;
  let statusTimer;
  let statusSwapTimer;

  function showStatus(index) {
    if (!statusText) return;
    statusIndex = (index + statusMessages.length) % statusMessages.length;
    const update = () => {
      statusText.textContent = statusMessages[statusIndex];
      statusText.classList.remove('is-updating');
    };
    clearTimeout(statusSwapTimer);
    if (motionQuery.matches) {
      update();
      return;
    }
    statusText.classList.add('is-updating');
    statusSwapTimer = setTimeout(update, 250);
  }

  function restartStatusTimer() {
    clearInterval(statusTimer);
    if (motionQuery.matches) return;
    statusTimer = setInterval(() => {
      if (!document.hidden) showStatus(statusIndex + 1);
    }, 4000);
  }

  statusBadge?.addEventListener('click', () => {
    showStatus(statusIndex + 1);
    restartStatusTimer();
  });
  restartStatusTimer();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearInterval(statusTimer);
    else restartStatusTimer();
  });
  motionQuery.addEventListener?.('change', restartStatusTimer);

  /* ---------- Visitor tracking via Render File IO API ---------- */
  function initVisitorTracking() {
    const badge = $('#visitorCount');
    const totalEl = $('#visitorTotal');
    const flagsEl = $('#visitorFlags');
    if (!badge || !totalEl) return;

    const isLocal = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    const meta = $('meta[name="tracking-api"]')?.content || '';
    const apiBase = isLocal ? '' : meta.replace(/\/+$/, '');
    if (!isLocal && !apiBase) return;

    const renderStats = (data) => {
      if (!Number.isFinite(data?.count)) return;
      totalEl.textContent = data.count.toLocaleString();
      badge.hidden = false;
      if (!flagsEl || !Array.isArray(data.countries)) return;
      flagsEl.replaceChildren(...data.countries.slice(0, 12).map((entry) => {
        const count = Number(entry.count) || 0;
        const label = entry.country || entry.code || 'Unknown';
        const span = document.createElement('span');
        span.className = 'visitor-flag';
        span.textContent = entry.flag || '🌐';
        span.title = `${label} · ${count}`;
        span.setAttribute('role', 'img');
        span.setAttribute('aria-label', `${label}: ${count} ${count === 1 ? 'visit' : 'visits'}`);
        return span;
      }));
    };

    const postVisit = async (page) => {
      const res = await fetch(`${apiBase}/api/visit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ page })
      });
      if (!res.ok) return false;
      renderStats(await res.json());
      return true;
    };

    const readStats = () => fetch(`${apiBase}/api/visitors`, { cache: 'no-store' })
      .then((res) => res.ok && res.json().then(renderStats));

    const visitKey = 'sg-visit-logged';
    const alreadyLogged = () => {
      try { return sessionStorage.getItem(visitKey) === '1'; } catch { return false; }
    };
    const markLogged = () => {
      try { sessionStorage.setItem(visitKey, '1'); } catch { /* storage blocked */ }
    };

    // Log once per tab (server dedupes by IP/window too); refreshes and section
    // navigation only read the current total. The local server already logs HTML.
    const initial = isLocal
      ? readStats()
      : alreadyLogged()
        ? readStats()
        : postVisit(`${location.pathname}${location.hash}`).then((ok) => { if (ok) markLogged(); });
    initial.catch(() => {
      /* Render may be spinning up from a cold start; page stays usable */
    });
  }
  initVisitorTracking();

  /* ---------- Misc ---------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Ensure icons render whether Lucide CDN resolved before or after this script
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderIcons);
  } else {
    renderIcons();
  }
  window.addEventListener('load', () => {
    if (!$$('svg.lucide').length) renderIcons();
  });
})();
