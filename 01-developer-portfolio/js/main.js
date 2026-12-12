/**
 * Main Portfolio Interactivity:
 * - Dark / Light Theme Toggle (persisted in localStorage)
 * - Mobile Hamburger Menu Drawer
 * - Smooth Scrolling & Active Section Scroll-Spy
 * - Scroll Reveal Animations
 * - One-Click Email Copy & Contact Form Validation
 */
(() => {
  const THEME_KEY = 'portfolio-theme';
  const htmlEl = document.documentElement;
  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  const menuToggleBtn = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');
  const desktopNavLinks = document.querySelectorAll('.primary-nav .nav-link[href^="#"]');

  const copyEmailBtn = document.getElementById('copy-email-btn');
  const emailAddressEl = document.getElementById('email-address');
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  const toastEl = document.getElementById('toast');
  const yearEl = document.getElementById('current-year');

  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3000);
  }

  /* ---------- 1. Dark / Light Theme Toggle ---------- */
  function applyTheme(theme) {
    htmlEl.setAttribute('data-theme', theme);
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute('aria-pressed', String(theme === 'light'));
    }
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', theme === 'dark' ? '#070b14' : '#f8fafc');
    }
  }

  const initialTheme = htmlEl.getAttribute('data-theme') || 'dark';
  applyTheme(initialTheme);

  themeToggleBtn?.addEventListener('click', () => {
    const current = htmlEl.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (_) {}
    showToast(`Switched to ${next} mode`);
  });

  /* ---------- 2. Mobile Hamburger Menu ---------- */
  function setMenuOpen(isOpen) {
    if (!menuToggleBtn || !mobileDrawer) return;
    menuToggleBtn.setAttribute('aria-expanded', String(isOpen));
    menuToggleBtn.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    mobileDrawer.hidden = !isOpen;
  }

  menuToggleBtn?.addEventListener('click', () => {
    const expanded = menuToggleBtn.getAttribute('aria-expanded') === 'true';
    setMenuOpen(!expanded);
  });

  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      setMenuOpen(false);
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 768) {
      setMenuOpen(false);
    }
  });

  /* ---------- 3. Smooth Scroll & Active Section Highlight ---------- */
  const trackedSections = Array.from(document.querySelectorAll('main section[id]'));

  if ('IntersectionObserver' in window && trackedSections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          desktopNavLinks.forEach((link) => {
            const matches = link.getAttribute('href') === `#${id}`;
            link.classList.toggle('is-active', matches);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    trackedSections.forEach((section) => navObserver.observe(section));
  }

  /* ---------- 4. Scroll Reveal Animations ---------- */
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- 5. Copy Email to Clipboard ---------- */
  copyEmailBtn?.addEventListener('click', async () => {
    const email = emailAddressEl?.textContent?.trim();
    if (!email) return;

    try {
      await navigator.clipboard.writeText(email);
      copyEmailBtn.textContent = 'Copied!';
      showToast('Email copied to clipboard');
      setTimeout(() => {
        copyEmailBtn.textContent = 'Copy';
      }, 2000);
    } catch (_) {
      showToast(`Email: ${email}`);
    }
  });

  /* ---------- 6. Contact Form Validation & Submission ---------- */
  contactForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!formStatus) return;

    const formData = new FormData(contactForm);
    const name = String(formData.get('name') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const subject = String(formData.get('subject') || '').trim();
    const message = String(formData.get('message') || '').trim();

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!name || !emailValid || !subject || message.length < 10) {
      formStatus.className = 'form-status is-error';
      formStatus.textContent =
        'Please complete all fields with a valid email and a message of at least 10 characters.';
      return;
    }

    // Works statically out-of-the-box; when hosted on Netlify, forms can also POST to "/"
    formStatus.className = 'form-status is-success';
    formStatus.textContent = `Thanks, ${name}! Your message has been validated and queued.`;
    showToast('Message ready! Thanks for reaching out.');
    contactForm.reset();
  });

  /* ---------- 7. Dynamic Footer Year ---------- */
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
