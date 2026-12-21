// Q-Elixor, pure CSS states. Rows are packed linear forms on the input
// X generators (plus sites) and Z generators (zero sites).
function film(n, seed = 'third') {
  if (!Number.isInteger(n) || n < 3 || n % 3) throw RangeError('Use three equal blocks');
  const m = n/3;
  const plus = Array.from({length:n}, (_,i) =>
    seed === 'one' ? i === n-1 : seed === 'block' ? i >= 2*m : i%3 === 2);
  const branch = Uint8Array.from(plus,Number);
  function family(active) {
    const width = Math.ceil(active.filter(Boolean).length/32);
    let col = 0;
    const rows = active.map(on => {
      const row = new Uint32Array(width);
      if (on) {
        row[col>>>5] = 1 << (col%32);
        col++;
      }
      return row;
    });
    return {rows, width, group:space(width), joint:space(2*width)};
  }
  // Online GF(2) elimination. Reuse buffers for all cuts and sweeps.
  function space(w) {
    const matrix = new Uint32Array(w*32*w), used = new Uint8Array(w*32);
    const tmp = new Uint32Array(w);
    let rank = 0;
    function add(row, block = -1) {
      if (block === -1) tmp.set(row);
      else {
        tmp.fill(0);
        if (block !== 1) tmp.set(row);
        if (block !== 0) tmp.set(row,row.length);
      }
      for (let j=w-1;j>=0;j--) {
        while (tmp[j]) {
          const pivot = j*32+31-Math.clz32(tmp[j]);
          const p = pivot*w;
          if (!used[pivot]) {
            matrix.set(tmp,p);
            used[pivot] = 1;
            return ++rank;
          }
          for (let k=0;k<=j;k++) tmp[k] ^= matrix[p+k];
        }
      }
      return rank;
    }
    function clear() { used.fill(0); rank=0; }
    return {add,clear};
  }
  const x = family(plus), z = family(plus.map(b=>!b));
  function sharing({rows,group,joint}) {
    // The nullity of (a,b,c) -> (a+c,b+c) on the three row spaces
    // counts their common dimensions. See ghz.md.
    joint.clear();
    let total=0, combined=0;
    for (let k=0;k<3;k++) {
      group.clear();
      let r=0;
      for (let i=k*m;i<(k+1)*m;i++) {
        r=group.add(rows[i]);
        combined=joint.add(rows[i],k);
      }
      total+=r;
    }
    return [total-combined,total];
  }
  function sweep() {
    for(let i=0;i<n;i++) {
      const prev = i ? i-1 : n-1;
      branch[i] ^= branch[prev];
      for(let j=0;j<x.width;j++) x.rows[i][j] ^= x.rows[prev][j];
      for(let j=0;j<z.width;j++) z.rows[prev][j] ^= z.rows[i][j];
    }
    // Schmidt entropy of a uniform linear code across A | complement A
    // equals rank(A) + rank(complement A) - dimension(code).
    const entropy = new Int16Array(n);
    x.group.clear();
    for(let i=0;i<n;i++) entropy[i]=x.group.add(x.rows[i]);
    const dim=entropy[n-1];
    x.group.clear();
    let right=0;
    for(let i=n-1;i>=0;i--) {
      entropy[i]+=right-dim;
      right=x.group.add(x.rows[i]);
    }
    const [gx,rx]=sharing(x), [gz,rz]=sharing(z);
    const ghz=gx+gz, bell=(rx+rz-n-3*ghz)/2;
    return {branch:branch.slice(),entropy,ghz,bell};
  }
  return {sweep};
}
if (typeof module!=='undefined') module.exports=film;
