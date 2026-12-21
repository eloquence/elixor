// Canonical anchored paths in a contiguous crop, with no stack seam joins.
const {startingRow,circuitWindow}=require('../circuits/model.js');
const n=Number(process.argv[2]),length=Number(process.argv[3]);
const {lift,loops}=circuitWindow(startingRow(0n,0,n),length);
const types=new Map();
for(const l of loops){
  if(l.count>60)continue;
  const path=lift(l),t=l.start>>1;
  const key=path.slice(0,-1).map(p=>p.k).join('');
  if(!types.has(key)){
    const offsets=path.slice(0,-1).map(({node,k},i)=>
       (path[i+(node&1)].node>>1)-[0,1,n][k]-t+1);
    types.set(key,{offsets,sites:[]});
  }
  types.get(key).sites.push(t-1);
}
console.log(JSON.stringify([...types.values()]));
