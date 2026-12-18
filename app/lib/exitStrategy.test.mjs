// node --test app/lib/exitStrategy.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { exitCosts } from "./exitStrategy.ts";

const deal = { arv: 200_000, purchase: 100_000, rehab: 30_000, rent: 1_500 };
const total = (strategy) => Math.round(exitCosts(strategy, deal).totals[0][1]);

test("venta, renta y financiamiento de dueño", () => {
  assert.equal(total(0), 58_000);
  assert.equal(total(2), 833);
  assert.equal(total(3), 2_410);
});

test("sin datos o BRRRR no calcula", () => {
  assert.equal(exitCosts(1, deal).missing, "pending");
  assert.equal(exitCosts(0, { ...deal, arv: 0 }).missing, "arv");
  assert.equal(exitCosts(2, { ...deal, rent: 0 }).missing, "rent");
});
