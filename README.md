# elixor

A world-generator using only XOR. Live demo:

https://eloquence.github.io/elixor/

**Calculate period** finds the shortest repeating movie loop in frames
for all the Elixor rings currently on screen, including randomized rings.
The first guaranteed repeat may be a multiple of the true period.
Some sizes take impractically long to finish. Cancel at any time.
Each run uses a fresh local worker and stores no results. The ECA comparison
and interior playback are outside this calculation.

[Bonds](bonds/index.html) is a standalone rotating slideshow for the
1L universe. Set the ring size and seconds per slide. **Interiors**
follows the largest complete circuit in each successive interior.
**By length** works even when the ring has no unique interior and
walks through one window's circuits from longest to shortest.
The player reads every bit of 16 frames up to size 512. Larger rings
use a shorter window of complete rows, shown below the player.

[Event circuits](https://eloquence.github.io/elixor/circuits/) traces connected
paths through the 249-bit 1L history. Follow a circuit, inspect the bits on
either side, or use the interior as the next universe. Both players also
work offline by opening [index.html](index.html).

Choose **Play interiors with molecules** to watch two views of the
same sequence of 249-bit states. Each tick shows the opening 1L frame
and the largest complete circuit in the 16 frames starting at that bit.
The circuit is selected anew by length each time. Pause to inspect it
or step through the sequence in either direction. **Play interiors in
1L** shows just the opening frames in the original player.

Run the player and circuit tests with
`node --test elixor.test.cjs period.test.cjs bonds/deck.test.cjs circuits/circuits.test.cjs circuits/space/space.test.cjs`. The independent
event search and circuit survey run with `python3 circuits/survey.py`.

Different presentation, same idea:

https://eloquence.github.io/xorworld/
