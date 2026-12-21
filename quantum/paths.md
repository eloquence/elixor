# A Bell test using only molecular turns

Run `node quantum/paths.cjs`. The conventions and the affine source
model are those of [the first test](README.md). Input settings are
independent fair bits. No path or trial is dropped based on its outcome.
The observers have fixed, always occupied starting sites. A turn is 1
if the partner port advances cyclically by one, and 0 if it advances by
two. With a fixed starting site and known bond colors this records the
whole walk, since it determines every subsequent address and port.

## Two turns are enough to mimic a PR box

In an otherwise all-ones 249-bit seed set positions 8, 2 and 1 to
x, y and 1+r, respectively. The bit r is independently fair. Both
walkers start on port 2, one at bit 752 and the other at bit 8470
(zero based). They follow face, check, face in that order. Their first
two turns are

    Alice   (1+x, 1+r+xy)
    Bob     (1,   1+r).

Both whole two-turn records are independent of the remote setting
given the local one. The second turns win CHSH with certainty. However,
when x=0 Alice's second and third turns XOR to 1+y. Also, taking the
check first instead of the face at Alice's anchor gives x+y immediately.
The required privacy fails for these other available observations.

For this fixed seed protocol, the scan tries every port at every
always-occupied bit in [3N,3N+N²). It counts anchors producing exactly
Alice's second-turn function with a non-signalling two-turn record.
There are 759, all on port 2. None have a non-signalling three-turn
record. This count is specific to the target function and preparation.

## Why one extra turn rules out every two-turn violation in this model

Let f denote the first turn and u,v the two candidate second turns
after f=1 or f=0. All three are fixed linear readings of the initial
ring. The walker sees f and the selected one of u,v. Define o0,o1,o2
as the three offsets 0,1,N, cyclically reindexed so that the initial
port uses o0 under the first pairing. Let C be its first owner.
For colors face, check, face (or a cyclic relabeling),

    f = S[C−o1]
    u = S[C−o1+o2−o0]
    v = S[C−o2+o0−o1].

On branch f=1,u=0, the walker returns to the initial port type at
C−2o1+o2. The third owner is C−2o1+o2+o0. The bit for a zero third
turn is S[C−2o1+o0]. The three bits at owner C−o1+o0 have XOR zero,
so this bit equals f+v. Since f=1, **the third turn equals v**.
The skipped second turn is now readable on the actual path.

Assume that the full three-turn record on each side is independent
of the remote setting given its own. As before, each ring is an affine
function of both settings and uniform independent source bits.

* If the branch f=1,u=0 occurs at any local setting, the three-turn
  record gives the joint probability of each triple (1,0,v). At least
  one such triple has positive probability for both values of the
  remote setting. The two distributions of (f,u,v) are uniform on
  translates of the same linear subspace. One common point makes these
  translates identical. The translating difference is independent of
  the local setting, so the complete raw triple is non-signalling at
  both settings.
* Otherwise, u is always 1 when selected. The pair (f,v) suffices to
  reconstruct the first two turns. If f=0 ever occurs, use the same
  common-point argument on (0,v). If f=0 never occurs the two turns
  are constant.

Thus on each side a fixed, non-signalling affine record suffices for
the first two turns. The [uniform-coset argument](README.md) supplies
a joint local model. Any functions of those turns and the respective
local setting obey the 75% bound, even if the functions are nonlinear.
This conclusion does not cover outputs that use the third turn itself,
or a setting-dependent choice of initial site or pairing sequence.

## The full ring can be read from a single forward walk

Allow a walker to choose among all three bond types. At port k follow
color 2−k, taking the owner at address t+N. Its partner has address
t+N (turn 1) or t+N−1 (turn 0). At every step the new address is
occupied. The sequence of turns fixes all these addresses.

Take L=N−1 steps. Let a_i count short steps among the first i, so
t_i=t_0+iN−a_i. Write B for backward bit shift. Relative to t_L,
the N readings have shifts B^(t_L−t_i). Multiplying them all by the
same invertible B^a_L and using B^N=1+B gives the polynomials

    B^a_i (1+B)^(L−i)    for i=0,...,L.

Each degree is at most L. Their orders of vanishing at B=1 are all
different, so no nonempty sum vanishes. No polynomial of degree below
N annihilates the reading because N consecutive bits specify a ring
freely. The occupied addresses therefore impose N independent equations
on the N-bit ring, uniquely determining it. Conversely every binary
word of L turns is realized by exactly one ring occupied at the given
start. The script checks this bijection exhaustively for N=3 through 12.

At a known anchor in a 249-bit universe, 248 turns suffice. With no
absolute origin the reconstruction is relative to the starting address.
This requires access to the three colors and oriented turns, and no
claim is made that every emergent observer must have that access.
