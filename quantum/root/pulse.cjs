const ring=require('./model.js');
console.log('N  root  sweep  P(seed)   P(dephased seed)  mean ones  P(original site)  mean P(seed) to date');
for(const n of [8,12,16,18]){
  for(const alt of [false,true]){
    const f=ring(n,'pulse',alt);
    let sum=0;
    for(let i=1;i<=(n===18?128:512);i++){
      const r=f.sweep();
      sum+=r.survival;
      if([64,128,256,512].includes(i)) console.log(n,alt?'-':'+',i,
        ...[r.survival,f.prob[2**(n-1)],r.occupation.reduce((a,b)=>a+b),r.occupation.at(-1),sum/i].map(x=>x.toPrecision(6)));
    }
  }
}
