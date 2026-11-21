import { describe, it, vi } from 'vitest';
import assert from 'node:assert/strict';
import { runSecurityDiagnostics } from '../../src/modules/security-diagnostics.js';

const checkById = (checks, id) => checks.find((check) => check.id === id);

describe('Browser Security Diagnostics Module', () => {
  it('returns structure matching INTERFACES.md specification', () => {
    const diagnostics = runSecurityDiagnostics();
    assert.ok(typeof diagnostics === 'object' && diagnostics !== null);
    assert.ok(Array.isArray(diagnostics.checks));
    assert.ok(diagnostics.checks.length >= 5);
    const validStatuses = new Set(['pass', 'warning', 'unsupported']);
    for (const check of diagnostics.checks) {
      assert.ok(typeof check.id === 'string' && check.id.length > 0);
      assert.ok(validStatuses.has(check.status));
      assert.ok(typeof check.title === 'string' && check.title.length > 0);
      assert.ok(typeof check.details === 'string' && check.details.length > 0);
    }
  });

  it('contains the established security check IDs', () => {
    const ids = new Set(runSecurityDiagnostics().checks.map((check) => check.id));
    for (const id of ['web-crypto', 'subtle-crypto', 'secure-context', 'storage-isolation', 'clipboard-security', 'local-processing']) {
      assert.ok(ids.has(id));
    }
  });

  it('reports getRandomValues callability without assessing entropy quality', () => {
    const getRandomValues = vi.fn((buffer) => buffer);
    vi.stubGlobal('crypto', { getRandomValues });
    try {
      const check = checkById(runSecurityDiagnostics().checks, 'web-crypto');
      assert.equal(check.status, 'pass');
      assert.match(check.details, /does not assess entropy quality/i);
      assert.equal(getRandomValues.mock.calls.length, 1);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('reports a present but failing getRandomValues implementation as a warning', () => {
    vi.stubGlobal('crypto', { getRandomValues: () => { throw new Error('synthetic failure'); } });
    try {
      assert.equal(checkById(runSecurityDiagnostics().checks, 'web-crypto').status, 'warning');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('marks storage and application-wide privacy as unverifiable without inspecting storage', () => {
    let storageReads = 0;
    const trap = new Proxy({}, { get() { storageReads += 1; throw new Error('storage access'); } });
    vi.stubGlobal('localStorage', trap);
    vi.stubGlobal('sessionStorage', trap);
    try {
      const checks = runSecurityDiagnostics().checks;
      assert.equal(checkById(checks, 'storage-isolation').status, 'unsupported');
      assert.equal(checkById(checks, 'local-processing').status, 'unsupported');
      assert.equal(storageReads, 0);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('marks secure-context status unsupported when the browser does not expose it', () => {
    vi.stubGlobal('isSecureContext', undefined);
    try {
      assert.equal(checkById(runSecurityDiagnostics().checks, 'secure-context').status, 'unsupported');
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
