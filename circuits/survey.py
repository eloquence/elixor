"""Reproduce the event search and trace complete circuits, without a renderer."""
from collections import Counter
from itertools import product

N=249
F=N*N

def masks(n,length):
    a=[1<<i for i in range(n)]
    for i in range(n,length): a.append(a[i-1]^a[i-n])
    return a

def rank(rows):
    pivots={}
    for v in rows:
        while v:
            i=v.bit_length()
            if i not in pivots:
                pivots[i]=v
                break
            v^=pivots[i]
    return len(pivots)

def search(n):
    limit=2*n*n
    m=masks(n,limit+n+1)
    addresses={v:i for i,v in enumerate(m)}
    assert len(addresses)==len(m)
    # Independent pairs have no common port. A dependence across
    # three such faces must take exactly one nonzero mask from each.
    # Translate the earliest of these three bits to zero.
    triples=[(0,i,addresses[v^1]) for i,v in enumerate(m) if 0<i<addresses.get(v^1,0)]
    placements=set()
    for tri in triples:
        for delta in product((0,1,n),repeat=3):
            a,b,c=sorted(i+d for i,d in zip(tri,delta))
            if c-a>limit or {b-a,c-a,c-b}&{0,1,n-1,n}:continue
            placements.add((b-a,c-a))
    for label in [(0,1),(1,0),(1,1)]:
        counts=Counter()
        possible=[]
        for b,c in placements:
            v=[m[n+t-d] for t in (0,b,c) for d in (0,1)]
            r=rank(v)
            ok=rank([2*w+label[i%2] for i,w in enumerate(v)])==r
            counts[r,ok]+=1
            if ok:possible.append((b,c))
        # Unit steps use the three edge directions of the triangular film.
        close={x+n*y for x in range(-2,3) for y in range(-2,3) if abs(x+y)<=2}
        shortest=sorted((b,c) for b,c in possible if {b,c,c-b}<=close)
        print(n,label,counts,shortest)
        assert shortest==[(n-2,2*n-1),(n+1,2*n-1)]

def stream(t,length):
    def product(a,b):
        c=0
        while b:
            if b&1:c^=a
            a<<=1
            if a>>N:a^=(1<<N)|3
            b>>=1
        return c
    x=(1<<(N-1))|1 if t>=0 else 2
    p=1
    k=abs(t)
    while k:
        if k&1:p=product(p,x)
        k>>=1
        x=product(x,x)
    bits=bytearray()
    v=0
    for j in range(N):
        v^=p>>j&1
        bits.append(v)
    for _ in range(length-N):bits.append(bits[-1]^bits[-N])
    return bits

def dual(bits):
    # S[t] = H[t] XOR H[t+N+1]. Multiplying by (1+B) gives
    # H[t-1]+H[t]+H[t+1] = S[t-1]+S[t].
    answers=[]
    for a,b in product((0,1),repeat=2):
        h=bytearray([a,b])
        for i in range(1,N-1):
            h.append(h[i-1]^h[i]^bits[i-1]^bits[i])
        for i in range(N,2*N+1):h.append(h[i-1]^h[i-N])
        if all(h[i]^h[i+N+1]==bits[i] for i in range(N)):
            answers.append(h)
    assert len(answers)==1
    h=answers[0]
    for i in range(len(h),len(bits)+N+1):h.append(h[i-1]^h[i-N])
    return h

def trace(start,length):
    bits=stream(start-N,length+N)
    h=dual(bits)
    for i in range(N,len(bits)):
        a,b,c=h[i-1],h[i-N+1],h[i+N]
        assert (b^c,a^c,a^b)==(bits[i],bits[i-1],bits[i-N])
    seen=bytearray(2*length)
    counts=Counter()
    longest={}
    for i in range(2*length):
        if seen[i]:continue
        j=i
        prev=-1
        turns=size=0
        end=0
        while 0<=j<2*length and not seen[j]:
            seen[j]=1
            t,u=divmod(j,2)
            end=max(t,end)
            for k,d in enumerate((1,N-1,-N)):
                if k==prev:continue
                addr=t-(d if u else 0)-(0,1,N)[k]
                if bits[addr+N]:
                    prev=k
                    turns+=(-2 if k==0 else 1)*(1-2*u)
                    j=2*(t+d*(1-2*u))+1-u
                    size+=1
                    break
            else:break
        if size and j==i:
            assert size%2==0 and turns%(3*(2*N-1))==0
            winding=abs(turns)//(3*(2*N-1))
            counts[winding]+=1
            example=(size//2,i//2,end)
            longest[winding]=max(example,longest.get(winding,()))
    print(start,'closed circuits by absolute winding',counts,'longest (events on one sheet, first, last)',longest)

if __name__=='__main__':
    for n in (31,127,249,250,251):search(n)
    for start in (0,64*F,10**70):trace(start,16*F)
