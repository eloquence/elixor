# A Bell test for the triangle mark

Run `python3 quantum/bell.py` for the exact uniform-ring survey and
`node quantum/witness.cjs` for the prepared counterexample. Both run
offline. The Python script checks its counting method against direct
enumeration at N=6. The JS script uses the player recurrence.

The CHSH game asks for A XOR B = xy on two independent, fair input bits.
The local bound is 3/4. The quantum optimum is (2+√2)/4. A no-signalling
output table can reach one. See [CHSH notes](https://qi.rub.de/files/qic.pdf)
and [Popescu and Rohrlich](https://arxiv.org/abs/quant-ph/9508009).

The two probes here read a single history. Their addresses are fixed
before either setting is chosen. We allow influence through the history,
then separately ask what a detector could learn about the remote setting.
This is a mathematical correlation test, not a spacelike experiment.

## Why this detector

On three equally spaced bits a,m,b at power-of-two spacing, the three
finer faces are all active iff q=m XOR ab is one. Equivalently, test
that each pair (a,m), (m,b), (a XOR m,m XOR b) contains a one. This
is the scale-refinement mark in NOTES.md. Picking it in advance avoids
designing a different decoder for each pair of settings.

## A gap for any affine preparation

Let the initial ring be an affine function over GF(2) of independent
fair bits x,y,r1,...,rk. Each raw site at any fixed address remains
affine. For fixed detectors of degree at most two in the sites,
the loss indicator L=A+B+xy is a Boolean polynomial of degree at
most two. This includes any local flips of a reported bit based on
that side's binary setting. Products denote AND and sums denote XOR.

If L has a quadratic term, fix all variables except those two. The
four values XOR to one, so at least one is a loss. A nonconstant
affine L loses half the time. A constant L loses always or never.
Thus a score above 3/4 must be exactly one. This excludes the quantum
violation range for a single such protocol. Randomly mixing protocols
can fill the gap, as can relaxing the hypotheses. A score by itself
does not identify the mechanism.

## Why uniform rings also exclude perfection at a common stride

Take the entire N-bit ring uniformly, N≥5, with x and y any two
independent affine readings of it (for instance two freely written
seed coordinates). Let both detectors be triangle marks at the same
power-of-two stride, anywhere in the stream. Even the perfect case
above is impossible.

Write T for forward shift on linear readings. Its minimal polynomial
is z^N+z^(N−1)+1 by the recurrence and independence of N consecutive
bits. This polynomial is square-free since its derivative is a monomial
and zero is not a root. Raising T to a power of two preserves the
minimal polynomial by Frobenius. More explicitly, on the finite ring
of polynomials in T, squaring is injective and hence surjective, so
W=T^stride generates the same algebra. We can identify the initial
reading with 1 and shifted readings with powers of T, since the
initial reading is cyclic. Both T and 1+T are invertible.

Normalize the first triple to (1,W,W²), the second to its translate
D(1,W,W²), D=T^offset. These entries are linear readings, not bit
values. Let U=span(1,W²), V=DU. Perfect play requires the XOR of
the marks to equal xy up to local output flips. The polar bilinear
form of xy has rank two and its image in the dual space spans the
linear parts of x,y. Each endpoint product likewise has rank two
and image its endpoint plane. If U and V are disjoint the sum has
rank four (use the four readings as independent coordinates).
If equal the sum has rank zero, since there is just one nonzero
alternating form on two binary coordinates. Thus U and V must share
a line. Also x,y must have linear parts in U+V. Consequently the sum
of the middle readings W+DW must lie in U+V, since all other terms
depend only on those coordinates.

Write u=Dv for nonzero u,v in U and W+DW=p+Dq with p,q in U.
Multiplying this identity of shift polynomials by v gives

    W(v+u) = pv+uq.

The left side has only odd powers and the right only even powers.
All degrees are at most four, below N, so u=v. Every nonzero v in U
is invertible (1, W² or (1+W)²). Hence D=1, contradicting the
required one-dimensional intersection.

## A broader locality test for arbitrary nonlinear observers

Suppose fixed raw records are

    R_A = Lr + ax + by + c
    R_B = Mr + dx + ey + f

with uniform independent binary source vector r and fixed linear
maps. These can be arbitrarily large records, including entire movies
or the inputs to a molecular reconstruction. Require no signalling
for each complete raw record conditional on its own setting. That is
equivalent to b in the image of L and d in the image of M, since a
uniform vector maps to a uniform coset. Choose Lu=b and Mv=d.

Now r' = r + uy + vx is uniform independently of the settings.
Substitution gives

    R_A = Lr' + (a+Lv)x + c
    R_B = Mr' + (e+Mu)y + f.

This is an explicit local hidden-variable model for the joint records.
Every local postprocessing, even nonlinear, adaptive or randomized,
retains it. One may discard raw information only after applying this
test if claiming this particular theorem. It does not cover observers
whose only physically available records are nonlinear quantities,
setting-dependent sampling outside a fixed protected record, or
nonuniform sources in general.

## Exact survey

Write x,y to seed positions 0,1. Vary all other positions uniformly.
Use every triple (i,i+d,i+2d) entirely within [249,249+249²), at
d=1,2,4,8,16,32,64,128. Of 495,498 probes, 495,457 are individually
balanced at all four settings. No trials are discarded. Over all
122,738,571,696 distinct unordered pairs of those balanced probes,
including overlapping ones, the best score is 10/16 even allowing
all setting-dependent local output flips. This maximum concerns the
specified detectors. Ignoring the readings and playing a constant
strategy always gives 3/4.

The identity 2(−1)^q = (−1)^m + (−1)^(m+a) + (−1)^(m+b) − (−1)^(m+a+b)
reduces the average to matching linear masks. Terms with any uncancelled
free bit vanish. A pair with no matching masks scores exactly 1/2.

## A false positive in the 249-bit history

Set the first three bits to x,1+y,1+r and all others to one, with r
an independent fair bit. The JS check enumerates all eight inputs.
At zero-based positions 746–748 and 994–996 the two triples are
(y,r,x) and (y+r,r,0). Thus A=r+xy and B=r. Every setting yields fair
individual outputs and the score is one. Alice's raw record directly
contains Bob's setting. This is a classical implementation of a PR
output table with communication available. No nonlocality follows.
