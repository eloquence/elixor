// Inputs are zero-based circuit indices in the 16-frame 249-bit survey.
// Gate and phase reference are bit offsets in the same window.
const examples = [
  [0n, 39, 473, [164, 561], 326138, 326138],
  [64n * 62001n, 38, 139, [188], 827275, 822534],
  [10n ** 70n, 290, 362, [629], 376350, 374100],
  [64n * 62001n, 579, 68, [550], 713194, 710233],
];
function encounter(example, survey, holdOthers = true) {
  const [t, i, j, targets, gate, phase] = example;
  const s = survey(t, 0),
    h = survey(t, 1);
  const moves = [1, 248, -249],
    offsets = [0, 1, 249];
  const edge = (node, k) => (node >> 1) - offsets[k] - (node & 1 ? moves[k] : 0);
  const path = (data, id) =>
    data
      .lift(data.loops[id])
      .slice(0, -1)
      .map(({ node, k }) => ({ node, k, bit: edge(node, k) }));
  const A = path(s, i),
    B = path(s, j),
    C = targets.map((id) => path(h, id));
  const center = (p) => p.bit + [249, 0, 1][p.k];
  const centers = new Set(A.map(center));
  const contacts = B.map(center).filter((x) => centers.has(x));
  if (!contacts.includes(gate)) throw Error('Missing contact');
  const lo = Math.min(...A.concat(B, ...C).map((p) => p.bit), phase) - 10000;
  const m = Array.from({ length: 249 }, (_, j) => 1n << BigInt(j));
  function H(x) {
    if (x < lo) throw Error('Mask outside patch');
    while (m.length <= x - lo) m.push(m.at(-1) ^ m.at(-249));
    return m[x - lo];
  }
  const S = (x) => H(x) ^ H(x + 250);
  // Solve for differences from the observed H. All controls have delta
  // zero. The alternative exchanges the other two ports at one contact.
  function reduce(b, v, value = 0) {
    while (v) {
      const row = b.get(v & -v);
      if (!row) break;
      v ^= row[0];
      value ^= row[1];
    }
    return [v, value];
  }
  function add(b, mask, value = 0) {
    const [v, d] = reduce(b, mask, value);
    if (v) b.set(v & -v, [v, d]);
    else if (d) throw Error('Impossible intervention');
  }
  const basis = new Map();
  for (const p of A) add(basis, S(p.bit));
  const rankA = basis.size;
  add(basis, H(phase));
  add(basis, H(phase - 1));
  const fixedA = new Map(basis);
  const fixedB = new Map();
  for (const p of B) add(fixedB, S(p.bit));
  add(fixedB, H(phase));
  add(fixedB, H(phase - 1));
  const pair = new Map(fixedA);
  for (const p of B) add(pair, S(p.bit));
  const deficit = (p, b) => {
    const more = new Map(b);
    for (const e of p) add(more, H(e.bit));
    return more.size - b.size;
  };
  if (holdOthers)
    for (const x of centers) if (x !== gate) for (const d of offsets) add(basis, S(x - d));
  const before = basis.size;
  const locked = A.find((p) => center(p) === gate).bit;
  for (const d of offsets) add(basis, S(gate - d), gate - d === locked ? 0 : 1);
  if (basis.size !== before + 1) throw Error('Contact is fixed');
  function value(x, interior) {
    const [v, d] = reduce(basis, interior ? H(x) : S(x));
    if (v) return null;
    return (interior ? h.bits : s.bits)[249 + x] ^ d;
  }
  const stats = C.map((p) => ({
    length: p.length,
    missing: p.filter((e) => value(e.bit, true) === 0).length,
    unknown: p.filter((e) => value(e.bit, true) === null).length,
    fromA: deficit(p, fixedA),
    fromB: deficit(p, fixedB),
    fromPair: deficit(p, pair),
  }));
  // Trace only obligatory edges. An endpoint means two exits are still
  // possible. Do not select one by arbitrarily filling out a seed.
  function branches(original, interior) {
    const seen = new Set(),
      paths = [];
    const memo = new Map();
    function occupied(bit) {
      if (!memo.has(bit)) memo.set(bit, value(bit, interior));
      return memo.get(bit);
    }
    const key = (node, k) => 3 * ((node >> 1) - (node & 1 ? moves[k] : 0)) + k;
    function trace(node, k) {
      const arr = [];
      while (!seen.has(key(node, k))) {
        seen.add(key(node, k));
        arr.push({ node, k, bit: edge(node, k) });
        node = (node ^ 1) + 2 * (node & 1 ? -1 : 1) * moves[k];
        const prev = k;
        k = moves.findIndex((_, port) => port !== prev && occupied(edge(node, port)) === 1);
        if (k < 0) return [arr, false];
      }
      return [arr, true];
    }
    for (const { node, k, bit } of original) {
      if (seen.has(key(node, k)) || occupied(bit) !== 1) continue;
      const [forward, closed] = trace(node, k);
      if (!closed) {
        const back = moves.findIndex((_, p) => p !== k && occupied(edge(node, p)) === 1);
        if (back >= 0) forward.push(...trace(node, back)[0]);
      }
      paths.push({ edges: forward, closed });
    }
    return paths;
  }
  const altB = branches(B, false),
    altC = branches(C.flat(), true);
  // One explicit alternative interior at lo. Free differences are zero.
  let delta = 0n;
  for (let k = 1n << 248n; k; k >>= 1n) {
    if (!basis.has(k)) continue;
    const [mask, d] = basis.get(k);
    let parity = d;
    for (let v = mask & delta; v; v &= v - 1n) parity ^= 1;
    if (parity) delta |= k;
  }
  const witness = Array.from(
    { length: 249 },
    (_, n) => Number((delta >> BigInt(n)) & 1n) ^ h.bits[249 + lo + n],
  );
  const observed = (x) => s.bits[249 + x];
  return {
    t,
    i,
    j,
    targets,
    gate,
    phase,
    A,
    B,
    C,
    altB,
    altC,
    contacts,
    stats,
    rankA,
    rank: basis.size,
    pairRank: pair.size,
    centers,
    locked,
    value,
    center,
    observed,
    witness,
    lo,
  };
}
if (typeof module !== 'undefined') module.exports = { examples, encounter };
