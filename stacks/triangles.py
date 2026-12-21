"""Enumerate two-step completions, check arbitrary height via the word law."""
from itertools import combinations
from lag import Ring, rank

def survey(n):
    r = Ring(n)
    found = []
    for h in range(1,2*n+1):
        choices = [(x,y,h*n*n+x+n*y) for x in (-1,0,1) for y in (-1,0,1)]
        for label in ('A','B'):
            shape = getattr(r,label)
            for (x,y,a),(z,w,b) in combinations(choices,2):
                corners = [r.rows(shape,i) for i in (0,2*a,2*b)]
                k = rank(*corners)
                if k>0 and rank(*corners,*(r.rows(shape,j) for j in (a,b,a+b)))==k:
                    found.append((h,label,(x,y),(z,w),k))
    print(n,found,flush=True)
    r.mask.cache_clear()
    r.rows.cache_clear()

def constraints(r,k):
    n = r.n
    a,b = n**3+1,n**3-n-1
    return {(i,j):r.rows(r.B,i*a+j*b) for i in range(k+1) for j in range(k-i+1)}

def word(n,k):
    w='1110100'
    return [int(w[(j-k)%7]) for j in range(8+7*k)]

def possible(n,k):
    s=word(n,k)
    return all(s[j+n]==s[j]^s[j+1] for j in range(len(s)-n))

def check(n):
    k=(n-8)//7
    while possible(n,k+1):
        k+=1
    print('N, largest row count, molecules, free bits:',n,k+1,(k+1)*(k+2)//2,max(0,n-8-7*k))
    if n>255:return
    r=Ring(n)
    for d in (2,k,k+1):
        groups=constraints(r,d)
        full=rank(*groups.values())
        assert full==(min(n,7*d+8) if possible(n,d) else -1)
        if d==2:
            assert rank(groups[0,0],groups[0,d],groups[d,0])==full
        for cond in (lambda i,j:i*j==0,lambda i,j:i==0 or i+j==d,lambda i,j:j==0 or i+j==d):
            assert rank(*(g for (i,j),g in groups.items() if cond(i,j)))==full
        if full>0:
            end=4*n+3+d*(1+n+n*(n+1)**2)
            w=word(n,d)
            mask=sum(v<<i for i,v in enumerate(w[:n]))
            assert all((r.mask(t-end)&mask).bit_count()%2 for i,j in groups
                       for t in (i*(n**3+1)+j*(n**3-n-1)+s for s in r.B))
    r.mask.cache_clear()
    r.rows.cache_clear()

if __name__=='__main__':
    for n in (31,63,127,249,255):survey(n)
    for n in (31,63,127,255,511,1023):check(n)
