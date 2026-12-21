const assert=require('node:assert/strict');
const ring=require('./model.js');
const {probe,channel,firstPair}=require('./transport.js');
function close(x,y) {assert(Math.abs(x-y)<1e-8, x+' vs '+y);}
function state(re,im) {return {re,im,prob:re.map((x,i)=>x*x+im[i]*im[i])};}
// Reference entangled with the output through a complex amplitude damping
// channel. Partial transpose eigenvalues are 1/2, q/2, (1-q)/2, -q/2.
for(const q of [0,.03,.5,.75,1]){
  const a=state([1,0,0,0],[0,0,0,0]);
  const b=state([0,0,Math.sqrt(1-q),0],[0,Math.sqrt(q),0,0]);
  const r=channel(a,b,0);
  close(r.entangled,q);close(r.distinguish,q);
  close(channel(a,b,1).entangled,1-q);
}
close(firstPair(state([Math.SQRT1_2,0,0,0],[0,0,0,Math.SQRT1_2])),1);
close(firstPair(state([.5,.5,.5,.5],[0,0,0,0])),0);
for(const alt of [false,true]){
  const f=probe(12,2048,alt);
  const a=ring(12,2048,alt),b=ring(12,2049,alt);
  const seed=f(false);
  for(let i=0;i<12;i++)close(seed[i].entangled,Number(i===0));
  for(let t=1;t<=64;t++){
    const r=f(),u=a.sweep(),v=b.sweep();
    r.forEach((s,i)=>{
      close(s.dephased,0);
      assert(s.distinguish+1e-10>=Math.abs(u.occupation[i]-v.occupation[i]));
      assert(s.entangled<=1+1e-9);
    });
    if(t===5&&alt)assert(Math.abs(r[1].entangled-.514)<.001);
  }
}
console.log('Reference, damping, product, dephasing and binary checks passed.');
