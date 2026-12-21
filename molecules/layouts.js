function moleculeLayouts() {
  // One step of the fold. Bonds A[k]-B[k] pull toward length 1; any two sites
  // closer than 1 push apart. Returns the mean speed.
  function relax(p, v, A, B) {
    const n = p.length / 3, f = new Float32Array(3 * n);
    function spring(a, b, bond) {
      const dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2];
      const d = Math.hypot(dx, dy, dz) || 1e-6;
      if (!bond && d >= 1) return;
      const k = (d - 1) / d;
      f[a] += k * dx; f[a + 1] += k * dy; f[a + 2] += k * dz;
      f[b] -= k * dx; f[b + 1] -= k * dy; f[b + 2] -= k * dz;
    }
    for (let e = 0; e < A.length; e++) spring(3 * A[e], 3 * B[e], true);
    const T = 1 << 16, head = new Int32Array(T).fill(-1), next = new Int32Array(n);
    const cell = (x, y, z) => ((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) & (T - 1);
    for (let i = 0; i < n; i++) {
      const c = cell(Math.floor(p[3 * i]), Math.floor(p[3 * i + 1]), Math.floor(p[3 * i + 2]));
      next[i] = head[c]; head[c] = i;
    }
    for (let i = 0; i < n; i++) {
      const X = Math.floor(p[3 * i]), Y = Math.floor(p[3 * i + 1]), Z = Math.floor(p[3 * i + 2]);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++)
        for (let j = head[cell(X + a, Y + b, Z + c)]; j >= 0; j = next[j]) if (j > i) spring(3 * i, 3 * j, false);
    }
    let speed = 0;
    for (let i = 0; i < 3 * n; i++) { v[i] = 0.97 * v[i] + 0.2 * f[i]; p[i] += v[i]; speed += Math.abs(v[i]); }
    return speed / n;
  }

  // The intrinsic shape: the three slowest vibrations of the bond graph
  // (Laplacian eigenvectors 2–4). Inverse subspace iteration: solve L Y = X by
  // conjugate gradients, re-orthogonalise against the constant, then rotate by
  // Rayleigh–Ritz. A generator: it yields between slices of work, and yields
  // the positions after each round.
  function* spectral(n, A, B, b = 5) {
    const deg = new Float64Array(n), X = [];
    for (let k = 0; k < A.length; k++) { deg[A[k]]++; deg[B[k]]++; }
    const L = (x, y = new Float64Array(n)) => {
      for (let i = 0; i < n; i++) y[i] = deg[i] * x[i];
      for (let k = 0; k < A.length; k++) { y[A[k]] -= x[B[k]]; y[B[k]] -= x[A[k]]; }
      return y;
    };
    const dot = (x, y) => { let s = 0; for (let i = 0; i < n; i++) s += x[i] * y[i]; return s; };
    const axpy = (a, x, y) => { for (let i = 0; i < n; i++) y[i] += a * x[i]; };
    function* solve(r) {                           // L x = r by conjugate gradients
      const x = new Float64Array(n), p = Float64Array.from(r), q = new Float64Array(n);
      let rr = dot(r, r);
      for (const stop = 1e-10 * rr; rr > stop;) {
        L(p, q); const a = rr / dot(p, q); axpy(a, p, x); axpy(-a, q, r);
        const r2 = dot(r, r); for (let i = 0; i < n; i++) p[i] = r[i] + r2 / rr * p[i]; rr = r2;
        yield;
      }
      return x;
    }
    function orth() {                              // Gram–Schmidt, also against the constant
      for (let j = 0; j < b; j++) {
        const mean = X[j].reduce((a, v) => a + v, 0) / n;
        for (let i = 0; i < n; i++) X[j][i] -= mean;
        for (let i = 0; i < j; i++) axpy(-dot(X[i], X[j]), X[i], X[j]);
        const s = Math.sqrt(dot(X[j], X[j])); X[j] = X[j].map(v => v / s);
      }
    }
    for (let j = 0; j < b; j++) X.push(Float64Array.from({ length: n }, (_, i) => Math.sin(i * (j + 1) * 12.9898 + j) ));
    orth();
    let prev = [];
    for (let round = 0; round < 60; round++) {
      for (let j = 0; j < b; j++) X[j] = yield* solve(X[j]);
      orth();
      const H = X.map(x => { const y = L(x); return X.map(z => dot(z, y)); });   // Rayleigh–Ritz, by Jacobi
      const V = H.map((_, i) => H.map((_, j) => +(i === j)));
      const turn = (u, w, c, s) => [c * u - s * w, s * u + c * w];
      for (let sweep = 0; sweep < 30; sweep++) for (let p = 0; p < b; p++) for (let q = p + 1; q < b; q++) {
        if (Math.abs(H[p][q]) < 1e-14) continue;
        const t = 0.5 * Math.atan2(2 * H[p][q], H[q][q] - H[p][p]), c = Math.cos(t), s = Math.sin(t);
        for (let k = 0; k < b; k++) [H[k][p], H[k][q]] = turn(H[k][p], H[k][q], c, s);
        for (let k = 0; k < b; k++) [H[p][k], H[q][k]] = turn(H[p][k], H[q][k], c, s);
        for (let k = 0; k < b; k++) [V[k][p], V[k][q]] = turn(V[k][p], V[k][q], c, s);
      }
      const ord = [...H.keys()].sort((i, j) => H[i][i] - H[j][j]), Y = ord.map(() => new Float64Array(n));
      ord.forEach((j, r) => { for (let k = 0; k < b; k++) axpy(V[k][j], X[k], Y[r]); });
      X.splice(0, b, ...Y);
      const lam = ord.map(j => H[j][j]), p = new Float32Array(3 * n);
      for (let i = 0; i < n; i++) for (let d = 0; d < 3; d++) p[3 * i + d] = X[d][i];
      yield { p, lam, round };
      if (prev.length && lam.slice(0, 3).every((v, i) => Math.abs(v - prev[i]) < 1e-7 * v)) return;
      prev = lam;
    }
  }
  // Stress layout: place sites so 3D distances match graph distances (bonds apart),
  // weighting each pair by 1/d². Stochastic gradient descent on the pairs, as in
  // Zheng, Pawar & Goodman (2018). Small molecules use every pair; large ones use
  // near pairs exactly and far pairs through pivots, from a pivot MDS start.
  function stressLayout(k, u, v, seed = 1) {
    let rnd = seed >>> 0 || 1;
    const random = () => (rnd = (rnd * 1664525 + 1013904223) >>> 0) / 4294967296;
    const start = new Int32Array(k + 1), adj = new Int32Array(2 * u.length);
    for (let e = 0; e < u.length; e++) { start[u[e] + 1]++; start[v[e] + 1]++; }
    for (let i = 0; i < k; i++) start[i + 1] += start[i];
    const fill = start.slice(0, k);
    for (let e = 0; e < u.length; e++) { adj[fill[u[e]]++] = v[e]; adj[fill[v[e]]++] = u[e]; }
    const queue = new Int32Array(k);
    function bfs(s, d, limit = Infinity) {          // d must be filled with -1; returns the sites reached
      let head = 0, tail = 0;
      d[s] = 0; queue[tail++] = s;
      while (head < tail) {
        const i = queue[head++];
        if (d[i] >= limit) continue;
        for (let a = start[i]; a < start[i + 1]; a++) { const j = adj[a]; if (d[j] < 0) { d[j] = d[i] + 1; queue[tail++] = j; } }
      }
      return tail;
    }
    const x = new Float64Array(3 * k), d = new Int32Array(k).fill(-1);
    const I = [], J = [], D = [], M = [];            // pairs, their distances, weight multipliers
    const FULL = 600;
    if (k <= FULL) {
      for (let i = 0; i < k; i++) {
        bfs(i, d);
        for (let j = i + 1; j < k; j++) { I.push(i); J.push(j); D.push(d[j]); M.push(1); }
        d.fill(-1);
      }
      for (let i = 0; i < 3 * k; i++) x[i] = Math.sqrt(k) * (random() - 0.5);
    } else {
      // pivots, farthest first, and each site's distance to them
      const p = 48, piv = new Int32Array(p), PD = Array.from({ length: p }, () => new Int32Array(k));
      const nearest = new Int32Array(k).fill(2147483647), region = new Int32Array(k);
      let s = 0;
      for (let q = 0; q < p; q++) {
        piv[q] = s; PD[q].fill(-1); bfs(s, PD[q]);
        for (let i = 0; i < k; i++) if (PD[q][i] < nearest[i]) { nearest[i] = PD[q][i]; region[i] = q; }
        for (let i = 0; i < k; i++) if (nearest[i] > nearest[s]) s = i;
      }
      // a far pair (i, pivot q) stands for the sites of q's region within half that distance of q
      const cum = PD.map((dq, q) => {
        let max = 0; for (let i = 0; i < k; i++) if (region[i] === q) max = Math.max(max, dq[i]);
        const c = new Int32Array(max + 2); for (let i = 0; i < k; i++) if (region[i] === q) c[dq[i] + 1]++;
        for (let t = 1; t < c.length; t++) c[t] += c[t - 1];
        return c;
      });
      // each site's pairs together: near ones exactly, far ones through the pivots
      for (let i = 0; i < k; i++) {
        const n = bfs(i, d, 3);
        for (let a = 1; a < n; a++) { const j = queue[a]; if (j > i) { I.push(i); J.push(j); D.push(d[j]); M.push(1); } }
        for (let a = 0; a < n; a++) d[queue[a]] = -1;
        for (let q = 0; q < p; q++) {
          const dd = PD[q][i]; if (dd <= 3) continue;
          const c = cum[q], h = Math.min(c.length - 1, (dd >> 1) + 1);
          I.push(i); J.push(piv[q]); D.push(dd); M.push(Math.max(1, c[h]));
        }
      }
      // pivot MDS start: double-centred squared distances, top three directions
      const C = new Float64Array(k * p), cm = new Float64Array(p);
      let all = 0;
      for (let q = 0; q < p; q++) for (let i = 0; i < k; i++) { const t = PD[q][i] ** 2; C[i * p + q] = t; cm[q] += t / k; all += t / (k * p); }
      for (let i = 0; i < k; i++) {
        let rm = 0; for (let q = 0; q < p; q++) rm += C[i * p + q] / p;
        for (let q = 0; q < p; q++) C[i * p + q] = -0.5 * (C[i * p + q] - rm - cm[q] + all);
      }
      const G = new Float64Array(p * p);
      for (let i = 0; i < k; i++) for (let a = 0; a < p; a++) { const ca = C[i * p + a]; if (ca) for (let b = 0; b < p; b++) G[a * p + b] += ca * C[i * p + b]; }
      const V = [];
      for (let c = 0; c < 3; c++) {
        let w = Array.from({ length: p }, () => random() - 0.5);
        for (let it = 0; it < 200; it++) {
          const z = new Array(p).fill(0);
          for (let a = 0; a < p; a++) for (let b = 0; b < p; b++) z[a] += G[a * p + b] * w[b];
          for (const y of V) { const t = z.reduce((sum, zi, a) => sum + zi * y[a], 0); for (let a = 0; a < p; a++) z[a] -= t * y[a]; }
          const l = Math.hypot(...z) || 1; w = z.map(zi => zi / l);
        }
        V.push(w);
      }
      for (let i = 0; i < k; i++) for (let c = 0; c < 3; c++) { let t = 0; for (let q = 0; q < p; q++) t += C[i * p + q] * V[c][q]; x[3 * i + c] = t; }
      // scale the start to fit the pivot distances best
      let num = 0, den = 0;
      for (let a = 0; a < I.length; a += 7) {
        const i = 3 * I[a], j = 3 * J[a], l = Math.hypot(x[i] - x[j], x[i + 1] - x[j + 1], x[i + 2] - x[j + 2]);
        num += l / D[a]; den += (l * l) / (D[a] * D[a]);
      }
      const sc = den ? num / den : 1;
      for (let i = 0; i < 3 * k; i++) x[i] = sc * x[i] + 0.01 * (random() - 0.5);
    }
    // SGD over the pairs, shuffled, with a step size falling from 1/wmin to 0.1/wmax
    const n = I.length, Ia = Int32Array.from(I), Ja = Int32Array.from(J), Da = Float64Array.from(D), Ma = Float64Array.from(M);
    const first = new Int32Array(k + 1), order = new Int32Array(k);           // pairs are grouped by their first site
    for (let a = 0; a < n; a++) first[Ia[a] + 1]++;
    for (let i = 0; i < k; i++) { first[i + 1] += first[i]; order[i] = i; }
    let dmax = 1; for (let a = 0; a < n; a++) dmax = Math.max(dmax, Da[a]);
    const rounds = k <= FULL ? 30 : k > 100000 ? 20 : 15, etaMax = k <= FULL ? dmax * dmax : 1, etaMin = 0.01, decay = Math.log(etaMax / etaMin) / (rounds - 1);
    for (let t = 0; t < rounds; t++) {
      const eta = etaMax * Math.exp(-decay * t);
      for (let a = k - 1; a > 0; a--) { const b = (random() * (a + 1)) | 0, c = order[a]; order[a] = order[b]; order[b] = c; }
      for (let o = 0; o < k; o++) for (let a = first[order[o]], end = first[order[o] + 1]; a < end; a++) {
        const i = 3 * Ia[a], j = 3 * Ja[a], dd = Da[a];
        const mu = Math.min(1, eta * Ma[a] / (dd * dd));
        const dx = x[i] - x[j], dy = x[i + 1] - x[j + 1], dz = x[i + 2] - x[j + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-9;
        const r = mu * (l - dd) / (2 * l), rx = r * dx, ry = r * dy, rz = r * dz;
        // a pivot is shared by every site, so only the site moves
        if (Ma[a] > 1 || dd > 3 && k > FULL) { x[i] -= 2 * rx; x[i + 1] -= 2 * ry; x[i + 2] -= 2 * rz; }
        else { x[i] -= rx; x[i + 1] -= ry; x[i + 2] -= rz; x[j] += rx; x[j + 1] += ry; x[j + 2] += rz; }
      }
    }
    return Float32Array.from(x);
  }
  // Multilevel layout shared with the circuit studies.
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

  function smooth(g, x) {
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
      else smooth(g, x);
      old = x;
    }
    return box(Float32Array.from(old));
  }
  return { relax, spectral, stressLayout, embed, box };
}

if (typeof module !== 'undefined') module.exports = moleculeLayouts();
