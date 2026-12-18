(() => {
  'use strict';

  const today = new Date();
  const year = document.getElementById('year');
  if (year) year.textContent = today.getFullYear();

  // The résumé gives March 2023 as the start month, without an exact day.
  const totalMonths = Math.max(0, (today.getFullYear() - 2023) * 12 + today.getMonth() - 2);
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const experience = `${years} ${years === 1 ? 'year' : 'years'}${months ? ` and ${months} ${months === 1 ? 'month' : 'months'}` : ''}`;
  document.querySelectorAll('[data-experience]').forEach((element) => {
    element.textContent = experience;
  });

  // Keep content visible when motion is reduced or observers are unavailable.
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reducedMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });

    document.querySelectorAll('.section-heading, .project, .experience-intro, .role, .skill-group, .education-layout, .contact-inner').forEach((element) => {
      if (element.getBoundingClientRect().top >= window.innerHeight) {
        element.classList.add('will-reveal');
        observer.observe(element);
      }
    });
  }

  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('mobileMenu');
  if (!toggle || !menu) return;

  const setMenuOpen = (open) => {
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };

  toggle.addEventListener('click', () => setMenuOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenuOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false);
      toggle.focus();
    }
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 680) setMenuOpen(false);
  });
})();
