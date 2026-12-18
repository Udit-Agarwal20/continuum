import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

for (const width of [1440,768,390,320]) {
  test('axe at ' + width, async ({page}) => {
    await page.setViewportSize({width,height:900});
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const scan = async () => {
      const { violations } = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
      expect(violations.map(({id,nodes}) => [id,nodes.map(n=>n.target)])).toEqual([]);
    };
    await scan();
    if (width < 720) {
      await page.getByRole('button', {name:'Menu'}).click();
      await scan();
    }
  });
}

test('keyboard skip and modal focus return', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link',{name:'Skip to content'})).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  const menu = page.getByRole('button',{name:'Menu'});
  await menu.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button',{name:'Close'})).toBeFocused();
  await expect(dialog.getByRole('link')).toHaveCount(7);
  await expect(dialog.getByRole('link',{name:'Résumé'})).toHaveAttribute('href','/resume/');
  await page.screenshot({path:'test-results/review/menu-390.png', animations:'disabled'});
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await menu.click();
  await page.setViewportSize({width:768,height:1024});
  await expect(dialog).not.toBeVisible();
  await expect(page.getByRole('navigation',{name:'Primary'})).toBeVisible();
});

test('reduced motion before interaction and explicit preference after reload', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  const button = page.getByRole('button',{name:'Motion'});
  await expect(button).toHaveAttribute('aria-pressed','false');
  await expect(page.locator('html')).toHaveAttribute('data-motion','still');
  await button.click();
  await page.reload();
  await expect(button).toHaveAttribute('aria-pressed','true');
  await button.click();
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-motion','still');
});

test('no JavaScript retains the artwork, menu and page links', async ({browser}) => {
  const page = await browser.newPage({javaScriptEnabled:false,viewport:{width:360,height:800}});
  await page.goto('/');
  await page.locator('header > .bar summary').first().click();
  await expect(page.getByRole('link',{name:/Résumé/}).first()).toBeVisible();
  await expect(page.locator('#field img')).toBeVisible();
  await page.locator('.fallback a[href="/work/"]').click();
  await expect(page).toHaveURL(/work\/$/);
  await expect(page.locator('h1')).toBeInViewport();
  await expect(page.locator('a[href$=".pdf"],a[href^="mailto:"]')).toHaveCount(0);
  await page.close();
});

test('header hit areas and contrast on the rendered dark surface', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  for (const control of await page.locator('header :is(a, button):visible').all()) {
    const box = await control.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
  }

  const boxes=await page.locator('header .nav-link').evaluateAll(links =>
    links.map(a=>a.getBoundingClientRect().toJSON()));
  for (let i=1;i<boxes.length;i++) expect(boxes[i].left).toBeGreaterThanOrEqual(boxes[i-1].right);

  const check = async (selector: string, property = 'color', minimum = 4.5) => {
    const ratio = await page.locator(selector).evaluate((element, prop) => {
      const luminance = (rgb: string) => {
        const weights = [0.2126, 0.7152, 0.0722];
        const channels = rgb.match(/[0-9.]+/g)!.map(Number);
        if (channels.length !== 3) throw Error('Expected opaque sRGB');
        return channels.reduce((sum, channel, i) => {
          const c = channel / 255;
          return sum + weights[i]! * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
        }, 0);
      };
      const style = getComputedStyle(element);
      const surface = getComputedStyle(document.body).backgroundColor;
      const background = style.backgroundColor === 'rgba(0, 0, 0, 0)' || prop === 'outline-color'
        ? surface : style.backgroundColor;
      const a = luminance(style.getPropertyValue(prop));
      const b = luminance(background);
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    }, property);
    expect(ratio, selector + ' ' + property).toBeGreaterThanOrEqual(minimum);
  };
  for (const selector of ['h1', '.description', '.statement', '#origin figcaption', '.primary', '.preview']) {
    await check(selector);
  }
  await check('.preview', 'border-top-color', 3);
  await page.keyboard.press('Tab');
  await page.locator('.primary').focus();
  await expect(page.locator('.primary')).toHaveCSS('outline-style', 'solid');
  await check('.primary', 'outline-color', 3);
  await page.locator('.primary').hover();
  await check('.primary');
  await page.mouse.down();
  await check('.primary');
  await page.mouse.move(0, 0);
  await page.mouse.up();
});
