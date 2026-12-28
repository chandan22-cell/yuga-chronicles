import assert from "node:assert/strict";
import test from "node:test";
import { auditYugaChronicles, DEFAULT_ROOT } from "./uranium-brain-qa.mjs";

test("Uranium's Brain QA verifies Yuga Chronicles assets, JS syntax, and manifest", () => {
  const result = auditYugaChronicles(DEFAULT_ROOT);
  assert.equal(result.ok, true, `Expected clean audit, got errors: ${result.errors.join(" ; ")}`);
  assert.ok(result.checkedJsFiles >= 8);
  assert.equal(result.missingAssets.length, 0);
});
