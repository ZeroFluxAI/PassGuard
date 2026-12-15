import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { simulatePasswordPolicy } from "../../src/modules/policy-simulator.js";

const policy = {
  minLength: 10,
  requireUppercase: true,
  requireLowercase: true,
  requireNumber: true,
  requireSymbol: true,
  disallowWhitespace: true
};

describe("Password policy simulator", () => {
  it("summarizes compliance without returning candidate values", () => {
    const inputs = ["LongEnough1!", "short", "AnotherLong2#"];
    const result = simulatePasswordPolicy(inputs, policy);
    assert.equal(result.candidateCount, 3);
    assert.equal(result.compliantCount, 2);
    assert.equal(result.nonCompliantCount, 1);
    assert.equal(result.candidates[0].passed, true);
    assert.equal(result.candidates[1].passed, false);
    for (const input of inputs) assert.equal(JSON.stringify(result).includes(input), false);
  });

  it("reports aggregate pass and fail counts for each rule", () => {
    const result = simulatePasswordPolicy(["LongEnough1!", "short"], policy);
    const minimum = result.ruleStats.find((rule) => rule.rule === "minLength");
    assert.deepEqual([minimum.passedCount, minimum.failedCount], [1, 1]);
  });

  it("identifies duplicates without echoing their values", () => {
    const result = simulatePasswordPolicy(["LongEnough1!", "LongEnough1!"], policy);
    assert.equal(result.candidates[1].duplicateOf, 1);
    assert.equal(JSON.stringify(result).includes("LongEnough1!"), false);
  });

  it("accepts candidate counts from two through five", () => {
    assert.equal(simulatePasswordPolicy(["a", "b"], policy).candidateCount, 2);
    assert.equal(simulatePasswordPolicy(["a", "b", "c", "d", "e"], policy).candidateCount, 5);
  });

  it("rejects candidate counts outside two through five", () => {
    assert.throws(() => simulatePasswordPolicy(["one"], policy), /between 2 and 5/);
    assert.throws(() => simulatePasswordPolicy(["a", "b", "c", "d", "e", "f"], policy), /between 2 and 5/);
  });

  it("rejects empty and non-string candidates", () => {
    assert.throws(() => simulatePasswordPolicy(["a", ""], policy), /non-empty string/);
    assert.throws(() => simulatePasswordPolicy(["a", null], policy), /non-empty string/);
  });

  it("validates policy using the existing auditor", () => {
    assert.throws(() => simulatePasswordPolicy(["a", "b"], { ...policy, minLength: -1 }), /minLength/);
  });
});
