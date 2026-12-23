import test from "node:test";
import assert from "node:assert/strict";
import { createLeadDuplicateGuard } from "../lib/lead-duplicates.ts";

test("deduplicates only after successful delivery is recorded", () => {
  const guard = createLeadDuplicateGuard();
  assert.equal(guard.find("digestA", 0), null);
  guard.record("digestA", "A1", 100);
  assert.equal(guard.find("digestA", 101), "A1");
  assert.equal(guard.find("digestB", 101), null);
});

test("retries are possible after window expires", () => {
  const guard = createLeadDuplicateGuard(600);
  guard.record("digestA", "A1", 100);
  assert.equal(guard.find("digestA", 699), "A1");
  assert.equal(guard.find("digestA", 700), null);
});

test("storage is bounded", () => {
  const guard = createLeadDuplicateGuard(1000, 2);
  guard.record("a", "1", 0);
  guard.record("b", "2", 1);
  guard.record("c", "3", 2);
  assert.equal(guard.find("a", 3), null);
  assert.equal(guard.find("b", 3), "2");
  assert.equal(guard.find("c", 3), "3");
});
