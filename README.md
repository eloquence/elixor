# elixor

A world-generator using only XOR. Live demo:

https://eloquence.github.io/elixor/

[Further mathematical analysis (AI-driven)](https://eloquence.github.io/elixor/analysis.html) is an illustrated guide to the main findings.
The [supplements](supplements/README.md) collect its proofs, tables and the scripts that check them.

**Calculate period** finds the shortest repeating movie loop in frames
for all the Elixor rings currently on screen, including randomized rings.
The first guaranteed repeat may be a multiple of the true period.
Some sizes take impractically long to finish. Cancel at any time.
Each run uses a fresh local worker and stores no results. The ECA comparison
and interior playback are outside this calculation.

[Depth](https://eloquence.github.io/elixor/?view=depth) compares the longest
closed paths (molecules) in successive interiors of 1L rings. Try entering
63, 255, 1023 and choosing the Bonds fold. Click a molecule to view it
up close and use the arrow keys to browse.

[Travel](https://eloquence.github.io/elixor/?view=travel) follows a single
thread through a stretch of the 1L movie. It visits molecules and the
corridors made by joining loose ends. Press I for immersive mode.

Open [index.html](index.html) locally to use all three views offline.
The entry point is `app.js`. Depth and Travel share the tracing and layout
code in `molecules/` and run the larger folds in local workers.

Run the JavaScript tests, including the analysis examples, with
`node --test $(find . -name '*.test.cjs')`. The exact calculations for
the two smallest molecules run with `python3 -B supplements/persistence.py`.

Different presentation, same idea:

https://eloquence.github.io/xorworld/
