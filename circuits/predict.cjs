// Targeted test of the hub address and pair count inferred at 63, 255, 1023.
// Trace only the predicted hub, all its neighbors, and the 24-site links.
const {stream,startingRow} = require('./model.js');
const assert = require('node:assert/strict');

function predict(n) {
  const start = (n+1)*(n+8)/2-5;
  const bits = stream(startingRow(0n,0,n),3*n*n+n);
  const offsets = [0,1,n];
  const owner = new Int32Array(bits.length*3);
  const profiles = [null];
  function step(s,c) {
    const k=s%3, a=(s-k)/3+offsets[(k+c)%3];
    if(a<n || a>=bits.length) return -1;
    for(const j of [(k+1)%3,(k+2)%3]) {
      const b=a-offsets[(j+c)%3];
      if(bits[b]) return 3*b+j;
    }
    throw Error('unpaired site');
  }
  function trace(first) {
    if(first<0 || owner[first]) return;
    const id=profiles.length, contacts=[], visited=[];
    let s=first;
    do {
      if(s<0 || owner[s]===-1) {
        for(const site of visited) owner[site]=-1;
        return;
      }
      assert(!owner[s]);
      visited.push(s);
      owner[s]=id;
      contacts.push(step(s,2));
      s=step(s,contacts.length%2);
    } while(s!==first);
    profiles.push(contacts);
    return id;
  }
  const port=offsets.findIndex(o=>bits[n+start-o]);
  assert(port>=0);
  trace(3*(n+start-offsets[port])+port);
  for(const s of profiles[1]) trace(s);
  function profile(j) {
    const p=new Map();
    for(const s of profiles[j]) p.set(owner[s],(p.get(owner[s])||0)+1);
    return p;
  }
  const family=new Map();
  for(let j=2;j<profiles.length;j++) {
    const p=profile(j), size=profiles[j].length;
    if(p.size!==3 || p.get(1)!==size/2-3 || p.get(j)!==size/2+2) continue;
    const link=[...p.keys()].find(k=>k!==j && k!==1);
    if(!(link>0) || profiles[link].length!==24) continue;
    if(!family.has(link)) family.set(link,[]);
    family.get(link).push(size);
  }
  const pairs=[];
  for(const [link,sizes] of family) {
    if(sizes.length!==2) continue;
    for(const s of profiles[link]) trace(s);
    const p=profile(link);
    if([...p.keys()].every(k=>k>0) && p.size===5 && p.get(link)===16 && p.get(1)===2 && [...p.values()].includes(4))
      pairs.push(sizes.sort((a,b)=>a-b));
  }
  pairs.sort((a,b)=>a[0]-b[0]);
  console.log({n,start,hub:profiles[1].length,pairs:pairs.length,last:pairs.at(-1)});
  assert.deepEqual(pairs,Array.from({length:(n-15)/24},(_,i)=>[36+48*i,60+48*i]));
}
for(const n of [63,255,1023,4095]) predict(n);
