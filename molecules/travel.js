function startTravel() {
  const { stressLayout, relax, spectral } = moleculeLayouts();
  const cv = document.getElementById('c'), g = cv.getContext('2d'), $ = id => document.getElementById(id);
  let W = 0, H = 0, dpr = 1;
  function resize() { dpr = window.devicePixelRatio || 1; W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; }
  addEventListener('resize', resize);
  new ResizeObserver(resize).observe(cv);
  resize();

  // ---- settings, kept in the address ----
  const q = new URLSearchParams(location.search);
  const int = (v, a, b, d) => { v = Math.round(+v); return v ? Math.min(b, Math.max(a, v)) : d; };
  const maxF = N => Math.max(1, Math.floor(4194304 / (N * N)));
  const S = { N: int(q.get('N'), 3, 1024, 127) };
  S.F = int(q.get('F'), 1, maxF(S.N), 1);
  S.speed = Math.min(60, Math.max(1, +q.get('speed') || 8));
  S.fold = ['springs', 'spectral', 'stress', 'none'].includes(q.get('fold')) ? q.get('fold') : 'springs';
  const startStep = Math.max(0, Math.round(+q.get('step')) || 0);     // optional: where along the thread to begin
  const toSlider = v => Math.round(100 * Math.log(v) / Math.log(60)), fromSlider = x => Math.max(1, Math.round(Math.exp(x / 100 * Math.log(60))));
  function remember() {
    rememberView({ view: 'travel', N: S.N, F: S.F, speed: S.speed, fold: S.fold });
    $('speedOut').textContent = `${S.speed} steps/s`;
    $('F').max = maxF(S.N);
  }
  const fmt = n => n.toLocaleString('en-US');

  // ---- vectors ----
  const add = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const lerp = (a, b, k) => a ? add(a, add(b, a, -1), k) : b;
  const rot = (R, x) => [dot(R[0], x), dot(R[1], x), dot(R[2], x)];
  const apply = (f, x) => add(f.b, rot(f.R, x), f.s);
  function rotTo(a, b) {                           // the rotation taking unit a to unit b
    const v = cross(a, b), c = dot(a, b);
    if (c < -0.9999) return [[-1, 0, 0], [0, -1, 0], [0, 0, 1]];
    const k = 1 / (1 + c);
    return [[v[0] * v[0] * k + c, v[0] * v[1] * k - v[2], v[0] * v[2] * k + v[1]],
            [v[1] * v[0] * k + v[2], v[1] * v[1] * k + c, v[1] * v[2] * k - v[0]],
            [v[2] * v[0] * k - v[1], v[2] * v[1] * k + v[0], v[2] * v[2] * k + c]];
  }
  const scaleAbout = (f, k, P) => ({ s: f.s * k, R: f.R, b: add([k * f.b[0], k * f.b[1], k * f.b[2]], P, 1 - k) });
  const hue = r => (r * 137.508) % 360;

  // ---- the universe: film, thread, rooms, the tree of doors ----
  const WALL = 26;            // radius of tube wall drawn around you
  const FOLD_MAX = 3000;      // molecules up to this are folded here, a slice per frame; larger ones in the worker
  const BIG = 12000;          // molecules above this are drawn as a skeleton, with full detail near you
  const SKELETON = 40000, NEAR = 40, LOCAL = 90;
  let U = null, generation = 0;
  function build() {
    U = buildTour(S.N, S.F);
    U.cache = new Map();
    U.gen = ++generation;
  }

  // ---- the background folder ----
  let workers = [];                                 // one for ordinary molecules, one for giants
  const HEAVY = 20000;
  const jobs = new Map();                           // room -> when its fold was asked for
  function startWorker() {
    for (const w of workers) w.terminate();
    jobs.clear();
    const url = workerURL(travelJob);
    workers = [new Worker(url), new Worker(url)];
    URL.revokeObjectURL(url);
    for (const w of workers) w.onmessage = done, w.onerror = failed;
  }
  function failed(e) { e.preventDefault(); for (const id of jobs.keys()) { const info = U?.cache.get(id); if (info) info.pending = false; } jobs.clear(); }
  function done({ data: { id, gen, x } }) {
      if (!U || gen !== U.gen) return;
      jobs.delete(id);
      const info = U.cache.get(id);
      if (!info) return;
      info.p = x; info.wall = false; info.pending = false; info.born = performance.now();
      measure(info);
      if (info.k > BIG) grid(info);
  }

  // ---- a room: folded on its own, or a wall on the tube ----
  function bondsOf(info) {                          // along its circuit, and across inside it
    const { k, I, r } = info, A = [], B = [];
    for (let j = 0; j < k; j++) {
      if (k > 2 || j === 0) { A.push(j); B.push((j + 1) % k); }
      const o = U.across(I[j]);
      if (o >= 0 && U.room[o] === r && U.rank[o] > j) { A.push(j); B.push(U.rank[o]); }
    }
    return [Int32Array.from(A), Int32Array.from(B)];
  }
  function grid(info, cellSize = 8) {               // a hash grid, to find the sites near a point
    const { p, k } = info, T = 1 << Math.max(8, Math.min(18, Math.ceil(Math.log2(k)))), head = new Int32Array(T).fill(-1), next = new Int32Array(k);
    const cell = (x, y, z) => ((Math.floor(x / cellSize) * 73856093) ^ (Math.floor(y / cellSize) * 19349663) ^ (Math.floor(z / cellSize) * 83492791)) & (T - 1);
    for (let j = 0; j < k; j++) { const c = cell(p[3 * j], p[3 * j + 1], p[3 * j + 2]); next[j] = head[c]; head[c] = j; }
    info.near = (x, y, z, rad) => {
      const out = [], seen = new Set();
      for (let a = -rad; a <= rad + cellSize; a += cellSize) for (let b = -rad; b <= rad + cellSize; b += cellSize) for (let c = -rad; c <= rad + cellSize; c += cellSize) {
        const h = cell(x + a, y + b, z + c);
        if (seen.has(h)) continue;
        seen.add(h);
        for (let j = head[h]; j >= 0; j = next[j]) {
          const dx = p[3 * j] - x, dy = p[3 * j + 1] - y, dz = p[3 * j + 2] - z;
          if (dx * dx + dy * dy + dz * dz < rad * rad) out.push(j);
        }
      }
      return out;
    };
  }
  function roomOf(r) {
    if (U.cache.has(r)) return U.cache.get(r);
    const k = U.start[r + 1] - U.start[r], I = U.list.subarray(U.start[r], U.start[r + 1]);
    const fold = S.fold !== 'none' && U.isMol[r], away = fold && (S.fold === 'stress' ? k > 200 : k > FOLD_MAX);
    const info = { r, k, I, wall: !fold || away, pending: away, p: new Float32Array(3 * k), done: true, c: [0, 0, 0], rad: WALL, sig: [WALL, WALL, WALL], thin: [0, 0, 1],
      X: new Float32Array(k), Y: new Float32Array(k), Z: new Float32Array(k), stamp: new Int32Array(k) };
    U.cache.set(r, info);
    if (info.wall) {
      for (let j = 0; j < k; j++) U.onTube(I[j], info.p, 3 * j);
      grid(info);
      if (info.pending) {                            // fold it in the background
        [info.A, info.B] = bondsOf(info);
        jobs.set(r, performance.now());
        const mode = S.fold === 'springs' ? 'fold' : S.fold;
        workers[k > HEAVY ? 1 : 0].postMessage({ id: r, gen: U.gen, size: k, u: info.A.slice(), v: info.B.slice(), mode });
      }
      return info;
    }
    [info.A, info.B] = bondsOf(info);
    const R = k / (2 * Math.PI);
    for (let j = 0; j < k; j++) { const a = 2 * Math.PI * j / k; info.p.set([R * Math.cos(a), R * Math.sin(a), Math.sin(5 * a) + 0.3 * Math.sin(37 * j)], 3 * j); }
    info.v = new Float32Array(3 * k); info.done = k < 3; info.steps = 0;
    if (S.fold === 'stress') { info.p = stressLayout(k, info.A, info.B); info.done = true; }
    else if (S.fold === 'spectral' && k >= 8) info.gen = spectral(k, info.A, info.B);
    measure(info);
    return info;
  }
  function measure(info) {                          // centre, and spreads along the principal axes
    const { p, k } = info, c = [0, 0, 0];
    for (let j = 0; j < k; j++) for (let d = 0; d < 3; d++) c[d] += p[3 * j + d] / k;
    const C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (let j = 0; j < k; j++) {
      const d = [p[3 * j] - c[0], p[3 * j + 1] - c[1], p[3 * j + 2] - c[2]];
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) C[a][b] += d[a] * d[b] / k;
    }
    const V = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    for (let sweep = 0; sweep < 12; sweep++) for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) {
      if (Math.abs(C[a][b]) < 1e-12) continue;
      const th = 0.5 * Math.atan2(2 * C[a][b], C[b][b] - C[a][a]), co = Math.cos(th), si = Math.sin(th);
      for (let x = 0; x < 3; x++) { const u = C[x][a], w = C[x][b]; C[x][a] = co * u - si * w; C[x][b] = si * u + co * w; }
      for (let x = 0; x < 3; x++) { const u = C[a][x], w = C[b][x]; C[a][x] = co * u - si * w; C[b][x] = si * u + co * w; }
      for (let x = 0; x < 3; x++) { const u = V[x][a], w = V[x][b]; V[x][a] = co * u - si * w; V[x][b] = si * u + co * w; }
    }
    const ord = [0, 1, 2].sort((a, b) => C[b][b] - C[a][a]);
    info.c = c;
    info.sig = ord.map(a => Math.sqrt(Math.max(0, C[a][a])));          // spreads, longest first
    info.thin = [V[0][ord[2]], V[1][ord[2]], V[2][ord[2]]];           // the axis it is thinnest along
    info.rad = Math.max(1.5, 2 * Math.hypot(...info.sig));
  }
  function foldSome(info, until) {
    if (info.done) return;
    while (!info.done && performance.now() < until) {
      if (info.gen) {
        const { value, done } = info.gen.next();
        if (done) info.done = true;
        else if (value) {                           // spectral: scale so the mean bond is 1
          let L = 0;
          for (let x = 0; x < info.A.length; x++) {
            const a = 3 * info.A[x], b = 3 * info.B[x];
            L += Math.hypot(value.p[b] - value.p[a], value.p[b + 1] - value.p[a + 1], value.p[b + 2] - value.p[a + 2]);
          }
          const k = L ? info.A.length / L : 1;
          info.p = value.p.map(v => v * k);
        }
      } else {
        info.steps++;
        if (relax(info.p, info.v, info.A, info.B) < 1e-4 || info.steps >= 4000) info.done = true;
      }
    }
    measure(info);
  }
  const pos = (info, j) => [info.p[3 * j], info.p[3 * j + 1], info.p[3 * j + 2]];
  const inward = (info, j) => unit([-info.p[3 * j], 0, -info.p[3 * j + 2]]);    // a wall site, toward the tube's axis
  // A room's direction from its door site to its body, and the direction it sends buds out at a site.
  const bodyDir = (info, j) => info.wall ? add([0, 0, 0], inward(info, j), -1) : unit(add(info.c, pos(info, j), -1));
  const budOut = (info, f, j) => info.wall ? unit(rot(f.R, inward(info, j))) : unit(add(apply(f, pos(info, j)), apply(f, info.c), -1));
  const budScale = info => Math.min(0.45, 3 / (info.wall ? WALL : Math.min(info.rad, 4 * LOCAL)));

  // ---- the ride ----
  const ride = { u: 0, cur: -1, tf: new Map(), trans: null, C: null, T: null, dir: null, up: null, paused: false, last: 0, fid: 0 };
  function budOn(r, rSite, host, hostSite) {        // r as a bud on host, door sites one unit apart
    const hf = ride.tf.get(host), h = roomOf(host), D = apply(hf, pos(h, U.rank[hostSite])), o = budOut(h, hf, U.rank[hostSite]);
    const info = roomOf(r), j = U.rank[rSite], R = rotTo(unit(bodyDir(info, j)), o), s = budScale(info) * hf.s;
    return { s, R, b: add(add(D, o, hf.s), rot(R, pos(info, j)), -s) };
  }
  function placement(r) {
    if (ride.tf.has(r)) return ride.tf.get(r);
    if (U.parent[r] >= 0 && ride.tf.has(U.parent[r])) return budOn(r, U.siteIn[r], U.parent[r], U.siteOut[r]);
    for (const c of U.kids[r]) if (ride.tf.has(c)) return budOn(r, U.siteOut[c], c, U.siteIn[c]);
    return null;
  }
  function settle() {                               // finish a transition at once
    const t = ride.trans;
    if (!t) return;
    ride.tf.set(t.from, scaleAbout(t.f0, t.fs, t.fp));
    ride.tf.set(t.to, scaleAbout(t.t1, t.ts, t.tp));
    ride.trans = null;
  }
  function enter(r, now) {
    const from = ride.cur, down = U.parent[r] === from, up = from >= 0 && U.parent[from] === r;
    if (from < 0 || (!down && !up)) {               // a fresh start
      ride.tf.clear();
      ride.tf.set(r, { s: 1, R: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], b: [0, 0, 0] });
      ride.cur = r; ride.trans = null; ride.C = ride.T = ride.dir = null;
      return;
    }
    settle();
    const child = down ? r : from, fromSite = down ? U.siteOut[child] : U.siteIn[child], toSite = down ? U.siteIn[child] : U.siteOut[child];
    const ft = ride.tf.get(from), tt = placement(r), fi = roomOf(from), ti = roomOf(r);
    ride.tf.set(r, tt);
    ride.trans = { from, to: r, t0: now, f0: ft, t1: tt, fs: budScale(fi) / ft.s, ts: 1 / tt.s,
      fp: apply(ft, pos(fi, U.rank[fromSite])), tp: apply(tt, pos(ti, U.rank[toSite])) };
    ride.cur = r;
  }

  // What to draw of a room around a focus site: pairs of sites along the chain, and across.
  function pieces(info, focus) {
    const { k, r } = info, chain = [], across = [], skeleton = [], f = pos(info, focus);
    const acrossFrom = q => { const o = U.across(info.I[q]); if (o >= 0 && U.room[o] === r && U.rank[o] > q) across.push(q, U.rank[o]); };
    if (info.wall) {
      for (const q of info.near(f[0], f[1], f[2], WALL)) {
        const w = (q + 1) % k, d = add(pos(info, w), pos(info, q), -1);
        if (dot(d, d) < 6.25) chain.push(q, w);
        acrossFrom(q);
      }
    } else if (k > BIG) {                             // a skeleton of the whole, the detail near you
      const step = Math.ceil(k / SKELETON);
      for (let q = 0; q < k; q += step) skeleton.push(q, Math.min(q + step, k) % k);
      for (const q of info.near(f[0], f[1], f[2], NEAR)) { chain.push(q, (q + 1) % k); acrossFrom(q); }
    } else {
      for (let q = 0; q < k; q++) if (k > 2 || q === 0) chain.push(q, (q + 1) % k);
      for (let x = 0; x < info.A.length; x++) if (info.B[x] !== (info.A[x] + 1) % k) across.push(info.A[x], info.B[x]);
    }
    return { chain, across, skeleton };
  }

  function frame(now) {
    requestAnimationFrame(frame);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const bg = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.hypot(W, H) / 1.6);
    bg.addColorStop(0, '#0a1420'); bg.addColorStop(1, '#020407');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    if (!U) {                                       // building: a soft pulse in the middle
      const a = 0.35 + 0.25 * Math.sin(now / 500);
      g.fillStyle = `rgba(255,197,135,${a})`; g.shadowColor = '#ffc587'; g.shadowBlur = 24;
      g.beginPath(); g.arc(W / 2, H / 2, 5, 0, 7); g.fill(); g.shadowBlur = 0;
      return;
    }
    const dt = ride.last ? Math.min(0.1, (now - ride.last) / 1000) : 0;
    ride.last = now;
    if (!ride.paused) ride.u = (ride.u + dt * S.speed) % U.n;
    const n = U.n, i = Math.floor(ride.u) % n, r = U.room[i];
    if (r !== ride.cur) enter(r, now);
    const t = ride.trans;
    if (t) {
      const e = Math.min(1, (now - t.t0) / 1100), ease = e * e * (3 - 2 * e);
      ride.tf.set(t.from, scaleAbout(t.f0, Math.pow(t.fs, ease), t.fp));
      ride.tf.set(t.to, scaleAbout(t.t1, Math.pow(t.ts, ease), t.tp));
      if (e >= 1) ride.trans = null;
    }
    const cur = ride.cur, info = roomOf(cur), ft = ride.tf.get(cur), j = U.rank[i];
    // Rooms in view: this one, the one it opened from, and the ones it opens to nearby.
    const show = new Map([[cur, i]]);               // room -> its focus site
    if (U.parent[cur] >= 0) show.set(U.parent[cur], U.siteOut[cur]);
    for (const c of U.kids[cur]) {
      if (info.wall || info.k > BIG) {
        const d = add(pos(info, U.rank[U.siteOut[c]]), pos(info, j), -1);
        if (dot(d, d) > 4 * WALL * WALL) continue;
      }
      show.set(c, U.siteIn[c]);
    }
    if (t && !show.has(t.from)) show.set(t.from, U.parent[t.from] === cur ? U.siteIn[t.from] : U.siteOut[cur]);
    const until = performance.now() + 9;            // fold what is in view, nearest first
    for (const s of show.keys()) foldSome(roomOf(s), until);

    // The traveller, and the camera.
    const nxt = (i + 1) % n, here = apply(ft, pos(info, j));
    const head = U.room[nxt] === cur ? add(here, add(apply(ft, pos(info, U.rank[nxt])), here, -1), ride.u - Math.floor(ride.u)) : here;
    let mid, size;
    if (info.wall) {
      let f = [0, 0, 0];
      for (let k = -6; k < 6; k++) {
        const a = (i + k + n) % n, b = (a + 1) % n;
        if (U.room[a] === cur && U.room[b] === cur) f = add(f, add(pos(info, U.rank[b]), pos(info, U.rank[a]), -1));
      }
      const nw = unit(rot(ft.R, inward(info, j)));
      f = unit(add(rot(ft.R, f), nw, -dot(rot(ft.R, f), nw)));
      size = WALL * ft.s; mid = head;
      ride.C = lerp(ride.C, add(add(head, nw, 0.75 * size), f, -0.55 * size), 0.05);
      ride.T = lerp(ride.T, add(head, f, 0.25 * size), 0.08);
    } else {
      // Look along the room's thinnest axis, the view that shows most of it, from the
      // traveller's side. A large molecule is framed around the traveller, not whole.
      const whole = info.sig[0] <= LOCAL, centre = apply(ft, info.c), span = Math.min(info.sig[0], LOCAL) * ft.s;
      mid = whole ? centre : head; size = whole ? info.rad * ft.s : 2.5 * span;
      let thin = unit(rot(ft.R, info.thin));
      if (dot(thin, ride.dir || add(head, centre, -1)) < 0) thin = add([0, 0, 0], thin, -1);
      const want = unit(add(thin, unit(add(head, centre, -1)), 0.35));
      ride.dir = ride.dir ? unit(lerp(ride.dir, want, 0.03)) : want;
      ride.C = lerp(ride.C, add(mid, ride.dir, 4.4 * span + 4), 0.05);
      ride.T = lerp(ride.T, add(mid, add(head, mid, -1), 0.4), 0.08);
    }
    const z = unit(add(ride.T, ride.C, -1)), up0 = ride.up || [0, 1, 0], upv = unit(add(up0, z, -dot(up0, z)));
    ride.up = upv;
    const right = cross(z, upv), focal = 0.9 * Math.min(W, H);
    const dist = Math.hypot(...add(mid, ride.C, -1)), near = Math.max(0.3, dist - size), far = dist + 1.6 * Math.max(size, info.wall ? 0 : info.rad * ft.s) + 10;
    const depthOf = zc => Math.max(0, Math.min(7, Math.floor(8 * (zc - near) / (far - near))));

    // ---- draw ----
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.globalCompositeOperation = 'lighter';
    const fid = ++ride.fid, drawn = new Map();
    for (const [s, focus] of show) {
      const ri = roomOf(s), pf = s === cur ? ft : placement(s);
      if (!pf) continue;
      const { X, Y, Z, stamp } = ri;
      const see = q => {                            // project a site once per frame; false if out of view
        if (stamp[q] !== fid) {
          stamp[q] = fid;
          const d = add(apply(pf, pos(ri, q)), ride.C, -1), zc = dot(d, z);
          Z[q] = zc < 0.3 || zc > far ? -1 : zc;
          if (Z[q] > 0) { X[q] = W / 2 + dot(d, right) / zc * focal; Y[q] = H / 2 - dot(d, upv) / zc * focal; }
        }
        return Z[q] > 0;
      };
      drawn.set(s, { ri, see });
      const { chain, across, skeleton } = pieces(ri, U.rank[focus]);
      const lit = s === cur, hs = hue(s);
      let glow = 1;
      if (ri.pending) glow = 0.45 + 0.35 * (0.5 + 0.5 * Math.sin(now / 650));       // folding in the background: breathe
      if (ri.born) glow *= Math.min(1, (now - ri.born) / 1500);                      // newly folded: fade in
      g.strokeStyle = `rgba(255,255,255,${(lit ? 0.10 : 0.04) * glow})`;              // across bonds: where the fold touches itself
      g.lineWidth = 1;
      g.beginPath();
      for (let x = 0; x < across.length; x += 2) {
        const a = across[x], b = across[x + 1];
        if (see(a) && see(b)) { g.moveTo(X[a], Y[a]); g.lineTo(X[b], Y[b]); }
      }
      g.stroke();
      if (skeleton.length) {                        // the far body of a large molecule: fine, faint lines
        g.strokeStyle = `hsla(${hs},70%,62%,${(lit ? 0.32 : 0.16) * glow})`;
        g.lineWidth = 0.8;
        g.beginPath();
        for (let x = 0; x < skeleton.length; x += 2) {
          const a = skeleton[x], b = skeleton[x + 1];
          if (see(a) && see(b)) { g.moveTo(X[a], Y[a]); g.lineTo(X[b], Y[b]); }
        }
        g.stroke();
      }
      const buckets = Array.from({ length: 8 }, () => []);
      for (let x = 0; x < chain.length; x += 2) {
        const a = chain[x], b = chain[x + 1];
        if (see(a) && see(b)) buckets[depthOf(Z[a])].push(a, b);
      }
      for (let level = 7; level >= 0; level--) {    // the chain, far to near
        const seg = buckets[level];
        if (!seg.length) continue;
        const a = 1 - level / 8;
        g.strokeStyle = `hsla(${hs},${lit ? 85 : 50}%,${lit ? 66 : 52}%,${(lit ? 0.9 : 0.45) * a * glow})`;
        g.lineWidth = (lit ? 3.2 : 1.8) * (0.35 + 0.65 * a);
        g.beginPath();
        for (let x = 0; x < seg.length; x += 2) { g.moveTo(X[seg[x]], Y[seg[x]]); g.lineTo(X[seg[x + 1]], Y[seg[x + 1]]); }
        g.stroke();
      }
    }
    g.globalCompositeOperation = 'source-over';
    // doors
    const nc = U.nextChange[i], nextRoom = nc >= 0 ? U.room[nc] : -1;
    for (const s of show.keys()) {
      const child = U.parent[s] === cur ? s : s === U.parent[cur] ? cur : -1;
      if (child < 0) continue;
      const a = drawn.get(child), b = drawn.get(U.parent[child]);
      if (!a || !b) continue;
      const qa = U.rank[U.siteIn[child]], qb = U.rank[U.siteOut[child]];
      if (!a.see(qa) || !b.see(qb)) continue;
      const x = (a.ri.X[qa] + b.ri.X[qb]) / 2, y = (a.ri.Y[qa] + b.ri.Y[qb]) / 2, rr = Math.max(3, 0.55 * focal / ((a.ri.Z[qa] + b.ri.Z[qb]) / 2));
      const lit = s === nextRoom;
      g.shadowColor = '#ffc587'; g.shadowBlur = lit ? 16 : 6;
      g.strokeStyle = lit ? '#ffe1a8' : 'rgba(255,197,135,0.7)';
      g.lineWidth = lit ? 2.6 : 1.4;
      g.beginPath(); g.arc(x, y, rr, 0, 7); g.stroke();
    }
    // the way just travelled, and the traveller
    g.shadowColor = '#ffffff'; g.shadowBlur = 10;
    g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 3;
    g.beginPath();
    const where = k => { const v = drawn.get(U.room[k]), q = U.rank[k]; return v && v.see(q) ? [v.ri.X[q], v.ri.Y[q]] : null; };
    for (let k = Math.max(1, i - 14); k <= i; k++) { const a = where(k - 1), b = where(k); if (a && b) { g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); } }
    const hd = add(head, ride.C, -1), hz = dot(hd, z), hp = hz > 0.3 ? [W / 2 + dot(hd, right) / hz * focal, H / 2 - dot(hd, upv) / hz * focal] : null, last = where(i);
    if (hp && last) { g.moveTo(last[0], last[1]); g.lineTo(hp[0], hp[1]); }
    g.stroke();
    if (hp) { g.fillStyle = '#ffffff'; g.shadowBlur = 18; g.beginPath(); g.arc(hp[0], hp[1], 4.5, 0, 7); g.fill(); }
    g.shadowBlur = 0;

    // words, unless immersed
    if (document.body.classList.contains('immersive')) return;
    const kind = !U.isMol[cur] ? 'a corridor of joined open strands'
      : info.pending ? 'a molecule, folding in the background' : info.wall ? 'a molecule, on the tube' : info.done ? 'a molecule' : 'a molecule, folding';
    $('hud').innerHTML = `<b>room ${cur}</b> · ${kind} · <b>${fmt(info.k)}</b> edges · <b>${U.depth[cur]}</b> doors deep · ${U.kids[cur].length} onward` +
      `<br>N = ${U.N} · ${U.F} frame${U.F > 1 ? 's' : ''} · ${fmt(U.rooms)} rooms, ${fmt(U.molecules)} molecules, the largest ${fmt(U.largest)} edges · step ${fmt(i)} of ${fmt(n)}`;
    $('bar').style.width = `${100 * ride.u / n}%`;
    const waiting = [...jobs.keys()].filter(id => show.has(id));
    $('busy').classList.toggle('on', waiting.length > 0);
    if (waiting.length) {
      const id = waiting[0], s = Math.round((performance.now() - jobs.get(id)) / 1000);
      $('busy').lastChild.textContent = `folding ${fmt(U.cache.get(id).k)} sites${s > 1 ? ` · ${s} s` : ''}`;
    }
  }

  // ---- controls ----
  let first = true;
  let rebuildTimer;
  function rebuild() {
    U = null;
    startWorker();
    $('hud').innerHTML = `<b>building N = ${S.N}, ${S.F} frame${S.F > 1 ? 's' : ''}…</b>`;
    clearTimeout(rebuildTimer);
    rebuildTimer = setTimeout(() => { build(); ride.u = first ? Math.min(startStep, U.n - 1) : 0; first = false; ride.cur = -1; ride.tf.clear(); }, 60);
  }
  function refold() { if (!U) return; startWorker(); U.cache.clear(); U.gen = ++generation; ride.cur = -1; }
  function immersive(on) {
    document.body.classList.toggle('immersive', on);
    if (on) document.documentElement.requestFullscreen?.().catch(() => {});
    else if (document.fullscreenElement) document.exitFullscreen();
  }
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) document.body.classList.remove('immersive'); });
  $('N').value = S.N; $('F').value = S.F; $('speed').value = toSlider(S.speed); $('fold').value = S.fold;
  remember();
  $('N').onchange = () => {
    S.N = int($('N').value, 3, 1024, 127); S.F = Math.min(S.F, maxF(S.N));
    $('N').value = S.N; $('F').value = S.F; remember(); rebuild();
  };
  $('F').onchange = () => { S.F = int($('F').value, 1, maxF(S.N), 1); $('F').value = S.F; remember(); rebuild(); };
  $('speed').oninput = () => { S.speed = fromSlider(+$('speed').value); remember(); };
  $('fold').onchange = () => { S.fold = $('fold').value; remember(); refold(); };
  $('pause').onclick = () => {
    ride.paused = !ride.paused;
    $('pause').textContent = ride.paused ? 'Play' : 'Pause';
    $('pause').setAttribute('aria-label', $('pause').textContent);
    $('pause').setAttribute('aria-pressed', ride.paused);
  };
  $('immerse').onclick = () => immersive(true);
  cv.onclick = () => {
    if (document.body.classList.contains('immersive')) immersive(false);
  };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    if (e.key === ' ') { e.preventDefault(); $('pause').onclick(); }
    else if (e.key === 'i' || e.key === 'I') immersive(!document.body.classList.contains('immersive'));
    else if (e.key === 'Escape') immersive(false);
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      S.speed = Math.min(60, Math.max(1, Math.round(S.speed * (e.key === 'ArrowRight' ? 1.25 : 0.8)) + (e.key === 'ArrowRight' ? 1 : 0)));
      $('speed').value = toSlider(S.speed); remember();
    }
  });
  rebuild();
  requestAnimationFrame(frame);
}
