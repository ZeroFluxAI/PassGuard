# PassGuard

**A browser-based cybersecurity laboratory for password security, phishing awareness, cryptography education, and practical security learning.**

PassGuard brings password generation, passphrase generation, numeric PIN generation, heuristic password analysis, configurable policy auditing, and browser capability diagnostics together in one browser-based application. Password generation, analysis, and policy tools run locally in the page; an optional, explicitly consented breach lookup contacts Have I Been Pwned. The project has no application backend.

[![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-yellow?logo=javascript)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Vite](https://img.shields.io/badge/Built_with-Vite-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](LICENSE)
[![Quality checks](https://github.com/ZeroFluxAI/PassGuard/actions/workflows/quality.yml/badge.svg)](https://github.com/ZeroFluxAI/PassGuard/actions/workflows/quality.yml)

## Features

### Password generator
- Configurable length from 8 to 128 characters.
- Selectable uppercase, lowercase, numeric, and symbol classes.
- Optional exclusion of ambiguous characters and up to 64 user-selected characters.
- Stops safely if exclusions empty any selected character class.
- Uses Web Crypto random values and rejection sampling for bounded selection.
- Fails closed when secure randomness is unavailable or fails.

### Bulk password generation
- Generates 1-10 distinct passwords using the active password-generator settings.
- Discards duplicate candidates and retries within a bounded attempt budget.
- Provides individual and batch clipboard controls; clipboard contents remain under operating-system control.

### Passphrase generator
- Generates configurable phrases containing 6-10 words.
- Uses the EFF long wordlist with 7,776 unique entries, bundled locally under its attribution license.
- Selects distinct words without replacement using a partial Fisher-Yates shuffle.
- Supports configurable separators, capitalization, and an optional four-digit suffix.
- EFF recommends at least six words from its long list; PassGuard enforces a six-word minimum. See the choice-space assumptions in SECURITY.md and attribution in THIRD_PARTY_NOTICES.md.

### Numeric PIN generator
- Generates 4-12 digit PINs using Web Crypto random selection.
- Preserves leading zeroes by returning the PIN as a string.
- PINs have a smaller search space than long passwords and should only be used where the service supports and protects PIN authentication.

### Password analysis
- Local heuristic review of length, character classes, common-password patterns, repetition, keyboard-row runs, sequences, date-like patterns, and repeated multi-character blocks.
- Actionable warnings and suggestions.
- Displays an explainable breakdown of heuristic points, penalties, and hard caps.
- The score is not a mathematical entropy measurement or a security guarantee.

### Password candidate comparison
- Compares 2-5 newline-separated candidates using the existing local heuristic analyzer.
- Provides a clear control that removes both candidate input and rendered summaries.
- Ranks candidates by score while preserving input order for ties.
- Reports only candidate numbers, scores, lengths, warnings, and suggestions; candidate values are not included in comparison results.
- Exact duplicate candidates are identified. Scores remain heuristic and do not establish breach status or account safety.

### Password policy auditor
- Audits passwords against editable length and character requirements.
- Supports an optional maximum length and whitespace rule.
- Includes editable starter templates for long passphrases and mixed-character compatibility.
- Reports policy compliance separately from password strength.

### Password policy simulator
- Compares 2-5 newline-separated test candidates against the currently configured policy.
- Reports per-candidate compliance, failed-rule explanations, duplicate positions, and aggregate rule coverage without echoing candidate values.
- Provides a clear control that removes both candidate input and rendered summaries.
- Blank lines are ignored. Candidate text remains in the textarea until explicitly cleared or the page is left; use synthetic examples, not real account passwords.

### Personal password security audit

The audit summary can be exported as a versioned JSON file. The export uses explicit allowlists at both the top level and nested report objects, excluding the submitted password and unexpected properties throughout the report.
- Combines the local heuristic strength analyzer and currently configured policy into one summary-only report.
- Shows strength score/category, Unicode code-point length, policy pass count, findings, and next-step recommendations.
- Clears the audit password input after report generation and never returns the submitted value from the report module.
- Clearly marks breach status as not checked; the separate online lookup remains an explicit, consent-based action.
- Offers a print-friendly report layout through the browser's Print dialog, where the user can choose Save as PDF; PassGuard does not generate or upload a PDF file itself.
- This report is guidance, not an entropy measurement or proof of account security.

### Known breach check
- Optional Have I Been Pwned Pwned Passwords lookup using its SHA-1 k-anonymity range endpoint.
- The password is hashed in the browser; only the first five SHA-1 hexadecimal characters are sent. The full hash suffix is compared locally.
- Lookup requires an explicit consent checkbox and submit action; no incremental checks are performed. The input and consent are cleared after the request.
- k-anonymity reduces disclosure but does not provide zero disclosure. A no-match result is not proof that a password is safe or unique.

### Guessing-cost simulator
- Calculates theoretical exhaustive-search combinations, search-space bits, average guess position, and illustrative time at a user-selected rate.
- Uses exact BigInt arithmetic for the search-space count and supports lengths from 1 to 128.
- Never attempts guesses, accepts no real account credentials, and makes no network requests.
- Estimates assume uniformly random strings and are not real-world cracking benchmarks.

### Suspicious URL inspector
- Parses HTTP and HTTPS URLs locally and reports explainable indicators such as embedded credentials, HTTP, punycode host labels, IP-address hosts, unusually deep hostnames, and selected non-standard ports.
- The report omits URL paths, query strings, fragments, and embedded credentials.
- Never visits the submitted URL, follows redirects, resolves DNS, or contacts a reputation service.
- Results are heuristic awareness guidance only; no-indicator results do not establish that a destination is safe.

### Security learning center
- Includes concise lessons on unique passwords, destination verification, and phishing-resistant authentication.
- Provides a six-question multiple-choice awareness quiz with per-question explanations and a reset control.
- Quiz content and grading run locally; answers are not persisted or transmitted.
- Introductory education only, not a certification or substitute for organizational policy.

### Dashboard and interface
- Adds quick-access cards for credential generation, analysis, personal audit, and security learning.
- Responsive shortcut layout complements the section navigation and preserves keyboard-accessible anchor links.

### Browser diagnostics and interface
- Reports availability or callability of selected browser capabilities.
- Clearly marks conditions that cannot be verified non-invasively.
- Responsive layout, keyboard skip navigation, reduced-motion support, and a session-only dark/light theme toggle.
- Explicit clipboard copy controls for generated values; copying is user-initiated and transfers the value to the system clipboard.

## Technology

| Technology | Purpose |
|---|---|
| HTML5 and CSS3 | Accessible interface and responsive styling |
| JavaScript ES Modules | Application logic |
| Web Crypto API | Secure random selection |
| Vite | Development server, production build, and production CSP transformation |
| Vitest | Unit and module testing |
| Playwright | Browser-level testing |
| ESLint | Static code analysis |
| GitHub Actions | Automated quality checks |

## Getting started

Requirements: Node.js 20.19+ or 22.12+, npm, and a modern browser supporting the required Web Crypto APIs.

~~~bash
git clone https://github.com/ZeroFluxAI/PassGuard.git
cd PassGuard
npm ci
npm run dev
~~~

Open the local URL printed by Vite.

## Quality checks

~~~bash
npm test
npm run lint
npm run build
npm run test:e2e
~~~

For browser tests, install Chromium first:

~~~bash
npx playwright install chromium
~~~

On Windows PowerShell, if npm script shims are blocked by execution policy, use npm.cmd:

~~~powershell
npm.cmd ci
npm.cmd test
npm.cmd run lint
npm.cmd run build
npx.cmd playwright install chromium
npm.cmd run test:e2e
~~~

GitHub Actions runs unit tests, lint, production build, and browser tests for pushes to release branches and pull requests targeting main.

## Project structure

~~~text
PassGuard/
├── .github/workflows/quality.yml
├── .github/workflows/deploy-pages.yml
├── src/
│   ├── main.js
│   ├── theme.js
│   ├── modules/
│   └── styles/
├── tests/
├── index.html
├── package.json
├── package-lock.json
├── playwright.config.js
├── vite.config.js
├── eslint.config.js
├── ARCHITECTURE.md
├── SECURITY.md
├── THREAT_MODEL.md
├── CHANGELOG.md
├── RELEASE_CHECKLIST.md
├── THIRD_PARTY_NOTICES.md
└── LICENSE
~~~

## Cryptography laboratory\n\n- SHA-256, SHA-384, and SHA-512 text digests run with the browser Web Crypto API.\n- PBKDF2 derives a 256-bit key using a random salt and a configurable iteration count bounded by the interface.\n- AES-256-GCM encrypts and decrypts educational sample text with a fresh random key and 96-bit IV.\n- The cryptography lab is educational only. Do not enter real secrets; AES demo keys are displayed in the page and are not protected storage.\n\n## Security and privacy

- The document declares a restrictive Content Security Policy, including a narrow connection allowance for the optional Have I Been Pwned endpoint, and a no-referrer policy. GitHub Pages response headers and browser extensions remain outside the application's control.

- Password and passphrase generation use crypto.getRandomValues(); generation fails closed if secure randomness is unavailable.
- Password processing is implemented locally in browser modules.
- The optional Pwned Passwords check contacts Have I Been Pwned only after explicit consent; other password tools remain local.
- The theme toggle does not persist a preference to browser storage.
- The strength score is heuristic; policy compliance is not a strength assessment.
- Browser extensions, password managers, compromised devices, and browser-specific behavior remain outside the application's control.

Read SECURITY.md and THREAT_MODEL.md before relying on the application's security claims.

## GitHub Pages deployment

The repository includes a deployment workflow that runs only after changes reach `main` (or when manually dispatched). It audits dependencies, runs unit tests, ESLint, and Playwright browser tests, then builds with the `/PassGuard/` base path and deploys the generated `dist/` artifact through GitHub Pages. Pull-request checks also build and verify the project-site asset paths without publishing them.

Before the first deployment, configure **Repository Settings → Pages → Build and deployment → Source → GitHub Actions**. After the pull request is reviewed and merged, verify the default project site at [https://zerofluxai.github.io/PassGuard/](https://zerofluxai.github.io/PassGuard/). Deployment is not triggered by this feature branch or by pull-request checks.

## v2.0 release readiness

- Re-review the EFF wordlist attribution, license, and selection assumptions when updating the bundled data.
- Complete manual browser and assistive-technology checks in addition to automated accessibility smoke tests.
- Review the analyzer, policy presets, URL indicators, and guessing-cost assumptions for false positives and misleading claims.
- Configure hosting-layer security headers where the static hosting platform permits them.
- Complete dependency, build-artifact, and deployment reviews; record unresolved risks before release.
- Add reviewed application screenshots and finalize release documentation.

A persistent password vault is intentionally not included in this release scope. Storing credentials safely requires a separate threat model, key-management and recovery design, and independent security review; a quick local-storage implementation would create misleading security expectations.

See [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md) for the final v2.0 verification and approval gates.

## Contributing

See CONTRIBUTING.md. Add or update tests for behavior changes, run all quality checks, and document security limitations accurately. Never commit real passwords, credentials, tokens, or other secrets.

## License

ISC. See LICENSE.

---

**PassGuard — Password security tools that run in your browser.**
