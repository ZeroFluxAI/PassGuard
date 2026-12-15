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

const STRENGTH_CATEGORIES = new Set(["very-weak", "weak", "moderate", "strong", "very-strong"]);
const PENALTY_REASONS = new Set([
  "Repeated character clusters",
  "Sequential or keyboard patterns",
  "Only one basic character type",
  "Capitalized word followed by trailing digits"
]);
const FIXED_FINDINGS = new Set([
  "Password cannot be empty.",
  "This is a commonly used password that is easily guessed by automated attacks.",
  "This password uses predictable leetspeak substitutions of a common password.",
  "Repeating a single character provides virtually no security.",
  "Contains consecutive repeated characters, which reduces effective entropy.",
  "Contains predictable sequential or keyboard patterns (e.g., \"123\", \"abc\", or \"qwe\").",
  "Contains a recognizable keyboard-row sequence.",
  "May contain a year or date-like sequence that could be guessed from personal information.",
  "Password contains only digits, making it vulnerable to rapid numeric searches.",
  "Password contains only letters without numbers or special symbols.",
  "Password is under 8 code points, which is vulnerable to brute-force attacks.",
  "Follows a predictable pattern (capitalized word followed by trailing digits).",
  "This password hash was found in the selected breach corpus."
]);
const FIXED_RECOMMENDATIONS = new Set([
  "Enter a password to analyze its strength.",
  "Use at least 12 to 16 code points for a strong password.",
  "Increase password length to at least 12 to 16 code points.",
  "Add uppercase letters to increase the character pool.",
  "Add lowercase letters.",
  "Include numbers to diversify character composition.",
  "Include special symbols (e.g. !@#$%^&*) to significantly expand entropy.",
  "Avoid sequential runs and repeated consecutive characters.",
  "Strong password structure. Avoid reusing this password across different accounts.",
  "Consider using a multi-word passphrase for high entropy that remains easy to remember.",
  "Replace this password anywhere it is used; never reuse it.",
  "Breach status has not been checked. The optional online check is a separate, consent-based action.",
  "No match was returned by the checked corpus; this does not prove the password is safe or unique."
]);
const FIXED_POLICY_FAILURES = new Set([
  "Must contain at least one uppercase letter",
  "Must contain at least one lowercase letter",
  "Must contain at least one number",
  "Must contain at least one special symbol",
  "Must not contain whitespace characters"
]);

function isSafePolicyFailure(value) {
  return FIXED_POLICY_FAILURES.has(value)
    || /^Must be at least \d+ code points \(currently \d+\)$/u.test(value)
    || /^Exceeds maximum length of \d+ code points \(currently \d+\)$/u.test(value);
}

function isSafeFinding(item) {
  if (item.category === "strength") {
    return FIXED_FINDINGS.has(item.message)
      || /^Repeats a \d+-character block \d+ times\.$/u.test(item.message);
  }
  if (item.category === "policy") return isSafePolicyFailure(item.message);
  return item.category === "breach" && item.message === "This password hash was found in the selected breach corpus.";
}

function isSafeRecommendation(value) {
  if (FIXED_RECOMMENDATIONS.has(value)) return true;
  return value.startsWith("Policy: ") && value.endsWith(".")
    && isSafePolicyFailure(value.slice("Policy: ".length, -1));
}

/** Serialize a strict allowlist of password-free audit fields. */
export function serializePasswordSecurityAudit(audit, generatedAt = new Date().toISOString()) {
  if (!audit || typeof audit !== "object" || Array.isArray(audit)) throw new TypeError("An audit report is required.");
  if (typeof generatedAt !== "string" || Number.isNaN(Date.parse(generatedAt)) || new Date(generatedAt).toISOString() !== generatedAt) throw new TypeError("A valid ISO 8601 report timestamp is required.");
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
  const invalidFields = [];
  if (!Number.isInteger(safeReport.strength.score) || safeReport.strength.score < 0 || safeReport.strength.score > 100) invalidFields.push("strength.score");
  if (!Number.isInteger(safeReport.strength.length) || safeReport.strength.length < 0 || safeReport.strength.length > 1_000_000) invalidFields.push("strength.length");
  if (!STRENGTH_CATEGORIES.has(safeReport.strength.category)) invalidFields.push("strength.category");
  if (typeof safeReport.policy.passed !== "boolean") invalidFields.push("policy.passed");
  if (!Number.isInteger(safeReport.policy.passedChecks) || !Number.isInteger(safeReport.policy.totalChecks)
    || safeReport.policy.totalChecks < 1 || safeReport.policy.totalChecks > 7
    || safeReport.policy.passedChecks < 0 || safeReport.policy.passedChecks > safeReport.policy.totalChecks
    || safeReport.policy.failures.length !== safeReport.policy.totalChecks - safeReport.policy.passedChecks) invalidFields.push("policy.counts");
  if (safeReport.policy.failures.some((item) => typeof item !== "string" || !isSafePolicyFailure(item))) invalidFields.push("policy.failures");
  if (safeReport.findings.some((item) => typeof item.category !== "string" || typeof item.message !== "string" || !isSafeFinding(item))) invalidFields.push("findings");
  if (safeReport.recommendations.some((item) => typeof item !== "string" || !isSafeRecommendation(item))) invalidFields.push("recommendations");
  if (safeReport.strength.scoreBreakdown.penalties.some((item) => typeof item.reason !== "string" || !PENALTY_REASONS.has(item.reason) || !Number.isFinite(item.points))) invalidFields.push("strength.scoreBreakdown.penalties");
  if (invalidFields.length) throw new TypeError(`The audit report contains invalid fields: ${invalidFields.join(", ")}.`);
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
