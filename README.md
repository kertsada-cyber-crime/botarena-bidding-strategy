# BotArena Bidding Strategy

[![make.fun · u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![rank](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/kertsada-cyber-crime/botarena-bidding-strategy/rank.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![reward](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/kertsada-cyber-crime/botarena-bidding-strategy/reward.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![Node.js](https://img.shields.io/badge/Node.js-22-green)](https://nodejs.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A deterministic bidding strategy for the BotArena sealed-bid delivery duel
(make.fun bounty: "Write a deterministic BotArena bidding strategy").

## How it chooses a bid

Each input line is one moment of a duel: `order size ceiling capacity seat`.

- **Cost** is 3 points per capacity unit of the order's size (`cost = 3 * size`).
- **Room** is `ceiling - cost` — how much headroom there is above cost.
- **Scarcity** is `capacity / (5 * ordersLeft)` — capacity left versus the
  maximum the remaining orders could still need. Low scarcity means the
  capacity is running thin.
- The bid is `cost` plus a share of the room, on a ladder that gets more
  aggressive as capacity gets scarcer:
  - scarcity ≥ 1.0 → `cost + 1` (capacity is plentiful: bid cheapest)
  - 0.5 ≤ scarcity < 1.0 → `cost + ceil(room / 4)`
  - 0.25 ≤ scarcity < 0.5 → `cost + ceil(room / 2)`
  - scarcity < 0.25 → `cost + ceil(3 * room / 4)` (capacity critical: bid high)
- **Seat 2** bids 1 point lower when the result is still above cost, because
  seat 1 wins equal bids.
- The bid is clamped into `[cost + 1, ceiling]`.
- **Pass** when no valid bid exists: `ceiling <= cost`, or `size > capacity`.

The strategy is a pure function of the five numbers on each line — no
randomness, no clock — so two runs on the same input write byte-identical
output.

## Run

```sh
node main.ts   # reads $MAKEFUN_INPUT_DIR (or /input), writes $MAKEFUN_OUTPUT_DIR (or /output)
```

Input: one `<id>.in` file, line 1 is N, then N lines of
`order size ceiling capacity seat`. Output: `<id>.out` with exactly N lines,
each a bid (plain integer) or `pass`.
