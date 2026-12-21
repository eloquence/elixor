// Fixed interval on the triangle clock, variable interval in raw writes.
// Times and slot indices are zero-based. The current window is tick zero.
const assert=require('node:assert/strict');
const {stream}=require('../circuits/model.js');
const bits=s=>Array.from(s,Number);
// Same linear operand reading at both boundaries of the 12-bit example.
const operand=s=>s[0]^s[1]^s[5]^s[10];

function evolve(row,h) {
  const n=row.length;
  assert(row[0] && row[n-1]);
  // Grow on demand rather than generating 2N-1 writes for every return.
  let length=n+4*h;
  for(;;length*=2) {
    const s=stream(row,length);
    let ticks=0;
    for(let i=1;i<=length-n;i++) {
      if(s[i] && s[i+n-1] && ++ticks===h)
        return {row:Array.from(s.subarray(i,i+n)),writes:i};
    }
  }
}

function cascade(n,p,q,r,h,background) {
  const report=[];
  assert.equal(background.length,n);
  for(const a of [0,1]) for(const b of [0,1]) for(const c of [0,1]) {
    const start=background.slice();
    start[p]=a; start[q]=b; start[r]=c;
    const one=evolve(start,h), two=evolve(start,2*h);
    assert.equal(operand(start),b);
    assert.equal(operand(one.row),c);
    assert.equal(one.row[p],a&b);
    assert.equal(two.row[p],a&b&c);
    // No overwrite is used in the ordinary run. Test both settings of
    // the intermediate register, preserving every other bit as found.
    const forced=[];
    for(const z of [0,1]) {
      const row=one.row.slice();
      row[p]=z;
      assert.equal(operand(row),c);
      const result=evolve(row,h);
      assert.equal(result.row[p],z&c);
      if(z===one.row[p])assert.deepEqual(result.row,two.row);
      forced.push(result.row[p]);
    }
    report.push({abc:[a,b,c].join(''),first:one.row[p],last:two.row[p],
      force0:forced[0],force1:forced[1],writes1:one.writes,writes2:two.writes});
  }
  console.log({n,p,q,r,h});
  console.table(report);
}

cascade(12,3,10,2,17,bits('100011100001'));

// Supply an odd number k of inputs followed by a fixed timing pattern.
// After (k+1)/2 returns the window begins on the (k+1)th one after
// the anchor. Its next bit is 1 iff there were no missing input ones.
function many(inputs,n) {
  const k=inputs.length;
  assert(k%2 && n>=3*k+3);
  const row=bits('1'+inputs.join('')+'1'+'10'.repeat(k)+'1'.repeat(n-3*k-2));
  assert.equal(row.length,n);
  const {row:out,writes}=evolve(row,(k+1)/2);
  const zeros=inputs.filter(x=>!x).length;
  assert.equal(writes,zeros? k+2*zeros : k+1);
  assert.equal(out[1],Number(zeros===0));
}
for(const k of [1,3,5,7,9,11,13]) {
  for(let i=0;i<2**k;i++)many(Array.from({length:k},(_,j)=>(i>>j)&1),3*k+3);
}
for(let zeros=0;zeros<=81;zeros++) {
  for(let offset=0;offset<81;offset++)
    many(Array.from({length:81},(_,i)=>Number((i+offset)%81>=zeros)),249);
}
console.log('AND: all inputs through odd width 13 and 81 rotations for each weight at width 81 passed.');
