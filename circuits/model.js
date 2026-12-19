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

const N = 249,
  F = N * N,
  lengthBits = 16 * F;
const step = [1, N - 1, -N],
  offset = [0, 1, N];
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
function survey(t, level) {
  return surveyRow(startingRow(t, level));
}
function adjacentRow(data, direction) {
  if (direction === 1) return data.dual.slice(0, N);
  // S = H + R^(N+1) H recovers the previous iteration at the same bit.
  return data.bits.slice(0, N).map((v, i) => v ^ data.bits[i + N + 1]);
}
// A movie advances from the preceding survey's interior, without replaying
// all earlier iterations. The row precedes the first displayed bit.
function surveyRow(row) {
  const dual = stream(inside(row), lengthBits + 2 * N + 1);
  return { ...circuitWindow(row, lengthBits), dual };
}
// Tracing the original sites is possible even for sizes with no unique interior.
function circuitWindow(row, lengthBits) {
  const N = row.length;
  const step = [1, N - 1, -N], offset = [0, 1, N];
  const height = 2 * N - 1;
  // The two lattice steps N-2 and N+1 share a factor of three at N = 2 mod 3.
  const circumference = height * (N % 3 === 2 ? 1 : 3);
  const bits = stream(row, lengthBits + N);
  const loops = [],
    seen = new Uint8Array(2 * lengthBits);
  // Even vertex IDs are events. Odd IDs are the translated parity checks.
  // At a check look up the port at the other end of the edge.
  function port(id, prev) {
    const j = id >> 1,
      side = id & 1;
    for (let k = 0; k < 3; k++) {
      if (k !== prev && bits[N + j - offset[k] - (side ? step[k] : 0)]) return k;
    }
    return -1;
  }
  function trace(start, path) {
    let node = start,
      prev = -1,
      turn = 0,
      count = 0;
    do {
      if (!path) {
        if (node < 0 || node >= seen.length || seen[node]) return;
        seen[node] = 1;
      }
      const k = port(node, prev);
      if (k < 0) return;
      const sign = node & 1 ? -1 : 1;
      const dx = sign * (k === 0 ? -2 : 1);
      if (path) path.push({ node, x: turn, y: (2 * ((node >> 1) - (start >> 1)) + turn) / height, k });
      turn += dx;
      node = (node ^ 1) + 2 * sign * step[k];
      count++;
      prev = k;
    } while (node !== start);
    if (turn % circumference || count % 2) throw Error('Open circuit');
    if (path) path.push({ node, x: turn, y: turn / height, k: port(start, -1) });
    else loops.push({ start, count: count / 2, wind: turn / circumference });
  }
  for (let i = 0; i < seen.length; i++) if (!seen[i]) trace(i);
  loops.sort((a, b) => b.count - a.count);
  function lift(loop) {
    const path = [];
    trace(loop.start, path);
    return path;
  }
  return { loops, lift, bits };
}

// Measure an anchored path, including the intervening check vertices.
// Translate its first (earliest) address to N. The seed shift is invertible.
function information(path) {
  const first = path[0].node >> 1;
  const m = Array.from({ length: N }, (_, i) => 1n << BigInt(i));
  const pivots = new Map();
  for (const p of path) {
    const i = N + (p.node >> 1) - first;
    while (m.length <= i) m.push(m.at(-1) ^ m[m.length - N]);
    for (let v of [m[i], m[i - 1]]) {
      while (v) {
        const k = v & -v;
        if (!pivots.has(k)) {
          pivots.set(k, v);
          break;
        }
        v ^= pivots.get(k);
      }
    }
    if (pivots.size === N) break;
  }
  return pivots.size;
}

// Each occupied edge of S is supplied by exactly one of H and H shifted
// by 250. Translation preserves the vertex class and port number.
function decompose(path, dual, interior) {
  const size = path.length - 1;
  const owners = new Uint32Array(2 * lengthBits);
  for (const [i, loop] of interior.loops.entries()) {
    for (const p of interior.lift(loop)) owners[p.node] = i + 1;
  }
  const ids = new Uint32Array(size),
    copies = new Uint8Array(size);
  const groups = new Map(),
    switches = [];
  for (let i = 0; i < size; i++) {
    const { node, k } = path[i];
    const bit = N + (node >> 1) - offset[k] - (node & 1 ? step[k] : 0);
    if ((dual[bit] ^ dual[bit + 250]) !== 1) throw Error('Inconsistent interior');
    const copy = (copies[i] = dual[bit + 250]);
    // Zero denotes an unresolved path. Both ends must belong to a closed
    // loop in the interior crop for a positive circuit identification.
    const id = (ids[i] = owners[node + 500 * copy] || 0);
    if (!groups.has(id)) groups.set(id, { id, count: 0, first: i, direct: 0 });
    const group = groups.get(id);
    group.count++;
    if (!copy) group.direct++;
  }
  for (let i = 0; i < size; i++) {
    const prev = (i + size - 1) % size;
    if (copies[i] !== copies[prev]) switches.push(i);
    else if (ids[i] !== ids[prev]) throw Error('Disconnected source');
  }
  const ranked = [...groups.values()].filter((g) => g.id).sort((a, b) => b.count - a.count);
  return { ids, copies, ranked, groups, switches };
}
if (typeof module !== 'undefined')
  module.exports = { survey, startingRow, surveyRow, adjacentRow, circuitWindow, inside, seed, stream, information, decompose };
