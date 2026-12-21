const test = require('node:test');
const assert = require('node:assert/strict');
const film = require('./film.js');
const {stream} = require('../circuits/model.js');

test('binary branch continues across frames and matches the original player',()=>{
  const n=63;
  const f=film(n);
  const seed=Array.from({length:n},(_,i)=>Number(i%3===2));
  const history=stream(seed,n+2*n*n);
  for(let i=n;i<history.length;i+=n)
    assert.deepEqual(f.sweep().branch,history.slice(i,i+n));
});

test('each cut agrees with exhaustive branch counts over two frames',()=>{
  const n=12, m=4;
  for(const seed of ['third','one','block']){
    const f=film(n,seed);
    const histories=[];
    for(let w=0;w<2**m;w++){
      const input=Array.from({length:n},(_,i)=>seed==='one' ? (i===n-1?w&1:0) :
        seed==='third' ? (i%3===2?(w>>Math.floor(i/3))&1:0) :
        (i>=2*m?(w>>(i-2*m))&1:0));
      histories.push(stream(input,n+2*n*n));
    }
    for(let t=n;t<n+2*n*n;t+=n){
      const row=f.sweep();
      const rank=(a,b)=>Math.log2(new Set(histories.map(h=>h.slice(t+a,t+b).join(''))).size);
      for(let j=1;j<=n;j++)
        assert.equal(row.entropy[j-1],rank(0,j)+rank(j,n)-rank(0,n));
    }
  }
});

test('249-site counts agree with the independent Python survey',()=>{
  const f=film(249);
  const expected={40:[0,80],41:[1,80],60:[37,46],82:[81,2],83:[83,0],84:[81,2],125:[14,69],200:[1,69]};
  for(let t=1;t<=249;t++){
    const r=f.sweep();
    if(expected[t])assert.deepEqual([r.ghz,r.bell],expected[t]);
    if(t===83)assert.equal(r.entropy[82],83);
  }
});
