// Q = N+1 = 4^k. Coordinates (x,y) mean S[N²+x+yN] in the all-ones history.
// At y=Q+1 the address is 2NQ+x. The three words are indexed by x mod 6.
const assert = require('node:assert/strict');
const word = (q,x) => Number(['100010','100111','010111'][x < -q ? 0 : x < 0 ? 1 : 2][(x%6+6)%6]);

function triangle(n,bits) {
  const q = n+1;
  for (let x=-2*q; x<n; x++) {
    assert.equal(bits[2*n*q+n+x],word(q,x));
    // Back up 3Q rows in the next universe. Over GF(2) this uses four bits.
    assert.equal(word(q,x),word(4*q,x)^word(4*q,x-q)^word(4*q,x-2*q)^word(4*q,x-3*q));
  }
}

// The first site of the alternate twin has lift (-3,-5). Follow each
// unit step to avoid changing sheets when the address crosses a row.
function rotate(path,n) {
  let x=-3, y=-5;
  return path.map((s,i)=>{
    const t=Math.floor(s/3)-n*n-n;
    if (i) {
      const d=Math.floor(s/3)-Math.floor(path[i-1]/3);
      const dy=Math.round(d/n);
      x+=d-dy*n;
      y+=dy;
    }
    assert.equal(t,x+y*n);
    return [-x-y-n-1,x+2,s%3];
  });
}

// Touch every check/hexagon component incident to the crossing circuits.
// Give any cropped fragments the benefit of all possible reconnections.
function third(n,bits,index,count,step) {
  const seen=new Uint8Array(bits.length), open=new Set();
  const visited=s=>seen[Math.floor(s/3)] & (1<<(s%3));
  let closed=0, maximum=0, fragments=0;
  for (const first of index.keys()) {
    if (visited(first)) continue;
    const hits=new Set();
    function visit(s) {
      seen[Math.floor(s/3)] |= 1<<(s%3);
      if (index.has(s)) hits.add(index.get(s));
    }
    visit(first);
    function walk(c) {
      let s=first;
      for (;;) {
        const at=Math.floor(s/3)+[0,1,n][(s%3+c)%3];
        if (at<n || at>=bits.length) return false;
        s=step(s,c);
        if (s===first) return true;
        assert(!visited(s));
        visit(s);
        c=3-c;
      }
    }
    if (walk(1)) {
      closed++;
      maximum=Math.max(maximum,hits.size);
    } else {
      assert(!walk(2));
      fragments++;
      for (const id of hits) open.add(id);
    }
  }
  console.log('  Third pairing', {closed,fragments,maximum,openUnion:open.size,count});
  assert(open.size<=maximum && maximum<count);
}

// The rotated twin also closes in its own universe. Classify its contacts
// by tracing the actual hub, then the short connector and remaining strand.
function boundary(a,rotated,step,twin) {
  const {n}=a;
  const path=rotated.map(([x,y,k])=>3*(n*n+n+x+y*n)+k);
  const own=new Set(path), ext=new Set();
  const original=new Map(twin.map((s,i)=>[s,i]));
  const mapped=new Map(path.map((s,i)=>[s,i]));
  for (const [i,s] of path.entries()) {
    assert.equal(step(s,i%2),path[(i+1)%path.length]);
    const t=step(s,2);
    assert.equal(mapped.get(t),original.get(step(twin[i],1)));
    if(!own.has(t)) ext.add(t);
  }
  assert.equal(ext.size,n+1);
  let u=a.sites[a.label.indexOf(-1)], start=u;
  for(let i=0;i<a.hub;i++) {
    ext.delete(u);
    u=step(u,i%2);
  }
  assert.equal(start,u);
  const hub=n+1-ext.size;
  assert.equal(hub,(n-1)/2);
  for(const s of ext) {
    u=s;
    let period=0;
    do {u=step(u,period++%2);} while(period<24 && u!==s);
    if(u===s && period===24) {
      ext.delete(s);
      break;
    }
  }
  assert.equal(ext.size,(n+1)/2);
  const other=ext.size;
  start=ext.values().next().value;
  for(const c of [0,1]) {
    u=start;
    for(let i=0;i<2*n;i++) {
      if(Math.floor(u/3)<2*n || Math.floor(u/3)>=3*n*n)break;
      ext.delete(u);
      u=step(u,(c+i)%2);
    }
  }
  assert.equal(ext.size,0);
  console.log('  Rotated twin contacts in same universe',{hub,other,link:1});
}
module.exports={triangle,rotate,third,boundary};
