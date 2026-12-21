(() => {
  const $=id=>document.getElementById(id);
  const scene=$('scene'), base=$('base'), ctx=scene.getContext('2d'), bg=base.getContext('2d');
  const fmt=n=>n.toLocaleString('en-US');
  const colors=['#66dfef','#be97ff','#ff93b9','#7399bb','#67788a'];
  let a, worker, camera, drag, x, y, width, height, time, last, active, dirty=true, playing=true;
  const flat=()=>$('view').value==='flat';
  function build(n) {
    const data=assembly(n);
    data.flat=lattice(data);
    if(n<4095) data.fold=embed(bonds(data),'fold');
    postMessage(data);
  }
  function load() {
    worker?.terminate();
    const n=Number($('size').value);
    a=null;
    $('view').options[0].disabled=n===4095;
    if(n===4095) $('view').value='flat';
    $('spin').disabled=flat();
    $('pairs').replaceChildren();
    for(const id of ['stamp','reading','steps','caption']) $(id).textContent='';
    for(const c of [base,scene]) c.getContext('2d').clearRect(0,0,width,height);
    $('status').textContent='Tracing pairs and preparing the assembly…';
    const src=[seed,startingRow,stream,assembly,lattice,bonds,box,hierarchy,fold,embed,build].join('\n');
    const url=URL.createObjectURL(new Blob([src,'\nbuild('+n+');'],{type:'text/javascript'}));
    worker=new Worker(url);
    URL.revokeObjectURL(url);
    worker.onerror=e=>{$('status').textContent=e.message || 'Unable to build assembly';};
    worker.onmessage=e=>{
      worker.terminate();
      a=e.data;
      time=0;
      active=-1;
      $('status').textContent='';
      $('stamp').textContent=a.lengths.length+' pairs · '+fmt(a.hub)+' sites in hub';
      $('caption').textContent='Select a pair · '+fmt(a.size)+' displayed sites';
      $('progress').max=a.loop.length-1;
      a.lengths.forEach(([l,r],i)=>{
        const b=document.createElement('button');
        b.title='Pair '+(i+1)+' · '+fmt(l)+' + '+fmt(r)+' sites';
        b.setAttribute('aria-label',b.title);
        b.textContent=i+1;
        b.onclick=()=>jump(i);
        $('pairs').append(b);
      });
      fit();
    };
  }
  function fit() {
    camera={u:0,v:0,dx:0,dy:0,z:1};
    dirty=true;
    if(!a) return;
    x=new Float32Array(a.size);
    y=new Float32Array(a.size);
    // Pick a broad opening angle for the spring layout.
    let best=-1;
    if(!flat()) for(let k=0;k<12;k++) for(let j=-4;j<=4;j++) {
      const u=k*Math.PI/12,v=j*Math.PI/10;
      let xx=0,yy=0,xy=0;
      for(let i=0;i<a.size;i+=Math.max(1,Math.floor(a.size/2000))) {
        const p=a.fold, X=p[i*3],Y=p[i*3+1],Z=p[i*3+2];
        const h=X*Math.cos(u)+Z*Math.sin(u),w=Y*Math.cos(v)+(X*Math.sin(u)-Z*Math.cos(u))*Math.sin(v);
        xx+=h*h; yy+=w*w; xy+=h*w;
      }
      if(xx*yy-xy*xy>best) { best=xx*yy-xy*xy; camera.u=u; camera.v=v; }
    }
    camera.scale=0;
  }
  function resize() {
    width=scene.clientWidth; height=scene.clientHeight;
    const d=Math.min(2,devicePixelRatio);
    for(const c of [base,scene]) {
      c.width=width*d; c.height=height*d;
      c.getContext('2d').scale(d,d);
    }
    fit();
  }
  function draw() {
    const p=a[$('view').value], {u,v,z,dx,dy}=camera;
    const cu=Math.cos(u),su=Math.sin(u),cv=Math.cos(v),sv=Math.sin(v);
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
    for(let i=0;i<a.size;i++) {
      const X=p[i*3],Y=p[i*3+1],Z=p[i*3+2];
      x[i]=X*cu+Z*su; y[i]=Y*cv+(X*su-Z*cu)*sv;
      left=Math.min(left,x[i]); right=Math.max(right,x[i]);
      top=Math.min(top,y[i]); bottom=Math.max(bottom,y[i]);
    }
    if(!camera.scale) camera.scale=.84*Math.min(width/(right-left),height/(bottom-top));
    const scale=camera.scale*z;
    for(let i=0;i<a.size;i++) {
      x[i]=width/2+dx+(x[i]-(left+right)/2)*scale;
      y[i]=height/2+dy+(y[i]-(top+bottom)/2)*scale;
    }
    bg.clearRect(0,0,width,height);
    bg.lineWidth=a.n<=255?1.15:.72;
    for(const kind of [4,3,0,1,2]) {
      bg.strokeStyle=colors[kind];
      bg.globalAlpha=kind===2 ? .95 : kind===3 ? .38 : .55;
      bg.beginPath();
      let count=0;
      for(let i=0;i<a.size;i++) {
        const l=a.label[i];
        if((l<0?2-l:l%3)!==kind) continue;
        for(let c=0;c<3;c++) {
          const j=a.adj[3*i+c];
          if(j<0 || j<i) continue;
          bg.moveTo(x[i],y[i]);bg.lineTo(x[j],y[j]);
          if(++count%8000===0) {bg.stroke();bg.beginPath();}
        }
      }
      bg.stroke();
    }
    bg.globalAlpha=1;
    bg.strokeStyle='#ffce79aa'; bg.lineWidth=1.5;
    trace(bg,0,a.loop.length);
    dirty=false;
  }
  function trace(g,start,end) {
    const m=a.loop.length;
    g.beginPath();
    for(let k=start;k<=end;k++) {
      const i=a.loop[(k+m)%m];
      g.lineTo(x[i],y[i]);
    }
    g.stroke();
  }
  function paint() {
    if(dirty) draw();
    ctx.clearRect(0,0,width,height);
    const k=Math.floor(time),i=a.loop[k],l=a.label[i],m=a.loop.length;
    let focus=l;
    for(let d=1;focus===-1 && d<=4;d++) focus=a.label[a.loop[(k+m-d)%m]];
    const pair=focus<0?-1:Math.floor(focus/3);
    if(pair!==active) {
      $('pairs').children[active]?.classList.remove('active');
      $('pairs').children[pair]?.classList.add('active');
      active=pair;
    }
    if(pair>=0) {
      const [s,t]=a.lengths[pair];
      let j=0;
      for(let h=0;h<pair;h++) for(const len of a.lengths[h]) j+=len;
      for(const [color,len] of a.lengths[pair].entries()) {
        ctx.beginPath();
        for(let h=0;h<len;h++,j++) ctx.lineTo(x[j],y[j]);
        ctx.closePath();
        ctx.lineWidth=2.3;ctx.strokeStyle=colors[color];ctx.stroke();
      }
      $('reading').textContent='Pair '+(pair+1)+' · '+fmt(s)+' + '+fmt(t)+' · '+(l<0?'hub':['shorter','longer','connector'][l%3]);
    } else $('reading').textContent=l===-1?'Hub':'Outside the family';
    ctx.strokeStyle='#ffcb6e';ctx.lineWidth=3;
    ctx.shadowColor='#ffad39';ctx.shadowBlur=9;
    trace(ctx,k-Math.ceil(m/32),k);
    const next=a.loop[(k+1)%m], f=time-k;
    ctx.beginPath();ctx.arc(x[i]*(1-f)+x[next]*f,y[i]*(1-f)+y[next]*f,4.5,0,2*Math.PI);
    ctx.fillStyle='white';ctx.fill();ctx.shadowBlur=0;
    $('steps').textContent=fmt(k+1)+' / '+fmt(m);
    $('progress').value=k;
  }
  function tick(now) {
    const dt=last?Math.min(.1,(now-last)/1000):0;
    last=now;
    if(a && playing) {
      time=(time+dt*a.loop.length*Number($('speed').value)/30)%a.loop.length;
      if(!flat() && $('spin').checked && !drag) {camera.u+=dt*.15;dirty=true;}
    }
    if(a && (playing || dirty)) paint();
    requestAnimationFrame(tick);
  }
  function play(run) {
    playing=run;
    $('play').textContent=run?'Pause':'Play';
  }
  function seek(t) {
    if(!a) return;
    play(false);
    time=(t+a.loop.length)%a.loop.length;
    paint();
  }
  function jump(pair) {seek(a.loop.findIndex(i=>Math.floor(a.label[i]/3)===pair));}
  $('play').onclick=()=>play(!playing);
  $('prev').onclick=()=>seek(Math.floor(time)-1);
  $('next').onclick=()=>seek(Math.floor(time)+1);
  $('progress').oninput=e=>seek(Number(e.target.value));
  $('size').onchange=load;
  $('view').onchange=()=>{$('spin').disabled=flat();fit();};
  $('fit').onclick=fit;
  $('screen').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.querySelector('main').requestFullscreen();
  document.onfullscreenchange=()=>{$('screen').textContent=document.fullscreenElement?'Exit':'Full screen';};
  document.onkeydown=e=>{
    if(e.target.matches('select,input') || e.target.matches('button') && e.key===' ') return;
    if(![' ','ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    $({' ':'play',ArrowLeft:'prev',ArrowRight:'next'}[e.key]).click();
  };
  scene.onpointerdown=e=>{
    if(!a) return;
    scene.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,pan:e.shiftKey||flat(),from:{...camera}};
  };
  scene.onpointermove=e=>{
    if(!drag) return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(drag.pan) {camera.dx=drag.from.dx+dx;camera.dy=drag.from.dy+dy;}
    else {camera.u=drag.from.u+dx*.008;camera.v=drag.from.v+dy*.008;}
    dirty=true;
  };
  scene.onpointercancel=()=>{drag=null;};
  scene.onpointerup=e=>{
    if(!drag) return;
    const moved=Math.hypot(e.clientX-drag.x,e.clientY-drag.y);
    drag=null;
    if(moved>4 || !a) return;
    let best=225,hit=-1;
    for(let i=0;i<a.size && a.label[i]>=0;i++) {
      const d=(x[i]-e.offsetX)**2+(y[i]-e.offsetY)**2;
      if(d<best){best=d;hit=i;}
    }
    if(hit>=0) jump(Math.floor(a.label[hit]/3));
  };
  scene.onwheel=e=>{
    e.preventDefault();
    if(!a) return;
    const z=Math.min(100,Math.max(.25,camera.z*Math.exp(-e.deltaY*.002)));
    const u=e.offsetX-width/2,v=e.offsetY-height/2;
    camera.dx=u+(camera.dx-u)*z/camera.z;
    camera.dy=v+(camera.dy-v)*z/camera.z;
    camera.z=z; dirty=true;
  };
  const n=new URLSearchParams(location.search).get('size');
  if(['63','255','1023','4095'].includes(n)) $('size').value=n;
  new ResizeObserver(resize).observe(scene);
  resize(); load(); requestAnimationFrame(tick);
})();
