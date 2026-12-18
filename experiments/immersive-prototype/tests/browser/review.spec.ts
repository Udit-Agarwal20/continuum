import {test,expect,type Page} from '@playwright/test';
import {writeFileSync} from 'node:fs';
const dir='../../docs/immersive-d/';
const size={width:1440,height:900};
async function ready(p:Page,v:string){
  await p.goto('/'+v+'/');
  await expect(p.locator('body')).toHaveClass(/live/);
  await p.evaluate(()=>document.fonts.ready);
  await p.waitForTimeout(380);
}
for(const v of ['a','b']){
  const path=dir+v+'/';
  test(v+' sweep',async({page:p})=>{
    await ready(p,v);
    const save=async (name:string)=>{await p.waitForTimeout(90);await p.screenshot({path:path+name+'.png'})};
    const seek=async(y:number)=>p.evaluate(to=>window.scrollTo(0,to),y);
    const positions=await p.evaluate(()=>[...document.querySelectorAll('main .scene')].map(s=>{
      const y=s.getBoundingClientRect().y-document.querySelector('header')!.offsetHeight;
      const plate=s.querySelector('.plate')!.getBoundingClientRect();
      const target=Math.min(document.documentElement.scrollHeight-innerHeight,Math.max(0,y));
      return {target,plate:plate.y,range:document.body.classList.contains('stage')?innerHeight*.85:innerHeight-(plate.y-target)-145};
    }));
    await save('origin');
    await p.mouse.move(1010,380);await p.waitForTimeout(350);await save('disturb');
    await p.mouse.move(20,10);await p.waitForTimeout(1040);await save('return');
    for(const i of [1,2,2,1].entries()){
      const [order,dest]=i, reverse=order>=2;
      const {target,range}=positions[dest]!;
      const where=(fraction:number)=>target-range*(1-fraction);
      const segment=dest===1?'origin-work':'work-map';
      for(const q of (reverse?[100,75,50,25,0]:[0,25,50,75,100])){
        await seek(where(q/100));
        await save(segment+'/'+(reverse?'reverse-':'forward-')+q);
      }
      if(!reverse)await save(dest===1?'work':'intelligence');
      if(reverse)await seek(positions[dest-1]!.target);
    }
    const {target,range}=positions[1]!;
    await seek(target-.65*range);await save('reverse35');
    await seek(target-.84*range);await save('reverse16');
    await p.setViewportSize({width:1180,height:780});await save('resize');
    await p.setViewportSize(size);await seek(0);await p.waitForTimeout(220);
    await p.locator('.chapters a').last().click();await save('jump');
    await p.reload();await expect(p.locator('#mind-title')).toBeInViewport();await save('reload');
    writeFileSync(path+'positions.json',JSON.stringify(positions,null,2));
  });
  test(v+' film',async({browser})=>{
    const context=await browser.newContext({viewport:size,recordVideo:{dir:'test-results/film',size}});
    const p=await context.newPage();
    await ready(p,v);
    await p.mouse.move(1120,300,{steps:18});await p.mouse.move(838,523,{steps:36});
    await p.waitForTimeout(360);
    const rail=p.locator('.chapters a');
    for(const i of [1,2,1,0]){
      await rail.nth(i).click();await p.waitForTimeout(2200);
      if(v==='b'&&i===1){
        await p.locator('.study').last().click();
        await p.waitForTimeout(1720);
        await p.locator('.study').first().click();
        await p.waitForTimeout(1050);
      }
      if(i===2){
        await p.locator('.network button').nth(1).click();await p.waitForTimeout(820);
      }
    }
    await p.waitForTimeout(460);
    const film=p.video()!;
    await context.close();
    await film.saveAs(path+'walkthrough.webm');
  });
  test(v+' benchmark',async({page:p})=>{
    test.setTimeout(65000);
    await p.addInitScript(()=>{
      const metrics={lcp:0,cls:0,events:[] as number[],draws:0};
      Object.assign(window,{metrics});
      for(const type of ['largest-contentful-paint','layout-shift','event']){
        new PerformanceObserver(list=>{
          for(const e of list.getEntries()){
            if(type==='largest-contentful-paint')metrics.lcp=e.startTime;
            if(type==='layout-shift'&&!(e as any).hadRecentInput)metrics.cls+=(e as any).value;
            if(type==='event'&&(e as any).interactionId)metrics.events.push(e.duration);
          }
        }).observe({type,buffered:true,durationThreshold:16} as PerformanceObserverInit);
      }
      const proto=WebGL2RenderingContext.prototype,draw=proto.drawElements;
      proto.drawElements=function(...args){metrics.draws++;return draw.apply(this,args)};
    });
    await ready(p,v);
    const cdp=await p.context().newCDPSession(p);
    const heap=async()=>Math.round((await cdp.send('Runtime.getHeapUsage')).usedSize/1024);
    const startKiB=await heap();
    const clock=p.evaluate(()=>new Promise<number[]>(done=>{
      const a:number[]=[];
      function frame(t:number){a.push(t);if(t-a[0]!<30000)requestAnimationFrame(frame);else done(a)}
      requestAnimationFrame(frame);
    }));
    await p.waitForTimeout(850);
    for(const i of [1,2,1,0,1,2,1,0,1,2,1,0]){
      await p.locator('.chapters a').nth(i).click();
      await p.waitForTimeout(2000);
    }
    const a=await clock;
    const endKiB=await heap();
    const gaps=a.slice(1).map((v,i)=>v-a[i]!).sort((a,b)=>a-b);
    const measurements=await p.evaluate(()=>{
      const canvas=document.querySelector('canvas')!;
      return {...(window as any).metrics,width:canvas.width,height:canvas.height,
        resources:(performance.getEntriesByType('resource') as PerformanceResourceTiming[]).map(r=>[new URL(r.name).pathname,r.transferSize])};
    });
    await p.locator('.bar .motion').click();
    await p.waitForTimeout(300);
    const draws=()=>p.evaluate(()=>(window as any).metrics.draws);
    const frames=()=>p.evaluate(()=>(document.querySelector('canvas') as any).frames.scheduled);
    const before=await frames();
    const prior=await draws();await p.waitForTimeout(1500);
    const stillDraws=(await draws())-prior;
    const report={duration:a.at(-1)!-a[0]!,hz:gaps.length*1000/(a.at(-1)!-a[0]!),p95:gaps[Math.floor(.95*gaps.length)],max:gaps.at(-1),startKiB,endKiB,stillDraws,stillScheduled:await frames()-before,...measurements};
    writeFileSync(path+'performance.json',JSON.stringify(report,null,2));
    expect(report.stillScheduled).toBe(0);
    expect(stillDraws).toBe(0);
    expect(report.draws).toBeGreaterThan(0);
  });
}
