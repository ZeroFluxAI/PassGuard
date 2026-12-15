import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { comparePasswordCandidates } from "../../src/modules/password-candidate-comparison.js";

describe("Password candidate comparison", () => {
  it("ranks candidates by heuristic score without returning password values", () => {
    const results = comparePasswordCandidates([
      "password",
      "kP9#mX2$vL8!qZ4@wR7*",
      "short"
    ]);

    assert.equal(results.length, 3);
    assert.equal(results[0].candidate, 2);
    assert.equal(results[0].rank, 1);
    assert.ok(results[0].score > results[1].score);
    for (const result of results) {
      assert.equal(Object.hasOwn(result, "password"), false);
      assert.equal(Object.hasOwn(result, "value"), false);
    }
  });

  it("keeps original order when scores are equal", () => {
    const results = comparePasswordCandidates(["abcdefgh", "abcdefgh"]);
    assert.deepEqual(results.map((result) => result.candidate), [1, 2]);
  });

  it("identifies exact duplicate candidates without exposing their values", () => {
    const results = comparePasswordCandidates(["Unique!Candidate123", "Unique!Candidate123"]);
    assert.equal(results[0].duplicateOf, null);
    assert.equal(results[1].duplicateOf, 1);
    assert.ok(results[1].warnings.some((warning) => warning.includes("exact duplicate")));
  });

  it("rejects non-array input and candidate counts outside 2 through 5", () => {
    assert.throws(() => comparePasswordCandidates("password"), TypeError);
    assert.throws(() => comparePasswordCandidates(["one"]), /between 2 and 5/);
    assert.throws(() => comparePasswordCandidates(["a", "b", "c", "d", "e", "f"]), /between 2 and 5/);
  });

  it("rejects empty or non-string candidates", () => {
    assert.throws(() => comparePasswordCandidates(["valid", ""]), /non-empty string/);
    assert.throws(() => comparePasswordCandidates(["valid", null]), /non-empty string/);
  });

  it("returns only summary data and preserves Unicode code-point lengths", () => {
    const results = comparePasswordCandidates(["a😀", "b😀"]);
    assert.equal(results[0].length, 2);
    assert.deepEqual(Object.keys(results[0]).sort(), [
      "candidate", "duplicateOf", "feedback", "length", "rank", "score", "strength", "warnings"
    ]);
  });
});
