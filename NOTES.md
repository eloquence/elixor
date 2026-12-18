# Elixor research notes

Elixor updates one bit at a time on a ring. The update order makes a
difference. It makes the evolution reversible, lets a later bit encode
comparisons between distant events, and gives a natural way to trace how
a parity observation depends on the evolving state.

The main research question is **how much of the ring's structure can be
recovered from local relationships among its events?** The strongest
candidate for further work is the geometry of the paths defined below.
The period sequence and much of the underlying algebra have established
precedents.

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

## 8. Exact correspondence with CNOT circuits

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

## 9. Novelty assessment

This assessment draws on a targeted literature search. Priority remains open.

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

**Candidates for a distinct contribution.** The most specific results
are the spatial winding parity formula, the arithmetic restriction on
the default thread, and the relation between fixed-mask reunions and
winding. The loop statistics suggest sharper classification problems.
This review did not establish whether these statements already occur
in other terminology. Compare with homology of periodic circuit flows,
binary vertex models and sequential dynamical systems before claiming
novelty. The numerical size of a period alone is weak evidence.

## 10. Recommended research programs

1. **Classify the threads.** Start with the two conjectures for Q and
   Q+1. Use gate translation symmetry to reduce the torus to one stream
   period. Derive which short and long edges are occupied, then prove
   the component counts or find the first exception. A stronger target
   is an exact winding algorithm that avoids tracing an exponential orbit.
2. **Prove or disprove unequal reunions.** For a nonzero seed and N ≥ 3,
   must two fixed observations admit an unequal forward reunion? Seek
   an obstruction in the space of masks or a bound on the first meeting.
   The 54 late cases are tests for any proposed proof. Distinguish this
   from the stronger demand that one mask isolate both routes.
3. **Separate recoverability from internal use.** Classify comparisons
   that appear on actual wires and feed a subsequent gate. Look for an
   explicitly encoded counter or register whose result the unmodified
   ring later uses. Specify admissible initialization and readout first.
   With linear encoding and readout, every fixed-time input/output map
   is linear, ruling out general conditional logic. Account explicitly
   for any nonlinear selection of events.
4. **Test what survives a change of description.** Compare temporal
   reversal, mirrored schedules and different gate decompositions of the
   same sweep. Check which thread invariants survive identical end-to-end
   linear maps. For the CNOT interpretation, ask what the geometry adds
   beyond ordinary Pauli propagation. Separate schedule-dependent paths
   from properties of the operator itself.

The first two programs have concrete falsifiable targets. The third is
the most direct route to the question of what information an evolving
ring can use without an external observer.
