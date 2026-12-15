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

/** Serialize a strict allowlist of password-free audit fields. */
export function serializePasswordSecurityAudit(audit, generatedAt = new Date().toISOString()) {
  if (!audit || typeof audit !== "object" || Array.isArray(audit)) throw new TypeError("An audit report is required.");
  if (typeof generatedAt !== "string" || Number.isNaN(Date.parse(generatedAt))) throw new TypeError("A valid report timestamp is required.");
  const { assessment, strength, policy, breach, findings, recommendations } = audit;
  if (!["needs-attention", "review", "no-local-issues-found"].includes(assessment)
    || !strength || typeof strength !== "object"
    || !policy || typeof policy !== "object"
    || !breach || typeof breach !== "object"
    || !Array.isArray(findings) || !Array.isArray(recommendations)) {
    throw new TypeError("The audit report is incomplete.");
  }
  const breakdown = strength.scoreBreakdown;
  if (!breakdown || typeof breakdown !== "object" || !Array.isArray(breakdown.penalties)) {
    throw new TypeError("The audit score breakdown is incomplete.");
  }
  if (!Array.isArray(policy.failures) || !["not-checked", "found", "not-found"].includes(breach.status)) {
    throw new TypeError("The audit policy or breach summary is invalid.");
  }
  const numberFields = ["lengthPoints", "characterClassPoints", "lengthBonusPoints", "subtotal", "finalScore"];
  if (numberFields.some((key) => !Number.isFinite(breakdown[key]))
    || !(breakdown.cap === null || Number.isFinite(breakdown.cap))) {
    throw new TypeError("The audit score breakdown contains invalid values.");
  }
  const safeReport = {
    schemaVersion: 1,
    generatedAt,
    assessment,
    strength: {
      score: strength.score,
      category: strength.category,
      length: strength.length,
      scoreBreakdown: {
        lengthPoints: breakdown.lengthPoints,
        characterClassPoints: breakdown.characterClassPoints,
        lengthBonusPoints: breakdown.lengthBonusPoints,
        penalties: breakdown.penalties.map((item) => ({ reason: item.reason, points: item.points })),
        subtotal: breakdown.subtotal,
        cap: breakdown.cap,
        finalScore: breakdown.finalScore
      }
    },
    policy: {
      passed: policy.passed,
      passedChecks: policy.passedChecks,
      totalChecks: policy.totalChecks,
      failures: [...policy.failures]
    },
    breach: { status: breach.status },
    findings: findings.map((item) => ({ category: item.category, message: item.message })),
    recommendations: [...recommendations]
  };
  if (!Number.isFinite(safeReport.strength.score) || !Number.isFinite(safeReport.strength.length)
    || typeof safeReport.strength.category !== "string"
    || typeof safeReport.policy.passed !== "boolean"
    || !Number.isInteger(safeReport.policy.passedChecks) || !Number.isInteger(safeReport.policy.totalChecks)
    || safeReport.policy.failures.some((item) => typeof item !== "string")
    || safeReport.findings.some((item) => typeof item.category !== "string" || typeof item.message !== "string")
    || safeReport.recommendations.some((item) => typeof item !== "string")
    || safeReport.strength.scoreBreakdown.penalties.some((item) => typeof item.reason !== "string" || !Number.isFinite(item.points))) {
    throw new TypeError("The audit report contains invalid fields.");
  }
  return JSON.stringify(safeReport, null, 2);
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
