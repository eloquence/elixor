# Elixor research notes

Elixor updates one bit at a time on a ring. The update order makes a
difference. It makes the evolution reversible, lets a later bit encode
comparisons between distant events, and gives a natural way to trace how
a parity observation depends on the evolving state.

**What does the transition from bits to triangles teach us about the
transition from triangles to an unknown Level 3?** At Level 1 a local
XOR rule advances a ring. At Level 2 the N by N film makes extended
objects visible. Their boundaries, growth, closure and composition
admit exact rules. We want to know whether those processes in turn
form a vocabulary with comparable symmetry and predictive power.

The strongest current candidate is a circuit that survives changes
of resolution. A nonlinear bit marks where it branches in its refinement
history. The marks obey an exact four-way parity law and the complete
finest mark stream preserves all information at size 249. Two identical
births can nevertheless develop very differently. **We have a law
across scales. Autonomous evolution of the new objects in time and
their precise relation to the triangle processes remain open.**

### Reading guide

| Sections | Question |
|---|---|
| 1–4 | What does the rule preserve, repeat and remember? |
| 5–8 | How do observations trace paths, compare durations and recover geometry? |
| 9–12 | What can fixed wires, moving observations and the quantum correspondence express? |
| 13–14 | How did a visible growth pattern lead to a smaller recurrence inside the film? |
| 15–16 | How do triangles compose, and how can widths generate the whole history? |
| 17 | What geometry and information follow from sharing dyadic equations? |
| 18 | What forces circuits to persist, and what does their nonlinear mark preserve? |
| 19–21 | What must Level 3 explain, what may be novel, and which tests come next? |
| 22 | Where should we look for the equivalent of the film operation? Ten ranked hypotheses. |
| 23 | Which research tools are worth rebuilding, and how should we check them? |

For the shortest route to the structural results read sections 1–3,
then 13–19. For the next discovery experiment start with section 22.
The derivations use the original 1L rule throughout.
Masks, searches, measurements and one-time interventions are explicitly
introduced by the investigator.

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

There is also an exact change of basis. Let H be the single-qubit
Hadamard, W its N-fold tensor product, and U(F) the permutation above.
Then W U(F) W = U(F^(−T)). Indeed the coefficients of W|g⟩ are
2^(−N/2) times the characters (−1)^(g·x). Replacing x by F⁻¹x
transforms their labels by F^(−T), just as for observation masks.

**A limit on reconstruction.** The positive and negative GHZ states
and an equal incoherent mixture of their two basis branches have the
same basis histories with the same weights under every such circuit.
The expectation of X on all qubits jointly is respectively +1, −1 and
0. A function of those histories and identically supplied masks must
give the same answer in all three cases. A reversal sign in operator
propagation cannot supply the missing initial coherence. Efficient
simulation of this restricted circuit family leaves the computational
power of general quantum circuits unresolved.

## 13. Discovering processes in the film

The film already changes the unit of observation. Placing N consecutive
sweeps in a square exposes extended structures that a single row obscures.
Stacking frames or changing coordinates can reveal relationships, but
adds no independent state. A stronger test for a new description is
whether its objects can predict the next objects under a repeatable rule.

### Sampling the size-249 orbit

For direct access to frame f, compute X^(−62001f mod M) modulo q by
binary powering (section 2). For 0≤k<N, applying B^k to the all-ones
seed gives k zeros followed by ones. Hence the prefix XORs of the
reduced polynomial's coefficients, in increasing degree, give the
starting row. Generate the following rows by the ordinary rule. This
uses exact integer addresses even near the end of the period.

A discovery experiment combined local scans, distant jumps and adaptive
follow-ups. Each visit examined two full consecutive frames. Candidate
features included frequencies of six-bit words, pairs of three-bit words
one frame apart and distances between occurrences of identical 20-bit
words. Each word voted for the distance to its nearest previous copy.
At the winning distance all matches were counted directly, including
overlaps. This can miss other strong distances.

Novelty measured distance to the closest member of a changing bank of
up to 96 examples. An increase in the peak count of a repeated patch
also favored a return visit nearby. Every third visit could follow a
previous find. A mixed survey from frame 32 made 1366 local visits,
1365 distant jumps and 1365 follow-ups. Its distant stride was

    1 + floor(M × 0.618033988749894848204586834365638117720309179805762862135448622705260462).

The added 1 makes the stride coprime to M. The unadjusted stride shared
a factor of seven. Coprimality allows access to every address in principle.
These visits sample a minute, deliberately biased subset of one orbit.
Novelty is a search heuristic. Neither a high score nor a repeat count
establishes an independent process.

One follow-up found 64503 matching 20-bit windows at spacing 8192 in
frames 31–32, with a longest run of 248 bits. In frames 32–33 the winner
changed to 8068, with 21991 matches and a longest run of 168. A distant
example had 379 matches at spacing 17468 and a longest run of 41,
beginning the pair at frame

    158418254613252031028429476785771536731060893406992449712799938314370588

### From square patches to a candidate law

The row immediately above a given row is its adjacent XOR. A side-k
square is therefore determined by 2k−1 stream bits ending at its lower
right corner. Conversely, the bottom row and the left edge recover
the missing prefix, one bit per row. This gives an exact patch index.

One 16 × 16 patch at top left (14,15) in frame 64 has the key of
30 zeros followed by 1. Its apparent abundance changes sharply.
Group copies with consecutive lower-right rows in the same column.

| Frame | Patch copies | Vertical runs of copies |
|---:|---:|---:|
| 61 | 35 | 5 |
| 62 | 74 | 9 |
| 63 | 65 | 7 |
| 64 | 129 | 15 |
| 65 | 99 | 6 |
| 66 | 0 | 0 |

Compare every pair of runs in successive frames 61–66, excluding runs
touching the vertical limits for a complete patch. The most frequent
change in (column, top row, bottom row) was (0,−1,+7), occurring 16
times. The next most frequent changes occurred four times each. At
columns 200 and 150 two runs grew through lengths 4, 12, 20 and 28.

| Frames compared within interval | Eligible predictions | Predicted start found | Both ends correct |
|---|---:|---:|---:|
| 61–66 | 39 | 16 | 16 |
| 67–511 | 416 | 114 | 114 |
| 512–4095 | 325 | 58 | 58 |

Require both the source and predicted run to fit strictly within the
vertical limits. All 172 later start matches also gave the predicted
length. Most eligible predictions had no such match. This distinction
motivated looking at what fills the region when the patch disappears.

## 14. Empty triangles and their successor textures

### What counts as one object?

Use the unrolled 1L film. One step right adds 1 to an address, one down
adds N. Continue across display seams with those same displacements.
A lower-right corner b has frame floor(b/N²), column b mod N and row
floor(b/N) mod N. Count an object once by its corner even if its tip
or base falls outside that displayed square.

In a nonzero history a **maximal empty triangle** of side h has a
maximal run of h zeros ending at b and a 1 immediately below b.
Its row k up from the base has h−k zeros ending at b−kN, for 0≤k<h.
Indeed taking adjacent XOR shortens a maximal run by one from the left.
In the row below a run, the control propagates unchanged across the
zeros, so the region either grows by one or closes. Runs have length
at most N−1. Every zero belongs to exactly one maximal triangle. This
is the same run geometry used in the circumference proof in section 8.

The section 13 patch marks right boundaries where a run has reached
width 30. A complete triangle of side h≥30 contributes h−29 copies
before display clipping. The patch corner is one column to the right
of the triangle. Thus the lengths 4, 12, 20 and 28 correspond to sides
33, 41, 49 and 57. A patch count alone misses the smaller objects.

### A smaller recurrence inside the next region

**Exact identity.** At N=249 put Y[t]=S[t+63744]. Section 3 with
stride 256 gives S[t]=Y[t]+Y[t−256]. Since 256=249+7, one ordinary
update expands the last term. Thus

    S[t] = Y[t] + Y[t−7] + Y[t−8].

An empty triangle ending at b constrains a larger triangle of side
h+8 ending at b+63744. Relative to one frame later its right corner
moves down seven rows and its tip moves up one. The two displacements
are 63744 and 61752 stream positions, respectively.

Read the eight leftmost bits of the larger base, at addresses
b+63744−h−7 through b+63744−h, as a **texture code**. Extend this
word z from left to right. The h zeros of the old base give exactly
the h equations needed to finish the new base.

    z[j] = z[j−7] + z[j−8]    for j ≥ 8.

This is the size-8 1L stream read backwards. Row k up from the new
base has length h+8−k and starts at z[8k]. To see the skew, extend
the recurrence as far as necessary. Adjacent XOR gives
z[j]+z[j−1]=z[j+7], and each row starts one column farther right.
This is a constrained region of the size-249 film. Its eight initial
bits come from the later region, so the empty shape alone does not
forecast the code.

**Growth and contraction.** Code 00000000 gives an empty larger
triangle. Every other code puts some ones inside it. Conversely any
empty triangle of side H≥9 gives an empty predecessor of side H−8
under this alignment. When both bases are empty, substituting at the
two exterior positions of the shorter base gives the corresponding
exterior bits of the longer base. Below the right corner, the three
Y terms are equal because the row above is empty there. Their XOR
equals that common bit. Hence maximality passes both ways.

For example, in frame 64 two side-49 triangles end at (199,66) and
(149,132). In frame 65 they have grown to side 57 at (199,73) and
(149,139). In frame 66 the corresponding side-65 regions have codes
10011001 and 10001000. Each reconstructs all 2145 pixels of its crop.
This explains the loss of the large white areas without assuming an
individual object persists inside a texture.

**General family.** For N=2^m−e+1 with 2≤e<N, use displacement N·2^m
and substitute e for 8. The two lags are e−1 and e. The same relation
holds on arbitrary patterns. Two enlarged windows with identical
smaller patterns differ by a reversed size-e texture. This gives a
recursive question about regions, without adding independent bits.

### Checks at 249

| Starting frame | Frames | Minimum source side | Examined | Empty successors | Distinct codes | Pixel comparisons |
|---:|---:|---:|---:|---:|---:|---:|
| 0 | 4096 | 8 | 377674 | 16741 | 256 | 65390273 |
| 0 | 4096 | 30 | 1146 | 342 | 132 | 1182419 |
| 10^70 | 128 | 8 | 7860 | 40 | 256 | 1211966 |

All pixels matched. The second row is a subset of the first. Overlapping
windows contribute separately. All 217618 maximal triangles of side ≥9
in the first interval passed the predecessor check. In each scan retain
extra frames on both sides for complete unrolled comparisons.

## 15. Composition of extended regions

A record consists of a maximal empty triangle's corner, side and
texture code. The code becomes available after the corner. We can
combine two such records to predict another under specific alignments.

### A symmetric rule for the three edges

For a power of two d, align parent A by advancing its stream address
by d and B by Nd. Section 3 gives S[i]=S[i−d]+S[i−Nd]. Take the
translated corner of A as (0,0). For B try each (x,y) satisfying

    x + Ny = bB + Nd − bA − d

whose bounding box overlaps A's. This allows for the seam. A triangle
is defined by column ≤ R, row ≤ D and column+row ≥ C. Intersect the
two by taking the tighter bound in each direction.

    CA = 1−hA,  CB = x+y+1−hB
    R = min(0,x),  D = min(0,y),  C = max(CA,CB)
    h = R+D−C+1,  b = bA+d+R+ND.

Skip h≤0. The overlap is empty in the output. Test the first positions
b+1, b+N and b−h outside the three edges. At an untied bound one input
is on its occupied border and the other inside its zero region, giving
1. At a tie both borders are occupied and cancel. With no ties (b,h)
therefore specifies the full maximal triangle.

The rule has a symmetric form. From a point in the common region,
measure distances to corresponding edges in all three triangles.
For each direction, two unequal distances give their minimum in the
third, while equal distances give a strictly greater third distance.
**The minimum occurs exactly twice in each direction.** This statement
does not designate which triangle was constructed last.

### Texture composition at size 249

Crop each enlarged parent to the enlarged common triangle. Advance
its eight-bit word using the reversed size-8 recurrence by eight times
the number of rows up, plus the offset within the row. The advances are

    A: C−CA−8D
    B: C−CB+8(y−D).

XOR the aligned words to get the common crop's code. This works
because the same stride identity holds at every position in the
enlarged crop. Each input record needs only eight texture bits.

**Example.** Use d=131072 and the following two earlier records.

| Region | Frame | Corner (column,row) | Side | Original code | Advance | Aligned code |
|---|---:|---|---:|---|---:|---|
| A | 653 | (191,208) | 31 | 00000001 | 40 | 00110011 |
| B | 129 | (50,134) | 56 | 11111111 | 20 | 00110000 |
| Result | 655 | (40,232) | 26 | 00000011 | 0 | 00000011 |

Here (x,y)=(10,−5) and (R,D,C)=(0,−5,−30). A supplies two edges,
B the base. The result predicts the side-26 empty region and the
595 pixels of its side-34 successor.

### How far do coincident boundaries extend?

An isolated pair of tied records gives only a lower bound. Use the
surrounding triangle widths along three rays from the exterior points
above, continuing in directions +1, +N and −1 respectively. At a tied
edge both input profiles start with a 1. In each profile measure the
distance to the next 1, equal to one plus the intervening empty width.

- If equal, accumulate that distance and repeat from the two new ones.
- If unequal, add the smaller distance and stop. Exactly one input
  is occupied there. The accumulated distance is the extension.
- An untied side needs no extension.

The output remains empty exactly as long as the input profiles agree.
Each ray exits through its corresponding edge. For extensions r down
the +1 ray, u down the +N ray and l down the −1 ray, the full triangle
has corner b+r+Nu and side h+r+u+l. Rewind the common crop's code
by l+8u steps for the full code. The size-8 texture period divides 63
since X^8=X+1 for its inverse shift implies X^64=X.

### Predictions and reconstruction are different tests

In corner frames 0 through 4095 of the all-ones 249 orbit, require
both parents and the common triangle to have side at least eight.
Enumerate from the input records, then check the output against the
film. The last column requires both parent codes to be available
strictly before the predicted tip, at address b−N(h−1).

| d | Tied overlaps | Untied | Untied, smaller than both parents | Untied, both codes before tip |
|---:|---:|---:|---:|---:|
| 65536 | 16292 | 7962 | 5055 | 2247 |
| 131072 | 12440 | 7114 | 4019 | 7114 |
| 262144 | 10338 | 6092 | 3598 | 6092 |
| 524288 | 5961 | 3961 | 2282 | 3961 |

All untied predictions agreed. The 19414 early predictions covered
18698 distinct corners among 377674 qualifying triangles, about 5%.
Assign each predicted record depth one plus the maximum depth of
its parents, taking the longest path when several predictions agree.
The longest path had eight steps. Each step still needs a second parent.

The width profiles resolved all 45031 tied overlaps, including 28454
with one tie, 13262 with two and 3315 with three. Corners, sizes and
full codes agreed. One side-eight core gained (32,23,1), giving side
64 at (15,105) in frame 1035. This check used surrounding slices of
all sizes. It did not impose the early availability test. Neither scan
derives the choice of stride or the registration of the two regions.

## 16. A complete evolution rule for triangle widths

There is a second way to move up from pixels. It has a different
strength from the spatial composition rule. It determines its own next
event, using only an ordered list of positive integers summing to N−1.

### The queue and its inverse

A part a represents a gap of width a−1 between ones. A unit is an
empty gap and must be retained. At each event take the first two
parts a,b and place replacements at the back.

    [a, b, rest]  →  [rest, a+1, 1 repeated b−1 times]

The first width grows by one. The second closes a triangle of side
h=b−1, releasing h units. Side zero emits no triangle. The sum of
the parts stays fixed while their number changes. At N=8, for example,

    [2,3,2] → [2,3,1,1] → [1,1,3,1,1] → [3,1,1,2].

When only [N−1] remains, emit side N−1 and replace the list by N−1
units. For the inverse remove the trailing r units and preceding
nonunit c, then prepend c−1,r+1. Reverse an all-unit list to [N−1].
This includes the one-part fixed queue at N=2.

For the default history start with N−1 units and t=0. For plotting,
advance t by a+b, or 2N−1 in the single-part case. Each positive
emission places an empty triangle of side h with corner t−1. Fill
the complement with ones. The queue uses neither t nor the rendered
film to select a transition. A triangle is placed on completion, so
some of its pixels lie earlier than the event reporting it.

### Why the rule is exact

Take a window S[t] through S[t+N−1] with both ends 1. Distances
between successive ones give the ordered list. Every nonzero orbit
contains such a window. Otherwise the two XOR inputs never both equal
1. Summing the recurrence as ordinary addition over a stream period
would equate the number of ones with twice itself.

For two parts a,b the window starts with

    1, (a−1 zeros), 1, (b−1 zeros), 1.

Starting with control 1, the next a+b writes give a zeros then b ones.
No earlier shifted window has both ends 1. The only possible intermediate
start at shift a has far end zero. At shift a+b the retained suffix gives
the remaining parts, then a distance a+1 and b−1 unit distances. The
b−1 zeros just before the shift have ones on either side and a one
below their right corner. The preceding a−1 zeros have zeros below and
continue growing. With one part the next writes are N−1 zeros then N
ones. The new gap closes and the all-ones window returns.

Thus the queue is the exact **first-return map** on windows with both
ends 1. Every step processes two occupied positions and the intervening
gaps. Every maximal run grows or closes, giving the decomposition in
section 14. For a general nonzero seed choose a return window and
retain its phase to recover the original time origin. The all-zero
orbit has no such window and is handled separately.

There are 2^(N−2) ordered compositions of N−1, exactly as many as
windows with both ends fixed at 1. The queue changes the vocabulary
and clock without losing that information. Dropping small gaps, the
ordering or the front of the list is a separate reduction problem.

### Counting elapsed time from completed shapes

For a complete nonzero stream period of m gates, count each completed
positive side h once by its corner. The number of parts changes by h−1
per event, including zero emissions and the single-part case. The net
change is zero over the cycle. Each event accounts for two ones and
the empty triangles partition the zeros. Consequently

    queue events       = sum h
    occupied positions = 2 sum h
    zero positions     = sum h(h+1)/2
    m                  = sum h(h+5)/2.

The unordered multiset of completed side lengths suffices for the
last identity. A cropped frame can cut through open regions and need
not satisfy it. The identity recovers duration, not event order.

**Verification.** In default size-249 frames 0 through 4095 the queue
completed 60,880,557 events. All 29,489,194 positive triangles agreed
in corner and size with direct evolution. Of these 377,674 had side
at least eight and the largest had side 64. At sizes 2 through 16,
all 32,767 return windows matched the binary dynamics and inverse
tests. The clock identity held on all 303 nonzero stream orbits.

## 17. From triangle composition to a branching geometry

Section 15 starts by choosing which triangles to align. What if we keep
*all* the dyadic alignments supplied by the rule and ask which equations
belong together? A local answer follows from canceling their shared bits.
It gives both a new geometry and a way of testing whether a proposed
structural vocabulary is just another copy of the original stream.

### Four equations on six addresses

Write F(t,d) for the face with bits S[t], S[t−d], S[t−Nd], whose sum
vanishes for d a power of two. Use the actual stride as the second
argument. Group these four faces as a tetrahedron T(t,d).

    F(t,d)      F(t−d,d)      F(t−Nd,d)      F(t,2d)

The first three sum to the fourth. Write a,m,b for S at t,t−d,t−2d.
The other three edge values at t−Nd,t−(N+1)d,t−2Nd are a+m,m+b,a+b.
Each pair of faces shares an edge address. Glue copies of the *same
equation at the same addresses*. For N≥5 the owners of F(t,d) are

    T(t,d), T(t+d,d), T(t+Nd,d), and, if d>1, T(t,d/2).

Join every pair of owners. The bottom has nine neighbors per node,
higher layers twelve. This graph exists before the bits are chosen.
The tetrahedron records incidences. Even transporting the endpoints
of edge zero around T(1,1), T(N,1), T(N+1,1), T(1,1), matching edge
addresses on each shared face, exchanges them. A Euclidean embedding
or a physical spin does not follow.

**Geometry tests.** On eleven finite cylinders with shuffled node
names and adjacency lists, a decoder recovered all 826,758 locations
up to a translation per cylinder. It used the known graph family and
visible scale boundaries. The lower rim is distinguished by degree
and triangle counts, distance from it gives scale, and straight rays
on the rim meet after N−1 steps. Common neighbors above it distinguish
the address direction. This experiment used the complete graph.

In the unlimited, unwrapped graph one ascent from T(t,d) can land at
T(t,2d) or T(t+2d,2d). After r ascents there are 2^r distinct addresses.
From stride one the radius-r volume is at most (r+1)(1+4Nr·2^r) by
bounding the largest possible displacement. Its r-th root tends to 2.
Any fixed scale ceiling instead gives asymptotically linear growth.
At 249 with four layers, the volume ratios for successive doublings
from radius eight are 8.06 and 3.88. The first alone looks cubic.

Keeping only crossings through faces with two ones makes connectivity
state dependent. For odd N, from an anchor carrying one choose either
to ascend there or to move to its unique occupied input and ascend
there. Both anchors carry one and differ by d modulo 2d. Later choices
preserve that distinction. Thus even this restricted graph reaches
at least 2^r nodes within 2r crossings from such a root. Graph distance
counts crossings, with no charge for obtaining long-stride observations.

### A shape that obeys the original clock

Color the occupied edges. The eight allowed states are cuts of the four
vertices into two binary classes, modulo exchanging the classes. There
is one empty state, four three-edge stars and three four-edge loops.
The star indicator is the parity of the three spokes m,a+m,m+b.

    H(t,d) = a + m + b
    H(t,2d) = H(t,d) + H(t−(N+1)d,d).

At fixed stride H is a sum of translates of S, so it obeys 1L even
at unit time steps. Among binary functions of the three shape names
only zero and H obey the two-input XOR rule on every attainable triple
at 249. Two star inputs allow either empty or loop as the output.
The distinction between empty and loop is nonlinear and the two input
shapes alone fail to predict it.

The kernel of the bottom star stream consists of solutions of
S[t]+S[t−1]+S[t−2]=0. Its nonzero possibilities are the three phases
of repeating 011. They satisfy 1L exactly when N ≡ 2 (mod 3). Then the
rank is N−2 and all three phases give loops everywhere. Otherwise N
consecutive bottom stars determine the seed, including at 249.

**Exact ranks at 249.** Express the stars at identified nodes as linear
forms in the seed. Around T(0,1) the ranks for radii zero through six
are 1, 7, 16, 34, 70, 142, 249. At five crossings even the central
shape can be ambiguous between empty and loop. At six, 249 selected
readings in a ball of 11,325 recover everything. Restricting to paths
with nonincreasing anchors first gives full rank at nine crossings,
and staying at stride one takes 83. Anonymous active neighborhoods
remain a separate problem.

**Quantum check.** At 249 each valid stride-two face allows all 16
joint choices of its four owners' star bits over arbitrary seeds
(joint rank six including two face bits). They coexist in a single
classical assignment once the seed is fixed. For two distinct basis
completions, the equal positive and negative superpositions and their
incoherent mixture have identical sampled basis statistics. A quantum
observable flipping the three differing edges exchanges the completions
and has expectations +1, −1 and 0 respectively. No statistic of sampled
classical histories can recover that sign. This limits the branching
analogy and leaves the complexity question in section 12 open.

## 18. A nonlinear bit and a persistent circuit

Stars reproduce the original law, yet plotting them still shows
triangles. To look for a counterpart of an *extended* triangle, ask
what the local constraints force to persist across many tetrahedra.

### Resolve a face toward smaller strides

Take a coarse face F(t,D), D=2d. Join its two occupied address labels
by a segment, leaving 000 blank. Follow its unique finer owner T(t,d)
and replace the face by its three stride-d faces. Each occupied inner
address is shared by exactly two pieces and each occupied outer address
by one. There is no choice of route once this direction is selected.

| a,m,b | Coarse face | Finer segments | Mark q |
|---|---|---|---:|
| 000 | blank | none | 0 |
| 001, 100, 111 | occupied | two in series | 0 |
| 011, 101, 110 | occupied | three in series | 1 |
| 010 | blank | three forming a closed circuit | 1 |

A blank face can therefore hide a circuit. Once born it stays connected
and closed because every segment is replaced by a path with the same
endpoints. For D<N the addresses t−x−Ny with x,y≥0 and x+y≤D are
distinct. The three half-size patches meet only at corners, recursively,
so the circuit stays simple. Count births under other blank faces
separately. This argument uses a directed part of the network. A
four-edge loop inside one tetrahedron and a circuit traced through
many refinements are different objects.

### Any three marks determine the fourth

Mark a tetrahedron if all three finer faces are occupied. This uses
the distinguished coarse face, unlike the star test. The table gives

    q(a,m,b) = m + ab.

For D divisible by four let a,u,m,v,b be five bits at successive
quarter-stride offsets from t toward the past. The three child triples
are (a,u,m), (m,v,b), (a+m,u+v,m+b). Their marks sum to

    (u + am) + (v + mb) + (u + v + (a+m)(m+b)) = m + ab.

**Uniqueness within this question.** Enumerate the 256 Boolean functions
of the ordered triple. Require even parity on the parent and three
children for each of the 32 words. With truth-table index 4a+2m+b the
only masks are 0, 108, 147, 255, giving the constants, q and its
complement. The observation is quadratic in the bits. The underlying
update remains linear. The symmetric four-place constraint relates
scales and supplies no choice of finer history from a parent alone.

A marked parent has one or three marked children. All are three-step
passages on the very same path because all its fine faces are occupied.
At least one uninterrupted lineage of marks therefore reaches the
last split. The lineage can branch while the circuit itself has degree
two. An unmarked parent can generate two marks, one possibly a separate
birth. Parity applies to all children together, including such births.

### What the law forces and what the orbit does

For a birth at D=2^k the first perimeter is three. Each refinement
doubles the length and adds the number of three-step passages, at
least one. Hence the final unit perimeter L satisfies

    2D−1 ≤ L ≤ 3^k.

Both bounds are attainable over arbitrary seeds for D<N. In the D+1
consecutive bits from t to t−D put a single one at the midpoint for
the minimum. This gives two single-endpoint pulses and a double-endpoint
word. Each single pulse splits in two, while the double reproduces that
same trio. For the maximum set bit i to one when min(i,D−i) is nonzero
modulo three. The two halves and their XOR are three phases of repeating
011, forcing three-way splits throughout this finite patch.

At D=4 only 7 and 9 occur. At D=8 the exact list is 15, 16, 17, 18,
19, 21, 23, 27. An independent construction joining unit faces checked
the traces for all 512 nine-bit inputs.

**Survey.** Two blocks of 63,489,024 consecutive anchors each on the
249 all-ones orbit, with preceding history included at block boundaries.
For every dyadic stride through 128, add the three finer open lengths.
Pass that sum upward only for an open face. For a birth record it as
a separate perimeter and pass zero. At stride 128 the results were

| Block start in bits | Births | Shortest | Mean | Longest |
|---|---:|---:|---:|---:|
| 0 | 7,691,057 | 274 | 683.648 | 1,400 |
| 10^70 | 7,936,610 | 406 | 732.339 | 1,449 |

For uniform independent seed bits conditioned on a birth the mean is
3(5/2)^(k−1), about 732.422 here. Given the coarser boundary word,
each new midpoint is a nonempty XOR of still-unrevealed odd positions
in the finer word by iterated adjacent differences. Each active segment
thus has mean offspring 2.5. Siblings need not be independent. The
survey windows contain overlapping patches from one deterministic orbit.

Two births with identical six initial bits in the first block illustrate
the remaining freedom. Their successive perimeters are

    t =  4,031,873       3    7   15   31   63   127    274
    t = 35,536,805       3    9   27   81  211   561  1,400

Even the first refinement after birth is undetermined by that local
state. The law constrains possibilities without selecting the history.

### The finest marks retain the entire 249 stream

Suppose two streams agree on q at d=1 everywhere. Their difference Z
obeys 1L. It cannot contain 010 because flipping just the central bit
flips q. It cannot contain 0011 because adjacent differences would
give 010 shifted by N. A nonzero Z is periodic by finite reversibility
and contains both symbols. A run of at least two zeros would end in
0011 since isolated ones are forbidden. Finally 111 would give 00 by
adjacent differences. Thus zeros occur singly and ones in pairs.

The only nonzero candidate is repeating 011 up to shift, possible
exactly for N ≡ 2 (mod 3). There all three phases indeed have constant
q=1. At 249 only Z=0 remains. The nonlinear and linear descriptions
therefore have the same exceptional sizes for injectivity. This proof
uses the complete indexed mark stream. It gives no fixed local decoder,
no claim about 249 consecutive marks, and no reconstruction from one
circuit.

## 19. What would count as Level 3?

The square film works because a row spans the delay of the rule.
Successive comparisons line up and a single run forces a whole region.
A viewer can track a growing boundary before knowing its individual
bits. The transferable lesson is to find which relations make many
events behave as one object. Neither another axis of length N nor a
particular screen shape is required.

### Working requirements

1. **Derive the objects.** Use the same history and specify how to
   recognize an instance, its neighbors, and its continuation or end.
   State which choices of origin, orientation, alignment and scale the
   observer supplies. Test what survives changing those choices.
2. **Explain Level 2.** Identify what a new object groups or predicts
   about triangle births, motions, contacts, textures or closures.
   An exact recoding of individual bits can still leave this whole
   question unanswered. Check whether the correspondence works both
   ways and identify any lost distinctions.
3. **Recover a symmetry.** Exhibit a uniform local composition law
   and specify which roles can be exchanged or inferred. Test the
   allowed configurations, including ties and empty regions. A visual
   resemblance or a correlation on one orbit is insufficient.
4. **Show coherent behavior and predictive closure.** Name the clock,
   give the state available to the observer and predict what happens
   next using that vocabulary. Distinguish a constraint on allowed
   refinements from a generator of refinements and from time evolution.
   Account for any extra boundary data and for the cost of obtaining it.
5. **Test generality and explanatory gain.** Check arbitrary small
   seeds and distant full-resolution windows at 249, vary N and keep
   exceptional families visible. Show what becomes easier to predict
   or explain. Compression is welcome but optional. A lossless change
   of variables can expose a new law.

Distinguish three milestones. **Emergence** means we can recognize
coherent behavior before we have a rule for it. **Symmetry** means
we can state and test relations between instances. **Autonomy** means
we can continue the history in this vocabulary alone, possibly on a
clock of its own. We saw triangles long before finding the queue.
Require the same patience here. Seek emergence and symmetry first.

A useful candidate can meet only some of these requirements. Reserve
the stronger claim of an autonomous Level 3 for a description that
meets them together. Three-dimensional appearance, physical realism
and quantum behavior are separate hypotheses.

The same history now has several exact descriptions. They retain
different information and answer different questions.

| Description | What it explains | What it still assumes |
|---|---|---|
| Stream | Every event from N successive bits | The gate order |
| Threads | Continuity, encounters and windings | A mask and a rule for reading the path |
| Directed active graph | Circumference | Event identity and local arrows |
| Aligned triangles | Three-way constraints on edges and textures | Registration, codes and neighbors at ties |
| Width queue | Every next structural event and its duration | Ordered gaps of all sizes and a front |
| Stars | Exact 1L evolution of a geometric bit | Identified locations, no new triangle dynamics |
| Circuit marks | Symmetric parity and persistent lineages | A scale direction and unresolved finer choices |

### Test for autonomy

For a proposed description D of a state, choose its clock first. Let
F advance the underlying state by the corresponding interval, possibly
to a specified return event. Exact closure asks for a rule G such that

    D(F(U)) = G(D(U)).

A decisive counterexample is a pair U,V with D(U)=D(V) but different
next descriptions. If durations are observable, they must agree too.
For approximate laws report predictive errors on unseen histories and
the cost of retaining residual information. A fit conditional on the
object surviving should be scored separately from survival itself.

This gives a concrete test for proposed analogues of physical objects.
Specify how to identify a structure through change, which perturbations
preserve it, and how an encounter affects a subsequent process. To test
for emergent geometry, define neighbors by those interactions, measure
how many distinct objects are reachable within a given number of steps,
and check whether independent types of object agree. Control for the
ring seam, finite size, chosen clock and the alignment rule. Neither
a third spatial dimension, a physical theory of time, an internal
observer nor equivalence of classical and quantum computation follows
from the results here.

## 20. Novelty assessment

The initial review covered the foundations and thread analogies.
A narrower follow-up checked the geometric constructions below.
This is a ranking of claims worth investigating. Priority remains open.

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

**Structural results to investigate for prior art.** The texture rule
specializes the dyadic identity. The queue has a short derivation from
runs and a first-return condition. The combination of boundary extension,
texture transport, reversible width evolution and a period formula in
terms of completed shapes is worth comparing with existing work on
additive cellular automata, run-length encodings, induced maps, integer
compositions and substitution systems. Reproducing a large finite search
validates examples. It does not establish historical priority.

**Revised assessment of the branching geometry.** The local cuts
are the standard cases of [marching tetrahedra](https://davc.hpc.mil/gettingStarted/Marching_Tetrahedra.html).
The recursively joined corner patches have the geometry of a finite
Sierpiński gasket, where [self-avoiding paths](https://www.ms.u-tokyo.ac.jp/journal/pdf/jms070105.pdf)
are already studied. The star field is a linear filter. Its closure,
the existence of short and long paths, and an attractive rendering
are weak claims to novelty. The geometry is selected by a precise
gluing convention whose physical significance remains unestablished.

**Highest priority for comparison.** The most promising result is the
combination of a uniquely selected quadratic parity under refinement,
its interpretation as a forced lineage on a circuit, and the criterion
for recovering the full stream from the finest marks. The common
period-three obstruction for two very different observations is
especially specific. The truth-table search alone is small. A stronger
contribution would classify which contour histories are realizable and
relate their evolution to the triangle queue. Check prior work on
nonlinear observations of additive automata, symbolic dynamics,
parity constraints on recursive lattices and contour models. The
six-crossing rank threshold is an exact result for a particular graph,
sensor and N. Its scaling and dependence on labeled locations matter
more than the number six in isolation.

Nothing here establishes new fundamental physics, nonlinear elementary
dynamics, or a classical simulation of general quantum computation.

## 21. Recommended research programs

**First test for the circuit candidate.** At a fixed stride and
anchor, encode the ordered splits around a circuit, including their
ancestry. Compare histories up to cyclic shift and reversal, retaining
orientation separately as a control. Enumerate short boundary words
and group identical partial histories. Find the first pairs that
disagree about the next splits, then test which adjacent marks or
boundary observations resolve the disagreement. Section 18 already
rules out the birth state alone. Check whether parity suffices for
realizability or whether overlapping patches impose further constraints.

**Connect that test back to the film.** At a queue event record the
incident circuits and which triangle boundaries they touch. Withhold
the next event. Ask whether this information predicts the side, location
and elapsed time of the next closure, or resolves an edge tie in section
15. Compare with widths alone at equal information cost. Test nearby
anchors and distant blocks at 249 before choosing a display. If the
only successful predictor reconstructs the full stream first, record
that dependency. It leaves the object-level question open.

**Geometry control.** Remove addresses, stride labels, face roles and
inactive crossings. Group rooted active neighborhoods by isomorphism.
Check for matches with different central shapes or different subsequent
changes. Compare with the labeled rank thresholds of section 17.

### Complementary programs

1. **Find a smaller closed state.** Start from the exact queue. Delete
   unit gaps or merge widths below a threshold, then enumerate small
   return windows looking for the first pair with identical descriptions
   and different futures. Record what restores predictability. Compare
   clocks based on all events and on positive closures only.
2. **Connect the queue to symmetric composition.** Follow the growing
   entry at each event and record which closure produced each new unit.
   Determine which aspects of this genealogy survive changes of phase.
   Test whether local relations among these events select parent pairs
   and displacements for section 15 without global stream addresses.
   Establish which boundary profiles suffice at ties.
3. **Predict textures prospectively.** Take identical empty shapes in
   different neighborhoods. Predict all eight bits before they appear.
   Measure coverage, timing, counterexamples and the information cost
   of the neighborhood. Repeat across N=2^m−e+1 and test whether a
   second level of composition closes. Separate ordinary overlap from
   an interaction whose effect a later structure can use.
4. **Test persistence and intrinsic geometry.** Compare an interaction
   network formed from queue events with one inferred from the film.
   Avoid circularity by withholding the original coordinates when
   testing their recovery. Repeat across sizes, seeds, scales and
   mirrored or reversed schedules. Look for geometric quantities that
   independent definitions of an object recover consistently.
5. **Resolve the moving observation experiment.** Follow the two marked
   inputs at gate 501 in the altered case of section 11. Specify the
   intervention boundary since a flip need not conserve its mark. Seek
   a proof or counterexample for the loss of forward continuation.
   Test a later fixed-wire consequence separately. A mask supplied
   externally remains an assumption even if fixed throughout.
6. **Finish the thread problems.** Prove or disprove the Q and Q+1
   conjectures of section 6, seek an efficient winding calculation,
   and determine whether every nonzero seed at N≥3 admits unequal
   forward reunions. The 54 late cases in section 7 test proposed
   bounds. Section 8 allows changes of mask and direction. Investigate
   whether removing the arrows still permits reconstruction of N.

## 22. Ten hypotheses for the next film operation

**What relation between processes could do what the delay N did for
bits?** The original film put related events next to each other without
specifying a triangle. Try to repeat that act of discovery. Choose
what is adjacent and what advances, expose every event, and leave the
shape of any resulting object unspecified.

The ranking is a judgment of elegance, independent of likelihood.
Prefer a relation already used by the dynamics, an intrinsic clock,
few choices for the observer and a rule that works across sizes.
Break ties in favor of a representation readable in both directions.
These are untested proposals. The identities they use are established
in the preceding sections.

### 1. Put each event beside the events that use its outputs

The film's fixed delay may become a variable delay at the next level.
Give each part appended by the width queue a ticket in order of issue.
When it reaches the front, record the consuming event and whether the
part grows or closes. Draw a point at (issuing event, consuming event)
for every ticket, distinguishing the two roles. Keep repeated points
and single-part returns visible. Advance both axes in queue events.

FIFO order guarantees a monotone band. Between resets, output counts
and alternating input slots even fix the immediate roles. To see beyond
that bookkeeping, follow each event's outputs to their consumers, then
those consumers' outputs onward. Record where distinct routes first
reach the same event. Keep both inputs when tracing the diagram back.

**Prediction.** Groups repeatedly separate and reunite in the same
order despite changes in widths and delays. Compare the order and depth
of reunions with a FIFO control that permutes output counts within a
cycle, rejecting orders that exhaust the queue prematurely. If similar
reunions are equally common there, FIFO alone may explain the display.

### 2. Let the queue choose when a row ends

At an event boundary mark the rear of the current queue. End the row
at the first event that has consumed every part present at the start.
Mark the new rear and repeat. Draw one cell per consumed part in order,
showing its width and role. When an event straddles the mark, keep the
pair together and flag the extra part. Leave rows at their true lengths.

**Prediction.** A whole sweep of the current population is the natural
tick. Neighboring groups drift, divide or rejoin over several sweeps.
Move the initial mark through every possible phase on small orbits.
Discard patterns tied to the left margin, excess part or padding.

### 3. Use returns to the same population as parentheses

Let K be the number of queue parts. At each event K changes by h−1,
where h is the emitted side including zero. Draw the walk of K. For
each upward crossing of an integer level, join it to the first downward
crossing back through that level. A large closure opens several such
intervals at once. Order the resulting nested intervals by event time.

**Prediction.** A large triangle initiates a reproducible sequence of
smaller processes before the population returns. Nesting itself is
automatic. Compare the ordered contents and durations at equal initial
height and jump against permutations of the emissions over a cycle.
Keep intervals crossing the observation boundary open.

### 4. Read the film by contacts between completed triangles

Use the exact partition of zero sites in section 16. For every occupied
site inspect the three lines through it in the film's edge directions.
On each line record the two triangle identities if the immediately
opposite sites belong to distinct triangles. Join those triangles,
retaining direction and multiplicity. Reveal contacts in order of the
later completion, using unwrapped addresses across frame edges.

**Prediction.** Chains of contacts carry a recurring orientation or
width pattern through replacement of every original triangle. Test
whether a chain's earlier contacts predict the next participant's
side beyond the last pair's sizes and orientation. Check against
reassigning contacts while retaining each triangle's contact counts.

### 5. Follow the partners of a growing gap

Each ordinary queue event continues a as a+1 while b closes. Follow
that growing part until it closes in turn. Write the successive partner
sides b−1, including zeros, along one row per lifetime. Order rows by
birth, breaking simultaneous births by queue order. End all remaining
lifetimes at the single-part reset and start fresh with its units.

**Prediction.** Different triangles undergo the same ordered sequence
of encounters while growing to different final sizes. Length alone
reports the number of growth steps. Withhold the last encounter and
test what the earlier partner sequence adds to knowing age and current
queue length. Check both birth and closure alignment.

### 6. Put equal stretches of process history beside one another

Index every queue event by i and write its emission h[i], retaining
zeros. Mark (i,j) exactly when h[i]=h[j]. Consecutive diagonal marks
give the length of a shared history without choosing a word length.
Repeat for full event pairs (a,b), giving the reset its own symbol.

**Prediction.** Entire episodes recur, diverge and resume in the same
order at different times. Look for repeated sequences of diagonal
runs separated by the same interruptions. Exclude self-matches and
whole-period copies. Compare with controls preserving frequencies
of adjacent emissions, especially long stretches dominated by zeros.

### 7. Let every admissible triangle alignment participate

For each dyadic displacement in section 15 keep every nonempty
overlap. Record a relation between its two parents and the maximal
output triangle containing the overlap. Retain the three edge ties
and the stride. Inspect successive layers of doubled stride, joining
relations that share an actual triangle. Begin with all powers below
N, then extend the ceiling and check which features survive.

**Prediction.** The many possible registrations organize into families
that repeatedly select the same edge roles. Withhold one layer and
test whether adjacent layers predict which ties extend and by how
far. Control for the greater number of overlaps available to large
triangles and for the chosen scale ceiling.

### 8. Read circuit refinement across successive anchors

For every t place the marks q(t,d) of section 18 in a column, one
row per dyadic d with 2d<N. Move by one address. Keep blank faces
and births distinguishable. Between neighboring scales use the three
actual child addresses for adjacency, including children outside the
visible window. No circuit is selected in advance.

**Prediction.** Marks from different births share extended histories
that recur as the anchor advances. Separate meetings forced by shared
addresses and four-way parity from additional regularities. Test
whether a neighborhood predicts a later triangle closure better than
the same number of finest marks. Do not count the guaranteed survival
of one lineage as a discovery of temporal persistence.

### 9. Use the smaller recurrence as a clock inside the larger one

At 249 attach the eight-bit successor code of section 14 to every
completed triangle. Partition codes into cycles under the reversible
size-eight recurrence. Use one column per closure and one row per
successive recurrence step, marking the steps at which that column's
code reaches the least word of its cycle. Keep the cycle identity.
Use the corresponding code lengths at other sizes in the same family.

**Prediction.** Neighboring closures maintain or recover relative
phase even when their sizes and positions change. Within each cycle
change the reference word and test which relationships survive.
Compare with codes permuted among equal sides. Exclude phase matches
already forced by overlapping crops. A successor code becomes available
only when its later bits have been observed.

### 10. Identify histories by the futures they permit

For a fixed N enumerate small return windows. Group past emission
words of length r when they admit exactly the same set of next s
emissions considered as words. Assign one symbol per group. Read
the sequence of symbols along each orbit, then increase r and s.
For large N keep observed continuations separate from proved ones.

**Prediction.** A small number of recurring states organize many
different triangle histories into the same sequences of transitions.
Look for states stable as both horizons grow. Check withheld orbits
and measure how many bits the state names require. If the partition
approaches one name per queue, the apparent simplification came from
the short horizon. This ranks last because the observer chooses two
memory lengths and must first build a catalogue of alternatives.

### Where to resume

Start with 1 and 2 on the same queue trace. The first asks which
events belong together, the second when to advance. Neither assumes
a shape. Retain the original event indices so any surprising region
can be traced back to the film. Compare all small nonzero orbits with
full-resolution windows at 249 near zero and far along the orbit.
Use permutations only as separate controls. Never feed them back into
Elixor.

The most interesting human test is whether one can recognize the
same organization after **all its original constituent triangles have
been replaced**. Record what lets a viewer follow it, hide a later
interval and ask what the identification predicts on the other side.
A novel appearance is a lead. A repeatable relationship that survives
these checks earns a search for a law of its own.

## 23. What to rebuild if the investigation resumes

The experiments that led to these notes were exploratory. Their code
and generated results are outside the retained application. The counts
above document earlier runs. Recompute them before relying on them as
regression checks. Keep the original Elixor film as an independent
reference. For section 22, rebuild the following in order of need.

1. **A reversible queue trace with a link back to the film.** Start
   with the N−1 units of section 16. Give each appended part a unique
   serial number. Record the event number, starting bit address, parts
   consumed and issued in order, emitted side and elapsed gates. Log
   zero emissions and the single-part return. This one trace supports
   both leading hypotheses without deciding what an object looks like.
   Verify the inverse on every composition through N=16 and compare
   positive closures with maximal zero runs in a separately generated
   stream. The ticket history is a proposed extension to the tested
   queue, not a result of the earlier experiment.
2. **Exact access to distant windows.** For the all-ones 1L orbit,
   compute the inverse shift B using B^N=B+1 over GF(2). Reduce B^(−t)
   by repeated squaring, using B^(−1)=1+B^(N−1). For 0≤i<N, applying
   B^i to the seed gives i leading zeros followed by ones. Thus prefix
   XOR of the reduced coefficients in ascending order gives the N bits
   beginning at signed address t. Continue by ordinary 1L. Use exact
   integers for addresses. Cross-check forward, backward and overlapping
   windows against direct stepping. When entering the queue from a
   distant window, locate a return with both ends one and retain its
   offset. Mark unknown origins of existing parts as such.
3. **A full-resolution survey with replay.** Scan contiguous blocks,
   carrying enough history across boundaries to cover each comparison.
   Count a result once by its anchor. Save the size, seed, address,
   span, clock and exact witness for each finding. A useful interface
   lets one jump from a surprising aggregate to the contributing events
   and their original film region. Separate bit, frame and queue-event
   addresses. A frame at 249 spans 62,001 bits. The two starts in
   section 18 are bit addresses. Check that changing block size leaves
   the results unchanged.
4. **Discovery followed by independent verification.** The most useful
   feature of the observatory was its ability to surface unfamiliar
   patches and repeated displacements before we had a vocabulary.
   Let new examples enter a growing comparison set, retain coordinates
   and replay exact matches. Then replace a promising score with a
   testable rule. Overlapping copies of one boundary once looked like
   a population of separate objects (section 14). Report occurrences,
   distinct objects and coverage separately. Freeze a proposed rule
   before evaluating it on distant windows.
5. **Small exhaustive checks before specialized viewers.** Enumerate
   local truth tables for candidate symmetries and group histories
   with equal proposed descriptions to find conflicting successors.
   Save the smallest counterexample. For linear observations, propagate
   seed masks and compute rank over GF(2). For contours, compare the
   fast length recurrence in section 18 against an independent graph
   assembled from unit faces. Neither linear rank nor a few visually
   compelling examples certify a nonlinear decoder.

Defer elaborate renderers. The most useful first display would put
the two proposed arrangements in section 22 beside the same unaltered
film window, with a shared event selection and exact replay. The
earlier projections often made the imposed geometry more visible
than the process. Preserve the ability to inspect unexpected patterns
before adding detectors for any particular shape.
