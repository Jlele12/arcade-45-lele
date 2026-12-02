# Ion Tide

A one-screen 2D canvas arcade game: catch **sparks**, carry them to the **beacon** to bank
their value, and dodge the **shards** the tide throws at you. The more sparks you carry, the
brighter you shine — and the harder the shards home in. Bank while a shard is close and the
whole payout pays **DARE ×3**.

- Score top-left · wave top-centre · lives top-right
- Arrows / WASD to move · ENTER to start · R to restart instantly · P to pause
- Waves escalate: spears → ring bursts (orbiters) → homing hunters → crossfire

Static files only: serve `game/` with any static server (or `node serve.ts`) and open
`game/index.html` — no build step, no network requests.

## Entry for make.fun's bounty

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Jlele12/arcade-45-lele/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Jlele12/arcade-45-lele/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

## Layout

- `main.ts` — the entry program: copies `game/` and `screenshots/` and writes `dossier.json` with `buildDossier`
- `game/` — the game itself, plain static files (index.html + ES modules, one job per file)
- `screenshots/` — real browser renders of the game
- `vendor/makefun-game.ts` — the make.fun dossier library, unchanged

Run it locally:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
