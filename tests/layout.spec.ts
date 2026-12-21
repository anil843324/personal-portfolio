import { test, expect, labs, sizes, fits } from './site';
import AxeBuilder from '@axe-core/playwright';

for (const [label, route, ready] of [['Homepage', './', '#skills'], ...labs]) {
  test(label + ' • all nine viewport widths', async ({page, browserName}, info) => {
    await page.goto(route);
    await expect(page.locator(ready).first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    for (const width of sizes) {
      await test.step(width + 'px', async () => {
        await page.setViewportSize({width, height: width < 700 ? 844 : 900});
        await fits(page);
        if (route === './') {
          await expect(page.locator('.skill-tags li')).toHaveCount(33);
          const grid = page.locator('.skills-grid');
          await expect.poll(() => grid.evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length))
            .toBe(width <= 680 ? 1 : width <= 1024 ? 2 : 3);
          await expect(page.locator('#navToggle')).toBeVisible({ visible: width <= 780 });
        }
        if (browserName === 'chromium' && [390,1440].includes(width)) {
          const name = (route === './' ? 'home' : route.split('.')[0]) + '-' + width + '.png';
          const path = 'audit-results/screenshots/' + name;
          // Paint deferred sections and expand the learning pages' inner scroll root
          // for full-page captures. All layout assertions run on unmodified styles.
          await page.screenshot({path, fullPage: route !== 'compiler.html', animations:'disabled',
            style: route === './' ? 'main > section {content-visibility:visible !important}'
              : 'body[data-mode="learn"] {height:auto !important;overflow:visible !important}'});
          await info.attach(name, {path, contentType:'image/png'});
        }
      });
    }
  });

  test(label + ' • WCAG AA automated rules', async ({page}, info) => {
    expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true);
    await page.goto(route);
    await expect(page.locator(ready).first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    const result = await new AxeBuilder({page})
      .withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
    await info.attach('axe', {body: JSON.stringify({ violations:result.violations, incomplete:result.incomplete }),contentType:'application/json'});
    expect(result.violations.map(v => [v.id, v.nodes.length, v.nodes[0].target])).toEqual([]);
  });
}
