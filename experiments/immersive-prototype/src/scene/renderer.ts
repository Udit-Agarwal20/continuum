import {Renderer, Geometry, Mesh, Program} from 'ogl';
import source from './field.vert?raw';
import fragment from './field.frag?raw';
import type {FieldRenderer} from '../engine/rendering/field';
import {destinations,sdf,ornament,origin} from './geometry';
import {samples as fullSamples,count as fullCount,sample,type Path} from './math';

export type Rect={x:number;y:number;width:number;height:number};
export interface Adapter extends FieldRenderer {
  seek(progress:number,rect:Rect,radial:boolean):void;
  settling():boolean;
}

function originOrFull(local:boolean){
  if(!local)return [...destinations()];
  return [origin().filter((_,i)=>i%2===0).map(path=>sample(path,fullSamples/2))];
}

function pack(local:boolean) {
  const count=local?fullCount/2:fullCount,samples=local?fullSamples/2:fullSamples;
  const field=originOrFull(local);
  const paths=local?field:field.concat([Array.from({length:count},(_,i)=>ornament(i))]);
  const size=count*samples*2;
  const sets=paths.map(()=>new Float32Array(size*4));
  const info=new Float32Array(size*4),gradient=new Float32Array(size*2);
  const index=new Uint16Array(count*(samples-1)*6);
  const write=(data:Float32Array,path:Path,j:number,i:number)=>{
    const a=path[Math.max(j-1,0)]!,b=path[Math.min(j+1,samples-1)]!;
    const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;
    data.set([...path[j]!,dx/len,dy/len],i*4);
  };
  let k=0;
  for(let id=0;id<count;id++)for(let j=0;j<samples;j++){
    const i=(id*samples+j)*2;
    const [d,x,y]=sdf(...paths[0]![id]![j]!);
    for(const v of [i,i+1]){
      paths.forEach((p,f)=>write(sets[f]!,p[id]!,j,v));
      info.set([v===i?-1:1,local?id*2:id,j/(samples-1),d],v*4);
      gradient.set([x,y],v*2);
    }
    if(j<samples-1){index.set([i,i+1,i+2,i+2,i+1,i+3],k);k+=6}
  }
  return {position:{size:4,data:sets[0]!},...(local?{}:{
      pipeline:{size:4,data:sets[1]!},network:{size:4,data:sets[2]!},rosette:{size:4,data:sets[3]!}
    }),info:{size:4,data:info},gradient:{size:2,data:gradient},
    index:{data:index}};
}

export function create(canvas:HTMLCanvasElement,local=false):Adapter {
  if(!canvas.getContext('webgl2',{alpha:true,depth:false,antialias:false,premultipliedAlpha:true}))throw Error('WebGL2 unavailable');
  const renderer=new Renderer({canvas,alpha:true,webgl:2,premultipliedAlpha:true,depth:false,antialias:false});
  const gl=renderer.gl;
  if(!renderer.isWebgl2)throw Error('WebGL2 unavailable');
  const uniforms={
    viewport:{value:new Float32Array(2)},box:{value:new Float32Array(4)},
    pointer:{value:new Float32Array(3)},progress:{value:0},time:{value:0},limit:{value:1},project:{value:0}
  };
  const geometry=new Geometry(gl,pack(local));
  const vertex=local?source.replace('#version 300 es','#version 300 es\n#define LOCAL'):source;
  const program=new Program(gl,{vertex,fragment,uniforms,transparent:true,cullFace:false,depthTest:false,depthWrite:false});
  // OGL removes the program but leaves the attached shaders to the host.
  // Mark them for deletion after unlinking or program disposal.
  for(const shader of gl.getAttachedShaders(program.program)??[])gl.deleteShader(shader);
  if(!gl.getProgramParameter(program.program,gl.LINK_STATUS)){
    geometry.remove();program.remove();throw Error('Shader unavailable');
  }
  program.setBlendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const mesh=new Mesh(gl,{geometry,program,frustumCulled:false});
  let strength=0,speed=0,target=0,projectTarget=0;
  let box:Rect;
  const cursor=uniforms.pointer.value;
  return {
    resize(w,h){
      if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h);
      uniforms.viewport.value.set([innerWidth,innerHeight]);
      uniforms.limit.value=Math.min(1.1,Math.max(.92,innerWidth/1440));
    },
    setPointer(point){
      if(point){cursor[0]=point.x;cursor[1]=point.y}
      target=point?1:0;
    },
    settling(){return Math.abs(speed)+Math.abs(target-strength)>.001},
    seek(p,r,radial){
      projectTarget=radial?1:0;
      if(local){uniforms.viewport.value[0]=r.width;uniforms.viewport.value[1]=r.height}
      box=r;
      uniforms.progress.value=p;
      const a=uniforms.box.value;
      a[0]=r.x;a[1]=r.y;a[2]=r.width;a[3]=r.height;
    },
    render(dt){
      for(let i=0;i<4;i++){
        speed+=((target-strength)*180-27*speed)*dt/4;
        strength+=speed*dt/4;
      }
      cursor[2]=strength;
      const project=uniforms.project;
      project.value+=(projectTarget-project.value)*(1-Math.exp(-dt*8));
      if(Math.abs(projectTarget-project.value)<.001)project.value=projectTarget;
      if(!local)uniforms.time.value+=dt;
      gl.disable(gl.SCISSOR_TEST);
      gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
      const sx=canvas.width/uniforms.viewport.value[0]!,sy=canvas.height/uniforms.viewport.value[1]!;
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(box.x*sx,(uniforms.viewport.value[1]!-box.y-box.height)*sy,box.width*sx,box.height*sy);
      renderer.render({scene:mesh,clear:false,sort:false,frustumCull:false});
      gl.disable(gl.SCISSOR_TEST);
    },
    dispose(){
      gl.useProgram(null);
      geometry.remove();
      program.remove();
    }
  };
}
