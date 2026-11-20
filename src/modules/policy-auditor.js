/**
 * PassGuard Password Policy Auditor Module
 *
 * Audits passwords against configurable organizational or compliance policies.
 * Keeps policy compliance strictly distinct from cryptographic entropy/strength.
 *
 * @module policy-auditor
 */

const passwordLength = (password) => [...password].length;

/**
 * Validates the policy specification schema.
 *
 * @param {object} policy
 * @throws {TypeError} If policy fails schema validation
 */
function validatePolicy(policy) {
  if (typeof policy !== 'object' || policy === null || Array.isArray(policy)) {
    throw new TypeError('Policy must be a non-null object');
  }

  if (
    typeof policy.minLength !== 'number' ||
    !Number.isInteger(policy.minLength) ||
    policy.minLength < 0
  ) {
    throw new TypeError('Policy minLength must be a non-negative integer');
  }

  if (typeof policy.requireUppercase !== 'boolean') {
    throw new TypeError('Policy requireUppercase must be a boolean');
  }

  if (typeof policy.requireLowercase !== 'boolean') {
    throw new TypeError('Policy requireLowercase must be a boolean');
  }

  if (typeof policy.requireNumber !== 'boolean') {
    throw new TypeError('Policy requireNumber must be a boolean');
  }

  if (typeof policy.requireSymbol !== 'boolean') {
    throw new TypeError('Policy requireSymbol must be a boolean');
  }

  if (policy.maxLength !== undefined) {
    if (
      typeof policy.maxLength !== 'number' ||
      !Number.isInteger(policy.maxLength) ||
      policy.maxLength < policy.minLength
    ) {
      throw new TypeError(
        'Policy maxLength must be an integer greater than or equal to minLength'
      );
    }
  }

  if (
    policy.disallowWhitespace !== undefined &&
    typeof policy.disallowWhitespace !== 'boolean'
  ) {
    throw new TypeError('Policy disallowWhitespace must be a boolean');
  }
}

/**
 * Audits a password against a specified policy.
 *
 * Security assumptions:
 * - Operates entirely locally in memory.
 * - Password values are never stored, logged, or reflected into error/failure messages.
 * - Compliant passwords are not guaranteed to be cryptographically strong.
 *
 * @param {string} password - The password string to audit
 * @param {{
 *   minLength: number,
 *   requireUppercase: boolean,
 *   requireLowercase: boolean,
 *   requireNumber: boolean,
 *   requireSymbol: boolean,
 *   maxLength?: number,
 *   disallowWhitespace?: boolean
 * }} policy - The policy requirements configuration
 * @returns {{
 *   passed: boolean,
 *   checks: Array<{ rule: string, passed: boolean, message: string }>,
 *   failures: string[]
 * }}
 * @throws {TypeError} If password is not a string or policy is invalid
 */
export function auditPasswordPolicy(password, policy) {
  if (typeof password !== 'string') {
    throw new TypeError('Password must be a string');
  }

  validatePolicy(policy);

  const checks = [];

  // 1. Minimum Length Rule
  const length = passwordLength(password);
  const minLengthPassed = length >= policy.minLength;
  checks.push({
    rule: 'minLength',
    passed: minLengthPassed,
    message: minLengthPassed
      ? `Meets minimum length of ${policy.minLength} code points`
      : `Must be at least ${policy.minLength} code points (currently ${length})`
  });

  // 2. Maximum Length Rule (if configured)
  if (policy.maxLength !== undefined) {
    const maxLengthPassed = length <= policy.maxLength;
    checks.push({
      rule: 'maxLength',
      passed: maxLengthPassed,
      message: maxLengthPassed
        ? `Does not exceed maximum length of ${policy.maxLength} code points`
        : `Exceeds maximum length of ${policy.maxLength} code points (currently ${length})`
    });
  }

  // 3. Require Uppercase Rule
  if (policy.requireUppercase) {
    const hasUppercase = /[A-Z]/.test(password);
    checks.push({
      rule: 'requireUppercase',
      passed: hasUppercase,
      message: hasUppercase
        ? 'Contains at least one uppercase letter'
        : 'Must contain at least one uppercase letter'
    });
  } else {
    checks.push({
      rule: 'requireUppercase',
      passed: true,
      message: 'Uppercase letters not required'
    });
  }

  // 4. Require Lowercase Rule
  if (policy.requireLowercase) {
    const hasLowercase = /[a-z]/.test(password);
    checks.push({
      rule: 'requireLowercase',
      passed: hasLowercase,
      message: hasLowercase
        ? 'Contains at least one lowercase letter'
        : 'Must contain at least one lowercase letter'
    });
  } else {
    checks.push({
      rule: 'requireLowercase',
      passed: true,
      message: 'Lowercase letters not required'
    });
  }

  // 5. Require Number Rule
  if (policy.requireNumber) {
    const hasNumber = /[0-9]/.test(password);
    checks.push({
      rule: 'requireNumber',
      passed: hasNumber,
      message: hasNumber
        ? 'Contains at least one number'
        : 'Must contain at least one number'
    });
  } else {
    checks.push({
      rule: 'requireNumber',
      passed: true,
      message: 'Numbers not required'
    });
  }

  // 6. Require Symbol Rule
  if (policy.requireSymbol) {
    const hasSymbol = /[^a-zA-Z0-9\s]/.test(password);
    checks.push({
      rule: 'requireSymbol',
      passed: hasSymbol,
      message: hasSymbol
        ? 'Contains at least one special symbol'
        : 'Must contain at least one special symbol'
    });
  } else {
    checks.push({
      rule: 'requireSymbol',
      passed: true,
      message: 'Symbols not required'
    });
  }

  // 7. Disallow Whitespace Rule (if configured)
  if (policy.disallowWhitespace !== undefined) {
    if (policy.disallowWhitespace) {
      const hasNoWhitespace = !/\s/.test(password);
      checks.push({
        rule: 'disallowWhitespace',
        passed: hasNoWhitespace,
        message: hasNoWhitespace
          ? 'Contains no whitespace characters'
          : 'Must not contain whitespace characters'
      });
    } else {
      checks.push({
        rule: 'disallowWhitespace',
        passed: true,
        message: 'Whitespace characters permitted'
      });
    }
  }

  // Collect failure messages
  const failures = checks
    .filter((check) => !check.passed)
    .map((check) => check.message);

  const passed = failures.length === 0;

  return {
    passed,
    checks,
    failures
  };
}
