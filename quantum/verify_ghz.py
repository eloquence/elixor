"""Run from repository root with Node on PATH. Independent player and phase checks."""
import json
import subprocess
from itertools import combinations, product
from ghz import prepare, step, report, sectors

def player(n, sweeps):
    # Propagate each coherent input separately via the original classical player.
    js = """
    const {stream}=require('./circuits/model.js');
    const [n,h]=process.argv.slice(1).map(Number);
    const cols=[];
    for(let i=2;i<n;i+=3){
      const seed=new Uint8Array(n);
      seed[i]=1;
      cols.push([...stream(seed,n*(h+1)).slice(-n)]);
    }
    console.log(JSON.stringify(cols));
    """
    cols=json.loads(subprocess.check_output(['node','-e',js,str(n),str(sweeps)]))
    return [sum(v<<j for j,v in enumerate(row)) for row in zip(*cols)]

def apply(rows,w):
    return sum(((r&w).bit_count()%2)<<j for j,r in enumerate(rows))

def inverse(rows):
    # A row operation on an output is a CNOT within that observer's group.
    m=len(rows)
    aug=[r|(1<<(i+m)) for i,r in enumerate(rows)]
    for i in range(m):
        k=next(j for j in range(i,m) if aug[j]>>i&1)
        aug[i],aug[k]=aug[k],aug[i]
        for j in range(m):
            if j!=i and aug[j]>>i&1:
                aug[j]^=aug[i]
    return [v>>m for v in aug]

def peak(m):
    n=3*m
    rows=player(n,m)
    state=prepare(n,set(range(2,n,3)))
    for t in range(m*n):
        step(state,t%n)
    assert report(state,sectors(n))==(m,0,0,0,0)
    assert rows==[sum(((v>>(3*j+2))&1)<<j for j in range(m)) for v in state[0]]
    decoders=[]
    for group in sectors(n):
        block=[rows[i] for i in group]
        inv=inverse(block)
        decoders.append(inv)
        for j in range(m):
            assert apply(inv,apply(block,1<<j))==1<<j
        if m==83:
            # Enumerate differences by their support in this group.
            cols=[apply(rows,apply(inv,1<<j)) for j in range(m)]
            least=min(min(v.bit_count() for v in cols),
                      min((a^b).bit_count() for a,b in combinations(cols,2)),
                      min((a^b^c).bit_count() for a,b,c in combinations(cols,3)),
                      min((a^b^c^d).bit_count() for a,b,c,d in combinations(cols,4)))
            print('Minimum weight if this group differs in 1..4 places:',least)
            assert least==40
    if m==2:
        # Direct coherent evolution of all four components of the 6-qubit state.
        branches=set()
        for w in range(4):
            q=[(w>>(i//3))&1 if i%3==2 else 0 for i in range(n)]
            for t in range(m*n):
                i=t%n
                q[i]^=q[i-1]
            blocks=[sum(q[i]<<j for j,i in enumerate(p)) for p in sectors(n)]
            branches.add(tuple(apply(d,b) for d,b in zip(decoders,blocks)))
        assert branches=={(w,w,w) for w in range(4)}

def game():
    settings=['XXX','XYY','YXY','YYX']
    targets=[1,-1,-1,-1]
    # Born weights in eighths. X,Y outcome signs on |1> give sign and -i*sign.
    for s,target in zip(settings,targets):
        weights={}
        for signs in product([-1,1],repeat=3):
            phase=1
            parity=1
            for axis,v in zip(s,signs):
                phase*=v if axis=='X' else -1j*v
                parity*=v
            weights[signs]=((1+phase)*(1+phase).conjugate()).real/2
            assert weights[signs]==(2 if parity==target else 0)
        assert sum(weights.values())==8
        for i,j in combinations(range(3),2):
            for a,b in product([-1,1],repeat=2):
                assert sum(w for z,w in weights.items() if z[i]==a and z[j]==b)==2
    best=0
    for a,b,c in product(list(product([-1,1],repeat=2)),repeat=3):
        wins=sum(a['XY'.index(x)]*b['XY'.index(y)]*c['XY'.index(z)]==v
                 for (x,y,z),v in zip(settings,targets))
        best=max(best,wins)
    assert best==3
    print('GHZ game: coherent 4/4, local optimum 3/4, dephased X/Y 1/2.')

if __name__=='__main__':
    peak(2)
    peak(83)
    game()
