export const DEFAULTS={version:1,width:960,height:1280,batch:1,alignment:32,locked:true,ratioA:3,ratioB:4,portrait:true};
export const ALIGNMENTS=[8,16,32,64,128,256];
export const gcd=(a,b)=>b?gcd(b,a%b):a;
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
export function snap(v,step){return clamp(Math.round(v/step)*step,Math.ceil(64/step)*step,Math.floor(8192/step)*step)}
export function readState(raw){let s;try{s=typeof raw==='string'?JSON.parse(raw):raw}catch{}s=s&&typeof s==='object'&&!Array.isArray(s)?s:{};let out={...DEFAULTS};for(const k of ['width','height','batch','alignment','ratioA','ratioB'])if(Number.isInteger(s[k]))out[k]=s[k];out.alignment=ALIGNMENTS.includes(out.alignment)?out.alignment:32;out.width=snap(out.width,out.alignment);out.height=snap(out.height,out.alignment);out.batch=clamp(out.batch,1,64);out.ratioA=clamp(out.ratioA,1,8192);out.ratioB=clamp(out.ratioB,1,8192);out.locked=typeof s.locked==='boolean'?s.locked:true;out.portrait=typeof s.portrait==='boolean'?s.portrait:out.width<=out.height;return out}
// Integer lattice: both dimensions stay aligned AND the locked ratio stays exact.
export function fit(a,b,step,{mp,width,height}){
 let d=gcd(a,b);a/=d;b/=d;let unit=step/gcd(a,step);unit=unit*(step/gcd(b,step))/gcd(unit,step/gcd(b,step));let bw=a*unit,bh=b*unit;
 let lo=Math.max(1,Math.ceil(64/bw),Math.ceil(64/bh)),hi=Math.min(Math.floor(8192/bw),Math.floor(8192/bh));
 if(hi<lo)throw Error('This ratio cannot fit the selected alignment within 64–8192 px. Try a smaller alignment.');
 let desired=width!==undefined?width/bw:height!==undefined?height/bh:Math.sqrt(mp*1e6/(bw*bh));let k=clamp(Math.round(desired),lo,hi);return {width:bw*k,height:bh*k};
}
