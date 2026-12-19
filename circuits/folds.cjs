// Run with node circuits/folds.cjs. All distances count individual edges.
const assert = require('node:assert/strict');
const { survey } = require('./model');
const N = 249;
const offsets = [0, 1, N];

// Use H as the independent seed. The anchored circuit fixes S at each
// occupied edge. S[i] = H[i] XOR H[i+N+1]. Test whether the constraints
// also fix the absolute value of a hexagon touching the first edge.
function band(path, masks) {
  const basis = new Map();
  function reduce(v) {
    while (v) {
      const key = v & -v;
      if (!basis.has(key)) return v;
      v ^= basis.get(key);
    }
    return 0n;
  }
  const start = path[0].node >> 1;
  let anchor;
  for (let j = 0; j < path.length - 1; j++) {
    const { node, k } = path[j];
    const face = path[j + (node & 1)].node >> 1;
    const i = N + face - offsets[k] - start;
    while (masks.length <= i + N + 1) masks.push(masks.at(-1) ^ masks.at(-N));
    const v = masks[i] ^ masks[i + N + 1];
    // Pick a neighboring hexagon on the actual edge (three copies per bit).
    if (!j) anchor = masks[N + face - start + [1 - N, -1, -1][k]];
    const row = reduce(v);
    if (row) basis.set(row & -row, row);
    if (basis.size === N) break;
  }
  if (reduce(anchor)) return 'ambiguous';
  if (basis.size === N) return 'complete';
  // For the single exception, construct the difference between the two
  // compatible H seeds by solving the homogeneous equations from high to low.
  assert.equal(basis.size, N - 1);
  let delta = 0n;
  for (let bit = 1n; bit < 1n << BigInt(N); bit <<= 1n) {
    if (basis.has(bit)) continue;
    delta = bit;
  }
  for (let bit = 1n << BigInt(N - 1); bit; bit >>= 1n) {
    if (!basis.has(bit)) continue;
    let parity = 0n;
    for (let v = basis.get(bit) & delta; v; v &= v - 1n) parity ^= bit;
    delta |= parity;
  }
  const cells = new Set();
  for (const { node } of path) {
    const i = N + (node >> 1) - start;
    for (const d of [-1, 1 - N, N]) cells.add(i + (node & 1 ? -d : d));
  }
  for (const i of cells) {
    let parity = 0;
    for (let v = masks[i] & delta; v; v &= v - 1n) parity ^= 1;
    assert.equal(parity, 0);
  }
  console.log({ rank: basis.size, cells: cells.size, delta: delta.toString(16) });
  return 'partial';
}

function measure(t) {
  const { loops, lift, bits } = survey(t, 0);
  const length = bits.length - N;
  const owners = new Int32Array(3 * length);
  const positions = new Int32Array(3 * length);
  const masks = Array.from({ length: N }, (_, i) => 1n << BigInt(i));
  const bands = { ambiguous: 0, partial: 0, complete: 0 };
  for (const [index, loop] of loops.entries()) {
    const path = lift(loop);
    const outcome = band(path, masks);
    if (outcome === 'partial') console.log({ index, loop });
    bands[outcome]++;
    for (let j = 0; j < path.length - 1; j++) {
      const { node, k } = path[j];
      const face = path[j + (node & 1)].node >> 1;
      const bit = face - offsets[k];
      const center = bit + offsets[(k + 2) % 3];
      if (center < 0 || center >= length) continue;
      const id = 3 * center + k;
      assert.equal(owners[id], 0);
      assert.equal(bits[bit + N], 1);
      owners[id] = index + 1;
      positions[id] = j;
    }
  }

  const other = new Set();
  const counts = { bend: 0, self: 0, external: 0, unresolved: 0 };
  let longest = 0;
  let witness;
  const edges = 2 * loops[0].count;
  for (let d = 0; d < length; d++) {
    const x = 3 * d;
    const occupied = [x, x + 1, x + 2].filter(id => bits[N + d - offsets[(id + 2) % 3]]);
    assert.ok(occupied.length === 0 || occupied.length === 2);
    const a = occupied.find(id => owners[id] === 1);
    if (a === undefined) continue;
    const b = occupied.find(id => id !== a);
    if (!owners[b]) counts.unresolved++;
    else if (owners[b] !== 1) {
      counts.external++;
      other.add(owners[b]);
    } else {
      const delta = Math.abs(positions[a] - positions[b]);
      const distance = Math.min(delta, edges - delta);
      if (distance === 2) counts.bend++;
      else counts.self++;
      if (distance > longest) {
        longest = distance;
        witness = [d, positions[a], positions[b]];
      }
    }
  }
  // Also account for contacts whose hexagon lies outside the crop.
  const accounted = 2 * (counts.bend + counts.self) + counts.external + counts.unresolved;
  assert.ok(accounted <= edges);
  counts.unresolved += edges - accounted;
  console.log({ t, bands, edges, counts, neighbors: other.size, longest, witness });
}
for (const t of [0n, 64n * 62001n, 10n ** 70n]) measure(t);
