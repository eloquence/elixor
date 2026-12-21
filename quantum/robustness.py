"""Enumerate all deterministic binary joint responses to x,y and one
hidden bit r. A response is four 2-bit words per value of r. Both
wings may depend on both settings. No locality assumption in the scan.
"""
from collections import Counter
from itertools import product


def response(code):
    a, b = zip(*(divmod((code >> (2*i)) & 3, 2) for i in range(4)))
    wins = sum((u^v) == (i == 3) for i,(u,v) in enumerate(zip(a,b)))
    # Difference in probability of outcome 1 when the remote setting
    # changes, conditional on each local setting and on fixed r.
    return wins, (a[0]-a[1], a[2]-a[3], b[0]-b[2], b[1]-b[3])


def enumerate_tables():
    nominal, robust = Counter(), Counter()
    for (w0,d0),(w1,d1) in product(map(response,range(256)),repeat=2):
        if any(u+v for u,v in zip(d0,d1)):
            continue
        nominal[w0+w1] += 1
        # Compare with P(r=1)=51/100. This detects any nonzero slope.
        if all(49*u+51*v==0 for u,v in zip(d0,d1)):
            robust[w0+w1] += 1
    print('Non-signalling at 50%, wins out of 8:', sorted(nominal.items()))
    print('Also non-signalling at 51%:', sorted(robust.items()))
    assert max(nominal)==8 and max(robust)==6 and sum(robust.values())==16**2


if __name__ == '__main__':
    enumerate_tables()
