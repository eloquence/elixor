const assert=require('node:assert/strict');
const {limitField}=require('./limit.js');
const {assembly}=require('./assembly.js');

function explore(q) {
  const {bit,walk,stride}=limitField(q);
  const hub=new Uint32Array(3*q*stride);
  function mark(x,y) {hub[(q+1-y)*stride+((x+2*q)>>>5)]|=1<<((x+2*q)&31);}
  function onHub(x,y) {return hub[(q+1-y)*stride+((x+2*q)>>>5)]>>>((x+2*q)&31)&1;}
  const arms=[];
  for(const first of [0,1]) {
    let count=0;
    const result=walk(-2,-7,0,first,1-first,(x,y,k,i)=>{
      if(i && onHub(x,y)) throw Error('Repeated hub site');
      mark(x,y);
      if(x===-2 && k===0 && y<=-7) {
        count++;
        assert.equal(y,-6*count-1);
      }
    });
    arms.push({...result,count});
  }
  const dx=[0,1,0],dy=[0,0,1];
  let total=0,all=0;
  for(let j=1;12*j+6<q;j++) {
    let contacts=0;
    const r=walk(-2,-6*j,1,1,0,(x,y,k)=>{
      const u=x+dx[(k+2)%3], v=y+dy[(k+2)%3];
      const i=bit(u-dx[k],v-dy[k]) ? k : (k+1)%3;
      contacts+=onHub(u-dx[i],v-dy[i]);
    });
    assert(r.closed);
    assert.equal(r.length,24*j+12);
    if(contacts===12*j+3) all++;
    total++;
  }
  assert.equal(total,(q-16)/12);
  assert.equal(all,total);
  // Empirical fits to the two arms up to the last complete owner.
  const k=Math.log2(q)/2;
  assert.equal(24*arms[0].length,3*q*q+q*(24*k+56)+1216);
  assert.equal(12*arms[1].length,q*q+q*(24*k-10)-1104);
  const route=walk(-2,-6,1,2,0,(x,y,p,i)=>{
    const r=i>>1;
    assert(x===-2-r && y===-6-r-(i&1) && p===1-(i&1));
  });
  assert(!route.closed);
  console.log({q,sites:arms[0].length+arms[1].length-1,members:all,ray:route.length});
  if(q<=4096) {
    // Match the exact sites of the animation from molecule 1 out through
    // the final regular member, walking backwards around its gold loop.
    const n=q-1, a=assembly(n), start=a.loop.indexOf(0);
    assert(start>=0);
    for(let i=0;i<=8*(total-1);i++) {
      const t=a.loop[(start+i+a.loop.length)%a.loop.length];
      const x=-2-(i>>1),y=-6-(i>>1)-(i&1);
      assert.equal(a.sites[t],3*(n*n+n+x+y*n)+1-(i&1));
      if(i%8===0) assert.equal(a.label[t],i/8+Math.floor(i/16));
    }
  }
}
for(const q of [64,256,1024,4096,16384]) explore(q);
