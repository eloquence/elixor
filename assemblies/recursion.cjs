// Run with node assemblies/recursion.cjs. No drawing or spatial tolerance.
// The order of the chain is recovered from contact adjacency, not length.
const {triangle,rotate,third,boundary} = require('./scale.cjs');
const assert = require('node:assert/strict');
const { assembly } = require('./assembly.js');
const { stream, startingRow } = require('../circuits/model.js');

// Canonical cyclic word of internal chord offsets. Zero means external.
// Anchor on a two-step bend, trying every such bend in either direction.
function signature(path, mate) {
  const pos = new Map(path.map((s,i) => [s,i])), n = path.length;
  const jumps = path.map((s,i) => {
    const j = pos.get(mate(s));
    return j === undefined ? 0 : (j-i+n)%n;
  });
  const options = [];
  for (let i=0; i<n; i++) for (const d of [1,-1]) {
    if (jumps[i] !== (n+d*2)%n) continue;
    options.push(jumps.map((_,k) => (n+d*jumps[(n+i+d*k)%n])%n).join(','));
  }
  assert(options.length);
  return options.sort()[0];
}

// Compare the induced subgraphs, including which colors leave the cut.
// A root image determines every other image because colors are matchings.
function compare(old, chain, step,n) {
  const selected = new Set(chain.slice(0,old.len).flat());
  assert.equal(3*selected.size,old.edges.length);
  roots: for (const root of chain[0]) {
    const matched = new Map([[root,0]]);
    const used = new Set([0]);
    for (const [s,i] of matched) for (let c=0; c<3; c++) {
      const j = old.edges[3*i+c], t = step(s,c);
      if (j<0 && !selected.has(t)) continue;
      if (j<0 || !selected.has(t)) continue roots;
      if (matched.has(t)) {
        if (matched.get(t)!==j) continue roots;
      } else {
        if (used.has(j)) continue roots;
        matched.set(t,j);
        used.add(j);
      }
    }
    if (matched.size===selected.size) {
      for (const [s,i] of matched) {
        const t=old.sites[i];
        const b=Math.floor(s/3)-n*n-n, a=Math.floor(t/3)-old.n*old.n-old.n;
        const y=(b-a)/(n-old.n), x=a-y*old.n;
        assert.equal(s%3,t%3);
        assert(Number.isInteger(y) && x<=old.n-1 && y<=old.n+2 && x+y>=-old.n);
      }
      console.log('  Exact prefix from',old.n,'of',old.len,'routes and',matched.size,'sites');
      return;
    }
  }
  assert.fail('No color-preserving bijection');
}

const low = k => k & -k; // largest power of two dividing k
const twins = new Map();
function survey(n, previous) {
  const a = assembly(n), m = a.lengths.length*2;
  const bits = stream(startingRow(0n,0,n),3*n*n+n);
  triangle(n,bits);
  const offsets = [0,1,n];
  function step(s,c) {
    const k = s%3, at = (s-k)/3+offsets[(k+c)%3];
    assert(at>=n && at<bits.length);
    for (const j of [(k+1)%3,(k+2)%3]) {
      const b = at-offsets[(j+c)%3];
      if (bits[b]) return b*3+j;
    }
    throw Error('Missing partner');
  }

  // Start at every member site. Exclude routes that only touch connectors.
  const family = new Map();
  for (let i=0; i<a.size && a.label[i]>=0; i++) {
    const l = a.label[i];
    if (l%3!==2) family.set(a.sites[i],l-Math.floor(l/3));
  }
  const index = new Map(), routes = [];
  for (const s of family.keys()) {
    if (index.has(s)) continue;
    const path = [], members = new Set();
    let t = s;
    do {
      assert(!index.has(t));
      index.set(t,routes.length);
      path.push(t);
      if (family.has(t)) members.add(family.get(t));
      t = step(t,path.length%2 ? 2 : 0);
    } while (t!==s);
    const k = members.size;
    assert.equal(Math.min(...members),m-k); // exactly the k longest
    routes.push({path,k,edges:new Map()});
  }
  assert.equal(routes.length,2*m+2);
  for (const [id,{path,edges}] of routes.entries()) {
    for (const s of path) {
      const j = index.get(step(s,1));
      if (j!==undefined && j!==id) edges.set(j,(edges.get(j)||0)+1);
    }
    assert(edges.size===1 || edges.size===2);
  }
  const ends = routes.filter(r=>r.edges.size===1);
  assert.equal(ends.length,2);
  const order = [];
  let prev, route = ends[0];
  while (route) {
    assert(order.length<routes.length);
    order.push(route);
    const next = [...route.edges.keys()].map(j=>routes[j]).find(r=>r!==prev);
    prev = route;
    route = next;
  }
  assert.equal(order.length,routes.length);
  const chosen = routes[index.get(a.sites[a.loop[0]])];
  if (order[m-1]!==chosen) order.reverse();
  assert.equal(order[m-1],chosen);
  const left = order.slice(0,m+1), right = order.slice(m+1).reverse();
  console.log(n, m,'members,',order.length,'crossing routes, central lengths',
    order.slice(m-1,m+3).map(r=>r.path.length));

  // Empirical laws, checked on every route and every adjacent pair.
  const weight = (r,s) => r.edges.get(routes.indexOf(s));
  for (let k=1; k<=m+1; k++) {
    const l = left[k-1], r = right[k-1];
    assert.equal(l.k,Math.min(m,k));
    assert.equal(r.k,Math.min(m,k));
    if (k<=m) {
      assert.equal(l.path.length,n+5+12*k+4*low(k));
      assert.equal(weight(l,left[k]),3*m+5+3*k);
      assert.equal(weight(r,right[k]),6*k+1+low(3*k+1));
    }
    const extra = [32,16+12*low(3*k+1),8+12*low(3*k-2),32][k%4];
    assert.equal(r.path.length,48*k+extra);
  }
  assert.equal(left[m].path.length,2*n+6);
  assert.equal(weight(left[m],right[m]),(n-1)/2);

  // The animated route and its twin both have the next predicted length.
  // Compare each against real members of every larger sampled universe.
  third(n,bits,index,routes.length,step);
  let start = 0;
  for (const length of a.lengths.flat()) {
    if (twins.has(length)) {
      const x = signature(Array.from({length},(_,i)=>start+i),s=>a.adj[3*s+2]);
      const {signatures,rotated} = twins.get(length);
      assert.deepEqual(signatures.map(v=>x===v),[false,true]);
      const target = new Set(a.sites.subarray(start,start+length));
      for (const [u,v,k] of rotated) assert(target.delete(3*(n*n+n+u+v*n)+k));
      assert.equal(target.size,0);
      console.log('  Internal chord match at',length,'sites for the twin only');
    }
    start+=length;
  }
  twins.set(2*n+6,{signatures:left.slice(-2).map(r=>signature(r.path,s=>step(s,1))),
    rotated:rotate(left[m].path,n)});

  boundary(a,twins.get(2*n+6).rotated,step,left[m].path);
  const chain = right.map(r=>r.path);
  if (previous) compare(previous,chain,step,n);
  if (n===4095) return;
  const sites = chain.flat(), id = new Map(sites.map((s,i)=>[s,i]));
  const edges = Int32Array.from(sites.flatMap(s=>[0,1,2].map(c=>id.get(step(s,c))??-1)));
  return {sites,n,len:chain.length,edges};
}

let previous;
for (const n of [63,255,1023,4095]) previous = survey(n,previous);
