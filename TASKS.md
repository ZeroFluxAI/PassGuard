# PassGuard Development Tasks

## Codex ownership — branch codex/generator

C01: Establish Vite project and application structure.
C02: Build responsive application shell and navigation.
C03: Implement secure password generation.
C04: Implement secure passphrase generation.
C05: Integrate modules into the application.
C06: Implement production build and application documentation.

## Antigravity ownership — branch antigravity/auditor

A01: Independently analyse architecture and security assumptions.
A02: Implement local password strength analysis.
A03: Implement password policy auditing.
A04: Implement browser security diagnostics.
A05: Develop independent security and privacy tests.
A06: Conduct final security audit.

## Shared contracts

Agree on module interfaces before implementation.

Required interfaces:

generatePassword(options)
generatePassphrase(options)
analyzePassword(password)
auditPasswordPolicy(password, policy)

## Integration sequence

1. Both agents read the shared specifications.
2. Both confirm their assigned responsibilities.
3. Both agree on interfaces.
4. Codex and Antigravity develop independently.
5. Each commits to its own branch.
6. The owner reviews both handoff reports.
7. The owner merges changes into main.
8. Run the complete test suite and production build.
9. Resolve all integration failures.
10. Complete final independent security review.

## Status

Initial task baseline; current progress and verification are recorded in the phase entries below.


## Codex corrective phase ? 2026-11-20

- [x] Corrected diagnostics to test API callability only and label storage/application data-flow conditions unsupported when they cannot be verified without inspecting user data.
- [x] Converted the 36 inherited auditor test scenarios to Vitest and retained them; added 6 diagnostic and Unicode cases.
- [x] Added module-scope privacy checks for `fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`, Web Storage, cookies, and IndexedDB. These tests do not claim application-wide behavior before UI integration.
- [x] Standardized analyzer and policy length as Unicode code points; updated `INTERFACES.md` to v1.1.
- **Verification**: 42 Vitest tests passed; production build passed; ESLint passed.
- **Status**: Antigravity returned RATIFIED WITH COMMENTS; the Unicode contract and regex comments were resolved before UI integration.


## Codex UI integration phase - 2026-11-20

- [x] Added separate password analysis, editable policy audit, and browser diagnostics sections to the Vite application shell.
- [x] Rendered user-derived results with DOM text nodes and `textContent`; no password result is echoed.
- [x] Added Playwright coverage for all three sections and browser-level network, storage, and console counters.
- **Verification**: Vitest 43 passed; lint passed; production build passed; all 4 Playwright browser tests passed with the cached Playwright Chromium runtime.
- **Limitations**: Browser/extension password managers and browsers other than the tested Chromium runtime are outside the completed storage instrumentation run.
- **Status**: UI integration is committed on `codex/generator`; not merged into `main`.


## Final browser verification - 2026-11-20

- Playwright 1.65.1 required Chromium revision 1255; its matching Chromium and headless-shell executables were found in the local Playwright cache. No additional browser download was performed.
- **Result at that phase**: 4 Playwright tests passed, including all three tool sections and privacy instrumentation.
- **Final suite**: 43 Vitest tests passed; ESLint passed; production build passed.
- No code changes were needed for the final verification phase.


## Release preparation - 2026-11-20

- [x] Added README setup/test instructions and security scope documentation.
- [x] Reviewed mobile, tablet, and desktop layouts in Playwright at 390 px, 768 px, and 1440 px; no horizontal overflow or visible layout defect found.
- [x] Final unit tests, browser tests, lint, and production build results recorded in the release handoff.
- **Results**: Vitest 43 passed; Playwright 5 passed; ESLint passed; production build passed.
- **Status**: Release candidate prepared for final review; not merged into `main`.


## Release verification detail - 2026-11-20

- **Vitest**: 4 files, 43 tests passed.
- **Playwright**: 5 tests passed, including the 3 tool flows, browser privacy instrumentation, and responsive measurements at 390 px, 768 px, and 1440 px. No document-width overflow was observed.
- **ESLint**: passed.
- **Production build**: passed with Vite 8.3.8.
- Screenshot review found no verified UI defect requiring an application functionality change.

## Generator feature - 2026-11-20

- [x] Added configurable password generation (8–128 characters, selected character classes, optional ambiguous-character exclusion) using Web Crypto and rejection sampling.
- [x] Added configurable passphrase generation (3–10 words, local 256-word list, separator, capitalization, optional four-digit suffix).
- [x] Both generators fail closed when secure randomness is unavailable; generation uses no `Math.random()` fallback and does not intentionally persist, log, or transmit values.
- [x] Added generator unit tests, Playwright flow/failure/privacy coverage, and responsive checks at 390 px, 768 px, and 1440 px.
- [x] Updated README and SECURITY.md with setup, evidence scope, and limitations.
- **Verification**: Vitest 7 files / 66 tests passed; Playwright 8 passed; ESLint passed; production build passed with Vite 8.3.8 (12 modules transformed); `git diff --check` passed.
- **Limitations**: Playwright evidence is limited to the installed Chromium runtime and tested workflows. The 256-word list samples with replacement; duplicate words can occur and short phrases have a smaller choice space. Unicode code points are counted; combining marks count separately.
- **Status**: Implemented on `codex/generator`; not merged into `main`.

## Future improvements

- [ ] Revisit short passphrases: the bundled 256-word list samples with replacement, so duplicate words are possible and the 3-word minimum has a limited choice space. Consider a larger independently reviewed word list and clearly communicating phrase strength limitations.

## Final integration verification - 2026-11-20

- **Merge commit**: `8fba49a180017cc85162d88df2430b7f63729e51` (`merge: integrate reviewed PassGuard generator branch`); parents are main `75a18d73b534d686dc03b15a73157aa6e8a60717` and generator `393655c366df4247a455390fd6dd77d41bcbf209`.
- **Vitest**: 7 files, 66 tests passed.
- **Playwright**: all 8 tests passed, including generators, fail-closed behavior, privacy probes, and responsive layouts.
- **ESLint**: passed.
- **Production build**: passed with Vite 8.3.8; 12 modules transformed.
- Initial test/lint invocation could not locate executables because dependencies were not installed in the main worktree. `npm ci` installed locked dependencies (118 packages audited; 0 vulnerabilities); all checks above then passed.
- **Roadmap**: added an open improvement to review short-passphrase choice space and the 256-word replacement-sampling limitation.
- **Integration status**: main contains the reviewed generator history through the no-fast-forward merge; no force-push or history rewrite was used. Auditor and generator branch refs were left unchanged.
