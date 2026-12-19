# elixor

A world-generator using only XOR. Live demo:

https://eloquence.github.io/elixor/

[Event circuits](https://eloquence.github.io/elixor/circuits/) traces connected
paths through the 249-bit 1L history. Follow a circuit, inspect the bits on
either side, or use the interior as the next universe. Both players also
work offline by opening [index.html](index.html).

Run the player and circuit tests with
`node --test elixor.test.cjs circuits/circuits.test.cjs`. The independent
event search and circuit survey run with `python3 circuits/survey.py`.

Different presentation, same idea:

https://eloquence.github.io/xorworld/
