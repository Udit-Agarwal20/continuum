// Decode the local recordings in the same Chrome installation.
// Keep the preview evidence independent of the site and its renderer.
import {chromium} from 'playwright';
import {readFileSync} from 'node:fs';
const browser=await chromium.launch({channel:'chrome'});
try{
  for (const variant of ['a','b']){
    const path='../../docs/immersive-d/'+variant+'/';
    const bytes=readFileSync(path+'walkthrough.webm');
    const p=await browser.newPage({viewport:{width:1200,height:812}});
    await p.route('http://film.local/**',route=>route.fulfill({contentType:'text/html',body:'<style>body{margin:0;background:#162322;color:#e9f1ee;font:12px monospace}canvas{display:block}figure{float:left;margin:0;height:203px}</style><video muted hidden></video>'}));
    await p.goto('http://film.local/');
    console.log(variant,await p.evaluate(async data=>{
      const video=document.querySelector('video');
      const once=event=>new Promise((resolve,reject)=>{
        video.addEventListener(event,resolve,{once:true});
        video.onerror=()=>reject(Error(video.error.message));
      });
      const ready=once('loadeddata');
      video.src=URL.createObjectURL(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:'video/webm'}));
      await ready;
      if(!Number.isFinite(video.duration)){
        const sought=once('seeked');video.currentTime=10000;await sought;
      }
      for(const portion of [.055,.125,.17,.2,.23,.28,.35,.39,.42,.5,.61,.65,.72,.81,.85,.95]){
        const sought=once('seeked');video.currentTime=portion*video.duration;await sought;
        const f=document.createElement('figure'),c=document.createElement('canvas');
        c.width=300;c.height=188;
        c.getContext('2d').drawImage(video,0,0,c.width,c.height);
        f.append(c,video.currentTime.toFixed(2)+' s');document.body.append(f);
      }
      return [video.videoWidth,video.videoHeight,video.duration];
    },bytes.toString('base64')));
    await p.screenshot({path:path+'filmstrip.png'});await p.close();
  }
}finally{await browser.close()}
