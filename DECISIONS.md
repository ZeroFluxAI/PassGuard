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
