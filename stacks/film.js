// The first displayed frame starts with N ones, just like original 1L.
// For layout, rotate the three coordinates, never the history.
const stackFilm = (() => {
  const {seed,stream} = typeof module==='undefined' ? window : require('../circuits/model.js');
  function layout(n,mode,axis) {
    const length=n**3;
    const cols=Math.ceil(Math.sqrt(n)), rows=Math.ceil(n/cols);
    const block=mode==='planes'?n:mode==='fibres'?1:Math.round(Math.sqrt(n));
    const bits=Math.ceil(Math.log2(length));
    const address=mode==='address';
    const width=address?2**Math.ceil(bits/2):cols*n;
    const height=address?2**Math.floor(bits/2):rows*n;
    // Stretch each run of b pixels into a run of 'copies' blocks.
    // The final run may be shorter, including for prime ring sizes.
    function woven(c,copies) {
      const first=Math.floor(c/block)*block;
      return first*copies+c-first;
    }
    function run(c) {return Math.min(block,n-Math.floor(c/block)*block)}
    function tile(c,b,copies) {
      return woven(c,copies)+b*run(c);
    }
    function spread(v) {
      v=(v|v<<8)&0x00ff00ff;
      v=(v|v<<4)&0x0f0f0f0f;
      v=(v|v<<2)&0x33333333;
      return (v|v<<1)&0x55555555;
    }
    function compact(v) {
      v&=0x55555555;
      v=(v|v>>>1)&0x33333333;
      v=(v|v>>>2)&0x0f0f0f0f;
      v=(v|v>>>4)&0x00ff00ff;
      return (v|v>>>8)&0xffff;
    }
    // pixel index -> canonical stream offset, -1 for unused space.
    const map=new Int32Array(width*height).fill(-1);
    const strides=[1,n,n*n,1,n], [a,b,c]=strides.slice(axis,axis+3);
    if(address){
      for(let t=0;t<length;t++) map[compact(t)+width*compact(t>>>1)]=t;
    }else{
      const px=Array.from({length:cols},(_,i)=>Int32Array.from({length:n},(_,x)=>tile(x,i,cols)));
      for(let z=0;z<n;z++){
        const xs=px[z%cols];
        for(let y=0;y<n;y++){
          const base=width*tile(y,Math.floor(z/cols),rows);
          let offset=z*c+y*b;
          for(let x=0;x<n;x++,offset+=a)map[base+xs[x]]=offset;
        }
      }
    }
    function pixel(t) {
      if(address)return [compact(t),compact(t>>>1)];
      const x=Math.floor(t/a)%n,y=Math.floor(t/b)%n,z=Math.floor(t/c)%n;
      return [tile(x,z%cols,cols),tile(y,Math.floor(z/cols),rows)];
    }
    return {map,pixel,width,height,cols,rows,block};
  }
  function reel(n) {
    const length=n**3;
    let data=new Uint8Array(length),current=null;
    function at(index){
      if(current===index)return data;
      if(current!==null&&index===current+1n){
        let prior=data[length-1];
        for(let i=0;i<n;i++) data[i]=prior^=data[length-n+i];
        for(let i=n;i<length;i++)data[i]=data[i-1]^data[i-n];
      }else{
        const row=index===0n?Array(n).fill(1):seed(n,index*BigInt(length));
        data=stream(row,length);
      }
      current=index;
      return data;
    }
    return {at};
  }
  // Compare the entire ring, not an image similarity. An N-one run
  // fixes this orbit's origin. Look for its nearest return around N^3.
  function shortShift(n){
    const f=n*n;
    const window=stream(seed(n,BigInt(n**3-f)),2*f+n);
    let count=0,best=null;
    for(let i=0;i<window.length;i++){
      count=window[i]?count+1:0;
      if(count===n){
        const displacement=f-(i+1-n);
        if(best===null||Math.abs(displacement)<Math.abs(best))best=displacement;
      }
    }
    return best;
  }
  return {layout,reel,shortShift};
})();
if(typeof module!=='undefined')module.exports=stackFilm;
