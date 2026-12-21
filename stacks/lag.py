"""Binary masks for displacements in the original unrolled 1L stream."""
from functools import cache
from collections import Counter

class Ring:
    def __init__(self,n):
        self.n=n
        self.top=1<<(n-1)
        self.A=(1,2,n+1,2*n+1,3*n,4*n-1,3*n-1,3*n-2,2*n-2,n-2,n-1,0)
        self.B=(1,2,n+2,n+3,2*n+2,3*n+1,3*n,4*n-1,3*n-1,2*n-1,n,0)
    def advance(self,v):
        return (v>>1)^((self.top|1) if v&1 else 0)
    def product(self,v,w):
        # Polynomial basis in backward shift D, D^N = 1+D.
        z=0
        while w:
            if w&1:z^=v
            v=(v<<1)^((2*self.top|3) if v&self.top else 0)
            w>>=1
        return z
    @cache
    def mask(self,t):
        if not t:return 1
        if t==-1:return 2
        if t<0:return self.product(self.mask(t//2),self.mask(t-t//2))
        if t%2:return self.advance(self.mask(t-1))
        v=self.mask(t//2)
        return self.product(v,v)
    @cache
    def rows(self,shape,t):
        return tuple(self.mask(t+i) for i in shape)
    def run(self,shape,lag,limit):
        p={}
        out=[]
        for i in range(limit):
            if not add(p,self.rows(shape,lag*i)):break
            out.append(len(p))

        return out

def add(p,rows):
    for v in rows:
        k=(v<<1)|1
        while k>1:
            j=k.bit_length()
            if j not in p:
                p[j]=k
                break
            k^=p[j]
        if k==1:return False
    return True

def rank(*groups):
    p={}
    return len(p) if all(add(p,g) for g in groups) else -1

def screen(n):
    r=Ring(n)
    out={}
    for h in range(1,2*n+1):
        table={}
        for dx in [-1,0,1]:
            for dy in [-1,0,1]:
                lag=h*n*n+dx+n*dy
                for a in 'AB':
                    first=r.rows(getattr(r,a),0)
                    for b in 'AB':
                        table[a+b,dx,dy]=rank(first,r.rows(getattr(r,b),lag))
        out[h]=table
    return r,out
if __name__=='__main__':
    for n in (31,63,127,249,255):
        r,out=screen(n)
        print(n,'nonindependent',sum(any(v!=16 for v in row.values()) for row in out.values()))
        print('depths', [h for h,t in out.items() if any(v!=16 for v in t.values())])
        for h in [n-1,n,n+1]:
            print(h,Counter(out[h].values()))
        print('B diagonal',r.run(r.B,n**3-n-1,n))
