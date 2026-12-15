import { describe, it, vi } from 'vitest';
import assert from 'node:assert/strict';
import { analyzePassword } from '../../src/modules/password-analyzer.js';
import { auditPasswordPolicy } from '../../src/modules/policy-auditor.js';
import { runSecurityDiagnostics } from '../../src/modules/security-diagnostics.js';
import { inspectUrl } from '../../src/modules/url-inspector.js';
import { estimateGuessingCost } from '../../src/modules/guessing-cost-simulator.js';
import { gradeSecurityQuiz, SECURITY_QUIZ_QUESTIONS } from '../../src/modules/security-learning.js';

const fixturePassword = 'fixture-only-input-42!';
const fixturePolicy = {
  minLength: 12,
  requireUppercase: true,
  requireLowercase: true,
  requireNumber: true,
  requireSymbol: true
};

function exerciseModules() {
  analyzePassword(fixturePassword);
  auditPasswordPolicy(fixturePassword, fixturePolicy);
  runSecurityDiagnostics();
  inspectUrl('https://example.com/synthetic?token=not-a-secret');
  estimateGuessingCost({ length: 12, characterPoolSize: 94, guessesPerSecond: 1000000 });
  gradeSecurityQuiz(SECURITY_QUIZ_QUESTIONS.map((question) => question.correctIndex));
}

describe('PassGuard security and privacy module checks', () => {
  it('does not call fetch, XMLHttpRequest, WebSocket, or sendBeacon', () => {
    const fetchMock = vi.fn();
    const xhrMock = vi.fn();
    const webSocketMock = vi.fn();
    const sendBeaconMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    vi.stubGlobal('XMLHttpRequest', xhrMock);
    vi.stubGlobal('WebSocket', webSocketMock);
    vi.stubGlobal('navigator', { sendBeacon: sendBeaconMock, clipboard: { writeText: vi.fn() } });
    try {
      exerciseModules();
      assert.equal(fetchMock.mock.calls.length, 0);
      assert.equal(xhrMock.mock.calls.length, 0);
      assert.equal(webSocketMock.mock.calls.length, 0);
      assert.equal(sendBeaconMock.mock.calls.length, 0);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('does not pass the supplied input to console methods', () => {
    const methods = ['log', 'warn', 'error', 'info', 'debug'];
    const spies = methods.map((method) => vi.spyOn(console, method).mockImplementation(() => {}));
    try {
      exerciseModules();
      for (const spy of spies) {
        assert.equal(spy.mock.calls.length, 0);
      }
    } finally {
      vi.restoreAllMocks();
    }
  });

  it('does not access Web Storage, cookies, or IndexedDB', () => {
    let accesses = 0;
    const forbiddenStorage = new Proxy({}, {
      get() { accesses += 1; throw new Error('storage read'); },
      set() { accesses += 1; throw new Error('storage write'); },
      has() { accesses += 1; throw new Error('storage check'); }
    });
    vi.stubGlobal('localStorage', forbiddenStorage);
    vi.stubGlobal('sessionStorage', forbiddenStorage);
    vi.stubGlobal('indexedDB', forbiddenStorage);
    const documentStub = {};
    Object.defineProperty(documentStub, 'cookie', {
      get() { accesses += 1; throw new Error('cookie read'); },
      set() { accesses += 1; throw new Error('cookie write'); }
    });
    vi.stubGlobal('document', documentStub);
    try {
      exerciseModules();
      assert.equal(accesses, 0);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('does not mutate the input password or policy object', () => {
    const password = fixturePassword;
    const policy = Object.freeze({ ...fixturePolicy });
    analyzePassword(password);
    auditPasswordPolicy(password, policy);
    assert.equal(password === fixturePassword, true);
    assert.deepEqual(policy, fixturePolicy);
  });

  it('handles long patterned inputs within the regression time bound', () => {
    const patterns = [
      'a'.repeat(2000),
      '1'.repeat(2000),
      '!@#$%^&*()'.repeat(200),
      'a1B!'.repeat(500),
      'Aa'.repeat(1000) + '1'
    ];
    for (const pattern of patterns) {
      const started = performance.now();
      analyzePassword(pattern);
      assert.ok(performance.now() - started < 100);
    }
  });
});
