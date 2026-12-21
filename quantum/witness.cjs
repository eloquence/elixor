// node quantum/witness.cjs — use the actual 1L stream with no postselection.
const {stream} = require('../circuits/model.js');
const assert = require('node:assert/strict');

function mark([a,m,b]) {
  const active = (p,q) => p|q;
  const event = active(a,m) & active(m,b) & active(a^m,m^b);
  assert.equal(event, m^(a&b));
  return event;
}

for (const n of [249]) {
  for (const x of [0,1]) for (const y of [0,1]) {
    const counts = [0,0,0,0];
    for (const r of [0,1]) {
      const row = Array(n).fill(1);
      row[0]=x;
      row[1]=1^y;
      row[2]=1^r;
      const s=stream(row,4*n+1);
      const left = Array.from(s.slice(3*n-1,3*n+2));
      const right = Array.from(s.slice(4*n-2,4*n+1));
      assert.deepEqual(left,[y,r,x]);
      assert.deepEqual(right,[y^r,r,0]);
      const a=mark(left), b=mark(right);
      assert.equal(a^b,x&y);
      counts[2*a+b]++;
    }
    assert.deepEqual(counts, x&y ? [0,1,1,0] : [1,0,0,1]);
    console.log({x,y,counts});
  }
}
