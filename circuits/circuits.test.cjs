const assert = require('node:assert/strict');
const test = require('node:test');
const { survey, surveyRow, adjacentRow, stream, inside, information } = require('./model');
test('interior playback keeps the address fixed in both directions', () => {
  const t = 10n ** 70n;
  const first = survey(t, 3);
  const next = surveyRow(adjacentRow(first, 1));
  assert.deepEqual(next.bits, first.dual.slice(0, first.bits.length));
  assert.deepEqual(next.loops, survey(t, 4).loops);
  assert.deepEqual(adjacentRow(next, -1), first.bits.slice(0, 249));
});
test('the interior reproduces every independent seed', () => {
  for (let i = 0; i < 249; i++) {
    const row = Array.from({ length: 249 }, (_, j) => Number(j === i));
    const h = stream(inside(row), 499);
    assert(row.every((v, k) => (h[k] ^ h[k + 250]) === v));
  }
});
for (const [t, length, count, wound] of [
  [0n, 85818, 16439, 3],
  [64n * 62001n, 74370, 17689, 2],
  [10n ** 70n, 86430, 22419, 0],
]) {
  test('complete circuits and path information at bit ' + t, () => {
    const s = survey(t, 0);
    assert.equal(s.loops[0].count, length);
    assert.equal(s.loops.length, count);
    assert.equal(s.loops.filter((l) => l.wind).length, wound);
    const paths = [s.loops[0], s.loops.at(-1)];
    for (const loop of paths) {
      const path = s.lift(loop);
      const multiplicity = new Map(),
        vertices = new Set();
      let min = Infinity,
        max = 0;
      for (let i = 0; i < path.length - 1; i++) {
        const { node, k, x, y } = path[i],
          j = node >> 1;
        vertices.add(j);
        const z = path[i + 1];
        assert.equal((z.x - x) ** 2 + 3 * (z.y - y) ** 2, 4);
        const edge = (node & 1 ? z.node : node) >> 1;
        const bit = edge - [0, 1, 249][k];
        assert.equal(s.bits[bit + 249], 1);
        multiplicity.set(bit, (multiplicity.get(bit) || 0) + 1);
        min = Math.min(j, min);
        max = Math.max(j, max);
      }
      // At every visited vertex the two occupied ports determine the third.
      const masks = Array.from({ length: 249 }, (_, j) => 1n << BigInt(j));
      for (let i = 249; i <= max - min + 249; i++) masks.push(masks[i - 1] ^ masks[i - 249]);
      const pivots = new Map();
      for (const j of vertices) {
        for (let v of [masks[j - min + 249], masks[j - min + 248]]) {
          while (v) {
            const bit = v & -v;
            if (!pivots.has(bit)) {
              pivots.set(bit, v);
              break;
            }
            v ^= pivots.get(bit);
          }
        }
        if (pivots.size === 249) break;
      }
      assert.equal(information(path), pivots.size);
      assert.equal(pivots.size, loop.count === 6 ? 8 : 249);
      console.log(
        t,
        loop.count,
        'distinct faces',
        vertices.size,
        'rank',
        pivots.size,
        'bits with an edge elsewhere',
        [...multiplicity.values()].filter((m) => m < 3).length,
      );
    }
  });
}

test('composition assigns edges and detects cancellation across the winding seam', () => {
  const { decompose } = require('./model');
  for (const t of [0n, 64n * 62001n, 10n ** 70n]) {
    const current = survey(t, 0),
      interior = survey(t, 1);
    const p = current.lift(current.loops[0]);
    const { ids, copies, switches, groups, ranked } = decompose(p, current.dual, interior);
    assert.equal(
      [...groups.values()].reduce((sum, g) => sum + g.count, 0),
      p.length - 1,
    );
    if (!t) {
      assert.equal(ranked.length, 4911);
      assert.equal(ranked[0].count, 31673);
      assert.equal(switches.length, 85872);
      assert.equal(switches[0], 0);
      assert.ok(!groups.has(0));
    }
    if (t === 10n ** 70n) assert.equal(groups.get(0).count, 5643);
    // Index actual interior edges by face and port, independently of vertex ownership.
    const edge = (path, i) =>
      3 * ((path[i].node & 1 ? path[i + 1] : path[i]).node >> 1) + path[i].k;
    const owner = new Uint32Array(3 * 16 * 62001);
    for (const [id, loop] of interior.loops.entries()) {
      const q = interior.lift(loop);
      for (let i = 0; i < q.length - 1; i++) owner[edge(q, i)] = id + 1;
    }
    for (let i = 0; i < p.length - 1; i++) {
      assert.equal(ids[i], owner[edge(p, i) + 750 * copies[i]] || 0);
    }
    for (const i of switches) {
      const k = 3 - p[i].k - p[(i + ids.length - 1) % ids.length].k;
      const bit = 249 + (p[i].node >> 1) - (p[i].node & 1 ? [1, 249, 0] : [0, 1, 249])[k];
      assert.equal(current.bits[bit], 0);
      assert.equal(current.dual[bit], 1);
      assert.equal(current.dual[bit + 250], 1);
    }
  }
});
