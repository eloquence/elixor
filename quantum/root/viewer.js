'use strict';
const ui=Object.fromEntries([...document.querySelectorAll('[id]')].map(e=>[e.id,e]));
const canvases=[...document.querySelectorAll('figure canvas')];
const labels=[...document.querySelectorAll('figure output')];
let a,b,start,n,count,frame,rows,history,running=false,timer,focusRow,site;
const palette=['#0b1424','#224a76','#348eaa','#80efd8','#fff4bf'];
function color(x,scale=palette){
  const t=Math.max(0,Math.min(1,x))*(scale.length-1);
  const k=Math.min(scale.length-2,Math.floor(t));
  const rgb=[1,3,5].map(j=>{
    const v=i=>parseInt(scale[i].slice(j,j+2),16);
    return Math.round(v(k)+(t-k)*(v(k+1)-v(k)));
  });
  return 'rgb('+rgb+')';
}
function reset(){
  stop();
  n=Number(ui.size.value);
  const seed=ui.seed.value;
  a=rootRing(n,seed); b=rootRing(n,seed,true);
  start=a.re.indexOf(1);
  count=frame=0; history=[];site=0;
  for(const canvas of canvases)canvas.width=canvas.height=n;
  advance();
}
function advance(){
  rows=[];
  for(let i=0;i<n;i++){
    const plus=a.sweep(),minus=b.sweep();
    rows.push([plus,minus]);
    history.push([a.prob[start],plus.survival,minus.survival]);
    count++;
  }
  history=history.slice(-128);
  frame++;focusRow=n-1;
  draw();
}
function address(i){return ui.seed.value==='ones'?i:(i+n-1)%n}
function draw(){
  const field=ui.field.value;
  ui.guide.textContent={
    occupation:'All panels show the probability of reading 1 at each site.',
    difference:'Quantum panels show the change from the dephased probability. Violet means lower, mint means higher. The scale saturates at ±0.5.',
    entanglement:'Quantum panels show single-site linear entropy, scaled from 0 (separable) to 1 (maximally mixed).'
  }[field];
  ui.stamp.textContent='Frame '+frame+'  ·  Sweeps '+(count-n+1)+'–'+count;
  canvases.forEach((canvas,k)=>{
    const ctx=canvas.getContext('2d');
    for(let y=0;y<n;y++){
      const [p,m]=rows[y];
      const data=[p.binary,p.dephased,p[field],m[field]][k];
      for(let x=0;x<n;x++){
        const v=data[address(x)];
        ctx.fillStyle=k>=2&&field==='difference'?color(.5+v,['#c69bff','#0b1424','#76ebcd']):color(v);
        ctx.fillRect(x,y,1,1);
        if(y===focusRow&&x===site)labels[k].textContent='t '+(count-n+y+1)+' · i '+address(x)+' · '+v.toFixed(4);
      }
    }
  });
  plot();
}
function plot(){
  const el=ui.chart,ctx=el.getContext('2d'),d=devicePixelRatio;
  const w=el.width=Math.round(el.clientWidth*d),h=el.height=Math.round(el.clientHeight*d);
  const len=history.length;
  const levels=Math.max(3,Math.ceil(-Math.log10(Math.max(1e-14,Math.min(...history.flat())))));
  const x=i=>48*d+(w-55*d)*i/(len-1),y=i=>12*d+(h-26*d)*i/levels;
  ui.axis.textContent='Sweeps '+(count-len+1)+'–'+count+' · log scale';
  ctx.font=11*d+'px monospace';ctx.fillStyle='#a6b6d0';ctx.strokeStyle='#27354b';
  for(let j=0;j<=levels;j+=Math.ceil(levels/5)){
    ctx.fillText(j?'1e−'+j:'1',0,y(j)+4*d);
    ctx.beginPath();ctx.moveTo(x(0),y(j));ctx.lineTo(x(len-1),y(j));ctx.stroke();
  }
  ctx.fillStyle='#ffffff40';ctx.fillRect(x(len-n+focusRow),0,d,h);
  ['#a6b6d0','#76ebcd','#cca6ff'].forEach((col,k)=>{
    ctx.strokeStyle=col;ctx.lineWidth=1.7*d;ctx.beginPath();
    history.forEach((row,i)=>ctx.lineTo(x(i),y(Math.min(levels,-Math.log10(row[k])))));
    ctx.stroke();
  });
}
function stop(){running=false;clearTimeout(timer);ui.play.textContent='Play'}
function schedule(){
  if(running)timer=setTimeout(()=>{advance();schedule()},350);
}
ui.play.onclick=()=>{if(running)stop();else{running=true;ui.play.textContent='Pause';schedule()}};
ui.next.onclick=()=>{stop();advance()};
ui.restart.onclick=ui.seed.onchange=ui.size.onchange=reset;
ui.field.onchange=draw;
for(const c of canvases)c.onpointermove=e=>{
  const r=c.getBoundingClientRect();
  const cell=x=>Math.min(n-1,Math.max(0,Math.floor(x*n)));
  site=cell((e.clientX-r.left)/r.width);
  focusRow=cell((e.clientY-r.top)/r.height);
  draw();
};
window.addEventListener('resize',plot);
reset();
