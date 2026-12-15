# PassGuard v2.0 Release Checklist

This checklist is for the final release review. Completing automated checks does not replace manual security, browser, and accessibility review.

## Automated verification

- [ ] Run `npm ci` from a clean checkout.
- [ ] Run `npm test`; record the exact passing test count.
- [ ] Run `npm run lint`.
- [ ] Run `npm run build`.
- [ ] Run `npm run test:e2e`; record the exact passing browser-test count.
- [ ] Run `npm audit --audit-level=high` and review any findings.
- [ ] Confirm the matching GitHub Actions run is completed successfully for the exact release candidate commit.
- [ ] Inspect the production `dist/` output and verify that no test fixtures, secrets, or development-only files are included.

## Manual functional review

- [ ] Test password, passphrase, PIN, and bulk generation.
- [ ] Test analyzer, candidate comparison, policy audit, and policy simulator with synthetic values only.
- [ ] Verify breach checking requires explicit consent, clears its input, and reports its corpus limitations.
- [ ] Verify hashing, PBKDF2, and AES-GCM demonstrations with non-sensitive sample data.
- [ ] Verify JSON audit export and browser Print / Save as PDF output.
- [ ] Verify URL inspection does not navigate to or request submitted destinations.
- [ ] Verify guessing-cost results are labeled as theoretical and assumption-dependent.
- [ ] Complete the learning quiz and confirm reset behavior.
- [ ] Test dark and light themes, keyboard-only navigation, reduced motion, mobile layouts, and browser zoom.

## Security and privacy review

- [ ] Review the threat model and security documentation against the actual implementation.
- [ ] Confirm no password values are sent to application analytics, persisted, or written to console output.
- [ ] Confirm the only password-related network operation is the explicitly consented Pwned Passwords range lookup.
- [ ] Review Content Security Policy behavior in production and configure hosting-layer headers where supported.
- [ ] Review URL-inspector false positives and false negatives; do not present its heuristic output as a reputation verdict.
- [ ] Review passphrase word-list provenance, license, size, and selection assumptions.
- [ ] Review dependency changes and the generated production bundle.
- [ ] Record unresolved limitations; do not describe automated tests as proof of security.

## Release administration

- [ ] Confirm PR #3 has been reviewed and approved.
- [ ] Obtain explicit approval before merging the pull request.
- [ ] Confirm package metadata and changelog match the approved release version.
- [ ] Confirm GitHub Pages deployment and production smoke tests.
- [ ] Obtain explicit approval before creating and publishing the v2.0.0 release/tag.

## Deliberately excluded

A persistent password vault is not part of this release candidate. It requires a separate threat model, key derivation and recovery design, secure storage review, and independent assessment before implementation.
