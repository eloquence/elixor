// Self-contained so the player can start a worker even from a file: URL.
function moviePeriod(rings, report = () => {}) {
  function gcd(a, b) {
    while (b) [a, b] = [b, a % b];
    return a;
  }
  function lcm(a, b) {
    return a / gcd(a, b) * b;
  }

  // Polynomials over the bits, with the coefficient of x^i in bit i.
  const degree = a => a.toString(2).length - 1;
  function divide(a, b) {
    let q = 0n;
    const d = degree(b);
    const high = 1n << BigInt(d);
    while (a >= high) {
      const shift = BigInt(degree(a) - d);
      q |= 1n << shift;
      a ^= b << shift;
    }
    return [q, a];
  }
  function common(a, b) {
    while (b) [a, b] = [b, divide(a, b)[1]];
    return a;
  }
  function multiply(a, b, f, high) {
    let c = 0n;
    while (b) {
      if (b & 1n) c ^= a;
      b >>= 1n;
      a <<= 1n;
      if (a & high) a ^= f;
    }
    return c;
  }

  // x^n + x + 1 is square-free. gcd with x^(2^d) + x picks out
  // factors of degree dividing d. Smaller degrees have already been removed.
  function degrees(f) {
    const result = [];
    let x = 2n;
    for (let d = 1; f !== 1n; d++) {
      x = multiply(x, x, f, 1n << BigInt(degree(f)));
      const part = common(f, x ^ 2n);
      if (part === 1n) continue;
      result.push(d);
      f = divide(f, part)[0];
      x = divide(x, f)[1];
    }
    return result;
  }

  // Split 2^d - 1 by the divisors of d first. After removing smaller
  // orders, every remaining prime divisor has form 1 + k*i (order i).
  function* divisors(d) {
    let rest = (1n << BigInt(d)) - 1n;
    for (let i = 2; i <= d; i++) {
      if (d % i) continue;
      let part = gcd(rest, (1n << BigInt(i)) - 1n);
      const step = BigInt(i % 2 ? 2 * i : i);
      for (let r = step + 1n; r * r <= part; r += step) {
        if (part % r) continue;
        yield r;
        while (part % r === 0n) part /= r;
        while (rest % r === 0n) rest /= r;
      }
      if (part > 1n) {
        yield part;
        while (rest % part === 0n) rest /= part;
      }
    }
  }

  // All rings of one width share the same update. In the coordinates
  // used by circuits/model.js seed(), a row is the prefix XOR of p.
  // One write multiplies p by x^-1. Type 2 undoes a type 1 sweep.
  // Only factors absent from EVERY row can be dropped from the grid.
  const groups = new Map();
  for (const {data, compareRight} of rings) {
    const n = data.length;
    if (n === 1) continue; // XOR with itself settles at zero.
    const f = (1n << BigInt(n)) | 3n;
    let bits = 0n;
    for (let i = 0; i < n; i++) {
      const bit = data[compareRight ? i : n - 1 - i];
      bits = (bits << 1n) | BigInt(bit ?? 1);
    }
    const p = bits ^ ((bits << 1n) & ((1n << BigInt(n)) - 1n));
    groups.set(n, common(groups.get(n) ?? f, p));
  }

  const cycles = [];
  for (const [n, absent] of groups) {
    const f = divide((1n << BigInt(n)) | 3n, absent)[0];
    if (f === 1n) continue;
    report('Checking the ' + n + '-bit rings…');
    const ds = degrees(f);
    // Each degree-d component returns after 2^d - 1 writes. Convert
    // the common return interval to frames before testing minimality.
    let writes = 1n;
    for (const d of ds) writes = lcm(writes, (1n << BigInt(d)) - 1n);
    cycles.push({f, ds, writes, stride: BigInt(n) ** 2n});
  }
  function interval() {
    return cycles.reduce((frames, {writes, stride}) =>
      lcm(frames, writes / gcd(writes, stride)), 1n);
  }
  for (const cycle of cycles) {
    const {f, ds} = cycle;
    const high = 1n << BigInt(degree(f));
    function returns(t) {
      let a = 1n, b = 2n;
      while (t) {
        if (t & 1n) a = multiply(a, b, f, high);
        b = multiply(b, b, f, high);
        t >>= 1n;
      }
      return a === 1n;
    }
    report('Guaranteed repeat after ' + interval() + ' frames. Checking for a shorter loop…');
    for (const d of ds) {
      for (const r of divisors(d)) {
        while (cycle.writes % r === 0n && returns(cycle.writes / r)) cycle.writes /= r;
      }
    }
  }
  return interval();
}

if (typeof module !== 'undefined') module.exports = moviePeriod;
