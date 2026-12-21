// Planar faces of the finite hub in the unrolled triangular lattice.
// Include all internal third bonds. A "face" here is a complementary
// region of this drawing, distinct from a face pairing and a 3D cavity.
const assert = require('node:assert/strict');
const {stream,startingRow} = require('../circuits/model.js');
const {limitField} = require('./limit.js');

function hub(n) {
  const b = stream(startingRow(0n,0,n),3*n*n+n);
  const offsets = [0,1,n], at = (n+1)*(n+8)/2-5+n;
  const port = offsets.findIndex(o=>b[at-o]);
  const start = 3*(at-offsets[port])+port;
  const sites = [];
  let s = start;
  do {
    sites.push(s);
    const c = sites.length%2, k = s%3;
    const t = (s-k)/3+offsets[(k+c)%3];
    assert(t>=n && t<b.length);
    let j = (k+1)%3;
    if (!b[t-offsets[(j+c)%3]]) j=(j+1)%3;
    s = 3*(t-offsets[(j+c)%3])+j;
  } while (s!==start);
  const size=sites.length, adj=new Int32Array(3*size).fill(-1);
  const third=new Int32Array(b.length);
  const bits=new Int32Array(size);
  const kept=new Uint8Array(size);
  const {walk,stride}=limitField(n+1);
  const patch=new Uint32Array(3*(n+1)*stride);
  const mark=(x,y)=>{patch[(n+2-y)*stride+((x+2*n+2)>>>5)] |= 1<<((x+2*n+2)&31);};
  const len=walk(-2,-7,0,0,1,mark).length+walk(-2,-7,0,1,0,mark).length-1;
  let chords=0, maxSpan=0;
  for(let i=0;i<size;i++) {
    const k=sites[i]%3, t=bits[i]=(sites[i]-k)/3, h=t+offsets[(k+2)%3];
    const j=(i+1)%size, c=1-i%2;
    adj[3*i+c]=j;
    adj[3*j+c]=i;
    if(third[h]) {
      const v=third[h]-1;
      adj[3*v+2]=i;
      adj[3*i+2]=v;
      chords++;
      maxSpan=Math.max(maxSpan,Math.min(i-v,size+v-i));
    } else third[h]=i+1;
  }
  const anchor=sites.indexOf(3*(n*n-6*n-2));
  assert(anchor>=0);
  let x=-2,y=-7;
  for(let a=0;a<size;a++) {
    const i=(anchor+a)%size;
    if(x<n && y<=n+2 && x+y>=-n)
      kept[i]=patch[(n+2-y)*stride+((x+2*n+2)>>>5)]>>>((x+2*n+2)&31)&1;
    const d=bits[(i+1)%size]-bits[i], dy=Math.round(d/n);
    x+=d-n*dy; y+=dy;
  }
  assert(x===-2 && y===-7);
  assert.equal(kept.reduce((a,b)=>a+b),len);
  return {bits,adj,size,kept,chords,maxSpan};
}

function openings(n) {
  const {bits,adj,size,kept,chords,maxSpan}=hub(n);
  // Recreate Bonds in exactly its own vertex order for the pictured sizes.
  let xyz;
  if(process.argv.includes('--fold') && n<=1023) {
    const {circuitWindow}=require('../circuits/model.js');
    const {circuitSites,bonds}=require('../circuits/space/graph.js');
    const {embed}=require('../circuits/space/layout.js');
    const field=circuitWindow(startingRow(0n,0,n),Math.min(16*n,Math.floor(4194304/n))*n);
    const loop=field.loops.find(l=>(l.start>>1)===(n+1)*(n+8)/2-5);
    const graph=circuitSites(field.lift(loop),n);
    assert.deepEqual(graph.adj,adj);
    xyz=embed(bonds(graph),'fold');
  }
  const directions=[1,n,n-1,-1,-n,1-n];
  const visited=new Uint8Array(3*size), large=[];
  let faces=0, area=0, outer=0;
  for(let a=0;a<adj.length;a++) {
    if(visited[a] || adj[a]<0) continue;
    let t=a, perimeter=0, signed=0, x=0,y=0, inside=0;
    const word=[],boundary=[];
    do {
      assert(!visited[t]);
      visited[t]=1;
      const i=Math.floor(t/3),j=adj[t],d=bits[j]-bits[i],dy=Math.round(d/n),dx=d-dy*n;
      const dir=directions.indexOf(d);
      assert(dir>=0);
      if(xyz) boundary.push(i);
      if(perimeter<100) word.push(dir*3+t%3);
      perimeter++;
      inside+=kept[j];
      signed+=x*dy-y*dx;
      x+=dx; y+=dy;
      // Take the first edge counterclockwise from the incoming reverse.
      let best=7,next;
      for(let c=0;c<3;c++) {
        const k=adj[3*j+c];
        if(k<0 || k===i)continue;
        const turn=(directions.indexOf(bits[k]-bits[j])-dir+9)%6;
        if(turn<best) {best=turn;next=3*j+c;}
      }
      t=next;
    } while(t!==a);
    assert(x===0 && y===0);
    faces++;
    area+=signed;
    if(signed>0) {assert(!outer);outer=signed;}
    else if(perimeter>15) {
      // Exact directions and pairing types, allowing just a cyclic start.
      const key=perimeter<=100 ? word.map((_,i)=>word.slice(i).concat(word.slice(0,i)).join(',')).sort()[0] : null;
      // embed() normalizes the longest axis-aligned span to 2.
      let span;
      if(xyz) {
        span=0;
        for(let c=0;c<3;c++){
          let min=Infinity,max=-Infinity;
          for(const i of boundary) {
            min=Math.min(min,xyz[3*i+c]);
            max=Math.max(max,xyz[3*i+c]);
          }
          span=Math.max(span,(max-min)/2);
        }
      }
      large.push({perimeter,area:-signed,inside,key,span});
    }
  }
  assert.equal(faces,chords+2);
  assert.equal(area,0);
  large.sort((a,b)=>b.perimeter-a.perimeter);
  console.log({n,size,maxSpan,outer,openings:large.map(({key,...rest})=>rest)});
  return large.filter(l=>l.key).map(l=>l.key);
}

const reference=openings(63);
for(const n of [255,1023,4095])assert.deepEqual(openings(n),reference);
