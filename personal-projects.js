(() => {
  'use strict';

  // Only entries with a verified public repository URL are rendered on the portfolio.
  // Optional fields supported by the card component: description, features, tags,
  // reportUrl, and workflowUrl.
  window.PERSONAL_AUTOMATION_PROJECTS = Object.freeze([
    Object.freeze({ category: 'Playwright UI Automation Framework', icon: 'ui' }),
    Object.freeze({ category: 'Playwright API Automation Framework', icon: 'api' }),
    Object.freeze({ category: 'CI/CD Test Automation', icon: 'cicd' })
  ]);
})();
