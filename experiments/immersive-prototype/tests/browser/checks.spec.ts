import {test,expect,type Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const evidence='../../docs/immersive-d/';
const settle=async(p:Page)=>{await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(170)};
const live=async(p:Page)=>{await expect(p.locator('body')).toHaveClass(/live/);await settle(p)};
const shot=async(p:Page,name:string)=>p.screenshot({path:evidence+name+'.png'});
const anchors:Record<number,number[]>={1440:[616,116,744,692],768:[81,601,606,564],390:[20,570,350,326]};
async function scan(page:Page){
  const {violations}=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
  expect.soft(violations.map(v=>[v.id,v.nodes.slice(0,4).map(n=>[n.target,n.failureSummary])])).toEqual([]);
}
for(const v of ['a','b']){
  test(v+' keyboard, links, context and history',async({page:p})=>{
    await p.goto('/'+v+'/');await live(p);
    await expect(p.getByRole('img',{name:/Fine jade/})).toHaveCount(1);
    const canvas=await p.locator('canvas').elementHandle();
    await p.keyboard.press('Tab');await expect(p.locator('.skip')).toBeFocused();
    await p.keyboard.press('Enter');await expect(p.locator('main')).toBeFocused();
    const rail=p.locator('.chapters a');
    await rail.nth(1).focus();await p.keyboard.press('Enter');await expect(p.locator('#work-title')).toBeFocused();
    await shot(p,v+'/keyboard');
    await p.locator('.nova summary').click();
    await expect(p.locator('.nova details p')).toBeVisible();
    await p.locator('.nova summary').click();
    await rail.nth(0).click();await p.waitForTimeout(180);
    await rail.nth(2).click();await expect(p.locator('#mind-title')).toBeFocused();
    await p.waitForTimeout(1300);await expect(p.locator('#mind-title')).toBeInViewport();
    await expect(p.locator('canvas')).toHaveCount(1);
    expect(await canvas!.evaluate(el=>el===document.querySelector('canvas'))).toBe(true);
    await p.locator('.network button').last().click();
    await expect(p.locator('#definition h3')).toHaveText('Responsible AI');
    await expect(p.locator('#definition .label')).toContainText('Research interest');
    await p.reload();await live(p);await expect(p.locator('#mind-title')).toBeInViewport();
    await p.goBack();await expect(p.locator('h1')).toBeInViewport();
    await p.evaluate(()=>scrollTo(0,0));await settle(p);
    await p.locator('canvas').evaluate(c=>{const ext=(c as HTMLCanvasElement).getContext('webgl2')!.getExtension('WEBGL_lose_context')!; Object.assign(c,{ext});ext.loseContext()});
    await expect(p.locator('body')).not.toHaveClass(/live/);
    await expect(p.locator('.hero-art img')).toBeVisible();await shot(p,v+'/loss');
    await p.waitForTimeout(400);
    await p.locator('canvas').evaluate(c=>(c as HTMLCanvasElement & {ext: WEBGL_lose_context}).ext.restoreContext());
    await live(p);await shot(p,v+'/restored');
  });
  test(v+' actual surfaces and motion preference',async({page:p})=>{
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.goto('/'+v+'/');await settle(p);
    await expect(p.locator('html')).toHaveAttribute('data-motion','still');
    expect(await p.evaluate(()=>performance.getEntriesByType('resource').some(r=>r.name.includes('/renderer.')))).toBe(false);
    await shot(p,v+'/still');await scan(p);
    await p.locator('.bar .motion').click();await live(p);
    for(const link of await p.locator('.chapters a').all()){
      await link.click();await p.waitForTimeout(1250);await scan(p);
    }
    await p.locator('.bar .motion').click();await p.reload();await settle(p);
    await expect(p.locator('body')).not.toHaveClass(/live/);
    await expect(p.locator('html')).toHaveAttribute('data-motion','still');
    await p.setViewportSize({width:390,height:844});await settle(p);await scan(p);
    await p.locator('#menu').click();
    await p.locator('dialog a[href="#work"]').click();
    await settle(p);
    await expect(p.locator('#work-title')).toBeFocused();
  });
  test(v+' script-free',async({browser})=>{
    const p=await browser.newPage({javaScriptEnabled:false,viewport:{width:360,height:800}});
    await p.goto('/'+v+'/');
    await p.locator('header summary').click();
    await expect(p.locator('header .fallback a[href="#work"]')).toBeVisible();
    await p.locator('header summary').click();
    await p.locator('.chapters a').last().click();
    await p.locator('.topics summary').click();
    await expect(p.locator('dd')).toHaveCount(7);await expect(p.locator('dd').last()).toBeVisible();
    await expect(p.locator('.hero-art img')).toBeVisible();await p.close();
  });
  for(const [width,height] of [[1440,900],[768,1024],[390,844],[360,800],[320,700],[844,390]] as const){
    test(v+' layout '+width,async({browser})=>{
      const p=await browser.newPage({viewport:{width,height},hasTouch:width<1000});
      await p.goto('/'+v+'/');await settle(p);
      if(width===1440)await live(p);
      const goal=anchors[width];
      if(goal&&v==='a'){
        const rect=await p.locator('.hero-art').boundingBox();
        Object.values(rect!).forEach((n,i)=>expect.soft(Math.abs(n-goal[i]!)).toBeLessThanOrEqual(2));
      }
      const name=v+'/sizes/'+width+'-';
      if(width<1000){
        for(const [i,link] of (await p.locator('.chapters a').all()).entries()){
          await link.tap();await settle(p);
          await expect(p.locator('h1,h2').nth(i)).toBeFocused();
          await shot(p,name+i);
        }
        await p.locator('.network button').nth(1).tap();
        await expect(p.locator('#definition h3')).toHaveText('Embeddings');
      }
      const sw=()=>p.evaluate(()=>document.documentElement.scrollWidth);
      expect.soft(await sw()).toBe(width);
      await p.locator('html').evaluate(el=>el.style.fontSize='200%');await settle(p);
      await shot(p,name+'double');expect.soft(await sw()).toBe(width);
      await p.close();
    });
  }
}
