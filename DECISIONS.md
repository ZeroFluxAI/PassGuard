# Technical Decisions

## Initial decisions

1. Use vanilla JavaScript ES modules.
2. Use Vite for development and production builds.
3. Use Vitest for unit testing.
4. Use Playwright for browser testing.
5. Keep all password processing client-side.
6. Do not introduce a backend.
7. Use Web Crypto API for security-sensitive randomness.
8. Use Git branches for independent development.
9. Codex owns application integration.
10. Antigravity independently audits security.

## Change management

Every significant architecture change must include:
- Decision.
- Reason.
- Alternatives considered.
- Security implications.
- Affected modules.
- Approval status.

## Decision: Shared module interface contract

Date: 2026-11-20

The project will use the shared JavaScript interfaces documented in INTERFACES.md.
Codex and Antigravity must follow those interfaces when implementing their assigned modules.
Any interface changes require prior documentation and agreement from both agents.


## Decision: Password length is measured in Unicode code points

Date: 2026-11-20

- **Decision**: Analyzer output length and policy `minLength`/`maxLength` use Unicode code points, counted with ECMAScript string iteration. Combining marks count as separate code points; grapheme clusters are not counted.
- **Reason**: This gives consistent counts across analysis and policy checks and avoids counting a supplementary-plane emoji as two UTF-16 code units.
- **Alternatives considered**: UTF-16 code units (rejected because emoji count twice); grapheme clusters (rejected because segmentation behavior requires additional runtime assumptions).
- **Security implications**: This changes displayed and audited lengths for some Unicode input. It does not change input bytes or normalize passwords.
- **Affected modules**: `src/modules/password-analyzer.js`, `src/modules/policy-auditor.js`, `INTERFACES.md`.
- **Approval status**: Approved by the task owner and ratified with comments by Antigravity; review comments were resolved before UI integration.

## Decision: Diagnostics report capabilities, not application guarantees

Date: 2026-11-20

- **Decision**: Diagnostics may probe API availability/callability, but must not inspect existing storage or claim entropy quality or application-wide privacy. Storage behavior and local-only data flow are reported as `unsupported` because this module cannot verify them non-invasively.
- **Reason**: Presence of a browser capability does not establish its security quality or the behavior of the full application.
- **Alternatives considered**: Inspecting credential-like storage keys (rejected as unrelated user-data inspection and insufficient evidence); random-output sampling (rejected as an entropy quality test).
- **Security implications**: Diagnostic results are narrower and avoid implying verification that did not occur.
- **Affected modules**: `src/modules/security-diagnostics.js`, its tests, `INTERFACES.md`.
- **Approval status**: Approved by the task owner in the corrective phase request.


## Decision: Secure password and passphrase generation

Date: 2026-11-20

- **Decision**: Both generators use a shared internal 32-bit rejection-sampling helper over `crypto.getRandomValues()`. It rejects out-of-range samples, has a bounded retry count, and fails closed when secure randomness is unavailable or errors. There is no insecure fallback.
- **Password generation**: Validate all options, choose one character from each enabled class, fill the requested length from the combined enabled pool, then Fisher-Yates shuffle with the same unbiased selection helper. The optional ambiguous-character filter removes `I`, `l`, `1`, `O`, `0`, and `|`.
- **Passphrase generation**: Select independently with replacement from a bundled 256-entry local word list. Optional capitalization affects each selected word. Optional number appends a uniformly selected four-digit suffix. The default UI count is eight words; duplicates are possible.
- **Reason**: Rejection sampling avoids modulo bias while keeping the implementation small, dependency-free, and testable. A bounded retry count prevents a broken randomness provider from hanging generation.
- **Alternatives considered**: `Math.random()` (rejected as insecure); direct modulo of random values (rejected because it biases some outcomes); remote word list (rejected because generation must stay local).
- **Security implications**: Generated values are displayed only in page memory and are not logged, persisted, or transmitted by application code. A 256-word list and variable word counts do not make every generated phrase equally strong; the app makes no unbreakable-password claim.
- **Affected modules**: `src/modules/secure-random.js`, `src/modules/password-generator.js`, `src/modules/passphrase-generator.js`, `src/modules/passphrase-word-list.js`, application UI, tests, `README.md`, and `SECURITY.md`.
- **Approval status**: Authorized by the project owner in the generator feature request; existing interface contract v1.1 is unchanged.
