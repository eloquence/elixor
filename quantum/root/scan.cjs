const {probe}=require('./transport.js');
function rhythm(rows,key){
  const f=rows.map(r=>r[0][key]-r[1][key]);
  const mean=f.reduce((a,b)=>a+b)/f.length;
  let amplitude=0,period=0;
  // Descriptive Fourier peak, centered data. Scan 2 to 64 sweeps.
  for(let i=64;i<=2048;i++){
    let x=0,y=0;
    for(let j=0;j<f.length;j++){
      const phase=2*Math.PI*j*i/4096;
      x+=(f[j]-mean)*Math.cos(phase);
      y+=(f[j]-mean)*Math.sin(phase);
    }
    const a=2*Math.hypot(x,y)/f.length;
    if(a>amplitude){amplitude=a;period=4096/i;}
  }
  return [period,amplitude];
}
function sweep(n,extra=0,alt=true){
  const f=probe(n,2**(n-1)|(extra?2**extra:0),alt);
  const rows=Array.from({length:128},()=>f(true,n<=12?null:[0,1]));
  const peak=Math.max(...rows.map(r=>r[1].entangled));
  console.log(n,extra,alt?'-':'+',...[...rhythm(rows,'entangled'),peak,...rhythm(rows,'distinguish')].map(v=>+v.toFixed(5)));
}
function search(alt){
  // Input at the first target. All binary preparations of the other seven sites.
  const maxima=Array.from({length:8},()=>({value:0}));
  for(let mask=0;mask<256;mask+=2){
    const f=probe(8,mask,alt);
    for(let t=1;t<=64;t++){
      const r=f();
      for(let j=0;j<8;j++){
        if(r[j].entangled>maxima[j].value)
          maxima[j]={value:r[j].entangled,mask,t};
      }
    }
  }
  console.log(alt?'-':'+', maxima);
}
if(require.main===module){
  console.log('N extra root period amplitude peak-at-site-1 binary-period binary-amplitude');
  for(const n of [8,12,16,18])sweep(n);
  sweep(12,0,false);
  for(let j=1;j<=10;j++)sweep(12,j);
  search(true);search(false);
}
