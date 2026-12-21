const assert=require('node:assert/strict');
const ring=require('./model.js'), returns=require('./return.cjs');
function close(x,y) {assert(Math.abs(x-y)<1e-11, x+' vs '+y);}
for(const alternate of [true,false]){
  for(let w=0;w<32;w++)for(let i=0;i<5;i++){
    const r=ring(5,w,alternate);
    r.gate(i);r.gate(i);
    const out=w^(((w>>((i+4)%5))&1)<<i);
    close(r.re[out],1);close(r.observe().norm,1);
  }
  for(const n of [3,5,8,12,16]){
    const f=ring(n,'ones',alternate);
    for(let i=1;i<=8;i++){
      const row=f.sweep();
      close(row.norm,1);close(f.prob.reduce((a,b)=>a+b),1);
      close(row.survival,returns(n,i,alternate?'alternate':'root'));
      close(f.prob.at(-1),returns(n,i,'dephased'));
      if(i===1)row.difference.forEach(d=>close(d,0));
    }
  }
  const f=ring(16,'pulse',alternate);
  f.sweep().occupation.slice(0,15).forEach((p,i)=>close(p,2**(-i-1)));
}
console.log('Both roots, all 5-site basis inputs, normalization, first sweep and independent contraction passed.');
