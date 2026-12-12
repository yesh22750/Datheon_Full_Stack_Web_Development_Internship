/**
 * Featured Projects Data, Category Filtering & Accessible Modal Controller
 */
(() => {
  const PROJECTS = [
    {
      id: 'skypulse-weather-telemetry',
      title: 'SkyPulse — Live Weather Telemetry',
      category: 'fullstack',
      categoryLabel: 'Full-Stack',
      year: '2026',
      image: 'assets/images/project-1.svg',
      imageAlt: 'SkyPulse live weather telemetry dashboard mockup',
      shortDescription:
        'Real-time global city weather dashboard with humidity, wind, pressure, dynamic sky gradients, and 5-day forecast.',
      fullDescription:
        'Built a live weather telemetry app powered by Async/Await Fetch API with OpenWeatherMap support, keyless live Open-Meteo telemetry, dynamic weather-driven background gradients, and 5-day forecast cards.',
      highlights: [
        'Implemented asynchronous fetch() calls with try-catch error handling for invalid cities and network errors.',
        'Dynamically shifts atmospheric background gradients for sunny, cloudy, rainy, snowy, and nighttime states.',
        'Generated 5-day temperature forecast cards using Array.map() inside a responsive CSS Flexbox layout.'
      ],
      tech: ['HTML5', 'CSS Flexbox', 'ES6+ Async/Await', 'Fetch API', 'OpenWeatherMap'],
      liveUrl: 'https://yesh22750.github.io/Datheon_Full_Stack_Web_Development_Internship/03-weather-telemetry-app/',
      repoUrl: 'https://github.com/yesh22750/Datheon_Full_Stack_Web_Development_Internship/tree/main/03-weather-telemetry-app'
    },
    {
      id: 'taskflow-productivity',
      title: 'TaskFlow — Productivity & Task App',
      category: 'fullstack',
      categoryLabel: 'Full-Stack',
      year: '2026',
      image: 'assets/images/project-2.svg',
      imageAlt: 'TaskFlow productivity and task management interface',
      shortDescription:
        'Full CRUD task manager with Work/Personal/Study categories, due dates, drag-and-drop ordering, and localStorage.',
      fullDescription:
        'Designed and built a persistent task management workspace with complete Create, Read, Update, and Delete workflows, status/category/search filtering, and smooth completion animations.',
      highlights: [
        'Managed application state cleanly with saveToLocalStorage() and loadFromLocalStorage() persistence helpers.',
        'Added HTML5 drag-and-drop reordering alongside live status tabs (All, Active, Completed) and instant search.',
        'Built accessible Edit Task modals, overdue date indicators, and animated task completion feedback.'
      ],
      tech: ['HTML5', 'CSS3 Transitions', 'ES6+ JavaScript', 'localStorage API', 'Drag & Drop'],
      liveUrl: 'https://yesh22750.github.io/Datheon_Full_Stack_Web_Development_Internship/02-taskflow-app/',
      repoUrl: 'https://github.com/yesh22750/Datheon_Full_Stack_Web_Development_Internship/tree/main/02-taskflow-app'
    },
    {
      id: 'developer-portfolio-showcase',
      title: 'Personal Developer Portfolio',
      category: 'frontend',
      categoryLabel: 'Frontend',
      year: '2026',
      image: 'assets/images/project-3.svg',
      imageAlt: 'Personal Developer Portfolio dark and light theme UI showcase',
      shortDescription:
        'Mobile-first responsive developer portfolio with dark/light theme toggle, hamburger drawer, and printable CV.',
      fullDescription:
        'Constructed a semantic HTML5 and modern CSS3 portfolio featuring responsive Grid/Flexbox layouts, zero-flash theme switching, scroll-spy navigation, and interactive project case-study modals.',
      highlights: [
        'Implemented dark/light theme persistence in localStorage and WCAG-friendly keyboard modal focus management.',
        'Built a dedicated print-optimized resume page (@media print) for one-click PDF export.',
        'Configured mobile-first breakpoints and smooth IntersectionObserver scroll-reveal transitions.'
      ],
      tech: ['HTML5', 'CSS3 Grid/Flexbox', 'ES6+ Modules', 'Accessibility', 'Responsive UI'],
      liveUrl: 'https://yesh22750.github.io/Datheon_Full_Stack_Web_Development_Internship/01-developer-portfolio/',
      repoUrl: 'https://github.com/yesh22750/Datheon_Full_Stack_Web_Development_Internship/tree/main/01-developer-portfolio'
    },
    {
      id: 'datheon-internship-hub',
      title: 'Datheon Internship Hub & CI/CD',
      category: 'cloud',
      categoryLabel: 'Cloud & DevOps',
      year: '2026',
      image: 'assets/images/project-4.svg',
      imageAlt: 'GitHub Actions automated deployment pipeline visualizer',
      shortDescription:
        'Multi-project static showcase hub with automated GitHub Actions deployment to GitHub Pages, Vercel, and Netlify.',
      fullDescription:
        'Organized all internship deliverables into a unified repository with a root launchpad hub and automated GitHub Pages deployment workflows.',
      highlights: [
        'Configured GitHub Actions static site deployment workflows on every push to main.',
        'Added ready-to-use vercel.json and netlify.toml static hosting configurations.',
        'Unified all three web apps under a clean root showcase hub with zero build dependencies.'
      ],
      tech: ['GitHub Actions', 'GitHub Pages', 'Vercel', 'Netlify', 'Git'],
      liveUrl: 'https://yesh22750.github.io/Datheon_Full_Stack_Web_Development_Internship/',
      repoUrl: 'https://github.com/yesh22750/Datheon_Full_Stack_Web_Development_Internship'
    }
  ];

  const gridEl = document.getElementById('projects-grid');
  const filterButtons = document.querySelectorAll('.filter-btn');

  // Modal elements
  const modal = document.getElementById('project-modal');
  const modalCloseBtn = document.getElementById('modal-close');
  const modalImage = document.getElementById('modal-image');
  const modalCategory = document.getElementById('modal-category');
  const modalYear = document.getElementById('modal-year');
  const modalTitle = document.getElementById('modal-title');
  const modalSummary = document.getElementById('modal-summary');
  const modalHighlights = document.getElementById('modal-highlights');
  const modalTech = document.getElementById('modal-tech');
  const modalLiveLink = document.getElementById('modal-live-link');
  const modalRepoLink = document.getElementById('modal-repo-link');

  let lastFocusedElement = null;

  function createProjectCard(project) {
    const card = document.createElement('article');
    card.className = 'project-card card';
    card.dataset.category = project.category;

    const thumb = document.createElement('div');
    thumb.className = 'project-thumb';

    const img = document.createElement('img');
    img.src = project.image;
    img.alt = project.imageAlt;
    img.loading = 'lazy';

    const badge = document.createElement('span');
    badge.className = 'project-badge';
    badge.textContent = `${project.categoryLabel} · ${project.year}`;

    thumb.append(img, badge);

    const body = document.createElement('div');
    body.className = 'project-body';

    const title = document.createElement('h3');
    title.className = 'project-title';
    title.textContent = project.title;

    const summary = document.createElement('p');
    summary.className = 'project-summary';
    summary.textContent = project.shortDescription;

    const techList = document.createElement('ul');
    techList.className = 'project-tech';
    project.tech.slice(0, 4).forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      techList.appendChild(li);
    });

    const actions = document.createElement('div');
    actions.className = 'project-actions';

    const detailsBtn = document.createElement('button');
    detailsBtn.type = 'button';
    detailsBtn.className = 'btn btn-primary btn-sm';
    detailsBtn.textContent = 'View Case Study';
    detailsBtn.addEventListener('click', () => openProjectModal(project, detailsBtn));

    const repoLink = document.createElement('a');
    repoLink.href = project.repoUrl;
    repoLink.target = '_blank';
    repoLink.rel = 'noopener noreferrer';
    repoLink.className = 'btn btn-secondary btn-sm';
    repoLink.textContent = 'GitHub ↗';

    actions.append(detailsBtn, repoLink);
    body.append(title, summary, techList, actions);
    card.append(thumb, body);

    return card;
  }

  function renderProjects(filter = 'all') {
    if (!gridEl) return;
    gridEl.innerHTML = '';

    const filtered =
      filter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === filter);

    filtered.forEach((project) => {
      gridEl.appendChild(createProjectCard(project));
    });
  }

  function openProjectModal(project, triggerEl) {
    if (!modal) return;
    lastFocusedElement = triggerEl || document.activeElement;

    modalImage.src = project.image;
    modalImage.alt = project.imageAlt;
    modalCategory.textContent = project.categoryLabel;
    modalYear.textContent = project.year;
    modalTitle.textContent = project.title;
    modalSummary.textContent = project.fullDescription;

    modalHighlights.innerHTML = '';
    project.highlights.forEach((point) => {
      const li = document.createElement('li');
      li.textContent = point;
      modalHighlights.appendChild(li);
    });

    modalTech.innerHTML = '';
    project.tech.forEach((tag) => {
      const li = document.createElement('li');
      li.textContent = tag;
      modalTech.appendChild(li);
    });

    modalLiveLink.href = project.liveUrl;
    modalRepoLink.href = project.repoUrl;

    modal.hidden = false;
    document.body.classList.add('modal-open');
    modalCloseBtn?.focus();
  }

  function closeProjectModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  }

  // Filter click events
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderProjects(btn.dataset.filter || 'all');
    });
  });

  // Modal close handlers
  modalCloseBtn?.addEventListener('click', closeProjectModal);

  modal?.addEventListener('click', (event) => {
    if (event.target === modal) {
      closeProjectModal();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal && !modal.hidden) {
      closeProjectModal();
    }
  });

  // Initial render
  renderProjects('all');
})();
