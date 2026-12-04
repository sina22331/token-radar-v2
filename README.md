# token-radar-v2

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/sina22331/token-radar-v2/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/sina22331/token-radar-v2/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

Token Radar v2 (radar-4) reads a sealed DefiLlama snapshot (758 protocols, 40 on the watchlist), ranks 250 protocols that record no token by expected implied value — the whole watchlist plus every pre-token protocol below the $50M floor, with 92 above-floor wrapped / staked / bridged products accounted for but not ranked as launches — and gives every one a farm plan costed by capital tier ($100 / $1,000 / $10,000, net $/hour and a per-tier verdict). The value curve is a hierarchical log-space blend of each category's priced peers, its family's anchor and the global median, tilted by a fitted size slope; launch odds come from the category's own token-record rate, shrunk to global. Both the value curve and the odds are checked on two held-out sets (hash-fold and walk-forward), with a 200-resample bootstrap P10–P90 range and a placebo run — so the board shows its error bars, not just its ranks.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input snapshot.json
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>
