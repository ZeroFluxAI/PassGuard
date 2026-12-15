/**
 * Evaluates 2-5 candidate strings against one password policy.
 * Result objects deliberately exclude candidate values.
 */
import { auditPasswordPolicy } from "./policy-auditor.js";

export function simulatePasswordPolicy(candidates, policy) {
  if (!Array.isArray(candidates) || candidates.length < 2 || candidates.length > 5) {
    throw new TypeError("Provide between 2 and 5 candidate passwords.");
  }
  if (candidates.some((candidate) => typeof candidate !== "string" || candidate.length === 0)) {
    throw new TypeError("Each candidate must be a non-empty string.");
  }

  const seen = new Map();
  const audits = candidates.map((candidate, index) => {
    const audit = auditPasswordPolicy(candidate, policy);
    const duplicateOf = seen.has(candidate) ? seen.get(candidate) : null;
    if (duplicateOf === null) seen.set(candidate, index + 1);
    return { audit, duplicateOf };
  });
  const results = audits.map(({ audit, duplicateOf }, index) => ({
    candidateNumber: index + 1,
    passed: audit.passed,
    passedChecks: audit.checks.filter((check) => check.passed).length,
    totalChecks: audit.checks.length,
    failures: audit.failures,
    duplicateOf
  }));
  const ruleMap = new Map();
  for (const { audit } of audits) {
    for (const check of audit.checks) {
      const current = ruleMap.get(check.rule) ?? {
        rule: check.rule,
        passedCount: 0,
        failedCount: 0
      };
      if (check.passed) current.passedCount += 1;
      else current.failedCount += 1;
      ruleMap.set(check.rule, current);
    }
  }
  const compliantCount = results.filter((candidate) => candidate.passed).length;
  return {
    candidateCount: results.length,
    compliantCount,
    nonCompliantCount: results.length - compliantCount,
    ruleStats: [...ruleMap.values()],
    candidates: results
  };
}
