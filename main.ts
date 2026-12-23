// How this strategy picks a bid (short note):
// Every line is one duel moment: order, size, ceiling, capacity left, seat.
// The floor price is 3 points per capacity unit, so a bid must clear that
// floor and stay under the order's ceiling. How far above the floor we go
// depends on how tight our remaining capacity is against the orders still
// to come: when capacity is plentiful we bid just above the floor, and the
// thinner it gets, the closer to the ceiling we bid, so the scarce units
// are spent only on orders we really want. From seat 2 we shave one point
// off, because seat 1 wins ties. When no bid can be valid — the ceiling
// does not clear the floor, or the order is bigger than the capacity left
// — we pass. The answer is a pure function of the five numbers on the
// line, so the same input always produces the same output.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const PRICE_PER_UNIT = 3;
const ORDERS_PER_DUEL = 30;
const LARGEST_ORDER = 5;

// Cheapest bid that still clears the floor price.
function floorBid(floor: number): number {
  return floor + 1;
}

// Headroom between the floor price and the order's ceiling.
function headroom(ceiling: number, floor: number): number {
  return ceiling - floor;
}

// How many orders, including this one, are still to come.
function ordersStillToCome(orderNo: number): number {
  return ORDERS_PER_DUEL + 1 - orderNo;
}

// Capacity left, as a fraction of the most the remaining orders could use.
// Near or above 1 the capacity is comfortable; near 0 it is nearly gone.
function capacityTightness(capacity: number, ordersLeft: number): number {
  return capacity / (LARGEST_ORDER * ordersLeft);
}

// Share of the headroom to add on top of the floor price, on a ladder
// that grows steeper as capacity gets tighter.
function roomShare(tightness: number, room: number): number {
  if (tightness >= 1) return 1;
  if (tightness >= 0.5) return Math.ceil(room / 4);
  if (tightness >= 0.25) return Math.ceil(room / 2);
  return Math.ceil((3 * room) / 4);
}

// Seat 2 shaves one point off, since seat 1 wins equal bids — but only
// while the result still clears the floor price.
function applySeatDiscount(bid: number, floor: number, seat: number): number {
  if (seat === 2 && bid - 1 > floor) return bid - 1;
  return bid;
}

// Clamp a bid into the valid range: above the floor, at or under the ceiling.
function clampBid(bid: number, floor: number, ceiling: number): number {
  if (bid < floorBid(floor)) return floorBid(floor);
  if (bid > ceiling) return ceiling;
  return bid;
}

// One moment's answer: a bid as a plain number, or "pass".
function decide(orderNo: number, size: number, ceiling: number, capacity: number, seat: number): string {
  const floor = PRICE_PER_UNIT * size;
  if (ceiling <= floor) return "pass";
  if (size > capacity) return "pass";
  const room = headroom(ceiling, floor);
  const tightness = capacityTightness(capacity, ordersStillToCome(orderNo));
  const rawBid = floor + roomShare(tightness, room);
  const bid = clampBid(applySeatDiscount(rawBid, floor, seat), floor, ceiling);
  return String(bid);
}

function run(): void {
  const inDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const inputs = readdirSync(inDir).filter((name) => name.endsWith(".in"));
  mkdirSync(outDir, { recursive: true });
  for (const name of inputs) {
    const text = readFileSync(join(inDir, name), "utf8");
    const lines = text.trimEnd().split("\n");
    const total = Number(lines[0]);
    const answers: string[] = [];
    for (let i = 1; i <= total; i++) {
      const fields = lines[i].trim().split(/\s+/).map(Number);
      answers.push(decide(fields[0], fields[1], fields[2], fields[3], fields[4]));
    }
    writeFileSync(join(outDir, name.slice(0, -3) + ".out"), answers.join("\n") + "\n", "utf8");
  }
}

run();
