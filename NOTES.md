# Elixor · The Obvious Strangeness of Being

[Explore event circuits](circuits/index.html) · [Watch the original film](index.html) · [Molecule novelty assessment](#novelty-assessment-for-molecules) · [Earlier hypotheses](#earlier-hypotheses) · [Technical reference](#technical-reference)

## H0. Event circuits

**Can we follow a process after every visible trace of its original
triangle has disappeared?** Start with [the first circuit](circuits/index.html).
It visits 85,818 events, doubles back through the history, and winds
once around the cylinder. Every turn follows from the same XOR rule
that drew the triangles. No tracking algorithm decides which triangle
becomes which.

There is a second way to see the very same line. Fill the hexagons
on either side with the bits of another Elixor history. The line
runs exactly where the bits differ. At size 249 that history is
unique, and we can repeat the construction on it.

**H0 is the starting hypothesis for the new investigation.** The
family of event circuits may have a recognizable succession of its
own under this repeated change of history. The construction and the
equivalence of the two readings are established. Whether a viewer
can recognize a persistent process, or predict its continuation in
circuit terms, remains open. This was the experiment originally
called H14.

### How to read the explorer

1. **Follow** moves along the selected circuit. Watch the signed
   address change in the local view. The order of visits supplies
   a coordinate along the line. It need not agree with the order
   of bit updates.
2. **Small loop** and **Largest** compare the information fixed
   by two paths. The rank calculation uses the exact address and
   the occupied connections at each visit. It makes no claim that
   a silhouette alone identifies a universe.
3. **Use interior as next universe** applies the same construction
   to the bits in the hexagons. The address window stays fixed.
   Each new list is sorted by length. Equal list positions in two
   iterations have no assumed identity.
4. **Play this history in 1L** and **Play the interior in 1L** show
   the two corresponding triangle movies at the same starting bit.
   Ordinary playback advances by 62,001 bits per frame.

Following, iterating and playing are three different operations.
Confusing them would prejudge the question of what plays the role of
time at this level.

### The prediction question

Take a circuit and ask **which parts of the next circuit field does
its presence force?** The first experiment can be exact.

- Fix the occupied ports of one anchored circuit. Vary the seed over
  all histories satisfying those constraints. Translate observations
  of the next interior back to the same seed coordinates using the
  inverse relation below. Section 28 gives the rank and counterexample
  test.
- Start with a short loop. If its constraints fix a connected stretch
  of the next boundary, measure how far the stretch continues before
  two compatible histories disagree. Save both witnesses. If nothing
  is forced, add neighboring circuits one at a time.
- Use the longest circuit as a control. Once a path fixes all 249
  independent bits, every future detail is determined. A useful
  circuit law should explain something before that happens.
- Repeat near the origin and near bit 10^70. Separate a path exiting
  the observation window from one that closes, and record which
  conclusions require absolute addresses.

**Novelty and scope.** We call a folded event circuit a *molecule*.
The [molecule assessment](#novelty-assessment-for-molecules) identifies
the three interchangeable pairings and the exact constraints on motion
and encounters as the strongest candidates for original work. Historical
priority remains open. Section 20 covers the earlier investigation.

### The rule in one line

Read the all-ones ring from left to right, updating in place. If
S[t] is the bit at address t and N the ring size, then

    S[t] = S[t−1] XOR S[t−N].

Any N consecutive bits specify the full two-sided history. A film
row spans N bits, a frame spans N rows. Indices start at zero.
Addition of binary values below means XOR. A mask records which
initial bits contribute to an observation. Its rank together with
other masks counts independent constraints on the seed. Products of
bits mean AND. Lengths, counts and winding numbers use ordinary integers.

### The event in a triangle

Write the unit face as (X,Y,Z) = (S[t],S[t−1],S[t−N]).
The beginning of a horizontal zero run is exactly 011. This is
the first-return event of section 16 shifted forward by N bits.
Every row of a maximal triangle contributes one such event. Faces
101 and 110 are the corresponding events for the other two edges.
The three descriptions are permuted by relabeling the three ports.
Reversing the horizontal reading exchanges 10 and 01 at a fixed
pair of sites. Reversing the actual dynamics also reverses gate order.

An event fixes two independent binary constraints. Its three nonzero
linear observations are just its three ports. Two events can share
a constraint only by sharing a port mask. At N=249 in the search
range below, all bit addresses have distinct masks. The only possible
separations are therefore 1, N−1 and N. For two simultaneous 011
events, only N−1 is consistent. It joins successive row beginnings
of one triangle. For 101 and 110 the corresponding distances are N
and 1. Pairwise dependence recovers the three sides of the familiar
objects.

### The smallest three-way constraints

Look for three occurrences of the same active label whose masks
are independent in pairs but dependent together. Search all relative
placements spanning at most two frames. Each three-way dependence
must use one nonzero mask from each face. Translate the earliest of
these three bit addresses to zero. For each other address i look up
the mask at zero XOR the mask at i in a table of individual masks.
Allow the extra N addresses needed for the faces' offsets. Assign
each of the three bits to every possible port, discard shared ports,
and test the rank of the six constraints with and without their values.

For each active label at 249, 119 placements of rank five are
consistent, 116 of rank five are inconsistent and ten of rank four
are inconsistent. The film has three unit directions, 1, N and
N−1. Use shortest distance in these directions and their negatives.
Diameter one is excluded by pair independence. Exactly two placements
have diameter two, up to translation. Put u=N−2 and v=N+1.

    (t, t+u, t+u+v)         (t, t+v, t+u+v)

This same minimum appeared at 31, 127, 250 and 251. The metric
matters. In stream order alone, the shortest consistent placement
at 249 is (t,t+247,t+250). We chose the metric treating the three
film directions equally.

### Two connections at every active event

The two placements give these identities for all face values.

    Y[t] + X[t+u] + Z[t+u+v] = 0
    X[t] + Y[t+v] + Z[t+u+v] = 0

Each is the original XOR equation read at another address. For
example the first reads S[t−1], S[t+N−2], S[t+N−1]. Use one
vertex for each face and another for each check of the first kind.
Each face contributes each of its three ports to exactly one check.
When the port is one connect the vertices. Index the check by its
actual XOR address. From face t the three possible connections go to

    X → t+1,    Y → t+N−1,    Z → t−N.

All vertices now have degree zero or two. Following an occupied edge
leaves only one exit. The second kind of check gives the same graph
with the two vertex classes exchanged. All three active orientations
participate. We used the equal-label test to find the geometry, then
retained every instance of the resulting identities, including mixed
labels. This construction needs neither an auxiliary mask as in
section 6 nor a choice of refinement depth as in section 18.

At 249, u=247 and v=250 are coprime. A hexagonal lattice with face
addresses increasing by u and v along the two basis directions
therefore wraps onto a cylinder. Its period in lattice coordinates
is (250,−247). For drawing, take edge steps (−2,0), (1,1), (1,−1)
for X,Y,Z from a face and the negatives from a check. Multiply the
vertical coordinate by √3 to obtain equal lengths. The change in
bit address is (497Δy−Δx)/2. A closed path lifts to a displacement
that is an integer multiple of (1491,3). That integer is its winding.

### A second reading, and a way to iterate

The same paths are boundaries between unlike bits of another
ordinary 1L history H, placed in the hexagons. Solve

    S[t] = H[t] + H[t+N+1].

The three adjacent hexagons at a face t are a=H[t−1], b=H[t−N+1]
and c=H[t+N]. Direct substitution gives (X,Y,Z)=(b+c,a+c,a+b).
These equalities were checked at every address in the three windows
below. The two readings agree edge for edge.

The kernel consists of 1L histories with period dividing N+1.
For such a history H[t−N]=H[t+1], forcing the period-three recurrence
H[t+1]=H[t]+H[t−1]. Nonzero solutions occur exactly for N congruent
to 2 modulo 3. Thus at 249 the interior exists uniquely for every
seed. To reconstruct it, try the four initial bit pairs, extend via
H[t−1]+H[t]+H[t+1]=S[t−1]+S[t], and check the defining relation
on N positions with ordinary 1L continuation. All 249 unit seeds
passed. The transformation can be repeated on H. It is an invertible
linear change of history commuting with the original evolution.

### Finite survey

Use the all-ones orbit, 16 consecutive frames per window, with both
vertex classes inside the same address range. Exclude every path
that touches an edge leading outside. Count one face vertex per
event, with one intervening check per step. No claim about infinite
paths follows from the cropped counts.

| First bit | Complete circuits | Winding | Longest in events | Its absolute winding |
|---|---:|---:|---:|---:|
| 0 | 16,439 | 3 | 85,818 | 1 |
| 64 × 62,001 | 17,689 | 2 | 74,370 | 0 |
| 10^70 | 22,419 | 0 | 86,430 | 0 |

The first window's longest visits addresses 409,096 through 738,079
in nonmonotone order. Its 171,636 vertices involve 131,966 distinct
face addresses because the two classes can refer to the same face.
The exact anchored path fixes two occupied ports at every vertex.
Propagating those masks as in section 28 gave rank 249 for the
longest circuit in each window and rank eight for a six-event
example in each. The shape without its address was not tested.

This geometry supplies paths with no matching of triangles by eye.
They are undirected and can turn back in gate time. They also
share underlying data. Each stream bit appears on three edges.
For the first window's longest circuit, 92,296 bit addresses have
some of their edges on that circuit and others elsewhere. Toggling
just the circuit would violate these identifications. It remains
open whether the family of circuits has a useful evolution in its
own vocabulary and what, if anything, persists under iteration.

### Folding and a third pairing

The visual resemblance to folded chains suggested looking for contacts
between distant stretches. The rule itself supplies a contact criterion.
At hexagon d, inspect the sides facing d+247, d+250 and d−497. These
are alternating sides. The boundary bits there are S[d−1], S[d] and
S[d−249]. Their XOR vanishes. Either none are occupied or exactly two
are. Pair those two. Every edge belongs to one such triple because the
opposite directions are the other three sides.

There is a symmetry here. Each bit S[i] occurs on three edges. Read
their addresses in the order (face, check, selected hexagon).

    X   (i,     i+1,   i+N)
    Y   (i+1,   i+N,   i)
    Z   (i+N,   i,     i+1)

Each column applies the same XOR rule. The first two pairings trace
the circuit. The third pairs edges across folds. Cycling the columns
just permutes copies of the same bit. All three choices of two columns
therefore give isomorphic circuit systems.

**No nonempty finite family of complete circuits can contain all its
contacts** on the unrolled address axis. Take the largest bit index i
represented by any edge in the family. One column for this edge reads
i+N. Its partner in that column must carry bit i+N or i+N−1, both
larger than i. Since the family is closed under the face and check
pairings, the missing partner must be across a hexagon. The same
argument at the minimum forces contact in the other direction. This
uses absolute addresses even when the underlying stream is periodic.

For each window's longest circuit, count each internal pair once.
A bend has cyclic separation two edges. Other internal pairs are
self-contacts. External contacts count pairs with another complete
circuit. Unresolved edges have no identified complete partner in the
crop. Distances count individual edges, two per event.

| Start | Bends | Self-contacts | External contacts | Distinct other circuits | Unresolved | Maximum internal distance |
|---|---:|---:|---:|---:|---:|---:|
| 0 | 47,082 | 31,369 | 14,734 | 3,028 | 0 | 83,926 |
| Frame 64 | 40,599 | 26,295 | 14,952 | 3,395 | 0 | 57,158 |
| Bit 10^70 | 43,977 | 32,059 | 20,728 | 4,518 | 60 | 81,502 |

In the first circuit, edges 21,398 and 109,108 meet at hexagon
525,438. They are nearly opposite on a chain of 171,636 edges.
These are geometric and logical contacts. No force or exchange of
signals between the stretches has been inferred.

### What a fold fixes in the next history

Take the band of hexagons touching a circuit. The two sides of each
occupied edge differ. Consecutive edges share a hexagon, so one bit
determines the entire band. A contact between circuits gives them a
shared hexagon. Consequently **a connected family has at most one
unresolved binary choice across all its bands together**. Additional
constraints of 1L can remove even that choice.

Use the N independent initial bits of H as coordinates. Every occupied
edge requires H[i] + H[i+N+1] = 1 for its stream bit i. Two occupied
ports force the third to be empty, so this specifies the entire
anchored path. Reduce one touching hexagon's mask against those rows.
If independent, both complementary bands occur equally often among
compatible seeds. If dependent, the entire band is fixed.

| Start | Both bands possible | Fixed band, multiple seeds | Unique seed |
|---|---:|---:|---:|
| 0 | 16,400 | 0 | 39 |
| Frame 64 | 17,662 | 0 | 27 |
| Bit 10^70 | 22,404 | 1 | 14 |

The [exception](circuits/index.html?t=10000000000000000000000000000000000000000000000000000000000000000000000&index=14)
begins at offset 22,022 and runs for 1,698 events. Its rank is 248.
Two distinct interior histories agree on all 2,508 touching hexagons.
The difference of the two seeds is printed by the survey. This is a
counterexample to the idea that fixing a band requires fixing the
universe. It leaves only one free bit, so the stronger question is
how early a family of contacting loops can fix its band. Compare with
sets of separated loops at equal rank. The band concerns specific
bits in the next history. Identity of a successor circuit remains open.

### Persistence under the interior operation

Take S → H as one tick. This is a choice of clock. First require a
literal copy of the occupied edges. **A finite circuit cannot stay in
place for one tick.** Translate its least vertex address to zero. A
check there would have just one available neighbor, so it is a face.
The only available edges are X and Y, occupying S[0] and S[−1].
Check 1 must exit to face 250 because its other exit would go below
zero. Face 250 must occupy S[250] or S[249]. We therefore have two
occupied bits separated by 250. They cannot both be occupied at the
same addresses in H since S[i] = H[i] + H[i+250].

Allow a translation by one step of the hexagon center lattice. Anchor
each path at its smallest occupied bit a. Exhaustive simple path
enumeration through 12 edges, starting at the least face and taking X
first, gives just two realizable circuits up to translation and reversal.
Both have six events. The entries are occupied bit offsets in path order.

    A   1  2  250  499  747  995  746  745  496  247  248  0
    B   1  2  251  252  500  748  747  995  746  497  249  0

Test both target types at offsets 0, ±247, ±250 and ±497 by joint
affine consistency over all 249-bit seeds. Each has one possible
continuation in this test. Write all indices relative to a.

| Source | Destination | Necessary and sufficient conditions given the source |
|---|---|---|
| A | A at −247 | S[3] = 0 and (H[0], H[1]) = (1, 1) |
| B | B at +497 | S[1244] = 0 and (H[0], H[1]) = (1, 0) |

Each source fixes eight independent constraints. Three of its contact
choices remain free, at centers (3, 247, 1244) for A and (0, 253, 1244)
for B. Those choices and the two H bits are jointly independent given
the source. The program checks equality of the augmented row spaces
for the rule and the full destination. It also constructs two histories
per type agreeing on the loop, the two H bits and every other incident
contact. Switching the indicated contact changes whether the step occurs.
Bits elsewhere may change. The two H bits still require information
beyond the current incident contacts. This is a conditional continuation
law. It leaves the autonomy problem open.

### Duration

For n steps ending at anchor zero, write every constraint on the final
history. At lag k the earlier history is (1 + R^250)^k applied to it,
where R advances one bit. The anchor at that lag is −k times the step.
For both types, the combined system is consistent with rank 8 + 3n
for every n from 0 through 80. At 81 its coefficient rank is 249 and
augmented rank 250. **Exactly two seeds per type and fixed anchor
support 80 steps. None support 81.** One seed per type was constructed
and replayed through all 80 inverse operations. At a fixed anchor under
uniform seeds conditioned on the source, the fraction lasting at least
n steps is 8^(−n) through 80. This does not imply random evolution.

Start with complete minimal loops in the original 16-frame windows.
Extend the target windows so a translation can cross the original crop.

| Start | Sources | ≥1 step | ≥2 | ≥3 | ≥4 | ≥5 |
|---|---:|---:|---:|---:|---:|---:|
| 0 | 3,308 | 304 | 22 | 0 | 0 | 0 |
| Frame 64 | 4,135 | 451 | 77 | 5 | 2 | 0 |
| Bit 10^70 | 7,806 | 908 | 95 | 10 | 1 | 0 |

### Contact and joint continuation

Two distinct compatible loops are in contact when they use the same
selected hexagon for a third pairing. Enumerate differences of their
center addresses and exclude incompatible sources. For identical types
keep positive offsets only. A is first in a mixed pair.

| Types | All possible touching offsets | Can both take their step? |
|---|---|---|
| AA | 253, 991, 1244 | Yes at all three |
| BB | 244, 997, 1241 | Yes at all three |
| AB | −1241, −997, −6, 3, 991, 1244 | No at all six |

For like types the pair fixes rank 13. One move raises this to 15,
the other to 16, and both together to 16. The more restrictive move
forces the other. For mixed pairs at −6, 991 and 1244, each move is
possible separately and both destinations are compatible in isolation.
The transition itself forbids their joint occurrence.

For example, take A at 0 and B at −6. For every history,

    S[1] + S[250] + S[246] + H[748] + H[742] = 0.

The source loops occupy the first three bits. A at −247 would occupy
the fourth and B at 491 the fifth. Five ones violate the identity.
This exclusion has an exact microscopic explanation.

For comparison, among 2,871 compatible AB offsets without a direct
contact in [−1500, 1500], 81 also forbid joint continuation. At 2,771
the source rank is 16 and each move adds three independent constraints
even given the other move. Contact is informative and does not account
for every exclusion. The controls differ in rank from the touching pairs.

These are constraints on exact copies under a chosen clock. They do
not identify a conserved individual or demonstrate causal scattering.
The next question is whether the two missing H bits can be replaced
by observations of neighboring circuits before recovering the entire
seed. Also look for changed shapes that continue after a blocked step.

### Composition of the large folded circuits

[Explore composition](circuits/composition.html). Apply S[i] =
H[i] + H[i+250] at the stream address of each occupied edge. Exactly
one copy supplies that edge. The address shift preserves the port
and vertex class. At each change of copy the unused third port must
be present in both copies by even parity. Their shared stretch cancels
until the paths diverge. A change of copy can involve the same
underlying circuit twice.

All 171,636 edges of the opening path trace to 4,911 complete circuits
in the next interior. The leading contributor supplies 31,673 edges,
15,733 direct and 15,940 shifted. There are 85,872 changes of copy,
including the join across the winding seam. Counts refer to positions
on the original path. A single interior edge can contribute in both
copies. At bit 10^70 the longest path has 5,643 edges whose source
paths leave the crop. Keep those identities unresolved. The contributor
relation is an exact decomposition, with no assumption that the largest
contributor is the same individual at the next step.

### Interior space · a geometric spike

[Separate](circuits/depth/index.html) pulls the two contributions
apart for inspection. Starting from a switch, follow the unused port
shared by the copies until they split. Count a shared stretch once
even if both ends land on the selected circuit. In the opening example
85,872 switches give 50,406 stretches with no exits from the crop.
Thus 35,466 return to the selected circuit and 14,940 lead elsewhere.
The continuous separation is illustrative. The two sources and the
result of cancellation are exact.

[Cylinder](circuits/depth/index.html?mode=cylinder) uses the Euclidean
period vector (1491, 3√3). Its length is the circumference. Projection
onto the perpendicular gives an axial coordinate proportional to
the bit address. Rotation and tilt keep the history fixed.

[Membrane](circuits/depth/index.html?mode=surface) puts the interior
bits in hexagonal prisms. A vertical wall separates unlike neighbors.
Horizontal faces separate successive layers wherever their bits differ.
For step d a power of two, that difference is exactly the deeper bit
shifted by 250d. Every horizontal section through a layer reproduces
the corresponding circuit field. The cut and the outer boundary of
the displayed patch are observer choices.

An internal edge can have four incident faces when two neighboring
hexagons exchange their unlike values. There are 661 such junctions
in the opening radius-eight patch of ten layers at step one, with
2,977 walls and 979 changes of bit. The interface therefore needs
extra information to specify how to follow a sheet through every
junction. A unique smooth surface has yet to be established.

[Sections](circuits/depth/index.html?mode=slice) compares that circuit
plane with three directions through the interior sequence. Let R
advance one address. On 249-bit histories the same map from the
deeper layer to the shallower can be written three ways.

    I + R^250 = R + R^248 = R^(−248) + R^249

These are the three pairs of neighboring hexagons reading one bit
on its three edges. At stride d = 2^k, raise the map to power d.
The exponent pairs scale by d. With the first exponent supplying
the row drift, the horizontal separations are 250d, 247d and 497d.
Each section therefore obeys a nearest-neighbor triangular XOR law.
The appearance of triangles in those views has a direct explanation.
Neither the drift nor the third coordinate supplies an independent
degree of freedom.

### One contact between large circuits

[Compare the two choices](circuits/encounters/index.html). In the
opening window, circuits #40 and #474 have 2,684 and 300 edges. They
meet through 11 third pairings. Their edges recur in two closed paths
in the next interior, #165 and #562, with 648 and 220 edges. All
indices here are the one-based ranks shown in the explorer.

Fix H[326137] and H[326138] at their observed values. With these two
bits given, #40 alone leaves one independent constraint unresolved
for each target. The neighbor alone leaves 52 and 21 respectively.
Together they force both targets at rank 217 of 249. This is a joint
constraint on the next geometry while 32 seed bits remain free.

In fact, the relevant information from the neighbor can be reduced
to **one choice at hexagon 326138**. Keep the port of #40 occupied.
One of the other two ports must be active. Select which one. The
constraints from #40, the two H bits and the selected pairing have
rank 206. One choice forces both original targets. The other rules
out 418 edges of the first and 148 of the second and forces an
808-edge loop sharing 123 edges with the first. These counts use
physical edge locations on the lattice, with no translation. The
808-edge example is one of several closures.

For a matched comparison also hold fixed the other 1,487 incident
pairing sites of #40. This raises rank to 208. Both alternatives
still occur, each on 2^41 seeds. The viewer shows the observed
neighbor on the original side. Only its contacting port is required
for the result above. The switched view shows forced paths touching
surviving edges of the examples, ending a trace whenever either exit
is possible. The other three examples exhibit the opposite extreme,
with a single edge lost from an otherwise forced target.

The search used complete touching pairs with at least 100 edges per
member, each below full rank, in the three standard windows. It
considered complete next-interior paths of at least 24 edges with
three or more exact edges from each source. Among these candidates,
when both sources together forced a whole target that neither forced
alone, their joint rank was 249. The two H bits at the earliest shared
center and its predecessor were introduced to look for conditional
examples below that threshold. The examples are selected witnesses.
The switch may change the rest of the history. It proves conditional
dependence across interiors and leaves physical causation, continuity
of individual objects and prediction from current circuits alone open.

Run `node --test circuits/encounters/encounters.test.cjs` to check the
four cases. The tests construct an alternate seed, replay the XOR
history, compare contact choices and verify the forced paths.

### Novelty assessment for molecules

**The strongest candidate for a standalone contribution is the link
between how a circuit closes, how it contacts other circuits and how
long its shape can persist through successive interiors.** A targeted
literature search found precedents for each broad idea. We found no
account of this particular construction together with its continuation
laws. This is a preliminary assessment. An equivalent description under
different terminology could change it.

#### Closest precedents

- [Franks and Kra, *Polygonal ℤ²-subshifts*, example 3.4](https://arxiv.org/abs/1901.10432)
  describe the Ledrappier three-dot constraint and its row evolution.
  Elixor imposes an additional identification through the ring.
- [Quint, *Percolation on the three dot system*](https://imag.umontpellier.fr/~quint/Publications/percoe.pdf)
  is the closest comparison for connectivity. Quint follows the unique
  active successor in a chosen direction and studies merging paths,
  trees and ribbons under invariant measures. H0 uses two undirected
  pairings to trace a circuit and a third to identify contacts. A
  direct comparison should establish which H0 invariants can already
  be recovered from Quint's components.
- [*Macroscopic loops in the loop O(n) model at Nienhuis' critical point*](https://arxiv.org/abs/1707.09335)
  describes the correspondence between honeycomb loops and boundaries
  of binary regions. [Wilson, *XOR-Ising Loops and the Gaussian Free Field*](https://arxiv.org/abs/1102.3782)
  studies interfaces formed by XOR of independent Ising configurations.
  Our two inputs are translated copies of a single constrained history.
  No equivalence of their statistical distributions has been shown.
- [*Computational Mechanics of Cellular Automata: An Example*](https://www.sciencedirect.com/science/article/pii/S016727899600259X)
  and [*Local Causal States and Discrete Coherent Structures*](https://csc.ucdavis.edu/~cmg/compmech/pubs/dcs.htm)
  give precedents for identifying localized structures and their
  interactions. H0 specifies continuation by exact circuit constraints
  under a chosen change of history. Whether this clock supports an
  autonomous description remains open.

#### Which claims merit priority?

The ratings estimate potential originality. The linked sections give
the evidence and the limits of each claim.

| Potential | Claim | Assessment |
|---|---|---|
| Low | Folded appearance, degree two, binary interiors and XOR cancellation | Familiar contour mechanisms. Visual resemblance to molecules is a discovery aid. |
| Low to moderate | [Cylinders, membranes and perpendicular sections](#interior-space--a-geometric-spike) | Useful representations. The period and triangular section laws follow directly from the geometry and linear rule. |
| Moderate | [Recovery of the interior](#a-second-reading-and-a-way-to-iterate) | The interior is itself a 1L history. The period-three obstruction follows from a short kernel calculation. |
| Moderate to high | [Derivation from three-event dependencies](#the-smallest-three-way-constraints) | The minimal placements select the geometry under the stated symmetric metric. A different metric can select different placements. |
| High | [Three interchangeable pairings](#folding-and-a-third-pairing) | The same cyclic incidence rule supplies continuity and contact. No finite family closes under all contacts on the unrolled address axis. |
| High | [Minimal circuits](#persistence-under-the-interior-operation) and [duration](#duration) | At 249 each of the two minimal types admits one neighboring translation. Rank grows as 8 + 3n through 80 steps. Step 81 is inconsistent. |
| High | [Joint continuation](#contact-and-joint-continuation) | For all compatible touching placements tested exhaustively at 249, like types can move together and mixed types cannot. In three mixed cases the obstruction lies in the transition even though the destinations can coexist. |
| High as a conditional result | [One contact between large circuits](#one-contact-between-large-circuits) | With two interior bits supplied, switching one pairing changes forced closures across two families of 2^41 seeds each. Other parts of the history can change. |

These results establish constraints on exact copies and on alternative
histories. They leave open whether an individual survives deformation
or an encounter. They establish neither physical scattering nor quantum
exclusion. The elementary update remains linear.

#### Research priorities

1. **Explain the three constraints per move.** Derive the rank increment
   for general N and identify its first failure. Test the conjectured
   duration bound ⌊(N−8)/3⌋ only where the interior is unique and the
   same minimal shapes exist. Rank saturation alone cannot prove the
   next step inconsistent. Record the augmented rank and exceptions.
2. **Predict an encounter from present circuits.** Withhold the two H
   bits. Add neighboring pairings in order of contact distance and seek
   the smallest set that decides closure below full seed rank. Compare
   separated controls of equal rank. Save two compatible histories with
   different outcomes whenever the proposed description fails.
3. **Test what survives a change of pairing.** Cycle the choice of
   contact column. Determine which statements about persistence,
   exclusion and identity can be recovered without naming the original
   column or supplying absolute addresses. Compare these invariants
   with those of the directed three-dot paths.

### Reproduction

Run `node --test elixor.test.cjs circuits/circuits.test.cjs` to
check the players' models, the basis seeds, and the short and long
circuit examples. Run `python3 circuits/survey.py` for the independent
placement search, interior checks and three complete window counts.
Run `node circuits/folds.cjs` for the contact and band tables.
Run `node --test circuits/depth/geometry.test.cjs` for the geometry spike.
Run `python3 -B circuits/persistence.py` for loop enumeration,
counterfactuals, duration bounds, pair tests and orbit replay.

## Earlier hypotheses

The original question was what the transition from a binary ring
to a movie of triangles suggests about a further level. The film
chooses adjacency and a clock, then lets the objects reveal themselves.
Stacking frames or decorating the same pixels left the triangles
visually dominant. Changing what counts as a neighbor proved more
fruitful. The identifiers below belong to that earlier search.

| ID | Idea | What carried forward |
|---|---|---|
| H01 | Connect issuers to consumers | FIFO already explains much of the reunion pattern. A cut survives by following the sweep clock. |
| H02 | Let the queue end each row | The next row starts at the first return at least N−1 bits later. Different starting phases can merge. |
| H03 | Nest returns to the same population | Two surviving width differences explain the break in a 402-event repetition. Exact imitation cannot outlast every initial lineage. |
| H04 | Connect triangles across occupied sites | Proposed. Directional contacts may distinguish genuine interaction from proximity. |
| H05 | Follow a gap's successive partners | Proposed. Partner histories might predict a closure beyond what age already tells us. |
| H06 | Compare two histories of emissions | Recurrence exposes long agreements near the origin. Full event pairs separate earlier than sides alone. |
| H07 | Retain every dyadic alignment | Proposed. The edge laws in section 15 give a baseline for testing chains of alignments. |
| H08 | Read refinement across anchors | Proposed. Section 18 establishes a scale law. Continuation in time remains open. |
| H09 | Use the smaller recurrence as a clock | Proposed. At 249 the eight-bit texture of section 14 supplies phases to compare. |
| H10 | Group histories by their possible futures | Proposed. Increase both observation horizons to expose short-lived equivalences. |
| H11 | Compare complete rings by XOR | Each cell contains a universe. At 249, 480 pairs coincide throughout the movie by an exact identity relating four rows. |
| H12 | Change which observations constitute a state | Groups of nine can move through complete sections. The conservation law depends on registration and the motion test depends on an observer protocol. |
| H13 | Ask which triangles must change together | Ten disjoint groups each recover an event after every individual successor has lost all shared constraints with it. |

H13 suggested looking below the completed triangle. With elementary
events, pairwise constraints recover triangle edges. Three-way
constraints supply the connections of H0. That change of question
marks the start of the present branch.

## Technical reference

The numbering below preserves earlier cross-references. The circuits
of section 18 concern refinement across scales. H0 uses unit events
and a second copy of the XOR checks. They are different constructions.

| Sections | Contents |
|---|---|
| 1–4 | Rule, reversibility, periods and scale symmetries |
| 5–8 | Observations, masks, threads and recovery of circumference |
| 9–12 | Moving observations and the CNOT correspondence |
| 13–16 | Triangles, successor textures, composition and the exact queue |
| 17–18 | Branching geometry and parity under refinement |
| 19–20 | Criteria for Level 3 and earlier novelty assessment |
| 21–23 | Comparisons, unresolved questions and experimental methods |
| 24–28 | Proofs, examples and controls behind the earlier hypotheses |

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
| Refinement marks | Symmetric parity and persistent lineages | A scale direction and unresolved finer choices |
| H0 event circuits | Forced turns and an iterable interior at 249 | An anchored geometry and a choice of what counts as succession |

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

## 20. Earlier novelty assessment

For H0 see the [novelty assessment for molecules](#novelty-assessment-for-molecules).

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

**Earlier priority for comparison.** Section 18 highlights the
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

## 21. Questions carried forward

- Can the ordered splits of a refinement circuit predict its next
  splits? Section 18 rules out prediction from the birth alone.
  Test adjoining marks and the effect of removing the absolute anchor.
- How much of the queue can be discarded before two identical
  descriptions give different closures? Compare the information
  needed to resolve a tie in section 15 with the cost of predicting
  a texture in section 14.
- Do the winding conjectures in section 6 hold? Can we still recover
  the circumference in section 8 after removing the arrows? Which
  conclusions about the moving observation in section 11 depend on
  where the intervention occurs?

## 22. What to compare across hypotheses

The film separates three choices. The next bit lies one gate away,
the next row N gates away, and the next frame N² gates away. The
first three experiments changed how events were arranged. Watching
the transition between frames exposed how much still came from the
original triangles. H06 and H11 changed the neighbors enough to
make other structures visible. They left the choice of a clock open.

For a new proposal, vary the adjacency and the clock separately.
Keep an exact route back to the same history in 1L. Ask which
observations remain stable, which change, and whether an apparent
motion comes from the order chosen to display the data. Sections
24–28 record the experiments in their original order.

## 23. Methods worth keeping

1. **A reversible queue trace linked to the film.** Give each issued
   part a serial number. Record the event number, starting address,
   parts consumed and issued in order, emitted side and elapsed gates.
   Keep zero emissions and the single-part return. Compare positive
   closures with maximal zero runs in an independently generated stream.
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

<details>
<summary>Earlier experiments, proofs and controls (sections 24–28)</summary>

## 24. The first three observatories

**The Obvious Strangeness of Being.** Can we repeat the move that
made triangles visible, choosing only a neighborhood and a clock?
Three independent attempts gave two exact connections and a useful
obstruction. None has yet produced a convincing Level 3.

### 1. When do neighboring events first share a descendant?

Draw one point per issued part, with issuer and consumer as axes.
Subtracting issuer from consumer exposes the delay. To follow the
paths, give each event all its consumers as children. A meeting here
means a common event after the **same number of steps** on both sides.
Each interval of parents has an interval of children by FIFO order.
It suffices to follow the last child on the left and the first on the
right until they coincide.

Consider the cut just before event i. All K parts then in the queue
belong to the left side. The first output of i is immediately behind
them. If K is odd and greater than one, a pair straddles the cut.
That is a meeting. If K is even, the cut survives at the boundary
before event i + K/2. With K=1 the single-part event consumes just
one ticket and the cut survives at i+1. Thus the clock of hypothesis
2 transports precisely the cuts that survive one more generation.

At N=249 the following counts are out of 20,000 consecutive cuts
after events 0 through 19,999 at each start. The distant start is
the first return at or after 10^70, two bits later.

| Start | Survive 1 | 2 | 4 | 8 | 16 | 24 |
|---|---:|---:|---:|---:|---:|---:|
| Origin | 11,593 | 7,805 | 3,371 | 219 | 7 | 0 |
| Distant | 10,017 | 5,036 | 1,233 | 84 | 3 | 0 |

At N=15, over the complete 8,192-event all-ones cycle, 514 cuts
survived four steps and 34 survived eight. Means over 100 shuffled
cycles were 518.06 and 33.09. Shuffle ordinary emissions, keep the
reset last, and reject any order reaching one part prematurely.
This tests FIFO bookkeeping. Permutations need not be realizable
width queues and can exceed the physical population bound.
Reunion frequency alone gives little reason to infer a new object.

### 2. A sweep is a first return with a minimum delay

Let t_i be the bit address of a return and K_i its population.
Mark the rear and consume complete events until the mark is gone.

    F(i) = i + ceil(K_i / 2)
    t_F(i) = first return address at or after t_i + N−1

The original parts sum to N−1. Every earlier pair consumes less
than that total. Even populations hit the bound exactly. For odd
K greater than one the last pair also consumes the first new part,
of width a+1. The single-part event takes 2N−1 gates. This proves
both expressions, including the exception.

There is a direct film test. At a return, S[t] and S[t+N−1] are
ones. The next N−1 updates XOR in K ones in total, so

    S[t+2(N−1)] = 1 XOR (K mod 2).

Away from resets, long survival in experiment 1 therefore reads
consecutive ones along a film diagonal. This explains why a change
of coordinates can make an old structure look new.

We checked the clock at every phase of all 303 nonzero orbits for
N=2 through 16, including inverse and binary first-return checks.
On the finite event cycles, repeatedly remove phases with no incoming
F edge. Of 32,767 phases, 9,342 remain on cycles of F. On 66 orbits
there is more than one such cycle. The first example size is 14.
The row clock can discard phase information even though the underlying
queue is reversible.

At 249, take every possible starting event in the first sweep and
advance each by F. Count distinct event addresses at equal depth.

| Start | Initial | 1 | 8 | 47 | 191 | 1,024 |
|---|---:|---:|---:|---:|---:|---:|
| Origin | 124 | 63 | 17 | 5 | 2 | 2 |
| Distant | 64 | 49 | 27 | 14 | 9 | 4 |

At the origin the last two marks are already one sweep apart at
depth 191. They follow the same path one step out of phase. Even the
distant extremes are one sweep apart at 1,024. Count this distinction
before interpreting persistent lines as independent histories.

### 3. What breaks a repeating sequence of returns?

Each rise opens one interval per level crossed. Each fall closes the
most recently opened interval. Leave cropped intervals open. For a
jump from K, take the outer interval ending at the first fall back
to K. For every unordered pair with equal starting K and h, compare
the entire emission word through the final zero. Duration is the
difference of endpoint event indices.

| 20,000 events at 249 | Complete | Eligible pairs | Same duration | Same word |
|---|---:|---:|---:|---:|
| Origin | 3,733 | 95,950 | 60,155 | 57,957 |
| Distant | 4,976 | 158,149 | 35,545 | 33,880 |
| Origin, both durations ≥8 | 1,497 | 32,335 | 19,049 | 17,324 |
| Distant, both durations ≥8 | 1,964 | 15,808 | 352 | 0 |

At size 15 the full cycle gave 29,327 exact matches in 124,453
eligible pairs. Pooling within-cycle counts from 30 shuffles as in
experiment 1 gave 46,464 in 210,486. Short words contribute heavily.
Pairs can overlap and a single repeating stretch contributes many
pairs. These are descriptive counts, with no independence assumption.

**Replay at bit 60,518.** This is event 12,855 from the origin. The
longest stretch agreeing at lag 13 in those first 20,000 emissions
has length 402 including the initial word. It starts here with

    0 1 0 0 3 0 0 1 1 0 0 0 7

Compare the queue here with the queue 13 events later at bit 60,581.
Both have 103 parts. Exactly two slots differ, counting from zero.
Slot 70 has widths 1 and 5, slot 96 has 5 and 1. These differences
travel for 389 matching events. At local event 389 slot 70's lineage
closes with side 7. Its counterpart at 402 closes with side 11.
At 402 the last original lineage of the first queue, from slot 96,
closes. This accounts for the break in the apparent period.

**A general limit on imitation.** Align two queues of the same size
and population. While their emissions agree, their populations stay
equal. Write their slotwise integer differences. An ordinary matching
event necessarily has equal second widths. Its action on differences is

    [d, 0, rest] → [rest, d, 0 repeated h times].

Thus every nonzero difference persists unchanged until it arrives
second, where it must cause disagreement. A single-part queue admits
no difference at fixed size. Distinct queues need at least two
nonzero differences because the sum is zero. Consequently a shared
emission history at equal population that replaces every original
lineage forces equal initial queues. For two shifts on one orbit
that would be a genuine period. An imperfect repetition of this
kind must retain hidden differences somewhere among the survivors.

This narrows the search. Exact repetition of the full emission word
is too strong a criterion for a transient object that outlives all
its parts. A different relation might persist through such replacement.
One candidate for a further test is to compare **the order in which
initial slots close**. Equalize the starting population, erase widths
and record that permutation, then use the last closure as the next
starting mark. Ask whether successive permutations retain recognizable
relations across complete replacements and changes of population.
This clock always advances. FIFO brings each part to the front in
finite time, each continuation increases its width by one, and at
width N−1 it must close at the reset. This is a proposal only.

### A strip and a movie ask different questions

The first three displays advanced a long strip by a few events or
one sweep. Most of the visible material simply moved across the
screen. Some axes also rescaled between ticks. That is useful for
inspection but a poor test of the motion seen in Elixor.

In the original movie, cell (x,y) in frame f reads

    S[t₀ + x + Ny + N²f].

No addresses are shared by consecutive frames. Yet a shape can
appear to move continuously. The observation to explain is the
relationship **between whole frames**. A candidate needs a reason
for what goes beside what, what fills one frame, and what takes
the same place in the next frame.

As a baseline, keep all three original strides 1, N, N² and change
only the quantity displayed. Cover each event's elapsed bit addresses
with its incoming cut's reunion depth, its two parts' roles and widths,
or the durations of the population intervals it opens or closes.
Keep the scale fixed across frames. The sweep experiment marks the
rear anew at the first return in each frame. The interval experiment
colors unmatched endpoints separately and uses the outermost interval
for simultaneous openings. Those boundary choices can cause apparent
changes. Compare against the unaltered film at the same addresses.

This tests whether the new quantities carry coherent motion on the
**inherited clock**. It leaves open the more ambitious question of
whether any of them supplies its own equivalent of the three strides.

## 25. Two histories as the axes

The visual judgment on the first three experiments was that they
disturbed familiar triangle motion without revealing a new order.
The next two experiments change adjacency itself. Take two consecutive
blocks A and B of N observations. Cell (x,y) compares A[x] with B[y].
The next frame compares B with C. It shares a block but no ordered
pair of absolute addresses with its predecessor. Comparing A with
itself instead exposes the symmetry and identity diagonal forced by
the construction. The choice of N observations is a trial. In
particular, no law yet singles out N queue events as a complete state.

### Hypothesis 6. Recurrence of triangle histories

Use the first return on or after the requested bit. Each observation
is a side h, including zero, or the full pair (a,b) with a separate
reset symbol. Display equality or the length of forward agreement,
looking beyond the frame edge up to N comparisons. Advancing one cell
diagonally consumes one symbol of both histories. Any long match
therefore forces a diagonal. The issue is where the long matches occur.

The table gives maximum agreement at N=249 in one consecutive-block
frame at each requested bit. Each control uses the same three blocks
of symbols, traversing their directed adjacent pairs in a shuffled
Euler trail. This preserves the first and last symbols and every
adjacent-pair count. The ranges cover 50 trials per entry. A shuffled
history need not satisfy the queue rule.

| Bit | Sides | Controls | Full pairs | Controls |
|---|---:|---:|---:|---:|
| 0 | 93 | 18–29 | 30 | 12–19 |
| 60,518 | 153 | 10–15 | 49 | 12–19 |
| 10^70 | 9 | 7–12 | 6 | 3–5 |

At 60,518, cell (236,0) compares events 236 and 249. Their side
sequences agree for 153 events, up to the break at event 402 in
section 24. Their first pairs are already distinct, (5,1) and (9,1).
The known repetition is a positive control for the display. This
selected passage gives no estimate of typical recurrence.

### Hypothesis 11. Apply the film operation to relations

Use one complete 1L ring per observation. Write U_i for the ring
starting i sweeps after the anchor. Each cell now holds the **entire**
ring D(i,j) = U_i XOR U_j with i=x and j=N+y. Its weight, common
leading zeros and parity are alternative scalar readings. Selecting
it gives a 1L film seeded by D. With A the sweep operator,

    D(i+1,j+1) = A D(i,j)
    D(i+N,j+N) = A^N D(i,j).

Thus a diagonal is an ordinary Elixor evolution. All four corners
of every rectangle XOR to zero, so a first row and column determine
the whole field. Parity retains this rectangle law. Hamming weight
generally loses it. Even the full field is generated from one seed.
For a fixed orbit, shifting the anchor by any number of bits applies
the same invertible linear shift to every D. **Identities between
cells cannot change with the frame.** Equal colors alone do not
establish identical rings.

**The 249 twins.** At bit zero, exact comparison of all 62,001
consecutive-block cells gives 61,521 distinct rings. There are 480
pairs and no higher multiplicities. All pairs follow from one identity.
Since A=R^N and I+A=R^(N−1), (I+A)^N=A^(N−1). At N=249,

    (I+A)^257 = A^248 (I+A)^8    = A^248 + A^256
    (I+A)^257 = (I+A)(I+A^256)   = I + A + A^256 + A^257.

Cancel A^256. For every seed and every i,

    U_i XOR U_(i+1) = U_(i+248) XOR U_(i+257).

For 1 ≤ i ≤ 240, the first two indices lie in block A and the
last two in block B. Rearranging gives two pairs of identical cells
in local display coordinates.

    (i,i+8) and (i+1,i−1)
    (i,i−1) and (i+1,i+8).

These account for every observed duplicate on the all-ones orbit.
For example (1,9) and (2,0) generate exactly the same movie. Other
seeds can have additional coincidences. The same derivation works
whenever N=Q+1−d for powers of two Q and d, giving the four sweep
indices 0, 1, N−1 and Q+1, with possible degeneracies.

The two experiments expose different limits. Agreement of observed
events can break because of concealed widths. Exact agreement of
whole difference states persists forever. A Level 3 vocabulary
would still need a recognizable process with its own succession.

## 26. Hypothesis 12. The movie as a section

The original movie gives three readings of one progression, at
strides 1, N and N². Could choosing a complete set of observations
and moving between such sets play the role of playback?

### Can a movie be read sideways?

At N=249, propagate a separate binary coefficient for each initial
bit through the ordinary 1L recurrence. A section is complete if
the selected masks span all 249 seed coordinates. This is a test
over every seed, independent of how the all-ones history looks.

| 249 consecutive readings | Stride in bits | Rank | Terms in first linear relation |
|---|---:|---:|---:|
| A row | 1 | 249 | 3 |
| A column | 249 | 249 | 63 |
| One pixel through successive frames | 62,001 | 249 | 135 |

Term counts include the value being recovered. Each relation is the
unique dependence among the first 250 readings. Translation of every
address by the same amount preserves rank because R is invertible.
Thus each direction supplies a complete initial condition. They
differ sharply in the simplicity of the rule for the next sample.

### Nine rows across a frame

In the identity of section 25, cancel I+A, which equals the invertible
R^(N−1). This gives, for any seed, at every column,

    U_i = U_(i+248) XOR U_(i+249) XOR … XOR U_(i+256)
    F_f(x,y) = XOR of F_(f+1)(x,y+j) for −1 ≤ j ≤ 7.

Continue row addresses through frame boundaries. Wrapping within
the same square changes the equation. Direct propagation matched
all 62,748 tested starting bit addresses, including every initial
frame position.

**A local equation is weaker than a complete description.** Let Z
advance one row in a column. The actual degree-249 relation is
P(Z)=(1+Z)^249 + Z^248. The nine-row equality has polynomial

    1 + Z^248 + … + Z^256 = P(Z) (1 + Z + … + Z^7).

The factors are coprime since the second is (1+Z)^7 and P(1)=1.
The extra solutions are precisely the freedom to add an eight-periodic
sequence with even parity per period. Such sequences satisfy the
second factor, and its degree seven accounts for all 128 choices.
The only one that is itself a valid Elixor column is zero. A sideways
simulation using just the nine-row equation and arbitrary initial
data would quietly introduce seven extra bits.

### A two-frame section with a movable boundary

Fix one column. At each height y choose either the later bit L[y]
or the earlier bit E[y]. Begin with all later readings. Hold y=0
and y=242 through 248 fixed for now. Each remaining choice obeys

    E[y] = L[y−1] XOR … XOR L[y+7].

**A section is complete exactly when every maximal run of earlier
choices has length 0 or 1 modulo 9.** Thus one switch works, two
adjacent switches lose a bit, and nine adjacent switches work again.
This tests whether the resulting 249 readings determine the whole
seed. It makes no assumption that the observer retained old readings.

Proof. The later column is a basis. Eliminate all unchanged coordinates
from the earlier equations. A gap of even one unchanged height makes
the matrix block upper triangular since an equation reaches only one
position to the left. For each run of length r its block has ones
from one below the diagonal to seven above. Expansion along the first
row gives, in binary arithmetic,

    D[0]=1, D[r<0]=0, D[r]=D[r−1] XOR … XOR D[r−8].

The first nine determinants are 1,1,0,0,0,0,0,0,0. Subtracting
successive recurrences gives D[r]=D[r−9] for r≥9. The subdiagonal
also guarantees rank at least r−1 for each isolated run. In the
two-sample example, once outside bits are known both equations give
the same XOR of the two unknowns.

### What can move?

Allow one height to change frames per step, always retaining full
rank. With the eight boundary heights fixed the integer

    C = sum over earlier runs of floor(length / 9)

is conserved. Insertion joins neighboring lengths a and b, possibly
zero, into a+b+1. All three are admissible only when a and b are
both multiples of nine. Removal reverses this argument. A run of
nine can travel by growing to ten and dropping the opposite end.
It can change every one of its original positions in this way.

The invariant completely classifies connected components. Shorten
every run of length 9k+1 at one end. Slide the remaining multiples
of nine left by extending and trimming. Where just a single gap
remains, fill it to join the runs, then trim the far end. This
packs any section into the same leftmost run of length 9C, allowing
the empty run. There are exactly 27 components on 241 heights.

Enumerating all 524,288 choices on 19 interior heights gave components
of sizes 10,946, 1,164 and 4, matching the run test. For 241 heights,
count by appending one choice at a time, keeping current run length
modulo nine and C. Permit a run to end only at residue 0 or 1. This
gives about 2.14736 × 10^51 complete interior sections.

### Two controls on the interpretation

**Open the margins.** Direct rank checks of all 31,125 single
nonempty runs in a full column found 689 exceptions to the interior
criterion, all involving a margin. Starting entirely later, switch
the following zero-based heights in order, toggling on every visit.

    233 235 237 239 241 243 234 245 236 243 247 238 240 245 247

Every step retains rank 249. The end has only 233 through 241
switched. A nine can enter through the boundary. Repeating this
route with leftward packing connects the interior components.
For k=0 through 25, start with heights 1 through 9k switched. Use
the 15 toggles, then for j descending from 232 through 9k+1 toggle
j and j+9 in that order. This leaves 1 through 9(k+1) switched.
After those 26 rounds toggle

    0 236 238 242 244 237 245 248 235 241 243 232 246 240 247 239 232

to reach the entire earlier column. All 6,621 steps were rank
checked. A shorter path simply toggles 248 down through 0, keeping
249 consecutive sweeps throughout. These witnesses do not classify
every possible section with free margins.

**Shift the registration.** Replace L[y] by E[y+1] instead, for
y=0 through 240. Now each replacement uses L[y] through L[y+8].
Every subset works by triangularity. The nine-position constraint
depends on comparing the same pixel in consecutive frames.

**Assessment.** This is an exact geometry of possible observations.
It has movable groups, a conservation law in the interior, and
exchange with the boundary. All hold even on the zero history
because the test compares possible seeds. The observer still chooses
each step. To claim emergent motion we would need to find a way
Elixor itself selects or relates sections through its changing
content. The distinction between a possible path and an actual
process is the central remaining issue for this hypothesis.

## 27. Can the readings move the nine?

### A switch that preserves its reading

Take the earlier frame at nine consecutive interior heights and
the later frame everywhere else. Restrict attention to moves that
keep a single contiguous group. A nine can grow at either end.
A ten can drop either end. Every such section is complete by
section 26. Introduce a content test by requiring a switch to
preserve the bit read at that height. With F=249² the test uses

    D(t) = S[t] XOR S[t+F].

The switch is allowed when D(t)=0. D is itself a 1L history. The
249 masks of D at consecutive sweeps have rank 249, so using this
comparison does not discard seed information at column scale.

Advance the whole observation by **one gate** after each decision.
At each step take the sole matching endpoint if there is one.
Compare two policies when neither or both match. One stops, the
other waits a gate. These are experimental observer rules. Elixor
does not specify the initial nine, the endpoint restriction, the
clock or the policy. There are also legal moves outside the group.

### An exact directional asymmetry under the strict rule

For a nine starting at bit t, a straight positive move extends at
row offset 9 and drops offset 0. A negative move extends at −1 and
drops 8. The comparison for removal comes one gate later. To make
each choice unique, require the two competing endpoints to disagree.
In each line below the four D values at t plus the given offsets
must be 0, 0, 1, 1 in order. N=249.

    positive   9N,  1,   −N, 9N+1      then t ← t+N+2
    negative   −N, 8N+1, 9N,  −N+1     then t ← t−N+2

These are linear constraints on the 249 initial bits with prescribed
right sides. Add the four constraints at each move until elimination
produces 0=1. Solve the preceding system and replay the resulting
seed directly. The following maxima are over **all seeds** for
uninterrupted straight moves. Each move takes two switches.

| Clock between decisions | Increasing row | Decreasing row |
|---|---:|---:|
| One gate forward | 80 | 5 |
| One gate backward | 4 | 6 |

At 80 forward-clock positive moves the constraint rank is 246,
leaving eight seeds at a fixed anchor. The next move is inconsistent.
The negative direction fails on move six. A short certificate uses
the six groups of four equations in the order above. Numbering
equations from zero, XOR indices 1, 3, 4, 6, 8, 9, 10, 11, 12, 14,
17, 19, 20, 22. Their left sides cancel and their right sides XOR
to one. Reading the clock backward keeps the grow-then-drop protocol.
This differs from reversing the entire experiment. Freezing the
clock makes the extension immediately undoable, so removal cannot
be uniquely directed onward.

### How typical is motion?

Scan every possible first bit of the nine in two windows of 7,936,128
anchors each, with extra history on both sides. Start at the listed
bit on the all-ones orbit. The first count allows any matching path
of nine consecutive positive or negative moves in a fixed direction.
The next requires a unique direction at each two-switch decision,
allowing a look ahead by one gate and excluding immediate undo.
The strict test requires uniqueness at **each individual switch**,
including the option to undo. Counts are positive / negative.

| Start | Possible straight nine | Unique two-switch nine | Strict nine | Longest strict |
|---|---:|---:|---:|---:|
| 0 | 6,037 / 12,133 | 4 / 0 | 0 / 0 | 4 / 5 |
| 10^70 | 35 / 34 | 2 / 1 | 0 / 0 | 5 / 5 |

For a fixed direction, nine possible moves impose 18 independent
zero constraints. Uniform random seeds would give about 30.3
occurrences in a window of this size in expectation. Overlap makes
these trials dependent. The exceptional origin supports many paths
but does little to force the choice between them.

For the waiting test start a fresh group at rows 120–128 at each
of 128 consecutive frame starts per window. Make 249 decisions per
trial. Every candidate stayed in the interior. Count a replacement
if at some point the current group has no position in common with
its starting interval, even if it later comes back.

| Start | Neither matches | Exactly one | Both match | Trials with replacement |
|---|---:|---:|---:|---:|
| 0 | 7,631 | 14,868 | 9,373 | 26 / 128 |
| 10^70 | 7,937 | 16,015 | 7,920 | 29 / 128 |

At 10^70 the first trial waits immediately, then makes 114 switches
over the sweep, first clearing the starting interval after gate 193.
As a control let both endpoint matches be independent fair bits
at every gate. Twice the center displacement then changes by −1,
0 or 1 with probabilities 1/4, 1/2 and 1/4. The first hit of ±18
is precisely complete replacement. Starting at zero, propagate
probability for 249 steps, discarding hits. The hit probability
is 0.21391649, or 27.38 expected trials out of 128. Both observed
counts are close. Replacement frequency alone offers little
evidence beyond ordinary wandering.
The straight 80 is an existence result using a constructed seed.
Neither it nor the waiting trials show that the underlying universe
selects this observer policy or that the nine is an autonomous object.

## 28. Hypothesis 13. What must change together?

### A worldline test that does not assign individual identities

The queue of section 16 ends a gap's lifetime when it emits a
triangle. Can a completed triangle still be identified in a different
way after it disappears? Hold later triangle records fixed and vary
the initial ring over **all** seeds. Ask whether the earlier event
must have occurred. Here a record contains only the exact corner and
side. No texture code, implied absence of other triangles or identity
label is supplied.

A record (b,h) is the conjunction of h zeros ending at b and three
ones at b−h, b+1 and b+N. Propagate a binary coefficient mask from
each seed bit. Let U span the masks in the source record and V span
those of the later records being held fixed. Since all records come
from one actual history, their equations are consistent. The number
of independent source constraints fixed by the later set is

    dim(U ∩ V) = rank(U) + rank(V) − rank(U ∪ V).

Full recovery means U is contained in V. Zero means that every
assignment to independent source readings remains possible. For a
counterexample, choose any source mask outside V. Solve for a seed
difference that vanishes on V and flips that mask. XOR it into the
actual seed and run ordinary 1L. This gives another genuine history
holding every selected event fixed. This test is conditional inference
across histories. It does not specify a causal signal traveling backward.

### A disappearance in the 249 universe

Use the all-ones triangle at bit 3,984,697, frame 64, column 199,
row 66, side 49. Its record has rank 52. Scan all positive triangles
by their completion corners. In frame 65 exactly one of 4,694 shares
any constraint with it. That triangle has side 57 and fixes all 52.
In frame 66 **none of 6,452** shares even one. This remains true
for every individual record in frames 67 through 74.

Now take the alignment in section 14. At step k use the triangular
region of side h+8k ending at b+63,744k. Keep the full record of
every maximal empty triangle sharing a zero with this region. Carry
all addresses across frame edges. In the example we obtain

| Step | Records | Rank together | Source constraints fixed | Worst after deleting one |
|---|---:|---:|---:|---:|
| 1 | 1 | 60 | 52 | 0 |
| 2 | 185 | 79 | 52 | 52 |
| 3 | 331 | 94 | 52 | 52 |
| 4 | 322 | 101 | 52 | 52 |
| 5 | 474 | 101 | 52 | 52 |

At step two all 185 records close in frame 66. Of 17,020 pairs,
5,416 share at least one source constraint. The maximum is ten,
attained for example by sides 7 and 8 at corner offsets −546 and
+215 from the later region's corner. The two records separately
fix zero source constraints.

Sort the 185 records by decreasing side and then increasing address.
Try deleting each in reverse order, keeping the deletion whenever
the remainder still implies the source. Set the resulting group
aside and start again from the unused records. This gives **ten
disjoint sufficient groups** of sizes 8, 8, 8, 9, 11, 13, 13, 15,
16 and 17. The last 67 unused records fix 47 constraints. Each
group is irreducible under deletion. Minimum group size and maximum
number of groups are unknown.

Consequently, any history in which the source changes must change
at least ten of the 185 later records, at least one in each group.
There is no unique indispensable later triangle. The groups are
disjoint in record identities, not independent samples of information.
Moving the entire observation region 65 columns left, right, or
65 rows up or down gives ranks 76, 77, 80 and 81 respectively.
Each shifted region has **zero** shared source constraints.

### Why collective recovery works

The following argument applies to the aligned triangular regions at
249. Read the film on the unrolled triangular lattice. Each elementary
XOR face has either zero or two ones. A maximal empty triangle fixes
all of its zeros and the adjacent exterior sites along each edge.
Those exterior ones follow by propagating the three border readings
along the zero edges with the XOR rule.

1. Every site of an enlarged crop belongs to an elementary face
   inside it. Each such face contains a zero. The kept triangle
   covering that zero fixes its two neighbors as well. Hence the
   records fix the entire crop.
2. Each of the crop's three edges contains a zero. To see why, let
   B shift one bit left, V=B^249 shift up one row and C=B^248 shift
   up and right. Since V=1+B and C=1+B^(−1), the backward filter
   P=1+B^7+B^8 from section 14 can also be written

       P = 1+V+V²+…+V^8 = B^8 (1+C+C^8).

   Applying P^k to the later history recovers the source. Use the
   horizontal, vertical and sloping forms along the three respective
   edges. Each uses only the corresponding enlarged edge, with the
   B^(8k) offset lining up the sloping edge. Each filter preserves
   constant ones. An all-one enlarged edge would therefore contradict
   the original zero edge.
3. On each edge choose a zero. Its maximal record fixes a neighboring
   site on the exterior line, whether inside the same empty triangle
   or on its occupied border. Given the edge, successive XOR faces
   determine the rest of that exterior line from this one value.
   The crop and these lines suffice to apply P^k to the source base
   and all three border addresses. Thus even the **maximality** of
   the source is recovered.

The aligned crop grows by eight per step. Eventually observations
may include enough information to determine the entire seed. Report
rank as well as recovery to distinguish that case.

### Survey and interpretation

Use every positive closure in a 62,001-bit window at each start.
The table counts full collective recovery with **zero** shared
constraints for every single member. Collective recovery itself
held for all 33,651 source-step comparisons.

| Window starts at | Sources | Step 1 | Step 2 | Step 3 |
|---|---:|---:|---:|---:|
| Frame 64 | 3,467 | 2,111 | 3,447 | 3,465 |
| Bit 10^70 | 7,750 | 6,958 | 7,750 | 7,750 |

The test gives an exact relation between one event and many later
events. It can be iterated by substituting sufficient groups for
their members. It supplies neither a unique trajectory nor a reason
to prefer one sufficient group. The alignment was supplied by the
known recurrence. A next test is whether the **family of sufficient
groups** itself has a simple composition law or discoverable geometry
that persists when the original records have all been replaced.

</details>
