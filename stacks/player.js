(() => {
  'use strict';
  const u=Object.fromEntries([...document.querySelectorAll('[id]')].map(e=>[e.id,e]));
  const params=new URLSearchParams(location.search);
  const modes=['planes','weave','fibres','address'];
  const validSize=x=>Number.isInteger(x)&&x>=3&&x<=256;
  let n=validSize(+params.get('n'))?+params.get('n'):25;
  let mode=modes.includes(params.get('view'))?params.get('view'):'weave';
  let index=/^\d+$/.test(params.get('k'))?BigInt(params.get('k')):0n;
  let data,reel,layout,image,pixels,selected,pinned=false,hover=false;
  let zoom=0,scale=1,timer,playing=false,drag;
  const ctx=u.film.getContext('2d',{alpha:false});
  const small=u.slice.getContext('2d',{alpha:false});
  const little=new Uint8Array(new Uint32Array([1]).buffer)[0]===1;
  const rgb=(r,g,b)=>little?(0xff000000|b<<16|g<<8|r):(r<<24|g<<16|b<<8|255);
  const mono=[rgb(3,6,9),rgb(222,235,239)],pad=rgb(70,87,107);
  const palette=Array.from({length:8},(_,v)=>rgb(v&1?250:8,v&2?250:8,v&4?250:8));
  if(['0','1','2'].includes(params.get('axis')))u.axis.value=params.get('axis');
  u.color.checked=params.has('rgb');
  if(['1','2','4','8','16','30'].includes(params.get('fps')))u.fps.value=params.get('fps');
  function share(){
    const url=new URL(location.href);
    url.search=new URLSearchParams({n,k:index,view:mode,axis:u.axis.value,fps:u.fps.value});
    if(u.color.checked)url.searchParams.set('rgb','1');
    u.link.href=url.href;
  }
  function resize(centre=false){
    const box=u.viewport;
    const w=box.clientWidth,h=box.clientHeight;
    const fx=(box.scrollLeft+w/2)/u.surface.offsetWidth,fy=(box.scrollTop+h/2)/u.surface.offsetHeight;
    // Measure without stale scrollbars; keep the backing raster untouched.
    u.surface.style.width=u.surface.style.height='0px';
    const ratio=window.devicePixelRatio || 1;
    scale=zoom || Math.min(box.clientWidth/layout.width,box.clientHeight/layout.height)*ratio;
    u.surface.style.width=Math.floor(layout.width*scale/ratio)+'px';
    u.surface.style.height=Math.floor(layout.height*scale/ratio)+'px';
    box.scrollLeft=(centre ? .5 : fx)*u.surface.offsetWidth-box.clientWidth/2;
    box.scrollTop=(centre ? .5 : fy)*u.surface.offsetHeight-box.clientHeight/2;
    u.resolution.textContent=layout.width+' × '+layout.height+' · '+(scale<1?'Reduced preview · zoom for all bits':scale.toFixed(2)+'× · '+(zoom?'drag to pan':'full raster'));
    u.fit.setAttribute('aria-pressed',!zoom);
    u.native.setAttribute('aria-pressed',zoom===1);
    u.minus.disabled=scale<=1;
    u.plus.disabled=scale>=64;
    inspect();
  }
  function inspect(){
    const x=selected%n,y=Math.floor(selected/n)%n,z=Math.floor(selected/(n*n));
    u.mark.hidden=!(pinned||hover);
    if(!u.mark.hidden){
      const [a,b]=layout.pixel(selected);
      u.mark.style.left=(100*(a+.5)/layout.width)+'%';
      u.mark.style.top=(100*(b+.5)/layout.height)+'%';
    }
    const slice=small.createImageData(n,n),p=new Uint32Array(slice.data.buffer);
    for(let i=0;i<p.length;i++)p[i]=mono[data[z*n*n+i]];
    if(pinned||hover)p[y*n+x]=rgb(255,123,53);
    small.putImageData(slice,0,0);
    u.depth.value=z;
    u.number.textContent=z+' / '+(n-1);
    u.position.textContent='X '+x+'   Y '+y+'   Z '+z+'\nBit '+data[selected]+' · +'+selected.toLocaleString('en-US');
    u.tip.textContent=pinned?'Pinned · click to release.':'Point to inspect a bit. Click to pin it across layouts.';
  }
  function render(){
    data=reel.at(index);
    const map=layout.map,nn=n*n;
    if(u.color.checked){
      for(let i=0;i<map.length;i++){
        const t=map[i];
        if(t===-1){pixels[i]=pad;continue}
        const b=Math.floor(t/n)+(t%n)*nn,c=Math.floor(t/nn)+(t%nn)*n;
        pixels[i]=palette[data[t]|data[b]<<1|data[c]<<2];
      }
    }else{
      for(let i=0;i<map.length;i++)pixels[i]=map[i]<0?pad:mono[data[map[i]]];
    }
    ctx.putImageData(image,0,0);
    if(document.activeElement!==u.index)u.index.value=index;
    u.prev.disabled=index===0n;
    const first=index*BigInt(n**3);
    u.range.textContent='Bits '+first.toLocaleString('en-US')+' – '+(first+BigInt(n**3)-1n).toLocaleString('en-US');
    share();
    inspect();
  }
  function arrange(){
    layout=stackFilm.layout(n,mode,+u.axis.value);
    const {cols,rows,block,width,height}=layout;
    u.film.width=width;u.film.height=height;
    image=ctx.createImageData(width,height);
    pixels=new Uint32Array(image.data.buffer);
    u.description.textContent={
      planes:'Lay out all '+n+' slices as a '+cols+' × '+rows+' sheet. Each square keeps its original neighbors within the slice.',
      weave:'Cut each plane into '+block+' × '+block+' patches. Group matching patches from every plane together. Edge patches can be smaller.',
      fibres:'At every position gather the '+n+' bits through the stack into a '+cols+' × '+rows+' tile. Each tile is one line through the cube.',
      address:'Deal alternating binary digits of the stack offset to screen X and Y. Each group of four successive bits makes a 2 × 2 square.'
    }[mode];
    if(width*height>n**3)u.description.textContent+=' Slate marks unused space.';
    u.axis.disabled=mode==='address';
    u.colorNote.hidden=!u.color.checked;
    for(const button of u.modes.children)button.setAttribute('aria-pressed',button.value===mode);
    zoom=0;
    render();
    resize(true);
  }
  function reset(){
    reel=stackFilm.reel(n);
    selected=Math.floor(n**3/2);
    u.size.value=n;
    const shift=stackFilm.shortShift(n);
    u.phase.textContent=shift===null?'No equivalent shift within ±1 frame':
      '1 stack ≡ '+(shift>0?'+':'')+shift+' bit'+(Math.abs(shift)===1?'':'s')+' of stream shift';
    u.volume.textContent=n+'³ · '+(n**3).toLocaleString('en-US')+' bits';
    u.depth.max=n-1;
    u.slice.width=u.slice.height=n;
    pinned=hover=false;
    for(const button of u.sizes.children)button.setAttribute('aria-pressed',+button.textContent===n);
    arrange();
  }
  function play(on){
    clearTimeout(timer);
    playing=on;
    u.play.textContent=on?'Pause':'Play';
    if(on)timer=setTimeout(tick,1000/+u.fps.value);
  }
  function tick(){
    if(!playing)return;
    const start=performance.now();
    index++;render();
    timer=setTimeout(tick,Math.max(1,1000/+u.fps.value-(performance.now()-start)));
  }
  function seek(k){play(false);index=k<0n?0n:k;u.index.value=index;render()}
  function setSize(v){if(validSize(v)&&v!==n){n=v;index=0n;reset()}}
  u.size.oninput=()=>setSize(u.size.valueAsNumber);
  u.size.onchange=()=>{u.size.value=n};
  for(const button of u.sizes.children)button.onclick=()=>setSize(+button.textContent);
  for(const button of u.modes.children)button.onclick=()=>{mode=button.value;arrange()};
  u.axis.onchange=arrange;
  u.color.onchange=()=>{u.colorNote.hidden=!u.color.checked;render()};
  u.index.onfocus=()=>play(false);
  u.index.onchange=()=>seek(/^\d+$/.test(u.index.value)?BigInt(u.index.value):index);
  u.index.onkeydown=e=>{if(e.key==='Enter')u.index.blur()};
  u.next.onclick=()=>seek(index+1n);
  u.prev.onclick=()=>seek(index-1n);
  u.start.onclick=()=>seek(0n);
  u.play.onclick=()=>play(!playing);
  u.fps.onchange=()=>{share();play(playing)};
  u.depth.oninput=()=>{selected=selected%(n*n)+Number(u.depth.value)*n*n;pinned=true;inspect()};
  u.fit.onclick=()=>{zoom=0;resize()};
  u.native.onclick=()=>{zoom=1;resize()};
  u.plus.onclick=()=>{zoom=Math.min(64,2**(Math.floor(Math.log2(scale))+1));resize()};
  u.minus.onclick=()=>{zoom=Math.max(1,2**(Math.ceil(Math.log2(scale))-1));resize()};
  function locate(e){
    const r=u.film.getBoundingClientRect();
    const x=Math.floor((e.clientX-r.left)*layout.width/r.width);
    const y=Math.floor((e.clientY-r.top)*layout.height/r.height);
    return x>=0&&y>=0&&x<layout.width&&y<layout.height?layout.map[x+y*layout.width]:-1;
  }
  u.film.onpointerdown=e=>{
    u.film.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,a:u.viewport.scrollLeft,b:u.viewport.scrollTop};
  };
  u.film.onpointermove=e=>{
    if(drag){
      const dx=drag.x-e.clientX,dy=drag.y-e.clientY;
      if(drag.moved||Math.hypot(dx,dy)>4){
        drag.moved=true;
        u.viewport.scrollLeft=drag.a+dx;u.viewport.scrollTop=drag.b+dy;
      }
    }else if(!pinned){
      const t=locate(e);hover=t>=0;if(hover)selected=t;inspect();
    }
  };
  u.film.onpointerup=e=>{
    if(drag&&!drag.moved){
      const t=locate(e);
      if(t>=0){pinned=!pinned;selected=t;hover=false;inspect()}
    }
    drag=null;
  };
  u.film.onpointercancel=()=>{drag=null};
  u.film.onpointerleave=()=>{hover=false;inspect()};
  function only(){document.body.classList.toggle('only');resize(true)}
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      if(document.body.classList.contains('only'))only();
      else{pinned=hover=false;inspect()}
      return;
    }
    if(e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,select'))return;
    if(e.code==='Space'){e.preventDefault();play(!playing)}
    if(e.key==='ArrowRight')seek(index+1n);
    if(e.key==='ArrowLeft')seek(index-1n);
    if(e.key.toLowerCase()==='f')only();
    if(/^[1-4]$/.test(e.key))u.modes.children[Number(e.key)-1].click();
  });
  window.addEventListener('resize',()=>resize());
  reset();
})();
