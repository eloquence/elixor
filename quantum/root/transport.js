// A reference qubit labels the two inputs. At each site, reduce the
// joint state of reference and site, keeping all four complex coherences.
function channel(a,b,j) {
  const d=1<<j, R=new Float64Array(16), I=new Float64Array(16);
  const x=new Float64Array(4), y=new Float64Array(4);
  let dephased=0;
  for(let base=0;base<a.re.length;base+=2*d)for(let k=base;k<base+d;k++){
    const l=k+d;
    x[0]=a.re[k]; x[1]=a.re[l]; x[2]=b.re[k]; x[3]=b.re[l];
    y[0]=a.im[k]; y[1]=a.im[l]; y[2]=b.im[k]; y[3]=b.im[l];
    dephased+=b.prob[l]-a.prob[l];
    for(let i=0;i<4;i++) for(let h=i;h<4;h++){
      const p=4*i+h;
      R[p]+=x[i]*x[h]+y[i]*y[h];
      I[p]+=y[i]*x[h]-x[i]*y[h];
    }
  }
  const distinguish=Math.hypot(R[1]-R[11],I[1]-I[11],R[0]-R[10]);
  // Partial transpose on the output, including the 1/2 normalization.
  for(let i=0;i<4;i++)for(let h=i;h<4;h++){
    const p=4*i+h;
    R[4*h+i]=R[p]*=.5;
    I[4*h+i]=-(I[p]*=.5);
  }
  for(const A of [R,I])for(const i of [0,2])for(const h of [0,2]){
    const p=4*i+h+1,q=p+3;
    const tmp=A[p]; A[p]=A[q]; A[q]=tmp;
  }
  return {distinguish,dephased:Math.abs(dephased),entangled:twiceNegativity(R,I)};
}

// The partial transpose of a two-qubit state has at most one negative
// eigenvalue. Find its magnitude by shifting to positive semidefiniteness.
// Real symmetric representation for the Cholesky test is unnecessary.
function twiceNegativity(R,I) {
  const r=new Float64Array(16), im=new Float64Array(16);
  function positive(s){
    for(let i=0;i<4;i++)for(let j=0;j<=i;j++){
      const p=i*4+j;
      let u=R[p],v=I[p];
      for(let k=0;k<j;k++){
        const a=i*4+k,b=j*4+k;
        u-=r[a]*r[b]+im[a]*im[b];
        v-=im[a]*r[b]-r[a]*im[b];
      }
      if(i===j){
        if(u+s<=0)return false;
        r[p]=Math.sqrt(u+s);
      }else{
        r[p]=u/r[5*j];im[p]=v/r[5*j];
      }
    }
    return true;
  }
  if(positive(1e-10))return 0;
  let lo=0,hi=.50000001;
  for(let i=0;i<34;i++){
    const mid=(lo+hi)/2;
    if(positive(mid))hi=mid;else lo=mid;
  }
  return lo+hi;
}
function probe(n,background,alt,input=0) {
  const root=typeof module==='undefined'?rootRing:require('./model.js');
  const a=root(n,background&~(1<<input),alt);
  const b=root(n,background|(1<<input),alt);
  return function row(tick=true,sites=null){
    if(tick)for(let i=0;i<n;i++){a.gate(i);b.gate(i);}
    if(sites)return sites.map(i=>channel(a,b,i));
    return Array.from({length:n},(_,i)=>channel(a,b,i));
  };
}
if(typeof module!=='undefined')module.exports={channel,probe};

// For an ordinary pure ring state, split the amplitudes by site 0.
// The two rows need not have equal norms. Their sum of squared norms
// is scaled to two because channel() divides the joint matrix by two.
function firstPair(f) {
  const part=bit=>{
    const re=new Float64Array(f.re.length/2),im=new Float64Array(re.length);
    for(let i=0;i<re.length;i++) {
      re[i]=Math.SQRT2*f.re[2*i+bit];
      im[i]=Math.SQRT2*f.im[2*i+bit];
    }
    return {re,im,prob:new Float64Array(re.length)};
  };
  return channel(part(0),part(1),0).entangled;
}
if(typeof module!=='undefined')module.exports.firstPair=firstPair;
