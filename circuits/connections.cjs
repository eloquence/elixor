// Run with node circuits/connections.cjs. All indices are zero-based.
// Addresses in packed site keys include the model's preceding N bits.
const assert = require('node:assert/strict');
const { circuitWindow, startingRow } = require('./model.js');
const { circuitSites, neighborhood } = require('./space/graph.js');

function survey(n, rows, start = 0n) {
  const field = circuitWindow(startingRow(start, 0, n), rows*n);
  const { bits, loops, lift } = field;
  const offset = [0,1,n];
  const owner = new Int32Array(3*bits.length).fill(-1);
  const index = new Int32Array(owner.length);
  const key = new Int32Array(2*loops[0].count);
  for (const [id, loop] of loops.entries()) {
    const path = lift(loop);
    for (let i=0; i<path.length-1; i++) {
      const { node, k } = path[i];
      const bit = (path[i+(node&1)].node >> 1) - offset[k];
      const site = 3*(bit+n)+k;
      assert.equal(owner[site], -1);
      owner[site] = id;
      index[site] = i;
      if (!id) key[i] = site;
    }
  }
  const graph = circuitSites(lift(loops[0]), n);
  function step(site, c) {
    const k = site%3, at = (site-k)/3 + offset[(k+c)%3];
    if (at<n || at>=bits.length) return -1;
    for (const j of [(k+1)%3,(k+2)%3]) {
      const b = at-offset[(j+c)%3];
      if (bits[b]) return 3*b+j;
    }
    throw Error('missing partner');
  }
  const id = s => owner[s] ?? -1;
  const length = i => loops[i].count*2;
  const partner = key.map(s => step(s,2));
  const counts = new Map(), external = [];
  let unknown = 0;
  for (const [i,s] of partner.entries()) {
    const j = id(s);
    assert.equal(graph.adj[3*i+2], j===0 ? index[s] : -1);
    if (j<0) unknown++;
    if (j>0) {
      counts.set(j, (counts.get(j)||0)+1);
      external.push(i);
    }
  }
  console.log({n, start, circuits:loops.length, sites:key.length, external:external.length, unknown,
    neighbors:counts.size, strongest:[...counts].sort((a,b)=>b[1]-a[1]).slice(0,4)});

  // Search every complete circuit in the crop for the pattern first
  // noticed in the filament. Count internal sites (two per internal bond).
  const opening = n===1023 && start===0n;
  const profiles = loops.map(()=>new Map());
  for (let s=0; s<owner.length; s++) {
    if (owner[s]<0) continue;
    const profile = profiles[owner[s]], j = id(step(s,2));
    profile.set(j,(profile.get(j)||0)+1);
  }
  const family = new Set(), pairs = new Map();
  for (const [link,p] of profiles.entries()) {
    if (length(link)!==24 || p.size!==5 || p.has(-1) || p.get(link)!==16) continue;
    const ends = [...p.keys()].sort((a,b)=>length(a)-length(b)).filter(j=>p.get(j)===1);
    const hub = [...p.keys()].find(j=>p.get(j)===2);
    if (ends.length!==2 || hub===undefined || length(ends[1])-length(ends[0])!==24) continue;
    if (!ends.every(j=>profiles[j].size===3 && profiles[j].get(j)===length(j)/2+2 &&
      profiles[j].get(hub)===length(j)/2-3 && profiles[j].get(link)===1)) continue;
    if (!pairs.has(hub)) pairs.set(hub,[]);
    pairs.get(hub).push(length(ends[0]));
    if (hub===0) for (const j of ends) family.add(j);
  }
  const sequences = [...pairs.values()].map(v=>v.sort((a,b)=>a-b));
  console.log('paired assemblies', {ids:[...pairs.keys()].map(j=>[j,length(j),loops[j].start>>1]),hubs:pairs.size,pairs:sequences.reduce((sum,v)=>sum+v.length,0),
    largest:sequences.sort((a,b)=>b.length-a.length)[0]});
  if (opening) assert.deepEqual(pairs.get(0),Array.from({length:42},(_,k)=>36+48*k));

  // Consecutive rungs separated by the same number of backbone steps on
  // both circuits. A run can cross either circuit's numbering seam.
  function zipper(h) {
    const covered = new Set();
    let longest = 0, example, runs = 0;
    for (const i of external) {
      const j = id(partner[i]), m = length(j);
      if (2*h >= m || 2*h >= key.length) continue;
      for (const sign of [-1,1]) {
        function matches(t) {
          const s = partner[(i+t*h+key.length)%key.length];
          return id(s)===j && (index[s]-index[partner[i]]-t*sign*h)%m===0;
        }
        if (matches(-1) || !matches(1)) continue;
        let r = 2;
        while (r*h<Math.min(key.length,m) && matches(r)) r++;
        if (r<3) continue;
        runs++;
        for (let t=0;t<r;t++) covered.add((i+t*h)%key.length);
        if (r>longest) {
          longest = r;
          example = {i,j,other:index[partner[i]],sign};
        }
      }
    }
    return {h,runs,longest,example,covered};
  }
  const z = [2,6].map(zipper);
  console.log(z.map(a=>({...a,covered:a.covered.size})), "union", new Set(z.flatMap(a=>[...a.covered])).size);

  // Rotating the port relabels the colors. A rotated original circuit
  // traces a complete alternate route even when some hosts are unresolved.
  for (const shift of [1,2]) {
    const hosts = key.map(s=>id(s-s%3+(s%3+shift)%3));
    const distinct = new Set(hosts);
    distinct.delete(-1);
    let transitions = 0;
    for (const [i,j] of hosts.entries()) {
      const k = hosts[(i+1)%hosts.length];
      if (j>=0 && k>=0 && j!==k) transitions++;
    }
    console.log({shift,hosts:distinct.size,transitions,unknown:hosts.filter(j=>j<0).length});
  }

  function ray(i,hops) {
    let s = key[i], changes = 0, unresolved = 0, steps = 0;
    const hosts = new Set([0]);
    for (let t=0;t<hops;t++) {
      const next = step(s,2-s%3);
      if (next<0) break;
      steps++;
      if (id(next)<0) unresolved++;
      else {
        hosts.add(id(next));
        if (id(s)>=0 && id(next)!==id(s)) changes++;
      }
      s = next;
    }
    return {steps,hosts:hosts.size,changes,unresolved,advance:Math.floor(s/3)-Math.floor(key[i]/3)};
  }
  for (const i of n===1023 && !start ? [80687,319443,164416] : [0]) {
    console.log(i,'forward 256',ray(i,256));
    for (const r of [16,32,64,128,256]) {
      const ball = neighborhood(bits,graph,i,r);
      const hosts = new Map();
      for (let k=0;k<ball.size;k++) {
        const j = id(3*(ball.bits[k]+n)+ball.ports[k]);
        hosts.set(j,(hosts.get(j)||0)+1);
      }
      const missing = hosts.get(-1)||0;
      hosts.delete(-1);
      console.log({r,sites:ball.size,hosts:hosts.size,original:hosts.get(0),missing});
      if (opening && i===80687 && r===64) {
        assert.equal(hosts.size,17);
        assert.equal(missing,0);
        for (const j of hosts.keys()) assert(j===0 || family.has(j));
      }
    }
  }
}
survey(1023,4100);
survey(249,16*249);
survey(249,16*249,64n*249n*249n);

survey(255,16*255);
survey(1021,4100);
survey(1023,4100,64n*1023n*1023n);
survey(1023,4100,10n**70n);

for(const n of [63,127,511]) survey(n,16*n);
