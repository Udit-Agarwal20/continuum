import {test,expect,type Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {writeFileSync} from 'node:fs';

const dir='../../docs/immersive-d/b/';
const shot=(p:Page,name:string)=>p.screenshot({path:dir+name+'.png'});
const save=(name:string,value:unknown)=>writeFileSync(dir+name+'.json',JSON.stringify(value,null,2));
const live=(p:Page)=>expect(p.locator('body')).toHaveClass(/live/);
const measure=(p:Page)=>p.evaluate(()=>{
  const canvas=document.querySelector('canvas')!;
  return {...(canvas as any).frames,...(window as any).gpu,w:canvas.width,h:canvas.height};
});
async function instrument(p:Page){
  await p.addInitScript(()=>{
    const gpu:Record<string,number>={};
    Object.assign(window,{gpu});
    const proto=WebGL2RenderingContext.prototype as any;
    for(const key of ['drawElements','createBuffer','deleteBuffer','createVertexArray','deleteVertexArray','createProgram','deleteProgram','createShader','deleteShader']){
      const original=proto[key];
      gpu[key]=0;
      proto[key]=function(...args:unknown[]){gpu[key]=gpu[key]!+1;return original.apply(this,args)};
    }
  });
}
async function quiet(p:Page){
  await p.waitForTimeout(280);
  const start=await measure(p);
  await p.waitForTimeout(1100);
  const end=await measure(p);
  expect(end.scheduled).toBe(start.scheduled);
  expect(end.drawElements).toBe(start.drawElements);
  expect(end.scheduled-end.cancelled-end.executed).toBe(0);
  return end;
}

test('B controls, passive focus, restoration and allocation plateau',async({page:p})=>{
  await instrument(p);
  await p.goto('/b/#work');await live(p);
  const controls=p.locator('.study');
  await controls.last().focus();await p.keyboard.press('Space');
  await expect(controls.last()).toHaveAttribute('aria-pressed','true');
  await p.waitForTimeout(1100);await shot(p,'radial');
  expect((await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze()).violations.map(v=>v.id)).toEqual([]);
  await controls.first().click();
  await p.waitForTimeout(1050);
  const cdp=await p.context().newCDPSession(p);
  const heap=async()=>{
    await cdp.send('HeapProfiler.collectGarbage');
    const {usedSize,backingStorageSize}=await cdp.send('Runtime.getHeapUsage');
    return {usedSize,backingStorageSize,...await measure(p)};
  };
  await p.locator('.bar .motion').focus();
  const length=await p.evaluate(()=>history.length);
  const series=[];
  for(let pass=0;pass<8;pass++){
    await p.evaluate(async()=>{
      const end=document.documentElement.scrollHeight-innerHeight;
      for(let i=0;i<=80;i++){
        window.scrollTo(0,end*(1-Math.abs(i%40-20)/20));
        await new Promise(requestAnimationFrame);
      }
    });
    series.push(await heap());
  }
  expect(series.at(-1).createBuffer).toBe(series[0].createBuffer);
  expect(series.at(-1).createProgram).toBe(series[0].createProgram);
  expect(await p.evaluate(()=>history.length)).toBe(length);
  await expect(p.locator('.bar .motion')).toBeFocused();
  const visibility=(hidden:boolean)=>p.evaluate(h=>{
    if(h)Object.defineProperty(document,'hidden',{configurable:true,value:true});
    else Reflect.deleteProperty(document,'hidden');
    document.dispatchEvent(new Event('visibilitychange'));
  },hidden);
  await visibility(true);
  const hidden=await quiet(p);
  await visibility(false);await p.waitForTimeout(400);
  expect((await measure(p)).drawElements).toBeGreaterThan(hidden.drawElements);
  await p.locator('.bar .motion').click();
  const still=await quiet(p);
  await shot(p,'manual-still');
  for(const resource of ['Buffer','Program','VertexArray','Shader'])expect(still['create'+resource]).toBe(still['delete'+resource]);
  await p.locator('.bar .motion').click();await live(p);
  await p.setViewportSize({width:768,height:1024});
  await expect(p.locator('body')).not.toHaveClass(/live/);
  const compact=await quiet(p);
  await p.setViewportSize({width:1440,height:900});await live(p);
  save('lifecycle',{series,hidden,still,compact,reentered:await measure(p)});
});

test('B unavailable WebGL2 and OS preference',async({page:p})=>{
  await p.addInitScript(()=>{
    const proto=HTMLCanvasElement.prototype as any,context=proto.getContext;
    proto.getContext=function(name:string,...args:unknown[]){return name==='webgl2'?null:context.call(this,name,...args)};
  });
  await p.goto('/b/');await p.waitForTimeout(600);
  await expect(p.locator('.hero-art img')).toHaveCSS('opacity','1');
  await shot(p,'unsupported');
  await p.emulateMedia({reducedMotion:'reduce'});
  await expect(p.locator('html')).toHaveAttribute('data-motion','still');
  await p.locator('.chapters a').nth(1).click();
  await expect(p.locator('#work-title')).toBeFocused();
  await shot(p,'reduced-work');
  await expect(p.locator('.studio .case')).toBeVisible();
  await expect(p.locator('.study').first()).toBeHidden();
});

test('B opt-in local field and touch',async({browser})=>{
  const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});
  await instrument(p);
  await p.goto('/b/');await p.evaluate(()=>document.fonts.ready);
  const opt=p.locator('.local-mode');
  await p.locator('.hero-art').evaluate(el=>el.scrollIntoView({block:'center'}));await p.waitForTimeout(450);
  expect((await measure(p)).scheduled).toBe(0);
  await shot(p,'mobile-static');
  await opt.tap();await live(p);
  const idle=await quiet(p);
  expect(idle.w).toBeLessThanOrEqual(350);
  const r=(await p.locator('.hero-art').boundingBox())!;
  const cdp=await p.context().newCDPSession(p);
  const touch=(type:'touchStart'|'touchEnd'|'touchMove',x=0,y=0)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:r.x+r.width*x,y:r.y+r.height*y}]});
  await touch('touchStart',.49,.55);
  await p.waitForTimeout(350);await shot(p,'mobile-touch');
  await touch('touchEnd');await p.waitForTimeout(1100);
  const restored=await quiet(p);
  expect(restored.drawElements).toBeGreaterThan(idle.drawElements);
  // Exercise a sustained series of inputs with no scroll cancellation.
  const series=await p.evaluate(async()=>{
    const rect=document.querySelector('.hero-art')!.getBoundingClientRect();
    const times:number[]=[];
    do{
      const now=await new Promise<number>(resolve=>requestAnimationFrame(resolve));
      times.push(now);
      window.dispatchEvent(new PointerEvent('pointermove',{pointerType:'touch',
        clientX:rect.x+rect.width*(.5+.32*Math.cos(now*.003)),
        clientY:rect.y+rect.height*(.5+.28*Math.sin(now*.004))}));
    }while(times.at(-1)!-times[0]!<30000);
    window.dispatchEvent(new PointerEvent('pointercancel'));
    return times;
  });
  const end=await measure(p);
  const duration=series.at(-1)!-series[0]!;
  const gaps=series.slice(1).map((t,i)=>t-series[i]!).sort((a,b)=>a-b);
  await p.locator('.chapters a').last().tap();
  await expect(p.locator('.hero-art')).not.toBeInViewport();
  const offscreen=await quiet(p);
  await p.locator('.chapters a').first().tap();
  await p.waitForTimeout(450);
  expect((await measure(p)).drawElements).toBeGreaterThan(offscreen.drawElements);
  await p.locator('#menu').tap();await shot(p,'mobile-menu');
  await expect(p.locator('dialog a[href="#intelligence"]')).toBeVisible();
  await p.locator('dialog .motion').tap();
  const still=await quiet(p);
  expect(still.createBuffer).toBe(still.deleteBuffer);
  save('mobile-performance',{idle,restored,end,offscreen,still,duration,hz:1000*gaps.length/duration,
    draws:end.drawElements-restored.drawElements,scheduled:end.scheduled-restored.scheduled,
    p95:gaps[Math.floor(gaps.length*.95)],max:gaps.at(-1)});
  await p.close();
});

test('B high density field',async({browser})=>{
  const p=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:2});
  await p.goto('/b/');await live(p);await p.waitForTimeout(200);await shot(p,'retina');
  const {w,h}=await measure(p);
  expect(w*h).toBeLessThanOrEqual(3000000);
  save('retina',{w,h});
  await p.close();
});
