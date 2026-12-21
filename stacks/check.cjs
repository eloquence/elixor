// node stacks/check.cjs. No folding or artificial joins at stack boundaries.
const assert=require('node:assert/strict');
const {startingRow,circuitWindow,stream}=require('../circuits/model.js');
const ones=n=>Array(n).fill(1);
const same=(s,x,y,n)=>s.subarray(x,x+n).every((v,i)=>v===s[y+i]);
{
  const s=stream(ones(7),400);
  const period=Array.from({length:127},(_,i)=>i+1).find(k=>same(s,0,k,7));
  assert.equal(period,127);
  const f=circuitWindow(startingRow(0n,0,7),3*period);
  const loops=f.loops.filter(l=>l.start<2*period);
  console.log('N=7, period',period,'edge counts per period',loops.map(l=>2*l.count));
}
function study(n,stacks){
  const A=[1,2,n+1,2*n+1,3*n,4*n-1,3*n-1,3*n-2,2*n-2,n-2,n-1,0];
  const B=[1,2,n+2,n+3,2*n+2,3*n+1,3*n,4*n-1,3*n-1,2*n-1,n,0];
  // Verify the templates against complete Bonds circuits.
  const f=circuitWindow(startingRow(0n,0,n),Math.min(1e6,n**3*4));
  const types=new Set();
  for(const l of f.loops) if(l.count===6){
    const path=f.lift(l),anchor=(l.start>>1)-1;
    const offsets=path.slice(0,12).map(({node,k},j)=>
      (path[j+(node&1)].node>>1)-[0,1,n][k]-anchor);
    types.add(offsets.join());
  }
  assert.deepEqual(types,new Set([A.join(),B.join()]));
  // Each occupied edge is one equation on the seed. Work in the N
  // consecutive readings ending at the latest address. D^N = 1+D.
  const high=1n<<BigInt(n);
  function mul(a,b){
    let c=0n;
    while(b){
      if(b&1n)c^=a;
      b>>=1n;a<<=1n;
      if(a&high)a^=high|3n;
    }
    return c;
  }
  const cache=new Map();
  function mask(k){
    if(cache.has(k))return cache.get(k);
    let r=1n;
    for(let i=k,x=2n;i;i=Math.floor(i/2),x=mul(x,x))if(i%2)r=mul(r,x);
    cache.set(k,r);
    return r;
  }
  function rank(groups){
    const end=Math.max(...groups.map(([t])=>t))+4*n;
    const basis=new Map();
    for(const [t,shape] of groups)for(const d of shape){
      let x=mask(end-t-d),y=1;
      while(x){
        const p=x&-x;
        if(!basis.has(p)){basis.set(p,[x,y]);break}
        const [u,v]=basis.get(p);x^=u;y^=v;
      }
      if(!x&&y)return -1;
    }
    return basis.size;
  }
  const L=n**3;
  const offsets=[0,...[1,n,n*n,n-2,n+1,2*n-1].flatMap(d=>[d,-d])];
  for(const shape of [A,B])assert.equal(rank([[0,shape]]),8);
  console.log('N',n);
  for(const h of [n-1,n,n+1]){
    const tally={};
    for(const a of [A,B])for(const b of [A,B])for(const j of offsets){
      const r=rank([[0,a],[h*n*n+j,b]]);
      tally[r]=(tally[r]||0)+1;
    }
    console.log('depth',h,tally);
  }
  const lag=L-n-1;
  console.log('same anchor AA AB BA BB', [A,B].flatMap(a=>[A,B].map(b=>rank([[0,a],[L,b]]))),
    'B drift ranks',Array.from({length:5},(_,k)=>rank(Array.from({length:k+1},(_,i)=>[i*lag,B]))));
  if((n&(n+1))===0){
    // Coefficients of S[t+L] + S[t+L-1] + S[t+L-4]
    // equal S[t+n] + S[t+n-2] + S[t+n-4] for all histories.
    assert.equal(mask(0)^mask(1)^mask(4),mask(L-n)^mask(L-n+2)^mask(L-n+4));
  }
  const s=stream(ones(n),stacks*L+5*n);
  // Only count placements with margin on both sides of their stack.
  let sources=0,hits=0,longest=0,example=null,background=0,slots=0;
  const has=t=>B.every(j=>s[t+j]);
  for(let k=0;k<stacks-1;k++){
    for(let t=k*L+2*n;t<(k+1)*L-5*n;t++){
      slots++;
      if(has(t+lag))background++;
      if(!has(t))continue;
      sources++;
      if(has(t+lag)){
        hits++;
        let run=2;
        while(k+run<stacks&&t-k*L-run*(n+1)>=0&&has(t+run*lag))run++;
        if(run>longest){longest=run;example=t;}
      }
    }
  }
  console.log({stacks,sources,hits,background,slots,longest,example});
}
for(const [n,k] of [[31,32],[63,16],[127,8],[249,3],[255,3]])study(n,k);
// Confirm the four-stack example without the template matcher.
for(let k=0;k<4;k++){
  const n=63,t=1069613+k*(n**3-n-1);
  const f=circuitWindow(startingRow(BigInt(t),0,n),6*n);
  const loop=f.loops.find(l=>l.start===2);
  assert.equal(loop.count,6);
  assert.equal(f.lift(loop).slice(0,-1).map(p=>p.k).join(''),'020210102121');
  console.log('stack, frame, row, column',Math.floor(t/n**3),Math.floor(t/n**2)%n,Math.floor(t/n)%n,t%n);
}
