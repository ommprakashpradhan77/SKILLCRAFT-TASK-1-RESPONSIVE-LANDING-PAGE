/* ════════════════════════════════════════
   NEXUS — script.js
   Navigation & Scroll Interactions
════════════════════════════════════════ */

(function () {
  'use strict';

  /* ── ELEMENTS ── */
  const navbar      = document.getElementById('navbar');
  const hamburger   = document.getElementById('hamburger');
  const mobileMenu  = document.getElementById('mobileMenu');
  const mobileLinks = mobileMenu.querySelectorAll('a');
  const contactForm = document.getElementById('contactForm');

  /* ════════════════════════════════════════
     1. STICKY NAV — change style on scroll
  ════════════════════════════════════════ */
  let lastScrollY = window.scrollY;

  function handleNavScroll() {
    const currentScrollY = window.scrollY;

    /* Add .scrolled class after 60px */
    if (currentScrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    lastScrollY = currentScrollY;
  }

  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll(); // run once on load

  /* ════════════════════════════════════════
     2. ACTIVE NAV LINK — highlight current section
  ════════════════════════════════════════ */
  const sections   = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

  function setActiveLink() {
    let current = '';
    const scrollPos = window.scrollY + parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) + 10;

    sections.forEach(section => {
      if (section.offsetTop <= scrollPos) {
        current = section.id;
      }
    });

    navAnchors.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', setActiveLink, { passive: true });
  setActiveLink();

  // Inject active link styles dynamically
  const styleTag = document.createElement('style');
  styleTag.textContent = `
    .nav-links a.active {
      color: var(--text) !important;
    }
    .nav-links a.active::after {
      transform: translateX(-50%) scaleX(1) !important;
    }
  `;
  document.head.appendChild(styleTag);

  /* ════════════════════════════════════════
     3. HAMBURGER — mobile menu toggle
  ════════════════════════════════════════ */
  function openMobileMenu() {
    hamburger.classList.add('active');
    mobileMenu.classList.add('open');
    document.body.style.overflow = 'hidden';
    hamburger.setAttribute('aria-expanded', 'true');
  }

  function closeMobileMenu() {
    hamburger.classList.remove('active');
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
    hamburger.setAttribute('aria-expanded', 'false');
  }

  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.contains('active');
    isOpen ? closeMobileMenu() : openMobileMenu();
  });

  /* Close mobile menu when a link is clicked */
  mobileLinks.forEach(link => {
    link.addEventListener('click', closeMobileMenu);
  });

  /* Close on Escape key */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMobileMenu();
  });

  /* ════════════════════════════════════════
     4. SMOOTH SCROLL — all # anchors
  ════════════════════════════════════════ */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();

      const navHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 72;
      const targetTop = target.getBoundingClientRect().top + window.scrollY - navHeight;

      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    });
  });

  /* ════════════════════════════════════════
     5. SCROLL REVEAL — fade-in elements
  ════════════════════════════════════════ */
  const revealTargets = document.querySelectorAll(
    '.service-card, .work-item, .team-card, .about-box, .hero-stats .stat'
  );

  // Add reveal class to elements
  revealTargets.forEach(el => el.classList.add('reveal'));

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // Stagger siblings with a delay based on index within parent
          const siblings = Array.from(entry.target.parentElement.children);
          const idx = siblings.indexOf(entry.target);
          const delay = idx * 80;

          setTimeout(() => {
            entry.target.classList.add('visible');
          }, delay);

          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  revealTargets.forEach(el => revealObserver.observe(el));

  /* ════════════════════════════════════════
     6. SECTION HEADINGS REVEAL
  ════════════════════════════════════════ */
  const headingTargets = document.querySelectorAll('.section-heading, .section-label, .contact-sub, .about-text p');

  headingTargets.forEach(el => el.classList.add('reveal'));

  const headingObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          headingObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  headingTargets.forEach(el => headingObserver.observe(el));

  /* ════════════════════════════════════════
     7. NAV HOVER — magnetic effect on links
  ════════════════════════════════════════ */
  navAnchors.forEach(link => {
    link.addEventListener('mousemove', (e) => {
      const rect = link.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      link.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
    });
    link.addEventListener('mouseleave', () => {
      link.style.transform = '';
      link.style.transition = 'transform 0.4s ease';
    });
  });

  /* ════════════════════════════════════════
     8. CONTACT FORM — submission handler
  ════════════════════════════════════════ */
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const btn = contactForm.querySelector('button[type="submit"]');
      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const message = document.getElementById('message').value.trim();

      if (!name || !email || !message) {
        shakeForm(contactForm);
        return;
      }

      /* Simulate async send */
      btn.textContent = 'Sending…';
      btn.style.opacity = '0.7';
      btn.disabled = true;

      setTimeout(() => {
        btn.textContent = '✓ Message Sent!';
        btn.style.background = 'linear-gradient(135deg, #43e97b, #38f9d7)';
        btn.style.opacity = '1';
        contactForm.reset();

        setTimeout(() => {
          btn.textContent = 'Send Message →';
          btn.style.background = '';
          btn.disabled = false;
        }, 3500);
      }, 1400);
    });
  }

  function shakeForm(form) {
    form.style.animation = 'none';
    void form.offsetWidth; // reflow
    form.style.animation = 'shake 0.4s ease';

    const shakeStyle = document.createElement('style');
    shakeStyle.textContent = `
      @keyframes shake {
        0%,100% { transform: translateX(0); }
        20%      { transform: translateX(-8px); }
        40%      { transform: translateX(8px); }
        60%      { transform: translateX(-5px); }
        80%      { transform: translateX(5px); }
      }
    `;
    if (!document.getElementById('shake-style')) {
      shakeStyle.id = 'shake-style';
      document.head.appendChild(shakeStyle);
    }
  }

  /* ════════════════════════════════════════
     9. PARALLAX ORB — subtle mouse tracking
  ════════════════════════════════════════ */
  const orbs = document.querySelectorAll('.orb');

  document.addEventListener('mousemove', (e) => {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const dx = (e.clientX - cx) / cx;
    const dy = (e.clientY - cy) / cy;

    orbs.forEach((orb, i) => {
      const factor = (i + 1) * 10;
      orb.style.transform = `translate(${dx * factor}px, ${dy * factor}px)`;
    });
  });

  /* ════════════════════════════════════════
     10. NAV LINK — close mobile on resize
  ════════════════════════════════════════ */
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
      closeMobileMenu();
    }
  });

  console.log('%cNEXUS — built with precision ⚡', 'font-family:monospace;color:#00e5ff;font-size:14px;font-weight:bold;');

})();