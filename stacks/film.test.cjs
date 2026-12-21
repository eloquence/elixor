const {test}=require('node:test');
const assert=require('node:assert/strict');
const {layout,reel}=require('./film.js');
const {stream}=require('../circuits/model.js');
test('the first four stacks are consecutive blocks of the player stream, including random access',()=>{
  for(const n of [3,7,15,25,31,63]){
    const raw=stream(Array(n).fill(1),4*n**3),movie=reel(n);
    for(const k of [0,1,2,3,1,0,3])assert.deepEqual(movie.at(BigInt(k)),raw.slice(k*n**3,(k+1)*n**3));
    const t=10n**70n;
    movie.at(t);
    assert.deepEqual(movie.at(t+1n),reel(n).at(t+1n));
  }
});
test('all bits are present once, offsets and inverse agree',()=>{
  for(const n of [3,7,8,15,25,31,49,63,64,65])for(const mode of ['planes','fibres','weave','address']){
    for(const axis of mode==='address'?[0]:[0,1,2]){
      const {width,map,pixel}=layout(n,mode,axis);
      const seen=new Uint8Array(n**3);
      for(let i=0;i<map.length;i++){
        const t=map[i];
        if(t===-1)continue;
        if(t<0||t>=n**3||seen[t]++)assert.fail('duplicate or invalid address');
        const [x,y]=pixel(t);
        if(x+width*y!==i)assert.fail('inverse mismatch');
      }
      assert.equal(seen.indexOf(0),-1);
    }
  }
});
test('short shifts match the measured phase of the player',()=>{
  const {shortShift}=require('./film.js');
  for(const n of [7,15,31,32,33,63,64,65,127,249]){
    const lag=shortShift(n);
    if(n===63||n===249)assert.equal(lag,null);
    if(n===32||n===64)assert.equal(lag,n);
    if(n===33||n===65)assert.equal(lag,-1);
    if(lag!==null){
      const raw=stream(Array(n).fill(1),2*n**3+n*n);
      const start=Math.max(0,-lag);
      assert.deepEqual(raw.slice(n**3+start,n**3*2),raw.slice(lag+start,lag+n**3));
    }
  }
});
