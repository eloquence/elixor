# Elixor · The Obvious Strangeness of Being

[Bonds](bonds/index.html) · [Event circuits](circuits/index.html) · [Motion](circuits/motion.html) · [One contact](circuits/encounters/index.html)

[Geometry](#how-a-triangle-gives-rise-to-a-molecule) · [Motion and interaction](#motion-and-interaction) · [Internal time and quantum equivalence](#internal-time-and-quantum-equivalence) · [Novelty assessment](#novelty-assessment-for-molecules) · [Research priorities](#research-priorities) · [Earlier discoveries](#earlier-discoveries)

## H0. Event circuits

**Can we predict a folded circuit’s next state from the circuits around it?**

Elixor gives us a precedent. At Level 1, each update writes one bit.
At Level 2, laying out successive sweeps as rows of a film reveals
triangles that grow and close. We eventually found a [reversible
queue of widths](#a-reversible-clock-for-triangles) that predicts
each closure and its timing without consulting the bits again.

Our candidate for Level 3 is a system of closed paths we call
*molecules*. We trace each path by pairing occupied edges at successive
vertices. A third pairing tells us where the path folds back on itself
or touches another molecule. We call this construction **H0** because
it became the starting point for a new investigation after the
[earlier experiments](#how-the-earlier-hypotheses-led-to-h0).

We can predict some changes exactly. Whether molecules alone supply
enough information to predict the next state remains open.

- **Geometry.** [Three interchangeable pairings](#folding-and-a-third-pairing)
  give us a choice of which connections define continuity and which
  define contact.
- **Motion.** Each of the [two smallest shapes](#the-two-smallest-molecules)
  has one possible neighboring move. Each step adds three independent
  constraints on the seed, up to 80 moves at size 249.
- **Conditional interaction.** [Switching one contact](#one-contact-between-large-circuits)
  changes hundreds of edges in the next history while a 2,684-edge
  molecule stays fixed. The prediction still uses two bits from that
  next history. **Can present contacts supply the missing information?**

### How to read the evidence

We use the left-to-right player rule (1L). The seed is the first N bits
of a stream S. Each new bit satisfies

    S[t] = S[t−1] + S[t−N].

Bit sums mean XOR. One row spans N bits and one frame spans N². Unless
stated otherwise, N = 249 and addresses start at zero. We extend the
recurrence backward when needed. The *all-ones orbit* starts with N
ones. A *window* is a finite interval of addresses. We follow addresses
through display seams.

An **observation** in a window gives an example. To test a **prediction**,
we vary the seed over every history compatible with the stated evidence.
Each bit is a linear function of the seed. Its *mask* records which seed
bits enter the XOR. The *rank* counts independent constraints. A
consistent system of rank r leaves 2^(N−r) possible seeds. At full rank
any further observation is determined, so the interesting question is what
we can predict earlier.

### What counts as a step?

| Operation | What changes |
|---|---|
| Play one frame | The display advances N² bits in the same history. |
| Trace a circuit | We follow its edges in order. The bit address can increase or decrease. |
| Advance the [interior clock](#the-interior-clock) | We replace S by a new history H on the same size ring, keeping the addresses fixed. This is the tick used to study motion. |
| Follow a [forward path](#what-a-forward-step-measures) | We advance N or N−1 addresses in S and may cross into another molecule. |
| Advance the [triangle clock](#a-reversible-clock-for-triangles) | We shift to the next N-bit window whose first and last bits are both one. |

## How a triangle gives rise to a molecule

### From pairs to triples

Call the three readings at one update a *face*. Its three *ports*
are (X,Y,Z) = (S[t],S[t−1],S[t−N]). A port is occupied when its
bit is one. The possible faces are 000 and three active types, 011,
101 and 110. For example, 011 starts a horizontal zero run. Each
row of a maximal empty triangle contributes one such event.

An active face fixes two independent bits. The three nonzero linear
forms in their span are exactly its three port masks. In our two-frame
search at 249, different bit addresses have distinct masks. Two faces
can therefore share a constraint only through a common bit address.
For equal labels 011, 101 and 110, the only consistent separations
with a shared constraint are respectively N−1, N and 1. **Pairwise
dependence recovers the three sides of the familiar triangles.**

What if every pair is independent, but the triple is dependent?
For three copies of the same active label, six constraints would
be independent in the absence of a relation. At 249 we found 119
consistent placements of rank five per label within a span of two
frames. Give each step ±1, ±N or ±(N−1) equal cost. Only two
placements minimize the largest pairwise distance, at two steps.
Up to translation, with u = N−2 and v = N+1, they are

    (t, t+u, t+u+v)         (t, t+v, t+u+v).

The same minimum appeared at N = 31, 127, 250 and 251. It depends
on our metric. Measuring stream span alone at 249 selects
(t,t+247,t+250).

### Tracing the path

The two placements expose identities valid even for mixed labels.

    Y[t] + X[t+u] + Z[t+u+v] = 0
    X[t] + Y[t+v] + Z[t+u+v] = 0

Each identity reads the 1L equation at another address. For example,
the first uses S[t−1], S[t+N−2] and S[t+N−1]. Call this a *check*
at address t+N−1, the output of that update.

Create separate vertices for faces and checks. Using all translates
of the first identity, join each occupied port to its check. The
destinations from face t are

    X → t+1,    Y → t+N−1,    Z → t−N.

Every active vertex has two edges, so arriving along one determines
the exit. The second identity gives the same graph with the vertex
classes exchanged. One *event* on a circuit counts one face and its
intervening check, hence two edges.

The resulting honeycomb wraps onto a cylinder. Its basis steps change
the address by u = 247 and v = 250. Since they are coprime, the
smallest lattice translation preserving the address is (250,−247)
up to sign. Unroll the cylinder and trace a closed path. Its endpoints
differ by an integer multiple of that translation. This integer is
its *winding*.

### The interior clock

The same paths bound regions of unlike bits in a second 1L history H.
Place its bits in the hexagons and require

    S[t] = H[t] + H[t+N+1].

At face t the adjacent hexagons are a = H[t−1], b = H[t−N+1] and
c = H[t+N]. Substitution gives (X,Y,Z) = (b+c,a+c,a+b). Each occupied
edge therefore separates two different bits. We checked this
correspondence at every address in the three survey windows below.

**When is the interior unique?** Any difference between two solutions
would be a 1L history of period dividing N+1. For such a history,
H[t−N] = H[t+1], so H[t+1] = H[t] + H[t−1]. Its only nonzero
possibilities are the three phases of repeating 011. They work exactly
when N ≡ 2 mod 3. At 249 the map H → S is injective on the finite
space of histories and hence invertible. All 249 unit seeds passed
the inversion check. We can repeat S → H indefinitely, and it commutes
with shifting the stream.

### Finite survey

We examined three windows of 16 consecutive frames on the all-ones
orbit. We kept only paths that close with every face and check inside
the window. A path cut by the window could close elsewhere.

| Window start | Complete circuits | With nonzero winding | Longest in events | Absolute winding of longest |
|---|---:|---:|---:|---:|
| Bit 0 | 16,439 | 3 | 85,818 | 1 |
| Frame 64 | 17,689 | 2 | 74,370 | 0 |
| Bit 10^70 | 22,419 | 0 | 86,430 | 0 |

We use the longest path in the first window as our *opening circuit*.
It ranges from address 409,096 to 738,079. Its 85,818 events give
171,636 vertices but only 131,966 distinct addresses because a face
and a check can have the same address.

An *anchored* circuit specifies the occupied ports at their exact
addresses. In each window, the longest anchored circuit fixed the
entire seed (rank 249), while a six-event example had rank eight.
We did not test how much the shape alone fixes without its address.

### Folding and a third pairing

Two edges can be far apart along a path yet meet at a single hexagon.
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

On the opening circuit, 92,296 bit addresses have copies both on and
off the circuit. Flipping the circuit alone would give contradictory
values to those copies.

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

| Window start | Bends | Self-contacts | External contacts | Distinct other circuits | Unresolved | Maximum internal distance |
|---|---:|---:|---:|---:|---:|---:|
| Bit 0 | 47,082 | 31,369 | 14,734 | 3,028 | 0 | 83,926 |
| Frame 64 | 40,599 | 26,295 | 14,952 | 3,395 | 0 | 57,158 |
| Bit 10^70 | 43,977 | 32,059 | 20,728 | 4,518 | 60 | 81,502 |

On the opening circuit, edges 21,398 and 109,108 meet at hexagon
525,438. They are nearly opposite on a chain of 171,636 edges.
These are geometric and logical contacts. No force or exchange of
signals between the stretches has been inferred.

### Distance when all three pairings count equally

In [Molecular space](circuits/space/index.html) each occupied edge
becomes a site. Each pairing contributes one bond. From the opening
circuit's first site (X at bit 409,096), 64 hops reach 129 sites
along the circuit, 1,003 with its internal hexagon bonds, and 5,018
when paths may leave the circuit. All counts include the starting site.

Let V(r) count sites within r hops in the unrestricted graph, with
addresses unrolled. Starting at the first site of each survey window's
longest circuit gives the following growth factors V(2r)/V(r).

| Window start | 128 → 256 | 256 → 512 | 512 → 1,024 | 1,024 → 2,048 |
|---|---:|---:|---:|---:|
| Bit 0 | 4.04 | 3.74 | 2.28 | 1.86 |
| Frame 64 | 4.04 | 3.66 | 2.25 | 1.93 |
| Bit 10^70 | 4.03 | 3.75 | 2.26 | 2.06 |

**Long-range growth is linear at fixed N.** At every site carrying
bit i, the pairing at i+N leads to a strictly larger bit address.
The pairing at i leads to a strictly smaller one. Following each
direction for r steps gives two disjoint rays beyond the start.
No hop moves more than N addresses, each with at most three sites.
Consequently

    2r + 1 ≤ V(r) ≤ 3(2Nr + 1).

Thus log V(r) / log r tends to one. The roughly quadratic growth at
intermediate distances is an observation at 249. How its range scales
with N remains open. These counts use only connectivity and are
independent of the choice of 3D layout.

### What survives a change of drawing?

Holding the contact fold fixed, **Bonds** draws each pairing once.
It preserves the symmetry of the three pairings with the fewest
extra choices. The spring layout still supplies the coordinates.
**Filaments** instead shows continuity under any two pairings. On the
opening circuit, switching pairings while retaining the same sites
gives the following decomposition.

| Pairings traced | Closed routes | Sites on closed routes | Open routes |
|---|---:|---:|---:|
| Face and check | 1 | 171,636 | 0 |
| Check and hexagon | 730 | 15,420 | 7,367 |
| Hexagon and face | 787 | 15,804 | 7,367 |

The selection itself privileges face and check. Each alternate
family has 14,734 cut ends, two per open route. Its closed routes
lie entirely inside the selected molecule. These counts depend
only on connectivity.

**XOR fill** flips a screen bit at each crossing of a projected
closed route. The result changes with the camera. There is a reason
to choose one family here. In the formal sum of all three route
families each straight bond occurs twice, so their combined crossing
parity vanishes. Keeping only closed routes can break this cancellation
where the selection cuts paths. This screen parity is distinct from
the [unique interior history](#the-interior-clock).

### Filaments and ribbons in the 1,023-bit universe

The [first Bonds slide at size 1,023](bonds/index.html?size=1023)
shows fine, branching filaments alongside broad, twisting ribbons.
The spring layout and viewing angle affect those appearances. We
used them to choose sites, then measured the bonds without coordinates.

Start at bit zero of the all-ones history, before taking any interior.
The 4,100-row window's longest complete circuit has 188,946 events
and 377,892 sites. Number sites from zero along the circuit, starting
at the earliest face and taking X first.

| Starting site | 8 hops | 16 hops | 32 hops | 64 hops | 64 hops across all paths |
|---|---:|---:|---:|---:|---:|
| Filament · 80,687 | 32 | 64 | 128 | 256 | 6,240 |
| Ribbon · 319,443 | 81 | 307 | 1,191 | 4,687 | 4,687 |

The first four counts restrict travel to this molecule. Doubling the
radius doubles the filament count and nearly quadruples the ribbon
count. Allowing travel into other circuits reverses the comparison
at 64 hops. The filament's apparent narrowness depends strongly on
where we draw the molecule's boundary.

**The same local structure occurs twice.** Sites 319,443 and 164,416
are 1,879 hops apart within the molecule. Their radius-120 neighborhoods
each contain 16,349 sites. Exchanging check and hexagon labels in one
neighborhood while keeping face labels fixed gives an exact match of
the rooted graphs, including bonds between boundary sites. The match
concerns connectivity. Whether this pattern is common across other
molecules or sizes remains open.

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

| Window start | Both bands possible | Fixed band, multiple seeds | Unique seed |
|---|---:|---:|---:|
| Bit 0 | 16,400 | 0 | 39 |
| Frame 64 | 17,662 | 0 | 27 |
| Bit 10^70 | 22,404 | 1 | 14 |

The
[exception](circuits/index.html?t=10000000000000000000000000000000000000000000000000000000000000000000000&index=14)
begins at offset 22,022 and runs for 1,698 events. Its rank is 248. Two
distinct interior histories agree on all 2,508 touching hexagons. The
difference of the two seeds is printed by the survey. This is a
counterexample to the idea that fixing a band requires fixing the
entire seed. It leaves only one free bit, so the stronger question is how
early a family of contacting loops can fix its band.

Knowing the band tells us the values of particular H
bits. Tracing a whole circuit in H can require bits outside that band.

## Motion and interaction

We first ask whether a circuit can reappear with exactly the same
shape one tick later. This gives us a test for motion without having
to decide when a deformed circuit counts as the same object.

### The two smallest molecules

**A finite circuit cannot stay in place for one tick.** For this
proof only, translate its least vertex address to zero. A
check there would have just one available neighbor, so it is a face.
The only available edges are X and Y, occupying S[0] and S[−1].
Check 1 must exit to face 250 because its other exit would go below
zero. Face 250 must occupy S[250] or S[249]. We therefore have two
occupied bits separated by 250. They cannot both be occupied at the
same addresses in H since S[i] = H[i] + H[i+250].

Now allow a move to a neighboring hexagon. We measure translations from
the smallest occupied bit a, one below the least face address. Exhaustive
simple path enumeration through 12 edges, starting at the least face and
taking X first, gives just two realizable circuits up to translation and
reversal. Both have six events. The entries are occupied bit offsets in
path order.

    A   1  2  250  499  747  995  746  745  496  247  248  0
    B   1  2  251  252  500  748  747  995  746  497  249  0

We tested both target shapes at offsets 0, ±247, ±250 and ±497 over
all 249-bit seeds. Each source has just one possible destination
among these candidates. All indices below are relative to a.

| Source | Destination | Necessary and sufficient conditions given the source |
|---|---|---|
| A | A at −247 | S[3] = 0 and (H[0], H[1]) = (1, 1) |
| B | B at +497 | S[1244] = 0 and (H[0], H[1]) = (1, 0) |

Each source has rank eight. At a contact, the occupied port on the source
can pair with either of two other ports. Three such choices remain free,
at centers (3, 247, 1244) for A and (0, 253, 1244) for B. Those choices
and the two H bits are jointly independent given the source. We verified
that the short rule and the full destination impose exactly the same
equations given the source. We also constructed two histories per type
agreeing on the loop, the two H bits and every other incident contact.
Switching the indicated contact changes whether the step occurs. Bits
elsewhere may change. The two H bits still require information beyond the
current incident contacts. This is a conditional continuation law. It
leaves the autonomy problem open.

### How long can the motion last?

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

**What we actually saw.** Only three of the smallest molecules in
the survey lasted four steps. None lasted five. We started with
complete A and B circuits and extended the target windows to follow
translations beyond the original boundaries.

| Window start | Sources | ≥1 step | ≥2 | ≥3 | ≥4 | ≥5 |
|---|---:|---:|---:|---:|---:|---:|
| Bit 0 | 3,308 | 304 | 22 | 0 | 0 | 0 |
| Frame 64 | 4,135 | 451 | 77 | 5 | 2 | 0 |
| Bit 10^70 | 7,806 | 908 | 95 | 10 | 1 | 0 |

### Contact and joint continuation

Two distinct compatible loops are in contact when they use the same
selected hexagon for a third pairing. The offset is the second anchor
minus the first. We list every offset that permits both sources and
a contact, keeping positive offsets for identical shapes and putting
A first for mixed pairs. “Yes” means some compatible seeds allow
both moves.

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

For comparison, among 2,871 compatible AB offsets without a direct contact
in [−1500, 1500], 81 also forbid joint continuation. At 2,771 of the
offsets the source rank is 16 and each move adds three independent
constraints even given the other move. Contact is informative and does not
account for every exclusion. The controls differ in rank from the touching
pairs.

### One contact between large circuits

For larger molecules we relaxed the requirement of an exact copy.
Can two touching circuits together force a closed path in H that
shares edges with both? We counted only exact edge locations, with
no translation.

**First test, using only the two circuits.** In the three survey
windows we searched complete touching pairs with at least 100 edges
per member, each below full rank. We considered complete targets in H
with at least 24 edges and at least three edges from each source.
Whenever a pair forced a target that neither source forced alone,
the pair already fixed the entire seed.

**Second test, supplying two bits of H.** We added the H values at
the earliest shared center and its predecessor. This produced a
[particularly informative example](circuits/encounters/index.html)
in the first window. Circuit numbers start at one in each history's
list, ordered by length. Circuits #40 (2,684 edges) and #474 (300
edges) meet at 11 sites. With H[326137] and H[326138] fixed at their
observed values, we measured how many additional independent equations
each target requires.

| Source evidence with both H bits | #165 (648 edges) | #562 (220 edges) |
|---|---:|---:|
| #40 alone | 1 | 1 |
| #474 alone | 52 | 21 |
| Both | 0 | 0 |

Together they force both targets at rank 217, leaving 32 seed bits
free. How much of #474 do we actually need?

**One pairing suffices.** At hexagon 326138 keep the port of #40
occupied and choose which of the other two ports pairs with it.
With #40 and the two H bits fixed, either choice gives rank 206.

- The observed pairing forces both targets.
- The alternative rules out 418 edges of #165 and 148 of #562.
  Among the new closures is an 808-edge circuit sharing 123 edges
  with #165.

For a matched comparison also hold fixed the other 1,487 incident
pairing sites of #40. This raises rank to 208. Both alternatives
still occur, each on 2^41 seeds. The viewer shows the observed
neighbor on the original side. Only its contacting port is required
for the result above. The switched view shows forced paths touching
surviving edges of the examples, ending a trace whenever either exit
is possible. The other three examples exhibit the opposite extreme,
with a single edge lost from an otherwise forced target.

The switch compares compatible histories. Other bits elsewhere can
change. This establishes conditional dependence across ticks. It
leaves open whether present contacts alone predict the outcome
and whether either target continues an individual source.

## Reading the same geometry in other ways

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

### What the depth views show

[Separate](circuits/depth/index.html) pulls the two contributions apart
for inspection. A switch here means changing which copy supplies an edge
as we walk along a fixed circuit. The contact experiment above instead
varies one pairing between histories. Starting from a switch, follow the
unused port shared by the copies until they split. Count a shared stretch
once even if both ends land on the selected circuit. In the opening
example 85,872 switches give 50,406 stretches with no exits from the crop.
Thus 35,466 return to the selected circuit and 14,940 lead elsewhere. The
continuous separation is illustrative. The two sources and the result of
cancellation are exact.

[Cylinder](circuits/depth/index.html?mode=cylinder) uses basis vectors (3,
√3) and (−3, √3) for the steps 247 and 250. The lattice period (250,−247)
therefore gives the Euclidean vector (1491, 3√3). Its length is the
circumference. Projection onto the perpendicular gives an axial coordinate
proportional to the bit address. Rotation and tilt keep the history fixed.

[Membrane](circuits/depth/index.html?mode=surface) puts the interior
bits in hexagonal prisms. A vertical wall separates unlike neighbors.
Horizontal faces separate successive layers wherever their bits differ.
For step d a power of two, that difference is exactly the deeper bit
shifted by 250d. Every horizontal section through a layer reproduces
the corresponding circuit field. The layer spacing, cut and outer
boundary of the displayed patch are observer choices.

An internal edge can have four incident faces when two neighboring
hexagons exchange their unlike values. There are 661 such junctions
in the opening radius-eight patch of ten layers at step one, with
2,977 walls and 979 changes of bit. The interface therefore needs
extra information to specify how to follow a sheet through every
junction. A unique smooth surface has yet to be established.

[Sections](circuits/depth/index.html?mode=slice) compares that circuit
plane with three directions through the interior sequence. Let I be the
identity and R advance one address. On 249-bit histories the same map from the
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

## Novelty assessment for molecules

**The strongest candidate for a standalone contribution is the link
between how a circuit closes, how it contacts other circuits and how
long its shape can persist through successive interiors.** A targeted
literature search found precedents for each broad idea. We found no
account of this particular construction together with its continuation
laws. This is a preliminary assessment. An equivalent description under
different terminology could change it.

### Closest precedents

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

### Which claims merit priority?

The three interchangeable pairings, the three constraints per move
and the joint continuation table are the strongest candidates. The
large contact switch is a conditional result. The symmetric metric
that selected the two minimum placements and the iterable interior
also merit comparison. Familiar binary contours, cylindrical displays
and XOR cancellation carry little novelty by themselves. We still lack
a criterion for identifying the same molecule after its shape changes.

## Internal time and quantum equivalence

**Can two walkers reproduce a quantum violation of the CHSH inequality
while their complete observations obey no signalling?** For the forward
walk defined below, the answer is no if each walker knows how to align
its record with the shared history. The key is that each record reveals
the entire seed.

### What a forward step measures

On the [three pairings](#folding-and-a-third-pairing), choose the
owner at address i+N at each occupied site i. Exactly one partner is
occupied, at i+N or i+N−1. Count either move as one step. This uses
the port labels and a choice of forward direction. It can leave a
closed molecule. Following the original circuit around its perimeter
would sometimes go backward in the stream.

The two possible predecessor addresses of i are i−N and i−N+1. Both arrive
exactly when the bits around i are 010. In that case the predecessors
are themselves paired at i−N+1. The three bonds form a triangle,
one of each color. Removing the contact leaves a connected path on
one molecule. **A forward step between distinct molecules must be
the sole arrival at its destination.** This says nothing about whether
the two paths passed through other molecules earlier.

In the first 16N² addresses at N=249, 64,212 forward steps connected
distinct complete circuits. In 15,763 cases the source site could
disappear while the receiver's entire backbone stayed fixed. In one
such pair of histories the same 12-site receiver gave the same next
244 turns. Turn 245 differed. The histories differ in their seeds.
This comparison does not demonstrate a memory written by an encounter.

### What the path reveals

Record one bit per step to distinguish a long move (N) from a short
one (N−1). If we know which bond we arrived on, the next N−3 turns
still leave open whether there was a second arrival. Turn N−2 settles
it. This delay assumes access only to the known arrival and subsequent
turns. Inspecting the incident bonds would settle it immediately.

**Reconstruction.** Even without knowing the incoming bond, N−1 turns
determine the whole ring relative to the starting site. Let L=N−1
and let a_j count short steps through step j, with a_0=0. Starting
at i, the walker visits i+jN−a_j for j from 0 to L. Each visited
address carries a one.

Let B shift back one bit. The recurrence gives B^N=1+B. Relative
to i+LN, the masks of the visited bits are therefore

    B^a_j (1+B)^(L−j),    j = 0,...,L.

Each polynomial has degree below N because a_j ≤ j. Their orders
of vanishing at B=1 are distinct, so they are independent. The N
occupied addresses give N independent equations for N bits. This
proves that the record contains the seed information. Whether a
walker can store or decode it is a separate question.

### Why the complete record matters

In the CHSH game, Alice and Bob receive independent fair bits x and y.
Alice reports A and Bob reports B. They win when
`A XOR B = x AND y`. No signalling means that, for a fixed local
setting, the distribution of everything a walker can observe stays
the same when the other setting changes.

A short record can be misleading. In a separate 249-bit experiment
the walkers followed face, check, then face bonds. Start with all ones
and set seed positions 8, 2 and 1 to x, y and 1+r, where r is an
independent fair bit. Alice starts at bit 752 and Bob at bit 8,470,
both on port Z. Count a turn as one if it advances one position in
the cycle X → Y → Z → X and zero if it advances two. This gives

    Alice   (1+x, 1+r+xy)
    Bob     (1,   1+r).

Here + means XOR and xy means AND. Each two-turn record obeys no
signalling and the second turns win every time. Yet when x=0, Alice
can XOR her second and third turns to obtain 1+y. The apparent privacy
lasts only while the third turn is hidden.

**Bound for forward walkers.** Assume both walkers start on occupied
sites in every trial, can read N−1 forward turns and know their starting
addresses in a common coordinate system. Each address may depend on
that walker's own setting. Each output uses only the local record and
setting. Require no signalling for the complete records.

1. Alice can recover the shared seed from her record and x. At fixed x,
   the seed distribution must therefore be independent of y.
2. Bob can do the same at fixed y. Together these conditions give one
   seed distribution for all four setting pairs.
3. For each seed, the four equations A(x) XOR B(y) = xy cannot all hold.
   Taking their XOR gives 0 = 1. Averaging over the common seed
   distribution preserves the **75% classical bound**.

This bound holds even for specially prepared seed distributions.
It rules out a CHSH violation under these assumptions. It leaves open
models with different access to observations or no shared alignment.
It also leaves open whether classical and quantum computation can
simulate each other with comparable resources. The test measures
correlations and gives no bound on computational cost.

### What nonlinear readouts establish

The [triangle clock](#a-reversible-clock-for-triangles) gives a separate
example of how the choice of observation matters. Start a 12-bit ring
with three input bits a, b and c in the following window.

    1 0 c a 1 1 1 0 0 0 b 1

Count the starting window as return zero. The fourth bit of the moving
window is ab after 17 returns and abc after 34, for all eight inputs.
Replacing just that bit by z at return 17 gives zc at return 34.
The first 17 returns take 60 to 77 raw updates depending on the inputs.
At any fixed number of updates the stream remains linear in the seed.
The example demonstrates two successive AND operations in event time.
It establishes neither indefinite gate reuse nor quantum equivalence.

## Research priorities

**Test for Level 3.** If two histories look identical in the proposed
description, must they still look identical after one tick? Choose a
description D and a clock F. Exact autonomy requires a rule G with D(F(U))
= G(D(U)) for every admissible history U. Two histories with equal D and
different next descriptions refute it. If the duration is observable, it
must agree too. Report the information used by D, any supplied coordinates
and whether a prediction remains possible before the whole seed is fixed.

1. **Predict an encounter from present circuits.** Withhold the two H
   bits. Add neighboring pairings in order of contact distance and seek
   the smallest set that decides closure below full seed rank. Compare
   separated controls of equal rank. Save two compatible histories with
   different outcomes whenever the proposed description fails.
2. **Explain the three constraints per move.** Derive the rank increment
   for general N and identify its first failure. Test the conjectured
   duration bound ⌊(N−8)/3⌋ only where the interior is unique and the
   same minimal shapes exist. Rank saturation alone cannot prove the
   next step inconsistent. Record the augmented rank and exceptions.
3. **Test what survives a change of pairing.** Cycle the choice of
   contact column. Determine which statements about persistence,
   exclusion and identity can be recovered without naming the original
   column or supplying absolute addresses. Compare these invariants
   with those of the directed three-dot paths.

## Reproducing the molecule results

Run these commands from the repository root. The tests cover the
player, circuit construction, depth views, selected encounters and
the graph distances used in Molecular space.
The remaining commands report the survey and band ranks, fold
statistics and small-molecule continuation results, respectively.
These commands cover the molecule experiments. The walker and
triangle-clock results above are separate from this test suite.

```sh
node --test elixor.test.cjs bonds/deck.test.cjs circuits/circuits.test.cjs circuits/depth/geometry.test.cjs circuits/encounters/encounters.test.cjs circuits/space/space.test.cjs
python3 -B circuits/survey.py
node circuits/folds.cjs
python3 -B circuits/persistence.py
```

## Earlier discoveries

### How the earlier hypotheses led to H0

H01–H13 were competing ideas for how to go from the triangle film
to a new level of structure. H13 led us to look for collective
constraints among the elementary events within triangles. That
experiment, originally H14, became **H0** when we made event circuits
the starting point of the molecule investigation. “Tested” means we
tried the idea. “Proposed” means the specific experiment remains open.
The [queue](#a-reversible-clock-for-triangles) in the first three
entries records the gaps between consecutive ones.

| ID | Idea | Status |
|---|---|---|
| H01 | Track where each part added to the triangle queue is later consumed. | Tested |
| H02 | Start each film row when the queue completes a sweep. | Tested |
| H03 | Nest intervals between returns to the same number of queue parts. | Tested |
| H04 | Connect triangles across occupied sites to identify directional contacts. | Proposed |
| H05 | Follow the successive partners of a growing gap to predict its closure. | Proposed |
| H06 | Compare two histories of triangle closures to find repeating sequences. | Tested |
| H07 | Track every alignment of triangles at power-of-two scales. | Proposed |
| H08 | Follow how a refinement pattern changes as its starting address moves. | Proposed |
| H09 | Use the smaller recurrence inside a disappearing triangle as a clock. | Proposed |
| H10 | Group histories by the future observations they permit. | Proposed |
| H11 | Put a full ring in each film cell by taking the XOR of two ring states. | Tested |
| H12 | Mix readings from successive frames while preserving the complete state. | Tested |
| H13 | Ask which groups of later triangles must change if an earlier one changes. | Tested |

H01–H03 retained familiar triangle behavior. H06 and H11 changed
which objects looked adjacent but left the choice of clock open.
H13 showed how a constraint can persist collectively after every
individual trace disappears.

The experiments used different definitions of a path. Their clocks
and winding numbers cannot be transferred to molecules without proof.

### A reversible clock for triangles

In a nonzero history every zero belongs to exactly one maximal empty
triangle. A triangle of side h has a base of h consecutive zeros ending at
b and ones at b−h, b+1 and b+N. Its row k above the base has h−k zeros
ending at b−kN. Count by the completion corner b, continuing through film
seams.

Take a window S[t] through S[t+N−1] with both ends one. Queue
the distances between successive ones. These positive parts sum to
N−1. A unit represents adjacent ones and must be kept. Every nonzero
orbit has such a window. Otherwise the two XOR inputs never coincide
at one and summing over a period would give twice as many ones as
there are.

    [p, q, rest] → [rest, p+1, 1 repeated q−1 times]

The next p+q writes are p zeros followed by q ones. The intervening
candidate window at shift p ends in zero, so the first return is at
t+p+q. The second gap closes a triangle of side h = q−1 at corner
t+p+q−1. Side zero emits nothing. The singleton [N−1] emits side N−1
after 2N−1 writes and becomes all units.

To invert, strip r trailing units and the preceding nonunit c, then
prepend c−1,r+1. All units invert to the singleton.

**Why this matters for H0.** The queue generates every closure and
its duration using only its own state. The earlier survey matched
29,489,194 positive triangles across 4,096 frames at 249. Over any
complete nonzero period, the multiset of positive sides alone gives
the duration in bit updates, Σ h(h+5)/2. Each queue step changes the
part count by h−1, including steps with h = 0. Over a period the
changes sum to zero, so there are Σ h steps. Each accounts for two ones and
each triangle for h(h+1)/2 zeros.

H01–H03 and H06 tested alternative clocks and repetitions. At equal
population, while emissions agree, slot differences evolve as

    [d, 0, rest] → [rest, d, 0 repeated h times].

A hidden difference must survive until it reaches the second position
and breaks the agreement. If every initial lineage has been replaced,
equal emissions imply equal starting queues. At bits 60,518 and 60,581
two 103-part queues differed only at slots 70 and 96. They agreed
for 389 events before emitting sides 7 and 11. The apparent period
of 13 then broke.

### The smaller universe inside a disappearing triangle

At 249 let Y[t] = S[t+63744]. Then

    S[t] = Y[t] + Y[t−7] + Y[t−8].

An empty triangle (b,h) constrains a region of side h+8 ending at b+63744.
Call its first eight base bits the *texture code*. They determine the
entire crop by z[j] = z[j−7] + z[j−8], the reversed size-eight rule. Row k
above the base starts at z[8k]. The recurrence needs those eight initial
values. Other constraints on the history may restrict them. For N =
2^m−e+1 with 2 ≤ e < N, the analogous displacement is N·2^m and the lags
are e−1 and e.

**Composition.** At any power-of-two stride d, repeated squaring
of the update over binary coefficients gives

    S[t] = S[t−d] + S[t−Nd].

Translate two empty parent triangles by d and Nd bits respectively. Every
bit in their overlap is zero. In each of the three directions the minimum
distance to an edge occurs exactly twice among the two inputs and the
output. Unequal distances give the minimum in the third region. Tied
occupied borders cancel, extending the third region. With no ties the
overlap is maximal. Aligned texture words combine by XOR. For example,
using (column, row) coordinates at 249 and d = 131072, frame 653 at
(191,208), side 31, and frame 129 at (50,134), side 56, give frame 655 at
(40,232), side 26. The aligned words 00110011 and 00110000 predict code
00000011 and all 595 pixels of the enlarged crop.

### Collective recovery of a triangle (H13)

The side-49 triangle ending at bit 3,984,697 has rank 52 from its 49 base
zeros and three bounding ones. In frame 65 a side-57 triangle retains all
52. In frame 66 none of 6,452 individual triangles shares even one
independent constraint with the original. Yet the 185 triangles touching
zeros in the aligned side-65 crop have rank 79 and recover all 52. Greedy
deletion found ten disjoint sufficient groups of sizes 8, 8, 8, 9, 11, 13,
13, 15, 16 and 17. Changing the source must change at least one record per
group, hence at least ten later records. Disjoint groups may still share
information. Shifting the crop 65 columns either way or 65 rows either way
gave zero shared constraints. This was the reason to look beyond pairwise
dependence.

The mechanism generalizes. Each unit face inside the enlarged crop
contains a zero whose maximal triangle fixes the whole face. For B
the backward bit shift, V = B^249 and C = B^248, the recovery filter
has three forms.

    P = 1+B^7+B^8 = 1+V+…+V^8 = B^8(1+C+C^8)

Apply P^k along the respective edges after k enlargements. Each form
preserves constant ones, so every enlarged edge must contain a zero
to recover the old zero edge. Its triangle fixes a neighboring exterior
bit. XOR propagates that reading along the exterior line, recovering
even the three borders that certify maximality.

### Circuits that persist across changes of scale

For a power of two d let F(t,d) be the XOR face at t, t−d, t−Nd. The three
faces F(t,d), F(t−d,d), F(t−Nd,d) refine F(t,2d). Set a,m,b to the bits at
t,t−d,t−2d. Joining occupied ports inside each finer face turns the blank
coarse state with (a,m,b) = 010 into a closed loop. Further refinements
replace each segment by a path with the same ends. For a birth at coarse
stride D = 2d = 2^k < N the final perimeter ranges between 2D−1 and 3^k,
both attainable. We measure perimeter at unit stride.

Mark the triple when all three finer faces are active. Its mark is q = m +
ab. At d ≥ 2 it equals the XOR of its three child marks. The child triples
are (a,u,m), (m,v,b), (a+m,u+v,m+b) for five successive quarter-stride
bits a,u,m,v,b. Among 256 Boolean functions tested on all 32 words only q,
its complement and the constants obey this parity. A marked parent
therefore has at least one marked descendant at every depth.

The complete stream of marks indexed by t at d = 1 determines the history
except when N ≡ 2 mod 3, the same obstruction as the H0 interior. A
difference between two histories with equal marks cannot contain 010 or
0011 (the latter gives 010 by adjacent XOR). Periodicity then excludes 00
for a nonzero difference, and 111 would give 00. Only repeating 011 up to
phase survives. All three phases give constant q = 1. This argument
requires the complete indexed stream.

The same exceptional sizes occur for a linear reading. Each pair of the
four faces shares one bit address. Treat the six addresses as the edges of
a tetrahedron, with one triangle per face. Occupied edges form one of
eight patterns — the empty set, four possible stars (three edges meeting
at a vertex) or three possible four-edge loops. The star indicator a+m+b
itself obeys 1L. At unit stride its only possible nonzero kernel words are
again the phases of 011.

### Changing which observations form a state

Write U_i for the ring i sweeps after an anchor. H11 compared all
62,001 full-ring differences U_i + U_j with 0 ≤ i < 249 ≤ j < 498
at the origin of the all-ones orbit. We found 480 pairs of equal
differences. All follow from

    U_i + U_(i+1) = U_(i+248) + U_(i+257).

Their equality persists under every common shift. H12 used the related
identity U_i = U_(i+248) + … + U_(i+256). Used alone it admits seven
spurious bits per column, an arbitrary even-parity eight-periodic word.

Read a column from either of two successive frames at each row, keeping
rows 0 and 242–248 in the later frame. The 249 readings determine the
seed exactly when each run of earlier choices has length 0 or 1 mod 9.
Eliminating unchanged readings leaves blocks with ones from one below
the diagonal to seven above. Their determinants repeat 110000000.
Under one-row switches preserving full rank, Σ floor(run length / 9)
classifies connected components. Changing the boundary convention can
change this invariant.

A separate motion test extended a nine-row run at one end and then
removed the opposite endpoint. Require the chosen endpoint to be the only one
whose reading agrees between frames. We advanced one bit between decisions.
The maximum straight runs at 249 were 80 moves toward increasing rows
and five toward decreasing rows. Reversing the clock gave four and six.
The 80-move case has rank 246. Its numerical agreement with the H0
duration bound has no established explanation.

### Threads, winding and intrinsic geometry

Before H0 we traced the parity g·f, where f is the ring state and g a
binary mask of the same length. Each bit update is a gate. At a gate (a,b)
→ (a,a+b), evolve the mask by (p,q) → (p+q,q). Mark a wire when both data
and mask are one. Of the four marks ap, bq, a(p+q), (a+b)q, either none or
two are present. Joining each pair traces a thread. Let R shift the ring
window forward one bit. A fixed linear map from data to its own evolving
mask would intertwine R and its inverse transpose. The space of such maps
has dimension two if N ≡ 2 mod 3, zero otherwise, by the gcd of their
characteristic polynomials.

**Winding.** The following windings belong to a torus, distinct from the
cylinder used in H0. Close the joint orbit after P sweeps. Short and long
edges advance (gate, site) by (1,1) and (N−1,−1). Count backward
traversals negatively. Divide total advances by NP and N respectively.
Disjoint noncontractible threads on this torus have parallel windings.

Let B = R^−1. The sums of the windings over all threads obey these
parity laws.

| Winding mod 2 | Even N | Odd N |
| --- | --- | --- |
| Time | g·f | g·f |
| Space | g·f | g·Bf |

**Time.** Count marks crossing a cut between gates. For the all-ones data
seed the cut one sweep earlier has only one active data bit. Thus any
odd-weight mask gives exactly one loop winding once through time. An
even-weight mask gives none. Other seeds need not have this bottleneck.

**Space.** Set A = R^N. Across site zero the wires just before and after the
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

For all-ones data at 249 the stream period is
M = lcm(2^81−1, 2^159−1). Check X^M = 1 modulo X^249 + X + 1 and
X^(M/r) ≠ 1 for each prime divisor r. Since gcd(M,249) = 1, all-ones
data and mask give P = M sweeps. Translation by M gates with matching
site shift preserves the unique time-winding thread. Its signed long
edge count L is divisible by N because edges occur in packets of N.
Subtract site from gate displacement to get NP − NW = NL. Thus the
spatial winding W ≡ P ≡ 94 mod 249. The parity law gives even W, hence
**W ≡ 94 mod 498**. The exact integer remains open.

**Observer dependence.** At 249 start at bit 8726 of the all-ones orbit.
Toggle sites 248 and 200 by bits α and β. Use masks {0,1,2,246} and
{4,5,6}, launching on the initial target wires at sites 0 and 4. Count the
first visited gate as step zero on this thread. The second thread's
incoming control at step eight is α(1+β). Reading the same gate 1247 in
every history instead gives 1+β. For (α,β) = (1,0), flipping the control
immediately before gate 252 sends the second path back in gate time at
501. No value at forward step eight exists under that protocol. Path
selection accounts for the nonlinearity.

### Recovering the circumference

Take the union over **all** masks for one nonzero seed. It consists of
exactly the wires carrying 1, since mask evolution is invertible and any
one wire can be selected at its time. Keep gate occurrences and directed
connections, erase mask identities, coordinates and edge types, and leave
time unrolled. The input pairs 00, 01, 10 and 11 give respectively an
invisible gate, a continuation, a split and a merge.

Here circumference means the number of sites in the original ring.

**Circumference theorem for 1L, N ≥ 3.** For a finite closed walk C in
this graph count +1 along each arrow and −1 against it. Call the sum D(C).
Then

    N = 2 + gcd over C of |D(C)|.

The zero seed gives an empty graph. A record of which threads meet without
the directed connections is a different reconstruction problem.

**Divisibility.** For signed short and long counts s and l, closure
in gate time gives s+(N−1)l = 0. Thus D = s+l is divisible by N−2.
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

The boundary construction was checked on all 788 moving-register
orbits for N = 3 through 18. A walk in the union need not be
realizable by a single mask. Recovery without arrows remains open.
