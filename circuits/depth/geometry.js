// Display coordinates below use units (1, sqrt(3)) in the circuit plane.
// u = (3,1), v = (-3,1). We use the center (2,0) next to an event at zero.
const axes = { vz: [250, 0, 247], uz: [247, 1, 250], wz: [497, -248, 247] };
const neighbors = [
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 0],
  [-1, -1],
  [0, -1],
];
const corners = [
  [2, 0],
  [1, 1],
  [-1, 1],
  [-2, 0],
  [-1, -1],
  [1, -1],
];
const cellBit = (u, v) => -1 + 247 * u + 250 * v;
const delta = [1, 248, -249],
  portOffset = [0, 1, 249];
function edgeBit(node, k) {
  return (node >> 1) - portOffset[k] - (node & 1 ? delta[k] : 0);
}

// A 249-bit row starting at the selected event defines an unbounded
// signed window. Extend each row only as far as the patch requires.
function field(seedRow, advance) {
  const rows = [seedRow],
    cache = new Map();
  return function slice(z, radius) {
    while (rows.length <= z) rows.push(advance(rows.at(-1)));
    const prior = cache.get(z);
    if (prior && prior.radius >= radius) return prior;
    const r = Math.max(radius, 249),
      b = new Uint8Array(2 * r + 1);
    b.set(rows[z], r);
    for (let i = r - 1; i >= 0; i--) b[i] = b[i + 249] ^ b[i + 248];
    for (let i = r + 249; i < b.length; i++) b[i] = b[i - 1] ^ b[i - 249];
    const read = (i) => b[r + i];
    read.radius = r;
    cache.set(z, read);
    return read;
  };
}

// The cap between successive prisms is the XOR of their bits. At a
// four-face junction two unlike cells exchange values simultaneously.
function patch(slice, radius, depth, stride) {
  const cells = [],
    seams = [];
  let walls = 0,
    caps = 0;
  for (let z = 0; z < depth; z++) {
    const read = slice(1 + z * stride, 497 * (radius + 2));
    const next = z + 1 < depth ? slice(1 + (z + 1) * stride, 497 * (radius + 2)) : null;
    for (let u = -radius; u <= radius; u++)
      for (let v = -radius; v <= radius; v++) {
        if (Math.abs(u - v) > radius) continue;
        const i = cellBit(u, v),
          b = read(i),
          x = 2 + 3 * (u - v),
          y = u + v;
        const cell = { x, y, z, b, sides: 0, cap: next && b !== next(i) };
        if (cell.cap) caps++;
        for (let j = 0; j < 6; j++) {
          const [du, dv] = neighbors[j],
            a = u + du,
            c = v + dv;
          if (Math.max(Math.abs(a), Math.abs(c), Math.abs(a - c)) > radius) continue;
          const k = cellBit(a, c);
          if (b === read(k)) continue;
          cell.sides |= 1 << j;
          if (j < 3) {
            walls++;
            if (cell.cap && next(k) !== read(k)) seams.push({ x, y, z: z + 1, j });
          }
        }
        cells.push(cell);
      }
  }
  return { cells, seams, walls, caps };
}

// Follow the common stretch at a change of copy. Such a stretch starts
// with the unused port and ends at a split or the boundary of the survey.
function separate(path, bits, shift, limit) {
  const n = path.length - 1,
    copy = new Uint8Array(n),
    shared = [],
    visited = new Set();
  let changes = 0,
    clipped = 0;
  for (let i = 0; i < n; i++) {
    const p = path[i],
      b = edgeBit(p.node, p.k) + 249;
    if ((bits[b] ^ bits[b + shift]) !== 1) throw Error('Invalid dyadic step');
    copy[i] = bits[b + shift];
  }
  for (let i = 0; i < n; i++) {
    const prev = (i + n - 1) % n;
    if (copy[i] === copy[prev]) continue;
    changes++;
    let { node, x, y, k } = path[i];
    if (visited.has(node)) continue;
    k = 3 - k - path[prev].k;
    const line = [x, y];
    while (true) {
      visited.add(node);
      const sign = node & 1 ? -1 : 1;
      x += sign * (k ? 1 : -2);
      y += sign * [0, 1, -1][k];
      line.push(x, y);
      node = (node ^ 1) + 2 * sign * delta[k];
      if (node < 0 || node >= 2 * limit) {
        clipped++;
        break;
      }
      const prevPort = k;
      k = delta.findIndex((_, j) => {
        const b = edgeBit(node, j) + 249;
        return j !== prevPort && bits[b] && bits[b + shift];
      });
      if (k < 0) {
        visited.add(node);
        break;
      }
    }
    shared.push(line);
  }
  return { copy, changes, shared, clipped };
}
// Project along and perpendicular to the actual period, in Euclidean units.
function wrap(path) {
  const a = 1491,
    b = 3 * Math.sqrt(3),
    length = Math.hypot(a, b),
    r = length / (2 * Math.PI);
  let low = Infinity,
    high = -Infinity;
  const points = path.map(({ x, y }) => {
    const py = y * Math.sqrt(3);
    const angle = (a * x + b * py) / (length * r);
    const axis = (a * py - b * x) / length;
    low = Math.min(low, axis);
    high = Math.max(high, axis);
    return [axis, r * Math.cos(angle), r * Math.sin(angle)];
  });
  return { r, points, low, high };
}
if (typeof module !== 'undefined')
  module.exports = { field, patch, separate, cellBit, edgeBit, neighbors, axes, wrap };
