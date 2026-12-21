"""Finite polynomial certificates, independent of ring width."""
from lag import rank
from functools import reduce

def mul(a,b):
    v=0
    while b:
        if b&1:v^=a
        a<<=1
        b>>=1
    return v

def prod(*args):
    return reduce(mul,args,1)

def power(x,n):
    return prod(*([x]*n))

D=2
U=1^D
P=1^D^power(D,2)
Q=1^D^power(D,4)
F=prod(D,U,Q)
G=mul(P,P)
H=prod(D,D,U,G)
B=[(0,1),(0,2),(1,2),(1,3),(2,2),(3,1),(3,0),(4,-1),(3,-1),(2,-1),(1,0),(0,0)]
shape=[prod(power(U,4-y),power(D,3-x)) for y,x in B]
def node(k,i,j):
    s=prod(power(F,k-i-j),power(G,i),power(H,j))
    return [mul(s,x) for x in shape]

def reading(poly,index):
    return sum(int("1110100"[(index+j)%7]) for j in range(poly.bit_length())
               if poly>>j&1)%2

if __name__=='__main__':
    assert rank(shape)==8 and all(reading(p,0)==1 for p in shape)
    for name,F,G,H,step,width in [('stack',F,G,H,1,7),
                                  ('frame',prod(D,P),U,prod(D,D,U,U),5,4)]:
        for i in range(7):
            assert all(reading(p,i)==reading(1,i+step) for p in (F,G,H))
        for k in range(1,10):
            groups={(i,j):node(k,i,j) for i in range(k+1) for j in range(k+1-i)}
            full=rank(*groups.values())
            assert full==8+width*k
            corners=rank(groups[0,0],groups[k,0],groups[0,k])
            if k==2:assert corners==full
            for cond in (lambda i,j:i*j==0,lambda i,j:i==0 or i+j==k,lambda i,j:j==0 or i+j==k):
                assert rank(*(g for (i,j),g in groups.items() if cond(i,j)))==full
            print(name,k,full,corners)
