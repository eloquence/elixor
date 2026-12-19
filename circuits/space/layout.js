// Offline browser and Node both use the same layouts. Coordinates are
// illustrations. Only the distances computed by graph traversal are exact.
const walk = typeof module === 'undefined' ? distances : require('./graph.js').distances;

function box(x) {
  let r = 0;
  for (let k = 0; k < 3; k++) {
    let a = Infinity, b = -Infinity;
    for (let i = k; i < x.length; i += 3) {
      a = Math.min(a, x[i]);
      b = Math.max(b, x[i]);
    }
    for (let i = k; i < x.length; i += 3) x[i] -= (a + b) / 2;
    r = Math.max(r, (b - a) / 2);
  }
  for (let i = 0; i < x.length; i++) x[i] /= r || 1;
  return x;
}

// Choose remote landmarks by farthest-first traversal. Subtract the
// distances to opposing landmarks to give three signed coordinates.
function metricLayout(graph) {
  const x = new Float32Array(3 * graph.size);
  const nearest = new Int32Array(graph.size).fill(2147483647);
  let p = walk(graph, 0).last;
  for (let k = 0; k < 6; k++) {
    const { d } = walk(graph, p);
    for (let i = 0; i < graph.size; i++) {
      nearest[i] = Math.min(nearest[i], d[i]);
      x[3 * i + (k >> 1)] += (k % 2 ? -1 : 1) * d[i];
    }
    for (let i = 0; i < graph.size; i++) if (nearest[i] > nearest[p]) p = i;
  }
  return box(x);
}

// Greedily contract disjoint graph bonds. Keep parallel bonds and the
// number of original sites in each cluster for the coarse Laplacian.
function hierarchy(edges) {
  const levels = [{ ...edges, mass: new Float64Array(edges.size).fill(1) }];
  while (levels.at(-1).size > 32) {
    const g = levels.at(-1);
    const parent = g.parent = new Int32Array(g.size).fill(-1);
    let size = 0;
    for (let e = 0; e < g.u.length; e++) {
      const i = g.u[e], j = g.v[e];
      if (parent[i] < 0 && parent[j] < 0) parent[i] = parent[j] = size++;
    }
    // Attach unmatched sites to an adjacent pair. Otherwise coarse stars
    // can shrink by just one site per pass.
    for (let e = 0; e < g.u.length; e++) {
      const i = g.u[e], j = g.v[e];
      if (parent[i] < 0) parent[i] = parent[j];
      if (parent[j] < 0) parent[j] = parent[i];
    }
    if (size < 6) break;
    const mass = new Float64Array(g.size);
    for (let i = 0; i < g.size; i++) {
      if (parent[i] < 0) parent[i] = size++;
      mass[parent[i]] += g.mass[i];
    }
    const u = [], v = [];
    for (let e = 0; e < g.u.length; e++) {
      const i = parent[g.u[e]], j = parent[g.v[e]];
      if (i !== j) { u.push(i); v.push(j); }
    }
    levels.push({ size, mass: mass.slice(0, size), u: Int32Array.from(u), v: Int32Array.from(v) });
  }
  return levels.reverse();
}

function orthogonalize(x, mass) {
  for (let k = 0; k < 3; k++) {
    // Remove the constant and all previous axes, then set weighted RMS to 1.
    for (let j = -1; j <= k; j++) {
      let dot = 0, total = 0;
      for (let i = 0; i < mass.length; i++) {
        dot += mass[i] * x[3 * i + k] * (j < 0 ? 1 : x[3 * i + j]);
        total += mass[i];
      }
      const c = dot / total;
      for (let i = 0; i < mass.length; i++) {
        if (j === k) x[3 * i + k] /= Math.sqrt(c) || 1;
        else x[3 * i + k] -= c * (j < 0 ? 1 : x[3 * i + j]);
      }
    }
  }
}

function spectral(g, x) {
  const delta = new Float64Array(x.length), degree = new Float64Array(g.size);
  let max = 0;
  for (let e = 0; e < g.u.length; e++) { degree[g.u[e]]++; degree[g.v[e]]++; }
  for (let i = 0; i < g.size; i++) max = Math.max(max, degree[i] / g.mass[i]);
  // Block power iteration on I - step M^-1 L. A finite relaxation
  // approximates the low eigenspace; near-degenerate axes can rotate.
  const rounds = g.size <= 32 ? 600 : g.size < 512 ? 90 : g.size < 8192 ? 36 : 14;
  for (let it = 0; it < rounds; it++) {
    delta.fill(0);
    for (let e = 0; e < g.u.length; e++) {
      const a = 3 * g.u[e], b = 3 * g.v[e];
      for (let k = 0; k < 3; k++) {
        const d = x[b + k] - x[a + k];
        delta[a + k] += d;
        delta[b + k] -= d;
      }
    }
    for (let i = 0; i < g.size; i++) {
      const rate = 0.8 / (max * g.mass[i]);
      for (let k = 0; k < 3; k++) x[3 * i + k] += rate * delta[3 * i + k];
    }
    if (it % 5 === 0 || it === rounds - 1) orthogonalize(x, g.mass);
  }
}

function fold(g, x) {
  const delta = new Float64Array(x.length), degree = new Float64Array(g.size);
  const neighbors = Array.from({length: g.size}, () => []);
  for (let e = 0; e < g.u.length; e++) {
    const a = g.u[e], b = g.v[e];
    neighbors[a].push(b);
    neighbors[b].push(a);
    degree[a]++;
    degree[b]++;
  }
  // All three bond types have unit rest length. Two-hop repulsion keeps
  // hinges open. Only at the coarsest scales repel all pairs.
  function force(i, j, bond, weight = 1) {
    const a = 3 * i, b = 3 * j;
    const dx = x[b] - x[a], dy = x[b+1] - x[a+1], dz = x[b+2] - x[a+2];
    const d = Math.sqrt(dx*dx + dy*dy + dz*dz + 1e-8);
    const f = bond ? 1 - 1 / d : g.size <= 64 ? -1.6 / (d * (0.25 + d*d)) : weight * Math.min(0, 0.32 * (1 - 1.94 / d));
    delta[a] += f * dx; delta[b] -= f * dx;
    delta[a+1] += f * dy; delta[b+1] -= f * dy;
    delta[a+2] += f * dz; delta[b+2] -= f * dz;
  }
  const rounds = g.size <= 64 ? 170 : g.size < 1000 ? 48 : g.size < 10000 ? 24 : 12;
  for (let it = 0; it < rounds; it++) {
    delta.fill(0);
    for (let e = 0; e < g.u.length; e++) force(g.u[e], g.v[e], true);
    for (let i = 0; i < g.size; i++) {
      if (g.size <= 64) {
        for (let j = 0; j < i; j++) force(i, j, false);
      } else {
        const list = neighbors[i];
        for (let j = 1; j < list.length; j++)
          for (let k = 0; k < j; k++) if (list[j] !== list[k]) force(list[j], list[k], false, 2 / (list.length - 1));
      }
    }
    for (let i = 0; i < g.size; i++) {
      const rate = 0.46 / degree[i];
      for (let k = 0; k < 3; k++) x[3*i+k] += rate * delta[3*i+k];
    }
  }
}

function embed(edges, mode) {
  let old;
  for (const g of hierarchy(edges)) {
    const x = new Float64Array(3 * g.size);
    for (let i = 0; i < g.size; i++) {
      for (let k = 0; k < 3; k++) {
        const phase = Math.sin((i + 1) * [1.71, 2.37, 0.79][k]);
        const p = old ? old[3 * g.parent[i] + k] : 0;
        x[3 * i + k] = !old ? phase : mode === 'fold' ? 1.58 * p + 0.43 * phase : p;
      }
    }
    if (mode === 'fold') fold(g, x);
    else spectral(g, x);
    old = x;
  }
  return box(Float32Array.from(old));
}
if (typeof module !== 'undefined') module.exports = { embed, metricLayout };
