const test = require('node:test');
const assert = require('node:assert/strict');
const { survey, stream, inside } = require('../model.js');
const { examples, encounter } = require('./model.js');
const steps = [1, 248, -249];
const key = ({ node, k }) => 3 * ((node >> 1) - (node & 1 ? steps[k] : 0)) + k;
for (const [n, example] of examples.entries())
  test('exact contact comparison ' + (n + 1), () => {
    const r = encounter(example, survey);
    const h = stream(r.witness, 100000);
    const s = Uint8Array.from(h.subarray(0, h.length - 250), (v, i) => v ^ h[i + 250]);
    assert.deepEqual(inside(s.slice(0, 249)), r.witness);
    const old = survey(r.t, 0);
    for (const i of [r.phase - 1, r.phase]) assert.equal(h[i - r.lo], old.dual[i + 249]);
    for (const x of r.centers)
      for (const d of [0, 1, 249]) {
        const i = x - d;
        assert.equal(s[i - r.lo], old.bits[i + 249] ^ Number(x === r.gate && i !== r.locked));
      }
    for (const p of r.A) assert.equal(s[p.bit - r.lo], 1);
    assert.ok(r.B.some((p) => !s[p.bit - r.lo]));
    for (const [j, path] of r.C.entries()) {
      const st = r.stats[j];
      assert.equal(st.fromA, 1);
      assert.ok(st.fromB > 0);
      assert.equal(st.fromPair, 0);
      assert.equal(st.unknown, 0);
      assert.equal(path.filter((p) => !h[p.bit - r.lo]).length, st.missing);
      assert.ok(st.missing > 0);
      for (const src of [r.A, r.B]) {
        const edges = new Set(src.map(key));
        assert.ok(path.some((p) => edges.has(key(p))));
      }
    }
    for (const branch of r.altC) {
      const degrees = new Map();
      for (const p of branch.edges) {
        assert.equal(h[p.bit - r.lo], 1);
        for (const node of [p.node, (p.node ^ 1) + 2 * (p.node & 1 ? -1 : 1) * steps[p.k]])
          degrees.set(node, (degrees.get(node) || 0) + 1);
      }
      assert.equal([...degrees.values()].filter((d) => d === 1).length, branch.closed ? 0 : 2);
      assert.ok([...degrees.values()].every((d) => d <= 2));
    }
    if (!n) {
      assert.equal(r.rank, 208);
      assert.equal(r.centers.size, 1488);
      assert.deepEqual(
        r.stats.map((p) => p.missing),
        [418, 148],
      );
      const loose = encounter(example, survey, false);
      assert.equal(loose.rank, 206);
      assert.deepEqual(loose.stats, r.stats);
      const closed = (x) => x.altC.find((p) => p.closed && p.edges.length === 808).edges.map(key);
      assert.deepEqual(closed(r), closed(loose));
      const retained = new Set(closed(r));
      assert.equal(r.C[0].filter((p) => retained.has(key(p))).length, 123);
    }
  });
