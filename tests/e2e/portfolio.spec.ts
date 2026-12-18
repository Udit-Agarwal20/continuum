import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const routes = {
  home: '/', work: '/work/', nova: '/work/novapay/', studio: '/work/chanchal-mehndi-studio/',
  about: '/about/', resume: '/resume/', lab: '/lab/', resonance: '/lab/chladni/',
  emergence: '/lab/reaction-diffusion/', garden: '/notes/',
  article: '/notes/how-simple-equations-create-complex-patterns/',
  now: '/now/', colophon: '/colophon/', missing: '/unavailable-example/',
};

for (const [name, route] of Object.entries(routes)) {
  test(name + ' layout, access and links', async ({page}) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.setViewportSize({width:1440,height:900});
    const response = await page.goto(route);
    expect(response?.status()).toBe(name==='missing' ? 404 : 200);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.locator('main h1')).toHaveCount(1);
    await expect(page.locator('a[href$=".pdf"],a[href^="mailto:"],a[href^="tel:"]')).toHaveCount(0);
    const licenses = await page.locator('a[href$="-LICENSE.txt"]').evaluateAll(links =>
      links.map(el=>(el as HTMLAnchorElement).pathname));
    for(const license of licenses) {
      const res=await page.request.get(license);
      expect(res.status()).toBe(200);
      expect(await res.text()).toMatch(/copyright/i);
    }
    const broken = await page.evaluate(paths => Array.from(document.links)
      .filter(a => a.origin===location.origin && (!paths.includes(a.pathname) ||
        (a.pathname===location.pathname && a.hash && !document.getElementById(a.hash.slice(1)))))
      .map(a => a.href), [...Object.values(routes), ...licenses]);
    expect.soft(broken).toEqual([]);

    for (const [width,height] of [[1440,900],[768,1024],[390,844],[360,800],[320,700]] as const) {
      await page.setViewportSize({width,height});
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(Array.from(document.images, img => {img.loading='eager';return img.decode()}));
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      });
      await page.screenshot({path:`test-results/review/${name}-${width}.png`, fullPage:true, animations:'disabled'});
      if (name!=='home' && (width===1440 || width===320)) {
        const {violations} = await new AxeBuilder({page})
          .withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
        expect.soft(violations.flatMap(v=>v.nodes.map(n=>[v.id,n.target])),name+' axe '+width).toEqual([]);
      }
      for (const size of ['100%','200%']) {
        const overflow = await page.evaluate(size => {
          document.documentElement.style.fontSize=size;
          if (document.documentElement.scrollWidth===innerWidth) return [];
          return [document.documentElement.scrollWidth, ...Array.from(document.querySelectorAll('body *'))
            .filter(el => el.getBoundingClientRect().right>innerWidth+1)
            .map(el => el.tagName+'.'+el.getAttribute('class')).slice(-6)];
        },size);
        expect.soft(overflow,name+' overflow '+width+' '+size).toEqual([]);
      }
      await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
    }
    expect(errors).toEqual([]);
  });
}

test('chapter rail follows navigation and history, diagrams respond to selection', async ({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/');
  await expect(page.locator('.rail a')).toHaveCount(8);
  for (const id of ['work','intelligence','engineering','laboratory','journey','garden','contact','origin']) {
    const link=page.locator(`.rail a[href="#${id}"]`);
    await link.focus();
    await page.keyboard.press('Enter');
    await expect(link).toHaveAttribute('aria-current','location');
    await expect(page.locator('#'+id)).toBeInViewport();
    await expect(page.locator('#'+id)).toBeFocused();
    await page.screenshot({path:'test-results/review/chapter-'+id+'.png',animations:'disabled'});
  }
  await page.goBack();
  await expect(page.locator('.rail [aria-current]')).toHaveAttribute('href','#contact');
  await page.getByRole('button',{name:'Radial study'}).click();
  await expect(page.locator('#work-figure img')).toBeVisible();
  const topic=page.locator('.network button').last();
  await topic.click();
  await expect(page.locator('#topic-description h3:visible')).toHaveText(await topic.innerText());
});

test('filtered work, read-only experiments and garden recovery', async ({page})=>{
  await page.goto(routes.work);
  await page.getByRole('button',{name:'Client work'}).click();
  await expect(page.locator('article:visible')).toHaveCount(1);
  await page.locator('article:visible a').click();
  await expect(page).toHaveURL(routes.studio);
  for(const route of [routes.resonance,routes.emergence]){
    await page.goto(route);
    await expect(page.locator('.controls')).toContainText('Read-only');
    await expect(page.locator('.controls button:enabled')).toHaveCount(0);
    await expect(page.locator('canvas')).toHaveCount(0);
  }
  await page.goto(routes.garden);
  await page.getByRole('searchbox').fill('unmatched string');
  await page.getByRole('button',{name:'Clear filters'}).click();
  await expect(page.getByRole('searchbox')).toBeFocused();
  await page.locator('article a').first().click();
  await expect(page).toHaveURL(routes.article);
});

test('all reading routes remain navigable without client scripts', async ({browser})=>{
  const page=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:844}});
  for (const path of Object.values(routes)){
    await page.goto(path);
    await expect(page.locator('main h1')).toBeVisible();
    await expect(page.locator('header noscript summary').first()).toBeVisible();
    await expect(page.locator('main a:visible').first()).toBeVisible();
    await expect(page.locator('main button:enabled:visible')).toHaveCount(0);
  }
  await page.goto(routes.nova);
  await expect(page.locator('#step-detail h2:visible')).toHaveCount(5);
  await page.goto(routes.home);
  await expect(page.locator('#work-figure > figure:visible')).toHaveCount(2);
  await expect(page.locator('#topic-description h3:visible')).toHaveCount(7);
  await page.close();
});
