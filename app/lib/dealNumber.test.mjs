// node --test app/lib/dealNumber.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { formatDealNumber } from "./dealNumber.ts";

test("toma los ultimos 8 caracteres del UUID en mayusculas", () => {
  assert.equal(formatDealNumber("0193a1b2-c3d4-7e5f-8a6b-1c2d3e4f5a6b"), "3E4F5A6B");
});

test("dos UUIDv7 del mismo minuto no chocan", () => {
  const a = formatDealNumber("0193a1b2-c3d4-7e5f-8a6b-1c2d3e4f5a6b");
  const b = formatDealNumber("0193a1b2-c3d5-7111-9222-aaaabbbbcccc");
  assert.notEqual(a, b);
});

test("sin id devuelve vacio", () => {
  assert.equal(formatDealNumber(undefined), "");
  assert.equal(formatDealNumber(""), "");
});
