function buildTour(N, frames) {
  const { film, molecules, thread } = moleculeModel();
  const lo = N, hi = frames * N * N, s = film(N, hi + N), M = molecules(s, N, lo, hi), T = thread(s, N, lo, hi);
  const E = T.order, n = E.length, rooms = T.strands;
  const room = new Int32Array(n), at = new Int32Array(3 * hi).fill(-1);
  for (let i = 0; i < n; i++) { room[i] = T.room[E[i]]; at[E[i]] = i; }
  const start = new Int32Array(rooms + 1), list = new Int32Array(n), rank = new Int32Array(n);
  for (let i = 0; i < n; i++) start[room[i] + 1]++;
  for (let r = 0; r < rooms; r++) start[r + 1] += start[r];
  const fill = start.slice(0, rooms);
  for (let i = 0; i < n; i++) { const r = room[i]; rank[i] = fill[r] - start[r]; list[fill[r]++] = i; }
  // The tour enters each room first from its parent: that door is the room's link.
  const parent = new Int32Array(rooms).fill(-1), siteIn = new Int32Array(rooms), siteOut = new Int32Array(rooms), depth = new Int32Array(rooms);
  const kids = Array.from({ length: rooms }, () => []), seen = new Uint8Array(rooms);
  seen[room[0]] = 1;
  for (let i = 1; i < n; i++) {
    const r = room[i];
    if (r === room[i - 1] || seen[r]) continue;
    seen[r] = 1; parent[r] = room[i - 1]; siteIn[r] = i; siteOut[r] = i - 1; depth[r] = depth[room[i - 1]] + 1; kids[room[i - 1]].push(r);
  }
  const nextChange = new Int32Array(n);            // the next step that passes a door
  for (let i = n - 1, c = -1; i >= 0; i--) { nextChange[i] = c; if (i > 0 && room[i] !== room[i - 1]) c = i; }
  const isMol = new Uint8Array(rooms);
  let mols = 0, largest = 0;
  for (let r = 0; r < rooms; r++) {
    const id = M.sid[E[list[start[r]]]], k = start[r + 1] - start[r];
    isMol[r] = id >= 0 && M.closed[id] && M.len[id] === k;
    if (isMol[r]) { mols++; largest = Math.max(largest, k); }
  }
  // The film's tube, scaled so neighbouring sites are about 1 apart.
  const h = Math.sqrt(3) / 2, P = Math.hypot(N - 0.5, h), co = (N - 0.5) / P, si = -h / P, m = [co, co / 2 + h * si, -si, h * co - si / 2], R = P / Math.PI;
  const OFF = [[0, 0], [1, 0], [0, 1]];
  function onTube(i, out, o) {
    const e = E[i], x = (e / 3) | 0, a = OFF[(e % 3 + 1) % 3], b = OFF[(e % 3 + 2) % 3];
    const c = x % N + (a[0] + b[0]) / 2, rr = Math.floor(x / N) + (a[1] + b[1]) / 2;
    const u = m[0] * c + m[1] * rr, v = m[2] * c + m[3] * rr, th = 2 * Math.PI * u / P;
    out[o] = R * Math.cos(th); out[o + 1] = 2 * v; out[o + 2] = R * Math.sin(th);
  }
  const across = i => { const f = M.across(E[i]); return f < 0 ? -1 : at[f]; };
  return { N, F: frames, n, rooms, room, list, start, rank, parent, siteIn, siteOut, depth, kids, nextChange, isMol, onTube, across,
    molecules: mols, largest };
}
