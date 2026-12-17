import assert from "node:assert/strict";
import { test } from "node:test";
import { flip, history, parseNumber, toUnit } from "../lib/calc.ts";

const core = { primary: "divine", rates: { exalted: 193.5, chaos: 31.71 } };

test("converts between currencies", () => {
  assert.equal(toUnit(1, "divine", core), 1);
  assert.equal(toUnit(2, "exalted", core), 387);
  assert.ok(Number.isNaN(toUnit(1, "mirror", core)));
});

test("history ends at the current price and keeps gaps", () => {
  const h = history({
    id: "divine", primaryValue: 1, volumePrimaryValue: 1,
    maxVolumeCurrency: "chaos", maxVolumeRate: 0.03154,
    sparkline: { totalChange: 78.91, data: [null, null, 0, 8.97, 78.91] },
  });
  assert.equal(h[0], null);
  assert.ok(Math.abs(h[4]! - 31.706) < 0.01);
  assert.ok(Math.abs(h[4]! / h[2]! - 1.7891) < 1e-9);
});

test("flip", () => {
  assert.deepEqual(flip(100, 2, 2.5), { cost: 200, revenue: 250, profit: 50, roi: 25 });
  assert.equal(flip(0, 2, 3), null);
  assert.equal(flip(NaN, 2, 3), null);
});

test("decimal and thousands separators", () => {
  assert.equal(parseNumber("1,5"), 1.5);
  assert.equal(parseNumber("1.5"), 1.5);
  assert.equal(parseNumber("1,500"), 1500);
  assert.equal(parseNumber("12,345.5"), 12345.5);
  assert.equal(parseNumber("0,125"), 0.125);
  assert.ok(Number.isNaN(parseNumber("")));
});
