// The all-ones history at a signed address, using B^N = B + 1.
function seed(n, t) {
  const high = 1n << BigInt(n);
  function multiply(a, b) {
    let c = 0n;
    while (b) {
      if (b & 1n) c ^= a;
      b >>= 1n;
      a <<= 1n;
      if (a & high) a ^= high | 3n;
    }
    return c;
  }
  let p = 1n,
    x = t < 0n ? 2n : (high >> 1n) | 1n;
  for (let k = t < 0n ? -t : t; k; k >>= 1n) {
    if (k & 1n) p = multiply(p, x);
    x = multiply(x, x);
  }
  let bit = 0;
  return Array.from({ length: n }, () => {
    bit ^= Number(p & 1n);
    p >>= 1n;
    return bit;
  });
}

const N = 249;
function stream(row, length) {
  const N = row.length;
  const b = new Uint8Array(length);
  b.set(row);
  for (let i = N; i < length; i++) b[i] = b[i - 1] ^ b[i - N];
  return b;
}
function inside(row) {
  const N = row.length;
  // Solve (1 + R^(N+1)) H = S from two tentative initial bits.
  const answers = [];
  for (let i = 0; i < 4; i++) {
    const h = [i & 1, i >> 1];
    for (let j = 1; j < N - 1; j++) h.push(h[j - 1] ^ h[j] ^ row[j - 1] ^ row[j]);
    const test = stream(h, 2 * N + 1);
    if (h.every((v, k) => (v ^ test[k + N + 1]) === row[k])) answers.push(h);
  }
  if (answers.length !== 1) throw Error('Ambiguous interior');
  return answers[0];
}
function startingRow(t, level, size = N) {
  let row = seed(size, t - BigInt(size));
  for (let i = 0; i < level; i++) row = inside(row);
  return row;
}
if (typeof module !== 'undefined')
  module.exports = { seed, stream, inside, startingRow };
