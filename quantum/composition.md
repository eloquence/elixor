# What can feed a second operation?

Run from the repository root with Node and Python 3.

    node quantum/search.cjs
    node quantum/clock.cjs
    python3 quantum/robustness.py

## Two clocks, two answers

A raw step takes a window of N consecutive bits, shifts left by one
and appends the XOR of its endpoints. At any predetermined number of
steps the output window is linear in the input. The triangle clock
from [the research notes](../NOTES.md#a-reversible-clock-for-triangles)
counts each subsequent window whose two endpoints are one. This includes
unit gaps. A return map uses only the original stream, but the number of
raw writes to reach a given return can depend on the input.

### Fixed raw times

Suppose each logical bit has disjoint sets of valid 0 and 1 codewords
of k physical bits. Assume an operation accepts every independently
chosen pair of valid representatives, with fixed fresh workspace, and
returns a valid representative in the same code at a fixed raw time.
No constraints are imposed on garbage. Wires may copy, permute and
combine bits by fixed affine maps.

Such a gate cannot implement AND. Otherwise compose copies into a
binary tree with m > k leaves. Fix one representative per logical
value at each leaf. Each physical coordinate is then affine in that
leaf bit, regardless of how the code was defined. Every output bit
of the composed tree is affine in the m inputs. Its k output bits
therefore have a nontrivial kernel as a function of the input
differences. Starting from all ones, flip the nonempty set indicated
by a kernel vector. The physical result is unchanged but the required
AND changes. Contradiction.

This rules out even a single gate meeting the interface assumptions.
The tree is a mathematical composition of its promised maps, so it
need not fit on the original ring. For any nonlinear two-input Boolean
gate, its polynomial over GF(2) contains the product of its inputs.
In a tree with distinct leaves this gives the product of all m leaves
by induction. Yet any decoder on k bits (extended arbitrarily on
invalid codes) has degree at most k, and substituting affine functions
cannot increase that degree. A code requiring correlations between
registers or a readout with growing support falls outside this result.

### Event time

Start the 12-bit ring at

    1 0 C A 1 1 1 0 0 0 B 1

Use the zero-based register p=3. After 17 returns it contains AB. After
34 it contains ABC. The ordinary run has no intermediate intervention.
In all eight trials, replacing just slot 3 after 17 returns by either
z=0 or z=1 yields zC after another 17. Even the second operand can be
read with one fixed parity, slots 0,1,5,10, which gives B initially and
C after 17 returns. This parity was found after the search. It is an
observation, with no independent write interface guaranteed.

The search tests three distinct interior slots, the first serving as
both the A input and accumulator, a fixed background, and identical
delays of 1 through 32 returns. It exhausts sizes 5 through 11 before
finding a witness at 12. The verification uses the player's stream
directly, independently of the integer-window search. First stage
duration ranges from 60 to 77 writes. The register is relative to the
current window. The usual XOR evolution remains linear at fixed time.

This is conditional composition on the eight preparations and their
interventions. It does not show indefinite reuse, arbitrary inputs at
the second port, or a mechanism inside the ring counting 17 returns.

### Arbitrarily high degree in one event-clock readout

For odd k, use an N-bit window with N at least 3k+3, beginning with
one, k independent bits, one, k copies of 10, and fill the rest with
ones. On the triangle clock the next return starts at the second
subsequent one when two remain in the original window. Indeed at shift
j the new last bit equals the initial last bit XOR the first j old
bits, so both endpoints are one precisely at every second subsequent
one. After (k+1)/2 returns we start on the (k+1)th subsequent one.

With no missing inputs this is the one just after the k inputs. The
next bit is one. With z ≥ 1 missing ones, the start moves to the zth
copy of 10, whose next bit is zero. Thus slot 1 reads the AND. The
construction works for 81 inputs at N=249 in 41 returns. The script
exhausts odd k through 13 and checks all 82 weights with cyclically
rotated blocks of zeros at k=81. The argument covers all assignments.
The readout selects an already prepared bit by timing. It does not
write a new Boolean product at a preassigned absolute address.

## Robustness of the Bell examples

For either [the mark](README.md) or [the walker](paths.md), biasing
the hidden bit r to 51% leaves every CHSH win intact. For x=1 the
probability of Alice reporting one changes by two percentage points
as y changes. This permits signalling in the reported statistics.

The script enumerates all 65,536 deterministic joint responses of two
binary outputs to two settings and one hidden bit. At a fair hidden
bit, 1,296 tables have non-signalling marginals and 16 of those win
perfectly. At both 50% and 51%, just 256 survive and none exceeds 75%.

A conditional theorem extends to any finite number of hidden bits.
Keep the settings free and independent of the source. Fix the response
functions, including any autonomous memory, clocks and adaptation.
Assume independent source bits with biases p_i that can each vary
over a nonempty open interval, and require exact no-signalling for
every such preparation. The difference in the probability of one
local output as the remote setting changes is a multilinear polynomial
in the p_i, obtained by averaging the deterministic difference over
all bit strings. If zero on this open box it vanishes identically.
Equivalently, two independent choices per bias in every combination
suffice by interpolation. Evaluating at the zero/one corners isolates
each string. Neither response can then depend on the remote setting
at any string. A local deterministic assignment wins at most three
of four equally likely setting pairs, and averaging preserves this bound.

This general statement uses no special property of Elixor. It cannot
establish which preparations internal observers can realize. Changing
one common bias, checking approximate equality or varying only one bit
at a time while the others stay fair need not suffice. For instance,
the parity of two hidden bits stays fair whenever either bit is fair.
