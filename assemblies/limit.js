// A finite exact patch of the nested limit, with no helical seam.
// Bits in a row run from x=-2Q to x=Q-2. Only the triangle is valid.
function limitField(q) {
  if(q<16 || !Number.isInteger(Math.log2(q)/2)) throw Error('Expected a power of four');
  const stride=Math.ceil(3*q/32), bits=new Uint32Array(3*q*stride);
  const words=['100010','100111','010111'];
  for(let i=0;i<3*q;i++) {
    const x=i-2*q;
    bits[i>>>5]|=Number(words[Math.floor(i/q)][(x%6+6)%6])<<(i&31);
  }
  for(let r=1;r<3*q;r++) {
    const begin=(r-1)*stride+(r>>>5);
    let carry=(r&31)===0 ? bits[begin-1]>>>31 : 0;
    for(let i=begin;i<r*stride;i++) {
      const w=bits[i];
      bits[i+stride]=w^(w<<1)^carry;
      carry=w>>>31;
    }
  }
  const dx=[0,1,0],dy=[0,0,1];
  function inside(x,y) {return x<=q-2 && y<=q+1 && x+y>=1-q;}
  function bit(x,y) {
    if(!inside(x,y)) throw Error('Outside the common triangle');
    return bits[(q+1-y)*stride+((x+2*q)>>>5)]>>>((x+2*q)&31)&1;
  }
  // The sites here carry the original assembly's invariant x+2y+k = 2 mod 3.
  function walk(x,y,k,first,second,visit) {
    const a=x,b=y,p=k;
    let length=0;
    if(!bit(x,y) || (x+2*y+k-2)%3) throw Error('Invalid start');
    do {
      visit(x,y,k,length);
      const c=length%2?second:first;
      length++;
      const h=(k+c)%3, u=x+dx[h],v=y+dy[h];
      if(!inside(u,v)||u+v<2-q) return {length,closed:false,x,y,k};
      k=(k+1)%3;
      const j=(k+c)%3;
      if(!bit(u-dx[j],v-dy[j])) k=(k+1)%3;
      x=u-dx[(k+c)%3]; y=v-dy[(k+c)%3];
    } while(x!==a||y!==b||k!==p);
    return {length,closed:true};
  }
  return {bit,walk,inside,stride};
}
if(typeof module!=='undefined') module.exports={limitField};
