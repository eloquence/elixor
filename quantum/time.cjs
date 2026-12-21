// Run with node quantum/time.cjs. Addresses include the player's preceding row.
const assert = require('node:assert/strict');
const {stream, circuitWindow, startingRow} = require('../circuits/model.js');
const {circuitSites} = require('../circuits/space/graph.js');

// The two immediate neighbors determine the two possible arrivals.
// For each prefix of N-3 turns there should be four possibilities,
// for N-2 turns two complementary possibilities, then only one.
function exhaustive(n) {
  const groups = Array.from({length:3}, (_,i)=>new Uint8Array(2**(n-3+i)));
  for(let w=0;w<2**(n-1);w++) {
    const row=Array.from({length:n},(_,i)=>i ? (w>>(i-1))&1 : 1);
    const b=stream(row,n*n+n);
    let t=n, word=0;
    // Translate the first bit to n to use the actual previous address.
    const s=new Uint8Array(b.length+n);
    // Previous row is S[-n..-1]. In particular S[-1]=S[n-1]^S[n-2].
    // Reconstruct backwards directly to avoid any cyclic boundary assumption.
    s.set(b.subarray(0,s.length-n),n);
    for(let i=n-1;i>=0;i--)s[i]=s[i+n]^s[i+n-1];
    const parents=2*s[0]+s[1];
    assert.equal(parents,2*(1-s[n-1])+1-s[n+1]);
    for(let j=0;j<n-1;j++){
      word=2*word+s[t+n];
      t+=n-1+s[t+n];
      assert(s[t]);
    }
    groups.forEach((g,i)=>g[word>>(2-i)]|=1<<parents);
  }
  assert(groups[0].every(v=>v===15));
  assert(groups[1].every(v=>v===9 || v===6));
  assert(groups[2].every(v=>v && !(v&(v-1))));
}
for(let n=3;n<=16;n++)exhaustive(n);
console.log('All occupied starts, N=3 through 16 passed.');

function survey(n,rows) {
  const {bits,loops,lift}=circuitWindow(startingRow(0n,0,n),rows*n);
  const owners=new Int32Array(3*bits.length);
  const masks=Array.from({length:n},(_,i)=>1n<<BigInt(i));
  for(let i=n;i<bits.length;i++) masks.push(masks[i-1]^masks[i-n]);
  function sites(loop) {
    const g=circuitSites(lift(loop),n);
    return Array.from(g.bits,(v,i)=>3*(v+n)+g.ports[i]);
  }
  loops.forEach((loop,i)=>{
    for(const s of sites(loop))owners[s]=i+1;
  });
  const results={};
  let example;
  for(const [id,loop] of loops.entries()){
    const path=sites(loop),basis=new Map();
    function reduce(x,insert=false){
      while(x){
        const p=x&-x;
        if(!basis.has(p)){
          if(insert)basis.set(p,x);
          return x;
        }
        x^=basis.get(p);
      }
      return 0n;
    }
    for(const s of path){
      if(basis.size===n)break;
      reduce(masks[Math.floor(s/3)],true);
    }
    for(const s of path){
      const k=s%3,t=(s-k)/3;
      // k=2 enters along the long backbone bond, k=1 along the short.
      if(!k || t<n || t+1>=bits.length)continue;
      const long=bits[t-n],short=bits[t-n+1];
      const incoming=k===2 ? long : short;
      const other=k===2?t-n+1:t-n;
      const partner=3*other; // contact comes from port 0
      const status=!bits[other]?'absent':!owners[partner]?'unresolved':owners[partner]===id+1?'self':'external';
      const fixed=basis.size===n || !reduce(masks[other]);
      if(incoming)assert(fixed && (status==='self'||status==='absent'));
      const key=(incoming?'backbone_':'side_')+status+(fixed?'Fixed':'Free');
      results[key]=(results[key]||0)+1;
      if(!fixed && status==='external' && (!example || example.length>path.length))
        example={id:id+1,length:path.length,t,k,other,source:owners[partner],rank:basis.size};

      if(n===249 && t===17481 && k===2){
        assert(!fixed && status==='external');
        // Keep the receiver and as many subsequent turns as possible.
        // Use a separate basis so this trial cannot affect the survey.
        const saved=new Map(basis);
        const visited=[t];
        let u=t;
        while(true){
          const next=u+n-1+bits[u+n];
          const pivot=reduce(masks[next],true);
          if(!reduce(masks[other])){
            basis.delete(pivot&-pivot);
            break;
          }
          visited.push(next);
          u=next;
        }
        // Choose a null vector that toggles the source, then back-substitute.
        const v=reduce(masks[other]);
        let delta=v&-v;
        function parity(x){
          let p=0;
          while(x){x&=x-1n;p^=1;}
          return p;
        }
        for(let i=n-1;i>=0;i--){
          const key=1n<<BigInt(i);
          if(basis.has(key) && parity(basis.get(key)&delta))delta|=key;
        }
        const seed=Array.from(bits.slice(0,n),(x,i)=>x^Number(delta>>BigInt(i)&1n));
        const alt=stream(seed,bits.length);
        for(const site of path)assert(alt[Math.floor(site/3)]);
        assert.equal(alt[other],0);
        for(const at of visited)assert(alt[at]);
        assert.notEqual(alt[u+n],bits[u+n]);
        console.log({sameTurns:visited.length-1,firstDifference:visited.length,
          changedSeedBits:delta.toString(16),rankBefore:basis.size});
        basis.clear();
        for(const [key,value] of saved)basis.set(key,value);
      }
    }
  }
  console.log({n,rows,loops:loops.length,results,example});
}
for(const n of [15,31,63,249])survey(n,16*n);
