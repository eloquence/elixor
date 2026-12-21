(() => {
  const $=id=>document.getElementById(id);
  const front=$('front'), back=$('back'), ctx=front.getContext('2d'), bg=back.getContext('2d');
  const fmt=n=>n.toLocaleString('en-US');
  const modes=['Crossing ray','First arm','Second arm'];
  let field,q,members,paths,selected,mode,scale,dx,dy,w,h,pan,playing=true,last,pos=0;
  let inked=-1;
  function trace(x,y,k,c,d) {
    const points=[];
    const {closed}=field.walk(x,y,k,c,d,(u,v)=>points.push(u+v/2,v*Math.sqrt(3)/2));
    return {points:Float32Array.from(points),closed,count:points.length/2};
  }
  function load() {
    q=Number($('q').value);
    field=limitField(q);
    members=Array.from({length:(q-16)/12},(_,i)=>trace(-2,-6*(i+1),1,1,0));
    paths=[trace(-2,-6,1,2,0),trace(-2,-7,0,0,1),trace(-2,-7,0,1,0)];
    $('stamp').textContent=members.length+' molecules · '+fmt(paths[1].count+paths[2].count-1)+' hub sites';
    choose();
    fit();
  }
  function choose() {
    mode=$('path').selectedIndex;
    selected=paths[mode];
    $('time').max=selected.count-1;
    pos=0;
    if(scale) draw();
  }
  function fit() {
    let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
    for(const {points:p} of [...members,...paths]) for(let i=0;i<p.length;i+=2) {
      l=Math.min(l,p[i]);r=Math.max(r,p[i]);t=Math.min(t,p[i+1]);b=Math.max(b,p[i+1]);
    }
    scale=Math.min((w-45)/(r-l),(h-88)/(b-t));
    dx=w/2-(l+r)*scale/2;
    dy=h/2-(t+b)*scale/2;
    draw();
  }
  function line(g,path,start,end,color,width,close=false) {
    const p=path.points;
    g.beginPath();
    for(let i=start;i<=end;i++) {
      const x=dx+p[i*2]*scale,y=dy+p[i*2+1]*scale;
      if(i===start) g.moveTo(x,y);
      else g.lineTo(x,y);
    }
    if(close)g.closePath();
    g.strokeStyle=color;g.lineWidth=width;g.stroke();
  }
  function draw() {
    bg.clearRect(0,0,w,h);
    if($('bits').checked) {
      bg.fillStyle='#809fbb88';
      const size=Math.max(.65,Math.min(4,scale*.19));
      for(let y=1-q-(q-2);y<=q+1;y++) {
        const Y=dy+y*scale*Math.sqrt(3)/2;
        if(Y<0||Y>h) continue;
        for(let x=Math.max(1-q-y,Math.floor(-dx/scale-y/2));x<=q-2;x++) {
          const X=dx+(x+y/2)*scale;
          if(X>w) break;
          if(field.bit(x,y)) bg.fillRect(X-size/2,Y-size/2,size,size);
        }
      }
    }
    const width=Math.min(1.7,Math.max(.55,scale*.37));
    if($('hub').checked) for(const path of paths.slice(1))
      line(bg,path,0,path.count-1,'#b087ef99',width);
    if($('members').checked) for(const path of members)
      line(bg,path,0,path.count-1,'#65dae9',width*1.25,true);
    if(!mode)line(bg,selected,0,selected.count-1,'#f9c67199',1.8);
    inked=-1;
    animate();
  }
  function animate() {
    const i=Math.floor(pos),p=selected.points;
    if(i<inked) {inked=-1;draw();return;}
    if(i>inked)line(bg,selected,Math.max(0,inked),i,'#ffd582',mode?1.65:2.4);
    inked=i;
    ctx.clearRect(0,0,w,h);
    const j=Math.min(i+1,selected.count-1),f=pos-i;
    const x=dx+(p[2*i]*(1-f)+p[2*j]*f)*scale,y=dy+(p[2*i+1]*(1-f)+p[2*j+1]*f)*scale;
    ctx.shadowColor='#ffbf5b';ctx.shadowBlur=12;
    ctx.beginPath();ctx.arc(x,y,4.5,0,Math.PI*2);ctx.fillStyle='white';ctx.fill();
    $('time').value=i;
    const hit=mode?'':(' · '+Math.min(members.length,1+Math.floor(i/8))+' of '+members.length+' markers');
    $('read').textContent=modes[mode]+' · '+fmt(i)+' steps'+hit;
  }
  function tick(now) {
    if(playing && last) {
      pos=(pos+Math.min(now-last,100)*Number($('speed').value)*selected.count/24000)%selected.count;
      animate();
    }
    last=now;
    requestAnimationFrame(tick);
  }
  function play(run) {playing=run;$('play').textContent=run?'Pause':'Play';}
  $('play').onclick=()=>play(!playing);
  $('reset').onclick=()=>{pos=0;draw();};
  $('path').onchange=choose;
  $('q').onchange=load;
  $('fit').onclick=fit;
  for(const id of ['hub','members','bits']) $(id).onchange=draw;
  $('time').oninput=e=>{play(false);pos=Number(e.target.value);animate();};
  front.onwheel=e=>{
    e.preventDefault();
    const factor=Math.max(.15/q,Math.min(100,scale*Math.exp(-.002*e.deltaY)))/scale;
    dx=e.offsetX+(dx-e.offsetX)*factor;dy=e.offsetY+(dy-e.offsetY)*factor;
    scale*=factor;draw();
  };
  front.onpointerdown=e=>{front.setPointerCapture(e.pointerId);pan=[dx-e.clientX,dy-e.clientY];};
  front.onpointermove=e=>{if(pan){dx=pan[0]+e.clientX;dy=pan[1]+e.clientY;draw();}};
  front.onpointerup=front.onpointercancel=()=>{pan=null;};
  function resize() {
    w=front.clientWidth;h=front.clientHeight;
    const d=Math.min(devicePixelRatio,2);
    for(const el of [front,back]) {
      el.width=w*d;el.height=h*d;el.getContext('2d').scale(d,d);
    }
    if(paths) fit();
  }
  new ResizeObserver(resize).observe(front);
  resize();load();requestAnimationFrame(tick);
})();
