import { expect, test } from '@playwright/test';

// Artwork bounds from the three approved phase 2 exports at 1×.
const artwork = new Map([
  [1440, { x: 616, y: 116, width: 744, height: 692 }],
  [768, { x: 81, y: 601, width: 606, height: 564 }],
  [390, { x: 20, y: 570, width: 350, height: 326 }],
]);

for (const [width, height] of [[1440,900], [768,1259], [390,991], [360,800], [320,700]] as const) {
  test('Origin at ' + width, async ({page}) => {
    await page.setViewportSize({width, height});
    await page.goto('/');
    await page.evaluate(async () => {
      await document.fonts.ready;
      await document.querySelector<HTMLImageElement>('#field img')!.decode();
    });
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('Udit Agarwal.');
    await expect(page.locator('#field img')).toBeVisible();
    const target = artwork.get(width);
    if (target) {
      const box = await page.locator('#field img').boundingBox();
      for (const key of ['x', 'y', 'width', 'height'] as const) {
        expect(Math.abs(box![key] - target[key]), key).toBeLessThan(2);
      }
      await expect(page.locator('h1')).toHaveCSS('font-weight', '450');
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const fonts = await page.evaluate(() => Array.from(document.fonts, f => f.status === 'loaded' ? f.family : ''));
    expect(fonts).toEqual(expect.arrayContaining(['Manrope', 'Newsreader', 'IBM Plex Mono']));
    await page.screenshot({path: 'test-results/review/origin-' + width + '.png',fullPage:false});
    await page.locator('html').evaluate(el => el.style.fontSize = '200%');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

test('mobile menu takes focus to a chapter', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  await page.locator('#menu').click();
  await page.locator('dialog summary').click();
  await page.locator('dialog a[href="#intelligence"]').click();
  await expect(page.locator('dialog')).not.toBeVisible();
  await expect(page.locator('#intelligence')).toBeInViewport();
  await expect(page.locator('#intelligence')).toBeFocused();
});

test('short laptop viewport keeps the primary actions and artwork above the rail', async ({page}) => {
  await page.setViewportSize({width:1280,height:720});
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const rail = await page.locator('.rail').boundingBox();
  for (const element of await page.locator('#field img, .actions a').all()) {
    const box = await element.boundingBox();
    expect(box!.y + box!.height).toBeLessThanOrEqual(rail!.y);
  }
  await page.screenshot({path:'test-results/review/origin-1280.png'});
});
