import { test } from "node:test";
import assert from "node:assert/strict";
import { computeTotal, formatFCFA } from "./pricing.ts";

const p = {
  basePrice: 19900,
  extraUnitPrice: 15900,
  capacities: [{ name: "450 ml", priceDelta: 0 }, { name: "600 ml Pro", priceDelta: 2000 }],
};
const bundles = [{ qty: 1, price: 19900 }, { qty: 2, price: 34900 }, { qty: 3, price: 47900 }];

test("bundle prices", () => {
  assert.equal(computeTotal(p, bundles, 1, "450 ml"), 19900);
  assert.equal(computeTotal(p, bundles, 2, "450 ml"), 34900);
  assert.equal(computeTotal(p, bundles, 3, "450 ml"), 47900);
});
test("beyond bundles + capacity delta", () => {
  assert.equal(computeTotal(p, bundles, 4, "450 ml"), 63600);
  assert.equal(computeTotal(p, bundles, 2, "600 ml Pro"), 38900);
});
test("rejects tampered input", () => {
  assert.throws(() => computeTotal(p, bundles, 0, "450 ml"));
  assert.throws(() => computeTotal(p, bundles, 11, "450 ml"));
  assert.throws(() => computeTotal(p, bundles, 1.5, "450 ml"));
  assert.throws(() => computeTotal(p, bundles, 1, "9999 ml"));
});
test("formatFCFA", () => assert.equal(formatFCFA(1234567), "1 234 567 FCFA"));
