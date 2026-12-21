"""Exact CHSH survey of fixed triangle marks in the first post-seed frame.

S[0]=x and S[1]=y are independent choices. Every other bit of the
starting ring is independently fair. No sampling or dropped outcomes.
Run with python3 quantum/bell.py.
"""
from collections import Counter, defaultdict
from itertools import combinations


def masks(n, length):
    cols = [1 << i for i in range(n)]
    for i in range(n, length):
        cols.append(cols[i-1] ^ cols[i-n])
    return cols


def spectrum(a, m, b):
    # Twice the Walsh coefficients of (-1)^(m + ab).
    return ((m, 1), (m^a, 1), (m^b, 1), (m^a^b, -1))


def triples(n):
    stop = n+n*n
    for d in (1 << k for k in range(n.bit_length())):
        for i in range(n, stop-2*d):
            yield i, d


def survey(n):
    cols = masks(n, n+n*n)
    probes = []
    bins = defaultdict(list)
    hist, best = Counter(), Counter()
    example = None
    high = -1
    for i, d in triples(n):
        terms = spectrum(cols[i], cols[i+d], cols[i+2*d])
        # Exact per-output balance at every x,y iff no character is
        # supported entirely on those two inputs (distinct masks).
        assert len(set(t for t,_ in terms)) == 4
        if any(t < 4 for t,_ in terms):
            continue

        # Multiply the two spectra. Equal free-bit masks cancel. Every
        # unequal pair averages to zero. Accumulate by remaining x,y mask.
        delta = {}
        for t, sign in terms:
            for j, v, b in bins[t >> 2]:
                if j not in delta:
                    delta[j] = [0,0,0,0]
                delta[j][(t & 3)^v] += sign*b
        # E[(-1)^(xy+ux+vy)] = (-1)^(uv)/2, giving ±1/16 per term
        # in the win probability. A local output flip XORs a mask
        # into the argument and/or changes the overall sign.
        untouched = len(probes)-len(delta)
        hist[8] += untouched
        best[8] += untouched
        for j, v in delta.items():
            total = sum(v)
            hist[8+total-2*v[3]] += 1
            score = 8+max(abs(total-2*min(v)), abs(total-2*max(v)))
            best[score] += 1
            if score > high:
                high = score
                example = probes[j], (i,d)
        for t, sign in terms:
            bins[t >> 2].append((len(probes), t & 3, sign))
        probes.append((i,d))

    count = len(probes)*(len(probes)-1)//2
    print(n, len(probes), 'balanced probes,', count, 'unordered pairs')
    print('wins / 16', sorted(hist.items()))
    print('best with local flips / 16', sorted(best.items()), 'example', example)
    assert sum(hist.values()) == sum(best.values()) == count
    return hist, best


def brute(n):
    # Independent reference, direct recurrence and all eight XOR relabelings.
    outputs = defaultdict(list)
    for k in range(1 << n):
        s = [(k >> j) & 1 for j in range(n)]
        for j in range(n,n+n*n):
            s.append(s[j-1]^s[j-n])
        for i,d in triples(n):
            outputs[i,d].append(s[i+d]^(s[i]&s[i+2*d]))
    balanced = [v for v in outputs.values() if all(sum(v[r::4]) == 1 << (n-3) for r in range(4))]
    hist, best = Counter(), Counter()
    for a,b in combinations(balanced,2):
        scores = []
        for mask in range(4):
            wins = sum((u^v^((mask&k).bit_count()%2)) == ((k&3)==3)
                       for k,(u,v) in enumerate(zip(a,b)))
            scores.append(16*wins//(1<<n))
        hist[scores[0]] += 1
        best[max(max(scores),16-min(scores))] += 1
    return hist, best


if __name__ == '__main__':
    assert survey(6) == brute(6)
    hist, best = survey(249)
    assert max(best) <= 12
