// Deterministic BotArena bidding strategy.
// Note: bid only when a valid bid exists (size fits the capacity left and
// the ceiling is above the 3-points-per-unit cost). The bid starts one
// point above cost and adds a share of the remaining room up to the
// ceiling; the share grows when capacity is plentiful relative to the
// orders left (win more orders) and shrinks when capacity is scarce
// (only win cheaply, saving units). From seat 2, which loses ties, bid
// one point lower when that stays valid. No randomness: same input,
// same answers.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inDir).find((n) => n.endsWith(".in")) as string;
const nums = readFileSync(join(inDir, name), "utf8").trim().split(/\s+/).map(Number);
const n = nums[0];
const out: string[] = [];
let p = 1;
for (let i = 0; i < n; i++) {
  const order = nums[p++];
  const size = nums[p++];
  const ceiling = nums[p++];
  const capacity = nums[p++];
  const seat = nums[p++];
  const cost = 3 * size;
  if (size > capacity || ceiling <= cost) {
    out.push("pass");
    continue;
  }
  const ordersLeft = 31 - order;
  // Capacity per remaining order, capped: plentiful -> bid higher share.
  const plenty = Math.min(1, capacity / (ordersLeft * 2));
  const room = ceiling - cost - 1;
  let bid = cost + 1 + Math.floor(room * (0.2 + 0.55 * plenty));
  if (seat === 2 && bid > cost + 1) bid -= 1;
  if (bid > ceiling) bid = ceiling;
  out.push(String(bid));
}
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, name.slice(0, -3) + ".out"), out.join("\n") + "\n");
