"""Exact tests for the two smallest circuits. Run with python3 -B supplements/persistence.py."""
from collections import Counter
from itertools import product

from survey import N, masks, rank, stream, dual, F

# Use H as independent variables. Leave room for negative displacements.
origin = 42000
basis = masks(N, 85000)
steps = (1, N-1, -N)
offsets = (0, 1, N)
neighbors = (-497, -250, -247, 247, 250, 497)


def h(i):
    assert 0 <= origin + i < len(basis)
    return basis[origin + i]


def s(i):
    return h(i) ^ h(i + 250)


def ones(rows):
    """Rank of constraints with right hand side one, or None if impossible."""
    r = rank(rows)
    return r if r == rank([2*v + 1 for v in rows]) else None


def cycles(node=(0, 0), seen=(), edges=()):
    """Least vertex is face zero. Choose X first to remove reversal."""
    if edges and node == (0, 0):
        if ones([s(i) for i, _ in edges]) is not None:
            yield edges
        return
    if node in seen or len(edges) == 12 or node[0] < 0:
        return
    t, side = node
    for k in range(3) if edges else (0,):
        if edges and edges[-1][1] == k:
            continue
        dest = t + (1 - 2*side)*steps[k]
        bit = (dest if side else t) - offsets[k]
        yield from cycles((dest, 1-side), seen + (node,), edges + ((bit, k),))


# Anchor at the smallest occupied bit, one before the first face.
shapes = sorted(tuple((i+1, k) for i, k in path) for path in cycles())
assert len(shapes) == 2 and all(len(path) == 12 for path in shapes)
bits = [[i for i, _ in path] for path in shapes]
centers = [{i + offsets[(k+2) % 3] for i, k in path} for path in shapes]
moves = (-247, 497)


def loop(j, a=0, read=s):
    return [read(i+a) for i in bits[j]]


def single(j):
    source = loop(j)
    assert ones(source) == 8
    allowed = {}
    for k, d in product(range(2), (0,) + neighbors):
        r = ones(source + loop(k, d, h))
        if r is not None:
            allowed[k, d] = r
    assert allowed == {(j, moves[j]): 11}
    target = loop(j, moves[j], h)
    # A contact's two other sides are complementary. Pick one free bit.
    free = {}
    for c in sorted(centers[j]):
        for i in (c, c-1, c-N):
            if rank(source + [s(i)]) > 8:
                free[c] = i
                break
    gate = (3, 1244)[j]
    assert len(free) == 3 and free[gate] == gate
    assert rank(source + [s(i) for i in free.values()] + [h(0), h(1)]) == 13
    # Compare affine systems, including the zeros. Neither phase bit
    # is inferred from the source and its three contact choices.
    rule = [2*v+1 for v in source] + [2*s(gate), 2*h(0)+1, 2*h(1)+1-j]
    assert rank(rule) == rank(rule + [2*v+1 for v in target]) == 11
    # Replay a matched pair. Hold the source, both phase bits and all
    # other contact choices fixed. Values elsewhere are unconstrained.
    cases = []
    for switch in (0, 1):
        fixed = [(v, 1) for v in source] + [(h(0), 1), (h(1), 1-j)]
        fixed += [(s(i), switch if c == gate else 0) for c, i in free.items()]
        interior = witness(fixed)
        b = bytearray(u ^ v for u, v in zip(interior, interior[250:]))
        assert dual(b)[:len(b)] == interior[:len(b)]
        assert all(b[origin+i] for i in bits[j])
        assert all(interior[origin+moves[j]+i] for i in bits[j]) == (switch == 0)
        cases.append({c: tuple(b[origin+c-i] for i in offsets) for c in centers[j]})
    assert {c for c in centers[j] if cases[0][c] != cases[1][c]} == {gate}
    print('AB'[j], bits[j], 'free centers', sorted(free), 'move', moves[j])


def witness(rows):
    """Solve (mask, value) constraints. Set free coordinates to zero."""
    pivots = {}
    for row, value in rows:
        while row:
            i = row.bit_length()-1
            if i not in pivots:
                pivots[i] = row, value
                break
            v, b = pivots[i]
            row ^= v
            value ^= b
        else:
            assert value == 0
    seed = 0
    for i, (v, b) in sorted(pivots.items()):
        seed |= (b ^ ((v & seed).bit_count() % 2)) << i
    return bytearray((seed & v).bit_count() % 2 for v in basis)


def runs(j):
    # Work backwards from the last loop at zero. At lag n the original
    # history is (1 + R^250)^n applied to this final one. The odd
    # binomial coefficients have indices that are submasks of n.
    rows = []
    for n in range(82):
        for i in bits[j]:
            v = 0
            for k in range(n+1):
                if k & n == k:
                    v ^= h(i - n*moves[j] + 250*k)
            rows.append(v)
        if n <= 80:
            assert ones(rows) == 8 + 3*n
            if n == 80:
                # Construct the earliest history, then replay forwards by
                # the independent inverse filter in survey.py.
                final = witness((v, 1) for v in rows)
                b = bytearray(final[i] ^ final[i+20000] ^ final[i+4000]
                              ^ final[i+16000] for i in range(65000))
                # 80 = 64 + 16, so (1 + R^250)^80 has four terms.
                start = origin - n*moves[j]
                print('initial 249 bits at anchor, low bit first',
                      hex(sum(b[start+i] << i for i in range(N))))
                for step in range(81):
                    a = start + step*moves[j]
                    assert all(b[a+i] for i in bits[j])
                    if step < 80:
                        b = dual(b[:65000])
                assert b[:65000] == final[:65000]
        else:
            assert rank(rows) == 249 and ones(rows) is None
    print('AB'[j], 'maximum steps 80, two seeds per final anchor')


def pair(j, k, d):
    source = loop(j) + loop(k, d)
    r = ones(source)
    if r is None:
        return None
    # Exclude two descriptions of the very same loop.
    if j == k and d == 0:
        return None
    x, y = loop(j, moves[j], h), loop(k, d + moves[k], h)
    return r, ones(source+x), ones(source+y), ones(source+x+y), ones(x+y)


def pairs():
    # A at 0, B at -6. The five operands would all be occupied.
    assert s(1) ^ s(250) ^ s(246) ^ h(748) ^ h(742) == 0
    assert pair(0, 1, -6) == (13, 16, 16, None, 16)
    for j, k in [(0, 0), (1, 1), (0, 1)]:
        print('AB'[j] + 'AB'[k], 'offset, source, first, second, joint, destinations')
        offsets = {a-b for a in centers[j] for b in centers[k]}
        for d in sorted(offsets):
            if j == k and d <= 0:
                continue
            result = pair(j, k, d)
            if result:
                print(d, *result)
                assert (result[3] is None) == (j != k)
        control = Counter(pair(j, k, d) for d in range(-1500, 1501)
                          if d not in offsets and (j != k or d > 0))
        print('noncontact: compatible, independent six extra constraints, joint impossible',
              sum(control.values()) - control[None], control[16, 19, 19, 22, 16],
              sum(v for r, v in control.items() if r and r[3] is None))


def observed(start):
    # Replay every complete minimal loop, including those whose smallest
    # bit lies one before the window. Extend H to include translated targets.
    b = stream(start-origin, 16*F+2*origin)
    interior = dual(b)
    result = []
    tracks = []
    for j in range(2):
        hit = moved = 0
        for a in range(origin-1, origin+16*F-996):
            if all(b[a+i] for i in bits[j]):
                hit += 1
                found = all(interior[a+moves[j]+i] for i in bits[j])
                expected = (not b[a+(3, 1244)[j]] and interior[a] and interior[a+1] == 1-j)
                assert found == expected
                moved += found
                if found:
                    tracks.append((j, a + moves[j]))
        result.append((hit, moved))
    print(start, 'observed (loops, translations)', result)
    counts = [len(tracks)]
    while tracks:
        assert len(counts) <= 80
        interior = dual(interior)
        tracks = [(j, a+moves[j]) for j, a in tracks
                  if all(interior[a+moves[j]+i] for i in bits[j])]
        counts.append(len(tracks))
    print('surviving each successive step', counts)
    return sum(count for count, _ in result)


if __name__ == '__main__':
    for j in range(2):
        single(j)
        runs(j)
    pairs()
    for start, count in zip((0, 64*F, 10**70), (3308, 4135, 7806)):
        assert observed(start) == count
