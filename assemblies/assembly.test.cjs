const test = require('node:test');
const assert = require('node:assert/strict');
const { assembly, lattice } = require('./assembly.js');

for (const n of [63,255,1023,4095]) test('closed spanning route at '+n, () => {
  const a = assembly(n);
  const pairs = (n-15)/24;
  assert.deepEqual(a.lengths, Array.from({length:pairs}, (_,i)=>[36+48*i,60+48*i,24]));
  assert.equal(a.loop.length,2*n+6);
  assert.equal(new Set(a.loop).size,a.loop.length);
  const visits = [];
  for (const [k,i] of a.loop.entries()) {
    assert.equal(a.adj[3*i+(k%2?0:2)],a.loop[(k+1)%a.loop.length]);
    const l = a.label[i];
    if (l>=0 && l!==visits.at(-1)) visits.push(l);
  }
  const members = a.lengths.flatMap((_,i)=>[3*i,3*i+1]);
  assert.deepEqual(visits,[...members.slice(1).reverse(),2,...members]);
  const pos = lattice(a,x=>x);
  for (let i=0;i<a.size;i++) {
    for (let c=0;c<3;c++) {
      const j = a.adj[3*i+c];
      if (j<0) continue;
      assert.equal(a.adj[3*j+c],i);
      const d = Math.hypot(pos[3*i]-pos[3*j],pos[3*i+1]-pos[3*j+1]);
      assert(Math.abs(d-1)<0.001);
    }
  }
});
