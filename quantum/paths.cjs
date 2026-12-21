// Run with node quantum/paths.cjs. The trial definition uses all eight
// inputs. Sites are absolute stream offsets, not indices into the survey.
const assert = require('node:assert/strict');
const {stream} = require('../circuits/model.js');

function field(row) {
  const n=row.length, offset=[0,1,n], bits=stream(row,n*n+6*n);
  function step(t,k,c) {
    const center=t+offset[(k+c)%3];
    assert(center>=n && center<bits.length);
    assert.equal(bits[t],1);
    let p=(k+1)%3;
    const turn=bits[center-offset[(p+c)%3]];
    if(!turn) p=(p+1)%3;
    const j=center-offset[(p+c)%3];
    assert.equal(bits[j],1);
    return {t:j,k:p,turn};
  }
  // The starting site, colors and full turn word fix all visited sites.
  function three(t,k,c=0) {
    const a=step(t,k,c);
    const b=step(a.t,a.k,(c+1)%3);
    const d=step(b.t,b.k,c);
    const v=t+2*offset[(k+c)%3]-offset[(k+c+2)%3]-offset[(k+c+1)%3];
    if(a.turn===1 && b.turn===0) assert.equal(d.turn,bits[v]);
    return [a.turn,b.turn,d.turn];
  }
  function forward(t,k) {
    const turns=[];
    for(let i=1;i<n;i++) {
      const next=step(t,k,2-k);
      assert.equal(next.t-t,next.turn?n:n-1);
      turns.push(next.turn);
      t=next.t; k=next.k;
    }
    return turns.join('');
  }
  return {bits,step,three,forward};
}

function privateRecord(words,remoteMask) {
  for(let i=0;i<8;i+=2) {
    const j=i^remoteMask;
    if([words[i],words[i+1]].sort().join('/')!==[words[j],words[j+1]].sort().join('/'))return false;
  }
  return true;
}

const n=249, trials=[];
for(let i=0;i<8;i++) {
  const x=i>>2, y=(i>>1)&1, r=i&1;
  const row=Array(n).fill(1);
  row[8]=x;row[2]=y;row[1]=1^r;
  const trial=field(row);
  const a=trial.three(752,2), b=trial.three(8470,2);
  assert.deepEqual(a.slice(0,2),[1^x,1^r^(x&y)]);
  assert.deepEqual(b.slice(0,2),[1,1^r]);
  assert.equal(a[1]^b[1],x&y);
  if(x===0) assert.equal(a[1]^a[2],1^y);
  assert.equal(trial.step(752,2,1).turn,x^y);
  console.log({x,y,r,A:a.join(''),B:b.join('')});
  trials.push(trial);
}
for(const [t,mask] of [[752,2],[8470,4]]) {
  const words=trials.map(f=>f.three(t,2).join(''));
  for(const d of [1,2,3])assert.equal(privateRecord(words.map(w=>w.slice(0,d)),mask),d<3||t===8470);
}

// Audit every always-occupied anchor over one frame (leave room on
// either side for three bonds). Count only exact target turn functions.
const hits=[0,0,0], safe=[0,0,0];
for(let t=3*n;t<3*n+n*n;t++) {
  if(trials.some(f=>!f.bits[t]))continue;
  for(let k=0;k<3;k++) {
    const words=trials.map(f=>f.three(t,k).join(''));
    if(!privateRecord(words.map(w=>w.slice(0,2)),2))continue;
    if(!words.every((w,i)=>Number(w[1])===(1^(i&1)^((i>>2)&(i>>1)))))continue;
    hits[k]++;
    if(privateRecord(words,2))safe[k]++;
  }
}
console.log({hits,safe});
assert(hits[2]>0 && safe.every(v=>v===0));

// Independently check all ports, cyclic color shifts, and the forward
// word bijection on small rings. Fixing the first bit leaves 2^(N-1) rows.
for(let size=3;size<=12;size++) {
  const words=new Set();
  for(let i=0;i<2**(size-1);i++) {
    const row=Array.from({length:size},(_,j)=>j===0?1:(i>>(j-1))&1);
    const f=field(row);
    words.add(f.forward(0,0));
    for(let t=3*size;t<4*size;t++) if(f.bits[t])
      for(let k=0;k<3;k++)for(let c=0;c<3;c++)f.three(t,k,c);
  }
  assert.equal(words.size,2**(size-1));
}
