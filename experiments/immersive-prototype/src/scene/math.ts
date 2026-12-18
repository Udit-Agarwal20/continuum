export type Point = [number, number];
export type Path = Point[];
export const count = 160, samples = 152;
export const clamp = (n:number) => Math.max(0, Math.min(1,n));
export function progress(y:number,a:number,b:number) {
  if (![y,a,b].every(Number.isFinite) || a>=b) throw new RangeError('Invalid scroll corridor');
  return clamp((y-a)/(b-a));
}
export function ease(t:number) {
  const u=clamp(t);
  return u*u*u*(10+u*(6*u-15));
}
export function morph(a:number,b:number,bend:number,t:number) {
  const w=ease(t);
  return (1-w)*a+w*b+4*w*(1-w)*bend;
}
export function resolution(width:number,height:number,dpr:number,light=false) {
  if (![width,height,dpr].every(x=>Number.isFinite(x)&&x>0)) throw new RangeError('Invalid dimensions');
  const scale=Math.min(light?1:1.5,dpr,Math.sqrt((light?1500000:3000000)/(width*height)));
  return [Math.max(1,Math.floor(width*scale)),Math.max(1,Math.floor(height*scale))] as const;
}
const distance=(a:Point,b:Point)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export function sample(input:Path,n=samples):Path {
  if(input.length<2||n<2||!Number.isInteger(n)) throw new RangeError('Invalid sampling');
  const s=[0];
  for(let i=1;i<input.length;i++)s.push(s[i-1]!+distance(input[i-1]!,input[i]!));
  const length=s.at(-1)!;
  if(!Number.isFinite(length)||!length)throw new RangeError('Invalid curve');
  let j=1;
  return Array.from({length:n},(_,i):Point=>{
    const d=i*length/(n-1);
    while(j<s.length-1&&s[j]!<d)j++;
    const a=input[j-1]!, b=input[j]!, t=(d-s[j-1]!)/(s[j]!-s[j-1]!||1);
    return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  });
}
export function cubic(p:number[]):Path {
  const out:Path=[];
  for(let k=0;k+7<p.length;k+=6){
    for(let j=k?1:0;j<=48;j++){
      const t=j/48, u=1-t;
      const coord=(i:number)=>u**3*p[i]!+3*u*u*t*p[i+2]!+3*t*t*u*p[i+4]!+t**3*p[i+6]!;
      out.push([coord(k),coord(k+1)]);
    }
  }
  return out;
}
function describe(p:Path){
  const a=p[0]!,b=p.at(-1)!;
  const angle=(v:Point,w:Point)=>Math.atan2(w[1]-v[1],w[0]-v[0]);
  const knots=Array.from({length:9},(_,i)=>p[Math.round((p.length-1)*i/8)]!);
  const headings=knots.slice(1).map((point,i)=>angle(knots[i]!,point));
  const turns=headings.slice(1).map((h,i)=>h-headings[i]!);
  return {a,b,knots,turns,start:angle(a,p[1]!),end:angle(p.at(-2)!,b),
    len:p.reduce((v,x,i)=>i?v+distance(x,p[i-1]!):0,0)};
}
type Description=ReturnType<typeof describe>;
function cost(p:Description,q:Description){
  // Penalize a pair whose endpoint travel segments cross.
  const side=(a:Point,b:Point,c:Point)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  const cross=side(p.a,q.a,p.b)*side(p.a,q.a,q.b)<0&&side(p.b,q.b,p.a)*side(p.b,q.b,q.a)<0;
  let interior=0,turn=0;
  for(let i=0;i<7;i++){
    interior+=distance(p.knots[i+1]!,q.knots[i+1]!);
    turn+=1-Math.cos(p.turns[i]!-q.turns[i]!);
  }
  return .09*interior+.035*turn+distance(p.a,q.a)+distance(p.b,q.b)+.13*Math.abs(p.len-q.len)
    +.06*(2-Math.cos(p.start-q.start)-Math.cos(p.end-q.end))+(cross?.24:0);
}
// Hungarian assignment. Slot zero starts each augmenting path. Potentials
// keep residual costs nonnegative. Ties resolve in input order.
export function assignment(matrix:number[][]){
  const n=matrix.length;
  if(matrix.some(row=>row.length!==n||!row.every(Number.isFinite)))throw new RangeError('Invalid costs');
  const u=new Float64Array(n+1),v=u.slice();
  const owner=new Int32Array(n+1),prev=owner.slice();
  for(let row=1;row<=n;row++){
    owner[0]=row;
    const slack=new Float64Array(n+1).fill(Infinity),seen=new Uint8Array(n+1);
    let col=0;
    do {
      seen[col]=1;
      const i=owner[col]!;
      let delta=Infinity,next=0;
      for(let j=1;j<=n;j++)if(!seen[j]){
        const c=matrix[i-1]![j-1]!-u[i]!-v[j]!;
        if(c<slack[j]!){slack[j]=c;prev[j]=col}
        if(slack[j]!<delta){delta=slack[j]!;next=j}
      }
      for(let j=0;j<=n;j++){
        if(seen[j]){
          const k=owner[j]!;
          u[k]=u[k]!+delta;v[j]=v[j]!-delta;
        }else slack[j]=slack[j]!-delta;
      }
      col=next;
    }while(owner[col]);
    do {
      const last=prev[col]!;
      owner[col]=owner[last]!;
      col=last;
    }while(col);
  }
  const order:number[]=[];
  for(let j=1;j<=n;j++)order[owner[j]!-1]=j-1;
  return order;
}

// All three current sets are open. Closed loops also try rotated seams.
export function match(from:Path[],to:Path[]){
  if(from.length!==to.length)throw new RangeError('Unpaired family');
  const candidates=to.map(path=>{
    const closed=distance(path[0]!,path.at(-1)!)<1e-7;
    const variants:Path[]=[];
    for(let k=0;k<(closed?path.length-1:1);k++){
      const p=closed?[...path.slice(k,-1),...path.slice(0,k+1)]:path;
      variants.push(p,[...p].reverse());
    }
    return variants.map(p=>({p,d:describe(p)}));
  });
  const pairs=from.map((path,i)=>{
    const d=describe(path);
    return candidates.map((list,j)=>{
      let best=list[0]!,score=Infinity;
      for(const item of list){
        const value=cost(d,item.d);
        if(value<score){best=item;score=value}
      }
      // Discourage an otherwise nearly free swap across a sheet.
      return {path:best.p,score:score+.08*Math.abs(i-j)/from.length};
    });
  });
  return assignment(pairs.map(row=>row.map(pair=>pair.score))).map((j,i)=>pairs[i]![j]!.path);
}
