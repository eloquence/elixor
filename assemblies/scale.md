# The common triangle

Let Q be a power of four at least 16, N = Q − 1 and S the unrolled
all-ones history with S[0] through S[N−1] equal to one. Write

    F_Q(x,y) = S[N² + x + Ny].

Then F_Q and F_4Q agree throughout the integer triangle

    x ≤ N−1,    y ≤ Q+1,    x+y ≥ −N.

This statement concerns bits. It does not assume anything about which
circuits close or how far they extend outside the triangle.

## Proof

Let B shift the bit index back by one. The rule says B^N = 1+B on
histories. Raising it to Q and squaring gives

    B^(2NQ) = (1+B^Q)² = (1+B+B²)² = 1+B²+B⁴.

The top row Y[x] = F_Q(x,Q+1) = S[2NQ+x] therefore satisfies
Y[x] + Y[x−2] + Y[x−4] = S[x] over GF(2).

Here is the top row on the required interval. Each word is indexed
by x modulo six, beginning at residue zero.

    −2Q ≤ x < −Q    A = 100010
     −Q ≤ x <  0    B = 100111
      0 ≤ x <  N    C = 010111

To verify the table, take C on [0,N) as a candidate ring and extend it
backwards by Y[x] = Y[x+N] + Y[x+N−1]. Since N is 3 modulo six, away
from the joins this sends C to B and B to A by taking residues x+3 and
x+2. At x = −Q+1, −Q, −2Q+1, −2Q the same recurrence gives 1,0,0,1,
respectively. This covers the joins. The last four negative entries
agree with the periodic continuation of C. On each of the six residues,
C[x] + C[x−2] + C[x−4] is one. Thus shifting this candidate ring back
2NQ steps recovers the all-ones ring, which determines Y uniquely.

The top of the larger triangle is 3Q rows later in y. Backing up 3Q
rows applies (1+B)^(3Q) = 1+B^Q+B^(2Q)+B^(3Q) to its top word.
For x in the three intervals above, the four contributing blocks at
x, x−Q, x−2Q and x−3Q in the larger table are respectively

    B B B A
    B B B B
    C B B B

Three consecutive shifted copies of B cancel because Q is 4 modulo six
and the XOR of the three even or the three odd residues is zero.
Shifting by 3Q preserves phase. This gives A, B and C as required.
Each additional backward row uses the current bit and its left neighbor,
moving the left boundary one step right. This proves the triangle.

## Computational checks

Run `node assemblies/recursion.cjs`. For the tested transitions from
63 to 255 to 1023 to 4095, the color-preserving graph match on the
nested arm also preserves x, y and port throughout this triangle.
The twin uses a different map. Starting from its first site in the
enumeration at (−3,−5), lift by unit steps along the circuit and apply

    (x,y,k) ↦ (−x−y−Q, x+2, k).

This rotates the triangular grid by 120 degrees and translates it.
The offset directions cycle, taking hexagon to face, face to check and
check to hexagon. The program checks the rotated path and internal bonds
in the original universe and compares its sites with the appropriate
family member in each larger tested universe. The rotation result and
observed chain laws remain empirical.

## Closed molecules and an infinite crossing

The common triangles exhaust the plane. Call the resulting bit field F.
At x < 0, backing up Q rows from the top row gives F(x,1) by XORing
the middle word at x with the left word at x−Q. This is possible for
any fixed negative x by taking Q sufficiently large. The result is
101 repeated, with the first digit at residue zero. One more backward
step gives 011 repeated. By the same XOR rule, throughout x < 0, y ≤ 0,

    F(x,y) = 1 exactly when x + 2y is nonzero modulo 3.

Also F(0,1) = 0 and F(0,0) = 1. Stepping backward gives F(0,−6j) = 1
for every positive integer j. For the upper tips of the loops we need
only four further rows on x < 0. Here they are indexed by x modulo 12.

    y=1    101101101101
    y=2    001001001001
    y=3    001110001110
    y=4    001011110100

To verify the table, compute a single block at x = −12 through −1 from
the common triangle at Q=16. The horizontal difference of each row is
the row below. Each preceding period of even parity keeps its period
under this integration and odd parity doubles it. Thus the block repeats
to the left.

For j ≥ 1 start at (−2,−6j,1), writing the port last. The following
is a certificate of a simple closed face–check path, starting with
a check bond. In each list read from left to right.

1. For r from 0 to 6j−1 take the pair

       (−2−2r,−6j+r,1)  (−3−2r,−6j+r+1,0).

2. Translate the following eleven sites by (−12j,0) in the plane.

       (−2,0,1) (−3,1,0) (−4,1,1) (−4,2,2) (−4,3,0) (−3,3,2)
       (−3,4,0) (−2,3,1) (−1,2,2) (−1,1,1) (0,1,0)

3. For r decreasing from 6j−1 through 1 take the pair

       (−2r−1,−6j+r+1,1)  (−2r,−6j+r+1,0).

4. Finish with (−1,1−6j,1), (0,−6j,2), (−1,−6j,0).

All sites are occupied by the residue test and table above. Consecutive
sites, including the final join, agree on the alternating owner
(x,y) + offset[(port+color) mod 3], using offsets (0,0), (1,0), (0,1)
and colors 1,0. Each owner has exactly two occupied ports. The lists
have no duplicate sites, so the length is 12j+11+(12j−2)+3 = 24j+12.
Different j give different circuits since their lengths differ.

Now take hexagon and face alternately. The following sites at steps
2r and 2r+1, for r ≥ 0, are occupied by the same residue test and
agree on the relevant owners.

    (−2−r,−6−r,1)  (−2−r,−7−r,0)

Both coordinates decrease without bound. At step 8(j−1) the first
site is exactly the first entry of pair r=2(j−1) in part 1 of molecule
j. Thus one infinite ray meets every member in order. This argument
does not require a conjecture about the hub.

## The hub remains open as a research question

Run `node assemblies/limit.cjs` to trace both ways from (−2,−7,0)
until the next owner would extend outside the common triangle. The
invariant x+2y+port modulo three fixes the port at any visited bit,
so a bit mask suffices to check for repeated sites. In the Q=16,384
patch the arms contain 33,707,400 and 22,585,252 sites including their
shared start. Every one of the first 1,364 members has 12j+3 third
bonds ending on this traced segment. We have no proof yet that its
two ends cannot join outside the patch.
