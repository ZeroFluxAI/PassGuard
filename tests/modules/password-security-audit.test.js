import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { buildPasswordSecurityAudit } from "../../src/modules/password-security-audit.js";

const policy = {
  minLength: 12,
  requireUppercase: true,
  requireLowercase: true,
  requireNumber: true,
  requireSymbol: true,
  disallowWhitespace: true
};

describe("password security audit composer", () => {
  it("combines local strength and policy summaries without returning the password", () => {
    const secret = "synthetic-Strong-Value-42!";
    const result = buildPasswordSecurityAudit(secret, policy);
    assert.equal(result.strength.length, [...secret].length);
    assert.equal(result.policy.passed, true);
    assert.equal(result.breach.status, "not-checked");
    assert.equal(JSON.stringify(result).includes(secret), false);
    assert.equal(result.assessment, "review");
    assert.ok(result.recommendations.some((item) => item.includes("Breach status has not been checked")));
  });

  it("flags weak or non-compliant values for attention", () => {
    const result = buildPasswordSecurityAudit("password", policy);
    assert.equal(result.assessment, "needs-attention");
    assert.equal(result.policy.passed, false);
    assert.ok(result.findings.length > 0);
  });

  it("marks a reported breach as needing attention", () => {
    const result = buildPasswordSecurityAudit("synthetic-Strong-Value-42!", policy, { breachStatus: "found" });
    assert.equal(result.assessment, "needs-attention");
    assert.ok(result.findings.some((item) => item.category === "breach"));
  });

  it("does not treat a corpus no-match as proof of safety", () => {
    const result = buildPasswordSecurityAudit("synthetic-Strong-Value-42!", policy, { breachStatus: "not-found" });
    assert.equal(result.breach.status, "not-found");
    assert.ok(result.recommendations.some((item) => item.includes("does not prove")));
  });

  it("validates input and breach status", () => {
    assert.throws(() => buildPasswordSecurityAudit(null, policy), TypeError);
    assert.throws(() => buildPasswordSecurityAudit("test", policy, { breachStatus: "safe" }), TypeError);
  });
});
