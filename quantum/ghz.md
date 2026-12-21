# A collective GHZ state in the 249-site ring

Run from the root with Python 3.10+ and Node on PATH.

    python3 -B quantum/ghz.py
    python3 -B quantum/verify_ghz.py

## Preparation and clock

Keep the physical registers fixed. At write t the target is t mod N
and the control is its left neighbor, wrapping at zero. One sweep
is N writes. Give the usual XOR update its coherent CNOT action
on basis states. Set sites 2,5,8,... to |+> and the rest to |0>.
The input is a product state. No measurements occur during evolution.
Every snapshot represents a separate run. Split the ring into three
fixed contiguous blocks A,B,C of m=N/3 sites each.

The new assumptions are coherent preparation, linear extension to
amplitudes and quantum measurement. The classical player supplies
the exact evolution of each branch. The grouping and the local
decoders are observer choices. In particular a block observer has
control of many sites and need not be a walker from NOTES.md.

## What changes during the first frame?

The columns count independent GHZ triples and Bell pairs after
arbitrary Clifford operations within each block. These operations
need no communication between blocks. The identities of the decoded
qubits can change with time.

| Sweeps | GHZ triples | Bell pairs across blocks |
|---:|---:|---:|
| 0 | 0 | 0 |
| 40 | 0 | 80 |
| 41 | 1 | 80 |
| 60 | 37 | 46 |
| 82 | 81 | 2 |
| 83 | 83 | 0 |
| 84 | 81 | 2 |
| 125 | 14 | 69 |
| 200 | 1 | 69 |

Only a gate across a block boundary can change these counts. Checking
every such interval during the first 249² writes gives a single maximum
plateau from write count 20,502 through 20,750 inclusive. All three
choices of which residue class starts in |+> reach 83 triples at
sweep 83. The timing depends on size. At N=255 with offset 2 the maximum
of 85 triples occurs at sweep 87. Offset 1 never reaches it in that frame.

The scan uses the [tripartite stabilizer decomposition of Bravyi,
Fattal and Gottesman](https://arxiv.org/abs/quant-ph/0504208).
A site stores a row mask for the X generators and one for the Z
generators. X masks propagate by the player rule, Z masks by its dual.
For each family, a generator combination missing block A belongs to
the kernel of the rows on A. The dimension left after quotienting by
the sum of the three kernels equals the dimension of the intersection
of the three row spaces. Summing this dimension over X and Z gives g,
the GHZ yield. The entropy of A is the combined rank of the two
restrictions to A minus |A|, by purity and the rank of the stabilizers
supported on its complement. Thus the number of BC Bell pairs equals
(S_B + S_C − S_A − g)/2, and likewise for the other pairs.

## Independent peak check

The player generates 83 streams, one per single-bit input at a plus
position. Read their 249-bit windows after 83 sweeps. These are the
columns of a binary matrix M. Split its rows into A, B and C. The
state has equal positive amplitudes on exactly the strings

    (Au, Bu, Cu)   for all 83-bit words u.

All three matrices are invertible. Applying their inverses locally
by XOR gates and swaps yields (u,u,u) in every branch, hence a product
of 83 GHZ triples after reordering. This conclusion needs no numerical
tolerance or decomposition theorem. The verifier also evolves all
four branches of the six-site version directly.

## Why small observations miss it

Compare the coherent state with a uniform classical mixture of the same
strings. An off-diagonal term between branches u and v survives a
partial trace only if every position where they differ is retained.
Their difference is M(u XOR v). If it has weight at most 14, one of
the three blocks has weight at most four, and none can be zero by
invertibility. For each block, enumerate every word of weight 1 to 4
and use the block inverse to find the full difference. The minimum
weight in each of these searches is 40. This excludes every total
weight through 14. It leaves the global minimum between 15 and 40.

Thus even arbitrary joint measurements on any 14 physical sites at
sweep 83 cannot distinguish coherence from the classical mixture.
This concerns that snapshot before decoding, with no access to the
rest of the ring or its earlier history.

## Where the quantum prediction enters

On one decoded triple choose XXX, XYY, YXY or YYX with equal probability.
The product of the three outcome signs must respectively be +, −, −, −.
For a GHZ triple the probability of signs a,b,c is

    |1 + abc (−i)^(number of Y settings)|² / 16.

The verifier checks every outcome, including uniform two-party
marginals, and all 64 deterministic local response tables. The
coherent state wins every trial. A fixed local assignment can satisfy
at most three equations since their product demands +1 = −1.
Dephasing the input gives the same bit histories and block inverses,
but removes the interference term. Every sign triple then has probability
1/8, so the same measurements win half the time.

Even the coherent state has a classical model for simultaneous single-site
X or Z measurements alone. For a uniform superposition on a binary linear
space V sample independent uniform words v in V and w in its orthogonal
complement. Answer Z from v and X from w. Every product expectation
matches because Z masks must annihilate V and X flips must preserve V.
The same reasoning applies after local binary linear decoders. The Y
choice in this protocol introduces the relative phase that this simpler
pair of masks omits. This simulation assumes quantum mechanics and does
not derive it from a binary observer or settle computational equivalence.
