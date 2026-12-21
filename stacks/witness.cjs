const {stream,circuitWindow,startingRow}=require('../circuits/model.js');
const assert=require('node:assert/strict');
for(const n of [31,63,127,255]){
 const L=n**3;
 const B=[1,2,n+2,n+3,2*n+2,3*n+1,3*n,4*n-1,3*n-1,2*n-1,n,0];
 const a=L+1,b=L-n-1;
 const bits=stream(Array(n).fill(1),100000000+2*L+6*n);
 function has(t){
   for(const i of B)if(!bits[t+i])return false;
   return true;
 }
 let count=0,first;
 for(let t=0;t<100000000;t++){
   if(!has(t)||!has(t+2*a)||!has(t+2*b))continue;
   assert(has(t+a)&&has(t+b)&&has(t+a+b));
   if(t%L<3*n||t%L>L-6*n)continue;
   count++;
   if(first===undefined&&t%n>=2&&t%n<n-2&&Math.floor(t/n)%n>=2&&Math.floor(t/n)%n<n-6)first=t;
 }
 console.log(n,count,first);
 if(first===undefined)continue;
 for(const i of [0,b,a,2*b,a+b,2*a]){
   const t=first+i,f=circuitWindow(startingRow(BigInt(t),0,n),6*n);
   const l=f.loops.find(l=>l.start===2);
   assert.equal(l.count,6);
   assert.equal(f.lift(l).slice(0,-1).map(p=>p.k).join(''),'020210102121');
   console.log(t,Math.floor(t/L),Math.floor(t/(n*n))%n,Math.floor(t/n)%n,t%n);
 }
}
