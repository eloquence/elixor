# Supplements to the mathematical analysis

These notes and scripts support [Further mathematical analysis](../analysis.html).
The sections follow the page. The original research notes, including
experiments that didn't make it onto the page, are in Git at
[`aee0749`](https://github.com/eloquence/elixor/blob/aee0749/NOTES.md).

Run from the repository root:

```sh
node --test supplements/examples.test.cjs   # worked examples, gap rule, Depth edge counts
python3 -B supplements/persistence.py       # the two smallest molecules
python3 -B supplements/survey.py            # event search and circuit survey
```

`persistence.py` imports its linear algebra from `survey.py`.

## Conventions

We use the left-to-right player rule (1L). The seed is the first N bits
of a stream S, and each new bit satisfies

    S[t] = S[t−1] + S[t−N].

Sums of bits mean XOR. One row spans N bits and one frame N². Unless
stated otherwise N = 249, addresses start at zero, and the history is
the *all-ones orbit*, which starts with N ones. Every bit is a linear
function of the seed. A consistent system of rank r leaves 2^(N−r)
compatible seeds.

## 01 · The triangle clock

In a nonzero history every zero belongs to exactly one maximal empty
triangle. A triangle of side h has a base of h consecutive zeros ending
at b and ones at b−h, b+1 and b+N. Its row k above the base has h−k
zeros ending at b−kN.

Take a window S[t] through S[t+N−1] with both ends one, and list the
gaps between successive ones. They sum to N−1. Every nonzero orbit has
such a window. Otherwise the two XOR inputs would never both be one,
and summing over a period would give twice as many ones as there are.

    [p, q, rest] → [rest, p+1, 1 repeated q−1 times]

The next p+q writes are p zeros followed by q ones. The candidate
window at shift p ends in zero, so the first return is at t+p+q. The
second gap closes a triangle of side q−1 with b = t+p+q−1. The
singleton [N−1] (N ≥ 3) closes a triangle of side N−1 after 2N−1
writes and becomes all ones. To invert, strip r trailing ones and the
nonunit c before them, then prepend c−1, r+1. All ones invert to the
singleton.

The clock determines every closure and its timing from its own state.
Over a complete nonzero period, the positive sides alone give the
duration in writes, Σ h(h+5)/2: each step accounts for two ones, each
triangle for h(h+1)/2 zeros, and there are Σ h steps.

## 02 · Eight bits inside 249

Squaring the recurrence over GF(2) doubles both lags, so at any power
of two d, S[t] = S[t−d] + S[t−Nd]. With d = 256 and Y[t] = S[t+63744],

    S[t] = Y[t] + Y[t−7] + Y[t−8].

An empty triangle (b, h) therefore constrains a region of side h+8
ending at b+63744. Its first eight base bits determine the region by
z[j] = z[j−7] + z[j−8], the size-eight rule reversed. Row k above the
base starts at z[8k]. More generally, for N = 2^m − e + 1 with
2 ≤ e < N, the displacement is N·2^m and the lags are e−1 and e.

## 03 · Molecules

**Faces and checks.** Call the three readings at update t a *face*,
with ports (X, Y, Z) = (S[t], S[t−1], S[t−N]). A port is occupied when
its bit is one, so a face has zero or two occupied ports. The identity
S[t−1] + S[t+N−2] + S[t+N−1] = 0 is a second reading of the rule, a
*check* at t+N−1. Join each occupied port of face t to its check:

    X → t+1,    Y → t+N−1,    Z → t−N.

Every active vertex has two edges, so a path through them is
determined. The graph is a honeycomb. Its basis steps change the
address by u = N−2 and v = N+1. At 249 they are coprime and the
honeycomb wraps onto a cylinder with period (250, −247).

**Three pairings.** Each bit S[i] lies on three edges. Read their
addresses in the order (face, check, contact):

    X   (i,     i+1,   i+N)
    Y   (i+1,   i+N,   i)
    Z   (i+N,   i,     i+1)

Each column applies the same XOR rule, so pairing equal addresses in
any column is consistent. The first two columns trace circuits and the
third pairs edges across contacts. Cycling the columns cycles X, Y and
Z, so all three choices give isomorphic systems of circuits.

**No finite family contains all its contacts.** Take a nonempty finite
family of complete circuits and the largest bit index i on any of its
edges. The column reading i+N pairs that edge with an edge carrying bit
i+N or i+N−1, which can't be in the family. The family is closed under
the face and check pairings, so this partner lies across a contact.
The same argument at the minimum gives a contact in the other
direction.

**Depth.** Each occupied edge of the longest closed path becomes a
site, bonded to its neighbors along the path and across contacts with
the same path. Depth reads 16 frames, or as many whole rows as fit in
4,194,304 bits. The longest circuits in the opening windows have
10,984 edges at 63 bits, 171,636 at 249, 102,736 at 255 and 377,892 at
1,023. `examples.test.cjs` recomputes these with the Depth code.

## 04 · Motion

**The interior.** Place the bits of a second history H in the hexagons
and require S[t] = H[t] + H[t+N+1]. The hexagons around face t carry
a = H[t−1], b = H[t−N+1] and c = H[t+N], and substitution gives
(X, Y, Z) = (b+c, a+c, a+b). So each occupied edge separates unlike
bits. The difference of two solutions is a 1L history D with period
dividing N+1, so D[t+1] = D[t] + D[t−1]. Its only nonzero options are
the three phases of repeating 011, which exist exactly when N ≡ 2 mod
3. Otherwise H → S is injective on a finite set, hence invertible.

**Nothing stays put.** Translate a finite circuit so its least vertex
address is zero. A check there would have only one available
neighbor, so it's a face using X and Y, occupying S[0] and S[−1].
Check 1 must exit to face N+1, which occupies S[N+1] or S[N]. That
gives two occupied bits N+1 apart. They can't also be occupied at the
same addresses in H, since S[i] = H[i] + H[i+N+1].

**The two smallest shapes.** Exhaustive search through 12 edges finds
just two circuits up to translation and reversal. Offsets are occupied
bits in path order, relative to the smallest one.

    A   1  2  250  499  747  995  746  745  496  247  248  0
    B   1  2  251  252  500  748  747  995  746  497  249  0

Testing both targets at offsets 0, ±247, ±250 and ±497 over all seeds
leaves one move each:

| Source | Destination | Conditions given the source |
|---|---|---|
| A | A at −247 | S[3] = 0 and (H[0], H[1]) = (1, 1) |
| B | B at +497 | S[1244] = 0 and (H[0], H[1]) = (1, 0) |

Each source has rank 8. Its three contact choices and the two H bits
are jointly independent given the source, so neither the loop nor its
contacts determine the H bits.

**Duration.** Write every constraint of n successive moves in terms of
the final history; n moves back is (1 + R^250)^n applied to it. The
rank is 8 + 3n through n = 80. At 81 the system is inconsistent
(coefficient rank 249, augmented rank 250). Exactly two seeds per shape
and fixed anchor allow 80 moves. One such seed per shape is replayed
through all 80 steps.

In three survey windows of 16 frames (starting at bit 0, frame 64 and
bit 10^70), complete A and B circuits lasted as follows.

| Window start | Sources | ≥1 move | ≥2 | ≥3 | ≥4 | ≥5 |
|---|---:|---:|---:|---:|---:|---:|
| Bit 0 | 3,308 | 304 | 22 | 0 | 0 | 0 |
| Frame 64 | 4,135 | 451 | 77 | 5 | 2 | 0 |
| Bit 10^70 | 7,806 | 908 | 95 | 10 | 1 | 0 |

**Touching loops.** Two loops touch when they share a contact. The
offset is the second anchor minus the first.

| Types | Touching offsets | Can both move? |
|---|---|---|
| AA | 253, 991, 1244 | Yes at all three |
| BB | 244, 997, 1241 | Yes at all three |
| AB | −1241, −997, −6, 3, 991, 1244 | No at all six |

At −6, 991 and 1244 each move is possible alone and both destinations
can coexist. For A at 0 and B at −6, every history satisfies

    S[1] + S[250] + S[246] + H[748] + H[742] = 0.

The sources occupy the first three bits, and the two moves would make
the last two one, giving five ones. Among 2,871 compatible AB offsets
in [−1500, 1500] without contact, 81 also forbid the joint move.

## 05 · Event time

The example on the page starts a 12-bit window at `1 0 c a 1 1 1 0 0 0 b 1`.
The first 17 returns take 60 to 77 writes, depending on the inputs. At
any fixed number of writes, every bit stays linear in the seed.

## 06 · Limits

**Circumference theorem (1L, N ≥ 3).** Keep the updates and directed
wires carrying ones, with time unrolled and labels erased. For a closed
walk C count +1 along each arrow and −1 against it, giving D(C). Then
N = 2 + gcd |D(C)|.

*Divisibility.* A short wire spans one update and a long wire N−1. For
signed counts s and l, returning to the start gives s + (N−1)l = 0, so
D = s + l is a multiple of N−2.

*Existence.* Write d = N−1 and x[t] for the output of update t. The
short wire from t to t+1 carries x[t] and the long wire from t to t+d
carries x[t−1]. Seek a binary h, 1 far in the past and 0 far in the
future, with h[t−d] = h[t] = h[t+1] whenever x[t] = 0. A maximal zero
run of length k starting at i ties [i, i+k] together and links it to
[i−d, i−d+k−1], the interval for a run of length k−1 (or a singleton).
Each interval has at most one longer neighbor, and chains are shorter
than N because N zeros in a row force the zero history. So these
components are finite, and setting h = 1 on the components touching
t ≤ 0 works. Give the wires weights

    short(t) = h[t] − h[t−d],     long(t) = h[t−1] − h[t].

Wires carrying 0 get weight zero, and inflow equals outflow at every
update. The weighted wires decompose into closed walks, and the weights
telescope to −(d−1) = −(N−2).

**Walker reconstruction.** From an occupied bit i, exactly one of
i+N−1 and i+N is occupied. After j jumps with a_j short ones the walker
is at i + jN − a_j. With B the backward shift, B^N = 1 + B, and
relative to i + (N−1)N the visited bits have masks

    B^a_j (1+B)^(N−1−j),    j = 0, …, N−1.

They have degree below N and distinct orders of vanishing at B = 1, so
they're independent. The N visited ones fix the ring.

**CHSH bound.** Each walker starts on an occupied bit, reads N−1 jumps
and knows its starting address in a shared frame, which may depend on
its own setting. If changing one setting leaves the other walker's
complete record unchanged in distribution, each walker can recover the
same seed, so the seed's distribution is the same for all four setting
pairs. For each seed, XOR of the four conditions A(x) + B(y) = xy gives
0 = 1, so at most three hold. The bound depends on this access model.
It says nothing about computational cost.

## Related work

- Franks and Kra, [*Polygonal ℤ²-subshifts*](https://arxiv.org/abs/1901.10432),
  example 3.4, describe the Ledrappier three-dot constraint and its row
  evolution. Elixor adds the identification through the ring.
- Quint, [*Percolation on the three dot system*](https://imag.umontpellier.fr/~quint/Publications/percoe.pdf),
  follows active successors and studies merging paths, trees and
  ribbons. It's the closest comparison for molecules.
- [*Macroscopic loops in the loop O(n) model at Nienhuis' critical point*](https://arxiv.org/abs/1707.09335)
  and Wilson, [*XOR-Ising Loops and the Gaussian Free Field*](https://arxiv.org/abs/1102.3782),
  study honeycomb loops as boundaries of binary regions. Here both
  inputs are shifted copies of one constrained history.
- Hanson and Crutchfield, [*Computational Mechanics of Cellular Automata: An Example*](https://www.sciencedirect.com/science/article/pii/S016727899600259X),
  and Rupe and Crutchfield, [*Local Causal States and Discrete Coherent Structures*](https://csc.ucdavis.edu/~cmg/compmech/pubs/dcs.htm),
  identify localized structures and their interactions.
