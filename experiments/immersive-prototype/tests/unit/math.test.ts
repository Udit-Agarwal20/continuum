import {describe,expect,it} from 'vitest';
import {velocityAt} from '../../src/engine/fields/stream';
import {destinations,sdf,ornament} from '../../src/scene/geometry';
import {assignment,morph,match,sample,progress,resolution,count,samples,type Path} from '../../src/scene/math';

describe('absolute scene transfer',()=>{
  const data=destinations();
  it('regenerates correspondence with stable IDs',()=>{
    const other=destinations();
    expect(JSON.stringify(other)).toBe(JSON.stringify(data));
    for(const paths of data){
      expect(paths).toHaveLength(count);
      expect(paths.every(p=>p.length===samples&&p.flat().every(Number.isFinite))).toBe(true);
    }
  });
  it('normalizes arc length and resolves orientation',()=>{
    const path:Path=[[0,0],[1,0],[4,0]];
    expect(sample(path,3)).toEqual([[0,0],[2,0],[4,0]]);
    expect(match([path],[[...path].reverse()])).toEqual([path]);
    const ring:Path=[[1,1],[2,3],[4,1],[1,1]];
    expect(match([ring],[[[2,3],[4,1],[1,1],[2,3]]])).toEqual([ring]);
  });
  it('returns exact resting coordinates and retraces identical samples at 35%',()=>{
    let max=0;
    for(let j=0;j<2;j++)data[j]!.forEach((p,i)=>p.forEach((v,k)=>v.forEach((a,h)=>{
      const b=data[j+1]![i]![k]![h]!;
      if(morph(a,b,.065,0)!==a||morph(a,b,.065,1)!==b)throw Error('Endpoint');
      max=Math.max(max,Math.abs(morph(a,b,.065,.35)-morph(b,a,.065,.65)));
    })));
    expect(max).toBeLessThan(1e-5);
  });
  it('seeks without accumulating intermediate positions',()=>{
    expect([12,85,45,110,10].map(x=>progress(x,10,110))).toEqual([.02,.75,.35,1,0]);
  });
  it('rejects invalid domains',()=>{
    expect(()=>sample([[0,0],[0,0]])).toThrow();
    expect(()=>progress(NaN,1,2)).toThrow();
    expect(()=>resolution(0,700,2)).toThrow();
    expect(()=>match([[]],[])).toThrow();
  });
  it('limits backing dimensions',()=>{
    for(const [w,h] of [[390,844],[1440,900],[5120,2880]] as const){
      const [x,y]=resolution(w,h,3);
      expect(x*y).toBeLessThanOrEqual(3000000);
      expect(x).toBeLessThanOrEqual(1.5*w);
    }
  });
});
describe('stream potential',()=>{
  const psi=(d:number,x:number,y:number)=>.003*d+d*d/(d*d+.0009)*(.0001+.004*Math.exp(-32*(x*x+y*y)));
  it('has constant boundary value under a local disturbance',()=>{
    expect(psi(0,.2,.1)).toBe(0);
    expect(psi(0,.5,.4)).toBe(0);
  });
  it('keeps the rotated gradient tangent to a test circle',()=>{
    const [u,v]=velocityAt((x,y)=>psi(Math.hypot(x,y)-.1,x,y),.06,.08,1e-6);
    expect(Math.abs(.6*u+.8*v)).toBeLessThan(1e-7);
  });
  it('is tangent at a flat test boundary',()=>{
    expect(velocityAt((x,y)=>psi(x,x,y),0,.025,1e-6)[0]).toBeCloseTo(0,9);
  });
  it('bounds displacement by clearance along the reconstructed spine',()=>{
    for(const path of destinations()[0])for(const [x,y] of path.filter((_,i)=>i%9===0)){
      const [d,nx,ny]=sdf(x,y);
      const step=Math.min(.02,.38*Math.abs(d));
      const [after]=sdf(x+step*ny,y-step*nx);
      if(!Number.isFinite(after)||d*after<0)throw Error('Side changed');
    }
  });
});

describe('refined field',()=>{
  it('avoids trapping the last strand and resolves ties deterministically',()=>{
    expect(assignment([[1,2],[1,8]])).toEqual([1,0]);
    expect(assignment([[1,1],[1,1]])).toEqual([0,1]);
    expect(()=>assignment([[NaN]])).toThrow();
    expect(()=>assignment([[0,1]])).toThrow();
  });
  it('keeps the alternate Work pose inside the plate and out of the other endpoints',()=>{
    const [a,,c]=destinations();
    for(let i=0;i<count;i++){
      const path=ornament(i);
      expect(path).toHaveLength(samples);
      expect(path.flat().every(n=>n>0&&n<1)).toBe(true);
      expect(morph(a[i]![0]![0],path[0]![0],.02,0)).toBe(a[i]![0]![0]);
      expect(morph(path[0]![0],c[i]![0]![0],.02,1)).toBe(c[i]![0]![0]);
    }
  });
});
