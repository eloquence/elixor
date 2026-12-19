const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { circuitWindow, stream, inside, startingRow, survey } = require('../circuits/model.js');
const { circuitSites, bonds, distances, neighborhood } = require('../circuits/space/graph.js');
const { embed } = require('../circuits/space/layout.js');

const lib = vm.createContext({ startingRow, circuitWindow, stream, inside, circuitSites, bonds, distances, embed });
vm.runInContext(fs.readFileSync(__dirname + '/deck.js', 'utf8'), lib);

test('the 249 opening slide has the same sites, bonds, colors and coordinates as Molecular space', () => {
  const field = survey(0n, 0);
  const original = circuitSites(field.lift(field.loops[0]));
  const edges = bonds(original);
  const slide = lib.createDeck(249, 'interiors', 0n, 0)(0);
  assert.equal(slide.total, 16439);
  assert.equal(slide.first, 409096n);
  assert.deepEqual(slide.drawing.graph.adj, original.adj);
  assert.deepEqual(slide.drawing.edges, edges);
  assert.deepEqual(slide.drawing.distance, distances(original, 0).d);
  assert.deepEqual(slide.drawing.xyz, embed(edges, 'fold'));
});

test('both directions of playback preserve the size and bit address', () => {
  for (const n of [3, 7, 9, 31, 63, 127, 250]) {
    const row = startingRow(-123n, 0, n);
    const h = stream(inside(row), n*2+1);
    assert(row.every((v,i) => (h[i]^h[i+n+1]) === v));
  }
  const prepare = lib.createDeck(31, 'interiors', 12345n, 3);
  for (const i of [0,1,2,3,1,0]) {
    const row = startingRow(12345n, i+3, 31);
    const field = circuitWindow(row, 16*31*31);
    const slide = prepare(i);
    assert.equal(slide.total, field.loops.length);
    assert.equal(slide.events, field.loops[0].count);
    assert.equal(slide.first, 12345n + BigInt(field.loops[0].start >> 1));
  }
});

test('nonunique interiors still have rank playback and correct pairing addresses', () => {
  for (const n of [5, 8, 32, 128, 251]) {
    assert.throws(() => lib.createDeck(n, 'interiors', 0n, 0));
    const prepare = lib.createDeck(n, 'rank', 0n, 0);
    const field = circuitWindow(startingRow(0n, 0, n), 16*n*n);
    const { loops, lift } = field;
    assert.equal(prepare(loops.length+1).events, loops[1].count);
    const g = circuitSites(lift(loops[0]), n);
    const offsets = [0,1,n];
    for (let i=0; i<g.size; i++) {
      for (let c=0; c<3; c++) {
        const j = g.adj[3*i+c];
        if (j < 0) continue;
        assert.equal(g.adj[3*j+c], i);
        assert.equal(g.bits[i]+offsets[(g.ports[i]+c)%3], g.bits[j]+offsets[(g.ports[j]+c)%3]);
      }
    }
  }
});

test('surveys count only closed paths and use complete rows', () => {
  assert.equal(lib.createDeck(16, 'rank', 0n, 0)(0).total, 0);
  assert.equal(lib.windowRows(512), 16*512);
  assert.equal(lib.windowRows(1000), 4194);
  assert.equal(lib.windowRows(4096), 1024);
});

test('1023 opening fold has contrasting growth and two matching ribbon neighborhoods', () => {
  const n = 1023;
  const field = circuitWindow(startingRow(0n, 0, n), n * lib.windowRows(n));
  const graph = circuitSites(field.lift(field.loops[0]), n);
  assert.equal(graph.size, 377892);
  const filament = 80687, ribbon = 319443, fold = 164416;
  const thin = distances(graph, filament), broad = distances(graph, ribbon);
  const counts = ({ volume }) => [8, 16, 32, 64].map(r => volume[r]);
  assert.deepEqual(counts(thin), [32, 64, 128, 256]);
  assert.deepEqual(counts(broad), [81, 307, 1191, 4687]);
  assert.equal(neighborhood(field.bits, graph, filament, 64, true)[64], 6240);
  assert.equal(neighborhood(field.bits, graph, ribbon, 64, true)[64], 4687);
  assert.equal(broad.d[fold], 1879);

  // Number sites in discovery order and record all internal bonds, including
  // those between sites on the boundary. Compare connectivity, not coordinates.
  function encode(start, columns) {
    const d = distances(graph, start).d;
    const ids = new Map([[start, 0]]);
    const table = [];
    for (const i of ids.keys()) {
      for (const col of columns) {
        const j = graph.adj[3*i + col];
        if (j < 0 || d[j] > 120) {
          table.push(-1);
        } else {
          if (!ids.has(j)) ids.set(j, ids.size);
          table.push(ids.get(j));
        }
      }
    }
    assert.equal(ids.size, 16349);
    return table;
  }
  assert.deepEqual(encode(ribbon, [0,1,2]), encode(fold, [0,2,1]));
});
