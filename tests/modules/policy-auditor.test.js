import { describe, it } from 'vitest';
import assert from 'node:assert/strict';
import { auditPasswordPolicy } from '../../src/modules/policy-auditor.js';

describe('Password Policy Auditor Module', () => {
  const basePolicy = {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumber: true,
    requireSymbol: true
  };

  describe('Schema & Input Validation', () => {
    it('throws TypeError when password is not a string', () => {
      assert.throws(() => auditPasswordPolicy(12345, basePolicy), {
        name: 'TypeError',
        message: 'Password must be a string'
      });
      assert.throws(() => auditPasswordPolicy(null, basePolicy), {
        name: 'TypeError',
        message: 'Password must be a string'
      });
      assert.throws(() => auditPasswordPolicy(undefined, basePolicy), {
        name: 'TypeError',
        message: 'Password must be a string'
      });
    });

    it('throws TypeError when policy is missing or not a non-null object', () => {
      assert.throws(() => auditPasswordPolicy('validPass1!', null), {
        name: 'TypeError',
        message: 'Policy must be a non-null object'
      });
      assert.throws(() => auditPasswordPolicy('validPass1!', 'policy'), {
        name: 'TypeError',
        message: 'Policy must be a non-null object'
      });
      assert.throws(() => auditPasswordPolicy('validPass1!', [basePolicy]), {
        name: 'TypeError',
        message: 'Policy must be a non-null object'
      });
    });

    it('validates minLength is a non-negative integer', () => {
      assert.throws(() => auditPasswordPolicy('validPass1!', { ...basePolicy, minLength: -1 }), {
        name: 'TypeError',
        message: 'Policy minLength must be a non-negative integer'
      });
      assert.throws(() => auditPasswordPolicy('validPass1!', { ...basePolicy, minLength: '8' }), {
        name: 'TypeError',
        message: 'Policy minLength must be a non-negative integer'
      });
      assert.throws(() => auditPasswordPolicy('validPass1!', { ...basePolicy, minLength: 8.5 }), {
        name: 'TypeError',
        message: 'Policy minLength must be a non-negative integer'
      });
    });

    it('validates boolean flag requirements', () => {
      assert.throws(() => auditPasswordPolicy('validPass1!', { ...basePolicy, requireUppercase: 'yes' }), {
        name: 'TypeError',
        message: 'Policy requireUppercase must be a boolean'
      });
      assert.throws(() => auditPasswordPolicy('validPass1!', { ...basePolicy, requireLowercase: 1 }), {
        name: 'TypeError',
        message: 'Policy requireLowercase must be a boolean'
      });
      assert.throws(() => auditPasswordPolicy('validPass1!', { ...basePolicy, requireNumber: null }), {
        name: 'TypeError',
        message: 'Policy requireNumber must be a boolean'
      });
      assert.throws(() => auditPasswordPolicy('validPass1!', { ...basePolicy, requireSymbol: undefined }), {
        name: 'TypeError',
        message: 'Policy requireSymbol must be a boolean'
      });
    });

    it('validates optional maxLength and disallowWhitespace', () => {
      assert.throws(() => auditPasswordPolicy('validPass1!', { ...basePolicy, maxLength: 4 }), {
        name: 'TypeError',
        message: 'Policy maxLength must be an integer greater than or equal to minLength'
      });
      assert.throws(() => auditPasswordPolicy('validPass1!', { ...basePolicy, disallowWhitespace: 'true' }), {
        name: 'TypeError',
        message: 'Policy disallowWhitespace must be a boolean'
      });
    });
  });

  describe('Unicode length measurement', () => {
    it('counts supplementary emoji consistently for length policy checks', () => {
      const policy = { ...basePolicy, minLength: 2, maxLength: 2 };
      const result = auditPasswordPolicy(String.fromCodePoint(0x1f600) + 'a', policy);
      assert.equal(result.checks.find((check) => check.rule === 'minLength').passed, true);
      assert.equal(result.checks.find((check) => check.rule === 'maxLength').passed, true);
    });

    it('counts combining marks as separate Unicode code points', () => {
      const policy = { ...basePolicy, minLength: 2, maxLength: 2 };
      const result = auditPasswordPolicy('e\u0301', policy);
      assert.equal(result.checks.find((check) => check.rule === 'minLength').passed, true);
      assert.equal(result.checks.find((check) => check.rule === 'maxLength').passed, true);
    });
  });

  describe('Policy Rule Enforcement', () => {
    it('passes when all requirements are satisfied', () => {
      const result = auditPasswordPolicy('Passw0rd!2026', basePolicy);
      assert.equal(result.passed, true);
      assert.equal(result.failures.length, 0);
      assert.ok(result.checks.every((c) => c.passed));
    });

    it('detects minLength violation', () => {
      const result = auditPasswordPolicy('Short1!', basePolicy);
      assert.equal(result.passed, false);
      assert.ok(result.failures.some((f) => f.includes('at least 8 code points')));
      const minCheck = result.checks.find((c) => c.rule === 'minLength');
      assert.ok(minCheck);
      assert.equal(minCheck.passed, false);
    });

    it('detects missing uppercase letter', () => {
      const result = auditPasswordPolicy('lowercase123!', basePolicy);
      assert.equal(result.passed, false);
      assert.ok(result.failures.some((f) => f.includes('uppercase')));
      const upperCheck = result.checks.find((c) => c.rule === 'requireUppercase');
      assert.equal(upperCheck.passed, false);
    });

    it('detects missing lowercase letter', () => {
      const result = auditPasswordPolicy('UPPERCASE123!', basePolicy);
      assert.equal(result.passed, false);
      assert.ok(result.failures.some((f) => f.includes('lowercase')));
      const lowerCheck = result.checks.find((c) => c.rule === 'requireLowercase');
      assert.equal(lowerCheck.passed, false);
    });

    it('detects missing number', () => {
      const result = auditPasswordPolicy('NoNumbersHere!', basePolicy);
      assert.equal(result.passed, false);
      assert.ok(result.failures.some((f) => f.includes('number')));
      const numCheck = result.checks.find((c) => c.rule === 'requireNumber');
      assert.equal(numCheck.passed, false);
    });

    it('detects missing symbol', () => {
      const result = auditPasswordPolicy('NoSymbols1234', basePolicy);
      assert.equal(result.passed, false);
      assert.ok(result.failures.some((f) => f.includes('symbol')));
      const symCheck = result.checks.find((c) => c.rule === 'requireSymbol');
      assert.equal(symCheck.passed, false);
    });

    it('enforces maxLength when configured', () => {
      const policyWithMax = { ...basePolicy, maxLength: 10 };
      const valid = auditPasswordPolicy('P@ss1234', policyWithMax);
      assert.equal(valid.passed, true);

      const tooLong = auditPasswordPolicy('Passw0rd!VeryLongString', policyWithMax);
      assert.equal(tooLong.passed, false);
      assert.ok(tooLong.failures.some((f) => f.includes('Exceeds maximum length of 10')));
    });

    it('enforces disallowWhitespace when enabled', () => {
      const policyNoSpace = { ...basePolicy, disallowWhitespace: true };
      const hasSpace = auditPasswordPolicy('Pass 123!word', policyNoSpace);
      assert.equal(hasSpace.passed, false);
      assert.ok(hasSpace.failures.some((f) => f.includes('whitespace')));

      const noSpace = auditPasswordPolicy('Pass123!word', policyNoSpace);
      assert.equal(noSpace.passed, true);
    });
  });

  describe('Privacy & Password Isolation', () => {
    it('does not leak user passwords in failure messages or check outputs', () => {
      const secretPassword = 'fixture-only-input-42!';
      const strictPolicy = {
        minLength: 50,
        requireUppercase: true,
        requireLowercase: true,
        requireNumber: true,
        requireSymbol: true
      };

      const result = auditPasswordPolicy(secretPassword, strictPolicy);
      const serialized = JSON.stringify(result);
      assert.equal(serialized.includes(secretPassword), false, 'Audit result must never contain raw password');
    });
  });
});
