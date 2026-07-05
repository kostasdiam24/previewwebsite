(() => {
  'use strict';

  /* ---------------------------------------------------------------------
     Header: scroll state + active link tracking
  --------------------------------------------------------------------- */
  const header = document.getElementById('siteHeader');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = [...document.querySelectorAll('main section[id]')];

  const onScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 20);
  };
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if ('IntersectionObserver' in window && sections.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute('id');
        navLinks.forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sections.forEach((section) => navObserver.observe(section));
  }

  /* ---------------------------------------------------------------------
     Mobile nav toggle
  --------------------------------------------------------------------- */
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');

  const closeNav = () => {
    mainNav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  navToggle.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  mainNav.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeNav));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeNav();
  });

  /* ---------------------------------------------------------------------
     Scroll reveal animations
  --------------------------------------------------------------------- */
  const revealTargets = document.querySelectorAll('.reveal, .bar-chart');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    revealTargets.forEach((el) => revealObserver.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------------------------------------------------------------------
     Live "open now" clock — the shop is open 24/7, so this always reads
     open, but the ticking clock reinforces the always-on promise.
  --------------------------------------------------------------------- */
  const clockNum = document.getElementById('clockNum');
  const clockLabel = document.getElementById('clockLabel');
  const statusDot = document.getElementById('statusDot');
  const statusText = document.getElementById('statusText');

  const updateClock = () => {
    try {
      const now = new Date();
      const formatter = new Intl.DateTimeFormat('el-GR', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: 'Europe/Athens'
      });
      if (clockNum) clockNum.textContent = formatter.format(now);
      if (clockLabel) clockLabel.textContent = 'ώρα Πάτρας';
      if (statusText) statusText.textContent = 'Ανοιχτά τώρα';
      if (statusDot) statusDot.style.background = 'var(--color-sage)';
    } catch (err) {
      if (clockNum) clockNum.textContent = '24/7';
    }
  };
  updateClock();
  setInterval(updateClock, 30000);

  /* ---------------------------------------------------------------------
     Menu tabs
  --------------------------------------------------------------------- */
  const tabs = document.querySelectorAll('.menu-tab');
  const panels = document.querySelectorAll('.menu-grid');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;

      tabs.forEach((t) => {
        t.classList.toggle('is-active', t === tab);
        t.setAttribute('aria-selected', String(t === tab));
      });

      panels.forEach((panel) => {
        const match = panel.dataset.panel === target;
        panel.hidden = !match;
        if (match) {
          panel.querySelectorAll('.menu-item').forEach((item, i) => {
            item.classList.remove('is-visible');
            // restart reveal animation for freshly shown items
            requestAnimationFrame(() => {
              setTimeout(() => item.classList.add('is-visible'), i * 40);
            });
          });
        }
      });
    });
  });

  /* ---------------------------------------------------------------------
     Testimonial carousel dots
  --------------------------------------------------------------------- */
  const track = document.getElementById('testimonialTrack');
  const dotsWrap = document.getElementById('testimonialDots');

  if (track && dotsWrap) {
    const cards = [...track.children];

    cards.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.setAttribute('aria-label', `Κριτική ${i + 1}`);
      if (i === 0) dot.classList.add('is-active');
      dot.addEventListener('click', () => {
        cards[i].scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
      });
      dotsWrap.appendChild(dot);
    });

    const dots = [...dotsWrap.children];

    if ('IntersectionObserver' in window) {
      const dotObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const idx = cards.indexOf(entry.target);
          if (entry.isIntersecting && idx > -1) {
            dots.forEach((d, i) => d.classList.toggle('is-active', i === idx));
          }
        });
      }, { root: track, threshold: 0.6 });

      cards.forEach((card) => dotObserver.observe(card));
    }
  }

  /* ---------------------------------------------------------------------
     Contact form — client-side only demo submission
  --------------------------------------------------------------------- */
  const form = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  const formSubmit = document.getElementById('formSubmit');

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      if (!form.checkValidity()) {
        formStatus.textContent = 'Συμπλήρωσε όλα τα πεδία σωστά, σε παρακαλούμε.';
        formStatus.style.color = '#b5533f';
        return;
      }

      formSubmit.disabled = true;
      formSubmit.textContent = 'Αποστολή...';

      // Simulated network delay — replace with a real fetch() call to your
      // backend/API endpoint when one is available.
      setTimeout(() => {
        formStatus.style.color = 'var(--color-sage-dark)';
        formStatus.textContent = 'Ευχαριστούμε! Το μήνυμά σου στάλθηκε.';
        formSubmit.disabled = false;
        formSubmit.textContent = 'Αποστολή μηνύματος';
        form.reset();
      }, 900);
    });
  }

  /* ---------------------------------------------------------------------
     Smooth-scroll for in-page anchor links (fallback for older browsers)
  --------------------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* ---------------------------------------------------------------------
     Footer year
  --------------------------------------------------------------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

})();
