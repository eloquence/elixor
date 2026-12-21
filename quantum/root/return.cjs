// Contract in space rather than time. Enumerate one site's histories
// with fixed initial and final 1. The first target sees the previous
// sweep's last site, so the bond that closes the ring is special.
function returns(n,t,mode='root') {
  const d=1<<(t-1);
  function transfer(seam) {
    const rows=[];
    for(let i=0;i<d;i++){
      const control=seam ? (i<<1)|1 : i|d;
      const terms=[];
      for(let j=0;j<d;j++){
        const flips=(j|d)^((j<<1)|1);
        if(flips & ~control)continue;
        let x=1,y=0;
        for(let mask=1;mask<=d;mask*=2)if(control&mask){
          const sign=flips&mask?-1:1;
          if(mode==='dephased') x/=2;
          else if(mode==='alternate') [x,y]=[(-x+sign*y)/2,(-y-sign*x)/2];
          else [x,y]=[(x-sign*y)/2,(y+sign*x)/2];
        }
        terms.push([j,x,y]);
      }
      rows.push(terms);
    }
    return rows;
  }
  const ordinary=transfer(false), seam=transfer(true);
  let real=0,imag=0;
  let a=new Float64Array(2*d),b=new Float64Array(2*d);
  for(let start=0;start<d;start++){
    a.fill(0);a[start*2]=1;
    for(let k=1;k<n;k++){
      for(let i=0;i<d;i++){
        let x=0,y=0;
        for(const [j,u,v] of ordinary[i]){
          x+=u*a[2*j]-v*a[2*j+1];
          y+=v*a[2*j]+u*a[2*j+1];
        }
        b[2*i]=x;b[2*i+1]=y;
      }
      [a,b]=[b,a];
    }
    for(const [j,u,v] of seam[start]){
      real+=u*a[2*j]-v*a[2*j+1];imag+=v*a[2*j]+u*a[2*j+1];
    }
  }
  return mode==='dephased'?real:real*real+imag*imag;
}
module.exports=returns;
if(require.main===module){
  for(let t=1;t<=8;t++)console.log(t,...[returns(16,t),returns(249,t),returns(249,t,'dephased'),returns(249,t,'alternate')].map(x=>x.toPrecision(6)));
}
