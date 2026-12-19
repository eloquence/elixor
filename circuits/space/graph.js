// One site is an occupied edge of the original circuit. Its three owners
// are (face, check, hexagon), cyclic permutations of (i, i+1, i+N).

function circuitSites(path, ringSize = 249) {
  const offsets = [0, 1, ringSize];
  const size = path.length - 1;
  const bits = new Int32Array(size), ports = new Uint8Array(size);
  const adj = new Int32Array(3 * size).fill(-1);
  const open = new Map();
  for (let i = 0; i < size; i++) {
    const { node, k } = path[i];
    const face = path[i + (node & 1)].node >> 1;
    bits[i] = face - offsets[k];
    ports[i] = k;
    // The next two sites meet at the vertex just reached.
    const column = 1 - (node & 1);
    const next = (i + 1) % size;
    adj[3 * i + column] = next;
    adj[3 * next + column] = i;
    const center = bits[i] + offsets[(k + 2) % 3];
    if (open.has(center)) {
      const j = open.get(center);
      adj[3 * i + 2] = j;
      adj[3 * j + 2] = i;
      open.delete(center);
    } else open.set(center, i);
  }
  return { size, adj, bits, ports, ringSize };
}

// Build the induced metric ball, including bonds between sites on its rim.
// Extend 1L beyond both film seams, so only the chosen radius cuts bonds.
function neighborhood(history, circuit, origin, radius, countOnly = false) {
  const n = circuit.ringSize, spaceOffsets = [0, 1, n];
  const pad = n * (radius + 2);
  const center = circuit.bits[origin];
  const s = new Uint8Array(2 * pad + n);
  const start = Math.min(center + n, history.length - n);
  const base = pad + start - center - n;
  s.set(history.subarray(start, start + n), base);
  for (let i = base - 1; i >= 0; i--) s[i] = s[i + n] ^ s[i + n - 1];
  for (let i = base + n; i < s.length; i++) s[i] = s[i - 1] ^ s[i - n];
  // At most N addresses per hop, with three possible copies per bit.
  const ids = new Int32Array(3 * s.length).fill(-1);
  const queue = new Int32Array(ids.length);
  const volume = new Int32Array(radius + 1);
  const adj = [];
  queue[0] = 3 * pad + circuit.ports[origin];
  ids[queue[0]] = 0;
  volume[0] = 1;
  let size = 1, depth = 0;
  for (let i = 0; i < size; i++) {
    if (i === volume[depth]) depth++;
    if (depth === radius && countOnly) break;
    const port = queue[i] % 3, pos = (queue[i] - port) / 3;
    for (let c = 0; c < 3; c++) {
      const at = pos + spaceOffsets[(port + c) % 3];
      let k = (port + 1) % 3;
      let bit = at - spaceOffsets[(k + c) % 3];
      if (!s[bit]) {
        k = (k + 1) % 3;
        bit = at - spaceOffsets[(k + c) % 3];
      }
      const key = 3 * bit + k;
      if (ids[key] < 0 && depth < radius) {
        ids[key] = size;
        queue[size++] = key;
      }
      if (!countOnly) adj.push(ids[key]);
    }
    if (depth < radius) volume[depth + 1] = size;
  }
  if (countOnly) {
    for (let i = 1; i <= radius; i++) if (!volume[i]) volume[i] = size;
    return volume;
  }
  const bits = new Int32Array(size), ports = new Uint8Array(size);
  for (let i = 0; i < size; i++) {
    ports[i] = queue[i] % 3;
    bits[i] = (queue[i] - ports[i]) / 3 + center - pad;
  }
  return { size, adj: Int32Array.from(adj), bits, ports, ringSize: n };
}

function distances(graph, origin, chainOnly = false) {
  const { size, adj } = graph;
  const queue = new Int32Array(size), d = new Int32Array(size).fill(-1);
  queue[0] = origin;
  d[origin] = 0;
  let length = 1;
  for (let i = 0; i < length; i++) {
    const a = queue[i];
    for (let c = 0; c < (chainOnly ? 2 : 3); c++) {
      const b = adj[a * 3 + c];
      if (b < 0 || d[b] >= 0) continue;
      d[b] = d[a] + 1;
      queue[length++] = b;
    }
  }
  const last = queue[length - 1];
  const volume = new Int32Array(d[last] + 1);
  for (const r of d) if (r >= 0) volume[r]++;
  for (let i = 1; i < volume.length; i++) volume[i] += volume[i - 1];
  return { d, last, volume };
}

function bonds({ size, adj }) {
  const u = [], v = [], kind = [];
  for (let i = 0; i < size; i++) {
    for (let c = 0; c < 3; c++) {
      const j = adj[3 * i + c];
      if (j > i) {
        u.push(i);
        v.push(j);
        kind.push(c);
      }
    }
  }
  return { size, u: Int32Array.from(u), v: Int32Array.from(v), kind: Uint8Array.from(kind) };
}

// Keeping two of the three matchings gives degree at most two. A
// component closes exactly when neither matching leaves the crop.
function tracePairs({ size, adj }, omit) {
  const visited = new Uint8Array(size), closed = new Uint8Array(size);
  const queue = new Int32Array(size);
  let loops = 0, paths = 0, sites = 0;
  for (let start = 0; start < size; start++) {
    if (visited[start]) continue;
    queue[0] = start;
    visited[start] = 1;
    let length = 1, complete = true;
    for (let i = 0; i < length; i++) {
      for (let c = 0; c < 3; c++) {
        if (c === omit) continue;
        const j = adj[3 * queue[i] + c];
        if (j < 0) complete = false;
        else if (!visited[j]) {
          visited[j] = 1;
          queue[length++] = j;
        }
      }
    }
    if (complete) {
      loops++;
      sites += length;
      for (let i = 0; i < length; i++) closed[queue[i]] = 1;
    } else paths++;
  }
  return { loops, paths, sites, closed };
}

// Horizontal ray parity on the projected straight bonds. The lower
// endpoint is included and the upper excluded, so shared vertices have
// consistent parity. Keep crossings left of the viewport in column zero.
function parityMask(edges, pos, closed, omit, width, height, mask) {
  mask.fill(0);
  for (let e = 0; e < edges.u.length; e++) {
    const i = edges.u[e], j = edges.v[e];
    if (edges.kind[e] === omit || !closed[i]) continue;
    const a = i * 3, b = j * 3;
    const x = pos[a], y = pos[a+1], Y = pos[b+1];
    const start = Math.max(0, Math.ceil(Math.min(y, Y) - 0.5));
    const end = Math.min(height, Math.ceil(Math.max(y, Y) - 0.5));
    if (start >= end) continue;
    const slope = (pos[b] - x) / (Y - y);
    for (let r = start; r < end; r++) {
      const col = Math.max(0, Math.ceil(x + (r + 0.5 - y) * slope - 0.5));
      if (col < width) mask[r*width + col] ^= 1;
    }
  }
  for (let r = 0; r < height; r++) {
    const end = (r+1)*width;
    for (let p = r*width + 1; p < end; p++) mask[p] ^= mask[p-1];
  }
  return mask;
}

if (typeof module !== 'undefined') module.exports = { circuitSites, neighborhood, distances, bonds, tracePairs, parityMask };
