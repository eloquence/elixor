const test = require('node:test');
const assert = require('node:assert/strict');
const { survey } = require('../model.js');
const { circuitSites, neighborhood, distances, bonds, tracePairs, parityMask } = require('./graph.js');
const { embed, metricLayout } = require('./layout.js');

const data = survey(0n, 0);
const circuit = i => circuitSites(data.lift(data.loops[i]));
const opening = circuit(0);
const offset = [0, 1, 249];
test('changing the omitted pairing recovers the original circuit or its alternate routes', () => {
  for (const [omit, loops, paths, sites] of [[2,1,0,171636],[0,730,7367,15420],[1,787,7367,15804]]) {
    const result = tracePairs(opening, omit);
    assert.deepEqual([result.loops, result.paths, result.sites], [loops, paths, sites]);
    assert.equal(result.closed.reduce((n,x) => n+x, 0), sites);
    for (let i = 0; i < opening.size; i++) {
      if (!result.closed[i]) continue;
      for (let c = 0; c < 3; c++) if (c !== omit)
        assert.equal(result.closed[opening.adj[3*i+c]], 1);
    }
  }
});

test('XOR fill clips a loop, cancels overlaps and ignores open paths', () => {
  const pos = [-1,0,0, 3,0,0, 3,2,0, -1,2,0];
  const edges = { u:[0,1,2,3], v:[1,2,3,0], kind:[0,1,0,1] };
  const mask = new Uint8Array(12);
  const closed = new Uint8Array(4).fill(1);
  parityMask(edges, pos, closed, 2, 4, 3, mask);
  assert.equal(mask.join(''), '111011100000');
  for (const k of Object.keys(edges)) edges[k].push(...edges[k]);
  parityMask(edges, pos, closed, 2, 4, 3, mask);
  assert.equal(mask.join(''), '000000000000');
  for (const k of Object.keys(edges)) edges[k].length = 4;
  parityMask(edges, pos, closed.fill(0), 2, 4, 3, mask);
  assert.equal(mask.join(''), '000000000000');
});

function verify(g) {
  for (let i = 0; i < g.size; i++) {
    for (let c = 0; c < 3; c++) {
      const j = g.adj[3*i+c];
      if (j === -1) continue;
      assert.equal(g.adj[3*j+c], i);
      assert.notEqual(g.ports[i], g.ports[j]);
      assert.equal(g.bits[i] + offset[(g.ports[i]+c)%3],
                   g.bits[j] + offset[(g.ports[j]+c)%3]);
    }
  }
}

test('the opening circuit reproduces the fold census and the longest contact', () => {
  verify(opening);
  assert.equal(opening.size, 171636);
  assert.equal(opening.adj[3*21398+2], 109108);
  const edges = bonds(opening);
  assert.equal(edges.u.length, 250087);
  assert.equal(3 * opening.size - 2 * edges.u.length, 14734);
  assert.equal(distances(opening, 0).volume[64], 1003);
  assert.equal(distances(opening, 0, true).volume[64], 129);
});

test('all paths agrees with count-only growth and crosses the original window seams', () => {
  const first = data.loops.reduce((a,b) => a.start < b.start ? a : b);
  for (const g of [opening, circuit(data.loops.indexOf(first)), circuit(data.loops.length-1)]) {
    const near = neighborhood(data.bits, g, 0, 64);
    verify(near);
    const v = distances(near, 0).volume;
    assert.deepEqual(v, neighborhood(data.bits, g, 0, 64, true));
    assert.equal(v[64], near.size);
    for (let i = 0; i < near.size; i++) {
      const bit = near.bits[i] + 249;
      if (bit >= 0 && bit < data.bits.length) assert.equal(data.bits[bit], 1);
    }
    if (g.bits[0] < 249) assert(near.bits.some(b => b < -249));
    if (g.bits[0] > 16*249*249-3000) assert(near.bits.some(b => b >= 16*249*249));
  }
  const v = neighborhood(data.bits, opening, 0, 2048, true);
  assert.deepEqual([32,64,128,256,512,1024,2048].map(i => v[i]),
    [1262,5018,20300,82061,306979,699902,1303402]);
});

test('three layouts keep every site, including the smallest loop and open neighborhoods', () => {
  for (const g of [circuit(39), circuit(data.loops.length-1), neighborhood(data.bits, opening, 0, 16)]) {
    const e = bonds(g);
    for (const x of [embed(e, 'fold'), embed(e, 'spectral'), metricLayout(g)]) {
      assert.equal(x.length, g.size * 3);
      assert(x.every(Number.isFinite));
      assert.equal(Math.max(...x.map(Math.abs)), 1);
    }
  }
});
