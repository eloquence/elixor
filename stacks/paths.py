"""Enumerate anchored closed Bonds paths present twice with a chosen lag."""
from lag import Ring,add
from collections import Counter
import sys

def shared(r,lag,limit=120):
    n=r.n
    step=(1,n-1,-n)
    offset=(0,1,n)
    path=[]
    used=set()
    hits=[]
    cuts=0
    def dfs(t,side,last,p):
        nonlocal cuts
        if not side and t==1 and path:
            hits.append((tuple(path),len(p)))
            return
        if t<1 or (t,side) in used:return
        if len(path)==limit:
            cuts+=1
            return
        used.add((t,side))
        for k in (range(3) if path else [0]):
            if k==last:continue
            u=t+(-1 if side else 1)*step[k]
            if u<1:continue
            i=(u if side else t)-offset[k]
            q=p.copy()
            if add(q,(r.mask(i),r.mask(i+lag))):
                path.append(i)
                dfs(u,1-side,k,q)
                path.pop()
        used.remove((t,side))
    dfs(1,0,-1,{})
    return hits,cuts
if __name__=='__main__':
    sys.setrecursionlimit(4000)
    for n in (63,127,255):
        found=set()
        r=Ring(n)
        for y in [-1,0,1]:
            for x in [-1,0,1]:
                lag=n**3+n*y+x
                hits,cuts=shared(r,lag,6*n)
                assert cuts==0, "unfinished search"
                found.update(a for a,b in hits)
                print(n,x,y,len(hits),cuts,Counter(len(a) for a,b in hits),flush=True)
        assert len(found)==11
