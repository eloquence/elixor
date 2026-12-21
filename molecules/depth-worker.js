function depthJob({ molecules }, { embed, stressLayout }) {
  // One history: its film, its longest molecule in circuit order, then (if the page asks) the molecule's fold.
  // The page is told the molecule's fingerprint first, so a molecule already folded this session is not folded again.
  let pending = null;
  // The longest molecule of a history, in circuit order: sites are its edges, bonds join neighbours along it and across.
  function longest(s, N, hi) {
    const M = molecules(s, N, N, hi);
    let best = -1, count = 0;
    for (let m = 0; m < M.len.length; m++) if (M.closed[m]) { count++; if (best < 0 || M.len[m] > M.len[best]) best = m; }
    if (best < 0) return { k: 0, count };
    const order = [], e0 = M.start[best];
    M.walk((e0 / 3) | 0, (e0 % 3 + 1) % 3, e => { order.push(e); });
    const k = order.length, rank = new Map();
    for (let j = 0; j < k; j++) rank.set(order[j], j);
    const A = [], B = [];
    for (let j = 0; j < k; j++) {
      if (k > 2 || j === 0) { A.push(j); B.push((j + 1) % k); }
      const f = M.across(order[j]), o = f < 0 ? undefined : rank.get(f);
      if (o !== undefined && o > j) { A.push(j); B.push(o); }
    }
    return { k, count, A, B };
  }

  self.onmessage = ({ data }) => {
    if ('fold' in data) { const go = pending; pending = null; if (data.fold && go) go(); return; }
    const { id, N, row, rows, mode } = data;
    const t0 = Date.now(), hi = rows * N, s = new Uint8Array(hi + N);
    for (let i = 0; i < N; i++) s[i] = row.charCodeAt(i) - 48;
    for (let t = N; t < s.length; t++) s[t] = s[t - 1] ^ s[t - N];
    const G = longest(s, N, hi);
    const { k, count, A, B } = G;
    if (!k) return postMessage({ id, phase: 'graph', k: 0, count });
    const u = Int32Array.from(A), v = Int32Array.from(B);
    let h1 = 2166136261, h2 = 5381;
    for (const a of [u, v]) for (let i = 0; i < a.length; i++) { h1 = Math.imul(h1 ^ a[i], 16777619); h2 = (Math.imul(h2, 33) + a[i]) | 0; }
    const hash = `${k}:${u.length}:${h1 >>> 0}:${h2 >>> 0}`;
    postMessage({ id, phase: 'graph', hash, k, count });
    pending = () => {
      const x = mode === 'bonds' ? embed({ size: k, u, v }, 'fold') : stressLayout(k, u, v);
      // centre, turn onto the principal axes (longest first), fit in the unit ball
      const c = [0, 0, 0];
      for (let j = 0; j < k; j++) for (let a = 0; a < 3; a++) c[a] += x[3 * j + a] / k;
      const C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
      for (let j = 0; j < k; j++) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) C[a][b] += (x[3 * j + a] - c[a]) * (x[3 * j + b] - c[b]);
      const V = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
      for (let sweep = 0; sweep < 12; sweep++) for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) {
        if (Math.abs(C[a][b]) < 1e-12) continue;
        const th = 0.5 * Math.atan2(2 * C[a][b], C[b][b] - C[a][a]), co = Math.cos(th), si = Math.sin(th);
        for (let r = 0; r < 3; r++) { const p = C[r][a], q = C[r][b]; C[r][a] = co * p - si * q; C[r][b] = si * p + co * q; }
        for (let r = 0; r < 3; r++) { const p = C[a][r], q = C[b][r]; C[a][r] = co * p - si * q; C[b][r] = si * p + co * q; }
        for (let r = 0; r < 3; r++) { const p = V[r][a], q = V[r][b]; V[r][a] = co * p - si * q; V[r][b] = si * p + co * q; }
      }
      const ax = [0, 1, 2].sort((a, b) => C[b][b] - C[a][a]), p = new Float32Array(3 * k);
      let R = 0;
      for (let j = 0; j < k; j++) {
        const d = [x[3 * j] - c[0], x[3 * j + 1] - c[1], x[3 * j + 2] - c[2]];
        for (let a = 0; a < 3; a++) p[3 * j + a] = d[0] * V[0][ax[a]] + d[1] * V[1][ax[a]] + d[2] * V[2][ax[a]];
        R = Math.max(R, Math.hypot(p[3 * j], p[3 * j + 1], p[3 * j + 2]));
      }
      for (let i = 0; i < p.length; i++) p[i] /= R || 1;
      // distance along the bonds from the first site, 0..1
      const head = new Int32Array(k + 1), adj = new Int32Array(2 * u.length);
      for (let e = 0; e < u.length; e++) { head[u[e] + 1]++; head[v[e] + 1]++; }
      for (let i = 0; i < k; i++) head[i + 1] += head[i];
      const fill = head.slice(0, k);
      for (let e = 0; e < u.length; e++) { adj[fill[u[e]]++] = v[e]; adj[fill[v[e]]++] = u[e]; }
      const dist = new Int32Array(k).fill(-1), queue = new Int32Array(k);
      let qh = 0, qt = 0, far = 1;
      dist[0] = 0; queue[qt++] = 0;
      while (qh < qt) { const i = queue[qh++]; for (let a = head[i]; a < head[i + 1]; a++) { const j = adj[a]; if (dist[j] < 0) { dist[j] = dist[i] + 1; far = dist[j]; queue[qt++] = j; } } }
      const d = new Float32Array(k);
      for (let j = 0; j < k; j++) d[j] = dist[j] / far;
      postMessage({ id, phase: 'done', hash, k, bonds: u.length - k, p, u, v, d, ms: Date.now() - t0 }, [p.buffer, u.buffer, v.buffer, d.buffer]);
    };
  };
}
