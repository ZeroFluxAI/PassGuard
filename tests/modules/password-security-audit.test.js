import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { buildPasswordSecurityAudit, serializePasswordSecurityAudit } from "../../src/modules/password-security-audit.js";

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

  it("exports a versioned JSON report without unexpected or secret fields", () => {
    const result = buildPasswordSecurityAudit("synthetic-Strong-Value-42!", policy);
    const exported = JSON.parse(serializePasswordSecurityAudit({
      ...result, password: "must-never-be-exported", unexpected: "must-not-be-exported"
    }, "2026-12-14T12:00:00.000Z"));
    assert.equal(exported.schemaVersion, 1);
    assert.equal(exported.generatedAt, "2026-12-14T12:00:00.000Z");
    assert.equal("password" in exported, false);
    assert.equal("unexpected" in exported, false);
    assert.equal(JSON.stringify(exported).includes("must-never-be-exported"), false);
    assert.equal(exported.assessment, result.assessment);
    const nestedInjected = {
      ...result,
      strength: { ...result.strength, password: "nested-secret", scoreBreakdown: {
        ...result.strength.scoreBreakdown, unexpected: "nested-extra",
        penalties: result.strength.scoreBreakdown.penalties.map((item) => ({ ...item, secret: "penalty-secret" }))
      }},
      policy: { ...result.policy, unexpected: "policy-extra" },
      breach: { ...result.breach, password: "breach-secret" },
      findings: [{ category: "strength", message: "This is a commonly used password that is easily guessed by automated attacks.", secret: "finding-secret" }]
    };
    const nestedExport = serializePasswordSecurityAudit(nestedInjected);
    for (const secret of ["nested-secret", "nested-extra", "penalty-secret", "policy-extra", "breach-secret", "finding-secret"]) {
      assert.equal(nestedExport.includes(secret), false);
    }
    const nestedParsed = JSON.parse(nestedExport);
    assert.equal("password" in nestedParsed.strength, false);
    assert.equal("unexpected" in nestedParsed.strength.scoreBreakdown, false);
    assert.equal("secret" in nestedParsed.findings[0], false);
  });



  it("serializes weak, non-compliant, and breached audit summaries safely", () => {
    const result = buildPasswordSecurityAudit("password", policy, { breachStatus: "found" });
    const exported = JSON.parse(serializePasswordSecurityAudit(result));
    assert.equal(exported.breach.status, "found");
    assert.ok(exported.policy.failures.length > 0);
    assert.ok(exported.findings.some((item) => item.category === "breach"));
  });

  it("serializes an empty-input audit without exposing user input", () => {
    const result = buildPasswordSecurityAudit("", policy);
    const exported = JSON.parse(serializePasswordSecurityAudit(result));
    assert.equal(exported.strength.length, 0);
    assert.ok(exported.findings.some((item) => item.message === "Password cannot be empty."));
  });

  it("rejects arbitrary nested text that could smuggle a password into an export", () => {
    const result = buildPasswordSecurityAudit("synthetic-Strong-Value-42!", policy);
    assert.throws(() => serializePasswordSecurityAudit({
      ...result,
      findings: [{ category: "strength", message: "synthetic-Strong-Value-42!" }]
    }), TypeError);
    assert.throws(() => serializePasswordSecurityAudit({
      ...result,
      recommendations: ["synthetic-Strong-Value-42!"]
    }), TypeError);
    assert.throws(() => serializePasswordSecurityAudit({
      ...result,
      policy: { ...result.policy, failures: ["synthetic-Strong-Value-42!"] }
    }), TypeError);
  });

  it("rejects incomplete reports and invalid timestamps", () => {
    assert.throws(() => serializePasswordSecurityAudit(null), TypeError);
    assert.throws(() => serializePasswordSecurityAudit({}), TypeError);
    assert.throws(() => serializePasswordSecurityAudit({
      strength: {}, policy: {}, breach: {}, findings: [], recommendations: []
    }, "not-a-date"), TypeError);
  });

  it("validates input and breach status", () => {
    assert.throws(() => buildPasswordSecurityAudit(null, policy), TypeError);
    assert.throws(() => buildPasswordSecurityAudit("test", policy, { breachStatus: "safe" }), TypeError);
  });
});
