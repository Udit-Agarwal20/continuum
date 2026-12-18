import {cubic,match,sample,count,samples,type Point,type Path} from './math';

// Control nets in the approved 744 × 692 coordinate space. Interpolate
// between two different trajectories to form the folds of each sheet.
const sheets:[number,number[],number[]][]=[
[42,[25,104, 234,112, 39,626, 245,574, 410,532, 277,76, 490,43, 636,51, 531,516, 686,605],
    [117,191, 378,195, 105,497, 245,516, 381,534, 308,107, 491,158, 640,164, 523,471, 737,416]],
[40,[42,554, 183,489, 71,222, 211,232, 317,239, 173,680, 257,623, 370,541, 293,111, 493,136, 618,151, 531,491, 662,512],
    [145,658, 65,536, 153,166, 201,208, 384,318, 108,548, 262,538, 394,530, 377,209, 501,214, 603,215, 579,493, 733,527]],
[26,[54,656, 260,531, 316,283, 482,375, 610,446, 666,459, 729,145],
    [35,532, 256,660, 367,364, 494,382, 618,399, 668,421, 738,321]],
[32,[95,148, 271,172, 24,635, 253,552, 409,496, 266,58, 484,45, 650,36, 489,560, 642,503],
    [54,504, 230,454, 98,609, 267,552, 403,501, 291,138, 506,161, 648,173, 536,309, 719,412]],
[20,[89,145, 352,194, 170,494, 236,541, 367,634, 320,82, 482,86, 638,89, 557,409, 725,410],
    [60,109, 430,293, 121,495, 259,552, 391,608, 266,97, 476,87, 644,76, 566,556, 729,439]]
];
export const stages=['Document ingestion','Chunking','Embeddings','Vector storage','Retrieval','Answer generation'];
export const pipeline:Point[]=[[.17,.295],[.5,.295],[.83,.295],[.83,.705],[.5,.705],[.17,.705]];
export const nodes:Point[]=[[.49,.49],[.222,.213],[.641,.155],[.802,.658],[.409,.826],[.14,.612],[.848,.36]];
export const edges=[[5,1],[1,2],[2,0],[0,3],[4,0],[0,5],[3,4],[3,6],[6,4],[1,0]];
const norm=(points:Path)=>points.map(([x,y]):Point=>[x/744,y/692]);
export function origin(){
  return sheets.flatMap(([n,a,b])=>Array.from({length:n},(_,i)=>{
    const t=i/(n-1);
    return sample(norm(cubic(a.map((v,k)=>v+(b[k]!-v)*t+Math.sin(t*Math.PI)*Math.sin(k*8.3)*12))));
  }));
}
// The signed distance to the union of capsules along a reconstructed UA spine.
const spine=sample(norm(cubic([61,133, 233,218, 98,580, 243,535, 407,486, 302,80, 490,76, 621,74, 518,444, 630,528])),110);
export function sdf(x:number,y:number) {
  let d=Infinity,dx=0,dy=0;
  for(let i=1;i<spine.length;i++){
    const a=spine[i-1]!,b=spine[i]!,vx=b[0]-a[0],vy=b[1]-a[1];
    const t=Math.min(1,Math.max(0,((x-a[0])*vx+(y-a[1])*vy)/(vx*vx+vy*vy)));
    const u=x-a[0]-vx*t,v=y-a[1]-vy*t,r=u*u+v*v;
    if(r<d){d=r;dx=u;dy=v}
  }
  const r=Math.sqrt(d);
  return [r-.011,dx/(r||1),dy/(r||1)] as const;
}
function bridge(pos:Point[],i:number,j:number,d:number,turn:boolean){
  const [x,y]=pos[i]!,[u,v]=pos[j]!;
  const dx=u-x,dy=v-y;
  const bend=turn?-.37:d;
  return sample(cubic([x,y,x+dx*.32-dy*bend,y+dy*.32+dx*bend,
    u-dx*.32-dy*(turn?bend:d*.38),v-dy*.32+dx*(turn?bend:d*.38),u,v]));
}
// Ten sectors, each containing two mirrored sets of eight nested leaves.
// The radial study is an alternate Work target, independent of chapter count.
export function ornament(id:number):Path {
  const sector=Math.floor(id/16),layer=id%8,side=id%16<8?1:-1;
  const phi=sector*Math.PI/5-Math.PI/2;
  const t=layer/7;
  return sample(Array.from({length:97},(_,i):Point=>{
    const u=i/96;
    const r=.026+.072*t+(.414-.166*t)*u;
    const theta=phi+side*((.30-.17*t)*Math.sin(Math.PI*u)+.068*Math.sin(2*Math.PI*u));
    return [.5+.93*r*Math.cos(theta),.5+r*Math.sin(theta)];
  }));
}
export function destinations(){
  const a=origin(),b:Path[]=[],c:Path[]=[];
  for(let i=0;i<count;i++){
    const e=Math.floor(i/32),j=i%32,[s,t]=edges[Math.floor(i/16)]!;
    const q=2*j/31-1;
    b.push(bridge(pipeline,e,e+1,.19*q,e===2).map(([x,y],k)=>
      [x+(e===2?.022*q*Math.sin(Math.PI*k/(samples-1)):0),y]));
    c.push(bridge(nodes,s!,t!,(.12+.076*q)*(s!%2?1:-1),false));
  }
  const work:Path[]=[],map:Path[]=[];
  let k=0;
  for(const [n] of sheets){
    const ordered=match(a.slice(k,k+n),b.slice(k,k+n));
    work.push(...ordered);
    map.push(...match(ordered,c.slice(k,k+n)));
    k+=n;
  }
  return [a,work,map] as const;
}
