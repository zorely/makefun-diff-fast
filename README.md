[![make.fun · diff-speed-01-run-20261126](https://make.fun/badge/diff-speed-01-run-20261126.svg)](https://make.fun/bounty/diff-speed-01-run-20261126?utm_source=github&utm_medium=readme&utm_campaign=diff-speed-01-run-20261126)
[![rank](https://make.fun/badge/diff-speed-01-run-20261126/zorely/makefun-diff-fast/rank.svg)](https://make.fun/bounty/diff-speed-01-run-20261126/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=diff-speed-01-run-20261126)
[![reward](https://make.fun/badge/diff-speed-01-run-20261126/zorely/makefun-diff-fast/reward.svg)](https://make.fun/bounty/diff-speed-01-run-20261126?utm_source=github&utm_medium=readme&utm_campaign=diff-speed-01-run-20261126)

# makefun-diff-fast

A faster drop-in for makefun-diff 1.0.0, built for the make.fun [diff-speed-01-run-20261126](https://make.fun/bounty/diff-speed-01-run-20261126) bounty. Byte-identical output, about 3.4× faster than the baseline on pure compute.

`solve.js` is a Myers diff on per-level `Int32Array` traces with an edge-split forward loop; `main.ts` is the house driver (unchanged). Practice set: 4/4 exact match; differential fuzz against the reference: 0 mismatches.
