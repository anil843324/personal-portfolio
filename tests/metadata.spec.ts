import { test, expect, labs } from './site';

test('Canonical pages, static resources, heading structure and social metadata', async ({page,request})=>{
  const origin = 'https://anilkumar-tech.netlify.app/';
  const sitemap = await request.get('sitemap.xml');
  expect(sitemap.ok()).toBeTruthy();
  const xml = await sitemap.text();
  const robots = await request.get('robots.txt');
  expect(await robots.text()).toContain('Sitemap: '+origin+'sitemap.xml');
  const titles = new Set();
  const descriptions = new Set();
  const resources = new Set<string>();
  for (const path of ['', ...labs.map(([,route])=>route)]) {
    await page.goto(path || './');
    await expect(page.locator('h1:visible')).toHaveCount(1);
    const title = await page.title();
    expect(title).not.toBe('');
    expect(titles.has(title)).toBeFalsy();
    titles.add(title);
    expect(xml).toContain('<loc>'+origin+path+'</loc>');
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href',origin+path);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content',origin+path);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content',title);
    await expect(page.locator('meta[name=description]')).toHaveAttribute('content',/.+/);
    const description = await page.locator('meta[name=description]').getAttribute('content');
    expect(descriptions.has(description)).toBeFalsy();
    descriptions.add(description);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content',origin+'preview.png');
    if (!path) {
      expect(description).toBe('Anil Kumar is an SDET and QA Automation Engineer specialising in Playwright, TypeScript, API automation, CI/CD and AI-assisted testing.');
      expect(title).toBe('Anil Kumar | SDET & QA Automation Engineer | Playwright');
      const person=JSON.parse(await page.locator('script[type="application/ld+json"]').innerText());
      expect(person).toMatchObject({'@type':'Person',name:'Anil Kumar',url:origin});
    }
    const links=await page.locator('a,link,script[src]').evaluateAll(nodes=>nodes.map(el=>el.getAttribute('href')??el.getAttribute('src')));
    for(const url of links){
      expect(url).toBeTruthy();
      expect(url).not.toMatch(/^(#|javascript:.*)$|example[.]com/);
      if(url!.startsWith('#')) await expect(page.locator(url!)).toHaveCount(1);
      else if(!/^(https:|mailto:)/.test(url!)) resources.add(url!.split('#')[0]);
    }
  }
  resources.add('preview.png');
  for(const url of resources) expect((await request.get(url)).ok(),url).toBeTruthy();
});

test('Career durations update across January and align with the displayed metrics', async ({page})=>{
  for (const [date,total,role] of [['2026-12-12','3 years and 9 months','5 months'],['2027-01-12','3 years and 10 months','6 months'],['2027-03-01','4 years','8 months']]){
    await page.clock.setFixedTime(new Date(date+'T12:00:00'));
    await page.goto('./');
    await expect(page.locator('[data-experience]')).toHaveText([total,total]);
    await expect(page.locator('[data-employment-duration]')).toHaveText([role,'3 years and 4 months']);
    await expect(page.locator('.impact-number')).toHaveText(['200','90%','60%','50%']);
    await expect(page.locator('.project-impact strong')).toHaveText(['200','90%','60%','50%']);
  }
});
