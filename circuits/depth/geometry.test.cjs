const assert = require('node:assert/strict');
const test = require('node:test');
const { survey, inside, stream, seed } = require('../model.js');
const { field, patch, separate, cellBit, wrap, axes } = require('./geometry.js');

test('unrolling and wrapping agree at both ends, including the winding circuit', () => {
  for (const t of [0n, 64n * 62001n, 10n ** 70n]) {
    const data = survey(t, 0);
    const path = data.lift(data.loops[0]);
    const { points } = wrap(path);
    for (let i = 0; i < 3; i++) assert.ok(Math.abs(points[0][i] - points.at(-1)[i]) < 1e-8);
  }
});
test('all three section directions obey the XOR identity at each offered scale', () => {
  const slice = field(seed(249, 10n ** 70n), inside);
  for (const d of [1, 2, 4, 8, 16]) {
    const a = slice(1, 10000),
      b = slice(1 + d, 10000);
    for (const [gap, drift] of Object.values(axes)) {
      for (let i = -1500; i <= 1500; i++)
        assert.equal(a(i), b(i + d * drift) ^ b(i + d * (drift + gap)));
    }
  }
});
test('the first prism section reconstructs all ports and the cap is a shifted bit', () => {
  const slice = field(seed(249, 409096n), inside);
  const a = slice(0, 6000),
    b = slice(1, 6000),
    c = slice(2, 6000);
  const volume = patch(slice, 8, 10, 1);
  assert.deepEqual([volume.walls, volume.caps, volume.seams.length], [2977, 979, 661]);
  for (let u = -4; u <= 4; u++)
    for (let v = -4; v <= 4; v++) {
      const t = cellBit(u, v) + 1;
      const x = b(t - 1),
        y = b(t - 248),
        z = b(t + 249);
      assert.deepEqual([y ^ z, x ^ z, x ^ y], [a(t), a(t - 1), a(t - 249)]);
      assert.equal(b(t) ^ c(t), c(t + 250));
    }
  for (const seam of volume.seams) {
    const i = (497 * seam.y - seam.x) / 2,
      k = i + [247, 497, 250][seam.j];
    const top = slice(seam.z, 6000),
      bottom = slice(seam.z + 1, 6000);
    assert.notEqual(top(i), top(k));
    assert.equal(top(i), bottom(k));
    assert.equal(top(k), bottom(i));
  }
});
test('the large circuit separates at every offered scale', () => {
  const data = survey(0n, 0),
    path = data.lift(data.loops[0]);
  let row = data.bits.slice(0, 249);
  for (let d = 1; d <= 16; d++) {
    row = inside(row);
    if (d & (d - 1)) continue;
    const result = separate(path, stream(row, data.bits.length + 250 * d), 250 * d, 16 * 62001);
    assert.equal(result.copy.length, 171636);
    if (d === 1) {
      assert.equal(result.changes, 85872);
      assert.equal(result.shared.length, 50406);
      assert.equal(result.clipped, 0);
    }
  }
});
