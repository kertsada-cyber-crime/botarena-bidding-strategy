// Deterministic BotArena bidding strategy (make.fun).
//
// How it chooses a bid:
//   Bid = cost + a share of the room (ceiling - cost); the share rises from
//   one quarter to three quarters as capacity gets scarcer against the
//   orders still to come; seat 2 bids 1 point lower; pass when no valid bid
//   exists (ceiling <= cost, or size > capacity left).
//
// Pure function of the five numbers on each input line (order, size,
// ceiling, capacity, seat). No randomness, no clock, no I/O beyond reading
// the one input file and writing the one output file. Two runs on the same
// input write byte-identical output.
//
// Rules: cost = 3 points per capacity unit of the order's size. A bid is
// valid when it is above the cost, not above the ceiling, and the size fits
// in the capacity left. Otherwise the only right move is "pass".

import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const files = readdirSync(inputDir).filter((f) => f.endsWith(".in"));
if (files.length !== 1) {
  throw new Error(`expected exactly one .in file in ${inputDir}, found ${files.length}`);
}
const inFile = files[0];
const id = inFile.slice(0, -3);

const raw = readFileSync(join(inputDir, inFile), "utf8");
const lines = raw.trimEnd().split("\n");
const n = parseInt(lines[0].trim(), 10);

const out: string[] = [];

for (let i = 1; i <= n; i++) {
  const parts = lines[i].trim().split(/\s+/).map(Number);
  const order = parts[0];
  const size = parts[1];
  const ceiling = parts[2];
  const capacity = parts[3];
  const seat = parts[4];

  const cost = 3 * size;
  const room = ceiling - cost;

  if (ceiling <= cost || size > capacity) {
    out.push("pass");
    continue;
  }

  // Scarcity: capacity left vs the maximum the remaining orders could need.
  const ordersLeft = 31 - order;
  const scarcity = capacity / (5 * ordersLeft);

  let bid: number;
  if (scarcity >= 1.0) {
    bid = cost + 1;
  } else if (scarcity >= 0.5) {
    bid = cost + Math.ceil(room / 4);
  } else if (scarcity >= 0.25) {
    bid = cost + Math.ceil(room / 2);
  } else {
    bid = cost + Math.ceil((3 * room) / 4);
  }

  // Seat 2 loses equal bids to seat 1, so shade one point lower when it
  // still leaves a bid above cost.
  if (seat === 2 && bid - 1 > cost) {
    bid -= 1;
  }

  // Clamp into [cost + 1, ceiling].
  if (bid < cost + 1) bid = cost + 1;
  if (bid > ceiling) bid = ceiling;

  out.push(String(bid));
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, `${id}.out`), out.join("\n") + "\n", "utf8");
