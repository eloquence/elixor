const ring=require('./model.js');
const n=16;
for(const alt of [false,true]){
  const values=[];
  for(let i=0;i<n;i++){
    const f=ring(n,2**i,alt);
    let sum=0,last;
    for(let j=0;j<64;j++){
      last=f.sweep().survival;
      sum+=last;
    }
    values.push([last,sum/64]);
  }
  for(const k of [0,1]){
    const v=values.map(pair=>pair[k]);
    console.log(alt?'-':'+',k?'mean through 64':'at 64',Math.min(...v),Math.max(...v));
  }
}
