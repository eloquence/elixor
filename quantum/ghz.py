"""Coherent 1L on a physical ring. No state vector needed for large N."""


def basis(rows):
    pivots = {}
    for v in rows:
        while v:
            k = v.bit_length()
            if k not in pivots:
                pivots[k] = v
                break
            v ^= pivots[k]
    return list(pivots.values())

def meet(a,b):
    # Tag rows of A by their actual vectors, rows of B by zero.
    pivots = {}
    for rows, tag in ((a,True),(b,False)):
        for v in rows:
            w = v if tag else 0
            while v:
                k = v.bit_length()
                if k not in pivots:
                    pivots[k] = v,w
                    break
                x,y = pivots[k]
                v ^= x
                w ^= y
            else:
                if w:
                    yield w

def sectors(n, stripes=False):
    assert n%3==0
    m = n//3
    return [range(i,n,3) if stripes else range(i*m,(i+1)*m) for i in range(3)]

def prepare(n, plus):
    return ([1<<i if i in plus else 0 for i in range(n)],
            [0 if i in plus else 1<<i for i in range(n)])

def step(state,i):
    x,z = state
    x[i] ^= x[i-1]
    z[i-1] ^= z[i]

def report(state,parts):
    g = []
    ranks = [0]*3
    for rows in state:
        a,b,c = [basis(rows[i] for i in p) for p in parts]
        g.append(sum(1 for _ in meet(meet(a,b),c)))
        for j,r in enumerate((a,b,c)):
            ranks[j] += len(r)
    ent = [r-len(p) for r,p in zip(ranks,parts)]
    pairs = [(sum(ent)-2*s-sum(g))//2 for s in ent]
    assert all(2*e+sum(g)==sum(ent)-2*s and e>=0 for e,s in zip(pairs,ent))
    return (*g,*pairs)

def scan(n, offset):
    """Only gates across cuts can change the yield under group-local decoding."""
    m = n//3
    state = prepare(n,set(range(offset,n,3)))
    parts = sectors(n)
    hits = []
    for t in range(n*n):
        if t%m == 0:
            g,h,*pairs = report(state,parts)
            if g+h == m:
                hits.append(t//m-1)
            if n==249 and offset==2 and t%n==0 and t//n in (0,40,41,60,82,83,84,125,200):
                print('sweep, GHZ, Bell pairs:',t//n,g+h,sum(pairs))
        step(state,t%n)
    if sum(report(state,parts)[:2])==m:
        hits.append(n*n//m-1)
    print('N, offset, maximum intervals (start inclusive, end exclusive):',
          n,offset,[(1+t*m,(t+1)*m+1) for t in hits])

if __name__=='__main__':
    for n in (63,249,255):
        for offset in range(3):
            scan(n,offset)
