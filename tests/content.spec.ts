import {test, expect} from './site';

// Exercise every rendered lesson, including continuation pages without an index link.
// The separate lab interaction tests cover pointer and keyboard behaviour.
for (const api of [true,false]) {
  const name = api ? 'API guide' : 'SQL curriculum';
  test(name + ' renders all lessons without inner overflow', async ({page}) => {
    await page.goto(api ? 'api-learning.html' : 'sql.html');
    await expect(page.locator(api ? '[data-page]' : '[data-chapter]').first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    for (const width of [320,1440]) {
      await test.step(width + 'px', async () => {
        await page.setViewportSize({width,height:844});
        const issues = await page.evaluate(isApi => {
          const errors:string[] = [];
          const count = isApi ? 83 : 40;
          for (let n=1; n<=count; n++) {
            const selector = isApi ? (n===1 ? '[data-page="1"]' : '.page-navigation button:last-child')
              : '[data-chapter="' + n + '"]';
            document.querySelector<HTMLButtonElement>(selector)?.click();
            const title=document.querySelector('#lessonReaderTitle')?.textContent;
            const expected = isApi ? 'PAGE ' + n + ' OF 83' : String(n).padStart(2,'0') + '. ';
            const body=document.querySelector(isApi ? '.guide-text' : '#lessonReader');
            if (!title?.includes(expected) || !body?.textContent?.trim() || body.textContent.includes('original text for this page is unavailable'))
              errors.push('Missing content on ' + n);
            if ((body && body.scrollWidth > body.clientWidth + 2) || document.documentElement.scrollWidth > innerWidth + 1)
              errors.push('Overflow on ' + n);
          }
          return errors;
        },api);
        expect(issues).toEqual([]);
      });
    }
  });
}
