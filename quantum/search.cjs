// Search all endpoint-one windows, three single input positions, and
// 1..32 returns per stage. Stop at the first two-stage AND witness.
const assert=require('node:assert/strict');

function search(n) {
  // Slot zero is the low bit. Each raw step shifts the window and appends
  // the XOR of its old endpoints. Count *every* return to endpoints 1,1.
  const high=1<<(n-1);
  const tick=new Int32Array(2*high);
  for(let w=high+1;w<2*high;w+=2) {
    let s=w;
    do {
      const next=(s&1)^Number(!!(s&high));
      s=(s>>>1)|(next*high);
    } while(!(s&1 && s&high));
    tick[w]=s;
  }
  const g=tick.slice();
  for(let h=1;h<=32;h++) {
    for(let w=high+1;w<2*high;w+=2) {
      for(let p=1;p<n-1;p++) {
        const a=1<<p;
        if((w|g[w]|g[w|a])&a) continue;
        for(let q=1;q<n-1;q++) {
          const b=1<<q;
          if(p===q || w&b) continue;
          const and=t=>!((g[t]|g[t|a]|g[t|b])&a) && !!(g[t|a|b]&a);
          if(!and(w)) continue;
          for(let r=1;r<n-1;r++) {
            const c=1<<r;
            if((a|b|w)&c || !and(w|c)) continue;
            const works=[0,a,b,a|b].every(u=>{
              const zero=g[w|u], one=g[w|u|c];
              return !(g[zero|a]&a) && !(g[zero&~a]&a)
                && !!(g[one|a]&a) && !(g[one&~a]&a);
            });
            if(works) return {n,h,p,q,r,w};
          }
        }
      }
    }
    for(let w=high+1;w<2*high;w+=2) g[w]=tick[g[w]];
  }
}

for(let n=5;n<=12;n++) {
  const result=search(n);
  console.log(n,result || 'no match');
  if(n<12) assert(!result);
  else assert.deepEqual(result,{n:12,h:17,p:3,q:10,r:2,w:2161});
}
