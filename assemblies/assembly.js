// A site key packs the padded bit address and its port. The padding
// accounts for the preceding ring in startingRow.
function assembly(n, model={stream,startingRow}) {
  const start = (n+1)*(n+8)/2-5;
  const bits = model.stream(model.startingRow(0n,0,n),3*n*n+n);
  const offsets = [0,1,n];
  const owner = new Int32Array(bits.length*3);
  const paths = [null];
  function step(s,c) {
    const k=s%3, a=(s-k)/3+offsets[(k+c)%3];
    if(a<n || a>=bits.length) return -1;
    for(const j of [(k+1)%3,(k+2)%3]) {
      const b=a-offsets[(j+c)%3];
      if(bits[b]) return 3*b+j;
    }
    throw Error('Unpaired site');
  }
  function trace(first) {
    if(first<0 || owner[first]) return;
    const id=paths.length, path=[];
    let s=first;
    do {
      if(s<0 || owner[s]===-1) {
        for(const site of path) owner[site]=-1;
        return;
      }
      if(owner[s]) throw Error('Overlapping circuits');
      path.push(s);
      owner[s]=id;
      s=step(s,path.length%2);
    } while(s!==first);
    paths.push(Int32Array.from(path));
  }
  const port=offsets.findIndex(o=>bits[n+start-o]);
  if(port<0) throw Error('Missing hub');
  trace(3*(n+start-offsets[port])+port);
  for(const s of paths[1]) trace(step(s,2));
  function profile(j) {
    const p=new Map();
    for(const s of paths[j]) {
      const target=owner[step(s,2)];
      p.set(target,(p.get(target)||0)+1);
    }
    return p;
  }
  const family=new Map();
  for(let j=2;j<paths.length;j++) {
    const p=profile(j), size=paths[j].length;
    if(p.size!==3 || p.get(1)!==size/2-3 || p.get(j)!==size/2+2) continue;
    const link=[...p.keys()].find(k=>k!==j && k!==1);
    if(!(link>0) || paths[link].length!==24) continue;
    if(!family.has(link)) family.set(link,[]);
    family.get(link).push(j);
  }
  const pairs=[];
  for(const [link,ends] of family) {
    if(ends.length!==2) continue;
    for(const s of paths[link]) trace(step(s,2));
    const p=profile(link);
    if([...p.keys()].every(k=>k>0) && p.size===5 && p.get(link)===16 && p.get(1)===2 && [...p.values()].includes(4))
      pairs.push([...ends.sort((a,b)=>paths[a].length-paths[b].length),link]);
  }
  pairs.sort((a,b)=>paths[a[0]].length-paths[b[0]].length);
  const labels=new Map(pairs.flat().map((j,i)=>[j,i]));
  // Search face/hexagon routes touching the longest member. Select a
  // closed route that visits every member and at least one connector.
  const seen=new Set();
  let route;
  for(const first of paths[pairs.at(-1)[1]]) {
    if(seen.has(first)) continue;
    const path=[], hit=new Set();
    let s=first;
    do {
      if(s<0 || seen.has(s)) break;
      seen.add(s);
      path.push(s);
      if(labels.has(owner[s])) hit.add(labels.get(owner[s]));
      s=step(s,path.length%2 ? 2 : 0);
    } while(s!==first);
    if(s===first && hit.size>pairs.length*2 &&
       [...hit].filter(j=>j%3!==2).length===pairs.length*2) {
      route=path;
      break;
    }
  }
  if(!route) throw Error('No spanning route found');
  // Induced graph on the members, their links, their immediate hub
  // contacts and the entire alternate circuit (including its excursions).
  const sites=[], label=[];
  function add(s) {
    const j=owner[s];
    if(j<=-2) return -j-2;
    label.push(labels.get(j) ?? (j===1 ? -1 : -2));
    owner[s]=-sites.length-2;
    sites.push(s);
    return sites.length-1;
  }
  for(const j of labels.keys()) for(const s of paths[j]) add(s);
  for(const j of labels.keys()) for(const s of paths[j]) {
    const t=step(s,2);
    if(owner[t]===1) add(t);
  }
  const loop=Int32Array.from(route,add);
  const size=sites.length, adj=new Int32Array(3*size).fill(-1);
  for(let i=0;i<size;i++) for(let c=0;c<3;c++) {
    const v=owner[step(sites[i],c)];
    if(v<=-2) adj[3*i+c]=-v-2;
  }
  return {size,adj,label:Int16Array.from(label),sites:Int32Array.from(sites),loop,
    lengths:pairs.map(p=>p.map(j=>paths[j].length)),hub:paths[1].length,n};
}
if(typeof module!=='undefined') module.exports={assembly:n=>assembly(n,require('../circuits/model.js')),lattice};

// Unroll the ring along actual bonds. Each step is a difference of two
// of the offsets 0,1,N, lifted to the equilateral triangular lattice.
function lattice({size,sites,adj,n}, normalize=box) {
  const pos=new Float32Array(size*3), queue=new Int32Array(size);
  const seen=new Uint8Array(size);
  seen[0]=1;
  let end=1;
  for(let a=0;a<end;a++) {
    const i=queue[a];
    for(let c=0;c<3;c++) {
      const j=adj[i*3+c];
      if(j<0) continue;
      const d=Math.floor(sites[j]/3)-Math.floor(sites[i]/3);
      const y=Math.round(d/n), x=d-y*n;
      const u=pos[i*3]+x, v=pos[i*3+1]+y;
      if(seen[j]) {
        if(pos[3*j]!==u || pos[3*j+1]!==v) throw Error('Winding seam');
        continue;
      }
      pos[3*j]=u;
      pos[3*j+1]=v;
      seen[j]=1;
      queue[end++]=j;
    }
  }
  if(end!==size) throw Error('Detached sites');
  for(let k=0;k<pos.length;k+=3) {
    pos[k]+=pos[k+1]/2;
    pos[k+1]*=Math.sqrt(3)/2;
  }
  return normalize(pos);
}
