import assert from "node:assert/strict";
import { test } from "node:test";
import { BASE_ID, buildBook, compact, findFlips, quote, rate, routeGold, type Market } from "../lib/market.ts";

const { exalted: EX, chaos: CH, divine: DIV } = BASE_ID;
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);

// 1 divine = 200 exalted = 25 chaos, so 1 chaos = 8 exalted.
const base: Market[] = [
  ["L", DIV, EX, 10, 2000, 1, 190, 1, 210],
  ["L", CH, DIV, 2500, 100, 25, 1, 25, 1],
];
// Costs 10 chaos (80 exalted), sells for 0.5 divine (100 exalted): +25%.
const gem: Market[] = [
  ["L", "X", CH, 100, 1000, 1, 9, 1, 11],
  ["L", "X", DIV, 50, 25, 2, 1, 2, 1],
];

test("compact drops untraded markets and shortens ids", () => {
  const ids: [string, string] = ["Metadata/Items/A", "Metadata/Items/B"];
  const raw = (a: number, b: number) => ({
    league: "L", market_id: ids.join("|"), market_pair: ids,
    volume_traded: { [ids[0]]: a, [ids[1]]: b },
    lowest_ratio: { [ids[0]]: 1, [ids[1]]: 2 }, highest_ratio: { [ids[0]]: 1, [ids[1]]: 3 },
  });
  assert.deepEqual(compact([raw(0, 0), raw(4, 10)]), [["L", "A", "B", 4, 10, 1, 2, 1, 3]]);
});

test("rates work directly, inverted and through a third currency", () => {
  const b = buildBook(base, "L");
  near(rate(b, "divine", "exalted"), 200);
  near(rate(b, "exalted", "divine"), 1 / 200);
  near(rate(b, "chaos", "exalted"), 8);
  assert.equal(buildBook(base, "Other").size, 0);
});

test("quote uses the busiest market and keeps the range in order", () => {
  const q = quote(buildBook([...base, ...gem], "L"), "X")!;
  assert.equal(q.base, "chaos");
  near(q.value, 80);
  near(q.volume, 8000 + 5000);
  assert.deepEqual([q.low, q.high], [9, 11]);
  near(quote(buildBook(base, "L"), DIV)!.value, 200);
});

test("findFlips finds the cross-currency gap and counts the hours", () => {
  const now = buildBook([...base, ...gem], "L");
  const [f, ...rest] = findFlips([now, buildBook(base, "L"), now], 100);
  assert.equal(rest.length, 0);
  assert.deepEqual([f.buy, f.sell, f.held, f.hours], ["chaos", "divine", 2, 3]);
  near(f.margin, 25);
  near(f.worst, 25);
  near(f.turnover, 5000);
  assert.equal(findFlips([now], 6000).length, 0);
  // 25 chaos buys 2.5 items, sold for 1.25 divine, back to 31.25 chaos.
  near(routeGold(f, 25, { item: 100, base: { exalted: 120, chaos: 160, divine: 800 } }), 250 + 1000 + 5000);
});
