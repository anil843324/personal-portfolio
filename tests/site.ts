import { test as base, expect, type Page } from '@playwright/test';

export const test = base.extend<{ browserErrors: void }>({
  browserErrors: [async ({ page }, use) => {
    const errors = new Set<string>();
    page.on('pageerror', error => errors.add(error.message));
    page.on('console', msg => {
      if (msg.type() === 'error') errors.add(msg.text().slice(0, 300));
    });
    page.on('response', response => {
      if (response.status() >= 400) errors.add(response.status() + ' ' + response.url());
    });
    page.on('requestfailed', request => {
      const error = request.failure()?.errorText || '';
      if (!/ABORTED|cancelled|canceled|NS_BINDING_ABORTED|interrupted/i.test(error))
        errors.add(error + ' ' + request.url());
    });
    await use();
    expect.soft([...errors], 'Unexpected browser errors').toEqual([]);
  }, { auto: true }],
});
export { expect };

export const sizes = [320, 375, 390, 430, 768, 1024, 1366, 1440, 1920];
export const labs = [
  ['DSA & Coding', 'compiler.html', '.problem-row'],
  ['SQL Lab', 'sql.html', '#learningModules [data-chapter]'],
  ['API Automation', 'api-learning.html', '#learningModules [data-page]'],
] as const;

export async function navigation(page: Page) {
  const button = page.locator('#navToggle');
  if (await button.isVisible() && await button.getAttribute('aria-expanded') === 'false') await button.click();
  return page.getByRole('navigation', { name: 'Main navigation' });
}

export async function fits(page: Page) {
  await expect.poll(() => page.evaluate(() => {
    const root = document.documentElement;
    const problems = root.scrollWidth > root.clientWidth + 1 ? ['document'] : [];
    const items = document.querySelectorAll<HTMLElement>(
      '.skill-tags li, .project-tags li, .career-tags li, .hero-action, .contact-actions a, .editor-bar, .toolbar, .project-impact li, .case-study summary, .header-links, .learning-modules, .mode-switcher, .problem-row, h1, h2, h3'
    );
    for (const el of items) {
      if (!el.clientWidth) continue;
      const box = el.getBoundingClientRect();
      if (box.left < -1 || box.right > root.clientWidth + 1 || el.scrollWidth > el.clientWidth + 2)
        problems.push(el.id || el.className || el.tagName);
    }
    return [...new Set(problems)];
  }), { message: 'Content must fit the viewport and its container' }).toEqual([]);
}
