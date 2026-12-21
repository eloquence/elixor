# Which way does time run on a molecule?

Run `node quantum/time.cjs`. This uses the player's circuit model and the
[forward walk](paths.md#the-full-ring-can-be-read-from-a-single-forward-walk).
A site (t,k) is one of three copies of an occupied bit, with port k=0,1,2.
Use the pairings in NOTES.md numbered face 0, check 1, contact 2.

## A clock that can leave its molecule

At port k follow pairing 2−k. This is the unique owner at t+N.
The next site is either (t+N,k+1) or (t+N−1,k−1), ports modulo three.
The bit at t+N selects the long step if one. Count either as one tick.
This is a fixed local rule given the port labels and a choice of forward
time. It uses no event counter to choose its next step. It inherits the
direction of the stream and privileges one of the three owners.
The rule traces a path in a history. No extra moving object or memory
has been implemented in the XOR dynamics.

At an occupied t the potential predecessors are

    (t−N,k−1)     present iff S[t−1]=0
    (t−N+1,k+1)   present iff S[t+1]=0.

These follow by applying XOR at t and t+1. A merger occurs exactly at
010. The other two bonds at the site can be inspected to see this
immediately, if that access is allowed.

**Every merger lies within one molecule.** The incoming bonds have
colors −k and 1−k. The two predecessors themselves are paired by
color 2−k at owner t−N+1, since both bits are occupied. The three
sites therefore form a triangle with one bond of each color. Removing
the contact leaves a connected path along the original circuit.
An arrival from a distinct molecule must be the sole forward arrival.
Even at a merger the forward exit is unique. Nothing in that exit
distinguishes which incoming bond a walker used.

## What if only the forward turns can be read?

Given one incoming step, the other arrival is undecidable from the
next N−3 turns alone and determined by N−2. This holds for every
realizable prefix, varying over all histories with the specified arrival.
There is no assumption that the receiver's full circuit is given.

Let L be the prefix length and a_i count short steps through tick i.
The visited addresses t_i=t+iN−a_i must all be occupied. This also
suffices to enforce the turns, by XOR. Relative to t_L+a_L+1, their
backward shift masks, using B^N=1+B, are

    B^(1+a_i) (1+B)^(L−i)     for i=0,...,L.

The two neighbors of t have masks (1+B)^L and B²(1+B)^L.
For L=N−3 all these polynomials have degree below N. They are
independent. In a vanishing sum, increasing orders of vanishing
at B=1 eliminate i=L down through 1. The three remaining polynomials
are a common factor times 1,B,B². Hence all four neighbor pairs
occur once for each prefix.

For L=N−2 retain only the right neighbor. The same proof applies.
To retain only the left neighbor instead, divide all remaining masks
by B so the degrees again stay below N. Thus each neighbor separately
takes both values among the two possible histories. Knowing one
fixes the other. The script exhausts N=3 through 16. With no incoming
step known, N−1 turns recover the whole ring as before.

## Holding an entire receiver fixed

In the opening 16N² crop at N=249 there are 16,439 complete circuits.
Count arrivals at sites on those circuits. Of 212,671 mergers with
one incoming contact, all were internal. There were 64,212 forward
contacts arriving from a distinct identified circuit. Another 4,836
had unresolved sources and are excluded from that count.

Fix every occupied site of the receiver. This fixes the entire ordered
backbone by the two-port rule. A candidate source bit is forced iff
its linear mask belongs to the span of those occupied bits. Of the
64,212 external arrivals, 15,763 could be removed while preserving
the receiver. This permits other parts of the history to change.

For example, circuit 7,442 supplies (17233,0) to (17481,2) on the
12-site circuit 13,139. IDs are one-based in the player's sorted
survey and addresses include the preceding 249 bits. The receiver
fixes eight independent bits. Adding the first 244 forward turns
from the receiving site raises the rank to 248 and leaves the arrival
free. The next turn fixes it. The script constructs the alternative
seed by XOR with 0x281818181818181830000000000000 (bit zero first)
and checks both streams directly. In the alternative the site has
no forward predecessor. Its contact now runs sideways.

This is a difference between two complete preparations. It gives no
evidence that a molecule wrote a memory into another, or that a
physical observer must be limited to forward turns. A direct contact
inspection distinguishes these histories at once. The result limits
this specific proposal for interaction and leaves other clocks open.
