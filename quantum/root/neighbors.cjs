// Can one downstream site still tell whether it started at 0 or 1?
const ring = require('./model.js');
function local(f,j){
  let x=0,y=0,z=0;
  const d=1<<j;
  for(let i=0;i<f.re.length;i++) if(!(i&d)){
    const a=f.re[i], b=f.im[i], c=f.re[i+d], e=f.im[i+d];
    x+=2*(a*c+b*e); y+=2*(a*e-b*c); z+=a*a+b*b-c*c-e*e;
  }
  return [x,y,z];
}
function compare(n,d,alt,source=true){
  const init=source?2**(n-1):0, j=d-1;
  const a=ring(n,init,alt), b=ring(n,init+2**j,alt);
  return Array.from({length:64},(_,i)=>{
    const u=a.sweep(),v=b.sweep(),p=local(a,j),q=local(b,j);
    const distance=Math.hypot(...p.map((x,k)=>x-q[k]))/2;
    return {t:i+1,zero:u.occupation[j],one:v.occupation[j],optimal:(1+distance)/2,
      dephased:(1+Math.abs(v.dephased[j]-u.dephased[j]))/2};
  });
}
if(require.main===module)for(const d of [1,2,3]){
  const rows=compare(16,d,true);
  console.log('distance',d);
  const low=rows.reduce((a,b)=>a.optimal<b.optimal?a:b);
  const high=rows.filter(r=>r.t>low.t).sort((a,b)=>b.optimal-a.optimal)[0];
  console.log(low,high);
  if(d===2)console.table(rows.slice(35,45));
}
module.exports=compare;
