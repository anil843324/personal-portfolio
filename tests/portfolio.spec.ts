import { test, expect, fits, navigation, labs } from './site';

test('Normal motion keeps content visible and returns to the top', async ({page}) => {
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('./');
  await page.locator('.impact-strip').scrollIntoViewIfNeeded();
  await expect(page.locator('.impact-number')).toHaveText(['200','90%','60%','50%']);
  await page.locator('#skills').scrollIntoViewIfNeeded();
  await expect(page.locator('.skill-group').first()).toHaveCSS('opacity','1');
  await page.locator('.back-to-top').click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

for (const width of [390, 1366]) {
  test.describe(width + 'px', () => {
    test.use({viewport:{width,height:844}, hasTouch:width===390});
    test.beforeEach(async ({page}) => { await page.goto('./'); });

    test('Section links, current section, logo and footer', async ({page}) => {
      await expect(page.locator('nav [aria-current]')).toHaveCount(0);
      for (const [name, id] of [['Projects','work'],['Experience','experience'],['Skills','skills'],['Contact Me','contact']]) {
        const link = (await navigation(page)).getByRole('link',{name,exact:true});
        await link.click();
        await expect(page).toHaveURL(new RegExp('#'+id+'$'));
        await expect(page.locator('#'+id)).toBeFocused();
        await expect(page.locator('[data-nav-section='+id+']')).toHaveAttribute('aria-current', /page|location/);
        await expect(page.locator('#'+id+' h2').first()).toBeInViewport();
        await expect.poll(() => page.locator('#'+id).evaluate(el => el.getBoundingClientRect().top -
          document.querySelector('.site-header')!.getBoundingClientRect().bottom)).toBeGreaterThanOrEqual(-1);
        if (width===390) await expect(page.locator('#mobileMenu')).toBeHidden();
      }
      await expect(page.locator('#year')).toHaveText(String(new Date().getFullYear()));
      for (const selector of ['.back-to-top', '.footer-inner .wordmark', '.site-header .wordmark']) {
        await page.locator('#contact').scrollIntoViewIfNeeded();
        await page.locator(selector).click();
        await expect.poll(() => page.evaluate(()=>window.scrollY)).toBe(0);
      }
      await page.getByRole('link',{name:'View experience'}).click();
      await expect(page.locator('#experience-heading')).toBeInViewport();
    });

    test('Lab disclosure can be closed with Escape and keyboard focus is restored', async ({page}) => {
      const nav = await navigation(page);
      const toggle = nav.getByRole('button',{name:'Engineering Lab'});
      await toggle.focus();
      await toggle.press('ArrowDown');
      await expect(nav.getByRole('link',{name:labs[0][0]})).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(page.locator('#labMenu')).toBeHidden();
      await expect(page.locator('.nav-lab-toggle')).toHaveAttribute('aria-expanded','false');
      await expect(width===390 ? page.locator('#navToggle') : toggle).toBeFocused();
      await navigation(page);
      await toggle.click();
      await expect(page.locator('#labMenu')).toBeVisible();
      await toggle.click();
      await expect(page.locator('#labMenu')).toBeHidden();
    });

    test('Lab routes load and return to the portfolio', async ({page}) => {
      for (const [name,path,ready] of labs) {
        const nav=await navigation(page);
        await nav.getByRole('button',{name:'Engineering Lab'}).click();
        await nav.getByRole('link',{name,exact:true}).click();
        await expect(page).toHaveURL(new RegExp(path+'$'));
        await expect(page.locator(ready).first()).toBeVisible();
        await page.locator('header .brand').first().click();
        await expect(page.getByRole('heading',{name:'Anil Kumar',exact:true})).toBeVisible();
      }
    });

    test('Both case studies, all states, repeated toggles and related anchors', async ({page}) => {
      const studies=page.locator('.case-study');
      await expect(studies).toHaveCount(2);
      await expect(page.locator('.case-study[open]')).toHaveCount(0);
      for(const [i,open] of [[0,1],[1,1],[0,0],[1,0],[1,1],[1,0],[0,1],[0,0]]) {
        const study=studies.nth(i);
        const summary=study.locator('summary');
        if (i===0) await summary.press('Enter'); else await summary.click();
        await expect(study.locator('.case-study-content')).toBeVisible({visible:Boolean(open)});
        const label=summary.getByText(open?'Hide Case Study':'View Case Study');
        await expect(label).toBeVisible();
        await expect(label).toHaveCSS('transform','none');
        if (open) {
          const heading=study.getByRole('heading',{name:'Technical challenges'});
          await expect.poll(async()=> (await heading.boundingBox())!.y - (await label.boundingBox())!.y -
            (await label.boundingBox())!.height).toBeGreaterThanOrEqual(0);
        }
        await fits(page);
      }
      for (const [name,id] of [['View Market Impact','market-impact-project'],['View MCF & Reevo Money','mcf-reevo-project']]) {
        await page.getByRole('link',{name}).click();
        await expect(page).toHaveURL(new RegExp('#'+id+'$'));
        await expect(page.locator('#'+id+' h3')).toBeInViewport();
      }
    });

    test('Profile links, mailto, clipboard feedback and permission failure', async ({page}) => {
      const email='anilkrsingh14200@gmail.com';
      await expect(page.locator('a[href^="mailto:"]')).toHaveCount(3);
      for (const a of await page.locator('a[href^="mailto:"]').all()) await expect(a).toHaveAttribute('href','mailto:'+email);
      await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
      for (const [name,url] of [['GitHub','https://github.com/anil843324'],['LinkedIn','https://www.linkedin.com/in/anilkumareth/']]) {
        const links=page.getByRole('link',{name:new RegExp(name,'i')});
        await expect(links).toHaveCount(3);
        for (const a of await links.all()) {
          await expect(a).toHaveAttribute('href',url);
          await expect(a).toHaveAttribute('target','_blank');
          await expect(a).toHaveAttribute('rel',/noopener/);
        }
      }
      // Isolate the user's real clipboard while checking the exact write payload.
      await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
        writeText:async (text:string)=>{
          if (document.body.dataset.copied) throw new DOMException('Permission denied','NotAllowedError');
          document.body.dataset.copied=text;
        }
      }}));
      const copy=page.getByRole('button',{name:'Copy email address'});
      await copy.press('Enter');
      await expect(page.locator('body')).toHaveAttribute('data-copied',email);
      await expect(page.locator('.copy-status')).toHaveText('Email copied');
      await copy.click();
      await expect(page.locator('.copy-status')).toContainText('manually');
      expect(await page.evaluate(()=>getSelection()?.toString())).toBe(email);
    });
  });
}

test('Resume • current linked Drive file downloads as an Anil Kumar PDF', async ({page})=>{
  await page.goto('./');
  const link=page.locator('.contact-actions a[download]');
  const id=new URL((await link.getAttribute('href'))!).searchParams.get('id');
  expect(id).toBeTruthy();
  await expect(page.locator('.experience-intro .text-link')).toHaveAttribute('href',new RegExp('drive[.]google[.]com/file/d/'+id+'/'));
  const buttons = page.getByRole('link',{name:'Download Resume',exact:true});
  await expect(buttons).toHaveCount(2);
  let first: Buffer | undefined;
  for (const button of await buttons.all()) {
    await expect(button).toHaveAttribute('href',(await link.getAttribute('href'))!);
    const downloadPromise=page.waitForEvent('download');
    await button.click();
    const download=await downloadPromise;
    expect(await download.failure()).toBeNull();
    expect(download.suggestedFilename()).toMatch(/anil.*kumar.*[.]pdf$/i);
    const chunks:Buffer[]=[];
    for await (const chunk of await download.createReadStream()) chunks.push(chunk);
    const pdf=Buffer.concat(chunks);
    expect(pdf.subarray(0,5).toString()).toBe('%PDF-');
    expect(pdf.subarray(-1024).toString()).toContain('%%EOF');
    if (first) expect(pdf.equals(first)).toBe(true);
    first=pdf;
  }
});
