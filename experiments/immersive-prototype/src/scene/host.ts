import type {Adapter, Rect} from './renderer';
import {clamp,progress,resolution} from './math';

const root=document.documentElement, body=document.body;
const stage=body.classList.contains('stage');
const canvas=document.querySelector('canvas')!;
const links=[...document.querySelectorAll<HTMLAnchorElement>('.chapters a')];
const sections=links.map(a=>document.querySelector<HTMLElement>(a.hash)!);
const plates=sections.map(s=>s.querySelector<HTMLElement>('.plate')!);
const titles=['Fig. 001 / Field of Inquiry','Fig. 002 / Retrieval pipeline','Fig. 003 / Knowledge network'];
let rects:Rect[]=[],targets:number[]=[],box:Rect,active=-1,phase=0;
let engine:Adapter|undefined,raf=0,previous=0,enabled=false,light=false,slow=0,visible=true,lost=false;
let navFrame=0,loading=false,dirty=false;
let mouseX=-1,mouseY=-1;
const opt=document.querySelector<HTMLButtonElement>('.local-mode');
const studies=[...document.querySelectorAll<HTMLButtonElement>('.study')];
const labels=document.querySelectorAll<HTMLElement>('.instrument span');
let local=false,requested=false,radial=false,unavailable=false;
const stats={scheduled:0,executed:0,cancelled:0,disposed:0};
Object.defineProperty(canvas,'frames',{value:stats});
const wide=matchMedia('(min-width:68em) and (min-height:36em)');
function measure(){
  dirty=false;
  const header=document.querySelector('header')!;
  const inset=getComputedStyle(header).position==='sticky'?header.offsetHeight:0;
  const y=scrollY;
  targets=sections.map(s=>Math.min(root.scrollHeight-innerHeight,Math.max(0,s.getBoundingClientRect().top+y-inset)));
  rects=plates.map(el=>{
    const r=el.getBoundingClientRect();
    return {x:r.left,y:r.top+y,width:r.width,height:r.height};
  });
  const frame=sections[0]!.getBoundingClientRect();
  const h=Math.min(frame.width*.540625,innerHeight*.77);
  const w=Math.min(frame.width*.58125,h*1.22);
  box={x:frame.right-frame.width*.290625-w/2,y:(innerHeight-h)*.5,width:w,height:h};
  body.style.setProperty('--plate-x',box.x+'px');
  body.style.setProperty('--plate-w',w+'px');
  body.style.setProperty('--plate-h',h+'px');
  enabled=wide.matches && innerWidth>=68*parseFloat(getComputedStyle(root).fontSize);
  const compact=stage&&!enabled&&innerWidth<68*parseFloat(getComputedStyle(root).fontSize);
  const next=compact&&requested;
  if(next!==local){release();local=next;light=local;slow=0}
  body.classList.toggle('local',local);
  if(opt){
    opt.hidden=!compact||root.dataset.motion!=='motion'||unavailable||lost;
    opt.setAttribute('aria-pressed',String(local));
  }
  if(local){
    const r=rects[0]!;
    box={x:0,y:0,width:r.width,height:r.height};
    canvas.style.setProperty('--local-x',r.x+'px');
    canvas.style.setProperty('--local-y',r.y+'px');
    canvas.style.setProperty('--local-w',r.width+'px');
    canvas.style.setProperty('--local-h',r.height+'px');
  }
  update();
  resize();
  void sync();
}
function schedule(){
  if(!dirty){dirty=true;requestAnimationFrame(measure)}
}
function resize(){
  const scale=local&&slow>25?.75:devicePixelRatio;
  engine?.resize(...resolution(local?box.width:innerWidth,local?box.height:innerHeight,scale,light));
}
function annotate(){
  if(!stage)return;
  const study=active===1&&radial;
  body.dataset.chapter=String(active);
  body.style.setProperty('--caption','"'+(study?'Fig. 002 / Radial study':titles[active])+'"');
  labels[0]!.textContent=study?'02 / Chanchal':['01 / Streamlines','02 / NovaPay','03 / Knowledge network'][active]!;
  labels[1]!.textContent=study?'10 × 2 × 8':['ψ (x, y)','06 stages','07 topics'][active]!;
}
function update(){
  const y=scrollY;
  let current=0;
  for(let i=1;i<targets.length;i++){
    if(y>=targets[i]!-innerHeight*.31)current=i;
  }
  if(active!==current){
    active=current;
    if(!stage)document.querySelector('.chapters')!.setAttribute('data-surface',active===1?'light':'dark');
    links.forEach((a,i)=>i===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
    annotate();
  }

  let p=0;
  for(let i=1;i<=2;i++){
    const target=targets[i]!,gap=target-targets[i-1]!;
    const length=Math.max(1,Math.min(innerHeight*.85,gap));
    const start=stage?target-length:target-Math.max(1,Math.min(length,innerHeight-(rects[i]!.y-target)-145));
    p+=progress(y,Math.min(start,target-1),Math.max(1,target));
  }
  phase=p;
  if(stage)body.style.setProperty('--distance',(p*50)+'%');
  const near=Math.round(p);
  const reveal=clamp(1-4.2*Math.abs(p-near));
  // Hidden stage controls must also leave the keyboard tab order.
  body.dataset.rest=reveal>0?String(near):'moving';
  body.style.setProperty('--reveal',String(reveal));
  if(!stage){
    // Draw into the incoming figure as soon as it enters the viewport.
    const next=rects.findLastIndex(r=>r.y-y<innerHeight);
    if(next>=0){
      const r=rects[next]!;
      box={...r,y:r.y-y};
    }else box={...rects[2]!,y:-innerHeight*2};
  }
  const top=local?rects[0]!.y-y:box.y;
  const before=visible;
  visible=top+box.height>0&&top<innerHeight;
  if(!visible)canvas.style.display='none';
  else canvas.style.display='';
  if(!local||before!==visible)wake();
}
function stop(){
  if(raf)stats.cancelled++;
  cancelAnimationFrame(raf);raf=0;previous=0;
}
function release(){
  stop();
  body.classList.remove('live');
  if(engine)stats.disposed++;
  engine?.dispose();engine=undefined;
}
function allowed(){return (enabled||local)&&!unavailable&&!lost&&root.dataset.motion==='motion'}
function wake(){
  if(engine&&allowed()&&visible&&!document.hidden&&!raf){stats.scheduled++;raf=requestAnimationFrame(draw)}
  if(!visible||document.hidden)stop();
}
function draw(t:number){
  stats.executed++;
  raf=0;
  if(!engine||!allowed()||!visible||document.hidden)return;
  const delta=previous?t-previous:16;
  previous=t;
  if(slow<=25){
    if(delta>24)slow++;else slow=Math.max(0,slow-1);
    if(slow>25){light=true;resize()}
  }
  const x=(mouseX-(local?rects[0]!.x:box.x))/box.width;
  const y=(mouseY-(local?rects[0]!.y-scrollY:box.y))/box.height;
  if(phase<1&&x>=0&&x<=1&&y>=0&&y<=1){
    pointer.x=x;pointer.y=y;engine.setPointer(pointer);
  }else engine.setPointer(null);
  engine.seek(local?0:phase,box,radial);
  engine.render(Math.min(.05,delta*.001));
  if(!body.classList.contains('live')){
    if(canvas.getContext('webgl2')?.getError())return release();
    body.classList.add('live');
  }
  if(!local||engine.settling())wake();else previous=0;
}
const pointer={x:0,y:0};
async function sync(){
  if(!allowed()){release();return}
  if(engine||loading){wake();return}
  loading=true;
  try {
    const {create}=await import('./renderer');
    if(!allowed())return;
    engine=create(canvas,local);resize();wake();
  }catch(error){
    console.warn('Using static figures',error);release();
    unavailable=true;
    if(opt)opt.hidden=true;
  }finally{loading=false}
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;release();schedule()});
canvas.addEventListener('webglcontextrestored',()=>{lost=false;measure()});
opt?.addEventListener('click',()=>{requested=!requested;measure()});
studies.forEach((button,i)=>button.addEventListener('click',()=>{
  radial=i===1;
  body.toggleAttribute('data-radial',radial);
  studies.forEach(other=>other.setAttribute('aria-pressed',String(other===button)));
  annotate();
}));
new MutationObserver(()=>{
  if(root.dataset.motion==='still')requested=false;
  measure();
}).observe(root,{attributes:true,attributeFilter:['data-motion']});
const observer=new ResizeObserver(schedule);
[...sections,plates[0]!,document.querySelector('header')!].forEach(el=>observer.observe(el));
window.addEventListener('resize',schedule);
document.fonts.ready.then(schedule);
window.addEventListener('scroll',update,{passive:true});
function point(e:PointerEvent){
  mouseX=e.clientX;mouseY=e.clientY;
  if(local)wake();
}
function leave(){mouseX=-1;if(local)wake()}
window.addEventListener('pointermove',point,{passive:true});
window.addEventListener('pointerdown',point,{passive:true});
window.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')leave()});
window.addEventListener('pointercancel',leave);
document.addEventListener('pointerleave',leave);
document.addEventListener('visibilitychange',wake);
window.addEventListener('pagehide',()=>{cancel();release()});
window.addEventListener('pageshow',schedule);

function cancel(){cancelAnimationFrame(navFrame);navFrame=0}
for(const event of ['wheel','touchstart','pointerdown','keydown'])window.addEventListener(event,cancel,{passive:true});
function visit(i:number,animate:boolean){
  cancel();
  const target=targets[i]!;
  const start=scrollY,begin=performance.now();
  const finish=()=>{
    window.scrollTo(0,target);
    sections[i]!.querySelector<HTMLElement>('h1,h2')!.focus({preventScroll:true});
    update();
  };
  if(!animate||root.dataset.motion!=='motion'||!enabled||Math.abs(active-i)>1||Math.abs(target-start)<4)return finish();
  const move=(now:number)=>{
    const u=clamp((now-begin)/1100);
    if(u>=1)return finish();
    window.scrollTo(0,start+(target-start)*u*u*(3-2*u));
    navFrame=requestAnimationFrame(move);
  };
  navFrame=requestAnimationFrame(move);
}
document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  const a=(e.target as Element).closest('a');
  const i=links.findIndex(link=>link.hash===a?.getAttribute('href'));
  if(i<0)return;
  e.preventDefault();
  if(location.hash!==a!.hash)history.pushState(null,'',a!.hash);
  visit(i,true);
});
function restore(){
  const i=links.findIndex(a=>a.hash===location.hash);
  if(i>=0)visit(i,false);
}
window.addEventListener('popstate',()=>{cancel();requestAnimationFrame(restore)});
measure();
window.addEventListener('load',()=>{measure();restore()});
