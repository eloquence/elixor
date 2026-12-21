// Physical site i is bit i of a basis-state index. All amplitudes stored.
// The chosen square root has eigenvalues 1 and i on |+> and |->.
function rootRing(n, seed='ones', alternate=false) {
  if(!Number.isInteger(n) || n<3 || n>20) throw RangeError('Use 3–20 sites');
  const dim=2**n;
  const start=seed==='ones'?dim-1:seed==='pulse'?dim/2:seed==='hole'?dim/2-1:seed;
  if(!Number.isInteger(start)||start<0||start>=dim) throw RangeError('Invalid seed');
  const re=new Float64Array(dim), im=new Float64Array(dim), prob=new Float64Array(dim);
  re[start]=prob[start]=1;
  let classical=start;
  function gate(i) {
    const d=1<<i, c=i?d>>1:dim>>1;
    if(classical&c) classical^=d;
    // Visit each pair with control 1 and target 0, including wraparound.
    const span=i?c:dim>>1, stride=i?1:2;
    for(let base=c;base<dim;base+=i?2*d:dim){
      for(let a=base;a<base+span;a+=stride){
        const b=a+d;
        const x=re[a], y=im[a], u=re[b], v=im[b];
        // (a+b)/2 +/- i(a-b)/2
        re[a]=(x+u-y+v)/2; im[a]=(y+v+x-u)/2;
        re[b]=(x+u+y-v)/2; im[b]=(y+v-x+u)/2;
        if(alternate){re[a]*=-1;im[a]*=-1;re[b]*=-1;im[b]*=-1;}
        prob[a]=prob[b]=(prob[a]+prob[b])/2;
      }
    }
  }
  function observe() {
    const binary=[], occupation=[], dephased=[], difference=[], entanglement=[];
    let norm=0, ipr=0;
    for(let a=0;a<dim;a++){
      const p=re[a]**2+im[a]**2;
      norm+=p; ipr+=p*p;
    }
    for(let i=0;i<n;i++){
      const d=1<<i;
      let p=0, q=0, x=0, y=0;
      for(let base=0;base<dim;base+=2*d){
        for(let a=base;a<base+d;a++){
          const b=a+d;
          p+=re[b]**2+im[b]**2;
          q+=prob[b];
          x+=re[a]*re[b]+im[a]*im[b];
          y+=im[a]*re[b]-re[a]*im[b];
        }
      }
      binary.push((classical>>i)&1);
      occupation.push(p); dephased.push(q); difference.push(p-q);
      entanglement.push(Math.max(0,Math.min(1,4*(p*(norm-p)-x*x-y*y))));
    }
    return {binary,occupation,dephased,difference,entanglement,norm,ipr,
      survival:re[start]**2+im[start]**2};
  }
  function sweep() {
    for(let i=0;i<n;i++)gate(i);
    return observe();
  }
  return {sweep,gate,observe,re,im,prob};
}
if(typeof module!=='undefined') module.exports=rootRing;
