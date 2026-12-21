# Triangles of molecules in the ordinary 1L movie

One stack is N frames, hence N³ consecutive bits. We never reset the
ring, take interiors, join loose ends or refold a path at a boundary.
All addresses are zero based. A molecule is the anchored, oriented
Bonds circuit of [NOTES.md](../NOTES.md#tracing-the-path). Its anchor
is one less than its earliest vertex address. An occurrence at a later
address establishes a translated copy. Identity over time is an open
question.

## Watch the raw stream

[Open the player](index.html). Start from the first row of N ones.
Each tick advances exactly N³ bits. The four layouts are reversible
permutations, with unused cells in slate. Nothing from the circuit
search below is drawn. One channel suffices to recover the stack even
when RGB is enabled.

- **Planes** keeps every slice intact.
- **Weave** puts the same patch of each slice together.
- **Fibres** puts an entire line through the cube at each position.
- **Quadrants** separates even and odd digits of the binary stream
  offset into screen coordinates. It ignores the cube's axes.

Switch with 1–4, step with the arrows, play with Space, or use F for
the film alone. Pin a bit to track its coordinates through a reordering.
The default is 25, which tiles exactly. See also [64](index.html?n=64&view=fibres)
and [65](index.html?n=65&view=fibres). At 64 a stack is equivalent
to a forward shift of 64 bits, at 65 to a backward shift of one bit.
The player checks for such coincidences within ±N² bits by matching
a full N-bit state. Compare 63, where the check finds no such shift.

Run `node stacks/film.test.cjs` to check layout coverage, address
inversion, stack boundaries and phase. The spike accepts N from 3
through 256. At 249 it draws all 15,438,249 bits. Fit may shrink the
canvas for display. Switch to 1:1 and drag for individual pixels.

## Molecular investigation · A six-molecule example

In the all-ones movie at N=63, look in frame 38 of three successive
stacks. Coordinates below are (column, row) of the smallest occupied
bit of the 12-edge type B.

| Stack | Anchors within frame 38 |
|---:|---|
| 10 | (30,19) |
| 11 | (29,18), (31,19) |
| 12 | (28,17), (30,18), (32,19) |

The two directions per step are (−1,−1) and (+1,0). **Knowing only
the top and the two outer bottom molecules forces the other three.**
Those corners impose 22 independent conditions on 63 seed bits.
All 2^41 compatible seeds contain the six occurrences. The actual
movie begins this example at bit 2,652,519. The path finder returns
the same 12 ports, 020210102121, at each anchor. Examples also start
at 15,237,833 for N=127 and 17,807,364 for N=255.

## How specific is this to N frames?

For each depth h from 1 to 2N, take each of the two minimal shapes
A,B and all 36 unordered pairs of different displacements from
the nine (x,y) in {−1,0,1}². Write a and b for the two resulting
lags hN²+x+Ny. Test whether the three placements 0, 2a, 2b are
consistent and force the placements a, b, a+b. This is a linear
system with one required one per occupied edge. The two-port rule
then fixes the exits. We use exact integer elimination over GF(2).

At each of 31, 63, 127 and 255 the following were the **only** hits.

| Depth | Shape | Directions | Corner rank |
|---:|---|---|---:|
| 1 | B | (−1,−1), (+1,0) | 16 |
| 2 | A | (−1,−1), (0,+1) | 16 |
| N | B | (−1,−1), (+1,0) | 22 |
| N+2 | A | (0,−1), (+1,+1) | 18 |

The same B completion therefore occurs at **one frame and one stack**.
At 249 none of the 35,856 tests passed. At 7, a 343-bit stack spans
over two periods of the 127-bit stream. The large-size pattern should
not be extrapolated to that ring.

For pairwise tests of A and B including mixed types, departures from
independence under uniform seeds occurred only at depths 1,2,3 and
N−1 through N+3 for the four sizes above. At N=249 every tested pair
was independent. This concerns these offsets and shapes only.

## Which shapes can repeat?

For N=63,127,255 we also enumerated all **exact** copies one stack
apart at the nine local offsets. Start at the least vertex, necessarily
a face with only X and Y available. Follow X first. Branch over both
possible next ports, requiring each occupied edge in both copies.
Reject repeated vertices except closure, addresses below the start,
and inconsistent linear systems. All branches closed or failed
before the safety limit of 6N edges. This tests all seeds. It allows
a path to cross the chosen display seam. The resulting paths are
short enough to place away from seams.

| Direction | Possible lengths in edges, with multiplicity |
|---|---|
| (−1,−1) | 12 |
| (+1,−1) | 16, 16 |
| (0,0) | 16, 16 |
| (+1,0) | 12, 12, 36, 36 |
| (0,+1) | 16, 20 |
| (+1,+1) | 12, 24 |
| Other three | none |

This is 13 shape and displacement combinations involving 11 distinct
paths. Only the two 12-edge types have two possible directions each.
A cannot take both in the same history. B can. None of this restricts
larger displacements, changed shapes or the appearance of new paths.

## The exact rule for B triangles

Let N+1 be a power of two, N ≥ 31. Put a=N³+1 and b=N³−N−1.
A triangle of k+1 rows consists of B at every t+ia+jb with
i,j ≥ 0 and i+j ≤ k. Work on the unrolled stream, or choose t
away from the frame seams. The following descriptions are equivalent.

1. The full triangle occurs.
2. Any specified two complete sides occur.
3. Starting at address t+4N+3+k(1+N+N(N+1)²), read **backwards**
   for 8+7k bits. Bit l must equal w[(l−k) mod 7], where w=1110100.

For k=2, just the corners suffice. For k=3 and N≥31 the corner
rank is 24 while the triangle has rank 29. Three corners alone
do not force arbitrarily large triangles.

### Derivation

Let D step backward one bit, U=1+D=D^N and q=N+1. All polynomial
coefficients are binary. A B edge offset yN+x contributes the
operator D^(−x) U^(−y). Multiply all twelve by D³U⁴, moving the
reading origin ahead by 4N+3. The resulting polynomials have degree
at most seven and span all eight dimensions. Applying them to the
backward word 11101001 gives twelve ones. This is a direct finite
check in identity.py.

Now D^q=D+D². Squaring by powers of two gives

    P = U^q    = 1+D+D²
    Q = U^(q²) = 1+D+D⁴
    F = D U Q            = D^(1+N+Nq²)
    G = P²               = F D^(−a)
    H = D² U G           = F D^(−b).

Move the common origin forward by k times the exponent of F.
At node (i,j), the eight-dimensional B test now carries the factor
F^(k−i−j) G^i H^j. Each of F,G,H acts on the periodic word w by
advancing the word index by one, as checked on its seven residues.
The prescribed word therefore satisfies every test.

For uniqueness, two sides meeting at a corner correspond to products
using only Z,X or only Z,Y, with Z,X,Y a permutation of F,G,H.
At k=0 the span contains every polynomial through degree seven.
Inductively those products containing Z span Z times every polynomial
through degree 7k. The two other endpoints supply X^k and Y^k times
every polynomial through degree seven. These span the missing
residues modulo Z because gcd(Z,X^k,Y^k)=1 and deg Z ≤ 7. If deg Z
is below seven, one of the endpoints uses H of degree seven. Its
multiples with multipliers of degrees deg Z+1 through 7 first
eliminate the high degrees above 7k+deg Z. Multipliers below deg Z
still suffice for the residues. Thus the span is all polynomials
through degree 7k+7. For the special three-corner test, direct
elimination at k=2 gives the same dimension 22.

### The same word at two clocks

At one **frame** per step, use a=N²+1 and b=N²−N−1. Use the same
base word and replace the three multipliers by

    F = D P = D^(1+Nq),     G = U,     H = D² U².

These act on w by advancing five positions rather than one. The maximum
degree is now four and the three still have no common factor. The same
span proof applies with degree bound 7+4k, using the endpoint of degree
four to remove high terms and then taking residues modulo Z. The origin
is t+4N+3+k(1+Nq), the word length is 8+4k and the phase is l−5k.
The corner test at k=2 gives rank 16. Thus the frame and stack clocks
share a concrete rule, with different costs in seed bits. This is a
condition on one family of occurrences. It does not supply a closed
update for a whole population of molecules.

### Duration

An 8+7k bit word of length at most N leaves exactly N−8−7k seed
bits free. Longer words must satisfy w[l+N−k]=w[l−k]+w[l+1−k]
throughout the excess, with indices modulo seven. The first failure
rules out the triangle and all larger ones since each contains a
smaller triangle. This gives the following exact maxima, attainable
by choosing a compatible seed. They are not frequencies in the movie.

| N | Stacks | Molecules | Free seed bits at maximum |
|---:|---:|---:|---:|
| 31 | 4 | 10 | 2 |
| 63 | 8 | 36 | 6 |
| 127 | 18 | 171 | 0 |
| 255 | 36 | 666 | 2 |
| 511 | 73 | 2,701 | 0 |
| 1,023 | 146 | 10,731 | 0 |

## Reproduce from the repository root

    node stacks/check.cjs
    node stacks/witness.cjs
    python3 -B stacks/lag.py
    python3 -B stacks/paths.py
    python3 -B stacks/identity.py
    python3 -B stacks/triangles.py

The scripts respectively check the original shift, scan 100 million
starting addresses per size for three-row examples, scan pair lags,
enumerate shared paths, check polynomial ranks and test completions
and maximum sizes. census.cjs is an optional sample of the actual
film, e.g. node stacks/census.cjs 63 8000000. It groups circuits up
to 120 edges by port sequence and does not enter the proof.
