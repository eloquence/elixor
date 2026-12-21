// Numerical examples in analysis.html. Run with node --test supplements/examples.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { stream, startingRow } = require('../stream.js');

function advance(window, ticks) {
  const size = window.length;
  const bits = stream(window, size + ticks * (2 * size - 1));
  let start = 0;
  for (let i = 0; i < ticks; i++) {
    do {
      start++;
      assert.ok(start + size <= bits.length);
    } while (!bits[start] || !bits[start + size - 1]);
  }
  return { writes: start, row: bits.slice(start, start + size) };
}

test('the first return of 1010011 advances five writes', () => {
  const { writes, row } = advance([1, 0, 1, 0, 0, 1, 1], 1);
  assert.equal(writes, 5);
  assert.equal(row.join(''), '1100111');
});

test('eight initial bits reproduce the full 65-row triangle in frame 67', () => {
  const n = 249;
  const bits = stream(Array(n).fill(1), 67 * n * n);
  // One-based frame number, zero-based row and column of the right angle.
  const corner = (65 * n + 73) * n + 199;
  for (let k = 0; k < 57; k++) {
    for (let j = 0; j < 57 - k; j++) assert.equal(bits[corner - k * n - j], 0);
  }
  const base = corner + 256 * n - 64;
  const z = [...bits.slice(base, base + 8)];
  assert.equal(z.join(''), '10011001');
  for (let j = 8; j <= 64 * 8; j++) z.push(z[j - 7] ^ z[j - 8]);
  for (let k = 0; k < 65; k++) {
    for (let j = 0; j < 65 - k; j++) {
      assert.equal(bits[base - k * n + k + j], z[8 * k + j]);
    }
  }
});

test('two successive AND operations, including replacement of the intermediate bit', () => {
  const times = [77, 69, 63, 72, 64, 62, 70, 60];
  for (let i = 0; i < 8; i++) {
    const a = i >> 2, b = (i >> 1) & 1, c = i & 1;
    const seed = [1, 0, c, a, 1, 1, 1, 0, 0, 0, b, 1];
    const { writes, row } = advance(seed, 17);
    assert.equal(writes, times[i]);
    assert.equal(row[3], a & b);
    assert.equal(advance(seed, 34).row[3], a & b & c);
    for (const z of [0, 1]) {
      row[3] = z;
      assert.equal(advance(row, 17).row[3], z & c);
    }
  }
});

test('the gap rule predicts the writes, the next window and the triangle', () => {
  const gaps = w => {
    const ones = [];
    w.forEach((b, i) => b && ones.push(i));
    return ones.slice(1).map((x, i) => x - ones[i]);
  };
  let seed = 1;
  const random = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let trial = 0; trial < 2000; trial++) {
    const N = 3 + Math.floor(random() * 20);
    const row = Array.from({ length: N }, () => (random() < 0.5 ? 1 : 0));
    if (!row.some(Boolean)) continue;
    // Start a full frame in, so every triangle lies inside the stream.
    const S = stream(row, N * N + 60 * N);
    let t = N * N;
    while (!(S[t] && S[t + N - 1])) t++;
    const g = gaps([...S.slice(t, t + N)]);
    let next, writes, side;
    if (g.length === 1) {
      [next, writes, side] = [Array(N - 1).fill(1), 2 * N - 1, N - 1];
    } else {
      const [p, q, ...rest] = g;
      [next, writes, side] = [[...rest, p + 1, ...Array(q - 1).fill(1)], p + q, q - 1];
      assert.equal(S.slice(t + N, t + N + p + q).join(''), '0'.repeat(p) + '1'.repeat(q));
    }
    let u = t + 1;
    while (!(S[u] && S[u + N - 1])) u++;
    assert.equal(u - t, writes);
    assert.deepEqual(gaps([...S.slice(u, u + N)]), next);
    if (!side) continue;
    // A maximal empty triangle: its base ends just before the window's last one.
    const corner = g.length === 1 ? t + 2 * N - 2 : u - 1;
    assert.ok(S[corner - side] && S[corner + 1] && S[corner + N]);
    for (let k = 0; k < side; k++) {
      for (let j = 0; j < side - k; j++) assert.equal(S[corner - k * N - j], 0);
    }
  }
});

test('edge counts of the longest circuits in the opening Depth windows', () => {
  const context = { BigInt };
  vm.createContext(context);
  const source = fs.readFileSync(path.join(__dirname, '../molecules/model.js'), 'utf8');
  vm.runInContext(source + ';this.moleculeModel = moleculeModel;', context);
  const { molecules } = context.moleculeModel();
  // Depth reads 16 frames, or as many whole rows as fit in 4,194,304 bits.
  for (const [N, edges] of [[63, 10984], [249, 171636], [255, 102736], [1023, 377892]]) {
    const rows = Math.min(16 * N, Math.floor(4194304 / N));
    const s = stream(startingRow(0n, 0, N), rows * N + N);
    const M = molecules(s, N, N, rows * N);
    assert.equal(Math.max(...M.len.filter((_, m) => M.closed[m])), edges);
  }
});
