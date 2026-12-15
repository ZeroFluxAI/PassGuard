# PassGuard Architecture

## Overview

PassGuard is a browser-based application built with HTML, CSS, and vanilla JavaScript ES modules. Vite provides local development and production builds. Application functionality runs in the browser without an application backend.

## Application components

### Application entry point
- index.html: document structure and accessible landmarks.
- src/main.js: application initialization and user-interface integration.
- src/theme.js: session-only dark/light theme control and skip navigation.
- src/policy-presets.js: editable starter templates for the policy auditor.
- src/styles/main.css: primary application presentation.
- src/styles/theme.css: light-theme overrides and generated-value controls.

### Functional modules
- password-generator.js: configurable password generation, including ambiguous-character and user-defined exclusions.
- password-batch-generator.js: bounded distinct-password batch generation using the password generator.
- passphrase-generator.js: configurable passphrase generation without repeated words.
- passphrase-word-list.js: bundled EFF long wordlist (7,776 unique entries).
- password-analyzer.js: local heuristic strength analysis, structural checks, and a transparent score-contribution breakdown.
- password-candidate-comparison.js: ranks 2-5 candidate summaries without returning candidate values.
- password-patterns.js: focused detection of keyboard-row runs, date-like sequences, and repeated multi-character blocks.
- policy-auditor.js: password policy evaluation.
- password-security-audit.js: combines local heuristic strength and policy summaries without returning password values.
- policy-simulator.js: evaluates 2-5 candidates against one policy and returns summary-only compliance and rule-coverage results.
- breach-checker.js: performs an explicit, opt-in Pwned Passwords range lookup; hashes locally and compares response suffixes locally.
- secure-random.js: secure random selection utilities.
- security-diagnostics.js: browser capability diagnostics.
- crypto-lab.js: browser-native SHA-2 digests, PBKDF2 key derivation, and AES-256-GCM encryption/decryption for educational demonstrations.

- security-learning.js: bundles introductory cybersecurity lessons' quiz questions and grades local answers without persistence.
- guessing-cost-simulator.js: computes theoretical exhaustive-search space and illustrative guess-time estimates without attempting guesses.
- url-inspector.js: parses HTTP/HTTPS URLs locally and returns hostname-only summaries with heuristic phishing-awareness indicators; it performs no network requests.

### Quality assurance
- Vitest: unit and module tests.
- Playwright: browser-level and end-to-end tests.
- ESLint: static code analysis.
- GitHub Actions: automated unit tests, lint, production build, and browser tests.

## Security design
- Use crypto.getRandomValues() for security-sensitive random selection.
- Use rejection sampling where unbiased bounded selection is required.
- Fail closed if secure randomness is unavailable.
- Do not use Math.random() for password generation.
- Avoid intentionally transmitting, persisting, or logging password values.
- Use safe DOM APIs and textContent for user-derived text.
- Clipboard access is explicit and user initiated; copied values are then subject to operating-system clipboard behavior.
- Keep heuristic strength analysis separate from policy compliance.
- Candidate comparison and policy simulation return summary metadata only; neither includes submitted candidate strings.
- Policy simulation reuses the policy auditor so single-candidate and multi-candidate checks share the same rule implementation.

## Build and verification

Development: npm run dev

Production build: npm run build

Unit tests: npm test

Lint: npm run lint

Browser tests: npm run test:e2e

See SECURITY.md and THREAT_MODEL.md for the boundaries of the application's security and privacy claims.
