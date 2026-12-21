(() => {
  'use strict';

  const today = new Date();
  const year = document.getElementById('year');
  if (year) year.textContent = today.getFullYear();

  const email = document.getElementById('contact-email');
  const copyEmail = document.getElementById('copy-email');
  const copyStatus = document.querySelector('.copy-status');
  if (email && copyEmail && copyStatus) {
    let clearStatus;
    copyEmail.hidden = false;
    copyEmail.addEventListener('click', async () => {
      clearTimeout(clearStatus);
      copyStatus.textContent = '';
      try {
        await navigator.clipboard.writeText(email.textContent.trim());
        copyStatus.textContent = 'Email copied';
      } catch {
        // Leave the address selected for manual copying if clipboard access is blocked.
        window.getSelection()?.selectAllChildren(email);
        copyStatus.textContent = 'Copy the selected address manually';
      }
      clearStatus = setTimeout(() => { copyStatus.textContent = ''; }, 3500);
    });
  }

  // Count completed months. The last month of a past role counts in full.
  const monthIndex = (value) => {
    const [year, month] = value.split('-').map(Number);
    return year * 12 + month - 1;
  };
  const currentMonth = today.getFullYear() * 12 + today.getMonth();
  const formatDuration = (totalMonths) => {
    const years = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;
    const parts = [];
    if (years) parts.push(`${years} ${years === 1 ? 'year' : 'years'}`);
    if (months) parts.push(`${months} ${months === 1 ? 'month' : 'months'}`);
    return parts.join(' and ') || 'Less than a month';
  };

  let experienceMonths = 0;
  document.querySelectorAll('[data-employment-start]').forEach((entry) => {
    const { employmentStart, employmentEnd } = entry.dataset;
    const until = employmentEnd ? Math.min(currentMonth, monthIndex(employmentEnd) + 1) : currentMonth;
    const months = Math.max(0, until - monthIndex(employmentStart));
    entry.querySelector('[data-employment-duration]').textContent = formatDuration(months);
    experienceMonths += months;
  });
  document.querySelectorAll('[data-experience]').forEach((element) => {
    element.textContent = formatDuration(experienceMonths);
  });

  // Keep content visible when motion is reduced or observers are unavailable.
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reducedMotion && 'IntersectionObserver' in window) {
    const belowFold = new WeakSet();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting || entry.boundingClientRect.bottom <= 0) {
          if (entry.isIntersecting && belowFold.has(entry.target)) entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        } else {
          belowFold.add(entry.target);
        }
      });
    }, { threshold: 0.08 });

    document.querySelectorAll('.section-heading, .project, .experience-intro, .career-entry, .skill-group, .education-layout, .contact-inner')
      .forEach(element => observer.observe(element));
  }

  const impactStrip = document.querySelector('.impact-strip');
  const impactNumbers = [...document.querySelectorAll('.impact-number[data-count]')];
  const animateImpactNumbers = () => {
    const duration = 1200;
    const startTime = performance.now();
    const update = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      impactNumbers.forEach((number) => {
        const target = Number(number.dataset.count);
        const value = Math.round(target * eased) + (number.dataset.suffix || '');
        if (number.textContent !== value) number.textContent = value;
      });
      if (progress < 1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
  };
  if (impactStrip && impactNumbers.length && !reducedMotion && 'IntersectionObserver' in window) {
    const impactObserver = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      animateImpactNumbers();
      impactObserver.unobserve(impactStrip);
    }, { threshold: 0.35 });
    impactObserver.observe(impactStrip);
  }

  const personalProjectsSection = document.getElementById('personal-projects');
  const personalProjectGrid = document.getElementById('personalProjectGrid');
  const personalProjects = Array.isArray(window.PERSONAL_AUTOMATION_PROJECTS) ? window.PERSONAL_AUTOMATION_PROJECTS : [];
  const verifiedPersonalProjects = personalProjects.filter((project) => (
    typeof project.repository === 'string'
    && project.repository.startsWith('https://github.com/anil843324/')
    && typeof project.title === 'string'
    && typeof project.description === 'string'
  ));
  const escapeProjectText = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[character]));
  const projectIcon = (type) => ({
    ui: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="15" rx="1" /><path d="M3 8h18M7 6h.01M10 6h.01M12 21h0" /></svg>',
    api: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h10M7 12h10M7 17h6M4 4h16v16H4z" /></svg>',
    cicd: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7-4 5 4 5M17 7l4 5-4 5M14 4l-4 16" /></svg>'
  }[type] || '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v16H4z" /></svg>');
  if (personalProjectsSection && personalProjectGrid && verifiedPersonalProjects.length) {
    personalProjectGrid.innerHTML = verifiedPersonalProjects.map((project) => {
      const features = Array.isArray(project.features) && project.features.length
        ? '<ul class="personal-project-features">' + project.features.map((feature) => '<li>' + escapeProjectText(feature) + '</li>').join('') + '</ul>'
        : '';
      const tags = Array.isArray(project.tags) && project.tags.length
        ? '<ul class="personal-project-tags">' + project.tags.map((tag) => '<li>' + escapeProjectText(tag) + '</li>').join('') + '</ul>'
        : '';
      const optionalLinks = [
        project.reportUrl ? '<a href="' + escapeProjectText(project.reportUrl) + '" target="_blank" rel="noopener noreferrer">Test report<span class="sr-only"> (opens in a new tab)</span></a>' : '',
        project.workflowUrl ? '<a href="' + escapeProjectText(project.workflowUrl) + '" target="_blank" rel="noopener noreferrer">Workflow<span class="sr-only"> (opens in a new tab)</span></a>' : ''
      ].join('');
      return '<article class="personal-project-card"><div class="personal-project-icon">' + projectIcon(project.icon) + '</div><h3>' + escapeProjectText(project.title) + '</h3><p>' + escapeProjectText(project.description) + '</p>' + features + tags + '<div class="personal-project-actions"><a class="personal-project-github" href="' + escapeProjectText(project.repository) + '" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 19c-4.5 1.4-4.5-2.2-6.3-2.7m12.6 5.4v-3.5a3.1 3.1 0 0 0-.9-2.4c3-.3 6.1-1.5 6.1-6.8a5.3 5.3 0 0 0-1.4-3.6 4.9 4.9 0 0 0-.1-3.5s-1.1-.4-3.7 1.4a12.8 12.8 0 0 0-6.7 0C6 1.5 4.9 1.9 4.9 1.9a4.9 4.9 0 0 0-.1 3.5 5.3 5.3 0 0 0-1.4 3.6c0 5.3 3.1 6.5 6.1 6.8a3.1 3.1 0 0 0-.9 2.4v3.5" /></svg><span>GitHub</span><span class="sr-only"> (opens in a new tab)</span></a>' + optionalLinks + '</div></article>';
    }).join('');
    personalProjectsSection.hidden = false;
  }

  const header = document.querySelector('.site-header');
  const navigation = header?.querySelector('.nav');
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('mobileMenu');
  const dropdown = navigation?.querySelector('.nav-dropdown');
  const labToggle = navigation?.querySelector('.nav-lab-toggle');
  const reducedMotionPreference = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!header || !navigation || !toggle || !menu || !dropdown || !labToggle) return;

  const setMenuOpen = (open) => {
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    if (!open) setLabOpen(false);
  };
  const setLabOpen = (open) => {
    dropdown.classList.toggle('is-open', open);
    labToggle.setAttribute('aria-expanded', String(open));
  };
  const closeNavigation = () => {
    setLabOpen(false);
    setMenuOpen(false);
  };

  toggle.addEventListener('click', () => setMenuOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  let previewingLab = false;
  dropdown.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' && window.innerWidth > 780 && !dropdown.classList.contains('is-open')) {
      previewingLab = true;
      setLabOpen(true);
    }
  });
  dropdown.addEventListener('pointerleave', () => {
    if (previewingLab && !dropdown.contains(document.activeElement)) setLabOpen(false);
    previewingLab = false;
  });
  dropdown.addEventListener('focusout', event => {
    if (!dropdown.contains(event.relatedTarget)) setLabOpen(false);
  });
  labToggle.addEventListener('click', () => {
    setLabOpen(previewingLab || !dropdown.classList.contains('is-open'));
    previewingLab = false;
  });
  labToggle.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setLabOpen(true);
      dropdown.querySelector('a')?.focus();
    }
  });
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeNavigation();
  });
  document.addEventListener('click', (event) => {
    if (!navigation.contains(event.target)) closeNavigation();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const wasOpen = toggle.getAttribute('aria-expanded') === 'true';
    const labWasOpen = labToggle.getAttribute('aria-expanded') === 'true';
    closeNavigation();
    if (wasOpen) toggle.focus();
    else if (labWasOpen) labToggle.focus();
  });
  window.matchMedia('(max-width: 780px)').addEventListener('change', closeNavigation);

  const sectionLinks = [...navigation.querySelectorAll('[data-nav-section]')];
  let activeSection;
  const setActiveSection = (id) => {
    if (activeSection === id) return;
    activeSection = id;
    sectionLinks.forEach((link) => {
      const active = link.dataset.navSection === id;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  };
  const trackedSections = sectionLinks.map((link) => ({ link, section: document.getElementById(link.dataset.navSection) })).filter(({ section }) => section);
  const updateActiveSection = () => {
    if (!trackedSections.length) return;
    if (window.scrollY <= 0) {
      setActiveSection(undefined);
      return;
    }
    // On tall screens Contact reaches the bottom before it can reach the marker.
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1) {
      setActiveSection('contact');
      return;
    }
    const marker = 150;
    let current;
    trackedSections.forEach(({ link, section }) => {
      const bounds = section.getBoundingClientRect();
      if (bounds.top <= marker && bounds.bottom > marker) current = link.dataset.navSection;
    });
    setActiveSection(current);
  };
  const updateHeader = () => {
    updateActiveSection();
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  window.addEventListener('scroll', updateHeader, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(updateHeader).observe(document.documentElement);
  else window.addEventListener('resize', updateHeader);
  window.addEventListener('pageshow', event => {
    if (event.persisted || location.hash) updateHeader();
  });

  navigation.querySelectorAll('a[href*="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const destination = new URL(link.href, window.location.href);
      const normaliseDocumentPath = (path) => path.replace(/\/index[.]html$/i, '/');
      if (normaliseDocumentPath(destination.pathname) !== normaliseDocumentPath(window.location.pathname) || !destination.hash) return;
      const target = document.querySelector(destination.hash);
      if (!target) return;
      event.preventDefault();
      // Resolve all section heights before calculating a long smooth scroll.
      target.closest('main')?.classList.add('anchor-navigation');
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: reducedMotionPreference ? 'auto' : 'smooth', block: 'start' });
      window.history.pushState(null, '', destination.hash);
      setActiveSection(link.dataset.navSection);
    });
  });
})();
