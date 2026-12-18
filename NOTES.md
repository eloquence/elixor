# Elixor research notes

Elixor updates one bit at a time on a ring. The update order makes a
difference. It makes the evolution reversible, lets a later bit encode
comparisons between distant events, and gives a natural way to trace how
a parity observation depends on the evolving state.

Two questions guide the investigation. **Which properties of the ring
can be recovered from relationships among its events?** And **when does
the ring itself use a relationship that an observer can recover?**
Sections 6–8 give geometric invariants, including a way to recover the
circumference from directed active connections. Sections 9–11 explain
how moving observations can distinguish input combinations that no
fixed wire can, and why that alone does not establish communication.

These notes distinguish derivations, finite computations and conjectures.
All indices start at zero. Addition of bits means XOR, products of bits
mean AND, and vectors and matrices use the field GF(2). Counts, lengths
and winding numbers use ordinary integers.

## 1. The rule and its symmetries

Take a ring of N bits, N ≥ 2. A **gate** replaces a target bit b by a+b,
leaving its neighbor a unchanged. A **sweep** visits each target once,
in place. A **frame** displays N successive rows of N bits. In this account
the initial ring is row zero. One can start instead with the first updated
row by advancing one sweep.

| Variant | Target order | Neighbor | Relation to 1L |
| --- | --- | --- | --- |
| 1L | 0 to N−1 | left | forward |
| 1R | N−1 to 0 | right | spatial reflection |
| 2L | N−1 to 0 | left | inverse sweep |
| 2R | 0 to N−1 | right | reflected inverse |

Reflection maps i to N−1−i and also reflects the seed. Each gate is its
own inverse, so reversing the gate order undoes the sweep. Every sweep
permutes the states. There are no transient states, and a different seed
can select a different cycle. At N=1 the target is its own neighbor and
XOR clears it, so this exception matters.

Every update is linear. The response to a seed is the XOR of the responses
to its individual 1s. In particular, 1L takes a single 1 at site zero to
the all-ones ring in one sweep. Zero remains zero.

## 2. One stream, three units of time

Read 1L in sweep order, with the initial ring at S[0] through S[N−1].
Thereafter S[t] is the bit written to site t mod N. The most recent output
is the control, even at the seam of the ring.

    S[t] = S[t−1] + S[t−N]

In coordinates starting at the next target, the one-gate shift R and its
inverse B are

    R f = (f[1], …, f[N−1], f[0] + f[N−1])
    B f = (f[N−2] + f[N−1], f[0], …, f[N−2]).

The fixed-site sweep is A = R^N. The characteristic polynomials of R and B
are respectively

    p(X) = X^N + X^(N−1) + 1
    q(X) = X^N + X + 1.

Both have distinct nonzero roots since their derivatives are monomials.
Thus both operators are diagonalizable over a finite extension and have
odd order. Any N consecutive bits specify the entire two-sided stream.

For the all-ones seed the stream period M is the order of X modulo q.
Indeed the single-bit predecessor generates a basis under successive
applications of B, so a return of the all-ones state forces a return of
the whole operator. For other seeds use their own stream period m.

| Sampling interval | Period in samples |
| --- | --- |
| One output bit | m |
| One sweep | m / gcd(m,N) |
| One frame | m / gcd(m,N²) |

At size 6 the default stream period is 63 bits and the sweep period is 21.
For N a power of two, M = N²−1. For N = Q+1 with Q a power of two ≥ 2,
M = Q²+Q+1. Both families are recorded in [OEIS A046932](https://oeis.org/A046932),
along with the general polynomial order problem.

### Exact default period at size 249

The stream, sweep and frame periods have the same numerical value here
because gcd(M,249) = 1. The verified value is

    252406723539769189940470967141728550053717827861540678334409587853847991

A reproducible certificate uses M = lcm(2^81−1, 2^159−1). Its prime factors,
each occurring once, are

    7  73  2593  71119  262657  97685839  6361  69431
    20394401  6679  13960201  540701761  229890275929

Check primality by trial division and multiply the factors. By repeated
squaring modulo X^249 + X + 1 over GF(2), X^M gives 1 and X^(M/r) differs
from 1 for every listed prime r. This rules out every proper divisor.

## 3. Scale symmetry and alternative coordinates

Applying the recurrence twice cancels the shared term. Iteration gives,
for every seed and every power of two d,

    S[t] = S[t−d] + S[t−Nd].

Consequently the stream read at stride d follows the same rule. To
double the spacing of an N-bit window, extend it to 2N bits by the rule
and retain positions 0, 2, …, 2N−2. Repeating this procedure avoids
constructing exponentially long streams.

The all-ones seed has a stronger symmetry. Put c = 0 for odd N and c = −1
for even N. Then U[t] = S[c+t] satisfies U[2t] = U[t]. To check it, compare
the first N entries using the initial ones and the alternating outputs
immediately after them. In the even case S[−1] = 0. Both sides obey the
same recurrence, so agreement persists.

A scale film anchored at b has pixel S[b + 2^k x] in column x and row k.
Since M is odd, doubling is invertible modulo M. Row k is the original
stream starting at c + (b−c)2^(−k) modulo M. Thus the first return is the
least positive k with M dividing (b−c)(2^k−1).

| N | 5 | 7 | 15 | 31 | 63 | 99 | 249 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Doublings to return at b=1 | 6 | 7 | 15 | 21 | 63 | 728 | 4,293 |

At N=249, b=0 returns in one doubling. Moving the anchor one bit changes
the scale period to 4,293.

Whenever M = D^r−1 and D is a power of two, multiplying an address by D
cyclically rotates its r base-D digits and preserves U. For N=256, D=16
and r=4, this gives

    V(x,y,z,t) = U[x + 16y + 256z + 4096t] = V(t,x,y,z).

The two opposite corners share an address modulo M. This is a cyclic
symmetry of a particular indexing and seed. It gives no extra independent
state or general invariance under arbitrary coordinate permutations.

## 4. Records that the rule itself uses

A distinction matters between reconstructing a past bit externally and
finding a present gate that uses a record of the past.

Choose powers of two d > e with N = d−e+1. Define three historical bits

    a = S[t−Nd],   b = S[t−d],   c = S[t+1−N−Ne].

Using stride d on the control and stride e on the target gives

    S[t]     = a + b
    S[t+1−N] = b + c
    S[t+1]   = a + c.

The next ordinary gate preserves the first comparison and changes the
reference of the second. This holds at every offset with enough history.
It requires no added readout, although the assignment of historical
meanings is ours.

At N=249, d=256, e=8 and t=63744, the three input times are 0, 63488 and
61504. The comparisons b+c, a+b and a+c occur at 63496, 63744 and 63745.
All eight input triples occur across seeds. To reproduce the rank check,
initialize S[0] through S[248] as distinct unit vectors and propagate
them by XOR. The three historical vectors have binary rank three.

There is also a compact external readout at this size. Substitute the
ordinary recurrence at t−7 into the stride-256 identity to get

    S[t−63744] = S[t] + S[t−7] + S[t−8].

Three bits spanning nine sites recover a bit from 256 sweeps ago. This
three-bit parity still has to be read. Invertibility alone does not give
the ring a register for counting events or interpreting records.

## 5. Observations and their dual evolution

An observation mask g selects a parity g·f of state f. Propagate it so
that it continues to read the same initial parity. For each gate the
two updates are

    data    (a,b) → (a,a+b)
    mask    (p,q) → (p+q,q).

The pairing ap+bq is conserved. The mask evolves by the inverse transpose
of the data update. In fixed sites this is 2R with the target order shifted
one site. A mask bit identifies a wire whose flip would change the
reconstructed initial observation. Tracking the mask never changes f.

### Can the state supply its own mask?

In moving coordinates ask for a fixed linear map D that works on every
seed and every gate, with no supplied phase.

    D R = R^(−T) D

The dimension of the space of such maps is two for N ≡ 2 mod 3 and zero
otherwise. This is a statement about one particular class of decoders.

Both operators are cyclic. For R the first N readings of coordinate zero
recover the input. Inversion and transposition preserve cyclicity. The
image of a cyclic generator can be any vector killed by p in the target
module modulo q. Such vectors are the multiples of q/gcd(p,q), giving
dimension deg gcd(p,q). A common root satisfies X^(N−1) = X and
X^N = X+1, hence X²+X+1 = 0. The two primitive cube roots work precisely
when N ≡ 2 mod 3.

For a concrete decoder let U be the first N−1 bits of repeating 110
followed by a zero, and V = R^(−T) U. Then U maps to V and V to U+V.
The readings a = U·f and b = V·f evolve as (a+b,a). The pair 00 is fixed
and the other three readings cycle. One mask decoded from f is
aU+(a+b)V. Its pairing with f equals a+b+ab. Computing this pairing is
a nonlinear analysis of f. No extra nonlinear gate is present in Elixor.

## 6. Threads and their geometry

Mark a wire if its data bit and mask bit are both 1. At a gate the four
marks are

    ap, bq, a(p+q), (a+b)q.

Their sum is even. If all four marks were 1, then a=b=p=q=1, forcing
both outgoing marks to zero. Thus each used gate joins exactly
two marked wires. Call a connected path a **thread**. It may double back
through time and need not be a forward signal trajectory.

Let P be the joint return period of data and mask in sweeps. Identify the
ends of this period, retaining distinct ports even for N=2. Every thread
then closes. A trace can be reconstructed by numbering gates in order
and joining each marked output to its next use.

| Edge | Next use | Displacement in gate time and site |
| --- | --- | --- |
| S | target becomes control | (1, 1) |
| L | control becomes target | (N−1, −1) |

Negate displacements on backwards traversal. Divide total gate displacement
by NP and site displacement by N to get temporal and spatial windings W,H.
Orient a loop with nonzero W to make W positive. For a space-only loop
report the magnitude of H.

This grid embeds on a torus. The two edge vectors generate exactly the
lattice where site and gate index agree modulo N. Edges only meet at gates.
Disjoint noncontractible loops therefore have parallel winding vectors,
since independent vectors would have nonzero intersection number.

### Two global predictions from initial bits

The sums of the windings over all loops obey the following parity laws.

| Winding mod 2 | Even N | Odd N |
| --- | --- | --- |
| Time | g·f | g·f |
| Space | g·f | g·Bf |

**Time.** Count marks crossing a cut between gates. For the all-ones data
seed the cut one sweep earlier has only one active data bit. Thus any
odd-weight mask gives exactly one loop winding once through time. An
even-weight mask gives none. Other seeds need not have this bottleneck.

**Space.** Across site zero the wires immediately before and after the
first gate contribute f[N−1]g[0] together modulo two. Let E copy the last
coordinate to the first and zero the rest. The total is gᵀQf where Q
sums A^(−j) E A^j over the sweep operator's full order. This repeats the
joint orbit an odd number of times.

Q commutes with A and hence with R = A(A+I)⁻¹. For 0 ≤ k < N,

    trace(Q R^k) = trace(E R^k) = (R^k)[N−1,0].

The values are 0 followed by N−1 ones. Replacing Q by I for even N or B
for odd N gives the same traces. Indeed trace(I) is N mod 2, trace(B)
is zero for odd N, and only the last coordinate's self-loop can close
a walk of positive length less than N in R. In the eigenbasis of R the
trace equations form a Vandermonde system on distinct eigenvalues, so
the diagonal of Q is unique. This proves the table.

### Consequence for the default size 249

Take all ones for both data and mask. The period certificate gives P=M.
Translation by M gates with the matching site shift preserves the graph
and its unique time-winding thread. Its oriented edges occur in packets
of N copies since the translation has order N on the NP-gate torus.
The net count L of forward minus backward long edges is divisible by N.
Subtracting the site displacement from the gate displacement gives

    NP − NH = NL,    hence H ≡ P ≡ 94 (mod 249).

There can be no disjoint space-only winding loop. The parity table gives
even H, so **H ≡ 94 mod 498**. The thread winds at least 94 times around
space in magnitude. The exact integer remains unknown here.

### Finite measurements and open patterns

With all-ones data and mask, complete traces give the following examples.
The last column concerns only the unique time-winding loop when present.

| N | P in sweeps | Loops | H of time-winding loop |
| ---: | ---: | ---: | ---: |
| 5 | 21 | 6 | −4 |
| 7 | 127 | 15 | +8 |
| 8 | 63 | 8 | — |
| 9 | 73 | 28 | −8 |
| 11 | 1,533 | 397 | −40 |
| 15 | 32,767 | 10,711 | −1,088 |
| 16 | 255 | 16 | — |
| 17 | 273 | 120 | −16 |
| 64 | 4,095 | 64 | — |
| 65 | 4,161 | 2,016 | −64 |
| 256 | 65,535 | 256 | — |
| 257 | 65,793 | 32,640 | −256 |

Two **conjectures**, checked for powers Q from 4 through 256 and their
successors, would explain part of the table.

- N=Q gives N loops of length 2N−2, each winding once around space.
- N=Q+1 gives (N−1)(N−2)/2 loops. One has winding (1,1−N) and length
  N(N+3). All others have four edges and zero winding.

A second experiment fixes a **different size-249 seed** and varies only
the observation. Generate a cyclic word s of length 511 starting with a
1 and eight zeros. For positions 9 through 510, XOR the bits at lags
1, 3, 4, 5, 8 and 9. Check s[t] = s[t−1]+s[t−249] on this word including
wraparound. Use its first 249 bits for f. For phase k use the mask

    (s[k−1], s[k−2], …, s[k−248], s[k])   with indices modulo 511.

All 511 phases have joint sweep period 511. The traces contain 1,454,436
loops in total. At phase 3 all 4,731 loops have zero winding. At phase
175 one of 2,491 loops has winding (37,−17), 51,543 edges and 6,972
reversals of gate-time direction. This samples one family of masks.
The state evolution is identical across the family.

## 7. A clock comparison and its limits

An edge count measures local encounters. Consider two forward paths with
different fixed masks in the **same unrolled history**. They share an
incoming wire, separate and meet at the same occurrence of another gate.
A repeated configuration alone does not count as a meeting.

Let ΔS and ΔL be differences in their counts of the two edge types.
Equal elapsed gate time requires ΔS+(N−1)ΔL = 0. If w is their relative
winding, ΔS−ΔL = Nw. Consequently

    difference in edge counts = ΔS + ΔL = (N−2)w.

Conversely, assuming a positive additive duration for each edge type,
agreement at the two shared events determines the ratio of durations
as −ΔS/ΔL when ΔL is nonzero. The two words alone give that ratio.
Interpreting it as N−1 uses knowledge of the 1L update schedule.

**A solvable family.** Let N = 3k+2 with k ≥ 1. Start with k copies of
101 followed by 10. For the first mask flip the last zero to 1. For the
second mask advance only that first mask by one dual sweep. Both experiments
repeat after three sweeps. Direct substitution gives the marked ports.

| Gate index mod 3 | First mask | Second mask |
| --- | --- | --- |
| 0 | L → S | L → S |
| 1 | S → L | S → S |
| 2 | L → L | S → L |

Both edge types advance the gate residue by one. The local words are
SLL and SSL repeated, regardless of N. One SLL triplet advances 2N−1
gates and moves one site left. Since gcd(2N−1,3N)=3, the first thread
visits all 3N gates in one loop with winding ((2N−1)/3,−1). At N=248
the configuration repeats every three sweeps, while the path takes 165
net periods to close.

The routes split at gate 1. Their next shared gate of residue zero is
at J = lcm(2N−1,N+1) = (2N−1)(N+1)/3. They meet at J−(N−1), just before
the shared L into J. Removing the shared first S and last L gives lengths
N−1 and 2N−3. At N=8 the words between meetings are

    LLSLLSL          2 S + 5 L
    SLSSLSSLSSLSS    9 S + 4 L

Agreement gives L/S = 7. Neither repeating rhythm alone reveals this.

**Default orbit.** Start one sweep before all ones, at the single 1 at
site zero. Select the first and last bits of the upcoming all-ones row
as two separate observations. Pulling these masks back one sweep gives
ones at both ends, and ones everywhere except the last bit, respectively.
The routes split at gate 1 and meet at gate N, taking one L versus N−1
successive S edges. In this example the XOR of the two masks isolates
both branches as one loop. Other masks can have additional marked
segments that interfere with this construction.

**Finite search.** For every nonzero seed at N=3 through 14, propagate
all masks in parallel. At a split record the gate, the length and the
masks that mark the incoming and chosen outgoing wire. At each subsequent
gate retain only masks continuing forward on the chosen route. At a
merge look for two records with the same split, different lengths and
a shared outgoing wire. Replay each route with its own single fixed mask.
Stop at the first qualifying reunion or after 2N² gates.

All 32,748 seeds gave a pair. Every first gap was N−2. Exactly 54 seeds
needed more than N² gates (24 at size 12, 12 at 13, 18 at 14). Universal
existence and a sufficient search bound remain open. The zero seed has
no marked paths. At N=2 both delays coincide.

These measurements assume access to gate roles, event identity and a
way to retain counts. The existence of a comparison does not imply the
ring itself performs the counting.

## 8. Recovering circumference from active connections

Take the union over **all** masks for one nonzero seed. It consists of
exactly the wires carrying 1, since mask evolution is invertible and any
one wire can be selected at its time. Keep gate occurrences and directed
connections, erase mask identities, coordinates and edge types, and leave
time unrolled. The input pairs 00, 01, 10 and 11 give respectively an
invisible gate, a continuation, a split and a merge.

**Circumference theorem for 1L, N ≥ 3.** For a finite closed walk C in
this graph count +1 along each arrow and −1 against it. Call the sum D(C).
Then

    N = 2 + gcd over C of |D(C)|.

The zero seed gives an empty graph. A record of which threads meet without
the directed connections is a different reconstruction problem.

**Divisibility.** Section 7's displacement calculation applies to any
closed walk, even one assembled from different observations. If s and l
are signed short and long counts, s+(N−1)l = 0 and D = s+l = (N−2)w.
Identifying times modulo a period would invalidate the first equation.

**Existence.** We need enough active edges to attain the gcd. Write
d=N−1 and x[t]=S[N+t] for the output of gate t, extending in both
directions. The short edge from t to t+1 carries x[t]. The long edge
from t to t+d carries x[t−1]. Seek a binary sequence h that is 1 far
in the past and 0 far in the future, subject to

    h[t−d] = h[t] = h[t+1] whenever x[t] = 0.

These equalities have finite connected components. Indeed a maximal
zero run starting at i of length k ties together the entire interval
[i,i+k] and links it to [i−d,i−d+k−1]. The latter is the corresponding
interval for a run of length k−1, or a singleton when k=1. This follows
by substituting x[t−N]=x[t]+x[t−1], including both ends of the run.
The run intervals with their trailing 1, plus leftover singleton 1s,
partition the indices. Each interval has at most one longer neighbor
since its start determines that neighbor's start. Chains have length
bounded by N since N consecutive zeros force the zero history. Thus
setting h=1 on every component touching t≤0 and 0 elsewhere works.

Assign the two outgoing edges integer coefficients

    short(t) = h[t]−h[t−d],     long(t) = h[t−1]−h[t].

Inactive edges get zero. Incoming and outgoing sums agree at each gate
by substitution. The finite nonzero support therefore decomposes into
closed walks, traversing negative edges backwards. The coefficients sum
to −d+1 by telescoping. This gives the missing bound on the gcd.

**Check.** The boundary construction above was checked on all 788
moving-register orbits at N=3 through 18, covering 524,264 nonzero seeds.
A walk in the union need not be realizable by a single fixed mask.
In particular, this proof leaves the forward reunion question open.

### A second reconstruction with grouped observations

For a fixed nonzero seed, the space of complete marked-wire patterns
has binary dimension N. Here we retain which marks belong to the same
mask. The map from masks to patterns is linear and has trivial kernel.

To see this, write y[t] for the target mask at gate t. Its first N
readings determine the mask (the last includes the gate-zero update).
The dual recurrence is y[t]=y[t+1]+y[t+N]. The short marks are x[t]y[t].
Over a splitting field, x is a sum of modes a^(−t) and y a sum of b^t
with a,b roots of q from section 2. For b/a=r≠1,

    (r^N+r)a = 1+r^N.

The coefficient cannot vanish for such a pair, so each nonunit ratio
comes from a unique ordered pair. Distinct exponential modes are linearly
independent. If both streams are nonzero, some off-diagonal term survives,
or both consist of the same single root and their product is a nonzero
constant. Thus even the short marks cannot all vanish for a nonzero mask.

## 9. Algebraic relationships and limits on fixed observations

Represent S[t] by its N coefficients on the seed. A triple of positions
satisfies an XOR identity for every seed exactly when its three coefficient
vectors sum to zero. This removes any distinguished output from the
identity. The update schedule still determines which gate ran.

At N=7 the 127 forms in one period exhaust all nonzero binary vectors.
Every distinct pair belongs to exactly one triple, giving 63 triples
through each position and 2,667 in total. These are the points and lines
of PG(6,2). An invertible linear change of basis can carry any ordered
pair of distinct points to any other. Keeping just the triples therefore
loses the distinction between adjacent and distant pairs. At N=8 the
63 forms give only nine triples through each position. To count, fix
one form, XOR it with every other and count matches in the set twice per
triple. Translation gives equal counts at every position.

Under a uniform distribution over **all** seeds, two distinct nonzero
forms are independent fair bits, although a triple can satisfy an exact
constraint. This probability statement depends on the ensemble. The
rule introduces no random inputs.

Three restrictions help interpret the searches below.

- For any fixed sequence of gates F, changing the initial state by δ
  changes the result by Fδ independently of the background. Every
  fixed wire has even XOR over four histories made by independently
  toggling two inputs. A path can read a different wire in each history.
- Even allowing arbitrary separate encodings of memory M and address J
  combined by XOR, k fixed output wires have the form P(M)+Q(J)+c.
  If an arbitrary decoder must return any addressed bit of an unrestricted
  m-bit memory, P must distinguish all memories, so k≥m. This assumes
  fixed locations and time. It does not cover event-dependent retrieval.
- The odd order in section 2 precludes a perfect alternating clock from
  any time-independent function of the moving register sampled at a
  fixed stride, or of fixed sites sampled at a fixed sweep stride.
  It places no such direct bound on irregularly selected encounters.

Substitution of linear forms cannot increase the degree of a Boolean
polynomial. Products such as data times mask can describe relationships
externally. The existence of such a description does not supply an
additional operation on the ring.

## 10. Choosing a value by which target flips

Take two controls S[i], S[j] with N−1≤i<j and S[i]+S[j]=E=S[0]
for every seed. Require binary rank four for E, C=S[i] and the two
old targets X=S[i+1−N], Y=S[j+1−N]. Conditional on E=1 exactly one
target flips, and all eight (C,X,Y) combinations occur. The value
before the flip, equivalently its direction, is

    F = Y + C(X+Y).

It selects X for C=1 and Y otherwise. The observer groups the gates.
Neither gate individually receives all three inputs.

**Restriction on repetition.** Let B=S[1] locally in this section.
Shifting the pair identity one place gives S[i+1]+S[j+1]=B. Hence
X+Y=E+B and on E=1,

    F = S[i+1] + CB + 1 + B.

For two such F values to have identical quadratic terms, their early
controls must differ by aE+bB for constants a,b. Their successors then
differ by aB+bS[2], so the two F values differ by b(B+S[2]). For N≥4
exact agreement on all E=1 seeds forces b=0. Only the same unordered
pair of control forms can reproduce this function, including period
repeats. This argument concerns this particular detector and condition.

**Size 249.** Through output 254976, 14 pairs pass. Of 85 comparisons
with the first pair ending before the second starts, none share even
the quadratic part. At N=7, with controls 6 through 126, nine of 516
comparisons share that part and none agree exactly.

For (i,j)=(63488,63744), the targets are S[63240] and S[63496].
The second output is the comparison at 63745 in section 4. In the
all-ones orbit, translating every index including the condition E by
0, 1, 3, 11, 248, 250, 252 and 254 realizes all eight combinations.
These overlapping windows are examples on one history.

Let a,b,c,d,e be outputs 63985, 63987, 63992, 63993 and 63994.
On E=1 we recover

    C = 1+c+d,    X = a+b+C,    Y = c+e.

Five wires and a contiguous span of ten are separate minima over
254976 consecutive N-bit windows starting at 63746. To reproduce the
search, express C,X,Y,E in each window's basis. Minimize the union
of supports, or its span, over the eight ways of adding E to any
subset of C,X,Y. This suffices even for arbitrary subsequent decoding
of F. No nonzero translation of (C,X,Y) preserves F on every triple.
A change of C exchanges the selected variables, and otherwise one can
select a changed target. Thus any kernel of the observed wires at fixed
E must leave all three coordinates unchanged. Equivalently the observed
forms together with E must span them. This establishes recoverability.
The decoder is external.

## 11. Moving observations and a reversal at size 249

**Question.** Can a distinction seen along one path appear on a second
path after contact, and does it depend on the wire at the meeting?
The masks are supplied by the experimenter and have no effect on data.

### Protocol

Take the next 249 bits at each offset 0 through 65535 of the all-ones
stream as a new initial ring in moving coordinates. Gate zero targets
site zero. In four histories independently toggle initial sites 248
and 200 by bits A and B respectively. Only case 00 is the unmodified
background. Launch the first thread on the initial target wire at site
0 and the second at one of sites 1 through 5. Each mask stays fixed
across the four initializations and evolves by the dual rule.

Count the first gate visited as local tick zero. Read its incoming
control, which says whether the gate flips its target. Stop on reversal.

1. Require both paths to continue forwards to the specified depths in
   all four cases. Require contact in just one case, with the first
   path arriving as control and the second as target at first contact.
2. At some first-path tick after launch and before contact, the four
   readings must distinguish the meeting case from the other three,
   allowing either polarity. No second-path tick before contact may
   already make that distinction. They must subsequently separate
   within the first path's horizon.
3. Look for the same distinction at a second-path tick after separation.
4. In the meeting case only, toggle the incoming control once immediately
   before the first shared gate. Keep the receiver's mask. Ask whether
   it reaches that local tick forwards with a different reading.

Search by branching on each possible marked output. An active output
requires its mask form to equal 1. Impose these binary linear constraints
on the initial mask together for all four histories, including the launch
wire. Section 6 guarantees a unique continuation when an output is marked.
For the intervention, extend the receiver's original constraints with the
altered run. This tests all compatible masks without choosing a new one
after the intervention. Replay candidate masks directly in fixed sites.

| Gates visited per path | Separated route pairs after step 2 | Matches at step 3 | Changed | Unchanged | No forward reading possible |
|---|---:|---:|---:|---:|---:|
| 8 and 9 | 89 | 61 | 0 | 0 | 61 |
| 9 and 10 | 112 | 94 | 0 | 0 | 94 |

Counts include offsets and launches. Step 2 counts route pairs, step 3
counts matching ticks. The windows overlap. These are bounded searches,
not independent trials or a proof that every intervention forces reversal.

### Reproducible example at offset 8726

Use initial mask supports {0,1,2,246} and {4,5,6}, launching at sites
0 and 4. Each reading below gives (gate index, control). Gate t has
inputs S[t+248] and S[t] in the local stream and writes S[t+249].

| AB | First path tick 4 | Common gates within 8 and 9 visits | Second path tick 8 |
|---|---|---|---|
| 00 | (498,1) | — | (753,0) |
| 01 | (498,1) | — | (1000,0) |
| 10 | (251,0) | 252, 500, 501 | (1247,1) |
| 11 | (251,1) | — | (1247,0) |

The second reading is A(1+B), the complement of the first reading.
Freezing the second gate index at 1247 instead gives 1,0,1,0 across
the four histories. The nonlinear distinction depends on where the
path goes. The unaltered case 10 routes are

    first     0 → 1 → 2 → 3 → 251 → 252 → 500 → 501
    second    4 → 252 → 500 → 501 → 502 → 750 → 998 → 999 → 1247.

Immediately **before gate 252** toggle its control at site 2, the
value written by gate 251. The receiver now visits 4, 252, 253 and
501. At 501 its data and mask inputs are both (1,1). Both marks are
incoming, so the thread turns back. The ring keeps evolving. Assigning
a zero to the missing reading would change the experiment.

For a robustness certificate take both input forms at every visited
gate of both original paths in all cases and of the altered receiver
through gate 501 inclusive. Their rank is 14. The fixed intervention
adds constants without changing the linear parts. Adding any background
difference in the common kernel preserves the inputs and hence the
routes by induction. This certifies a family of 2^235 backgrounds.
It does not place them all on the default orbit.

**Interpretation.** The incoming control matters for the continuation
of this receiver. There is no surviving altered reading demonstrating
transfer of a nonlinear bit. Contact alone does not identify a causal
channel. A reversal describes how marked wires connect, with no change
to the forward order of the computations.

## 12. Exact correspondence with CNOT circuits

A gate is the computational-basis action of controlled NOT. For an
invertible binary transformation F the corresponding quantum circuit
permutes basis states by |x⟩ → |Fx⟩. Under forward conjugation, the
supports of Pauli X and Z strings transform by F and its inverse transpose.
Thus the same data and mask equations describe propagation of a pair of
operators. In this interpretation f and g label operators, not amplitudes.

- The parity g·f determines whether X(f) and Z(g) commute (even) or
  anticommute (odd).
- In their product, a marked wire carries Y up to phase. With the usual
  Hermitian single-site Pauli representatives, CNOT exchanges X⊗Z and
  Y⊗Y with a minus sign. These are precisely the two local time reversals.
  Other local transitions have positive sign. Over a full periodic
  history the reversals on each closed thread occur in pairs.
- If an external quantum preparation superposes the zero ring and the
  single 1 at site zero with equal positive amplitudes, one sweep produces
  the GHZ state (|0…0⟩ + |1…1⟩)/√2. Subsequently the two branches follow
  the zero ring and the classical film. At least two active positions
  are needed for entanglement in this example.

The binary dynamics alone supply neither coherent preparation nor a
measurement rule. The sign above follows from the Pauli representation.
It does not derive quantum amplitudes from thread topology.

## 13. Novelty assessment

The initial literature search covered the foundations and thread
analogies. Priority remains open, especially for sections 8–11.

**Established foundations.** Sequential 1L uses the local function of
elementary cellular automaton Rule 60. Update order is essential when
comparing with synchronous Rule 60. See [Dynamics Groups of Asynchronous
Cellular Automata](https://web.math.ucsb.edu/~mccammon/papers/dynamics.pdf).
The moving frame is a linear feedback shift register. [OEIS A046932](https://oeis.org/A046932)
records the same trinomial order, an all-ones XOR recurrence and both
special period families. The three-term constraint is a restricted
instance of the [Ledrappier three-dot system](https://arxiv.org/abs/1901.10432).
In particular, assigning S[i+Nj] to lattice site (i,j) imposes an
additional period vector (N,−1).

**Standard consequences and nearby work.** Linearity, power-of-two
decimation, cyclic address rotations, the reciprocal-polynomial decoder
test and the delayed comparisons have short algebraic explanations.
Treat them as useful specializations. The quantum correspondence belongs
to [Clifford and stabilizer theory](https://arxiv.org/abs/quant-ph/0406196).
Related work includes [fractal dynamics on a CNOT lattice](https://arxiv.org/abs/2102.05745)
and [Pauli webs in quantum circuits](https://arxiv.org/abs/2502.00957).
Shared ingredients do not establish equivalence of the update schedules
or the loop constructions.

The projective geometry at maximal period follows from exhausting the
nonzero binary forms. The fixed-wire bounds and the polynomial restriction
on repeated flip readings are elementary once the detectors are specified.

**Candidates for a distinct contribution.** The most specific results
are the spatial winding parity formula, the arithmetic restriction on
the default thread, and the relation between fixed-mask reunions and
winding. The active-graph reconstruction adds an existence argument
specific to the zero runs of 1L. The moving-path experiment supplies a
reproducible example and a bounded negative result. Its generality remains
unknown. The loop statistics suggest sharper classification problems.
This review did not establish whether these statements already occur
in other terminology. Compare with homology of periodic circuit flows,
binary vertex models and sequential dynamical systems before claiming
novelty. The numerical size of a period alone is weak evidence.

## 14. Recommended research programs

1. **Follow the reversal.** Start at gate 501 in the altered case of
   section 11. Trace both marked inputs backwards to their next turns.
   Record reconnections and compare with the original history. At the
   intervention specify how to treat the changed wire at the boundary,
   since an external flip need not conserve its mark. Seek a structural
   explanation or a counterexample to the loss of forward readings.
2. **Test internal use.** Specify the receiver, event selection and
   readout before varying the inputs. Seek a consequence at a later
   ordinary gate, with a fixed-gate control experiment. Separate an
   altered value, a missing event and a different route. Ask whether
   data alone can supply the observation, respecting the decoder
   restriction in section 5. A backward trace cannot by itself establish
   a forward causal effect.
3. **Reduce the information needed for reconstruction.** Remove arrows
   from the active graph. Can distinct valid orientations yield different
   circumferences? Bound the neighborhood needed to recover N. Compare
   what survives in the triple system, a single mask and the full union,
   and under different schedules realizing the same end-to-end map.
4. **Prove or disprove unequal forward reunions.** For every nonzero
   seed and N ≥ 3, must two fixed masks give such a pair? The 54 late
   cases in section 7 test proposed bounds. A closed walk in section 8
   may switch masks and reverse direction, so a separate argument is
   needed.
5. **Classify periodic threads.** Prove or disprove the Q and Q+1
   conjectures of section 6. Use gate translation symmetry to reduce
   the torus to one stream period. Seek an exact winding algorithm
   that avoids tracing an exponentially long orbit. Compare the
   resulting invariants with Pauli propagation in CNOT circuits.
