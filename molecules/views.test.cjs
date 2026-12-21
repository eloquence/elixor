const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { startingRow, stream, inside } = require('../circuits/model.js');

// Load the browser factories in isolation, just as a local worker does.
function load() {
  const messages = [];
  const ctx = vm.createContext({ self: {}, postMessage: value => messages.push(value), messages });
  for (const name of ['model', 'layouts', 'tour', 'depth-worker', 'travel-worker']) {
    vm.runInContext(fs.readFileSync(__dirname + '/' + name + '.js', 'utf8'), ctx);
  }
  return ctx;
}

test('Travel visits every edge once and crosses each door twice', () => {
  const { buildTour, moleculeModel } = load();
  const { film, thread } = moleculeModel();
  for (const [N, frames] of [[3, 1], [7, 7], [63, 1], [127, 2]]) {
    const hi = frames * N * N;
    const bits = film(N, hi + N);
    assert.deepEqual([...bits], [...stream(Array(N).fill(1), hi + N)]);
    const path = thread(bits, N, N, hi);
    const tour = buildTour(N, frames);
    assert.equal(tour.n, path.edges);
    assert.equal(new Set(path.order).size, path.edges);
    assert.equal(path.kisses, tour.rooms - 1);
    let transitions = 0;
    for (let i = 0; i < tour.n; i++) {
      const room = tour.room[i];
      assert.equal(tour.list[tour.start[room] + tour.rank[i]], i);
      if (room !== tour.room[(i + 1) % tour.n]) transitions++;
    }
    assert.equal(transitions, 2 * (tour.rooms - 1));
  }
});

test('Depth folds the same graph with either layout and can skip a repeated fold', () => {
  const ctx = load();
  ctx.depthJob(ctx.moleculeModel(), ctx.moleculeLayouts());
  const send = data => ctx.self.onmessage({ data });
  const N = 63;
  let row = startingRow(0n, 0, N);
  let hash;
  for (const [mode, fold] of [['stress', true], ['bonds', true], ['bonds', false]]) {
    send({ id: 1, N, rows: 16 * N, row: row.join(''), mode });
    const graph = ctx.messages.shift();
    assert.equal(graph.k, 10984);
    hash ??= graph.hash;
    assert.equal(graph.hash, hash);
    send({ fold });
    if (fold) {
      const { p, d, k, u, v } = ctx.messages.shift();
      assert.equal(p.length, k * 3);
      assert.ok(p.every(Number.isFinite));
      assert.equal(d.length, k);
      assert.equal(u.length, v.length);
      assert.ok(u.length > k);
    }
    assert.equal(ctx.messages.length, 0);
    row = inside(row);
  }
});

test('Travel background folds normalize the mean bond length', () => {
  const ctx = load();
  ctx.travelJob(ctx.moleculeModel(), ctx.moleculeLayouts());
  const size = 40;
  const u = Int32Array.from({ length: size }, (_, i) => i);
  const v = u.map(i => (i + 1) % size);
  for (const mode of ['stress', 'spectral', 'fold']) {
    ctx.self.onmessage({ data: { id: 1, gen: 2, size, u, v, mode } });
    const { x, gen } = ctx.messages.shift();
    assert.equal(gen, 2);
    const sum = u.reduce((s, i) => s + Math.hypot(...[0, 1, 2].map(j =>
      x[i * 3 + j] - x[v[i] * 3 + j])), 0);
    assert.ok(Math.abs(sum / size - 1) < 1e-5);
  }
});
