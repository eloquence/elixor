# Q-Elixor · two roots of CNOT

The original viewer is in Git at `d52e573`. The default seed has one occupied site.
The first target is its right neighbor. One frame contains N sweeps,
each visiting targets 0 through N−1 in order. All quantum readouts
are predictions at that time, with no intermediate collapse.

Let V = ((1+i)I + (1−i)X)/2. Both V and −V square to X. Apply
identity for control zero and either V or −V for control one. These
are two different roots of CNOT. They differ by Z on the control.
The relative sign is invisible in a single basis transition. In a
history with h active controls it multiplies the amplitude by (−1)^h.
Histories reaching the same outcome can interfere differently.

The first sweep has identical occupation probabilities for both
roots and the dephased control. Given a binary input, each target
is written once, so the final bit string uniquely fixes all intermediate
choices. For one initial 1 the probability of occupation at distance
d ahead is 2^(−d) for 1 ≤ d < N when the sweep begins just ahead
of the seed. This already gives a tail across the ring in one sweep.
A strict speed limit in units of sweeps does not follow.

## Single 1

Probability of measuring the full initial string at sweep 64 and
averaged over sweeps 1–64. The mean is over times, without repeated
measurement of a single run.

| N | + at 64 | − at 64 | + mean | − mean |
|---:|---:|---:|---:|---:|
| 8 | .04236 | .74442 | .07357 | .60143 |
| 12 | .06121 | .74957 | .05351 | .60054 |
| 16 | .00249 | .74909 | .04772 | .60063 |
| 18 | .01704 | .74913 | .04699 | .60063 |

At N=16 the dephased control gives .000725 at 64. By 512 sweeps
the two coherent running means are .01136 and .42478. The latter
has declined substantially. Neither a persistent bound state nor
infinite-time localization follows from these finite observations.

**Why placement cannot affect return.** Rotate labels so the pulse is
fixed and the sweep starts at a different gate. All gates before the
first enabled gate form a prefix P that fixes the seed. Write the
whole sweep as RP in operator order. Starting at the enabled gate
gives PR = P(RP)P†. This conjugation preserves the seed return
amplitude at every integer sweep. Occupation at other sites can vary.
The calculation was also checked for every starting site at N=16.

## All ones

For N=16 the + root has return probability .02655 at sweep seven.
For N=249 this is about 1.917 × 10^−20 against 1.105 × 10^−75
with dephasing. The relative enhancement is large while the absolute
return remains extremely rare. At sweep five the − root gives
1.502 × 10^−13 against 6.760 × 10^−62 for the + root.

## Reproduction

Run from the repository root with Node.

    node quantum/root/test.cjs
    node quantum/root/pulse.cjs
    node quantum/root/position.cjs
    node quantum/root/return.cjs

The viewer propagates all complex amplitudes and a separate dephased
probability vector in double precision. The last script instead sums
histories by site. For t sweeps there are 2^(t−1) trajectories per
site with endpoints fixed to 1. Each transfer entry multiplies gate
amplitudes given the neighbor trajectory. Across the sweep seam the
control uses the previous row. Tracing the cyclic product gives the
return amplitude. The columns are sweep, + at 16, + at 249, dephased
at 249 and − at 249. This method only handles short times here.

The conditional rotation has a precedent in the
[Floquet quantum East model](https://arxiv.org/abs/2306.12467).
The present observations concern our particular ring, schedule,
control phases and initial states.

## Local exchange

The comparison viewer is also in `d52e573`. The last site starts at 1. Set
the first target (site 0) to 0 or 1, all remaining sites to zero.
Use the negative root. No site is pinned during evolution.

* Binary test. Evolve the two product seeds separately. At each site
  take half the trace norm of the difference of its two reduced states.
  For equally likely inputs a local observer can guess the seed bit
  with probability (1 + distance)/2. Removing coherence after each
  gate makes the inputs identical after the very first enabled gate.
* Reference test. Start site 0 in a Bell pair with a spectator qubit.
  Evolve only the ring. At each output site take twice the negativity
  of the reference and site. This is twice the magnitude of the negative
  eigenvalue of their partially transposed density matrix, or zero when
  there is none (numerical cutoff 1e−10). A Bell pair scores one. This
  diagnostic adds a preparation absent from the binary test. Both tests
  can use the same two state vectors, retaining cross terms for the latter.

Subtract site 1's score from site 0's, center the first 128 sweeps,
and find the largest Fourier amplitude on frequencies k/4096 cycles
per sweep for k=64 through 2048. Both tests peak at about 10.8 sweeps
per cycle for N=8,12,16,18. The fine grid interpolates a short record.
This is a descriptive rhythm, not an exact period. At 12 sites the
reference test peaks at site 1 on sweep 5 (0.514). The positive root
reaches at most 0.011 there over 128 sweeps. Adding a 1 at site 3
reduces the negative root's strongest Fourier amplitude from 0.429
to 0.044. Individual pulses can still occur.

The eight-site scan varies all seven background bits with input fixed
at site 0 and checks every output after each of 64 sweeps. For the
negative root the largest off-input reference signal is 0.511 at
site 1, sweep 5, with only the last site initially occupied among
the background sites. Across the ring at site 4 the maximum is
0.00401. Weak pair entanglement leaves open information distributed
over several sites. The scan establishes neither a traveling object
nor a general obstruction to transport.

    node quantum/root/transport.test.cjs
    node quantum/root/scan.cjs
