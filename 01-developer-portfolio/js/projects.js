/**
 * Featured Projects Data, Category Filtering & Accessible Modal Controller
 */
(() => {
  const PROJECTS = [
    {
      id: 'cloudpulse-telemetry',
      title: 'CloudPulse Telemetry UI',
      category: 'fullstack',
      categoryLabel: 'Full-Stack',
      year: '2025',
      image: 'assets/images/project-1.svg',
      imageAlt: 'CloudPulse real-time observability dashboard mockup',
      shortDescription:
        'Real-time distributed tracing and latency analytics dashboard handling 50k+ streaming events per second.',
      fullDescription:
        'Built an end-to-end observability workspace that lets engineering teams inspect P95/P99 API latencies, trace bottlenecks across microservices, and configure anomaly alerts in real time.',
      highlights: [
        'Streamed live telemetry over WebSockets with ring-buffer state batching to maintain 60fps UI updates.',
        'Reduced initial JavaScript bundle size by 42% via route-level code splitting and CSS custom-property theming.',
        'Added keyboard-navigable flamegraphs and WCAG 2.1 AA compliant high-contrast chart palettes.'
      ],
      tech: ['TypeScript', 'React', 'Node.js', 'WebSockets', 'PostgreSQL', 'Redis'],
      liveUrl: 'https://example.com/cloudpulse',
      repoUrl: 'https://github.com/alexrivera/cloudpulse-ui'
    },
    {
      id: 'finscale-checkout',
      title: 'FinScale Billing & Portal',
      category: 'fullstack',
      categoryLabel: 'Full-Stack',
      year: '2024',
      image: 'assets/images/project-2.svg',
      imageAlt: 'FinScale multi-tenant SaaS billing portal interface',
      shortDescription:
        'Multi-tenant SaaS subscription engine, usage metering API, and self-serve customer invoice portal.',
      fullDescription:
        'Designed and shipped a resilient billing platform supporting tiered seats, metered API quotas, idempotent webhook processing, and instant PDF invoice exports.',
      highlights: [
        'Implemented idempotency keys and dead-letter retry queues to eliminate duplicate charge edge cases.',
        'Cut customer support billing tickets by 38% through a self-serve plan upgrade and tax-ID workflow.',
        'Achieved 99.98% API uptime across multi-region deployments with automated Playwright checkout tests.'
      ],
      tech: ['Next.js', 'Express', 'PostgreSQL', 'Stripe API', 'Docker', 'Playwright'],
      liveUrl: 'https://example.com/finscale',
      repoUrl: 'https://github.com/alexrivera/finscale-portal'
    },
    {
      id: 'aether-design-system',
      title: 'Aether UI Design System',
      category: 'frontend',
      categoryLabel: 'Frontend',
      year: '2024',
      image: 'assets/images/project-3.svg',
      imageAlt: 'Aether UI accessible component library showcase',
      shortDescription:
        'Zero-dependency accessible UI primitive kit with dark/light tokens, fluid grids, and interactive docs.',
      fullDescription:
        'Created a lightweight component system built on semantic HTML5, modern CSS Grid/Flexbox, and vanilla ES6+ behaviors for teams wanting speed without framework lock-in.',
      highlights: [
        'Zero runtime dependencies; under 8KB gzipped for all interactive primitives (modals, tabs, drawers, toasts).',
        'Scored 100/100 across Performance, Accessibility, Best Practices, and SEO in Google Lighthouse.',
        'Automated visual regression testing and token syncing from Figma variables to CSS custom properties.'
      ],
      tech: ['HTML5', 'CSS3', 'TailwindCSS', 'ES6+ Modules', 'Vitest', 'WCAG 2.1'],
      liveUrl: 'https://example.com/aether-ui',
      repoUrl: 'https://github.com/alexrivera/aether-ui'
    },
    {
      id: 'edgekit-deploy',
      title: 'EdgeKit Zero-Downtime CLI',
      category: 'cloud',
      categoryLabel: 'Cloud & DevOps',
      year: '2025',
      image: 'assets/images/project-4.svg',
      imageAlt: 'EdgeKit CI/CD deployment pipeline visualizer',
      shortDescription:
        'Automated preview environment orchestrator and edge cache invalidation tool for static & JAMstack apps.',
      fullDescription:
        'Engineered a developer CLI and GitHub Actions workflow suite that spins up ephemeral PR preview URLs, runs Lighthouse budgets, and deploys production builds atomically.',
      highlights: [
        'Cut average PR feedback loops from 11 minutes to under 90 seconds with incremental artifact caching.',
        'Integrated automated Core Web Vitals gates that block regressions before merging to main.',
        'Supports seamless multi-target deployment across Vercel, Netlify, and GitHub Pages.'
      ],
      tech: ['Node.js', 'GitHub Actions', 'Vercel', 'Netlify', 'Cloudflare', 'Bash'],
      liveUrl: 'https://example.com/edgekit',
      repoUrl: 'https://github.com/alexrivera/edgekit-cli'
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
