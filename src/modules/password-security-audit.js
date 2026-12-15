/**
 * Local password security audit report composer.
 *
 * Combines heuristic strength analysis and configurable policy compliance.
 * It never returns the submitted password or claims to establish account safety.
 *
 * @module password-security-audit
 */
import { analyzePassword } from "./password-analyzer.js";
import { auditPasswordPolicy } from "./policy-auditor.js";

const BREACH_STATES = new Set(["not-checked", "found", "not-found"]);

/** Serialize only approved password-free fields from an audit report. */
export function serializePasswordSecurityAudit(audit, generatedAt = new Date().toISOString()) {
  if (!audit || typeof audit !== "object" || Array.isArray(audit)) throw new TypeError("An audit report is required.");
  if (typeof generatedAt !== "string" || Number.isNaN(Date.parse(generatedAt))) throw new TypeError("A valid report timestamp is required.");
  const { assessment, strength, policy, breach, findings, recommendations } = audit;
  if (!strength || !policy || !breach || !Array.isArray(findings) || !Array.isArray(recommendations)) {
    throw new TypeError("The audit report is incomplete.");
  }
  return JSON.stringify({ schemaVersion: 1, generatedAt, assessment, strength, policy, breach, findings, recommendations }, null, 2);
}

/**
 * Build a summary-only audit for one password.
 * @param {string} password
 * @param {object} policy
 * @param {{ breachStatus?: "not-checked" | "found" | "not-found }} options
 */
export function buildPasswordSecurityAudit(password, policy, { breachStatus = "not-checked" } = {}) {
  if (typeof password !== "string") throw new TypeError("Password must be a string.");
  if (!BREACH_STATES.has(breachStatus)) throw new TypeError("Breach status is invalid.");

  const strength = analyzePassword(password);
  const policyAudit = auditPasswordPolicy(password, policy);
  const findings = [
    ...strength.warnings.map((message) => ({ category: "strength", message })),
    ...policyAudit.failures.map((message) => ({ category: "policy", message })),
    ...(breachStatus === "found" ? [{ category: "breach", message: "This password hash was found in the selected breach corpus." }] : [])
  ];
  const recommendations = [...new Set([
    ...strength.feedback,
    ...policyAudit.failures.map((message) => `Policy: ${message}.`),
    ...(breachStatus === "found" ? ["Replace this password anywhere it is used; never reuse it."] : []),
    ...(breachStatus === "not-checked" ? ["Breach status has not been checked. The optional online check is a separate, consent-based action."] : []),
    ...(breachStatus === "not-found" ? ["No match was returned by the checked corpus; this does not prove the password is safe or unique."] : [])
  ])];

  let assessment = "no-local-issues-found";
  if (breachStatus === "found" || strength.score < 40 || !policyAudit.passed) {
    assessment = "needs-attention";
  } else if (strength.score < 80 || breachStatus === "not-checked") {
    assessment = "review";
  }

  return {
    assessment,
    strength: {
      score: strength.score,
      category: strength.strength,
      length: strength.length,
      scoreBreakdown: strength.scoreBreakdown
    },
    policy: {
      passed: policyAudit.passed,
      passedChecks: policyAudit.checks.filter((check) => check.passed).length,
      totalChecks: policyAudit.checks.length,
      failures: policyAudit.failures
    },
    breach: { status: breachStatus },
    findings,
    recommendations
  };
}
