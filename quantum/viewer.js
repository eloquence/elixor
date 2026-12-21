'use strict';
const ui = Object.fromEntries([...document.querySelectorAll('[id]')].map(e=>[e.id,e]));
const panels = [ui.bits,ui.cuts,ui.diff];
const dark=[11,20,36], mint=[118,235,205], violet=[197,154,250];
function ramp(t) {
  const stops=[dark,[34,74,118],[52,142,170],[128,239,216],[255,244,191]];
  const i=Math.min(3,Math.floor(t*4));
  return stops[i].map((v,j)=>Math.round(v+(stops[i+1][j]-v)*(t*4-i)));
}
let n,model,frame,rows,images,selected,cut,running=false,timer;
function restart() {
  n=Number(ui.size.value);
  model=film(n,ui.seed.value);
  frame=0;
  selected=n/3-1;
  cut=n/3-1;
  ui.max.textContent=(ui.seed.value==='one'?1:n/3)+' bits';
  for(const canvas of panels) canvas.width=canvas.height=n;
  advance();
}
function advance() {
  frame++;
  rows=Array.from({length:n},()=>model.sweep());
  images=panels.map(()=>new ImageData(n,n));
  const cap=ui.seed.value==='one'?1:n/3;
  const colors=Array.from({length:cap+1},(_,i)=>ramp(i/cap));
  const white=[225,233,250];
  for(let y=0;y<n;y++){
    const {branch,entropy}=rows[y];
    for(let i=0;i<n;i++) {
      const d=entropy[i]-(entropy[i-1]||0);
      const at=4*(y*n+i);
      images[0].data.set(branch[i]?white:dark,at);
      images[1].data.set(colors[entropy[i]],at);
      images[2].data.set(d>0?mint:d<0?violet:dark,at);
      for(const img of images) img.data[at+3]=255;
    }
  }
  ui.frame.textContent='Frame '+frame+'  ·  Sweeps '+((frame-1)*n+1)+'–'+frame*n;
  draw();
}
function draw() {
  const r=rows[selected];
  ui.ghz.textContent='● '+r.ghz+' GHZ triples';
  ui.bell.textContent='● '+r.bell+' Bell pairs';
  ui.detail.textContent='Sweep '+((frame-1)*n+selected+1)+'  /  Cut '+(cut+1)+'  /  '+r.entropy[cut]+' bits';
  panels.forEach((canvas,i)=>{
    const ctx=canvas.getContext('2d');
    ctx.putImageData(images[i],0,0);
    if(inspecting) {
      ctx.fillStyle='rgba(255,255,255,.42)';
      ctx.fillRect(0,selected,n,1);
      ctx.fillRect(cut,0,1,n);
    }
  });
  const canvas=ui.chart,ctx=canvas.getContext('2d');
  const w=canvas.width=Math.round(canvas.clientWidth*devicePixelRatio);
  const h=canvas.height=Math.round(canvas.clientHeight*devicePixelRatio);
  const scale=Math.max(1,...rows.map(row=>Math.max(row.ghz,row.bell)));
  const x=i=>w*(i+.5)/n;
  ctx.lineWidth=devicePixelRatio;
  ctx.strokeStyle='#27354b';
  for(const y of [5,h/2,h-5]){
    ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();
  }
  for(const [key,color] of [['bell',violet],['ghz',mint]]){
    const y=i=>h-5-rows[i][key]*(h-10)/scale;
    ctx.strokeStyle=ctx.fillStyle='rgb('+color+')';
    ctx.beginPath();
    for(let i=0;i<n;i++)ctx.lineTo(x(i),y(i));
    ctx.lineWidth=1.6*devicePixelRatio;
    ctx.stroke();
    ctx.beginPath();ctx.arc(x(selected),y(selected),3*devicePixelRatio,0,2*Math.PI);ctx.fill();
  }
  ctx.fillStyle='#ffffff66';ctx.fillRect(x(selected),0,devicePixelRatio,h);
}
let inspecting=false;
for(const canvas of [...panels,ui.chart]){
  function inspect(e) {
    const rect=canvas.getBoundingClientRect();
    const cell=f=>Math.min(n-1,Math.max(0,Math.floor(n*f)));
    const col=cell((e.clientX-rect.left)/rect.width);
    selected=canvas===ui.chart?col:cell((e.clientY-rect.top)/rect.height);
    if(canvas!==ui.chart)cut=col;
    inspecting=true;draw();
  }
  canvas.onpointermove=canvas.onpointerdown=inspect;
  canvas.onpointerleave=()=>{inspecting=false;draw()};
}
function schedule(){
  clearTimeout(timer);
  if(running)timer=setTimeout(()=>{advance();schedule()},1000/Number(ui.speed.value));
}
function play(on){
  running=on;
  ui.play.textContent=on?'Pause':'Play';
  schedule();
}
ui.play.onclick=()=>play(!running);
ui.restart.onclick=()=>{play(false);restart()};
ui.next.onclick=()=>{play(false);advance()};
ui.size.onchange=ui.seed.onchange=restart;
ui.speed.onchange=schedule;
window.addEventListener('resize',draw);
restart();
