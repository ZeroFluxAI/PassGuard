import { describe, it } from 'vitest';
import assert from 'node:assert/strict';
import { analyzePassword } from '../../src/modules/password-analyzer.js';

describe('Password Analyzer Module', () => {
  describe('Input Validation & Error Handling', () => {
    it('throws TypeError if password is not a string', () => {
      assert.throws(() => analyzePassword(null), {
        name: 'TypeError',
        message: 'Password must be a string'
      });
      assert.throws(() => analyzePassword(undefined), {
        name: 'TypeError',
        message: 'Password must be a string'
      });
      assert.throws(() => analyzePassword(12345), {
        name: 'TypeError',
        message: 'Password must be a string'
      });
      assert.throws(() => analyzePassword({}), {
        name: 'TypeError',
        message: 'Password must be a string'
      });
      assert.throws(() => analyzePassword(['password']), {
        name: 'TypeError',
        message: 'Password must be a string'
      });
      assert.throws(() => analyzePassword(true), {
        name: 'TypeError',
        message: 'Password must be a string'
      });
    });

    it('handles empty string correctly as very-weak with score 0', () => {
      const result = analyzePassword('');
      assert.equal(result.score, 0);
      assert.equal(result.strength, 'very-weak');
      assert.equal(result.length, 0);
      assert.deepEqual(result.characterClasses, {
        lowercase: false,
        uppercase: false,
        numbers: false,
        symbols: false
      });
      assert.ok(result.warnings.length > 0);
      assert.ok(result.warnings.some((w) => w.toLowerCase().includes('empty')));
      assert.ok(result.feedback.length > 0);
    });
  });

  describe('Character Class Detection', () => {
    it('accurately identifies character categories', () => {
      const resOnlyLower = analyzePassword('abcdef');
      assert.deepEqual(resOnlyLower.characterClasses, {
        lowercase: true,
        uppercase: false,
        numbers: false,
        symbols: false
      });

      const resOnlyUpper = analyzePassword('ABCDEF');
      assert.deepEqual(resOnlyUpper.characterClasses, {
        lowercase: false,
        uppercase: true,
        numbers: false,
        symbols: false
      });

      const resOnlyNumbers = analyzePassword('123456');
      assert.deepEqual(resOnlyNumbers.characterClasses, {
        lowercase: false,
        uppercase: false,
        numbers: true,
        symbols: false
      });

      const resOnlySymbols = analyzePassword('!@#$%^');
      assert.deepEqual(resOnlySymbols.characterClasses, {
        lowercase: false,
        uppercase: false,
        numbers: false,
        symbols: true
      });

      const resAll = analyzePassword('Aa1!Bb2@Cc3#');
      assert.deepEqual(resAll.characterClasses, {
        lowercase: true,
        uppercase: true,
        numbers: true,
        symbols: true
      });
    });
  });

  describe('Common Weak Passwords and Patterns', () => {
    it('flags and heavily penalizes exact common passwords', () => {
      const commonWords = ['password', '123456', 'qwerty', 'admin', 'welcome', 'letmein'];
      for (const word of commonWords) {
        const result = analyzePassword(word);
        assert.ok(result.score <= 15, 'Common-password score should be at most 15');
        assert.equal(result.strength, 'very-weak');
        assert.ok(
          result.warnings.some((w) => w.includes('commonly used') || w.includes('predictable')),
          'Expected a common-password warning'
        );
      }
    });

    it('detects and penalizes leetspeak substitutions of common passwords', () => {
      const leetVariants = ['p@ssw0rd', 'P@ssw0rd!', 'adm!n', 'qw3rty'];
      for (const variant of leetVariants) {
        const result = analyzePassword(variant);
        assert.ok(
          result.warnings.some((w) => w.toLowerCase().includes('leetspeak') || w.toLowerCase().includes('commonly used')),
          'Expected a predictable-password warning'
        );
      }
    });

    it('detects and penalizes single character repetition', () => {
      const rep = analyzePassword('aaaaaaaaaaaa');
      assert.ok(rep.score <= 15);
      assert.equal(rep.strength, 'very-weak');
      assert.ok(rep.warnings.some((w) => w.includes('single character')));
    });

    it('detects and penalizes sequential numbers and alphabet', () => {
      const seq1 = analyzePassword('12345678');
      assert.ok(seq1.warnings.some((w) => w.includes('sequential') || w.includes('commonly used')));

      const seq2 = analyzePassword('abcdefgh');
      assert.ok(seq2.warnings.some((w) => w.includes('sequential')));
    });

    it('detects and penalizes keyboard walks', () => {
      const kb = analyzePassword('qwertyyuio');
      assert.ok(kb.warnings.some((w) => w.includes('keyboard') || w.includes('sequential')));
    });
  });

  describe('Score & Strength Classification', () => {
    it('always bounds score strictly between 0 and 100', () => {
      const testCases = [
        '',
        'a',
        'short',
        'somewhatlongerpassword',
        'Correct-Horse-Battery-Staple-2026!',
        'x'.repeat(1000),
        'P@$$w0rd!#%^&*()1234567890abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
      ];

      for (const tc of testCases) {
        const result = analyzePassword(tc);
        assert.ok(result.score >= 0 && result.score <= 100, 'Score must remain within the documented range');
        assert.ok(['very-weak', 'weak', 'moderate', 'strong', 'very-strong'].includes(result.strength));
      }
    });

    it('ranks long, high-entropy passwords as strong or very-strong', () => {
      const strongPass = 'kP9#mX2$vL8!qZ4@wR7*';
      const result = analyzePassword(strongPass);
      assert.ok(result.score >= 80, 'Expected strong score for synthetic test input');
      assert.equal(result.strength, 'very-strong');
      assert.equal(result.warnings.length, 0);
    });

    it('returns an explainable score breakdown whose final score matches the result', () => {
      const result = analyzePassword('kP9#mX2$vL8!qZ4@wR7*');
      const breakdown = result.scoreBreakdown;
      assert.equal(breakdown.finalScore, result.score);
      const deductions = breakdown.penalties.reduce((total, item) => total + item.points, 0);
      assert.equal(
        breakdown.subtotal,
        breakdown.lengthPoints + breakdown.characterClassPoints + breakdown.lengthBonusPoints - deductions
      );
      assert.equal(breakdown.cap, null);
      assert.ok(breakdown.lengthPoints > 0);
      assert.ok(breakdown.characterClassPoints > 0);
      assert.deepEqual(breakdown.penalties, []);
    });

    it('explains penalties and hard caps for a predictable password', () => {
      const result = analyzePassword('Password123');
      assert.equal(result.scoreBreakdown.cap, 15);
      assert.equal(result.scoreBreakdown.finalScore, result.score);
      assert.ok(result.scoreBreakdown.penalties.some((item) => item.reason.includes('trailing digits')));
    });

    it('returns a zeroed breakdown for an empty password', () => {
      const result = analyzePassword('');
      assert.deepEqual(result.scoreBreakdown, {
        lengthPoints: 0,
        characterClassPoints: 0,
        lengthBonusPoints: 0,
        penalties: [],
        subtotal: 0,
        cap: null,
        finalScore: 0
      });
    });

    it('provides constructive feedback and advice', () => {
      const weak = analyzePassword('short');
      assert.ok(weak.feedback.length > 0);
      assert.ok(weak.feedback.some((f) => f.includes('length')));
      assert.ok(weak.feedback.some((f) => f.includes('uppercase')));
      assert.ok(weak.feedback.some((f) => f.includes('passphrase')));
    });
  });

  describe('Unicode length measurement', () => {
    it('counts supplementary emoji as one Unicode code point', () => {
      const result = analyzePassword(String.fromCodePoint(0x1f600) + 'a');
      assert.equal(result.length, 2);
    });

    it('counts combining marks as separate Unicode code points', () => {
      const result = analyzePassword('e\u0301');
      assert.equal(result.length, 2);
    });

    it('detects repeated supplementary characters as repeated code points', () => {
      const repeatedEmoji = String.fromCodePoint(0x1f600).repeat(3);
      const result = analyzePassword(repeatedEmoji);
      assert.ok(result.warnings.some((warning) => warning.includes('Repeating a single character')));
    });
  });

  describe('Edge Cases and Large Inputs', () => {
    it('handles unicode characters safely', () => {
      const unicodePass = '🛡️PassGuard🔐2026🌟';
      const result = analyzePassword(unicodePass);
      assert.ok(result.length > 0);
      assert.ok(result.characterClasses.symbols);
      assert.ok(result.score > 40);
    });

    it('processes extremely long passwords without buffer overflow or freeze', () => {
      const longPass = 'A1!b2@C3#d4$' + 'x'.repeat(5000);
      const startTime = performance.now();
      const result = analyzePassword(longPass);
      const elapsed = performance.now() - startTime;

      assert.equal(result.length, [...longPass].length);
      assert.ok(elapsed < 200, `Processing took ${elapsed}ms, should be < 200ms`);
      assert.ok(result.score >= 0 && result.score <= 100);
    });
  });
});
