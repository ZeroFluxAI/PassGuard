/**
 * PassGuard Browser Security Diagnostics Module
 *
 * Reports browser capability availability. It does not inspect user storage,
 * assess random output entropy, or establish application-wide privacy behavior.
 *
 * @module security-diagnostics
 */

/**
 * Runs non-invasive browser capability diagnostics.
 *
 * @returns {{ checks: Array<{ id: string, status: 'pass' | 'warning' | 'unsupported', title: string, details: string }> }}
 */
export function runSecurityDiagnostics() {
  const checks = [];
  const cryptoApi = globalThis.crypto;

  let cryptoStatus = 'unsupported';
  let cryptoDetails = 'crypto.getRandomValues() is unavailable in this environment.';
  if (cryptoApi && typeof cryptoApi.getRandomValues === 'function') {
    try {
      const buffer = new Uint8Array(1);
      const returned = cryptoApi.getRandomValues(buffer);
      if (returned === buffer) {
        cryptoStatus = 'pass';
        cryptoDetails = 'crypto.getRandomValues() is available and callable. This check does not assess entropy quality.';
      } else {
        cryptoStatus = 'warning';
        cryptoDetails = 'crypto.getRandomValues() did not return the supplied typed array as specified.';
      }
    } catch {
      cryptoStatus = 'warning';
      cryptoDetails = 'crypto.getRandomValues() is present but could not be called.';
    }
  }
  checks.push({ id: 'web-crypto', status: cryptoStatus, title: 'Web Crypto random API', details: cryptoDetails });

  let subtleStatus = 'unsupported';
  let subtleDetails = 'SubtleCrypto digest is unavailable in this environment.';
  try {
    if (cryptoApi?.subtle && typeof cryptoApi.subtle.digest === 'function') {
      subtleStatus = 'pass';
      subtleDetails = 'SubtleCrypto digest is available.';
    }
  } catch {
    subtleStatus = 'warning';
    subtleDetails = 'SubtleCrypto capability could not be inspected.';
  }
  checks.push({ id: 'subtle-crypto', status: subtleStatus, title: 'SubtleCrypto API', details: subtleDetails });

  let contextStatus = 'unsupported';
  let contextDetails = 'Secure-context status is not exposed in this environment.';
  if (typeof globalThis.isSecureContext === 'boolean') {
    contextStatus = globalThis.isSecureContext ? 'pass' : 'warning';
    contextDetails = globalThis.isSecureContext
      ? 'The browser reports a secure context.'
      : 'The browser reports a non-secure context.';
  }
  checks.push({ id: 'secure-context', status: contextStatus, title: 'Secure context', details: contextDetails });

  checks.push({
    id: 'storage-isolation',
    status: 'unsupported',
    title: 'Password persistence behavior',
    details: 'This capability check does not inspect browser storage and cannot determine whether application code persists passwords.'
  });

  let clipboardStatus = 'unsupported';
  let clipboardDetails = 'Async Clipboard writeText is unavailable in this environment.';
  try {
    if (typeof globalThis.navigator?.clipboard?.writeText === 'function') {
      clipboardStatus = 'pass';
      clipboardDetails = 'Async Clipboard writeText is available; this check does not verify permission or call behavior.';
    }
  } catch {
    clipboardStatus = 'warning';
    clipboardDetails = 'Async Clipboard capability could not be inspected.';
  }
  checks.push({ id: 'clipboard-security', status: clipboardStatus, title: 'Async Clipboard API', details: clipboardDetails });

  checks.push({
    id: 'local-processing',
    status: 'unsupported',
    title: 'Application data flow',
    details: 'A capability check cannot establish application-wide data flow or prove that passwords are never transmitted.'
  });

  return { checks };
}
