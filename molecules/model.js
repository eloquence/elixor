function moleculeModel() {
  // ---- the construction: film, triples, triangles, strands ----
  function film(N, length) {                       // Elixor 1L from a ring of ones
    const s = new Uint8Array(length).fill(1, 0, N);
    for (let t = N; t < length; t++) s[t] = s[t - 1] ^ s[t - N];
    return s;
  }

  // Edge 3x+m is the side of triangle x opposite its corner slot m.
  // Corners y in [lo, hi) belong to the window. Returns each edge's strand.
  function molecules(s, N, lo, hi) {
    const D = [0, 1, N];
    const sid = new Int32Array(3 * s.length).fill(-1);
    const len = [], closed = [], start = [];

    function walk(x, i, visit) {                   // leave x from slot i; true if closed
      const x0 = x, i0 = i;
      for (let r = 0; ; r ^= 1) {
        const j = (i + 1 + r) % 3, y = x + D[j];
        if (visit(3 * x + 3 - i - j, y, j, r) === false || y < lo || y >= hi) return false;
        i = s[y - D[(j + 1) % 3]] ? (j + 1) % 3 : (j + 2) % 3;
        x = y - D[i];
        if (r && x === x0 && i === i0) return true;
      }
    }

    for (let x = Math.max(0, lo - N); x < hi; x++) if (s[x]) for (let m = 0; m < 3; m++) {
      const i = (m + 1) % 3, y = x + D[i];
      if (sid[3 * x + m] >= 0 || y < lo || y >= hi) continue;
      const id = len.length;
      let n = 0;
      closed.push(walk(x, i, e => { if (sid[e] >= 0) return false; sid[e] = id; n++; }));
      len.push(n);
      start.push(3 * x + m);
    }
    function across(e) {                           // the far side facing edge e's corner
      const x = (e / 3) | 0, m = e % 3, y = x + D[m];
      const q = s[y - D[(m + 1) % 3]] ? (m + 1) % 3 : (m + 2) % 3;
      return y < N ? -1 : 3 * (y - D[q]) + q;
    }
    return { D, sid, len, closed, start, walk, across };
  }
  // One closed thread through every edge that touches the window: the strands,
  // with loose ends joined in order along the window's edge, and a kiss wherever
  // two different threads meet at a bond.
  function thread(s, N, lo, hi) {
    const D = [0, 1, N], inside = y => y >= lo && y < hi;
    const kiss = new Uint8Array(hi), mate = new Map(), edges = [], ends = [];
    for (let x = Math.max(0, lo - N); x < hi; x++) if (s[x]) for (let m = 0; m < 3; m++) {
      const out = [(m + 1) % 3, (m + 2) % 3].filter(q => !inside(x + D[q]));
      if (out.length === 2) continue;
      edges.push(3 * x + m);
      for (const q of out) ends.push([x + D[q], q, 3 * x + m]);
    }
    ends.sort((u, v) => u[0] - v[0] || u[1] - v[1]);
    for (let i = 0; i < ends.length; i += 2) {
      const [, qa, ea] = ends[i], [, qb, eb] = ends[i + 1];
      mate.set(3 * ea + qa, [eb, qb]);
      mate.set(3 * eb + qb, [ea, qa]);
    }
    // Follow edge e out through its corner slot a: the next edge, and the slot it leaves by.
    function next(e, a) {
      const x = (e / 3) | 0, y = x + D[a], d = (9 - e % 3 - 2 * a) % 3;
      if (!inside(y)) { const [f, q] = mate.get(3 * e + a); return [f, 3 - f % 3 - q]; }
      const b = s[y - D[(a + 1) % 3]] ? (a + 1) % 3 : (a + 2) % 3;
      const c = (b + (kiss[y] ? 3 - d : d)) % 3;   // a cross keeps the turn, a kiss reverses it
      return [3 * (y - D[b]) + 3 - b - c, c];
    }
    const id = new Int32Array(3 * hi).fill(-1);
    let strands = 0;
    for (const e0 of edges) if (id[e0] < 0) {
      let e = e0, a = (e0 % 3 + 1) % 3;
      do { id[e] = strands; [e, a] = next(e, a); } while (e !== e0);
      strands++;
    }
    const root = Array.from({ length: strands }, (_, i) => i);
    const find = i => root[i] === i ? i : (root[i] = find(root[i]));
    let kisses = 0;
    for (let y = lo; y < hi; y++) {
      const q = [0, 1, 2].find(q => s[y - D[q]]);
      if (q === undefined) continue;
      const z = y - D[q], u = find(id[3 * z + (q + 1) % 3]), v = find(id[3 * z + (q + 2) % 3]);
      if (u !== v) { root[u] = v; kiss[y] = 1; kisses++; }
    }
    const order = [];
    let e = edges[0], a = (e % 3 + 1) % 3;
    if (edges.length) do { order.push(e); [e, a] = next(e, a); } while (e !== edges[0]);
    return { order: Int32Array.from(order), edges: edges.length, kiss, strands, kisses, room: id };
  }
  return { film, molecules, thread };
}
